import { Fragment, type ReactNode } from "react";
import { stackIconPaths, type StackIconSlug } from "./stackIcons";
import { FilmsCard, MusicCard } from "../components/Favorites";

/**
 * A tiny markup for the About paragraphs, so the wording can carry the same
 * little touches throughout without hand-built JSX:
 *   {{flutter|Flutter}}   a tool name with its logo in front
 *   *text*                a phrase set in full-strength ink
 *   ~text~                struck through, a quiet aside
 *   [text](url)           a link with a dashed underline
 *   <<films>> <<music>>   a word that opens a hover card (content/favorites.ts)
 */
const TOKEN = /(<<[a-z]+>>|\{\{[^}]+\}\}|\*[^*]+\*|~[^~]+~|\[[^\]]+\]\([^)]+\))/g;

export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        if (!part) return null;
        if (part === "<<films>>") return <FilmsCard key={i} />;
        if (part === "<<music>>") return <MusicCard key={i} />;
        if (part.startsWith("{{")) {
          const [slug, label] = part.slice(2, -2).split("|");
          const path = stackIconPaths[slug as StackIconSlug];
          return (
            <span key={i} className="inline-tech">
              {path && (
                <svg viewBox="0 0 24 24" aria-hidden="true" className="inline-icon">
                  <path d={path} fill="currentColor" />
                </svg>
              )}
              {label ?? slug}
            </span>
          );
        }
        if (part.startsWith("*")) return <span key={i} className="text-gray-1000">{part.slice(1, -1)}</span>;
        if (part.startsWith("~")) return <span key={i} className="line-through">{part.slice(1, -1)}</span>;
        if (part.startsWith("[")) {
          const m = /\[([^\]]+)\]\(([^)]+)\)/.exec(part)!;
          const external = /^https?:/.test(m[2]);
          return (
            <a key={i} href={m[2]} className="dashed-link" {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
              {m[1]}
            </a>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

export type { ReactNode };
