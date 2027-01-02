import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Subcategory from "@/models/Subcategory";
import Category from "@/models/Category";
import { requireAdminAuth, escapeRegex } from "@/lib/security";
import { getOrSetCache } from "@/lib/redis";
import { invalidateCatalogueAndHeaderCache } from "@/lib/catalogueData";
import { buildProductSlug } from "@/lib/productUrl";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const isAll = searchParams.get("all") === "true" || searchParams.get("admin") === "true";
    const q = searchParams.get("q") || searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const subcategory = searchParams.get("subcategory") || "";
    const status = searchParams.get("status") || "";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "0", 10);
    const countOnly = searchParams.get("countOnly") === "true" || searchParams.get("count") === "true";

    // Cache public search and category product queries in Redis (5 min TTL)
    if (!isAll) {
      const cacheKey = `rn:catalogue:products:v6:q:${searchParams.toString().toLowerCase()}`;
      const { data, cacheStatus } = await getOrSetCache(
        cacheKey,
        300,
        async () => {
          return executeProductQuery(searchParams, {
            isAll,
            q,
            category,
            subcategory,
            status,
            page,
            limit,
            countOnly,
          });
        },
        120
      );
      return NextResponse.json(data, {
        headers: {
          "X-Cache": cacheStatus,
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      });
    }

    const result = await executeProductQuery(searchParams, {
      isAll,
      q,
      category,
      subcategory,
      status,
      page,
      limit,
      countOnly,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

async function executeProductQuery(
  searchParams: URLSearchParams,
  params: {
    isAll: boolean;
    q: string;
    category: string;
    subcategory: string;
    status: string;
    page: number;
    limit: number;
    countOnly: boolean;
  }
) {
  await connectDB();
  const { isAll, q, category, subcategory, status, page, limit, countOnly } = params;
  const conditions: Record<string, unknown>[] = [];

    let keywordConditionRef: Record<string, unknown> | null = null;

    // 0. Fast-path indexed lookup for exact SKU / product code queries (avoids 14-field regex scan)
    const trimmedQ = q.trim();
    const isExactSkuPattern =
      !isAll &&
      trimmedQ &&
      !category &&
      !subcategory &&
      !searchParams.get("color") &&
      !searchParams.get("size") &&
      !searchParams.get("minPrice") &&
      !searchParams.get("maxPrice") &&
      /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9_-]{5,28}$/.test(trimmedQ);

    if (isExactSkuPattern && !countOnly) {
      const upperSku = trimmedQ.toUpperCase();
      const fastSkuHits = await Product.find({
        $or: [{ code: upperSku }, { skuCode: upperSku }, { id: trimmedQ }],
        isVisibleWebsite: { $ne: false },
        status: { $nin: ["Inactive", "InActive", "inactive", "Discontinued", "discontinued"] },
      })
        .select("-bullets -description -keywords -searchKeywords -gallery")
        .limit(limit > 0 ? limit : 50)
        .lean();

      if (fastSkuHits.length > 0) {
        if (limit > 0) {
          return {
            products: fastSkuHits,
            total: fastSkuHits.length,
            page: 1,
            totalPages: 1,
            hasMore: false,
          };
        }
        return fastSkuHits;
      }
    }

    // 1. Comprehensive multi-field & natural-language text search (SKU, Article, Name, Category, Color, Price Range)
    if (q) {
      // Remove commas inside numbers (e.g. "14,000" -> "14000")
      let cleanQ = q.trim().replace(/(\d),(\d)/g, "$1$2");
      let minPrice: number | null = null;
      let maxPrice: number | null = null;

      // Parse natural-language price ranges:
      // Matches "ranging from 1000 to 15000 rupees", "from 1000 to 5000", "between 1000 and 5000", "14000 to 100000 rupees", "1000 - 5000 rs"
      const rangeMatch = cleanQ.match(
        /(?:(?:ranging\s+)?(?:from|between)\s+)?(?:₹|rs\.?\s*|inr\s*)?(\d{3,7})\s*(?:to|and|-|–)\s*(?:₹|rs\.?\s*|inr\s*)?(\d{3,7})(?:\s*(?:rupees|rupee|rs\.?|inr))?/i
      );
      if (rangeMatch) {
        const n1 = Number(rangeMatch[1]);
        const n2 = Number(rangeMatch[2]);
        minPrice = Math.min(n1, n2);
        maxPrice = Math.max(n1, n2);
        cleanQ = cleanQ.replace(rangeMatch[0], " ");
      }

      const belowMatch = cleanQ.match(
        /(?:below|under|upto|up\s+to|less\s+than)\s+(?:₹|rs\.?\s*|inr\s*)?(\d{3,7})(?:\s*(?:rupees|rupee|rs\.?|inr))?/i
      );
      if (belowMatch) {
        maxPrice = Number(belowMatch[1]);
        cleanQ = cleanQ.replace(belowMatch[0], " ");
      }

      const aboveMatch = cleanQ.match(
        /(?:above|over|more\s+than|starting\s+from)\s+(?:₹|rs\.?\s*|inr\s*)?(\d{3,7})(?:\s*(?:rupees|rupee|rs\.?|inr))?/i
      );
      if (aboveMatch) {
        minPrice = Number(aboveMatch[1]);
        cleanQ = cleanQ.replace(aboveMatch[0], " ");
      }

      if (minPrice !== null || maxPrice !== null) {
        const priceRangeCond: Record<string, number> = {};
        if (minPrice !== null) priceRangeCond.$gte = minPrice;
        if (maxPrice !== null) priceRangeCond.$lte = maxPrice;
        conditions.push({
          $or: [
            { inSelling: priceRangeCond },
            { inSelling: { $in: [0, null] }, price: priceRangeCond },
          ],
        });
      }

      const stopWords = new Set([
        "suggest",
        "show",
        "me",
        "find",
        "search",
        "for",
        "in",
        "on",
        "at",
        "with",
        "without",
        "ranging",
        "from",
        "to",
        "between",
        "and",
        "or",
        "below",
        "under",
        "above",
        "over",
        "rupees",
        "rupee",
        "rs",
        "inr",
        "price",
        "range",
        "shape",
        "type",
        "style",
        "finish",
        "the",
        "a",
        "an",
        "of",
        "best",
        "good",
        "luxury",
        "modern",
        "bathroom",
        "washroom",
        "sanitaryware",
      ]);

      const rawWords = cleanQ
        .split(/\s+/)
        .map((w) => w.replace(/[^a-zA-Z0-9-]/g, "").trim())
        .filter((w) => w.length > 0);

      const filteredWords = rawWords
        .filter((w) => !stopWords.has(w.toLowerCase()))
        .map((w) => {
          const lower = w.toLowerCase();
          if (
            /^(showers|faucets|mixers|diverters|valves|taps|panels|cocks|spouts|cisterns)$/i.test(
              lower
            )
          ) {
            return escapeRegex(w.slice(0, -1));
          }
          return escapeRegex(w);
        });

      const safeQ = escapeRegex(cleanQ.trim());
      const words =
        filteredWords.length > 0
          ? filteredWords
          : rawWords
              .filter((w) => !stopWords.has(w.toLowerCase()))
              .map((w) => escapeRegex(w));

      const getFieldOrConditions = (term: string) => {
        // If the search token is purely numeric (e.g. Article number "1710", "0611", "6171"),
        // match strictly against the article number or the article portion of SKU/code right after the letter prefix,
        // preventing false positives like "1710" matching inside "RNOS61710508" (Article 6171 + Size 0508 -> "6[1710]508").
        if (/^\d+$/.test(term)) {
          const strippedZeros = term.replace(/^0+/, "") || term;
          return [
            { article: { $regex: `^(?:[a-zA-Z-_]*)0*${strippedZeros}(?:[^0-9]|$)`, $options: "i" } },
            { code: { $regex: `^(?:[a-zA-Z-_]*)0*${strippedZeros}`, $options: "i" } },
            { skuCode: { $regex: `^(?:[a-zA-Z-_]*)0*${strippedZeros}`, $options: "i" } },
            { name: { $regex: `(?:^|[^0-9])${term}(?:[^0-9]|$)`, $options: "i" } },
          ];
        }

        return [
          { name: { $regex: term, $options: "i" } },
          { code: { $regex: term, $options: "i" } },
          { skuCode: { $regex: term, $options: "i" } },
          { article: { $regex: term, $options: "i" } },
          { category: { $regex: term, $options: "i" } },
          { subcategoryName: { $regex: term, $options: "i" } },
          { subcategoryId: { $regex: term, $options: "i" } },
          { colorName: { $regex: term, $options: "i" } },
          { size: { $regex: term, $options: "i" } },
          { brand: { $regex: term, $options: "i" } },
          { material: { $regex: term, $options: "i" } },
          { searchKeywords: { $regex: term, $options: "i" } },
          { title: { $regex: term, $options: "i" } },
          { description: { $regex: term, $options: "i" } },
        ];
      };

      if (words.length === 1) {
        keywordConditionRef = { $or: getFieldOrConditions(words[0]) };
        conditions.push(keywordConditionRef);
      } else if (words.length > 1) {
        // Multi-word: Match full phrase in ANY field OR match ALL extracted keywords across fields (AND logic)
        const fullPhraseCondition = { $or: getFieldOrConditions(safeQ) };
        const allWordsCondition = {
          $and: words.map((w) => ({
            $or: getFieldOrConditions(w),
          })),
        };
        keywordConditionRef = { $or: [fullPhraseCondition, allWordsCondition] };
        conditions.push(keywordConditionRef);
      }
    }

    // 2. Category Filter (also resolves child subcategories of renamed categories like health-hygiene)
    if (category && category !== "All" && category !== "all") {
      const safeCategory = escapeRegex(category);
      const normCat = escapeRegex(category.replace(/-/g, " "));
      const catOr: Record<string, unknown>[] = [
        { category: { $regex: `^${safeCategory}$`, $options: "i" } },
        { category: { $regex: `^${normCat}$`, $options: "i" } },
        { subcategoryName: { $regex: `^${safeCategory}$`, $options: "i" } },
        { subcategoryName: { $regex: `^${normCat}$`, $options: "i" } },
        { subcategoryId: category },
      ];

      try {
        const CategoryModel = (await import("@/models/Category")).default;
        const SubcategoryModel = (await import("@/models/Subcategory")).default;
        const matchedCat: any = await CategoryModel.findOne({
          $or: [
            { slug: new RegExp(`^${safeCategory}$`, "i") },
            { name: new RegExp(`^${safeCategory}$`, "i") },
            { name: new RegExp(`^${normCat}$`, "i") },
            { id: category },
          ],
        })
          .select("id name slug")
          .lean();

        if (matchedCat) {
          if (matchedCat.name) catOr.push({ category: matchedCat.name });
          const childSubs: any[] = await SubcategoryModel.find({
            categoryId: String(matchedCat.id || matchedCat._id),
            status: { $ne: "Inactive" },
            isVisibleWebsite: { $ne: false },
          })
            .select("id name")
            .lean();
          const subIds = childSubs.map((s) => String(s.id || "").trim()).filter(Boolean);
          const subNames = childSubs.map((s) => String(s.name || "").trim()).filter(Boolean);
          if (subIds.length > 0) catOr.push({ subcategoryId: { $in: subIds } });
          if (subNames.length > 0) catOr.push({ subcategoryName: { $in: subNames } });
        }
      } catch {
        // Ignore fallback lookup errors
      }

      conditions.push({ $or: catOr });
    }

    // 3. Subcategory Filter
    if (subcategory && subcategory !== "All" && subcategory !== "all") {
      const trimmedSub = subcategory.trim();
      const isNumericId = /^\d+$/.test(trimmedSub);

      if (isNumericId) {
        // Exact subcategoryId / resolved subcategoryName match prevents numeric IDs
        // (e.g. "30" or "70") from leaking into "Series 8030" or "Series 8070" via substring regex.
        const subOr: Record<string, unknown>[] = [{ subcategoryId: trimmedSub }];
        try {
          const matchedSub: any = await Subcategory.findOne({ id: trimmedSub })
            .select("id name")
            .lean();
          if (matchedSub?.name) {
            subOr.push({
              subcategoryName: new RegExp(`^${escapeRegex(String(matchedSub.name).trim())}$`, "i"),
            });
          }
        } catch {
          // Ignore lookup fallback errors
        }
        conditions.push({ $or: subOr });
      } else {
        const safeSub = escapeRegex(trimmedSub);
        const normSub = escapeRegex(trimmedSub.replace(/-/g, " "));
        const subOr: Record<string, unknown>[] = [
          { subcategoryId: trimmedSub },
          { subcategoryName: { $regex: safeSub, $options: "i" } },
          { subcategoryName: { $regex: normSub, $options: "i" } },
          { category: { $regex: safeSub, $options: "i" } },
          { category: { $regex: normSub, $options: "i" } },
        ];
        try {
          const matchedSub: any = await Subcategory.findOne({
            $or: [
              { slug: new RegExp(`^${safeSub}$`, "i") },
              { name: new RegExp(`^${safeSub}$`, "i") },
              { name: new RegExp(`^${normSub}$`, "i") },
            ],
          })
            .select("id name")
            .lean();
          if (matchedSub?.id) {
            subOr.push({ subcategoryId: String(matchedSub.id).trim() });
          }
          if (matchedSub?.name) {
            subOr.push({
              subcategoryName: new RegExp(`^${escapeRegex(String(matchedSub.name).trim())}$`, "i"),
            });
          }
        } catch {
          // Ignore lookup fallback errors
        }
        conditions.push({ $or: subOr });
      }
    }

    // 4. Color / Finish Filter
    const color = searchParams.get("color");
    if (color && color !== "All" && color !== "all") {
      const colors = color.split(",").map((c) => escapeRegex(c.trim())).filter(Boolean);
      if (colors.length > 0) {
        conditions.push({
          $or: colors.map((c) => ({ colorName: { $regex: c, $options: "i" } })),
        });
      }
    }

    // 5. Size Filter
    const size = searchParams.get("size");
    if (size && size !== "All" && size !== "all") {
      const sizes = size.split(",").map((s) => escapeRegex(s.trim())).filter(Boolean);
      if (sizes.length > 0) {
        conditions.push({
          $or: sizes.map((s) => ({ size: { $regex: s, $options: "i" } })),
        });
      }
    }

    // 6. Price Range Filters (inSelling or price)
    const minPrice = parseFloat(searchParams.get("minPrice") || "");
    const maxPrice = parseFloat(searchParams.get("maxPrice") || "");
    if (!isNaN(minPrice) && !isNaN(maxPrice)) {
      conditions.push({
        $or: [
          { inSelling: { $gte: minPrice, $lte: maxPrice } },
          { price: { $gte: minPrice, $lte: maxPrice } },
        ],
      });
    } else if (!isNaN(minPrice)) {
      conditions.push({
        $or: [
          { inSelling: { $gte: minPrice } },
          { price: { $gte: minPrice } },
        ],
      });
    } else if (!isNaN(maxPrice)) {
      conditions.push({
        $or: [
          { inSelling: { $lte: maxPrice } },
          { price: { $lte: maxPrice } },
        ],
      });
    }

    // 7. Status Filter
    if (status && status !== "All") {
      conditions.push({ status });
    }

    // 8. Website Visibility Filter (Matches Laravel: is_visible_website == 1) & Exclude Deactivated Items / Categories / Subcategories
    if (!isAll) {
      conditions.push({ isVisibleWebsite: { $ne: false } });
      conditions.push({ status: { $nin: ["Inactive", "InActive", "inactive", "Discontinued", "discontinued"] } });

      // Also exclude products belonging to any Hidden or Inactive Subcategory or Category (cached 10 mins)
      const { data: hiddenMeta } = await getOrSetCache(
        "rn:catalogue:hidden-cats-subs:v1",
        600,
        async () => {
          const [hiddenSubs, hiddenCats] = await Promise.all([
            Subcategory.find({
              $or: [
                { isVisibleWebsite: false },
                { status: /^inactive$/i },
              ],
            })
              .select("id name")
              .lean(),
            Category.find({
              $or: [
                { isVisibleWebsite: false },
                { status: /^inactive$/i },
              ],
            })
              .select("id name")
              .lean(),
          ]);
          return {
            hiddenSubIds: hiddenSubs.map((s: any) => String(s.id)).filter(Boolean),
            hiddenSubNames: hiddenSubs.map((s: any) => String(s.name || "").trim()).filter(Boolean),
            hiddenCatNames: hiddenCats.map((c: any) => String(c.name || "").trim()).filter(Boolean),
          };
        },
        300
      );

      if (hiddenMeta.hiddenSubIds.length > 0) {
        conditions.push({ subcategoryId: { $nin: hiddenMeta.hiddenSubIds } });
      }
      if (hiddenMeta.hiddenSubNames.length > 0) {
        conditions.push({ subcategoryName: { $nin: hiddenMeta.hiddenSubNames } });
      }
      if (hiddenMeta.hiddenCatNames.length > 0) {
        conditions.push({ category: { $nin: hiddenMeta.hiddenCatNames } });
      }
    }

    // 9. New Arrival & Featured Filters
    const newArrival = searchParams.get("newArrival") || searchParams.get("new_arrival");
    if (newArrival === "true" || newArrival === "1") {
      conditions.push({ newArrival: true });
    }

    const isFeatured = searchParams.get("featured") || searchParams.get("isFeatured");
    if (isFeatured === "true" || isFeatured === "1") {
      conditions.push({ isFeatured: true });
    }

    const filter = conditions.length === 0 ? {} : conditions.length === 1 ? conditions[0] : { $and: conditions };

    if (countOnly) {
      const total = await Product.countDocuments(filter);
      return { total, count: total };
    }

    const sortBy = searchParams.get("sortBy") || searchParams.get("sort") || "";
    let sortOptions: Record<string, 1 | -1> = { name: 1, article: 1, inSelling: 1 };

    if (sortBy === "price_asc" || sortBy === "price_low_high" || sortBy === "price_lowest") {
      sortOptions = { inSelling: 1, price: 1 };
    } else if (sortBy === "price_desc" || sortBy === "price_high_low" || sortBy === "price_highest") {
      sortOptions = { inSelling: -1, price: -1 };
    } else if (sortBy === "newest" || sortBy === "product_new") {
      sortOptions = { createdAt: -1 };
    } else if (sortBy === "name_desc" || sortBy === "name_z_a") {
      sortOptions = { name: -1, article: -1 };
    } else if (sortBy === "name_asc" || sortBy === "name_a_z") {
      sortOptions = { name: 1, article: 1 };
    } else {
      sortOptions = { name: 1, article: 1, inSelling: 1 };
    }

    const query = Product.find(filter)
      .select("-bullets -description -keywords -searchKeywords -gallery")
      .sort(sortOptions);

    if (limit > 0) {
      const skip = (page - 1) * limit;
      const total = await Product.countDocuments(filter);
      let products = await query.skip(skip).limit(limit).lean();

      // Smart Multi-Word Fallback if strict AND returned 0 results
      if (products.length === 0 && q) {
        const nonKeywordConds = conditions.filter((c) => c !== keywordConditionRef);
        const fallbackList = await runMultiWordFallbackQuery(q, nonKeywordConds, limit);
        return {
          products: fallbackList,
          total: fallbackList.length,
          page: 1,
          totalPages: 1,
          hasMore: false,
        };
      }

      return {
        products,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + products.length < total,
      };
    }

    if (!isAll && !subcategory && !category && !q) {
      query.limit(600);
    }

    let products = await query.lean();

    // Smart Multi-Word Fallback if strict AND returned 0 results (e.g. "Concealed shower diverter for bathroom")
    if (products.length === 0 && q) {
      const nonKeywordConds = conditions.filter((c) => c !== keywordConditionRef);
      products = await runMultiWordFallbackQuery(q, nonKeywordConds, 600);
    }

    return products;
}

async function runMultiWordFallbackQuery(
  rawQ: string,
  nonTextConditions: Record<string, unknown>[],
  maxResults = 600
) {
  const stopWords = new Set([
    "suggest", "show", "me", "find", "search", "for", "in", "on", "at", "with", "without",
    "ranging", "from", "to", "between", "and", "or", "below", "under", "above", "over",
    "rupees", "rupee", "rs", "inr", "price", "range", "shape", "type", "style", "finish",
    "the", "a", "an", "of", "best", "good", "luxury", "modern", "bathroom", "washroom", "sanitaryware",
  ]);

  const cleaned = rawQ
    .replace(/(\d),(\d)/g, "$1$2")
    .replace(/(?:(?:ranging\s+)?(?:from|between)\s+)?(?:₹|rs\.?\s*|inr\s*)?\d{3,7}\s*(?:to|and|-|–)\s*(?:₹|rs\.?\s*|inr\s*)?\d{3,7}/gi, " ")
    .replace(/(?:below|under|upto|up\s+to|above|over|less\s+than|more\s+than|starting\s+from)\s+(?:₹|rs\.?\s*|inr\s*)?\d{3,7}/gi, " ");

  const words = cleaned
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z0-9-]/g, "").trim().toLowerCase())
    .filter((w) => w.length >= 2 && !stopWords.has(w) && !/^\d+$/.test(w))
    .map((w) =>
      /^(showers|faucets|mixers|diverters|valves|taps|panels|cocks|spouts|cisterns)$/i.test(w)
        ? w.slice(0, -1)
        : w
    );

  if (words.length === 0) return [];

  const getFieldOrConditions = (term: string) => {
    const safe = escapeRegex(term);
    return [
      { name: { $regex: safe, $options: "i" } },
      { code: { $regex: safe, $options: "i" } },
      { skuCode: { $regex: safe, $options: "i" } },
      { article: { $regex: safe, $options: "i" } },
      { category: { $regex: safe, $options: "i" } },
      { subcategoryName: { $regex: safe, $options: "i" } },
      { colorName: { $regex: safe, $options: "i" } },
      { size: { $regex: safe, $options: "i" } },
    ];
  };

  const broadKeywordOr = {
    $or: words.flatMap((w) => getFieldOrConditions(w)),
  };
  const fallbackFilter =
    nonTextConditions.length > 0
      ? { $and: [broadKeywordOr, ...nonTextConditions] }
      : broadKeywordOr;

  const candidates: any[] = await Product.find(fallbackFilter)
    .select("-bullets -description -keywords -searchKeywords -gallery")
    .limit(1200)
    .lean();

  if (candidates.length === 0) return [];

  // Score each candidate by how many query words it matches (weighted higher for name & subcategoryName matches)
  const scored = candidates.map((p) => {
    const primaryHaystack = `${p.name || ""} ${p.subcategoryName || ""}`.toLowerCase();
    const fullHaystack = `${primaryHaystack} ${p.category || ""} ${p.colorName || ""} ${p.code || ""} ${p.size || ""}`.toLowerCase();
    let matchedCount = 0;
    let score = 0;
    for (const w of words) {
      if (fullHaystack.includes(w)) {
        matchedCount += 1;
        score += primaryHaystack.includes(w) ? 15 : 8;
      }
    }
    return { product: p, matchedCount, score };
  });

  const maxMatched = Math.max(...scored.map((s) => s.matchedCount));
  const minRequired = maxMatched >= 2 ? maxMatched : 1;

  return scored
    .filter((s) => s.matchedCount >= minRequired)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((s) => s.product);
}

