import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import type { GalleryItem } from "../lib/gallery";
import "./stacks.css";

/** A repeatable number in [0, 1) from a string, so each photo always lands in the same place. */
const unit = (s: string, salt: number) => {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
};

/** Where each photo in a stack of this size sits, as a share of the stack's box. */
const SPOTS: Record<number, [number, number][]> = {
  1: [[0.22, 0.12]],
  2: [[0.04, 0.06], [0.36, 0.22]],
  3: [[0.02, 0.1], [0.34, 0.02], [0.2, 0.36]],
  4: [[0.0, 0.04], [0.38, 0.0], [0.06, 0.4], [0.4, 0.34]],
};
/** How many photos go in each stack, repeating, so the board does not look like a grid. */
const SIZES = [3, 2, 3, 4, 3, 2];

function chunk(items: GalleryItem[]) {
  const groups: GalleryItem[][] = [];
  let i = 0, k = 0;
  while (i < items.length) {
    const n = Math.min(SIZES[k++ % SIZES.length], items.length - i);
    groups.push(items.slice(i, i + n));
    i += n;
  }
  return groups;
}

type From = { x: number; y: number; w: number; h: number };

/**
 * Photos as loose stacks on a dotted board, each tilted a little. Pointing at
 * one lifts it; clicking one opens it large over a blurred page, growing out
 * of where it sat. Click anywhere, or press Escape, to close; the arrow keys
 * move to the neighbouring photo.
 */
export function PhotoStacks({ items, embedded = false }: { items: GalleryItem[]; embedded?: boolean }) {
  const reduce = useReducedMotion();
  const groups = useMemo(() => chunk(items), [items]);
  const [open, setOpen] = useState<number | null>(null);
  const from = useRef<From | null>(null);
  const last = useRef<HTMLElement | null>(null);

  const show = (i: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    from.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    last.current = el;
    setOpen(i);
  };
  const close = () => {
    setOpen(null);
    last.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % items.length));
      else if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + items.length) % items.length));
      else return;
      e.preventDefault();
    };
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [open, items.length]);

  const photo = open === null ? null : items[open];
  /* the enlarged size: as big as fits, within the page margins */
  const target = (ratio: number) => {
    const maxW = Math.min(window.innerWidth - 40, 760);
    const maxH = window.innerHeight - 230;
    const w = Math.min(maxW, maxH * ratio);
    return { w, h: w / ratio };
  };

  let index = -1;
  return (
    <LazyMotion features={domAnimation} strict>
      <div className={embedded ? "stackpage stackpage--embedded" : "stackpage"}>
        <div className="stackboard">
          {groups.map((g, gi) => (
            <div key={g[0].id} className="stackgroup" aria-label={`Stack ${gi + 1}`}>
              {g.map((item, k) => {
                index += 1;
                const i = index;
                const [sx, sy] = SPOTS[g.length][k];
                const tilt = (unit(item.id, 1) - 0.5) * 14;
                const w = 54 - (g.length > 3 ? 6 : 0);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="stackphoto"
                    aria-label={`Open photo ${i + 1} of ${items.length}`}
                    style={{
                      left: `${sx * 100}%`,
                      top: `${sy * 100}%`,
                      width: `${w}%`,
                      aspectRatio: String(item.ratio),
                      ["--tilt" as string]: `${tilt.toFixed(2)}deg`,
                      zIndex: k + 1,
                    }}
                    onClick={(e) => show(i, e.currentTarget)}
                  >
                    <img src={item.src} alt="" loading="lazy" decoding="async" draggable={false} />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {photo && (
          <m.div
            key="detail"
            className="stackdetail"
            role="dialog"
            aria-modal="true"
            aria-label="Photo"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: "easeOut" }}
          >
            {(() => {
              const t = target(photo.ratio);
              const f = from.current;
              const dx = f ? f.x - window.innerWidth / 2 : 0;
              const dy = f ? f.y - (window.innerHeight - 100) / 2 : 0;
              const s = f ? f.w / t.w : 0.9;
              return (
                <m.div
                  key={photo.id}
                  className="stackframe"
                  style={{ width: t.w, height: t.h }}
                  initial={reduce ? false : { x: dx, y: dy, scale: s, rotate: -3 }}
                  animate={{ x: 0, y: 0, scale: 1, rotate: 0 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.18, duration: 0.5 }}
                >
                  <img src={photo.src} alt="" draggable={false} decoding="async" />
                </m.div>
              );
            })()}
            <p className="stackhint">Click anywhere or press Esc</p>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
}
