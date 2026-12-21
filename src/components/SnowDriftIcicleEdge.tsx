"use client";

import React, { useEffect, useRef, useState } from "react";
import FooterSnowman from "@/components/FooterSnowman";

/**
 * 3-layer puffy undulating snowdrift cap matching the CardSnowCap style,
 * straddling the seam between the white WhyBuySection above and dark InstagramReelsSection below.
 * Features:
 * - Prominent Christmas Tree perched above the snowdrift at the left corner
 * - Animated Santa & Reindeer Sleigh smoothly gliding left-to-right across the top of the snow
 * - Auto-pauses glide off-screen via IntersectionObserver + respects prefers-reduced-motion
 */
export default function SnowDriftIcicleEdge() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "160px 0px 160px 0px", threshold: 0.01 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Layer 1 (Back / highest glacier-tinted snowdrift) */
  const backBody =
    "M0,26 C74,10 156,2 254,9 C352,16 426,22 522,11 C618,0 714,8 808,18 C902,26 986,6 1094,9 C1198,12 1284,22 1368,12 C1404,8 1426,14 1440,22 L1440,38 C1360,44 1265,38 1170,44 C1065,50 965,38 860,44 C755,50 650,38 545,44 C440,50 335,38 230,44 C135,49 60,42 0,38 Z";
  const backHighlight =
    "M12,24 C84,11 162,4.5 254,11 C348,17.5 424,23.5 522,12.8 C616,2.2 712,9.8 808,19.5 C900,27.2 986,8 1094,11 C1196,13.8 1284,23.5 1368,13.8 C1402,10 1422,15 1432,20.5";

  /* Layer 2 (Middle frosty snowdrift offset in phase) */
  const midBody =
    "M0,30 C64,22 134,14 218,17 C308,20 374,9 468,14 C562,19 634,27 732,16 C828,5 918,14 1010,22 C1102,28 1188,11 1284,16 C1354,20 1406,18 1440,26 L1440,46 C1374,52 1296,46 1208,52 C1114,58 1024,46 928,52 C832,58 742,46 644,52 C546,58 452,46 356,52 C260,58 168,47 78,52 C42,54 18,50 0,46 Z";
  const midHighlight =
    "M14,28.5 C74,21.5 138,15.8 218,18.8 C306,21.8 374,11 468,15.8 C560,20.6 634,28.5 732,17.8 C826,7.2 916,15.8 1010,23.8 C1100,29.5 1188,13 1284,17.8 C1352,21.5 1402,19.5 1432,25";
  const midShadow =
    "M8,47.5 C74,53.8 166,48.5 260,53.5 C356,58.8 452,47.8 546,53.5 C644,59 742,47.8 832,53.5 C928,59 1024,47.8 1114,53.5 C1208,59 1296,47.8 1374,53.5 C1408,55.8 1426,51.5 1436,47.5";

  /* Layer 3 (Front bright puffy snowdrift — exact CardSnowCap foreground) */
  const frontBody =
    "M0,36 C58,28 118,18 198,20 C286,22 338,33 424,28 C512,23 572,17 664,21 C756,25 818,34 906,29 C994,24 1068,18 1160,22 C1248,26 1318,32 1388,27 C1412,25 1428,29 1440,36 L1440,48 C1392,55 1332,59 1258,53 C1176,47 1102,61 1008,55 C922,49 846,60 754,54 C664,48 590,61 494,55 C402,49 326,60 236,54 C152,48 72,59 0,48 Z";
  const frontHighlight =
    "M14,34 C72,26.5 128,20.2 198,21.8 C282,23.8 336,34.5 424,29.8 C510,25 572,19 664,22.8 C754,26.6 818,35.4 906,30.8 C992,26.2 1068,20 1160,23.8 C1246,27.6 1318,33.5 1388,28.8 C1408,27.5 1422,30.5 1430,34";
  const frontShadow =
    "M8,50 C76,60.2 154,50 236,55.5 C326,61.5 402,51 494,56.8 C590,62.5 664,50 754,55.5 C846,61.5 922,51 1008,56.8 C1102,62.5 1176,49 1258,54.8 C1332,60.2 1390,56.8 1434,50";

  return (
    <div
      ref={hostRef}
      className={`rn-section-snow-cap${isVisible ? " rn-section-snow-cap--active" : ""}`}
      aria-hidden="true"
    >
      {/* Prominent Christmas Tree standing cleanly ABOVE the snowdrift at the left corner */}
      <div className="rn-section-snow-tree">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/festive/christmas-tree.webp"
          alt=""
          width={420}
          height={662}
          loading="lazy"
          decoding="async"
          className="rn-section-snow-tree__img"
        />
        <span className="rn-section-snow-tree__glow" />
      </div>

      {/* Bigger Festive Snowman standing cleanly ABOVE the snowdrift on the right side */}
      <FooterSnowman variant="section-right" />

      {/* Horizontal-clipped track so Santa & Reindeer glide smoothly left -> right on top of the snow */}
      <div className="rn-section-snow-santa-track">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/festive/santa-sleigh.gif"
          alt=""
          width={390}
          height={208}
          loading="lazy"
          decoding="async"
          className="rn-section-snow-santa"
        />
      </div>

      <svg
        viewBox="0 0 1440 68"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="rn-section-snow-cap__svg"
      >
        <defs>
          <linearGradient id="rnSnowLayerBack" x1="0" y1="2" x2="0" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EFF7FD" />
            <stop offset="55%" stopColor="#DFEFFB" />
            <stop offset="100%" stopColor="#CBE3F6" />
          </linearGradient>

          <linearGradient id="rnSnowLayerMid" x1="0" y1="8" x2="0" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F9FCFF" />
            <stop offset="58%" stopColor="#EBF5FD" />
            <stop offset="100%" stopColor="#D7EAF8" />
          </linearGradient>

          <linearGradient id="rnSnowLayerFront" x1="0" y1="18" x2="0" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#F5FAFE" />
            <stop offset="100%" stopColor="#E4F1FA" />
          </linearGradient>
        </defs>

        {/* ══ Layer 1: Back Glacier-Tinted Snowdrift ══ */}
        <path
          d={backBody}
          fill="url(#rnSnowLayerBack)"
          stroke="rgba(176, 209, 236, 0.72)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d={backHighlight}
          stroke="rgba(255, 255, 255, 0.9)"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />

        {/* ══ Layer 2: Middle Frosty Snowdrift ══ */}
        <path
          d={midShadow}
          stroke="rgba(146, 186, 218, 0.38)"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={midBody}
          fill="url(#rnSnowLayerMid)"
          stroke="rgba(182, 213, 238, 0.78)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d={midHighlight}
          stroke="rgba(255, 255, 255, 0.94)"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* ══ Layer 3: Front Bright Puffy Snowdrift ══ */}
        <path
          d={frontShadow}
          stroke="rgba(154, 192, 222, 0.48)"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={frontBody}
          fill="url(#rnSnowLayerFront)"
          stroke="rgba(184, 214, 238, 0.82)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d={frontHighlight}
          stroke="rgba(255, 255, 255, 0.98)"
          strokeWidth="1.65"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      <style>{`
        .rn-section-snow-cap {
          position: absolute;
          left: 0;
          right: 0;
          bottom: -34px;
          width: 100%;
          height: 62px;
          z-index: 6;
          pointer-events: none;
          user-select: none;
          filter: drop-shadow(0 4px 7px rgba(10, 35, 62, 0.18));
        }

        .rn-section-snow-cap__svg {
          display: block;
          width: 100%;
          height: 100%;
          overflow: visible;
          position: relative;
          z-index: 2;
        }

        /* Bigger Christmas Tree standing cleanly ON TOP of the snowdrift at the left corner */
        .rn-section-snow-tree {
          position: absolute;
          left: clamp(6px, 1vw, 22px);
          bottom: 30px;
          width: clamp(195px, 14vw, 250px);
          aspect-ratio: 420 / 662;
          z-index: 5;
          pointer-events: none;
          user-select: none;
        }

        .rn-section-snow-tree__img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: 50% 100%;
          filter: drop-shadow(0 8px 12px rgba(10, 35, 62, 0.22));
        }

        .rn-section-snow-tree__glow {
          position: absolute;
          left: 49.5%;
          top: 14.6%;
          width: 64%;
          aspect-ratio: 1;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(255, 228, 140, 0.78) 0%,
            rgba(250, 204, 21, 0.26) 34%,
            rgba(250, 204, 21, 0) 68%
          );
          pointer-events: none;
        }

        /* Full-width clipped lane keeping Santa glide 100% overflow-safe */
        .rn-section-snow-santa-track {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 24px;
          height: 170px;
          overflow: hidden;
          z-index: 4;
          pointer-events: none;
        }

        /* Santa & Reindeer running continuously left -> right right ON TOP of the snow ridge */
        .rn-section-snow-santa {
          position: absolute;
          left: 0;
          bottom: 0;
          width: clamp(185px, 14vw, 240px);
          height: auto;
          pointer-events: none;
          user-select: none;
          will-change: transform;
          filter: drop-shadow(0 5px 7px rgba(10, 35, 62, 0.2));
          animation: rn-santa-snow-run 17s linear infinite;
          animation-play-state: paused;
        }

        .rn-section-snow-cap--active .rn-section-snow-santa {
          animation-play-state: running;
        }

        @keyframes rn-santa-snow-run {
          0%   { transform: translate3d(-270px, 0px, 0); }
          12%  { transform: translate3d(calc(12vw - 220px), -4px, 0); }
          25%  { transform: translate3d(calc(25vw - 170px), 1px, 0); }
          38%  { transform: translate3d(calc(38vw - 120px), -5px, 0); }
          50%  { transform: translate3d(calc(50vw - 75px), 1px, 0); }
          63%  { transform: translate3d(calc(63vw - 30px), -4px, 0); }
          75%  { transform: translate3d(calc(75vw + 10px), 1px, 0); }
          88%  { transform: translate3d(calc(88vw + 40px), -4px, 0); }
          100% { transform: translate3d(calc(100vw + 60px), 0px, 0); }
        }

        /* Standard / Small Desktop (1280px–1679px): fit cleanly inside dedicated left gutter */
        @media (max-width: 1679px) and (min-width: 1280px) {
          .rn-section-snow-tree {
            width: clamp(128px, 10.2vw, 172px);
            left: 6px;
            bottom: 30px;
          }
          .rn-section-snow-santa {
            width: clamp(165px, 13vw, 210px);
          }
        }

        /* Compact Laptop / Split-Screen Desktop (1025px–1279px) */
        @media (max-width: 1279px) and (min-width: 1025px) {
          .rn-section-snow-tree {
            width: 98px;
            left: 6px;
            bottom: 28px;
          }
          .rn-section-snow-santa-track {
            bottom: 22px;
            height: 135px;
          }
          .rn-section-snow-santa {
            width: 165px;
            animation-duration: 15s;
          }
        }

        @media (max-width: 1024px) {
          .rn-section-snow-cap {
            height: 50px;
            bottom: -27px;
          }
          .rn-section-snow-tree {
            width: 102px;
            left: 10px;
            bottom: 24px;
          }
          .rn-section-snow-santa-track {
            bottom: 18px;
            height: 120px;
          }
          .rn-section-snow-santa {
            width: 156px;
            animation-duration: 14s;
          }
        }

        @media (max-width: 640px) {
          .rn-section-snow-cap {
            height: 38px;
            bottom: -20px;
          }
          .rn-section-snow-tree {
            width: 74px;
            left: 6px;
            bottom: 18px;
          }
          .rn-section-snow-santa-track {
            bottom: 13px;
            height: 92px;
          }
          .rn-section-snow-santa {
            width: 126px;
            animation-duration: 11s;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rn-section-snow-santa {
            animation: none !important;
            left: 42%;
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  );
}
