"use client";

import { useCallback, useEffect, useRef } from "react";

interface UseDesktopSectionSnapOptions {
  /** Refs for snap sections in top-to-bottom order */
  snapRefs: Array<React.RefObject<HTMLElement | null>>;
  /** Ref for the first free-scroll section immediately after the last snap section */
  freeStartRef: React.RefObject<HTMLElement | null>;
  /** Animation duration in ms (default: 560ms for snappy 120Hz MacBook ProMotion feel) */
  durationMs?: number;
}

// Crisp easeOutQuart: responds immediately on frame 1 (zero sluggish start on trackpads)
function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function isDesktopSnapEligible(): boolean {
  if (typeof window === "undefined") return false;
  if (window.innerWidth < 1025) return false;
  if (window.innerWidth <= window.innerHeight) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (!window.matchMedia("(pointer: fine)").matches) return false;
  return true;
}

// Fast DOM-attribute-only overlay check (ZERO getComputedStyle layout reflows on 120Hz wheel ticks)
function isInsideInteractiveOverlay(target: EventTarget | null): boolean {
  if (
    document.body.style.overflow === "hidden" ||
    document.documentElement.style.overflow === "hidden"
  ) {
    return true;
  }
  if (!(target instanceof HTMLElement)) return false;

  let el: HTMLElement | null = target;
  let depth = 0;
  while (el && el !== document.body && el !== document.documentElement && depth < 14) {
    if (
      el.hasAttribute("data-snap-ignore") ||
      el.getAttribute("role") === "dialog" ||
      el.tagName === "HEADER" ||
      el.classList.contains("rn-mega-menu")
    ) {
      return true;
    }
    el = el.parentElement;
    depth++;
  }
  return false;
}

