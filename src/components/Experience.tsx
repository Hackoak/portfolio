import { Link } from "react-router-dom";
import { site } from "../site.config";
import { experiences } from "../content/experience";
import { has } from "../content";
import { renderInline } from "../lib/markdown";
import { Section } from "./Section";

/** Roles as an open timeline: the substance is on the page, not behind a hover. */
export function Experience() {
  if (!has.experienceList) return null;

  return (
    <Section id="experience" title={site.headings.experience}>
      <ol className="flex flex-col">
        {experiences.map((e) => (
          <li key={e.id} className="reveal relative border-l border-gray-alpha-300 pb-9 pl-6 last:pb-0">
            <span aria-hidden className="absolute -left-[4px] top-[6px] h-[7px] w-[7px] rounded-full bg-gray-1000" />
            <p className="text-[12px] leading-[1.4] text-faint">
              {e.dates.from} – {e.dates.to} · {e.blurb}
            </p>
            <h3 className="mt-1.5 text-[14px] leading-[1.45]">
              <span className="font-medium text-gray-1000">{e.title}</span>
              <span className="text-muted"> / {e.company}</span>
            </h3>
            <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-4 marker:text-gray-600">
              {e.bullets.slice(0, 3).map((bullet) => (
                <li key={bullet} className="text-[13.5px] leading-[1.6] text-muted">
                  {renderInline(bullet)}
                </li>
              ))}
            </ul>
            {e.detailed && (
              <Link
                to={`/experience#${e.id}`}
                className="mt-3 inline-block text-[13px] text-gray-1000 transition-opacity duration-150 ease-geist hover:opacity-60"
              >
                More about this role <span aria-hidden>→</span>
              </Link>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}
