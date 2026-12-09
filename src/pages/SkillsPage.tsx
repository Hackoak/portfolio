import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../site.config";
import { skillsShown, skillsSummary, skillCount } from "../content/skills";
import { SkillsList } from "../components/SkillsList";
import { Footer } from "../components/Footer";

/**
 * Every skill, in two columns: the longest group on the left, the shorter ones
 * stacked on the right. A "/" filter sits under the summary; pressing "/"
 * anywhere on the page jumps to it, Escape clears it. On narrow screens the
 * columns stack.
 */
export function SkillsPage() {
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Columns are decided from the full list, so filtering never shuffles groups between them. */
  const biggest = skillsShown.reduce((a, g) => (g.items.length > a.items.length ? g : a), skillsShown[0]);
  const n = q.trim().replace(/^\//, "").toLowerCase();
  const filtered = useMemo(
    () =>
      skillsShown
        .map((g) => ({ ...g, items: g.items.filter((s) => !n || `${s.name} ${s.note}`.toLowerCase().includes(n)) }))
        .filter((g) => g.items.length),
    [n],
  );
  const left = filtered.filter((g) => g.title === biggest.title);
  const right = filtered.filter((g) => g.title !== biggest.title);
  const found = filtered.reduce((c, g) => c + g.items.length, 0);

  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="mx-auto max-w-[768px] px-8">
          <Link to="/" className="reveal inline-flex items-center gap-1.5 text-[13px] text-muted transition-opacity duration-150 hover:opacity-60">
            <span aria-hidden>←</span> Home
          </Link>
          <h1 className="reveal mt-7 text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-gray-1000">{site.headings.skills}</h1>
          <p className="reveal mt-3 max-w-[520px] text-[14px] leading-[1.65] text-gray-900">{skillsSummary}</p>

          <label className="reveal mt-6 flex h-[34px] max-w-[520px] cursor-text items-center gap-2 rounded-lg border border-gray-alpha-300 px-3 focus-within:border-gray-alpha-500">
            <span aria-hidden className="font-mono text-[14px] text-gray-700">/</span>
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setQ("")}
              placeholder="Filter skills"
              aria-label="Filter skills"
              spellCheck={false}
              autoComplete="off"
              className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-gray-1000 outline-none placeholder:text-faint"
            />
            <span className="text-[12px] tabular-nums text-gray-700">{n ? `${found} of ${skillCount}` : `${skillCount} skills`}</span>
          </label>

          {found === 0 ? (
            <p className="mt-10 text-[14px] text-muted">No skill matches “{q.trim()}”. Press Escape to clear the filter.</p>
          ) : (
            <div className="mt-10 grid items-start gap-x-16 gap-y-8 md:grid-cols-2">
              <div className="flex flex-col gap-8"><SkillsList groups={left} /></div>
              <div className="flex flex-col gap-8"><SkillsList groups={right} /></div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
