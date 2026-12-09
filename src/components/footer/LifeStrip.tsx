import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "../../site.config";
import { experiences } from "../../content/experience";
import { ordinal } from "./visits";

type Cell = { key: string; year?: string; label: string; state: "lived" | "living" | "ahead"; goal: boolean };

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
    return { key: `y${i}`, label, state, goal: Boolean(g) };
  });
  return { cells, label: `${age} years old`, caption: `Fig 0.5 · ${cfg.years} squares, one for each year.` };
}

/** One square per calendar year of working life, labelled with the year, with a ring where a role began. */
function careerCells(): { cells: Cell[]; label: string; caption: string } | null {
  const year = (s: string) => {
    const d = new Date(`1 ${s}`);
    return Number.isNaN(d.getTime()) ? null : d.getFullYear();
  };
  const starts = experiences.map((e) => year(e.dates.from)).filter((n): n is number => n !== null);
  if (!starts.length) return null;
  const first = Math.min(...starts);
  const now = new Date().getFullYear();
  const byStart = new Map<number, (typeof experiences)[number]>();
  for (const e of experiences) {
    const y = year(e.dates.from);
    if (y !== null && !byStart.has(y)) byStart.set(y, e);
  }
  const cells = Array.from({ length: now - first + 4 }, (_, i): Cell => {
    const y = first + i;
    const role = byStart.get(y);
    return {
      key: `y${y}`,
      year: String(y),
      label: role ? `${y} · started as ${role.title} at ${role.company}` : y === now ? `${y} · this year` : y > now ? `${y}` : `${y} · year ${i + 1} on the job`,
      state: y < now ? "lived" : y === now ? "living" : "ahead",
      goal: Boolean(role),
    };
  });
  const n = now - first + 1;
  return { cells, label: `${n} years of work`, caption: `Fig 0.5 · ${n} years at work since ${first}. One square is one year.` };
}

/**
 * The strip of squares. Hover (or focus) one and a tag slides to it and types
 * its caption out, a letter at a time.
 */
export function LifeStrip() {
  const strip = lifeCells() ?? careerCells();
  const [tip, setTip] = useState<{ i: number; text: string; x: number } | null>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef(0);
  const host = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | undefined>();

  useEffect(() => () => clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    if (words.current) setWidth(Math.ceil(words.current.scrollWidth) + 16);
  }, [tip?.i]);

  if (!strip) return null;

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
          <span className={`lifetip${open ? " open" : ""}`} style={{ left: tip.x, width }}>
            <span ref={words} key={tip.i} className="words" aria-label={tip.text}>
              {[...tip.text].map((ch, k) => (
                <span key={k} className="ch" style={{ ["--k" as string]: k }} aria-hidden="true">{ch === " " ? " " : ch}</span>
              ))}
            </span>
          </span>
        )}
        {strip.cells.map((c, i) => (
          <span
            key={c.key}
            tabIndex={0}
            role="img"
            aria-label={c.label}
            className={["lifeyear", c.year && "labelled"].filter(Boolean).join(" ")}
            onPointerEnter={(e) => show(i, c.label, e.currentTarget)}
            onFocus={(e) => show(i, c.label, e.currentTarget)}
            onBlur={hide}
          >
            <span className={["lifecell", c.state === "lived" && "lived", c.state === "living" && "living", c.goal && "goal"].filter(Boolean).join(" ")} />
            {c.year && <span className="yr">{c.year}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
