"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

function computeChristmasSaleTimer() {
  const now = new Date();
  const year = now.getFullYear();
  // Sale starts on 23 December 00:00:00 IST and runs through 25 December 23:59:59 IST
  const saleStart = new Date(`${year}-12-23T00:00:00+05:30`);
  const saleEnd = new Date(`${year}-12-25T23:59:59+05:30`);

  let isLive = false;
  let target = saleStart;

  if (now.getTime() < saleStart.getTime()) {
    isLive = false;
    target = saleStart;
  } else if (now.getTime() <= saleEnd.getTime()) {
    isLive = true;
    target = saleEnd;
  } else {
    isLive = false;
    target = new Date(`${year + 1}-12-23T00:00:00+05:30`);
  }

  const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const days = Math.floor(diff / 86400);
  const hrs = Math.floor((diff % 86400) / 3600);
  const mins = Math.floor((diff % 3600) / 60);
  const secs = diff % 60;
  return {
    isLive,
    hasDays: days > 0,
    d: String(days).padStart(2, "0"),
    h: String(hrs).padStart(2, "0"),
    m: String(mins).padStart(2, "0"),
    s: String(secs).padStart(2, "0"),
  };
}

/**
 * Second Hero Section — Full-bleed Crazy Christmas Sale Theater Banner (1717x916 lossless original PNG)
 * + BellaVita-inspired snowy bottom festive strip with animated Santa Sleigh, live countdown starting 23 Dec,
 * clickable CHRISTMAS10 / CHRISTMAS20 coupon badges, and animated Christmas Tree.
 */
