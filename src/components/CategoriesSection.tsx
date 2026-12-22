"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import CardSnowCap from "@/components/CardSnowCap";
import CategoriesSnowBorder from "@/components/CategoriesSnowBorder";

export interface CategoryItem {
  id: number | string;
  name: string;
  subtitle: string;
  image: string;
  hoverImage?: string;
  homeImage?: string;
  homeHoverImage?: string;
  href?: string;
  slug?: string;
  productCount?: number;
  displayOrder?: number;
}

const DEFAULT_CATEGORY_PLACEHOLDER = "/api/media/website/catalogue/products/default/image.webp";

function getOptimizedCategoryImageUrl(src?: string): string {
  if (!src) return DEFAULT_CATEGORY_PLACEHOLDER;
  const normalized = src.replace(/^https?:\/\/(www\.)?rnvalves\.com/i, "");
  if (normalized.startsWith("/api/media/") && !normalized.includes("hd=1")) {
    return `${normalized}${normalized.includes("?") ? "&" : "?"}hd=1`;
  }
  return normalized;
}

interface CategoriesSectionProps {
  data?: {
    visible?: boolean;
    title?: string;
    description?: string;
    categories?: CategoryItem[];
  };
  initialCategories?: any[];
}

const sortCategoriesByDisplayOrder = (items: CategoryItem[]): CategoryItem[] => {
  return [...items].sort((a, b) => {
    const orderA = a.displayOrder && a.displayOrder > 0 ? a.displayOrder : 999999;
    const orderB = b.displayOrder && b.displayOrder > 0 ? b.displayOrder : 999999;
    if (orderA !== orderB) return orderA - orderB;
    return 0;
  });
};

const mapCategoryItems = (dataArr: any[]): CategoryItem[] => {
  if (!Array.isArray(dataArr)) return [];
  const mapped = dataArr
    .filter(
      (cat: any) =>
        cat.status !== "Inactive" &&
        cat.isVisibleWebsite !== false &&
        cat.isVisible !== false
    )
    .map((cat: any, index: number) => ({
      id: cat.id || cat._id || index,
      name: cat.name,
      subtitle: cat.description || cat.title || `Explore ${cat.name} luxury collection`,
      slug: cat.slug,
      href: `/${cat.slug}`,
      image: cat.homeImage || cat.image || DEFAULT_CATEGORY_PLACEHOLDER,
      hoverImage: cat.homeHoverImage || "",
      homeImage: cat.homeImage || "",
      homeHoverImage: cat.homeHoverImage || "",
      productCount: cat.productCount || 0,
      displayOrder: Number(cat.displayOrder || 0),
    }));
  return sortCategoriesByDisplayOrder(mapped);
};

