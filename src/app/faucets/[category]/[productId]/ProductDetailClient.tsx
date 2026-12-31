"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Hammer,
  Mail,
  MessageCircleMore,
  Phone,
  RefreshCcw,
  ShieldCheck,
  ShoppingCart,
  Truck,
  VolumeX,
  Waves,
  Tag,
  Info,
  X,
  Copy,
  Check,
  Minus,
  Plus,
} from "lucide-react";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";
import OtherProductsSection from "@/components/OtherProductsSection";
import { getProductPath } from "@/lib/productUrl";
import { resolveProductFeatureIcons } from "@/lib/productFeatureIcons";
import { buildProductEditorialContent } from "@/lib/productContent";
import { addToCart } from "@/utils/cart";

const HELP_ITEMS = [
  {
    icon: Phone,
    text: "Ask Questions on WhatsApp",
  },
  {
    icon: MessageCircleMore,
    text: "Call Support Team",
  },
  {
    icon: Mail,
    text: "Email enquiry@rnvalves.com",
  },
];

const QUALITY_FEATURES = [
  "Lead-Free Spotless Chrome Finish",
  "Smooth Disc Valve",
];

const LUXURY_POINTS = [
  "Stylish Handle",
  "Perfect Water Flow",
  "Low Maintenance",
  "Suitable For Hot & Cold Water",
];

const SPEC_ICONS = [
  { icon: Hammer, label: "Material Brass" },
  { icon: BadgeCheck, label: "Chrome Finish" },
  { icon: ShieldCheck, label: "Gravity Die-Casting" },
  { icon: Droplets, label: "Hot & Cold Water" },
  { icon: VolumeX, label: "Noiseless Movement" },
  { icon: Waves, label: "Leak-Proof Valve" },
  { icon: ShieldCheck, label: "Waterproof & Moisture-Proof" },
  { icon: Truck, label: "Strong Build" },
];

const getFinishSwatchClassName = (name: string) => {
  const lowerName = name.toLowerCase();

  if (lowerName.includes("chrome black") || lowerName.includes("black matte") || lowerName.includes("black")) {
    return "also-like-swatch also-like-swatch-black";
  }

  if (lowerName.includes("white matte") || lowerName.includes("white gloss") || lowerName.includes("white")) {
    return "also-like-swatch also-like-swatch-white";
  }

  if (lowerName.includes("rose gold")) {
    return "also-like-swatch also-like-swatch-rose";
  }

  if (lowerName.includes("gold")) {
    return "also-like-swatch also-like-swatch-gold";
  }

  if (lowerName.includes("chrome")) {
    return "also-like-swatch also-like-swatch-chrome";
  }

  return "also-like-swatch also-like-swatch-metal";
};

