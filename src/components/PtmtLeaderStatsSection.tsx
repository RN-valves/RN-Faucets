"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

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
    targetNumber: 5,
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
    targetNumber: 5,
    suffix: "Cr+",
    bottomLabel: "Households",
    icon: "households",
  },
];

function PtmtStatAnimatedIcon({ kind }: { kind: StatConfig["icon"] }) {
  if (kind === "sold") {
    return (
      <svg
        width="106"
        height="106"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="ptmt-icon-svg"
      >
        {/* Animated motion speed lines (matching WhyBuySection delivery speed lines) */}
        <line
          className="ptmt-anim-speed-1"
          x1="3.5"
          y1="24"
          x2="9.5"
          y2="24"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <line
          className="ptmt-anim-speed-2"
          x1="5.5"
          y1="30.5"
          x2="10"
          y2="30.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <line
          className="ptmt-anim-speed-3"
          x1="4"
          y1="37"
          x2="9.5"
          y2="37"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        <g className="ptmt-anim-float">
          {/* Top crown & angled chrono pusher */}
          <path
            d="M26.5 7.5H33.5M30 7.5V13"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M42.2 18.3L45.4 15.1M44 13.7L46.8 16.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Outer precision chronograph bezel */}
          <circle
            cx="30"
            cy="30.5"
            r="17.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />

          {/* Subtle inner architectural contour */}
          <circle
            cx="30"
            cy="30.5"
            r="13.6"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity="0.45"
          />

          {/* Animated 2-second sweeping radial progress arc */}
          <circle
            className="ptmt-anim-chrono-arc"
            cx="30"
            cy="30.5"
            r="13.6"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            transform="rotate(-90 30 30.5)"
          />

          {/* Cardinal dial ticks */}
          <path
            d="M30 15.2V17.4M45.3 30.5H43.1M30 45.8V43.6M14.7 30.5H16.9"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />

          {/* Sweeping 2-second chronograph hand */}
          <g className="ptmt-anim-chrono-hand">
            <line
              x1="30"
              y1="33.2"
              x2="30"
              y2="19.2"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
            />
            <circle
              cx="30"
              cy="30.5"
              r="2.3"
              fill="#FFFFFF"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </g>
        </g>

        {/* Twinkling sparkle (matching WhyBuySection warranty sparkle) */}
        <path
          className="ptmt-anim-sparkle"
          d="M49 9.5V13.5M47 11.5H51"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "ptmt-tap") {
    return (
      <svg
        width="106"
        height="106"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="ptmt-icon-svg"
      >
        <g className="ptmt-anim-float">
          {/* Base deck plate & subtle architectural counter line */}
          <line
            x1="8"
            y1="47.5"
            x2="31"
            y2="47.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeOpacity="0.6"
            strokeLinecap="round"
          />
          <rect
            x="11.5"
            y="43.5"
            width="15.5"
            height="4"
            rx="1.8"
            fill="#FFFFFF"
            stroke="currentColor"
            strokeWidth="1.5"
          />

          {/* Vertical PTMT valve pillar */}
          <path
            d="M15.8 43.5V25C15.8 23.5 17 22.3 18.5 22.3H20C21.5 22.3 22.7 23.5 22.7 25V43.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* High-arc sculpted swan-neck PTMT spout */}
          <path
            d="M22.7 29V20.5C22.7 14.1 27.9 9 34.3 9C40.7 9 45.8 14.1 45.8 20.5V26.2H40.3V20.8C40.3 17.5 37.6 14.8 34.3 14.8C31 14.8 28.3 17.5 28.3 20.8V33.5C28.3 35.6 26.6 37.3 24.5 37.3H22.7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle inner contour along spout curve */}
          <path
            d="M34.3 11.8C39.1 11.8 43 15.7 43 20.5"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />

          {/* Aerator nozzle */}
          <rect
            x="39.6"
            y="26.2"
            width="6.9"
            height="3.1"
            rx="1.1"
            fill="#FFFFFF"
            stroke="currentColor"
            strokeWidth="1.45"
          />

          {/* Quarter-turn ergonomic lever handle */}
          <g className="ptmt-anim-lever">
            <line
              x1="19.2"
              y1="22.3"
              x2="19.2"
              y2="18.8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <rect
              x="10.8"
              y="15.5"
              width="13.5"
              height="3.3"
              rx="1.65"
              fill="#FFFFFF"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </g>
        </g>

        {/* Falling monochrome line-art water droplet */}
        <path
          className="ptmt-anim-drop"
          d="M43 32.2C43 32.2 40.3 35.6 40.3 37.3C40.3 38.8 41.5 40 43 40C44.5 40 45.7 38.8 45.7 37.3C45.7 35.6 43 32.2 43 32.2Z"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Expanding monochrome splash ripple */}
        <ellipse
          className="ptmt-anim-ripple"
          cx="43"
          cy="47.5"
          rx="6.8"
          ry="2"
          stroke="currentColor"
          strokeWidth="1.25"
        />

        {/* Twinkling sparkle */}
        <path
          className="ptmt-anim-sparkle"
          d="M48 10.5V14.5M46 12.5H50"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="106"
      height="106"
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="ptmt-icon-svg"
    >
      {/* Left neighboring residence */}
      <g
        className="ptmt-anim-home-side"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeOpacity="0.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5.5 31.5L13.8 24.5L18.8 28.8" />
        <path d="M7.8 29.8V45.5H18" />
        <rect x="10.8" y="35.2" width="3.5" height="3.5" rx="0.7" />
      </g>

      {/* Right neighboring residence */}
      <g
        className="ptmt-anim-home-side ptmt-anim-home-side-delay"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeOpacity="0.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M37.2 28.8L42.2 24.5L50.5 31.5" />
        <path d="M38 45.5H48.2V29.8" />
        <rect x="41.7" y="35.2" width="3.5" height="3.5" rx="0.7" />
      </g>

      {/* Primary foreground household */}
      <g className="ptmt-anim-float">
        <path
          d="M14.2 29L28 16.5L41.8 29"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner architectural roof contour */}
        <path
          d="M18.2 29.5L28 20.6L37.8 29.5"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeOpacity="0.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 26V45.5H38V26"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Pure water droplet emblem inside household */}
        <path
          d="M28 27.2C28 27.2 23.8 32.2 23.8 35.1C23.8 37.5 25.7 39.4 28 39.4C30.3 39.4 32.2 37.5 32.2 35.1C32.2 32.2 28 27.2 28 27.2Z"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Animated drawing checkmark inside water emblem */}
        <path
          className="ptmt-anim-check"
          d="M26 35.2L27.5 36.7L30.3 33.6"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Grounded architectural foundation hairline */}
      <line
        x1="5"
        y1="45.5"
        x2="51"
        y2="45.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />

      {/* Pulsing network/household trust node above roof (matching WhyBuySection network pin) */}
      <g>
        <circle
          className="ptmt-anim-ping"
          cx="43.5"
          cy="14.5"
          r="5"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <circle
          cx="43.5"
          cy="14.5"
          r="2.3"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}

