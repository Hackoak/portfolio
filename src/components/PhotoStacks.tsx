import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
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

/* Board geometry, in CSS pixels. The plane is deliberately larger than the
   screen: the dotted field stays put like a sheet of paper and the stacks are
   explored by panning across it, never by scrolling the page. */
const PAD = 56;
const CELL_W = 300;
const CELL_H = 330;

function chunk(items: GalleryItem[]) {
  const groups: GalleryItem[][] = [];
  let i = 0,
    k = 0;
  while (i < items.length) {
    const n = Math.min(SIZES[k++ % SIZES.length], items.length - i);
    groups.push(items.slice(i, i + n));
    i += n;
  }
  return groups;
}

const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);

type From = { x: number; y: number; w: number; h: number };
type PhotoStyle = CSSProperties & { "--tilt"?: string };

/**
 * One photo in a stack: a frosted frame around the picture, tilted a little.
 * Pointing at it lifts it and tilts it towards the pointer; the light follows
 * the pointer across the glass.
 */
function StackPhoto({
  item,
  index,
  total,
  style,
  onOpen,
}: {
  item: GalleryItem;
  index: number;
  total: number;
  style: PhotoStyle;
  onOpen: (i: number, el: HTMLElement) => void;
}) {
  const tilt = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const nx = x - 0.5;
    const ny = y - 0.5;
    el.style.setProperty("--lx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--ly", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--la", `${((Math.atan2(ny, nx) * 180) / Math.PI + 360) % 360}deg`);
    // A gentle ~4° at the edges, like the reference board.
    el.style.setProperty("--rx", `${(-ny * 8).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(nx * 8).toFixed(2)}deg`);
  };

  const level = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <button
      type="button"
      className="stackphoto"
      style={style}
      aria-label={`Open photo ${index + 1} of ${total}`}
      onPointerMove={tilt}
      onPointerLeave={level}
      onClick={(e) => onOpen(index, e.currentTarget)}
    >
      <span className="stacklift">
        <span className="stackpic" style={{ aspectRatio: String(item.ratio) }}>
          <img src={item.src} alt="" loading="lazy" decoding="async" draggable={false} />
          <span className="stackglow" aria-hidden />
          <span className="stackgrain" aria-hidden />
        </span>
      </span>
    </button>
  );
}

/**
 * Photos as loose stacks on a dotted board, each tilted a little. The page
 * itself never scrolls: the board fills the viewport and the stacks sit on a
 * larger plane you drag, wheel or arrow-key around. Pointing at one lifts it
 * out of the pile, lights the glass and pushes the rest out of focus; clicking
 * one opens it large over a blurred page. Click anywhere, or press Escape, to
 * close; the arrow keys move to the neighbouring photo.
 */
