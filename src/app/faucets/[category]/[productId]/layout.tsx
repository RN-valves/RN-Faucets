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
    const color = product.colorName || product.color || "";
    const subcat = product.subcategoryName || product.subcategory || product.category || "bath fittings";

    const title = `${product.name}${sku ? ` (${sku})` : ""} | ${BRAND_NAME}`;
    const description =
      product.description?.trim().slice(0, 160) ||
      `Buy ${product.name}${color ? ` in ${color} finish` : ""} online from ${BRAND_NAME}. Premium ${subcat} with assured manufacturer warranty.`;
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

      const offer: Record<string, any> = {
        "@type": "Offer",
        url: canonicalUrl,
        priceCurrency: "INR",
        availability: inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        priceValidUntil,
        seller: {
          "@type": "Organization",
          name: BRAND_NAME,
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

        jsonLd = {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          sku,
          ...(mpn ? { mpn } : {}),
          image: Array.from(imageSet),
          description:
            product.description?.trim() ||
            `${product.name} by ${BRAND_NAME} (${subcat})`,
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
      {children}
    </>
  );
}