export default function PtmtLeaderStatsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [isIconsInView, setIsIconsInView] = useState(false);
  const [counts, setCounts] = useState<number[]>(
    PTMT_STATS.map((s) => s.targetNumber)
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setHasEntered(true);
      setIsIconsInView(true);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setHasEntered(true);
      setIsIconsInView(true);
      setCounts(PTMT_STATS.map((s) => s.targetNumber));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const intersecting = Boolean(entries[0]?.isIntersecting);
        setIsIconsInView(intersecting);
        if (intersecting) {
          setHasEntered(true);
        }
      },
      { threshold: 0.12, rootMargin: "140px 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!sectionRef.current || !headingRef.current || !gridRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        }
      );

      const cols = gridRef.current?.querySelectorAll(".ptmt-leader-col");
      if (cols && cols.length > 0) {
        gsap.fromTo(
          cols,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 78%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!hasEntered) return;

    const duration = 1000;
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
      className={`ptmt-leader-section${
        isIconsInView ? " ptmt-in-view" : " ptmt-offscreen"
      }`}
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
          padding: clamp(28px, 3.6vh, 44px) clamp(24px, 5vw, 96px) 0;
        }
        .ptmt-leader-inner {
          max-width: 1280px;
          margin: 0 auto;
          text-align: center;
          padding-bottom: clamp(24px, 3vh, 36px);
          border-bottom: 1px solid #E5E5E5;
        }
        .ptmt-leader-heading {
          font-size: clamp(28px, 2.8vw, 42px);
          font-weight: 400;
          line-height: 1.14;
          letter-spacing: -0.03em;
          color: #111111;
          margin: 0 0 clamp(20px, 2.6vh, 30px) 0;
        }
        .ptmt-leader-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: stretch;
          max-width: 1200px;
          margin: 0 auto;
        }
        .ptmt-leader-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          position: relative;
          padding: 8px 32px;
          box-sizing: border-box;
        }
        .ptmt-leader-col + .ptmt-leader-col {
          border-left: 1px solid #D0D0D0;
        }
        .ptmt-leader-icon-wrap {
          width: 100%;
          height: clamp(72px, 7.6vh, 88px);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
          color: #000000;
          contain: layout style;
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .ptmt-leader-col:hover .ptmt-leader-icon-wrap {
          color: #000000;
          transform: translateY(-4px) scale(1.04);
        }
        .ptmt-icon-svg {
          display: block;
          width: clamp(68px, 7.2vh, 84px);
          height: clamp(68px, 7.2vh, 84px);
          overflow: visible;
        }
        .ptmt-leader-meta {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .ptmt-leader-top-label {
          font-size: 13.5px;
          font-weight: 500;
          color: #525252;
          letter-spacing: 0.01em;
          margin: 0 0 6px 0;
          line-height: 1.35;
        }
        .ptmt-leader-value {
          font-size: clamp(30px, 3vw, 42px);
          font-weight: 700;
          color: #111111;
          letter-spacing: -0.03em;
          line-height: 1.08;
          margin: 0 0 6px 0;
          font-variant-numeric: tabular-nums;
        }
        .ptmt-leader-value-suffix {
          color: #0077B6;
        }
        .ptmt-leader-bottom-label {
          font-size: 14.5px;
          font-weight: 700;
          color: #111111;
          margin: 0;
          line-height: 1.35;
          letter-spacing: -0.01em;
        }

        /* ── Pause offscreen animations (identical to WhyBuySection) ── */
        .ptmt-offscreen .ptmt-anim-float,
        .ptmt-offscreen .ptmt-anim-chrono-hand,
        .ptmt-offscreen .ptmt-anim-chrono-arc,
        .ptmt-offscreen .ptmt-anim-speed-1,
        .ptmt-offscreen .ptmt-anim-speed-2,
        .ptmt-offscreen .ptmt-anim-speed-3,
        .ptmt-offscreen .ptmt-anim-sparkle,
        .ptmt-offscreen .ptmt-anim-lever,
        .ptmt-offscreen .ptmt-anim-drop,
        .ptmt-offscreen .ptmt-anim-ripple,
        .ptmt-offscreen .ptmt-anim-home-side,
        .ptmt-offscreen .ptmt-anim-check,
        .ptmt-offscreen .ptmt-anim-ping {
          animation-play-state: paused !important;
        }

        /* ── Monochrome Architectural Icon Micro-Animations ── */
        .ptmt-anim-float {
          transform-origin: 28px 28px;
          animation: ptmtFloat 3.6s ease-in-out infinite;
        }
        .ptmt-anim-chrono-hand {
          transform-origin: 30px 30.5px;
          animation: ptmtChronoSweep 2s cubic-bezier(0.36, 0, 0.24, 1) infinite;
        }
        .ptmt-anim-chrono-arc {
          stroke-dasharray: 86;
          stroke-dashoffset: 86;
          animation: ptmtChronoArc 2s cubic-bezier(0.36, 0, 0.24, 1) infinite;
        }
        .ptmt-anim-speed-1 {
          animation: ptmtSpeedLine 1.5s ease-in-out infinite;
        }
        .ptmt-anim-speed-2 {
          animation: ptmtSpeedLine 1.5s ease-in-out 0.25s infinite;
        }
        .ptmt-anim-speed-3 {
          animation: ptmtSpeedLine 1.5s ease-in-out 0.5s infinite;
        }
        .ptmt-anim-sparkle {
          transform-origin: 48px 12px;
          animation: ptmtSparkle 2.8s ease-in-out infinite;
        }
        .ptmt-anim-lever {
          transform-origin: 19.2px 18.8px;
          animation: ptmtLeverRock 3.2s ease-in-out infinite;
        }
        .ptmt-anim-drop {
          animation: ptmtDropFall 2s cubic-bezier(0.45, 0, 0.85, 0.55) infinite;
        }
        .ptmt-anim-ripple {
          transform-origin: 43px 47.5px;
          animation: ptmtRipple 2s ease-out infinite;
        }
        .ptmt-anim-home-side {
          animation: ptmtFloat 3.6s ease-in-out 0.45s infinite;
        }
        .ptmt-anim-home-side-delay {
          animation-delay: 0.9s;
        }
        .ptmt-anim-check {
          stroke-dasharray: 14;
          stroke-dashoffset: 0;
          animation: ptmtCheckDraw 3.2s ease-in-out infinite;
        }
        .ptmt-anim-ping {
          transform-origin: 43.5px 14.5px;
          animation: ptmtPinPulse 2.4s ease-out infinite;
        }

        @keyframes ptmtFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2.5px); }
        }
        @keyframes ptmtChronoSweep {
          0% { transform: rotate(0deg); }
          88%, 100% { transform: rotate(360deg); }
        }
        @keyframes ptmtChronoArc {
          0% { stroke-dashoffset: 86; opacity: 0.35; }
          75% { stroke-dashoffset: 6; opacity: 1; }
          92%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes ptmtSpeedLine {
          0% { opacity: 0; transform: translateX(3px); }
          40% { opacity: 0.9; transform: translateX(0); }
          100% { opacity: 0; transform: translateX(-4px); }
        }
        @keyframes ptmtSparkle {
          0%, 100% { opacity: 0.25; transform: scale(0.75); }
          50% { opacity: 1; transform: scale(1.15); }
        }
        @keyframes ptmtLeverRock {
          0%, 100% { transform: rotate(0deg); }
          40% { transform: rotate(-7deg); }
          75% { transform: rotate(3deg); }
        }
        @keyframes ptmtDropFall {
          0% { opacity: 0; transform: translateY(-2.5px) scale(0.75); }
          20% { opacity: 1; transform: translateY(0px) scale(1); }
          76% { opacity: 1; transform: translateY(6.5px) scale(0.95); }
          92%, 100% { opacity: 0; transform: translateY(8.5px) scale(0.6); }
        }
        @keyframes ptmtRipple {
          0%, 66% { opacity: 0; transform: scale(0.35); }
          78% { opacity: 0.85; transform: scale(0.95); }
          100% { opacity: 0; transform: scale(1.35); }
        }
        @keyframes ptmtCheckDraw {
          0%, 15% { stroke-dashoffset: 14; opacity: 0.4; }
          45%, 82% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes ptmtPinPulse {
          0% { transform: scale(0.6); opacity: 0.85; }
          75%, 100% { transform: scale(1.55); opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ptmt-anim-float,
          .ptmt-anim-chrono-hand,
          .ptmt-anim-chrono-arc,
          .ptmt-anim-speed-1,
          .ptmt-anim-speed-2,
          .ptmt-anim-speed-3,
          .ptmt-anim-sparkle,
          .ptmt-anim-lever,
          .ptmt-anim-drop,
          .ptmt-anim-ripple,
          .ptmt-anim-home-side,
          .ptmt-anim-check,
          .ptmt-anim-ping {
            animation: none !important;
          }
          .ptmt-anim-ping,
          .ptmt-anim-ripple {
            opacity: 0 !important;
          }
        }

        @media (min-width: 1025px) {
          .ptmt-leader-section {
            padding: clamp(28px, 3.4vh, 42px) clamp(118px, 12.5vw, 220px) 0;
          }
        }
        @media (min-width: 1680px) {
          .ptmt-leader-section {
            padding: clamp(32px, 3.8vh, 48px) clamp(64px, 5vw, 96px) 0;
          }
        }
        @media (max-width: 1279px) and (min-width: 1025px) {
          .ptmt-leader-section {
            padding: 26px 112px 0;
          }
          .ptmt-leader-col {
            padding: 6px 20px;
          }
        }
        @media (max-width: 1024px) {
          .ptmt-leader-section {
            padding: 56px 36px 0;
          }
          .ptmt-leader-inner {
            padding-bottom: 36px;
          }
          .ptmt-leader-heading {
            margin-bottom: 28px;
          }
          .ptmt-leader-col {
            padding: 6px 18px;
          }
        }
        @media (max-width: 768px) {
          .ptmt-leader-section {
            padding: 48px 24px 0;
          }
          .ptmt-leader-inner {
            padding-bottom: 28px;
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
            padding: 24px 12px;
          }
          .ptmt-leader-col + .ptmt-leader-col {
            border-left: none;
            border-top: 1px solid #E5E5E5;
          }
          .ptmt-leader-icon-wrap {
            height: 76px;
            margin-bottom: 10px;
          }
          .ptmt-icon-svg {
            width: 72px;
            height: 72px;
          }
        }
      `}</style>

      <div className="ptmt-leader-inner">
        <h2 ref={headingRef} className="ptmt-leader-heading">
          India&apos;s No. 1 PTMT Brand
        </h2>

        <div ref={gridRef} className="ptmt-leader-grid">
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
                    <span className="ptmt-leader-value-suffix">
                      {stat.suffix}
                    </span>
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
