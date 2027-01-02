import type { Metadata } from "next";
import {
  BRAND_NAME,
  SITE_BASE_URL,
  getPublicProductByIdentifier,
  isProductInStock,
  resolveAbsoluteImageUrl,
  resolveCanonicalProductUrl,
  resolveProductPrice,
} from "@/lib/productSeo";
import { calculateShippingFee } from "@/lib/shippingFee";
import { buildProductEditorialContent } from "@/lib/productContent";
import { getProductCategorySlug, slugifyUrlSegment } from "@/lib/productUrl";
import { getPublicSubcategoriesCached } from "@/lib/catalogueData";

function normalizeCompareText(str: string): string {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Google Merchant Listings strictly requires Product.name <= 150 characters.
 * Builds a distinct variant name while guaranteeing the result never exceeds maxLen.
 */
function buildMerchantSafeSchemaName(
  rawName: string,
  variantParts: string[],
  maxLen = 150
): string {
  const base = String(rawName || "").replace(/\s+/g, " ").trim();
  if (!base) return "";

  if (variantParts.length > 0) {
    const full = `${base} (${variantParts.join(", ")})`;
    if (full.length <= maxLen) return full;

    // Try with just the first variant token (e.g. color or collection)
    const shorter = `${base} (${variantParts[0]})`;
    if (shorter.length <= maxLen) return shorter;
  }

  if (base.length <= maxLen) return base;

  // Trim cleanly at word boundary within maxLen
  const sliced = base.slice(0, maxLen).trim();
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > maxLen - 28 ? sliced.slice(0, lastSpace) : sliced).trim();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; productId: string }>;
}): Promise<Metadata> {
  try {
    const { category, productId } = await params;
    const product = await getPublicProductByIdentifier(productId);

    if (!product) {
      return {
        title: `Product Not Found | ${BRAND_NAME}`,
        description:
          "Explore premium bath fittings, faucets, showers, and sanitaryware by RN Valves & Faucets.",
        robots: {
          index: false,
          follow: false,
        },
      };
    }

    const sku = String(product.code || product.skuCode || product.id || "").trim();
    const effectivePrice = resolveProductPrice(product);
    const inStock = isProductInStock(product);
    const color = String(product.colorName || product.color || "").trim();
    const size = String(product.size || "").trim();
    const material = String(product.material || "").trim();
    const subcat = String(
      product.subcategoryName || product.subcategory || product.category || "Bath Fittings"
    ).trim();

    // Build genuinely distinct variant title (includes Collection + Color + Size + SKU
    // so identically named models across collections like Elegance/G20/Supernova never collide)
    const nameLower = String(product.name || "").toLowerCase();
    const normName = normalizeCompareText(product.name || "");
    const variantTokens: string[] = [];
    if (
      subcat &&
      subcat.toLowerCase() !== "bath fittings" &&
      !nameLower.includes(subcat.toLowerCase())
    ) {
      variantTokens.push(subcat);
    }
    if (color && color !== "-" && color.toLowerCase() !== "na" && !nameLower.includes(color.toLowerCase())) {
      variantTokens.push(color);
    }
    if (size && size !== "-" && size.toLowerCase() !== "na" && !nameLower.includes(size.toLowerCase())) {
      variantTokens.push(size);
    }
    const variantSuffix = variantTokens.length > 0 ? ` – ${variantTokens.join(", ")}` : "";

    const title = `${product.name}${variantSuffix}${sku ? ` (${sku})` : ""} | ${BRAND_NAME}`;

    // Only use stored DB description if it adds real copy beyond echoing the product name
    const rawDesc = String(product.description || "").trim();
    const normDesc = normalizeCompareText(rawDesc);
    const hasUniqueStoredDesc =
      rawDesc.length >= 65 &&
      normDesc !== normName &&
      !normName.includes(normDesc) &&
      !(normDesc.startsWith(normName) && normDesc.length - normName.length < 25);
    const priceText = effectivePrice > 0 ? ` Price ₹${effectivePrice.toLocaleString("en-IN")}.` : "";
    const description = hasUniqueStoredDesc
      ? rawDesc.slice(0, 160)
      : `Buy ${product.name}${sku ? ` (Model ${sku})` : ""}${color ? ` in ${color} finish` : ""}${size ? `, ${size} size` : ""} from ${subcat} by ${BRAND_NAME}.${priceText} ${material ? `${material} build with` : "Durable quality with"} assured manufacturer warranty.`;
    const canonicalUrl = resolveCanonicalProductUrl(product, category);
    const primaryImage = resolveAbsoluteImageUrl(
      product.image || (Array.isArray(product.gallery) && product.gallery[0]) || "/images/logo/RN-Logo.png"
    );

    const productMeta: Record<string, string> = {
      "product:brand": BRAND_NAME,
      "product:availability": inStock ? "in stock" : "out of stock",
      "product:condition": "new",
    };
    if (sku) {
      productMeta["product:retailer_item_id"] = sku;
    }
    if (effectivePrice > 0) {
      productMeta["product:price:amount"] = effectivePrice.toFixed(2);
      productMeta["product:price:currency"] = "INR";
    }

    return {
      title,
      description,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        siteName: BRAND_NAME,
        images: primaryImage
          ? [
              {
                url: primaryImage,
                alt: product.name,
              },
            ]
          : undefined,
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: primaryImage ? [primaryImage] : undefined,
      },
      other: productMeta,
    };
  } catch {
    return {
      title: `Product Details | ${BRAND_NAME}`,
    };
  }
}

