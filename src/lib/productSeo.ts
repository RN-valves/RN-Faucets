import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Subcategory from "@/models/Subcategory";
import { escapeRegex } from "@/lib/security";
import { getOrSetCache } from "@/lib/redis";
import {
  SITE_BASE_URL,
  buildProductSlug,
  getCanonicalProductUrl,
  slugifyUrlSegment,
} from "@/lib/productUrl";

export { SITE_BASE_URL, buildProductSlug };
export const BRAND_NAME = "RN Valves & Faucets";

export const INACTIVE_STATUSES = [
  "Inactive",
  "InActive",
  "inactive",
  "Discontinued",
  "discontinued",
];

export const SITEMAP_EXCLUDED_STATUSES = [
  "Out of Stock",
  ...INACTIVE_STATUSES,
];

export function slugifySegment(str: string): string {
  return slugifyUrlSegment(str, "collection");
}

/**
 * Exact same selling price priority as ProductDetailClient so Product Page,
 * SSR JSON-LD, OpenGraph price meta, and Google Merchant Feed NEVER disagree.
 */
export function resolveProductPrice(product: any): number {
  if (!product) return 0;
  const candidates = [
    product.inSelling,
    product.in_selling,
    product.price,
    product.inMrp,
    product.mrp,
    product.originalPrice,
  ];
  for (const val of candidates) {
    const n = Number(val);
    if (Number.isFinite(n) && n > 0) {
      return Math.round(n * 100) / 100;
    }
  }
  const v1 = Number(product.inV1Mrp || product.in_v1_mrp || product.v1_mrp || 0);
  if (Number.isFinite(v1) && v1 > 0) {
    return Math.round(v1 * 0.5 * 100) / 100;
  }
  return 0;
}

export function resolveAbsoluteImageUrl(rawUrl?: string): string {
  const cleaned = String(rawUrl || "").trim();
  if (!cleaned) return "";

  let fullUrl = cleaned;
  if (cleaned.startsWith("//")) {
    fullUrl = `https:${cleaned}`;
  } else if (!/^https?:\/\//i.test(cleaned)) {
    fullUrl = `${SITE_BASE_URL}${cleaned.startsWith("/") ? "" : "/"}${cleaned}`;
  }

  // Safely encode spaces or unencoded characters in URL path without double-encoding %XX
  try {
    const parsed = new URL(fullUrl);
    parsed.pathname = parsed.pathname
      .split("/")
      .map((seg) => {
        try {
          return encodeURIComponent(decodeURIComponent(seg));
        } catch {
          return encodeURIComponent(seg);
        }
      })
      .join("/");
    return parsed.toString();
  } catch {
    return fullUrl.replace(/\s+/g, "%20");
  }
}

export function resolveCanonicalProductUrl(
  product: any,
  fallbackCategory?: string
): string {
  return getCanonicalProductUrl(product, fallbackCategory);
}

export function isProductInStock(product: any): boolean {
  if (!product) return false;
  const status = String(product.status || "").toLowerCase();
  if (
    product.isVisibleWebsite === false ||
    status === "out of stock" ||
    status === "inactive" ||
    status === "discontinued"
  ) {
    return false;
  }
  return (product.stock ?? 0) > 0 || status === "in stock" || status === "active" || status === "";
}

function serializePlainProduct(doc: any) {
  if (!doc) return null;
  return JSON.parse(JSON.stringify(doc));
}

