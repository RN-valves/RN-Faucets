"use client";

import React, { useEffect, useRef } from "react";

type OrnamentType = "gold" | "maroon" | "pearl" | "teal" | "candy" | "bell";

const ORB_SVGS: Record<OrnamentType, string> = {
  gold: `<svg class="rn-kx-orb" viewBox="0 0 40 50" aria-hidden="true" focusable="false"><defs><radialGradient id="rnkxo-gold" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff6d8"/><stop offset=".38" stop-color="#e3c27a"/><stop offset=".8" stop-color="#a87a2c"/><stop offset="1" stop-color="#5e3f10"/></radialGradient><radialGradient id="rnkxo-gold-r" cx=".62" cy=".92" r=".5"><stop offset="0" stop-color="#fff6d8" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient><linearGradient id="rnkxo-gold-c" x1="0" x2="1"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".45" stop-color="#f6e3ad"/><stop offset="1" stop-color="#9a7430"/></linearGradient><radialGradient id="rnkxo-gold-h"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="20" cy="4" r="2.6" fill="none" stroke="url(#rnkxo-gold-c)" stroke-width=".9"/><rect x="16.6" y="6.2" width="6.8" height="5" rx="1" fill="url(#rnkxo-gold-c)"/><circle cx="20" cy="29.5" r="19" fill="url(#rnkxo-gold)"/><circle cx="20" cy="29.5" r="19" fill="url(#rnkxo-gold-r)"/><ellipse cx="13.5" cy="21" rx="6.5" ry="4.2" transform="rotate(-35 13.5 21)" fill="url(#rnkxo-gold-h)" opacity=".85"/><circle cx="11.8" cy="19.4" r="1.3" fill="#fff" opacity=".95"/><path d="M27 42a15.5 15.5 0 0 0 7.5-9" stroke="#fff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".35"/><circle cx="20" cy="29.5" r="18.6" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".8"/></svg>`,
  maroon: `<svg class="rn-kx-orb" viewBox="0 0 40 50" aria-hidden="true" focusable="false"><defs><radialGradient id="rnkxo-maroon" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#f4a7b4"/><stop offset=".38" stop-color="#c4223f"/><stop offset=".8" stop-color="#720f24"/><stop offset="1" stop-color="#3a0512"/></radialGradient><radialGradient id="rnkxo-maroon-r" cx=".62" cy=".92" r=".5"><stop offset="0" stop-color="#f4a7b4" stop-opacity=".5"/><stop offset="1" stop-color="#f4a7b4" stop-opacity="0"/></radialGradient><linearGradient id="rnkxo-maroon-c" x1="0" x2="1"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".45" stop-color="#f6e3ad"/><stop offset="1" stop-color="#9a7430"/></linearGradient><radialGradient id="rnkxo-maroon-h"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="20" cy="4" r="2.6" fill="none" stroke="url(#rnkxo-maroon-c)" stroke-width=".9"/><rect x="16.6" y="6.2" width="6.8" height="5" rx="1" fill="url(#rnkxo-maroon-c)"/><circle cx="20" cy="29.5" r="19" fill="url(#rnkxo-maroon)"/><circle cx="20" cy="29.5" r="19" fill="url(#rnkxo-maroon-r)"/><ellipse cx="13.5" cy="21" rx="6.5" ry="4.2" transform="rotate(-35 13.5 21)" fill="url(#rnkxo-maroon-h)" opacity=".85"/><circle cx="11.8" cy="19.4" r="1.3" fill="#fff" opacity=".95"/><path d="M27 42a15.5 15.5 0 0 0 7.5-9" stroke="#fff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".35"/><circle cx="20" cy="29.5" r="18.6" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".8"/></svg>`,
  teal: `<svg class="rn-kx-orb" viewBox="0 0 40 50" aria-hidden="true" focusable="false"><defs><radialGradient id="rnkxo-teal" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#a6dccf"/><stop offset=".38" stop-color="#1f7466"/><stop offset=".8" stop-color="#0d3f38"/><stop offset="1" stop-color="#051c19"/></radialGradient><radialGradient id="rnkxo-teal-r" cx=".62" cy=".92" r=".5"><stop offset="0" stop-color="#a6dccf" stop-opacity=".5"/><stop offset="1" stop-color="#a6dccf" stop-opacity="0"/></radialGradient><linearGradient id="rnkxo-teal-c" x1="0" x2="1"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".45" stop-color="#f6e3ad"/><stop offset="1" stop-color="#9a7430"/></linearGradient><radialGradient id="rnkxo-teal-h"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="20" cy="4" r="2.6" fill="none" stroke="url(#rnkxo-teal-c)" stroke-width=".9"/><rect x="16.6" y="6.2" width="6.8" height="5" rx="1" fill="url(#rnkxo-teal-c)"/><circle cx="20" cy="29.5" r="19" fill="url(#rnkxo-teal)"/><circle cx="20" cy="29.5" r="19" fill="url(#rnkxo-teal-r)"/><ellipse cx="13.5" cy="21" rx="6.5" ry="4.2" transform="rotate(-35 13.5 21)" fill="url(#rnkxo-teal-h)" opacity=".85"/><circle cx="11.8" cy="19.4" r="1.3" fill="#fff" opacity=".95"/><path d="M27 42a15.5 15.5 0 0 0 7.5-9" stroke="#fff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".35"/><circle cx="20" cy="29.5" r="18.6" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".8"/></svg>`,
  pearl: `<svg class="rn-kx-orb" viewBox="0 0 40 50" aria-hidden="true" focusable="false"><defs><radialGradient id="rnkxo-pearl" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".38" stop-color="#f1e8d6"/><stop offset=".8" stop-color="#cbb68e"/><stop offset="1" stop-color="#8f7b55"/></radialGradient><radialGradient id="rnkxo-pearl-r" cx=".62" cy=".92" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient><linearGradient id="rnkxo-pearl-c" x1="0" x2="1"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".45" stop-color="#f6e3ad"/><stop offset="1" stop-color="#9a7430"/></linearGradient><radialGradient id="rnkxo-pearl-h"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="20" cy="4" r="2.6" fill="none" stroke="url(#rnkxo-pearl-c)" stroke-width=".9"/><rect x="16.6" y="6.2" width="6.8" height="5" rx="1" fill="url(#rnkxo-pearl-c)"/><circle cx="20" cy="29.5" r="19" fill="url(#rnkxo-pearl)"/><circle cx="20" cy="29.5" r="19" fill="url(#rnkxo-pearl-r)"/><ellipse cx="13.5" cy="21" rx="6.5" ry="4.2" transform="rotate(-35 13.5 21)" fill="url(#rnkxo-pearl-h)" opacity=".85"/><circle cx="11.8" cy="19.4" r="1.3" fill="#fff" opacity=".95"/><path d="M27 42a15.5 15.5 0 0 0 7.5-9" stroke="#fff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".35"/><circle cx="20" cy="29.5" r="18.6" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".8"/></svg>`,
  bell: `<svg class="rn-kx-orb" viewBox="0 0 44 52" aria-hidden="true" focusable="false"><defs><linearGradient id="rnkxo-bell-g" x1=".15" y1="0" x2=".95" y2="1"><stop offset="0" stop-color="#fff8da"/><stop offset=".3" stop-color="#f0cd78"/><stop offset=".68" stop-color="#bf8b2c"/><stop offset="1" stop-color="#6c470b"/></linearGradient><linearGradient id="rnkxo-bell-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b5e14"/><stop offset=".35" stop-color="#fae3a2"/><stop offset=".7" stop-color="#c99636"/><stop offset="1" stop-color="#70490c"/></linearGradient><radialGradient id="rnkxo-bell-clap" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff5cf"/><stop offset=".55" stop-color="#d49f3a"/><stop offset="1" stop-color="#6e480a"/></radialGradient></defs><circle cx="22" cy="4.2" r="2.7" fill="none" stroke="#e4c272" stroke-width="1.1"/><path d="M22 8C13.5 8 10 15.5 9.2 25.5C8.5 32.5 5.2 35.8 3.6 38.2C2.8 39.4 3.6 41 5.2 41H38.8C40.4 41 41.2 39.4 40.4 38.2C38.8 35.8 35.5 32.5 34.8 25.5C34 15.5 30.5 8 22 8Z" fill="url(#rnkxo-bell-g)" stroke="#6a450b" stroke-opacity=".35" stroke-width=".8"/><ellipse cx="22" cy="40.5" rx="17" ry="3.2" fill="url(#rnkxo-bell-rim)"/><circle cx="22" cy="44.2" r="4.2" fill="url(#rnkxo-bell-clap)" stroke="#6a450b" stroke-opacity=".3" stroke-width=".7"/><path d="M14.8 14.5C13 19.5 12.2 26 10.6 32.5" stroke="#fff" stroke-width="2.1" stroke-linecap="round" opacity=".68" fill="none"/><path d="M22 10.2C17.5 6.8 13.8 7 13.8 9.6C13.8 11.8 17.5 12.5 22 10.8C26.5 12.5 30.2 11.8 30.2 9.6C30.2 7 26.5 6.8 22 10.2Z" fill="#c71f42"/><circle cx="22" cy="10.4" r="2.1" fill="#9a1130"/></svg>`,
  candy: `<svg class="rn-kx-orb" viewBox="0 0 38 56" aria-hidden="true" focusable="false"><defs><clipPath id="rnkxo-candy-clip"><path d="M25.5 17C25.5 10.2 20.4 6 14.6 6C8.8 6 4.5 10.5 4.5 16.5C4.5 18.8 6.4 20.6 8.6 20.6C10.8 20.6 12.5 18.8 12.5 16.5C12.5 14.9 13.5 13.8 14.9 13.8C16.5 13.8 17.5 15 17.5 17V47.5C17.5 49.8 19.3 51.6 21.5 51.6C23.7 51.6 25.5 49.8 25.5 47.5V17Z"/></clipPath><linearGradient id="rnkxo-candy-w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3f5f8"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe2ea"/></linearGradient></defs><circle cx="15" cy="3.2" r="2.3" fill="none" stroke="#e4c272" stroke-width="1"/><g clip-path="url(#rnkxo-candy-clip)"><rect x="0" y="0" width="38" height="56" fill="url(#rnkxo-candy-w)"/><g fill="#d11936"><polygon points="-2,14 28,-2 31,3 1,19"/><polygon points="2,24 32,8 35,13 5,29"/><polygon points="8,33 34,19 37,24 11,38"/><polygon points="10,43 36,29 39,34 13,48"/><polygon points="12,53 38,39 41,44 15,58"/></g></g><path d="M25.5 17C25.5 10.2 20.4 6 14.6 6C8.8 6 4.5 10.5 4.5 16.5C4.5 18.8 6.4 20.6 8.6 20.6C10.8 20.6 12.5 18.8 12.5 16.5C12.5 14.9 13.5 13.8 14.9 13.8C16.5 13.8 17.5 15 17.5 17V47.5C17.5 49.8 19.3 51.6 21.5 51.6C23.7 51.6 25.5 49.8 25.5 47.5V17Z" fill="none" stroke="#8a1228" stroke-opacity=".28" stroke-width=".9"/><path d="M20.2 17.5V47" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".68"/></svg>`,
};

