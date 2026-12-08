import { site } from "../site.config";
import { education, awards, type Entry } from "../content/background";
import { HighlightList } from "./HighlightList";
import { Section } from "./Section";

function Entries({ id, title, entries }: { id: string; title: string; entries: Entry[] }) {
  return (
    <Section id={id} title={title}>
      <HighlightList
        className="reveal -mx-3 flex flex-col"
        itemClassName="flex items-baseline justify-between gap-4 px-3 py-2.5 text-[14px] leading-[1.55]"
        items={entries.map((entry) => ({
          key: entry.title,
          to: `/resume#${id}`,
          children: (
            <>
              <p>
                <span className="text-gray-1000">{entry.title}</span>
                <span className="text-muted"> / {entry.detail}</span>
              </p>
              <span className="shrink-0 text-[12px] text-faint">{entry.when}</span>
            </>
          ),
        }))}
      />
    </Section>
  );
}

export const Education = () => <Entries id="education" title={site.headings.education} entries={education} />;

export const Awards = () => <Entries id="awards" title={site.headings.awards} entries={awards} />;
