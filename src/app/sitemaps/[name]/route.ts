import { NextResponse } from "next/server";
import {
  PRODUCTS_PER_SITEMAP,
  buildUrlSetXml,
  getAllSitemapProductEntries,
  getPagesSitemapEntries,
} from "@/lib/sitemapData";

export const revalidate = 3600;
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    const cleaned = decodeURIComponent(name || "").trim().toLowerCase();

    if (cleaned === "pages.xml") {
      const entries = await getPagesSitemapEntries();
      const xml = buildUrlSetXml(entries);
      return new NextResponse(xml, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          "X-Url-Count": String(entries.length),
        },
      });
    }

    const match = cleaned.match(/^products-(\d+)\.xml$/);
    if (match) {
      const pageNum = parseInt(match[1], 10);
      if (!Number.isFinite(pageNum) || pageNum < 1) {
        return new NextResponse("Not Found", { status: 404 });
      }

      const allProducts = await getAllSitemapProductEntries();
      const start = (pageNum - 1) * PRODUCTS_PER_SITEMAP;
      const slice = allProducts.slice(start, start + PRODUCTS_PER_SITEMAP);

      if (slice.length === 0 && pageNum > 1) {
        return new NextResponse("Not Found", { status: 404 });
      }

      const xml = buildUrlSetXml(slice);
      return new NextResponse(xml, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          "X-Url-Count": String(slice.length),
        },
      });
    }

    return new NextResponse("Not Found", { status: 404 });
  } catch (err) {
    console.error("Child sitemap generation error:", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