function AlsoLikeProductCard({
  item,
  category,
}: {
  item: any;
  category: string;
}) {
  const router = useRouter();
  const targetUrl = getProductPath(item, category);

  return (
    <article
      className="also-like-card"
      aria-label={`View ${item.name}`}
      onClick={(e) => {
        const selection = typeof window !== "undefined" ? window.getSelection() : null;
        if (selection && selection.toString().trim().length > 0) return;
        const target = e.target as HTMLElement;
        if (target.closest("button") || target.closest("a")) return;
        router.push(targetUrl);
      }}
      style={{
        textDecoration: "none",
        padding: "40px 32px 28px",
        display: "flex",
        flexDirection: "column",
        height: "580px",
        boxSizing: "border-box",
        cursor: "pointer",
        position: "relative",
        transition: "transform 0.35s ease, box-shadow 0.35s ease",
        userSelect: "text",
        WebkitUserSelect: "text",
      }}
    >
      <div className="product-card group" style={{ display: "contents" }}>
        <Link
          href={targetUrl}
          className="product-card__image-panel"
          style={{
            flex: "1 1 auto",
            width: "100%",
            minHeight: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            padding: "12px 8px 16px",
            boxSizing: "border-box",
            textDecoration: "none",
          }}
          onClick={(e) => {
            const selection = typeof window !== "undefined" ? window.getSelection() : null;
            if (selection && selection.toString().trim().length > 0) {
              e.preventDefault();
            }
          }}
        >
          <img
            src={item.image}
            alt={item.name}
            draggable={false}
            style={{
              maxWidth: "88%",
              maxHeight: "100%",
              objectFit: "contain",
              transition: "transform 0.45s ease",
              userSelect: "none",
            }}
            className="group-hover:scale-[1.04]"
          />
        </Link>

        <div style={{ flexShrink: 0, marginTop: "8px", userSelect: "text", WebkitUserSelect: "text" }}>
          <h3
            style={{
              fontFamily: "'Manrope', system-ui, sans-serif",
              fontSize: "16px",
              fontWeight: 500,
              lineHeight: 1.4,
              color: "#1a1a1a",
              margin: "0 0 8px 0",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: "44px",
              userSelect: "text",
              WebkitUserSelect: "text",
              cursor: "text",
            }}
          >
            <Link
              href={targetUrl}
              style={{ color: "inherit", textDecoration: "none", userSelect: "text", WebkitUserSelect: "text" }}
              onClick={(e) => {
                const selection = typeof window !== "undefined" ? window.getSelection() : null;
                if (selection && selection.toString().trim().length > 0) {
                  e.preventDefault();
                }
              }}
            >
              {item.name}
            </Link>
          </h3>

          {/* Size & Article Number info row */}
          {((item as any).article || (item as any).code || (item as any).size) && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "6px",
                marginBottom: "12px",
                fontFamily: "'Manrope', system-ui, sans-serif",
                fontSize: "12px",
                lineHeight: 1.2,
                userSelect: "text",
                WebkitUserSelect: "text",
              }}
            >
              {((item as any).article || (item as any).code) ? (
                <span
                  style={{
                    color: "#4b5563",
                    fontWeight: 500,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    userSelect: "text",
                    WebkitUserSelect: "text",
                    cursor: "text",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span
                    style={{
                      color: "#8c96a3",
                      fontSize: "11px",
                      textTransform: "uppercase",
                      letterSpacing: "0.03em",
                      fontWeight: 600,
                      userSelect: "text",
                      WebkitUserSelect: "text",
                    }}
                  >
                    Art:
                  </span>
                  <span style={{ fontWeight: 600, color: "#1f2937", userSelect: "text", WebkitUserSelect: "text", cursor: "text" }}>
                    {(item as any).article || (item as any).code}
                  </span>
                </span>
              ) : (
                <span />
              )}

              {(item as any).size && (
                <span
                  style={{
                    color: "#334155",
                    fontWeight: 600,
                    fontSize: "11px",
                    backgroundColor: "rgba(0, 0, 0, 0.05)",
                    padding: "2px 8px",
                    borderRadius: "4px",
                    whiteSpace: "nowrap",
                    userSelect: "text",
                    WebkitUserSelect: "text",
                    cursor: "text",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  Size: {(item as any).size}
                </span>
              )}
            </div>
          )}

          {(() => {
            const itemSelling = (Number(item.inSelling) > 0 ? Number(item.inSelling) : (Number(item.price) || Number(item.inMrp) || 0));
            const itemMrp = Number(
              item.inV1Mrp ||
              item.in_v1_mrp ||
              item.v1_mrp ||
              item.originalPrice ||
              (item.inMrp && item.inSelling && item.inMrp > item.inSelling ? item.inMrp : (itemSelling > 0 ? itemSelling * 2 : 0))
            );
            const itemHasDiscount = itemMrp > itemSelling && itemSelling > 0;
            const itemDiscPercent = itemHasDiscount ? Math.round(((itemMrp - itemSelling) / itemMrp) * 100) : 0;

            return (
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginTop: "4px",
                }}
              >
                <span
                  style={{
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "20px",
                    fontWeight: 800,
                    lineHeight: 1,
                    color: "#0f172a",
                  }}
                >
                  ₹{itemSelling.toLocaleString("en-IN")}
                </span>
                {itemHasDiscount && (
                  <>
                    <span
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "13px",
                        color: "#94a3b8",
                        textDecoration: "line-through",
                        fontWeight: 500,
                      }}
                    >
                      ₹{itemMrp.toLocaleString("en-IN")}
                    </span>
                    <span
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "11px",
                        fontWeight: 800,
                        color: "#059669",
                        background: "#ecfdf5",
                        border: "1px solid #a7f3d0",
                        padding: "1px 6px",
                        borderRadius: "999px",
                      }}
                    >
                      {itemDiscPercent}% OFF
                    </span>
                  </>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </article>
  );
}

export default function ProductDetailClient({
  category,
  productId,
  initialProduct = null,
}: {
  category: string;
  productId: string;
  initialProduct?: any;
}) {
  const router = useRouter();

  const [dbProduct, setDbProduct] = useState<any>(initialProduct);
  const [isProductNotFound, setIsProductNotFound] = useState(false);
  const [isLoadingProduct, setIsLoadingProduct] = useState(!initialProduct);
  const [isSwitchingVariant, setIsSwitchingVariant] = useState(false);
  const [isMainImageLoaded, setIsMainImageLoaded] = useState(Boolean(initialProduct));
  const [dbVariants, setDbVariants] = useState<any[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [parentCategory, setParentCategory] = useState<{ name: string; slug: string } | null>(null);
  const [subcategoryInfo, setSubcategoryInfo] = useState<{ name: string; slug: string } | null>(null);
  const [activeDiscounts, setActiveDiscounts] = useState<any[]>([]);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);
  const [specsOpen, setSpecsOpen] = useState(false);

  useEffect(() => {
    setSelectedImage(0);
    async function loadData() {
      const normalizedTarget = decodeURIComponent(productId || "").trim().toLowerCase();
      const matchesInitial =
        Boolean(initialProduct) &&
        [
          initialProduct.id,
          initialProduct.code,
          initialProduct.skuCode,
          initialProduct.urlKey,
          initialProduct.slug,
        ]
          .filter(Boolean)
          .some((val) => String(val).trim().toLowerCase() === normalizedTarget);

      if (!matchesInitial) {
        setIsMainImageLoaded(false);
        setIsLoadingProduct(true);
      }
      setIsProductNotFound(false);
      try {
        let loadedProd: any = matchesInitial ? initialProduct : null;
        if (matchesInitial) {
          setDbProduct(initialProduct);
          setIsLoadingProduct(false);
        } else {
          const res = await fetch(`/api/products/${productId}`);
          if (res.ok) {
            const data = await res.json();
            if (data && !data.error) {
              loadedProd = data;
              setDbProduct(data);
            } else {
              setIsProductNotFound(true);
              setIsLoadingProduct(false);
              return;
            }
          } else {
            setIsProductNotFound(true);
            setIsLoadingProduct(false);
            return;
          }
          setIsLoadingProduct(false);
        }

        // Fetch active discount slabs
        try {
          const discRes = await fetch("/api/discounts?activeOnly=true");
          if (discRes.ok) {
            const discData = await discRes.json();
            if (discData.discounts && Array.isArray(discData.discounts)) {
              setActiveDiscounts(discData.discounts);
            }
          }
        } catch (e) {
          console.error("Error fetching discounts:", e);
        }

        // Fetch categories list to dynamically resolve parent category
        let allCats: any[] = [];
        try {
          const catListRes = await fetch("/api/categories");
          if (catListRes.ok) {
            const catListData = await catListRes.json();
            if (Array.isArray(catListData)) {
              allCats = catListData;
            }
          }
        } catch (e) {
          console.error("Error fetching categories:", e);
        }

        // Fetch subcategory data
        let subcatData: any = null;
        const subcatQuery = category || loadedProd?.subcategoryId || loadedProd?.subcategoryName;
        if (subcatQuery) {
          try {
            const subRes = await fetch(`/api/subcategories/${encodeURIComponent(subcatQuery)}`);
            if (subRes.ok) {
              const sData = await subRes.json();
              if (sData && !sData.error) {
                subcatData = sData;
                setSubcategoryInfo({
                  name: sData.name,
                  slug: sData.slug || category,
                });
              }
            }
          } catch (e) {
            console.error("Error fetching subcategory:", e);
          }
        }

        // Match parent category from subcategory or product
        let matchedCat: any = null;
        if (subcatData) {
          matchedCat = allCats.find(
            (c) =>
              (subcatData.categoryId && String(c.id) === String(subcatData.categoryId)) ||
              (subcatData.categoryName && c.name?.toLowerCase().trim() === subcatData.categoryName?.toLowerCase().trim())
          );
        }
        if (!matchedCat && loadedProd) {
          matchedCat = allCats.find(
            (c) =>
              (loadedProd.categoryId && String(c.id) === String(loadedProd.categoryId)) ||
              (loadedProd.category && (
                c.name?.toLowerCase().trim() === loadedProd.category?.toLowerCase().trim() ||
                c.slug?.toLowerCase().trim() === loadedProd.category?.toLowerCase().trim()
              ))
          );
        }

        if (matchedCat) {
          setParentCategory({
            name: matchedCat.name,
            slug: matchedCat.slug,
          });
        }

        // Fetch products in same subcategory or category matching PHP logic
        const rangeQuery = loadedProd?.subcategoryId || loadedProd?.subcategoryName || category;
        const rangeRes = await fetch(`/api/products?subcategory=${encodeURIComponent(rangeQuery)}&limit=120`);
        let items: any[] = [];
        if (rangeRes.ok) {
          const rangeData = await rangeRes.json();
          items = rangeData.products || rangeData;
        }

        // Fallback to category if fewer than 2 items in subcategory
        if ((!Array.isArray(items) || items.length < 2) && loadedProd?.category) {
          const catRes = await fetch(`/api/products?category=${encodeURIComponent(loadedProd.category)}&limit=120`);
          if (catRes.ok) {
            const catData = await catRes.json();
            const catItems = catData.products || catData;
            if (Array.isArray(catItems) && catItems.length > 0) {
              items = catItems;
            }
          }
        }

        if (Array.isArray(items) && items.length > 0) {
          setDbVariants(items);
        }
        } catch (err) {
        console.error("Error loading product detail data:", err);
        setIsLoadingProduct(false);
      }
    }
    loadData();
  }, [productId, category]);

  const rawProduct = dbProduct;

  const product = {
    id: rawProduct?.id || rawProduct?.code || "",
    name: rawProduct?.name || "",
    code: rawProduct?.code || rawProduct?.skuCode || "",
    price: Number(
      (rawProduct?.inSelling && Number(rawProduct.inSelling) > 0)
        ? rawProduct.inSelling
        : (rawProduct?.in_selling && Number(rawProduct.in_selling) > 0)
        ? rawProduct.in_selling
        : (rawProduct?.price && Number(rawProduct.price) > 0)
        ? rawProduct.price
        : (rawProduct?.inMrp && Number(rawProduct.inMrp) > 0)
        ? rawProduct.inMrp
        : (rawProduct?.inV1Mrp || rawProduct?.in_v1_mrp || rawProduct?.v1_mrp ? Number(rawProduct?.inV1Mrp || rawProduct?.in_v1_mrp || rawProduct?.v1_mrp) * 0.5 : 0)
    ),
    originalPrice: Number(
      (rawProduct?.inV1Mrp && rawProduct.inV1Mrp > 0)
        ? rawProduct.inV1Mrp
        : (rawProduct?.in_v1_mrp && rawProduct.in_v1_mrp > 0)
        ? rawProduct.in_v1_mrp
        : (rawProduct?.v1_mrp && rawProduct.v1_mrp > 0)
        ? rawProduct.v1_mrp
        : (rawProduct?.originalPrice && rawProduct.originalPrice > 0)
        ? rawProduct.originalPrice
        : (rawProduct?.inMrp && rawProduct?.inSelling && rawProduct.inMrp > rawProduct.inSelling)
        ? rawProduct.inMrp
        : (rawProduct?.inSelling ? rawProduct.inSelling * 2 : (rawProduct?.inMrp ? rawProduct.inMrp * 2 : 0))
    ),
    image: rawProduct?.image || "",
    gallery: (() => {
      const mainImg = rawProduct?.image;
      const rawGal = Array.isArray(rawProduct?.gallery) ? rawProduct.gallery.filter(Boolean) : [];
      if (mainImg && rawGal.length > 0) {
        const rest = rawGal.slice(1).filter((g: string) => g !== mainImg);
        return [mainImg, ...rest];
      }
      if (mainImg) return [mainImg];
      if (rawGal.length > 0) return rawGal;
      return [];
    })(),
    brand: rawProduct?.brand || "",
    material: rawProduct?.material || "",
    colorName: rawProduct?.colorName || "",
    size: (rawProduct?.size && rawProduct.size !== "-" ? rawProduct.size : "").trim(),
    article: rawProduct?.article || "",
    skuCode: rawProduct?.skuCode || rawProduct?.code || "",
    productSizeId: rawProduct?.productSizeId || "",
    colorGroupId: rawProduct?.colorGroupId || "",
    productComboId: rawProduct?.productComboId || "",
    bullets: rawProduct?.bullets || [],
    description: rawProduct?.description || "",
    category: rawProduct?.category || "",
    subcategoryId: rawProduct?.subcategoryId || "",
    subcategoryName: rawProduct?.subcategoryName || "",
    innerPcs: typeof rawProduct?.innerPcs === "number" ? rawProduct.innerPcs : (typeof rawProduct?.inner_pcs === "number" ? rawProduct.inner_pcs : 0),
    amazonLink: (() => {
      const raw = String(
        rawProduct?.amazonLink ||
        rawProduct?.amazon_link ||
        rawProduct?.productAttribute?.amazon_link ||
        rawProduct?.productAttribute?.amazonLink ||
        ""
      ).trim();
      if (!raw || ["-", "null", "undefined", "na", "n/a", "none", "0", "false", "#"].includes(raw.toLowerCase())) {
        return "";
      }
      return /^https?:\/\//i.test(raw) ? raw : `https://${raw.replace(/^\/+/, "")}`;
    })(),
    flipkartLink: (() => {
      const raw = String(
        rawProduct?.flipkartLink ||
        rawProduct?.flipkart_link ||
        rawProduct?.productAttribute?.flipkart_link ||
        rawProduct?.productAttribute?.flipkartLink ||
        ""
      ).trim();
      if (!raw || ["-", "null", "undefined", "na", "n/a", "none", "0", "false", "#"].includes(raw.toLowerCase())) {
        return "";
      }
      return /^https?:\/\//i.test(raw) ? raw : `https://${raw.replace(/^\/+/, "")}`;
    })(),
    isFullTurn: !!(rawProduct?.isFullTurn || rawProduct?.is_full_turn),
    fullTurnCode: rawProduct?.fullTurnCode || rawProduct?.full_turn_code || "",
    residentialWarranty: rawProduct?.residentialWarranty || rawProduct?.residential_warranty || rawProduct?.productAttribute?.residential_warranty || 0,
    commercialWarranty: rawProduct?.commercialWarranty || rawProduct?.commercial_warranty || rawProduct?.productAttribute?.commercial_warranty || 0,
    stock: typeof rawProduct?.stock === "number" ? rawProduct.stock : (typeof rawProduct?.stockPcs === "number" ? rawProduct.stockPcs : 10),
    status: rawProduct?.status || "In Stock",
  };

  const hasDiscount = product.originalPrice > product.price && product.price > 0;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const isExplicitlyOutOfStock =
    !rawProduct ||
    rawProduct.isVisibleWebsite === false ||
    product.status === "Out of Stock" ||
    product.status === "Inactive" ||
    product.status === "InActive" ||
    product.status === "Discontinued";
  const inStock = !isLoadingProduct && !isExplicitlyOutOfStock && ((product.stock ?? 0) > 0 || product.status === "In Stock" || product.status === "Active");

  const hierarchyBreadcrumb = useMemo(() => {
    const parts: string[] = [];
    if (product.material) parts.push(product.material);
    else if (product.category) parts.push(product.category);

    if (product.subcategoryName && !parts.includes(product.subcategoryName)) {
      parts.push(product.subcategoryName);
    } else if (product.category && !parts.includes(product.category)) {
      parts.push(product.category);
    }

    if (product.brand && !parts.includes(product.brand)) {
      parts.push(product.brand);
    }
    return parts.length > 0 ? parts.join(" | ") : "RN Valves & Faucets";
  }, [product.material, product.category, product.subcategoryName, product.brand]);

  // Helper to strictly identify color variants of THIS specific product only
  const isSameProductColorVariant = (item: any, currentProd: any) => {
    if (!item || !currentProd) return false;
    const itemId = String(item.id || item.code);
    const currentId = String(currentProd.id || currentProd.code);
    if (itemId === currentId) return false;

    // 1. Explicit Color Group ID match
    if (item.colorGroupId && currentProd.colorGroupId && item.colorGroupId === currentProd.colorGroupId) {
      return true;
    }
    // 2. Article match
    if (item.article && currentProd.article && item.article.trim().toLowerCase() === currentProd.article.trim().toLowerCase()) {
      return true;
    }
    // 3. Product Combo ID match
    if (item.productComboId && currentProd.productComboId && item.productComboId === currentProd.productComboId) {
      return true;
    }

    // 4. Base name match (e.g. "Edge Single Lever Basin Mixer - Chrome" vs "Edge Single Lever Basin Mixer - Matte Black")
    // Skip fallback when both items already belong to distinct explicit color groups.
    const hasExplicitDiffColorGroup =
      Boolean(item.colorGroupId) &&
      Boolean(currentProd.colorGroupId) &&
      item.colorGroupId !== currentProd.colorGroupId;
    if (!hasExplicitDiffColorGroup) {
      const currentBaseName = (currentProd.name || "").split("-")[0].trim().toLowerCase();
      const itemBaseName = (item.name || "").split("-")[0].trim().toLowerCase();
      if (currentBaseName && itemBaseName && currentBaseName.length > 3 && currentBaseName === itemBaseName) {
        return true;
      }
    }

    return false;
  };

  // Helper to identify size variants of THIS specific product
  const isSameProductSizeVariant = (item: any, currentProd: any) => {
    if (!item || !currentProd) return false;
    const itemId = String(item.id || item.code);
    const currentId = String(currentProd.id || currentProd.code);
    if (itemId === currentId) return false;

    const itemSize = (item.size || "").trim();
    const currentSize = (currentProd.size || "").trim();
    if (!itemSize || itemSize === "-" || itemSize === currentSize) return false;

    // 1. Explicit Product Size ID match (when shared grouping key)
    if (
      item.productSizeId &&
      currentProd.productSizeId &&
      item.productSizeId === currentProd.productSizeId &&
      item.productSizeId !== item.skuCode
    ) {
      return true;
    }

    // 2. Same colorGroupId / same article with different size
    if (
      item.colorGroupId &&
      currentProd.colorGroupId &&
      item.colorGroupId === currentProd.colorGroupId
    ) {
      return true;
    }

    // 3. Same base name & same color with different size
    const currentBaseName = (currentProd.name || "").split("-")[0].trim().toLowerCase();
    const itemBaseName = (item.name || "").split("-")[0].trim().toLowerCase();
    if (
      currentBaseName &&
      itemBaseName &&
      currentBaseName.length > 3 &&
      currentBaseName === itemBaseName &&
      item.colorName === currentProd.colorName
    ) {
      return true;
    }

    return false;
  };

  const colorVariants = dbVariants.filter((item: any) => isSameProductColorVariant(item, rawProduct));
  const distinctColorMap = new Map<string, any>();
  if (product.colorName) {
    distinctColorMap.set(product.colorName.trim().toLowerCase(), product);
  }
  colorVariants.forEach((item: any) => {
    const cName = (item.colorName || "").trim().toLowerCase();
    if (cName && !distinctColorMap.has(cName)) {
      distinctColorMap.set(cName, item);
    }
  });
  const variantProducts = distinctColorMap.size > 1 ? Array.from(distinctColorMap.values()) : [];

  // Compute distinct size options available
  const rawSizeVariants = dbVariants.filter((item: any) => isSameProductSizeVariant(item, rawProduct));
  const sizeOptionsMap = new Map<string, any>();
  if (product.size) {
    sizeOptionsMap.set(product.size, product);
  }
  rawSizeVariants.forEach((v: any) => {
    const s = (v.size || "").trim();
    if (s && s !== "-" && !sizeOptionsMap.has(s)) {
      sizeOptionsMap.set(s, v);
    }
  });
  const sizeProducts = Array.from(sizeOptionsMap.values());
  const otherProducts = useMemo(() => {
    const currentCode = String(product.code || product.id || productId).trim().toLowerCase();
    const currentId = String(rawProduct?._id || rawProduct?.id || "").trim();

    return dbVariants
      .filter((item: any) => {
        const itemCode = String(item.code || item.id || item.skuCode || "").trim().toLowerCase();
        const itemId = String(item._id || item.id || "").trim();
        if (itemCode && itemCode === currentCode) return false;
        if (currentId && itemId && itemId === currentId) return false;
        return true;
      })
      .slice(0, 12);
  }, [dbVariants, product.code, product.id, productId, rawProduct]);

  const alsoLikeProducts = otherProducts;

  const alsoLikeTrackRef = useRef<HTMLDivElement | null>(null);
  const [alsoLikePage, setAlsoLikePage] = useState(0);
  const [alsoLikePages, setAlsoLikePages] = useState(1);

  useEffect(() => {
    const track = alsoLikeTrackRef.current;
    if (!track) return;

    const computePages = () => {
      const pageWidth = track.clientWidth || 1;
      const pages = Math.max(1, Math.ceil(track.scrollWidth / pageWidth));
      setAlsoLikePages(pages);
      setAlsoLikePage(Math.round(track.scrollLeft / pageWidth));
    };

    computePages();

    const handleScroll = () => {
      const pageWidth = track.clientWidth || 1;
      setAlsoLikePage(Math.round(track.scrollLeft / pageWidth));
    };

    track.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", computePages);

    return () => {
      track.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", computePages);
    };
  }, [alsoLikeProducts.length]);

  const scrollAlsoLikeByPage = (direction: -1 | 1) => {
    const track = alsoLikeTrackRef.current;
    if (!track) return;
    const pageWidth = track.clientWidth || 1;
    track.scrollBy({ left: direction * pageWidth, behavior: "smooth" });
  };

  const goToAlsoLikePage = (page: number) => {
    const track = alsoLikeTrackRef.current;
    if (!track) return;
    const pageWidth = track.clientWidth || 1;
    track.scrollTo({ left: page * pageWidth, behavior: "smooth" });
  };

  const formatCategoryTitle = (cat: string) =>
    cat.charAt(0).toUpperCase() + cat.slice(1).replace(/-/g, " ");

  const displayParentCatName =
    parentCategory?.name ||
    rawProduct?.category ||
    "Faucets";

  const displayParentCatHref = parentCategory?.slug
    ? `/${parentCategory.slug}`
    : rawProduct?.category
    ? `/${rawProduct.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
    : "/faucets";

  const displaySubcatName =
    subcategoryInfo?.name ||
    rawProduct?.subcategoryName ||
    formatCategoryTitle(category);

  const displaySubcatHref = `/faucets/${encodeURIComponent(subcategoryInfo?.slug || category)}`;

  const categoryFeatureIcons = resolveProductFeatureIcons({
    category: rawProduct?.category,
    parentCategorySlug: parentCategory?.slug,
    parentCategoryName: parentCategory?.name,
    subcategoryName: rawProduct?.subcategoryName || rawProduct?.subcategory,
    routeCategory: category,
    material: rawProduct?.material,
    productName: product?.name,
  });

  const editorialContent = useMemo(
    () =>
      buildProductEditorialContent({
        name: product.name,
        code: product.skuCode || product.code,
        article: product.article,
        colorName: product.colorName,
        size: product.size,
        material: product.material,
        description: product.description,
        bullets: product.bullets,
        category: rawProduct?.category,
        parentCategorySlug: parentCategory?.slug,
        parentCategoryName: parentCategory?.name,
        subcategoryName: displaySubcatName,
        routeCategory: category,
        subcategoryHref: displaySubcatHref,
        innerPcs: product.innerPcs,
        residentialWarranty: product.residentialWarranty,
        commercialWarranty: product.commercialWarranty,
      }),
    [
      product.name,
      product.skuCode,
      product.code,
      product.article,
      product.colorName,
      product.size,
      product.material,
      product.description,
      product.bullets,
      product.innerPcs,
      product.residentialWarranty,
      product.commercialWarranty,
      rawProduct?.category,
      parentCategory?.slug,
      parentCategory?.name,
      displaySubcatName,
      category,
      displaySubcatHref,
    ]
  );

  const activeGalleryImage = product.gallery[selectedImage] ?? product.image;

  // Smoothly switch to a colour or size variant with shimmer loading and zero hardcoded fallback
  const handleVariantSwitch = async (variant: any, e?: React.MouseEvent) => {
    if (!variant) return;
    if (e) {
      e.preventDefault();
    }
    const targetRouteId = String(variant.code || variant.skuCode || variant.id || "").trim();
    const currentRouteId = String(product.code || product.skuCode || product.id || "").trim();
    if (
      targetRouteId &&
      targetRouteId.toLowerCase() === currentRouteId.toLowerCase() &&
      String(variant.id) === String(product.id)
    ) {
      return;
    }

    setSelectedImage(0);
    setIsMainImageLoaded(false);
    setIsSwitchingVariant(true);

    if (typeof window !== "undefined" && targetRouteId) {
      window.history.pushState(null, "", getProductPath(variant, category));
    }

    try {
      const lookupKey = variant.id || variant.code || variant.skuCode;
      const res = await fetch(`/api/products/${encodeURIComponent(String(lookupKey))}`);
      if (res.ok) {
        const fullData = await res.json();
        if (fullData && !fullData.error) {
          if (typeof window !== "undefined") {
            window.history.replaceState(null, "", getProductPath(fullData, category));
          }
          setDbProduct(fullData);
          setIsSwitchingVariant(false);
          return;
        }
      }
    } catch {
      // Fallback to preloaded variant object below
    }

    setDbProduct((prev: any) => ({
      ...(prev || {}),
      ...variant,
      gallery:
        Array.isArray(variant.gallery) && variant.gallery.length > 0
          ? variant.gallery
          : variant.image
          ? [variant.image]
          : [],
    }));
    setIsSwitchingVariant(false);
  };

  if (isProductNotFound && !isLoadingProduct) {
    return (
      <main style={{ width: "100%", minHeight: "100vh", backgroundColor: "#ffffff", overflowX: "hidden" }}>
        <Header />
        <section
          data-header-theme="light"
          style={{
            maxWidth: "680px",
            margin: "0 auto",
            padding: "160px 24px 120px",
            textAlign: "center",
            fontFamily: "'Manrope', system-ui, sans-serif",
          }}
        >
          <h1 style={{ fontSize: "28px", fontWeight: 800, color: "#0f172a", marginBottom: "12px" }}>
            Product Unavailable
          </h1>
          <p style={{ fontSize: "15px", color: "#64748b", lineHeight: 1.6, marginBottom: "28px" }}>
            This product is currently unavailable or has been removed from our active catalogue.
          </p>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 28px",
              borderRadius: "8px",
              background: "#0f172a",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Explore Active Products
          </Link>
        </section>
        <FooterSection />
      </main>
    );
  }

  if (isLoadingProduct || !rawProduct) {
    return (
      <main style={{ width: "100%", minHeight: "100vh", backgroundColor: "#ffffff", overflowX: "hidden" }}>
        <Header />
        <style>{`
          @keyframes pdpShimmerWave {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .pdp-shimmer {
            background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
            background-size: 200% 100%;
            animation: pdpShimmerWave 1.4s infinite linear;
          }
        `}</style>
        <section
          data-header-theme="light"
          className="product-detail-outer-section"
          style={{
            maxWidth: "1520px",
            margin: "0 auto",
            padding: "132px 28px 80px",
            boxSizing: "border-box",
            width: "100%",
          }}
        >
          {/* Breadcrumb Shimmer */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px", gap: "12px" }}>
            <div className="pdp-shimmer" style={{ width: "340px", maxWidth: "70%", height: "28px", borderRadius: "6px" }} />
            <div className="pdp-shimmer" style={{ width: "210px", height: "28px", borderRadius: "999px" }} />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1.24fr) minmax(0, 0.86fr)",
              gap: "38px",
              alignItems: "start",
            }}
          >
            {/* Left Media Column Shimmer */}
            <div style={{ display: "grid", gridTemplateColumns: "100px minmax(0, 1fr)", gap: "16px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="pdp-shimmer" style={{ width: "96px", height: "96px", borderRadius: "10px" }} />
                ))}
              </div>
              <div className="pdp-shimmer" style={{ width: "100%", aspectRatio: "1 / 1", borderRadius: "16px" }} />
            </div>

            {/* Right Summary Column Shimmer */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="pdp-shimmer" style={{ width: "180px", height: "14px", borderRadius: "4px" }} />
              <div className="pdp-shimmer" style={{ width: "75%", height: "36px", borderRadius: "8px" }} />
              <div style={{ display: "flex", gap: "10px" }}>
                <div className="pdp-shimmer" style={{ width: "110px", height: "24px", borderRadius: "6px" }} />
                <div className="pdp-shimmer" style={{ width: "80px", height: "24px", borderRadius: "999px" }} />
                <div className="pdp-shimmer" style={{ width: "120px", height: "24px", borderRadius: "999px" }} />
              </div>
              <div className="pdp-shimmer" style={{ width: "220px", height: "40px", borderRadius: "8px", marginTop: "4px" }} />
              <div className="pdp-shimmer" style={{ width: "100%", height: "48px", borderRadius: "10px" }} />
              <div style={{ marginTop: "8px" }}>
                <div className="pdp-shimmer" style={{ width: "140px", height: "16px", borderRadius: "4px", marginBottom: "12px" }} />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: "8px" }}>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="pdp-shimmer" style={{ height: "106px", borderRadius: "6px" }} />
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
                <div className="pdp-shimmer" style={{ width: "110px", height: "48px", borderRadius: "8px" }} />
                <div className="pdp-shimmer" style={{ flex: 1, height: "48px", borderRadius: "8px" }} />
                <div className="pdp-shimmer" style={{ flex: 1, height: "48px", borderRadius: "8px" }} />
              </div>
            </div>
          </div>
        </section>
        <FooterSection />
      </main>
    );
  }

  return (
    <main style={{ width: "100%", minHeight: "100vh", backgroundColor: "#ffffff", overflowX: "clip" }}>
      <Header />

      <section
        data-header-theme="light"
        className="product-detail-outer-section"
        style={{
          maxWidth: "1520px",
          margin: "0 auto",
          padding: "128px 68px 80px",
          boxSizing: "border-box",
          width: "100%",
          overflowX: "clip",
        }}
      >
        {/* Top Navigation & Breadcrumbs Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            fontFamily: "'Manrope', system-ui, sans-serif",
            fontSize: "13px",
            marginBottom: "28px",
            flexWrap: "wrap",
            minWidth: 0,
            maxWidth: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "nowrap", minWidth: 0, maxWidth: "100%", flex: "1 1 240px" }}>
            <button
              type="button"
              onClick={() => window.history.back()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                border: "1px solid #e2e8f0",
                background: "#ffffff",
                color: "#0f172a",
                cursor: "pointer",
                padding: "6px 12px",
                borderRadius: "6px",
                fontFamily: "inherit",
                fontSize: "13px",
                fontWeight: 700,
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                transition: "all 0.2s ease",
                flexShrink: 0,
              }}
            >
              <ChevronLeft size={16} />
              Back
            </button>

            <nav
              aria-label="Breadcrumb"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                color: "#64748b",
                fontSize: "12.5px",
                overflowX: "auto",
                whiteSpace: "nowrap",
                minWidth: 0,
                maxWidth: "100%",
                flex: 1,
                scrollbarWidth: "none",
              }}
            >
              <Link href="/" style={{ color: "#64748b", textDecoration: "none" }}>
                Home
              </Link>
              <span style={{ color: "#cbd5e1" }}>/</span>
              <Link href={displayParentCatHref} style={{ color: "#64748b", textDecoration: "none" }}>
                {displayParentCatName}
              </Link>
              <span style={{ color: "#cbd5e1" }}>/</span>
              <Link
                href={displaySubcatHref}
                style={{ color: "#64748b", textDecoration: "none" }}
              >
                {displaySubcatName}
              </Link>
              <span style={{ color: "#cbd5e1" }}>/</span>
              <span style={{ color: "#0f172a", fontWeight: 600 }}>{product.name}</span>
            </nav>
          </div>

          <span
            style={{
              fontWeight: 700,
              color: "#0f172a",
              fontSize: "12px",
              background: "#f8fafc",
              padding: "5px 12px",
              borderRadius: "999px",
              border: "1px solid #e2e8f0",
              letterSpacing: "0.02em",
            }}
          >
            Get 15% OFF on Orders Up to ₹5,000
          </span>
        </div>

        <div className="product-detail-layout">
          <div className="product-media-column">
            <div className="product-gallery-column">
              <div className="product-thumbs">
                {isSwitchingVariant
                  ? [0, 1, 2, 3, 4].map((idx) => (
                      <div
                        key={`thumb-shimmer-${idx}`}
                        className="pdp-shimmer-box"
                        style={{
                          width: "96px",
                          height: "96px",
                          borderRadius: "10px",
                          flexShrink: 0,
                        }}
                      />
                    ))
                  : product.gallery.map((image: string, index: number) => (
                      <button
                        key={`${product.id}-${index}`}
                        type="button"
                        onClick={() => {
                          if (selectedImage !== index) {
                            setIsMainImageLoaded(false);
                            setSelectedImage(index);
                          }
                        }}
                        style={{
                          width: "96px",
                          height: "96px",
                          padding: 0,
                          margin: 0,
                          overflow: "hidden",
                          border:
                            selectedImage === index ? "2.5px solid #0f172a" : "1px solid #e2e8f0",
                          background: "#ffffff",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: "10px",
                          boxShadow: selectedImage === index ? "0 4px 12px rgba(15, 23, 42, 0.14)" : "none",
                          transition: "all 0.2s ease",
                          flexShrink: 0,
                        }}
                      >
                        <img
                          src={image}
                          alt={`${product.name} thumbnail ${index + 1}`}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            padding: 0,
                            margin: 0,
                            display: "block",
                          }}
                        />
                      </button>
                    ))}
              </div>

              <div
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "1 / 1",
                  padding: 0,
                  margin: 0,
                  background: "#ffffff",
                  border: "1px solid #f1f5f9",
                  borderRadius: "18px",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.04)",
                }}
              >
                {(isSwitchingVariant || !isMainImageLoaded || !activeGalleryImage) && (
                  <div
                    className="pdp-shimmer-box"
                    style={{
                      position: "absolute",
                      inset: 0,
                      zIndex: 1,
                    }}
                  />
                )}
                {activeGalleryImage && !isSwitchingVariant ? (
                  <Image
                    key={activeGalleryImage}
                    src={activeGalleryImage}
                    alt={product.name}
                    fill
                    unoptimized
                    priority
                    onLoad={() => setIsMainImageLoaded(true)}
                    style={{
                      objectFit: "cover",
                      width: "100%",
                      height: "100%",
                      padding: 0,
                      margin: 0,
                      opacity: isMainImageLoaded ? 1 : 0,
                      transition: "opacity 0.22s ease",
                    }}
                  />
                ) : null}

                {product.gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedImage((current) =>
                          current === 0 ? product.gallery.length - 1 : current - 1,
                        )
                      }
                      style={{
                        position: "absolute",
                        left: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: "rgba(255, 255, 255, 0.95)",
                        border: "1px solid #e2e8f0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
                        zIndex: 2,
                        color: "#0f172a",
                      }}
                      aria-label="Previous image"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedImage((current) =>
                          current === product.gallery.length - 1 ? 0 : current + 1,
                        )
                      }
                      style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: "rgba(255, 255, 255, 0.95)",
                        border: "1px solid #e2e8f0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
                        zIndex: 2,
                        color: "#0f172a",
                      }}
                      aria-label="Next image"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <aside className="product-summary-column">
            <div className="product-summary-sticky">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "8px",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "11.5px",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#64748b",
                    fontWeight: 700,
                  }}
                >
                  {hierarchyBreadcrumb}
                </div>
              </div>

              <h1
                style={{
                  margin: "0 0 8px",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "clamp(24px, 2.15vw, 31px)",
                  fontWeight: 700,
                  color: "#0f172a",
                  lineHeight: 1.22,
                  letterSpacing: "-0.02em",
                }}
              >
                {product.name}
              </h1>

              {/* Compact SKU, Stock & Discount Row */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  marginBottom: "16px",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "13px",
                  flexWrap: "wrap",
                }}
              >
                <span style={{ color: "#64748b", fontWeight: 500 }}>
                  SKU:{" "}
                  <strong
                    style={{
                      color: "#0f172a",
                      fontWeight: 700,
                      fontFamily: "ui-monospace, monospace",
                      letterSpacing: "0.01em",
                    }}
                  >
                    {product.skuCode || product.code || product.article}
                  </strong>
                </span>

                <span style={{ color: "#cbd5e1" }}>•</span>

                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "2px 9px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: 700,
                    background: inStock ? "#ecfdf5" : "#fef2f2",
                    color: inStock ? "#059669" : "#dc2626",
                    border: `1px solid ${inStock ? "#a7f3d0" : "#fecaca"}`,
                  }}
                >
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: inStock ? "#10b981" : "#ef4444",
                    }}
                  />
                  {inStock ? "In Stock" : "Out of Stock"}
                </span>

                {activeDiscounts.length > 0 && (
                  <>
                    <span style={{ color: "#cbd5e1" }}>•</span>
                    <button
                      type="button"
                      onClick={() => setShowDiscountModal(true)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        background: "#fef3c7",
                        border: "1px dashed #fcd34d",
                        color: "#b45309",
                        padding: "2px 9px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <Tag size={12} />
                      <span>Discount: Details</span>
                      <Info size={12} />
                    </button>
                  </>
                )}
              </div>

              {/* Price & Discount */}
              <div
                style={{
                  marginBottom: "18px",
                  paddingBottom: "16px",
                  borderBottom: "1px solid #eceef2",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: "30px",
                      fontWeight: 800,
                      color: "#0f172a",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    ₹ {product.price.toLocaleString("en-IN")}.00
                  </span>
                  {hasDiscount && (
                    <>
                      <span
                        style={{
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          fontSize: "15.5px",
                          color: "#94a3b8",
                          textDecoration: "line-through",
                          fontWeight: 500,
                        }}
                      >
                        ₹{product.originalPrice.toLocaleString("en-IN")}.00
                      </span>
                      <span
                        style={{
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          fontSize: "11.5px",
                          fontWeight: 800,
                          color: "#059669",
                          background: "#ecfdf5",
                          border: "1px solid #a7f3d0",
                          padding: "2px 8px",
                          borderRadius: "999px",
                          letterSpacing: "0.02em",
                        }}
                      >
                        {discountPercent}% OFF
                      </span>
                    </>
                  )}
                </div>
                <div
                  style={{
                    marginTop: "5px",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "12px",
                    color: "#64748b",
                    fontWeight: 500,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span>Inclusive of all taxes</span>
                  {product.innerPcs > 1 && (
                    <>
                      <span style={{ color: "#cbd5e1" }}>•</span>
                      <span>Pack of {product.innerPcs} Pcs</span>
                    </>
                  )}
                  {product.residentialWarranty > 0 && (
                    <>
                      <span style={{ color: "#cbd5e1" }}>•</span>
                      <span>{product.residentialWarranty} Year Residential Warranty</span>
                    </>
                  )}
                </div>
              </div>

              {/* Buy Options (Amazon / Flipkart) matching Laravel */}
              {(product.amazonLink || product.flipkartLink) && (
                <div style={{ marginBottom: "18px" }}>
                  <p style={{ margin: "0 0 8px", fontSize: "13.5px", fontWeight: 700, color: "#0f172a" }}>
                    Buy Options
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                    {product.amazonLink && (
                      <a
                        href={product.amazonLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Buy on Amazon"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "8px 16px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          background: "#ffffff",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                          transition: "all 0.2s ease",
                          cursor: "pointer",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#f59e0b";
                          e.currentTarget.style.boxShadow = "0 4px 10px rgba(245, 158, 11, 0.15)";
                          e.currentTarget.style.transform = "translateY(-1px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#cbd5e1";
                          e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/users/images/amazon.png" width="110" alt="Buy on Amazon" style={{ objectFit: "contain", height: "26px" }} />
                      </a>
                    )}
                    {product.flipkartLink && (
                      <a
                        href={product.flipkartLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Buy on Flipkart"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "8px 16px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          background: "#ffffff",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                          transition: "all 0.2s ease",
                          cursor: "pointer",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#2563eb";
                          e.currentTarget.style.boxShadow = "0 4px 10px rgba(37, 99, 235, 0.15)";
                          e.currentTarget.style.transform = "translateY(-1px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#cbd5e1";
                          e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/users/images/flipkart.png" width="110" alt="Buy on Flipkart" style={{ objectFit: "contain", height: "26px" }} />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Single-option clean attribute summary when no multi-variant picker is needed */}
              {variantProducts.length <= 1 && product.colorName && product.colorName !== "-" && (
                <div
                  style={{
                    marginBottom: "14px",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "13.5px",
                    color: "#475569",
                  }}
                >
                  <strong style={{ color: "#0f172a", fontWeight: 700 }}>Color / Finish: </strong>
                  <span>{product.colorName}</span>
                </div>
              )}

              {variantProducts.length > 1 && (
                <div style={{ marginBottom: "22px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "10px",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "13.5px",
                        fontWeight: 700,
                        color: "#0f172a",
                      }}
                    >
                      Color / Finish:{" "}
                      <span style={{ fontWeight: 500, color: "#475569" }}>
                        {product.colorName || "Standard"}
                      </span>
                    </span>
                    <span
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#64748b",
                      }}
                    >
                      {variantProducts.length} Finishes
                    </span>
                  </div>
                  <div className="variant-grid">
                    {variantProducts.map((variant: any) => {
                      const vId = variant.id || variant.code;
                      const vHref = getProductPath(variant, category);
                      const vName = variant.colorName || variant.name?.split(" - ")[0] || "Standard";
                      const vImg = variant.image || "/api/media/website/catalogue/products/default/image.webp";
                      const isCurrentColor =
                        String(vId) === String(product.id) ||
                        String(variant.code || "") === String(product.code || "");

                      return (
                        <Link
                          key={vId}
                          href={vHref}
                          scroll={false}
                          onClick={(e) => handleVariantSwitch(variant, e)}
                          style={{
                            textDecoration: "none",
                            border: isCurrentColor
                              ? "2px solid #0f172a"
                              : "1px solid #e2e8f0",
                            boxShadow: isCurrentColor
                              ? "0 4px 12px rgba(15, 23, 42, 0.12)"
                              : "none",
                            backgroundColor: "#ffffff",
                            padding: "6px 6px 8px",
                            margin: 0,
                            color: "#0f172a",
                            borderRadius: "10px",
                            overflow: "hidden",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            transition: "border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease",
                          }}
                        >
                          <div
                            style={{
                              height: "92px",
                              width: "100%",
                              padding: "4px",
                              margin: "0 0 6px 0",
                              backgroundColor: "#f8fafc",
                              borderRadius: "7px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxSizing: "border-box",
                            }}
                          >
                            <img
                              src={vImg}
                              alt={vName}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "contain",
                                padding: 0,
                                margin: 0,
                                mixBlendMode: "multiply",
                              }}
                            />
                          </div>
                          <div
                            style={{
                              fontFamily: "'Manrope', system-ui, sans-serif",
                              fontSize: "11.5px",
                              fontWeight: isCurrentColor ? 700 : 600,
                              lineHeight: 1.28,
                              minHeight: "28px",
                              color: isCurrentColor ? "#0f172a" : "#334155",
                              textAlign: "center",
                              padding: "0 2px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {vName}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector (compact inline when single size, pill selector when multiple sizes) */}
              {sizeProducts.length > 1 ? (
                <div style={{ marginBottom: "22px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "10px",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "13.5px",
                        fontWeight: 700,
                        color: "#0f172a",
                      }}
                    >
                      Size:{" "}
                      <span style={{ fontWeight: 500, color: "#475569" }}>
                        {product.size}
                      </span>
                    </span>
                    <span
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#64748b",
                      }}
                    >
                      {sizeProducts.length} Sizes
                    </span>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                    {sizeProducts.map((variant: any) => {
                      const vId = String(variant.id || variant.code);
                      const vHref = getProductPath(variant, category);
                      const vSize = (variant.size || "Standard").trim();
                      const isSelected = String(product.id) === vId || vSize === product.size;
                      const vPrice = Number((variant.inSelling && Number(variant.inSelling) > 0) ? variant.inSelling : (variant.price || product.price || 0));

                      return (
                        <Link
                          key={vId || vSize}
                          href={vHref}
                          scroll={false}
                          aria-label={`Select size ${vSize}${vPrice > 0 ? ` — ₹${vPrice}` : ""}`}
                          aria-current={isSelected ? "true" : undefined}
                          onClick={(e) => handleVariantSwitch(variant, e)}
                          style={{
                            textDecoration: "none",
                            display: "inline-flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "9px 18px",
                            borderRadius: "8px",
                            border: isSelected ? "1.5px solid #0f172a" : "1px solid #d4d8e0",
                            backgroundColor: isSelected ? "#0f172a" : "#ffffff",
                            color: isSelected ? "#ffffff" : "#0f172a",
                            transition: "all 0.15s ease",
                            cursor: "pointer",
                            minWidth: "84px",
                            boxShadow: isSelected ? "0 4px 12px rgba(15,23,42,0.12)" : "none",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "'Manrope', system-ui, sans-serif",
                              fontSize: "13px",
                              fontWeight: 700,
                              letterSpacing: "0.01em",
                            }}
                          >
                            {vSize}
                          </span>
                          {vPrice > 0 && (
                            <span
                              style={{
                                fontFamily: "'Manrope', system-ui, sans-serif",
                                fontSize: "11px",
                                fontWeight: 500,
                                opacity: isSelected ? 0.85 : 0.65,
                                marginTop: "2px",
                              }}
                            >
                              ₹{vPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : product.size ? (
                <div
                  style={{
                    marginBottom: "20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "13.5px",
                  }}
                >
                  <strong style={{ color: "#0f172a", fontWeight: 700 }}>Size:</strong>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "4px 12px",
                      borderRadius: "6px",
                      border: "1px solid #e2e8f0",
                      background: "#f8fafc",
                      color: "#0f172a",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  >
                    {product.size}
                  </span>
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  alignItems: "stretch",
                  gap: "10px",
                  marginBottom: "24px",
                  flexWrap: "wrap",
                }}
              >
                {/* Stepper */}
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    border: "1px solid #dcdfe4",
                    borderRadius: "8px",
                    background: "#f8fafc",
                    width: "108px",
                    height: "48px",
                    justifyContent: "space-between",
                    padding: "0 8px",
                    flexShrink: 0,
                  }}
                >
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontSize: "20px",
                      color: "#0f172a",
                      lineHeight: 1,
                      padding: "4px 8px",
                    }}
                  >
                    -
                  </button>
                  <span
                    aria-live="polite"
                    aria-label={`Quantity ${quantity}`}
                    data-testid="product-quantity"
                    style={{
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#0f172a",
                    }}
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((current) => current + 1)}
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontSize: "20px",
                      color: "#0f172a",
                      lineHeight: 1,
                      padding: "4px 8px",
                    }}
                  >
                    +
                  </button>
                </div>

                {/* Add To Cart */}
                <button
                  type="button"
                  disabled={!inStock}
                  aria-label={inStock ? `Add ${product.name} to cart` : `${product.name} is out of stock`}
                  data-testid="add-to-cart-btn"
                  onClick={() => {
                    if (!inStock) return;
                    addToCart({
                      id: product.id,
                      name: product.name,
                      code: (product as any).code || (product as any).skuCode || product.id,
                      price: product.price,
                      image: product.image,
                      color: product.colorName || "Standard",
                      size: product.size || undefined,
                      quantity: quantity,
                    });
                    router.push("/cart");
                  }}
                  style={{
                    flex: "1 1 140px",
                    height: "48px",
                    border: `1.5px solid ${inStock ? "#0f172a" : "#cbd5e1"}`,
                    borderRadius: "8px",
                    background: inStock ? "#ffffff" : "#f1f5f9",
                    color: inStock ? "#0f172a" : "#94a3b8",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "14px",
                    fontWeight: 800,
                    letterSpacing: "0.02em",
                    cursor: inStock ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    transition: "all 0.2s ease",
                    opacity: inStock ? 1 : 0.75,
                  }}
                >
                  <ShoppingCart size={17} />
                  {inStock ? "Add To Cart" : "Out of Stock"}
                </button>

                {/* Buy Now */}
                <button
                  type="button"
                  aria-label={inStock ? `Buy ${product.name} now` : `Enquire about ${product.name} on WhatsApp`}
                  data-testid="buy-now-btn"
                  onClick={() => {
                    if (!inStock) {
                      window.open(
                        `https://wa.me/918737029643?text=Hi%20RN%20Valves,%20I%20am%20enquiring%20about%20availability%20for:%20${encodeURIComponent(product.name)}%20(Code:%20${encodeURIComponent(product.code || product.id)})`,
                        "_blank"
                      );
                      return;
                    }
                    addToCart({
                      id: product.id,
                      name: product.name,
                      code: (product as any).code || (product as any).skuCode || product.id,
                      price: product.price,
                      image: product.image,
                      color: product.colorName || "Standard",
                      size: product.size || undefined,
                      quantity: quantity,
                    });
                    router.push("/checkout");
                  }}
                  style={{
                    flex: "1 1 140px",
                    height: "48px",
                    border: "none",
                    borderRadius: "8px",
                    background: inStock ? "#0f172a" : "#0284c7",
                    color: "#ffffff",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "14px",
                    fontWeight: 800,
                    letterSpacing: "0.04em",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    transition: "all 0.2s ease",
                  }}
                >
                  {inStock ? "Buy Now" : "Enquire on WhatsApp"}
                </button>
              </div>

              {/* ── Estimated Delivery (Commented out per user request) ──
              <div
                style={{
                  borderTop: "1px solid #ececec",
                  paddingTop: "22px",
                  marginBottom: "22px",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "14px",
                    fontWeight: 800,
                    color: "#111111",
                    marginBottom: "10px",
                  }}
                >
                  Estimated Delivery
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    alignItems: "center",
                  }}
                >
                  <input
                    type="text"
                    placeholder="Enter pincode to check"
                    style={{
                      flex: 1,
                      height: "50px",
                      border: "1px solid #cccccc",
                      borderRadius: "6px",
                      padding: "0 16px",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: "14px",
                      outline: "none",
                    }}
                  />
                  <button
                    type="button"
                    style={{
                      height: "50px",
                      padding: "0 22px",
                      border: "1px solid #111111",
                      borderRadius: "6px",
                      background: "#ffffff",
                      color: "#111111",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: "13px",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    Check
                  </button>
                </div>
              </div>
              ── */}

              {/* Category-Specific Product Key Feature Icons Grid (directly below Add to Cart) */}
              {categoryFeatureIcons.length > 0 && (
                <div className="ptmt-feature-icons-section">
                  <div
                    className={`ptmt-feature-icons-grid${
                      categoryFeatureIcons.length === 3 || categoryFeatureIcons.length === 6
                        ? " ptmt-feature-icons-grid--3"
                        : ""
                    }`}
                  >
                    {categoryFeatureIcons.map((item) => (
                      <div key={item.label} className="ptmt-feature-icon-item">
                        <div className="ptmt-feature-icon-img-wrap">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.src}
                            alt={item.label}
                            width={74}
                            height={74}
                            loading="lazy"
                            decoding="async"
                            className="ptmt-feature-icon-img"
                          />
                        </div>
                        <span className="ptmt-feature-icon-label">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Editorial Product Description (SSR-rendered, variant-unique for shoppers & SEO) */}
              <div className="pdp-editorial-description">
                <p>{editorialContent.description}</p>
              </div>

              {/* Specifications Accordion (closed by default visually; content kept in SSR DOM for SEO) */}
              <div className="pdp-accordions">
                <div className="pdp-accordion-item">
                  <button
                    type="button"
                    className="pdp-accordion-trigger"
                    aria-expanded={specsOpen}
                    onClick={() => setSpecsOpen((open) => !open)}
                  >
                    <span>Specifications</span>
                    <span className="pdp-accordion-icon" aria-hidden="true">
                      {specsOpen ? <Minus size={17} strokeWidth={1.8} /> : <Plus size={17} strokeWidth={1.8} />}
                    </span>
                  </button>

                  <div
                    className={`pdp-accordion-collapse${specsOpen ? " is-open" : ""}`}
                    aria-hidden={!specsOpen}
                  >
                    <div className="pdp-accordion-inner">
                      <div className="pdp-accordion-panel">
                        <dl className="pdp-spec-list">
                          {editorialContent.specifications.map((spec) => (
                            <div key={spec.label} className="pdp-spec-row">
                              <dt className="pdp-spec-label">{spec.label}:</dt>
                              <dd className="pdp-spec-value">
                                {spec.href && !spec.linkText ? (
                                  <Link href={spec.href} className="pdp-spec-link" tabIndex={specsOpen ? 0 : -1}>
                                    {spec.value}
                                  </Link>
                                ) : (
                                  <>
                                    {spec.value}
                                    {spec.href && spec.linkText && (
                                      <>
                                        {" "}
                                        <Link href={spec.href} className="pdp-spec-link" tabIndex={specsOpen ? 0 : -1}>
                                          {spec.linkText}
                                        </Link>
                                      </>
                                    )}
                                  </>
                                )}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        {editorialContent.bullets.length > 0 && (
                          <div className="pdp-spec-bullets">
                            <div className="pdp-spec-label">Key Highlights:</div>
                            <ul>
                              {editorialContent.bullets.map((b, idx) => (
                                <li key={idx}>{b}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── A++ Content Column (Commented out per user request) ──
            <div className="a-plus-content-column">
              <div className="a-plus-help-card">
                <div
                  style={{
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "15px",
                    fontWeight: 900,
                    color: "#111111",
                    marginBottom: "8px",
                  }}
                >
                  NEED HELP?
                </div>
                <p
                  style={{
                    margin: "0 0 12px",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "13px",
                    color: "#5e6870",
                    fontWeight: 500,
                  }}
                >
                  Mon to Sat 9 AM to 6 PM
                </p>
                <div style={{ display: "grid", gap: "10px" }}>
                  {HELP_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.text}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          fontSize: "13px",
                          fontWeight: 600,
                          color: "#1e293b",
                        }}
                      >
                        <Icon size={16} />
                        <span>{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="a-plus-card a-plus-hero-card">
                <div>
                  <div className="a-plus-brand">{product.brand || "RN Valves & Faucets"}</div>
                  <h2 className="a-plus-title">{product.name}</h2>
                  <p className="a-plus-copy">
                    Precision-engineered for durable performance, flawless aesthetics, and seamless water flow.
                  </p>
                </div>
                <div className="a-plus-product-visual">
                  <img src={product.image} alt={product.name} />
                </div>
              </div>

              <div className="a-plus-card a-plus-quality-card">
                <div>
                  <h3 className="a-plus-heading">Modern Design Premium Quality Faucet</h3>
                  <div className="a-plus-feature-list">
                    {QUALITY_FEATURES.map((item) => (
                      <div key={item} className="a-plus-feature-item">
                        <span className="a-plus-mini-icon" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="a-plus-side-product">
                  <img src={product.image} alt={`${product.name} premium view`} />
                </div>
              </div>

              <div className="a-plus-card a-plus-luxury-card">
                <div className="a-plus-luxury-product">
                  <img src={product.image} alt={`${product.name} luxury view`} />
                  <div className="a-plus-handle-tag">Stylish Handle</div>
                </div>
                <div className="a-plus-bullet-column">
                  {LUXURY_POINTS.slice(1).map((item) => (
                    <div key={item} className="a-plus-pill">
                      {item}
                    </div>
                  ))}
                </div>
                <div className="a-plus-luxury-copy">
                  Give your home a <strong>LUXURIOUS FEEL</strong>
                </div>
              </div>

              <div className="a-plus-card a-plus-spec-card">
                <div className="a-plus-spec-grid">
                  {product.article && (
                    <div className="a-plus-spec-item">
                      <div className="a-plus-spec-icon">
                        <BadgeCheck size={22} />
                      </div>
                      <span>Article: {product.article}</span>
                    </div>
                  )}
                  {product.size && (
                    <div className="a-plus-spec-item">
                      <div className="a-plus-spec-icon">
                        <Waves size={22} />
                      </div>
                      <span>Size: {product.size}</span>
                    </div>
                  )}
                  {SPEC_ICONS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="a-plus-spec-item">
                        <div className="a-plus-spec-icon">
                          <Icon size={22} />
                        </div>
                        <span>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            ── */}
          </aside>
        </div>
      </section>

      {/* ── Other Products in this section ── */}
      {otherProducts.length > 0 && (
        <OtherProductsSection
          products={otherProducts}
          categorySlug={category}
          title={`More from ${displaySubcatName}`}
          viewAllHref={displaySubcatHref}
        />
      )}

      <FooterSection />

      <style jsx>{`
        .product-detail-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.24fr) minmax(0, 0.86fr);
          gap: 38px;
          align-items: start;
        }

        .product-gallery-column {
          display: grid;
          grid-template-columns: 100px minmax(0, 1fr);
          gap: 16px;
          align-items: start;
        }

        @keyframes pdpShimmerAnim {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        .pdp-shimmer-box {
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: pdpShimmerAnim 1.35s infinite linear;
        }

        .product-media-column {
          min-width: 0;
          position: sticky;
          top: 96px;
          align-self: start;
        }

        .product-summary-column {
          min-width: 0;
          padding-left: 4px;
        }

        .product-summary-sticky {
          position: static;
        }

        .also-like-section {
          margin: 108px -28px 0;
          padding: 96px 56px 112px;
          background: #f5f5f5;
        }

        .also-like-shell {
          max-width: 1440px;
          margin: 0 auto;
        }

        .also-like-title {
          margin: 0 0 54px;
          font-family: 'Inter', 'Helvetica Now', 'Neue Haas Grotesk Text Pro', 'Manrope', system-ui,
            sans-serif;
          font-size: clamp(38px, 4.2vw, 52px);
          font-weight: 700;
          letter-spacing: -0.04em;
          line-height: 1.02;
          color: #0f0f0f;
          text-align: center;
        }

        .also-like-carousel {
          position: relative;
        }

        .also-like-track {
          display: flex;
          gap: 24px;
          overflow-x: auto;
          padding: 0;
          scroll-padding-inline: 56px;
          scroll-snap-type: x mandatory;
          scroll-behavior: smooth;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }

        .also-like-track::-webkit-scrollbar {
          display: none;
        }

        .also-like-card {
          flex: 0 0 calc((100% - 72px) / 4);
          display: block;
          text-decoration: none;
          color: inherit;
          scroll-snap-align: start;
          cursor: pointer;
        }

        .also-like-card-inner {
          position: relative;
          overflow: hidden;
          height: 620px;
          background: #dde6ea;
          border-radius: 0;
          box-shadow: none;
          outline: 1px solid rgba(15, 15, 15, 0.06);
          display: grid;
          grid-template-rows: 70% 30%;
          transition: all 300ms cubic-bezier(0.22, 1, 0.36, 1);
        }



        .also-like-card-inner > * {
          position: relative;
          z-index: 1;
        }

        .also-like-card:hover .also-like-card-inner {
          transform: translateY(-4px);
        }

        .also-like-card-image {
          position: relative;
          padding: 56px 34px 18px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .also-like-card-photo {
          width: 100%;
          max-width: 88%;
          max-height: 360px;
          object-fit: contain;
          filter: drop-shadow(0 14px 22px rgba(26, 41, 52, 0.16));
          transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .also-like-card:hover .also-like-card-photo {
          transform: scale(1.03);
        }

        .also-like-card-meta {
          padding: 18px 22px 22px;
          font-family: 'Inter', 'Helvetica Now', 'Neue Haas Grotesk Text Pro', 'Manrope', system-ui,
            sans-serif;
        }

        .also-like-card-name {
          font-size: clamp(18px, 1.35vw, 20px);
          font-weight: 600;
          line-height: 1.35;
          letter-spacing: -0.01em;
          color: #111;
          margin: 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .also-like-card-price {
          margin-top: 16px;
          font-size: clamp(28px, 2.2vw, 32px);
          font-weight: 700;
          line-height: 1;
          letter-spacing: -0.02em;
          color: #000;
        }

        .also-like-swatch {
          position: absolute;
          right: 18px;
          bottom: 18px;
          width: 14px;
          height: 14px;
          border-radius: 999px;
        }

        .also-like-swatch-black {
          background: #141414;
        }

        .also-like-swatch-white {
          background: #f8f8f6;
          border: 1px solid rgba(143, 143, 143, 0.48);
        }

        .also-like-swatch-chrome {
          background: linear-gradient(135deg, #cfd5d9 0%, #eef2f4 45%, #aeb6bc 100%);
          border: 1px solid rgba(130, 138, 144, 0.34);
        }

        .also-like-swatch-metal {
          background: linear-gradient(135deg, #9ca7b0 0%, #dfe6ea 100%);
          border: 1px solid rgba(122, 132, 140, 0.24);
        }

        .also-like-swatch-gold {
          background: linear-gradient(135deg, #b88314 0%, #efd67b 48%, #a56f08 100%);
        }

        .also-like-swatch-rose {
          background: linear-gradient(135deg, #b87463 0%, #f4c8b8 50%, #956150 100%);
        }

        .also-like-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid #e5e5e5;
          background: rgba(255, 255, 255, 0.96);
          color: #111111;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 2;
          transition:
            background-color 200ms ease,
            transform 200ms ease,
            border-color 200ms ease;
        }

        .also-like-arrow:hover {
          background: #f0f0f0;
          border-color: #d9d9d9;
          transform: translateY(-50%) scale(1.04);
        }

        .also-like-arrow-left {
          left: -22px;
        }

        .also-like-arrow-right {
          right: -22px;
        }

        .also-like-dots {
          margin-top: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .also-like-dot {
          position: relative;
          width: 8px;
          height: 8px;
          border-radius: 999px;
          border: none;
          background: #c8c8c8;
          cursor: pointer;
          padding: 0;
          transition: all 200ms ease;
        }

        .also-like-dot.active {
          width: 18px;
          height: 18px;
          background: transparent;
          border: 1px solid rgba(15, 15, 15, 0.3);
        }

        .also-like-dot.active::after {
          content: '';
          position: absolute;
          inset: 5px;
          border-radius: 999px;
          background: #1a1a1a;
        }

        .product-thumbs {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 680px;
          overflow-y: auto;
          overflow-x: hidden;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding: 0;
          margin: 0;
        }

        .product-thumbs::-webkit-scrollbar {
          display: none;
          width: 0;
          height: 0;
        }

        .variant-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .ptmt-feature-icons-section {
          border-top: 1px solid #eceef2;
          border-bottom: 1px solid #eceef2;
          padding: 22px 0 20px;
          margin: 4px 0 22px;
        }

        .pdp-editorial-description {
          margin: 0 0 24px;
        }

        .pdp-editorial-description p {
          margin: 0;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 14px;
          font-weight: 400;
          line-height: 1.72;
          color: #334155;
          letter-spacing: -0.005em;
        }

        .pdp-accordions {
          border-top: 1px solid #e5e7eb;
          margin-bottom: 8px;
        }

        .pdp-accordion-item {
          border-bottom: 1px solid #e5e7eb;
        }

        .pdp-accordion-trigger {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 0;
          background: transparent;
          border: none;
          cursor: pointer;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 16px;
          font-weight: 600;
          color: #0f172a;
          text-align: left;
          letter-spacing: -0.01em;
          transition: color 0.18s ease;
        }

        .pdp-accordion-trigger:hover {
          color: #000000;
        }

        .pdp-accordion-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #475569;
          flex-shrink: 0;
        }

        .pdp-accordion-collapse {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition: grid-template-rows 0.26s ease, opacity 0.22s ease;
        }

        .pdp-accordion-collapse.is-open {
          grid-template-rows: 1fr;
          opacity: 1;
        }

        .pdp-accordion-inner {
          overflow: hidden;
        }

        .pdp-accordion-panel {
          padding: 2px 0 20px;
        }

        .pdp-spec-list {
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .pdp-spec-row {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .pdp-spec-label {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 13.5px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.4;
        }

        .pdp-spec-value {
          margin: 0;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 13.5px;
          font-weight: 400;
          color: #475569;
          line-height: 1.62;
        }

        .pdp-spec-link {
          color: #0f172a;
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 3px;
          text-decoration-color: #cbd5e1;
          transition: text-decoration-color 0.15s ease;
        }

        .pdp-spec-link:hover {
          text-decoration-color: #0f172a;
        }

        .pdp-spec-bullets {
          margin-top: 14px;
        }

        .pdp-spec-bullets ul {
          margin: 6px 0 0;
          padding-left: 18px;
          display: flex;
          flex-direction: column;
          gap: 5px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 13.5px;
          color: #475569;
          line-height: 1.58;
        }

        .ptmt-feature-icons-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 24px 14px;
        }

        .ptmt-feature-icons-grid--3 {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .ptmt-feature-icon-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 9px;
        }

        .ptmt-feature-icon-img-wrap {
          width: 78px;
          height: 78px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.22s ease;
        }

        .ptmt-feature-icon-item:hover .ptmt-feature-icon-img-wrap {
          transform: translateY(-2px);
        }

        .ptmt-feature-icon-img {
          width: 74px;
          height: 74px;
          object-fit: contain;
          mix-blend-mode: multiply;
          display: block;
        }

        .ptmt-feature-icon-label {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 12.5px;
          font-weight: 600;
          color: #1e293b;
          line-height: 1.32;
          letter-spacing: -0.005em;
        }

        .a-plus-content-column {
          display: grid;
          gap: 8px;
          margin-top: 22px;
        }

        .a-plus-help-card {
          background: #eaf1f3;
          border: 1px solid #dce7ea;
          padding: 18px 18px 16px;
        }

        .a-plus-card {
          position: relative;
          overflow: hidden;
          border: 1px solid #d5e1e7;
          background: radial-gradient(circle at 30% 30%, #edf6fb 0%, #d7e6ef 45%, #c5d9e5 100%);
          min-height: 220px;
        }

        .a-plus-brand {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: #1f2937;
          margin-bottom: 22px;
        }

        .a-plus-hero-card {
          padding: 24px 24px 20px;
          display: grid;
          grid-template-columns: 1fr;
        }

        .a-plus-title {
          margin: 0 0 12px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 38px;
          font-weight: 700;
          letter-spacing: -0.04em;
          color: #1f2937;
          text-align: right;
        }

        .a-plus-copy {
          margin: 0;
          max-width: 210px;
          margin-left: auto;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 14px;
          line-height: 1.45;
          color: #364152;
          text-align: right;
        }

        .a-plus-product-visual {
          position: relative;
          margin-top: 12px;
          height: 170px;
          display: flex;
          align-items: flex-end;
          justify-content: flex-start;
        }

        .a-plus-product-visual img,
        .a-plus-side-product img,
        .a-plus-luxury-product img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 10px 24px rgba(74, 85, 104, 0.18));
        }

        .a-plus-quality-card {
          padding: 22px 22px 16px;
          display: grid;
          grid-template-columns: 1fr 132px;
          gap: 18px;
          align-items: end;
        }

        .a-plus-heading {
          margin: 0 0 18px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 30px;
          font-weight: 700;
          letter-spacing: -0.04em;
          color: #1f2937;
          line-height: 1.08;
        }

        .a-plus-feature-list {
          display: grid;
          gap: 14px;
        }

        .a-plus-feature-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 13px;
          color: #1f2937;
        }

        .a-plus-mini-icon {
          width: 38px;
          height: 38px;
          border: 1px solid rgba(31, 41, 55, 0.35);
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.65);
          display: inline-block;
          position: relative;
        }

        .a-plus-mini-icon::before {
          content: '';
          position: absolute;
          inset: 11px 14px;
          border-radius: 2px;
          background: #6b7280;
          transform: rotate(-20deg);
        }

        .a-plus-side-product {
          height: 170px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .a-plus-luxury-card {
          padding: 20px 18px 14px;
          display: grid;
          grid-template-columns: 1fr 112px;
          gap: 12px;
        }

        .a-plus-luxury-product {
          position: relative;
          height: 170px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .a-plus-handle-tag {
          position: absolute;
          top: 10px;
          left: 68%;
          transform: translateX(-20%);
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #1f2937;
        }

        .a-plus-handle-tag::before {
          content: '';
          position: absolute;
          left: -58px;
          top: 11px;
          width: 52px;
          height: 1px;
          background: #1f2937;
          transform: rotate(-20deg);
          transform-origin: right center;
        }

        .a-plus-bullet-column {
          display: flex;
          flex-direction: column;
          gap: 10px;
          align-items: stretch;
          margin-top: 18px;
        }

        .a-plus-pill {
          background: rgba(255, 255, 255, 0.85);
          border-radius: 8px;
          padding: 8px 10px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 11px;
          line-height: 1.25;
          color: #1f2937;
          box-shadow: 0 4px 10px rgba(148, 163, 184, 0.14);
        }

        .a-plus-luxury-copy {
          grid-column: 1 / -1;
          display: flex;
          justify-content: flex-end;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 14px;
          color: #1f2937;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-top: 4px;
        }

        .a-plus-luxury-copy strong {
          margin-left: 6px;
          font-size: 24px;
          letter-spacing: -0.03em;
        }

        .a-plus-spec-card {
          padding: 18px 16px 14px;
        }

        .a-plus-spec-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px 12px;
        }

        .a-plus-spec-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          text-align: center;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 11px;
          color: #1f2937;
          line-height: 1.25;
        }

        .a-plus-spec-icon {
          width: 48px;
          height: 48px;
          border-radius: 999px;
          border: 1px solid rgba(31, 41, 55, 0.45);
          background: rgba(255, 255, 255, 0.55);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        @media (max-width: 1024px) {
          .product-detail-layout {
            grid-template-columns: 1fr;
            gap: 36px;
          }

          .product-media-column {
            position: static;
          }

          .product-gallery-column {
            grid-template-columns: 1fr;
          }

          .product-thumbs {
            flex-direction: row;
            order: 2;
            overflow-x: auto;
            max-height: none;
            padding-bottom: 4px;
          }

          .product-summary-column {
            max-width: 100%;
            padding-left: 0;
          }

          .also-like-section {
            margin-top: 96px;
            padding: 88px 40px 100px;
          }

          .also-like-arrow-left,
          .also-like-arrow-right {
            display: none;
          }

          .variant-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .a-plus-quality-card,
          .a-plus-luxury-card {
            grid-template-columns: 1fr;
          }

          .a-plus-title,
          .a-plus-copy,
          .a-plus-luxury-copy {
            text-align: left;
            justify-content: flex-start;
            margin-left: 0;
          }

          .a-plus-spec-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .also-like-section {
            margin-inline: -28px;
            padding: 76px 28px 88px;
          }

          .also-like-title {
            margin-bottom: 40px;
          }

          .also-like-card {
            flex-basis: calc((100% - 24px) / 2);
          }

          .also-like-card-inner {
            height: 540px;
          }

          .also-like-card-image {
            padding: 38px 24px 14px;
          }

          .also-like-card-meta {
            padding: 18px 20px 22px;
          }
        }

        @media (max-width: 1280px) {
          .product-detail-outer-section {
            padding: 122px 48px 72px !important;
          }
        }
        @media (max-width: 768px) {
          .product-detail-outer-section {
            padding: 102px 16px 60px !important;
          }
        }
        @media (max-width: 640px) {
          .product-detail-outer-section {
            padding: 100px 16px 60px !important;
          }
          .pdp-meta-grid {
            grid-template-columns: 1fr !important;
            gap: 8px !important;
          }
          .variant-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .ptmt-feature-icons-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px 14px;
          }
          .ptmt-feature-icon-img-wrap {
            width: 66px;
            height: 66px;
          }
          .ptmt-feature-icon-img {
            width: 62px;
            height: 62px;
          }
        }
        @media (max-width: 360px) {
          .variant-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 640px) {

          .a-plus-spec-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .a-plus-title {
            font-size: 30px;
          }

          .a-plus-heading {
            font-size: 26px;
          }

          .also-like-section {
            margin-inline: -16px;
            padding: 64px 16px 72px;
          }

          .also-like-title {
            margin-bottom: 34px;
            font-size: 26px;
          }

          .also-like-card {
            flex-basis: 84vw;
            min-width: 84vw;
          }

          .also-like-card-inner {
            height: 500px;
          }

          .also-like-card-image {
            padding: 32px 20px 12px;
          }

          .also-like-card-photo {
            max-width: 90%;
            max-height: 290px;
          }

          .also-like-card-meta {
            padding: 16px 18px 20px;
          }

          .also-like-card-footer {
            align-items: center;
          }

          .also-like-card-price {
            font-size: 28px;
          }
        }
      `}</style>

      {/* Discount Slabs Details Modal (matching Laravel discount_popup) */}
      {showDiscountModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            boxSizing: "border-box",
          }}
          onClick={() => setShowDiscountModal(false)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "540px",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              overflow: "hidden",
              border: "1px solid #e2e8f0",
              fontFamily: "'Manrope', system-ui, sans-serif",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: "18px 24px",
                background: "#0f172a",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Tag size={18} color="#38bdf8" />
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, letterSpacing: "-0.01em" }}>
                  Active Cart Discount Tiers
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDiscountModal(false)}
                style={{
                  background: "rgba(255,255,255,0.15)",
                  border: "none",
                  borderRadius: "50%",
                  width: "30px",
                  height: "30px",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: "20px 24px" }}>
              <p style={{ margin: "0 0 16px", fontSize: "13px", color: "#64748b", lineHeight: 1.5 }}>
                Discounts are automatically calculated on the <strong>Checkout page</strong> based on your final cart total:
              </p>

              <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", overflowX: "auto" }}>
                <table style={{ width: "100%", minWidth: "360px", borderCollapse: "collapse", fontSize: "12.5px" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#0f172a" }}>
                      <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 700 }}>Min Cart</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 700 }}>Max Cart</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", fontWeight: 700 }}>Discount</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>Coupon Code</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeDiscounts.map((disc, idx) => {
                      const isPercent = (disc.type || "").toLowerCase().includes("percent");
                      const isCopied = copiedCoupon === disc.name;

                      return (
                        <tr
                          key={disc._id || disc.id || idx}
                          style={{
                            borderBottom: idx === activeDiscounts.length - 1 ? "none" : "1px solid #f1f5f9",
                            backgroundColor: idx % 2 === 0 ? "#ffffff" : "#fafafa",
                          }}
                        >
                          <td style={{ padding: "12px", fontWeight: 600, color: "#334155" }}>
                            ₹{Number(disc.startValue || 0).toLocaleString("en-IN")}
                          </td>
                          <td style={{ padding: "12px", color: "#64748b" }}>
                            {disc.endValue && Number(disc.endValue) < 900000
                              ? `₹${Number(disc.endValue).toLocaleString("en-IN")}`
                              : "No Limit"}
                          </td>
                          <td style={{ padding: "12px", textAlign: "center" }}>
                            <span
                              style={{
                                background: "#ecfdf5",
                                color: "#059669",
                                border: "1px solid #a7f3d0",
                                padding: "2px 8px",
                                borderRadius: "4px",
                                fontWeight: 800,
                                fontSize: "12px",
                              }}
                            >
                              {isPercent ? `${disc.value}% OFF` : `₹${disc.value} OFF`}
                            </span>
                          </td>
                          <td style={{ padding: "12px", textAlign: "right" }}>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(disc.name);
                                setCopiedCoupon(disc.name);
                                setTimeout(() => setCopiedCoupon(null), 2000);
                              }}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                background: isCopied ? "#ecfdf5" : "#f1f5f9",
                                color: isCopied ? "#059669" : "#0f172a",
                                border: `1px solid ${isCopied ? "#a7f3d0" : "#cbd5e1"}`,
                                borderRadius: "6px",
                                padding: "4px 8px",
                                fontSize: "11.5px",
                                fontFamily: "monospace",
                                fontWeight: 700,
                                cursor: "pointer",
                              }}
                            >
                              {disc.name}
                              {isCopied ? <Check size={12} /> : <Copy size={12} />}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: "16px", textAlign: "center" }}>
                <button
                  type="button"
                  onClick={() => setShowDiscountModal(false)}
                  style={{
                    padding: "10px 24px",
                    background: "#0f172a",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
