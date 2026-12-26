import { NextResponse } from "next/server";
import { SITE_BASE_URL } from "@/lib/productSeo";
import {
  PRODUCTS_PER_SITEMAP,
  buildSitemapIndexXml,
  getAllSitemapProductEntries,
} from "@/lib/sitemapData";

export const revalidate = 3600;
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const nowIso = new Date().toISOString();
    const productEntries = await getAllSitemapProductEntries();
    const productChunks = Math.max(
      1,
      Math.ceil(productEntries.length / PRODUCTS_PER_SITEMAP)
    );

    const sitemaps: Array<{ loc: string; lastmod: string }> = [
      {
        loc: `${SITE_BASE_URL}/sitemaps/static-pages.xml`,
        lastmod: nowIso,
      },
      {
        loc: `${SITE_BASE_URL}/sitemaps/categories.xml`,
        lastmod: nowIso,
      },
      {
        loc: `${SITE_BASE_URL}/sitemaps/collections.xml`,
        lastmod: nowIso,
      },
      {
        loc: `${SITE_BASE_URL}/sitemaps/blogs.xml`,
        lastmod: nowIso,
      },
    ];

    for (let i = 1; i <= productChunks; i++) {
      sitemaps.push({
        loc: `${SITE_BASE_URL}/sitemaps/products-${i}.xml`,
        lastmod: nowIso,
      });
    }

    const xml = buildSitemapIndexXml(sitemaps);

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("Sitemap index generation error:", err);
    const nowIso = new Date().toISOString();
    const fallbackXml = buildSitemapIndexXml([
      {
        loc: `${SITE_BASE_URL}/sitemaps/static-pages.xml`,
        lastmod: nowIso,
      },
      {
        loc: `${SITE_BASE_URL}/sitemaps/blogs.xml`,
        lastmod: nowIso,
      },
    ]);
    return new NextResponse(fallbackXml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=300",
      },
    });
  }
}
