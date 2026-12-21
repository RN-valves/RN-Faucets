"use client";

import React, { useEffect, useRef, useState } from "react";

export interface MarketplaceLogo {
  name: string;
  src: string;
  alt?: string;
}

export interface AvailableAtSectionProps {
  title?: string;
  logos?: MarketplaceLogo[];
  /** Duration in seconds for one full cycle of the logo list (default: 28s) */
  loopDurationSeconds?: number;
}

const DEFAULT_LOGOS: MarketplaceLogo[] = [
  { name: "Flipkart", src: "/logos/flipkart.svg", alt: "Flipkart" },
  { name: "Amazon", src: "/logos/amazon.svg", alt: "Amazon" },
  { name: "Blinkit", src: "/logos/blinkit.png", alt: "Blinkit" },
  { name: "Moglix", src: "/logos/moglix.png", alt: "Moglix" },
  { name: "GeM", src: "/logos/gem.png", alt: "GeM - Government e Marketplace" },
  { name: "JioMart", src: "/logos/jiomart.png", alt: "JioMart" },
  { name: "Meesho", src: "/logos/meesho.png", alt: "Meesho" },
  { name: "Industrybuying", src: "/logos/industrybuying.png", alt: "Industrybuying" },
  { name: "IndiaMART", src: "/logos/indiamart.png", alt: "IndiaMART" },
  { name: "Snapdeal", src: "/logos/snapdeal.png", alt: "Snapdeal" },
];

export default function AvailableAtSection({
  title = "We Are Also Available At",
  logos = DEFAULT_LOGOS,
  loopDurationSeconds = 36,
}: AvailableAtSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "160px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!logos || logos.length === 0) return null;

  // Track renders 4 identical groups and animates from 0 to -50% (2 groups),
  // so 2 * loopDurationSeconds keeps one full logo-list cycle at `loopDurationSeconds`
  // while remaining seamlessly filled even on ultra-wide monitors.
  const trackDuration = `${Math.max(10, loopDurationSeconds) * 2}s`;

  const renderLogoGroup = (groupKey: string, isDuplicate: boolean) => (
    <ul
      key={groupKey}
      className={
        isDuplicate
          ? "available-at-group available-at-dup"
          : "available-at-group"
      }
      aria-hidden={isDuplicate ? "true" : undefined}
    >
      {logos.map((logo) => (
        <li key={`${groupKey}-${logo.name}`} className="available-at-item">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logo.src}
            alt={isDuplicate ? "" : logo.alt || logo.name}
            loading="eager"
            decoding="async"
            draggable={false}
            className="available-at-logo"
          />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      ref={sectionRef}
      data-header-theme="light"
      className={`available-at-section${isInView ? " is-in-view" : " is-paused"}`}
      aria-label={title}
    >
      <style>{`
        .available-at-section {
          position: relative;
          width: 100%;
          background: #FFFFFF;
          border: none;
          outline: none;
          box-shadow: none;
          margin: -1px 0;
          padding: clamp(22px, 3vh, 42px) 0 clamp(28px, 4vh, 48px);
          overflow: hidden;
          overflow-x: clip;
          contain: layout style paint;
          box-sizing: border-box;
        }

        .available-at-heading {
          margin: 0 auto clamp(18px, 2.8vh, 32px);
          padding: 0 20px;
          text-align: center;
          font-family: var(--font-manrope), 'Manrope', system-ui, sans-serif;
          font-weight: 600;
          font-size: clamp(26px, 2.3vw, 36px);
          line-height: 1.15;
          letter-spacing: -0.04em;
          color: #111111;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .available-at-viewport {
          position: relative;
          width: 100%;
          overflow: hidden;
          border: none;
        }

        .available-at-viewport::before,
        .available-at-viewport::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          width: clamp(48px, 8vw, 130px);
          z-index: 2;
          pointer-events: none;
        }

        .available-at-viewport::before {
          left: 0;
          background: linear-gradient(to right, #FFFFFF 0%, rgba(255, 255, 255, 0) 100%);
        }

        .available-at-viewport::after {
          right: 0;
          background: linear-gradient(to left, #FFFFFF 0%, rgba(255, 255, 255, 0) 100%);
        }

        .available-at-track {
          display: flex;
          align-items: center;
          width: max-content;
          will-change: transform;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          animation: available-at-marquee var(--available-at-duration, 56s) linear infinite;
        }

        .available-at-section.is-paused .available-at-track,
        .available-at-viewport:hover .available-at-track,
        .available-at-viewport:focus-within .available-at-track {
          animation-play-state: paused;
        }

        .available-at-group {
          display: flex;
          align-items: center;
          flex-shrink: 0;
          list-style: none;
          margin: 0;
          padding: 4px clamp(64px, 6.5vw, 100px) 4px 0;
          gap: clamp(64px, 6.5vw, 100px);
        }

        .available-at-item {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .available-at-logo {
          display: block;
          height: clamp(32px, 4.4vh, 40px);
          width: auto;
          max-width: none;
          object-fit: contain;
          user-select: none;
          border: none;
        }

        @keyframes available-at-marquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }

        @media (max-width: 1024px) {
          .available-at-section {
            padding: 44px 0;
          }

          .available-at-heading {
            font-size: 30px;
            margin-bottom: 30px;
          }

          .available-at-viewport::before,
          .available-at-viewport::after {
            width: 56px;
          }

          .available-at-group {
            gap: 68px;
            padding: 4px 68px 4px 0;
          }

          .available-at-logo {
            height: 34px;
          }
        }

        @media (max-width: 768px) {
          .available-at-section {
            padding: 36px 0 40px;
          }

          .available-at-heading {
            font-size: 26px;
            margin-bottom: 26px;
          }

          .available-at-viewport::before,
          .available-at-viewport::after {
            width: 36px;
          }

          .available-at-group {
            gap: 48px;
            padding: 4px 48px 4px 0;
          }

          .available-at-logo {
            height: 28px;
          }
        }

        @media (max-width: 480px) {
          .available-at-section {
            padding: 30px 0 34px;
          }

          .available-at-heading {
            font-size: 23px;
            margin-bottom: 22px;
            padding: 0 16px;
          }

          .available-at-viewport::before,
          .available-at-viewport::after {
            width: 24px;
          }

          .available-at-group {
            gap: 38px;
            padding: 4px 38px 4px 0;
          }

          .available-at-logo {
            height: 25px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .available-at-viewport::before,
          .available-at-viewport::after {
            display: none;
          }

          .available-at-track {
            animation: none !important;
            transform: none !important;
            width: 100%;
            justify-content: center;
          }

          .available-at-dup {
            display: none !important;
          }

          .available-at-group {
            flex-wrap: wrap;
            justify-content: center;
            width: 100%;
            max-width: 1120px;
            padding: 0 24px;
            row-gap: 32px;
            column-gap: 64px;
          }
        }

        @media (prefers-reduced-motion: reduce) and (max-width: 768px) {
          .available-at-group {
            row-gap: 24px;
            column-gap: 36px;
          }
        }
      `}</style>

      <h2 className="available-at-heading">{title}</h2>

      <div className="available-at-viewport">
        <div
          className="available-at-track"
          style={
            {
              "--available-at-duration": trackDuration,
            } as React.CSSProperties
          }
        >
          {renderLogoGroup("g1", false)}
          {renderLogoGroup("g2", true)}
          {renderLogoGroup("g3", true)}
          {renderLogoGroup("g4", true)}
        </div>
      </div>
    </section>
  );
}
