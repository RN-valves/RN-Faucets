"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * 4-layer puffy snowdrift border rising from the white section below into the
 * dark CategoriesSection above, with animated Santa & Reindeer Sleigh gliding
 * smoothly left-to-right across the top of the snow hills.
 * Auto-pauses off-screen via IntersectionObserver + respects prefers-reduced-motion.
 */
export default function CategoriesSnowBorder() {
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

  /* Layer 1 — Back highest glacier-tinted snow hills against black sky */
  const layer1Body =
    "M0,84 L0,34 C82,12 164,6 266,18 C368,30 448,10 554,14 C660,18 738,34 844,18 C950,2 1044,12 1146,24 C1248,36 1344,10 1440,22 L1440,84 Z";
  const layer1Highlight =
    "M0,34 C82,12 164,6 266,18 C368,30 448,10 554,14 C660,18 738,34 844,18 C950,2 1044,12 1146,24 C1248,36 1344,10 1440,22";

  /* Layer 2 — Upper-middle frosty rolling drift */
  const layer2Body =
    "M0,84 L0,46 C74,28 152,24 238,36 C332,48 412,24 514,28 C614,32 698,46 798,32 C898,18 986,28 1084,40 C1182,50 1278,24 1372,32 C1404,35 1424,39 1440,44 L1440,84 Z";
  const layer2Highlight =
    "M0,46 C74,28 152,24 238,36 C332,48 412,24 514,28 C614,32 698,46 798,32 C898,18 986,28 1084,40 C1182,50 1278,24 1372,32 C1404,35 1424,39 1440,44";

  /* Layer 3 — Lower-middle puffy snow bank */
  const layer3Body =
    "M0,84 L0,56 C66,42 142,38 228,48 C318,58 396,38 492,42 C588,46 668,58 766,46 C864,34 952,44 1046,54 C1140,62 1234,38 1332,46 C1376,50 1412,52 1440,56 L1440,84 Z";
  const layer3Highlight =
    "M0,56 C66,42 142,38 228,48 C318,58 396,38 492,42 C588,46 668,58 766,46 C864,34 952,44 1046,54 C1140,62 1234,38 1332,46 C1376,50 1412,52 1440,56";

  /* Layer 4 — Foreground bright pure-white snow ridge blending seamlessly into Best Seller section below */
  const layer4Body =
    "M0,84 L0,66 C76,54 158,54 248,62 C338,70 424,54 520,58 C616,62 702,70 802,60 C902,50 992,60 1088,66 C1184,72 1278,54 1370,60 C1402,62 1424,64 1440,66 L1440,84 Z";
  const layer4Highlight =
    "M0,66 C76,54 158,54 248,62 C338,70 424,54 520,58 C616,62 702,70 802,60 C902,50 992,60 1088,66 C1184,72 1278,54 1370,60 C1402,62 1424,64 1440,66";

  return (
    <div
      ref={hostRef}
      className={`rn-cat-snow-border${isVisible ? " rn-cat-snow-border--active" : ""}`}
      aria-hidden="true"
    >
      {/* Clipped running lane so Santa & Reindeer Sleigh glides left -> right along the snow crest */}
      <div className="rn-cat-snow-santa-track">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/festive/santa-sleigh.gif"
          alt=""
          width={390}
          height={208}
          loading="lazy"
          decoding="async"
          className="rn-cat-snow-santa"
        />
      </div>

      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="rn-cat-snow-border__svg"
      >
        <defs>
          <linearGradient id="rnCatSnowL1" x1="0" y1="6" x2="0" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D7EBFA" />
            <stop offset="55%" stopColor="#C1DFF6" />
            <stop offset="100%" stopColor="#B4D7F3" />
          </linearGradient>

          <linearGradient id="rnCatSnowL2" x1="0" y1="18" x2="0" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EAF5FD" />
            <stop offset="58%" stopColor="#D6EBF9" />
            <stop offset="100%" stopColor="#C9E3F7" />
          </linearGradient>

          <linearGradient id="rnCatSnowL3" x1="0" y1="34" x2="0" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F6FBFF" />
            <stop offset="60%" stopColor="#E9F4FD" />
            <stop offset="100%" stopColor="#DDEEFB" />
          </linearGradient>

          <linearGradient id="rnCatSnowL4" x1="0" y1="50" x2="0" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        {/* ══ Layer 1: Back Glacier Snowdrift ══ */}
        <path d={layer1Body} fill="url(#rnCatSnowL1)" />
        <path
          d={layer1Highlight}
          stroke="rgba(255, 255, 255, 0.72)"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* ══ Layer 2: Upper-Mid Frosty Snowdrift ══ */}
        <path
          d={layer2Highlight}
          stroke="rgba(124, 172, 212, 0.35)"
          strokeWidth="4.2"
          strokeLinecap="round"
          fill="none"
        />
        <path d={layer2Body} fill="url(#rnCatSnowL2)" />
        <path
          d={layer2Highlight}
          stroke="rgba(255, 255, 255, 0.86)"
          strokeWidth="1.55"
          strokeLinecap="round"
          fill="none"
        />

        {/* ══ Layer 3: Lower-Mid Puffy Snowdrift ══ */}
        <path
          d={layer3Highlight}
          stroke="rgba(138, 182, 218, 0.32)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path d={layer3Body} fill="url(#rnCatSnowL3)" />
        <path
          d={layer3Highlight}
          stroke="rgba(255, 255, 255, 0.94)"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />

        {/* ══ Layer 4: Foreground Pure-White Snowbank (Merges seamlessly into Best Seller white bg) ══ */}
        <path
          d={layer4Highlight}
          stroke="rgba(154, 194, 226, 0.38)"
          strokeWidth="3.6"
          strokeLinecap="round"
          fill="none"
        />
        <path d={layer4Body} fill="url(#rnCatSnowL4)" />
        <path
          d={layer4Highlight}
          stroke="rgba(255, 255, 255, 1)"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      <style>{`
        .rn-cat-snow-border {
          position: relative;
          width: 100%;
          height: 62px;
          margin-top: clamp(32px, 4.5vh, 56px);
          margin-bottom: -1px;
          z-index: 6;
          pointer-events: none;
          user-select: none;
          flex-shrink: 0;
        }

        .rn-cat-snow-border__svg {
          display: block;
          width: 100%;
          height: 100%;
          position: relative;
          z-index: 3;
        }

        .rn-cat-snow-santa-track {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 26px;
          height: 132px;
          overflow: hidden;
          z-index: 2;
          pointer-events: none;
        }

        .rn-cat-snow-santa {
          position: absolute;
          left: 0;
          bottom: 0;
          width: clamp(165px, 13.5vw, 215px);
          height: auto;
          pointer-events: none;
          user-select: none;
          will-change: transform;
          filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.45));
          animation: rn-cat-santa-run 17s linear infinite;
          animation-play-state: paused;
        }

        .rn-cat-snow-border--active .rn-cat-snow-santa {
          animation-play-state: running;
        }

        @keyframes rn-cat-santa-run {
          0%   { transform: translate3d(-250px, 2px, 0); }
          14%  { transform: translate3d(calc(14vw - 205px), -5px, 0); }
          28%  { transform: translate3d(calc(28vw - 155px), 3px, 0); }
          42%  { transform: translate3d(calc(42vw - 105px), -6px, 0); }
          56%  { transform: translate3d(calc(56vw - 55px), 2px, 0); }
          70%  { transform: translate3d(calc(70vw - 5px), -5px, 0); }
          85%  { transform: translate3d(calc(85vw + 35px), 2px, 0); }
          100% { transform: translate3d(calc(100vw + 60px), 0px, 0); }
        }

        @media (max-width: 1024px) {
          .rn-cat-snow-border {
            height: 52px;
            margin-top: 32px;
          }
          .rn-cat-snow-santa-track {
            bottom: 22px;
            height: 112px;
          }
          .rn-cat-snow-santa {
            width: 152px;
            animation-duration: 14s;
          }
        }

        @media (max-width: 640px) {
          .rn-cat-snow-border {
            height: 42px;
            margin-top: 26px;
          }
          .rn-cat-snow-santa-track {
            bottom: 16px;
            height: 86px;
          }
          .rn-cat-snow-santa {
            width: 120px;
            animation-duration: 11s;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rn-cat-snow-santa {
            animation: none !important;
            left: 50%;
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  );
}
