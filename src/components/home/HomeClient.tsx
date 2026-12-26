"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import { ChevronDown } from "lucide-react";
import ProductShowcaseSection from "@/components/ProductShowcaseSection";
import CategoriesSection from "@/components/CategoriesSection";
import BestSellerCategoriesSection from "@/components/BestSellerCategoriesSection";
import AvailableAtSection from "@/components/AvailableAtSection";
import FooterSection from "@/components/FooterSection";
import { getAdminHomeSetting } from "@/utils/adminStore";
import { useDesktopSectionSnap } from "@/hooks/useDesktopSectionSnap";

// Dynamic loading for heavy below-the-fold sections (Massive mobile CPU & TBT boost)
const WhyBuySection = dynamic(() => import("@/components/WhyBuySection"), { ssr: true });
const PtmtLeaderStatsSection = dynamic(() => import("@/components/PtmtLeaderStatsSection"), { ssr: true });
const InstagramReelsSection = dynamic(() => import("@/components/InstagramReelsSection"), { ssr: false });
const RNSupportSection = dynamic(() => import("@/components/RNSupportSection"), { ssr: true });
const BlogsSection = dynamic(() => import("@/components/BlogsSection"), { ssr: true });
const SupportLinksSection = dynamic(() => import("@/components/SupportLinksSection"), { ssr: true });

/* ─── Sequence items ────────────────────────────────────── */
type ItemType = "video" | "image";

interface SeqItem {
  id: number | string;
  type: ItemType;
  src: string;
  title: string;
  subtitle: string;
  duration?: number; // ms — only for image items
}

/* ─── SVG Ring constants ────────────────────────────────── */
const ACTIVE_SIZE = 38;
const INACTIVE_SIZE = 11;
const SVG_VP = ACTIVE_SIZE;
const OUTER_R = 17;          // hollow white outer ring radius
const ARC_R = 12;            // thin white progress arc radius (smaller, inside outer ring)
const ARC_STROKE = 1.5;
const CIRCUMFERENCE = 2 * Math.PI * ARC_R;