export function useDesktopSectionSnap({
  snapRefs,
  freeStartRef,
  durationMs = 560,
}: UseDesktopSectionSnapOptions) {
  const isAnimatingRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const snapRefsRef = useRef(snapRefs);
  const freeStartRefLatest = useRef(freeStartRef);

  // Cached section positions to guarantee ZERO getBoundingClientRect() reflows during wheel events
  const cachedTopsRef = useRef<number[]>([]);
  const cachedFreeTopRef = useRef<number | null>(null);
  const maxScrollRef = useRef<number>(0);

  // MacBook Magic Trackpad momentum / inertia state machine
  const isInInertiaRef = useRef(false);
  const lastWheelTimeRef = useRef(0);
  const prevAbsDeltaRef = useRef(0);
  const lastDirRef = useRef(0);
  const cooldownUntilRef = useRef(0);

  snapRefsRef.current = snapRefs;
  freeStartRefLatest.current = freeStartRef;

  const measurePositions = useCallback(() => {
    if (typeof window === "undefined") return;
    const scrollY = window.scrollY;
    const tops: number[] = [];
    for (const ref of snapRefsRef.current) {
      const el = ref.current;
      if (el && el.offsetHeight > 40) {
        tops.push(Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY)));
      }
    }
    cachedTopsRef.current = tops;

    const freeEl = freeStartRefLatest.current.current;
    cachedFreeTopRef.current =
      freeEl && freeEl.offsetHeight > 0
        ? Math.max(0, Math.round(freeEl.getBoundingClientRect().top + scrollY))
        : null;

    maxScrollRef.current = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
  }, []);

  const animateScrollTo = useCallback(
    (targetY: number) => {
      if (typeof window === "undefined") return;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      const startY = window.scrollY;
      const maxScroll =
        maxScrollRef.current ||
        Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const clampedTarget = Math.min(Math.max(0, Math.round(targetY)), maxScroll);
      const distance = clampedTarget - startY;

      if (Math.abs(distance) < 2) {
        window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior });
        isAnimatingRef.current = false;
        return;
      }

      isAnimatingRef.current = true;
      isInInertiaRef.current = true;
      // Temporarily disable CSS scroll-behavior: smooth so macOS Safari never fights rAF snap frames
      const prevScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = easeOutQuart(progress);
        const nextY = startY + distance * eased;

        window.scrollTo({ top: nextY, behavior: "instant" as ScrollBehavior });

        if (progress < 1) {
          rafIdRef.current = requestAnimationFrame(step);
        } else {
          window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior });
          document.documentElement.style.scrollBehavior = prevScrollBehavior;
          rafIdRef.current = null;
          isAnimatingRef.current = false;
          // Minimum cooldown; trailing macOS trackpad inertia is filtered dynamically below
          cooldownUntilRef.current = performance.now() + 180;
        }
      };

      rafIdRef.current = requestAnimationFrame(step);
    },
    [durationMs]
  );

  const scrollToSnapIndex = useCallback(
    (index: number) => {
      if (cachedTopsRef.current.length === 0) measurePositions();
      const tops = cachedTopsRef.current;
      if (tops.length === 0) return;
      const safeIdx = Math.min(Math.max(0, index), tops.length - 1);
      if (isDesktopSnapEligible()) {
        animateScrollTo(tops[safeIdx]);
      } else {
        window.scrollTo({ top: tops[safeIdx], behavior: "smooth" });
      }
    },
    [animateScrollTo, measurePositions]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    let measureTimer: number | null = null;
    const scheduleMeasure = () => {
      if (measureTimer !== null) window.clearTimeout(measureTimer);
      measureTimer = window.setTimeout(() => {
        measureTimer = null;
        measurePositions();
      }, 120);
    };

    // Initial measurements (immediate + after dynamic/lazy below-fold hydration settles)
    measurePositions();
    const settleTimer1 = window.setTimeout(measurePositions, 500);
    const settleTimer2 = window.setTimeout(measurePositions, 1600);

    let ro: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(document.body);
    }

    const handleWheel = (e: WheelEvent) => {
      if (!isDesktopSnapEligible()) return;
      if (e.ctrlKey || e.metaKey) return;

      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      // Allow horizontal trackpad swipes (Best Seller / Categories / Reels carousels) untouched
      if (absX > absY) return;

      const now = performance.now();
      const timeSinceLast = now - lastWheelTimeRef.current;
      const dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
      const prevAbs = prevAbsDeltaRef.current;
      const prevDir = lastDirRef.current;

      lastWheelTimeRef.current = now;
      prevAbsDeltaRef.current = absY;
      if (dir !== 0) lastDirRef.current = dir;

      // Fast path while animating: absorb every incoming trackpad/wheel tick with zero DOM reads
      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }

      if (isInsideInteractiveOverlay(e.target)) return;

      if (cachedTopsRef.current.length === 0) measurePositions();
      const tops = cachedTopsRef.current;
      if (tops.length < 2) return;

      const lastSnapTop = tops[tops.length - 1];
      const freeTop = cachedFreeTopRef.current;
      const scrollY = window.scrollY;
      const boundary = freeTop !== null ? freeTop : lastSnapTop + window.innerHeight;

      // Free-scroll zone below the last snap section (RN Support, Blogs, Footer)
      if (scrollY > lastSnapTop + 30) {
        if (dir > 0) {
          isInInertiaRef.current = false;
          return;
        }
        // Scrolling UP near the top boundary of the free-scroll zone -> glide back cleanly into snap zone
        if (scrollY <= boundary + 52) {
          if (now < cooldownUntilRef.current) {
            e.preventDefault();
            return;
          }
          if (isInInertiaRef.current) {
            const isNewGesture =
              timeSinceLast > 130 ||
              (dir !== 0 && dir !== prevDir) ||
              (absY > prevAbs * 1.65 && absY > 24);
            if (!isNewGesture) {
              e.preventDefault();
              return;
            }
            isInInertiaRef.current = false;
          }
          if (absY < 8) return;
          e.preventDefault();
          animateScrollTo(lastSnapTop);
        } else {
          isInInertiaRef.current = false;
        }
        return;
      }

      // Inside Snap Zone (Sections 1..N):
      // MacBook Magic Trackpad inertia filter — absorb decaying tail events so 1 flick NEVER skips 2 sections
      if (now < cooldownUntilRef.current) {
        e.preventDefault();
        return;
      }

      if (isInInertiaRef.current) {
        const isNewGesture =
          timeSinceLast > 130 ||
          (dir !== 0 && dir !== prevDir) ||
          (absY > prevAbs * 1.65 && absY > 24);
        if (!isNewGesture) {
          e.preventDefault();
          return;
        }
        isInInertiaRef.current = false;
      }

      // Filter micro touch jitter on trackpads
      if (absY < 8) {
        e.preventDefault();
        return;
      }

      // Nearest current snap section
      let currentIdx = 0;
      let minDist = Infinity;
      for (let i = 0; i < tops.length; i++) {
        const dist = Math.abs(scrollY - tops[i]);
        if (dist < minDist) {
          minDist = dist;
          currentIdx = i;
        }
      }

      if (dir > 0) {
        if (currentIdx < tops.length - 1) {
          e.preventDefault();
          animateScrollTo(tops[currentIdx + 1]);
        } else if (freeTop !== null) {
          e.preventDefault();
          animateScrollTo(freeTop);
        }
      } else if (dir < 0) {
        if (currentIdx > 0) {
          e.preventDefault();
          animateScrollTo(tops[currentIdx - 1]);
        } else if (scrollY > 4) {
          e.preventDefault();
          animateScrollTo(tops[0]);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isDesktopSnapEligible()) return;
      if (isAnimatingRef.current) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (isInsideInteractiveOverlay(target)) return;

      const isDown = e.key === "ArrowDown" || e.key === "PageDown";
      const isUp = e.key === "ArrowUp" || e.key === "PageUp";
      if (!isDown && !isUp) return;

      if (cachedTopsRef.current.length === 0) measurePositions();
      const tops = cachedTopsRef.current;
      if (tops.length < 2) return;

      const lastSnapTop = tops[tops.length - 1];
      const freeTop = cachedFreeTopRef.current;
      const scrollY = window.scrollY;

      if (scrollY > lastSnapTop + 30) {
        if (isUp && freeTop !== null && scrollY <= freeTop + 44) {
          e.preventDefault();
          animateScrollTo(lastSnapTop);
        }
        return;
      }

      let currentIdx = 0;
      let minDist = Infinity;
      for (let i = 0; i < tops.length; i++) {
        const dist = Math.abs(scrollY - tops[i]);
        if (dist < minDist) {
          minDist = dist;
          currentIdx = i;
        }
      }

      if (isDown) {
        if (currentIdx < tops.length - 1) {
          e.preventDefault();
          animateScrollTo(tops[currentIdx + 1]);
        } else if (freeTop !== null) {
          e.preventDefault();
          animateScrollTo(freeTop);
        }
      } else if (isUp && currentIdx > 0) {
        e.preventDefault();
        animateScrollTo(tops[currentIdx - 1]);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    window.addEventListener("load", measurePositions, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("load", measurePositions);
      if (ro) ro.disconnect();
      if (measureTimer !== null) window.clearTimeout(measureTimer);
      window.clearTimeout(settleTimer1);
      window.clearTimeout(settleTimer2);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        document.documentElement.style.scrollBehavior = "";
      }
    };
  }, [animateScrollTo, measurePositions]);

  return { scrollToSnapIndex };
}
