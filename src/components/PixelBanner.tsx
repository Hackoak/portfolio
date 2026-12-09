import { useEffect, useRef } from "react";
import { getBanner, setBannerOnScreen, useBannerDocked, watchBannerTargets, type BannerCard } from "../lib/banner";
import "./banner.css";

const CELL = 4; // CSS px per grid cell
const DOT = 2; // CSS px per dot, so each cell is a dot with a gap around it
const AUTO_MS = 60000; // one slow pass across the skyline
const SWAP_IN = 420;
const SWAP_OUT = 380;

/** 8x8 ordered-dither thresholds in (0,1), built rather than typed. */
const BAYER = (() => {
  let m = [[0]];
  for (let n = 1; n < 8; n *= 2) {
    const s = m.length;
    const next = Array.from({ length: s * 2 }, () => new Array(s * 2).fill(0));
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const v = m[y][x] * 4;
        next[y][x] = v;
        next[y][x + s] = v + 2;
        next[y + s][x] = v + 3;
        next[y + s][x + s] = v + 1;
      }
    m = next;
  }
  return Float32Array.from(m.flat(), (v) => (v + 0.5) / 64);
})();
const bay = (c: number, r: number) => BAYER[(r & 7) * 8 + (c & 7)];

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Layer = { val: Float32Array; tw: Float32Array; speed: number };
type Scene = { w: number; layers: Layer[]; stars: { x: number; y: number; ph: number; rate: number }[]; moon: { x: number; y: number; r: number } };

/**
 * A night skyline, generated from a seed: three rows of towers (far ones dim,
 * near ones bright) with lit windows, stars and a moon. `val` is -1 for empty,
 * 0 for a dark solid, and above 0 for a lit dot.
 */
function buildScene(cols: number, rows: number): Scene {
  const w = Math.ceil(cols * 2.4);
  const rand = rng(2026);
  const specs = [
    { speed: 0.45, gap: 0, minH: 0.28, maxH: 0.5, bw: [5, 10], b: 0.34 },
    { speed: 0.72, gap: 0, minH: 0.22, maxH: 0.46, bw: [6, 12], b: 0.6 },
    { speed: 1, gap: 4, minH: 0.12, maxH: 0.34, bw: [7, 15], b: 0.95 },
  ];
  const layers = specs.map((s) => {
    const val = new Float32Array(w * rows).fill(-1);
    const tw = new Float32Array(w * rows);
    const ground = rows - 3 - s.gap;
    let x = 0;
    while (x < w) {
      const bw = Math.round(s.bw[0] + rand() * (s.bw[1] - s.bw[0]));
      const bh = Math.round(rows * (s.minH + rand() * (s.maxH - s.minH)));
      const spire = rand() < 0.14 ? 3 + Math.floor(rand() * 5) : 0;
      for (let cx = x; cx < Math.min(w, x + bw); cx++) {
        const top = ground - bh;
        for (let y = top; y < ground + 3; y++) {
          const i = y * w + cx;
          const edge = cx === x || cx === x + bw - 1;
          let v = 0;
          if (y === top) v = s.b * 0.9;
          else if (edge) v = s.b * 0.5;
          else if (y > top + 1 && (cx - x) % 2 === 1 && (y - top) % 3 === 0 && rand() < 0.42) {
            v = s.b * (0.55 + rand() * 0.45);
            tw[i] = rand() < 0.2 ? 1 + rand() * 6 : 0;
          }
          val[i] = v;
        }
        if (spire && cx === x + (bw >> 1)) for (let y = top - spire; y < top; y++) val[y * w + cx] = s.b * 0.7;
      }
      x += bw + (rand() < 0.3 ? 1 : 0);
    }
    return { val, tw, speed: s.speed };
  });
  const stars = Array.from({ length: 70 }, () => ({ x: rand() * w, y: rand() * rows * 0.55, ph: rand() * 6.28, rate: 0.6 + rand() * 2.2 }));
  return { w, layers, stars, moon: { x: w * 0.68, y: rows * 0.26, r: Math.max(4, Math.round(rows * 0.09)) } };
}

type Cardmap = { a: Float32Array; color: string };

/** The card's title and line, drawn small and read back as a coverage map, one value per cell. */
function buildCard(card: BannerCard, cols: number, rows: number): Cardmap {
  const cv = document.createElement("canvas");
  cv.width = cols;
  cv.height = rows;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#000";
  g.textBaseline = "alphabetic";
  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  let size = Math.round(rows * 0.36);
  g.font = `700 ${size}px ${family}`;
  while (g.measureText(card.title).width > cols * 0.84 && size > 8) {
    size -= 1;
    g.font = `700 ${size}px ${family}`;
  }
  const subSize = Math.max(7, Math.round(rows * 0.12));
  const block = size + (card.sub ? subSize + 6 : 0);
  const top = (rows - block) / 2;
  g.fillText(card.title, (cols - g.measureText(card.title).width) / 2, top + size * 0.82);
  if (card.sub) {
    g.font = `500 ${subSize}px ${family}`;
    g.fillText(card.sub, (cols - g.measureText(card.sub).width) / 2, top + size + 6 + subSize * 0.8);
  }
  const d = g.getImageData(0, 0, cols, rows).data;
  const a = new Float32Array(cols * rows);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
  return { a, color: card.color || "#52525b" };
}

