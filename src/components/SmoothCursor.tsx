import { useEffect, useRef } from "react";
import { site } from "../site.config";
import "./cursor.css";

const TAU = 18; // ms: how quickly the arrow catches up with the real pointer
const HOT_X = 6; // where the arrow's tip sits inside its box
const HOT_Y = 5;

/**
 * A drawn arrowhead that trails the real pointer a hair behind it, in place of the
 * system cursor. Over links and buttons it shrinks and fades so the thing under
 * it reads; over text fields it steps aside for the normal text cursor. Mouse
 * only, and not at all under reduced motion or on touch screens, where the
 * system cursor stays as it was.
 */
export function SmoothCursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!site.effects.smoothCursor || !matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = el.current;
    if (!node) return;
    const root = document.documentElement;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, last = 0, started = false;

    const place = () => (node.style.transform = `translate3d(${x - HOT_X}px, ${y - HOT_Y}px, 0)`);
    const step = (now: number) => {
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      const a = 1 - Math.exp(-dt / TAU);
      x += (tx - x) * a;
      y += (ty - y) * a;
      if (Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1) {
        x = tx;
        y = ty;
        raf = 0;
        last = 0;
      } else raf = requestAnimationFrame(step);
      place();
    };
    const state = (t: EventTarget | null) => {
      const e = t instanceof Element ? t : null;
      const text = !!e?.closest("input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable=true], select");
      const link = !!e?.closest("a[href], button, summary, label, [role=button], [role=menuitem], [role=option], [data-banner]");
      node.classList.toggle("is-on", !text);
      node.classList.toggle("is-hover", link && !text);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return node.classList.remove("is-on");
      tx = e.clientX;
      ty = e.clientY;
      if (!started) {
        started = true;
        x = tx;
        y = ty;
        root.classList.add("has-smooth-cursor");
        place();
      }
      state(e.target);
      if (!raf) raf = requestAnimationFrame(step);
    };
    const over = (e: PointerEvent) => started && e.pointerType === "mouse" && state(e.target);
    const out = (e: PointerEvent) => !e.relatedTarget && node.classList.remove("is-on");
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerout", out);
    const off = () => node.classList.remove("is-on");
    addEventListener("blur", off);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      removeEventListener("blur", off);
      root.classList.remove("has-smooth-cursor");
    };
  }, []);

  if (!site.effects.smoothCursor) return null;
  return (
    <div ref={el} className="smooth-cursor" aria-hidden="true">
      {/* The source's own shape, a small arrowhead with a soft halo, tip at (7, 6). Its colours follow the theme (see cursor.css). */}
      <svg viewBox="0 0 32 32" width="32" height="32">
        <path className="halo" d="M7 6 19.5 11.8 14.3 14 12.2 19.8Z" fill="none" strokeOpacity=".45" strokeWidth="3" strokeLinejoin="round" />
        <path className="tip" d="M7 6 19.5 11.8 14.3 14 12.2 19.8Z" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
