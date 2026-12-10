import { useEffect, useRef, useState, type ReactNode } from "react";
import { setGameExpanded } from "../lib/flight";
import { FlightCanvas } from "./FlightGame";

/**
 * The expanded game: its own banner at the top of the page, with your name
 * block sitting on it, so the game is the name's background. The name lets
 * taps through to the game. The collapse button (or Escape) puts it back in the
 * header. The wrapper is always rendered, so the name block is the same element
 * whether the game is open or not (and never has to fade in again).
 */
export function GameBanner({ active, children }: { active: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = box.current;
    if (!active || !el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setGameExpanded(false);
    window.addEventListener("keydown", key);
    return () => {
      ro.disconnect();
      window.removeEventListener("keydown", key);
    };
  }, [active]);

  return (
    <div className={active ? "gamebanner" : undefined}>
      {active && <div ref={box} className="gamebanner-field">{size.w > 0 && <FlightCanvas width={size.w} height={size.h} quiet />}</div>}
      <div className={active ? "gamebanner-name" : undefined}>{children}</div>
      {active && (
        <button type="button" className="gamebanner-close" aria-label="Collapse the game" title="Collapse" onClick={() => setGameExpanded(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7" />
          </svg>
        </button>
      )}
    </div>
  );
}
