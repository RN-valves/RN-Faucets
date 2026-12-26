import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Subcategory from "@/models/Subcategory";
import Blog from "@/models/Blog";
import {
  SITE_BASE_URL,
  getActivePublicProducts,
  resolveCanonicalProductUrl,
} from "@/lib/productSeo";

export const PRODUCTS_PER_SITEMAP = 1500;

export interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: string;
}

export function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildUrlSetXml(entries: SitemapUrlEntry[]): string {
  const seen = new Set<string>();
  const urlNodes: string[] = [];

  for (const item of entries) {
    if (!item.loc || seen.has(item.loc)) continue;
    seen.add(item.loc);
    urlNodes.push(
      [
        "  <url>",
        `    <loc>${escapeXml(item.loc)}</loc>`,
        `    <lastmod>${escapeXml(item.lastmod)}</lastmod>`,
        `    <changefreq>${item.changefreq}</changefreq>`,
        `    <priority>${item.priority}</priority>`,
        "  </url>",
      ].join("\n")
    );
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlNodes.join("\n"),
    "</urlset>",
  ].join("\n");
}

export function buildSitemapIndexXml(
  sitemaps: Array<{ loc: string; lastmod: string }>
): string {
  const nodes = sitemaps.map((sm) =>
    [
      "  <sitemap>",
      `    <loc>${escapeXml(sm.loc)}</loc>`,
      `    <lastmod>${escapeXml(sm.lastmod)}</lastmod>`,
      "  </sitemap>",
    ].join("\n")
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    nodes.join("\n"),
    "</sitemapindex>",
  ].join("\n");
}

// Stable release date for static pages so Google does not ignore lastmod
const STATIC_LASTMOD = "2026-12-26T00:00:00.000Z";

