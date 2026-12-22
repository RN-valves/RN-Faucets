"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRouter } from "next/navigation";
import { addToCart } from "@/utils/cart";
import { ChevronLeft, ChevronRight } from "lucide-react";


if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ProductItem {
  id: number;
  name: string;
  price: string;
  sku: string;
  image: string;
  category?: string;
}

const CARD_BG =
  "linear-gradient(180deg, #FFFFFF 0%, #E8E8E8 35%, #9A9A9A 70%, #1A1A1A 100%)";

const STEP = 340 + 48;

const ACTIVE_RING_SIZE = 38;
const INACTIVE_RING_SIZE = 10;
const SVG_VP = ACTIVE_RING_SIZE;
const OUTER_R = 17;          // hollow outer ring track radius
const ARC_R = 12;            // thin animated progress arc radius
const ARC_STROKE = 1.6;
const CIRCUMFERENCE = 2 * Math.PI * ARC_R;

function DarkProgressDot({
  isActive,
  isPaused = false,
  duration = 4500,
  onComplete,
  onClick,
  label,
}: {
  isActive: boolean;
  isPaused?: boolean;
  duration?: number;
  onComplete: () => void;
  onClick: () => void;
  label: string;
}) {
  const circleRef = useRef<SVGCircleElement>(null);
  const rafRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!isActive) {
      elapsedRef.current = 0;
      lastTimeRef.current = null;
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = String(CIRCUMFERENCE);
      }
      return;
    }

    let active = true;
    lastTimeRef.current = performance.now();

    const updateProgress = (now: number) => {
      if (!active) return;
      if (lastTimeRef.current !== null && !isPaused) {
        elapsedRef.current += now - lastTimeRef.current;
      }
      lastTimeRef.current = now;

      const p = Math.min(elapsedRef.current / duration, 1);
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = String(
          CIRCUMFERENCE * (1 - p)
        );
      }
      if (p < 1) {
        rafRef.current = requestAnimationFrame(updateProgress);
      } else {
        elapsedRef.current = 0;
        onCompleteRef.current();
      }
    };

    rafRef.current = requestAnimationFrame(updateProgress);

    return () => {
      active = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isActive, isPaused, duration]);

  if (!isActive) {
    /* ── Inactive: sleek hollow dark ring matching homepage style ── */
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        style={{
          width: INACTIVE_RING_SIZE,
          height: INACTIVE_RING_SIZE,
          borderRadius: "50%",
          background: "transparent",
          border: "1.5px solid rgba(0,0,0,0.32)",
          flexShrink: 0,
          padding: 0,
          margin: 0,
          cursor: "pointer",
          transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          opacity: 0.65,
          outline: "none",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = "1";
          e.currentTarget.style.borderColor = "rgba(0,0,0,0.7)";
          e.currentTarget.style.transform = "scale(1.2)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = "0.65";
          e.currentTarget.style.borderColor = "rgba(0,0,0,0.32)";
          e.currentTarget.style.transform = "scale(1)";
        }}
      />
    );
  }

  /* ── Active: outer hollow ring + inner animated arc matching homepage hero ── */
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      style={{
        width: ACTIVE_RING_SIZE,
        height: ACTIVE_RING_SIZE,
        borderRadius: "50%",
        flexShrink: 0,
        padding: 0,
        margin: 0,
        background: "transparent",
        border: "none",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        outline: "none",
        position: "relative",
      }}
    >
      <svg
        width={ACTIVE_RING_SIZE}
        height={ACTIVE_RING_SIZE}
        viewBox={`0 0 ${SVG_VP} ${SVG_VP}`}
        style={{ transform: "rotate(-90deg)", display: "block" }}
        aria-hidden="true"
      >
        {/* Hollow outer dark track */}
        <circle
          cx={SVG_VP / 2}
          cy={SVG_VP / 2}
          r={OUTER_R}
          fill="none"
          stroke="rgba(0, 0, 0, 0.16)"
          strokeWidth={1.5}
        />
        {/* Thin dark progress arc inside outer ring */}
        <circle
          ref={circleRef}
          cx={SVG_VP / 2}
          cy={SVG_VP / 2}
          r={ARC_R}
          fill="none"
          stroke="#111111"
          strokeWidth={ARC_STROKE}
          strokeLinecap="butt"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          style={{ willChange: "stroke-dashoffset" }}
        />
      </svg>
    </button>
  );
}

interface BestSellerCategoriesSectionProps {
  data?: {
    visible?: boolean;
    title?: string;
    description?: string;
    collectionId?: string;
    collectionName?: string;
    products?: any[];
  };
  initialProducts?: any[];
  initialCategories?: any[];
}

const DEFAULT_PRODUCT_IMAGE = "/api/media/website/catalogue/products/default/image.webp";

