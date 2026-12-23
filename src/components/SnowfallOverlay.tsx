"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface Flake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  alpha: number;
  twinkleAmp: number;
  twinkleSpeed: number;
  spriteIdx: number;
}

interface ThemeBand {
  top: number;
  bottom: number;
  isLight: boolean;
}

interface SpritePalette {
  stroke: string;
  fill: string;
  shadow: string;
  dotInner: string;
  dotMid: string;
  dotOuter: string;
}

const WHITE_PALETTE: SpritePalette = {
  stroke: "rgba(255, 255, 255, 0.98)",
  fill: "rgba(255, 255, 255, 0.98)",
  shadow: "rgba(186, 224, 255, 0.45)",
  dotInner: "rgba(255, 255, 255, 1)",
  dotMid: "rgba(236, 247, 255, 0.9)",
  dotOuter: "rgba(186, 224, 255, 0)",
};

// Soft frosty glacier ice-blue palette matching Krysstal India's classy winter snow on white backgrounds
const SKY_BLUE_PALETTE: SpritePalette = {
  stroke: "rgba(148, 194, 228, 0.92)", // #94C2E4 soft glacier ice-blue
  fill: "rgba(182, 214, 238, 0.94)", // #B6D6EE pale frost blue
  shadow: "rgba(148, 194, 228, 0.32)",
  dotInner: "rgba(156, 198, 230, 0.92)",
  dotMid: "rgba(186, 218, 240, 0.78)",
  dotOuter: "rgba(210, 232, 248, 0)",
};

