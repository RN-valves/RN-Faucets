"use client";

import { useEffect, useRef, useState } from "react";

interface StatConfig {
  id: string;
  topLabel: string;
  targetNumber: number;
  suffix: string;
  bottomLabel: string;
  icon: "sold" | "ptmt-tap" | "households";
}

const PTMT_STATS: StatConfig[] = [
  {
    id: "ptmt-sold",
    topLabel: "1 PTMT Tap Sold Every",
    targetNumber: 2,
    suffix: "",
    bottomLabel: "Seconds",
    icon: "sold",
  },
  {
    id: "ptmt-products",
    topLabel: "More Than",
    targetNumber: 4000,
    suffix: "+",
    bottomLabel: "PTMT Products",
    icon: "ptmt-tap",
  },
  {
    id: "ptmt-households",
    topLabel: "More Than",
    targetNumber: 10,
    suffix: "Cr+",
    bottomLabel: "Households",
    icon: "households",
  },
];

function PtmtStatAnimatedIcon({ kind }: { kind: StatConfig["icon"] }) {
  if (kind === "sold") {
    return (
      <svg
        width="68"
        height="68"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="ptmt-stat-svg"
      >
        {/* Subtle impact sparkles on each 2-second gavel tap */}
        <g
          className="ptmt-anim-spark"
          stroke="#0077B6"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M16 40L12.5 37.5" />
          <path d="M21 38.5L20 34.5" />
          <path d="M12.5 44.5H8.5" />
        </g>

        {/* Animated pivoting gavel (rhythmic 2s strike matching "Every 2 Seconds") */}
        <g
          className="ptmt-anim-gavel"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect
            x="25.5"
            y="10.5"
            width="13"
            height="22"
            rx="2.5"
            transform="rotate(45 32 21.5)"
          />
          <rect
            x="33.5"
            y="8.5"
            width="5"
            height="14"
            rx="1.8"
            strokeOpacity="0.65"
            transform="rotate(45 36 15.5)"
          />
          <rect
            x="17.5"
            y="24.5"
            width="5"
            height="14"
            rx="1.8"
            strokeOpacity="0.65"
            transform="rotate(45 20 31.5)"
          />
          <path d="M35.5 26.5L51.5 42.5C53 44 53 46.4 51.5 47.9C50 49.4 47.6 49.4 46.1 47.9L30.1 31.9" />
        </g>

        {/* Sound block base */}
        <g
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="13" y="46.5" width="22" height="5" rx="1.8" />
          <path d="M10 51.5H38C39.1 51.5 40 52.4 40 53.5V55H8V53.5C8 52.4 8.9 51.5 10 51.5Z" />
        </g>
      </svg>
    );
  }

  if (kind === "ptmt-tap") {
    return (
      <svg
        width="68"
        height="68"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="ptmt-stat-svg"
      >
        <g className="ptmt-anim-float">
          {/* Wall flange & PTMT faucet body */}
          <g
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="10" y="21" width="6" height="20" rx="2" />
            <path d="M16 26H38C45.2 26 50 30.8 50 38V41H43V38C43 34.8 40.8 33 37.5 33H16" />
            <path d="M42.5 41H50.5V44.2C50.5 45 49.8 45.7 49 45.7H44C43.2 45.7 42.5 45 42.5 44.2V41Z" />
            <path d="M25 26V20H33V26" strokeOpacity="0.7" />
          </g>

          {/* Subtle rocking PTMT lever handle */}
          <g
            className="ptmt-anim-lever"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 15.5C20 14.1 21.1 13 22.5 13H37.5C38.9 13 40 14.1 40 15.5C40 16.9 38.9 18 37.5 18H22.5C21.1 18 20 16.9 20 15.5Z" />
            <path d="M29 18V20" />
          </g>
        </g>

        {/* Animated falling water droplet (RN accent blue) */}
        <path
          className="ptmt-anim-drop"
          d="M46.5 47.5C46.5 47.5 43.4 51.3 43.4 53.2C43.4 54.9 44.8 56.1 46.5 56.1C48.2 56.1 49.6 54.9 49.6 53.2C49.6 51.3 46.5 47.5 46.5 47.5Z"
          stroke="#0077B6"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Subtle splash ripple at bottom */}
        <ellipse
          className="ptmt-anim-ripple"
          cx="46.5"
          cy="59.5"
          rx="6"
          ry="1.8"
          stroke="#0077B6"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="ptmt-stat-svg"
    >
      {/* Subtle trust halo pulse behind center household */}
      <circle
        className="ptmt-anim-halo"
        cx="32"
        cy="21"
        r="12"
        stroke="#0077B6"
        strokeWidth="1.2"
      />

      {/* Left person */}
      <g
        className="ptmt-anim-person-side"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.72"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="15.5" cy="27.5" r="5.3" />
        <path d="M13.9 28.2C14.4 28.8 14.9 29.1 15.5 29.1C16.1 29.1 16.6 28.8 17.1 28.2" />
        <path d="M7.5 49C7.5 43.5 11 39.2 16 39.2C18.1 39.2 20 40 21.5 41.3" />
      </g>

      {/* Right person */}
      <g
        className="ptmt-anim-person-side ptmt-anim-person-side-delay"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.72"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="48.5" cy="27.5" r="5.3" />
        <path d="M46.9 28.2C47.4 28.8 47.9 29.1 48.5 29.1C49.1 29.1 49.6 28.8 50.1 28.2" />
        <path d="M56.5 49C56.5 43.5 53 39.2 48 39.2C45.9 39.2 44 40 42.5 41.3" />
      </g>

      {/* Center person (foreground) */}
      <g
        className="ptmt-anim-person-center"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="32" cy="21" r="8.2" />
        <path d="M29.2 21.9C30 23 31 23.6 32 23.6C33 23.6 34 23 34.8 21.9" />
        <path d="M18.5 51C18.5 43.5 24.5 37.5 32 37.5C39.5 37.5 45.5 43.5 45.5 51" />
      </g>
    </svg>
  );
}

