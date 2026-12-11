import { useEffect, useRef, useState } from "react";
import "./halftone.css";

type Kind = "light" | "dark";
type Dot = { x: number; y: number; tone: number };
type Grid = { cell: number; dots: Dot[]; ink: string };

const INK: Record<Kind, string> = {
  light: "oklch(0.145 0 0)",
  dark: "oklch(0.985 0 0)",
};
const CROSSFADE_MS = 550;
const POINTER_RANGE = 150;

const isDark = () => document.documentElement.dataset.theme === "dark";
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * A photo redrawn as a halftone dot field, after cali.so's portrait: each dot's
 * size is the photo's brightness there, contrast-stretched between its own 5th
 * and 95th percentiles so a flat photo still reads. The photo's backdrop colour
 * (its dominant border colour) is keyed out, so dots only form on the subject
 * and the portrait dissolves into the page whichever colour sits behind it.
 * Near a fine pointer the dots swell and part slightly, following the cursor
 * with a soft lag. Flipping the theme crossfades between the two ink colours
 * over half a second.
 *
 * Two photos may be given, one per theme; with only one, it is used for both
 * (the light theme inverts it, the dark theme draws its darks as light dots).
 * If the photo cannot be read as pixels (a cross-origin file without CORS
 * headers), the plain photo shows instead.
 */