export default function CategoriesSection({ data, initialCategories = [] }: CategoriesSectionProps) {
  const [dbCategories, setDbCategories] = useState<CategoryItem[]>(() =>
    initialCategories && initialCategories.length > 0 ? mapCategoryItems(initialCategories) : []
  );
  const [isLoaded, setIsLoaded] = useState(() => Boolean(initialCategories && initialCategories.length > 0));
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activatedHoverIds, setActivatedHoverIds] = useState<Record<string, boolean>>({});
  const [loadedHoverIds, setLoadedHoverIds] = useState<Record<string, boolean>>({});
  const [failedHoverIds, setFailedHoverIds] = useState<Record<string, boolean>>({});

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasMovedRef = useRef(false);

  // Fetch live Category data if not provided via SSR
  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) return;
    fetch("/api/categories")
      .then((res) => res.json())
      .then((dataArr: any[]) => {
        setDbCategories(mapCategoryItems(dataArr));
        setIsLoaded(true);
      })
      .catch((err) => {
        console.error("Failed to load dynamic categories:", err);
        setIsLoaded(true);
      });
  }, [initialCategories]);

  const validPropsCategories = data?.categories
    ?.filter(
      (c: any) =>
        Boolean(c.homeImage || c.image) &&
        !String(c.image || "").includes("hindware") &&
        c.status !== "Inactive" &&
        c.isVisibleWebsite !== false
    )
    ?.map((c: any) => ({
      ...c,
      image: c.homeImage || c.image || DEFAULT_CATEGORY_PLACEHOLDER,
      hoverImage: c.homeHoverImage || "",
    }));
  const baseCategoriesList: CategoryItem[] =
    dbCategories.length > 0
      ? dbCategories
      : validPropsCategories && validPropsCategories.length > 0
      ? validPropsCategories
      : [];

  // Respect admin-configured displayOrder (Rank #1, #2, #3...)
  const categoriesList: CategoryItem[] = sortCategoriesByDisplayOrder(baseCategoriesList);

  const updateScrollState = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    let rafId: number | null = null;
    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          updateScrollState();
        });
      }
    };

    scheduleUpdate();
    el.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      el.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [updateScrollState]);

  // ── Auto Scroll Timer (pauses on user hover/drag, loops continuously) ──
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const interval = setInterval(() => {
      if (isDraggingRef.current || isHoveredRef.current) return;

      const card = el.querySelector(".luxury-card") as HTMLElement | null;
      const cardWidth = card?.offsetWidth || 300;
      const gap = parseFloat(window.getComputedStyle(el).gap) || 28;
      const step = cardWidth + gap;

      if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 15) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const card = el.querySelector(".luxury-card") as HTMLElement | null;
    const cardWidth = card?.offsetWidth || 300;
    const gap = parseFloat(window.getComputedStyle(el).gap) || 28;
    // Smoothly scroll by 4 cards (one full viewport set)
    const scrollAmount = (cardWidth + gap) * 4;
    const offset = direction === "left" ? -scrollAmount : scrollAmount;
    el.scrollBy({ left: offset, behavior: "smooth" });
  };

  // Mouse Drag to Scroll handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const el = scrollContainerRef.current;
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
    const el = scrollContainerRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startXRef.current) * 1.3;
    if (Math.abs(walk) > 5) {
      hasMovedRef.current = true;
    }
    el.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    isDraggingRef.current = false;
    el.style.cursor = "grab";
    el.style.removeProperty("user-select");
  };

  // Staggered "upar - nicche" margin formula matching reference image
  const getCardOffsetClass = (index: number) => {
    if (index === 0) return "stagger-mid";
    return index % 2 === 1 ? "stagger-down" : "stagger-up";
  };

  if (data?.visible === false) return null;
  if (isLoaded && categoriesList.length === 0) return null;

  return (
    <section
      data-header-theme="dark"
      className="luxury-categories-section rn-section-portrait-cap"
      style={{
        width: "100%",
        minHeight: "min(100vh, 68vw)",
        backgroundColor: "#000000",
        color: "#FFFFFF",
        padding: "clamp(122px, 12.5vh, 140px) 0 clamp(76px, 9vh, 100px)",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        boxSizing: "border-box",
      }}
      aria-label="Explore Product Categories"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        handleMouseUpOrLeave();
      }}
    >
      <style>{`
        .luxury-categories-section {
          --track-pad: clamp(38px, 3.8vw, 64px);
          --track-gap: clamp(24px, 2.5vw, 42px);
        }

        .luxury-card {
          width: calc((100% - (3 * var(--track-gap))) / 4);
          min-width: calc((100% - (3 * var(--track-gap))) / 4);
          max-width: calc((100% - (3 * var(--track-gap))) / 4);
          flex: 0 0 calc((100% - (3 * var(--track-gap))) / 4);
          text-decoration: none;
          color: inherit;
          display: flex;
          flex-direction: column;
          position: relative;
          cursor: pointer;
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .luxury-card:hover {
          transform: translateY(-6px);
        }

        /* Staggered Upar - Nicche Wave offsets */
        .luxury-card.stagger-mid {
          margin-top: 15px;
        }
        .luxury-card.stagger-down {
          margin-top: 36px;
        }
        .luxury-card.stagger-up {
          margin-top: 0px;
        }

        /* Strict 2:3 Aspect Ratio Cards with increased size */
        .luxury-card-image-wrap {
          width: 100%;
          aspect-ratio: 2 / 3;
          height: auto;
          background: #0D1117;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 0px;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          box-sizing: border-box;
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }

        .luxury-card:hover .luxury-card-image-wrap {
          border-color: rgba(255, 255, 255, 0.4);
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.6);
        }

        /* Primary Normal Image */
        .luxury-img-primary {
          position: absolute;
          inset: 0;
          padding: 0;
          box-sizing: border-box;
          opacity: 1;
          transition: opacity 0.5s ease-in-out, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .luxury-card.has-hover-img:hover .luxury-img-primary {
          opacity: 0;
          transform: scale(1.04);
        }

        .luxury-card:not(.has-hover-img):hover .luxury-img-primary {
          transform: scale(1.05);
        }

        /* Secondary Hover Image */
        .luxury-img-hover {
          position: absolute;
          inset: 0;
          padding: 0;
          box-sizing: border-box;
          opacity: 0;
          transform: scale(0.98);
          transition: opacity 0.5s ease-in-out, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
          pointer-events: none;
        }

        .luxury-card:hover .luxury-img-hover {
          opacity: 1;
          transform: scale(1.04);
        }

        .luxury-card-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: #E2E8F0;
          margin-top: 14px;
          letter-spacing: 0.01em;
          transition: color 0.25s ease;
        }

        .luxury-card:hover .luxury-card-label {
          color: #FFFFFF;
        }

        .luxury-card-arrow {
          transition: transform 0.25s ease, color 0.25s ease;
          color: #94A3B8;
        }

        .luxury-card:hover .luxury-card-arrow {
          transform: translate(3px, -3px);
          color: #FFFFFF;
        }

        .luxury-nav-arrow {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.06);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .luxury-nav-arrow:hover:not(:disabled) {
          background: #FFFFFF;
          color: #000000;
          border-color: #FFFFFF;
        }

        .luxury-nav-arrow:disabled {
          opacity: 0.25;
          cursor: not-allowed;
        }

        .luxury-staggered-track {
          display: flex;
          align-items: flex-start;
          gap: var(--track-gap);
          overflow-x: auto;
          padding: 18px var(--track-pad) 22px;
          box-sizing: border-box;
          scrollbar-width: none;
          -ms-overflow-style: none;
          scroll-behavior: smooth;
          width: 100%;
          min-height: auto;
        }

        .luxury-staggered-track::-webkit-scrollbar {
          display: none;
        }

        @media (max-height: 900px) and (min-width: 1024px) {
          .luxury-categories-section {
            padding: 112px 0 74px !important;
          }
          .luxury-card.stagger-mid {
            margin-top: 10px !important;
          }
          .luxury-card.stagger-down {
            margin-top: 22px !important;
          }
        }

        @media (max-width: 1023px) and (min-width: 768px) {
          .luxury-categories-section {
            padding: 106px 0 68px !important;
            --track-pad: 32px;
            --track-gap: 22px;
            min-height: auto !important;
          }
          .luxury-card {
            width: calc((100% - (2 * var(--track-gap))) / 3) !important;
            min-width: calc((100% - (2 * var(--track-gap))) / 3) !important;
            max-width: calc((100% - (2 * var(--track-gap))) / 3) !important;
            flex: 0 0 calc((100% - (2 * var(--track-gap))) / 3) !important;
          }
          .luxury-card.stagger-mid {
            margin-top: 10px !important;
          }
          .luxury-card.stagger-down {
            margin-top: 25px !important;
          }
          .luxury-staggered-track {
            padding: 16px var(--track-pad) 24px !important;
            gap: var(--track-gap) !important;
          }
        }

        @media (max-width: 767px) {
          .luxury-categories-section {
            padding: 96px 0 58px !important;
            min-height: auto !important;
            --track-pad: 26px;
            --track-gap: 16px;
          }
          .luxury-card {
            width: clamp(220px, 68vw, 275px) !important;
            min-width: clamp(220px, 68vw, 275px) !important;
            max-width: clamp(220px, 68vw, 275px) !important;
            flex: 0 0 clamp(220px, 68vw, 275px) !important;
          }
          .luxury-card.stagger-mid,
          .luxury-card.stagger-down,
          .luxury-card.stagger-up {
            margin-top: 0px !important;
          }
          .luxury-staggered-track {
            padding: 14px var(--track-pad) 15px !important;
            gap: var(--track-gap) !important;
            min-height: auto !important;
          }
          .luxury-heading-line1 {
            font-size: 14px !important;
          }
          .luxury-heading-line2 {
            font-size: clamp(19px, 5.2vw, 23px) !important;
          }
        }

        .luxury-heading-wrap {
          position: relative;
          display: inline-block;
        }
        .luxury-heading-santa-cap {
          position: absolute;
          left: -34px;
          top: -48px;
          width: clamp(64px, 5vw, 82px);
          height: auto;
          aspect-ratio: 320 / 297;
          pointer-events: none;
          user-select: none;
          z-index: 3;
          transform-origin: 65% 80%;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.55));
          animation: rn-cat-cap-bob 4.4s ease-in-out infinite alternate;
        }
        @keyframes rn-cat-cap-bob {
          0%   { transform: rotate(-4deg) translateY(0px); }
          100% { transform: rotate(2deg) translateY(-2px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .luxury-heading-santa-cap {
            animation: none !important;
          }
        }
        @media (max-width: 1023px) and (min-width: 768px) {
          .luxury-heading-santa-cap {
            width: 62px;
            left: -27px;
            top: -41px;
          }
        }
        @media (max-width: 767px) {
          .luxury-heading-santa-cap {
            width: 52px;
            left: -22px;
            top: -35px;
          }
        }
      `}</style>

      {/* ── TOP HEADER (Editorial Style + EXPLORE ALL button) ── */}
      <div
        style={{
          width: "100%",
          margin: "0 auto",
          padding: "0 var(--track-pad, 48px)",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "nowrap",
            gap: "12px",
            marginBottom: "clamp(4px, 0.8vh, 10px)",
          }}
        >
          {/* Two-Line Editorial Typography with Festive Santa Cap perched on top-left */}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="luxury-heading-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/festive/santa-cap.webp"
                alt=""
                aria-hidden="true"
                width={320}
                height={297}
                loading="lazy"
                decoding="async"
                className="luxury-heading-santa-cap"
              />
              <span
                className="luxury-heading-line1"
                style={{
                  display: "block",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "clamp(15px, 1.5vw, 19px)",
                  fontWeight: 400,
                  color: "#CBD5E1",
                  letterSpacing: "-0.01em",
                  lineHeight: 1.3,
                  marginBottom: "4px",
                }}
              >
                Redefine Luxury With RN Valves &amp; Faucets
              </span>

              <h2
                className="luxury-heading-line2"
                style={{
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "clamp(24px, 2.3vw, 32px)",
                  fontWeight: 600,
                  color: "#FFFFFF",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.2,
                  margin: 0,
                }}
              >
                {(data?.title || "Explore Product Categories").replace(/\s*\n+\s*/g, " ").trim() ||
                  "Explore Product Categories"}
              </h2>
            </div>
          </div>

          {/* Right Controls: Minimal Navigation Arrows */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              disabled={!canScrollLeft}
              className="luxury-nav-arrow"
              aria-label="Previous Categories"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              disabled={!canScrollRight}
              className="luxury-nav-arrow"
              aria-label="Next Categories"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ── FULL SCREEN STAGGERED "UPAR - NICCHE" CARDS TRACK ── */}
      <div
        ref={scrollContainerRef}
        className="luxury-staggered-track"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        style={{
          cursor: "grab",
          maxWidth: "100vw",
        }}
      >
        {!isLoaded ? (
          [0, 1, 2, 3].map((idx) => {
            const offsetClass = getCardOffsetClass(idx);
            return (
              <div
                key={idx}
                className={`luxury-card ${offsetClass}`}
                style={{ cursor: "default" }}
              >
                <div
                  className="luxury-card-image-wrap animate-pulse"
                  style={{
                    background: "linear-gradient(90deg, #161b22 25%, #21262d 50%, #161b22 75%)",
                    backgroundSize: "200% 100%",
                  }}
                />
                <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ height: "14px", width: "70%", backgroundColor: "#21262d", borderRadius: "4px" }} />
                  <div style={{ height: "10px", width: "40%", backgroundColor: "#21262d", borderRadius: "4px" }} />
                </div>
              </div>
            );
          })
        ) : (
          categoriesList.map((cat, idx) => {
            const cardKey = String(cat.id || idx);
            const hasHoverImg = Boolean(cat.hoverImage && cat.hoverImage !== cat.image);
            const shouldMountHoverImg = hasHoverImg && Boolean(activatedHoverIds[cardKey]);
            const canTransitionToHover =
              shouldMountHoverImg && Boolean(loadedHoverIds[cardKey]) && !failedHoverIds[cardKey];
            const offsetClass = getCardOffsetClass(idx);
            const primarySrc = getOptimizedCategoryImageUrl(cat.image);
            const hoverSrc = hasHoverImg ? getOptimizedCategoryImageUrl(cat.hoverImage) : "";

            return (
              <Link
                key={cardKey}
                href={cat.href || `/${cat.slug}`}
                className={`luxury-card ${offsetClass}${canTransitionToHover ? " has-hover-img" : ""}`}
                onMouseEnter={() => {
                  if (hasHoverImg && !activatedHoverIds[cardKey]) {
                    setActivatedHoverIds((prev) => ({ ...prev, [cardKey]: true }));
                  }
                }}
                onFocus={() => {
                  if (hasHoverImg && !activatedHoverIds[cardKey]) {
                    setActivatedHoverIds((prev) => ({ ...prev, [cardKey]: true }));
                  }
                }}
                onClick={(e) => {
                  if (hasMovedRef.current) {
                    e.preventDefault();
                  }
                }}
              >
              {/* Festive Snowdrift Cap perched cleanly on top edge of each category card */}
              <CardSnowCap variant={idx} />

              {/* Image Container with Smooth Primary -> Hover Cross-fade */}
              <div className="luxury-card-image-wrap">
                {/* 1st Normal Image */}
                <div className="luxury-img-primary">
                  <div style={{ position: "relative", width: "100%", height: "100%" }}>
                    <Image
                      src={primarySrc}
                      alt={cat.name}
                      width={440}
                      height={660}
                      sizes="(max-width: 767px) 260px, (max-width: 1023px) 300px, 360px"
                      loading="lazy"
                      decoding="async"
                      unoptimized
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.fallback) {
                          target.dataset.fallback = "1";
                          target.src = DEFAULT_CATEGORY_PLACEHOLDER;
                        }
                      }}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "center",
                        pointerEvents: "none",
                      }}
                    />
                  </div>
                </div>

                {/* 2nd Hover Image (Loaded on demand upon hover; primary image stays visible until loaded) */}
                {shouldMountHoverImg && (
                  <div className="luxury-img-hover">
                    <div style={{ position: "relative", width: "100%", height: "100%" }}>
                      <Image
                        src={hoverSrc}
                        alt={`${cat.name} hover preview`}
                        width={440}
                        height={660}
                        sizes="(max-width: 767px) 260px, (max-width: 1023px) 300px, 360px"
                        loading="eager"
                        decoding="async"
                        unoptimized
                        onLoad={() => {
                          setLoadedHoverIds((prev) => ({ ...prev, [cardKey]: true }));
                        }}
                        onError={() => {
                          setFailedHoverIds((prev) => ({ ...prev, [cardKey]: true }));
                        }}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          objectPosition: "center",
                          pointerEvents: "none",
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Label Below Image with Diagonal Arrow (Staggers up/down with the card naturally) */}
              <div className="luxury-card-label">
                <span>{cat.name}</span>
                <ArrowUpRight size={15} className="luxury-card-arrow" />
              </div>
            </Link>
          );
        })
      )}
      </div>

      {/* ── 4-Layer Snowdrift Border + Gliding Santa Sleigh along bottom seam ── */}
      <CategoriesSnowBorder />
    </section>
  );
}
