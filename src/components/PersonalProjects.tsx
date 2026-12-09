import { useEffect, useState } from "react";
import { site } from "../site.config";
import { githubUser } from "../content";
import { notes } from "../content/notes";
import { Divider } from "./Divider";
import { HandNote } from "./HandNote";
import "./personal.css";

type Repo = { name: string; description: string; html_url: string; language: string | null; stargazers_count: number; fork: boolean; archived: boolean; pushed_at: string; owner: { login: string } };

const TTL = 60 * 60 * 1000;
const SHOWN = 4;
const LANG: Record<string, string> = {
  Dart: "#0e7490", TypeScript: "#1d4ed8", JavaScript: "#a16207", Python: "#1d4ed8", Kotlin: "#7c3aed", Java: "#b45309",
  Swift: "#c2410c", Go: "#0e7490", Rust: "#9a3412", HTML: "#be123c", CSS: "#6d28d9", Shell: "#15803d",
};

async function load(user: string): Promise<Repo[]> {
  const key = `repos:${user}`;
  try {
    const hit = JSON.parse(sessionStorage.getItem(key) || "null");
    if (hit && Date.now() - hit.at < TTL) return hit.data;
  } catch {
    /* no storage */
  }
  const r = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`, { headers: { Accept: "application/vnd.github+json" } });
  if (!r.ok) return [];
  const all: Repo[] = await r.json();
  const data = all
    .filter((x) => !x.fork && !x.archived && x.description && x.name.toLowerCase() !== user.toLowerCase())
    .sort((a, b) => b.stargazers_count - a.stargazers_count || +new Date(b.pushed_at) - +new Date(a.pushed_at))
    .slice(0, SHOWN);
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* ignore */
  }
  return data;
}

/**
 * Off the clock: your own public repositories that have a description, most
 * starred first, as a short list of cards. Read live from GitHub; with none, or
 * if the lookup fails, the section and the rule above it do not appear.
 */
export function PersonalProjects() {
  const user = githubUser;
  const [repos, setRepos] = useState<Repo[]>([]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    load(user).then((d) => alive && setRepos(d)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  if (!user || !repos.length) return null;
  return (
    <>
      <Divider />
      <HandNote note={notes.personal} />
      <section id="personal" className="py-9">
        <div className="col">
          <p className="ap-eyebrow">Personal projects</p>
          <h2 className="mb-5 mt-2 text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-gray-1000">{site.headings.personal}</h2>
          <div className="pgrid">
            {repos.map((r) => (
              <a key={r.html_url} className="pcard" href={r.html_url} target="_blank" rel="noopener noreferrer">
                <span className="pshot" style={{ background: LANG[r.language ?? ""] ?? "#52525b" }} aria-hidden="true">
                  <span>{r.name}</span>
                </span>
                <span className="pbody">
                  <span className="ptitle">{r.name}</span>
                  <span className="pdesc">{r.description}</span>
                  <span className="plink">
                    {r.language ? `${r.language} · ` : ""}github.com/{r.owner.login}/{r.name} <span aria-hidden>↗</span>
                  </span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
