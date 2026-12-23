"use client";

import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";
import HistoryTimelineSection from "@/components/HistoryTimelineSection";
import NetworkSection from "@/components/network/NetworkSection";
import AwardsSection from "@/components/awards/AwardsSection";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdminAboutSetting } from "@/utils/adminStore";

const ACCENT = "#00AEEF";

const ABOUT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2400&q=80";

const YOUTUBE_EMBED = "https://www.youtube.com/embed/EV7CsqilJzo";

const COUNTERS = [
  { value: "01", label: "MANUFACTURING PLANT" },
  { value: "05", label: "DEPOTS" },
  { value: "1,500+", label: "CHANNEL PARTNERS" },
] as const;

const MANUFACTURING_FEATURES = [
  "Advanced computerized injection moulding machines delivering spotless PTMT finish and dimensional accuracy.",
  "In-house precision tooling, valve core engineering, and automated leak-proof pressure testing.",
  "100% virgin engineering polymers and lead-free brass alloys meeting rigorous national quality standards.",
  "Energy-efficient, sustainable operations with dedicated zero-defect quality control protocols.",
] as const;

const ABOUT_SWITCHER_LINKS = [
  { label: "About Us", href: "/about-us", active: true },
  { label: "R&D", href: "/r-and-d", active: false },
  { label: "Quality Assurance", href: "/quality", active: false },
] as const;

const QUALITY_METRICS = [
  {
    value: "ISO 9001:2015",
    label: "Certified Quality System",
    detail: "End-to-end traceable QC across tooling, moulding & assembly.",
  },
  {
    value: "100%",
    label: "Piece-by-Piece Pressure Test",
    detail: "Every faucet verified at 10–16 Bar proof & 0.5 Bar low-head shutoff.",
  },
  {
    value: "5,00,000+",
    label: "Endurance Cycle Life",
    detail: "Ceramic disc & spindle life validation under hot/cold cycles.",
  },
  {
    value: "200+ Hrs",
    label: "Salt-Spray Finish Shield",
    detail: "Corrosion chamber testing on chrome, matte & dual-tone finishes.",
  },
] as const;

const QUALITY_PILLARS = [
  "100% virgin engineering-grade PTMT granules & spectrometer-verified low-lead brass alloys — zero regrind fillers.",
  "±0.02mm cartridge seat tolerance and 100% GO / NO-GO BSP thread gauging on every inlet and outlet port.",
  "Automated hydraulic & pneumatic zero-drip inspection before white-glove cosmetic audit and transit-safe packaging.",
] as const;

function MissionTargetIcon() {
  return (
    <svg
      width="72"
      height="72"
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="32" cy="40" r="22" stroke="#3A3A3A" strokeWidth="3.5" />
      <circle cx="32" cy="40" r="14" stroke="#3A3A3A" strokeWidth="3.5" />
      <circle cx="32" cy="40" r="6" stroke={ACCENT} strokeWidth="3.5" />
      <path
        d="M38 34 L58 14"
        stroke={ACCENT}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M50 14 H58 V22"
        stroke={ACCENT}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M58 14 L48 18 L54 24 Z" fill={ACCENT} />
    </svg>
  );
}