export default function PtmtLeaderStatsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [counts, setCounts] = useState<number[]>(PTMT_STATS.map((s) => s.targetNumber));

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setHasEntered(true);
      setCounts(PTMT_STATS.map((s) => s.targetNumber));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEntered) return;

    const duration = 900;
    const startTime = performance.now();
    let frameId = 0;

    const animate = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);

      setCounts(
        PTMT_STATS.map((stat) =>
          Math.max(1, Math.round(stat.targetNumber * eased))
        )
      );

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setCounts(PTMT_STATS.map((s) => s.targetNumber));
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [hasEntered]);

  return (
    <section
      ref={sectionRef}
      data-header-theme="light"
      aria-label="India's No. 1 PTMT Brand Statistics"
      className="ptmt-leader-section"
      style={{
        width: "100%",
        backgroundColor: "#FFFFFF",
        color: "#111111",
        fontFamily: "'Manrope', Helvetica, Arial, sans-serif",
        boxSizing: "border-box",
      }}
    >
      <style>{`
        .ptmt-leader-section {
          padding: clamp(22px, 3vh, 36px) clamp(24px, 5vw, 96px) clamp(22px, 2.8vh, 34px);
        }
        .ptmt-leader-inner {
          max-width: 1280px;
          margin: 0 auto;
          text-align: center;
          padding-bottom: clamp(22px, 3vh, 34px);
          border-bottom: 1px solid #E5E5E5;
        }
        .ptmt-leader-heading {
          font-size: clamp(24px, 2.5vw, 38px);
          font-weight: 400;
          line-height: 1.15;
          letter-spacing: -0.03em;
          color: #111111;
          margin: 0 0 clamp(22px, 3.2vh, 36px) 0;
        }
        .ptmt-leader-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: start;
          max-width: 1080px;
          margin: 0 auto;
        }
        .ptmt-leader-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          padding: 0 24px;
        }
        .ptmt-leader-icon-wrap {
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
          color: #111111;
        }
        .ptmt-stat-svg {
          display: block;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ptmt-leader-col:hover .ptmt-stat-svg {
          transform: translateY(-4px);
        }
        .ptmt-leader-meta {
          position: relative;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 2px 0;
        }
        .ptmt-leader-col + .ptmt-leader-col .ptmt-leader-meta::before {
          content: "";
          position: absolute;
          left: -24px;
          top: 50%;
          transform: translateY(-50%);
          width: 1px;
          height: 82px;
          background-color: #E5E5E5;
        }
        .ptmt-leader-top-label {
          font-size: 13.5px;
          font-weight: 500;
          color: #525252;
          letter-spacing: 0.01em;
          margin: 0 0 4px 0;
          line-height: 1.35;
        }
        .ptmt-leader-value {
          font-size: clamp(32px, 3.1vw, 44px);
          font-weight: 700;
          color: #111111;
          letter-spacing: -0.03em;
          line-height: 1.08;
          margin: 0 0 4px 0;
          font-variant-numeric: tabular-nums;
        }
        .ptmt-leader-value-suffix {
          color: #0077B6;
        }
        .ptmt-leader-bottom-label {
          font-size: 14.5px;
          font-weight: 600;
          color: #111111;
          margin: 0;
          line-height: 1.35;
        }

        /* ── Smooth Architectural Icon Micro-Animations ── */
        .ptmt-anim-gavel {
          transform-origin: 48px 45px;
          animation: ptmtGavelTap 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .ptmt-anim-spark {
          transform-origin: 18px 42px;
          animation: ptmtSpark 2s ease-out infinite;
        }
        .ptmt-anim-float {
          animation: ptmtFloat 3.8s ease-in-out infinite;
        }
        .ptmt-anim-lever {
          transform-origin: 29px 19px;
          animation: ptmtLeverRock 3.2s ease-in-out infinite;
        }
        .ptmt-anim-drop {
          animation: ptmtDropFall 2.2s ease-in infinite;
        }
        .ptmt-anim-ripple {
          transform-origin: 46.5px 59.5px;
          animation: ptmtRipple 2.2s ease-out infinite;
        }
        .ptmt-anim-person-center {
          animation: ptmtPersonFloat 3.4s ease-in-out infinite;
        }
        .ptmt-anim-person-side {
          animation: ptmtPersonFloat 3.4s ease-in-out 0.45s infinite;
        }
        .ptmt-anim-person-side-delay {
          animation-delay: 0.9s;
        }
        .ptmt-anim-halo {
          transform-origin: 32px 21px;
          animation: ptmtHaloPulse 3s ease-out infinite;
        }

        @keyframes ptmtGavelTap {
          0%, 55%, 100% { transform: rotate(0deg); }
          70% { transform: rotate(14deg); }
          84% { transform: rotate(-7deg); }
          92% { transform: rotate(1deg); }
        }
        @keyframes ptmtSpark {
          0%, 80% { opacity: 0; transform: scale(0.6); }
          86% { opacity: 1; transform: scale(1.08); }
          100% { opacity: 0; transform: scale(1.25); }
        }
        @keyframes ptmtFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
        @keyframes ptmtLeverRock {
          0%, 100% { transform: rotate(0deg); }
          35% { transform: rotate(-6deg); }
          70% { transform: rotate(4deg); }
        }
        @keyframes ptmtDropFall {
          0% { opacity: 0; transform: translateY(-3px) scale(0.75); }
          18% { opacity: 1; transform: translateY(0px) scale(1); }
          70% { opacity: 1; transform: translateY(5px) scale(0.95); }
          82%, 100% { opacity: 0; transform: translateY(7px) scale(0.6); }
        }
        @keyframes ptmtRipple {
          0%, 66% { opacity: 0; transform: scale(0.35); }
          78% { opacity: 0.75; transform: scale(0.9); }
          100% { opacity: 0; transform: scale(1.35); }
        }
        @keyframes ptmtPersonFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2.5px); }
        }
        @keyframes ptmtHaloPulse {
          0% { opacity: 0.55; transform: scale(0.78); }
          75%, 100% { opacity: 0; transform: scale(1.32); }
        }

        @media (prefers-reduced-motion: reduce) {
          .ptmt-anim-gavel,
          .ptmt-anim-spark,
          .ptmt-anim-float,
          .ptmt-anim-lever,
          .ptmt-anim-drop,
          .ptmt-anim-ripple,
          .ptmt-anim-person-center,
          .ptmt-anim-person-side,
          .ptmt-anim-halo {
            animation: none !important;
          }
          .ptmt-anim-spark,
          .ptmt-anim-ripple,
          .ptmt-anim-halo {
            opacity: 0 !important;
          }
        }

        @media (min-width: 1025px) {
          .ptmt-leader-section {
            padding: clamp(16px, 2.2vh, 26px) clamp(118px, 12.5vw, 220px) 0;
          }
        }
        @media (min-width: 1680px) {
          .ptmt-leader-section {
            padding: clamp(20px, 2.6vh, 30px) clamp(64px, 5vw, 96px) 0;
          }
        }
        @media (max-width: 1279px) and (min-width: 1025px) {
          .ptmt-leader-section {
            padding: 16px 112px 0;
          }
        }
        @media (max-width: 1024px) {
          .ptmt-leader-section {
            padding: 52px 36px 0;
          }
        }
        @media (max-width: 768px) {
          .ptmt-leader-section {
            padding: 44px 24px 0;
          }
          .ptmt-leader-heading {
            margin-bottom: 24px;
            font-size: 28px;
          }
          .ptmt-leader-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }
          .ptmt-leader-col {
            padding: 20px 12px;
          }
          .ptmt-leader-col + .ptmt-leader-col {
            border-top: 1px solid #E5E5E5;
          }
          .ptmt-leader-col + .ptmt-leader-col .ptmt-leader-meta::before {
            display: none;
          }
          .ptmt-leader-icon-wrap {
            height: 60px;
            margin-bottom: 10px;
          }
        }
      `}</style>

      <div className="ptmt-leader-inner">
        <h2 className="ptmt-leader-heading">India&apos;s No.1 PTMT Brand</h2>

        <div className="ptmt-leader-grid">
          {PTMT_STATS.map((stat, idx) => (
            <div key={stat.id} className="ptmt-leader-col">
              <div className="ptmt-leader-icon-wrap">
                <PtmtStatAnimatedIcon kind={stat.icon} />
              </div>

              <div className="ptmt-leader-meta">
                <p className="ptmt-leader-top-label">{stat.topLabel}</p>
                <p className="ptmt-leader-value">
                  {counts[idx]}
                  {stat.suffix && (
                    <span className="ptmt-leader-value-suffix">{stat.suffix}</span>
                  )}
                </p>
                <p className="ptmt-leader-bottom-label">{stat.bottomLabel}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