function normalizeImageKey(src?: string): string {
  if (!src) return "";
  return String(src)
    .trim()
    .replace(/\\/g, "/")
    .replace(/^https?:\/\/(www\.)?(rnvalves\.com|rnvalves\.media)/i, "")
    .split("?")[0]
    .replace(/\/+/g, "/")
    .toLowerCase();
}

function normalizeNameKey(name?: string): string {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function resolveValidImage(p: any): string {
  const candidates = [
    p?.image,
    ...(Array.isArray(p?.gallery) ? p.gallery : []),
  ];
  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const cleaned = raw.trim().replace(/\\/g, "/");
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();
    if (
      lower.includes("postimg") ||
      lower.includes("postimage") ||
      lower.includes("/default/image.webp")
    ) {
      continue;
    }
    return cleaned;
  }
  return "";
}

function getOptimizedProductImageUrl(src?: string): string {
  if (!src) return DEFAULT_PRODUCT_IMAGE;
  const normalized = String(src)
    .trim()
    .replace(/\\/g, "/")
    .replace(/^https?:\/\/(www\.)?rnvalves\.com/i, "");
  if (normalized.startsWith("/api/media/") && !normalized.includes("hd=1")) {
    return `${normalized}${normalized.includes("?") ? "&" : "?"}hd=1`;
  }
  return normalized;
}

function toProductItem(p: any, idx: number, categoryOverride?: string): ProductItem {
  const priceNum =
    Number(p.inSelling) > 0
      ? Number(p.inSelling)
      : Number(p.price) || Number(p.inMrp) || 0;
  const formattedPrice =
    priceNum > 0 ? `₹${priceNum.toLocaleString("en-IN")}` : "₹1,490";
  const sku = String(p.sku || p.skuCode || p.code || p.article || `RN-${p.id || idx}`).trim();
  const validImg = resolveValidImage(p) || DEFAULT_PRODUCT_IMAGE;
  return {
    id: idx,
    name: String(p.name || "").trim(),
    category: categoryOverride || p.categoryDisplay || p.category || "Bath Fittings",
    price:
      typeof p.price === "string" && p.price.trim().startsWith("₹")
        ? p.price.trim()
        : formattedPrice,
    sku,
    image: validImg,
  };
}

function deduplicateProductItems(items: ProductItem[], maxCount = 10): ProductItem[] {
  const seenSkus = new Set<string>();
  const seenNames = new Set<string>();
  const seenImages = new Set<string>();
  const result: ProductItem[] = [];

  for (const item of items) {
    if (result.length >= maxCount) break;
    const skuKey = String(item.sku || "").trim().toLowerCase();
    const nameKey = normalizeNameKey(item.name);
    const imgKey = normalizeImageKey(item.image);

    if (!nameKey || !imgKey) continue;
    if (imgKey === normalizeImageKey(DEFAULT_PRODUCT_IMAGE)) continue;
    if (skuKey && seenSkus.has(skuKey)) continue;
    if (seenNames.has(nameKey)) continue;
    if (seenImages.has(imgKey)) continue;

    if (skuKey) seenSkus.add(skuKey);
    seenNames.add(nameKey);
    seenImages.add(imgKey);

    result.push({
      ...item,
      id: result.length,
    });
  }

  return result;
}