function CheckIcon() {
  return (
    <span
      style={{
        width: "22px",
        height: "22px",
        minWidth: "22px",
        borderRadius: "999px",
        background: ACCENT,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        marginTop: "2px",
      }}
      aria-hidden
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M2.5 6.2 L4.8 8.5 L9.5 3.5"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function AboutUsPage() {
  const [aboutSetting, setAboutSetting] = useState<any>(null);
  const [aboutPageDropdownOpen, setAboutPageDropdownOpen] = useState(false);

  useEffect(() => {
    getAdminAboutSetting().then((data) => {
      if (data) setAboutSetting(data);
    });
  }, []);

  const heroImg = aboutSetting?.hero?.image || ABOUT_HERO_IMAGE;
  const introTitle = aboutSetting?.introVisionMission?.introTitle || "Offering One of the Broadest Ranges of";
  const introAccent = aboutSetting?.introVisionMission?.introAccentText || "PTMT & Luxury Bath Fittings in India.";
  const introDesc = aboutSetting?.introVisionMission?.introDescription || "RN Valves & Faucets is a pioneer in premium PTMT taps, chrome-plated brass fittings, sanitaryware, valves, and luxury bathroom accessories. Built on engineering precision, cutting-edge polymer technology, and uncompromising durability, we deliver corrosion-resistant, lead-free, and aesthetically refined bath solutions designed for modern Indian homes, commercial spaces, and infrastructure projects.";
  const vision = aboutSetting?.introVisionMission?.visionText || "To be India's most trusted and innovative bathware brand, celebrated for pioneering PTMT polymer excellence and luxury bath fittings that unite enduring strength, modern design, and sustainable water management.";
  const mission = aboutSetting?.introVisionMission?.missionText || "Our mission is to redefine bathroom aesthetics and functionality through high-performance PTMT polymer engineering, precision CP brass craftsmanship, and zero-defect manufacturing — delivering unmatched value, long-term reliability, and water efficiency for every customer.";
  const mfgStatement = aboutSetting?.manufacturingSection?.statement || "Our centralized state-of-the-art manufacturing facility in Sahibabad (Ghaziabad) powers our pan-India distributor network with precision-engineered bath solutions.";
  const mfgCounters = aboutSetting?.manufacturingSection?.counters && aboutSetting.manufacturingSection.counters.length > 0 ? aboutSetting.manufacturingSection.counters : COUNTERS;
  const mfgHeading = aboutSetting?.manufacturingSection?.heading || "State-of-the-Art Manufacturing and Operational Excellence.";
  const mfgDesc = aboutSetting?.manufacturingSection?.description || "Our advanced manufacturing plant integrates computerized PTMT injection moulding, precision brass CNC machining, and automated chrome-finishing lines. Every batch undergoes rigorous pressure, leak, and endurance testing to guarantee flawless quality, dimensional accuracy, and lifetime corrosion resistance.";
  const mfgFeatures = aboutSetting?.manufacturingSection?.features && aboutSetting.manufacturingSection.features.length > 0 ? aboutSetting.manufacturingSection.features : MANUFACTURING_FEATURES;
  const youtubeUrl = aboutSetting?.manufacturingSection?.youtubeEmbed || YOUTUBE_EMBED;

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "#FFFFFF",
        overflowX: "hidden",
      }}
    >
      <Header />

      {/* Section 1: header + full-bleed hero image */}
      <section
        data-header-theme="dark"
        className="rn-hero-portrait-cap"
        style={{
          position: "relative",
          width: "100%",
          height: "min(100vh, 65vw)",
          minHeight: "340px",
          overflow: "hidden",
          background: "#0A1D2D",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImg}
          alt="RN Valves headquarters and manufacturing campus"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(7,19,29,0.28) 0%, rgba(7,19,29,0.08) 40%, rgba(7,19,29,0.35) 100%)",
            pointerEvents: "none",
          }}
        />
      </section>

      {/* Section 2: full-page Vision / Mission */}
      {aboutSetting?.introVisionMission?.visible !== false && (
        <section
          data-header-theme="light"
          className="rn-section-portrait-cap"
          style={{
            background: "#FFFFFF",
            minHeight: "min(100vh, 72vw)",
            height: "auto",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "clamp(40px, 6vh, 72px) clamp(20px, 5vw, 80px)",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              maxWidth: "1180px",
              width: "100%",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "clamp(36px, 5.5vh, 64px)",
              flex: 1,
              minHeight: 0,
            }}
          >
            {/* About Us Dropdown Switcher Bar (Company Overview <-> R&D Page) */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "14px",
                paddingBottom: "18px",
                borderBottom: "1px solid #E2E8F0",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "12.5px",
                  fontWeight: 700,
                  color: "#64748B",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                <span>RN Valves &amp; Faucets</span>
                <span>•</span>
                <span style={{ color: ACCENT }}>Corporate &amp; Innovation Profile</span>
              </div>

              <div style={{ position: "relative" }}>
                <button
                  type="button"
                  onClick={() => setAboutPageDropdownOpen((prev) => !prev)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px 18px",
                    borderRadius: "999px",
                    background: "#F8FAFC",
                    border: `1.5px solid ${ACCENT}`,
                    color: "#0F172A",
                    fontSize: "13.5px",
                    fontWeight: 800,
                    cursor: "pointer",
                    boxShadow: "0 4px 16px rgba(0, 174, 239, 0.12)",
                  }}
                >
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: ACCENT,
                    }}
                  />
                  <span>About Us</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#0077B6"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      transform: aboutPageDropdownOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.22s ease",
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {aboutPageDropdownOpen && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "calc(100% + 8px)",
                      width: "220px",
                      background: "#FFFFFF",
                      borderRadius: "14px",
                      padding: "6px",
                      boxShadow: "0 20px 50px rgba(2, 23, 45, 0.18)",
                      border: "1px solid rgba(0, 174, 239, 0.25)",
                      zIndex: 50,
                    }}
                  >
                    {ABOUT_SWITCHER_LINKS.map((item, idx) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setAboutPageDropdownOpen(false)}
                        style={{
                          display: "block",
                          padding: "10px 14px",
                          borderRadius: "10px",
                          textDecoration: "none",
                          marginTop: idx > 0 ? "2px" : 0,
                          background: item.active ? "rgba(0, 174, 239, 0.08)" : "transparent",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: item.active ? "#0077B6" : "#0F172A",
                          transition: "background 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          if (!item.active) e.currentTarget.style.background = "#F1F5F9";
                        }}
                        onMouseLeave={(e) => {
                          if (!item.active) e.currentTarget.style.background = "transparent";
                        }}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Intro row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-start">
              <h2
                style={{
                  margin: 0,
                  color: "#111111",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "clamp(26px, 3.2vw, 40px)",
                  fontWeight: 800,
                  lineHeight: 1.18,
                  letterSpacing: "-0.03em",
                }}
              >
                {introTitle}{" "}
                <span style={{ color: ACCENT }}>
                  {introAccent}
                </span>
              </h2>

              <p
                style={{
                  margin: 0,
                  paddingTop: "6px",
                  color: "#6B6B6B",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "clamp(14px, 1.1vw, 16px)",
                  fontWeight: 400,
                  lineHeight: 1.75,
                }}
              >
                {introDesc}
              </p>
            </div>

            {/* Vision + Mission row */}
            <div className="grid grid-cols-1 md:grid-cols-2 items-stretch min-h-[280px] flex-1 md:max-h-[420px]">
              <div
                style={{
                  background: ACCENT,
                  display: "grid",
                  gridTemplateColumns: "72px 1fr",
                  alignItems: "center",
                  height: "100%",
                  minHeight: "260px",
                  padding:
                    "clamp(28px, 4vh, 40px) clamp(28px, 3vw, 44px) clamp(28px, 4vh, 40px) 18px",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                  }}
                >
                  <span
                    style={{
                      color: "#FFFFFF",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: "clamp(34px, 3.8vw, 50px)",
                      fontWeight: 800,
                      letterSpacing: "-0.02em",
                      lineHeight: 1,
                      textTransform: "lowercase",
                      writingMode: "vertical-rl",
                      transform: "rotate(180deg)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    vision
                  </span>
                </div>

                <p
                  style={{
                    margin: 0,
                    color: "#FFFFFF",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "clamp(16px, 1.3vw, 20px)",
                    fontWeight: 700,
                    lineHeight: 1.55,
                    letterSpacing: "-0.015em",
                    maxWidth: "420px",
                  }}
                >
                  {vision}
                </p>
              </div>

              <div
                style={{
                  background: "#FFFFFF",
                  borderRight: `3px solid ${ACCENT}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  gap: "16px",
                  padding: "clamp(28px, 4vh, 40px) clamp(28px, 3.5vw, 48px)",
                  boxSizing: "border-box",
                  height: "100%",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "18px",
                  }}
                >
                  <MissionTargetIcon />
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span
                      style={{
                        color: ACCENT,
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "13px",
                        fontWeight: 700,
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                        lineHeight: 1,
                      }}
                    >
                      OUR
                    </span>
                    <span
                      style={{
                        color: "#111111",
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "clamp(26px, 2.6vw, 34px)",
                        fontWeight: 800,
                        letterSpacing: "-0.03em",
                        lineHeight: 1.1,
                      }}
                    >
                      Mission
                    </span>
                  </div>
                </div>

                <p
                  style={{
                    margin: 0,
                    color: "#6B6B6B",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "clamp(14px, 1.1vw, 16px)",
                    fontWeight: 400,
                    lineHeight: 1.75,
                    maxWidth: "460px",
                  }}
                >
                  {mission}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 3: counters + manufacturing excellence + YouTube */}
      {aboutSetting?.manufacturingSection?.visible !== false && (
        <section
          data-header-theme="light"
          style={{
            background: "#FFFFFF",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "clamp(48px, 7vh, 88px) clamp(24px, 5vw, 80px)",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              maxWidth: "1180px",
              width: "100%",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "clamp(48px, 7vh, 72px)",
            }}
          >
            {/* Counters block */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "clamp(32px, 5vh, 52px)",
              }}
            >
              <p
                style={{
                  margin: 0,
                  textAlign: "center",
                  color: "#111111",
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontSize: "clamp(17px, 1.9vw, 23px)",
                  fontWeight: 700,
                  lineHeight: 1.45,
                  letterSpacing: "-0.02em",
                  maxWidth: "920px",
                }}
              >
                {mfgStatement}
              </p>

              <div
                className="grid grid-cols-1 sm:grid-cols-3"
                style={{
                  width: "100%",
                  maxWidth: "900px",
                  gap: "clamp(24px, 4vw, 40px)",
                }}
              >
                {mfgCounters.map((item: any, i: number) => (
                  <div
                    key={`${item.label}-${i}`}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "10px",
                      textAlign: "center",
                    }}
                  >
                    <span
                      style={{
                        color: "#111111",
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "clamp(40px, 4.5vw, 56px)",
                        fontWeight: 800,
                        lineHeight: 1,
                        letterSpacing: "-0.04em",
                      }}
                    >
                      {item.value}
                    </span>
                    <span
                      style={{
                        color: "#8A8A8A",
                        fontFamily: "'Manrope', system-ui, sans-serif",
                        fontSize: "clamp(11px, 1vw, 13px)",
                        fontWeight: 600,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        lineHeight: 1.3,
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Manufacturing + video */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
              <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
                <h2
                  style={{
                    margin: 0,
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "clamp(26px, 2.8vw, 36px)",
                    fontWeight: 800,
                    lineHeight: 1.2,
                    letterSpacing: "-0.03em",
                    color: "#111111",
                  }}
                >
                  {mfgHeading}
                </h2>

                <p
                  style={{
                    margin: 0,
                    color: "#6B6B6B",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: "clamp(14px, 1.1vw, 16px)",
                    fontWeight: 400,
                    lineHeight: 1.75,
                  }}
                >
                  {mfgDesc}
                </p>

                <div
                  className="grid grid-cols-1 sm:grid-cols-2"
                  style={{ gap: "18px 22px", marginTop: "6px" }}
                >
                  {mfgFeatures.map((feature: string, i: number) => (
                    <div
                      key={`${feature}-${i}`}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px",
                      }}
                    >
                      <CheckIcon />
                      <p
                        style={{
                          margin: 0,
                          color: "#4A4A4A",
                          fontFamily: "'Manrope', system-ui, sans-serif",
                          fontSize: "13.5px",
                          fontWeight: 500,
                          lineHeight: 1.55,
                        }}
                      >
                        {feature}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  width: "100%",
                  borderRadius: "12px",
                  overflow: "hidden",
                  background: "#0A1D2D",
                  boxShadow: "0 18px 48px rgba(7, 19, 29, 0.14)",
                  aspectRatio: "16 / 9",
                }}
              >
                <iframe
                  src={youtubeUrl}
                  title="RN Valves manufacturing film"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  style={{
                    width: "100%",
                    height: "100%",
                    border: "none",
                    display: "block",
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Quality Assurance */}
      <section
        id="quality-assurance"
        data-header-theme="light"
        style={{
          background: "#F8FAFC",
          borderTop: "1px solid #E2E8F0",
          borderBottom: "1px solid #E2E8F0",
          padding: "clamp(52px, 7vh, 88px) clamp(24px, 5vw, 80px)",
          boxSizing: "border-box",
          fontFamily: "'Manrope', system-ui, sans-serif",
        }}
      >
        <style>{`
          .rn-qa-split {
            display: grid;
            grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.82fr);
            gap: clamp(28px, 4vw, 52px);
            align-items: center;
          }
          .rn-qa-metrics {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 18px;
          }
          @media (max-width: 960px) {
            .rn-qa-metrics {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }
          @media (max-width: 860px) {
            .rn-qa-split {
              grid-template-columns: 1fr;
            }
          }
          @media (max-width: 560px) {
            .rn-qa-metrics {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
        <div
          style={{
            maxWidth: "1180px",
            width: "100%",
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: "clamp(32px, 5vh, 48px)",
          }}
        >
          {/* Top Grid: Intro + QC Lab Image */}
          <div className="rn-qa-split">
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  alignSelf: "flex-start",
                  gap: "8px",
                  padding: "6px 14px",
                  borderRadius: "999px",
                  background: "rgba(0, 174, 239, 0.1)",
                  border: "1px solid rgba(0, 174, 239, 0.28)",
                  color: "#0077B6",
                  fontSize: "11.5px",
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Quality Assurance • ISO 9001:2015
              </span>

              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(26px, 3vw, 38px)",
                  fontWeight: 800,
                  lineHeight: 1.18,
                  letterSpacing: "-0.03em",
                  color: "#111111",
                }}
              >
                Zero-Defect Engineering.{" "}
                <span style={{ color: ACCENT }}>Tested Piece by Piece.</span>
              </h2>

              <p
                style={{
                  margin: 0,
                  color: "#6B6B6B",
                  fontSize: "clamp(14px, 1.1vw, 16px)",
                  lineHeight: 1.75,
                }}
              >
                Every RN PTMT faucet, chrome-plated brass mixer, overhead shower, and forged valve
                passes through a strict multi-stage Quality Assurance gate at our Sahibabad facility
                before dispatch — combining virgin material purity, precision gauging, and 100%
                individual hydraulic leak testing.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "4px" }}>
                {QUALITY_PILLARS.map((pillar, idx) => (
                  <div
                    key={idx}
                    style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}
                  >
                    <CheckIcon />
                    <p
                      style={{
                        margin: 0,
                        color: "#334155",
                        fontSize: "13.5px",
                        fontWeight: 500,
                        lineHeight: 1.55,
                      }}
                    >
                      {pillar}
                    </p>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "8px" }}>
                <Link
                  href="/quality"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 22px",
                    borderRadius: "999px",
                    background: "#0F172A",
                    color: "#FFFFFF",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <span>Explore 6-Stage Quality Process</span>
                  <span aria-hidden>→</span>
                </Link>
                <Link
                  href="/certificates"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 22px",
                    borderRadius: "999px",
                    background: "#FFFFFF",
                    color: "#0F172A",
                    border: "1px solid #CBD5E1",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <span>View ISO Certifications</span>
                </Link>
              </div>
            </div>

            <div>
              <div
                style={{
                  position: "relative",
                  borderRadius: "16px",
                  overflow: "hidden",
                  background: "#0A1D2D",
                  boxShadow: "0 18px 44px rgba(7, 19, 29, 0.14)",
                  aspectRatio: "4 / 3",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/r-and-d/quality-assurance-ptmt-lab.webp?v=3"
                  alt="RN Valves & Faucets multi-station hydraulic pressure & leak testing lab"
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "14px",
                    right: "14px",
                    bottom: "14px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    background: "rgba(15, 23, 42, 0.82)",
                    backdropFilter: "blur(6px)",
                    color: "#FFFFFF",
                    fontSize: "12px",
                    fontWeight: 600,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>RN Quality Control Lab • Sahibabad</span>
                  <span style={{ color: "#38BDF8", fontWeight: 800 }}>100% Tested</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 4-Card Quality Benchmark Strip */}
          <div className="rn-qa-metrics">
            {QUALITY_METRICS.map((metric) => (
              <div
                key={metric.label}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: "14px",
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
                }}
              >
                <span
                  style={{
                    fontSize: "24px",
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    color: ACCENT,
                    lineHeight: 1.15,
                  }}
                >
                  {metric.value}
                </span>
                <span
                  style={{
                    fontSize: "13.5px",
                    fontWeight: 700,
                    color: "#111111",
                  }}
                >
                  {metric.label}
                </span>
                <p
                  style={{
                    margin: 0,
                    fontSize: "12.5px",
                    lineHeight: 1.55,
                    color: "#64748B",
                  }}
                >
                  {metric.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HistoryTimelineSection data={aboutSetting?.timelineSection} />

      {/* Strategic Distribution & Factory Network (Commented for now) */}
      {/* <NetworkSection data={aboutSetting?.networkSection} /> */}

      {/* Awards & Recognition (Commented for now) */}
      {/* <AwardsSection data={aboutSetting?.awardsSection} /> */}

      <FooterSection />
    </main>
  );
}
