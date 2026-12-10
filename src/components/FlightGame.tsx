import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "../site.config";
import { playClick, playHover } from "../lib/feedback";
import { setGameExpanded, useGameExpanded } from "../lib/flight";
import "./game.css";

const WORLD_H = 200; // the game is played in a world 200 units tall; wider boxes see more of it
const BEST_KEY = "hari.flight.best";
const CELL = 4; // towers are drawn as a grid of dots, like the banner
const GAP = 86; // the opening between a tower pair
const PLANE_X = 64;
const GRAVITY = 0.22;
const MAX_FALL = 5;
const CLIMB = -3.9;
const SPACING = 150; // world units between tower pairs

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
  const pts = [[10, 0], [2, -2.4], [-3, -8], [-5, -8], [-2.5, -2], [-8, -1.8], [-10, -4.6], [-11.6, -4.6], [-10.4, 0], [-11.6, 4.6], [-10, 4.6], [-8, 1.8], [-2.5, 2], [-5, 8], [-3, 8], [2, 2.4]];
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * The game itself, at whatever size its box is: a tap or the space bar lifts
 * the plane, the gaps between towers keep coming a little faster, and the best
 * score is kept in this browser. It reads the theme's colours every frame, so it
 * follows light and dark. `quiet` leaves the middle of the screen free of the
 * "Fly between the towers" title (for the banner, where your name sits there).
 */
export function FlightCanvas({ width, height, quiet = false }: { width: number; height: number; quiet?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef<State>({ mode: "ready", y: WORLD_H / 2, vy: 0, towers: [], score: 0, best: 0, t: 0 });
  const scale = height / WORLD_H;
  const worldW = width / scale;

  const reset = useCallback(() => {
    Object.assign(s.current, { mode: "ready", y: WORLD_H / 2, vy: 0, towers: [], score: 0, t: 0 });
  }, []);
  const climb = useCallback(() => {
    const g = s.current;
    if (g.mode === "over") return reset();
    g.mode = "play";
    g.vy = CLIMB;
  }, [reset]);

  /* space and the up arrow fly, while the game is on screen */
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      if (e.code === "Space" || e.key === "ArrowUp") {
        e.preventDefault();
        climb();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [climb]);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !width || !height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(width * dpr);
    cv.height = Math.round(height * dpr);
    s.current.best = readBest();

    const tick = () => {
      const g = s.current;
      g.t += 1;
      if (g.mode === "play") {
        g.vy = Math.min(g.vy + GRAVITY, MAX_FALL);
        g.y += g.vy;
        const speed = 1.9 + Math.min(1.4, g.score * 0.05);
        const last = g.towers[g.towers.length - 1];
        if (!last || last.x < worldW - SPACING) g.towers.push({ x: worldW + 10, gapY: 50 + Math.random() * (WORLD_H - 100), passed: false });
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
        if (g.y > WORLD_H - 8 || g.y < 6) g.mode = "over";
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
      } else if (g.mode === "ready") g.y = WORLD_H / 2 + Math.sin(g.t / 18) * 6;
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
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, worldW, WORLD_H);
      ctx.fillStyle = mute;
      ctx.globalAlpha = 0.35;
      for (let x = -((g.t * 2) % 8); x < worldW; x += 8) ctx.fillRect(x, WORLD_H - 2, 4, 1);
      ctx.globalAlpha = 1;
      for (const t of g.towers) {
        tower(ctx, t.x, -20, t.gapY - GAP / 2, ink, accent);
        tower(ctx, t.x, t.gapY + GAP / 2, WORLD_H + 20, ink, accent);
      }
      plane(ctx, PLANE_X, g.y, g.mode === "play" ? Math.max(-0.5, Math.min(0.6, g.vy * 0.09)) : 0, accent);
      ctx.textAlign = "right";
      ctx.font = '500 12px ui-monospace, "Geist Mono", monospace';
      ctx.fillStyle = mute;
      ctx.fillText(`${g.score}  ·  best ${g.best}`, worldW - 12, 20);
      if (g.mode !== "play" && !quiet) {
        ctx.textAlign = "center";
        ctx.fillStyle = ink;
        ctx.font = '500 14px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.fillText(g.mode === "ready" ? "Fly between the towers" : `Landed. Score ${g.score}`, worldW / 2, WORLD_H / 2 - 30);
        ctx.fillStyle = mute;
        ctx.font = '400 12px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.fillText(g.mode === "ready" ? "Space or tap to climb" : "Tap to fly again", worldW / 2, WORLD_H / 2 - 12);
      }
      if (quiet && g.mode !== "play") {
        ctx.textAlign = "right";
        ctx.fillStyle = mute;
        ctx.font = '400 11px ui-monospace, "Geist Mono", monospace';
        ctx.fillText(g.mode === "ready" ? "space or tap to climb" : `landed · score ${g.score} · tap to fly again`, worldW - 12, WORLD_H - 12);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const vis = () => {
      last = performance.now();
      acc = 0;
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [width, height, scale, worldW, quiet]);

  return (
    <canvas
      ref={canvas}
      className="flightcanvas"
      style={{ width, height }}
      aria-label="Flight game. Press space or tap to climb."
      onPointerDown={(e) => {
        e.preventDefault();
        climb();
      }}
    />
  );
}

const ExpandIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
  </svg>
);

/**
 * The header button and its popover. Tapping inside the game flies the plane;
 * tapping anywhere else, or Escape, closes it. The expand button moves the game
 * into its own banner behind your name at the top of the page.
 */
export function FlightGame() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const expanded = useGameExpanded();

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, [open]);

  if (!site.effects.game) return null;
  return (
    <div ref={box} className="flightgame">
      <button
        type="button"
        className="flightbtn"
        aria-expanded={open || expanded}
        aria-controls="flight-panel"
        aria-label={open ? "Close the flight game" : expanded ? "Put the flight game away" : "Play a quick flight game"}
        onClick={() => (expanded ? setGameExpanded(false) : setOpen((o) => !o))}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 12.2 20.5 4l-4.2 16-4.4-5.6-3.6 2.4.6-4.8z" />
          <path d="m11.9 14.4 8.6-10.4" />
        </svg>
      </button>
      {open && (
        <div id="flight-panel" className="flightpanel" role="dialog" aria-label="Flight game">
          <FlightCanvas width={320} height={200} />
          <div className="flightfoot">
            <p>Space or tap to climb · Esc to close</p>
            <button
              type="button"
              className="flightexpand"
              aria-label="Expand the game into the banner"
              title="Expand"
              onClick={() => {
                setOpen(false);
                setGameExpanded(true);
                window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
              }}
            >
              <ExpandIcon />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
