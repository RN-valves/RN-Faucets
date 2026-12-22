"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

function computeRemainingToDec24() {
  const now = new Date();
  const year = now.getFullYear();
  // Sale countdown target: 24 December 23:59:59 IST
  let target = new Date(`${year}-12-24T23:59:59+05:30`);
  if (now.getTime() > target.getTime()) {
    target = new Date(`${year + 1}-12-24T23:59:59+05:30`);
  }
  const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const days = Math.floor(diff / 86400);
  const hrs = Math.floor((diff % 86400) / 3600);
  const mins = Math.floor((diff % 3600) / 60);
  const secs = diff % 60;
  return {
    d: String(days).padStart(2, "0"),
    h: String(hrs).padStart(2, "0"),
    m: String(mins).padStart(2, "0"),
    s: String(secs).padStart(2, "0"),
  };
}

/**
 * Second Hero Section — Full-bleed Crazy Christmas Sale Theater Banner (1024x480, 2.13:1 original quality)
 * + BellaVita-inspired snowy bottom festive strip with animated Santa Sleigh, live countdown till 24 Dec,
 * and animated Christmas Tree.
 */
export default function ChristmasSaleHeroSection() {
  const [timeLeft, setTimeLeft] = useState({ d: "02", h: "00", m: "00", s: "00" });

  useEffect(() => {
    setTimeLeft(computeRemainingToDec24());
    const id = setInterval(() => {
      setTimeLeft(computeRemainingToDec24());
    }, 1000);
    return () => clearInterval(id);
  }, []);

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
            src="/festive/crazy-christmas-sale-banner.jpg?v=4"
            alt="RN Valves & Faucets Crazy Christmas Sale - Shop Now"
            width={1024}
            height={480}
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

        <div className="rn-xmas-bar-center" role="timer" aria-label="Christmas Sale Countdown till 24 Dec">
          <span className="rn-xmas-highlight-pill">Christmas Day</span>
          <span className="rn-xmas-live-text">Sale Live Till 24 Dec</span>
          <div className="rn-xmas-timer-boxes">
            <span className="rn-xmas-time-chip">
              <strong>{timeLeft.d}</strong> {timeLeft.d === "01" ? "Day" : "Days"}
            </span>
            <span className="rn-xmas-time-sep">:</span>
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
          height: 100vh;
          min-height: 600px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          background: #140203;
          overflow: hidden;
          box-sizing: border-box;
          font-family: 'Manrope', system-ui, sans-serif;
        }

        .rn-xmas-banner-stage {
          flex: 1;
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
          height: 100%;
          position: relative;
          text-decoration: none;
          overflow: hidden;
        }

        .rn-xmas-banner-img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center center;
          image-rendering: -webkit-optimize-contrast;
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
            aspect-ratio: 1920 / 900;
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
        }
      `}</style>
    </section>
  );
}