const BOW_SVG = `<svg viewBox="0 0 60 52" aria-hidden="true"><defs><linearGradient id="rnkxw-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d93058"/><stop offset=".5" stop-color="#9c1236"/><stop offset="1" stop-color="#560820"/></linearGradient><linearGradient id="rnkxw-b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d93058"/><stop offset=".5" stop-color="#9c1236"/><stop offset="1" stop-color="#560820"/></linearGradient></defs><path d="M27 22C23 32 18 41 12 50l7.5-3 3.5 5c2-10 5-19 8-28Z" fill="#7a0b2b"/><path d="M33 22c4 10 9 19 15 28l-7.5-3-3.5 5c-2-10-5-19-8-28Z" fill="#8c1133"/><path d="M29 20C20 6 6 3 3 12c-3 9 9 15 26 10Z" fill="url(#rnkxw-a)"/><path d="M31 20C40 6 54 3 57 12c3 9-9 15-26 10Z" fill="url(#rnkxw-b)"/><path d="M29 20c-8-6-16-8-22-6.5 5 3.5 13 6.5 22 8Z" fill="#4a061b" opacity=".55"/><path d="M31 20c8-6 16-8 22-6.5-5 3.5-13 6.5-22 8Z" fill="#4a061b" opacity=".55"/><path d="M8 9.5c4-3.5 10-2 15 3.5M52 9.5c-4-3.5-10-2-15 3.5" stroke="#f59ab0" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".6"/><rect x="25.5" y="15.5" width="9" height="9.5" rx="3.2" fill="#a8163c"/><path d="M27.5 17.5c1.7.9 3.3.9 5 0" stroke="#ee7f9a" stroke-width="1" stroke-linecap="round" fill="none" opacity=".8"/></svg>`;

