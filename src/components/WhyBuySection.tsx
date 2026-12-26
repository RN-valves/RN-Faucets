"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface TrustItem {
  title: string;
  description: string;
  linkLabel?: string;
  href?: string;
}

const TRUST_ITEMS: TrustItem[] = [
  {
    title: "Warranty Up to 10 Years",
    description:
      "Every product is backed by a manufacturer warranty of 1 to 10 years, depending on the range — built for long-term reliability.",
    linkLabel: "→ See Warranty Terms",
    href: "/warranty-policy",
  },
  {
    title: "Free & Fast Delivery",
    description:
      "Enjoy free, prompt delivery on your order for a smoother shopping experience.",
    linkLabel: "→ See Terms",
    href: "/terms-conditions",
  },
  {
    title: "Trusted Pan-India Network",
    description:
      "Available across India through our 5,000+ authorized dealers and distributors — backed by 26+ years of ISO-certified manufacturing.",
    linkLabel: "→ Our Story",
    href: "/about-us",
  },
  {
    title: "Live Chat with Product Specialists",
    description:
      "Talk to an RN Valves & Faucets specialist in real time to find the right product for your needs.",
    linkLabel: "→ Chat Now",
    href: "https://api.whatsapp.com/send?phone=919811103377&text=Hello,%20I%20am%20interested%20in%20RN%20Valves%20%26%20Faucets%20products.",
  },
];

type WhyIconKind = "warranty" | "delivery" | "network" | "support";

function resolveWhyIconKind(title: string, idx: number): WhyIconKind {
  const lower = title.toLowerCase();
  if (/warranty|quality|iso|year|guarantee/.test(lower)) return "warranty";
  if (/deliver|ship|fast|dispatch/.test(lower)) return "delivery";
  if (/network|dealer|india|globe|store|pan/.test(lower)) return "network";
  if (/chat|support|specialist|help|service|call/.test(lower)) return "support";
  const order: WhyIconKind[] = ["warranty", "delivery", "network", "support"];
  return order[idx % order.length];
}