export default async function ProductDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ category: string; productId: string }>;
}) {
  let jsonLd: Record<string, any> | null = null;
  let breadcrumbJsonLd: Record<string, any> | null = null;

  try {
    const { category, productId } = await params;
    const product = await getPublicProductByIdentifier(productId);
    if (product) {
      const canonicalUrl = resolveCanonicalProductUrl(product, category);
      const effectivePrice = resolveProductPrice(product);
      const inStock = isProductInStock(product);
      const sku = String(product.code || product.skuCode || product.id || "").trim();
      const mpn = String(product.article || product.code || product.skuCode || "").trim();

      const imageSet = new Set<string>();
      if (product.image) {
        const abs = resolveAbsoluteImageUrl(product.image);
        if (abs) imageSet.add(abs);
      }
      if (Array.isArray(product.gallery)) {
        for (const g of product.gallery) {
          const abs = resolveAbsoluteImageUrl(g);
          if (abs) imageSet.add(abs);
          if (imageSet.size >= 10) break;
        }
      }
      if (imageSet.size === 0) {
        imageSet.add(`${SITE_BASE_URL}/images/logo/RN-Logo.png`);
      }

      const validUntil = new Date();
      validUntil.setFullYear(validUntil.getFullYear() + 1);
      const priceValidUntil = validUntil.toISOString().split("T")[0];

      const rawValidFrom = product.createdAt
        ? new Date(product.createdAt)
        : new Date("2026-01-01T00:00:00.000Z");
      const validFrom = !Number.isNaN(rawValidFrom.getTime())
        ? rawValidFrom.toISOString().split("T")[0]
        : "2026-01-01";

      const shippingRateValue = calculateShippingFee(effectivePrice, "online");

      const offer: Record<string, any> = {
        "@type": "Offer",
        url: canonicalUrl,
        priceCurrency: "INR",
        availability: inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        validFrom,
        priceValidUntil,
        seller: {
          "@type": "Organization",
          name: BRAND_NAME,
        },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: shippingRateValue.toFixed(2),
            currency: "INR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "IN",
          },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: {
              "@type": "QuantitativeValue",
              minValue: 0,
              maxValue: 2,
              unitCode: "DAY",
            },
            transitTime: {
              "@type": "QuantitativeValue",
              minValue: 2,
              maxValue: 7,
              unitCode: "DAY",
            },
          },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "IN",
          returnPolicyCategory:
            "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 30,
          returnMethod: "https://schema.org/ReturnByMail",
          returnFees: "https://schema.org/FreeReturn",
        },
      };

      if (effectivePrice > 0) {
        offer.price = effectivePrice.toFixed(2);

        const subcat =
          product.subcategoryName || product.subcategory || product.category || "Bath Fittings";
        const color = String(product.colorName || product.color || "").trim();
        const size = String(product.size || "").trim();
        const nameLower = String(product.name || "").toLowerCase();
        const cleanColor =
          color && color !== "-" && color.toLowerCase() !== "na" ? color : "";
        const cleanSize =
          size && size !== "-" && size.toLowerCase() !== "na" ? size : "";
        const variantParts = [
          cleanColor && !nameLower.includes(cleanColor.toLowerCase()) ? cleanColor : "",
          cleanSize && !nameLower.includes(cleanSize.toLowerCase()) ? cleanSize : "",
        ].filter(Boolean);
        const schemaName = buildMerchantSafeSchemaName(product.name, variantParts, 150);
        const editorial = buildProductEditorialContent({
          name: product.name,
          code: sku,
          article: product.article,
          colorName: cleanColor,
          size: cleanSize,
          material: product.material,
          description: product.description,
          category: product.category,
          subcategoryName: subcat,
          routeCategory: category,
        });

        // Google Merchant strictly limits productGroupID / inProductGroupWithID to <= 50 characters.
        const rawGroupId = String(product.colorGroupId || "").trim();
        const rawFallbackGroup = `${slugifyUrlSegment(subcat, "col")}-${slugifyUrlSegment(product.name || sku, "item")}`;
        const sanitizeGroupId = (val: string) => {
          const clean = val.trim();
          if (clean.length <= 50) return clean;
          // Deterministic 6-char base36 suffix so truncated long names never collide
          let hash = 0;
          for (let i = 0; i < clean.length; i++) {
            hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
          }
          const suffix = hash.toString(36).slice(0, 6);
          const prefix = clean.slice(0, 50 - suffix.length - 1).replace(/-+$/, "");
          return `${prefix}-${suffix}`;
        };
        const productGroupID =
          rawGroupId && rawGroupId !== "-" && rawGroupId.toLowerCase() !== "na"
            ? sanitizeGroupId(rawGroupId)
            : sanitizeGroupId(rawFallbackGroup);

        const variesBy: string[] = [];
        if (cleanColor) variesBy.push("https://schema.org/color");
        if (cleanSize) variesBy.push("https://schema.org/size");

        const additionalProperty: Array<{ "@type": string; name: string; value: string }> = [];
        if (subcat) {
          additionalProperty.push({ "@type": "PropertyValue", name: "Collection", value: subcat });
        }
        if (cleanColor) {
          additionalProperty.push({ "@type": "PropertyValue", name: "Finish", value: cleanColor });
        }
        if (cleanSize) {
          additionalProperty.push({ "@type": "PropertyValue", name: "Size", value: cleanSize });
        }

        const groupDescription = `${product.name} from the ${subcat} range by ${BRAND_NAME}, available in multiple finishes and sizes with assured manufacturer warranty.`;

        jsonLd = {
          "@context": "https://schema.org",
          "@type": "Product",
          name: schemaName,
          sku,
          ...(mpn ? { mpn } : {}),
          inProductGroupWithID: productGroupID,
          isVariantOf: {
            "@type": "ProductGroup",
            productGroupID,
            name: buildMerchantSafeSchemaName(`${product.name} – ${subcat}`, [], 150),
            description: groupDescription,
            ...(variesBy.length > 0 ? { variesBy } : {}),
          },
          image: Array.from(imageSet),
          description: editorial.description,
          category: [product.category, product.subcategoryName || product.subcategory]
            .filter(Boolean)
            .join(" > "),
          ...(cleanColor ? { color: cleanColor } : {}),
          ...(cleanSize ? { size: cleanSize } : {}),
          ...(product.material ? { material: product.material } : {}),
          ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
          brand: {
            "@type": "Brand",
            name: BRAND_NAME,
          },
          offers: offer,
        };
      }

      let subcatSlug = getProductCategorySlug(product, category);
      try {
        const subsCached = await getPublicSubcategoriesCached();
        const subs = Array.isArray(subsCached?.data) ? subsCached.data : [];
        const prodSubId = String(product.subcategoryId || "").trim();
        const prodSubNameNorm = slugifyUrlSegment(product.subcategoryName || product.subcategory || "", "");
        const matchedSub = subs.find(
          (s: any) =>
            (prodSubId && String(s.id || "").trim() === prodSubId) ||
            (prodSubNameNorm &&
              (String(s.slug || "").trim().toLowerCase() === prodSubNameNorm ||
                slugifyUrlSegment(s.name, "") === prodSubNameNorm))
        );
        if (matchedSub?.slug) {
          subcatSlug = String(matchedSub.slug).trim();
        }
      } catch {
        // Keep derived subcatSlug fallback
      }
      const subcatDisplay =
        product.subcategoryName || product.subcategory || category.replace(/-/g, " ");
      const breadcrumbItems: Array<Record<string, any>> = [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Faucets",
          item: `${SITE_BASE_URL}/faucets`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: subcatDisplay,
          item: `${SITE_BASE_URL}/faucets/${encodeURIComponent(subcatSlug)}`,
        },
        {
          "@type": "ListItem",
          position: 4,
          name: product.name,
          item: canonicalUrl,
        },
      ];
      breadcrumbJsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems,
      };
    }
  } catch {
    // Ignore SSR schema errors and render children normally
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
      {children}
    </>
  );
}