export function getStaticSitemapEntries(): SitemapUrlEntry[] {
  return [
    { loc: SITE_BASE_URL, lastmod: STATIC_LASTMOD, changefreq: "daily", priority: "1.0" },
    { loc: `${SITE_BASE_URL}/about-us`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/quality`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/r-and-d`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/faucets`, lastmod: STATIC_LASTMOD, changefreq: "daily", priority: "0.9" },
    { loc: `${SITE_BASE_URL}/faucets/all`, lastmod: STATIC_LASTMOD, changefreq: "daily", priority: "0.9" },
    { loc: `${SITE_BASE_URL}/catalogues`, lastmod: STATIC_LASTMOD, changefreq: "weekly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/blogs`, lastmod: STATIC_LASTMOD, changefreq: "weekly", priority: "0.85" },
    { loc: `${SITE_BASE_URL}/contact-us`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/enquire-now`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.7" },
    { loc: `${SITE_BASE_URL}/business-user-registration`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.7" },
    { loc: `${SITE_BASE_URL}/retail-user-registration`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.6" },
    { loc: `${SITE_BASE_URL}/store-locator`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.7" },
    { loc: `${SITE_BASE_URL}/career`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.6" },
    { loc: `${SITE_BASE_URL}/certificates`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.6" },
    { loc: `${SITE_BASE_URL}/corporate-social-responsibility`, lastmod: STATIC_LASTMOD, changefreq: "monthly", priority: "0.6" },
    { loc: `${SITE_BASE_URL}/warranty-policy`, lastmod: STATIC_LASTMOD, changefreq: "yearly", priority: "0.5" },
    { loc: `${SITE_BASE_URL}/privacy-policy`, lastmod: STATIC_LASTMOD, changefreq: "yearly", priority: "0.4" },
    { loc: `${SITE_BASE_URL}/return-refund-policy`, lastmod: STATIC_LASTMOD, changefreq: "yearly", priority: "0.4" },
    { loc: `${SITE_BASE_URL}/terms-conditions`, lastmod: STATIC_LASTMOD, changefreq: "yearly", priority: "0.4" },
    { loc: `${SITE_BASE_URL}/site-map`, lastmod: STATIC_LASTMOD, changefreq: "weekly", priority: "0.5" },
  ];
}

export async function getCategorySitemapEntries(): Promise<SitemapUrlEntry[]> {
  try {
    await connectDB();
    const categories = await Category.find({
      status: { $ne: "Inactive" },
      isVisibleWebsite: { $ne: false },
    })
      .select("slug id updatedAt")
      .lean();

    const entries: SitemapUrlEntry[] = [];
    for (const c of categories || []) {
      const slug = String((c as any).slug || "").trim();
      if (!slug) continue;
      const lastmod = (c as any).updatedAt
        ? new Date((c as any).updatedAt).toISOString()
        : STATIC_LASTMOD;
      const encoded = encodeURIComponent(slug);
      entries.push(
        {
          loc: `${SITE_BASE_URL}/${encoded}`,
          lastmod,
          changefreq: "weekly",
          priority: "0.85",
        },
        {
          loc: `${SITE_BASE_URL}/faucets/${encoded}`,
          lastmod,
          changefreq: "weekly",
          priority: "0.85",
        }
      );
    }
    return entries;
  } catch (err) {
    console.error("Category sitemap generation error:", err);
    return [];
  }
}

export async function getCollectionSitemapEntries(): Promise<SitemapUrlEntry[]> {
  try {
    await connectDB();
    const subcategories = await Subcategory.find({
      status: { $ne: "Inactive" },
      isVisibleWebsite: { $ne: false },
    })
      .select("slug id updatedAt")
      .lean();

    return (subcategories || [])
      .filter((s: any) => Boolean(String(s.slug || "").trim()))
      .map((s: any) => ({
        loc: `${SITE_BASE_URL}/faucets/${encodeURIComponent(String(s.slug).trim())}`,
        lastmod: s.updatedAt ? new Date(s.updatedAt).toISOString() : STATIC_LASTMOD,
        changefreq: "weekly" as const,
        priority: "0.8",
      }));
  } catch (err) {
    console.error("Collection sitemap generation error:", err);
    return [];
  }
}

export async function getBlogSitemapEntries(): Promise<SitemapUrlEntry[]> {
  const indexEntry: SitemapUrlEntry = {
    loc: `${SITE_BASE_URL}/blogs`,
    lastmod: STATIC_LASTMOD,
    changefreq: "weekly",
    priority: "0.85",
  };
  try {
    await connectDB();
    const blogs = await Blog.find({
      status: "Published",
      robots: { $not: /noindex/i },
    })
      .select("slug id updatedAt publishedAt")
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    const blogUrls: SitemapUrlEntry[] = (blogs || [])
      .filter((b: any) => Boolean(String(b.slug || "").trim()))
      .map((b: any) => ({
        loc: `${SITE_BASE_URL}/blogs/${encodeURIComponent(String(b.slug).trim())}`,
        lastmod: b.updatedAt
          ? new Date(b.updatedAt).toISOString()
          : b.publishedAt
          ? new Date(b.publishedAt).toISOString()
          : STATIC_LASTMOD,
        changefreq: "monthly" as const,
        priority: "0.75",
      }));

    return [indexEntry, ...blogUrls];
  } catch (err) {
    console.error("Blog sitemap generation error:", err);
    return [indexEntry];
  }
}

export async function getPagesSitemapEntries(): Promise<SitemapUrlEntry[]> {
  const staticRoutes = getStaticSitemapEntries();
  const [categoryUrls, collectionUrls, blogUrls] = await Promise.all([
    getCategorySitemapEntries(),
    getCollectionSitemapEntries(),
    getBlogSitemapEntries(),
  ]);
  return [...staticRoutes, ...categoryUrls, ...collectionUrls, ...blogUrls];
}

export async function getAllSitemapProductEntries(): Promise<SitemapUrlEntry[]> {
  const products = await getActivePublicProducts({
    excludeOutOfStock: false,
    selectFields: "id slug urlKey name code skuCode category subcategory subcategoryId subcategoryName updatedAt",
  });

  const seen = new Set<string>();
  const entries: SitemapUrlEntry[] = [];

  for (const p of products) {
    const loc = resolveCanonicalProductUrl(p);
    if (!loc || seen.has(loc)) continue;
    seen.add(loc);
    entries.push({
      loc,
      lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString() : STATIC_LASTMOD,
      changefreq: "weekly",
      priority: "0.75",
    });
  }

  return entries;
}
