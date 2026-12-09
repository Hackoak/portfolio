import { useEffect, useMemo, useRef, useState } from "react";
import type { SkillGroup } from "../content/skills";
import "./skills.css";

/** The row for a skill, shared so the palette and the home list read the same. */
const slash = (name: string) => (name.includes(".") ? name : `/${name}`);

/**
 * Skills as a command palette: one panel, a "/" filter on top, every group
 * listed beneath. Arrow keys move through the rows (instantly: keyboard moves
 * never animate), Enter opens the one that has a link, Escape clears the filter,
 * and pressing "/" anywhere on the page jumps to the filter.
 */
export function SkillsPalette({ groups }: { groups: SkillGroup[] }) {
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => {
    const n = q.trim().replace(/^\//, "").toLowerCase();
    return groups
      .map((g) => ({ ...g, items: g.items.filter((s) => !n || `${s.name} ${s.note}`.toLowerCase().includes(n)) }))
      .filter((g) => g.items.length);
  }, [groups, q]);
  const flat = shown.flatMap((g) => g.items);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const active = Math.min(at, Math.max(0, flat.length - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA/.test(t.tagName) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, q]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAt(Math.min(flat.length - 1, active + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt(Math.max(0, active - 1)); }
    else if (e.key === "Enter") { const s = flat[active]; if (s?.url) window.open(s.url, "_blank", "noopener"); }
    else if (e.key === "Escape") { setQ(""); setAt(0); }
  };

  let i = -1;
  return (
    <div className="palette" onKeyDown={onKey}>
      <label className="pal-top">
        <span className="pal-slash" aria-hidden>/</span>
        <input
          ref={input}
          value={q}
          onChange={(e) => { setQ(e.target.value); setAt(0); }}
          placeholder="Filter skills"
          aria-label="Filter skills"
          spellCheck={false}
          autoComplete="off"
        />
        <span className="pal-count">{flat.length === total ? `${total} skills` : `${flat.length} of ${total}`}</span>
      </label>

      <div ref={list} className="pal-body" role="listbox" aria-label="Skills">
        {shown.length === 0 && <p className="pal-empty">No skill matches “{q.trim()}”. Press Escape to clear the filter.</p>}
        {shown.map((g) => (
          <div key={g.title} role="group" aria-label={g.title}>
            <h3 className="pal-group">{g.title}</h3>
            {g.items.map((s) => {
              i += 1;
              const idx = i;
              const on = idx === active;
              const inner = (
                <>
                  <span className="pal-name">{slash(s.name)}</span>
                  <span className="pal-note">{s.note}</span>
                  {s.url && <kbd className="pal-key" aria-hidden>↵</kbd>}
                </>
              );
              const common = { role: "option", "aria-selected": on, "data-active": on, onMouseMove: () => setAt(idx), className: "pal-row" } as const;
              return s.url ? (
                <a key={s.name} href={s.url} target="_blank" rel="noreferrer noopener" {...common}>{inner}</a>
              ) : (
                <div key={s.name} {...common}>{inner}</div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="pal-foot" aria-hidden>
        <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
        <span><kbd>↵</kbd> open</span>
        <span><kbd>esc</kbd> clear</span>
      </div>
    </div>
  );
}