export function PhotoStacks({ items, embedded = false }: { items: GalleryItem[]; embedded?: boolean }) {
  const reduce = useReducedMotion();
  const board = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const pan = useRef({ x: 0, y: 0 });
  const bounds = useRef({ x: 0, y: 0 });
  const offset = useRef({ x: 0, y: 0 });
  const placed = useRef(false);
  const drag = useRef<{ id: number; x: number; y: number; px: number; py: number } | null>(null);
  const dragged = useRef(false);
  const [hint, setHint] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const from = useRef<From | null>(null);
  const last = useRef<HTMLElement | null>(null);

  const layout = useMemo(() => {
    const groups = chunk(items);
    // Land somewhere between a wide sheet and the number of stacks, so a few
    // photos make a small board and a whole gallery makes a broad one.
    const cols = Math.min(8, Math.max(2, Math.ceil(Math.sqrt(groups.length * 1.55))));
    const rows = Math.max(1, Math.ceil(groups.length / cols));
    return {
      groups,
      cols,
      planeW: cols * CELL_W + PAD * 2,
      planeH: rows * CELL_H + PAD * 2,
    };
  }, [items]);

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

  /** Keeps the plane inside the board, and centres it the first time. */
  const applyPan = useCallback(() => {
    const el = plane.current;
    if (!el) return;
    el.style.transform = `translate3d(${-pan.current.x + offset.current.x}px, ${-pan.current.y + offset.current.y}px, 0)`;
  }, []);

  const settle = useCallback(() => {
    pan.current.x = clamp(pan.current.x, bounds.current.x);
    pan.current.y = clamp(pan.current.y, bounds.current.y);
  }, []);

  useLayoutEffect(() => {
    if (embedded) return;
    const el = board.current;
    if (!el) return;
    const measure = () => {
      bounds.current = {
        x: Math.max(0, layout.planeW - el.clientWidth),
        y: Math.max(0, layout.planeH - el.clientHeight),
      };
      // A plane smaller than the board sits in the middle of it.
      offset.current = {
        x: Math.max(0, (el.clientWidth - layout.planeW) / 2),
        y: Math.max(0, (el.clientHeight - layout.planeH) / 2),
      };
      if (!placed.current) {
        pan.current = { x: bounds.current.x / 2, y: bounds.current.y / 2 };
        placed.current = true;
      }
      settle();
      applyPan();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [embedded, layout.planeW, layout.planeH, settle, applyPan]);

  // Wheel and trackpad panning. The listener has to be non-passive so the page
  // itself never moves when someone scrolls over the board.
  useEffect(() => {
    if (embedded) return;
    const el = board.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.deltaX && !e.deltaY) return;
      e.preventDefault();
      const step = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? el.clientHeight : 1;
      pan.current.x = clamp(pan.current.x + e.deltaX * step, bounds.current.x);
      pan.current.y = clamp(pan.current.y + e.deltaY * step, bounds.current.y);
      applyPan();
      setHint(false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [embedded, applyPan]);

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

  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (embedded || e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, px: pan.current.x, py: pan.current.y };
    dragged.current = false;
  };

  const moveDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!dragged.current) {
      if (Math.hypot(dx, dy) < 4) return;
      dragged.current = true;
      board.current?.setPointerCapture(e.pointerId);
      setHint(false);
    }
    pan.current.x = clamp(d.px - dx, bounds.current.x);
    pan.current.y = clamp(d.py - dy, bounds.current.y);
    applyPan();
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };

  // A click that ended a drag is not a tap on the photo.
  const openPhoto = (i: number, el: HTMLElement) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    show(i, el);
  };

  const panKeys = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (open !== null) return;
    const step = 96;
    let dx = 0;
    let dy = 0;
    if (e.key === "ArrowRight") dx = step;
    else if (e.key === "ArrowLeft") dx = -step;
    else if (e.key === "ArrowDown") dy = step;
    else if (e.key === "ArrowUp") dy = -step;
    else return;
    e.preventDefault();
    pan.current.x = clamp(pan.current.x + dx, bounds.current.x);
    pan.current.y = clamp(pan.current.y + dy, bounds.current.y);
    applyPan();
    setHint(false);
  };

  const photo = open === null ? null : items[open];
  /* the enlarged size: as big as fits, within the page margins */
  const target = (ratio: number) => {
    const maxW = Math.min(window.innerWidth - 40, 760);
    const maxH = window.innerHeight - 230;
    const w = Math.min(maxW, maxH * ratio);
    return { w, h: w / ratio };
  };

  const tiltDetail = (e: ReactPointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--lx", `${((nx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--ly", `${((ny + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--la", `${((Math.atan2(ny, nx) * 180) / Math.PI + 360) % 360}deg`);
    el.style.setProperty("--rx", `${(-ny * 4.8).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(nx * 4.8).toFixed(2)}deg`);
  };

  const levelDetail = (e: ReactPointerEvent<HTMLSpanElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  let index = -1;

  const groupNode = (g: GalleryItem[], gi: number, mode: "grid" | "board") => {
    const pos: CSSProperties =
      mode === "grid"
        ? {}
        : {
            left: PAD + (gi % layout.cols) * CELL_W + (unit(g[0].id, 31) - 0.5) * 28,
            top: PAD + Math.floor(gi / layout.cols) * CELL_H + (unit(g[0].id, 32) - 0.5) * 22,
            width: CELL_W,
            height: CELL_H,
          };
    return (
      <div
        key={g[0].id}
        className={mode === "board" ? "stackgroup stackgroup--board" : "stackgroup"}
        style={pos}
        aria-label={`Stack ${gi + 1}`}
      >
        {g.map((item, k) => {
          index += 1;
          const i = index;
          const [sx, sy] = SPOTS[g.length][k];
          const tilt = (unit(item.id, 1) - 0.5) * 14;
          const style: PhotoStyle =
            mode === "grid"
              ? {
                  left: `${sx * 100}%`,
                  top: `${sy * 100}%`,
                  width: `${g.length > 3 ? 46 : 52}%`,
                  zIndex: k + 1,
                  "--tilt": `${tilt.toFixed(2)}deg`,
                }
              : {
                  left: sx * CELL_W * 0.42 + (unit(item.id, 8) - 0.5) * 10,
                  top: sy * CELL_H * 0.34 + (unit(item.id, 9) - 0.5) * 8,
                  width: 150 + Math.round(unit(item.id, 5) * 26),
                  zIndex: k + 1,
                  "--tilt": `${tilt.toFixed(2)}deg`,
                };
          return (
            <StackPhoto
              key={item.id}
              item={item}
              index={i}
              total={items.length}
              style={style}
              onOpen={openPhoto}
            />
          );
        })}
      </div>
    );
  };

  return (
    <LazyMotion features={domAnimation} strict>
      {embedded ? (
        <div className="stackpage stackpage--embedded">
          <div className="stackboard stackboard--embedded">
            <span className="stackveil" aria-hidden />
            {layout.groups.map((g, gi) => groupNode(g, gi, "grid"))}
          </div>
        </div>
      ) : (
        <div className="stackpage">
          <div
            ref={board}
            className="stackboard"
            role="region"
            aria-label="Photo board. Drag, scroll or use the arrow keys to move around; select a photo to enlarge it."
            tabIndex={0}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={panKeys}
          >
            <span className="stackveil" aria-hidden />
            <div
              ref={plane}
              className="stackplane"
              style={{ width: layout.planeW, height: layout.planeH }}
            >
              {layout.groups.map((g, gi) => groupNode(g, gi, "board"))}
            </div>
            <p className={`stackpan-hint${hint ? "" : " is-hidden"}`} aria-hidden>
              Drag or scroll to move around
            </p>
          </div>
        </div>
      )}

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
            <div className="stackdetail-perspective">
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
                    <span
                      className="stacktilt"
                      onPointerMove={tiltDetail}
                      onPointerLeave={levelDetail}
                    >
                      <img src={photo.src} alt="" draggable={false} decoding="async" />
                      <span className="stackglow stackglow--detail" aria-hidden />
                      <span className="stackgrain stackgrain--detail" aria-hidden />
                    </span>
                  </m.div>
                );
              })()}
            </div>
            <p className="stackhint">Click anywhere or press Esc</p>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
}
