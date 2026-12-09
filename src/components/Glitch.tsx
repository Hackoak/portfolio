import { useEffect, useRef, useState } from "react";
import "./glitch.css";

/**
 * A word that now and then slips like a badly registered comic print: the ink
 * splits into cyan, magenta and yellow plates that drift apart, or the word
 * shatters into flat-coloured shards that jolt and settle again. It runs at 24
 * frames a second in short bursts (a flick, a stutter, or a held break), a
 * second or two apart, only while on screen, and not at all with reduced motion.
 * The real text is always there for readers; the layers are decoration.
 */

type Pt = [number, number];
type Shard = { points: Pt[]; cx: number; cy: number; dx: number; dy: number; turn: number; color: number; streak: number };
type Look = {
  key: boolean;
  plates: Record<"c" | "m" | "y", Pt> | null;
  shards: Shard[] | null;
  copies: { dx: number; dy: number; color: number }[];
};

const FPS = 24;
const FLAT = ["violet", "magenta", "green", "gold"] as const;
const LIGHT_INK = [true, true, false, false]; // text colour on each slab

/** Small seeded generator, so a seed always gives the same break. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (r: () => number, lo: number, hi: number) => lo + (hi - lo) * r();
const int = (r: () => number, lo: number, hi: number) => Math.floor(between(r, lo, hi + 1));
const sign = (r: () => number) => (r() < 0.5 ? -1 : 1);

const area = (p: Pt[]) => Math.abs(p.reduce((s, [x0, y0], i) => { const [x1, y1] = p[(i + 1) % p.length]; return s + x0 * y1 - x1 * y0; }, 0)) / 2;
const centroid = (p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];

/** Cut a polygon in two along the line a→b. */
function split(poly: Pt[], a: Pt, b: Pt): [Pt[], Pt[]] {
  const side = (p: Pt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const left: Pt[] = [], right: Pt[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const sp = side(p), sq = side(q);
    if (sp >= 0) left.push(p);
    if (sp <= 0) right.push(p);
    if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) {
      const t = sp / (sp - sq);
      const c: Pt = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      left.push(c);
      right.push(c);
    }
  });
  return [left, right];
}

const edge = (e: number, t: number): Pt => (e === 0 ? [t * 100, 0] : e === 1 ? [100, t * 100] : e === 2 ? [t * 100, 100] : [0, t * 100]);

function shatter(r: () => number): Shard[] {
  let pieces: Pt[][] = [[[0, 0], [100, 0], [100, 100], [0, 100]]];
  const cuts = int(r, 2, 3);
  for (let k = 0; k < 8 && (k < cuts || pieces.length < 3); k++) {
    const from = int(r, 0, 3);
    const to = (from + int(r, 1, 3)) % 4;
    const a = edge(from, between(r, 0.1, 0.9));
    const b = edge(to, between(r, 0.1, 0.9));
    const next: Pt[][] = [];
    for (const piece of pieces) {
      const [l, rt] = split(piece, a, b);
      const whole = l.length >= 3 && rt.length >= 3 && area(l) >= 900 && area(rt) >= 900;
      if (!whole || next.length + 2 > 8) next.push(piece);
      else next.push(l, rt);
    }
    pieces = next;
  }
  return pieces.map((points) => {
    const [cx, cy] = centroid(points);
    const pushX = ((cx - 50) / 50) * between(r, 0.08, 0.3);
    const pushY = ((cy - 50) / 50) * between(r, 0.05, 0.2);
    return { points, cx, cy, dx: pushX, dy: pushY, turn: sign(r) * between(r, 2, 13), color: int(r, 0, 3), streak: r() < 0.35 ? (Math.atan2(pushY, pushX) * 180) / Math.PI : -1 };
  });
}

function platesAround(r: () => number, reach: number): Record<"c" | "m" | "y", Pt> {
  const angle = r() * Math.PI * 2;
  const at = (k: number): Pt => {
    const t = angle + (k * Math.PI * 2) / 3;
    const x = Math.cos(t), y = Math.sin(t) * 0.55;
    const len = Math.hypot(x, y);
    return [(x / len) * reach, (y / len) * reach];
  };
  return { c: at(0), m: at(1), y: at(2) };
}

const copies = (r: () => number, n: number) => Array.from({ length: n }, () => ({ dx: sign(r) * between(r, 0.1, 0.35), dy: (r() - 0.5) * 0.24, color: int(r, 0, 3) }));

