import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Subcategory from "@/models/Subcategory";
import { escapeRegex } from "@/lib/security";
import { getOrSetCache } from "@/lib/redis";

export const SITE_BASE_URL = "https://rnvalves.com";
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
  return (
    String(str || "collection")
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "collection"
  );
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
  const catSlug = slugifySegment(
    product?.subcategoryName ||
      product?.subcategory ||
      fallbackCategory ||
      product?.category ||
      "collection"
  );
  const identifier = String(product?.slug || product?.id || product?.code || "").trim();
  return `${SITE_BASE_URL}/faucets/${catSlug}/${encodeURIComponent(identifier)}`;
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
    `rn:seo:product:v2:${decoded.toLowerCase()}`,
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

      let product: any = await Product.findOne({ $or: orConds }).lean();
      if (!product && !Number.isNaN(Number(decoded))) {
        product = await Product.collection.findOne({
          $or: [
            { id: Number(decoded) },
            { id: decoded },
            { idNumeric: Number(decoded) },
          ],
        });
      }

      if (!product) return { __notFound: true };

      const prodStatus = String(product.status || "").toLowerCase();
      if (
        product.isVisibleWebsite === false ||
        prodStatus === "inactive" ||
        prodStatus === "discontinued"
      ) {
        return { __notFound: true };
      }

      // Verify parent subcategory & category are active/visible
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
          return { __notFound: true };
        }
      }

      if (product.category) {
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
          return { __notFound: true };
        }
      }

      return serializePlainProduct(product);
    },
    120
  );

  if (!data || (data as any).__notFound) return null;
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
