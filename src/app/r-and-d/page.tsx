"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";

const ACCENT = "#00AEEF";

interface HeroVisualItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  src: string;
  bg: string;
}

const HERO_VISUALS: HeroVisualItem[] = [
  {
    id: "exploded-architecture",
    title: "Exploded Component Architecture",
    subtitle: "Smarter Design. Superior Performance. — Full PTMT internal assembly breakdown.",
    tag: "PTMT INTERNAL ARCHITECTURE",
    src: "/images/r-and-d/exploded-ptmt-architecture.jpg",
    bg: "#E2F2FF",
  },
  {
    id: "cad-flow-modeling",
    title: "3D CAD & Flow Modeling",
    subtitle: "Parametric Geometry — Precision internal section & water-path simulation.",
    tag: "PARAMETRIC GEOMETRY",
    src: "/images/r-and-d/cad-flow-modeling.png",
    bg: "#FFFFFF",
  },
  {
    id: "concept-sketches",
    title: "Concept Sketches & Prototypes",
    subtitle: "Ergonomic Refinement — Industrial design blueprints, variants & Ø35mm cartridge layout.",
    tag: "ERGONOMIC REFINEMENT",
    src: "/images/r-and-d/concept-sketches-prototype.jpg",
    bg: "#1D2226",
  },
];

