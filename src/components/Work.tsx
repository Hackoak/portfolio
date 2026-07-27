import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, domAnimation, m, useReducedMotion, type Variants } from "motion/react";
import { site } from "../site.config";
import { has, playground, posts, snaps } from "../content";
import type { GalleryItem } from "../lib/gallery";

const spring = { type: "spring", bounce: 0.28, duration: 0.5 } as const;

const container: Variants = { rest: {}, hover: {} };

/**
 * Rest (tucked in the pocket) and hover (risen out of it) transforms for a
 * spread of `n` cards. x is the total translateX in element-relative %, where
 * -50% is centered; cards are parallel (no rotation) and scattered across the
 * pocket rather than stacked or fanned, and on hover the whole spread rises
 * straight up together.
 *
 * Computed rather than hardcoded so a folder holding two images still spreads
 * symmetrically — the four-card version of this used to be a literal array, and
 * anything less than four sat lopsided off to the left.
 */
function spread(n: number): Variants[] {
  const STEP = 50;
  // Center the run of n cards on -50%.
  const first = -50 - ((n - 1) * STEP) / 2;
  return Array.from({ length: n }, (_, i) => {
    const outer = n > 1 && (i === 0 || i === n - 1);
    // The ends sit a touch lower and rise a touch less, which keeps the top
    // edges from reading as one flat line.
    return {
      rest: { x: `${first + i * STEP}%`, y: outer ? "3%" : "0%", rotate: 0 },
      hover: { x: `${first + i * STEP}%`, y: outer ? "-28%" : "-31%", rotate: 0 },
    };
  });
}

/** Stack the middle of the spread in front, so the pocket reads as depth. */
function depth(n: number): number[] {
  const mid = (n - 1) / 2;
  return Array.from({ length: n }, (_, i) => 10 + Math.round((mid - Math.abs(i - mid)) * 2));
}

const photo = (src: string) => (
  <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
);

/**
 * Mini article-preview cards for the Writing folder — a small headline over a
 * few faux body lines, so the fanned cards read as real posts. Titles come
 * straight from the posts, so the preview can't drift from what's published.
 */
const article = (heading: string) => (
  <div className="flex h-full w-full flex-col bg-background-100 p-[9px]">
    <div className="mb-[5px] h-[3px] w-6 rounded-full bg-gray-300" />
    <p className="mb-[7px] text-[7.5px] font-semibold leading-[1.2] tracking-[-0.01em] text-gray-1000">
      {heading}
    </p>
    <div className="flex flex-col gap-[3px]">
      <div className="h-[2.5px] w-full rounded-full bg-gray-200" />
      <div className="h-[2.5px] w-full rounded-full bg-gray-200" />
      <div className="h-[2.5px] w-4/5 rounded-full bg-gray-200" />
      <div className="h-[2.5px] w-full rounded-full bg-gray-200" />
      <div className="h-[2.5px] w-3/5 rounded-full bg-gray-200" />
    </div>
  </div>
);

function Folder({ to, label, cards }: { to: string; label: string; cards: ReactNode[] }) {
  const reduce = useReducedMotion();
  const shown = cards.slice(0, 4);
  const variants = spread(shown.length);
  const z = depth(shown.length);

  return (
    <Link to={to} className="group relative block transition-[z-index] hover:z-10 focus-within:z-10" aria-label={label}>
      <m.div
        className="relative aspect-[5/4]"
        variants={container}
        initial="rest"
        animate="rest"
        whileHover={reduce ? undefined : "hover"}
        whileFocus={reduce ? undefined : "hover"}
      >
        {/* 8px left/right padding — cards spread within this inset region. */}
        <div className="absolute inset-y-0 left-2 right-2">
          {shown.map((c, i) => (
            <m.div
              key={i}
              className="absolute left-1/2 top-[8%] w-[40%] overflow-hidden rounded-[9px] bg-background-100 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.22)] ring-1 ring-black/[0.06] dark:ring-white/[0.08]"
              style={{ aspectRatio: "3 / 4", zIndex: z[i], transformOrigin: "bottom center" }}
              variants={variants[i]}
              transition={spring}
            >
              {c}
            </m.div>
          ))}
        </div>
        {/* Frosted pocket front — sits above the cards so they blur behind it. */}
        <div className="folder-glass pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[62%] rounded-[16px] border border-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_28px_-12px_rgba(0,0,0,0.22)] dark:border-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_10px_28px_-12px_rgba(0,0,0,0.55)]" />
      </m.div>
      <span className="mt-3 block text-center text-[13px] font-normal text-gray-1000 transition-opacity duration-150 ease-geist group-hover:opacity-60">
        {label}
      </span>
    </Link>
  );
}

/**
 * Take four preview tiles, walking the gallery in steps of `stride`. Photo sets
 * shot in a burst tend to have near-identical neighbours, so Snaps skips every
 * other frame to put four distinguishable images in the pocket; the design
 * galleries read fine in sequence. Falls back to consecutive tiles once the
 * stride would run off the end of a short gallery.
 */
function previews(items: GalleryItem[], stride = 1): ReactNode[] {
  const step = items.length >= 4 * stride ? stride : 1;
  return items.filter((_, i) => i % step === 0).slice(0, 4).map((d) => photo(d.src));
}

/** Only the folders with something behind them. */
const folders = [
  has.playground && {
    to: "/playground",
    label: site.pages.playground.folder,
    cards: previews(playground),
  },
  has.writing && {
    to: "/writing",
    label: site.pages.writing.folder,
    cards: posts.slice(0, 4).map((p) => article(p.title)),
  },
  has.snaps && {
    to: "/snaps",
    label: site.pages.snaps.folder,
    cards: previews(snaps, 2),
  },
].filter(Boolean) as { to: string; label: string; cards: ReactNode[] }[];

/**
 * Column counts as literal classes — Tailwind scans source text, so a computed
 * `grid-cols-${n}` would never make it into the stylesheet.
 */
const COLS = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

/**
 * A short row is centered at the width three folders would have occupied, so a
 * lone folder is folder-sized rather than stretched across the whole measure.
 * (640px column − gaps) ÷ 3 ≈ 200px each.
 */
const WIDTH = ["", "max-w-[200px]", "max-w-[420px]", ""];

export function Work() {
  if (folders.length === 0) return null;

  return (
    <section id="my-work" className="py-9">
      <div className="col">
        <h2 className="mb-8 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
          {site.headings.work}
        </h2>
        <LazyMotion features={domAnimation} strict>
          {/* One or two folders stay their natural size and sit centered rather
              than stretching to fill a three-up grid. */}
          <div className={`grid gap-4 sm:gap-6 ${COLS[folders.length]} ${WIDTH[folders.length]} mx-auto`}>
            {folders.map((f) => (
              <Folder key={f.to} {...f} />
            ))}
          </div>
        </LazyMotion>
      </div>
    </section>
  );
}
