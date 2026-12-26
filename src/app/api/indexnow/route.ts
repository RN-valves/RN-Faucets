import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/security";
import {
  getAllSitemapProductEntries,
  getPagesSitemapEntries,
} from "@/lib/sitemapData";

export const dynamic = "force-dynamic";

const INDEXNOW_HOST = "rnvalves.com";
const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY || "rnvalves-indexnow-key-8f4a9c2e1b7d3e6f";
const INDEXNOW_KEY_LOCATION = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`;
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS_PER_BATCH = 10000;

export async function POST(request: Request) {
  try {
    const providedKey = request.headers.get("x-indexnow-key")?.trim();
    const isKeyValid = Boolean(providedKey && providedKey === INDEXNOW_KEY);
    if (!isKeyValid) {
      const admin = await requireAdminAuth(request);
      if (!admin) {
        return NextResponse.json(
          { error: "Unauthorized. Admin auth or valid x-indexnow-key required." },
          { status: 401 }
        );
      }
    }

    let customUrls: string[] | null = null;
    try {
      const body = await request.json();
      if (Array.isArray(body?.urls) && body.urls.length > 0) {
        customUrls = body.urls
          .map((u: unknown) => String(u || "").trim())
          .filter((u: string) => u.startsWith(`https://${INDEXNOW_HOST}`));
      }
    } catch {
      // Empty body -> submit full sitemap URL list
    }

    let urlList: string[];
    if (customUrls && customUrls.length > 0) {
      urlList = Array.from(new Set(customUrls));
    } else {
      const [pageEntries, productEntries] = await Promise.all([
        getPagesSitemapEntries(),
        getAllSitemapProductEntries(),
      ]);
      urlList = Array.from(
        new Set([
          ...pageEntries.map((e) => e.loc),
          ...productEntries.map((e) => e.loc),
        ])
      );
    }

    if (urlList.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No URLs found to submit." },
        { status: 400 }
      );
    }

    const batches: Array<{ count: number; status: number; ok: boolean }> = [];
    for (let i = 0; i < urlList.length; i += MAX_URLS_PER_BATCH) {
      const chunk = urlList.slice(i, i + MAX_URLS_PER_BATCH);
      const res = await fetch(INDEXNOW_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify({
          host: INDEXNOW_HOST,
          key: INDEXNOW_KEY,
          keyLocation: INDEXNOW_KEY_LOCATION,
          urlList: chunk,
        }),
      });
      batches.push({
        count: chunk.length,
        status: res.status,
        ok: res.ok || res.status === 202,
      });
    }

    const allOk = batches.every((b) => b.ok);
    return NextResponse.json(
      {
        ok: allOk,
        submittedCount: urlList.length,
        keyLocation: INDEXNOW_KEY_LOCATION,
        batches,
      },
      { status: allOk ? 200 : 502 }
    );
  } catch (err: any) {
    console.error("IndexNow submission error:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to submit URLs to IndexNow" },
      { status: 500 }
    );
  }
}