export async function getPublicProductByIdentifier(rawProductId: string): Promise<any | null> {
  const decoded = decodeURIComponent(rawProductId || "").trim();
  if (!decoded) return null;

  const { data } = await getOrSetCache(
    `rn:seo:product:v3:${decoded.toLowerCase()}`,
    300,
    async () => {
      await connectDB();
      const escaped = escapeRegex(decoded);
      const orConds: any[] = [
        { id: decoded },
        { slug: decoded },
        { code: decoded },
        { skuCode: decoded },
        { urlKey: decoded },
        { article: decoded },
        { code: new RegExp(`^${escaped}$`, "i") },
        { skuCode: new RegExp(`^${escaped}$`, "i") },
        { urlKey: new RegExp(`^${escaped}$`, "i") },
        { slug: new RegExp(`^${escaped}$`, "i") },
      ];

      const lastHyphenIdx = decoded.lastIndexOf("-");
      if (lastHyphenIdx > 0 && lastHyphenIdx < decoded.length - 3) {
        const trailingToken = decoded.slice(lastHyphenIdx + 1).trim();
        if (/^[a-z0-9]{5,20}$/i.test(trailingToken) && /\d/.test(trailingToken)) {
          const tokenEsc = escapeRegex(trailingToken);
          orConds.push(
            { code: new RegExp(`^${tokenEsc}$`, "i") },
            { skuCode: new RegExp(`^${tokenEsc}$`, "i") },
            { id: trailingToken }
          );
        }
      }

      if (!Number.isNaN(Number(decoded))) {
        orConds.push({ id: Number(decoded) });
      }
      if (mongoose.isValidObjectId(decoded) && decoded.length === 24) {
        orConds.push({ _id: new mongoose.Types.ObjectId(decoded) });
      }

      // Fetch ALL candidate matches (up to 10) instead of findOne so an inactive/hidden SKU
      // sharing a numeric code/article (e.g. id '4113' article '5315') NEVER shadows an active
      // product whose actual `id` is '5315'.
      let candidates: any[] = await Product.find({ $or: orConds }).limit(10).lean();
      if (!Number.isNaN(Number(decoded))) {
        const numericMatches = await Product.collection
          .find({
            $or: [
              { id: Number(decoded) },
              { id: decoded },
              { idNumeric: Number(decoded) },
            ],
          })
          .limit(5)
          .toArray();
        const seenIds = new Set(candidates.map((c) => String(c?._id || "")));
        for (const nm of numericMatches) {
          if (!seenIds.has(String(nm?._id || ""))) {
            candidates.push(nm);
          }
        }
      }

      if (candidates.length === 0) return { __notFound: true };

      // Prioritize exact id/urlKey/slug/code match first, then active/visible status
      const decodedLower = decoded.toLowerCase();
      candidates.sort((a, b) => {
        const aExactId = String(a?.id ?? "").toLowerCase() === decodedLower ? 1 : 0;
        const bExactId = String(b?.id ?? "").toLowerCase() === decodedLower ? 1 : 0;
        if (aExactId !== bExactId) return bExactId - aExactId;
        const aExactKey =
          String(a?.urlKey || "").toLowerCase() === decodedLower ||
          String(a?.slug || "").toLowerCase() === decodedLower ||
          String(a?.code || "").toLowerCase() === decodedLower
            ? 1
            : 0;
        const bExactKey =
          String(b?.urlKey || "").toLowerCase() === decodedLower ||
          String(b?.slug || "").toLowerCase() === decodedLower ||
          String(b?.code || "").toLowerCase() === decodedLower
            ? 1
            : 0;
        if (aExactKey !== bExactKey) return bExactKey - aExactKey;
        const aVis = a?.isVisibleWebsite !== false ? 1 : 0;
        const bVis = b?.isVisibleWebsite !== false ? 1 : 0;
        return bVis - aVis;
      });

      for (const product of candidates) {
        const prodStatus = String(product.status || "").toLowerCase();
        if (
          product.isVisibleWebsite === false ||
          prodStatus === "inactive" ||
          prodStatus === "discontinued"
        ) {
          continue;
        }

        // Verify parent subcategory & category are active/visible
        let parentBlocked = false;
        if (product.subcategoryId || product.subcategoryName) {
          const subConds: any[] = [];
          if (product.subcategoryId) subConds.push({ id: String(product.subcategoryId) });
          if (product.subcategoryName) {
            subConds.push({
              name: new RegExp(`^${escapeRegex(String(product.subcategoryName).trim())}$`, "i"),
            });
          }
          const subDoc: any = await Subcategory.findOne({ $or: subConds })
            .select("status isVisibleWebsite")
            .lean();
          if (
            subDoc &&
            (subDoc.isVisibleWebsite === false ||
              String(subDoc.status || "").toLowerCase() === "inactive")
          ) {
            parentBlocked = true;
          }
        }

        if (!parentBlocked && product.category) {
          const catDoc: any = await Category.findOne({
            $or: [
              { name: new RegExp(`^${escapeRegex(String(product.category).trim())}$`, "i") },
              { slug: String(product.category).trim().toLowerCase() },
            ],
          })
            .select("status isVisibleWebsite")
            .lean();
          if (
            catDoc &&
            (catDoc.isVisibleWebsite === false ||
              String(catDoc.status || "").toLowerCase() === "inactive")
          ) {
            parentBlocked = true;
          }
        }

        if (!parentBlocked) {
          return serializePlainProduct(product);
        }
      }

      return { __notFound: true };
    },
    120
  );

  if (!data || (data as any).__notFound) return null;
  return data;
}

