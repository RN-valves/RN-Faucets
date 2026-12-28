"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Check,
} from "lucide-react";
import { addToCart } from "@/utils/cart";
import { getProductPath } from "@/lib/productUrl";

export interface OtherProductItem {
  id?: string;
  _id?: string;
  name: string;
  urlKey?: string;
  slug?: string;
  code?: string;
  skuCode?: string;
  article?: string;
  price?: number;
  inSelling?: number;
  in_selling?: number;
  originalPrice?: number;
  inMrp?: number;
  inV1Mrp?: number;
  in_v1_mrp?: number;
  v1_mrp?: number;
  image: string;
  category?: string;
  subcategoryName?: string;
  subcategoryId?: string;
  size?: string;
  colorName?: string;
}

interface OtherProductsSectionProps {
  products: OtherProductItem[];
  categorySlug: string;
  title?: string;
  viewAllHref?: string;
}

function resolveCardPricing(item: OtherProductItem) {
  const sellingPrice = Number(
    item.inSelling && Number(item.inSelling) > 0
      ? item.inSelling
      : item.in_selling && Number(item.in_selling) > 0
      ? item.in_selling
      : item.price && Number(item.price) > 0
      ? item.price
      : item.inMrp && Number(item.inMrp) > 0
      ? item.inMrp
      : item.inV1Mrp || item.in_v1_mrp || item.v1_mrp
      ? Number(item.inV1Mrp || item.in_v1_mrp || item.v1_mrp) * 0.5
      : 0
  );

  const mrp = Number(
    item.inV1Mrp && Number(item.inV1Mrp) > 0
      ? item.inV1Mrp
      : item.in_v1_mrp && Number(item.in_v1_mrp) > 0
      ? item.in_v1_mrp
      : item.v1_mrp && Number(item.v1_mrp) > 0
      ? item.v1_mrp
      : item.originalPrice && Number(item.originalPrice) > 0
      ? item.originalPrice
      : item.inMrp && sellingPrice > 0 && Number(item.inMrp) > sellingPrice
      ? item.inMrp
      : sellingPrice > 0
      ? sellingPrice * 2
      : 0
  );

  const hasDiscount = mrp > sellingPrice && sellingPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((mrp - sellingPrice) / mrp) * 100)
    : 0;

  return { sellingPrice, mrp, hasDiscount, discountPercent };
}

