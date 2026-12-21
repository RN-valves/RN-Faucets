import React from "react";

interface CardSnowCapProps {
  /** Selects one of 4 organic snowdrift wave contours so adjacent cards look natural */
  variant?: number;
}

// 4 distinct puffy undulating snowdrift contours (viewBox 0 0 300 28)
// Top border of card sits around y = 13: snow rises ~10px above top edge and drapes ~7px down onto card
const SNOW_PATHS = [
  // Variant 0: Broad asymmetric left-center mound + gentle right drift
  {
    body: "M4,15 C18,12 42,4 82,4 C126,4 152,11 192,9 C232,7 268,9 296,15 C284,19 258,21 224,18 C184,15 148,22 104,19 C64,16 28,21 4,15 Z",
    highlight: "M12,13.5 C34,7.5 62,5.2 84,5.2 C122,5.2 150,11.5 190,10 C228,8.5 262,10 288,14",
    shadow: "M10,16.5 C36,21.5 68,17.2 106,20 C148,23 184,16.5 224,19.2 C256,21.5 280,19.5 292,16.2",
  },
  // Variant 1: Two soft snow mounds with gentle dip in center
  {
    body: "M4,15 C24,9 54,5 90,6 C122,7 142,13 166,12 C194,11 220,4 254,6 C276,7 288,11 296,15 C282,20 252,21 218,18 C184,15 152,21 118,19 C78,17 36,22 4,15 Z",
    highlight: "M12,13.5 C32,8 58,6.2 90,7.2 C120,8 142,13.5 168,12.8 C196,12 222,5.5 254,7.2 C272,8 282,11 289,14",
    shadow: "M10,16.5 C38,22 76,18 118,20 C152,22 184,16.2 218,19 C252,21.8 278,20.2 292,16.2",
  },
  // Variant 2: Graceful central peak tapering softly to both corners
  {
    body: "M4,15 C26,11 58,9 98,7 C138,5 170,3 206,6 C244,9 274,11 296,15 C278,19 246,22 208,19 C170,16 132,22 92,19 C54,16 24,20 4,15 Z",
    highlight: "M14,13.5 C38,10.5 66,9 102,7.8 C140,6.2 170,4.5 204,7.2 C240,10 268,11.5 288,14",
    shadow: "M10,16.2 C30,20.5 58,17.2 94,20 C132,23 170,17 208,20 C244,22.8 274,19.8 292,16.2",
  },
  // Variant 3: Soft rolling triple wave
  {
    body: "M4,15 C22,8 48,6 76,8 C108,10 134,5 168,6 C202,7 228,11 258,9 C276,8 288,11 296,15 C280,20 250,19 220,21 C182,23 148,16 110,19 C70,22 32,20 4,15 Z",
    highlight: "M12,13.5 C28,8.5 50,7.2 76,9 C108,11 136,6.5 168,7.2 C202,8 228,12 258,10.2 C274,9.2 284,11.5 289,14",
    shadow: "M10,16.5 C36,20.8 72,22.5 110,20 C148,17.5 182,23.5 220,21.8 C250,20 276,20.5 292,16.2",
  },
];

export default function CardSnowCap({ variant = 0 }: CardSnowCapProps) {
  const idx = Math.abs(variant) % SNOW_PATHS.length;
  const shape = SNOW_PATHS[idx];
  const gradId = `rn-snow-grad-${idx}`;

  return (
    <span className="rn-card-snow-cap" aria-hidden="true">
      <svg
        viewBox="0 0 300 28"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="62%" stopColor="#F4F9FD" />
            <stop offset="100%" stopColor="#E5F0F9" />
          </linearGradient>
        </defs>

        {/* Soft icy underside shadow resting on the card top edge */}
        <path
          d={shape.shadow}
          stroke="rgba(154, 192, 222, 0.42)"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Puffy snowdrift body */}
        <path
          d={shape.body}
          fill={`url(#${gradId})`}
          stroke="rgba(184, 214, 238, 0.75)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />

        {/* Crisp bright upper ridge highlight */}
        <path
          d={shape.highlight}
          stroke="rgba(255, 255, 255, 0.96)"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </span>
  );
}