/**
 * When a legacy/discontinued/hidden product URL is requested (e.g. old color or inactive SKU
 * still indexed in Google), look up an active, website-visible sibling of the EXACT SAME
 * product (matching `colorGroupId` or exact `name` + `subcategoryName`) so we can 308
 * redirect visitors & Googlebot to the live product instead of returning a dead 404.
 *
 * Returns null if no exact active sibling exists (truly removed products still return 404,
 * avoiding Soft 404s).
 */
export async function findActiveReplacementProduct(
  rawProductId: string
): Promise<any | null> {
  const decoded = decodeURIComponent(rawProductId || "").trim();
  if (!decoded) return null;

  const { data } = await getOrSetCache(
    `rn:seo:replacement:v2:${decoded.toLowerCase()}`,
    300,
    async () => {
      await connectDB();
      const escaped = escapeRegex(decoded);
      const orConds: any[] = [
        { id: decoded },
        { slug: decoded },
        { code: decoded },
        { skuCode: decoded },
        { urlKey: decoded },
        { article: decoded },
        { code: new RegExp(`^${escaped}$`, "i") },
        { skuCode: new RegExp(`^${escaped}$`, "i") },
        { urlKey: new RegExp(`^${escaped}$`, "i") },
        { slug: new RegExp(`^${escaped}$`, "i") },
      ];

      const lastHyphenIdx = decoded.lastIndexOf("-");
      if (lastHyphenIdx > 0 && lastHyphenIdx < decoded.length - 3) {
        const trailingToken = decoded.slice(lastHyphenIdx + 1).trim();
        if (/^[a-z0-9]{5,20}$/i.test(trailingToken) && /\d/.test(trailingToken)) {
          const tokenEsc = escapeRegex(trailingToken);
          orConds.push(
            { code: new RegExp(`^${tokenEsc}$`, "i") },
            { skuCode: new RegExp(`^${tokenEsc}$`, "i") },
            { id: trailingToken }
          );
        }
      }

      if (!Number.isNaN(Number(decoded))) {
        orConds.push({ id: Number(decoded) });
      }
      if (mongoose.isValidObjectId(decoded) && decoded.length === 24) {
        orConds.push({ _id: new mongoose.Types.ObjectId(decoded) });
      }

      let discontinued: any = await Product.findOne({ $or: orConds })
        .select("id code name colorGroupId subcategoryId subcategoryName category")
        .lean();
      if (!discontinued && !Number.isNaN(Number(decoded))) {
        discontinued = await Product.collection.findOne({
          $or: [
            { id: Number(decoded) },
            { id: decoded },
            { idNumeric: Number(decoded) },
          ],
        });
      }

      if (!discontinued) return { __none: true };

      const activeFilter = {
        status: { $nin: INACTIVE_STATUSES },
        isVisibleWebsite: { $ne: false },
      };

      const candidateQueries: any[] = [];
      const groupId = String(discontinued.colorGroupId || "").trim();
      const prodName = String(discontinued.name || "").trim();
      const subName = String(discontinued.subcategoryName || "").trim();
      const subId = String(discontinued.subcategoryId || "").trim();

      if (groupId && groupId !== "-" && groupId.toLowerCase() !== "na") {
        candidateQueries.push({ ...activeFilter, colorGroupId: groupId });
      }
      if (prodName && (subName || subId)) {
        const subFilter = subId
          ? { $or: [{ subcategoryId: subId }, ...(subName ? [{ subcategoryName: new RegExp(`^${escapeRegex(subName)}$`, "i") }] : [])] }
          : { subcategoryName: new RegExp(`^${escapeRegex(subName)}$`, "i") };
        candidateQueries.push({
          ...activeFilter,
          name: new RegExp(`^${escapeRegex(prodName)}$`, "i"),
          ...subFilter,
        });
        // Also match base product name before " - " (e.g. "PVC Garden Pipe Heavy - Yellow" -> "PVC Garden Pipe Heavy - Green")
        const baseName = prodName.split(/\s+-\s+/)[0].trim();
        if (baseName && baseName.length >= 8 && baseName.toLowerCase() !== prodName.toLowerCase()) {
          candidateQueries.push({
            ...activeFilter,
            name: new RegExp(`^${escapeRegex(baseName)}(?:\\s+-\\s+|$)`, "i"),
            ...subFilter,
          });
        }
      }

      for (const q of candidateQueries) {
        const candidates: any[] = await Product.find(q)
          .select("id code skuCode urlKey slug name subcategoryName subcategoryId subcategory category status isVisibleWebsite")
          .sort({ stock: -1, id: 1 })
          .limit(5)
          .lean();

        for (const cand of candidates) {
          // Verify parent subcategory & category are active/visible
          if (cand.subcategoryId || cand.subcategoryName) {
            const subConds: any[] = [];
            if (cand.subcategoryId) subConds.push({ id: String(cand.subcategoryId) });
            if (cand.subcategoryName) {
              subConds.push({
                name: new RegExp(`^${escapeRegex(String(cand.subcategoryName).trim())}$`, "i"),
              });
            }
            const subDoc: any = await Subcategory.findOne({ $or: subConds })
              .select("status isVisibleWebsite")
              .lean();
            if (
              subDoc &&
              (subDoc.isVisibleWebsite === false ||
                String(subDoc.status || "").toLowerCase() === "inactive")
            ) {
              continue;
            }
          }

          if (cand.category) {
            const catDoc: any = await Category.findOne({
              $or: [
                { name: new RegExp(`^${escapeRegex(String(cand.category).trim())}$`, "i") },
                { slug: String(cand.category).trim().toLowerCase() },
              ],
            })
              .select("status isVisibleWebsite")
              .lean();
            if (
              catDoc &&
              (catDoc.isVisibleWebsite === false ||
                String(catDoc.status || "").toLowerCase() === "inactive")
            ) {
              continue;
            }
          }

          return serializePlainProduct(cand);
        }
      }

      return { __none: true };
    },
    300
  );

  if (!data || (data as any).__none) return null;
  return data;
}

