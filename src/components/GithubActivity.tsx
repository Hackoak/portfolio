import { useEffect, useRef, useState } from "react";
import { githubUser } from "../content";
import { DraftNote } from "./DraftNote";
import { SocialIcon } from "../lib/socialIcons";
import "./about.css";

type Day = { date: string; count: number; level: number };
const DAYS = 30;

const label = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(2026, (m || 1) - 1, d || 1)));
};

/** Thirty days of GitHub activity as a row of bars; hover one to read its day. */
export function GithubActivity() {
  const user = githubUser;
  const [days, setDays] = useState<Day[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [hot, setHot] = useState<number | null>(null);
  const bars = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (!alive || !Array.isArray(j.contributions) || !j.contributions.length) return;
        const all: Day[] = j.contributions;
        setDays(all.slice(-DAYS));
        const month = new Date().toISOString().slice(0, 7);
        setTotal(all.filter((d) => d.date.startsWith(month)).reduce((n, d) => n + (d.count || 0), 0));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  /* Draft: no username yet. A quiet placeholder strip on your computer, nothing when published. */
  if (!user) {
    if (!import.meta.env.DEV) return null;
    return (
      <section id="github" className="py-9">
        <div className="col">
          <DraftNote>
            <p>✎ Your GitHub activity will show here as thirty bars, one per day. Add your GitHub username in site.config.ts (the github entry in socials).</p>
          </DraftNote>
        </div>
      </section>
    );
  }

  const shown: Day[] = days ?? Array.from({ length: DAYS }, (_, i) => ({ date: new Date(Date.now() - (DAYS - 1 - i) * 864e5).toISOString().slice(0, 10), count: 0, level: 0 }));

  return (
    <section id="github" className="py-9" aria-label="GitHub contributions">
      <div className="col reveal flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px] text-gray-900">
          <a href={`https://github.com/${user}`} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-gray-1000">
            <SocialIcon kind="github" />
            <span>github.com/{user}</span>
          </a>
          <span className="font-mono text-[11.5px] text-muted">{total !== null ? `${total} contributions this month` : "30d activity"}</span>
        </div>
        <div ref={bars} className="ghbars" onMouseLeave={() => setHot(null)}>
          {shown.map((d, i) => (
            <div key={d.date} className={`ghslot${hot === i ? " hot" : hot !== null && Math.abs(hot - i) === 1 ? " near" : ""}`} onMouseEnter={() => setHot(i)}>
              <div className="ghfill" data-level={d.level} />
              <div className="ghtip">
                <div>{label(d.date)}</div>
                <small>{d.count === 0 ? "No contributions" : `${d.count} contribution${d.count === 1 ? "" : "s"}`}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
