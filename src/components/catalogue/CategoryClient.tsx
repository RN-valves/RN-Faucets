"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, use, useMemo, useRef, Suspense } from "react";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";
import { SlidersHorizontal, X, Search, RotateCcw, Loader2, ShoppingBag, Check } from "lucide-react";
import { getCachedCategoryOrSubcategory, preheatImage, preloadCatalogueData } from "@/utils/catalogueCache";
import { getProductPath } from "@/lib/productUrl";
import { addToCart } from "@/utils/cart";
import { cleanCardMetaText, resolveProductCardPricing } from "@/lib/productCardPricing";

// Convert human size strings (e.g. 1/2", 3/4", 15mm, 25mm, 4", 100mm) into comparable numeric mm values
function parseSizeValue(sizeStr: string): number {
  if (!sizeStr) return 999999;
  const s = sizeStr.toLowerCase().trim();

  // Fraction inch check (e.g. 1/2", 3/4", 1-1/4", 1/2 inch)
  const fracMatch = s.match(/^(\d+)?\s*(\d+)\/(\d+)/);
  if (fracMatch) {
    const whole = fracMatch[1] ? parseFloat(fracMatch[1]) : 0;
    const num = parseFloat(fracMatch[2]);
    const den = parseFloat(fracMatch[3]);
    const inches = whole + num / den;
    return inches * 25.4;
  }

  // Decimal/Integer inch check (e.g. 4", 6", 8", 1", 2.5")
  const inchMatch = s.match(/^(\d+(?:\.\d+)?)\s*(?:"|inch|in\b)/);
  if (inchMatch) {
    return parseFloat(inchMatch[1]) * 25.4;
  }

  // Millimeter check (e.g. 15mm, 20 mm, 25mm, 100mm)
  const mmMatch = s.match(/^(\d+(?:\.\d+)?)\s*(?:mm|m\b)/);
  if (mmMatch) {
    return parseFloat(mmMatch[1]);
  }

  // Standalone numbers
  const numMatch = s.match(/^(\d+(?:\.\d+)?)/);
  if (numMatch) {
    const val = parseFloat(numMatch[1]);
    return val <= 12 ? val * 25.4 : val;
  }

  return 999999;
}

const COLOR_ORDER: Record<string, number> = {
  chrome: 1,
  "chrome plated": 1,
  "chrome finish": 1,
  "chrome black": 2,
  "black matte": 3,
  "matte black": 3,
  black: 3,
  "rose gold": 4,
  gold: 5,
  white: 6,
  "white gloss": 6,
  "white matte": 6,
  ivory: 7,
};

const COLOR_SWATCHES: Record<string, string> = {
  chrome: "linear-gradient(135deg, #e2e8f0 0%, #94a3b8 50%, #cbd5e1 100%)",
  "chrome plated": "linear-gradient(135deg, #e2e8f0 0%, #94a3b8 50%, #cbd5e1 100%)",
  "chrome finish": "linear-gradient(135deg, #e2e8f0 0%, #94a3b8 50%, #cbd5e1 100%)",
  "chrome black": "linear-gradient(135deg, #1e293b 0%, #475569 50%, #0f172a 100%)",
  "matte black": "#18181b",
  "black matte": "#18181b",
  black: "#09090b",
  "rose gold": "linear-gradient(135deg, #fbcfe8 0%, #f472b6 50%, #fb7185 100%)",
  gold: "linear-gradient(135deg, #fef08a 0%, #eab308 50%, #ca8a04 100%)",
  white: "#ffffff",
  "white gloss": "#ffffff",
  "white matte": "#f8fafc",
  ivory: "#fef3c7",
};

function getColorPriority(color: string): number {
  const c = (color || "").toLowerCase().trim();
  for (const [key, priority] of Object.entries(COLOR_ORDER)) {
    if (c.includes(key)) return priority;
  }
  return 50;
}

// Helper to extract base product family name (e.g. "Angle Cock", "Bib Cock", "Pillar Cock")
function getBaseProductName(name: string): string {
  if (!name) return "";
  let base = name;
  base = base.replace(
    /,\s*(Nickel Plated|Brass Finish|Chrome Finish|Chrome Plated|Chrome Black|Chrome|Matte Black|Black Matte|Black|Rose Gold|Gold|White Gloss|White Matte|White|Ivory).*$/i,
    ""
  );
  base = base.replace(
    /\s*-\s*(Nickel Plated|Brass Finish|Chrome Finish|Chrome Plated|Chrome Black|Chrome|Matte Black|Black Matte|Black|Rose Gold|Gold|White Gloss|White Matte|White|Ivory).*$/i,
    ""
  );
  base = base.replace(
    /\s*\((Nickel Plated|Brass Finish|Chrome Finish|Chrome Plated|Chrome Black|Chrome|Matte Black|Black Matte|Black|Rose Gold|Gold|White Gloss|White Matte|White|Ivory)\)/i,
    ""
  );
  return base.trim();
}

function getProductPrice(p: any): number {
  return resolveProductCardPricing(p).sellingPrice;
}

export interface CategoryClientProps {
  category: string;
  initialCategoryData?: any;
  initialProducts?: any[];
  initialCategories?: any[];
  initialSubcategories?: any[];
}

export default function CategoryClient({
  category,
  initialCategoryData = null,
  initialProducts = [],
  initialCategories = [],
  initialSubcategories = [],
}: CategoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search") || searchParams.get("q") || "";

  const [categoryData, setCategoryData] = useState<any>(
    () => initialCategoryData || getCachedCategoryOrSubcategory(category)
  );
  const [dbProducts, setDbProducts] = useState<any[]>(() =>
    searchQuery ? [] : initialProducts
  );
  const [addedCartIds, setAddedCartIds] = useState<Record<string, boolean>>({});
  const handleQuickAddToCart = (e: React.MouseEvent, item: any) => {
    e.preventDefault();
    e.stopPropagation();

    const itemId = String(item.code || item.skuCode || item.id || item.article || "prod");
    const { sellingPrice } = resolveProductCardPricing(item);

    addToCart({
      id: itemId,
      name: item.name,
      code: item.code || itemId,
      price: sellingPrice,
      image: item.image || "/api/media/website/catalogue/products/default/image.webp",
      color: cleanCardMetaText(item.colorName) || "Standard",
      size: cleanCardMetaText(item.size) || undefined,
      quantity: 1,
    });

    setAddedCartIds((prev) => ({ ...prev, [itemId]: true }));
    setTimeout(() => {
      setAddedCartIds((prev) => ({ ...prev, [itemId]: false }));
    }, 1800);
  };
  const [allCategories, setAllCategories] = useState<any[]>(initialCategories);
  const [relatedSubcategories, setRelatedSubcategories] = useState<any[]>(() => {
    if (!Array.isArray(initialSubcategories) || initialSubcategories.length === 0) return [];
    const parentCatId =
      initialCategoryData?.categoryId ||
      (!initialCategoryData?.categoryName && initialCategoryData?.id) ||
      "";
    const parentCatName = String(
      initialCategoryData?.categoryName ||
        initialCategoryData?.name ||
        initialProducts?.[0]?.category ||
        ""
    )
      .toLowerCase()
      .trim();

    if (!parentCatId && !parentCatName) return initialSubcategories;

    const filtered = initialSubcategories.filter((s: any) => {
      if (parentCatId && String(s.categoryId) === String(parentCatId)) return true;
      if (
        parentCatName &&
        s.categoryName &&
        String(s.categoryName).toLowerCase().trim() === parentCatName
      ) {
        return true;
      }
      return false;
    });
    return filtered.length > 0 ? filtered : initialSubcategories;
  });
  const [isLoadingProducts, setIsLoadingProducts] = useState(
    Boolean(searchQuery) || initialProducts.length === 0
  );
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Filter & Sort states
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [minPriceInput, setMinPriceInput] = useState<string>("");
  const [maxPriceInput, setMaxPriceInput] = useState<string>("");
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    price: true,
    selected: true,
    products: false,
    colors: false,
    sizes: false,
    collections: false,
    subcategories: false,
    categories: false,
  });
  const [sortBy, setSortBy] = useState<string>("recommended");

  // Infinite Scroll Pagination State (25 items per chunk)
  const [visibleCount, setVisibleCount] = useState<number>(25);
  const scrollTriggerRef = useRef<HTMLDivElement>(null);

  // Clear sidebar filters when user performs a new search query
  useEffect(() => {
    if (searchQuery) {
      setSelectedNames([]);
      setSelectedColors([]);
      setSelectedSizes([]);
      setSelectedCollections([]);
      setMinPriceInput("");
      setMaxPriceInput("");
    }
  }, [searchQuery]);

  // Reset pagination when category, search, or filters change
  useEffect(() => {
    setVisibleCount(25);
  }, [category, searchQuery, selectedNames, selectedColors, selectedSizes, selectedCollections, minPriceInput, maxPriceInput, sortBy]);

  // Load Data (Only fetch if not already loaded via SSR or when performing text search)
  useEffect(() => {
    // If SSR already passed complete initial data and user is not searching, do not re-fetch
    if (initialCategoryData && initialProducts && initialProducts.length > 0 && !searchQuery) {
      setIsLoadingProducts(false);
      return;
    }

    async function loadData() {
      setIsLoadingProducts(true);
      try {
        let activeSub: any = initialCategoryData;
        let activeCat: any = null;

        if (!activeSub && category && category !== "all") {
          const subRes = await fetch(`/api/subcategories/${category}`);
          const subData = subRes.ok ? await subRes.json() : null;
          if (subData && !subData.error) {
            activeSub = subData;
            setCategoryData(subData);
          } else {
            const catRes = await fetch(`/api/categories/${category}`);
            const catData = catRes.ok ? await catRes.json() : null;
            if (catData && !catData.error) {
              activeCat = catData;
              setCategoryData(catData);
            }
          }
        }

        // Fetch products based on category / search query
        let url = "/api/products";
        if (searchQuery) {
          url = `/api/products?q=${encodeURIComponent(searchQuery)}`;
          if (category && category !== "all") {
            url += `&category=${encodeURIComponent(category)}`;
          }
        } else if (category && category !== "all") {
          url = `/api/products?subcategory=${encodeURIComponent(category)}`;
        }

        const prodRes = await fetch(url);
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          const items = prodData.products || prodData;
          if (Array.isArray(items)) {
            setDbProducts(items);
          }
        }

        // Fetch category & subcategory navigation lists
        if (allCategories.length === 0) {
          const allCatRes = await fetch("/api/categories");
          if (allCatRes.ok) {
            const catList = await allCatRes.json();
            if (Array.isArray(catList)) {
              setAllCategories(catList);
            }
          }
        }

        if (relatedSubcategories.length === 0) {
          const allSubRes = await fetch("/api/subcategories");
          if (allSubRes.ok) {
            const subList = await allSubRes.json();
            if (Array.isArray(subList)) {
              const parentCatName =
                activeSub?.categoryName ||
                activeCat?.name ||
                "PTMT | High Grade Engineering Polymer Faucets";
              const parentCatId = activeSub?.categoryId || activeCat?.id || activeCat?._id;

              const filtered = subList.filter((s) => {
                if (parentCatId && String(s.categoryId) === String(parentCatId)) return true;
                if (
                  s.categoryName &&
                  parentCatName &&
                  s.categoryName.toLowerCase().trim() === parentCatName.toLowerCase().trim()
                )
                  return true;
                return false;
              });

              setRelatedSubcategories(filtered.length > 0 ? filtered : subList);
            }
          }
        }
      } catch (err) {
        console.error("Error fetching category products:", err);
      } finally {
        setIsLoadingProducts(false);
      }
    }
    loadData();
  }, [category, searchQuery, initialCategoryData, initialProducts]);

  // Lock body scroll when mobile filter is open
  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileFilterOpen]);

  // Strictly enforce any price range embedded in searchQuery and deduplicate by SKU/code
  const baseProducts = useMemo(() => {
    const seenCodes = new Map<string, any>();
    const uniqueProducts: any[] = [];

    for (const p of dbProducts) {
      const codeKey = String(p?.code || p?.skuCode || p?.sku || p?.article || "").trim().toUpperCase();
      if (!codeKey) {
        uniqueProducts.push(p);
        continue;
      }
      const existing = seenCodes.get(codeKey);
      if (!existing) {
        seenCodes.set(codeKey, p);
        uniqueProducts.push(p);
      } else {
        // Merge any external marketplace links onto the primary product entry
        if (!existing.amazonLink && p.amazonLink) existing.amazonLink = p.amazonLink;
        if (!existing.flipkartLink && p.flipkartLink) existing.flipkartLink = p.flipkartLink;
      }
    }

    if (!searchQuery) return uniqueProducts;

    const normalizedQ = searchQuery.replace(/(\d),(\d)/g, "$1$2");
    let qMin: number | null = null;
    let qMax: number | null = null;

    const rangeMatch = normalizedQ.match(
      /(?:(?:ranging\s+)?(?:from|between)\s+)?(?:₹|rs\.?\s*|inr\s*)?(\d{3,7})\s*(?:to|and|-|–)\s*(?:₹|rs\.?\s*|inr\s*)?(\d{3,7})(?:\s*(?:rupees|rupee|rs\.?|inr))?/i
    );
    if (rangeMatch) {
      const n1 = Number(rangeMatch[1]);
      const n2 = Number(rangeMatch[2]);
      qMin = Math.min(n1, n2);
      qMax = Math.max(n1, n2);
    } else {
      const belowMatch = normalizedQ.match(
        /(?:below|under|upto|up\s+to|less\s+than)\s+(?:₹|rs\.?\s*|inr\s*)?(\d{3,7})(?:\s*(?:rupees|rupee|rs\.?|inr))?/i
      );
      if (belowMatch) qMax = Number(belowMatch[1]);

      const aboveMatch = normalizedQ.match(
        /(?:above|over|more\s+than|starting\s+from)\s+(?:₹|rs\.?\s*|inr\s*)?(\d{3,7})(?:\s*(?:rupees|rupee|rs\.?|inr))?/i
      );
      if (aboveMatch) qMin = Number(aboveMatch[1]);
    }

    if (qMin === null && qMax === null) return uniqueProducts;

    return uniqueProducts.filter((p) => {
      const pr = getProductPrice(p);
      if (qMin !== null && pr < qMin) return false;
      if (qMax !== null && pr > qMax) return false;
      return true;
    });
  }, [dbProducts, searchQuery]);

  // Compute Min & Max Price bounds across all loaded products
  const { minAvailablePrice, maxAvailablePrice } = useMemo(() => {
    let min = Infinity;
    let max = 0;
    baseProducts.forEach((p) => {
      const pr = getProductPrice(p);
      if (pr > 0) {
        if (pr < min) min = pr;
        if (pr > max) max = pr;
      }
    });
    return {
      minAvailablePrice: min === Infinity ? 0 : min,
      maxAvailablePrice: max === 0 ? 10000 : max,
    };
  }, [baseProducts]);

  // ── Unique Product Names and Counts ──
  const productNameCounts = useMemo(() => {
    const map = new Map<string, number>();
    baseProducts.forEach((p) => {
      const n = (p.name || "").trim();
      if (n) {
        map.set(n, (map.get(n) || 0) + 1);
      }
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
  }, [baseProducts]);

  // ── Unique Available Colors and Counts ──
  const colorCounts = useMemo(() => {
    const map = new Map<string, number>();
    baseProducts.forEach((p) => {
      const c = (p.colorName || "").trim();
      if (c && c !== "-") {
        map.set(c, (map.get(c) || 0) + 1);
      }
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        const pA = getColorPriority(a.name);
        const pB = getColorPriority(b.name);
        if (pA !== pB) return pA - pB;
        return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
      });
  }, [baseProducts]);

  // ── Unique Available Sizes and Counts ──
  const sizeCounts = useMemo(() => {
    const map = new Map<string, number>();
    baseProducts.forEach((p) => {
      const s = (p.size || "").trim();
      if (s && s !== "-") {
        map.set(s, (map.get(s) || 0) + 1);
      }
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        const sA = parseSizeValue(a.name);
        const sB = parseSizeValue(b.name);
        if (sA !== sB) return sA - sB;
        return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
      });
  }, [baseProducts]);

  // ── Unique Available Collections / Series ──
  const collectionCounts = useMemo(() => {
    const map = new Map<string, number>();
    baseProducts.forEach((p) => {
      const col = (p.collectionName || p.series || p.subcategoryName || "").trim();
      if (col && col !== "-") {
        map.set(col, (map.get(col) || 0) + 1);
      }
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [baseProducts]);

  // ── Filter Toggle Handlers ──
  const toggleNameFilter = (name: string) => {
    setSelectedNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const toggleColorFilter = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const toggleSizeFilter = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleCollectionFilter = (col: string) => {
    setSelectedCollections((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const clearAllFilters = () => {
    setSelectedNames([]);
    setSelectedColors([]);
    setSelectedSizes([]);
    setSelectedCollections([]);
    setMinPriceInput("");
    setMaxPriceInput("");
  };

  const activeFilterCount =
    selectedNames.length +
    selectedColors.length +
    selectedSizes.length +
    selectedCollections.length +
    (minPriceInput ? 1 : 0) +
    (maxPriceInput ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0;

  // ── Filtered & Intelligently Sorted Products ──
  const displayedProducts = useMemo(() => {
    const minP = parseFloat(minPriceInput);
    const maxP = parseFloat(maxPriceInput);

    const filtered = baseProducts.filter((p) => {
      const price = getProductPrice(p);
      if (!isNaN(minP) && price < minP) return false;
      if (!isNaN(maxP) && price > maxP) return false;

      if (selectedNames.length > 0 && !selectedNames.includes((p.name || "").trim())) {
        return false;
      }
      if (selectedColors.length > 0 && !selectedColors.includes((p.colorName || "").trim())) {
        return false;
      }
      if (selectedSizes.length > 0 && !selectedSizes.includes((p.size || "").trim())) {
        return false;
      }
      if (
        selectedCollections.length > 0 &&
        !selectedCollections.includes((p.collectionName || p.series || p.subcategoryName || "").trim())
      ) {
        return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "price_low_high") {
        const priceA = getProductPrice(a);
        const priceB = getProductPrice(b);
        return priceA - priceB;
      }
      if (sortBy === "price_high_low") {
        const priceA = getProductPrice(a);
        const priceB = getProductPrice(b);
        return priceB - priceA;
      }
      if (sortBy === "name_a_z") {
        return (a.name || "").localeCompare(b.name || "", undefined, { numeric: true, sensitivity: "base" });
      }
      if (sortBy === "name_z_a") {
        return (b.name || "").localeCompare(a.name || "", undefined, { numeric: true, sensitivity: "base" });
      }
      if (sortBy === "size_small_large") {
        const sA = parseSizeValue(a.size || "");
        const sB = parseSizeValue(b.size || "");
        if (sA !== sB) return sA - sB;
        return (a.name || "").localeCompare(b.name || "");
      }
      if (sortBy === "size_large_small") {
        const sA = parseSizeValue(a.size || "");
        const sB = parseSizeValue(b.size || "");
        if (sA !== sB) return sB - sA;
        return (a.name || "").localeCompare(b.name || "");
      }
      if (sortBy === "newest") {
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }

      // Default: Recommended Intelligent Grouping
      const baseA = getBaseProductName(a.name || "");
      const baseB = getBaseProductName(b.name || "");
      const baseCompare = baseA.localeCompare(baseB, undefined, { numeric: true, sensitivity: "base" });
      if (baseCompare !== 0) return baseCompare;

      const sizeA = parseSizeValue(a.size || "");
      const sizeB = parseSizeValue(b.size || "");
      if (sizeA !== sizeB) return sizeA - sizeB;

      const colorA = getColorPriority(a.colorName || a.name || "");
      const colorB = getColorPriority(b.colorName || b.name || "");
      if (colorA !== colorB) return colorA - colorB;

      const fullNameCompare = (a.name || "").localeCompare(b.name || "", undefined, { numeric: true, sensitivity: "base" });
      if (fullNameCompare !== 0) return fullNameCompare;

      const artA = String(a.article || a.code || "");
      const artB = String(b.article || b.code || "");
      const artCompare = artA.localeCompare(artB, undefined, { numeric: true, sensitivity: "base" });
      if (artCompare !== 0) return artCompare;

      return getProductPrice(a) - getProductPrice(b);
    });
  }, [baseProducts, selectedNames, selectedColors, selectedSizes, selectedCollections, minPriceInput, maxPriceInput, sortBy]);

  // Infinite Scroll Slice (25 items per chunk)
  const visibleProducts = useMemo(() => {
    return displayedProducts.slice(0, visibleCount);
  }, [displayedProducts, visibleCount]);

  const hasMoreProducts = visibleCount < displayedProducts.length;

  // Infinite Scroll: IntersectionObserver + Scroll Listener Fallback for smooth auto-loading
  useEffect(() => {
    if (!hasMoreProducts || isLoadingProducts) return;

    // 1. Intersection Observer for standard viewport triggering
    const trigger = scrollTriggerRef.current;
    let observer: IntersectionObserver | null = null;

    if (trigger) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setVisibleCount((prev) => Math.min(prev + 25, displayedProducts.length));
          }
        },
        { root: null, rootMargin: "600px 0px 600px 0px", threshold: 0.01 }
      );
      observer.observe(trigger);
    }

    // 2. Window Scroll event listener as reliable fallback across all devices
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollPosition = window.innerHeight + window.scrollY;
          const threshold = document.documentElement.scrollHeight - 700;
          if (scrollPosition >= threshold) {
            setVisibleCount((prev) => Math.min(prev + 25, displayedProducts.length));
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [hasMoreProducts, isLoadingProducts, visibleCount, displayedProducts.length]);

  const formatCategoryTitle = (cat: string) => {
    if (!cat || cat === "all") return "All Products";
    return cat.charAt(0).toUpperCase() + cat.slice(1).replace(/-/g, " ");
  };

  const DEFAULT_HERO_IMAGE = "/api/media/website/catalogue/products/default/image.webp";

  const displayTitle = searchQuery
    ? `Search: "${searchQuery}"`
    : categoryData?.name || formatCategoryTitle(category);

  const getValidHeroImage = (data: any) => {
    if (data?.banner && data.banner.trim() && !data.banner.includes("uploads/catalogue") && !data.banner.includes("www.rnvalves.com")) {
      return data.banner;
    }
    if (data?.image && data.image.trim() && !data.image.includes("uploads/catalogue") && !data.image.includes("www.rnvalves.com")) {
      return data.image;
    }
    return DEFAULT_HERO_IMAGE;
  };

  const heroImage = getValidHeroImage(categoryData);
  const parentCategoryHeading =
    categoryData?.categoryName ||
    categoryData?.parentName ||
    "PTMT | HIGH GRADE ENGINEERING POLYMER FAUCETS";

  const parentCategory = useMemo(() => {
    if (!categoryData) return null;
    return allCategories.find(
      (c) =>
        (categoryData.categoryId && String(c.id) === String(categoryData.categoryId)) ||
        (categoryData.categoryName &&
          c.name?.toLowerCase().trim() === categoryData.categoryName?.toLowerCase().trim())
    );
  }, [categoryData, allCategories]);

  const currentMin = minPriceInput !== "" ? Number(minPriceInput) : minAvailablePrice;
  const currentMax = maxPriceInput !== "" ? Number(maxPriceInput) : maxAvailablePrice;
  const priceSpan = Math.max(1, maxAvailablePrice - minAvailablePrice);
  const minPercent = Math.max(0, Math.min(100, ((currentMin - minAvailablePrice) / priceSpan) * 100));
  const maxPercent = Math.max(0, Math.min(100, ((currentMax - minAvailablePrice) / priceSpan) * 100));

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Math.min(Number(e.target.value), currentMax);
    setMinPriceInput(val === minAvailablePrice && currentMax === maxAvailablePrice ? "" : String(val));
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Math.max(Number(e.target.value), currentMin);
    setMaxPriceInput(val === maxAvailablePrice && currentMin === minAvailablePrice ? "" : String(val));
  };

  // Reusable Filter Content Element (used in desktop sidebar + mobile drawer)
  const renderFilterContent = () => {
    // ── 1. If Searching: Render the Accordion Block Sidebar ──
    if (searchQuery) {
      const renderAccordionHeader = (title: string, key: string, countBadge?: number) => {
        const isOpen = !!openSections[key];
        return (
          <div
            onClick={() => toggleSection(key)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#f1f5f9",
              border: "1px solid #e2e8f0",
              padding: "12px 16px",
              borderRadius: "6px",
              cursor: "pointer",
              userSelect: "none",
              marginBottom: isOpen ? "12px" : "10px",
              transition: "all 0.15s ease",
            }}
            className="hover:bg-[#e2e8f0]"
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span
                style={{
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "15.5px",
                  fontWeight: 600,
                  color: "#0f172a",
                }}
              >
                {title}
              </span>
              {countBadge !== undefined && countBadge > 0 && (
                <span
                  style={{
                    fontSize: "11.5px",
                    fontWeight: 700,
                    color: "#0284c7",
                    backgroundColor: "#ffffff",
                    border: "1px solid #cbd5e1",
                    padding: "1px 8px",
                    borderRadius: "999px",
                  }}
                >
                  {countBadge}
                </span>
              )}
            </div>
            <span
              style={{
                fontSize: "20px",
                fontWeight: 500,
                color: "#334155",
                lineHeight: 1,
              }}
            >
              {isOpen ? "—" : "+"}
            </span>
          </div>
        );
      };

      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {/* ── 1: PRICE ── */}
          <div style={{ marginBottom: "10px" }}>
            {renderAccordionHeader("Price", "price")}

            {openSections.price && (
              <div style={{ padding: "6px 6px 16px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "14px",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "16px",
                    fontWeight: 600,
                    color: "#0f172a",
                  }}
                >
                  <span>₹{currentMin.toLocaleString("en-IN")}</span>
                  <span>₹{currentMax.toLocaleString("en-IN")}</span>
                </div>

                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "28px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      width: "100%",
                      height: "7px",
                      backgroundColor: "#e2e8f0",
                      borderRadius: "4px",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: `${minPercent}%`,
                      width: `${Math.max(0, maxPercent - minPercent)}%`,
                      height: "7px",
                      backgroundColor: "#94a3b8",
                      borderRadius: "4px",
                    }}
                  />
                  <input
                    type="range"
                    min={minAvailablePrice}
                    max={maxAvailablePrice}
                    step={1}
                    value={currentMin}
                    onChange={handleMinPriceChange}
                    className="price-dual-range-input"
                    style={{
                      zIndex: currentMin > maxAvailablePrice - (maxAvailablePrice - minAvailablePrice) * 0.05 ? 20 : 10,
                    }}
                  />
                  <input
                    type="range"
                    min={minAvailablePrice}
                    max={maxAvailablePrice}
                    step={1}
                    value={currentMax}
                    onChange={handleMaxPriceChange}
                    className="price-dual-range-input"
                    style={{
                      zIndex: 15,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* ── 2: SELECTED OPTIONS ── */}
          {hasActiveFilters && (
            <div style={{ marginBottom: "10px" }}>
              {renderAccordionHeader("Selected Options", "selected", activeFilterCount)}

              {openSections.selected && (
                <div style={{ padding: "6px 6px 16px" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
                    {selectedNames.map((n) => (
                      <span
                        key={n}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "12px",
                          fontWeight: 600,
                          backgroundColor: "#f1f5f9",
                          color: "#0f172a",
                          padding: "3px 8px",
                          borderRadius: "999px",
                          border: "1px solid #cbd5e1",
                        }}
                      >
                        {n}
                        <button
                          type="button"
                          aria-label={`Remove product type filter ${n}`}
                          onClick={() => toggleNameFilter(n)}
                          style={{ background: "none", border: "none", padding: 0, display: "inline-flex", cursor: "pointer", color: "#64748b" }}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}

                    {selectedColors.map((c) => (
                      <span
                        key={c}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "12px",
                          fontWeight: 600,
                          backgroundColor: "#f1f5f9",
                          color: "#0f172a",
                          padding: "3px 8px",
                          borderRadius: "999px",
                          border: "1px solid #cbd5e1",
                        }}
                      >
                        {c}
                        <button
                          type="button"
                          aria-label={`Remove color filter ${c}`}
                          onClick={() => toggleColorFilter(c)}
                          style={{ background: "none", border: "none", padding: 0, display: "inline-flex", cursor: "pointer", color: "#64748b" }}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}

                    {selectedSizes.map((s) => (
                      <span
                        key={s}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "12px",
                          fontWeight: 600,
                          backgroundColor: "#f1f5f9",
                          color: "#0f172a",
                          padding: "3px 8px",
                          borderRadius: "999px",
                          border: "1px solid #cbd5e1",
                        }}
                      >
                        Size: {s}
                        <button
                          type="button"
                          aria-label={`Remove size filter ${s}`}
                          onClick={() => toggleSizeFilter(s)}
                          style={{ background: "none", border: "none", padding: 0, display: "inline-flex", cursor: "pointer", color: "#64748b" }}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}

                    {selectedCollections.map((col) => (
                      <span
                        key={col}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "12px",
                          fontWeight: 600,
                          backgroundColor: "#f1f5f9",
                          color: "#0f172a",
                          padding: "3px 8px",
                          borderRadius: "999px",
                          border: "1px solid #cbd5e1",
                        }}
                      >
                        {col}
                        <button
                          type="button"
                          aria-label={`Remove collection filter ${col}`}
                          onClick={() => toggleCollectionFilter(col)}
                          style={{ background: "none", border: "none", padding: 0, display: "inline-flex", cursor: "pointer", color: "#64748b" }}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}

                    {(minPriceInput || maxPriceInput) && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "12px",
                          fontWeight: 600,
                          backgroundColor: "#f1f5f9",
                          color: "#0f172a",
                          padding: "3px 8px",
                          borderRadius: "999px",
                          border: "1px solid #cbd5e1",
                        }}
                      >
                        ₹{minPriceInput || minAvailablePrice} - ₹{maxPriceInput || maxAvailablePrice}
                        <button
                          type="button"
                          aria-label="Remove price range filter"
                          onClick={() => {
                            setMinPriceInput("");
                            setMaxPriceInput("");
                          }}
                          style={{ background: "none", border: "none", padding: 0, display: "inline-flex", cursor: "pointer", color: "#64748b" }}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={clearAllFilters}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#0284c7",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                      padding: 0,
                      textDecoration: "underline",
                    }}
                  >
                    Clear all selected options
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── 3: PRODUCTS ── */}
          {productNameCounts.length > 0 && (
            <div style={{ marginBottom: "10px" }}>
              {renderAccordionHeader("Products", "products", selectedNames.length)}

              {openSections.products && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    padding: "6px 6px 16px",
                  }}
                >
                  {productNameCounts.map(({ name, count }) => {
                    const isChecked = selectedNames.includes(name);
                    return (
                      <label
                        key={name}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: "10px",
                          fontSize: "14px",
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          color: isChecked ? "#0f172a" : "#334155",
                          fontWeight: isChecked ? 600 : 400,
                          cursor: "pointer",
                          lineHeight: 1.35,
                          userSelect: "none",
                          padding: "3px 0",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", minWidth: 0, flex: 1 }}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleNameFilter(name)}
                            style={{
                              width: "18px",
                              height: "18px",
                              marginTop: "1px",
                              cursor: "pointer",
                              accentColor: "#0284c7",
                              flexShrink: 0,
                            }}
                          />
                          <span
                            title={name}
                            style={{
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "normal",
                              wordBreak: "break-word",
                              lineHeight: 1.35,
                            }}
                          >
                            {name}
                          </span>
                        </div>
                        <span className="filter-count-badge" style={{ flexShrink: 0, marginTop: "1px" }}>( {count} )</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── 4: COLOR FINISHES ── */}
          {colorCounts.length > 0 && (
            <div style={{ marginBottom: "10px" }}>
              {renderAccordionHeader("Color Finishes", "colors", selectedColors.length)}

              {openSections.colors && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    padding: "6px 6px 16px",
                  }}
                >
                  {colorCounts.map(({ name, count }) => {
                    const isChecked = selectedColors.includes(name);
                    const swatch = COLOR_SWATCHES[name.toLowerCase()] || "#94a3b8";

                    return (
                      <label
                        key={name}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          fontSize: "14px",
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          color: isChecked ? "#0f172a" : "#334155",
                          fontWeight: isChecked ? 600 : 400,
                          cursor: "pointer",
                          lineHeight: 1.4,
                          userSelect: "none",
                          padding: "3px 0",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleColorFilter(name)}
                            style={{
                              width: "18px",
                              height: "18px",
                              cursor: "pointer",
                              accentColor: "#0284c7",
                              flexShrink: 0,
                            }}
                          />
                          <span>{name}</span>
                        </div>
                        <span className="filter-count-badge">( {count} )</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── 5: SIZES ── */}
          {sizeCounts.length > 0 && (
            <div style={{ marginBottom: "10px" }}>
              {renderAccordionHeader("Sizes", "sizes", selectedSizes.length)}

              {openSections.sizes && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    padding: "6px 6px 16px",
                  }}
                >
                  {sizeCounts.map(({ name, count }) => {
                    const isChecked = selectedSizes.includes(name);
                    return (
                      <label
                        key={name}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          fontSize: "14px",
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          color: isChecked ? "#0f172a" : "#334155",
                          fontWeight: isChecked ? 600 : 400,
                          cursor: "pointer",
                          lineHeight: 1.4,
                          userSelect: "none",
                          padding: "3px 0",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSizeFilter(name)}
                            style={{
                              width: "18px",
                              height: "18px",
                              cursor: "pointer",
                              accentColor: "#0284c7",
                              flexShrink: 0,
                            }}
                          />
                          <span>{name}</span>
                        </div>
                        <span className="filter-count-badge">( {count} )</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── 6: COLLECTIONS ── */}
          {collectionCounts.length > 1 && (
            <div style={{ marginBottom: "10px" }}>
              {renderAccordionHeader("Collections", "collections", selectedCollections.length)}

              {openSections.collections && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    padding: "6px 6px 16px",
                  }}
                >
                  {collectionCounts.map(({ name, count }) => {
                    const isChecked = selectedCollections.includes(name);
                    return (
                      <label
                        key={name}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          fontSize: "14px",
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          color: isChecked ? "#0f172a" : "#334155",
                          fontWeight: isChecked ? 600 : 400,
                          cursor: "pointer",
                          lineHeight: 1.4,
                          userSelect: "none",
                          padding: "3px 0",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCollectionFilter(name)}
                            style={{
                              width: "18px",
                              height: "18px",
                              cursor: "pointer",
                              accentColor: "#0284c7",
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {name}
                          </span>
                        </div>
                        <span className="filter-count-badge">( {count} )</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── 7: CATEGORIES / SUBCATEGORIES ── */}
          {relatedSubcategories.length > 0 && (
            <div style={{ marginBottom: "10px" }}>
              {renderAccordionHeader("Categories", "subcategories")}

              {openSections.subcategories && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    padding: "6px 6px 16px",
                  }}
                >
                  {relatedSubcategories.map((sub) => {
                    const subSlug = sub.slug || sub.id;
                    const isCurrentSub =
                      subSlug === category ||
                      (sub.name && sub.name.toLowerCase() === displayTitle.toLowerCase());

                    return (
                      <div
                        key={sub.id || sub.slug}
                        onClick={() => {
                          setIsMobileFilterOpen(false);
                          router.push(`/faucets/${subSlug}`);
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          fontSize: "14px",
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          color: isCurrentSub ? "#0284c7" : "#334155",
                          fontWeight: isCurrentSub ? 700 : 400,
                          cursor: "pointer",
                          lineHeight: 1.4,
                          userSelect: "none",
                          padding: "3px 0",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                          <input
                            type="checkbox"
                            checked={isCurrentSub}
                            readOnly
                            style={{
                              width: "18px",
                              height: "18px",
                              cursor: "pointer",
                              accentColor: "#0284c7",
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {sub.name}
                          </span>
                        </div>
                        <span className="filter-count-badge">( {sub.productCount || 0} )</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── 8: ALL CATEGORIES ── */}
          {allCategories.length > 0 && (
            <div style={{ marginBottom: "10px" }}>
              {renderAccordionHeader("All Categories", "categories")}

              {openSections.categories && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", padding: "6px 6px 16px" }}>
                  {allCategories.map((cat) => (
                    <Link
                      key={cat.id || cat.slug}
                      href={`/faucets/${cat.slug || cat.id}`}
                      onClick={() => setIsMobileFilterOpen(false)}
                      className="category-pill"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // ── 2. If Browsing Normal Category (No search query): Render Classic Category Sidebar ──
    return (
      <>
        {/* ── 1: PRODUCTS (Family Types) ── */}
        {productNameCounts.length > 0 && (
          <div style={{ marginBottom: "26px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "14px",
              }}
            >
              <h3 className="filter-section-heading">PRODUCTS</h3>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#0284c7",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    padding: 0,
                    textDecoration: "underline",
                  }}
                >
                  Clear all
                </button>
              )}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {productNameCounts.map(({ name, count }) => {
                const isChecked = selectedNames.includes(name);
                return (
                  <label
                    key={name}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "10px",
                      fontSize: "14px",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      color: isChecked ? "#0f172a" : "#334155",
                      fontWeight: isChecked ? 700 : 500,
                      cursor: "pointer",
                      lineHeight: 1.35,
                      userSelect: "none",
                      padding: "2px 0",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", minWidth: 0, flex: 1 }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleNameFilter(name)}
                        style={{
                          width: "18px",
                          height: "18px",
                          marginTop: "1px",
                          cursor: "pointer",
                          accentColor: "#0284c7",
                          flexShrink: 0,
                        }}
                      />
                      <span
                        title={name}
                        style={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "normal",
                          wordBreak: "break-word",
                          lineHeight: 1.35,
                        }}
                      >
                        {name}
                      </span>
                    </div>
                    <span className="filter-count-badge" style={{ flexShrink: 0, marginTop: "1px" }}>( {count} )</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 2: AVAILABLE COLORS ── */}
        {colorCounts.length > 0 && (
          <div style={{ marginBottom: "26px", paddingTop: "18px", borderTop: "1px solid #f1f5f9" }}>
            <h3 className="filter-section-heading">AVAILABLE COLORS</h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {colorCounts.map(({ name, count }) => {
                const isChecked = selectedColors.includes(name);
                const swatch = COLOR_SWATCHES[name.toLowerCase()] || "#94a3b8";

                return (
                  <label
                    key={name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      fontSize: "14.5px",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      color: isChecked ? "#0f172a" : "#334155",
                      fontWeight: isChecked ? 700 : 500,
                      cursor: "pointer",
                      lineHeight: 1.4,
                      userSelect: "none",
                      padding: "2px 0",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleColorFilter(name)}
                        style={{
                          width: "18px",
                          height: "18px",
                          cursor: "pointer",
                          accentColor: "#0284c7",
                          flexShrink: 0,
                        }}
                      />
                      <span>{name}</span>
                    </div>
                    <span className="filter-count-badge">( {count} )</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 3: AVAILABLE SIZES ── */}
        {sizeCounts.length > 0 && (
          <div style={{ marginBottom: "26px", paddingTop: "18px", borderTop: "1px solid #f1f5f9" }}>
            <h3 className="filter-section-heading">AVAILABLE SIZES</h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {sizeCounts.map(({ name, count }) => {
                const isChecked = selectedSizes.includes(name);
                return (
                  <label
                    key={name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      fontSize: "14.5px",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      color: isChecked ? "#0f172a" : "#334155",
                      fontWeight: isChecked ? 700 : 500,
                      cursor: "pointer",
                      lineHeight: 1.4,
                      userSelect: "none",
                      padding: "2px 0",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSizeFilter(name)}
                        style={{
                          width: "18px",
                          height: "18px",
                          cursor: "pointer",
                          accentColor: "#0284c7",
                          flexShrink: 0,
                        }}
                      />
                      <span>{name}</span>
                    </div>
                    <span className="filter-count-badge">( {count} )</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 4: Subcategories List (Placed below sizes) ── */}
        {relatedSubcategories.length > 0 && (
          <div style={{ marginBottom: "26px", paddingTop: "18px", borderTop: "1px solid #f1f5f9" }}>
            <h3 className="filter-section-heading">{parentCategoryHeading}</h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {relatedSubcategories.map((sub) => {
                const subSlug = sub.slug || sub.id;
                const isCurrentSub =
                  subSlug === category ||
                  (sub.name && sub.name.toLowerCase() === displayTitle.toLowerCase());

                return (
                  <div
                    key={sub.id || sub.slug}
                    onClick={() => {
                      setIsMobileFilterOpen(false);
                      router.push(`/faucets/${subSlug}`);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      fontSize: "14.5px",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      color: isCurrentSub ? "#0284c7" : "#334155",
                      fontWeight: isCurrentSub ? 700 : 500,
                      cursor: "pointer",
                      lineHeight: 1.4,
                      userSelect: "none",
                      padding: "2px 0",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                      <input
                        type="checkbox"
                        checked={isCurrentSub}
                        readOnly
                        style={{
                          width: "18px",
                          height: "18px",
                          cursor: "pointer",
                          accentColor: "#0284c7",
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {sub.name}
                      </span>
                    </div>
                    <span className="filter-count-badge">( {sub.productCount || 0} )</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 5: COLLECTIONS ── */}
        {collectionCounts.length > 1 && (
          <div style={{ marginBottom: "26px", paddingTop: "18px", borderTop: "1px solid #f1f5f9" }}>
            <h3 className="filter-section-heading">COLLECTIONS</h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {collectionCounts.map(({ name, count }) => {
                const isChecked = selectedCollections.includes(name);
                return (
                  <label
                    key={name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      fontSize: "14.5px",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      color: isChecked ? "#0f172a" : "#334155",
                      fontWeight: isChecked ? 700 : 500,
                      cursor: "pointer",
                      lineHeight: 1.4,
                      userSelect: "none",
                      padding: "2px 0",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCollectionFilter(name)}
                        style={{
                          width: "18px",
                          height: "18px",
                          cursor: "pointer",
                          accentColor: "#0284c7",
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {name}
                      </span>
                    </div>
                    <span className="filter-count-badge">( {count} )</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 6: ALL CATEGORIES ── */}
        {allCategories.length > 0 && (
          <div style={{ paddingTop: "18px", borderTop: "1px solid #f1f5f9" }}>
            <h3 className="filter-section-heading">ALL CATEGORIES</h3>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {allCategories.map((cat) => (
                <Link
                  key={cat.id || cat.slug}
                  href={`/faucets/${cat.slug || cat.id}`}
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="category-pill"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <main style={{ width: "100%", minHeight: "100vh", backgroundColor: "#ffffff" }}>
      <Header />

      {/* Responsive Inline CSS */}
      <style jsx global>{`
        @keyframes heroShimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        .category-hero-container {
          position: relative;
          width: 100%;
          height: ${searchQuery ? "38vh" : "min(100vh, 65vw)"};
          min-height: ${searchQuery ? "260px" : "340px"};
          overflow: hidden;
          background: linear-gradient(90deg, #090d16 0%, #172033 50%, #090d16 100%);
          background-size: 200% 100%;
          animation: heroShimmer 2.4s ease-in-out infinite;
        }

        @media (max-width: 640px) {
          .category-hero-container {
            height: ${searchQuery ? "32vh" : "clamp(280px, 65vw, 420px)"};
            min-height: ${searchQuery ? "220px" : "280px"};
          }
        }

        .category-content-container {
          max-width: 1720px;
          margin: 0 auto;
          padding: 36px 36px 100px;
        }

        @media (min-width: 1920px) {
          .category-content-container {
            max-width: 1840px;
            padding: 40px 48px 100px;
          }
        }

        @media (max-width: 1280px) {
          .category-content-container {
            padding: 28px 24px 80px;
          }
        }

        @media (max-width: 768px) {
          .category-content-container {
            padding: 20px 16px 80px;
          }
        }

        .desktop-filter-sidebar {
          width: ${searchQuery ? "320px" : "290px"};
          flex-shrink: 0;
          display: block;
          ${
            searchQuery
              ? `
            position: sticky;
            top: 80px;
            max-height: calc(100vh - 100px);
            overflow-y: auto;
            padding-right: 18px;
            scrollbar-width: thin;
          `
              : `
            border-right: 1px solid #f1f5f9;
            padding-right: 28px;
            padding-bottom: 40px;
          `
          }
        }

        .desktop-filter-sidebar::-webkit-scrollbar {
          width: 5px;
        }
        .desktop-filter-sidebar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 999px;
        }

        .mobile-filter-trigger-btn {
          display: none;
        }

        @media (max-width: 1024px) {
          .desktop-filter-sidebar {
            display: none !important;
          }
          .mobile-filter-trigger-btn {
            display: inline-flex !important;
            align-items: center;
            gap: 8px;
            padding: 8px 16px;
            background-color: #0f172a;
            color: #ffffff;
            border-radius: 8px;
            font-family: 'Manrope', system-ui, sans-serif;
            font-size: 13px;
            font-weight: 700;
            border: none;
            cursor: pointer;
            box-shadow: 0 2px 6px rgba(0,0,0,0.12);
          }
        }

        .category-toolbar-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 12px;
          margin-bottom: 20px;
          gap: 12px;
          flex-wrap: wrap;
        }

        .category-toolbar-left {
          display: flex;
          gap: 14px;
          align-items: baseline;
          flex-wrap: wrap;
          min-width: 0;
        }

        .category-toolbar-title {
          padding: 0 0 12px 0;
          margin-bottom: -13px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #111111;
          border-bottom: 2px solid #111111;
          display: inline-block;
        }

        .category-toolbar-right {
          display: flex;
          align-items: flex-end;
          gap: 14px;
          min-width: 0;
        }

        .category-sort-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }

        .category-sort-select {
          padding: 7px 12px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          background-color: #ffffff;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          cursor: pointer;
          outline: none;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
          max-width: 100%;
        }

        @media (max-width: 768px) {
          .category-toolbar-row {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            padding-bottom: 14px;
          }
          .category-toolbar-left {
            justify-content: space-between;
            align-items: flex-end;
            width: 100%;
            border-bottom: 1px solid #f1f5f9;
            padding-bottom: 10px;
          }
          .category-toolbar-title {
            padding: 0;
            margin-bottom: 0;
            border-bottom: none;
            font-size: 17px;
          }
          .category-toolbar-right {
            width: 100%;
            justify-content: space-between;
            gap: 10px;
          }
          .category-sort-wrap {
            flex: 1;
            min-width: 0;
          }
          .category-sort-select {
            flex: 1;
            min-width: 0;
            width: 100%;
            padding: 8px 10px;
            font-size: 12.5px;
          }
          .mobile-filter-trigger-btn {
            flex-shrink: 0;
            padding: 8px 14px !important;
          }
        }

        .products-grid-responsive {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 30px 24px;
        }

        @media (max-width: 1024px) {
          .products-grid-responsive {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px 16px;
          }
        }

        @media (max-width: 640px) {
          .products-grid-responsive {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px 10px;
          }
        }

        @media (max-width: 350px) {
          .products-grid-responsive {
            grid-template-columns: repeat(1, minmax(0, 1fr));
            gap: 14px;
          }
        }

        .product-card-responsive {
          display: flex;
          flex-direction: column;
          isolation: isolate;
          overflow: visible;
          border-radius: 14px;
          background-color: #e0e8ef;
          background-image:
            radial-gradient(ellipse 95% 80% at 50% 28%, #f4f7f9 0%, transparent 62%),
            radial-gradient(ellipse 70% 50% at 18% 12%, rgba(255, 255, 255, 0.55) 0%, transparent 55%),
            radial-gradient(ellipse 65% 45% at 85% 88%, rgba(196, 210, 222, 0.35) 0%, transparent 55%),
            linear-gradient(180deg, #eef3f6 0%, #e4ebf1 45%, #dce5ed 100%);
          border: 1px solid rgba(255, 255, 255, 0.7);
          padding: 22px 18px 18px;
          transition: all 0.35s ease;
          position: relative;
          cursor: pointer;
        }

        .product-card-responsive:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 36px rgba(18, 42, 62, 0.12);
        }

        .product-card-img-panel {
          position: relative;
          width: 100%;
          height: 310px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
          overflow: hidden;
          padding: 6px 4px 12px;
        }

        .product-card-img-panel img {
          mix-blend-mode: multiply;
        }

        @media (max-width: 1024px) {
          .product-card-img-panel {
            height: 270px;
          }
        }

        @media (max-width: 768px) {
          .product-card-responsive {
            padding: 12px 10px 12px;
            border-radius: 12px;
          }
          .product-card-img-panel {
            height: 165px;
            padding: 4px;
          }
        }

        @media (max-width: 350px) {
          .product-card-img-panel {
            height: 200px;
          }
        }

        .product-card-title {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 16px;
          font-weight: 600;
          line-height: 1.35;
          color: #1a1a1a;
          margin: 0 0 6px 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 44px;
        }

        @media (max-width: 768px) {
          .product-card-title {
            font-size: 13.5px;
            min-height: 36px;
          }
        }

        .product-card-finish-text {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 12px;
          font-weight: 500;
          color: #475569;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 6px;
        }

        .product-card-bottom-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px solid rgba(15, 23, 42, 0.08);
        }

        .product-card-price-group {
          display: flex;
          align-items: baseline;
          gap: 6px;
          flex-wrap: wrap;
          min-width: 0;
        }

        .product-card-price {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 19px;
          font-weight: 700;
          color: #111111;
          letter-spacing: -0.02em;
        }

        .product-card-mrp {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 12.5px;
          font-weight: 500;
          color: #64748b;
        }

        .product-card-off {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #059669;
          white-space: nowrap;
        }

        .product-card-quick-add {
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

        .product-card-quick-add:hover:not(.is-added) {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
          transform: scale(1.06);
        }

        .product-card-quick-add.is-added {
          background: #059669;
          border-color: #059669;
          color: #ffffff;
        }

        @media (max-width: 768px) {
          .product-card-finish-text {
            font-size: 11px;
            margin-bottom: 4px;
          }
          .product-card-bottom-row {
            margin-top: 8px;
            padding-top: 8px;
            gap: 6px;
          }
          .product-card-price-group {
            gap: 4px;
          }
          .product-card-price {
            font-size: 15px;
          }
          .product-card-mrp {
            font-size: 11px;
          }
          .product-card-off {
            font-size: 10px;
          }
          .product-card-quick-add {
            width: 30px;
            height: 30px;
          }
        }

        .filter-section-heading {
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 13.5px;
          font-weight: 800;
          letter-spacing: 0.05em;
          color: #0f172a;
          text-transform: uppercase;
          margin: 0 0 12px 0;
          line-height: 1.35;
        }

        .filter-count-badge {
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 2px 7px;
          font-size: 11.5px;
          font-weight: 700;
          color: #475569;
          background-color: #f8fafc;
          flex-shrink: 0;
        }

        .category-pill {
          display: inline-block;
          border: 1px solid #cbd5e1;
          border-radius: 999px;
          padding: 6px 14px;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          text-decoration: none;
          background-color: #ffffff;
          transition: all 0.15s ease;
          line-height: 1.3;
        }
        .category-pill:hover {
          background-color: #0f172a;
          color: #ffffff;
          border-color: #0f172a;
        }

        .price-dual-range-input {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 100%;
          pointer-events: none;
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          margin: 0;
          padding: 0;
          outline: none;
        }

        .price-dual-range-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          pointer-events: auto;
          width: 15px;
          height: 20px;
          background-color: #f8fafc;
          border: 1.5px solid #cbd5e1;
          border-radius: 4px;
          cursor: ew-resize;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
          transition: border-color 0.15s ease, background-color 0.15s ease;
        }

        .price-dual-range-input::-webkit-slider-thumb:hover {
          border-color: #94a3b8;
          background-color: #ffffff;
        }

        .price-dual-range-input::-webkit-slider-thumb:active {
          border-color: #64748b;
          background-color: #ffffff;
        }

        .price-dual-range-input::-moz-range-thumb {
          pointer-events: auto;
          width: 15px;
          height: 20px;
          background-color: #f8fafc;
          border: 1.5px solid #cbd5e1;
          border-radius: 4px;
          cursor: ew-resize;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
        }
      `}</style>

      {/* ── 1. Fullscreen / Hero Section ── */}
      <section data-header-theme="dark" className="category-hero-container">
        <Image
          src={heroImage}
          alt={displayTitle}
          fill
          priority
          unoptimized
          decoding="async"
          sizes="100vw"
          style={{
            objectFit: "cover",
            objectPosition: "center",
          }}
        />

        {/* Gradient shadow overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.25) 50%, transparent 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Hero Title */}
        <div
          style={{
            position: "absolute",
            bottom: searchQuery ? "4vh" : "8vh",
            left: 0,
            right: 0,
            textAlign: "center",
            zIndex: 2,
            padding: "0 16px",
          }}
        >
          {searchQuery && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(6px)", padding: "4px 14px", borderRadius: "999px", color: "#ffffff", fontSize: "12px", fontWeight: 700, marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              <Search size={13} /> Product Search Results
            </div>
          )}
          <h1
            style={{
              fontFamily: "'Manrope', system-ui, sans-serif",
              fontSize: searchQuery ? "clamp(24px, 3.5vw, 42px)" : "clamp(28px, 4.5vw, 56px)",
              fontWeight: 600,
              color: "#ffffff",
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            {displayTitle}
          </h1>
          {searchQuery && (
            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "14px", marginTop: "6px", fontFamily: "'Manrope', system-ui, sans-serif" }}>
              Found {displayedProducts.length} matching products
            </p>
          )}
        </div>
      </section>

      {/* ── 2. Content Section below Hero ── */}
      <section data-header-theme="light" className="category-content-container">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          style={{
            fontFamily: "'Manrope', system-ui, sans-serif",
            fontSize: "13px",
            color: "#64748B",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            overflowX: "auto",
            whiteSpace: "nowrap",
            paddingBottom: "4px",
          }}
        >
          <Link href="/" style={{ color: "#64748B", textDecoration: "none" }}>
            Home
          </Link>
          <span style={{ color: "#CBD5E1" }}>/</span>
          {searchQuery ? (
            <>
              <Link href="/faucets/all" style={{ color: "#64748B", textDecoration: "none" }}>
                Products
              </Link>
              <span style={{ color: "#CBD5E1" }}>/</span>
              <span style={{ color: "#0F172A", fontWeight: 600 }}>Search</span>
            </>
          ) : parentCategory ? (
            <>
              <Link href={`/${parentCategory.slug}`} style={{ color: "#64748B", textDecoration: "none" }}>
                {parentCategory.name}
              </Link>
              <span style={{ color: "#CBD5E1" }}>/</span>
              <span style={{ color: "#0F172A", fontWeight: 600 }}>{displayTitle}</span>
            </>
          ) : (
            <>
              <Link href="/faucets/all" style={{ color: "#64748B", textDecoration: "none" }}>
                Faucets
              </Link>
              <span style={{ color: "#CBD5E1" }}>/</span>
              <span style={{ color: "#0F172A", fontWeight: 600 }}>{displayTitle}</span>
            </>
          )}
        </nav>

        {/* Tab & Controls Bar */}
        <div className="category-toolbar-row">
          <div className="category-toolbar-left">
            <div style={{ display: "flex", alignItems: "baseline", gap: "12px", flexWrap: "wrap", minWidth: 0 }}>
              <span className="category-toolbar-title">
                {displayTitle}
              </span>
              <span
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                Showing {Math.min(visibleCount, displayedProducts.length)} of {displayedProducts.length}
              </span>
            </div>
          </div>

          <div className="category-toolbar-right">
            {/* Sort By Dropdown */}
            <div className="category-sort-wrap">
              <span
                style={{
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  color: "#64748b",
                  whiteSpace: "nowrap",
                }}
              >
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="category-sort-select"
              >
                <option value="recommended">Recommended (Grouped A-Z)</option>
                <option value="size_small_large">Size: Small to Large</option>
                <option value="size_large_small">Size: Large to Small</option>
                <option value="price_low_high">Price: Low to High</option>
                <option value="price_high_low">Price: High to Low</option>
                <option value="name_a_z">Name: A to Z</option>
                <option value="name_z_a">Name: Z to A</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>

            {/* Mobile Filter Trigger */}
            <button
              type="button"
              aria-label="Open product filters"
              onClick={() => setIsMobileFilterOpen(true)}
              className="mobile-filter-trigger-btn"
            >
              <SlidersHorizontal size={15} />
              <span>Filters</span>
              {hasActiveFilters && (
                <span
                  style={{
                    backgroundColor: "#0284c7",
                    color: "#ffffff",
                    borderRadius: "999px",
                    padding: "1px 6px",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Active Filter Badges / Chips */}
        {hasActiveFilters && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Active Filters:</span>
            {searchQuery && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#f1f5f9", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, color: "#0f172a" }}>
                Search: &quot;{searchQuery}&quot;
                <button type="button" onClick={() => router.push(`/faucets/${category}`)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#64748b" }}><X size={13} /></button>
              </span>
            )}
            {minPriceInput && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#e0f2fe", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, color: "#0369a1" }}>
                Min: ₹{minPriceInput}
                <button type="button" onClick={() => setMinPriceInput("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#0369a1" }}><X size={13} /></button>
              </span>
            )}
            {maxPriceInput && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#e0f2fe", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, color: "#0369a1" }}>
                Max: ₹{maxPriceInput}
                <button type="button" onClick={() => setMaxPriceInput("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#0369a1" }}><X size={13} /></button>
              </span>
            )}
            {selectedNames.map((n) => (
              <span key={n} style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#f1f5f9", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, color: "#0f172a" }}>
                {n}
                <button type="button" onClick={() => toggleNameFilter(n)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#64748b" }}><X size={13} /></button>
              </span>
            ))}
            {selectedColors.map((c) => (
              <span key={c} style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#f1f5f9", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, color: "#0f172a" }}>
                Color: {c}
                <button type="button" onClick={() => toggleColorFilter(c)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#64748b" }}><X size={13} /></button>
              </span>
            ))}
            {selectedSizes.map((s) => (
              <span key={s} style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#f1f5f9", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, color: "#0f172a" }}>
                Size: {s}
                <button type="button" onClick={() => toggleSizeFilter(s)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#64748b" }}><X size={13} /></button>
              </span>
            ))}
            {selectedCollections.map((col) => (
              <span key={col} style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#f1f5f9", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, color: "#0f172a" }}>
                Collection: {col}
                <button type="button" onClick={() => toggleCollectionFilter(col)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#64748b" }}><X size={13} /></button>
              </span>
            ))}
            <button
              onClick={clearAllFilters}
              style={{
                background: "none",
                border: "none",
                color: "#ef4444",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                padding: "2px 6px",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <RotateCcw size={12} /> Clear all
            </button>
          </div>
        )}

        {/* ── 3. Main Area: Sidebar (Desktop) + Product Grid ── */}
        <div style={{ display: "flex", gap: "32px", alignItems: "flex-start" }}>
          {/* Desktop Filter Sidebar */}
          <aside className="desktop-filter-sidebar">
            {renderFilterContent()}
          </aside>

          {/* Product Grid Area */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {isLoadingProducts ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "24px" }}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} style={{ height: "320px", borderRadius: "12px", background: "#f1f5f9", animation: "pulse 1.5s infinite" }} />
                ))}
              </div>
            ) : displayedProducts.length === 0 ? (
              <div
                style={{
                  padding: "64px 20px",
                  textAlign: "center",
                  backgroundColor: "#f8fafc",
                  borderRadius: "16px",
                  border: "1px dashed #cbd5e1",
                }}
              >
                <div style={{ width: "52px", height: "52px", borderRadius: "50%", backgroundColor: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "#64748b" }}>
                  <Search size={26} />
                </div>
                <h3
                  style={{
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "18px",
                    fontWeight: 800,
                    color: "#0f172a",
                    margin: "0 0 6px 0",
                  }}
                >
                  {searchQuery ? `No products matching "${searchQuery}"` : "No products found for the selected filters"}
                </h3>
                <p style={{ fontSize: "14px", color: "#64748b", maxWidth: "420px", margin: "0 auto 18px", lineHeight: 1.5 }}>
                  Try searching by SKU code, article number, or clear active price &amp; color filters.
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                  {hasActiveFilters && (
                    <button
                      onClick={clearAllFilters}
                      style={{
                        padding: "9px 20px",
                        backgroundColor: "#0f172a",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "13.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Reset Filters
                    </button>
                  )}
                  {searchQuery && (
                    <button
                      onClick={() => router.push(`/faucets/${category}`)}
                      style={{
                        padding: "9px 20px",
                        backgroundColor: "#ffffff",
                        color: "#0f172a",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "13.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="products-grid-responsive">
                  {visibleProducts.map((product, prodIdx) => {
                    const prodCode = String(product.code || product.skuCode || product.id || product.article || prodIdx);
                    const articleNo = product.article || product.code || product.skuCode || "";
                    const cleanSize = cleanCardMetaText(product.size);
                    const cleanColor = cleanCardMetaText(product.colorName);
                    const { sellingPrice, mrp, hasDiscount, discountPercent } =
                      resolveProductCardPricing(product);
                    const isAdded = Boolean(addedCartIds[prodCode]);
                    const productUrl = getProductPath(product, category);

                    return (
                      <article
                        key={product.id || prodCode}
                        className="product-card product-card-responsive group"
                        onMouseEnter={() => {
                          try {
                            router.prefetch(productUrl);
                          } catch (_) {}
                        }}
                        onTouchStart={() => {
                          try {
                            router.prefetch(productUrl);
                          } catch (_) {}
                        }}
                        onClick={(e) => {
                          const selection = typeof window !== "undefined" ? window.getSelection() : null;
                          if (selection && selection.toString().trim().length > 0) {
                            return;
                          }
                          const target = e.target as HTMLElement;
                          if (target.closest("button") || target.closest("a")) {
                            return;
                          }
                          router.push(productUrl);
                        }}
                      >
                        {/* Product Image Panel */}
                        <Link
                          href={productUrl}
                          className="product-card__image-panel product-card-img-panel"
                          style={{ textDecoration: "none", display: "flex", width: "100%", position: "relative" }}
                          onClick={(e) => {
                            const selection = typeof window !== "undefined" ? window.getSelection() : null;
                            if (selection && selection.toString().trim().length > 0) {
                              e.preventDefault();
                            }
                          }}
                        >
                          <img
                            src={product.image || "/api/media/website/catalogue/products/default/image.webp"}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            style={{
                              width: "100%",
                              height: "100%",
                              maxWidth: "96%",
                              maxHeight: "100%",
                              objectFit: "contain",
                              transform: "scale(1.14)",
                              transition: "transform 0.45s ease, opacity 0.3s ease",
                              userSelect: "none",
                              filter: "drop-shadow(0 16px 26px rgba(18, 38, 56, 0.16))",
                            }}
                            className="group-hover:scale-[1.20]"
                          />
                        </Link>

                        {/* Editorial Title + Colour + Specs + Price & Discount + Quick Add */}
                        <div
                          style={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            marginTop: "8px",
                            padding: "0 2px",
                            userSelect: "text",
                            WebkitUserSelect: "text",
                          }}
                        >
                          <div>
                            <h3
                              className="product-card-title"
                              style={{
                                userSelect: "text",
                                WebkitUserSelect: "text",
                                cursor: "text",
                              }}
                            >
                              <Link
                                href={productUrl}
                                draggable={false}
                                style={{
                                  color: "inherit",
                                  textDecoration: "none",
                                  userSelect: "text",
                                  WebkitUserSelect: "text",
                                  cursor: "text",
                                }}
                                onClick={(e) => {
                                  const selection = typeof window !== "undefined" ? window.getSelection() : null;
                                  if (selection && selection.toString().trim().length > 0) {
                                    e.preventDefault();
                                  }
                                }}
                              >
                                {product.name}
                              </Link>
                            </h3>

                            {cleanColor && (
                              <div
                                className="product-card-finish-text"
                                title={cleanColor}
                                style={{ cursor: "text" }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {cleanColor}
                              </div>
                            )}

                            {/* Size & Article Number info row */}
                            {(articleNo || cleanSize) && (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  flexWrap: "wrap",
                                  gap: "6px",
                                  marginTop: "2px",
                                  fontFamily: "'Manrope', system-ui, sans-serif",
                                  fontSize: "11.5px",
                                  lineHeight: 1.2,
                                  userSelect: "text",
                                  WebkitUserSelect: "text",
                                }}
                              >
                                {articleNo ? (
                                  <span
                                    style={{
                                      color: "#334155",
                                      fontWeight: 500,
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "3px",
                                      userSelect: "text",
                                      WebkitUserSelect: "text",
                                      cursor: "text",
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span
                                      style={{
                                        color: "#64748b",
                                        fontSize: "10px",
                                        letterSpacing: "0.04em",
                                        fontWeight: 600,
                                        userSelect: "text",
                                        WebkitUserSelect: "text",
                                        cursor: "text",
                                      }}
                                    >
                                      ART:
                                    </span>
                                    <strong
                                      style={{
                                        fontWeight: 600,
                                        color: "#111111",
                                        userSelect: "text",
                                        WebkitUserSelect: "text",
                                        cursor: "text",
                                      }}
                                    >
                                      {articleNo}
                                    </strong>
                                  </span>
                                ) : (
                                  <span />
                                )}

                                {cleanSize && (
                                  <span
                                    style={{
                                      color: "#334155",
                                      fontWeight: 600,
                                      fontSize: "10.5px",
                                      backgroundColor: "rgba(15, 23, 42, 0.06)",
                                      padding: "2px 7px",
                                      borderRadius: "4px",
                                      whiteSpace: "nowrap",
                                      userSelect: "text",
                                      WebkitUserSelect: "text",
                                      cursor: "text",
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    Size: {cleanSize}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div
                            className="product-card-bottom-row"
                            style={{
                              userSelect: "text",
                              WebkitUserSelect: "text",
                            }}
                          >
                            <div
                              className="product-card-price-group"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span
                                className="product-card-price"
                                style={{
                                  userSelect: "text",
                                  WebkitUserSelect: "text",
                                  cursor: "text",
                                }}
                              >
                                ₹{sellingPrice.toLocaleString("en-IN")}
                              </span>
                              {hasDiscount && (
                                <>
                                  <del className="product-card-mrp">
                                    ₹{mrp.toLocaleString("en-IN")}
                                  </del>
                                  <span className="product-card-off">
                                    {discountPercent}% OFF
                                  </span>
                                </>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => handleQuickAddToCart(e, product)}
                              className={`product-card-quick-add ${isAdded ? "is-added" : ""}`}
                              aria-label={isAdded ? `${product.name} added to cart` : `Add ${product.name} to cart`}
                              title={isAdded ? "Added to cart" : "Add to cart"}
                            >
                              {isAdded ? (
                                <Check size={16} strokeWidth={2.4} />
                              ) : (
                                <ShoppingBag size={16} strokeWidth={1.9} />
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Infinite Scroll Trigger & Automatic Loading Indicator */}
                {hasMoreProducts && (
                  <div
                    ref={scrollTriggerRef}
                    style={{
                      padding: "40px 0 60px",
                      textAlign: "center",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 24px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "9999px",
                        color: "#475569",
                        fontSize: "13px",
                        fontWeight: 600,
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                      }}
                    >
                      <Loader2 size={18} className="animate-spin text-sky-600" />
                      <span>Loading more products... ({displayedProducts.length - visibleCount} remaining)</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── 4. Mobile Slide-up Filter Modal / Drawer ── */}
      {isMobileFilterOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
          }}
        >
          {/* Backdrop overlay */}
          <div
            onClick={() => setIsMobileFilterOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0, 0, 0, 0.55)",
              backdropFilter: "blur(2px)",
              transition: "opacity 0.25s ease",
            }}
          />

          {/* Drawer container */}
          <div
            style={{
              position: "relative",
              zIndex: 10000,
              backgroundColor: "#ffffff",
              borderTopLeftRadius: "20px",
              borderTopRightRadius: "20px",
              maxHeight: "88vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 -10px 30px rgba(0, 0, 0, 0.2)",
              animation: "slideUp 0.3s ease-out",
            }}
          >
            {/* Drawer Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 20px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h3
                  style={{
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "16px",
                    fontWeight: 800,
                    color: "#111111",
                    margin: 0,
                  }}
                >
                  Filters
                </h3>
                {hasActiveFilters && (
                  <span
                    style={{
                      backgroundColor: "#0284c7",
                      color: "#ffffff",
                      borderRadius: "999px",
                      padding: "1px 7px",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    {activeFilterCount}
                  </span>
                )}
              </div>

              <button
                onClick={() => setIsMobileFilterOpen(false)}
                style={{
                  background: "#f3f4f6",
                  border: "none",
                  borderRadius: "50%",
                  width: "32px",
                  height: "32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#374151",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "18px 20px 24px",
              }}
            >
              {renderFilterContent()}
            </div>

            {/* Drawer Footer Actions */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                padding: "14px 20px",
                borderTop: "1px solid #e5e7eb",
                backgroundColor: "#ffffff",
              }}
            >
              <button
                onClick={clearAllFilters}
                style={{
                  flex: 1,
                  padding: "12px 16px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  backgroundColor: "#ffffff",
                  color: "#111111",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Clear All
              </button>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                style={{
                  flex: 2,
                  padding: "12px 16px",
                  border: "none",
                  borderRadius: "8px",
                  backgroundColor: "#111111",
                  color: "#ffffff",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Apply ({displayedProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}

      <FooterSection />
    </main>
  );
}
