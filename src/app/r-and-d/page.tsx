"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";

interface HeroVisualItem {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  tag: string;
  src: string;
  bg: string;
}

const HERO_VISUALS: HeroVisualItem[] = [
  {
    id: "concept-sketches",
    step: "01",
    title: "Concept Sketches & Prototypes",
    subtitle: "Ergonomic Refinement — Industrial design blueprints, variants & Ø35mm cartridge layout.",
    tag: "CONCEPT & DESIGN • ERGONOMIC REFINEMENT",
    src: "/images/r-and-d/concept-sketches-prototype.webp",
    bg: "#1D2226",
  },
  {
    id: "cad-flow-modeling",
    step: "02",
    title: "3D CAD & Flow Modeling",
    subtitle: "Parametric Geometry — PTMT_Faucet_Assembly.dwg sectional cutaway, dimensions & component BOM.",
    tag: "PRODUCT ENGINEERING • PARAMETRIC GEOMETRY",
    src: "/images/r-and-d/cad-ptmt-assembly-dark.webp",
    bg: "#141821",
  },
  {
    id: "exploded-architecture",
    step: "03",
    title: "Exploded Component Architecture",
    subtitle: "Smarter Design. Superior Performance. — Full PTMT internal assembly breakdown.",
    tag: "TESTING & REFINEMENT • PTMT ARCHITECTURE",
    src: "/images/r-and-d/exploded-ptmt-architecture.webp",
    bg: "#E4F3FF",
  },
  {
    id: "fluid-dynamics-lab",
    step: "04",
    title: "Fluid Dynamics & Metallurgy Lab",
    subtitle: "High-pressure hydraulic testing rig verifying zero-leak flow and pressure stability.",
    tag: "RN VALVES & FAUCETS LAB • FLUID DYNAMICS",
    src: "/images/r-and-d/fluid-dynamics-lab.webp",
    bg: "#0F172A",
  },
  {
    id: "philosophy-design-studio",
    step: "05",
    title: "Where Ideas Become Innovation",
    subtitle: "Industrial product design, 3D CAD engineering, and component refinement in our R&D studio.",
    tag: "01 / PHILOSOPHY • INDUSTRIAL DESIGN",
    src: "/images/r-and-d/philosophy-design-studio.webp",
    bg: "#0F172A",
  },
  {
    id: "material-selection",
    step: "06",
    title: "Material Selection",
    subtitle: "High-strength virgin PTMT polymer compounds and carefully sourced brass alloys engineered for thermal & hard-water endurance.",
    tag: "04 / METALLURGY & POLYMERS",
    src: "/images/r-and-d/material-selection-granules.webp",
    bg: "#E5E7EB",
  },
  {
    id: "product-durability",
    step: "07",
    title: "Product Durability",
    subtitle: "Built Strong, Trusted Long — Reinforced wall thicknesses and precision-machined internal threads for years of daily operation.",
    tag: "04 / METALLURGY & POLYMERS",
    src: "/images/r-and-d/product-durability-built-strong.webp",
    bg: "#DCEEFB",
  },
  {
    id: "surface-finish-quality",
    step: "08",
    title: "Surface & Finish Quality",
    subtitle: "Multi-stage surface preparation, precision electroplating, and durable matte & dual-tone finishes built to resist tarnishing and daily wear.",
    tag: "04 / METALLURGY & POLYMERS",
    src: "/images/r-and-d/surface-finish-dual-tone.webp",
    bg: "#18181B",
  },
  {
    id: "quality-assurance-lab",
    step: "09",
    title: "Every Detail. Tested.",
    subtitle: "Multi-station hydraulic rig verifying water pressure, zero leakage, flow performance, durability & finish quality.",
    tag: "05 / QUALITY ASSURANCE • RN LAB",
    src: "/images/r-and-d/quality-assurance-ptmt-lab.webp",
    bg: "#E5E7EB",
  },
  {
    id: "fluid-dynamics-flow",
    step: "10",
    title: "Better Flow. Smarter Water Use.",
    subtitle: "Internal cartridge cutaway & precision aeration engineered for balanced pressure and comfortable, water-efficient flow.",
    tag: "06 / FLUID DYNAMICS • LAMINAR FLOW",
    src: "/images/r-and-d/fluid-dynamics-cutaway.webp",
    bg: "#E3F2FD",
  },
  {
    id: "lifecycle-sketch",
    step: "11",
    title: "01 / Initial Product Sketch",
    subtitle: "G20 Pillar Cock (White-Blue-Dual • 15mm 1/2\") — 360° dimensional concept & ergonomic sketch.",
    tag: "07 / PRODUCT LIFECYCLE • CONCEPT",
    src: "/images/r-and-d/lifecycle-g20-sketch.webp",
    bg: "#E8ECEF",
  },
  {
    id: "lifecycle-cad",
    step: "12",
    title: "02 / 3D CAD Engineering",
    subtitle: "G20 Pillar Cock (White-Blue-Dual) — Parametric wireframe surface modeling and precision internal geometry verification.",
    tag: "07 / PRODUCT LIFECYCLE • DESIGN",
    src: "/images/r-and-d/lifecycle-ptmt-cad.webp",
    bg: "#DDE4EC",
  },
  {
    id: "lifecycle-finished",
    step: "13",
    title: "03 / Finished Product",
    subtitle: "Production-ready RN G20 Pillar Cock (White-Blue-Dual) crafted for everyday durability and style.",
    tag: "07 / PRODUCT LIFECYCLE • MANUFACTURING",
    src: "/images/r-and-d/lifecycle-ptmt-finished.webp",
    bg: "#E5E7EB",
  },
  {
    id: "innovation-every-home",
    step: "14",
    title: "Innovation That Flows Into Every Home",
    subtitle: "Thoughtfully engineered bath fittings designed for everyday performance, durability & water conservation.",
    tag: "RN VALVES & FAUCETS • ARCHITECTURAL LIVING",
    src: "/images/r-and-d/innovation-every-home-rn.webp",
    bg: "#D6CFC7",
  },
];