/**
 * Fetch all active, website-visible products whose category & subcategory are active/visible.
 * Shared across Google Merchant XML Feed and Split Sitemaps for 100% URL/catalog consistency.
 */
export async function getActivePublicProducts(options?: {
  excludeOutOfStock?: boolean;
  selectFields?: string;
}) {
  await connectDB();

  const [inactiveCategories, subcategories] = await Promise.all([
    Category.find({
      $or: [
        { status: /^inactive$/i },
        { isVisibleWebsite: false },
      ],
    })
      .select("id name slug")
      .lean(),
    Subcategory.find({
      status: { $ne: "Inactive" },
      isVisibleWebsite: { $ne: false },
    })
      .select("id name slug categoryId categoryName")
      .lean(),
  ]);

  const inactiveCatNames = new Set(
    (inactiveCategories || [])
      .map((c: any) => String(c.name || "").toLowerCase().trim())
      .filter(Boolean)
  );
  const inactiveCatSlugs = new Set(
    (inactiveCategories || [])
      .map((c: any) => String(c.slug || "").toLowerCase().trim())
      .filter(Boolean)
  );
  const activeSubIds = new Set(
    (subcategories || []).map((s: any) => String(s.id || "")).filter(Boolean)
  );
  const activeSubNames = new Set(
    (subcategories || [])
      .map((s: any) => String(s.name || "").toLowerCase().trim())
      .filter(Boolean)
  );

  const excludedStatuses = options?.excludeOutOfStock
    ? SITEMAP_EXCLUDED_STATUSES
    : INACTIVE_STATUSES;

  const query = Product.find({
    status: { $nin: excludedStatuses },
    isVisibleWebsite: { $ne: false },
  });

  if (options?.selectFields) {
    query.select(options.selectFields);
  }

  const products: any[] = await query.sort({ id: 1 }).lean();

  return (products || []).filter((p: any) => {
    if (!Boolean(p.slug || p.id || p.code)) return false;

    const sId = String(p.subcategoryId || "").trim();
    const sName = String(p.subcategoryName || p.subcategory || "").toLowerCase().trim();
    if (sId && activeSubIds.size > 0 && !activeSubIds.has(sId)) return false;
    if (!sId && sName && activeSubNames.size > 0 && !activeSubNames.has(sName)) return false;

    const cName = String(p.category || "").toLowerCase().trim();
    if (cName && (inactiveCatNames.has(cName) || inactiveCatSlugs.has(cName))) {
      return false;
    }

    return true;
  });
}
