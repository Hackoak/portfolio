import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, domAnimation, m, useReducedMotion, type Variants } from "motion/react";
import { site } from "../site.config";
import { has, playground, posts, snaps, projects, awards, education } from "../content";
import type { GalleryItem } from "../lib/gallery";
import { AppGlyph } from "./Phone";

const spring = { type: "spring", bounce: 0.28, duration: 0.5 } as const;

const container: Variants = { rest: {}, hover: {} };

/**
 * Card width and rest/hover transforms for a spread of `n` cards.
 *
 * The cards fan out of the pocket: slightly rotated at rest, rotated further
 * and spread wider on hover, so the photos appear to shift and settle as the
 * folder opens. Wider cards when there are fewer of them (two photos shouldn't
 * look like a lonely strip), capped at 46%.
 *
 * Computed rather than hardcoded so a folder holding two images still spreads
 * symmetrically — anything less than four used to sit lopsided off to the left.
 */
function layout(n: number): { width: number; variants: Variants[] } {
  const width = Math.min(46, 200 / (n + 1));
  // Total horizontal travel across the spread, in % of a card's own width.
  const step = n > 1 ? (100 / (n - 1)) * (100 / width - 1) : 50;
  // Hover opens the fan a touch wider than rest.
  const hoverStep = step * 1.1;
  const restFirst = -50 - ((n - 1) * step) / 2;
  const hoverFirst = -50 - ((n - 1) * hoverStep) / 2;
  const mid = (n - 1) / 2;

  const variants = Array.from({ length: n }, (_, i) => {
    const outer = n > 1 && (i === 0 || i === n - 1);
    return {
      rest: {
        x: `${restFirst + i * step}%`,
        y: outer ? "3%" : "0%",
        rotate: (i - mid) * 2.5,
      },
      hover: {
        x: `${hoverFirst + i * hoverStep}%`,
        y: outer ? "-25%" : "-28%",
        rotate: (i - mid) * 3.2,
      },
    };
  });

  return { width, variants };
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

export function Folder({
  to,
  href,
  label,
  cards,
  onSelect,
  selected,
}: {
  to?: string;
  href?: string;
  label: string;
  cards: ReactNode[];
  /** Makes the folder a button that picks something on the same page. */
  onSelect?: () => void;
  selected?: boolean;
}) {
  const reduce = useReducedMotion();
  const shown = cards.slice(0, 4);
  const { width, variants } = layout(shown.length);
  const z = depth(shown.length);

  const className =
    "group relative block transition-[z-index,transform] duration-150 ease-out hover:z-10 focus-within:z-10 active:scale-[0.98]";

  const body = (
    <>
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
              className="absolute left-1/2 top-[8%] overflow-hidden rounded-[9px] bg-background-100 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.22)] ring-1 ring-black/[0.06] dark:ring-white/[0.08]"
              style={{
                width: `${width}%`,
                aspectRatio: "3 / 4",
                zIndex: z[i],
                transformOrigin: "bottom center",
              }}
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
      <span className={`mt-3 block text-center text-[13px] text-gray-1000 transition-opacity duration-150 ease-geist group-hover:opacity-60 ${selected === undefined ? "font-normal" : selected ? "font-medium" : "font-normal opacity-60"}`}>
        {label}
      </span>
    </>
  );

  if (onSelect) {
    return (
      <button type="button" onClick={onSelect} aria-pressed={selected} className={`${className} w-full cursor-pointer`} aria-label={label}>
        {body}
      </button>
    );
  }
  return href ? (
    <a href={href} target="_blank" rel="noopener" className={className} aria-label={label}>
      {body}
    </a>
  ) : (
    <Link to={to!} className={className} aria-label={label}>
      {body}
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

type FolderEntry = { label: string; cards: ReactNode[]; to?: string; href?: string };

/**
 * Plain paper covers for the folders with no photos, in the same quiet style as
 * the Writing previews: a small title over a few faux lines. No colour fills, so
 * the frosted pocket reads against the page rather than a gradient.
 */
export const cover = (title: string, detail?: string) => (
  <div className="flex h-full w-full flex-col bg-background-100 p-[9px]">
    <div className="mb-[5px] h-[3px] w-6 rounded-full bg-gray-300" />
    <p className="mb-[3px] text-[7.5px] font-semibold leading-[1.2] tracking-[-0.01em] text-gray-1000">{title}</p>
    {detail && <p className="mb-[6px] text-[6px] leading-[1.3] text-muted">{detail}</p>}
    <div className="flex flex-col gap-[3px]">
      <div className="h-[2.5px] w-full rounded-full bg-gray-200" />
      <div className="h-[2.5px] w-4/5 rounded-full bg-gray-200" />
      <div className="h-[2.5px] w-3/5 rounded-full bg-gray-200" />
    </div>
  </div>
);

/** A folder that opens its own section on /experience, unless given a page. */
function folder(id: "projects" | "awards" | "education", titles: ReactNode[], to = `/experience#${id}`): FolderEntry[] {
  return titles.length ? [{ to, label: site.headings[id], cards: titles }] : [];
}

/** Only the folders listed in site.workFolders that have something behind them. */
const folders: FolderEntry[] = site.workFolders.flatMap((name): FolderEntry[] => {
  switch (name) {
    case "projects":
      return folder(
        "projects",
        projects.map((p) => (
          <div key={p.slug} className="flex h-full w-full flex-col bg-background-100 p-[9px]">
            <span className={`mb-[6px] flex h-[18px] w-[18px] items-center justify-center rounded-[5px] text-white ${p.tone}`}>
              <AppGlyph name={p.icon} className="h-[11px] w-[11px]" />
            </span>
            <p className="text-[7.5px] font-semibold leading-[1.2] tracking-[-0.01em] text-gray-1000">{p.title}</p>
            <p className="mt-[3px] line-clamp-3 text-[6px] leading-[1.35] text-muted">{p.short}</p>
          </div>
        )),
        "/projects"
      );
    case "awards":
      return folder("awards", awards.map((a) => cover(a.title, a.when)));
    case "education":
      return folder("education", education.map((e) => cover(e.title, e.when)));
    case "playground":
      return has.playground
        ? [{ to: "/playground", label: site.pages.playground.folder, cards: previews(playground) }]
        : [];
    case "writing":
      return has.writing
        ? [
            {
              to: "/writing",
              label: site.pages.writing.folder,
              cards: posts.slice(0, 4).map((p) => article(p.title)),
            },
          ]
        : [];
    case "snaps":
      return has.snaps
        ? [{ to: "/snaps", label: site.pages.snaps.folder, cards: previews(snaps, 2) }]
        : [];
    default:
      return [];
  }
});

/**
 * Column counts as literal classes — Tailwind scans source text, so a computed
 * `grid-cols-${n}` would never make it into the stylesheet.
 */
const COLS = [
  "",
  "grid-cols-1",
  "grid-cols-2",
  "grid-cols-3",
  "grid-cols-2 sm:grid-cols-4",
  "grid-cols-3",
  "grid-cols-3",
];

/**
 * A short row is centered at the width three folders would have occupied, so a
 * lone folder is folder-sized rather than stretched across the whole measure.
 * (640px column − gaps) ÷ 3 ≈ 200px each.
 */
const WIDTH = ["", "max-w-[200px]", "max-w-[420px]", "", "", "", ""];

export function Work() {
  if (!site.showWorkSection || folders.length === 0) return null;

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
              <Folder key={f.href ?? f.to} {...f} />
            ))}
          </div>
        </LazyMotion>
      </div>
    </section>
  );
}
