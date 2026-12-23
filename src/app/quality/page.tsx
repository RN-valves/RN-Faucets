"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";
import {
  ShieldCheck,
  Award,
  Droplets,
  Gauge,
  Flame,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Microscope,
  Layers,
  Wrench,
  BadgeCheck,
  ChevronRight,
  Activity,
} from "lucide-react";

interface QualityStage {
  id: string;
  step: string;
  shortTitle: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  metricValue: string;
  metricLabel: string;
  checks: string[];
}

const QUALITY_STAGES: QualityStage[] = [
  {
    id: "raw-materials",
    step: "01",
    shortTitle: "Raw Material Purity",
    title: "100% Virgin Polymers & Certified Brass Alloys",
    tagline: "ZERO REGRIND • LOW-LEAD POTABLE WATER SAFE",
    description:
      "Quality begins at the molecular level. Every PTMT faucet is molded exclusively from 100% virgin engineering-grade polytetramethylene terephthalate granules, while our CP faucets and valves are cast from certified low-lead brass ingots with controlled copper-zinc ratios for lifelong structural integrity.",
    image: "/images/r-and-d/material-selection-granules.webp",
    metricValue: "100%",
    metricLabel: "Virgin Material Batch Certification",
    checks: [
      "Spectrometer alloy verification on every incoming brass lot",
      "Moisture-controlled virgin PTMT granules — zero recycled fillers",
      "Food-grade EPDM / silicone seals safe for drinking water",
      "UV-stabilized pigments prevent yellowing in bright bathrooms",
    ],
  },
  {
    id: "precision-engineering",
    step: "02",
    shortTitle: "Precision Machining",
    title: "CNC Accuracy & Tight-Tolerance BSP Threading",
    tagline: "MICRON-LEVEL FITMENT • ZERO LEAK JOINTS",
    description:
      "Using automated multi-axis CNC machining and precision-engineered injection molds, every internal water passage, cartridge seat, and 15mm (1/2\") / 20mm (3/4\") BSP thread is verified with GO / NO-GO ring and plug gauges so plumbers experience effortless, leak-free installation every single time.",
    image: "/images/r-and-d/cad-ptmt-assembly-dark.webp?v=2",
    metricValue: "±0.02mm",
    metricLabel: "Critical Cartridge Seat Tolerance",
    checks: [
      "Reinforced wall thickness engineered against wrench torque stress",
      "100% GO / NO-GO thread gauge inspection on all inlet & outlet ports",
      "Burr-free internal water channels reduce turbulence & flow noise",
      "SS304 rust-proof wall flanges included across premium ranges",
    ],
  },
  {
    id: "surface-finish",
    step: "03",
    shortTitle: "Surface & Electroplating",
    title: "Mirror Chrome, PVD & Dual-Tone Finish Endurance",
    tagline: "200+ HR SALT-SPRAY VALIDATED • ANTI-TARNISH",
    description:
      "Our multi-stage nickel-chrome electroplating and precision matte/dual-tone finishing lines create a dense, pore-free protective barrier. Samples from every production batch undergo Neutral & Acetic Salt Spray corrosion chamber testing to guarantee lasting brilliance even in coastal humidity.",
    image: "/images/r-and-d/surface-finish-dual-tone.webp",
    metricValue: "200+ Hrs",
    metricLabel: "Salt-Spray Corrosion Resistance",
    checks: [
      "Multi-layer Nickel (8–12 µm) + Chrome (0.25–0.35 µm) mirror finish",
      "Cross-hatch adhesion & abrasion testing on matte black & rose gold",
      "Resistant to hard-water soap residue and daily bathroom cleaners",
      "Uniform specular gloss inspection under calibrated light booths",
    ],
  },
  {
    id: "cycle-endurance",
    step: "04",
    shortTitle: "5-Lakh+ Cycle Life",
    title: "Ceramic Disc & Spindle Endurance Testing",
    tagline: "5,00,000+ OPERATIONS • FEATHER-TOUCH SMOOTHNESS",
    description:
      "Every cartridge and quarter-turn spindle family is stress-tested on automated pneumatic endurance rigs cycling continuously between hot and cold water lines. Even after 5,00,000+ operations — equivalent to over 15 years of busy family use — handle torque stays silky smooth with zero drip.",
    image: "/images/r-and-d/fluid-dynamics-cutaway.webp",
    metricValue: "5,00,000+",
    metricLabel: "Tested Smooth On/Off Cycles",
    checks: [
      "High-hardness alumina ceramic discs resist grit & sand scoring",
      "Consistent low operating torque verified across hot & cold cycles",
      "Zero handle wobble or stem loosening under repeated daily load",
      "Precision foam-flow aerators conserve up to 30% water cleanly",
    ],
  },
  {
    id: "pressure-testing",
    step: "05",
    shortTitle: "100% Pressure & Leak Test",
    title: "Piece-by-Piece Hydrostatic & Pneumatic Testing",
    tagline: "ZERO-DEFECT GATE • HIGH & LOW PRESSURE VERIFIED",
    description:
      "We do not rely on random sampling for leak checks. Every single faucet, mixer, diverter, and brass valve passes through our multi-station hydrostatic & pneumatic test bench — verifying zero body porosity at high pressure (10–16 Bar) and tight seal shutoff at low overhead-tank pressure (0.5 Bar).",
    image: "/images/r-and-d/quality-assurance-ptmt-lab.webp?v=3",
    metricValue: "10–16 Bar",
    metricLabel: "High-Pressure Hydraulic Proof Test",
    checks: [
      "100% individual unit leak test before packaging — zero batch skipping",
      "Tested for both low-pressure gravity tanks & high-pressure booster pumps",
      "Zero seat weeping and zero body hairline seepage under sustained load",
      "Flow-rate calibration ensures balanced, splash-free stream",
    ],
  },
  {
    id: "final-audit",
    step: "06",
    shortTitle: "Final Audit & Packaging",
    title: "White-Glove Inspection & Transit-Safe Packaging",
    tagline: "TRACEABLE BATCH QC • DAMAGE-FREE DELIVERY",
    description:
      "Before sealing, trained QC inspectors perform a final visual and dimensional audit of every surface, logo engraving, aerator mesh, and flange. Each product is cushioned in protective sleeves and rigid branded cartons so it arrives showroom-ready at 5,000+ dealers and customer doorsteps nationwide.",
    image: "/images/r-and-d/product-durability-built-strong.webp",
    metricValue: "25+ Yrs",
    metricLabel: "Manufacturing Legacy Since 2000",
    checks: [
      "100% visual cosmetic check for scratches, pinholes, or finish blemishes",
      "Complete accessory kit check (SS304 flange, washers, mounting hardware)",
      "Batch code traceability linking every piece back to its QC shift",
      "Drop-tested outer cartons built for pan-India courier & dealer transit",
    ],
  },
];

