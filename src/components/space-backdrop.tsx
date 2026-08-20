"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/design/motion";
import { cn } from "@/lib/utils";

/** Deterministic 0..1 from integer seed (no Math.random in paint loops). */
function hash01(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Star = {
  x: number;
  y: number;
  r: number;
  a: number;
  twinkle: number;
  speed: number;
};

/**
 * Resolution-independent deep-space field: CSS nebulae + DPR-aware canvas stars.
 * Replaces bitmap space art so the hero stays sharp at any viewport size.
 */
export function SpaceBackdrop({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const t0 = performance.now();

    const rebuildStars = () => {
      const area = width * height;
      const count = Math.min(420, Math.max(120, Math.round(area / 4500)));
      const stars: Star[] = [];
      for (let i = 0; i < count; i++) {
        const s = i * 97 + 13;
        stars.push({
          x: hash01(s) * width,
          y: hash01(s + 1) * height,
          r: 0.4 + hash01(s + 2) * 1.6,
          a: 0.35 + hash01(s + 3) * 0.65,
          twinkle: hash01(s + 4) * Math.PI * 2,
          speed: 0.4 + hash01(s + 5) * 1.2,
        });
      }
      // A few brighter “near” stars
      for (let i = 0; i < Math.round(count * 0.08); i++) {
        const s = i * 191 + 401;
        stars.push({
          x: hash01(s) * width,
          y: hash01(s + 1) * height,
          r: 1.4 + hash01(s + 2) * 1.8,
          a: 0.7 + hash01(s + 3) * 0.3,
          twinkle: hash01(s + 4) * Math.PI * 2,
          speed: 0.25 + hash01(s + 5) * 0.6,
        });
      }
      starsRef.current = stars;
    };

    const paint = (now: number) => {
      const elapsed = (now - t0) / 1000;
      ctx.clearRect(0, 0, width, height);

      for (const star of starsRef.current) {
        const pulse = reduced
          ? 1
          : 0.65 + 0.35 * Math.sin(elapsed * star.speed + star.twinkle);
        const alpha = star.a * pulse;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();

        // Soft halo on larger stars
        if (star.r > 1.2) {
          const g = ctx.createRadialGradient(
            star.x,
            star.y,
            0,
            star.x,
            star.y,
            star.r * 4,
          );
          g.addColorStop(0, `rgba(200,180,255,${(alpha * 0.35).toFixed(3)})`);
          g.addColorStop(1, "rgba(200,180,255,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reduced) {
        raf = requestAnimationFrame(paint);
      }
    };

    const resize = () => {
      cancelAnimationFrame(raf);
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildStars();
      raf = requestAnimationFrame(paint);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement ?? canvas);
    resize();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)} aria-hidden>
      {/* Deep void */}
      <div className="absolute inset-0 bg-[#05020c]" />

      {/* Nebula blooms — vector gradients, always sharp */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 70% 55% at 50% 40%, rgba(98, 40, 180, 0.55) 0%, transparent 62%),
            radial-gradient(ellipse 45% 40% at 22% 60%, rgba(56, 20, 120, 0.4) 0%, transparent 70%),
            radial-gradient(ellipse 40% 35% at 78% 35%, rgba(120, 50, 200, 0.28) 0%, transparent 68%),
            radial-gradient(ellipse 90% 80% at 50% 100%, rgba(12, 6, 28, 0.9) 0%, transparent 55%)
          `,
        }}
      />

      {/* Subtle dust / grain via repeating radial — cheap, resolution-independent */}
      <div
        className="absolute inset-0 opacity-[0.35] mix-blend-screen"
        style={{
          backgroundImage: `
            radial-gradient(1px 1px at 10% 20%, rgba(255,255,255,0.35), transparent),
            radial-gradient(1px 1px at 30% 70%, rgba(255,255,255,0.25), transparent),
            radial-gradient(1.5px 1.5px at 60% 40%, rgba(220,200,255,0.3), transparent),
            radial-gradient(1px 1px at 80% 15%, rgba(255,255,255,0.28), transparent),
            radial-gradient(1px 1px at 90% 80%, rgba(255,255,255,0.22), transparent)
          `,
          backgroundSize: "220px 220px, 280px 280px, 190px 190px, 310px 310px, 250px 250px",
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Soft vignette toward edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 40%, rgba(5,2,12,0.55) 100%)",
        }}
      />
    </div>
  );
}
