"use client";

import { useEffect, useRef, useState } from "react";

interface TwinkleSpot {
  left: string;
  top: string;
  delay: string;
  dur: string;
}

/* Coordinates aligned with the warm fairy lights across the tree foliage */
const TWINKLE_SPOTS: TwinkleSpot[] = [
  { left: "46%", top: "36%", delay: "0s", dur: "1.9s" },
  { left: "58%", top: "40%", delay: "0.5s", dur: "2.2s" },
  { left: "39%", top: "47%", delay: "0.9s", dur: "1.8s" },
  { left: "52%", top: "49%", delay: "0.2s", dur: "2.3s" },
  { left: "65%", top: "53%", delay: "1.1s", dur: "2.0s" },
  { left: "33%", top: "59%", delay: "0.4s", dur: "2.1s" },
  { left: "48%", top: "62%", delay: "0.8s", dur: "1.8s" },
  { left: "63%", top: "64%", delay: "0.1s", dur: "2.4s" },
  { left: "26%", top: "71%", delay: "1.2s", dur: "2.0s" },
  { left: "43%", top: "73%", delay: "0.6s", dur: "1.9s" },
  { left: "58%", top: "75%", delay: "0.3s", dur: "2.2s" },
  { left: "73%", top: "73%", delay: "1.0s", dur: "1.9s" },
  { left: "36%", top: "82%", delay: "0.7s", dur: "2.3s" },
  { left: "66%", top: "83%", delay: "0.2s", dur: "2.1s" },
];

/**
 * Festive illuminated Christmas Tree nestled at the bottom-right inside the footer.
 * - Uses locally hosted WebP asset (/festive/christmas-tree.webp) with glowing topper aura
 *   and twinkling screen-blended fairy light sparkles.
 * - Automatically pauses animations when off-screen via IntersectionObserver.
 * - pointer-events: none so footer links & floating widgets stay 100% interactive.
 */
export default function FooterChristmasTree() {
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
      className={`rn-footer-tree${isVisible ? " rn-footer-tree--active" : ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/festive/christmas-tree.webp"
        alt=""
        width={420}
        height={662}
        loading="lazy"
        decoding="async"
        className="rn-footer-tree__img"
      />

      {/* Radiant pulsing topper aura + delicate cross lens flare */}
      <span className="rn-footer-tree__star-glow" />

      {/* Subtle twinkling fairy lights overlaid on foliage */}
      {TWINKLE_SPOTS.map((spot, i) => (
        <span
          key={i}
          className="rn-footer-tree__twinkle"
          style={{
            left: spot.left,
            top: spot.top,
            animationDelay: spot.delay,
            animationDuration: spot.dur,
          }}
        />
      ))}

      <style>{`
        .rn-footer-tree {
          position: absolute;
          right: clamp(54px, 3.2vw, 76px);
          bottom: 10px;
          width: 245px;
          aspect-ratio: 420 / 662;
          z-index: 1;
          pointer-events: none;
          user-select: none;
        }

        .rn-footer-tree__img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: 50% 100%;
          filter: drop-shadow(0 12px 18px rgba(0, 12, 28, 0.45));
        }

        .rn-footer-tree__star-glow {
          position: absolute;
          left: 49.5%;
          top: 14.6%;
          width: 64%;
          aspect-ratio: 1;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(255, 238, 178, 0.82) 0%,
            rgba(255, 214, 130, 0.32) 28%,
            rgba(255, 214, 130, 0) 62%
          );
          mix-blend-mode: screen;
          pointer-events: none;
          animation: rn-tree-star-pulse 2s ease-in-out infinite alternate;
          animation-play-state: paused;
          will-change: transform, opacity;
        }

        .rn-footer-tree__star-glow::before,
        .rn-footer-tree__star-glow::after {
          content: "";
          position: absolute;
          left: -10%;
          top: 50%;
          width: 120%;
          height: 2px;
          margin-top: -1px;
          background: linear-gradient(
            90deg,
            rgba(255, 240, 190, 0),
            rgba(255, 246, 214, 0.94) 50%,
            rgba(255, 240, 190, 0)
          );
        }

        .rn-footer-tree__star-glow::after {
          transform: rotate(90deg);
        }

        .rn-footer-tree__twinkle {
          position: absolute;
          width: 4.8%;
          aspect-ratio: 1;
          margin: -2.4% 0 0 -2.4%;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            #fffbe6 0%,
            rgba(255, 222, 146, 0.95) 28%,
            rgba(255, 190, 90, 0) 70%
          );
          mix-blend-mode: screen;
          pointer-events: none;
          animation: rn-tree-twinkle 1.6s ease-in-out infinite alternate;
          animation-play-state: paused;
          will-change: opacity, transform;
        }

        .rn-footer-tree--active .rn-footer-tree__star-glow,
        .rn-footer-tree--active .rn-footer-tree__twinkle {
          animation-play-state: running;
        }

        @keyframes rn-tree-star-pulse {
          0%   { opacity: 0.7; transform: translate(-50%, -50%) scale(0.92); }
          100% { opacity: 1;   transform: translate(-50%, -50%) scale(1.1); }
        }

        @keyframes rn-tree-twinkle {
          0%   { opacity: 0.28; transform: scale(0.7); }
          100% { opacity: 1;    transform: scale(1.25); }
        }

        /* Standard / Small Desktop (1280px–1679px): stay cleanly outside footer Col 4 text */
        @media (max-width: 1679px) and (min-width: 1280px) {
          .rn-footer-tree {
            width: clamp(138px, 11.2vw, 188px);
            right: 48px;
            bottom: 12px;
          }
        }

        /* Compact Laptop / Split-Screen Desktop (1025px–1279px) */
        @media (max-width: 1279px) and (min-width: 1025px) {
          .rn-footer-tree {
            width: 112px;
            right: 46px;
            bottom: 12px;
          }
        }

        @media (max-width: 1024px) {
          .rn-footer-tree {
            width: 116px;
            right: 54px;
            bottom: 10px;
          }
        }

        @media (max-width: 640px) {
          .rn-footer-tree {
            width: 84px;
            right: 52px;
            bottom: 10px;
            opacity: 0.96;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rn-footer-tree__star-glow,
          .rn-footer-tree__twinkle {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
