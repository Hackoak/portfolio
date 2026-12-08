import { Link } from "react-router-dom";
import { site } from "../site.config";
import { projects } from "../content/projects";
import { Section } from "./Section";

const card =
  "reveal group flex min-h-[180px] flex-col rounded-2xl border border-gray-alpha-300 bg-background-200 p-5 no-underline transition-colors duration-150 ease-geist hover:bg-highlight focus-visible:bg-highlight";

/** Featured work, first thing in the content column: two-up cards with tags. */
export function Projects() {
  if (!projects.length) return null;

  return (
    <Section id="projects" title={site.headings.projects}>
      <div className="grid gap-3 sm:grid-cols-2">
        {projects.map((p) => {
          const body = (
            <>
              <span className="flex items-start justify-between gap-3">
                <h3 className="text-[14px] font-medium leading-[1.3] text-gray-1000">{p.title}</h3>
                <span aria-hidden className="text-quiet opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  {p.href ? "↗" : "→"}
                </span>
              </span>
              <p className="mt-2 text-[13px] leading-[1.6] text-muted">{p.body}</p>
              <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
                {p.tags.map((tag) => (
                  <li key={tag} className="rounded-md bg-gray-100 px-2 py-1 text-[11px] leading-none text-muted">
                    {tag}
                  </li>
                ))}
              </ul>
            </>
          );
          // Without an external URL the card opens its entry on the CV.
          return p.href ? (
            <a key={p.title} href={p.href} target="_blank" rel="noopener" className={card}>
              {body}
            </a>
          ) : (
            <Link key={p.title} to="/resume#projects" className={card}>
              {body}
            </Link>
          );
        })}
      </div>
    </Section>
  );
}