function processCategoryProducts(
  items: any[],
  catData: any[],
  collectionId?: string,
  collectionName?: string
): ProductItem[] {
  if (!Array.isArray(items)) return [];
  const active = items.filter(
    (p: any) =>
      p &&
      p.status !== "Inactive" &&
      p.isVisibleWebsite !== false &&
      p.isVisible !== false &&
      Boolean(p.name) &&
      Boolean(resolveValidImage(p))
  );

  // If a specific collection is selected by admin, filter for that collection first
  if (collectionId && collectionId !== "all") {
    const targetCat = Array.isArray(catData)
      ? catData.find(
          (c) =>
            String(c.id) === String(collectionId) ||
            String(c._id) === String(collectionId) ||
            c.slug === collectionId
        )
      : null;
    const catName = targetCat?.name || collectionName || "";

    const collectionProducts = active.filter((p: any) => {
      const matchId = p.categoryId && String(p.categoryId) === String(collectionId);
      const matchName =
        catName &&
        p.category &&
        p.category.toLowerCase().trim() === catName.toLowerCase().trim();
      return matchId || matchName;
    });

    if (collectionProducts.length > 0) {
      return deduplicateProductItems(
        collectionProducts.map((p: any, idx: number) =>
          toProductItem(p, idx, catName || p.category || "Best Seller")
        ),
        10
      );
    }
  }

  const getNumericPrice = (p: any): number =>
    Number(p?.inSelling) > 0
      ? Number(p.inSelling)
      : Number(p?.price) || Number(p?.inMrp) || 0;

  const isStudioImage = (p: any): boolean => {
    const img = resolveValidImage(p).toLowerCase();
    return (
      img.includes("rnvalves.media") ||
      img.startsWith("/api/media/") ||
      img.startsWith("/uploads/")
    );
  };

  const hasCleanTitle = (p: any): boolean => {
    const nm = String(p?.name || "").trim();
    return nm.length > 0 && nm.length <= 68 && !nm.includes("|") && !nm.endsWith("-");
  };

  const isPTMTFaucet = (p: any): boolean => {
    const cat = String(p?.category || "").toLowerCase();
    const sub = String(p?.subcategoryName || "").toLowerCase();
    const name = String(p?.name || "").toLowerCase();
    if (!cat.includes("ptmt") || !cat.includes("faucet")) return false;
    if (/diverter|concealed|spare|flange only|stop cock/.test(name)) return false;
    if (/diverter/.test(sub)) return false;
    return true;
  };

  const isCPCollection = (p: any): boolean => {
    const cat = String(p?.category || "").toLowerCase();
    const sub = String(p?.subcategoryName || "").toLowerCase();
    const name = String(p?.name || "").toLowerCase();
    if (cat.includes("ptmt") || sub.includes("ptmt") || name.includes("ptmt")) return false;
    if (
      /diverter|concealed body|stop cock body|spare|flange only|angle valve|mouth operated/.test(
        name
      )
    ) {
      return false;
    }
    if (/concealed body|project angle/.test(sub)) return false;
    return cat === "cp faucets" || cat.includes("single lever");
  };

  const isLuxuryShower = (p: any): boolean => {
    const cat = String(p?.category || "").toLowerCase();
    const sub = String(p?.subcategoryName || "").toLowerCase();
    const name = String(p?.name || "").toLowerCase();
    if (cat.includes("ptmt") || sub.includes("ptmt") || name.includes("ptmt")) return false;
    if (sub.includes("shower arm") || name.includes("shower arm")) return false;
    return cat === "showers" || cat.includes("exposed shower");
  };

  const isBrassValve = (p: any): boolean => {
    const cat = String(p?.category || "").toLowerCase();
    const sub = String(p?.subcategoryName || "").toLowerCase();
    const name = String(p?.name || "").toLowerCase();
    if (cat.includes("ptmt") || sub.includes("upvc") || name.includes("upvc")) return false;
    return cat.includes("valve") && (sub.includes("brass") || name.includes("brass"));
  };

  const scoreShowcaseItem = (p: any, mode: "ptmt" | "cp" | "shower" | "brass"): number => {
    let score = 0;
    const price = getNumericPrice(p);
    if (isStudioImage(p)) score += 10;
    if (hasCleanTitle(p)) score += 6;
    if (price > 0) score += 4;
    if (p.isFeatured) score += 2;
    if (p.newArrival) score += 1;

    const name = String(p?.name || "").toLowerCase();
    const sub = String(p?.subcategoryName || "").toLowerCase();

    if (mode === "ptmt") {
      if (/(g20|glamour|virtu|lagoon|majestic|elegance|aroma|pine|regal|tiara)/.test(sub)) {
        score += 5;
      }
      if (/(pillar cock|wall mixer|sink mixer|sink cock|long body|bib cock|2 in 1)/.test(name)) {
        score += 5;
      }
      if (price >= 300 && price <= 2800) score += 3;
    } else if (mode === "cp") {
      if (/(pillar cock|basin mixer|wall mixer|sink mixer|single lever|sensor faucet)/.test(name)) {
        score += 6;
      }
      if (/(amara|elora|vita|solitaire|malia|kia|zane|royal|crystal|aqua)/.test(sub)) {
        score += 4;
      }
    } else if (mode === "shower") {
      if (/(led|mist|magnetic|exposed shower|rain|overhead)/.test(name) || /(led|magnetic|exposed|overhead)/.test(sub)) {
        score += 6;
      }
      if (price >= 1200 && price <= 25000) score += 3;
    } else if (mode === "brass") {
      if (/(ball valve|three way|y-strainer|foot valve|mini ball)/.test(name)) {
        score += 5;
      }
      // Prefer popular everyday residential sizes (₹300–₹4,500) over industrial 4-inch valves
      if (price >= 300 && price <= 4500) score += 8;
    }
    return score;
  };

  const seenImages = new Set<string>();
  const seenNames = new Set<string>();
  const seenSkus = new Set<string>();

  const pickDistinctFromPool = (
    candidates: any[],
    mode: "ptmt" | "cp" | "shower" | "brass",
    limit: number,
    preferDistinctSub: boolean
  ): ProductItem[] => {
    const sorted = [...candidates].sort((a, b) => {
      const diff = scoreShowcaseItem(b, mode) - scoreShowcaseItem(a, mode);
      if (diff !== 0) return diff;
      return String(a.skuCode || a.code || a.id || "").localeCompare(
        String(b.skuCode || b.code || b.id || "")
      );
    });

    const picked: ProductItem[] = [];
    const seenSubs = new Set<string>();

    const attemptPick = (strictSub: boolean) => {
      for (const p of sorted) {
        if (picked.length >= limit) break;
        const subLabel = String(p?.subcategoryName || "").trim();
        const badgeLabel =
          mode === "ptmt"
            ? subLabel ? `PTMT • ${subLabel.replace(/\s*collection$/i, "")}` : "PTMT Faucets"
            : mode === "brass"
            ? "Brass Valves"
            : mode === "shower"
            ? subLabel || "Showers"
            : subLabel || p?.category || "CP Collection";
        const item = toProductItem(p, picked.length, badgeLabel);
        const imgKey = normalizeImageKey(item.image);
        const nameKey = normalizeNameKey(item.name);
        const skuKey = item.sku.toLowerCase();
        const subKey = subLabel.toLowerCase();

        if (!imgKey || !nameKey) continue;
        if (seenImages.has(imgKey) || seenNames.has(nameKey) || seenSkus.has(skuKey)) {
          continue;
        }
        if (strictSub && preferDistinctSub && subKey && seenSubs.has(subKey)) {
          continue;
        }

        seenImages.add(imgKey);
        seenNames.add(nameKey);
        seenSkus.add(skuKey);
        if (subKey) seenSubs.add(subKey);
        picked.push(item);
      }
    };

    attemptPick(true);
    if (picked.length < limit) attemptPick(false);
    return picked;
  };

  // Curated Best Seller pools: Mostly PTMT Faucets (6) + CP Collection (2) + Showers (1) + Brass Valves (1)
  const ptmtItems = pickDistinctFromPool(active.filter(isPTMTFaucet), "ptmt", 6, true);
  const cpItems = pickDistinctFromPool(active.filter(isCPCollection), "cp", 2, true);
  const showerItems = pickDistinctFromPool(active.filter(isLuxuryShower), "shower", 1, true);
  const brassItems = pickDistinctFromPool(active.filter(isBrassValve), "brass", 1, false);

  // Interleave with PTMT Faucets leading & dominating, balanced with CP, Shower & Brass Valve
  const interleaved: ProductItem[] = [];
  const sequence: Array<ProductItem | undefined> = [
    ptmtItems[0],
    ptmtItems[1],
    cpItems[0],
    ptmtItems[2],
    showerItems[0],
    ptmtItems[3],
    brassItems[0],
    ptmtItems[4],
    cpItems[1],
    ptmtItems[5],
  ];
  for (const item of sequence) {
    if (item) interleaved.push(item);
  }

  // Fallback top-up only if DB has fewer than 8 items across the 3 hero verticals
  if (interleaved.length < 8) {
    for (const p of active) {
      if (interleaved.length >= 10) break;
      const item = toProductItem(p, interleaved.length, p.category || "Bath Fittings");
      const imgKey = normalizeImageKey(item.image);
      const nameKey = normalizeNameKey(item.name);
      const skuKey = item.sku.toLowerCase();
      if (!imgKey || !nameKey) continue;
      if (seenImages.has(imgKey) || seenNames.has(nameKey) || seenSkus.has(skuKey)) continue;
      seenImages.add(imgKey);
      seenNames.add(nameKey);
      seenSkus.add(skuKey);
      interleaved.push(item);
    }
  }

  return interleaved.slice(0, 10).map((item, idx) => ({
    ...item,
    id: idx,
  }));
}