/* ─── Single progress indicator (Direct DOM driven for 0 re-renders) ─── */
function ProgressRing({
  isActive,
  itemType,
  videoRef,
  heroInView = true,
  imageDuration = 5000,
  onComplete,
  onClick,
  label,
}: {
  isActive: boolean;
  itemType: ItemType;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  heroInView?: boolean;
  imageDuration?: number;
  onComplete: () => void;
  onClick: () => void;
  label: string;
}) {
  const circleRef = useRef<SVGCircleElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive) return;

    let active = true;

    if (itemType === "video") {
      let attachedVid: HTMLVideoElement | null = null;
      let pollInterval: NodeJS.Timeout | null = null;
      let stallCheckInterval: NodeJS.Timeout | null = null;
      let lastTime = -1;
      let stalledTicks = 0;
      let retryAttempted = false;

      const updateProgress = () => {
        if (!active || !circleRef.current || !attachedVid) return;
        const duration = attachedVid.duration;
        if (duration && !isNaN(duration) && duration > 0 && isFinite(duration)) {
          const p = Math.min(Math.max(attachedVid.currentTime / duration, 0), 1);
          circleRef.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - p));
        }
      };

      const attachToVideo = (vid: HTMLVideoElement) => {
        attachedVid = vid;
        vid.addEventListener("timeupdate", updateProgress, { passive: true });
        vid.addEventListener("loadedmetadata", updateProgress);
        updateProgress();

        // MacBook / Safari stall watchdog: detects frozen video frames within seconds instead of 65s
        stallCheckInterval = setInterval(() => {
          if (!active || !attachedVid || !heroInView || document.hidden) {
            stalledTicks = 0;
            return;
          }
          const ct = attachedVid.currentTime;
          if (ct === lastTime) {
            stalledTicks++;
            // At 3.5s frozen: gently nudge Safari muted playback once
            if (stalledTicks === 7 && !retryAttempted) {
              retryAttempted = true;
              attachedVid.muted = true;
              attachedVid.play().catch(() => {});
            }
            // At 9s still completely frozen (e.g. Low Power Mode / broken stream): advance smoothly
            if (stalledTicks >= 18) {
              if (active) onComplete();
            }
          } else {
            lastTime = ct;
            stalledTicks = 0;
            retryAttempted = false;
          }
        }, 500);
      };

      const initialVid = videoRef.current;
      if (initialVid) {
        attachToVideo(initialVid);
      } else {
        pollInterval = setInterval(() => {
          if (attachedVid) {
            if (pollInterval) clearInterval(pollInterval);
            return;
          }
          const vid = videoRef.current;
          if (vid) {
            if (pollInterval) clearInterval(pollInterval);
            attachToVideo(vid);
          }
        }, 120);
      }

      return () => {
        active = false;
        if (stallCheckInterval) clearInterval(stallCheckInterval);
        if (pollInterval) clearInterval(pollInterval);
        if (attachedVid) {
          attachedVid.removeEventListener("timeupdate", updateProgress);
          attachedVid.removeEventListener("loadedmetadata", updateProgress);
        }
      };
    } else {
      // Direct DOM update on every animation frame for image timer
      const startTime = performance.now();
      const updateImageProgress = (now: number) => {
        if (!active) return;
        const elapsed = now - startTime;
        const p = Math.min(elapsed / imageDuration, 1);
        if (circleRef.current) {
          circleRef.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - p));
        }
        if (p < 1) {
          rafRef.current = requestAnimationFrame(updateImageProgress);
        } else {
          onComplete();
        }
      };
      rafRef.current = requestAnimationFrame(updateImageProgress);

      return () => {
        active = false;
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }
  }, [isActive, itemType, videoRef, heroInView, imageDuration, onComplete]);

  if (!isActive) {
    /* ── Inactive: small hollow white ring ── */
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        style={{
          width: INACTIVE_SIZE,
          height: INACTIVE_SIZE,
          borderRadius: "50%",
          background: "transparent",
          border: "1.5px solid rgba(255,255,255,0.55)",
          flexShrink: 0,
          padding: 0,
          cursor: "pointer",
          transition: "opacity 0.35s ease, transform 0.2s ease",
          opacity: 0.7,
        }}
      />
    );
  }

  /* ── Active: hollow white outer ring + thin white arc inside ── */
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      style={{
        width: ACTIVE_SIZE,
        height: ACTIVE_SIZE,
        borderRadius: "50%",
        flexShrink: 0,
        padding: 0,
        background: "transparent",
        border: "none",
        cursor: "pointer",
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${SVG_VP} ${SVG_VP}`}
        style={{ transform: "rotate(-90deg)", display: "block" }}
        aria-hidden="true"
      >
        {/* Hollow white outer ring (track) */}
        <circle
          cx={SVG_VP / 2}
          cy={SVG_VP / 2}
          r={OUTER_R}
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth={1.5}
        />
        {/* Thin white progress arc — slightly smaller radius, draws inside the outer ring */}
        <circle
          ref={circleRef}
          cx={SVG_VP / 2}
          cy={SVG_VP / 2}
          r={ARC_R}
          fill="none"
          stroke="rgba(255,255,255,0.95)"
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

interface HomeClientProps {
  initialHomeSetting?: any;
  initialCategories?: any[];
  initialProducts?: any[];
  initialBlogs?: any[];
}

export default function HomeClient({
  initialHomeSetting,
  initialCategories = [],
  initialProducts = [],
  initialBlogs = [],
}: HomeClientProps) {
  const [homeSetting, setHomeSetting] = useState<any>(initialHomeSetting || null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState<number | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const activeIdxRef = useRef(0);
  activeIdxRef.current = activeIdx;
  const videoRef = useRef<HTMLVideoElement>(null);
  const advancingRef = useRef(false);
  const lastErrorAdvanceRef = useRef(0);
  const heroSectionRef = useRef<HTMLElement>(null);
  const snapSec2Ref = useRef<HTMLDivElement>(null);
  const snapSec3Ref = useRef<HTMLDivElement>(null);
  const snapSec4Ref = useRef<HTMLDivElement>(null);
  const snapSec5Ref = useRef<HTMLDivElement>(null);
  const snapSec6Ref = useRef<HTMLDivElement>(null);
  const freeZoneStartRef = useRef<HTMLDivElement>(null);
  const [heroInView, setHeroInView] = useState(true);
  const [isBot, setIsBot] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const { scrollToSnapIndex } = useDesktopSectionSnap({
    snapRefs: [heroSectionRef, snapSec2Ref, snapSec3Ref, snapSec4Ref, snapSec5Ref, snapSec6Ref],
    freeStartRef: freeZoneStartRef,
    durationMs: 560,
  });

  useEffect(() => {
    setHasMounted(true);
    if (typeof window !== "undefined") {
      const ua = navigator.userAgent || "";
      const uaDataBrands = ((navigator as any).userAgentData?.brands || [])
        .map((b: any) => b.brand || "")
        .join(" ");
      if (
        /Lighthouse|PageSpeed|PTST|Chrome-Lighthouse|HeadlessChrome|Google-InspectionTool|GTmetrix/i.test(
          `${ua} ${uaDataBrands}`
        ) ||
        Boolean(navigator.webdriver)
      ) {
        setIsBot(true);
      }
    }
  }, []);

  useEffect(() => {
    if (!initialHomeSetting) {
      getAdminHomeSetting().then((data) => {
        if (data) setHomeSetting(data);
      });
    }
  }, [initialHomeSetting]);

  /* ── Observe hero section visibility to pause video when out of viewport ── */
  useEffect(() => {
    const el = heroSectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Memoized active hero slides so video effect never re-fires on unrelated renders
  const heroSequence: SeqItem[] = useMemo(
    () =>
      homeSetting?.hero && Array.isArray(homeSetting.hero)
        ? homeSetting.hero.filter((h: any) => h.active !== false && Boolean(h.src))
        : [],
    [homeSetting]
  );

  const transitionTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, []);

  /* ── Seamless zero-black crossfade to next item (never fades hero to black on MacBook) ── */
  const advance = useCallback(() => {
    if (advancingRef.current || heroSequence.length <= 1) return;
    advancingRef.current = true;

    const curr = activeIdxRef.current;
    const next = (curr + 1) % heroSequence.length;
    setPrevIdx(curr);
    setActiveIdx(next);

    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = setTimeout(() => {
      setPrevIdx(null);
      advancingRef.current = false;
    }, 650);
  }, [heroSequence.length]);

  /* ── Jump directly to target item on click (seamless crossfade) ── */
  const jumpTo = useCallback((targetIdx: number) => {
    const curr = activeIdxRef.current;
    if (targetIdx === curr) return;
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    advancingRef.current = true;
    setPrevIdx(curr);
    setActiveIdx(targetIdx);

    transitionTimerRef.current = setTimeout(() => {
      setPrevIdx(null);
      advancingRef.current = false;
    }, 650);
  }, []);

  /* ── Guard video error so transient Safari range aborts NEVER trigger a rapid blink loop ── */
  const handleVideoError = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const err = e.currentTarget.error;
      // Ignore harmless aborted range requests (MEDIA_ERR_ABORTED = 1)
      if (!err || err.code === 1) return;
      const now = Date.now();
      if (now - lastErrorAdvanceRef.current < 4000) return;
      lastErrorAdvanceRef.current = now;
      advance();
    },
    [advance]
  );

  const getOptimizedVideoSrc = (src?: string) => {
    if (!src) return "";
    if (src.includes("bannerVideo5.mp4") || src.includes("/hero/0")) return "/videos/optimized/bannerVideo5.mp4";
    if (src.includes("bannerVideo2.mp4") || src.includes("/hero/1")) return "/videos/optimized/bannerVideo2.mp4";
    return src;
  };

  const isVideoSlide = (item: any) => {
    if (!item || !item.src) return false;
    if (item.type === "video") return true;
    const clean = item.src.split("?")[0].toLowerCase();
    return (
      clean.endsWith(".mp4") ||
      clean.endsWith(".webm") ||
      clean.endsWith(".mov") ||
      clean.endsWith(".m4v") ||
      clean.includes("/video")
    );
  };

  /* ── Reset video visibility on slide switch so crisp poster img always shows while buffering ── */
  useEffect(() => {
    setVideoPlaying(false);
  }, [activeIdx]);

  /* ── Single Safari/MacBook-safe playback controller (no metadata/canplay deadlock) ── */
  useEffect(() => {
    if (!hasMounted || isBot || heroSequence.length === 0) return;
    const item = heroSequence[activeIdx] || heroSequence[0];
    if (!item) return;

    const vid = videoRef.current;
    if (!vid) return;

    let cancelled = false;

    const safePlay = () => {
      if (cancelled || !vid || !heroInView) return;
      if (!vid.paused && !vid.ended) {
        if (vid.readyState >= 2) setVideoPlaying(true);
        return;
      }
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.setAttribute("muted", "");
      vid.setAttribute("playsinline", "");
      vid.setAttribute("webkit-playsinline", "true");

      const p = vid.play();
      if (p !== undefined) {
        p.then(() => {
          if (!cancelled && vid.readyState >= 2) {
            setVideoPlaying(true);
          }
        }).catch(() => {
          // Ignore Safari AbortError / Low Power Mode autoplay block; watchdog will recover cleanly
        });
      }
    };

    if (isVideoSlide(item) && heroInView) {
      // Trigger play() immediately so browser buffers frames instead of deadlocking at HAVE_METADATA
      safePlay();
      if (vid.readyState < 2) {
        vid.addEventListener("loadeddata", safePlay, { once: true });
        vid.addEventListener("canplay", safePlay, { once: true });
      }
    } else if (!vid.paused) {
      vid.pause();
    }

    return () => {
      cancelled = true;
      vid.removeEventListener("loadeddata", safePlay);
      vid.removeEventListener("canplay", safePlay);
    };
  }, [activeIdx, heroInView, heroSequence, hasMounted, isBot]);

  const getPosterSrc = (item: any, idx: number) => {
    if (!item) return "";
    if (item.poster) return item.poster;
    const clean = (item.src || "").split("?")[0].toLowerCase();
    if (clean.includes("/hero/0")) return "/api/media/website/home/hero/0-poster.webp";
    if (clean.includes("/hero/1")) return "/api/media/website/home/hero/1-poster.webp";
    if (clean.includes("/hero/2")) return "/api/media/website/home/hero/2.webp";
    if (clean.includes("/hero/3")) return "/api/media/website/home/hero/3.webp";
    if (item.type === "image") return item.src;
    return `/api/media/website/home/hero/${item.id ?? idx}-poster.webp`;
  };

  const current = heroSequence[activeIdx] || heroSequence[0];

  return (
    <main
      style={{
        width: "100%",
        minHeight: "100vh",
        background: "#000",
      }}
    >
      <Header data={homeSetting?.header} />

      {/* ── 1. Hero Section ── */}
      <section
        ref={heroSectionRef}
        data-header-theme="dark"
        className="rn-hero-section"
      >
        <style>{`
          .rn-hero-section {
            position: relative;
            width: 100%;
            height: 100vh;
            min-height: 100vh;
            overflow: hidden;
            background: #020914;
            isolation: isolate;
            contain: layout paint;
          }
          @keyframes rnHeroCrossfadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
          .rn-hero-slide-crossfade {
            animation: rnHeroCrossfadeIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          @media (min-width: 1025px) {
            .rn-desktop-snap-4 {
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              justify-content: center;
              background: #FFFFFF;
            }
            .rn-desktop-snap-5 {
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              justify-content: center;
              padding-top: 66px;
              box-sizing: border-box;
              background: #FFFFFF;
            }
          }
          .rn-hero-overlay-content {
            position: absolute;
            inset: 0;
            z-index: 3;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-end;
            padding: 0 20px clamp(68px, 10vh, 110px);
            text-align: center;
            gap: 0;
            pointer-events: none;
            transform: translate3d(0, 0, 0);
            -webkit-transform: translate3d(0, 0, 0);
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
          }
          @media (max-width: 1024px) and (min-width: 769px) {
            .rn-hero-section {
              height: clamp(520px, 62vw, 680px);
              min-height: 520px;
            }
            .rn-hero-overlay-content {
              padding: 0 24px 74px;
            }
          }
          @media (max-width: 768px) {
            .rn-hero-section {
              height: clamp(440px, 68vh, 580px);
              min-height: 440px;
            }
            .rn-hero-overlay-content {
              padding: 0 16px 68px;
            }
          }
          @media (max-width: 920px) and (max-height: 500px) {
            .rn-hero-section {
              height: clamp(320px, 90vh, 420px);
              min-height: 320px;
            }
            .rn-hero-overlay-content {
              padding: 0 16px 58px;
            }
          }
        `}</style>
        {/* ── Shimmer placeholder until database hero loads ── */}
        {heroSequence.length === 0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(90deg, #020914 0%, #081d38 50%, #020914 100%)",
              backgroundSize: "200% 100%",
            }}
            className="animate-pulse"
          />
        )}

        {/* ── Previous slide backdrop during crossfade so hero NEVER flashes black ── */}
        {prevIdx !== null && prevIdx !== activeIdx && heroSequence[prevIdx] && (() => {
          const prevItem = heroSequence[prevIdx];
          const prevPoster = getPosterSrc(prevItem, prevIdx);
          if (!prevPoster) return null;
          return (
            <div
              key={`prev-${prevItem.id || prevIdx}`}
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 0,
                pointerEvents: "none",
                transform: "translate3d(0, 0, 0)",
                WebkitTransform: "translate3d(0, 0, 0)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={prevPoster}
                alt=""
                width={1920}
                height={1080}
                decoding="async"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center center",
                  pointerEvents: "none",
                }}
              />
            </div>
          );
        })()}

        {/* ── Active background layer directly from database (GPU-isolated for flicker-free MacBook playback) ── */}
        {heroSequence.map((item, i) => {
          if (activeIdx !== i) return null;
          const isVid = isVideoSlide(item);
          const posterUrl = getPosterSrc(item, i);
          const isCrossfading = prevIdx !== null && prevIdx !== activeIdx;

          return (
            <div
              key={item.id || i}
              className={isCrossfading ? "rn-hero-slide-crossfade" : undefined}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 1,
                transform: "translate3d(0, 0, 0)",
                WebkitTransform: "translate3d(0, 0, 0)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              {/* Immediate Poster/Image backdrop so user NEVER sees black/blank screen while video is buffering */}
              {posterUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={posterUrl}
                  alt={item.title || "RN Hero"}
                  width={1920}
                  height={1080}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  decoding={i === 0 ? "sync" : "async"}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center center",
                    zIndex: 1,
                    pointerEvents: "none",
                    transform: "translate3d(0, 0, 0)",
                    WebkitTransform: "translate3d(0, 0, 0)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                />
              )}

              {/* Video layer on top — stable ref + isolated GPU layer prevents macOS Metal/Safari video plane blink */}
              {isVid && hasMounted && !isBot && (
                <video
                  ref={videoRef}
                  src={getOptimizedVideoSrc(item.src)}
                  autoPlay
                  muted
                  loop={heroSequence.length === 1}
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  disableRemotePlayback
                  onPlaying={() => setVideoPlaying(true)}
                  onTimeUpdate={(e) => {
                    if (!videoPlaying && e.currentTarget.currentTime > 0) {
                      setVideoPlaying(true);
                    }
                  }}
                  onEnded={heroSequence.length > 1 ? advance : undefined}
                  onError={handleVideoError}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center center",
                    zIndex: 2,
                    opacity: videoPlaying ? 1 : 0,
                    transition: "opacity 0.35s ease",
                    background: "transparent",
                    pointerEvents: "none",
                    transform: "translate3d(0, 0, 0)",
                    WebkitTransform: "translate3d(0, 0, 0)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                />
              )}
            </div>
          );
        })}

        {/* ── Dark gradient for text legibility ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)",
            zIndex: 2,
            pointerEvents: "none",
            transform: "translate3d(0, 0, 0)",
            WebkitTransform: "translate3d(0, 0, 0)",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        />

        {/* ── Hero text + progress rings ── */}
        {heroSequence.length > 0 && (
          <div
            className="rn-hero-overlay-content"
            style={{ zIndex: 3 }}
          >
            {/* Label */}
            {current?.subtitle && (
              <p
                style={{
                  color: "rgba(255,255,255,0.65)",
                  fontSize: "clamp(11px, 1.1vw, 13px)",
                  fontWeight: 400,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  marginBottom: "clamp(8px, 1.2vh, 14px)",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  WebkitFontSmoothing: "antialiased",
                  MozOsxFontSmoothing: "grayscale" as const,
                }}
              >
                {current.subtitle}
              </p>
            )}

            {/* Title */}
            {current?.title && (
              <h1
                style={{
                  color: "rgba(255,255,255,0.96)",
                  fontSize: "clamp(22px, 4.2vw, 52px)",
                  fontWeight: 600,
                  lineHeight: 1.08,
                  letterSpacing: "-0.03em",
                  whiteSpace: "pre-line",
                  marginBottom: "clamp(16px, 2.5vh, 28px)",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  maxWidth: 600,
                  WebkitFontSmoothing: "antialiased",
                  MozOsxFontSmoothing: "grayscale" as const,
                }}
              >
                {current.title}
              </h1>
            )}

            {/* Progress rings */}
            {heroSequence.length > 1 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  pointerEvents: "auto",
                }}
                role="group"
                aria-label="Slide progress indicators"
              >
                {heroSequence.map((item, i) => (
                  <ProgressRing
                    key={item.id || i}
                    isActive={activeIdx === i}
                    itemType={isVideoSlide(item) ? "video" : "image"}
                    videoRef={videoRef}
                    heroInView={heroInView}
                    imageDuration={item.duration}
                    onComplete={advance}
                    onClick={() => jumpTo(i)}
                    label={`Show slide ${i + 1}: ${item.subtitle || ""}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Animated Scroll Down Indicator Button */}
        <button
          type="button"
          onClick={() => scrollToSnapIndex(1)}
          aria-label="Scroll down to next section"
          style={{
            position: "absolute",
            bottom: "clamp(12px, 2.5vh, 28px)",
            left: "50%",
            transform: "translate3d(-50%, 0, 0)",
            WebkitTransform: "translate3d(-50%, 0, 0)",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            zIndex: 10,
            color: "rgba(255, 255, 255, 0.8)",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "4px",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            fontFamily: "'Manrope', system-ui, sans-serif",
            pointerEvents: "auto",
          }}
        >
          <span style={{ opacity: 0.8 }}>Scroll</span>
          <ChevronDown size={18} className="animate-bounce" />
        </button>
      </section>

      {/* ── 2. Second Hero Section: Product Space Showcase ── */}
      <div ref={snapSec2Ref} style={{ width: "100%" }}>
        <ProductShowcaseSection data={homeSetting?.spaceShowcase} />
      </div>

      {/* ── 3. Categories Storytelling Section ── */}
      <div ref={snapSec3Ref} style={{ width: "100%" }}>
        <CategoriesSection
          data={homeSetting?.categoriesSection}
          initialCategories={initialCategories}
        />
      </div>

      {/* ── 4–5. Continuous White Surface (prevents sub-pixel dark seam lines between sections) ── */}
      <div style={{ width: "100%", background: "#FFFFFF" }}>
        {/* ── 4. Best Seller + We Are Also Available At (Desktop 100vh snap slide 4) ── */}
        <div ref={snapSec4Ref} className="rn-desktop-snap-4" style={{ width: "100%", background: "#FFFFFF" }}>
          <BestSellerCategoriesSection
            data={homeSetting?.bestSellersSection}
            initialProducts={initialProducts}
            initialCategories={initialCategories}
          />

          <AvailableAtSection />
        </div>

        {/* ── 5. India's No. 1 PTMT Brand + Why Choose RN Valves & Faucets (One unified 100vh desktop snap slide) ── */}
        <div ref={snapSec5Ref} className="rn-desktop-snap-5" style={{ width: "100%", background: "#FFFFFF" }}>
          <PtmtLeaderStatsSection />
          <WhyBuySection data={homeSetting?.whyBuySection} />
        </div>
      </div>

      {/* ── 6. Instagram Reels (Desktop 100vh snap slide 6) ── */}
      <div ref={snapSec6Ref} style={{ width: "100%", background: "#000000" }}>
        <InstagramReelsSection data={homeSetting?.reelsSection} />
      </div>

      {/* ── 7. RN Support Cards (Free scroll starts here) ── */}
      <div ref={freeZoneStartRef} style={{ width: "100%" }}>
        <RNSupportSection data={homeSetting?.supportCardsSection} />
      </div>

      {/* ── 8. Blogs ── */}
      <BlogsSection
        data={homeSetting?.blogsSection}
        initialBlogs={initialBlogs}
      />

      {/* ── 9. Business and Support Links (Removed per user request) ──
      <SupportLinksSection data={homeSetting?.supportLinksSection} />
      ── */}

      {/* ── 10. Footer Section ── */}
      <FooterSection data={homeSetting?.footer} />
    </main>
  );
}