export default function OtherProductsSection({
  products,
  categorySlug,
  title = "Other Products in this section",
  viewAllHref,
}: OtherProductsSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasMovedRef = useRef(false);

  const checkScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < maxScroll - 8);
    setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 1);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    checkScrollState();
    el.addEventListener("scroll", checkScrollState, { passive: true });
    window.addEventListener("resize", checkScrollState);
    return () => {
      el.removeEventListener("scroll", checkScrollState);
      window.removeEventListener("resize", checkScrollState);
    };
  }, [checkScrollState, products]);

  const scroll = (direction: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector(".ops-catalog-card") as HTMLElement | null;
    const cardWidth = card?.offsetWidth || 310;
    const gap = 24;
    const amount = (cardWidth + gap) * 2;
    el.scrollBy({ left: direction === "left" ? -amount : amount, behavior: "smooth" });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const el = trackRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    hasMovedRef.current = false;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
    el.style.cursor = "grabbing";
    el.style.userSelect = "none";
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const el = trackRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startXRef.current) * 1.25;
    if (Math.abs(walk) > 5) {
      hasMovedRef.current = true;
    }
    el.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    const el = trackRef.current;
    if (!el) return;
    isDraggingRef.current = false;
    el.style.cursor = "grab";
    el.style.removeProperty("user-select");
  };

  const handleAddToCart = (e: React.MouseEvent, item: OtherProductItem) => {
    e.preventDefault();
    e.stopPropagation();

    const itemId = String(item.code || item.id || item.article || "prod");
    const { sellingPrice } = resolveCardPricing(item);

    addToCart({
      id: itemId,
      name: item.name,
      code: item.code || itemId,
      price: sellingPrice,
      image: item.image || "/api/media/website/catalogue/products/default/image.webp",
      color: item.colorName || "Standard",
      size: item.size || undefined,
      quantity: 1,
    });

    setAddedIds((prev) => ({ ...prev, [itemId]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [itemId]: false }));
    }, 1800);
  };

  if (!products || products.length === 0) {
    return null;
  }

  const resolvedViewAllHref =
    viewAllHref || (categorySlug ? `/faucets/${encodeURIComponent(categorySlug)}` : "/faucets");

  return (
    <section
      className="ops-section"
      data-header-theme="light"
      aria-label={title}
    >
      <div className="ops-container">
        {/* Clean Architectural Header matching RN Valves overall UI */}
        <div className="ops-header">
          <div className="ops-heading-group">
            <span className="ops-eyebrow">EXPLORE SIMILAR</span>
            <h2 className="ops-title">{title}</h2>
          </div>

          <div className="ops-controls">
            <Link href={resolvedViewAllHref} className="ops-view-all">
              <span>View Collection</span>
              <ArrowRight size={15} strokeWidth={1.8} />
            </Link>

            <div className="ops-arrows">
              <button
                type="button"
                onClick={() => scroll("left")}
                disabled={!canScrollLeft}
                className="ops-arrow-btn"
                aria-label="Previous products"
              >
                <ChevronLeft size={18} strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => scroll("right")}
                disabled={!canScrollRight}
                className="ops-arrow-btn"
                aria-label="Next products"
              >
                <ChevronRight size={18} strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </div>

        {/* Continuous Matte Catalog Paper Cards Carousel (matches CategoryClient .product-card) */}
        <div
          ref={trackRef}
          className="ops-track"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
        >
          {products.map((item, idx) => {
            const itemKey = String(item.code || item.id || item.article || idx);
            const { sellingPrice, mrp, hasDiscount, discountPercent } = resolveCardPricing(item);
            const isAdded = Boolean(addedIds[itemKey]);
            const targetUrl = getProductPath(item, categorySlug);
            const cleanSize =
              item.size && item.size.trim() !== "-" && item.size.trim().toLowerCase() !== "na"
                ? item.size.trim()
                : "";
            const cleanColor =
              item.colorName &&
              item.colorName.trim() !== "-" &&
              item.colorName.trim().toLowerCase() !== "na"
                ? item.colorName.trim()
                : "";
            const articleNo = item.article || item.code || item.skuCode || "";

            return (
              <article
                key={itemKey}
                className="product-card ops-catalog-card group"
              >
                <Link
                  href={targetUrl}
                  className="ops-card-link"
                  onClick={(e) => {
                    if (hasMovedRef.current) {
                      e.preventDefault();
                    }
                  }}
                >
                  {/* Seamless Matte Paper Product Image Stage */}
                  <div className="product-card__image-panel ops-image-panel">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image || "/api/media/website/catalogue/products/default/image.webp"}
                      alt={item.name}
                      className="ops-image"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </div>

                  {/* Editorial Info directly on the continuous matte surface */}
                  <div className="ops-info">
                    <h3 className="ops-name" title={item.name}>
                      {item.name}
                    </h3>

                    {cleanColor && (
                      <div className="ops-finish-text" title={cleanColor}>
                        {cleanColor}
                      </div>
                    )}

                    {(articleNo || cleanSize) && (
                      <div className="ops-meta-row">
                        {articleNo ? (
                          <span className="ops-art">
                            <span className="ops-art-label">ART:</span>{" "}
                            <strong>{articleNo}</strong>
                          </span>
                        ) : (
                          <span />
                        )}
                        {cleanSize && (
                          <span className="ops-size">Size: {cleanSize}</span>
                        )}
                      </div>
                    )}
                  </div>
                </Link>

                {/* Bottom Price + Minimal Quick-Add Row */}
                <div className="ops-bottom-row">
                  <div className="ops-price-group">
                    <span className="ops-price">
                      ₹{sellingPrice.toLocaleString("en-IN")}
                    </span>
                    {hasDiscount && (
                      <>
                        <del className="ops-mrp">₹{mrp.toLocaleString("en-IN")}</del>
                        <span className="ops-off">{discountPercent}% OFF</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleAddToCart(e, item)}
                    className={`ops-quick-add ${isAdded ? "is-added" : ""}`}
                    aria-label={isAdded ? `${item.name} added to cart` : `Add ${item.name} to cart`}
                    title={isAdded ? "Added to cart" : "Add to cart"}
                  >
                    {isAdded ? (
                      <Check size={16} strokeWidth={2.4} />
                    ) : (
                      <ShoppingBag size={16} strokeWidth={1.9} />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Minimal Scroll Progress Track */}
        {products.length > 4 && (
          <div className="ops-progress-wrap" aria-hidden="true">
            <div className="ops-progress-track">
              <div
                className="ops-progress-fill"
                style={{
                  width: `${Math.max(20, Math.round(scrollProgress * 100))}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .ops-section {
          width: 100%;
          background: #ffffff;
          border-top: 1px solid #eceef2;
          padding: clamp(64px, 8vh, 92px) 0 clamp(64px, 8vh, 92px);
          overflow: hidden;
          box-sizing: border-box;
        }

        .ops-container {
          max-width: 1520px;
          margin: 0 auto;
          padding: 0 68px;
          box-sizing: border-box;
        }

        .ops-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 32px;
          gap: 16px;
          flex-wrap: wrap;
        }

        .ops-heading-group {
          min-width: 0;
          flex: 1 1 280px;
        }

        .ops-eyebrow {
          display: block;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #64748b;
          margin-bottom: 6px;
        }

        .ops-title {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: clamp(26px, 2.5vw, 36px);
          font-weight: 600;
          letter-spacing: -0.03em;
          color: #111111;
          margin: 0;
          line-height: 1.15;
        }

        .ops-controls {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
        }

        .ops-section :global(a.ops-view-all) {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 18px;
          border-radius: 999px;
          border: 1px solid #d4d8e0;
          background: #ffffff;
          color: #111111;
          text-decoration: none;
          white-space: nowrap;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.22s ease;
        }

        .ops-section :global(a.ops-view-all:hover) {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
        }

        .ops-arrows {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ops-arrow-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid #d4d8e0;
          background: #ffffff;
          color: #111111;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .ops-arrow-btn:focus {
          outline: none;
          color: #111111;
          background: #ffffff;
        }

        .ops-arrow-btn:focus-visible {
          outline: 2px solid #111111;
          outline-offset: 2px;
          color: #111111;
          background: #ffffff;
        }

        .ops-arrow-btn:hover:not(:disabled) {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
        }

        .ops-arrow-btn:disabled {
          opacity: 0.32;
          cursor: not-allowed;
        }

        .ops-track {
          display: flex;
          gap: 24px;
          overflow-x: auto;
          scroll-behavior: smooth;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding: 8px 4px 22px;
          cursor: grab;
          box-sizing: border-box;
        }

        .ops-track::-webkit-scrollbar {
          display: none;
        }

        .ops-catalog-card {
          position: relative;
          flex: 0 0 calc((100% - 72px) / 4);
          min-width: 274px;
          max-width: 345px;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.72);
          padding: 20px 18px 18px;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
          transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ops-catalog-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 36px rgba(18, 42, 62, 0.12);
        }

        .ops-section :global(a.ops-card-link) {
          text-decoration: none;
          color: inherit;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .ops-image-panel {
          width: 100%;
          height: 250px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 8px 8px 14px;
          box-sizing: border-box;
        }

        .ops-image {
          max-width: 90%;
          max-height: 100%;
          object-fit: contain;
          mix-blend-mode: multiply;
          filter: drop-shadow(0 16px 24px rgba(18, 38, 56, 0.16));
          transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
          user-select: none;
        }

        .ops-catalog-card:hover .ops-image {
          transform: scale(1.06);
        }

        .ops-info {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 6px 2px 0;
          flex: 1;
        }

        .ops-name {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 16px;
          font-weight: 600;
          line-height: 1.35;
          letter-spacing: -0.015em;
          color: #111111;
          margin: 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 43px;
        }

        .ops-finish-text {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 12px;
          font-weight: 500;
          color: #475569;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ops-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          flex-wrap: wrap;
          margin-top: 2px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 11.5px;
          line-height: 1.2;
        }

        .ops-art {
          color: #334155;
          font-weight: 500;
        }

        .ops-art-label {
          color: #64748b;
          font-size: 10px;
          letter-spacing: 0.04em;
          font-weight: 600;
        }

        .ops-art strong {
          color: #111111;
          font-weight: 600;
        }

        .ops-size {
          color: #334155;
          font-weight: 600;
          font-size: 10.5px;
          background: rgba(15, 23, 42, 0.06);
          padding: 2px 7px;
          border-radius: 4px;
          white-space: nowrap;
        }

        .ops-bottom-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: 12px;
          padding: 12px 2px 0;
          border-top: 1px solid rgba(15, 23, 42, 0.08);
        }

        .ops-price-group {
          display: flex;
          align-items: baseline;
          gap: 7px;
          flex-wrap: wrap;
          min-width: 0;
        }

        .ops-price {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 19px;
          font-weight: 700;
          color: #111111;
          letter-spacing: -0.02em;
        }

        .ops-mrp {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 12.5px;
          font-weight: 500;
          color: #64748b;
        }

        .ops-off {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #059669;
        }

        .ops-quick-add {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid rgba(15, 23, 42, 0.16);
          background: rgba(255, 255, 255, 0.85);
          color: #111111;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.22s ease;
        }

        .ops-quick-add:hover:not(.is-added) {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
          transform: scale(1.06);
        }

        .ops-quick-add.is-added {
          background: #059669;
          border-color: #059669;
          color: #ffffff;
        }

        .ops-progress-wrap {
          margin-top: 8px;
          display: flex;
          justify-content: center;
        }

        .ops-progress-track {
          width: 100%;
          max-width: 220px;
          height: 2px;
          border-radius: 999px;
          background: #e5e7eb;
          overflow: hidden;
        }

        .ops-progress-fill {
          height: 100%;
          border-radius: 999px;
          background: #111111;
          transition: width 0.2s ease-out;
        }

        @media (max-width: 1280px) {
          .ops-container {
            padding: 0 48px;
          }
          .ops-catalog-card {
            flex: 0 0 calc((100% - 48px) / 3);
            min-width: 256px;
          }
        }

        @media (max-width: 1024px) {
          .ops-container {
            padding: 0 24px;
          }
          .ops-catalog-card {
            flex: 0 0 264px;
            min-width: 264px;
          }
        }

        @media (max-width: 640px) {
          .ops-section {
            padding: 48px 0 44px;
          }
          .ops-container {
            padding: 0 16px;
          }
          .ops-header {
            margin-bottom: 20px;
          }
          .ops-arrows {
            display: none;
          }
          .ops-catalog-card {
            flex: 0 0 232px;
            min-width: 232px;
            padding: 14px 14px 14px;
          }
          .ops-image-panel {
            height: 190px;
          }
          .ops-name {
            font-size: 14.5px;
            min-height: 38px;
          }
          .ops-price {
            font-size: 17px;
          }
        }
      `}</style>
    </section>
  );
}
