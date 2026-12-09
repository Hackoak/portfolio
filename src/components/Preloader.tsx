import { useEffect, useRef, useState } from "react";
import "./about.css";

/** Dev only: ?preload=8000 slows it down so you can look at each frame. */
const DURATION = (import.meta.env.DEV && Number(new URLSearchParams(location.search).get("preload"))) || 2800;

const ready = () => document.documentElement.setAttribute("data-ready", "");


/**
 * The curtain before the page: a small battery character that plugs in and
 * charges to full while the page settles, then the whole panel slides up and
 * away. Plays only when the home page itself is what loads (not on sub-pages such as /favorites, nor on in-site navigation), and not at all for
 * people who've asked for reduced motion. The drawing is a plain SVG driven by
 * one number, so there is no image to download first.
 */
export function Preloader() {
  const [state, setState] = useState<"on" | "leaving" | "gone">(() =>
    (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) || location.pathname !== "/" ? "gone" : "on",
  );
  const battery = useRef<SVGRectElement>(null);
  const pct = useRef<SVGTextElement>(null);
  const body = useRef<SVGGElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const smile = useRef<SVGPathElement>(null);
  const steam = useRef<SVGGElement>(null);
  const bolt = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (state !== "on") return;
    document.documentElement.style.overflow = "hidden";
    const start = performance.now();
    let raf = 0;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const p = ease(t);
      /* The battery fills and turns from red to green. */
      const w = 44 * p;
      battery.current?.setAttribute("width", w.toFixed(2));
      battery.current?.setAttribute("fill", `hsl(${Math.round(4 + 138 * p)} 68% 46%)`);
      if (pct.current) pct.current.textContent = `${Math.round(p * 100)}%`;
      bolt.current?.setAttribute("opacity", String(t > 0.05 ? 0.5 + 0.5 * Math.sin(t * 40) ** 2 : 0));
      /* Slumped over the laptop at first; sits up as the charge comes in. */
      const up = Math.min(1, Math.max(0, (t - 0.15) / 0.7));
      const lean = 14 * (1 - ease(up));
      body.current?.setAttribute("transform", `rotate(${-lean} 352 214)`);
      /* Eyes shut, then open; a smile at the end. */
      const open = t > 0.55;
      eyes.current?.setAttribute("data-open", open ? "1" : "0");
      smile.current?.setAttribute("opacity", t > 0.85 ? "1" : "0");
      steam.current?.setAttribute("opacity", String(Math.min(1, Math.max(0, (t - 0.5) * 3))));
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
      <svg viewBox="64 44 380 190" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-1000">
        {/* the desk */}
        <path d="M70 214h360" strokeWidth="2.5" />
        {/* the chair back */}
        <rect x="364" y="146" width="30" height="68" rx="10" fill="#e08a2e" />
        {/* the battery, top right: it starts nearly empty and red */}
        <rect x="312" y="62" width="52" height="24" rx="5" strokeWidth="2" />
        <path d="M367 70v8" strokeWidth="3" />
        <rect ref={battery} x="316" y="66" width="0" height="16" rx="2.5" fill="#e53935" stroke="none" />
        <path ref={bolt} d="M339 64l-7 11h5l-2 9 8-12h-5z" fill="currentColor" stroke="none" opacity="0" />
        <text ref={pct} x="338" y="106" textAnchor="middle" fill="currentColor" stroke="none" fontSize="12" fontFamily="var(--font-mono, ui-monospace, monospace)" opacity=".6">0%</text>
        {/* the person: hips fixed on the chair, the rest leans */}
        <g ref={body} transform="rotate(-14 352 214)">
          {/* torso, a dark hoodie */}
          <path d="M330 214c-4-34 0-56 14-68 10-8 26-8 34 2 8 12 8 40 4 66z" fill="#2f3a36" stroke="currentColor" />
          {/* head */}
          <circle cx="334" cy="124" r="20" fill="#f1d3b3" />
          <path d="M316 118c0-14 10-22 20-22 12 0 20 8 18 20-6-8-12-10-20-10-8 0-14 4-18 12z" fill="currentColor" />
          <g ref={eyes} className="eyes" data-open="0">
            <path className="shut" d="M322 126h6M338 126h6" strokeWidth="2.2" />
            <g className="wide"><circle cx="325" cy="126" r="2.4" fill="currentColor" stroke="none" /><circle cx="341" cy="126" r="2.4" fill="currentColor" stroke="none" /></g>
          </g>
          <path ref={smile} d="M326 135c4 4 10 4 14 0" strokeWidth="2.2" opacity="0" />
          {/* the arm reaching the keys */}
          <path d="M340 170c-22 2-38 14-50 32" stroke="currentColor" strokeWidth="9" opacity=".95" />
          <path d="M340 170c-22 2-38 14-50 32" stroke="#2f3a36" strokeWidth="6" />
        </g>
        {/* the laptop */}
        <path d="M132 214h132l-8-8H140z" fill="#c9ced4" />
        <rect x="140" y="146" width="108" height="62" rx="5" fill="#dfe3e8" />
        <circle cx="194" cy="177" r="6" fill="currentColor" stroke="none" opacity=".75" />
        {/* a mug, with steam once he is awake */}
        <path d="M296 198h24v16h-24zM320 202h5a5 5 0 0 1 0 10h-5" fill="#fff" />
        <g ref={steam} opacity="0">
          <path className="steam" d="M304 190c-3-5 3-7 0-12M313 190c-3-5 3-7 0-12" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}