const PRODUCT_PILLARS = [
  {
    badge: "PTMT COLLECTION",
    title: "High-Grade Engineering Polymer Faucets",
    summary:
      "100% virgin PTMT polymer engineered specifically for Indian hard & borewell water. Rust-proof, scale-resistant, lightweight yet impact-tough, with vibrant dual-tone & marble finishes.",
    specs: [
      "Zero rust or green corrosion even in high-TDS water",
      "Thermal resistance up to 85°C continuous hot water",
      "Reinforced internal threads & smooth quarter-turn core",
      "Up to 3 Years Manufacturer Warranty",
    ],
    href: "/faucets/ptmt-taps-or-faucets",
    cta: "Explore PTMT Faucets",
  },
  {
    badge: "CP BRASS COLLECTION",
    title: "Luxury Chrome & PVD Brass Faucets",
    summary:
      "Precision-cast solid brass bodies paired with mirror multi-layer chrome, matte black, brushed gold, and rose gold finishes — engineered for designer bathrooms and modern kitchens.",
    specs: [
      "Solid low-lead brass construction for lifetime strength",
      "5,00,000+ cycle high-grade ceramic disc cartridges",
      "200+ hour salt-spray tested mirror & PVD finishes",
      "Up to 10 Years Manufacturer Warranty",
    ],
    href: "/faucets/cp-faucets",
    cta: "Explore CP Faucets",
  },
  {
    badge: "EXPOSED & OVERHEAD SHOWERS",
    title: "Anti-Clog Rain & Hand Shower Systems",
    summary:
      "Uniform pressure distribution chambers and rub-clean silicone nozzles deliver an indulgent rain experience while resisting lime-scale buildup in Indian hard water.",
    specs: [
      "Soft rub-clean silicone jets prevent mineral clogging",
      "Balanced spray performance from 0.5 Bar to 5 Bar",
      "Corrosion-resistant SS304 arms & braided hoses",
      "Leak-proof swivel ball joints tested for endurance",
    ],
    href: "/faucets/showers",
    cta: "Explore Showers",
  },
  {
    badge: "FORGED BRASS & UPVC VALVES",
    title: "Heavy-Duty Flow Control Ball Valves",
    summary:
      "Hot-forged solid brass bodies with hard-chrome plated balls and virgin PTFE seats engineered for industrial, commercial, and domestic main-line pressure security.",
    specs: [
      "Full-bore zero-restriction water flow geometry",
      "Virgin PTFE seats ensure effortless quarter-turn shutoff",
      "High burst-pressure safety margin up to 16–25 Bar",
      "Precision BSP threads for leak-free pipeline fitment",
    ],
    href: "/valves",
    cta: "Explore Valves",
  },
];

