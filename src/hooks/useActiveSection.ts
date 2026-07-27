import { useEffect, useState } from "react";

/**
 * The line a section has to cross to count as the one being read — a little
 * below the top of the viewport, matched to the `scroll-mt` on the headings so
 * a jumped-to section is immediately the active one.
 */
const READING_LINE = 120;

/**
 * Tracks which of the given section ids the reader is currently in, so a table
 * of contents can mark its place. The last id wins at the very bottom of the
 * page, otherwise a short trailing section could never become active.
 *
 * Ids must be in document order. Measured on scroll and resize behind a single
 * rAF, the same throttle the dock uses.
 */
export function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState(ids[0] ?? "");
  // Ids arrive as a fresh array each render; key the effect on the contents.
  const key = ids.join("|");

  useEffect(() => {
    const list = key ? key.split("|") : [];
    if (list.length === 0) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      let current = list[0];
      for (const id of list) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top > READING_LINE) break;
        current = id;
      }
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = list[list.length - 1];
      setActive((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [key]);

  return active;
}
