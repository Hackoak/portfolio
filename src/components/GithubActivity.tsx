import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { githubUser } from "../content";
import { DraftNote } from "./DraftNote";
import { SocialIcon } from "../lib/socialIcons";
import { playHover } from "../lib/feedback";
import "./about.css";

type Day = { date: string; count: number; level: number };
const DAYS = 30;

const label = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(2026, (m || 1) - 1, d || 1)));
};

const noun = (n: number) => `${n.toLocaleString("en")} contribution${n === 1 ? "" : "s"}`;
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const OUT = "cubic-bezier(0.215, 0.61, 0.355, 1)";

/** Colour step from the day's share of the busiest day shown: 0 empty, 1 to 4 darker greens. */
const tone = (count: number, max: number) => {
  if (count === 0) return 0;
  const r = count / max;
  return r <= 0.25 ? 1 : r <= 0.5 ? 2 : r <= 0.75 ? 3 : 4;
};

/**
 * Thirty days of GitHub activity as a row of bars, with the last-30-days and
 * year-to-date totals beneath. The bars spring up one after another when the
 * strip scrolls into view; hovering one shrinks it and its neighbours, ticks,
 * and lifts a small card above it.
 */
export function GithubActivity() {
  const user = githubUser;
  const [all, setAll] = useState<Day[] | null>(null);
  const [hot, setHot] = useState<number | null>(null);
  const [seen, setSeen] = useState(false);
  const [wait, setWait] = useState(false);
  const [shift, setShift] = useState<number[]>([]);
  const wrap = useRef<HTMLElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const tips = useRef<(HTMLDivElement | null)[]>([]);
  const leave = useRef<number>(0);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (alive && Array.isArray(j.contributions) && j.contributions.length) setAll(j.contributions);
      })
      .catch(() => {});
    const t = window.setTimeout(() => setWait(true), 2500);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [user]);

  /* Wait until the strip is on screen, so the entrance is actually seen. */
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [user]);

  const days = all ? all.slice(-DAYS) : null;
  const shown: Day[] = days ?? Array.from({ length: DAYS }, (_, i) => ({ date: new Date(Date.now() - (DAYS - 1 - i) * 864e5).toISOString().slice(0, 10), count: 0, level: 0 }));
  const max = Math.max(...shown.map((d) => d.count), 1);
  const go = seen && (Boolean(all) || wait);

  /* On narrow screens, keep each card inside the strip. */
  useLayoutEffect(() => {
    if (!go) return;
    const measure = () => {
      const box = bars.current;
      if (!box) return;
      if (window.innerWidth >= 860) return setShift((s) => (s.length ? [] : s));
      const w = box.getBoundingClientRect().width;
      setShift(
        shown.map((_, i) => {
          const tip = tips.current[i];
          const slot = box.children[i] as HTMLElement | undefined;
          if (!tip || !slot) return 0;
          const mid = slot.offsetLeft + slot.offsetWidth / 2;
          const l = mid - tip.offsetWidth / 2;
          const r = mid + tip.offsetWidth / 2;
          return l < 0 ? -l : r > w ? w - r : 0;
        }),
      );
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [go, all]); // eslint-disable-line react-hooks/exhaustive-deps

  const enter = (i: number) => {
    clearTimeout(leave.current);
    setHot(i);
    playHover();
  };
  const out = () => {
    leave.current = window.setTimeout(() => setHot(null), 80);
  };

  /* Draft: no username yet. A quiet placeholder strip on your computer, nothing when published. */
  if (!user) {
    if (!import.meta.env.DEV) return null;
    return (
      <section id="github" className="py-9">
        <div className="col">
          <DraftNote>
            <p>✎ Your GitHub activity will show here as thirty bars, one per day, with last-30-days and year-to-date totals. Add your GitHub username in site.config.ts (the github entry in socials).</p>
          </DraftNote>
        </div>
      </section>
    );
  }

  const last30 = days ? days.reduce((n, d) => n + d.count, 0) : null;
  const year = all ? all[all.length - 1].date.slice(0, 4) : null;
  const ytd = all && year ? all.filter((d) => d.date.startsWith(year)).reduce((n, d) => n + d.count, 0) : null;
  const num = (n: number | null) => (n === null ? "—" : noun(n));

  return (
    <section id="github" ref={wrap} className="py-9" aria-label="GitHub contributions">
      <div className="col reveal flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px] text-gray-900">
          <a href={`https://github.com/${user}`} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-gray-1000">
            <SocialIcon kind="github" />
            <span>github.com/{user}</span>
          </a>
        </div>
        <div ref={bars} className="ghbars" onMouseLeave={out}>
          {shown.map((d, i) => {
            const isHot = hot === i;
            const near = hot !== null && Math.abs(hot - i) === 1;
            return (
              <div key={d.date} className="ghslot" onMouseEnter={() => enter(i)}>
                <div
                  className="ghfill"
                  data-level={tone(d.count, max)}
                  style={{
                    height: isHot ? 12 : near ? 16 : 20,
                    transform: go ? "scaleY(1)" : "scaleY(0)",
                    opacity: go ? 1 : 0,
                    transformOrigin: "bottom",
                    transition: go
                      ? `transform 400ms ${SPRING} ${20 * i}ms, opacity 300ms ease ${20 * i}ms, background-color .3s, height ${isHot || near ? `150ms ${OUT}` : "100ms ease"}`
                      : "none",
                  }}
                />
                <div
                  ref={(el) => { tips.current[i] = el; }}
                  className="ghtip"
                  style={{
                    transform: `translateX(calc(-50% + ${shift[i] ?? 0}px)) translateY(${isHot ? 0 : 4}px)`,
                    opacity: isHot ? 1 : 0,
                    transition: isHot ? `opacity 150ms ${OUT}, transform 150ms ${OUT}` : "opacity 100ms ease, transform 100ms ease",
                  }}
                >
                  <div>{label(d.date)}</div>
                  <small>{d.count === 0 ? "No contributions" : noun(d.count)}</small>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[12px] text-muted">
          <span>Last 30 days</span>
          <span className="tabular-nums">{num(last30)}</span>
        </div>
        <div className="border-t border-dotted border-gray-alpha-400" />
        <div className="flex items-center justify-between text-[12px] text-muted">
          <span>Year to date</span>
          <span className="tabular-nums">{num(ytd)}</span>
        </div>
      </div>
    </section>
  );
}
