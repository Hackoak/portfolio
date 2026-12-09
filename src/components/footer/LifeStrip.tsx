import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "../../site.config";
import { experiences } from "../../content/experience";
import { education, awards } from "../../content/background";
import { ordinal } from "./visits";

/** Width of one square and its gap, in px; 8px square + 4px gap, as in footer.css. */
const CELL = 12;

type Cell = { key: string; y?: number; year?: string; label: string; state: "lived" | "living" | "ahead"; goal: boolean };

/** One square per year of life, with the milestones from site.config.strip. */
function lifeCells(): { cells: Cell[]; label: string; caption: string } | null {
  const cfg = site.strip;
  if (!cfg) return null;
  const born = new Date(`${cfg.born}T12:00:00`);
  const today = new Date();
  let age = today.getFullYear() - born.getFullYear();
  const birthday = new Date(today.getFullYear(), born.getMonth(), born.getDate());
  if (today < birthday) age -= 1;
  const next = new Date(today.getFullYear() + (today < birthday ? 0 : 1), born.getMonth(), born.getDate());
  const days = Math.ceil((next.getTime() - today.getTime()) / 864e5);
  const goals = new Map(cfg.milestones.map((m) => [m.year - born.getFullYear(), m]));
  const cells = Array.from({ length: cfg.years }, (_, i): Cell => {
    const g = goals.get(i);
    const year = born.getFullYear() + i;
    const state = i < age ? "lived" : i === age ? "living" : "ahead";
    const label = i === age ? `${ordinal(age + 1)} birthday in ${days} ${days === 1 ? "day" : "days"}` : g ? `${g.year} · ${g.label}` : state === "lived" ? `${year} · age ${i}` : `${year}`;
    return { key: `y${i}`, y: year, label, state, goal: Boolean(g) };
  });
  return { cells, label: `${age} years old`, caption: `Fig 0.5 · ${cfg.years} squares, one for each year.` };
}

/**
 * One square per year, from the first thing in your story to a few years ahead.
 * A year in which something happened (a course, a job, an award) becomes a
 * circle, and hovering it lists what. Everything comes from the same content
 * the rest of the site uses.
 */
function yearCells(): { cells: Cell[]; label: string; caption: string } | null {
  const events = new Map<number, string[]>();
  const add = (y: number, text: string) => {
    if (Number.isFinite(y)) events.set(y, [...(events.get(y) ?? []), text]);
  };
  const years = (s: string) => (s.match(/\d{4}/g) ?? []).map(Number);
  for (const e of education) {
    const [from, to] = years(e.when);
    if (from) add(from, `began ${e.title}`);
    if (to) add(to, `finished ${e.title}`);
  }
  for (const a of awards) for (const y of years(a.when)) add(y, a.title);
  for (const e of experiences) {
    const [from] = years(e.dates.from);
    const [to] = years(e.dates.to);
    if (from) add(from, `joined ${e.company} as ${e.title}`);
    if (to) add(to, `left ${e.company}`);
  }
  if (!events.size) return null;
  const first = Math.min(...events.keys());
  const now = new Date().getFullYear();
  const cells = Array.from({ length: now - first + 4 }, (_, i): Cell => {
    const y = first + i;
    const what = events.get(y);
    return {
      key: `y${y}`,
      y,
      year: String(y),
      label: what ? `${y} · ${what.join(" · ")}` : y === now ? `${y} · this year` : `${y}`,
      state: y < now ? "lived" : y === now ? "living" : "ahead",
      goal: Boolean(what),
    };
  });
  return { cells, label: `Years since ${first}`, caption: `Fig 0.5 · One square for every year since ${first}. A circle is a year something happened.` };
}

/**
 * The strip of squares. Hover (or focus) one and a tag slides to it and types
 * its caption out, a letter at a time.
 */
export function LifeStrip() {
  const strip = lifeCells() ?? yearCells();
  const [tip, setTip] = useState<{ i: number; text: string; x: number } | null>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef(0);
  const host = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | undefined>();
  const [fit, setFit] = useState(0);

  useEffect(() => () => clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    if (words.current) setWidth(Math.ceil(words.current.scrollWidth) + 16);
  }, [tip?.i]);

  /* How many squares fit on a line, so the last line can be filled with empty ones. */
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => setFit(Math.floor((el.clientWidth + 1) / CELL));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [!!strip]);

  if (!strip) return null;
  const lineEnd = fit > 0 ? Math.ceil(strip.cells.length / fit) * fit : strip.cells.length;
  const lastY = strip.cells[strip.cells.length - 1]?.y;
  /* The rest of the line carries on counting years, so every square has a caption. */
  const cells: Cell[] = [
    ...strip.cells,
    ...(lastY === undefined ? [] : Array.from({ length: Math.max(0, lineEnd - strip.cells.length) }, (_, k): Cell => ({ key: `f${k}`, y: lastY + k + 1, label: String(lastY + k + 1), state: "ahead", goal: false }))),
  ];

  const show = (i: number, text: string, el: HTMLElement) => {
    clearTimeout(timer.current);
    const h = host.current?.getBoundingClientRect();
    const c = el.getBoundingClientRect();
    setTip({ i, text, x: c.left + c.width / 2 - (h?.left ?? 0) });
    setOpen(true);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 160);
  };

  return (
    <div className="life" aria-label={strip.label}>
      <p className="fig lifefig">{strip.caption}</p>
      <div ref={host} className="lifestrip" onPointerLeave={hide}>
        {tip && (
          <span className={`lifetip${open ? " open" : ""}`} style={{ left: Math.max((width ?? 0) / 2, Math.min(tip.x, (host.current?.clientWidth ?? 9999) - (width ?? 0) / 2)), width }}>
            <span ref={words} key={tip.i} className="words" aria-label={tip.text}>
              {[...tip.text].map((ch, k) => (
                <span key={k} className="ch" style={{ ["--k" as string]: k }} aria-hidden="true">{ch === " " ? " " : ch}</span>
              ))}
            </span>
          </span>
        )}
        {cells.map((c, i) => (
          <span
            key={c.key}
            tabIndex={0}
            role="img"
            aria-label={c.label}
            className="lifeyear"
            onPointerEnter={(e) => show(i, c.label, e.currentTarget)}
            onFocus={(e) => show(i, c.label, e.currentTarget)}
            onBlur={hide}
          >
            <span className={["lifecell", c.state === "lived" && "lived", c.state === "living" && "living", c.goal && "goal"].filter(Boolean).join(" ")} />
          </span>
        ))}
      </div>
    </div>
  );
}
