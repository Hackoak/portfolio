import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";

type Rect = { x: number; y: number; w: number; h: number };

export type HighlightItem = {
  key: string;
  /** In-app destination — routed, so it doesn't reload the page. */
  to?: string;
  /** Anything off-site or outside the router (files, mailto, other origins). */
  href?: string;
  external?: boolean;
  children: ReactNode;
};

/**
 * A vertical list where a single rounded highlight bar slides + fades to the
 * hovered (or focused) item — one shared Motion element re-targets its position,
 * so moving between items reads as a physical slide, not a per-row flicker.
 *
 * Items carry the padding (px/py) so the bar is the same box everywhere; give
 * the list a negative horizontal margin to keep the text aligned to the column
 * while the bar bleeds slightly past it.
 */
export function HighlightList({
  items,
  itemClassName = "",
  className = "",
}: {
  items: HighlightItem[];
  itemClassName?: string;
  className?: string;
}) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [active, setActive] = useState(false);
  const reduce = useReducedMotion();

  const move = (el: HTMLElement) => {
    setRect({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    setActive(true);
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <div className={`relative isolate ${className}`} onMouseLeave={() => setActive(false)}>
        <m.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 -z-10 rounded-[10px] bg-gray-100"
          initial={false}
          animate={
            rect
              ? { x: rect.x, y: rect.y, width: rect.w, height: rect.h, opacity: active ? 1 : 0 }
              : { opacity: 0 }
          }
          transition={
            reduce
              ? { duration: 0.15 }
              : { type: "spring", bounce: 0.2, duration: 0.4, opacity: { duration: 0.16, ease: "easeOut" } }
          }
        />
        {items.map((it) =>
          it.to ? (
            <Link
              key={it.key}
              to={it.to}
              className={itemClassName}
              onMouseEnter={(e) => move(e.currentTarget)}
              onFocus={(e) => move(e.currentTarget)}
              onBlur={() => setActive(false)}
            >
              {it.children}
            </Link>
          ) : it.href ? (
            <a
              key={it.key}
              href={it.href}
              target={it.external ? "_blank" : undefined}
              rel={it.external ? "noopener" : undefined}
              className={itemClassName}
              onMouseEnter={(e) => move(e.currentTarget)}
              onFocus={(e) => move(e.currentTarget)}
              onBlur={() => setActive(false)}
            >
              {it.children}
            </a>
          ) : (
            <div key={it.key} className={itemClassName} onMouseEnter={(e) => move(e.currentTarget)}>
              {it.children}
            </div>
          )
        )}
      </div>
    </LazyMotion>
  );
}
