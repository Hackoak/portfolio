import { useEffect, useRef, useState, type ReactNode } from "react";
import "./hovercard.css";

/**
 * A word in a sentence that opens a small card above it on hover or focus.
 * The card scales up from the word, then sways a few pixels (and a degree or
 * two) with the pointer so it feels hung, not pinned. Touch taps toggle it.
 */
export function HoverCard({ label, children, ariaLabel }: { label: string; children: (pointerDx: number) => ReactNode; ariaLabel: string }) {
  const [open, setOpen] = useState(false);
  const [dx, setDx] = useState(0);
  const wrap = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);

  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 120);
  };

  useEffect(() => {
    if (!open) return;
    const move = (e: PointerEvent) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      const d = e.clientX - (r.left + r.width / 2);
      setDx(d);
      const sway = Math.max(-1, Math.min(1, d / 200));
      card.current?.style.setProperty("--sway-x", `${sway * 6}px`);
      card.current?.style.setProperty("--sway-r", `${sway * 2}deg`);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointermove", move);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <span ref={wrap} className="hc" onPointerEnter={show} onPointerLeave={hide}>
      <button type="button" className="hc-word" aria-haspopup="dialog" aria-expanded={open} onFocus={show} onBlur={hide} onClick={() => setOpen((o) => !o)}>
        {label}
      </button>
      <span ref={card} className="hc-card" data-open={open} role="dialog" aria-label={ariaLabel} onPointerEnter={show} onPointerLeave={hide}>
        {open && children(dx)}
      </span>
    </span>
  );
}
