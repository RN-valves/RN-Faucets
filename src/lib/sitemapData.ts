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

export async function getPagesSitemapEntries(): Promise<SitemapUrlEntry[]> {
  const nowIso = new Date().toISOString();

  const staticRoutes: SitemapUrlEntry[] = [
    { loc: SITE_BASE_URL, lastmod: nowIso, changefreq: "daily", priority: "1.0" },
    { loc: `${SITE_BASE_URL}/about-us`, lastmod: nowIso, changefreq: "monthly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/quality`, lastmod: nowIso, changefreq: "monthly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/r-and-d`, lastmod: nowIso, changefreq: "monthly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/faucets`, lastmod: nowIso, changefreq: "daily", priority: "0.9" },
    { loc: `${SITE_BASE_URL}/catalogues`, lastmod: nowIso, changefreq: "weekly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/blogs`, lastmod: nowIso, changefreq: "weekly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/contact-us`, lastmod: nowIso, changefreq: "monthly", priority: "0.8" },
    { loc: `${SITE_BASE_URL}/enquire-now`, lastmod: nowIso, changefreq: "monthly", priority: "0.7" },
    { loc: `${SITE_BASE_URL}/business-user-registration`, lastmod: nowIso, changefreq: "monthly", priority: "0.7" },
    { loc: `${SITE_BASE_URL}/retail-user-registration`, lastmod: nowIso, changefreq: "monthly", priority: "0.6" },
    { loc: `${SITE_BASE_URL}/store-locator`, lastmod: nowIso, changefreq: "monthly", priority: "0.7" },
    { loc: `${SITE_BASE_URL}/career`, lastmod: nowIso, changefreq: "monthly", priority: "0.6" },
    { loc: `${SITE_BASE_URL}/certificates`, lastmod: nowIso, changefreq: "monthly", priority: "0.6" },
    { loc: `${SITE_BASE_URL}/corporate-social-responsibility`, lastmod: nowIso, changefreq: "monthly", priority: "0.6" },
    { loc: `${SITE_BASE_URL}/warranty-policy`, lastmod: nowIso, changefreq: "yearly", priority: "0.5" },
    { loc: `${SITE_BASE_URL}/privacy-policy`, lastmod: nowIso, changefreq: "yearly", priority: "0.4" },
    { loc: `${SITE_BASE_URL}/return-refund-policy`, lastmod: nowIso, changefreq: "yearly", priority: "0.4" },
    { loc: `${SITE_BASE_URL}/terms-conditions`, lastmod: nowIso, changefreq: "yearly", priority: "0.4" },
  ];

  try {
    await connectDB();
    const [categories, subcategories, blogs] = await Promise.all([
      Category.find({
        status: { $ne: "Inactive" },
        isVisibleWebsite: { $ne: false },
      })
        .select("slug id updatedAt")
        .lean(),
      Subcategory.find({
        status: { $ne: "Inactive" },
        isVisibleWebsite: { $ne: false },
      })
        .select("slug id updatedAt")
        .lean(),
      Blog.find({
        status: "Published",
        robots: { $not: /noindex/i },
      })
        .select("slug id updatedAt publishedAt")
        .lean(),
    ]);

    const categoryUrls: SitemapUrlEntry[] = (categories || [])
      .filter((c: any) => Boolean(String(c.slug || "").trim()))
      .map((c: any) => ({
        loc: `${SITE_BASE_URL}/faucets/${encodeURIComponent(String(c.slug).trim())}`,
        lastmod: c.updatedAt ? new Date(c.updatedAt).toISOString() : nowIso,
        changefreq: "weekly",
        priority: "0.85",
      }));

    const subcategoryUrls: SitemapUrlEntry[] = (subcategories || [])
      .filter((s: any) => Boolean(String(s.slug || "").trim()))
      .map((s: any) => ({
        loc: `${SITE_BASE_URL}/faucets/${encodeURIComponent(String(s.slug).trim())}`,
        lastmod: s.updatedAt ? new Date(s.updatedAt).toISOString() : nowIso,
        changefreq: "weekly",
        priority: "0.8",
      }));

    const blogUrls: SitemapUrlEntry[] = (blogs || [])
      .filter((b: any) => Boolean(String(b.slug || "").trim()))
      .map((b: any) => ({
        loc: `${SITE_BASE_URL}/blogs/${encodeURIComponent(String(b.slug).trim())}`,
        lastmod: b.updatedAt
          ? new Date(b.updatedAt).toISOString()
          : b.publishedAt
          ? new Date(b.publishedAt).toISOString()
          : nowIso,
        changefreq: "monthly",
        priority: "0.7",
      }));

    return [...staticRoutes, ...categoryUrls, ...subcategoryUrls, ...blogUrls];
  } catch (err) {
    console.error("Pages sitemap generation fallback:", err);
    return staticRoutes;
  }
}

export async function getAllSitemapProductEntries(): Promise<SitemapUrlEntry[]> {
  const nowIso = new Date().toISOString();
  const products = await getActivePublicProducts({
    excludeOutOfStock: true,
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
      lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString() : nowIso,
      changefreq: "weekly",
      priority: "0.75",
    });
  }

  return entries;
}