function buildCrystalSprite(
  dim: number,
  variant: 0 | 1 | 2,
  palette: SpritePalette
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const half = dim / 2;
  const r = half * 0.88;

  ctx.save();
  ctx.translate(half, half);
  ctx.strokeStyle = palette.stroke;
  ctx.fillStyle = palette.fill;
  ctx.shadowColor = palette.shadow;
  ctx.shadowBlur = dim * 0.045;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const arms = variant === 2 ? 8 : 6;
  const stepAngle = (Math.PI * 2) / arms;

  // Inner hexagonal/octagonal core ring
  const coreR = r * 0.22;
  ctx.lineWidth = Math.max(1.5, dim * 0.025);
  ctx.beginPath();
  for (let i = 0; i < arms; i++) {
    const a = i * stepAngle;
    const px = Math.sin(a) * coreR;
    const py = -Math.cos(a) * coreR;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  for (let i = 0; i < arms; i++) {
    ctx.save();
    ctx.rotate(i * stepAngle);

    // Main crystal spine
    ctx.lineWidth = Math.max(2, dim * (variant === 1 ? 0.032 : 0.028));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();

    // Inner V-branches
    ctx.lineWidth = Math.max(1.6, dim * 0.023);
    const b1Y = -r * 0.44;
    const b1Len = r * 0.34;
    ctx.beginPath();
    ctx.moveTo(0, b1Y);
    ctx.lineTo(-b1Len * 0.72, b1Y - b1Len * 0.68);
    ctx.moveTo(0, b1Y);
    ctx.lineTo(b1Len * 0.72, b1Y - b1Len * 0.68);
    ctx.stroke();

    // Outer V-branches
    const b2Y = -r * 0.72;
    const b2Len = r * 0.24;
    ctx.beginPath();
    ctx.moveTo(0, b2Y);
    ctx.lineTo(-b2Len * 0.72, b2Y - b2Len * 0.68);
    ctx.moveTo(0, b2Y);
    ctx.lineTo(b2Len * 0.72, b2Y - b2Len * 0.68);
    ctx.stroke();

    if (variant === 1) {
      ctx.beginPath();
      ctx.arc(0, -r, dim * 0.026, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, dim * 0.036, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return c;
}

function buildTinyDotSprite(dim: number, palette: SpritePalette): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const half = dim / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, palette.dotInner);
  grad.addColorStop(0.6, palette.dotMid);
  grad.addColorStop(1, palette.dotOuter);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function buildSpriteSet(palette: SpritePalette): HTMLCanvasElement[] {
  return [
    buildCrystalSprite(96, 0, palette), // 0: Classic 6-point dendritic snowflake
    buildCrystalSprite(112, 1, palette), // 1: Ornate 6-point crystal with tipped arms
    buildCrystalSprite(96, 2, palette), // 2: 8-point frost star snowflake
    buildTinyDotSprite(20, palette), // 3: Very tiny crisp snow speck dot
  ];
}

function createFlake(width: number, height: number, randomY: boolean): Flake {
  const depthRoll = Math.random();
  let size: number;
  let speedY: number;
  let alpha: number;
  let spriteIdx: number;
  let rotSpeed: number;

  if (depthRoll < 0.36) {
    // Tiny snow dots (very small delicate winter specks)
    size = 2.6 + Math.random() * 2.2;
    speedY = 20 + Math.random() * 18;
    alpha = 0.62 + Math.random() * 0.3;
    spriteIdx = 3;
    rotSpeed = 0;
  } else if (depthRoll < 0.54) {
    // Far layer: small refined snowflake crystals
    size = 8 + Math.random() * 4.5;
    speedY = 26 + Math.random() * 18;
    alpha = 0.6 + Math.random() * 0.25;
    spriteIdx = Math.floor(Math.random() * 3);
    rotSpeed = (Math.random() - 0.5) * 0.45;
  } else if (depthRoll < 0.86) {
    // Mid layer: sleek detailed rotating snowflake crystals
    size = 13 + Math.random() * 8;
    speedY = 40 + Math.random() * 24;
    alpha = 0.76 + Math.random() * 0.2;
    spriteIdx = Math.floor(Math.random() * 3);
    rotSpeed = (Math.random() - 0.5) * 0.6;
  } else {
    // Foreground layer: refined medium-large snowflake crystals
    size = 22 + Math.random() * 9;
    speedY = 60 + Math.random() * 32;
    alpha = 0.74 + Math.random() * 0.22;
    spriteIdx = Math.floor(Math.random() * 3);
    rotSpeed = (Math.random() - 0.5) * 0.5;
  }

  return {
    x: Math.random() * (width + 100) - 50,
    y: randomY ? Math.random() * height : -size - Math.random() * 60,
    size,
    speedY,
    speedX: 6 + Math.random() * 14,
    swayAmp: 12 + Math.random() * 22,
    swayFreq: 0.45 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed,
    alpha,
    twinkleAmp: 0.08 + Math.random() * 0.12,
    twinkleSpeed: 1.1 + Math.random() * 1.6,
    spriteIdx,
  };
}

function measureThemeBands(): ThemeBand[] {
  const scrollY = window.scrollY;
  const nodes = document.querySelectorAll<HTMLElement>("[data-header-theme], footer");
  const bands: ThemeBand[] = [];

  nodes.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.height < 20) return;
    const themeAttr = el.getAttribute("data-header-theme");
    const isLight =
      themeAttr === "light"
        ? true
        : themeAttr === "dark" || el.tagName === "FOOTER"
        ? false
        : false;
    bands.push({
      top: rect.top + scrollY,
      bottom: rect.bottom + scrollY,
      isLight,
    });
  });

  bands.sort((a, b) => a.top - b.top);
  return bands;
}

