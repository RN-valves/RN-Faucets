export const SITE_BASE_URL = "https://rnvalves.com";

export interface ProductUrlLike {
  urlKey?: string | null;
  slug?: string | null;
  name?: string | null;
  code?: string | null;
  skuCode?: string | null;
  id?: string | number | null;
  subcategoryName?: string | null;
  subcategory?: string | null;
  category?: string | null;
}

/**
 * Clean, lowercase, hyphenated URL segment helper shared across
 * client components, SSR metadata, sitemaps, and Google Merchant feed.
 */
export function slugifyUrlSegment(str?: string | null, fallback = "collection"): string {
  const cleaned = String(str ?? "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/(^-|-$)/g, "");
  return cleaned || fallback;
}

/**
 * Resolve the SEO-friendly product slug segment (without leading slash).
 * Priority:
 *   1. Clean stored `urlKey` (e.g. "sink-cock-wall-mounted-with-flange-rng2p19a09")
 *   2. Clean stored `slug`
 *   3. Generated from `name` + `code`/`skuCode`
 *   4. Fallback to `code` / `skuCode` / `id`
 */
export function buildProductSlug(product?: ProductUrlLike | null): string {
  if (!product) return "";

  const rawUrlKey = String(product.urlKey || "").trim();
  if (rawUrlKey) {
    const cleanKey = slugifyUrlSegment(rawUrlKey, "");
    if (cleanKey) return cleanKey;
  }

  const rawSlug = String(product.slug || "").trim();
  if (rawSlug) {
    const cleanSlug = slugifyUrlSegment(rawSlug, "");
    if (cleanSlug) return cleanSlug;
  }

  const sku = String(product.code || product.skuCode || "").trim();
  const skuSlug = slugifyUrlSegment(sku, "");
  const nameSlug = slugifyUrlSegment(product.name || "", "");

  if (nameSlug && skuSlug) {
    let combined = nameSlug.endsWith(`-${skuSlug}`) || nameSlug === skuSlug
      ? nameSlug
      : `${nameSlug}-${skuSlug}`;
    if (combined.length > 110 && combined.endsWith(`-${skuSlug}`)) {
      const prefixMax = Math.max(20, 110 - skuSlug.length - 1);
      const prefix = combined.slice(0, prefixMax).replace(/-+$/, "");
      combined = `${prefix}-${skuSlug}`;
    }
    return combined;
  }

  if (nameSlug) return nameSlug;
  if (skuSlug) return skuSlug;
  return String(product.id ?? "").trim();
}

export function getProductCategorySlug(
  product?: ProductUrlLike | null,
  fallbackCategory?: string | null
): string {
  return slugifyUrlSegment(
    product?.subcategoryName ||
      product?.subcategory ||
      fallbackCategory ||
      product?.category ||
      "collection",
    "collection"
  );
}

/**
 * Relative SEO-friendly product path: /faucets/{collection-slug}/{product-slug}
 */
export function getProductPath(
  product?: ProductUrlLike | null,
  fallbackCategory?: string | null
): string {
  const catSlug = getProductCategorySlug(product, fallbackCategory);
  const prodSlug = buildProductSlug(product);
  return `/faucets/${encodeURIComponent(catSlug)}/${encodeURIComponent(prodSlug)}`;
}

/**
 * Absolute canonical SEO product URL: https://rnvalves.com/faucets/{collection-slug}/{product-slug}
 */
export function getCanonicalProductUrl(
  product?: ProductUrlLike | null,
  fallbackCategory?: string | null
): string {
  return `${SITE_BASE_URL}${getProductPath(product, fallbackCategory)}`;
}
