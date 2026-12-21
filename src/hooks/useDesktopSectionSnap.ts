"use client";

import { useCallback, useEffect, useRef } from "react";

interface UseDesktopSectionSnapOptions {
  /** Refs for snap sections 1..4 in top-to-bottom order */
  snapRefs: Array<React.RefObject<HTMLElement | null>>;
  /** Ref for the first free-scroll section immediately after Section 4 */
  freeStartRef: React.RefObject<HTMLElement | null>;
  /** Animation duration in ms (default: 720ms) */
  durationMs?: number;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function isDesktopSnapEligible(): boolean {
  if (typeof window === "undefined") return false;
  if (window.innerWidth < 1025) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  // Require a fine pointer (mouse/trackpad) so tablets in landscape keep natural touch scroll
  if (!window.matchMedia("(pointer: fine)").matches) return false;
  return true;
}

function isInsideScrollableOverlay(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (
    document.body.style.overflow === "hidden" ||
    document.documentElement.style.overflow === "hidden"
  ) {
    return true;
  }

  let el: HTMLElement | null = target;
  while (el && el !== document.body && el !== document.documentElement) {
    if (
      el.hasAttribute("data-snap-ignore") ||
      el.getAttribute("role") === "dialog" ||
      el.tagName === "HEADER"
    ) {
      return true;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight + 2
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function useDesktopSectionSnap({
  snapRefs,
  freeStartRef,
  durationMs = 720,
}: UseDesktopSectionSnapOptions) {
  const isAnimatingRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const snapRefsRef = useRef(snapRefs);
  const freeStartRefLatest = useRef(freeStartRef);

  snapRefsRef.current = snapRefs;
  freeStartRefLatest.current = freeStartRef;

  const getActiveTops = useCallback((): number[] => {
    const tops: number[] = [];
    for (const ref of snapRefsRef.current) {
      const el = ref.current;
      if (el && el.offsetHeight > 40) {
        const rectTop = Math.round(el.getBoundingClientRect().top + window.scrollY);
        tops.push(Math.max(0, rectTop));
      }
    }
    return tops;
  }, []);

  const getFreeZoneTop = useCallback((): number | null => {
    const el = freeStartRefLatest.current.current;
    if (!el || el.offsetHeight <= 0) return null;
    return Math.round(el.getBoundingClientRect().top + window.scrollY);
  }, []);

  const animateScrollTo = useCallback(
    (targetY: number) => {
      if (typeof window === "undefined") return;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      const startY = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const clampedTarget = Math.min(Math.max(0, Math.round(targetY)), maxScroll);
      const distance = clampedTarget - startY;

      if (Math.abs(distance) < 2) {
        window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior });
        isAnimatingRef.current = false;
        return;
      }

      isAnimatingRef.current = true;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = easeInOutCubic(progress);
        const nextY = startY + distance * eased;

        window.scrollTo({ top: nextY, behavior: "instant" as ScrollBehavior });

        if (progress < 1) {
          rafIdRef.current = requestAnimationFrame(step);
        } else {
          window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior });
          rafIdRef.current = null;
          isAnimatingRef.current = false;
          // Short post-arrival cooldown absorbs residual Mac/precision trackpad inertia
          cooldownUntilRef.current = performance.now() + 260;
        }
      };

      rafIdRef.current = requestAnimationFrame(step);
    },
    [durationMs]
  );

  const scrollToSnapIndex = useCallback(
    (index: number) => {
      const tops = getActiveTops();
      if (tops.length === 0) return;
      const safeIdx = Math.min(Math.max(0, index), tops.length - 1);
      if (isDesktopSnapEligible()) {
        animateScrollTo(tops[safeIdx]);
      } else {
        window.scrollTo({ top: tops[safeIdx], behavior: "smooth" });
      }
    },
    [animateScrollTo, getActiveTops]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleWheel = (e: WheelEvent) => {
      if (!isDesktopSnapEligible()) return;
      if (e.ctrlKey || e.metaKey) return;
      // Do not interfere with horizontal trackpad swipes (e.g. Best Seller / Categories sliders)
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (isInsideScrollableOverlay(e.target)) return;

      const tops = getActiveTops();
      if (tops.length < 2) return;

      const lastSnapTop = tops[tops.length - 1];
      const freeTop = getFreeZoneTop();
      const scrollY = window.scrollY;
      const now = performance.now();

      // Always absorb residual wheel events during an active snap animation
      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }

      // Free-scroll zone: everything below Section 4 (Section 5 WhyBuy, Reels, Blogs, Footer)
      const boundary = freeTop !== null ? freeTop : lastSnapTop + window.innerHeight;

      if (scrollY > lastSnapTop + 30) {
        // Scrolling DOWN in free-scroll zone -> completely normal scrolling
        if (e.deltaY > 0) return;

        // Scrolling UP in free-scroll zone:
        // If user is well below Section 5's top, let normal scrolling bring them up naturally.
        // Once they reach near the top of Section 5 (or inside the seam above it), snap smoothly onto Section 4.
        if (scrollY <= boundary + 48) {
          if (now < cooldownUntilRef.current) {
            e.preventDefault();
            return;
          }
          if (Math.abs(e.deltaY) < 10) return;
          e.preventDefault();
          animateScrollTo(lastSnapTop);
        }
        return;
      }

      // Inside Sections 1..4: enforce crisp 1-scroll-per-section snap
      if (now < cooldownUntilRef.current) {
        e.preventDefault();
        return;
      }

      // Ignore tiny jitter deltas
      if (Math.abs(e.deltaY) < 10) {
        e.preventDefault();
        return;
      }

      // Find current closest snap section index
      let currentIdx = 0;
      let minDist = Infinity;
      for (let i = 0; i < tops.length; i++) {
        const dist = Math.abs(scrollY - tops[i]);
        if (dist < minDist) {
          minDist = dist;
          currentIdx = i;
        }
      }

      if (e.deltaY > 0) {
        // Scrolling DOWN
        if (currentIdx < tops.length - 1) {
          e.preventDefault();
          animateScrollTo(tops[currentIdx + 1]);
        } else if (freeTop !== null) {
          // On Section 4 -> smoothly enter Section 5 (free-scroll starts here)
          e.preventDefault();
          animateScrollTo(freeTop);
        }
      } else {
        // Scrolling UP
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
      if (isInsideScrollableOverlay(target)) return;

      const isDown = e.key === "ArrowDown" || e.key === "PageDown";
      const isUp = e.key === "ArrowUp" || e.key === "PageUp";
      if (!isDown && !isUp) return;

      const tops = getActiveTops();
      if (tops.length < 2) return;
      const lastSnapTop = tops[tops.length - 1];
      const freeTop = getFreeZoneTop();
      const scrollY = window.scrollY;

      // Only intercept keyboard navigation inside Sections 1..4
      if (scrollY > lastSnapTop + 30) {
        if (isUp && freeTop !== null && scrollY <= freeTop + 40) {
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

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [animateScrollTo, getActiveTops, getFreeZoneTop]);

  return { scrollToSnapIndex };
}