export default function ResearchAndDevelopmentPage() {
  const [lightboxVisual, setLightboxVisual] = useState<HeroVisualItem | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxVisual(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = lightboxVisual ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxVisual]);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#FFFFFF",
        color: "#111827",
        fontFamily: "'Manrope', system-ui, -apple-system, sans-serif",
        overflowX: "hidden",
      }}
    >
      <Header />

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
                    color: "#008FD5",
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
                      "linear-gradient(90deg, rgba(0, 143, 213, 0.55) 0%, rgba(0, 143, 213, 0.08) 100%)",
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
                <span style={{ color: "#0095D9" }}>excellence.</span>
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
                <button
                  type="button"
                  onClick={() => setLightboxVisual(HERO_VISUALS[1])}
                  className="rnd-primary-cta"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "13px 26px",
                    borderRadius: "10px",
                    background: "linear-gradient(135deg, #0095D9 0%, #0077B6 100%)",
                    color: "#FFFFFF",
                    fontSize: "14.5px",
                    fontWeight: 700,
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 10px 26px rgba(0, 149, 217, 0.28)",
                    transition: "transform 0.22s ease, box-shadow 0.22s ease",
                  }}
                >
                  <span>Explore Our Process</span>
                  <span style={{ fontSize: "16px", lineHeight: 1 }}>→</span>
                </button>
              </div>
            </div>

            {/* ── RIGHT COLUMN: Slanted Architectural 3-Card Collage ── */}
            <div className="rnd-collage-wrap">
              {/* TOP WIDE SLANTED CARD: 3D CAD Monitor on Desk */}
              <div
                className="rnd-slant-card rnd-slant-top"
                onClick={() => setLightboxVisual(HERO_VISUALS[1])}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setLightboxVisual(HERO_VISUALS[1]);
                }}
              >
                <div className="rnd-slant-inner" style={{ background: "#FFFFFF", padding: "6px 26px 0" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/r-and-d/cad-flow-modeling.png"
                    alt="3D CAD and Flow Modeling — RN PTMT Faucet Assembly Design"
                    className="rnd-collage-img"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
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
                  onClick={() => setLightboxVisual(HERO_VISUALS[2])}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setLightboxVisual(HERO_VISUALS[2]);
                  }}
                >
                  <div className="rnd-slant-inner" style={{ background: "#1D2226", padding: "4px 18px" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/r-and-d/concept-sketches-prototype.jpg"
                      alt="Aura Basin Tap — Industrial Design Concept & Blueprint"
                      className="rnd-collage-img"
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
                  onClick={() => setLightboxVisual(HERO_VISUALS[0])}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setLightboxVisual(HERO_VISUALS[0]);
                  }}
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
                      src="/images/r-and-d/exploded-ptmt-architecture.jpg"
                      alt="Exploded PTMT Faucet Component Architecture"
                      className="rnd-collage-img"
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
              onClick={() => setLightboxVisual(HERO_VISUALS[2])}
            >
              <span className="rnd-step-icon-wrap">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#008FD5"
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
              onClick={() => setLightboxVisual(HERO_VISUALS[1])}
            >
              <span className="rnd-step-icon-wrap">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#008FD5"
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
              onClick={() => setLightboxVisual(HERO_VISUALS[0])}
            >
              <span className="rnd-step-icon-wrap">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#008FD5"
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
          FULL-RESOLUTION HERO VISUAL LIGHTBOX MODAL
      ══════════════════════════════════════════════════════════════════════ */}
      {lightboxVisual && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxVisual(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100001,
            backgroundColor: "rgba(3, 10, 20, 0.88)",
            backdropFilter: "blur(12px)",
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
              maxWidth: "1060px",
              maxHeight: "92vh",
              background: "#071426",
              borderRadius: "20px",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              boxShadow: "0 32px 90px rgba(0, 0, 0, 0.65)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                padding: "16px 22px",
                background: "#050E1C",
                borderBottom: "1px solid rgba(56, 189, 248, 0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    color: "#38BDF8",
                    textTransform: "uppercase",
                  }}
                >
                  {lightboxVisual.tag}
                </div>
                <h3 style={{ margin: "2px 0 0 0", fontSize: "18px", fontWeight: 800, color: "#FFFFFF" }}>
                  {lightboxVisual.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxVisual(null)}
                aria-label="Close visual modal"
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.12)",
                  border: "none",
                  color: "#FFFFFF",
                  fontSize: "20px",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                flex: 1,
                minHeight: 0,
                background: lightboxVisual.bg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px",
                overflow: "auto",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxVisual.src}
                alt={lightboxVisual.title}
                style={{
                  maxWidth: "100%",
                  maxHeight: "68vh",
                  objectFit: "contain",
                  display: "block",
                  borderRadius: "8px",
                }}
              />
            </div>

            <div
              style={{
                padding: "14px 22px",
                background: "#050E1C",
                borderTop: "1px solid rgba(56, 189, 248, 0.18)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <span style={{ fontSize: "13px", color: "rgba(226, 232, 240, 0.82)" }}>
                {lightboxVisual.subtitle}
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {HERO_VISUALS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setLightboxVisual(v)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "999px",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                      border: v.id === lightboxVisual.id ? "none" : "1px solid rgba(255,255,255,0.22)",
                      background: v.id === lightboxVisual.id ? ACCENT : "transparent",
                      color: "#FFFFFF",
                    }}
                  >
                    {v.title.split(" ")[0]} {v.title.split(" ")[1]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <FooterSection />

      {/* ── Responsive Styles ── */}
      <style>{`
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
          box-shadow: 0 14px 32px rgba(0, 149, 217, 0.38) !important;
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
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(10, 29, 45, 0.8);
          color: #FFFFFF;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.03em;
          opacity: 0;
          transition: opacity 0.22s ease, transform 0.22s ease;
          pointer-events: none;
          backdrop-filter: blur(8px);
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
          color: #008FD5;
          letter-spacing: -0.01em;
        }
        .rnd-step-label {
          font-size: clamp(14.5px, 1.15vw, 17px);
          font-weight: 800;
          color: #0A1D2D;
          letter-spacing: -0.01em;
          white-space: nowrap;
        }
        @media (max-width: 1100px) {
          .rnd-light-hero-grid {
            grid-template-columns: 1fr;
            gap: 36px;
          }
          .rnd-collage-wrap {
            padding: 4px 12px;
          }
          .rnd-slant-top {
            width: 100%;
            height: clamp(240px, 42vw, 340px);
          }
          .rnd-slant-bottom {
            height: clamp(200px, 32vw, 270px);
          }
        }
        @media (max-width: 768px) {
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
          .rnd-hero-steps-bar {
            grid-template-columns: 1fr;
            gap: 8px;
            justify-items: start;
          }
        }
      `}</style>
    </div>
  );
}
