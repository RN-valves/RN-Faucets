"use client";

import { useEffect, useRef } from "react";

/**
 * Crystalline hoarfrost / fern-ice fringe growing downward from the top edge of the footer.
 * - Drawn once onto a Retina-crisp static <canvas> (0% CPU/GPU after draw; only redraws on width resize).
 * - Uses deterministic 60-degree dendritic ice-crystal branching with a soft frosty top mist.
 * - pointer-events: none so it never intercepts clicks.
 */
export default function FooterFrostEdge() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let lastWidth = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    const drawFrost = () => {
      const parent = canvas.parentElement;
      const W = Math.max(320, Math.round(parent ? parent.clientWidth : window.innerWidth));
      if (Math.abs(W - lastWidth) < 8) return;
      lastWidth = W;

      const isMobile = W < 640;
      const H = isMobile ? 54 : 74;
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.height = `${H}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";

      // Deterministic PRNG for consistent, balanced ice crystals
      let seed = 419;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };

      // 1. Subtle frosty ice mist fading downward from the top ledge
      const mist = ctx.createLinearGradient(0, 0, 0, H);
      mist.addColorStop(0, "rgba(226, 243, 255, 0.24)");
      mist.addColorStop(0.28, "rgba(214, 236, 250, 0.09)");
      mist.addColorStop(0.65, "rgba(205, 232, 248, 0.02)");
      mist.addColorStop(1, "rgba(205, 232, 248, 0)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, W, H);

      // Thin crystalline ice rim highlight right along y = 0
      const rim = ctx.createLinearGradient(0, 0, 0, 3);
      rim.addColorStop(0, "rgba(242, 250, 255, 0.42)");
      rim.addColorStop(1, "rgba(230, 245, 255, 0)");
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, W, 3);

      // 2. Recursive 60-degree dendritic hoarfrost fern crystal drawer
      const drawBranch = (
        x: number,
        y: number,
        angle: number,
        len: number,
        depth: number,
        alpha: number
      ) => {
        if (len < 2.4 || depth > 2) return;
        const ex = x + Math.cos(angle) * len;
        const ey = y + Math.sin(angle) * len;

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = depth === 0 ? "#EFF8FD" : "#D6ECF8";
        ctx.lineWidth = depth === 0 ? 1.1 : depth === 1 ? 0.78 : 0.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        const steps = 2 + Math.floor(len / 6);
        for (let i = 1; i <= steps; i++) {
          const t = i / (steps + 1);
          const subLen = len * (0.46 - t * 0.25) * (0.7 + rand() * 0.48);
          const bx = x + (ex - x) * t;
          const by = y + (ey - y) * t;
          drawBranch(bx, by, angle + 1.0472, subLen, depth + 1, alpha * 0.78);
          drawBranch(bx, by, angle - 1.0472, subLen, depth + 1, alpha * 0.78);
        }
      };

      // 3. Balanced hoarfrost fern crystals with subtle spacing across the top edge
      const stepBase = isMobile ? 11 : 13;
      const stepVar = isMobile ? 16 : 19;
      for (let x = 4 + rand() * 8; x < W; x += stepBase + rand() * stepVar) {
        const edgeRatio = Math.min(x, W - x) / W;
        const isCorner = edgeRatio < 0.16;
        const angle = Math.PI / 2 + (rand() - 0.5) * 0.68;
        const len = isCorner
          ? H * (0.46 + rand() * 0.42)
          : H * (0.24 + rand() * 0.38);
        const alpha = isCorner ? 0.42 + rand() * 0.28 : 0.32 + rand() * 0.26;
        drawBranch(x, 0, angle, len, 0, alpha);
      }

      ctx.globalAlpha = 1;
    };

    drawFrost();

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawFrost, 150);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      if (resizeTimer) clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="rn-footer-frost"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: 74,
        pointerEvents: "none",
        userSelect: "none",
        zIndex: 2,
        display: "block",
      }}
    />
  );
}
