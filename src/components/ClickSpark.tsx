import { useEffect, useRef } from "react";
import "./about.css";

/**
 * A tiny burst on every click: six short strokes fly outward from the pointer
 * and fade in 300 ms. One fixed canvas, one frame loop that stops when nothing
 * is left to draw. Skipped for reduced motion.
 */
export function ClickSpark() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const COUNT = 6, SIZE = 6, RADIUS = 12, DURATION = 300, OPACITY = 0.35;
    let sparks: { x: number; y: number; a: number; t: number }[] = [];
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(innerWidth * dpr);
      canvas.height = Math.floor(innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener("resize", resize);

    const draw = (now: number) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const color = getComputedStyle(document.documentElement).getPropertyValue("--color-gray-1000").trim() || "#171717";
      sparks = sparks.filter((s) => {
        const p = (now - s.t) / DURATION;
        if (p >= 1) return false;
        const e = p * (2 - p);
        const d = e * RADIUS, len = SIZE * (1 - e);
        ctx.save();
        ctx.globalAlpha = OPACITY * (1 - e);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x + d * Math.cos(s.a), s.y + d * Math.sin(s.a));
        ctx.lineTo(s.x + (d + len) * Math.cos(s.a), s.y + (d + len) * Math.sin(s.a));
        ctx.stroke();
        ctx.restore();
        return true;
      });
      raf = sparks.length ? requestAnimationFrame(draw) : 0;
    };

    const click = (e: MouseEvent) => {
      const t = performance.now();
      for (let i = 0; i < COUNT; i++) sparks.push({ x: e.clientX, y: e.clientY, a: (2 * Math.PI * i) / COUNT, t });
      if (!raf) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("click", click);
    return () => {
      document.removeEventListener("click", click);
      removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas id="clickspark" ref={ref} aria-hidden="true" />;
}
