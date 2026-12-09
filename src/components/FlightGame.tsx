import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "../site.config";
import { playClick, playHover } from "../lib/feedback";
import "./game.css";

const W = 320; // the playfield, in CSS px
const H = 200;
const BEST_KEY = "hari.flight.best";
const CELL = 4; // towers are drawn as a grid of dots, like the banner
const GAP = 86; // the opening between a tower pair
const PLANE_X = 64;
const GRAVITY = 0.22;
const MAX_FALL = 5;
const CLIMB = -3.9;

type Tower = { x: number; gapY: number; passed: boolean };
type State = { mode: "ready" | "play" | "over"; y: number; vy: number; towers: Tower[]; score: number; best: number; t: number };

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

/** A column of dots from y0 to y1 (a tower), brighter along its edge and with a few lit windows. */
function tower(ctx: CanvasRenderingContext2D, x: number, y0: number, y1: number, ink: string, lit: string) {
  const cols = 9;
  const top = Math.floor(y0 / CELL) * CELL;
  for (let c = 0; c < cols; c++) {
    for (let y = top; y < y1; y += CELL) {
      const edge = c === 0 || c === cols - 1 || y < y0 + CELL || y > y1 - CELL * 2;
      const win = c % 2 === 1 && (y / CELL) % 3 === 0 && (Math.floor(x) + c + y) % 5 !== 0;
      ctx.fillStyle = win ? lit : ink;
      ctx.globalAlpha = edge ? 0.9 : win ? 0.95 : 0.34;
      ctx.fillRect(Math.round(x + c * CELL), y, 2, 2);
    }
  }
  ctx.globalAlpha = 1;
}

