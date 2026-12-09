import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "../../site.config";
import { experiences } from "../../content/experience";
import { ordinal } from "./visits";

type Cell = { key: string; label: string; state: "lived" | "living" | "ahead"; goal: boolean };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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

/** One square per month of working life, with a ring where a new role began. */
function careerCells(): { cells: Cell[]; label: string; caption: string } | null {
  const idx = (s: string) => {
    const d = new Date(`1 ${s}`);
    return Number.isNaN(d.getTime()) ? null : d.getFullYear() * 12 + d.getMonth();
  };
  const starts = experiences.map((e) => idx(e.dates.from)).filter((n): n is number => n !== null);
  if (!starts.length) return null;
  const first = Math.min(...starts);
  const nowD = new Date();
  const now = nowD.getFullYear() * 12 + nowD.getMonth();
  const name = (m: number) => `${MONTHS[m % 12]} ${Math.floor(m / 12)}`;
  const byStart = new Map(experiences.map((e) => [idx(e.dates.from), e]));
  const cells = Array.from({ length: now - first + 13 }, (_, i): Cell => {
    const m = first + i;
    const role = byStart.get(m);
    return {
      key: `m${m}`,
      label: role ? `${name(m)} · started as ${role.title} at ${role.company}` : m === now ? `${name(m)} · this month` : m > now ? name(m) : `${name(m)} · month ${i + 1} on the job`,
      state: m < now ? "lived" : m === now ? "living" : "ahead",
      goal: Boolean(role),
    };
  });
  return { cells, label: `${now - first + 1} months of work`, caption: `Fig 0.5 · ${now - first + 1} months at work since ${name(first)}. One square is one month.` };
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
            className={["lifecell", c.state === "lived" && "lived", c.state === "living" && "living", c.goal && "goal"].filter(Boolean).join(" ")}
            onPointerEnter={(e) => show(i, c.label, e.currentTarget)}
            onFocus={(e) => show(i, c.label, e.currentTarget)}
            onBlur={hide}
          />
        ))}
      </div>
    </div>
  );
}