export default function ChristmasSaleHeroSection() {
  const [timeLeft, setTimeLeft] = useState({
    isLive: false,
    hasDays: false,
    d: "00",
    h: "05",
    m: "00",
    s: "00",
  });
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    setTimeLeft(computeChristmasSaleTimer());
    const id = setInterval(() => {
      setTimeLeft(computeChristmasSaleTimer());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const handleCopyCode = (code: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <section
      data-header-theme="dark"
      className="rn-xmas-hero-section"
      aria-label="Crazy Christmas Sale"
    >
      {/* ── Full-Bleed Edge-to-Edge HD Theater Banner (fits desktop 100vh cleanly) ── */}
      <div className="rn-xmas-banner-stage">
        <Link
          href="/faucets/ptmt-taps-or-faucets"
          className="rn-xmas-banner-link"
          aria-label="Shop Crazy Christmas Sale"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/festive/christmas-sale-banner-v2.webp"
            alt="RN Valves & Faucets Christmas Sale — 10% OFF ₹999+ (CHRISTMAS10), 20% OFF ₹10,000+ (CHRISTMAS20)"
            width={2048}
            height={830}
            loading="eager"
            decoding="async"
            className="rn-xmas-banner-img"
          />
        </Link>
      </div>

      {/* ── Bottom Snowy Festive Bar (Santa Sleigh left, Sale Timer center, Christmas Tree right) ── */}
      <div className="rn-xmas-bottom-bar">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 36"
          preserveAspectRatio="none"
          className="rn-xmas-bottom-snow-wave"
        >
          <path
            d="M0,22 C160,8 340,30 520,18 C720,6 920,28 1120,16 C1260,8 1370,22 1440,14 L1440,36 L0,36 Z"
            fill="rgba(255,255,255,0.72)"
          />
        </svg>

        <div className="rn-xmas-bar-santa" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/festive/bellavita-santa.gif"
            alt=""
            width={176}
            height={176}
            loading="lazy"
            decoding="async"
            className="rn-xmas-bar-santa__img"
          />
        </div>

        <div className="rn-xmas-bar-center" role="timer" aria-label="Christmas Sale Countdown Starting 23 Dec">
          <span className="rn-xmas-highlight-pill">Christmas Sale</span>
          <span className="rn-xmas-live-text">
            {timeLeft.isLive ? "Live Now • Ends In" : "Starts 23 Dec In"}
          </span>
          <div className="rn-xmas-timer-boxes">
            {timeLeft.hasDays && (
              <>
                <span className="rn-xmas-time-chip">
                  <strong>{timeLeft.d}</strong> {timeLeft.d === "01" ? "Day" : "Days"}
                </span>
                <span className="rn-xmas-time-sep">:</span>
              </>
            )}
            <span className="rn-xmas-time-chip">
              <strong>{timeLeft.h}</strong> Hrs
            </span>
            <span className="rn-xmas-time-sep">:</span>
            <span className="rn-xmas-time-chip">
              <strong>{timeLeft.m}</strong> Min
            </span>
            <span className="rn-xmas-time-sep">:</span>
            <span className="rn-xmas-time-chip">
              <strong>{timeLeft.s}</strong> Sec
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleCopyCode("CHRISTMAS10")}
            className="rn-xmas-coupon-pill"
            title="Click to copy coupon code CHRISTMAS10 — Extra 10% OFF + Free Shipping on Prepaid orders ₹999+"
          >
            <span>
              {copiedCode === "CHRISTMAS10"
                ? "✓ Copied CHRISTMAS10!"
                : "CHRISTMAS10 • 10% OFF (₹999+)"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleCopyCode("CHRISTMAS20")}
            className="rn-xmas-coupon-pill rn-xmas-coupon-pill--vip"
            title="Click to copy coupon code CHRISTMAS20 — 20% OFF + Free Shipping on Prepaid orders ₹10,000+"
          >
            <span>
              {copiedCode === "CHRISTMAS20"
                ? "✓ Copied CHRISTMAS20!"
                : "CHRISTMAS20 • 20% OFF (₹10,000+)"}
            </span>
          </button>
        </div>

        <div className="rn-xmas-bar-tree" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/festive/bellavita-tree.gif"
            alt=""
            width={72}
            height={72}
            loading="lazy"
            decoding="async"
            className="rn-xmas-bar-tree__img"
          />
        </div>
      </div>

      <style>{`
        .rn-xmas-hero-section {
          position: relative;
          width: 100%;
          height: auto;
          min-height: 0;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          background: #072210;
          overflow: hidden;
          box-sizing: border-box;
          font-family: 'Manrope', system-ui, sans-serif;
        }

        .rn-xmas-banner-stage {
          flex: none;
          width: 100%;
          min-height: 0;
          padding-top: 56px;
          display: flex;
          box-sizing: border-box;
          overflow: hidden;
        }

        .rn-xmas-banner-link {
          display: block;
          width: 100%;
          height: auto;
          position: relative;
          text-decoration: none;
          overflow: hidden;
        }

        .rn-xmas-banner-img {
          display: block;
          width: 100%;
          height: auto;
          aspect-ratio: 2048 / 830;
          object-fit: cover;
          object-position: center center;
        }

        /* ── Bottom Snowy Festive Bar ── */
        .rn-xmas-bottom-bar {
          position: relative;
          width: 100%;
          min-height: 60px;
          background: linear-gradient(180deg, #D2ECFF 0%, #B7DDFC 54%, #E6F4FF 100%);
          border-top: 1px solid rgba(255, 255, 255, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px clamp(120px, 14vw, 220px);
          box-sizing: border-box;
          z-index: 5;
        }

        .rn-xmas-bottom-snow-wave {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: 22px;
          pointer-events: none;
          z-index: 1;
        }

        .rn-xmas-bar-santa {
          position: absolute;
          left: clamp(16px, 3vw, 56px);
          bottom: 2px;
          width: clamp(92px, 8.2vw, 124px);
          z-index: 4;
          pointer-events: none;
          user-select: none;
        }

        .rn-xmas-bar-santa__img {
          display: block;
          width: 100%;
          height: auto;
          object-fit: contain;
          filter: drop-shadow(0 4px 6px rgba(10, 36, 72, 0.2));
        }

        .rn-xmas-bar-tree {
          position: absolute;
          right: clamp(64px, 6.5vw, 118px);
          bottom: 3px;
          width: clamp(50px, 4.4vw, 66px);
          z-index: 4;
          pointer-events: none;
          user-select: none;
        }

        .rn-xmas-bar-tree__img {
          display: block;
          width: 100%;
          height: auto;
          object-fit: contain;
          filter: drop-shadow(0 3px 5px rgba(10, 36, 72, 0.18));
        }

        .rn-xmas-bar-center {
          position: relative;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 8px 10px;
        }

        .rn-xmas-highlight-pill {
          background: #355EC2;
          color: #FFFFFF;
          font-size: 13.5px;
          font-weight: 700;
          padding: 4px 11px;
          border-radius: 5px;
          letter-spacing: -0.01em;
          line-height: 1.25;
        }

        .rn-xmas-live-text {
          color: #111827;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: -0.01em;
        }

        .rn-xmas-timer-boxes {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-left: 4px;
        }

        .rn-xmas-time-chip {
          background: rgba(255, 255, 255, 0.92);
          color: #111827;
          border: 1px solid rgba(53, 94, 194, 0.18);
          border-radius: 5px;
          padding: 3px 8px;
          font-size: 12.5px;
          font-weight: 600;
          line-height: 1.25;
          box-shadow: 0 2px 5px rgba(15, 23, 42, 0.06);
        }

        .rn-xmas-time-chip strong {
          font-weight: 800;
          color: #0F172A;
        }

        .rn-xmas-time-sep {
          color: #334155;
          font-weight: 800;
          font-size: 13px;
        }

        .rn-xmas-coupon-pill {
          margin-left: 6px;
          background: #B91C1C;
          color: #FFFFFF;
          border: 1px dashed rgba(255, 255, 255, 0.78);
          border-radius: 6px;
          padding: 4px 10px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: -0.01em;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(185, 28, 28, 0.24);
          transition: transform 0.2s ease, background-color 0.2s ease;
          white-space: nowrap;
        }

        .rn-xmas-coupon-pill:hover {
          background: #991B1B;
          transform: translateY(-1px);
        }

        .rn-xmas-coupon-pill--vip {
          background: #111827;
          border-color: rgba(251, 191, 36, 0.85);
          color: #FEF08A;
          box-shadow: 0 2px 8px rgba(17, 24, 39, 0.28);
        }

        .rn-xmas-coupon-pill--vip:hover {
          background: #000000;
        }

        /* MacBook Air / Pro (1025px–1520px): keep festive bar compact on 1 crisp row with clean clearance */
        @media (max-width: 1520px) and (min-width: 1025px) {
          .rn-xmas-bottom-bar {
            min-height: 54px;
            padding: 8px clamp(118px, 10.5vw, 156px);
          }
          .rn-xmas-bar-santa {
            width: clamp(82px, 7vw, 104px);
            left: clamp(10px, 1.8vw, 28px);
          }
          .rn-xmas-bar-tree {
            width: clamp(44px, 3.8vw, 56px);
            right: clamp(54px, 5vw, 84px);
          }
          .rn-xmas-bar-center {
            gap: 6px 7px;
          }
          .rn-xmas-highlight-pill {
            font-size: 12px;
            padding: 3px 9px;
          }
          .rn-xmas-live-text {
            font-size: 12.5px;
          }
          .rn-xmas-time-chip {
            font-size: 11.5px;
            padding: 2px 6px;
          }
          .rn-xmas-coupon-pill {
            margin-left: 2px;
            font-size: 11px;
            padding: 3px 8px;
          }
        }

        @media (max-width: 1024px) {
          .rn-xmas-hero-section {
            height: auto;
            min-height: auto;
          }
          .rn-xmas-banner-stage {
            padding-top: 0;
          }
          .rn-xmas-banner-link {
            height: auto;
          }
          .rn-xmas-banner-img {
            height: auto;
            aspect-ratio: 2048 / 830;
          }
          .rn-xmas-bottom-bar {
            min-height: 54px;
            padding: 10px 96px;
          }
          .rn-xmas-bar-santa {
            width: 82px;
            left: 12px;
          }
          .rn-xmas-bar-tree {
            width: 46px;
            right: 54px;
          }
        }

        @media (max-width: 640px) {
          .rn-xmas-bottom-bar {
            min-height: 56px;
            padding: 8px 64px 8px 70px;
          }
          .rn-xmas-bar-santa {
            width: 62px;
            left: 6px;
            bottom: 2px;
          }
          .rn-xmas-bar-tree {
            width: 38px;
            right: 12px;
            bottom: 4px;
          }
          .rn-xmas-bar-center {
            gap: 5px 6px;
          }
          .rn-xmas-highlight-pill {
            font-size: 11.5px;
            padding: 3px 8px;
          }
          .rn-xmas-live-text {
            font-size: 12px;
          }
          .rn-xmas-timer-boxes {
            margin-left: 0;
            gap: 2px;
            flex-wrap: nowrap;
          }
          .rn-xmas-time-chip {
            font-size: 10px;
            padding: 2px 5px;
            white-space: nowrap;
          }
          .rn-xmas-coupon-pill {
            margin-left: 0;
            font-size: 10px;
            padding: 3px 7px;
            white-space: normal;
            text-align: center;
          }
        }
      `}</style>
    </section>
  );
}
