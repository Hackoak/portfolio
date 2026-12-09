import { useEffect, useState } from "react";
import { site } from "../site.config";
import { githubUser } from "../content";
import { notes } from "../content/notes";
import { Divider } from "./Divider";
import { HandNote } from "./HandNote";
import "./oss.css";

type Row = { repo: string; n: number };
type Data = { total: number; rows: Row[] };

const TTL = 60 * 60 * 1000;
const SHOWN = 10;

/** Merged pull requests the user has had accepted into other people's repositories, newest 300, grouped by repo. */
async function load(user: string): Promise<Data | null> {
  const key = `oss:${user}`;
  try {
    const hit = JSON.parse(sessionStorage.getItem(key) || "null");
    if (hit && Date.now() - hit.at < TTL) return hit.data;
  } catch {
    /* no storage: fetch every time */
  }
  const q = encodeURIComponent(`author:${user} is:pr is:merged -user:${user}`);
  const counts = new Map<string, number>();
  let total = 0;
  for (let page = 1; page <= 3; page++) {
    const r = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=100&page=${page}`, { headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) {
      if (page === 1) return null;
      break;
    }
    const j = await r.json();
    total = j.total_count ?? total;
    const items: { repository_url: string }[] = j.items ?? [];
    for (const it of items) {
      const repo = it.repository_url.replace("https://api.github.com/repos/", "");
      counts.set(repo, (counts.get(repo) ?? 0) + 1);
    }
    if (items.length < 100) break;
  }
  const rows = [...counts].map(([repo, n]) => ({ repo, n })).sort((a, b) => b.n - a.n || a.repo.localeCompare(b.repo));
  const data = { total, rows };
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* ignore */
  }
  return data;
}

/**
 * Open source: how many pull requests were merged into other people's
 * repositories, with each repo linking to the actual merged PRs. Read live from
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

  if (!user || !data || data.total < 1 || !data.rows.length) return null;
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
          <p className="reveal mb-5 text-[14px] leading-[1.65] text-gray-900">
            Pull requests merged into other people&rsquo;s projects:{" "}
            <b className="font-medium text-gray-1000">
              {data.total} across {data.rows.length} {data.rows.length === 1 ? "repo" : "repos"}
            </b>
            . Every row links to the actual merged pull requests.
          </p>
          <table className="osstable reveal" aria-label="Merged pull requests by repository">
            <thead>
              <tr>
                <th scope="col">repo</th>
                <th scope="col" className="num">merged prs</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const [owner, name] = r.repo.split("/");
                return (
                  <tr key={r.repo}>
                    <td className="repo">
                      <a href={`https://github.com/${r.repo}/pulls?q=is%3Apr+author%3A${user}+is%3Amerged`} target="_blank" rel="noopener noreferrer">
                        <span className="repo-label"><span className="owner">{owner}/</span>{name}</span>
                        <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M204,64V168a12,12,0,0,1-24,0V93L72.49,200.49a12,12,0,0,1-17-17L163,76H88a12,12,0,0,1,0-24H192A12,12,0,0,1,204,64Z" /></svg>
                      </a>
                    </td>
                    <td className="num">{r.n}</td>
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
