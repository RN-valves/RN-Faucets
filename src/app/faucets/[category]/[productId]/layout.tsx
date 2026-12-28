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
import { getProductCategorySlug } from "@/lib/productUrl";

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

    // Build genuinely distinct variant title (prevents Google treating color/size variants as duplicates)
    const nameLower = String(product.name || "").toLowerCase();
    const variantTokens: string[] = [];
    if (color && color !== "-" && color.toLowerCase() !== "na" && !nameLower.includes(color.toLowerCase())) {
      variantTokens.push(color);
    }
    if (size && size !== "-" && size.toLowerCase() !== "na" && !nameLower.includes(size.toLowerCase())) {
      variantTokens.push(size);
    }
    const variantSuffix = variantTokens.length > 0 ? ` – ${variantTokens.join(", ")}` : "";

    const title = `${product.name}${variantSuffix}${sku ? ` (${sku})` : ""} | ${BRAND_NAME}`;

    // Only use stored DB description if it adds real copy beyond repeating the product name
    const rawDesc = String(product.description || "").trim();
    const hasUniqueStoredDesc =
      rawDesc.length >= 65 && rawDesc.toLowerCase() !== nameLower;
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
        const variantParts = [
          color && color !== "-" && color.toLowerCase() !== "na" && !nameLower.includes(color.toLowerCase()) ? color : "",
          size && size !== "-" && size.toLowerCase() !== "na" && !nameLower.includes(size.toLowerCase()) ? size : "",
        ].filter(Boolean);
        const schemaName =
          variantParts.length > 0 ? `${product.name} (${variantParts.join(", ")})` : product.name;
        const editorial = buildProductEditorialContent({
          name: product.name,
          code: sku,
          article: product.article,
          colorName: color,
          size,
          material: product.material,
          description: product.description,
          category: product.category,
          subcategoryName: subcat,
          routeCategory: category,
        });

        jsonLd = {
          "@context": "https://schema.org",
          "@type": "Product",
          name: schemaName,
          sku,
          ...(mpn ? { mpn } : {}),
          image: Array.from(imageSet),
          description: editorial.description,
          category: [product.category, product.subcategoryName || product.subcategory]
            .filter(Boolean)
            .join(" > "),
          ...(product.colorName ? { color: product.colorName } : {}),
          ...(product.material ? { material: product.material } : {}),
          brand: {
            "@type": "Brand",
            name: BRAND_NAME,
          },
          offers: offer,
        };
      }

      const subcatSlug = getProductCategorySlug(product, category);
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
