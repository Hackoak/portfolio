import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import type { GalleryItem } from "../lib/gallery";
import { getGalleryLayout, setGalleryLayout, useGalleryLayout } from "../lib/galleryLayout";
import { PhotoStacks } from "./PhotoStacks";

const spring = { type: "spring", bounce: 0.2, duration: 0.4 } as const;

/** How tall each filmstrip thumbnail is, matching the live camera roll. */
const THUMB = 48;

/**
 * Shared image gallery used by Playground and Snaps.
 *
 * Three layouts, switched from the dock that appears beside the main one:
 *
 * - **Wall** — a full-bleed CSS-columns masonry on a grey field. Tiles reserve
 *   their aspect ratio up front so `loading="lazy"` only fetches on-screen
 *   frames; clicking one opens it in the camera roll.
 * - **Camera roll** — one photo at a time on a full-height stage, a counter, and
 *   a filmstrip of every frame that slides the active one to the centre. Arrow
 *   keys, wheel, and swipe all move through it; Escape returns to the wall.
 * - **Stack** — photos in loose, tilted stacks on a dotted board; clicking one
 *   opens it large over a blurred page.
 */
export function Gallery({
  items,
  emptyText = "Nothing here yet.",
}: {
  items: GalleryItem[];
  emptyText?: string;
}) {
  const { layout } = useGalleryLayout();
  const reduce = useReducedMotion();
  const mainRef = useRef<HTMLElement>(null);
  const wheel = useRef(0);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(() => Math.floor((items.length - 1) / 2));

  // Every visit starts on the wall, as the live site does.
  useEffect(() => {
    if (getGalleryLayout() !== "grid") setGalleryLayout("grid");
  }, []);

  // Keep the chosen index inside the set if the gallery changes under us.
  useEffect(() => {
    setIndex((i) => Math.min(Math.max(i, 0), Math.max(items.length - 1, 0)));
  }, [items.length]);

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => {
        const n = items.length;
        return n ? (i + delta + n) % n : 0;
      });
    },
    [items.length]
  );

  // Arrow keys, Home/End, Escape — but never while a dock button has focus,
  // where the arrows belong to the dock.
  useEffect(() => {
    if (layout !== "roll") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (document.activeElement?.closest("nav")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") go(1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(-1);
      else if (e.key === "Home") setIndex(0);
      else if (e.key === "End") setIndex(Math.max(items.length - 1, 0));
      else if (e.key === "Escape") {
        setGalleryLayout("grid");
        return;
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [layout, go, items.length]);

  // A horizontal trackpad flick steps one photo per 60px of travel, so a single
  // gesture cannot skip half the roll.
  useEffect(() => {
    if (layout !== "roll") return;
    const el = mainRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      wheel.current += e.deltaX;
      if (Math.abs(wheel.current) < 60) return;
      go(wheel.current > 0 ? 1 : -1);
      wheel.current = 0;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [layout, go]);

  const metrics = useMemo(() => {
    const widths = items.map((item) => Math.round(THUMB * item.ratio));
    const centres: number[] = [];
    let x = 0;
    for (const w of widths) {
      centres.push(x + w / 2);
      x += w + 4; // gap-1
    }
    return { widths, centres };
  }, [items]);

  const photo = items[Math.min(index, items.length - 1)];

  if (items.length === 0 || !photo) {
    return (
      <main id="main" className="flex min-h-[80vh] flex-col items-center justify-center bg-gray-100 text-center">
        <p className="text-[14px] text-muted">{emptyText}</p>
      </main>
    );
  }

  const wall = (
    <div className="min-h-[100dvh] p-1 pb-28">
      <div className="columns-3 gap-1 sm:columns-4">
        {items.map((item, i) => (
          <figure
            key={item.id}
            id={`tile-${item.id}`}
            className="mb-1 break-inside-avoid overflow-hidden"
            style={{ aspectRatio: String(item.ratio) }}
          >
            <button
              type="button"
              aria-label={`Open photo ${i + 1} of ${items.length}`}
              onClick={() => {
                setIndex(i);
                setGalleryLayout("roll");
              }}
              className="group block h-full w-full cursor-zoom-in overflow-hidden"
            >
              <img
                src={item.src}
                alt=""
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-cover transition-transform duration-300 ease-geist group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
          </figure>
        ))}
      </div>
    </div>
  );

  const roll = (
    <div className="flex h-[100dvh] flex-col overflow-hidden pb-[84px]">
      <div
        className="relative min-h-0 flex-1"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const start = drag.current;
          drag.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;
          if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy)) return;
          go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (drag.current = null)}
      >
        <AnimatePresence initial={false}>
          <m.img
            key={photo.id}
            src={photo.src}
            alt=""
            draggable={false}
            decoding="async"
            style={{ aspectRatio: String(photo.ratio) }}
            className="absolute inset-4 m-auto max-h-[calc(100%-2rem)] max-w-[calc(100%-2rem)] select-none object-contain sm:inset-8 sm:max-h-[calc(100%-4rem)] sm:max-w-[calc(100%-4rem)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.26, ease: "easeOut" }}
          />
        </AnimatePresence>
      </div>

      <div
        aria-hidden
        className="shrink-0 px-4 pb-2 text-right text-[12px] leading-none tabular-nums text-faint sm:px-8"
      >
        <span className="text-gray-1000">{index + 1}</span> / {items.length}
      </div>

      <div
        role="group"
        aria-label="Camera roll"
        className="relative h-[76px] shrink-0 overflow-hidden"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 4%, black 96%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 4%, black 96%, transparent)",
        }}
      >
        <m.div
          className="absolute left-1/2 top-0 flex h-full items-center gap-1"
          initial={false}
          animate={{ x: -(metrics.centres[index] ?? 0) }}
          transition={reduce ? { duration: 0 } : spring}
        >
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Photo ${i + 1} of ${items.length}`}
              aria-current={i === index ? "true" : undefined}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              style={{ width: metrics.widths[i], height: THUMB }}
              className={`relative shrink-0 overflow-hidden transition-[opacity,transform] duration-200 ease-geist motion-reduce:transition-none ${
                i === index ? "z-10 scale-[1.22] opacity-100" : "opacity-55 hover:opacity-90"
              }`}
            >
              <img src={item.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </button>
          ))}
        </m.div>
      </div>
    </div>
  );

  return (
    <main id="main" ref={mainRef} className="bg-gray-100">
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence initial={false} mode="wait">
          <m.div
            key={layout}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
          >
            {layout === "roll" ? roll : layout === "stack" ? <PhotoStacks items={items} /> : wall}
          </m.div>
        </AnimatePresence>
      </LazyMotion>
    </main>
  );
}
