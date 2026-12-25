"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";

export function SkyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useApp();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let animId = 0;

    const stars = Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      size: Math.random() < 0.7 ? 2 : 3,
      phase: Math.random() * Math.PI * 2,
    }));

    const clouds = Array.from({ length: 5 }, (_, i) => ({
      x: i * 0.25,
      y: 0.14 + (i % 3) * 0.1,
      w: 90 + (i % 3) * 35,
      speed: 0.00008 + (i % 2) * 0.00004,
    }));

    function resize() {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    window.addEventListener("resize", resize);
    resize();

    let tick = 0;
    function draw() {
      if (!ctx) return;
      tick += 0.005;
      const isLight = themeRef.current === "light";
      const dusk = (Math.sin(tick * 0.25) + 1) * 0.5;

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (isLight) {
        grad.addColorStop(0, "#dbeafe");
        grad.addColorStop(0.65, "#e0f2fe");
        grad.addColorStop(1, "#f1f5f9");
      } else {
        grad.addColorStop(0, "#070b1a");
        grad.addColorStop(0.68, dusk > 0.65 ? "#171836" : "#0b132b");
        grad.addColorStop(1, dusk > 0.65 ? "#2b1e38" : "#0f172a");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (!isLight) {
        stars.forEach((s) => {
          const alpha = 0.35 + 0.55 * Math.abs(Math.sin(tick * 2 + s.phase));
          ctx.fillStyle = `rgba(232, 234, 240, ${alpha.toFixed(2)})`;
          ctx.fillRect(Math.floor(s.x * w), Math.floor(s.y * h), s.size, s.size);
        });
      }

      // Pixel Moon (Dark) / Sun (Light)
      ctx.fillStyle = isLight ? "rgba(250, 204, 21, 0.9)" : "rgba(248, 250, 252, 0.9)";
      ctx.fillRect(Math.floor(w * 0.82), Math.floor(h * 0.14), 26, 26);

      // Drifting Clouds
      ctx.fillStyle = isLight ? "rgba(255, 255, 255, 0.8)" : "rgba(30, 41, 59, 0.45)";
      clouds.forEach((c) => {
        if (!reduced) c.x = (c.x + c.speed) % 1.2;
        const cx = Math.floor((c.x - 0.1) * w);
        const cy = Math.floor(c.y * h);
        ctx.fillRect(cx, cy, c.w, 16);
        ctx.fillRect(cx + 16, cy - 10, c.w - 32, 12);
      });

      // Subtle Horizon Hills
      ctx.fillStyle = isLight ? "#cbd5e1" : "#090f1f";
      ctx.fillRect(0, h - 38, w, 38);
      ctx.fillStyle = isLight ? "rgba(22, 163, 74, 0.2)" : "rgba(95, 211, 138, 0.08)";
      ctx.fillRect(0, h - 40, w, 2);

      if (!reduced) {
        animId = requestAnimationFrame(draw);
      }
    }

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
}