function look(r: () => number, last: boolean): Look {
  if (last) return { key: true, plates: platesAround(r, 0.05), shards: null, copies: [] };
  const roll = r();
  if (roll < 0.4) return { key: false, plates: null, shards: shatter(r), copies: r() < 0.5 ? copies(r, 1) : [] };
  if (roll < 0.7) return { key: false, plates: platesAround(r, between(r, 0.15, 0.4)), shards: null, copies: copies(r, int(r, 1, 2)) };
  return { key: true, plates: platesAround(r, between(r, 0.15, 0.3)), shards: null, copies: r() < 0.5 ? copies(r, 1) : [] };
}

/** One burst: a list of [ticks to hold, look]. */
function burst(r: () => number): [number, Look][] {
  const roll = r();
  const kind = roll < 0.25 ? "stuck" : roll < 0.55 ? "medium" : "flick";
  const [lo, hi] = kind === "stuck" ? [8, 14] : kind === "medium" ? [4, 6] : [1, 3];
  const out: [number, Look][] = [];
  const first = look(r, false);
  for (let left = int(r, lo, hi), f = 0; left > 0; f++) {
    const hold = Math.min(left, kind === "stuck" ? 2 : int(r, 1, 3));
    const settle = kind === "medium" && left - hold <= 0 && out.length > 0;
    out.push([hold, kind === "stuck" ? first : look(r, settle)]);
    left -= hold;
  }
  return out;
}

export function Glitch({ text, seed = 2026 }: { text: string; seed?: number }) {
  const [now, setNow] = useState<Look | null>(null);
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = rng(seed);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (root.current) io.observe(root.current);

    let tick = 0;
    let nextAt = Math.round(0.6 * FPS);
    let queue: [number, Look][] = [];
    let hold = 0;
    const id = window.setInterval(() => {
      if (!visible || document.hidden) return;
      tick++;
      if (hold > 0) {
        hold--;
        if (hold === 0 && queue.length === 0) setNow(null);
        if (hold > 0) return;
      }
      if (queue.length) {
        const [ticks, l] = queue.shift()!;
        hold = ticks;
        setNow(l);
        if (!queue.length) nextAt = tick + ticks + int(r, FPS, Math.round(2.5 * FPS));
        return;
      }
      if (tick >= nextAt) {
        queue = burst(r);
        const [ticks, l] = queue.shift()!;
        hold = ticks;
        setNow(l);
        if (!queue.length) nextAt = tick + ticks + int(r, FPS, Math.round(2.5 * FPS));
      }
    }, 1000 / FPS);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [seed]);

  const em = (v: number) => `${v.toFixed(3)}em`;
  return (
    <span ref={root} className="vt-word" data-hide={now && !now.key ? "true" : undefined}>
      {text}
      {now && (
        <span className="vt-glitch" aria-hidden="true">
          {now.key && <span className="vt-key-ink">{text}</span>}
          {now.copies.map((c, i) => (
            <span key={`c${i}`} className="vt-copy" style={{ color: `var(--vt-${FLAT[c.color]})`, transform: `translate(${em(c.dx)},${em(c.dy)})` }}>{text}</span>
          ))}
          {now.plates &&
            (["c", "m", "y"] as const).map((p) => (
              <span key={p} className="vt-plate" data-plate={p} style={{ transform: `translate(${em(now.plates![p][0])},${em(now.plates![p][1])})` }}>{text}</span>
            ))}
          {now.shards?.map((s, i) => (
            <span
              key={`s${i}`}
              className="vt-shard"
              style={{
                clipPath: `polygon(${s.points.map(([x, y]) => `${((x + 15) / 130) * 100}% ${((y + 30) / 160) * 100}%`).join(",")})`,
                backgroundColor: `var(--vt-${FLAT[s.color]})`,
                transform: `translate(${em(s.dx)},${em(s.dy)}) rotate(${s.turn}deg)`,
                transformOrigin: `${((s.cx + 15) / 130) * 100}% ${((s.cy + 30) / 160) * 100}%`,
                ...(s.streak >= 0 ? { backgroundImage: `repeating-linear-gradient(${s.streak}deg, transparent 0 0.05em, rgba(0,0,0,.28) 0.05em 0.085em)` } : {}),
              }}
            >
              <span className="vt-shard-text" style={{ color: LIGHT_INK[s.color] ? "#fff" : "#111" }}>{text}</span>
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
