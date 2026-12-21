"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Festive 3D-shaded Snowman standing on the top-left ledge of the footer.
 * - Pure inline SVG with spherical 3D ice-snow gradients (crisp on white & dark backgrounds)
 * - GPU-composited gentle idle sway + subtle twig wave & scarf flutter
 * - Automatically pauses animations when off-screen via IntersectionObserver
 * - Respects prefers-reduced-motion and never blocks clicks (pointer-events: none)
 */
export default function FooterSnowman() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`rn-footer-snowman${isVisible ? " rn-footer-snowman--active" : ""}`}
    >
      <svg
        viewBox="0 0 180 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="rn-footer-snowman__svg"
      >
        <defs>
          {/* ── 3D Snowball Radial Gradients (pops on both white page & navy footer) ── */}
          <radialGradient id="rnSmBallBase" cx="38%" cy="28%" r="72%" fx="34%" fy="24%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor="#F2F7FC" />
            <stop offset="82%" stopColor="#D7E6F4" />
            <stop offset="100%" stopColor="#B8CEE2" />
          </radialGradient>

          <radialGradient id="rnSmBallMid" cx="38%" cy="26%" r="72%" fx="34%" fy="22%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="54%" stopColor="#F3F8FD" />
            <stop offset="84%" stopColor="#D8E7F5" />
            <stop offset="100%" stopColor="#BACFE3" />
          </radialGradient>

          <radialGradient id="rnSmBallHead" cx="38%" cy="26%" r="70%" fx="34%" fy="22%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="56%" stopColor="#F4F9FD" />
            <stop offset="86%" stopColor="#DAE8F5" />
            <stop offset="100%" stopColor="#BDD2E6" />
          </radialGradient>

          {/* ── Soft Snow Mound Base Gradient ── */}
          <linearGradient id="rnSmMound" x1="90" y1="192" x2="90" y2="216" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="58%" stopColor="#E9F2FA" />
            <stop offset="100%" stopColor="#C8DCEF" />
          </linearGradient>

          {/* ── Contact Shadows between tiers ── */}
          <radialGradient id="rnSmShadowSoft" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6D8EAD" stopOpacity="0.46" />
            <stop offset="70%" stopColor="#89A8C7" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#89A8C7" stopOpacity="0" />
          </radialGradient>

          {/* ── Forest Green Velvet Top Hat ── */}
          <linearGradient id="rnSmHatBody" x1="66" y1="30" x2="116" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2D5A40" />
            <stop offset="42%" stopColor="#1D3D2B" />
            <stop offset="100%" stopColor="#0E2116" />
          </linearGradient>
          <linearGradient id="rnSmHatBrim" x1="54" y1="62" x2="126" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2A543C" />
            <stop offset="50%" stopColor="#173223" />
            <stop offset="100%" stopColor="#0C1B12" />
          </linearGradient>
          <linearGradient id="rnSmHatRibbon" x1="68" y1="56" x2="112" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C9A24D" />
            <stop offset="45%" stopColor="#F1D58D" />
            <stop offset="100%" stopColor="#9E792C" />
          </linearGradient>

          {/* ── Deep Crimson Knitted Scarf ── */}
          <linearGradient id="rnSmScarfMain" x1="62" y1="98" x2="118" y2="122" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DC2626" />
            <stop offset="45%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </linearGradient>
          <linearGradient id="rnSmScarfTail" x1="88" y1="112" x2="108" y2="156" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CE1E1E" />
            <stop offset="55%" stopColor="#A61616" />
            <stop offset="100%" stopColor="#7C1111" />
          </linearGradient>

          {/* ── Tapered Orange Carrot Nose ── */}
          <linearGradient id="rnSmCarrot" x1="89" y1="86" x2="112" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="50%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#B43B09" />
          </linearGradient>

          {/* ── Walnut Twig Arms ── */}
          <linearGradient id="rnSmTwig" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6E472B" />
            <stop offset="60%" stopColor="#4A2E1B" />
            <stop offset="100%" stopColor="#321E11" />
          </linearGradient>
        </defs>

        {/* ══ 1. Soft Snow Mound sitting on the footer ledge ══ */}
        <g>
          <ellipse cx="90" cy="209" rx="64" ry="8.5" fill="#011B33" fillOpacity="0.26" />
          <path
            d="M28 206 C34 195 56 190 90 190 C124 190 146 195 152 206 C155 211 136 215 90 215 C44 215 25 211 28 206 Z"
            fill="url(#rnSmMound)"
            stroke="#C7DBED"
            strokeWidth="0.9"
          />
          {/* Subtle snow highlight ridge on mound */}
          <ellipse cx="78" cy="197" rx="30" ry="3.5" fill="#FFFFFF" fillOpacity="0.72" />
          {/* Contact shadow directly under bottom snowball */}
          <ellipse cx="90" cy="202" rx="37" ry="6.5" fill="url(#rnSmShadowSoft)" />
        </g>

        {/* ══ 2. Swaying Snowman Body Group (pivots softly from base) ══ */}
        <g className="rn-footer-snowman__body">
          {/* ── Left Raised Twig Arm ── */}
          <g className="rn-footer-snowman__arm-left">
            <path
              d="M65 128 C51 121 37 112 24 98"
              stroke="url(#rnSmTwig)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M36 110 C32 103 31 96 31 90"
              stroke="url(#rnSmTwig)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M31 105 C24 104 18 103 14 101"
              stroke="url(#rnSmTwig)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M25 99 C22 93 20 89 19 86"
              stroke="url(#rnSmTwig)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </g>

          {/* ── Right Raised Twig Arm (gently waves) ── */}
          <g className="rn-footer-snowman__arm-right">
            <path
              d="M115 128 C129 120 143 111 156 97"
              stroke="url(#rnSmTwig)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M144 109 C148 102 149 95 149 89"
              stroke="url(#rnSmTwig)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M149 104 C156 103 162 102 166 100"
              stroke="url(#rnSmTwig)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M155 98 C158 92 160 88 161 85"
              stroke="url(#rnSmTwig)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </g>

          {/* ── Bottom Snowball ── */}
          <ellipse
            cx="90"
            cy="171"
            rx="40"
            ry="33"
            fill="url(#rnSmBallBase)"
            stroke="#C2D7EA"
            strokeWidth="1"
          />
          {/* Soft top specular highlight on bottom tier */}
          <ellipse cx="75" cy="158" rx="13" ry="8" fill="#FFFFFF" fillOpacity="0.65" transform="rotate(-18 75 158)" />
          {/* Cast shadow from middle torso onto bottom tier */}
          <ellipse cx="90" cy="147" rx="26" ry="7.5" fill="url(#rnSmShadowSoft)" />

          {/* ── Middle Torso Snowball ── */}
          <ellipse
            cx="90"
            cy="127"
            rx="29.5"
            ry="24.5"
            fill="url(#rnSmBallMid)"
            stroke="#C2D7EA"
            strokeWidth="1"
          />
          <ellipse cx="79" cy="118" rx="9" ry="5.5" fill="#FFFFFF" fillOpacity="0.65" transform="rotate(-16 79 118)" />

          {/* Coal Belly Buttons (2 below scarf) */}
          <g>
            <circle cx="90" cy="140" r="3.1" fill="#1E293B" />
            <circle cx="89" cy="139" r="0.9" fill="#FFFFFF" fillOpacity="0.55" />
            <circle cx="90" cy="161" r="3.4" fill="#1E293B" />
            <circle cx="88.9" cy="159.9" r="1" fill="#FFFFFF" fillOpacity="0.55" />
            <circle cx="90" cy="176" r="3.3" fill="#1E293B" />
            <circle cx="88.9" cy="174.9" r="0.95" fill="#FFFFFF" fillOpacity="0.5" />
          </g>

          {/* ── Red Knitted Scarf Tails (draped in front) ── */}
          <g className="rn-footer-snowman__scarf-tail">
            {/* Soft shadow under tails */}
            <path
              d="M95 113 C99 124 102 138 101 151 L111 149 C112 136 109 122 104 111 Z"
              fill="#6D8EAD"
              fillOpacity="0.22"
              transform="translate(-1.5, 2.5)"
            />
            {/* Back shorter tail */}
            <path
              d="M84 111 C80 123 78 133 78 142 C82 144 87 144 90 142 C91 133 93 123 95 112 Z"
              fill="#991B1B"
            />
            {/* Front longer tail */}
            <path
              d="M93 111 C97 123 100 137 99 149 C104 150.5 109 149.5 112 147 C113 135 109 121 104 110 Z"
              fill="url(#rnSmScarfTail)"
            />
            {/* Subtle knit rib lines on scarf tail */}
            <path d="M96 122 C100 122.5 104 121.8 107 120.5" stroke="#F87171" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M98 131 C102 131.5 106 130.8 109.5 129.5" stroke="#F87171" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M99 140 C103 140.5 107 139.8 110.5 138.5" stroke="#F87171" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
            {/* Tiny scarf fringe tassels */}
            <path d="M100 149.5 L99.5 154 M103.5 150 L103.5 154.5 M107 149.2 L107.4 153.8 M110.2 148 L111 152.3" stroke="#991B1B" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M80 142.5 L79.5 146.5 M84 143.2 L84 147.2 M88 142.5 L88.3 146.3" stroke="#7F1D1D" strokeWidth="1.4" strokeLinecap="round" />
          </g>

          {/* ── Head Snowball ── */}
          <ellipse
            cx="90"
            cy="88"
            rx="22.5"
            ry="20.5"
            fill="url(#rnSmBallHead)"
            stroke="#C2D7EA"
            strokeWidth="0.95"
          />
          <ellipse cx="81" cy="80" rx="7.5" ry="4.8" fill="#FFFFFF" fillOpacity="0.72" transform="rotate(-18 81 80)" />

          {/* ── Scarf Neck Wrap (overlaps bottom of head & top of torso) ── */}
          <path
            d="M66 102 C72 110 108 110 114 102 C116.5 105.5 116 112 112 115.5 C102 121.5 78 121.5 68 115.5 C64 112 63.5 105.5 66 102 Z"
            fill="url(#rnSmScarfMain)"
          />
          {/* Cozy scarf wrap highlights & knit folds */}
          <path
            d="M70 107.5 C80 113 100 113 110 107.5"
            stroke="#FCA5A5"
            strokeOpacity="0.32"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M72 113 C82 117.5 98 117.5 108 113"
            stroke="#7F1D1D"
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          {/* Knot highlight */}
          <ellipse cx="96" cy="113" rx="6.2" ry="4.8" fill="#C81E1E" stroke="#7F1D1D" strokeWidth="0.6" />
          <ellipse cx="94.5" cy="111.7" rx="2.5" ry="1.5" fill="#F87171" fillOpacity="0.38" />

          {/* ── Rosy Cheeks ── */}
          <ellipse cx="77.5" cy="91.5" rx="4.2" ry="2.4" fill="#F87171" fillOpacity="0.25" />
          <ellipse cx="102.5" cy="91.5" rx="4.2" ry="2.4" fill="#F87171" fillOpacity="0.25" />

          {/* ── Coal Eyes with Sparkle Catchlights ── */}
          <g>
            <circle cx="82.5" cy="83.5" r="2.7" fill="#111827" />
            <circle cx="81.6" cy="82.5" r="0.95" fill="#FFFFFF" />
            <circle cx="97.5" cy="83.5" r="2.7" fill="#111827" />
            <circle cx="96.6" cy="82.5" r="0.95" fill="#FFFFFF" />
          </g>

          {/* ── Cheerful Pebble Smile ── */}
          <g fill="#1E293B">
            <circle cx="82.2" cy="95.4" r="1.25" />
            <circle cx="85.8" cy="97.4" r="1.3" />
            <circle cx="90" cy="98.1" r="1.35" />
            <circle cx="94.2" cy="97.4" r="1.3" />
            <circle cx="97.8" cy="95.4" r="1.25" />
          </g>

          {/* ── Orange Carrot Nose ── */}
          <g>
            {/* Subtle shadow under nose */}
            <path d="M90 91 L109 94.5 L90 94 Z" fill="#6D8EAD" fillOpacity="0.26" />
            <path
              d="M89.5 87.2 C88.2 87.6 88.2 92.2 89.8 92.4 L110.5 91.6 C111.8 91.5 111.8 90.2 110.5 89.9 L89.5 87.2 Z"
              fill="url(#rnSmCarrot)"
            />
            {/* Carrot ridges */}
            <path d="M94.5 88.4 L94.2 91.4 M99.5 89.1 L99.2 91.2 M104.2 89.7 L104 91" stroke="#9A3412" strokeOpacity="0.45" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M91.5 88.4 L105 90" stroke="#FED7AA" strokeOpacity="0.65" strokeWidth="0.9" strokeLinecap="round" />
          </g>

          {/* ── Forest-Green Top Hat (tilted slightly for personality) ── */}
          <g transform="rotate(4.5 90 66)">
            {/* Cast shadow from hat brim onto forehead */}
            <ellipse cx="90" cy="70.5" rx="22" ry="3.5" fill="#6D8EAD" fillOpacity="0.34" />
            {/* Hat Brim */}
            <ellipse cx="90" cy="68.5" rx="27.5" ry="6.2" fill="url(#rnSmHatBrim)" />
            <ellipse cx="90" cy="67.6" rx="26" ry="4.5" fill="#234833" fillOpacity="0.55" />
            {/* Hat Crown (slightly flared vintage top-hat) */}
            <path
              d="M69 67 L72 34 C72.4 30.5 107.6 30.5 108 34 L111 67 C104 70.5 76 70.5 69 67 Z"
              fill="url(#rnSmHatBody)"
            />
            {/* Hat Top Ellipse */}
            <ellipse cx="90" cy="34" rx="18" ry="4.2" fill="#2F5E43" />
            {/* Fresh Snow Dusting on Hat Crown */}
            <path
              d="M73.5 34 C75 30.2 84 29.5 91 30.8 C97 31.8 103 31.2 106 33.8 C101 35.8 79 36.2 73.5 34 Z"
              fill="#F4F9FD"
              fillOpacity="0.94"
            />
            {/* Metallic Gold Ribbon Band */}
            <path
              d="M69.8 59.5 C77 62.6 103 62.6 110.2 59.5 L110.8 65.5 C103 68.8 77 68.8 69.2 65.5 Z"
              fill="url(#rnSmHatRibbon)"
            />
            {/* Festive Holly Leaf & Berries on Right Side of Hat Ribbon */}
            <g transform="translate(103, 59)">
              <path d="M0 1 C4 -3 9 -2 11 1 C8 3 4 4 0 1 Z" fill="#16A34A" />
              <path d="M1 2 C-1 -2 -5 -5 -8 -4 C-6 -1 -3 2 1 2 Z" fill="#15803D" />
              <circle cx="0" cy="2" r="2.3" fill="#DC2626" />
              <circle cx="3.2" cy="3.2" r="2" fill="#B91C1C" />
              <circle cx="-0.6" cy="1.3" r="0.7" fill="#FCA5A5" />
            </g>
            {/* Soft snow dusting patch on left brim */}
            <ellipse cx="70" cy="67.2" rx="6.5" ry="1.8" fill="#F1F8FE" fillOpacity="0.88" />
          </g>
        </g>
      </svg>

      <style>{`
        .rn-footer-snowman {
          position: absolute;
          left: clamp(14px, 2.2vw, 36px);
          bottom: 100%;
          margin-bottom: -31px;
          width: 192px;
          height: 235px;
          z-index: 6;
          pointer-events: none;
          user-select: none;
          filter: drop-shadow(0 6px 10px rgba(2, 30, 58, 0.24));
        }

        .rn-footer-snowman__svg {
          display: block;
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .rn-footer-snowman__body {
          transform-origin: 90px 202px;
          animation: rn-snowman-sway 5.5s ease-in-out infinite alternate;
          animation-play-state: paused;
          will-change: transform;
        }

        .rn-footer-snowman__arm-right {
          transform-origin: 115px 128px;
          animation: rn-snowman-wave 3.8s ease-in-out infinite alternate;
          animation-play-state: paused;
        }

        .rn-footer-snowman__scarf-tail {
          transform-origin: 96px 113px;
          animation: rn-snowman-scarf 4.6s ease-in-out infinite alternate;
          animation-play-state: paused;
        }

        .rn-footer-snowman--active .rn-footer-snowman__body,
        .rn-footer-snowman--active .rn-footer-snowman__arm-right,
        .rn-footer-snowman--active .rn-footer-snowman__scarf-tail {
          animation-play-state: running;
        }

        @keyframes rn-snowman-sway {
          0%   { transform: rotate(-1.5deg); }
          100% { transform: rotate(1.6deg); }
        }

        @keyframes rn-snowman-wave {
          0%   { transform: rotate(-2.5deg); }
          50%  { transform: rotate(4.2deg); }
          100% { transform: rotate(-1.5deg); }
        }

        @keyframes rn-snowman-scarf {
          0%   { transform: rotate(-1.2deg); }
          100% { transform: rotate(2.4deg); }
        }

        @media (max-width: 1024px) {
          .rn-footer-snowman {
            width: 150px;
            height: 184px;
            left: 14px;
            margin-bottom: -24px;
          }
        }

        @media (max-width: 640px) {
          .rn-footer-snowman {
            width: 118px;
            height: 145px;
            left: 8px;
            margin-bottom: -19px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rn-footer-snowman__body,
          .rn-footer-snowman__arm-right,
          .rn-footer-snowman__scarf-tail {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