const INDIAN_CONDITIONS = [
  {
    icon: Droplets,
    title: "Hard & High-TDS Borewell Water",
    desc: "Non-reactive virgin PTMT waterways, ceramic discs, and silicone anti-scale nozzles keep faucets flowing smoothly where ordinary taps jam or corrode.",
  },
  {
    icon: Gauge,
    title: "Overhead Tank to Booster Pressure",
    desc: "Engineered internal geometry and Swiss-style foam aerators deliver a rich, splash-free stream whether on a 1st-floor gravity tank or a 4-Bar pressure pump.",
  },
  {
    icon: Flame,
    title: "Extreme Heat & Geyser Thermal Shock",
    desc: "Tested across repeated cold-to-85°C hot water transitions so polymer and brass bodies never warp, crack, or lose seal compression.",
  },
  {
    icon: Sparkles,
    title: "Coastal Humidity & Daily Cleaning",
    desc: "Dense multi-layer electroplating, PVD coatings, and SS304 flanges fight salt-air pitting, peeling, and hard-water stains year after year.",
  },
];

const BENCHMARK_ROWS = [
  {
    parameter: "Operational Endurance Life",
    industry: "1,00,000 – 2,00,000 cycles",
    rnStandard: "5,00,000+ smooth cycles",
    method: "Automated hot/cold pneumatic cycle rig",
  },
  {
    parameter: "Hydrostatic Body Proof Pressure",
    industry: "6 – 8 Bar (batch sampled)",
    rnStandard: "10 – 16 Bar (100% piece tested)",
    method: "Multi-station hydraulic & pneumatic bench",
  },
  {
    parameter: "Low-Pressure Seat Shutoff",
    industry: "1.0 Bar",
    rnStandard: "0.5 Bar zero-drip shutoff",
    method: "Gravity-head precision seal verification",
  },
  {
    parameter: "Surface Corrosion Resistance",
    industry: "48 – 96 hrs salt spray",
    rnStandard: "200+ hrs Neutral Salt Spray (NSS)",
    method: "ISO 9227 corrosion fog chamber test",
  },
  {
    parameter: "Thermal Shock Endurance",
    industry: "Up to 65°C",
    rnStandard: "5°C ↔ 85°C continuous / 95°C peak",
    method: "Alternating hot-cold thermal bath rig",
  },
  {
    parameter: "Thread Dimensional Accuracy",
    industry: "Visual spot check",
    rnStandard: "100% BSP GO / NO-GO gauged",
    method: "Calibrated IS 554 / ISO 228 gauges",
  },
  {
    parameter: "Quality Management System",
    industry: "Basic factory QA",
    rnStandard: "ISO 9001:2015 Certified",
    method: "Audited batch traceability & SOPs",
  },
];