export function HalftonePortrait({
  light,
  dark,
  cell = 3,
  alt,
}: {
  /** Photo path (in public/) or URL, drawn for the light theme. */
  light: string;
  /** Photo for the dark theme; falls back to `light`. */
  dark?: string;
  /** Dot grid cell in CSS px, 2 to 6. Small portraits draw finer. */
  cell?: number;
  alt: string;
}) {
  const wrap = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = wrap.current;
    const cv = canvas.current;
    if (!box || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cellBase = clamp(Math.round(cell) || 3, 2, 6);
    const sources: Record<Kind, string> = {
      light,
      dark: dark && dark.trim() ? dark : light,
    };

    let cssW = 0;
    let cssH = 0;
    let kind: Kind = isDark() ? "dark" : "light";
    const images: Partial<Record<Kind, HTMLImageElement>> = {};
    const grids: Partial<Record<Kind, Grid>> = {};
    let fade: { from: Kind; to: Kind; start: number } | null = null;
    let raf = 0;
    let running = false;
    let inside = false;
    const follower = { x: -10000, y: -10000 };
    const target = { x: -10000, y: -10000 };

    const cellFor = (k: Kind) =>
      k === "light" && cssW > 0 && cssW < 200 ? Math.min(2, cellBase) : cellBase;

    /* One dot per cell: sample the photo down to the grid, stretch its
       brightness range, then turn darkness (light theme) or brightness (dark
       theme) into dot weight. Cells matching the photo's backdrop colour —
       the dominant colour among its border cells — are keyed out, so a white
       studio backdrop or a coloured one alike leaves the page empty and only
       the subject carries dots. The weight also fades out at the frame's
       edges so the portrait dissolves into the page, not a hard square. */
    const buildGrid = (k: Kind): Grid | null => {
      const img = images[k];
      if (!img || !cssW || !cssH) return null;
      const step = cellFor(k);
      const cols = Math.max(1, Math.round(cssW / step));
      const rows = Math.max(1, Math.round(cssH / step));
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true });
      if (!sctx) return null;
      const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      sctx.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
      let data: Uint8ClampedArray;
      try {
        data = sctx.getImageData(0, 0, cols, rows).data;
      } catch {
        return null; // pixels unreadable (cross-origin without CORS)
      }
      const lum = new Float32Array(cols * rows);
      for (let i = 0; i < lum.length; i++) {
        const j = i * 4;
        lum[i] = (0.2126 * data[j] + 0.7152 * data[j + 1] + 0.0722 * data[j + 2]) / 255;
      }
      const sorted = Float32Array.from(lum).sort();
      const black = sorted[Math.floor(0.05 * sorted.length)];
      const range = Math.max(0.05, sorted[Math.floor(0.95 * sorted.length)] - black);

      /* The backdrop colour: the most common (coarsely quantized) colour among
         the outermost ring of cells, averaged back to full precision. A studio
         portrait's ring is mostly backdrop, so this finds it whatever its hue. */
      const bins = new Map<number, { n: number; r: number; g: number; b: number }>();
      const tally = (i: number) => {
        const j = i * 4;
        const r = data[j] >> 3;
        const g = data[j + 1] >> 3;
        const b = data[j + 2] >> 3;
        const key = (r << 10) | (g << 5) | b;
        const bin = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
        bin.n += 1;
        bin.r += data[j];
        bin.g += data[j + 1];
        bin.b += data[j + 2];
        bins.set(key, bin);
      };
      for (let col = 0; col < cols; col++) {
        tally(col);
        tally((rows - 1) * cols + col);
      }
      for (let row = 1; row < rows - 1; row++) {
        tally(row * cols);
        tally(row * cols + cols - 1);
      }
      let bg: [number, number, number] = [255, 255, 255];
      let best = -1;
      for (const bin of bins.values()) {
        if (bin.n > best) {
          best = bin.n;
          bg = [bin.r / bin.n, bin.g / bin.n, bin.b / bin.n];
        }
      }

      const dots: Dot[] = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const idx = row * cols + col;
          const s = clamp((lum[idx] - black) / range, 0, 1);
          const tone = k === "light" ? (s > 0.93 ? 0 : Math.pow(1 - s, 0.95)) : s;
          if (tone < 0.06) continue;
          const j = idx * 4;
          const dr = (data[j] - bg[0]) / 255;
          const dg = (data[j + 1] - bg[1]) / 255;
          const db = (data[j + 2] - bg[2]) / 255;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          const t = clamp((dist - 0.04) / 0.16, 0, 1);
          const suppress = t * t * (3 - 2 * t);
          if (suppress <= 0.001) continue;
          const x = (col + 0.5) * step;
          const y = (row + 0.5) * step;
          const fx = Math.min(1, Math.min(x, cssW - x) / ((k === "light" ? 0.07 : 0.1) * cssW));
          const fy =
            k === "light"
              ? Math.min(1, (cssH - y) / (0.18 * cssH))
              : Math.min(1, Math.min(y, cssH - y) / (0.1 * cssH));
          const weight = tone * suppress * Math.min(fx, fy);
          if (weight > 0.001) dots.push({ x, y, tone: weight });
        }
      }
      return { cell: step, dots, ink: INK[k] };
    };

    const drawGrid = (grid: Grid, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grid.ink;
      const near = inside || follower.x > -1000;
      for (const d of grid.dots) {
        let r = d.tone * 0.52 * grid.cell;
        let x = d.x;
        let y = d.y;
        if (near) {
          const dx = d.x - follower.x;
          const dy = d.y - follower.y;
          const dist = Math.hypot(dx, dy);
          if (dist < POINTER_RANGE && dist > 0.001) {
            const f = 1 - dist / POINTER_RANGE;
            const s = f * f * (3 - 2 * f);
            r *= 1 + 0.08 * s;
            x += (dx / dist) * 3 * s;
            y += (dy / dist) * 3 * s;
          }
        }
        if (r < 0.3) continue;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      let drew = false;
      if (fade) {
        const t = clamp((now - fade.start) / CROSSFADE_MS, 0, 1);
        const e = t * t * (3 - 2 * t);
        const from = grids[fade.from];
        const to = grids[fade.to];
        if (from) {
          drawGrid(from, 1 - e);
          drew = true;
        }
        if (to) {
          drawGrid(to, e);
          drew = true;
        }
        if (t >= 1) fade = null;
      } else {
        const grid = grids[kind] ?? grids.light ?? grids.dark;
        if (grid) {
          drawGrid(grid, 1);
          drew = true;
        }
      }
      if (drew) setReady(true);
    };

    /* One loop for everything that moves: the pointer settling, the theme
       crossfade. It starts on demand and stops when nothing is in motion. */
    const tick = (now: number) => {
      follower.x += 0.16 * (target.x - follower.x);
      follower.y += 0.16 * (target.y - follower.y);
      frame(now);
      const settling = Math.hypot(target.x - follower.x, target.y - follower.y) > 0.5;
      if (inside || fade || settling) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const load = (k: Kind, src: string) => {
      const attempt = (cors: boolean) => {
        const img = new Image();
        if (cors) img.crossOrigin = "anonymous";
        img.onload = () => {
          images[k] = img;
          const grid = buildGrid(k);
          if (grid) {
            grids[k] = grid;
            kick();
          } else if (!grids.light && !grids.dark) {
            setFailed(true);
          }
        };
        img.onerror = () => {
          if (cors) attempt(false);
          else if (!grids.light && !grids.dark) setFailed(true);
        };
        img.src = src;
      };
      attempt(true);
    };

    const resize = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h || (w === cssW && h === cssH)) return;
      cssW = w;
      cssH = h;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      (Object.keys(images) as Kind[]).forEach((k) => {
        const grid = buildGrid(k);
        if (grid) grids[k] = grid;
      });
      kick();
    };

    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      inside = true;
      kick();
    };
    const onLeave = () => {
      inside = false;
      target.x = -10000;
      target.y = -10000;
      kick();
    };

    resize();
    load("light", sources.light);
    if (sources.dark !== sources.light) load("dark", sources.dark);
    else {
      images.dark = images.light;
    }

    const ro = new ResizeObserver(resize);
    ro.observe(box);

    const mo = new MutationObserver(() => {
      const next: Kind = isDark() ? "dark" : "light";
      if (next === kind) return;
      const prev = kind;
      kind = next;
      if (!images[kind] && images.light) images[kind] = images.light;
      if (!grids[kind]) {
        const grid = buildGrid(kind);
        if (grid) grids[kind] = grid;
      }
      if (reduce.matches) {
        fade = null;
        kick();
      } else {
        fade = { from: prev, to: next, start: performance.now() };
        kick();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const pointerOn = finePointer && !reduce.matches;
    if (pointerOn) {
      box.addEventListener("pointermove", onMove);
      box.addEventListener("pointerleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      if (pointerOn) {
        box.removeEventListener("pointermove", onMove);
        box.removeEventListener("pointerleave", onLeave);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [light, dark, cell]);

  if (failed) {
    return (
      <span className="halftone-portrait">
        <img className="halftone-fallback" src={dark && dark.trim() ? dark : light} alt={alt} />
      </span>
    );
  }

  return (
    <span ref={wrap} className="halftone-portrait" data-ready={ready || undefined}>
      <canvas ref={canvas} className="halftone-canvas" role="img" aria-label={alt} />
    </span>
  );
}
