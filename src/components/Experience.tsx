import { site } from "../site.config";
import { experiences } from "../content/experience";
import { has } from "../content";
import { HighlightList } from "./HighlightList";
import { Section } from "./Section";

/** The template's sliding-highlight rows, with the company card on hover. */
export function Experience() {
  if (!has.experienceList) return null;

  return (
    <Section id="work" title={site.headings.experience}>
      <HighlightList
        className="reveal -mx-3 flex flex-col text-[14px] font-normal leading-[1.55]"
        itemClassName="group relative flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:gap-8"
        items={experiences.map((e) => ({
          key: e.id,
          to: e.detailed ? `/experience#${e.id}` : undefined,
          children: (
            <>
              <span className="w-[140px] shrink-0 whitespace-nowrap text-muted">
                {e.dates.from} – {e.dates.to}
              </span>
              <h3>
                <span className="text-gray-1000">{e.title}</span>
                <span className="text-muted"> / {e.company}</span>
                {e.detailed && (
                  <span
                    aria-hidden
                    className="ml-1.5 inline-block -translate-x-1 text-quiet opacity-0 transition-[opacity,transform] duration-150 ease-geist group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                  >
                    →
                  </span>
                )}
              </h3>
              {/* Company card: beside the row on wide screens, below it otherwise. */}
              {e.blurb && (
                <div
                  className="pointer-events-none absolute left-3 right-3 top-full z-20 mt-2 origin-top scale-95 opacity-0 transition-[opacity,transform] duration-200 ease-geist group-hover:scale-100 group-hover:opacity-100 xl:left-full xl:right-auto xl:top-1/2 xl:ml-6 xl:mt-0 xl:w-60 xl:origin-left xl:-translate-y-1/2"
                  aria-hidden
                >
                  <div className="glass-panel rounded-xl border-[0.5px] border-gray-alpha-400 p-3 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)]">
                    <p className="text-[12px] font-medium text-gray-1000">{e.company}</p>
                    <p className="mt-1 text-[13px] leading-[1.5] text-muted">{e.blurb}</p>
                  </div>
                </div>
              )}
            </>
          ),
        }))}
      />
    </Section>
  );
}