export default function BestSellerCategoriesSection({
  data,
  initialProducts = [],
  initialCategories = [],
}: BestSellerCategoriesSectionProps) {
  const [dbProducts, setDbProducts] = useState<ProductItem[]>(() =>
    initialProducts && initialProducts.length > 0
      ? processCategoryProducts(initialProducts, initialCategories, data?.collectionId, data?.collectionName)
      : []
  );
  const [isLoaded, setIsLoaded] = useState(() => Boolean(initialProducts && initialProducts.length > 0));

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      setDbProducts(processCategoryProducts(initialProducts, initialCategories, data?.collectionId, data?.collectionName));
      setIsLoaded(true);
      return;
    }
    Promise.all([
      fetch("/api/products").then((res) => res.json()),
      fetch("/api/categories").then((res) => res.json()).catch(() => []),
    ])
      .then(([resData, catData]) => {
        const items = resData.products || resData;
        setDbProducts(processCategoryProducts(items, catData, data?.collectionId, data?.collectionName));
        setIsLoaded(true);
      })
      .catch((err) => {
        console.error("Failed to load products for BestSellerCategoriesSection:", err);
        setIsLoaded(true);
      });
  }, [initialProducts, initialCategories, data?.collectionId, data?.collectionName]);

  const validPropsProducts: ProductItem[] = Array.isArray(data?.products)
    ? deduplicateProductItems(
        data.products
          .filter((p: any) => Boolean(p.image && p.name))
          .map((p: any, idx: number) => toProductItem(p, idx, p.category || p.categoryDisplay || "Best Seller")),
        10
      )
    : [];

  // Respect manually curated Admin products first whenever set; otherwise use collection/dynamic feed
  const productsList =
    validPropsProducts.length > 0
      ? validPropsProducts
      : dbProducts.length > 0
      ? dbProducts
      : [];

  // Render each unique product strictly once (no duplicated carousel clone)
  const productsSequence = productsList;

  const sectionTitle =
    data?.title &&
    data.title !== "New Arrivals" &&
    data.title !== "New\nArrivals" &&
    data.title !== "Best seller\nCategories" &&
    data.title !== "Best seller Categories"
      ? data.title
      : "Best\nSeller";

  const sectionDesc =
    data?.description &&
    data.description !==
      "Discover our latest precision-engineered designs and innovative bath fittings."
      ? data.description
      : "Top-rated, best-selling products trusted and loved by our customers.";

  const router = useRouter();
  const [virtualIndex, setVirtualIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const leftContentRef = useRef<HTMLDivElement>(null);
  const sliderTrackRef = useRef<HTMLDivElement>(null);
  const rightContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startTrackXRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const lastWheelTimeRef = useRef(0);

  const isMobile = useCallback(() => {
    return typeof window !== "undefined" && window.innerWidth <= 1024;
  }, []);

  const slideTo = useCallback(
    (index: number) => {
      const total = productsList.length;
      if (total === 0) return;
      const targetIndex = ((index % total) + total) % total;
      setVirtualIndex(targetIndex);

      if (isMobile()) {
        const cardEl = cardRefs.current[targetIndex];
        if (cardEl && rightContainerRef.current) {
          const scrollTarget = cardEl.offsetLeft - (window.innerWidth < 640 ? 16 : 24);
          rightContainerRef.current.scrollTo({
            left: Math.max(0, scrollTarget),
            behavior: "smooth",
          });
        }
        return;
      }

      if (!sliderTrackRef.current) return;

      const xOffset = targetIndex * STEP;

      gsap.to(sliderTrackRef.current, {
        x: -xOffset,
        duration: 0.75,
        ease: "power3.out",
        overwrite: "auto",
      });
    },
    [isMobile, productsList.length]
  );

  const handleNext = useCallback(() => {
    slideTo(virtualIndex + 1);
  }, [slideTo, virtualIndex]);

  const handlePrev = useCallback(() => {
    slideTo(virtualIndex - 1);
  }, [slideTo, virtualIndex]);

  const handleMobileScroll = () => {
    if (!isMobile() || !rightContainerRef.current || productsList.length === 0) return;
    const scrollLeft = rightContainerRef.current.scrollLeft;
    const cardWidth = 285; // approx mobile card width + gap
    const activeIdx = Math.round(scrollLeft / cardWidth) % productsList.length;
    if (activeIdx >= 0 && activeIdx < productsList.length) {
      setVirtualIndex(activeIdx);
    }
  };

  // ── Drag & Touch Handlers with real-time responsive tracking on desktop ──
  const handlePointerDown = (clientX: number) => {
    if (isMobile()) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    startXRef.current = clientX;
    dragDistanceRef.current = 0;
    startTrackXRef.current = -(virtualIndex * STEP);
  };

  const handlePointerMove = (clientX: number) => {
    if (!isDraggingRef.current || !sliderTrackRef.current || isMobile()) return;
    const dx = clientX - startXRef.current;
    dragDistanceRef.current = dx;
    // Live spring translation during drag
    gsap.set(sliderTrackRef.current, { x: startTrackXRef.current + dx });
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current || isMobile()) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    const threshold = 45;
    if (dragDistanceRef.current < -threshold) {
      slideTo(virtualIndex + 1);
    } else if (dragDistanceRef.current > threshold) {
      slideTo(virtualIndex - 1);
    } else {
      // Snap back smoothly
      slideTo(virtualIndex);
    }
  };

  // ── Horizontal wheel gesture only (Never locks vertical page scroll) ──
  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 25) {
      const now = Date.now();
      if (now - lastWheelTimeRef.current < 350) return;
      lastWheelTimeRef.current = now;

      if (e.deltaX > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  useEffect(() => {
    if (
      !sectionRef.current ||
      !leftContentRef.current ||
      !sliderTrackRef.current
    )
      return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        leftContentRef.current,
        { x: -80, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      );

      const validCards = cardRefs.current.slice(0, 6).filter(Boolean);
      if (validCards.length > 0) {
        gsap.fromTo(
          validCards,
          { x: 120, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 1.1,
            stagger: 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeCategoryIdx = virtualIndex % (productsList.length || 1);

  if (data?.visible === false) return null;
  if (isLoaded && productsList.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      data-header-theme="light"
      className="best-seller-section rn-section-portrait-cap"
      onMouseLeave={handlePointerUp}
      style={{
        position: "relative",
        width: "100%",
        minHeight: "auto",
        background: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        contain: "layout style",
        padding: "clamp(78px, 10vh, 96px) 56px clamp(16px, 2.4vh, 28px)",
        boxSizing: "border-box",
      }}
      aria-label="Best Sellers"
    >
      <style>{`
        .best-seller-card {
          transition:
            width 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            height 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.5s cubic-bezier(0.215, 0.61, 0.355, 1);
        }
        .best-seller-card:hover {
          transform: translateY(-6px);
        }
        .best-seller-card:hover .best-seller-image-wrap {
          transform: translateX(-50%) translateY(-8px) scale(1.03);
        }
        .best-seller-image-wrap {
          transition:
            width 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            height 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            top 0.6s ease,
            transform 0.5s cubic-bezier(0.215, 0.61, 0.355, 1);
        }
        .best-seller-card:hover .best-seller-cart-btn {
          background: #111111;
          color: #FFFFFF;
        }
        .best-seller-cart-btn {
          transition: background 0.35s ease, color 0.35s ease;
        }

        .best-seller-nav-arrow {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #ffffff;
          border: 1.5px solid rgba(0,0,0,0.12);
          padding: 0;
          margin: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #111111;
          cursor: pointer;
          outline: none;
          box-sizing: border-box;
          box-shadow: 0 4px 14px rgba(0,0,0,0.06);
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .best-seller-nav-arrow:hover {
          background: #111111;
          color: #ffffff;
          border-color: #111111;
          transform: scale(1.06);
          box-shadow: 0 6px 18px rgba(0,0,0,0.15);
        }
        .best-seller-nav-arrow:active {
          transform: scale(0.96);
        }

        @media (min-width: 1025px) {
          .best-seller-card {
            height: clamp(320px, 44vh, 430px) !important;
          }
          .best-seller-card.is-featured {
            width: clamp(380px, 29vw, 450px) !important;
            height: clamp(390px, 55vh, 520px) !important;
          }
          .best-seller-heading {
            font-size: clamp(32px, 3.2vw, 48px) !important;
          }
          .best-seller-desc {
            font-size: clamp(14px, 1.25vw, 19px) !important;
            margin-top: clamp(14px, 2vh, 22px) !important;
          }
          .best-seller-controls-row {
            margin-top: clamp(22px, 3.2vh, 36px) !important;
          }
        }
        @media (min-width: 1025px) and (max-height: 820px) {
          .best-seller-section {
            padding: clamp(74px, 9.5vh, 84px) 44px 14px !important;
          }
          .best-seller-card.is-featured .best-seller-image-wrap {
            top: 20px !important;
            height: 56% !important;
          }
          .best-seller-card .best-seller-image-wrap {
            top: 16px !important;
            height: 54% !important;
          }
        }
        @media (max-width: 1540px) and (min-width: 1025px) {
          .best-seller-section {
            padding: clamp(76px, 9.5vh, 90px) 44px clamp(14px, 2vh, 24px) !important;
          }
        }
        @media (max-width: 1200px) and (min-width: 1025px) {
          .best-seller-section {
            padding: clamp(76px, 9.5vh, 88px) 32px clamp(14px, 2vh, 24px) !important;
          }
          .best-seller-left {
            width: 32% !important;
            padding-right: 24px !important;
          }
          .best-seller-right {
            width: 68% !important;
          }
          .best-seller-heading {
            font-size: clamp(30px, 3.4vw, 42px) !important;
          }
          .best-seller-desc {
            font-size: clamp(14px, 1.4vw, 17px) !important;
          }
        }
        @media (max-width: 1024px) {
          .best-seller-section {
            flex-direction: column !important;
            height: auto !important;
            min-height: auto !important;
            padding: 68px 20px 48px !important;
            align-items: flex-start !important;
            overflow: visible !important;
          }
          .best-seller-left {
            width: 100% !important;
            height: auto !important;
            padding-right: 0 !important;
            margin-bottom: 28px !important;
          }
          .best-seller-heading {
            font-size: clamp(30px, 7vw, 42px) !important;
          }
          .best-seller-desc {
            font-size: 15px !important;
            margin-top: 14px !important;
            max-width: 100% !important;
          }
          .best-seller-controls-row {
            max-width: 100% !important;
            width: 100% !important;
            margin-top: 24px !important;
            gap: 12px !important;
          }
          .best-seller-dots-group {
            gap: 6px !important;
            overflow-x: auto;
            max-width: calc(100% - 104px);
            scrollbar-width: none;
          }
          .best-seller-dots-group::-webkit-scrollbar {
            display: none;
          }
          .best-seller-right {
            width: 100% !important;
            height: auto !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            scroll-snap-type: x mandatory;
            padding: 8px 4px 20px !important;
          }
          .best-seller-right::-webkit-scrollbar {
            display: none;
          }
          .best-seller-track {
            padding-bottom: 8px;
            transform: none !important;
            gap: 18px !important;
          }
          .best-seller-card {
            width: 275px !important;
            height: 410px !important;
            scroll-snap-align: start;
          }
          .best-seller-card.is-featured {
            width: 275px !important;
            height: 410px !important;
          }
        }
        @media (max-width: 480px) {
          .best-seller-section {
            padding: 58px 20px 28px !important;
          }
          .best-seller-card,
          .best-seller-card.is-featured {
            width: 255px !important;
            height: 385px !important;
          }
        }

        .best-seller-heading-wrap {
          position: relative;
          display: inline-block;
          align-self: flex-start;
        }
        .best-seller-santa-cap {
          position: absolute;
          left: -26px;
          top: -38px;
          width: clamp(58px, 4.4vw, 76px);
          height: auto;
          aspect-ratio: 320 / 297;
          pointer-events: none;
          user-select: none;
          z-index: 4;
          transform-origin: 65% 80%;
          filter: drop-shadow(0 4px 8px rgba(15, 23, 42, 0.24));
          animation: rn-bs-cap-bob 4.4s ease-in-out infinite alternate;
        }
        @keyframes rn-bs-cap-bob {
          0%   { transform: rotate(-5deg) translateY(0px); }
          100% { transform: rotate(2deg) translateY(-2px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .best-seller-santa-cap {
            animation: none !important;
          }
        }
        @media (max-width: 1024px) {
          .best-seller-santa-cap {
            width: 56px;
            left: -18px;
            top: -32px;
          }
        }
        @media (max-width: 480px) {
          .best-seller-santa-cap {
            width: 46px;
            left: -15px;
            top: -27px;
          }
        }
      `}</style>

      {/* ── LEFT CONTENT (28% width) ── */}
      <div
        ref={leftContentRef}
        className="best-seller-left"
        style={{
          width: "28%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          zIndex: 10,
          paddingRight: "32px",
          flexShrink: 0,
        }}
      >
        <div className="best-seller-heading-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/festive/santa-cap.webp"
            alt=""
            aria-hidden="true"
            width={320}
            height={297}
            loading="lazy"
            decoding="async"
            className="best-seller-santa-cap"
          />
          <h2
            className="best-seller-heading"
            style={{
              fontFamily: "'Manrope', system-ui, sans-serif",
              fontWeight: 600,
              fontSize: "clamp(36px, 3.8vw, 58px)",
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
              color: "#111111",
              whiteSpace: "pre-line",
              WebkitFontSmoothing: "antialiased",
              MozOsxFontSmoothing: "grayscale",
            }}
          >
            {sectionTitle}
          </h2>
        </div>

        <p
          className="best-seller-desc"
          style={{
            fontFamily: "'Manrope', system-ui, sans-serif",
            fontSize: "clamp(16px, 1.5vw, 24px)",
            fontWeight: 400,
            color: "#666666",
            maxWidth: "320px",
            marginTop: "28px",
            lineHeight: 1.4,
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          }}
        >
          {sectionDesc}
        </p>

        {/* Indicators + Arrow Navigation */}
        <div
          className="best-seller-controls-row"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            maxWidth: "320px",
            marginTop: "44px",
          }}
        >
          <div
            className="best-seller-dots-group"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
            role="group"
            aria-label="Best sellers navigation indicators"
          >
            {productsList.map((cat, i) => (
              <DarkProgressDot
                key={cat.id || i}
                isActive={activeCategoryIdx === i}
                isPaused={isDragging}
                duration={4500}
                onComplete={handleNext}
                onClick={() => slideTo(i)}
                label={`Show product ${i + 1}: ${cat.name}`}
              />
            ))}
          </div>

          {/* Prev / Next Smooth Arrow Controls */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={handlePrev}
              className="best-seller-nav-arrow"
              aria-label="Previous Product"
            >
              <ChevronLeft size={20} strokeWidth={1.8} style={{ display: "block", marginLeft: "-1px" }} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="best-seller-nav-arrow"
              aria-label="Next Product"
            >
              <ChevronRight size={20} strokeWidth={1.8} style={{ display: "block", marginRight: "-1px" }} />
            </button>
          </div>
        </div>
      </div>

      {/* ── RIGHT SIDE: Horizontal Category Cards Slider (72% width) ── */}
      <div
        ref={rightContainerRef}
        className="best-seller-right"
        onScroll={handleMobileScroll}
        onMouseDown={(e) => handlePointerDown(e.clientX)}
        onMouseMove={(e) => handlePointerMove(e.clientX)}
        onMouseUp={handlePointerUp}
        onTouchStart={(e) => handlePointerDown(e.touches[0].clientX)}
        onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
        onTouchEnd={handlePointerUp}
        onWheel={handleWheel}
        style={{
          width: "72%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          overflow: "hidden",
          position: "relative",
          cursor: isDragging ? "grabbing" : "grab",
          userSelect: "none",
          touchAction: "pan-y",
        }}
      >
        <div
          ref={sliderTrackRef}
          className="best-seller-track"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "48px",
            willChange: "transform",
          }}
        >
          {!isLoaded ? (
            [0, 1, 2].map((n) => (
              <div
                key={n}
                className="animate-pulse"
                style={{
                  width: n === 0 ? "500px" : "340px",
                  height: n === 0 ? "660px" : "520px",
                  borderRadius: "24px",
                  background: "linear-gradient(180deg, #f1f5f9 0%, #e2e8f0 100%)",
                  flexShrink: 0,
                }}
              />
            ))
          ) : (
            productsSequence.map((product, i) => {
              const isFeatured = virtualIndex === i;
              const cardWidth = isFeatured ? 500 : 340;
            const cardHeight = isFeatured ? 660 : 520;
            const infoPad = isFeatured ? "28px 32px 32px" : "20px 22px 24px";


            return (
              <div
                key={`${product.sku}-${i}`}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                onClick={() => slideTo(i)}
                className={`best-seller-card${isFeatured ? " is-featured" : ""}`}
                style={{
                  width: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  borderRadius: 0,
                  background: CARD_BG,
                  position: "relative",
                  flexShrink: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "flex-end",
                  cursor: "pointer",
                  border: "none",
                  boxShadow: "none",
                  overflow: "hidden",
                }}
              >
                {/* Product Image */}
                <div
                  className="best-seller-image-wrap"
                  style={{
                    position: "absolute",
                    top: isFeatured ? "40px" : "28px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: isFeatured ? "82%" : "86%",
                    height: isFeatured ? "62%" : "58%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {(() => {
                    const optimizedSrc = getOptimizedProductImageUrl(product.image);
                    return (
                      <Image
                        src={optimizedSrc}
                        alt={product.name}
                        width={600}
                        height={600}
                        sizes="(max-width: 768px) 280px, 400px"
                        quality={100}
                        loading="lazy"
                        decoding="async"
                        unoptimized
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          objectPosition: "center",
                          pointerEvents: "none",
                        }}
                      />
                    );
                  })()}
                </div>

                {/* Product info panel — name, SKU, price, Add to Cart */}
                <div
                  style={{
                    position: "relative",
                    zIndex: 2,
                    width: "100%",
                    padding: infoPad,
                    background:
                      "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.55) 28%, rgba(0,0,0,0.92) 100%)",
                    display: "flex",
                    flexDirection: "column",
                    gap: isFeatured ? "10px" : "8px",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    {product.category && (
                      <span
                        style={{
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          fontSize: isFeatured ? "11px" : "10px",
                          fontWeight: 700,
                          letterSpacing: "0.10em",
                          textTransform: "uppercase",
                          color: "#FFFFFF",
                          background: "rgba(255, 255, 255, 0.16)",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          WebkitFontSmoothing: "antialiased",
                        }}
                      >
                        {product.category}
                      </span>
                    )}
                    <span
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: isFeatured ? "11px" : "10px",
                        fontWeight: 500,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: "rgba(255,255,255,0.5)",
                        WebkitFontSmoothing: "antialiased",
                      }}
                    >
                      SKU {product.sku}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: isFeatured
                        ? "clamp(20px, 1.8vw, 28px)"
                        : "clamp(16px, 1.4vw, 20px)",
                      fontWeight: 600,
                      color: "#FFFFFF",
                      lineHeight: 1.2,
                      letterSpacing: "-0.02em",
                      margin: 0,
                      WebkitFontSmoothing: "antialiased",
                      MozOsxFontSmoothing: "grayscale",
                    }}
                  >
                    {product.name}
                  </h3>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "16px",
                      marginTop: isFeatured ? "8px" : "4px",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: isFeatured ? "22px" : "18px",
                        fontWeight: 600,
                        color: "#FFFFFF",
                        letterSpacing: "-0.02em",
                        WebkitFontSmoothing: "antialiased",
                      }}
                    >
                      {product.price}
                    </span>

                    <button
                      type="button"
                      className="best-seller-cart-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        const numericPrice = parseFloat(product.price.replace(/[^\d]/g, ""));
                        addToCart({
                          id: `bestseller-${product.id}`,
                          name: product.name,
                          code: product.sku || String(product.id),
                          price: isNaN(numericPrice) ? 0 : numericPrice,
                          image: product.image,
                          color: "Star White",
                          quantity: 1
                        });
                        router.push("/cart");
                      }}
                      aria-label={`Add ${product.name} to cart`}
                      style={{
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: isFeatured ? "13px" : "12px",
                        fontWeight: 600,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        color: "#111111",
                        background: "#FFFFFF",
                        border: "none",
                        borderRadius: 0,
                        padding: isFeatured ? "14px 22px" : "12px 16px",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
        </div>
      </div>
    </section>
  );
}