function WhyBuyAnimatedIcon({ kind }: { kind: WhyIconKind }) {
  if (kind === "warranty") {
    return (
      <svg
        width="112"
        height="112"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="why-icon-svg"
        aria-hidden="true"
      >
        <g className="why-anim-float">
          {/* Outer luxury shield */}
          <path
            d="M28 7L12 13.2V26.4C12 36.8 18.8 45.6 28 49C37.2 45.6 44 36.8 44 26.4V13.2L28 7Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle inner contour */}
          <path
            d="M28 11.5L16 16.2V26.2C16 34.1 21.1 40.9 28 43.8C34.9 40.9 40 34.1 40 26.2V16.2L28 11.5Z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity="0.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Animated drawing checkmark */}
          <path
            className="why-anim-check"
            d="M21.5 27.8L26.2 32.5L35 22.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        {/* Twinkling trust sparkle */}
        <path
          className="why-anim-sparkle"
          d="M46 11V15M44 13H48"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "delivery") {
    return (
      <svg
        width="112"
        height="112"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="why-icon-svg"
        aria-hidden="true"
      >
        {/* Animated motion speed lines */}
        <line
          className="why-anim-speed-1"
          x1="4"
          y1="22"
          x2="11"
          y2="22"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <line
          className="why-anim-speed-2"
          x1="6"
          y1="27.5"
          x2="11"
          y2="27.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <line
          className="why-anim-speed-3"
          x1="4.5"
          y1="33"
          x2="10"
          y2="33"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Truck body with subtle suspension drive motion */}
        <g className="why-anim-truck">
          <path
            d="M14 17H35V37H14V17Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M35 23H43.5L49 29.5V37H35V23Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M38 26H42.5L46 30H38V26Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>

        {/* Rotating wheels */}
        <g className="why-anim-wheel" style={{ transformOrigin: "21px 39.5px" }}>
          <circle cx="21" cy="39.5" r="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <path d="M21 37.2V41.8M18.7 39.5H23.3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        </g>
        <g className="why-anim-wheel" style={{ transformOrigin: "42px 39.5px" }}>
          <circle cx="42" cy="39.5" r="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <path d="M42 37.2V41.8M39.7 39.5H44.3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        </g>
        {/* Subtle road hairline */}
        <line
          x1="12"
          y1="44"
          x2="50"
          y2="44"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeOpacity="0.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "network") {
    return (
      <svg
        width="112"
        height="112"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="why-icon-svg"
        aria-hidden="true"
      >
        {/* Minimal Globe (Hindware-style thin line-art) */}
        <circle cx="27" cy="29" r="16.5" stroke="currentColor" strokeWidth="1.5" />
        <ellipse cx="27" cy="29" rx="7.5" ry="16.5" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.85" />
        <path d="M11.5 23.5H42.5" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.8" />
        <path d="M11.5 34.5H42.5" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.8" />

        {/* Dynamic swooping orbit arc */}
        <path
          className="why-anim-orbit"
          d="M11 39C18 41 37 31 45 17"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Pulsing dealer network pin */}
        <g>
          <circle
            className="why-anim-ping"
            cx="41.5"
            cy="15.5"
            r="5.5"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="41.5" cy="15.5" r="2.6" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.6" />
        </g>
      </svg>
    );
  }

  // "support" — Bold Hindware-inspired headset + large prominent chat bubble & typing dots
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="why-icon-svg"
      aria-hidden="true"
    >
      <g className="why-anim-headset">
        {/* Large headset headband */}
        <path
          d="M8.5 29V25.5C8.5 14.7 17.2 6 28 6C38.8 6 47.5 14.7 47.5 25.5V29"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        {/* Earcups */}
        <rect
          x="4.5"
          y="24.5"
          width="5.5"
          height="13"
          rx="2.75"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="1.55"
        />
        <rect
          x="46"
          y="24.5"
          width="5.5"
          height="13"
          rx="2.75"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="1.55"
        />
        {/* Mic boom */}
        <path
          d="M48.5 37.5C48.5 44.5 43.2 49 35.5 49H31.5"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <circle cx="29.5" cy="49" r="2" fill="currentColor" />

        {/* Large, prominent inner chat bubble */}
        <path
          d="M13.5 29.5C13.5 21.5 20 15 28 15C36 15 42.5 21.5 42.5 29.5C42.5 37.5 36 44 28 44C25.1 44 22.4 43.1 20.1 41.6L14 43.6L15.8 38C14.3 35.5 13.5 32.6 13.5 29.5Z"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />

        {/* Large, bold animated typing chat dots */}
        <circle className="why-anim-dot-1" cx="21.8" cy="29.5" r="2.1" fill="currentColor" />
        <circle className="why-anim-dot-2" cx="28" cy="29.5" r="2.1" fill="currentColor" />
        <circle className="why-anim-dot-3" cx="34.2" cy="29.5" r="2.1" fill="currentColor" />
      </g>
    </svg>
  );
}

interface WhyBuySectionProps {
  data?: {
    visible?: boolean;
    heading?: string;
    items?: Array<{
      title: string;
      description: string;
      linkLabel?: string;
      href?: string;
    }>;
  };
}

