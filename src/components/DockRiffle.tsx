import { useEffect, useRef, useState, type ReactNode } from "react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { pickSome } from "../lib/pick";

/** One image in the loop. `id` keys the element; `src` is what gets fetched. */
export type RiffleFrame = { id: string; src: string };

const STEP_MS = 200;
const FADE_MS = 160;

export type DockRiffleProps = {
  /** The icon this covers, and hands back to when you leave. */
  icon: ReactNode;
  /** The collection to draw from. `count` of them are in the loop. */
  frames: readonly RiffleFrame[];
  /** True while this is the item being pointed at. */
  play: boolean;
  /**
   * False until the reader has shown any interest at all. Nothing is fetched
   * before this goes true — arm it on interest in the whole dock, not this icon,
   * which buys the fetches a few hundred milliseconds of head start.
   */
  armed?: boolean;
  /** How many are in the loop. Default 5. */
  count?: number;
  /** Corner radius of the plate. Match the button's inner radius. */
  radius?: number | string;
};

/**
 * An icon that fills with photographs while you point at it, one giving way to
 * the next, and goes back to being an icon when you leave.
 *
 * It fills its parent, which must be `relative`, and insets itself by 2px — the
 * nesting rule for concentric corners: an inner radius should be the outer
 * radius minus the gap, or the two curves visibly disagree.
 *
 * Two things make it work:
 *
 * Nothing is fetched until `armed` — a dock is on every page and these are real
 * image files, so a handful per icon is not a cost to pay for chrome nobody has
 * reached for.
 *
 * The outgoing frame is held at full opacity underneath the incoming one. Two
 * frames crossfading past each other both sit below 1 in the middle, and the
 * icon flashes through the gap. Only the arriving frame ever animates up;
 * everything older stays opaque and covered.
 *
 * Reduced motion gets the icon and nothing else — not even the fetches.
 */
export function DockRiffle({
  icon,
  frames,
  play,
  armed = true,
  count = 5,
  radius = 10,
}: DockRiffleProps) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLSpanElement>(null);
  const [picks, setPicks] = useState<RiffleFrame[]>([]);
  /** Which have decoded. Only these are in the loop; the rest join as they land. */
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  /** Which frame is up. -1 is "none, show the icon". */
  const [tick, setTick] = useState(-1);

  const mark = (src: string) =>
    setLoaded((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));

  // A different handful per page load, chosen once. Re-picking per hover would
  // make every hover a fresh set of downloads. After mount, because the pick is
  // random and the server has no way to agree with it.
  useEffect(() => {
    if (!armed || reduce || picks.length || !frames.length) return;
    setPicks(pickSome(frames, count));
  }, [armed, reduce, picks.length, frames, count]);

  // A file already in cache when it mounts fires its load event before React can
  // hear it, so the ones that are already complete have to be swept up by hand.
  useEffect(() => {
    for (const img of box.current?.querySelectorAll("img") ?? []) {
      const src = img.getAttribute("src");
      if (src && img.complete && img.naturalWidth > 0) mark(src);
    }
  }, [picks]);

  // The loop. Deliberately not keyed on how many have loaded: that number grows
  // over the first hover, and restarting the interval each time a file landed
  // would stutter the riffle back to its first frame. The count is read at render
  // instead, so a photograph that arrives late joins the rotation in progress.
  useEffect(() => {
    if (!play || reduce) {
      setTick(-1);
      return;
    }
    setTick(0);
    const id = window.setInterval(() => setTick((t) => t + 1), STEP_MS);
    return () => window.clearInterval(id);
  }, [play, reduce]);

  const ready = picks.filter((p) => loaded.has(p.src));
  const at = (n: number) =>
    ready.length ? ready[((n % ready.length) + ready.length) % ready.length] : null;

  const current = tick >= 0 ? at(tick) : null;
  const previous = tick >= 1 ? at(tick - 1) : null;

  return (
    <>
      {icon}
      {picks.length > 0 && (
        <LazyMotion features={domAnimation} strict>
          <span
            ref={box}
            aria-hidden
            className="pointer-events-none absolute inset-[2px] overflow-hidden"
            style={{ borderRadius: radius }}
          >
            {picks.map((frame) => {
              const isCurrent = frame === current;
              return (
                <m.img
                  key={frame.id}
                  src={frame.src}
                  alt=""
                  draggable={false}
                  decoding="async"
                  // Chrome, not content. These must never compete with the page's
                  // own images for bandwidth.
                  fetchPriority="low"
                  onLoad={() => mark(frame.src)}
                  // h-full/w-full as utilities rather than a style rule: Tailwind's
                  // preflight sets `img { height: auto }`, which outranks a plain
                  // `height: 100%` and would let every frame stand at its own
                  // aspect ratio and overflow the button.
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ zIndex: isCurrent ? 2 : 1 }}
                  initial={false}
                  animate={{ opacity: isCurrent || frame === previous ? 1 : 0 }}
                  transition={{ duration: FADE_MS / 1000, ease: "easeOut" }}
                />
              );
            })}
          </span>
        </LazyMotion>
      )}
    </>
  );
}
