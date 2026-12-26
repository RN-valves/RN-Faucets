"use client";

import Link from "next/link";
import FooterSnowman from "@/components/FooterSnowman";
import FooterChristmasTree from "@/components/FooterChristmasTree";
import FooterFrostEdge from "@/components/FooterFrostEdge";

/* ── Social Icons ── */
const InstagramIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);
const FacebookIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);
const YoutubeIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>
  </svg>
);
const LinkedinIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect x="2" y="9" width="4" height="12"/>
    <circle cx="4" cy="4" r="2"/>
  </svg>
);
const TwitterXIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);
const PinterestIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.598-.299-1.482c0-1.388.806-2.428 1.808-2.428.852 0 1.265.64 1.265 1.408 0 .858-.546 2.141-.828 3.33-.236.995.499 1.806 1.476 1.806 1.772 0 3.137-1.868 3.137-4.563 0-2.386-1.715-4.054-4.161-4.054-2.833 0-4.498 2.124-4.498 4.322 0 .856.33 1.772.741 2.273a.3.3 0 0 1 .069.286c-.076.315-.243.995-.276 1.134-.044.181-.146.219-.337.132-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.966-.527-2.292-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z"/>
  </svg>
);

const NAV_COL_1 = [
  { label: "About Us", href: "/about-us" },
  { label: "R&D", href: "/r-and-d" },
  { label: "Quality Assurance", href: "/quality" },
  { label: "Career with Us", href: "/career" },
  { label: "Our Blogs", href: "/blogs" },
  { label: "Contact Us", href: "/contact-us" },
];
const NAV_COL_2 = [
  { label: "PTMT Faucets", href: "/faucets/ptmt-taps-or-faucets" },
  { label: "CP Faucets", href: "/faucets/cp-faucets" },
  { label: "Showers", href: "/faucets/showers" },
  { label: "Store Locator", href: "/store-locator" },
  { label: "Sitemap", href: "/site-map" },
];
const NAV_COL_3 = [
  { label: "Our CSR", href: "/corporate-social-responsibility" },
  { label: "Our Certifications", href: "/certificates" },
  { label: "Become a Dealer", href: "/business-user-registration" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-conditions" },
  { label: "Return & Refund Policy", href: "/return-refund-policy" },
  { label: "Warranty Policy", href: "/warranty-policy" },
];
const SOCIALS = [
  { Icon: InstagramIcon, label: "Instagram", href: "https://www.instagram.com/rnvalvesandfaucets/" },
  { Icon: FacebookIcon, label: "Facebook", href: "https://www.facebook.com/rnvalvesandfaucets/" },
  { Icon: YoutubeIcon, label: "YouTube", href: "https://www.youtube.com/channel/UCpUUF6ZFL88S85IuSsHDRSQ/?sub_confirmation=1" },
  { Icon: LinkedinIcon, label: "LinkedIn", href: "https://www.linkedin.com/company/rn-valves-faucets/" },
  { Icon: TwitterXIcon, label: "Twitter X", href: "https://twitter.com/RNValves" },
  { Icon: PinterestIcon, label: "Pinterest", href: "https://in.pinterest.com/infornvalves/" },
];

interface FooterSectionProps {
  data?: {
    logo?: string;
    address?: string;
    phone?: string;
    email1?: string;
    email2?: string;
    copyrightText?: string;
    col1Links?: Array<{ label: string; href: string }>;
    col2Links?: Array<{ label: string; href: string }>;
    col3Links?: Array<{ label: string; href: string }>;
  };
}

export default function FooterSection({ data }: FooterSectionProps) {
  const footerLogo = data?.logo || "/rn-header-logo.svg";
  const addressText = data?.address || "B-68 SITE-4 SAHIBABAD, Ghaziabad\nUttar Pradesh 201010, India";
  const phoneText = data?.phone || "1800 12340 0400";
  const email1Text = data?.email1 || "enquiry@rnvalves.com";
  const email2Text = data?.email2 || "enquiry@rnvalves.com";
  const copyright = data?.copyrightText || "© Copyright | RN Valves & Faucets | All Rights Reserved";
  return (
    <footer
      style={{
        width: "100%",
        overflow: "visible",
        backgroundColor: "#022B52",
        backgroundImage:
          "radial-gradient(ellipse at 82% 18%, rgba(0, 174, 239, 0.22) 0%, transparent 55%), radial-gradient(ellipse at 14% 88%, rgba(0, 119, 182, 0.28) 0%, transparent 60%), linear-gradient(135deg, #022B52 0%, #03396C 52%, #011F3B 100%)",
        position: "relative",
        zIndex: 2,
        color: "#ffffff",
        fontFamily: "'Manrope','Poppins',sans-serif",
      }}
    >
      {/* ── Crystalline hoarfrost ice fringe along the top edge of the footer ── */}
      <FooterFrostEdge />

      {/* ── Festive Snowman perched on the top-left ledge of the footer ── */}
      <FooterSnowman />

      {/* ── Festive illuminated Christmas Tree inside the bottom-right of the footer ── */}
      <FooterChristmasTree />

      {/* ── Lightweight inline architectural wave backdrop (clipped inside footer bounds) ── */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            userSelect: "none",
            opacity: 0.14,
          }}
        >
          <path
            d="M0,96 C320,210 620,-20 960,110 C1180,195 1320,140 1440,80 L1440,420 L0,420 Z"
            fill="url(#rnFooterWave1)"
          />
          <path
            d="M0,240 C380,130 760,340 1140,210 C1280,162 1370,185 1440,220 L1440,420 L0,420 Z"
            fill="url(#rnFooterWave2)"
          />
          <defs>
            <linearGradient id="rnFooterWave1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00AEEF" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#022B52" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="rnFooterWave2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#01162B" stopOpacity="0.05" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* ── All content sits on top via z-index ── */}
      <div className="rn-footer-container" style={{ position: "relative", zIndex: 3, maxWidth: 1320, margin: "0 auto", padding: "46px clamp(20px, 4vw, 48px) 0" }}>

        {/* Logo — top-left */}
        <div style={{ marginBottom: 32 }}>
          <Link href="/" aria-label="RN Valves & Faucets Home" style={{ position: "relative", display: "inline-block" }}>
            {/* Festive Santa Cap perched on top-left of footer RN logo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/festive/santa-cap.webp"
              alt=""
              aria-hidden="true"
              width={320}
              height={297}
              loading="lazy"
              decoding="async"
              style={{
                position: "absolute",
                top: -23,
                left: -13,
                width: 54,
                height: "auto",
                pointerEvents: "none",
                userSelect: "none",
                zIndex: 3,
                transform: "rotate(-4deg)",
                filter: "drop-shadow(0 3px 6px rgba(0, 0, 0, 0.35))",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={footerLogo}
              alt="RN Valves & Faucets"
              width={80}
              height={85}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.src.endsWith("/rn-header-logo.svg")) {
                  target.src = "/rn-header-logo.svg";
                }
              }}
              style={{ height: 85, width: "auto", display: "block" }}
            />
          </Link>
        </div>

        {/* 4-column grid */}
        <div className="rn-footer-grid">

          {/* Col 1 — Get In Touch */}
          <div>
            <h4 style={{ fontSize: 22, fontWeight: 600, color: "#ffffff", margin: "0 0 12px 0", letterSpacing: "-0.01em" }}>
              Get In Touch
            </h4>
            <div style={{ height: 1, background: "rgba(255,255,255,0.25)", marginBottom: 18 }} />
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.85)", lineHeight: 1.75, margin: "0 0 8px 0", whiteSpace: "pre-line" }}>
              {addressText}
            </p>
            <p style={{ fontSize: 14, margin: "0 0 5px 0", color: "rgba(255,255,255,0.85)" }}>
              <span style={{ color: "rgba(255,255,255,0.7)" }}>Customer Care: </span>
              <a href="tel:1800123400400" style={{ color: "rgba(255,255,255,0.95)", textDecoration: "none", fontWeight: 600 }}>1800 12340 0400</a>
            </p>
            <p style={{ fontSize: 14, margin: "0 0 5px 0", color: "rgba(255,255,255,0.85)" }}>
              <span style={{ color: "rgba(255,255,255,0.7)" }}>Complaint No: </span>
              <a href="tel:+919891201208" style={{ color: "rgba(255,255,255,0.95)", textDecoration: "none", fontWeight: 600 }}>+91 9891201208</a>
            </p>
            <p style={{ fontSize: 14, margin: "0 0 5px 0" }}>
              <a href={`mailto:${email1Text}`} style={{ color: "rgba(255,255,255,0.85)", textDecoration: "none" }}>{email1Text}</a>
            </p>
            <p style={{ fontSize: 14, margin: 0 }}>
              <a href="https://rnvalves.com" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.85)", textDecoration: "none" }}>rnvalves.com</a>
            </p>
            {/* Social icons */}
            <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap" }}>
              {SOCIALS.map(({ Icon, label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  style={{
                    width: 36, height: 36, borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "rgba(255,255,255,0.85)",
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    textDecoration: "none", flexShrink: 0,
                  }}>
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Col 2 */}
          <nav aria-label="Footer links 1" style={{ paddingTop: 4 }}>
            <h5 className="sr-only" style={{ position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap", border: 0 }}>
              Company Navigation
            </h5>
            {(data?.col1Links && data.col1Links.length > 0 ? data.col1Links : NAV_COL_1)
              .filter((l) => !l.label?.toLowerCase().includes("catalogue") && !l.href?.toLowerCase().includes("catalogue"))
              .map((l) => (
              <Link key={l.label} href={l.href} className="rn-footer-nav-link">{l.label}</Link>
            ))}
          </nav>

          {/* Col 3 */}
          <nav aria-label="Footer links 2" style={{ paddingTop: 4 }}>
            <h5 className="sr-only" style={{ position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap", border: 0 }}>
              Product Collections
            </h5>
            {(data?.col2Links && data.col2Links.length > 0 ? data.col2Links : NAV_COL_2)
              .filter((l) => !l.label?.toLowerCase().includes("warranty"))
              .map((l) => (
              <Link key={l.label} href={l.href} className="rn-footer-nav-link">{l.label}</Link>
            ))}
          </nav>

          {/* Col 4 */}
          <nav aria-label="Footer links 3" style={{ paddingTop: 4 }}>
            <h6 className="sr-only" style={{ position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap", border: 0 }}>
              Policies &amp; Support
            </h6>
            {NAV_COL_3.map((l) => (
              <Link key={l.label} href={l.href} className="rn-footer-nav-link">
                {l.label}
              </Link>
            ))}
          </nav>

          <style>{`
            .rn-footer-grid {
              display: grid;
              grid-template-columns: 1.5fr 1fr 1fr 1.3fr;
              gap: 28px clamp(24px, 4vw, 56px);
              align-items: start;
              margin-bottom: 36px;
            }
            @media (max-width: 1679px) and (min-width: 1280px) {
              .rn-footer-container {
                padding-left: clamp(148px, 11.8vw, 196px) !important;
                padding-right: clamp(196px, 15.2vw, 250px) !important;
              }
            }
            @media (max-width: 1279px) and (min-width: 1025px) {
              .rn-footer-container {
                padding-left: 118px !important;
                padding-right: 166px !important;
              }
              .rn-footer-grid {
                gap: 24px 20px;
              }
            }
            @media (max-width: 1024px) {
              .rn-footer-container {
                padding-bottom: 154px !important;
              }
              .rn-footer-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 32px 36px;
              }
            }
            @media (max-width: 640px) {
              .rn-footer-container {
                padding-bottom: 124px !important;
              }
              .rn-footer-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 24px 16px;
              }
              .rn-footer-grid > div:first-child {
                grid-column: 1 / -1;
              }
              .rn-footer-grid > nav:last-of-type {
                grid-column: 1 / -1;
              }
            }
            .rn-footer-nav-link {
              display: block;
              font-size: 14.5px;
              font-weight: 400;
              color: rgba(255, 255, 255, 0.85);
              line-height: 2.35;
              text-decoration: none;
              letter-spacing: 0.01em;
              transition: color 0.18s ease, transform 0.18s ease;
            }
            .rn-footer-nav-link:hover {
              color: #00AEEF !important;
              transform: translateX(3px);
            }
          `}</style>

        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "rgba(255,255,255,0.12)", marginBottom: 18 }} />

        {/* Bottom bar */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          paddingBottom: 28, fontSize: 13, color: "rgba(255,255,255,0.6)",
          flexWrap: "wrap", gap: 8,
        }}>
          <span>© Copyright | RN Valves &amp; Faucets | All Rights Reserved</span>
    
        </div>

      </div>
    </footer>
  );
}