function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

interface PendulumOrb {
  el: HTMLSpanElement;
  x: number;
  L: number;
  th: number;
  v: number;
  p: number;
  s: number;
}

interface HeaderFestiveGarlandProps {
  /** Controls visibility (hidden on transparent hero header, smoothly fades in when scrolled) */
  visible?: boolean;
}

/**
 * Exact Krysstal-style luxury top-header Christmas garland:
 * - 3-layer frosted pine needle swags rendered on Retina canvas
 * - Warm golden twinkling fairy lights woven through each swag
 * - Crimson velvet ribbon bows at every swag junction
 * - Interactive pendulum-physics glass baubles, golden bells & candy canes on gold threads
 *   that sway gently and react smoothly to pointer movement & scroll
 */
export default function HeaderFestiveGarland({ visible = true }: HeaderFestiveGarlandProps) {
  const hostRef = useRef<HTMLSpanElement>(null);
  const visibleRef = useRef(visible);
  visibleRef.current = visible;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let orbs: PendulumOrb[] = [];
    let rafId = 0;
    let lastNow = performance.now();
    let lastScrollY = window.scrollY;
    let lastPointerX: number | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let lastWidth = window.innerWidth;

    let gyFn = (_x: number) => 8;

    const getDpr = () => Math.min(2, window.devicePixelRatio || 1);

    const drawGarlandAndLights = (W: number) => {
      const ph = W < 750;
      const dpr = getDpr();
      const H = ph ? 23 : 29;
      const pad = 12;

      let cv = host.querySelector("canvas");
      if (!cv) {
        cv = document.createElement("canvas");
        cv.setAttribute("aria-hidden", "true");
        host.appendChild(cv);
      }

      cv.width = Math.round(W * dpr);
      cv.height = Math.round((H + pad) * dpr);
      cv.style.width = `${W}px`;
      cv.style.height = `${H + pad}px`;
      cv.style.top = `${-pad}px`;

      const c = cv.getContext("2d");
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, pad * dpr);
      c.lineCap = "round";

      const R = makeRng(13);
      const sw = Math.max(2, Math.round(W / (ph ? 190 : 250)));
      const span = W / sw;
      const sag = ph ? 4.5 : 6.5;

      gyFn = (x: number) => {
        const t = (((x % span) + span) % span) / span;
        return 4 + sag * 4 * t * (1 - t);
      };

      const layers = [
        { col: ["#0a2019", "#0e2b21", "#123628"], len: ph ? 6.5 : 8.5, jit: ph ? 3.5 : 5.0, lw: 1.2, sh: true, frost: false },
        { col: ["#16412e", "#1c4f38", "#235c41"], len: ph ? 5.6 : 7.2, jit: ph ? 2.8 : 3.8, lw: 1.05, sh: false, frost: false },
        { col: ["#2a6748", "#337653", "#468a65"], len: ph ? 4.6 : 6.0, jit: ph ? 2.1 : 3.0, lw: 0.9, sh: false, frost: true },
      ];

      for (const l of layers) {
        c.shadowColor = l.sh ? "rgba(0,0,0,.28)" : "transparent";
        c.shadowBlur = l.sh ? 6 : 0;
        c.shadowOffsetY = l.sh ? 3 : 0;

        for (let x = -5; x < W + 5; x += 2.8 + R() * 2.2) {
          const y = gyFn(x) + (R() - 0.5) * l.jit;
          const ang = R() * 6.283;
          const dx = Math.cos(ang);
          const dy = Math.sin(ang) * 0.62;
          const tw = l.len * (1.05 + R() * 0.8);
          const n = 5 + ((R() * 4) | 0);
          const ta = Math.atan2(dy, dx);

          for (let k = 0; k < n; k++) {
            const f = k / n;
            const px = x + dx * tw * f;
            const py = y + dy * tw * f;
            const na = ta + (k % 2 ? 1 : -1) * (0.55 + R() * 0.38);
            const nl = l.len * (0.54 + R() * 0.48) * (1 - f * 0.35);
            const ex = px + Math.cos(na) * nl;
            const ey = py + Math.sin(na) * nl;

            c.strokeStyle = l.col[(R() * 3) | 0];
            c.lineWidth = l.lw;
            c.beginPath();
            c.moveTo(px, py);
            c.lineTo(ex, ey);
            c.stroke();

            if (l.frost && ey < py && R() < 0.45) {
              c.strokeStyle = "rgba(238,247,250,.72)";
              c.lineWidth = 0.8;
              c.beginPath();
              c.moveTo(px + (ex - px) * 0.5, py + (ey - py) * 0.5);
              c.lineTo(ex, ey);
              c.stroke();
            }
          }
        }
      }

      // Warm golden fairy lights
      host.querySelectorAll("i.rn-kx-light").forEach((e) => e.remove());
      const perSwag = ph ? 4 : 7;
      for (let s = 0; s < sw; s++) {
        for (let j = 0; j < perSwag; j++) {
          const lx = (s + (j + 0.5) / perSwag + (R() - 0.5) * 0.08) * span;
          const li = document.createElement("i");
          li.className = "rn-kx-light";
          li.setAttribute("aria-hidden", "true");
          li.style.left = `${lx}px`;
          li.style.top = `${gyFn(lx) + 1.5 + (R() - 0.5) * 5.5}px`;
          li.style.animationDelay = `${-(R() * 3).toFixed(2)}s`;
          host.appendChild(li);
        }
      }
    };

    const buildBows = (W: number) => {
      host.querySelectorAll(".rn-kx-bow").forEach((e) => e.remove());
      const ph = W < 750;
      const sw = Math.max(2, Math.round(W / (ph ? 190 : 250)));
      const span = W / sw;
      const bw = ph ? 24 : 34;

      for (let k = 1; k < sw; k++) {
        const el = document.createElement("span");
        el.className = "rn-kx-bow";
        el.setAttribute("aria-hidden", "true");
        el.style.left = `${k * span - bw / 2}px`;
        el.style.top = `${4 - bw * 0.35}px`;
        el.style.width = `${bw}px`;
        el.style.height = `${(bw * 52) / 60}px`;
        el.innerHTML = BOW_SVG;
        host.appendChild(el);
      }
    };

    const buildOrnaments = (W: number) => {
      orbs.forEach((o) => o.el.remove());
      orbs = [];

      const R = makeRng(5);
      const ph = W < 750;
      const sw = Math.max(2, Math.round(W / (ph ? 190 : 250)));
      const types: OrnamentType[] = [
        "gold",
        "bell",
        "candy",
        "maroon",
        "bell",
        "pearl",
        "candy",
        "teal",
      ];
      const defs: Array<[number, number, number, OrnamentType]> = [];

      for (let q = 0; q < sw; q++) {
        [0.18, 0.5, 0.82].forEach((f, j) => {
          const big = q === 0 ? j < 2 : q === sw - 1 ? j > 0 : j === 1;
          const kind = types[(q * 3 + j) % types.length];
          defs.push([
            (q + f) / sw + (R() - 0.5) * 0.012,
            big ? (ph ? 7 : 10) + R() * (ph ? 6 : 10) : 3 + R() * (ph ? 3.5 : 6),
            big ? (ph ? 6.2 : 8.6) + R() * 2.2 : (ph ? 4.8 : 6.6) + R() * 1.6,
            kind,
          ]);
        });
      }

      defs.forEach((o, i) => {
        const x = o[0] * W;
        const kind = o[3];
        const el = document.createElement("span");
        el.className = "rn-kx-or";
        el.setAttribute("aria-hidden", "true");
        el.style.left = `${x}px`;
        el.style.top = `${gyFn(x) + 2}px`;

        const r = o[2];
        const w = kind === "bell" ? r * 2.35 : kind === "candy" ? r * 2.05 : r * 2.1;
        const h = kind === "candy" ? w * (56 / 38) : kind === "bell" ? w * (52 / 44) : w * 1.25;
        const leftOffset = kind === "candy" ? -w * 0.4 : -w / 2;

        el.innerHTML = `<b style="height:${o[1]}px"></b>${ORB_SVGS[kind]}`;
        const sv = el.querySelector("svg");
        if (sv) {
          sv.style.width = `${w}px`;
          sv.style.height = `${h}px`;
          sv.style.left = `${leftOffset}px`;
          sv.style.top = `${o[1] - 1}px`;
        }
        host.appendChild(el);
        orbs.push({
          el,
          x,
          L: o[1] + h * 0.6,
          th: 0,
          v: 0,
          p: R() * 6.283,
          s: i % 2 ? 1 : -1,
        });
      });
    };

    const swing = (now: number) => {
      rafId = requestAnimationFrame(swing);
      if (!visibleRef.current) {
        lastNow = now;
        return;
      }
      const dt = Math.min(0.033, (now - lastNow) / 1000);
      lastNow = now;

      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const k = 10 + 260 / o.L;
        const idle = Math.sin(now * 0.0009 + o.p) * 0.028;
        o.v += (-k * (o.th - idle) - 1.25 * o.v) * dt;
        o.th += o.v * dt;
        if (o.th > 0.9) o.th = 0.9;
        if (o.th < -0.9) o.th = -0.9;
        o.el.style.transform = `rotate(${o.th.toFixed(4)}rad)`;
      }
    };

    const layout = () => {
      const W = host.parentElement?.clientWidth || window.innerWidth;
      if (!W) return;
      drawGarlandAndLights(W);
      buildOrnaments(W);
      buildBows(W);
    };

    layout();

    const startPhysics = () => {
      if (prefersReducedMotion || rafId) return;
      lastNow = performance.now();
      lastScrollY = window.scrollY;
      rafId = requestAnimationFrame(swing);
    };

    const stopPhysics = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visibleRef.current) return;
      if (lastPointerX === null) {
        lastPointerX = e.clientX;
        return;
      }
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      if (!orbs.length || !dx) return;
      const hr = host.getBoundingClientRect();
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const bx = hr.left + o.x - Math.sin(o.th) * o.L;
        const by = hr.top + o.L;
        if (Math.abs(e.clientX - bx) < 34 && Math.abs(e.clientY - by) < o.L + 26) {
          o.v -= Math.max(-2.2, Math.min(2.2, dx * 0.05));
        }
      }
    };

    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      for (let i = 0; i < orbs.length; i++) {
        orbs[i].v += orbs[i].s * Math.max(-1, Math.min(1, dy * 0.004));
      }
    };

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth !== lastWidth) {
          lastWidth = window.innerWidth;
          layout();
        }
      }, 240);
    };

    const onVisibility = () => {
      if (document.hidden) {
        stopPhysics();
      } else {
        startPhysics();
      }
    };

    startPhysics();
    if (!prefersReducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopPhysics();
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      orbs.forEach((o) => o.el.remove());
      orbs = [];
    };
  }, []);

  return (
    <>
      <span
        ref={hostRef}
        className={`rn-kx-gar${visible ? " rn-kx-gar--visible" : ""}`}
        aria-hidden="true"
      />
      <style jsx global>{`
        .rn-kx-gar {
          position: absolute;
          left: 0;
          right: 0;
          top: 100%;
          margin-top: -10px;
          height: 0;
          z-index: 2;
          pointer-events: none;
          user-select: none;
          opacity: 0;
          transform: translateY(-10px);
          visibility: hidden;
          transition: opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
            visibility 0.35s ease;
        }
        .rn-kx-gar.rn-kx-gar--visible {
          opacity: 1;
          transform: translateY(0);
          visibility: visible;
        }
        .rn-kx-gar canvas {
          display: block;
          position: absolute;
          left: 0;
          pointer-events: none;
        }
        .rn-kx-gar i.rn-kx-light {
          position: absolute;
          width: 3px;
          height: 3px;
          margin: -1.5px;
          border-radius: 50%;
          background: #fff3cf;
          box-shadow: 0 0 4px 1.5px rgba(255, 214, 130, 0.9),
            0 0 10px 3px rgba(255, 190, 90, 0.45);
          animation: rn-kx-tw 3.2s ease-in-out infinite;
          pointer-events: none;
        }
        .rn-kx-gar:not(.rn-kx-gar--visible) i.rn-kx-light {
          animation-play-state: paused;
        }
        @keyframes rn-kx-tw {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.35;
          }
        }
        .rn-kx-or {
          position: absolute;
          width: 0;
          height: 0;
          transform-origin: 50% 0;
          will-change: transform;
          pointer-events: none;
        }
        .rn-kx-or b {
          display: block;
          position: absolute;
          left: -0.5px;
          top: 0;
          width: 1px;
          background: linear-gradient(#a8853f, #e6cf9c);
        }
        .rn-kx-or svg {
          position: absolute;
          display: block;
          filter: drop-shadow(0 4px 5px rgba(0, 0, 0, 0.3));
        }
        .rn-kx-bow {
          position: absolute;
          z-index: 3;
          pointer-events: none;
          filter: drop-shadow(0 3px 3px rgba(0, 0, 0, 0.4));
        }
        .rn-kx-bow svg {
          display: block;
          width: 100%;
          height: 100%;
          overflow: visible;
        }
        @media (max-width: 749px) {
          .rn-kx-gar {
            margin-top: -8px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .rn-kx-gar i.rn-kx-light {
            animation: none !important;
          }
        }
      `}</style>
    </>
  );
}