/** The little plane, nose to the right, tilting with its climb. */
function plane(ctx: CanvasRenderingContext2D, x: number, y: number, tilt: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(2, -2.4);
  ctx.lineTo(-3, -8);
  ctx.lineTo(-5, -8);
  ctx.lineTo(-2.5, -2);
  ctx.lineTo(-8, -1.8);
  ctx.lineTo(-10, -4.6);
  ctx.lineTo(-11.6, -4.6);
  ctx.lineTo(-10.4, 0);
  ctx.lineTo(-11.6, 4.6);
  ctx.lineTo(-10, 4.6);
  ctx.lineTo(-8, 1.8);
  ctx.lineTo(-2.5, 2);
  ctx.lineTo(-5, 8);
  ctx.lineTo(-3, 8);
  ctx.lineTo(2, 2.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * A one-button flight game that opens from the header: the plane falls, a tap
 * or the space bar lifts it, and the gaps between towers shrink the speed
 * limit as you go. Best score is kept in this browser. It draws in the site's
 * own dot-matrix style and follows the light and dark themes.
 */
export function FlightGame() {
  const [open, setOpen] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const s = useRef<State>({ mode: "ready", y: H / 2, vy: 0, towers: [], score: 0, best: 0, t: 0 });

  const reset = useCallback(() => {
    Object.assign(s.current, { mode: "ready", y: H / 2, vy: 0, towers: [], score: 0, t: 0 });
  }, []);
  const climb = useCallback(() => {
    const g = s.current;
    if (g.mode === "over") return reset();
    g.mode = "play";
    g.vy = CLIMB;
  }, [reset]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.code === "Space" || e.key === "ArrowUp") {
        e.preventDefault();
        climb();
      }
    };
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, [open, climb]);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!open || !cv || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    reset();
    s.current.best = readBest();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = () => {
      const g = s.current;
      g.t += 1;
      if (g.mode === "play") {
        g.vy = Math.min(g.vy + GRAVITY, MAX_FALL);
        g.y += g.vy;
        const speed = 1.9 + Math.min(1.4, g.score * 0.05);
        const last = g.towers[g.towers.length - 1];
        if (!last || last.x < W - 150) g.towers.push({ x: W + 10, gapY: 50 + Math.random() * (H - 100), passed: false });
        for (const t of g.towers) {
          t.x -= speed;
          if (!t.passed && t.x + 36 < PLANE_X) {
            t.passed = true;
            g.score += 1;
            playHover();
          }
          const overlap = PLANE_X + 9 > t.x && PLANE_X - 9 < t.x + 36;
          if (overlap && (g.y - 7 < t.gapY - GAP / 2 || g.y + 7 > t.gapY + GAP / 2)) g.mode = "over";
        }
        g.towers = g.towers.filter((t) => t.x > -50);
        if (g.y > H - 8 || g.y < 6) g.mode = "over";
        if (g.mode === "over") {
          playClick();
          if (g.score > g.best) {
            g.best = g.score;
            try {
              localStorage.setItem(BEST_KEY, String(g.best));
            } catch {
              /* no storage */
            }
          }
        }
      } else if (g.mode === "ready") g.y = H / 2 + Math.sin(g.t / 18) * 6;
    };

    let raf = 0, last = performance.now(), acc = 0;
    const step = 1000 / 60;
    const frame = (now: number) => {
      acc += Math.min(now - last, 100);
      last = now;
      while (acc >= step) {
        tick();
        acc -= step;
      }
      const st = getComputedStyle(document.documentElement);
      const css = (v: string, d: string) => st.getPropertyValue(v).trim() || d;
      const dark = document.documentElement.dataset.theme === "dark";
      const bg = css("--color-background-100", dark ? "#0a0a0a" : "#ffffff");
      const ink = css("--color-gray-1000", dark ? "#ededed" : "#171717");
      const mute = css("--color-gray-700", "#8f8f8f");
      const accent = dark ? "#60a5fa" : "#1d4ed8";
      const g = s.current;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = mute;
      ctx.globalAlpha = 0.35;
      for (let x = -((g.t * 2) % 8); x < W; x += 8) ctx.fillRect(x, H - 2, 4, 1);
      ctx.globalAlpha = 1;
      for (const t of g.towers) {
        tower(ctx, t.x, -20, t.gapY - GAP / 2, ink, accent);
        tower(ctx, t.x, t.gapY + GAP / 2, H + 20, ink, accent);
      }
      plane(ctx, PLANE_X, g.y, g.mode === "play" ? Math.max(-0.5, Math.min(0.6, g.vy * 0.09)) : 0, accent);
      ctx.textAlign = "right";
      ctx.font = '500 12px ui-monospace, "Geist Mono", monospace';
      ctx.fillStyle = mute;
      ctx.fillText(`${g.score}  ·  best ${g.best}`, W - 12, 20);
      if (g.mode !== "play") {
        ctx.textAlign = "center";
        ctx.fillStyle = ink;
        ctx.font = '500 14px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.fillText(g.mode === "ready" ? "Fly between the towers" : `Landed. Score ${g.score}`, W / 2, H / 2 - 30);
        ctx.fillStyle = mute;
        ctx.font = '400 12px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.fillText(g.mode === "ready" ? "Space or tap to climb" : "Tap to fly again", W / 2, H / 2 - 12);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const vis = () => {
      last = performance.now();
      acc = 0;
    };
    document.addEventListener("visibilitychange", vis);
    void reduce;
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [open, reset]);

  if (!site.effects.game) return null;
  return (
    <div ref={box} className="flightgame">
      <button
        type="button"
        className="flightbtn"
        aria-expanded={open}
        aria-controls="flight-panel"
        aria-label={open ? "Close the flight game" : "Play a quick flight game"}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 12.2 20.5 4l-4.2 16-4.4-5.6-3.6 2.4.6-4.8z" />
          <path d="m11.9 14.4 8.6-10.4" />
        </svg>
      </button>
      {open && (
        <div id="flight-panel" className="flightpanel" role="dialog" aria-label="Flight game">
          <canvas
            ref={canvas}
            style={{ width: W, height: H }}
            aria-label="Game area. Press space or tap to climb."
            onPointerDown={(e) => {
              e.preventDefault();
              climb();
            }}
          />
          <p>Space or tap to climb · Esc to close</p>
        </div>
      )}
    </div>
  );
}
