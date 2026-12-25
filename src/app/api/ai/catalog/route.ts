import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { getPublicCategoriesCached, getPublicSubcategoriesCached } from "@/lib/catalogueData";
import { getOrSetCache } from "@/lib/redis";
import { escapeRegex } from "@/lib/security";
import { getCanonicalProductUrl } from "@/lib/productUrl";

export const dynamic = "force-dynamic";

const SITE_URL = "https://rnvalves.com";

function toAbsUrl(url?: string): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${SITE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

function slugify(val?: string): string {
  return String(val || "all")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "all";
}

function resolvePrice(p: any): { sellingPrice: number; mrp: number } {
  const selling = Number(p.inSelling) > 0 ? Number(p.inSelling) : Number(p.price) > 0 ? Number(p.price) : Number(p.inMrp) || 0;
  const mrp = Number(p.inMrp) > 0 ? Number(p.inMrp) : Number(p.originalPrice) > 0 ? Number(p.originalPrice) : selling;
  return { sellingPrice: selling, mrp };
}

function formatProduct(p: any, includeExtended = false) {
  const sku = String(p.code || p.skuCode || p.id || "").trim();
  const catSeg = slugify(p.subcategoryName || p.subcategoryId || p.category || "all");
  const { sellingPrice, mrp } = resolvePrice(p);
  const inStock = !/^out\s*of\s*stock$/i.test(String(p.status || ""));

  const base: Record<string, unknown> = {
    id: String(p.id || p._id || sku),
    sku,
    article: p.article || sku,
    name: p.name || "",
    category: p.category || "",
    collection: p.subcategoryName || "",
    color: p.colorName || "",
    size: p.size || "",
    material: p.material || "",
    currency: "INR",
    price: sellingPrice,
    mrp,
    inStock,
    status: p.status || "In Stock",
    image: toAbsUrl(p.image),
    url: getCanonicalProductUrl(p, catSeg),
  };

  if (includeExtended) {
    base.description = p.description || "";
    base.bullets = Array.isArray(p.bullets) ? p.bullets : [];
    base.gallery = Array.isArray(p.gallery) ? p.gallery.map((g: string) => toAbsUrl(g)).filter(Boolean) : [];
    base.warrantyYears = {
      residential: Number(p.residentialWarranty) || null,
      commercial: Number(p.commercialWarranty) || null,
    };
    base.dimensionsMm = {
      length: Number(p.productLength) || null,
      breadth: Number(p.productBreadth) || null,
      height: Number(p.productHeight) || null,
    };
    base.weightGrams = Number(p.onlyProductWtGm) || null;
    base.hsn = p.hsn || "";
    base.moq = Number(p.moq) || 1;
    base.colorGroupId = p.colorGroupId || "";
  }

  return base;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sku = (searchParams.get("sku") || searchParams.get("code") || "").trim();
    const q = (searchParams.get("q") || searchParams.get("search") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const subcategory = (searchParams.get("subcategory") || searchParams.get("collection") || "").trim();
    const color = (searchParams.get("color") || "").trim();
    const minPriceRaw = searchParams.get("minPrice");
    const maxPriceRaw = searchParams.get("maxPrice");
    const limitRaw = parseInt(searchParams.get("limit") || "20", 10);
    const limit = Math.min(Math.max(isNaN(limitRaw) ? 20 : limitRaw, 1), 50);

    const cacheKey = `rn:catalogue:ai-catalog:v1:${searchParams.toString().toLowerCase()}`;

    const { data, cacheStatus } = await getOrSetCache(
      cacheKey,
      300,
      async () => {
        await connectDB();

        // Mode 1: Exact SKU / Product lookup with sibling variants
        if (sku) {
          const escapedSku = escapeRegex(sku);
          const doc: any = await Product.findOne({
            $or: [
              { code: sku.toUpperCase() },
              { skuCode: sku.toUpperCase() },
              { id: sku },
              { code: { $regex: `^${escapedSku}$`, $options: "i" } },
            ],
            status: { $nin: ["Inactive", "InActive", "inactive"] },
            isVisibleWebsite: { $ne: false },
          }).lean();

          if (!doc) {
            return { found: false, sku, error: "Product not found" };
          }

          let variants: any[] = [];
          if (doc.colorGroupId) {
            const siblings = await Product.find({
              colorGroupId: doc.colorGroupId,
              status: { $nin: ["Inactive", "InActive", "inactive"] },
              isVisibleWebsite: { $ne: false },
            })
              .select("id code skuCode name colorName size price inSelling inMrp image category subcategoryName subcategoryId status")
              .limit(30)
              .lean();
            variants = siblings.map((s: any) => formatProduct(s, false));
          }

          return {
            found: true,
            product: formatProduct(doc, true),
            variants,
            actions: {
              productPage: formatProduct(doc, false).url,
              cartPage: `${SITE_URL}/cart`,
              whatsappEnquiry: `https://wa.me/919811103377?text=${encodeURIComponent(
                `Hello RN Valves & Faucets, I am interested in ${doc.name} (SKU: ${doc.code || sku}).`
              )}`,
            },
          };
        }

        // Mode 2: Overview & Directory (no search/filter params)
        if (!q && !category && !subcategory && !color && !minPriceRaw && !maxPriceRaw) {
          const [catsRes, subsRes] = await Promise.all([
            getPublicCategoriesCached(),
            getPublicSubcategoriesCached(),
          ]);

          return {
            brand: "RN Valves & Faucets",
            website: SITE_URL,
            currency: "INR",
            description:
              "Indian manufacturer of PTMT & CP Brass bathroom faucets, showers, valves, and bath accessories since 2000.",
            usage: {
              searchProducts: `${SITE_URL}/api/ai/catalog?q=pillar+cock&maxPrice=2000&limit=20`,
              lookupBySku: `${SITE_URL}/api/ai/catalog?sku=RNG2039C01`,
              filterByCollection: `${SITE_URL}/api/ai/catalog?collection=G20+Collection&color=Graphite+Black+Dual`,
              xmlFeed: `${SITE_URL}/feed/google.xml`,
              llmsTxt: `${SITE_URL}/llms.txt`,
            },
            categories: (catsRes.data || []).map((c: any) => ({
              id: String(c.id || c._id || ""),
              name: c.name,
              slug: c.slug,
              productCount: c.productCount || 0,
              url: `${SITE_URL}/faucets/${c.slug}`,
            })),
            collections: (subsRes.data || []).map((s: any) => ({
              id: String(s.id || s._id || ""),
              name: s.name,
              slug: s.slug,
              category: s.categoryName || "",
              productCount: s.productCount || 0,
              url: `${SITE_URL}/faucets/${s.slug}`,
            })),
          };
        }

        // Mode 3: Structured Search & Filter
        const conditions: Record<string, unknown>[] = [
          { status: { $nin: ["Inactive", "InActive", "inactive", "Discontinued"] } },
          { isVisibleWebsite: { $ne: false } },
        ];

        let minPrice = minPriceRaw ? Number(minPriceRaw) : null;
        let maxPrice = maxPriceRaw ? Number(maxPriceRaw) : null;
        let cleanQ = q.replace(/(\d),(\d)/g, "$1$2");

        // Parse natural-language price expressions inside q too
        const rangeMatch = cleanQ.match(/(?:from|between)?\s*(?:₹|rs\.?\s*|inr\s*)?(\d{2,7})\s*(?:to|and|-|–)\s*(?:₹|rs\.?\s*|inr\s*)?(\d{2,7})(?:\s*(?:rupees|rs\.?|inr))?/i);
        if (rangeMatch) {
          const a = Number(rangeMatch[1]);
          const b = Number(rangeMatch[2]);
          if (minPrice === null) minPrice = Math.min(a, b);
          if (maxPrice === null) maxPrice = Math.max(a, b);
          cleanQ = cleanQ.replace(rangeMatch[0], " ").trim();
        }
        const belowMatch = cleanQ.match(/(?:below|under|upto|up\s+to|less\s+than)\s*(?:₹|rs\.?\s*|inr\s*)?(\d{2,7})(?:\s*(?:rupees|rs\.?|inr))?/i);
        if (belowMatch) {
          if (maxPrice === null) maxPrice = Number(belowMatch[1]);
          cleanQ = cleanQ.replace(belowMatch[0], " ").trim();
        }
        const aboveMatch = cleanQ.match(/(?:above|over|more\s+than)\s*(?:₹|rs\.?\s*|inr\s*)?(\d{2,7})(?:\s*(?:rupees|rs\.?|inr))?/i);
        if (aboveMatch) {
          if (minPrice === null) minPrice = Number(aboveMatch[1]);
          cleanQ = cleanQ.replace(aboveMatch[0], " ").trim();
        }

        if (category) {
          const esc = escapeRegex(category.replace(/-/g, " "));
          conditions.push({
            $or: [
              { category: { $regex: esc, $options: "i" } },
              { categorySlug: category.toLowerCase() },
            ],
          });
        }

        if (subcategory) {
          const esc = escapeRegex(subcategory.replace(/-/g, " "));
          conditions.push({
            $or: [
              { subcategoryName: { $regex: esc, $options: "i" } },
              { subcategorySlug: subcategory.toLowerCase() },
            ],
          });
        }

        if (color) {
          conditions.push({ colorName: { $regex: escapeRegex(color), $options: "i" } });
        }

        if (minPrice !== null && !isNaN(minPrice)) {
          conditions.push({
            $or: [
              { inSelling: { $gte: minPrice } },
              { price: { $gte: minPrice } },
              { inMrp: { $gte: minPrice } },
            ],
          });
        }
        if (maxPrice !== null && !isNaN(maxPrice)) {
          conditions.push({
            $or: [
              { inSelling: { $gt: 0, $lte: maxPrice } },
              { price: { $gt: 0, $lte: maxPrice } },
              { inMrp: { $gt: 0, $lte: maxPrice } },
            ],
          });
        }

        const stopWords = new Set(["for", "in", "of", "the", "a", "an", "and", "or", "with", "suggest", "show", "find", "me", "rupees", "rs", "inr", "bathroom", "ranging"]);
        const tokens = cleanQ
          .split(/\s+/)
          .map((t) => t.trim())
          .filter((t) => t.length >= 2 && !stopWords.has(t.toLowerCase()));

        for (const token of tokens) {
          const esc = escapeRegex(token);
          conditions.push({
            $or: [
              { name: { $regex: esc, $options: "i" } },
              { code: { $regex: esc, $options: "i" } },
              { skuCode: { $regex: esc, $options: "i" } },
              { article: { $regex: esc, $options: "i" } },
              { category: { $regex: esc, $options: "i" } },
              { subcategoryName: { $regex: esc, $options: "i" } },
              { colorName: { $regex: esc, $options: "i" } },
              { material: { $regex: esc, $options: "i" } },
              { searchKeywords: { $regex: esc, $options: "i" } },
            ],
          });
        }

        const filter = { $and: conditions };
        const [total, docs] = await Promise.all([
          Product.countDocuments(filter),
          Product.find(filter)
            .select("id code skuCode article name category subcategoryName subcategoryId colorName size material price inSelling inMrp originalPrice image status isFeatured")
            .sort({ isFeatured: -1, createdAt: -1 })
            .limit(limit)
            .lean(),
        ]);

        return {
          query: { q, category, subcategory, color, minPrice, maxPrice, limit },
          totalMatches: total,
          returned: docs.length,
          searchPageUrl: q ? `${SITE_URL}/faucets/all?search=${encodeURIComponent(q)}` : `${SITE_URL}/faucets/all`,
          products: docs.map((d: any) => formatProduct(d, false)),
        };
      },
      120
    );

    return NextResponse.json(data, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "X-Cache": cacheStatus,
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("GET /api/ai/catalog error:", err);
    return NextResponse.json(
      { error: "Failed to query RN Valves AI catalog" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