export async function POST(request: Request) {
  try {
    const adminSession = await requireAdminAuth(request);
    if (!adminSession) {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required to create products." },
        { status: 401 }
      );
    }

    await connectDB();
    const body = await request.json();
    const rawCode = body.code || body.skuCode || body.sku_code || "";
    const code = rawCode
      ? String(rawCode).replace(/\s+/g, "").toUpperCase()
      : `RN-${Date.now()}`;
    const skuCode =
      body.skuCode || body.sku_code
        ? String(body.skuCode || body.sku_code).replace(/\s+/g, "").toUpperCase()
        : code;

    // Reject duplicate SKU / Code (even if spaces or different casing were entered)
    const dupRegex = new RegExp(`^\\s*${escapeRegex(code)}\\s*$`, "i");
    const existingProduct = await Product.findOne({
      $or: [{ code: dupRegex }, { skuCode: dupRegex }],
    })
      .select("_id id code name")
      .lean();

    if (existingProduct) {
      return NextResponse.json(
        {
          error: `Product with SKU / Code "${code}" already exists ("${(existingProduct as any).name}", ID: ${(existingProduct as any).id}). Duplicate SKU codes are not allowed.`,
        },
        { status: 409 }
      );
    }

    // Auto-increment numeric ID (find highest numeric id < 1000000)
    let assignedId = body.id ? String(body.id).trim() : "";
    if (!assignedId || assignedId.startsWith("PROD-") || isNaN(parseInt(assignedId, 10)) || parseInt(assignedId, 10) > 1000000) {
      const allProductIds = await Product.find({}, { id: 1 }).lean();
      let maxNum = 0;
      for (const p of allProductIds) {
        const n = parseInt(p.id, 10);
        if (!isNaN(n) && n < 1000000 && n > maxNum) {
          maxNum = n;
        }
      }
      assignedId = String(maxNum > 0 ? maxNum + 1 : 9915);
    }

    const urlKey = buildProductSlug({
      urlKey: body.urlKey,
      name: body.name,
      code,
      skuCode,
      id: assignedId,
    });

    let subcategoryId = body.subcategoryId || "";
    let subcategoryName = body.subcategoryName || body.subcategory || "";
    let categoryName = body.category || "";

    if ((!subcategoryId || subcategoryId === "") && subcategoryName) {
      const matchedSub = await Subcategory.findOne({
        $or: [
          { name: { $regex: new RegExp(`^${escapeRegex(subcategoryName.trim())}$`, "i") } },
          { slug: subcategoryName.trim().toLowerCase() },
        ],
      }).lean();
      if (matchedSub) {
        subcategoryId = String(matchedSub.id || matchedSub._id);
        subcategoryName = matchedSub.name;
        if (!categoryName && matchedSub.categoryName) {
          categoryName = matchedSub.categoryName;
        }
      }
    }

    const productData = {
      ...body,
      id: assignedId,
      code,
      skuCode,
      urlKey,
      subcategoryId,
      subcategoryName,
      category: categoryName || "Faucets",
      createdDate: new Date().toISOString().split("T")[0],
      stockPcs: body.stockPcs !== undefined ? body.stockPcs : body.stock || 0,
      inMrp: body.inMrp || body.originalPrice || body.price || 0,
      inSelling: body.inSelling || body.price || 0,
    };

    const product = new Product(productData);
    await product.save();
    await invalidateCatalogueAndHeaderCache();
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
