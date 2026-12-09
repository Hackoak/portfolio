import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { useGalleryLayout, type GalleryLayout } from "../lib/galleryLayout";

const SHADOW =
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1px_1px_rgba(0,0,0,0.02),0_8px_16px_-4px_rgba(0,0,0,0.04),0_24px_32px_-8px_rgba(0,0,0,0.06)] " +
  "dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_1px_1px_rgba(0,0,0,0.3),0_8px_16px_-4px_rgba(0,0,0,0.5),0_24px_32px_-8px_rgba(0,0,0,0.6)]";

const spring = {
  type: "spring",
  bounce: 0.2,
  duration: 0.4,
  opacity: { duration: 0.16, ease: "easeOut" },
} as const;

type Option = { id: GalleryLayout; label: string; icon: (filled: boolean) => ReactNode };

const wallRects = [
  [4, 4, 7, 16, 1.4],
  [13, 4, 7, 6.5, 1.4],
  [13, 13.5, 7, 6.5, 1.4],
] as const;

const rollRects = [
  [8.5, 5, 7, 14, 1.6],
  [3.5, 8, 2.5, 8, 1.1],
  [18, 8, 2.5, 8, 1.1],
] as const;

/** The sixth number is a tilt in degrees, around the rectangle's own centre. */
const stackRects = [
  [4.5, 6, 9, 12, 1.5, -9],
  [10.5, 6, 9, 12, 1.5, 8],
] as const;

/** A set of rounded rects, filled in as the second copy so `filled` can crossfade. */
function Rects({ rects, filled }: { rects: readonly (readonly number[])[]; filled: boolean }) {
  const shape = ([x, y, w, h, r, tilt = 0]: readonly number[]) => ({
    x, y, width: w, height: h, rx: r,
    ...(tilt ? { transform: `rotate(${tilt} ${x + w / 2} ${y + h / 2})` } : {}),
  });
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
      className="h-5 w-5"
    >
      {rects.map((rect) => (
        <rect key={`o${rect[0]}-${rect[1]}`} {...shape(rect)} />
      ))}
      <g
        fill="currentColor"
        stroke="none"
        className={`transition-opacity duration-200 ease-out motion-reduce:transition-none ${
          filled ? "opacity-100" : "opacity-0"
        }`}
      >
        {rects.map((rect) => (
          <rect key={`f${rect[0]}-${rect[1]}`} {...shape(rect)} />
        ))}
      </g>
    </svg>
  );
}

const OPTIONS: Option[] = [
  { id: "grid", label: "Wall", icon: (filled) => <Rects rects={wallRects} filled={filled} /> },
  { id: "roll", label: "Camera roll", icon: (filled) => <Rects rects={rollRects} filled={filled} /> },
  { id: "stack", label: "Stack", icon: (filled) => <Rects rects={stackRects} filled={filled} /> },
];

const GALLERY_ROUTES = ["/playground", "/snaps"];

/**
 * The second dock that only exists on the gallery pages: flip between the wall
 * of photos, the camera roll and the stacks. Same glass, same 40px buttons, same sliding
 * highlight and tooltip as the main dock, because it sits right beside it.
 */
export function GalleryLayoutSwitch() {
  const { pathname } = useLocation();
  const { layout, pickLayout } = useGalleryLayout();
  const [hovered, setHovered] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const tween = reduce ? { duration: 0.15 } : spring;

  if (!GALLERY_ROUTES.includes(pathname)) return null;

  const active = Math.max(
    0,
    OPTIONS.findIndex((o) => o.id === layout)
  );

  return (
    <div className="pointer-events-auto ml-1.5 sm:ml-2">
      <LazyMotion features={domAnimation} strict>
        <div
          role="group"
          aria-label="Gallery layout"
          className={`glass-nav relative isolate flex items-center rounded-2xl border-[0.5px] border-gray-alpha-400 p-1 ${SHADOW}`}
          onMouseLeave={() => setHovered(null)}
        >
          {/* Sliding name tooltip, above the group */}
          <m.div
            aria-hidden
            className="pointer-events-none absolute bottom-full left-0 mb-2"
            initial={false}
            animate={hovered === null ? { opacity: 0 } : { x: 4 + 40 * hovered + 20, opacity: 1 }}
            transition={tween}
          >
            <div className="-translate-x-1/2 whitespace-nowrap rounded-md bg-gray-1000 px-2 py-1 text-[11px] font-normal leading-none text-background-100 shadow-[0_4px_10px_-4px_rgba(0,0,0,0.3)]">
              {hovered === null ? "" : OPTIONS[hovered].label}
            </div>
          </m.div>

          {/* Sliding highlight, behind the icons */}
          <m.div
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 -z-10 rounded-xl bg-highlight shadow-[0_2px_2px_rgba(0,0,0,0.04)]"
            style={{ width: 40, height: 40 }}
            initial={false}
            animate={{ x: 4 + 40 * active, y: 4 }}
            transition={tween}
          />

          {OPTIONS.map((option, i) => {
            const selected = layout === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-label={option.label}
                aria-pressed={selected}
                onClick={() => pickLayout(option.id)}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-[color,transform] duration-150 ease-geist active:scale-[0.92] ${
                  selected ? "text-gray-1000" : "text-quiet hover:text-gray-1000"
                }`}
              >
                {option.icon(selected || hovered === i)}
              </button>
            );
          })}
        </div>
      </LazyMotion>
    </div>
  );
}
