import { useEffect, useRef, useState } from "react";
import "./about.css";

const DURATION = 2800;
const KEY = "preloader-seen";

const ready = () => document.documentElement.setAttribute("data-ready", "");

const seen = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

/**
 * The curtain before the page: a small battery character that plugs in and
 * charges to full while the page settles, then the whole panel slides up and
 * away. Plays once per visit (not on every navigation), and not at all for
 * people who've asked for reduced motion. The drawing is a plain SVG driven by
 * one number, so there is no image to download first.
 */
export function Preloader() {
  const [state, setState] = useState<"on" | "leaving" | "gone">(() =>
    seen() || (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) ? "gone" : "on",
  );
  const fill = useRef<SVGRectElement>(null);
  const pct = useRef<SVGTextElement>(null);
  const plug = useRef<SVGGElement>(null);
  const face = useRef<SVGGElement>(null);

  useEffect(() => {
    if (state !== "on") return;
    document.documentElement.style.overflow = "hidden";
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    const start = performance.now();
    let raf = 0;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const p = ease(t);
      /* The fill climbs inside the body (y 70 → 190 = 120 tall). */
      fill.current?.setAttribute("y", String(190 - 120 * p));
      fill.current?.setAttribute("height", String(120 * p));
      if (pct.current) pct.current.textContent = `${Math.round(p * 100)}%`;
      /* The plug slides in over the first 20%, then holds. */
      const slide = 1 - ease(Math.min(1, t / 0.2));
      plug.current?.setAttribute("transform", `translate(${-70 * slide} 0)`);
      /* A blink every so often, a smile at the end. */
      const blink = Math.floor(t * 9) % 3 === 2 && (t * 9) % 1 < 0.25;
      face.current?.setAttribute("data-blink", blink ? "1" : "0");
      face.current?.setAttribute("data-full", t > 0.92 ? "1" : "0");
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const leave = window.setTimeout(() => {
      document.documentElement.style.overflow = "";
      setState("leaving");
      ready();
      window.dispatchEvent(new Event("preloader:reveal"));
    }, DURATION + 150);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(leave);
      document.documentElement.style.overflow = "";
    };
  }, [state === "on"]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Nothing to wait for: let the page start its own entrances. */
  useEffect(() => {
    if (state === "gone") ready();
  }, [state]);

  /* Once it has slid away, take it out of the page. */
  useEffect(() => {
    if (state !== "leaving") return;
    const t = window.setTimeout(() => setState("gone"), 700);
    return () => clearTimeout(t);
  }, [state]);

  if (state === "gone") return null;
  return (
    <div className={`preloader${state === "leaving" ? " leaving" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 480 270" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-gray-1000">
        {/* ground line */}
        <path d="M60 232h360" strokeWidth="2" opacity=".25" />
        {/* the socket on the wall, left */}
        <rect x="40" y="150" width="34" height="46" rx="8" strokeWidth="2.5" />
        <path d="M51 166v8M63 166v8" strokeWidth="2.5" />
        {/* the cable with its plug, which slides in from the socket */}
        <g ref={plug}>
          <path d="M74 173c30 0 24-41 52-41" strokeWidth="2.5" opacity=".7" />
          <rect x="126" y="122" width="14" height="20" rx="4" fill="currentColor" stroke="none" opacity=".8" />
        </g>
        {/* the battery */}
        <rect x="140" y="62" width="196" height="136" rx="22" />
        <rect x="336" y="108" width="22" height="44" rx="7" />
        <clipPath id="batt"><rect x="148" y="70" width="180" height="120" rx="15" /></clipPath>
        <g clipPath="url(#batt)">
          <rect ref={fill} x="148" y="190" width="180" height="0" fill="currentColor" opacity=".12" stroke="none" />
        </g>
        {/* a bolt floating in the charge */}
        <path d="M244 76l-20 30h15l-6 28 24-34h-15z" fill="currentColor" stroke="none" opacity=".85" />
        {/* the face */}
        <g ref={face} className="battface">
          <circle cx="200" cy="146" r="5" fill="currentColor" stroke="none" className="eye" />
          <circle cx="276" cy="146" r="5" fill="currentColor" stroke="none" className="eye" />
          <path d="M226 164c8 8 20 8 28 0" strokeWidth="2.5" />
        </g>
        <text ref={pct} x="238" y="226" textAnchor="middle" fill="currentColor" stroke="none" fontSize="15" fontFamily="var(--font-mono, ui-monospace, monospace)" opacity=".7">0%</text>
      </svg>
    </div>
  );
}