export default function ResearchAndDevelopmentPage() {
  const [lightboxVisual, setLightboxVisual] = useState<HeroVisualItem | null>(null);

  const openVisualById = (id: string) => {
    const found = HERO_VISUALS.find((v) => v.id === id);
    if (found) setLightboxVisual(found);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openVisualById(id);
    }
  };

  const navigateLightbox = (direction: -1 | 1) => {
    setLightboxVisual((current) => {
      if (!current) return null;
      const idx = HERO_VISUALS.findIndex((v) => v.id === current.id);
      const nextIdx = (idx + direction + HERO_VISUALS.length) % HERO_VISUALS.length;
      return HERO_VISUALS[nextIdx];
    });
  };

  const isLightboxOpen = lightboxVisual !== null;

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxVisual(null);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateLightbox(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateLightbox(-1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen]);

  useEffect(() => {
    document.body.style.overflow = isLightboxOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isLightboxOpen]);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#FFFFFF",
        color: "#111827",
        fontFamily: "var(--font-manrope), 'Manrope', system-ui, -apple-system, sans-serif",
        overflowX: "hidden",
      }}
    >
      <Header />
      <main>

      {/* ══════════════════════════════════════════════════════════════════════
          1. LIGHT ARCHITECTURAL R&D HERO — RESEARCH & DEVELOPMENT, ENGINEERED FOR EVERYDAY EXCELLENCE
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        data-header-theme="light"
        style={{
          position: "relative",
          width: "100%",
          paddingTop: "clamp(108px, 9.2vw, 134px)",
          paddingBottom: "0px",
          background: "linear-gradient(115deg, #FFFFFF 0%, #F7FBFF 48%, #EBF6FF 100%)",
          color: "#0A1D2D",
          overflow: "hidden",
        }}
      >
        {/* Soft Diagonal Flowing Sky-Blue Ribbon Backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          <defs>
            <linearGradient id="rndHeroWave1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#DCEFFF" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#BFE3FF" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="rndHeroWave2" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E6F4FF" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 540 0 C 460 220, 380 480, 260 720 L 1440 720 L 1440 0 Z"
            fill="url(#rndHeroWave1)"
          />
          <path
            d="M 0 460 C 260 390, 520 560, 860 510 C 1140 468, 1310 380, 1440 340 L 1440 720 L 0 720 Z"
            fill="url(#rndHeroWave2)"
          />
        </svg>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            maxWidth: "1380px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          {/* Main Asymmetric 2-Column Hero Split */}
          <div className="rnd-light-hero-grid">
            {/* ── LEFT COLUMN: Editorial Headline, Copy & CTA ── */}
            <div className="rnd-light-hero-left">
              {/* Eyebrow: R & D ────── */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "14px",
                  marginBottom: "22px",
                }}
              >
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 800,
                    letterSpacing: "0.22em",
                    color: "#0095D9",
                    textTransform: "uppercase",
                  }}
                >
                  R &amp; D
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    width: "58px",
                    height: "1.5px",
                    background:
                      "linear-gradient(90deg, rgba(0, 174, 239, 0.7) 0%, rgba(0, 174, 239, 0.1) 100%)",
                  }}
                />
              </div>

              {/* Bold 3-Line Headline */}
              <h1
                style={{
                  margin: "0 0 22px 0",
                  fontSize: "clamp(32px, 3.65vw, 52px)",
                  fontWeight: 800,
                  lineHeight: 1.12,
                  letterSpacing: "-0.025em",
                  color: "#0A1D2D",
                }}
              >
                Research &amp; Development,
                <br />
                engineered for everyday
                <br />
                <span style={{ color: "#00AEEF" }}>excellence.</span>
              </h1>

              {/* Clean Subtext */}
              <p
                style={{
                  margin: "0 0 32px 0",
                  fontSize: "clamp(14.5px, 1.08vw, 16.5px)",
                  lineHeight: 1.72,
                  color: "#475569",
                  maxWidth: "460px",
                  fontWeight: 500,
                }}
              >
                A focused innovation process that blends design, durability and precision
                engineering to deliver faucets with superior performance and long-lasting
                reliability.
              </p>

              {/* Primary CTA Button */}
              <div>
                <a
                  href="#rnd-innovation-lab"
                  className="rnd-primary-cta"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "13px 26px",
                    borderRadius: "10px",
                    background: "linear-gradient(135deg, #00AEEF 0%, #0088CC 100%)",
                    color: "#FFFFFF",
                    fontSize: "14.5px",
                    fontWeight: 700,
                    textDecoration: "none",
                    boxShadow: "0 10px 26px rgba(0, 174, 239, 0.28)",
                    transition: "transform 0.22s ease, box-shadow 0.22s ease",
                  }}
                >
                  <span>Explore Our Process</span>
                  <span style={{ fontSize: "16px", lineHeight: 1 }}>→</span>
                </a>
              </div>
            </div>

            {/* ── RIGHT COLUMN: Slanted Architectural 3-Card Collage ── */}
            <div className="rnd-collage-wrap">
              {/* TOP WIDE SLANTED CARD: 3D CAD Monitor on Desk */}
              <div
                className="rnd-slant-card rnd-slant-top"
                onClick={() => openVisualById("cad-flow-modeling")}
                role="button"
                tabIndex={0}
                aria-label="Inspect 3D CAD and Flow Modeling in full view"
                onKeyDown={(e) => handleCardKeyDown(e, "cad-flow-modeling")}
              >
                <div className="rnd-slant-inner" style={{ background: "#141821", padding: "0" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/r-and-d/cad-ptmt-assembly-dark.webp"
                    alt="3D CAD and Flow Modeling — RN PTMT Faucet Assembly Design"
                    className="rnd-collage-img"
                    decoding="async"
                    fetchPriority="high"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center",
                      display: "block",
                    }}
                  />
                </div>
                <span className="rnd-light-zoom-pill">3D CAD View ↗</span>
              </div>

              {/* BOTTOM ROW: 2 Side-by-Side Slanted Cards overlapping slightly upward */}
              <div className="rnd-slant-bottom-row">
                {/* Bottom-Left: Concept Sketches & Aura Basin Tap Blueprint */}
                <div
                  className="rnd-slant-card rnd-slant-bottom"
                  onClick={() => openVisualById("concept-sketches")}
                  role="button"
                  tabIndex={0}
                  aria-label="Inspect Concept Sketches and Blueprint in full view"
                  onKeyDown={(e) => handleCardKeyDown(e, "concept-sketches")}
                >
                  <div className="rnd-slant-inner" style={{ background: "#1D2226", padding: "4px 18px" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/r-and-d/concept-sketches-prototype.webp"
                      alt="Aura Basin Tap — Industrial Design Concept & Blueprint"
                      className="rnd-collage-img"
                      decoding="async"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  </div>
                  <span className="rnd-light-zoom-pill">Blueprint ↗</span>
                </div>

                {/* Bottom-Right: Exploded PTMT Component Architecture */}
                <div
                  className="rnd-slant-card rnd-slant-bottom"
                  onClick={() => openVisualById("exploded-architecture")}
                  role="button"
                  tabIndex={0}
                  aria-label="Inspect Exploded PTMT Component Architecture in full view"
                  onKeyDown={(e) => handleCardKeyDown(e, "exploded-architecture")}
                >
                  <div
                    className="rnd-slant-inner"
                    style={{
                      background: "linear-gradient(180deg, #E3F3FF 0%, #EEF8FF 58%, #DAF0FF 100%)",
                      padding: "6px 18px",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/r-and-d/exploded-ptmt-architecture.webp"
                      alt="Exploded PTMT Faucet Component Architecture"
                      className="rnd-collage-img"
                      decoding="async"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  </div>
                  <span className="rnd-light-zoom-pill">Exploded View ↗</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── BOTTOM 3-STEP HORIZONTAL PROCESS STRIP (01 | 02 | 03) ── */}
          <div className="rnd-hero-steps-bar">
            <button
              type="button"
              className="rnd-hero-step-item"
              onClick={() => openVisualById("concept-sketches")}
            >
              <span className="rnd-step-icon-wrap" aria-hidden="true">
                <svg
                  aria-hidden="true"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#00AEEF"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 3l5 5L8 21H3v-5L16 3z" />
                  <path d="M13 6l5 5" />
                  <path d="M3 21h18" />
                </svg>
              </span>
              <span className="rnd-step-num">01</span>
              <span className="rnd-step-label">Concept &amp; Design</span>
            </button>

            <button
              type="button"
              className="rnd-hero-step-item"
              onClick={() => openVisualById("cad-flow-modeling")}
            >
              <span className="rnd-step-icon-wrap" aria-hidden="true">
                <svg
                  aria-hidden="true"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#00AEEF"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                  <path d="M12 7l3 2v3l-3 2-3-2V9l3-2z" />
                </svg>
              </span>
              <span className="rnd-step-num">02</span>
              <span className="rnd-step-label">Product Engineering</span>
            </button>

            <button
              type="button"
              className="rnd-hero-step-item"
              onClick={() => openVisualById("exploded-architecture")}
            >
              <span className="rnd-step-icon-wrap" aria-hidden="true">
                <svg
                  aria-hidden="true"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#00AEEF"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="3.2" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </span>
              <span className="rnd-step-num">03</span>
              <span className="rnd-step-label">Testing &amp; Refinement</span>
            </button>
          </div>
        </div>

        {/* Soft Pale-Blue Wave Footer Accent at Base of Hero */}
        <div style={{ position: "relative", width: "100%", height: "52px", marginTop: "12px", overflow: "hidden" }}>
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            style={{ width: "100%", height: "100%", display: "block" }}
          >
            <path
              d="M0,18 C240,62 560,68 920,42 C1180,22 1330,10 1440,6 L1440,70 L0,70 Z"
              fill="#D9EEFF"
              opacity="0.72"
            />
            <path
              d="M0,44 C320,70 760,64 1140,40 C1280,31 1375,24 1440,22 L1440,70 L0,70 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          2. SECOND HERO SECTION — ENGINEERING BETTER WATER EXPERIENCES
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-innovation-lab"
        data-header-theme="light"
        style={{
          position: "relative",
          width: "100%",
          padding: "clamp(64px, 7.5vw, 112px) 0",
          background:
            "linear-gradient(105deg, #FFFFFF 0%, #FAFCFF 48%, #EEF6FF 100%)",
          color: "#0A1D2D",
          overflow: "hidden",
        }}
      >
        {/* Subtle Architectural Engineering Graph-Grid Overlay */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(18, 60, 105, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(18, 60, 105, 0.045) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          <div className="rnd-sec2-grid">
            {/* Left Copy Column */}
            <div>
              {/* Eyebrow: ── R&D & INNOVATION */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "22px",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: "26px",
                    height: "1.5px",
                    backgroundColor: "#123C69",
                  }}
                />
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: "#1E3A5F",
                    textTransform: "uppercase",
                  }}
                >
                  R&amp;D &amp; INNOVATION
                </span>
              </div>

              {/* Bold Editorial Headline */}
              <h2
                style={{
                  margin: "0 0 22px 0",
                  fontSize: "clamp(32px, 3.7vw, 52px)",
                  fontWeight: 800,
                  lineHeight: 1.12,
                  letterSpacing: "-0.025em",
                  color: "#111827",
                }}
              >
                Engineering Better
                <br />
                Water Experiences.
              </h2>

              {/* Supporting Paragraph */}
              <p
                style={{
                  margin: "0 0 34px 0",
                  fontSize: "clamp(15px, 1.12vw, 17px)",
                  lineHeight: 1.72,
                  color: "#475569",
                  maxWidth: "490px",
                  fontWeight: 500,
                }}
              >
                Every faucet begins with an idea. Through research, engineering and
                precision testing, we transform ideas into reliable water solutions.
              </p>

              {/* CTA Button + Lab Caption */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "20px",
                }}
              >
                <a
                  href="#rnd-philosophy"
                  className="rnd-sec2-cta"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "13px 24px",
                    borderRadius: "6px",
                    background: "#123C69",
                    color: "#FFFFFF",
                    fontSize: "14px",
                    fontWeight: 700,
                    textDecoration: "none",
                    boxShadow: "0 10px 24px rgba(18, 60, 105, 0.22)",
                    transition: "background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease",
                  }}
                >
                  <span>Explore Our Innovation</span>
                  <span style={{ fontSize: "15px", lineHeight: 1 }}>↓</span>
                </a>

                <span
                  style={{
                    fontSize: "11.5px",
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    color: "#64748B",
                    textTransform: "uppercase",
                  }}
                >
                  RN VALVES &amp; FAUCETS LAB
                </span>
              </div>
            </div>

            {/* Right Lab Showcase Photo Card */}
            <div
              className="rnd-sec2-photo-card"
              onClick={() => openVisualById("fluid-dynamics-lab")}
              role="button"
              tabIndex={0}
              aria-label="Inspect Fluid Dynamics and Metallurgy Lab in full view"
              onKeyDown={(e) => handleCardKeyDown(e, "fluid-dynamics-lab")}
              style={{
                position: "relative",
                borderRadius: "10px",
                overflow: "hidden",
                boxShadow: "0 22px 52px rgba(10, 29, 45, 0.14)",
                border: "1px solid rgba(18, 60, 105, 0.08)",
                background: "#0F172A",
                cursor: "pointer",
                aspectRatio: "16 / 10",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/r-and-d/fluid-dynamics-lab.webp"
                alt="RN Valves & Faucets Fluid Dynamics & Metallurgy Testing Lab"
                className="rnd-sec2-img"
                loading="lazy"
                decoding="async"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />

              {/* Bottom-Left Floating White Caption Badge */}
              <div
                style={{
                  position: "absolute",
                  left: "18px",
                  bottom: "18px",
                  background: "rgba(255, 255, 255, 0.94)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  padding: "11px 18px",
                  borderRadius: "4px",
                  boxShadow: "0 8px 24px rgba(10, 29, 45, 0.16)",
                }}
              >
                <span
                  style={{
                    fontSize: "11.5px",
                    fontWeight: 800,
                    letterSpacing: "0.12em",
                    color: "#1E293B",
                    textTransform: "uppercase",
                  }}
                >
                  FLUID DYNAMICS &amp; METALLURGY
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          3. THIRD SECTION — 01 / PHILOSOPHY: WHERE IDEAS BECOME INNOVATION
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-philosophy"
        data-header-theme="light"
        style={{
          width: "100%",
          padding: "clamp(68px, 7.5vw, 116px) 0",
          background: "#F7F9FC",
          color: "#0A1D2D",
          borderTop: "1px solid rgba(18, 60, 105, 0.06)",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          <div className="rnd-sec3-grid">
            {/* Left Photo Column */}
            <div
              className="rnd-sec3-photo-card"
              onClick={() => openVisualById("philosophy-design-studio")}
              role="button"
              tabIndex={0}
              aria-label="Inspect R&D Industrial Product Design Studio in full view"
              onKeyDown={(e) => handleCardKeyDown(e, "philosophy-design-studio")}
              style={{
                position: "relative",
                borderRadius: "8px",
                overflow: "hidden",
                boxShadow: "0 18px 46px rgba(10, 29, 45, 0.11)",
                border: "1px solid rgba(18, 60, 105, 0.08)",
                background: "#0F172A",
                cursor: "pointer",
                aspectRatio: "16 / 10",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/r-and-d/philosophy-design-studio.webp"
                alt="RN Valves & Faucets R&D Industrial Product Design Studio"
                className="rnd-sec3-img"
                loading="lazy"
                decoding="async"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />
            </div>

            {/* Right Editorial Philosophy Column */}
            <div style={{ maxWidth: "560px" }}>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#1E3A5F",
                  textTransform: "uppercase",
                  marginBottom: "18px",
                }}
              >
                01 / PHILOSOPHY
              </div>

              <h2
                style={{
                  margin: "0 0 24px 0",
                  fontSize: "clamp(30px, 3.3vw, 44px)",
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                  color: "#111827",
                }}
              >
                Where Ideas Become
                <br />
                Innovation.
              </h2>

              <p
                style={{
                  margin: "0 0 20px 0",
                  fontSize: "clamp(15px, 1.08vw, 16.5px)",
                  lineHeight: 1.75,
                  color: "#475569",
                  fontWeight: 500,
                }}
              >
                At RN Valves &amp; Faucets, innovation is rooted in practical engineering. We
                combine industrial product design, material research, precision engineering,
                and real-world testing to develop dependable PTMT and CP bath fittings.
              </p>

              <p
                style={{
                  margin: 0,
                  fontSize: "clamp(14.5px, 1.04vw, 16px)",
                  lineHeight: 1.75,
                  color: "#64748B",
                  fontWeight: 400,
                }}
              >
                Every component—from internal valve cartridges to exterior PTMT and chrome
                finishes—is refined to perform reliably across diverse Indian water
                conditions, delivering enduring quality for modern homes and commercial
                spaces.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          4. FOURTH SECTION — 02 / METHODOLOGY: OUR INNOVATION PROCESS
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-methodology"
        data-header-theme="light"
        style={{
          width: "100%",
          padding: "clamp(68px, 7.5vw, 112px) 0",
          background: "#FFFFFF",
          color: "#0A1D2D",
          borderTop: "1px solid rgba(18, 60, 105, 0.06)",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          {/* Section Header */}
          <div style={{ marginBottom: "clamp(40px, 4.8vw, 60px)" }}>
            <div
              style={{
                fontSize: "11.5px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#1E3A5F",
                textTransform: "uppercase",
                marginBottom: "14px",
              }}
            >
              02 / METHODOLOGY
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: "clamp(28px, 3.1vw, 42px)",
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
                color: "#111827",
              }}
            >
              Our Innovation Process
            </h2>
          </div>

          {/* 4-Column Step Grid */}
          <div className="rnd-sec4-grid">
            {/* Step 01 — Research */}
            <div className="rnd-sec4-item">
              <div className="rnd-sec4-meta">
                <span className="rnd-sec4-step-tag">01 — RESEARCH</span>
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1E3A5F"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 18h8" />
                  <path d="M3 22h18" />
                  <path d="M14 22a7 7 0 1 0 0-14h-1" />
                  <path d="M9 14h2" />
                  <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
                  <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
                </svg>
              </div>
              <h3 className="rnd-sec4-title">Research</h3>
              <p className="rnd-sec4-desc">
                Understanding customer needs, water conditions and product requirements.
              </p>
            </div>

            {/* Step 02 — Design */}
            <div className="rnd-sec4-item">
              <div className="rnd-sec4-meta">
                <span className="rnd-sec4-step-tag">02 — DESIGN</span>
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1E3A5F"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="5" r="2" />
                  <path d="M10.8 6.8L6 21" />
                  <path d="M13.2 6.8L18 21" />
                  <path d="M8 15h8" />
                </svg>
              </div>
              <h3 className="rnd-sec4-title">Design</h3>
              <p className="rnd-sec4-desc">
                Developing product concepts, CAD models and engineering designs.
              </p>
            </div>

            {/* Step 03 — Development */}
            <div className="rnd-sec4-item">
              <div className="rnd-sec4-meta">
                <span className="rnd-sec4-step-tag">03 — DEVELOPMENT</span>
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1E3A5F"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
              </div>
              <h3 className="rnd-sec4-title">Development</h3>
              <p className="rnd-sec4-desc">
                Creating prototypes and refining product performance.
              </p>
            </div>

            {/* Step 04 — Testing */}
            <div className="rnd-sec4-item">
              <div className="rnd-sec4-meta">
                <span className="rnd-sec4-step-tag">04 — TESTING</span>
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1E3A5F"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2l2.4 2.4 3.4-.5.9 3.3 3.1 1.4-1.4 3.1 1.4 3.1-3.1 1.4-.9 3.3-3.4-.5L12 22l-2.4-2.4-3.4.5-.9-3.3-3.1-1.4 1.4-3.1-1.4-3.1 3.1-1.4.9-3.3 3.4.5L12 2z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </div>
              <h3 className="rnd-sec4-title">Testing</h3>
              <p className="rnd-sec4-desc">
                Evaluating durability, functionality and product quality.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          5. FIFTH SECTION — 03 / ENGINEERING & CAD: DESIGNED WITH PURPOSE. ENGINEERED WITH PRECISION.
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-engineering-cad"
        data-header-theme="dark"
        style={{
          width: "100%",
          padding: "clamp(72px, 8vw, 118px) 0",
          background: "#151821",
          color: "#FFFFFF",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          {/* Section Header Row */}
          <div className="rnd-sec5-header">
            <div>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#7DD3FC",
                  textTransform: "uppercase",
                  marginBottom: "14px",
                }}
              >
                03 / ENGINEERING &amp; CAD
              </div>
              <h2
                style={{
                  margin: "0 0 12px 0",
                  fontSize: "clamp(28px, 3.2vw, 44px)",
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                  color: "#FFFFFF",
                  maxWidth: "680px",
                }}
              >
                Designed with Purpose. Engineered with Precision.
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "14.5px",
                  lineHeight: 1.65,
                  color: "rgba(226, 232, 240, 0.72)",
                  maxWidth: "660px",
                }}
              >
                Backed by our in-house CNC Tool Room &amp; Precision Mould Engineering
                facility in Sahibabad—enabling rapid prototyping and proprietary dual-tone
                PTMT &amp; CP brass architectures.
              </p>
            </div>

            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "rgba(255, 255, 255, 0.58)",
                textTransform: "uppercase",
                paddingBottom: "6px",
              }}
            >
              TECHNICAL ARCHITECTURE
            </div>
          </div>

          {/* 2-Column Asymmetric Architecture Grid */}
          <div className="rnd-sec5-grid">
            {/* LEFT LARGE PANEL: Exploded Component Architecture */}
            <div
              className="rnd-sec5-col-left"
              onClick={() => openVisualById("exploded-architecture")}
              role="button"
              tabIndex={0}
              aria-label="Inspect Exploded Component Architecture in full view"
              onKeyDown={(e) => handleCardKeyDown(e, "exploded-architecture")}
            >
              <div
                className="rnd-sec5-media-frame"
                style={{
                  flex: 1,
                  minHeight: "clamp(380px, 38vw, 540px)",
                  background: "linear-gradient(180deg, #DCF0FF 0%, #EAF6FF 55%, #D7ECFF 100%)",
                  padding: "clamp(12px, 1.6vw, 20px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/r-and-d/exploded-ptmt-architecture.webp"
                  alt="Exploded Component Architecture — Internal Cartridge & Valve Body"
                  className="rnd-sec5-img"
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: "100%",
                    height: "100%",
                    maxHeight: "520px",
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              </div>

              <div className="rnd-sec5-caption-row">
                <span className="rnd-sec5-caption-left">EXPLODED COMPONENT ARCHITECTURE</span>
                <span className="rnd-sec5-caption-right">Internal Cartridge &amp; Valve Body</span>
              </div>
            </div>

            {/* RIGHT STACKED COLUMN: 3D CAD & Flow Modeling + Concept Sketches & Prototypes */}
            <div className="rnd-sec5-col-right">
              {/* Top-Right Panel: 3D CAD & Flow Modeling */}
              <div
                className="rnd-sec5-card-wrap"
                onClick={() => openVisualById("cad-flow-modeling")}
                role="button"
                tabIndex={0}
                aria-label="Inspect 3D CAD and Flow Modeling in full view"
                onKeyDown={(e) => handleCardKeyDown(e, "cad-flow-modeling")}
              >
                <div
                  className="rnd-sec5-media-frame"
                  style={{
                    background: "#0E1117",
                    aspectRatio: "16 / 9.2",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/r-and-d/cad-ptmt-assembly-dark.webp"
                    alt="3D CAD & Flow Modeling — Parametric Geometry"
                    className="rnd-sec5-img"
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center",
                      display: "block",
                    }}
                  />
                </div>
                <div className="rnd-sec5-caption-row">
                  <span className="rnd-sec5-caption-left">3D CAD &amp; FLOW MODELING</span>
                  <span className="rnd-sec5-caption-right">Parametric Geometry</span>
                </div>
              </div>

              {/* Bottom-Right Panel: Concept Sketches & Prototypes */}
              <div
                className="rnd-sec5-card-wrap"
                onClick={() => openVisualById("concept-sketches")}
                role="button"
                tabIndex={0}
                aria-label="Inspect Concept Sketches and Prototypes in full view"
                onKeyDown={(e) => handleCardKeyDown(e, "concept-sketches")}
              >
                <div
                  className="rnd-sec5-media-frame"
                  style={{
                    background: "#1C2125",
                    aspectRatio: "16 / 9.8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/r-and-d/concept-sketches-prototype.webp"
                    alt="Concept Sketches & Prototypes — Ergonomic Refinement"
                    className="rnd-sec5-img"
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center",
                      display: "block",
                    }}
                  />
                </div>
                <div className="rnd-sec5-caption-row">
                  <span className="rnd-sec5-caption-left">CONCEPT SKETCHES &amp; PROTOTYPES</span>
                  <span className="rnd-sec5-caption-right">Ergonomic Refinement</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          6. SIXTH SECTION — 04 / METALLURGY & POLYMERS: MATERIAL MATTERS
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-material-matters"
        data-header-theme="light"
        style={{
          width: "100%",
          padding: "clamp(72px, 8vw, 118px) 0",
          background: "#FFFFFF",
          color: "#0A1D2D",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          {/* Top 2-Column Editorial Header */}
          <div className="rnd-sec6-header">
            <div>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#1E3A5F",
                  textTransform: "uppercase",
                  marginBottom: "14px",
                }}
              >
                04 / METALLURGY &amp; POLYMERS
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(30px, 3.3vw, 44px)",
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                  color: "#111827",
                }}
              >
                Material Matters.
              </h2>
            </div>

            <p
              style={{
                margin: 0,
                maxWidth: "560px",
                fontSize: "clamp(14.5px, 1.05vw, 16px)",
                lineHeight: 1.72,
                color: "#475569",
                fontWeight: 500,
              }}
            >
              From engineered virgin PTMT polymers and high-grade brass alloys to precision
              multi-layer finishes, every material is selected for structural integrity and
              long-term corrosion resistance.
            </p>
          </div>

          {/* 3-Column Material Showcase Grid */}
          <div className="rnd-sec6-grid">
            {[
              {
                visualId: "material-selection",
                src: "/images/r-and-d/material-selection-granules.webp",
                alt: "Material Selection — Virgin Engineering PTMT Polymer Granules & Compounds",
                title: "Material Selection",
                desc: "High-strength virgin PTMT polymer compounds and carefully sourced brass alloys engineered to withstand thermal variations and hard-water environments.",
              },
              {
                visualId: "product-durability",
                src: "/images/r-and-d/product-durability-built-strong.webp",
                alt: "Product Durability — Built Strong Trusted Long RN Faucets",
                title: "Product Durability",
                desc: "Reinforced wall thicknesses and precision-machined internal threads ensure mechanical stability through years of daily operation.",
                fit: "contain" as const,
                frameBg: "linear-gradient(135deg, #D9ECFA 0%, #EAF4FC 100%)",
              },
              {
                visualId: "surface-finish-quality",
                src: "/images/r-and-d/surface-finish-dual-tone.webp",
                alt: "Surface & Finish Quality — RN Dual-Tone Matte & Brushed Metallic Faucet Finish",
                title: "Surface & Finish Quality",
                desc: "Multi-stage surface preparation, precision electroplating, and durable matte & dual-tone finishes resist tarnishing, corrosion, and everyday wear.",
              },
            ].map((card) => (
              <article
                key={card.title}
                className="rnd-sec6-card"
                onClick={() => openVisualById(card.visualId)}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${card.title} in full view`}
                onKeyDown={(e) => handleCardKeyDown(e, card.visualId)}
              >
                <div
                  className="rnd-sec6-media-frame"
                  style={card.frameBg ? { background: card.frameBg } : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.src}
                    alt={card.alt}
                    className="rnd-sec6-img"
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: card.fit || "cover",
                      objectPosition: "center",
                      display: "block",
                    }}
                  />
                </div>
                <div className="rnd-sec6-divider" />
                <h3 className="rnd-sec6-title">{card.title}</h3>
                <p className="rnd-sec6-desc">{card.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          7. SEVENTH SECTION — 05 / QUALITY ASSURANCE: EVERY DETAIL. TESTED.
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-quality-assurance"
        data-header-theme="light"
        style={{
          width: "100%",
          padding: "clamp(72px, 8vw, 118px) 0",
          background: "#F7F9FC",
          color: "#0A1D2D",
          borderTop: "1px solid rgba(18, 60, 105, 0.06)",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          <div className="rnd-sec7-grid">
            {/* Left Column: Heading + 9 Testing Verification Rows */}
            <div>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#1E3A5F",
                  textTransform: "uppercase",
                  marginBottom: "14px",
                }}
              >
                05 / QUALITY ASSURANCE
              </div>

              <h2
                style={{
                  margin: "0 0 14px 0",
                  fontSize: "clamp(30px, 3.3vw, 44px)",
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                  color: "#111827",
                }}
              >
                Every Detail. Tested.
              </h2>

              <p
                style={{
                  margin: "0 0 36px 0",
                  fontSize: "clamp(15px, 1.08vw, 16.5px)",
                  lineHeight: 1.68,
                  color: "#64748B",
                  fontWeight: 400,
                }}
              >
                Quality is built into every stage of product development.
              </p>

              {/* 9 Hairline Testing Rows */}
              <div style={{ borderTop: "1px solid #E2E8F0" }}>
                {/* 1. Water pressure testing */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Water pressure testing</div>
                    <div className="rnd-sec7-row-sub">High-pressure hydrostatic &amp; surge pressure endurance</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M12 14l4-4" />
                    <path d="M3.34 19a10 10 0 1 1 17.32 0Z" />
                  </svg>
                </div>

                {/* 2. Leakage testing */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Pneumatic &amp; hydraulic leakage testing</div>
                    <div className="rnd-sec7-row-sub">100% online air-under-water zero-drip verification</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                  </svg>
                </div>

                {/* 3. Flow performance testing */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Flow performance &amp; aeration testing</div>
                    <div className="rnd-sec7-row-sub">LPM discharge rate, laminar stream &amp; acoustic balance</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
                    <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
                    <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
                  </svg>
                </div>

                {/* 4. Cartridge life-cycle & durability testing */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Cartridge life-cycle &amp; durability testing</div>
                    <div className="rnd-sec7-row-sub">Automated on/off mechanical fatigue &amp; smooth torque validation</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                    <path d="M16 16h5v5" />
                  </svg>
                </div>

                {/* 5. Load-bearing & impact strength testing */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Load-bearing &amp; structural strength testing</div>
                    <div className="rnd-sec7-row-sub">Static dead-weight load, handle torque &amp; impact resistance</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>

                {/* 6. Thermal shock & temperature resistance testing */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Thermal shock &amp; hot-cold cycle testing</div>
                    <div className="rnd-sec7-row-sub">Dimensional stability across extreme hot &amp; cold water conditions</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
                  </svg>
                </div>

                {/* 7. Salt-spray & corrosion resistance testing */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Salt-spray &amp; corrosion resistance testing</div>
                    <div className="rnd-sec7-row-sub">NSS chamber validation against hard water, scale &amp; coastal humidity</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M10 2v7.31" />
                    <path d="M14 9.3V1.99" />
                    <path d="M8.5 2h7" />
                    <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
                    <path d="M5.52 16h12.96" />
                  </svg>
                </div>

                {/* 8. Raw material & polymer purity audit */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Raw material &amp; polymer purity testing</div>
                    <div className="rnd-sec7-row-sub">100% virgin PTMT Melt Flow Index (MFI) &amp; brass composition audit</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M6 18h8" />
                    <path d="M3 22h18" />
                    <path d="M14 22a7 7 0 1 0 0-14h-1" />
                    <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
                  </svg>
                </div>

                {/* 9. Surface finish & dimensional inspection */}
                <div className="rnd-sec7-row">
                  <div>
                    <div className="rnd-sec7-row-label">Surface finish &amp; dimensional inspection</div>
                    <div className="rnd-sec7-row-sub">Plating micron thickness, UV color fastness &amp; precision thread gauge</div>
                  </div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Right Column: Quality Assurance Lab Photo Card */}
            <div
              className="rnd-sec7-photo-card"
              onClick={() => openVisualById("quality-assurance-lab")}
              role="button"
              tabIndex={0}
              aria-label="Inspect Quality Assurance Lab multi-station rig in full view"
              onKeyDown={(e) => handleCardKeyDown(e, "quality-assurance-lab")}
              style={{
                position: "relative",
                borderRadius: "8px",
                overflow: "hidden",
                boxShadow: "0 18px 46px rgba(10, 29, 45, 0.11)",
                border: "1px solid rgba(18, 60, 105, 0.08)",
                background: "#E2E8F0",
                cursor: "pointer",
                aspectRatio: "16 / 10.6",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/r-and-d/quality-assurance-ptmt-lab.webp"
                alt="RN Valves & Faucets Quality Assurance Lab — Multi-Station Pressure Rig"
                className="rnd-sec7-img"
                loading="lazy"
                decoding="async"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          8. EIGHTH SECTION — 06 / FLUID DYNAMICS: BETTER FLOW. SMARTER WATER USE.
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-fluid-dynamics"
        data-header-theme="light"
        style={{
          width: "100%",
          padding: "clamp(72px, 8vw, 118px) 0",
          background: "#FFFFFF",
          color: "#0A1D2D",
          borderTop: "1px solid rgba(18, 60, 105, 0.06)",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          <div className="rnd-sec8-grid">
            {/* Left Photo Column */}
            <div
              className="rnd-sec8-photo-card"
              onClick={() => openVisualById("fluid-dynamics-flow")}
              role="button"
              tabIndex={0}
              aria-label="Inspect Internal Cartridge Cutaway and Aerated Flow in full view"
              onKeyDown={(e) => handleCardKeyDown(e, "fluid-dynamics-flow")}
              style={{
                position: "relative",
                borderRadius: "8px",
                overflow: "hidden",
                boxShadow: "0 18px 46px rgba(10, 29, 45, 0.09)",
                border: "1px solid rgba(18, 60, 105, 0.07)",
                background: "#DCEEFB",
                cursor: "pointer",
                aspectRatio: "4 / 3",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/r-and-d/fluid-dynamics-cutaway.webp"
                alt="RN Valves & Faucets — Internal Cartridge Cutaway & Precision Aerated Water Flow"
                className="rnd-sec8-img"
                loading="lazy"
                decoding="async"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />
            </div>

            {/* Right Editorial Fluid Dynamics Column */}
            <div style={{ maxWidth: "560px" }}>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#1E3A5F",
                  textTransform: "uppercase",
                  marginBottom: "18px",
                }}
              >
                06 / FLUID DYNAMICS
              </div>

              <h2
                style={{
                  margin: "0 0 24px 0",
                  fontSize: "clamp(30px, 3.3vw, 44px)",
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                  color: "#111827",
                }}
              >
                Better Flow. Smarter
                <br />
                Water Use.
              </h2>

              <p
                style={{
                  margin: "0 0 20px 0",
                  fontSize: "clamp(15px, 1.08vw, 16.5px)",
                  lineHeight: 1.75,
                  color: "#475569",
                  fontWeight: 500,
                }}
              >
                Thoughtful internal geometry and precision-engineered aerators transform
                how water moves through every fitting.
              </p>

              <p
                style={{
                  margin: "0 0 24px 0",
                  fontSize: "clamp(14.5px, 1.04vw, 16px)",
                  lineHeight: 1.75,
                  color: "#64748B",
                  fontWeight: 400,
                }}
              >
                By balancing pressure and aeration, our designs resist hard-water scale
                build-up and deliver a consistent, comfortable water-flow experience—from
                low-pressure overhead tanks to high-pressure booster pumps—while supporting
                responsible, efficient water use in everyday life.
              </p>

              {/* Minimal Fluid Dynamics Capability Tags */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                {[
                  "Anti-Scale Hard-Water Ready",
                  "Low-to-High Head Pressure",
                  "Aerated Water-Saving Stream",
                ].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: "7px 13px",
                      borderRadius: "6px",
                      background: "#F4F8FC",
                      border: "1px solid #DCE8F4",
                      color: "#1E3A5F",
                      fontSize: "12px",
                      fontWeight: 700,
                      letterSpacing: "0.02em",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          9. NINTH SECTION — 07 / PRODUCT LIFECYCLE: FROM CONCEPT TO PRODUCT
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-product-lifecycle"
        data-header-theme="light"
        style={{
          width: "100%",
          padding: "clamp(72px, 8vw, 118px) 0",
          background: "#F7F9FC",
          color: "#0A1D2D",
          borderTop: "1px solid rgba(18, 60, 105, 0.06)",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          {/* Section Header */}
          <div style={{ marginBottom: "clamp(38px, 4.5vw, 54px)" }}>
            <div
              style={{
                fontSize: "11.5px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#1E3A5F",
                textTransform: "uppercase",
                marginBottom: "14px",
              }}
            >
              07 / PRODUCT LIFECYCLE
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: "clamp(30px, 3.3vw, 44px)",
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
                color: "#111827",
              }}
            >
              From Concept to Product
            </h2>
          </div>

          {/* 5-Stage Horizontal Timeline Strip */}
          <div className="rnd-sec9-stages">
            {[
              { stage: "STAGE 01", label: "Concept" },
              { stage: "STAGE 02", label: "Design" },
              { stage: "STAGE 03", label: "Prototype" },
              { stage: "STAGE 04", label: "Testing" },
              { stage: "STAGE 05", label: "Manufacturing" },
            ].map((item) => (
              <div key={item.stage} className="rnd-sec9-stage-item">
                <div className="rnd-sec9-stage-tag">{item.stage}</div>
                <div className="rnd-sec9-stage-title">{item.label}</div>
              </div>
            ))}
          </div>

          {/* 3-Column Visual Lifecycle Cards */}
          <div className="rnd-sec9-cards">
            {[
              {
                visualId: "lifecycle-sketch",
                src: "/images/r-and-d/lifecycle-g20-sketch.webp",
                alt: "01 / Initial Product Sketch — RN G20 Pillar Cock White-Blue-Dual",
                caption: "01 / INITIAL PRODUCT SKETCH",
                fit: "contain" as const,
                frameBg: "#E8ECEF",
              },
              {
                visualId: "lifecycle-cad",
                src: "/images/r-and-d/lifecycle-ptmt-cad.webp",
                alt: "02 / 3D CAD Engineering — RN G20 Pillar Cock CAD Model",
                caption: "02 / 3D CAD ENGINEERING",
                fit: "contain" as const,
                frameBg: "#DDE4EC",
              },
              {
                visualId: "lifecycle-finished",
                src: "/images/r-and-d/lifecycle-ptmt-finished.webp",
                alt: "03 / Finished Product — RN G20 Pillar Cock White-Blue-Dual",
                caption: "03 / FINISHED PRODUCT",
                fit: "cover" as const,
                frameBg: "#E2E8F0",
              },
            ].map((card) => (
              <figure
                key={card.caption}
                className="rnd-sec9-card"
                onClick={() => openVisualById(card.visualId)}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${card.caption} in full view`}
                onKeyDown={(e) => handleCardKeyDown(e, card.visualId)}
              >
                <div
                  className="rnd-sec9-media-frame"
                  style={{ background: card.frameBg }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.src}
                    alt={card.alt}
                    className="rnd-sec9-img"
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: card.fit,
                      objectPosition: "center",
                      display: "block",
                    }}
                  />
                </div>
                <figcaption className="rnd-sec9-caption">{card.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          9B. COMPACT ENGINEERING BENCHMARKS & CERTIFICATIONS STRIP
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-benchmarks"
        data-header-theme="light"
        style={{
          width: "100%",
          padding: "clamp(42px, 5vw, 60px) 0",
          background: "#FFFFFF",
          color: "#0A1D2D",
          borderTop: "1px solid rgba(18, 60, 105, 0.08)",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          <div className="rnd-benchmarks-grid">
            <div className="rnd-benchmark-item">
              <div className="rnd-benchmark-value">25+ Years</div>
              <div className="rnd-benchmark-label">Manufacturing &amp; R&amp;D Legacy</div>
              <div className="rnd-benchmark-sub">Trusted bath fittings expertise since 2000</div>
            </div>

            <div className="rnd-benchmark-item">
              <div className="rnd-benchmark-value">100% Virgin</div>
              <div className="rnd-benchmark-label">PTMT &amp; Lead-Free Brass</div>
              <div className="rnd-benchmark-sub">Zero recycled filler for potable water safety</div>
            </div>

            <div className="rnd-benchmark-item">
              <div className="rnd-benchmark-value">9-Stage</div>
              <div className="rnd-benchmark-label">In-House QA Verification</div>
              <div className="rnd-benchmark-sub">Pressure, leakage, thermal &amp; corrosion lab</div>
            </div>

            <div className="rnd-benchmark-item">
              <div className="rnd-benchmark-value">ISO 9001:2015</div>
              <div className="rnd-benchmark-label">Certified Quality System</div>
              <Link
                href="/certificates"
                className="rnd-benchmark-link"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  marginTop: "6px",
                  fontSize: "12.5px",
                  fontWeight: 700,
                  color: "#008FD5",
                  textDecoration: "none",
                }}
              >
                <span>View Our Certifications</span>
                <span className="rnd-benchmark-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          10. TENTH SECTION — CLOSING CTA: INNOVATION THAT FLOWS INTO EVERY HOME
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="rnd-every-home"
        data-header-theme="light"
        style={{
          width: "100%",
          padding: "clamp(72px, 8vw, 118px) 0",
          background: "#F7F9FC",
          color: "#0A1D2D",
          borderTop: "1px solid rgba(18, 60, 105, 0.08)",
        }}
      >
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 56px)",
          }}
        >
          <div className="rnd-sec10-grid">
            {/* Left Copy & CTA Column */}
            <div>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#1E3A5F",
                  textTransform: "uppercase",
                  marginBottom: "16px",
                }}
              >
                RN VALVES &amp; FAUCETS
              </div>

              <h2
                style={{
                  margin: "0 0 22px 0",
                  fontSize: "clamp(30px, 3.4vw, 46px)",
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                  color: "#111827",
                }}
              >
                Innovation That Flows Into
                <br />
                Every Home.
              </h2>

              <p
                style={{
                  margin: "0 0 34px 0",
                  fontSize: "clamp(15px, 1.08vw, 16.5px)",
                  lineHeight: 1.72,
                  color: "#475569",
                  maxWidth: "510px",
                  fontWeight: 400,
                }}
              >
                Discover thoughtfully engineered bath fittings designed for everyday
                performance, enduring durability, and superior water conservation.
              </p>

              {/* CTA Button */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "14px",
                }}
              >
                <Link
                  href="/faucets/ptmt-taps-or-faucets"
                  className="rnd-sec2-cta"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "13px 24px",
                    borderRadius: "6px",
                    background: "#123C69",
                    color: "#FFFFFF",
                    fontSize: "14px",
                    fontWeight: 700,
                    textDecoration: "none",
                    boxShadow: "0 10px 24px rgba(18, 60, 105, 0.22)",
                    transition: "background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease",
                  }}
                >
                  <span>Explore Our Products</span>
                  <span style={{ fontSize: "15px", lineHeight: 1 }}>→</span>
                </Link>
              </div>
            </div>

            {/* Right Architectural Bathroom Showcase Photo */}
            <div
              className="rnd-sec10-photo-card"
              onClick={() => openVisualById("innovation-every-home")}
              role="button"
              tabIndex={0}
              aria-label="Inspect Innovation That Flows Into Every Home in full view"
              onKeyDown={(e) => handleCardKeyDown(e, "innovation-every-home")}
              style={{
                position: "relative",
                borderRadius: "6px",
                overflow: "hidden",
                boxShadow: "0 24px 56px rgba(10, 29, 45, 0.16)",
                border: "1px solid rgba(18, 60, 105, 0.08)",
                background: "#D6CFC7",
                cursor: "pointer",
                aspectRatio: "16 / 10",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/r-and-d/innovation-every-home-rn.webp"
                alt="RN Valves & Faucets — Modern Luxury Architectural Bathroom with RN Fittings"
                className="rnd-sec10-img"
                loading="lazy"
                decoding="async"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* ══════════════════════════════════════════════════════════════════════
          LIGHT ARCHITECTURAL HERO VISUAL LIGHTBOX MODAL (MATCHES OVERALL UI)
      ══════════════════════════════════════════════════════════════════════ */}
      {lightboxVisual && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rnd-lightbox-title"
          className="rnd-modal-backdrop"
          onClick={() => setLightboxVisual(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100001,
            backgroundColor: "rgba(10, 29, 45, 0.48)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "1040px",
              maxHeight: "92vh",
              background: "#FFFFFF",
              borderRadius: "24px",
              border: "1px solid rgba(0, 149, 217, 0.18)",
              boxShadow: "0 28px 80px rgba(10, 29, 45, 0.24), 0 4px 18px rgba(0, 149, 217, 0.1)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Modal Light Header */}
            <div
              className="rnd-modal-header"
              style={{
                padding: "18px 26px",
                background: "linear-gradient(115deg, #FFFFFF 0%, #F4FAFF 100%)",
                borderBottom: "1px solid #E2EEF8",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                    marginBottom: "4px",
                  }}
                >
                  <span
                    style={{
                      padding: "2px 8px",
                      borderRadius: "6px",
                      background: "rgba(0, 149, 217, 0.1)",
                      color: "#008FD5",
                      fontSize: "11px",
                      fontWeight: 800,
                      letterSpacing: "0.06em",
                    }}
                  >
                    VISUAL {lightboxVisual.step}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 800,
                      letterSpacing: "0.14em",
                      color: "#008FD5",
                      textTransform: "uppercase",
                    }}
                  >
                    {lightboxVisual.tag}
                  </span>
                </div>
                <h3
                  id="rnd-lightbox-title"
                  style={{
                    margin: 0,
                    fontSize: "clamp(18px, 1.5vw, 22px)",
                    fontWeight: 800,
                    color: "#0A1D2D",
                    letterSpacing: "-0.015em",
                  }}
                >
                  {lightboxVisual.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxVisual(null)}
                aria-label="Close modal"
                className="rnd-modal-close-btn"
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  background: "#F1F5F9",
                  border: "1px solid #E2E8F0",
                  color: "#0A1D2D",
                  fontSize: "22px",
                  lineHeight: 1,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  transition: "background 0.18s ease, color 0.18s ease, border-color 0.18s ease",
                }}
              >
                ×
              </button>
            </div>

            {/* Modal Gallery Visual Stage (Airy Studio Mat + Framed Print + Prev/Next Arrows) */}
            <div
              className="rnd-modal-stage"
              style={{
                position: "relative",
                flex: 1,
                minHeight: 0,
                background: "linear-gradient(180deg, #F6FAFF 0%, #EEF6FD 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "clamp(14px, 2vw, 24px) clamp(44px, 5vw, 64px)",
                overflow: "auto",
              }}
            >
              {/* Previous Button */}
              <button
                type="button"
                onClick={() => navigateLightbox(-1)}
                aria-label="Previous visual"
                className="rnd-modal-nav-btn"
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  background: "#FFFFFF",
                  border: "1px solid #DCEAF6",
                  color: "#0A1D2D",
                  boxShadow: "0 6px 18px rgba(10, 29, 45, 0.1)",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  fontWeight: 700,
                  zIndex: 4,
                  transition: "all 0.2s ease",
                }}
              >
                ‹
              </button>

              <div
                style={{
                  background: lightboxVisual.bg,
                  borderRadius: "16px",
                  border: "4px solid #FFFFFF",
                  boxShadow: "0 16px 40px rgba(10, 29, 45, 0.12)",
                  padding: "8px",
                  maxWidth: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lightboxVisual.src}
                  alt={lightboxVisual.title}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "62vh",
                    objectFit: "contain",
                    display: "block",
                    borderRadius: "10px",
                  }}
                />
              </div>

              {/* Next Button */}
              <button
                type="button"
                onClick={() => navigateLightbox(1)}
                aria-label="Next visual"
                className="rnd-modal-nav-btn"
                style={{
                  position: "absolute",
                  right: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  background: "#FFFFFF",
                  border: "1px solid #DCEAF6",
                  color: "#0A1D2D",
                  boxShadow: "0 6px 18px rgba(10, 29, 45, 0.1)",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  fontWeight: 700,
                  zIndex: 4,
                  transition: "all 0.2s ease",
                }}
              >
                ›
              </button>
            </div>

            {/* Modal Light Footer with Clean Slide Counter & Prev/Next Controls */}
            <div
              className="rnd-modal-footer"
              style={{
                padding: "16px 26px",
                background: "#FFFFFF",
                borderTop: "1px solid #E2EEF8",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "14px",
              }}
            >
              <span
                style={{
                  fontSize: "13.5px",
                  color: "#475569",
                  fontWeight: 500,
                  flex: "1 1 320px",
                }}
              >
                {lightboxVisual.subtitle}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                <span
                  style={{
                    padding: "6px 12px",
                    borderRadius: "8px",
                    background: "#F1F5F9",
                    color: "#1E3A5F",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                  }}
                >
                  {HERO_VISUALS.findIndex((v) => v.id === lightboxVisual.id) + 1} / {HERO_VISUALS.length}
                </span>
                <button
                  type="button"
                  onClick={() => navigateLightbox(-1)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: "1px solid #E2E8F0",
                    background: "#FFFFFF",
                    color: "#0A1D2D",
                  }}
                >
                  ‹ Prev
                </button>
                <button
                  type="button"
                  onClick={() => navigateLightbox(1)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: "1px solid transparent",
                    background: "linear-gradient(135deg, #00AEEF 0%, #0088CC 100%)",
                    color: "#FFFFFF",
                    boxShadow: "0 4px 12px rgba(0, 174, 239, 0.28)",
                  }}
                >
                  Next ›
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <FooterSection />

      {/* ── Responsive Styles ── */}
      <style>{`
        html {
          scroll-behavior: smooth;
        }
        section[id^="rnd-"] {
          scroll-margin-top: 78px;
        }
        .rnd-light-hero-grid {
          display: grid;
          grid-template-columns: 0.84fr 1.16fr;
          gap: clamp(28px, 3.6vw, 52px);
          align-items: center;
        }
        .rnd-light-hero-left {
          padding-top: 8px;
          padding-bottom: 12px;
        }
        .rnd-primary-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(0, 174, 239, 0.38) !important;
        }
        .rnd-collage-wrap {
          position: relative;
          display: flex;
          flex-direction: column;
          padding: 8px 18px 8px 14px;
        }
        .rnd-slant-card {
          position: relative;
          border-radius: 22px;
          border: 5px solid #FFFFFF;
          box-shadow: 0 20px 46px rgba(10, 29, 45, 0.13), 0 4px 14px rgba(0, 149, 217, 0.08);
          overflow: hidden;
          transform: skewX(-9deg);
          cursor: pointer;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease;
        }
        .rnd-slant-card:hover {
          transform: skewX(-9deg) translateY(-4px);
          box-shadow: 0 26px 56px rgba(10, 29, 45, 0.18), 0 6px 18px rgba(0, 149, 217, 0.16);
        }
        .rnd-slant-top {
          width: 94%;
          margin-left: auto;
          height: clamp(235px, 23vw, 310px);
          z-index: 1;
        }
        .rnd-slant-bottom-row {
          display: grid;
          grid-template-columns: 1.06fr 0.94fr;
          gap: 18px;
          margin-top: -34px;
          padding-right: 12px;
          position: relative;
          z-index: 3;
        }
        .rnd-slant-bottom {
          height: clamp(190px, 18.5vw, 248px);
        }
        .rnd-slant-inner {
          width: calc(100% + 44px);
          height: 100%;
          margin-left: -22px;
          transform: skewX(9deg);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .rnd-collage-img {
          transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-slant-card:hover .rnd-collage-img {
          transform: scale(1.035);
        }
        .rnd-light-zoom-pill {
          position: absolute;
          top: 12px;
          right: 16px;
          transform: skewX(9deg) translateY(-4px);
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.94);
          border: 1px solid rgba(0, 149, 217, 0.25);
          color: #0077B6;
          box-shadow: 0 6px 16px rgba(10, 29, 45, 0.12);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.03em;
          opacity: 0;
          transition: opacity 0.22s ease, transform 0.22s ease;
          pointer-events: none;
          backdrop-filter: blur(8px);
        }
        .rnd-modal-close-btn:hover {
          background: #E0F2FE !important;
          border-color: #BAE6FD !important;
          color: #0077B6 !important;
        }
        .rnd-modal-nav-btn:hover {
          background: #00AEEF !important;
          border-color: #00AEEF !important;
          color: #FFFFFF !important;
        }
        .rnd-slant-card:hover .rnd-light-zoom-pill {
          opacity: 1;
          transform: skewX(9deg) translateY(0);
        }
        .rnd-hero-steps-bar {
          margin-top: clamp(36px, 4vw, 56px);
          padding: 20px 10px 8px;
          border-top: 1px solid rgba(10, 29, 45, 0.07);
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          align-items: center;
        }
        .rnd-hero-step-item {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          background: transparent;
          border: none;
          padding: 10px 16px;
          border-radius: 12px;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
        }
        .rnd-hero-step-item:hover {
          background: rgba(0, 149, 217, 0.07);
          transform: translateY(-2px);
        }
        .rnd-step-icon-wrap {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: rgba(0, 149, 217, 0.08);
          flex-shrink: 0;
        }
        .rnd-step-num {
          font-size: 17px;
          font-weight: 800;
          color: #00AEEF;
          letter-spacing: -0.01em;
        }
        .rnd-step-label {
          font-size: clamp(14.5px, 1.15vw, 17px);
          font-weight: 800;
          color: #0A1D2D;
          letter-spacing: -0.01em;
          white-space: nowrap;
        }
        .rnd-sec2-grid {
          display: grid;
          grid-template-columns: 0.92fr 1.08fr;
          gap: clamp(32px, 4.5vw, 68px);
          align-items: center;
        }
        .rnd-sec2-cta:hover {
          background: #0B2C52 !important;
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(18, 60, 105, 0.3) !important;
        }
        .rnd-sec2-img {
          transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-sec2-photo-card:hover .rnd-sec2-img {
          transform: scale(1.03);
        }
        .rnd-sec3-grid {
          display: grid;
          grid-template-columns: 1.04fr 0.96fr;
          gap: clamp(32px, 5vw, 76px);
          align-items: center;
        }
        .rnd-sec3-img {
          transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-sec3-photo-card:hover .rnd-sec3-img {
          transform: scale(1.03);
        }
        .rnd-sec4-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: clamp(24px, 3vw, 40px);
        }
        .rnd-sec4-item {
          border-top: 1px solid #CBD5E1;
          padding-top: 20px;
          transition: border-color 0.25s ease, transform 0.25s ease;
        }
        .rnd-sec4-item:hover {
          border-top-color: #00AEEF;
          transform: translateY(-2px);
        }
        .rnd-sec4-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }
        .rnd-sec4-step-tag {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #1E3A5F;
          text-transform: uppercase;
        }
        .rnd-sec4-title {
          margin: 0 0 12px 0;
          font-size: clamp(20px, 1.55vw, 23px);
          font-weight: 600;
          color: #111827;
          letter-spacing: -0.015em;
        }
        .rnd-sec4-desc {
          margin: 0;
          font-size: 14.5px;
          line-height: 1.7;
          color: #64748B;
          font-weight: 400;
        }
        .rnd-sec5-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: clamp(32px, 3.8vw, 48px);
          flex-wrap: wrap;
        }
        .rnd-sec5-grid {
          display: grid;
          grid-template-columns: 1.14fr 0.86fr;
          gap: 24px;
          align-items: stretch;
        }
        .rnd-sec5-col-left {
          display: flex;
          flex-direction: column;
          cursor: pointer;
        }
        .rnd-sec5-col-right {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 24px;
        }
        .rnd-sec5-card-wrap {
          display: flex;
          flex-direction: column;
          cursor: pointer;
        }
        .rnd-sec5-media-frame {
          border-radius: 6px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.08);
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .rnd-sec5-col-left:hover .rnd-sec5-media-frame,
        .rnd-sec5-card-wrap:hover .rnd-sec5-media-frame {
          border-color: rgba(56, 189, 248, 0.45);
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.42);
        }
        .rnd-sec5-img {
          transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-sec5-col-left:hover .rnd-sec5-img,
        .rnd-sec5-card-wrap:hover .rnd-sec5-img {
          transform: scale(1.025);
        }
        .rnd-sec5-caption-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 12px;
          flex-wrap: wrap;
        }
        .rnd-sec5-caption-left {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #FFFFFF;
          text-transform: uppercase;
        }
        .rnd-sec5-caption-right {
          font-size: 12px;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.58);
        }
        .rnd-sec6-header {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: clamp(24px, 4vw, 56px);
          align-items: end;
          margin-bottom: clamp(36px, 4.2vw, 52px);
        }
        .rnd-sec6-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: clamp(24px, 2.8vw, 34px);
        }
        .rnd-sec6-card {
          display: flex;
          flex-direction: column;
          cursor: pointer;
        }
        .rnd-sec6-media-frame {
          aspect-ratio: 16 / 10.6;
          border-radius: 6px;
          overflow: hidden;
          background: #F1F5F9;
          border: 1px solid rgba(15, 23, 42, 0.06);
          transition: box-shadow 0.25s ease;
        }
        .rnd-sec6-card:hover .rnd-sec6-media-frame {
          box-shadow: 0 16px 36px rgba(10, 29, 45, 0.12);
        }
        .rnd-sec6-img {
          transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-sec6-card:hover .rnd-sec6-img {
          transform: scale(1.035);
        }
        .rnd-sec6-divider {
          height: 1px;
          background: #E2E8F0;
          margin: 24px 0 18px;
          transition: background 0.25s ease;
        }
        .rnd-sec6-card:hover .rnd-sec6-divider {
          background: #00AEEF;
        }
        .rnd-sec6-title {
          margin: 0 0 10px 0;
          font-size: clamp(19px, 1.45vw, 22px);
          font-weight: 600;
          color: #111827;
          letter-spacing: -0.015em;
        }
        .rnd-sec6-desc {
          margin: 0;
          font-size: 14px;
          line-height: 1.68;
          color: #64748B;
          font-weight: 400;
        }
        .rnd-sec7-grid {
          display: grid;
          grid-template-columns: 0.92fr 1.08fr;
          gap: clamp(32px, 5vw, 72px);
          align-items: center;
        }
        .rnd-sec7-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 13px 6px;
          border-bottom: 1px solid #E2E8F0;
          transition: background 0.2s ease, padding-left 0.2s ease, border-color 0.2s ease;
        }
        .rnd-sec7-row:hover {
          background: rgba(0, 149, 217, 0.045);
          padding-left: 12px;
          border-bottom-color: rgba(0, 149, 217, 0.35);
        }
        .rnd-sec7-row-label {
          font-size: 14.5px;
          font-weight: 600;
          color: #111827;
          letter-spacing: -0.01em;
        }
        .rnd-sec7-row-sub {
          font-size: 12px;
          font-weight: 400;
          color: #64748B;
          margin-top: 2px;
          line-height: 1.45;
        }
        .rnd-sec7-img {
          transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-sec7-photo-card:hover .rnd-sec7-img {
          transform: scale(1.03);
        }
        .rnd-sec8-grid {
          display: grid;
          grid-template-columns: 1.06fr 0.94fr;
          gap: clamp(32px, 5vw, 76px);
          align-items: center;
        }
        .rnd-sec8-img {
          transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-sec8-photo-card:hover .rnd-sec8-img {
          transform: scale(1.03);
        }
        .rnd-sec9-stages {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: clamp(16px, 2.2vw, 28px);
          margin-bottom: clamp(36px, 4.2vw, 52px);
        }
        .rnd-sec9-stage-item {
          border-top: 2px solid #1E3A5F;
          padding-top: 14px;
          transition: border-color 0.25s ease;
        }
        .rnd-sec9-stage-item:hover {
          border-top-color: #00AEEF;
        }
        .rnd-sec9-stage-tag {
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.14em;
          color: #64748B;
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .rnd-sec9-stage-title {
          font-size: clamp(16px, 1.3vw, 18.5px);
          font-weight: 600;
          color: #111827;
          letter-spacing: -0.01em;
        }
        .rnd-sec9-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: clamp(20px, 2.5vw, 30px);
        }
        .rnd-sec9-card {
          margin: 0;
          display: flex;
          flex-direction: column;
          cursor: pointer;
        }
        .rnd-sec9-media-frame {
          aspect-ratio: 4 / 3;
          border-radius: 6px;
          overflow: hidden;
          background: #E2E8F0;
          border: 1px solid rgba(15, 23, 42, 0.08);
          transition: box-shadow 0.25s ease, border-color 0.25s ease;
        }
        .rnd-sec9-card:hover .rnd-sec9-media-frame {
          box-shadow: 0 18px 40px rgba(10, 29, 45, 0.14);
          border-color: rgba(0, 149, 217, 0.35);
        }
        .rnd-sec9-img {
          transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-sec9-card:hover .rnd-sec9-img {
          transform: scale(1.03);
        }
        .rnd-sec9-caption {
          margin-top: 14px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #1E3A5F;
          text-transform: uppercase;
        }
        .rnd-benchmarks-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: clamp(20px, 2.8vw, 36px);
        }
        .rnd-benchmark-item {
          padding-left: 20px;
          border-left: 2px solid #E2E8F0;
          transition: border-color 0.25s ease;
        }
        .rnd-benchmark-item:hover {
          border-left-color: #00AEEF;
        }
        .rnd-benchmark-value {
          font-size: clamp(24px, 2.2vw, 32px);
          font-weight: 800;
          color: #123C69;
          letter-spacing: -0.025em;
          line-height: 1.15;
          margin-bottom: 6px;
        }
        .rnd-benchmark-label {
          font-size: 14px;
          font-weight: 700;
          color: #111827;
          margin-bottom: 4px;
        }
        .rnd-benchmark-sub {
          font-size: 12.5px;
          line-height: 1.5;
          color: #64748B;
        }
        .rnd-benchmark-link {
          transition: color 0.2s ease;
        }
        .rnd-benchmark-link:hover {
          color: #006EA6 !important;
          text-decoration: underline !important;
        }
        .rnd-benchmark-arrow {
          display: inline-block;
          transition: transform 0.2s ease;
        }
        .rnd-benchmark-link:hover .rnd-benchmark-arrow {
          transform: translateX(3px);
        }
        .rnd-slant-card:focus-visible,
        .rnd-hero-step-item:focus-visible,
        .rnd-sec2-photo-card:focus-visible,
        .rnd-sec3-photo-card:focus-visible,
        .rnd-sec5-col-left:focus-visible,
        .rnd-sec5-card-wrap:focus-visible,
        .rnd-sec6-card:focus-visible,
        .rnd-sec7-photo-card:focus-visible,
        .rnd-sec8-photo-card:focus-visible,
        .rnd-sec9-card:focus-visible,
        .rnd-sec10-photo-card:focus-visible,
        .rnd-benchmark-link:focus-visible {
          outline: 2px solid #00AEEF;
          outline-offset: 4px;
        }
        .rnd-sec10-grid {
          display: grid;
          grid-template-columns: 0.94fr 1.06fr;
          gap: clamp(32px, 5vw, 72px);
          align-items: center;
        }
        .rnd-sec10-img {
          transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rnd-sec10-photo-card:hover .rnd-sec10-img {
          transform: scale(1.03);
        }
        @media (max-width: 1100px) {
          .rnd-benchmarks-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 28px 24px;
          }
          .rnd-sec10-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
          .rnd-sec9-stages {
            grid-template-columns: repeat(3, 1fr);
          }
          .rnd-sec9-cards {
            grid-template-columns: repeat(2, 1fr);
          }
          .rnd-sec7-grid,
          .rnd-sec8-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
          .rnd-sec6-header {
            grid-template-columns: 1fr;
            gap: 18px;
          }
          .rnd-sec6-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .rnd-sec5-grid {
            grid-template-columns: 1fr;
          }
          .rnd-sec4-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 32px 28px;
          }
          .rnd-sec2-grid,
          .rnd-sec3-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
          .rnd-light-hero-grid {
            grid-template-columns: 1fr;
            gap: 36px;
          }
          .rnd-collage-wrap {
            padding: 4px 20px;
          }
          .rnd-slant-card {
            transform: skewX(-5deg);
          }
          .rnd-slant-card:hover {
            transform: skewX(-5deg) translateY(-4px);
          }
          .rnd-slant-inner {
            transform: skewX(5deg);
          }
          .rnd-light-zoom-pill {
            transform: skewX(5deg) translateY(-4px);
          }
          .rnd-slant-card:hover .rnd-light-zoom-pill {
            transform: skewX(5deg) translateY(0);
          }
          .rnd-slant-top {
            width: 100%;
            height: clamp(240px, 42vw, 340px);
          }
          .rnd-slant-bottom {
            height: clamp(200px, 32vw, 270px);
          }
        }
        @media (max-width: 960px) {
          .rnd-hero-steps-bar {
            grid-template-columns: 1fr;
            gap: 8px;
            justify-items: start;
          }
          .rnd-step-label {
            white-space: normal;
          }
        }
        @media (max-width: 768px) {
          .rnd-collage-wrap {
            padding: 4px 0;
          }
          .rnd-slant-card,
          .rnd-slant-card:hover {
            transform: none !important;
            border-radius: 16px;
          }
          .rnd-slant-inner {
            width: 100%;
            margin-left: 0;
            transform: none !important;
          }
          .rnd-light-zoom-pill {
            transform: none !important;
          }
          .rnd-slant-bottom-row {
            grid-template-columns: 1fr;
            margin-top: 14px;
            padding-right: 0;
            gap: 14px;
          }
          .rnd-sec4-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
          .rnd-sec6-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
          .rnd-sec9-stages {
            grid-template-columns: repeat(2, 1fr);
            gap: 18px;
          }
          .rnd-sec9-cards {
            grid-template-columns: 1fr;
            gap: 28px;
          }
          .rnd-benchmarks-grid {
            grid-template-columns: 1fr;
            gap: 22px;
          }
          .rnd-modal-backdrop {
            padding: 12px !important;
          }
          .rnd-modal-header {
            padding: 14px 16px !important;
          }
          .rnd-modal-footer {
            padding: 12px 16px !important;
          }
        }
        @media (max-width: 640px) {
          .rnd-modal-stage {
            padding: 14px !important;
          }
          .rnd-modal-nav-btn {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