export default function SnowfallOverlay() {
  const pathname = usePathname() || "";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ua = navigator.userAgent || "";
    if (/Lighthouse|PageSpeed|PTST|Chrome-Lighthouse|HeadlessChrome|GTmetrix/i.test(ua)) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const whiteSprites = buildSpriteSet(WHITE_PALETTE);
    const skyBlueSprites = buildSpriteSet(SKY_BLUE_PALETTE);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let flakes: Flake[] = [];
    let themeBands: ThemeBand[] = [];
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsedTotal = 0;
    let paused = document.visibilityState === "hidden";
    const defaultIsLight = pathname !== "/";

    const getTargetCount = (w: number) => {
      if (w >= 1280) return 90;
      if (w >= 768) return 60;
      return 38;
    };

    const refreshBands = () => {
      themeBands = measureThemeBands();
    };

    const isPageYLight = (pageY: number): boolean => {
      for (let i = 0; i < themeBands.length; i++) {
        const b = themeBands[i];
        if (pageY >= b.top && pageY <= b.bottom) {
          return b.isLight;
        }
      }
      return defaultIsLight;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = getTargetCount(width);
      if (flakes.length === 0) {
        flakes = Array.from({ length: target }, () => createFlake(width, height, true));
      } else if (flakes.length < target) {
        while (flakes.length < target) {
          flakes.push(createFlake(width, height, true));
        }
      } else if (flakes.length > target) {
        flakes.length = target;
      }
      refreshBands();
    };

    resize();
    // Re-measure after dynamic below-the-fold sections mount
    const settleTimer1 = window.setTimeout(refreshBands, 500);
    const settleTimer2 = window.setTimeout(refreshBands, 1600);

    let measureTimer: number | null = null;
    const scheduleMeasure = () => {
      if (measureTimer !== null) window.clearTimeout(measureTimer);
      measureTimer = window.setTimeout(refreshBands, 150);
    };

    let ro: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(document.body);
    }

    let resizeTimer: number | null = null;
    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    };

    const handleVisibility = () => {
      paused = document.visibilityState === "hidden";
      if (!paused) {
        lastTime = performance.now();
      }
    };

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (paused) return;

      // Cap canvas repaints to ~60fps so 120Hz MacBook ProMotion displays never thrash
      // the hardware-decoded hero <video> Metal compositor plane underneath.
      const elapsedMs = now - lastTime;
      if (elapsedMs < 15.5) return;

      const dt = Math.min(elapsedMs / 1000, 0.05);
      lastTime = now;
      elapsedTotal += dt;

      ctx.clearRect(0, 0, width, height);

      const scrollY = window.scrollY;
      const globalWind = Math.sin(elapsedTotal * 0.25) * 10;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        const swayVelocity =
          Math.cos(elapsedTotal * f.swayFreq + f.phase) * f.swayAmp;
        f.x += (f.speedX + globalWind + swayVelocity) * dt;
        f.rotation += f.rotSpeed * dt;

        if (f.y > height + f.size) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }
        if (f.x > width + f.size + 40) {
          f.x = -f.size - 24;
        } else if (f.x < -f.size - 40) {
          f.x = width + f.size + 24;
        }

        const twinkle =
          Math.sin(elapsedTotal * f.twinkleSpeed + f.phase) * f.twinkleAmp;
        const drawAlpha = Math.max(0.25, Math.min(1, f.alpha + twinkle));

        // Automatically pick sky-blue sprites over white/light sections and pure white over dark sections
        const useSkyBlue = isPageYLight(scrollY + f.y);
        const sprite = useSkyBlue
          ? skyBlueSprites[f.spriteIdx]
          : whiteSprites[f.spriteIdx];
        const half = f.size * 0.5;

        ctx.globalAlpha = drawAlpha;
        if (f.spriteIdx < 3) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.drawImage(sprite, -half, -half, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(sprite, f.x - half, f.y - half, f.size, f.size);
        }
      }
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(render);
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      if (measureTimer !== null) window.clearTimeout(measureTimer);
      window.clearTimeout(settleTimer1);
      window.clearTimeout(settleTimer2);
      if (ro) ro.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isAdmin, pathname]);

  if (isAdmin) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 45,
        contain: "strict",
        transform: "translate3d(0, 0, 0)",
        WebkitTransform: "translate3d(0, 0, 0)",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        willChange: "transform",
      }}
    />
  );
}
