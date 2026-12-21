"use client";

import { useEffect, useRef, useState } from "react";

interface FooterSnowmanProps {
  /** "footer" = bottom-left inside footer; "section-right" = larger Snowman perched on right side of WhyBuy snowdrift */
  variant?: "footer" | "section-right";
}

/**
 * Photorealistic 3D Festive Snowman component (/festive/snowman.webp).
 * - Renders cleanly on both pure white and dark navy backgrounds with zero edge halo
 * - GPU-composited gentle idle sway pivoting from the snow base
 * - Automatically pauses animation when off-screen via IntersectionObserver
 * - Respects prefers-reduced-motion and never blocks clicks (pointer-events: none)
 */
export default function FooterSnowman({ variant = "footer" }: FooterSnowmanProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`rn-footer-snowman${variant === "section-right" ? " rn-footer-snowman--section-right" : ""}${isVisible ? " rn-footer-snowman--active" : ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/festive/snowman.webp"
        alt=""
        width={520}
        height={668}
        loading="lazy"
        decoding="async"
        className="rn-footer-snowman__img"
      />

      <style>{`
        .rn-footer-snowman {
          position: absolute;
          left: clamp(14px, 2.2vw, 38px);
          bottom: 18px;
          width: 192px;
          aspect-ratio: 520 / 668;
          z-index: 1;
          pointer-events: none;
          user-select: none;
          transform-origin: 50% 96%;
          animation: rn-snowman-sway 5.5s ease-in-out infinite alternate;
          animation-play-state: paused;
          will-change: transform;
        }

        .rn-footer-snowman--section-right {
          left: auto;
          right: clamp(8px, 1.2vw, 24px);
          bottom: 30px;
          width: clamp(190px, 14vw, 245px);
          z-index: 5;
        }

        .rn-footer-snowman--active {
          animation-play-state: running;
        }

        .rn-footer-snowman__img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: 50% 100%;
          filter: drop-shadow(0 8px 14px rgba(0, 14, 30, 0.28));
        }

        .rn-footer-snowman--section-right .rn-footer-snowman__img {
          filter: drop-shadow(0 7px 12px rgba(10, 35, 62, 0.2));
        }

        @keyframes rn-snowman-sway {
          0%   { transform: rotate(-1.5deg); }
          100% { transform: rotate(1.6deg); }
        }

        /* Standard / Small Desktop (1280px–1679px): fit cleanly inside dedicated side gutters */
        @media (max-width: 1679px) and (min-width: 1280px) {
          .rn-footer-snowman {
            width: clamp(128px, 10vw, 165px);
            left: 10px;
            bottom: 16px;
          }
          .rn-footer-snowman--section-right {
            width: clamp(128px, 10.2vw, 172px);
            left: auto;
            right: 6px;
            bottom: 30px;
          }
        }

        /* Compact Laptop / Split-Screen Desktop (1025px–1279px) */
        @media (max-width: 1279px) and (min-width: 1025px) {
          .rn-footer-snowman {
            width: 102px;
            left: 8px;
            bottom: 16px;
          }
          .rn-footer-snowman--section-right {
            width: 98px;
            left: auto;
            right: 6px;
            bottom: 28px;
          }
        }

        @media (max-width: 1024px) {
          .rn-footer-snowman {
            width: 108px;
            left: 14px;
            bottom: 14px;
          }
          .rn-footer-snowman--section-right {
            width: 102px;
            left: auto;
            right: 10px;
            bottom: 24px;
          }
        }

        @media (max-width: 640px) {
          .rn-footer-snowman {
            width: 82px;
            left: 10px;
            bottom: 12px;
            opacity: 0.96;
          }
          .rn-footer-snowman--section-right {
            width: 74px;
            left: auto;
            right: 6px;
            bottom: 18px;
            opacity: 1;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rn-footer-snowman {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
