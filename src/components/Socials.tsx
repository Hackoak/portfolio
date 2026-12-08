import { site } from "../site.config";
import { Section } from "./Section";
import { HighlightList } from "./HighlightList";

export function Socials() {
  return (
    <Section id="socials" title={site.headings.socials}>
        <HighlightList
          className="reveal -mx-3 flex flex-col"
          itemClassName="flex items-center justify-between px-3 py-2.5 text-[14px] font-normal text-gray-1000 no-underline"
          items={site.socials.map((s) => ({
            key: s.label,
            href: s.href,
            external: s.href.startsWith("http"),
            children: (
              <>
                {/* A link with no handle stands on its label alone. */}
                <span>{s.handle ? `${s.label} / ${s.handle}` : s.label}</span>
                <span aria-hidden>↗</span>
              </>
            ),
          }))}
        />
    </Section>
  );
}
