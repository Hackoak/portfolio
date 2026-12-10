import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { site } from "../site.config";
import { has, feedEnabled } from "../content";
import { experiences } from "../content/experience";
import { projects } from "../content/projects";
import { getThemeChoice, setThemeChoice } from "../lib/theme";
import { isMuted, setMuted, unlockAudio } from "../lib/feedback";
import { copy } from "../lib/copy";
import { openWrite } from "./write/WriteToMe";

type Command = { group: string; label: string; run: () => void };

/**
 * ⌘K / Ctrl+K: jump anywhere, or change a setting, without the pointer. A
 * native <dialog> supplies the focus trap, Escape and focus restore. It opens
 * with no animation, because a keyboard action should feel instant.
 */
export function CommandMenu() {
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const open = () => {
    if (dialog.current?.open) return;
    setQuery("");
    setActive(0);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-search", open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-search", open);
    };
  }, []);

  const commands = useMemo<Command[]>(() => {
    const go = (group: string, label: string, to: string): Command => ({ group, label, run: () => navigate(to) });
    const email = site.socials.find((s) => s.kind === "email");
    return [
      go("Pages", "Home", "/"),
      ...(has.experience ? [go("Pages", site.pages.experience.title, "/experience")] : []),
      ...(has.projects ? [go("Pages", site.headings.projects, "/projects")] : []),
      ...(has.writing ? [go("Pages", site.pages.writing.title, "/writing")] : []),
      ...(has.resumePage ? [go("Pages", site.pages.resume.title, "/resume")] : []),
      ...(has.ama ? [go("Pages", "AMA", "/ama")] : []),
      ...(import.meta.env.DEV ? [go("Pages", "Editor", "/editor")] : []),
      ...(feedEnabled
        ? [
            { group: "Pages", label: "RSS feed", run: () => void window.open("/feed.xml", "_blank", "noopener") },
            { group: "Pages", label: "JSON feed", run: () => void window.open("/feed.json", "_blank", "noopener") },
          ]
        : []),
      ...projects.map((p) => go("Projects", p.title, `/projects/${p.slug}`)),
      ...experiences.filter((e) => e.detailed).map((e) => go("Roles", e.company, `/experience#${e.id}`)),
      {
        group: "Settings",
        label: "Switch light or dark theme",
        run: () => setThemeChoice(getThemeChoice() === "dark" ? "light" : "dark"),
      },
      {
        group: "Settings",
        label: "Turn sounds on or off",
        run: () => {
          setMuted(!isMuted());
          unlockAudio();
        },
      },
      ...(site.effects.writeToMe && email?.handle ? [{ group: "Contact", label: "Write to me", run: openWrite }] : []),
      ...(email?.handle ? [{ group: "Contact", label: "Copy email address", run: () => void copy(email.handle!) }] : []),
      ...site.socials.map((s) => ({ group: "Contact", label: s.label, run: () => void window.open(s.href, "_blank", "noopener") })),
      ...(site.resume
        ? [{ group: "Contact", label: "Open résumé PDF", run: () => void window.open(site.resume!, "_blank", "noopener") }]
        : []),
    ];
  }, [navigate]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = commands.filter((c) => words.every((w) => `${c.group} ${c.label}`.toLowerCase().includes(w)));

  const run = (command?: Command) => {
    if (!command) return;
    close();
    command.run();
  };

  const move = (step: number) => {
    if (!results.length) return;
    const next = (active + step + results.length) % results.length;
    setActive(next);
    document.getElementById(`command-${next}`)?.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-keyshortcuts="Meta+K Control+K"
        className="glass-nav fixed right-4 top-4 z-40 hidden h-9 sm:flex items-center gap-2 rounded-full border-[0.5px] border-gray-alpha-400 px-3.5 text-[13px] text-gray-1000 transition-transform duration-150 ease-out active:scale-[0.97] print:hidden"
      >
        Search
        <kbd className="font-sans text-[11px] text-faint">⌘K</kbd>
      </button>

      <dialog
        ref={dialog}
        aria-label="Search this site"
        // A click on the backdrop lands on the dialog element itself.
        onClick={(e) => e.target === e.currentTarget && close()}
        // Keeps arrow keys from also driving the gallery underneath.
        onKeyDown={(e) => e.stopPropagation()}
        className="glass-panel mx-auto mt-[14vh] w-[min(92vw,520px)] rounded-2xl border-[0.5px] border-gray-alpha-400 p-0 text-gray-1000 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.35)] backdrop:bg-black/25 backdrop:backdrop-blur-sm"
      >
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="command-list"
          aria-activedescendant={results.length ? `command-${active}` : undefined}
          aria-label="Search pages, projects and settings"
          placeholder="Search pages, projects, settings"
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
              e.preventDefault();
              close();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              move(1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              move(-1);
            } else if (e.key === "Enter") {
              e.preventDefault();
              run(results[active]);
            }
          }}
          className="w-full border-b border-gray-alpha-300 bg-transparent px-5 py-4 text-[16px] outline-none placeholder:text-faint"
        />
        <ul id="command-list" role="listbox" className="max-h-[46vh] overflow-y-auto p-2">
          {results.map((c, i) => (
            <li key={`${c.group}-${c.label}`} role="presentation">
              <button
                type="button"
                role="option"
                id={`command-${i}`}
                aria-selected={i === active}
                tabIndex={-1}
                onPointerMove={() => setActive(i)}
                onClick={() => run(c)}
                className={`flex w-full items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left text-[14px] ${i === active ? "bg-highlight" : ""}`}
              >
                <span className="min-w-0 truncate">{c.label}</span>
                <span className="shrink-0 text-[12px] text-faint">{c.group}</span>
              </button>
            </li>
          ))}
          {!results.length && <li className="px-3 py-6 text-center text-[13px] text-muted">Nothing matches “{query}”.</li>}
        </ul>
      </dialog>
    </>
  );
}