export default function WhyBuySection({ data }: WhyBuySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const columnsRef = useRef<HTMLDivElement>(null);
  const [isIconsInView, setIsIconsInView] = useState(false);
  const isVisible = data?.visible !== false;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsIconsInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setIsIconsInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "140px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const rawHeading = String(data?.heading || "").trim();
  const headingText =
    !rawHeading || /directly/i.test(rawHeading)
      ? "Why Choose RN Valves & Faucets"
      : rawHeading;
  const rawItems =
    data?.items && Array.isArray(data.items) && data.items.length > 0
      ? data.items
      : TRUST_ITEMS;
  if (!isVisible || rawItems.length === 0) return null;

  const itemsList = rawItems.map((item: any) => {
    const titleStr = String(item.title || "");
    const descStr = String(item.description || "");
    const isDirectMarkupItem =
      /distributor\s*markup|sell\s*direct|buy\s*straight|direct\s*from\s*the\s*manufacturer/i.test(
        `${titleStr} ${descStr}`
      );
    if (isDirectMarkupItem) {
      return {
        title: "Trusted Pan-India Network",
        description:
          "Available across India through our 5,000+ authorized dealers and distributors — backed by 26+ years of ISO-certified manufacturing.",
        linkLabel: "→ Our Story",
        href: "/about-us",
      };
    }

    const isWarrantyItem =
      titleStr.toLowerCase().includes("warranty") ||
      String(item.linkLabel || "").toLowerCase().includes("warranty");
    return {
      ...item,
      href: isWarrantyItem ? "/warranty-policy" : item.href || "/contact-us",
      linkLabel: item.linkLabel || "Learn More",
    };
  });

  useEffect(() => {
    if (!isVisible || !sectionRef.current || !headingRef.current || !columnsRef.current)
      return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );

      const cols = columnsRef.current?.querySelectorAll(".why-buy-col");
      if (cols && cols.length > 0) {
        gsap.fromTo(
          cols,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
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
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <section
      ref={sectionRef}
      data-header-theme="light"
      className={`why-buy-section${isIconsInView ? " why-in-view" : " why-offscreen"}`}
      style={{
        position: "relative",
        zIndex: 2,
        width: "100%",
        background: "#FFFFFF",
        padding: "clamp(84px, 11vh, 120px) 64px clamp(56px, 8vh, 88px)",
        boxSizing: "border-box",
        overflow: "visible",
        contain: "layout style",
      }}
      aria-label="Why Choose RN Valves & Faucets"
    >
      <style>{`
        .why-buy-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #111111;
          color: #FFFFFF;
          padding: 9px 18px;
          border-radius: 999px;
          text-decoration: none;
          font-weight: 500;
          letter-spacing: -0.01em;
          box-shadow: 0 4px 12px rgba(17, 17, 17, 0.14);
          transition: background 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;
        }
        .why-buy-link:hover {
          background: #2B2B2B;
          color: #FFFFFF;
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(17, 17, 17, 0.22);
        }
        .why-buy-col + .why-buy-col {
          border-left: 1px solid #D0D0D0;
          padding-left: 36px;
        }
        .why-icon-wrap {
          width: 100%;
          height: clamp(92px, 8.4vw, 118px);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
          color: #000000;
          contain: layout style;
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .why-buy-col:hover .why-icon-wrap {
          color: #000000;
          transform: translateY(-4px) scale(1.04);
        }
        .why-icon-svg {
          display: block;
          width: clamp(86px, 8vw, 112px);
          height: clamp(86px, 8vw, 112px);
          overflow: visible;
        }
        .why-offscreen .why-anim-float,
        .why-offscreen .why-anim-check,
        .why-offscreen .why-anim-sparkle,
        .why-offscreen .why-anim-truck,
        .why-offscreen .why-anim-wheel,
        .why-offscreen .why-anim-speed-1,
        .why-offscreen .why-anim-speed-2,
        .why-offscreen .why-anim-speed-3,
        .why-offscreen .why-anim-orbit,
        .why-offscreen .why-anim-ping,
        .why-offscreen .why-anim-headset,
        .why-offscreen .why-anim-dot-1,
        .why-offscreen .why-anim-dot-2,
        .why-offscreen .why-anim-dot-3 {
          animation-play-state: paused !important;
        }

        /* 1. Warranty shield + drawing checkmark */
        .why-anim-float {
          animation: whyFloat 3.6s ease-in-out infinite;
          transform-origin: 28px 28px;
        }
        .why-anim-check {
          stroke-dasharray: 26;
          stroke-dashoffset: 0;
          animation: whyCheckDraw 3.4s ease-in-out infinite;
        }
        .why-anim-sparkle {
          transform-origin: 46px 13px;
          animation: whySparkle 2.8s ease-in-out infinite;
        }

        /* 2. Delivery truck + rotating wheels + speed lines */
        .why-anim-truck {
          animation: whyTruckBounce 1.1s ease-in-out infinite;
        }
        .why-anim-wheel {
          animation: whyWheelSpin 1.8s linear infinite;
        }
        .why-anim-speed-1 {
          animation: whySpeedLine 1.5s ease-in-out infinite;
        }
        .why-anim-speed-2 {
          animation: whySpeedLine 1.5s ease-in-out 0.25s infinite;
        }
        .why-anim-speed-3 {
          animation: whySpeedLine 1.5s ease-in-out 0.5s infinite;
        }

        /* 3. Globe orbit + pulsing dealer pin */
        .why-anim-orbit {
          stroke-dasharray: 48;
          stroke-dashoffset: 0;
          animation: whyOrbitDraw 3.4s ease-in-out infinite;
        }
        .why-anim-ping {
          transform-origin: 41.5px 15.5px;
          animation: whyPinPulse 2.4s ease-out infinite;
        }

        /* 4. Headset gentle bob + bouncing typing dots */
        .why-anim-headset {
          transform-origin: 28px 28px;
          animation: whyFloat 4s ease-in-out infinite;
        }
        .why-anim-dot-1 {
          animation: whyDotBounce 1.5s ease-in-out 0s infinite;
        }
        .why-anim-dot-2 {
          animation: whyDotBounce 1.5s ease-in-out 0.2s infinite;
        }
        .why-anim-dot-3 {
          animation: whyDotBounce 1.5s ease-in-out 0.4s infinite;
        }

        @keyframes whyFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2.5px); }
        }
        @keyframes whyCheckDraw {
          0%, 15% { stroke-dashoffset: 26; opacity: 0.4; }
          45%, 82% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes whySparkle {
          0%, 100% { opacity: 0.25; transform: scale(0.75); }
          50% { opacity: 1; transform: scale(1.15); }
        }
        @keyframes whyTruckBounce {
          0%, 100% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(-1.5px) translateX(1px); }
        }
        @keyframes whyWheelSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes whySpeedLine {
          0% { opacity: 0; transform: translateX(3px); }
          40% { opacity: 0.9; transform: translateX(0); }
          100% { opacity: 0; transform: translateX(-4px); }
        }
        @keyframes whyOrbitDraw {
          0%, 12% { stroke-dashoffset: 48; opacity: 0.35; }
          50%, 84% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes whyPinPulse {
          0% { transform: scale(0.6); opacity: 0.85; }
          75%, 100% { transform: scale(1.55); opacity: 0; }
        }
        @keyframes whyDotBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.45; }
          30% { transform: translateY(-3px); opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .why-anim-float,
          .why-anim-check,
          .why-anim-sparkle,
          .why-anim-truck,
          .why-anim-wheel,
          .why-anim-speed-1,
          .why-anim-speed-2,
          .why-anim-speed-3,
          .why-anim-orbit,
          .why-anim-ping,
          .why-anim-headset,
          .why-anim-dot-1,
          .why-anim-dot-2,
          .why-anim-dot-3 {
            animation: none !important;
            stroke-dashoffset: 0 !important;
            opacity: 1 !important;
          }
          .why-anim-ping {
            opacity: 0.35 !important;
          }
        }
        @media (min-width: 1025px) {
          .why-buy-section {
            min-height: auto;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            padding: clamp(26px, 3.2vh, 40px) clamp(118px, 12.5vw, 220px) clamp(32px, 4.2vh, 48px) !important;
          }
          .why-buy-heading {
            position: relative;
            z-index: 8;
            font-size: clamp(28px, 2.8vw, 42px) !important;
            margin-bottom: clamp(18px, 2.4vh, 28px) !important;
          }
          .why-buy-grid {
            position: relative;
            z-index: 8;
          }
          .why-icon-wrap {
            height: clamp(74px, 8.2vh, 92px);
            margin-bottom: 8px;
          }
          .why-icon-svg {
            width: clamp(72px, 8vh, 90px);
            height: clamp(72px, 8vh, 90px);
          }
        }
        @media (min-width: 1680px) {
          .why-buy-section {
            padding: clamp(28px, 3.4vh, 42px) clamp(64px, 5vw, 96px) clamp(34px, 4.5vh, 52px) !important;
          }
        }
        @media (max-width: 1279px) and (min-width: 1025px) {
          .why-buy-section {
            padding: 24px 112px 32px !important;
          }
          .why-buy-col {
            padding-right: 18px !important;
          }
          .why-buy-col + .why-buy-col {
            padding-left: 18px !important;
          }
          .why-buy-heading {
            font-size: 32px !important;
            margin-bottom: 20px !important;
          }
        }
        @media (max-width: 1024px) {
          .why-buy-section {
            padding: 48px 36px 72px !important;
          }
          .why-buy-heading,
          .why-buy-grid {
            position: relative;
            z-index: 8;
          }
          .why-buy-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            row-gap: 32px !important;
          }
          .why-buy-col:nth-child(odd) {
            border-left: none !important;
            padding-left: 0 !important;
          }
        }
        @media (max-width: 680px) {
          .why-buy-section {
            padding: 40px 24px 64px !important;
          }
          .why-buy-grid {
            display: flex !important;
            flex-direction: column !important;
            gap: 0 !important;
          }
          .why-buy-col {
            padding: 24px 0 !important;
            border-left: none !important;
            border-bottom: 1px solid #E5E5E5;
          }
          .why-buy-col:last-child {
            border-bottom: none;
          }
          .why-buy-col + .why-buy-col {
            border-left: none;
            padding-left: 0;
          }
          .why-buy-heading {
            font-size: 32px !important;
            margin-bottom: 28px !important;
            text-align: left !important;
          }
          .why-icon-wrap {
            height: 92px;
            margin-bottom: 12px;
          }
          .why-icon-svg {
            width: 86px;
            height: 86px;
          }
        }
      `}</style>

      <h2
        ref={headingRef}
        className="why-buy-heading"
        style={{
          margin: "0 0 clamp(38px, 5.5vh, 64px) 0",
          fontFamily: "'Manrope', Helvetica, Arial, sans-serif",
          fontSize: "clamp(32px, 3.8vw, 56px)",
          fontWeight: 400,
          lineHeight: 1.08,
          letterSpacing: "-0.03em",
          color: "#111111",
          maxWidth: "700px",
        }}
      >
        {headingText}
      </h2>

      <div
        ref={columnsRef}
        className="why-buy-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 0,
          maxWidth: "1280px",
          margin: "0 auto",
          width: "100%",
        }}
      >
        {itemsList.map((item, idx) => (
          <div
            key={`${item.title}-${idx}`}
            className="why-buy-col"
            style={{
              paddingRight: "32px",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              boxSizing: "border-box",
            }}
          >
            <div className="why-icon-wrap">
              <WhyBuyAnimatedIcon kind={resolveWhyIconKind(item.title, idx)} />
            </div>

            <h3
              style={{
                fontFamily: "'Manrope', Helvetica, Arial, sans-serif",
                fontWeight: 700,
                fontSize: "17px",
                lineHeight: 1.35,
                letterSpacing: "-0.01em",
                color: "#111111",
                margin: 0,
                WebkitFontSmoothing: "antialiased",
                MozOsxFontSmoothing: "grayscale",
              }}
            >
              {item.title}
            </h3>

            <p
              style={{
                fontFamily: "'Manrope', Helvetica, Arial, sans-serif",
                fontWeight: 400,
                fontSize: "14px",
                lineHeight: 1.5,
                letterSpacing: "0",
                color: "#111111",
                margin: 0,
                WebkitFontSmoothing: "antialiased",
                MozOsxFontSmoothing: "grayscale",
              }}
            >
              {item.description}
            </p>

            {item.linkLabel && (
              <a
                href={item.href || "#"}
                target={item.href?.startsWith("http") ? "_blank" : undefined}
                rel={item.href?.startsWith("http") ? "noopener noreferrer" : undefined}
                className="why-buy-link"
                style={{
                  fontFamily: "'Manrope', Helvetica, Arial, sans-serif",
                  fontWeight: 500,
                  fontSize: "13.5px",
                  lineHeight: 1.3,
                  marginTop: "6px",
                  alignSelf: "flex-start",
                  WebkitFontSmoothing: "antialiased",
                }}
              >
                {item.linkLabel}
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