type Spark = { x: number; y: number; vx: number; vy: number; life: number; col: string };

/**
 * The top banner: a dot-matrix night skyline that drifts on its own, follows
 * the pointer when it is over it, and bursts into pixel fireworks on a click.
 * Hovering a row marked `data-banner` dissolves it, dot by dot, into that row's
 * title card; leaving dissolves it back. The loop stops whenever nothing moves
 * (off screen, tab hidden, or a card fully showing) and never runs under
 * reduced motion, which gets one still frame.
 */
export function PixelBanner({ dock = false }: { dock?: boolean }) {
  const docked = useBannerDocked();
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = wrap.current!;
    const canvas = cv.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let cols = 0, rows = 0, dpr = 1, pitch = 4, dot = 2;
    let scene: Scene | null = null;
    let cardmap: Cardmap | null = null;
    let cardKey = "";
    let mix = 0;
    let progress = 0.32;
    let dir = 1;
    let target: number | null = null;
    let sparks: Spark[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;

    const layout = () => {
      const r = box.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cell = dock ? 3 : CELL;
      pitch = cell * dpr;
      dot = (dock ? 2 : DOT) * dpr;
      cols = Math.floor(r.width / cell);
      rows = Math.floor(r.height / cell);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      scene = buildScene(cols, rows);
      cardKey = "";
      return true;
    };

    const card = () => getBanner();
    const wantsMix = () => (card() ? 1 : 0);
    const settled = () => Math.abs(mix - wantsMix()) < 0.001;
    const idle = () => (settled() && mix === 1 && !sparks.length) || (dock && settled() && mix === 0) || reduce.matches || !visible || document.hidden;

    const spark = (c: number, r: number) => {
      const pal = ["#ffd678", "#ff78aa", "#96dcff", "#ffffff", "#96ffaa", "#ff965a"];
      const col = pal[Math.floor(Math.random() * pal.length)];
      for (let i = 0; i < 44; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 8 + Math.random() * 16;
        sparks.push({ x: c, y: r, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.85, life: 0.6 + Math.random() * 0.8, col: i % 3 ? col : "#fff" });
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const sc = scene;
      if (!sc) return;
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      const t = now / 1000;

      /* the card dissolves in or out */
      const goal = wantsMix();
      if (reduce.matches) mix = goal;
      else mix += Math.sign(goal - mix) * Math.min(Math.abs(goal - mix), dt / (goal ? SWAP_IN : SWAP_OUT));
      const c0 = card();
      if (c0 && c0.key !== cardKey) {
        cardKey = c0.key;
        cardmap = buildCard(c0, cols, rows);
      }

      /* the pan: slow ping-pong, or eased toward the pointer */
      if (mix < 1 && !reduce.matches) {
        if (target !== null) progress += (target - progress) * (1 - Math.exp(-dt / 200));
        else {
          progress += (dir * dt) / AUTO_MS;
          if (progress >= 1 || progress <= 0) {
            progress = Math.max(0, Math.min(1, progress));
            dir = -dir;
          }
        }
      }

      ctx.fillStyle = "#141414";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const put = (c: number, r: number, a: number, col: string) => {
        ctx.globalAlpha = a;
        ctx.fillStyle = col;
        ctx.fillRect(c * pitch + (pitch - dot) / 2, r * pitch + (pitch - dot) / 2, dot, dot);
      };

      const cm = mix > 0 ? cardmap : null;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          /* which source shows in this cell: the dissolve sweeps left to right through a dither */
          const th = bay(c, r) * 0.55 + (c / cols) * 0.45;
          if (cm && mix * 1.02 > th) {
            const a = cm.a[r * cols + c];
            if (a > 0.5) put(c, r, 1, "#fff");
            else if (0.55 * (1 - r / rows) + 0.12 > bay(c, r)) put(c, r, 0.9, cm.color);
            continue;
          }
          if (mix >= 1) continue;
          let drawn = false;
          for (let li = sc.layers.length - 1; li >= 0 && !drawn; li--) {
            const L = sc.layers[li];
            const sx = c + Math.round(progress * (sc.w - cols) * L.speed);
            const i = r * sc.w + sx;
            const v = L.val[i];
            if (v < 0) continue;
            drawn = true;
            if (v > 0) {
              const f = L.tw[i] ? 0.7 + 0.3 * Math.sin(t * L.tw[i] + sx) : 1;
              put(c, r, 0.2 + 0.8 * v * f, "#f4f4f0");
            }
          }
          if (drawn) continue;
          /* sky: a faint horizon glow, dithered */
          const glow = Math.pow(r / rows, 2.4) * 0.32;
          if (glow > bay(c, r)) put(c, r, 0.35, "#b8c4ff");
        }
      }

      /* stars and the moon sit in the sky layer, so they are drawn under the cards only by the mask above */
      if (mix < 1) {
        for (const s of sc.stars) {
          const sx = Math.round(s.x - progress * (sc.w - cols) * 0.12);
          const c = ((sx % sc.w) + sc.w) % sc.w;
          if (c >= cols) continue;
          const r = Math.round(s.y);
          if (mix * 1.02 > bay(c, r) * 0.55 + (c / cols) * 0.45) continue;
          const tw = Math.sin(t * s.rate + s.ph);
          if (tw > -0.2 && sc.layers.every((L) => L.val[r * sc.w + c + Math.round(progress * (sc.w - cols) * L.speed)] < 0)) put(c, r, 0.4 + 0.5 * tw, "#fffffa");
        }
        const m = sc.moon;
        const mc = m.x - progress * (sc.w - cols) * 0.2;
        for (let dy = -m.r; dy <= m.r; dy++)
          for (let dx = -m.r; dx <= m.r; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > m.r) continue;
            const lit = 0.85 - (dx + dy * 0.4 + m.r) / (m.r * 4);
            const c = Math.round(mc + dx), r = Math.round(m.y + dy);
            if (c < 0 || c >= cols || r < 0 || r >= rows || mix * 1.02 > bay(c, r) * 0.55 + (c / cols) * 0.45) continue;
            if (lit > bay(c, r)) put(c, r, 0.95, "#fff8e0");
          }
      }

      /* cars along the bottom row, in screen space */
      if (mix < 1) {
        for (let k = 0; k < 7; k++) {
          const lane = k % 2 ? rows - 2 : rows - 1;
          const spd = (k % 2 ? 9 : -12) * (0.7 + (k % 3) * 0.25);
          const c = Math.floor((((k * 37 + t * spd) % (cols + 8)) + cols + 8) % (cols + 8)) - 4;
          if (mix * 1.02 > bay(c, lane) * 0.55 + (c / Math.max(1, cols)) * 0.45) continue;
          put(c, lane, 0.95, k % 2 ? "#fff" : "#ff8a6a");
          put(c + (k % 2 ? 1 : -1), lane, 0.55, k % 2 ? "#fff" : "#ff8a6a");
        }
      }

      /* fireworks */
      if (sparks.length) {
        const s = dt / 1000;
        sparks = sparks.filter((p) => (p.life -= s) > 0);
        for (const p of sparks) {
          p.vy += 18 * s;
          p.vx *= 0.985;
          p.x += p.vx * s;
          p.y += p.vy * s;
          const c = Math.round(p.x), r = Math.round(p.y);
          if (c >= 0 && c < cols && r >= 0 && r < rows) put(c, r, Math.min(1, p.life * 1.6), p.col);
        }
      }
      ctx.globalAlpha = 1;

      if (!idle()) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const kick = () => {
      if (!raf && !document.hidden && visible) raf = requestAnimationFrame(frame);
    };

    if (!layout()) return;
    frame(performance.now());
    if (!idle()) kick();

    const ro = new ResizeObserver(() => {
      if (layout()) {
        last = 0;
        frame(performance.now());
        kick();
      }
    });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!dock) setBannerOnScreen(visible);
      if (visible) kick();
    });
    io.observe(box);

    const toCell = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, c: Math.floor(((e.clientX - r.left) / r.width) * cols), r: Math.floor(((e.clientY - r.top) / r.height) * rows) };
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduce.matches) return;
      target = Math.max(0, Math.min(1, (toCell(e).x - 0.15) / 0.7));
      kick();
    };
    const out = () => {
      target = null;
    };
    const click = (e: PointerEvent) => {
      if (reduce.matches || card()) return;
      const p = toCell(e);
      spark(p.c, p.r);
      kick();
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", out);
    box.addEventListener("pointerdown", click);
    const vis = () => !document.hidden && kick();
    document.addEventListener("visibilitychange", vis);
    const unwatch = dock ? () => {} : watchBannerTargets();
    const unsub = (() => {
      const f = () => kick();
      document.addEventListener("banner:change", f);
      return () => document.removeEventListener("banner:change", f);
    })();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", out);
      box.removeEventListener("pointerdown", click);
      document.removeEventListener("visibilitychange", vis);
      unwatch();
      unsub();
    };
  }, [dock]);

  return (
    <div ref={wrap} className={dock ? "pixelbanner pixelbanner-dock" : "pixelbanner reveal"} data-show={dock ? String(docked) : undefined} aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}
