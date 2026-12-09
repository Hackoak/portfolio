import { useEffect, useRef } from "react";
import { site } from "../site.config";
import { landMask } from "../lib/landMask";
import "./quote.css";

const PX = 2; // CSS px per pixel of the globe
const STEP_MS = 80; // the globe redraws about twelve times a second
const DEG_PER_S = 4; // slow spin
const TILT = 0.38; // radians the north pole leans toward the viewer

const BAYER = (() => {
  const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  return m.map((v) => (v + 0.5) / 16);
})();

type RGB = [number, number, number];
const PALETTE: Record<"light" | "dark", { ocean: RGB; deep: RGB; land: RGB; shade: RGB }> = {
  light: { ocean: [170, 192, 242], deep: [112, 140, 214], land: [128, 196, 170], shade: [78, 150, 128] },
  dark: { ocean: [52, 78, 138], deep: [30, 46, 92], land: [58, 122, 104], shade: [36, 78, 66] },
};

/**
 * A closing quote over a slowly turning pixel Earth rising from the bottom of
 * the page, with a small satellite orbiting it. The land comes from the same
 * public-domain mask the footer map uses. It redraws about twelve times a
 * second, only while on screen, and shows a still frame under reduced motion.
 */
export function QuoteGlobe() {
  const q = site.quote;
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const scene = box.current;
    const canvas = cv.current;
    const ctx = canvas?.getContext("2d");
    if (!q || !scene || !canvas || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, R = 0, cx = 0, cy = 0, img: ImageData | null = null;
    let t = 0, raf = 0, last = 0, onScreen = false;

    const size = () => {
      const r = scene.getBoundingClientRect();
      w = Math.round(r.width / PX);
      h = Math.round(r.height / PX);
      if (!w || !h) return;
      canvas.width = w;
      canvas.height = h;
      R = w * 0.62;
      cx = w / 2;
      cy = R + 10; // only the top of the planet shows, as a dome rising from the page edge
      img = ctx.createImageData(w, h);
      draw();
    };

    const isDark = () => document.documentElement.dataset.theme === "dark";

    const draw = () => {
      if (!img) return;
      const pal = PALETTE[isDark() ? "dark" : "light"];
      const d = img.data;
      const rot = (t / 1000) * DEG_PER_S * (Math.PI / 180);
      const sinT = Math.sin(TILT), cosT = Math.cos(TILT);
      d.fill(0);
      const y0 = Math.max(0, Math.floor(cy - R));
      const rowsOut = h;
      for (let y = y0; y < rowsOut; y++) {
        const dy = (y - cy) / R;
        for (let x = 0; x < w; x++) {
          const dx = (x - cx) / R;
          const r2 = dx * dx + dy * dy;
          if (r2 > 1) continue;
          const z = Math.sqrt(1 - r2);
          const yy = dy * cosT - z * sinT;
          const zz = dy * sinT + z * cosT;
          const lat = Math.asin(-yy) * (180 / Math.PI);
          const lon = (Math.atan2(dx, zz) + rot) * (180 / Math.PI);
          const col = Math.floor((((lon + 180) % 360) + 360) % 360 / 360 * landMask.cols) % landMask.cols;
          const row = Math.floor(((landMask.north - lat) / (landMask.north - landMask.south)) * landMask.rows);
          const land = row >= 0 && row < landMask.rows && landMask.cells[row][col] === "1";
          /* light from the upper left; the limb falls into shade */
          const lit = 0.35 + 0.65 * Math.max(0, z * 0.8 - dx * 0.25 - dy * 0.3);
          const dark = lit < BAYER[(y & 3) * 4 + (x & 3)] * 0.95 + 0.1;
          const c = land ? (dark ? pal.shade : pal.land) : dark ? pal.deep : pal.ocean;
          const i = (y * w + x) * 4;
          d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      /* the satellite: a small body with two panels, in front of the planet or above its edge */
      const phase = (t / 1000) * 0.35 - 0.8;
      const across = Math.sin(phase), depth = Math.cos(phase);
      const sx = Math.round(cx + across * Math.min(w, R * 1.4) * 0.34);
      const sy = Math.round(h * (0.27 + 0.09 * across - 0.15 * depth));
      const horizon = cy - Math.sqrt(Math.max(0, R * R - (sx - cx) ** 2));
      if (depth >= 0 || sy < horizon - 3) {
        const ink = isDark() ? "#f4f4f0" : "#1c1c1c";
        ctx.fillStyle = ink;
        ctx.fillRect(sx - 2, sy - 1, 5, 3); // body
        ctx.fillRect(sx - 8, sy, 5, 1); // left panel
        ctx.fillRect(sx + 4, sy, 5, 1); // right panel
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(sx - 8, sy - 1, 5, 1);
        ctx.fillRect(sx + 4, sy - 1, 5, 1);
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < STEP_MS) return;
      t += Math.min(100, last ? now - last : STEP_MS);
      last = now;
      draw();
    };
    const sync = () => {
      const run = onScreen && !document.hidden && !reduce.matches;
      if (run && !raf) raf = requestAnimationFrame(tick);
      if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(scene);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    }, { rootMargin: "200px" });
    io.observe(scene);
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, [q]);

  if (!q) return null;
  return (
    <section className="quote" aria-label="Closing quote">
      <div className="col">
        <blockquote>
          <p className="quote-text">&ldquo;{q.text}&rdquo;</p>
          <footer className="quote-by">{q.by}</footer>
        </blockquote>
        <div ref={box} className="quote-scene" aria-hidden="true">
          <canvas ref={cv} />
        </div>
      </div>
    </section>
  );
}
