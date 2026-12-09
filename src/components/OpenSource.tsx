import { useEffect, useState } from "react";
import { site } from "../site.config";
import { githubUser } from "../content";
import { notes } from "../content/notes";
import { Divider } from "./Divider";
import { HandNote } from "./HandNote";
import "./oss.css";

type Row = { repo: string; prs: number; issues: number };
type Data = { prs: number; issues: number; rows: Row[] };

const TTL = 60 * 60 * 1000;
const SHOWN = 10;

/** Pages of a GitHub issue search, as repo -> count, plus the search's own total. */
async function count(q: string, pages: number): Promise<{ total: number; by: Map<string, number> } | null> {
  const by = new Map<string, number>();
  let total = 0;
  for (let page = 1; page <= pages; page++) {
    const r = await fetch(`https://api.github.com/search/issues?q=${encodeURIComponent(q)}&per_page=100&page=${page}`, { headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) return page === 1 ? null : { total, by };
    const j = await r.json();
    total = j.total_count ?? total;
    const items: { repository_url: string }[] = j.items ?? [];
    for (const it of items) {
      const repo = it.repository_url.replace("https://api.github.com/repos/", "");
      by.set(repo, (by.get(repo) ?? 0) + 1);
    }
    if (items.length < 100) break;
  }
  return { total, by };
}

/** Merged pull requests and issues the user has opened in other people's repositories, grouped by repo. */
async function load(user: string): Promise<Data | null> {
  const key = `oss2:${user}`;
  try {
    const hit = JSON.parse(sessionStorage.getItem(key) || "null");
    if (hit && Date.now() - hit.at < TTL) return hit.data;
  } catch {
    /* no storage: fetch every time */
  }
  const prs = await count(`author:${user} is:pr is:merged -user:${user}`, 3);
  if (!prs) return null;
  const issues = (await count(`author:${user} is:issue -user:${user}`, 2)) ?? { total: 0, by: new Map<string, number>() };
  const repos = new Set([...prs.by.keys(), ...issues.by.keys()]);
  const rows = [...repos]
    .map((repo) => ({ repo, prs: prs.by.get(repo) ?? 0, issues: issues.by.get(repo) ?? 0 }))
    .sort((a, b) => b.prs + b.issues - (a.prs + a.issues) || b.prs - a.prs || a.repo.localeCompare(b.repo));
  const data = { prs: prs.total, issues: issues.total, rows };
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* ignore */
  }
  return data;
}

/**
 * Open source: pull requests merged into, and issues opened in, other people's
 * repositories, with each repo linking to the actual pull requests and issues. Read live from
 * GitHub; if there are none, or the lookup fails, the section (and the rule
 * above it) simply does not appear.
 */
export function OpenSource() {
  const user = githubUser;
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    load(user).then((d) => alive && setData(d)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  if (!user || !data || data.prs + data.issues < 1 || !data.rows.length) return null;
  const rows = data.rows.slice(0, SHOWN);
  return (
    <>
      <Divider />
      <HandNote note={notes.oss} />
      <section id="oss" className="py-9">
        <div className="col">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{site.headings.oss}</h2>
            <span className="font-mono text-[12px] text-gray-600">receipts included</span>
          </div>
          <p className="mb-5 text-[14px] leading-[1.65] text-gray-900">
            Work in other people&rsquo;s projects:{" "}
            <b className="font-medium text-gray-1000">
              {data.prs} merged {data.prs === 1 ? "pull request" : "pull requests"} and {data.issues} {data.issues === 1 ? "issue" : "issues"} across {data.rows.length} {data.rows.length === 1 ? "repo" : "repos"}
            </b>
            . Every row links to the actual pull requests and issues.
          </p>
          <table className="osstable" aria-label="Merged pull requests by repository">
            <thead>
              <tr>
                <th scope="col">repo</th>
                <th scope="col" className="num">merged prs</th>
                <th scope="col" className="num">issues</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const [owner, name] = r.repo.split("/");
                return (
                  <tr key={r.repo}>
                    <td className="repo">
                      <a href={r.prs ? `https://github.com/${r.repo}/pulls?q=is%3Apr+author%3A${user}+is%3Amerged` : `https://github.com/${r.repo}/issues?q=is%3Aissue+author%3A${user}`} target="_blank" rel="noopener noreferrer">
                        <span className="repo-label"><span className="owner">{owner}/</span>{name}</span>
                        <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M204,64V168a12,12,0,0,1-24,0V93L72.49,200.49a12,12,0,0,1-17-17L163,76H88a12,12,0,0,1,0-24H192A12,12,0,0,1,204,64Z" /></svg>
                      </a>
                    </td>
                    <td className="num">{r.prs}</td>
                    <td className="num">{r.issues}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
