import { NextResponse } from "next/server";
import {
  BRAND_NAME,
  SITE_BASE_URL,
  getActivePublicProducts,
  isProductInStock,
  resolveAbsoluteImageUrl,
  resolveCanonicalProductUrl,
  resolveProductPrice,
} from "@/lib/productSeo";

export const revalidate = 3600; // Refresh feed every 1 hour (supports daily Merchant Center fetches)
export const dynamic = "force-dynamic";

function sanitizeXmlText(input: unknown, maxLen?: number): string {
  const cleaned = String(input ?? "")
    // Strip HTML tags
    .replace(/<[^>]*>/g, " ")
    // Strip illegal XML 1.0 control characters
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const clipped = maxLen && cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 1).trim()}…` : cleaned;

  return clipped
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function normalizeTitle(rawName: string, color?: string, size?: string): string {
  let title = String(rawName || "").replace(/\s+/g, " ").trim();
  if (!title) return "";

  // Avoid Google Merchant ALL-CAPS disapproval if a title is entirely uppercase
  const letters = title.replace(/[^A-Za-z]/g, "");
  if (letters.length >= 6 && letters === letters.toUpperCase()) {
    title = title
      .toLowerCase()
      .replace(/\b([a-z])/g, (m) => m.toUpperCase())
      .replace(/\b(Rn|Ptmt|Cp|Upvc|Cpvc|Pvc|Abs|Ss)\b/g, (m) => m.toUpperCase());
  }

  const lower = title.toLowerCase();
  const cleanColor = String(color || "").trim();
  if (
    cleanColor &&
    cleanColor !== "-" &&
    cleanColor.toLowerCase() !== "na" &&
    !lower.includes(cleanColor.toLowerCase()) &&
    title.length + cleanColor.length + 3 <= 150
  ) {
    title = `${title} - ${cleanColor}`;
  }

  const cleanSize = String(size || "").trim();
  if (
    cleanSize &&
    cleanSize !== "-" &&
    cleanSize.toLowerCase() !== "na" &&
    !title.toLowerCase().includes(cleanSize.toLowerCase()) &&
    title.length + cleanSize.length + 3 <= 150
  ) {
    title = `${title} (${cleanSize})`;
  }

  return title.slice(0, 150).trim();
}

function mapGoogleProductCategory(category?: string, subcategory?: string): string {
  const combined = `${category || ""} ${subcategory || ""}`.toLowerCase();

  if (combined.includes("ball valve") || combined.includes("valve")) {
    return "Hardware > Plumbing > Plumbing Valves";
  }
  if (combined.includes("shower") || combined.includes("diverter")) {
    return "Hardware > Plumbing > Plumbing Fixtures > Showerheads";
  }
  if (combined.includes("cistern") || combined.includes("seat cover")) {
    return "Hardware > Plumbing > Plumbing Fixtures > Toilets & Bidets";
  }
  if (
    combined.includes("health faucet") ||
    combined.includes("jet spray") ||
    combined.includes("hygiene") ||
    combined.includes("cp accessories")
  ) {
    return "Home & Garden > Bathroom Accessories";
  }
  if (combined.includes("garden pipe") || combined.includes("waste pipe") || combined.includes("ptmt accessories")) {
    return "Hardware > Plumbing > Plumbing Fixture Hardware & Parts";
  }
  return "Hardware > Plumbing > Plumbing Fixture Hardware & Parts > Faucets";
}

function buildDescription(p: any): string {
  const parts: string[] = [];
  const rawDesc = String(p.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (rawDesc) {
    parts.push(rawDesc);
  }

  if (Array.isArray(p.bullets) && p.bullets.length > 0) {
    const cleanBullets = p.bullets
      .map((b: any) => String(b || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .slice(0, 5);
    if (cleanBullets.length > 0) {
      parts.push(cleanBullets.join(". "));
    }
  }

  const specs: string[] = [];
  if (p.category) specs.push(`Category: ${p.category}`);
  if (p.subcategoryName || p.subcategory) specs.push(`Series: ${p.subcategoryName || p.subcategory}`);
  if (p.material) specs.push(`Material: ${p.material}`);
  if (p.colorName && p.colorName !== "-") specs.push(`Finish/Color: ${p.colorName}`);
  if (p.size && p.size !== "-") specs.push(`Size: ${p.size}`);
  if (Number(p.residentialWarranty) > 0) {
    specs.push(`Residential Warranty: ${p.residentialWarranty} Years`);
  }
  if (p.code) specs.push(`SKU: ${p.code}`);

  if (parts.length === 0) {
    parts.push(`${p.name} by ${BRAND_NAME}. Engineered for everyday durability and leak-free performance.`);
  }
  if (specs.length > 0) {
    parts.push(specs.join(" | "));
  }

  return parts.join(" — ");
}

export async function GET() {
  try {
    const products = await getActivePublicProducts({
      excludeOutOfStock: false,
      selectFields:
        "id slug urlKey name code skuCode article category subcategory subcategoryId subcategoryName price inSelling inMrp originalPrice inV1Mrp status stock isVisibleWebsite image gallery description bullets colorName material size onlyProductWtGm residentialWarranty colorGroupId productSizeId",
    });

    const seenIds = new Set<string>();
    const itemsXml: string[] = [];

    for (const p of products) {
      const sku = String(p.code || p.skuCode || p.id || "").trim().slice(0, 50);
      if (!sku || seenIds.has(sku)) continue;

      const price = resolveProductPrice(p);
      if (!price || price <= 0) continue;

      const primaryImage = resolveAbsoluteImageUrl(
        p.image || (Array.isArray(p.gallery) && p.gallery[0]) || ""
      );
      if (!primaryImage) continue;

      const title = normalizeTitle(p.name, p.colorName, p.size);
      if (!title) continue;

      seenIds.add(sku);

      const link = resolveCanonicalProductUrl(p);
      const description = buildDescription(p);
      const availability = isProductInStock(p) ? "in_stock" : "out_of_stock";
      const mpn = String(p.code || p.article || p.skuCode || sku).trim().slice(0, 70);
      const subcat = String(p.subcategoryName || p.subcategory || "").trim();
      const productType = [p.category, subcat].filter(Boolean).join(" > ");
      const googleCategory = mapGoogleProductCategory(p.category, subcat);

      const additionalImages: string[] = [];
      if (Array.isArray(p.gallery)) {
        for (const g of p.gallery) {
          const abs = resolveAbsoluteImageUrl(g);
          if (abs && abs !== primaryImage && !additionalImages.includes(abs)) {
            additionalImages.push(abs);
            if (additionalImages.length >= 9) break;
          }
        }
      }

      const lines: string[] = [
        "    <item>",
        `      <g:id>${sanitizeXmlText(sku, 50)}</g:id>`,
        `      <g:title>${sanitizeXmlText(title, 150)}</g:title>`,
        `      <g:description>${sanitizeXmlText(description, 5000)}</g:description>`,
        `      <g:link>${sanitizeXmlText(link)}</g:link>`,
        `      <g:image_link>${sanitizeXmlText(primaryImage)}</g:image_link>`,
      ];

      for (const addImg of additionalImages) {
        lines.push(`      <g:additional_image_link>${sanitizeXmlText(addImg)}</g:additional_image_link>`);
      }

      lines.push(
        `      <g:availability>${availability}</g:availability>`,
        `      <g:price>${price.toFixed(2)} INR</g:price>`,
        `      <g:brand>${sanitizeXmlText(BRAND_NAME)}</g:brand>`,
        `      <g:condition>new</g:condition>`,
        `      <g:mpn>${sanitizeXmlText(mpn, 70)}</g:mpn>`,
        `      <g:identifier_exists>false</g:identifier_exists>`,
        `      <g:google_product_category>${sanitizeXmlText(googleCategory)}</g:google_product_category>`
      );

      if (productType) {
        lines.push(`      <g:product_type>${sanitizeXmlText(productType, 750)}</g:product_type>`);
      }

      const cleanColor = String(p.colorName || "").trim();
      if (cleanColor && cleanColor !== "-" && cleanColor.toLowerCase() !== "na") {
        lines.push(`      <g:color>${sanitizeXmlText(cleanColor, 100)}</g:color>`);
      }

      const cleanMaterial = String(p.material || "").trim();
      if (cleanMaterial && cleanMaterial !== "-" && cleanMaterial.toLowerCase() !== "na") {
        lines.push(`      <g:material>${sanitizeXmlText(cleanMaterial, 200)}</g:material>`);
      }

      const cleanSize = String(p.size || "").trim();
      if (cleanSize && cleanSize !== "-" && cleanSize.toLowerCase() !== "na") {
        lines.push(`      <g:size>${sanitizeXmlText(cleanSize, 100)}</g:size>`);
      }

      const weightGm = Number(p.onlyProductWtGm || 0);
      if (Number.isFinite(weightGm) && weightGm > 0) {
        lines.push(`      <g:shipping_weight>${Math.round(weightGm)} g</g:shipping_weight>`);
      }

      const groupId = String(p.colorGroupId || p.productSizeId || "").trim();
      if (groupId && groupId !== "0" && groupId !== "-") {
        lines.push(`      <g:item_group_id>${sanitizeXmlText(groupId, 50)}</g:item_group_id>`);
      }

      lines.push("    </item>");
      itemsXml.push(lines.join("\n"));
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
      "  <channel>",
      `    <title>${sanitizeXmlText(BRAND_NAME)} — Product Feed</title>`,
      `    <link>${SITE_BASE_URL}</link>`,
      `    <description>Official Google Merchant Center product feed for ${sanitizeXmlText(BRAND_NAME)} — PTMT &amp; CP Bath Fittings, Showers, Valves &amp; Accessories.</description>`,
      `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
      itemsXml.join("\n"),
      "  </channel>",
      "</rss>",
    ].join("\n");

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "X-Robots-Tag": "noindex",
        "X-Product-Count": String(itemsXml.length),
      },
    });
  } catch (err) {
    console.error("Google Merchant feed generation error:", err);
    return new NextResponse(
      '<?xml version="1.0" encoding="UTF-8"?><error>Unable to generate product feed</error>',
      {
        status: 500,
        headers: { "Content-Type": "application/xml; charset=utf-8" },
      }
    );
  }
}