export default function QualityPage() {
  const [activeStageId, setActiveStageId] = useState<string>(QUALITY_STAGES[0].id);
  const activeStage =
    QUALITY_STAGES.find((s) => s.id === activeStageId) || QUALITY_STAGES[0];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FFFFFF",
        color: "#0F172A",
        fontFamily: "'Manrope', system-ui, -apple-system, sans-serif",
      }}
    >
      <Header />

      <style jsx global>{`
        .rn-q-hero {
          position: relative;
          width: 100%;
          min-height: 82vh;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          background: #060d18;
          color: #ffffff;
          overflow: hidden;
          padding: 130px clamp(20px, 5vw, 80px) 64px;
          box-sizing: border-box;
        }
        .rn-q-hero-metrics {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-top: 44px;
        }
        .rn-q-stage-tabs {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 28px;
        }
        .rn-q-stage-panel {
          display: grid;
          grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
          gap: 36px;
          align-items: center;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: clamp(20px, 3vw, 36px);
        }
        .rn-q-pillars-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }
        .rn-q-conditions-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
        }
        .rn-q-table-wrap {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          background: #ffffff;
        }
        .rn-q-table {
          width: 100%;
          min-width: 680px;
          border-collapse: collapse;
          text-align: left;
        }
        .rn-q-cta-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
          gap: 32px;
          align-items: center;
        }
        @media (max-width: 1100px) {
          .rn-q-stage-tabs {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .rn-q-conditions-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 900px) {
          .rn-q-hero {
            min-height: auto;
            padding: 112px 20px 48px;
          }
          .rn-q-hero-metrics {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            margin-top: 32px;
          }
          .rn-q-stage-panel {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .rn-q-pillars-grid {
            grid-template-columns: 1fr;
          }
          .rn-q-cta-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 600px) {
          .rn-q-stage-tabs {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
          }
          .rn-q-conditions-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* ── 1. HERO SECTION ── */}
      <section data-header-theme="dark" className="rn-q-hero">
        {/* Background Engineering Lab Visual */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/r-and-d/fluid-dynamics-lab.webp?v=3"
          alt="RN Valves & Faucets Quality Testing Lab"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
            opacity: 0.34,
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(6,13,24,0.78) 0%, rgba(6,13,24,0.68) 45%, rgba(6,13,24,0.96) 100%)",
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "-120px",
            right: "-80px",
            width: "520px",
            height: "520px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(0,174,239,0.22) 0%, rgba(0,119,182,0) 70%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", zIndex: 2, maxWidth: "1280px", margin: "0 auto", width: "100%" }}>
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              color: "rgba(255,255,255,0.65)",
              marginBottom: "22px",
            }}
          >
            <Link href="/" style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none" }}>
              Home
            </Link>
            <ChevronRight size={13} />
            <span style={{ color: "#38BDF8", fontWeight: 600 }}>Quality Assurance</span>
          </nav>

          {/* Eyebrow */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 14px",
              borderRadius: "999px",
              background: "rgba(56, 189, 248, 0.14)",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              color: "#7DD3FC",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: "18px",
            }}
          >
            <ShieldCheck size={14} />
            <span>ISO 9001:2015 Certified Quality • Since 2000</span>
          </div>

          <h1
            style={{
              fontSize: "clamp(32px, 5vw, 62px)",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              maxWidth: "860px",
              margin: "0 0 18px 0",
            }}
          >
            Built on Trust.
            <br />
            <span style={{ color: "#38BDF8" }}>Proven by Testing.</span>
          </h1>

          <p
            style={{
              fontSize: "clamp(15px, 1.45vw, 19px)",
              lineHeight: 1.6,
              color: "rgba(226, 232, 240, 0.88)",
              maxWidth: "680px",
              margin: "0 0 30px 0",
            }}
          >
            Every RN PTMT Faucet, CP Brass Mixer, Luxury Shower, and Forged Valve undergoes
            virgin-material verification, 5,00,000+ cycle endurance validation, and 100%
            piece-by-piece hydraulic pressure testing before it ever carries our mark.
          </p>

          {/* Hero CTAs */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            <a
              href="#quality-pipeline"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "#FFFFFF",
                color: "#0F172A",
                padding: "13px 24px",
                borderRadius: "999px",
                fontSize: "14px",
                fontWeight: 700,
                textDecoration: "none",
                letterSpacing: "-0.01em",
              }}
            >
              <span>Explore 6-Stage QC Process</span>
              <ArrowRight size={16} />
            </a>
            <Link
              href="/certificates"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(255,255,255,0.08)",
                color: "#FFFFFF",
                border: "1px solid rgba(255,255,255,0.24)",
                padding: "13px 22px",
                borderRadius: "999px",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
                backdropFilter: "blur(8px)",
              }}
            >
              <Award size={16} />
              <span>View Certifications</span>
            </Link>
            <Link
              href="/warranty-policy"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "transparent",
                color: "#CBD5E1",
                border: "1px solid rgba(255,255,255,0.16)",
                padding: "13px 20px",
                borderRadius: "999px",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              <BadgeCheck size={16} />
              <span>Warranty Policy</span>
            </Link>
          </div>

          {/* 4 Key Proof Metrics */}
          <div className="rn-q-hero-metrics">
            {[
              { value: "5,00,000+", label: "Smooth Operation Cycles Tested" },
              { value: "100%", label: "Piece-by-Piece Leak Inspection" },
              { value: "200+ Hrs", label: "Salt-Spray Finish Validation" },
              { value: "Up to 10 Yrs", label: "Manufacturer Warranty Support" },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  backdropFilter: "blur(10px)",
                  borderRadius: "14px",
                  padding: "18px 20px",
                }}
              >
                <div
                  style={{
                    fontSize: "clamp(22px, 2.3vw, 30px)",
                    fontWeight: 800,
                    color: "#FFFFFF",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.1,
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: "12.5px",
                    color: "rgba(203, 213, 225, 0.85)",
                    marginTop: "6px",
                    lineHeight: 1.35,
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. INTERACTIVE 6-STAGE QUALITY CONTROL PIPELINE ── */}
      <section
        id="quality-pipeline"
        data-header-theme="light"
        style={{
          padding: "clamp(56px, 7vw, 96px) clamp(20px, 5vw, 80px)",
          background: "#FFFFFF",
        }}
      >
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ maxWidth: "740px", marginBottom: "36px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "#0077B6",
                marginBottom: "10px",
              }}
            >
              <Microscope size={15} />
              <span>01 / 6-Stage Factory Quality Gate</span>
            </div>
            <h2
              style={{
                fontSize: "clamp(26px, 3.3vw, 42px)",
                fontWeight: 700,
                color: "#0F172A",
                letterSpacing: "-0.03em",
                lineHeight: 1.15,
                margin: "0 0 12px 0",
              }}
            >
              How Every RN Product Earns Its Stamp of Quality
            </h2>
            <p style={{ fontSize: "15.5px", color: "#475569", lineHeight: 1.6, margin: 0 }}>
              Select any stage below to inspect the exact engineering standards, materials, and
              automated laboratory checks inside our Sahibabad manufacturing facility.
            </p>
          </div>

          {/* Interactive Stage Tabs */}
          <div className="rn-q-stage-tabs" role="tablist" aria-label="6-Stage Quality Control Process">
            {QUALITY_STAGES.map((stage) => {
              const isActive = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveStageId(stage.id)}
                  style={{
                    textAlign: "left",
                    padding: "14px 14px",
                    borderRadius: "12px",
                    border: isActive ? "1.5px solid #0077B6" : "1px solid #E2E8F0",
                    background: isActive ? "#0F172A" : "#FFFFFF",
                    color: isActive ? "#FFFFFF" : "#334155",
                    cursor: "pointer",
                    transition: "all 0.22s ease",
                    boxShadow: isActive ? "0 10px 24px rgba(15, 23, 42, 0.14)" : "none",
                  }}
                >
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      color: isActive ? "#38BDF8" : "#94A3B8",
                      marginBottom: "4px",
                    }}
                  >
                    STAGE {stage.step}
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      lineHeight: 1.3,
                    }}
                  >
                    {stage.shortTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Stage Showcase Panel */}
          <div className="rn-q-stage-panel" role="tabpanel">
            {/* Image + Highlight Metric Badge */}
            <div
              style={{
                position: "relative",
                borderRadius: "16px",
                overflow: "hidden",
                background: "#0F172A",
                aspectRatio: "16 / 11",
                boxShadow: "0 16px 36px rgba(15, 23, 42, 0.12)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeStage.image}
                alt={activeStage.title}
                loading="eager"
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
                  bottom: "14px",
                  left: "14px",
                  background: "rgba(15, 23, 42, 0.88)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255,255,255,0.16)",
                  borderRadius: "12px",
                  padding: "10px 16px",
                  color: "#FFFFFF",
                }}
              >
                <div style={{ fontSize: "20px", fontWeight: 800, color: "#38BDF8", lineHeight: 1.1 }}>
                  {activeStage.metricValue}
                </div>
                <div style={{ fontSize: "11.5px", color: "#E2E8F0", marginTop: "2px" }}>
                  {activeStage.metricLabel}
                </div>
              </div>
            </div>

            {/* Technical Details */}
            <div>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 800,
                  letterSpacing: "0.09em",
                  color: "#0077B6",
                  marginBottom: "8px",
                }}
              >
                STAGE {activeStage.step} • {activeStage.tagline}
              </div>
              <h3
                style={{
                  fontSize: "clamp(22px, 2.3vw, 30px)",
                  fontWeight: 700,
                  color: "#0F172A",
                  letterSpacing: "-0.025em",
                  lineHeight: 1.2,
                  margin: "0 0 14px 0",
                }}
              >
                {activeStage.title}
              </h3>
              <p
                style={{
                  fontSize: "15px",
                  color: "#475569",
                  lineHeight: 1.65,
                  margin: "0 0 22px 0",
                }}
              >
                {activeStage.description}
              </p>

              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "11px",
                }}
              >
                {activeStage.checks.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      fontSize: "14px",
                      color: "#1E293B",
                      fontWeight: 500,
                      lineHeight: 1.45,
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      color="#0077B6"
                      style={{ flexShrink: 0, marginTop: "2px" }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. MATERIAL EXCELLENCE ACROSS PRODUCT LINES ── */}
      <section
        data-header-theme="light"
        style={{
          padding: "clamp(52px, 6.5vw, 88px) clamp(20px, 5vw, 80px)",
          background: "#F8FAFC",
          borderTop: "1px solid #E2E8F0",
          borderBottom: "1px solid #E2E8F0",
        }}
      >
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ maxWidth: "720px", marginBottom: "38px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "#0077B6",
                marginBottom: "10px",
              }}
            >
              <Layers size={15} />
              <span>02 / Material Science By Range</span>
            </div>
            <h2
              style={{
                fontSize: "clamp(26px, 3.2vw, 40px)",
                fontWeight: 700,
                color: "#0F172A",
                letterSpacing: "-0.03em",
                lineHeight: 1.15,
                margin: "0 0 12px 0",
              }}
            >
              Engineered Right for Every Category We Make
            </h2>
            <p style={{ fontSize: "15px", color: "#475569", lineHeight: 1.6, margin: 0 }}>
              Whether you choose hard-water-proof PTMT faucets, designer CP brass mixers, rain
              showers, or forged valves — each line is purpose-built to its own rigorous specification.
            </p>
          </div>

          <div className="rn-q-pillars-grid">
            {PRODUCT_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: "18px",
                  padding: "28px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "0 4px 20px rgba(15, 23, 42, 0.04)",
                }}
              >
                <div>
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "11px",
                      fontWeight: 800,
                      letterSpacing: "0.09em",
                      color: "#0077B6",
                      background: "#E0F2FE",
                      padding: "4px 10px",
                      borderRadius: "999px",
                      marginBottom: "14px",
                    }}
                  >
                    {pillar.badge}
                  </span>
                  <h3
                    style={{
                      fontSize: "21px",
                      fontWeight: 700,
                      color: "#0F172A",
                      letterSpacing: "-0.02em",
                      margin: "0 0 10px 0",
                    }}
                  >
                    {pillar.title}
                  </h3>
                  <p
                    style={{
                      fontSize: "14.5px",
                      color: "#475569",
                      lineHeight: 1.6,
                      margin: "0 0 20px 0",
                    }}
                  >
                    {pillar.summary}
                  </p>

                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: "0 0 24px 0",
                      display: "flex",
                      flexDirection: "column",
                      gap: "9px",
                    }}
                  >
                    {pillar.specs.map((spec) => (
                      <li
                        key={spec}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "9px",
                          fontSize: "13.5px",
                          color: "#1E293B",
                          fontWeight: 500,
                        }}
                      >
                        <CheckCircle2
                          size={16}
                          color="#0284C7"
                          style={{ flexShrink: 0, marginTop: "2px" }}
                        />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={pillar.href}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    color: "#0F172A",
                    textDecoration: "none",
                    alignSelf: "flex-start",
                    padding: "9px 16px",
                    borderRadius: "999px",
                    background: "#F1F5F9",
                  }}
                >
                  <span>{pillar.cta}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. BUILT FOR REAL INDIAN WATER CONDITIONS (DARK SHOWCASE) ── */}
      <section
        data-header-theme="dark"
        style={{
          padding: "clamp(56px, 7vw, 96px) clamp(20px, 5vw, 80px)",
          background: "linear-gradient(135deg, #060E1B 0%, #0B1F3A 55%, #061326 100%)",
          color: "#FFFFFF",
        }}
      >
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ maxWidth: "740px", marginBottom: "40px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "#38BDF8",
                marginBottom: "10px",
              }}
            >
              <Wrench size={15} />
              <span>03 / Built for Indian Plumbing Realities</span>
            </div>
            <h2
              style={{
                fontSize: "clamp(26px, 3.2vw, 40px)",
                fontWeight: 700,
                color: "#FFFFFF",
                letterSpacing: "-0.03em",
                lineHeight: 1.15,
                margin: "0 0 12px 0",
              }}
            >
              Tested Beyond Lab Conditions — Ready for Every Indian Home
            </h2>
            <p style={{ fontSize: "15.5px", color: "rgba(203,213,225,0.85)", lineHeight: 1.6, margin: 0 }}>
              Indian water supplies vary dramatically from hard borewell water to coastal humidity
              and rooftop tank heat. Every RN Valve and Faucet is over-engineered for all four.
            </p>
          </div>

          <div className="rn-q-conditions-grid">
            {INDIAN_CONDITIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.11)",
                    borderRadius: "16px",
                    padding: "24px",
                  }}
                >
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "12px",
                      background: "rgba(56, 189, 248, 0.14)",
                      border: "1px solid rgba(56, 189, 248, 0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#38BDF8",
                      marginBottom: "18px",
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <h3
                    style={{
                      fontSize: "17px",
                      fontWeight: 700,
                      color: "#FFFFFF",
                      margin: "0 0 10px 0",
                      lineHeight: 1.3,
                    }}
                  >
                    {item.title}
                  </h3>
                  <p
                    style={{
                      fontSize: "13.5px",
                      color: "rgba(203, 213, 225, 0.82)",
                      lineHeight: 1.6,
                      margin: 0,
                    }}
                  >
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 5. LABORATORY QUALITY BENCHMARK TABLE ── */}
      <section
        data-header-theme="light"
        style={{
          padding: "clamp(56px, 7vw, 92px) clamp(20px, 5vw, 80px)",
          background: "#FFFFFF",
        }}
      >
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ maxWidth: "740px", marginBottom: "32px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "#0077B6",
                marginBottom: "10px",
              }}
            >
              <Activity size={15} />
              <span>04 / Engineering Benchmarks</span>
            </div>
            <h2
              style={{
                fontSize: "clamp(26px, 3.2vw, 40px)",
                fontWeight: 700,
                color: "#0F172A",
                letterSpacing: "-0.03em",
                lineHeight: 1.15,
                margin: "0 0 10px 0",
              }}
            >
              RN Valves Standard vs. Typical Market Benchmarks
            </h2>
            <p style={{ fontSize: "15px", color: "#475569", lineHeight: 1.6, margin: 0 }}>
              Every number below reflects our internal laboratory qualification standards across
              production runs.
            </p>
          </div>

          <div className="rn-q-table-wrap">
            <table className="rn-q-table">
              <thead>
                <tr style={{ background: "#0F172A", color: "#FFFFFF" }}>
                  <th style={{ padding: "15px 18px", fontSize: "12.5px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    Quality Parameter
                  </th>
                  <th style={{ padding: "15px 18px", fontSize: "12.5px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    Typical Industry Baseline
                  </th>
                  <th style={{ padding: "15px 18px", fontSize: "12.5px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: "#38BDF8" }}>
                    RN Valves &amp; Faucets Standard
                  </th>
                  <th style={{ padding: "15px 18px", fontSize: "12.5px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    Verification Method
                  </th>
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_ROWS.map((row, idx) => (
                  <tr
                    key={row.parameter}
                    style={{
                      background: idx % 2 === 0 ? "#FFFFFF" : "#F8FAFC",
                      borderTop: "1px solid #E2E8F0",
                    }}
                  >
                    <td style={{ padding: "14px 18px", fontSize: "14px", fontWeight: 700, color: "#0F172A" }}>
                      {row.parameter}
                    </td>
                    <td style={{ padding: "14px 18px", fontSize: "13.5px", color: "#64748B" }}>
                      {row.industry}
                    </td>
                    <td style={{ padding: "14px 18px", fontSize: "14px", fontWeight: 700, color: "#0369A1" }}>
                      {row.rnStandard}
                    </td>
                    <td style={{ padding: "14px 18px", fontSize: "13.5px", color: "#334155" }}>
                      {row.method}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── 6. CERTIFICATIONS, WARRANTY & SHOP CTA BANNER ── */}
      <section
        data-header-theme="light"
        style={{
          padding: "0 clamp(20px, 5vw, 80px) clamp(64px, 8vw, 100px)",
          background: "#FFFFFF",
        }}
      >
        <div
          style={{
            maxWidth: "1280px",
            margin: "0 auto",
            borderRadius: "24px",
            overflow: "hidden",
            background: "linear-gradient(135deg, #0F172A 0%, #022B52 60%, #03396C 100%)",
            color: "#FFFFFF",
            padding: "clamp(28px, 4.5vw, 54px)",
          }}
        >
          <div className="rn-q-cta-grid">
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#7DD3FC",
                  marginBottom: "12px",
                }}
              >
                <BadgeCheck size={15} />
                <span>Backed by Warranty &amp; 5,000+ Dealers Pan-India</span>
              </div>
              <h2
                style={{
                  fontSize: "clamp(24px, 3vw, 38px)",
                  fontWeight: 700,
                  lineHeight: 1.16,
                  letterSpacing: "-0.025em",
                  margin: "0 0 14px 0",
                }}
              >
                Experience RN Quality in Your Bathroom &amp; Kitchen
              </h2>
              <p
                style={{
                  fontSize: "15px",
                  color: "rgba(226, 232, 240, 0.85)",
                  lineHeight: 1.6,
                  margin: "0 0 26px 0",
                  maxWidth: "560px",
                }}
              >
                Explore our official ISO &amp; compliance certificates, dive deeper into our R&amp;D
                lab, or shop directly from our factory-tested PTMT, CP, Shower, and Valve ranges.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                <Link
                  href="/faucets/all"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "#FFFFFF",
                    color: "#0F172A",
                    padding: "12px 22px",
                    borderRadius: "999px",
                    fontSize: "14px",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <span>Shop All Products</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href="/r-and-d"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "rgba(255,255,255,0.1)",
                    color: "#FFFFFF",
                    border: "1px solid rgba(255,255,255,0.24)",
                    padding: "12px 20px",
                    borderRadius: "999px",
                    fontSize: "14px",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  <span>Explore R&amp;D Lab</span>
                </Link>
                <Link
                  href="/certificates"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "transparent",
                    color: "#E2E8F0",
                    border: "1px solid rgba(255,255,255,0.2)",
                    padding: "12px 20px",
                    borderRadius: "999px",
                    fontSize: "14px",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  <span>View Certificates</span>
                </Link>
              </div>
            </div>

            {/* Right lifestyle visual */}
            <div
              style={{
                borderRadius: "16px",
                overflow: "hidden",
                border: "1px solid rgba(255,255,255,0.16)",
                aspectRatio: "16 / 11",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/r-and-d/innovation-every-home-rn.webp?v=2"
                alt="RN Valves & Faucets Luxury Architectural Bath Fittings"
                loading="lazy"
                decoding="async"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
