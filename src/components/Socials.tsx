import { site } from "../site.config";
import { SocialIcon } from "../lib/socialIcons";
import { HighlightList } from "./HighlightList";

/** The AMA link lives in Contact; the RSS/JSON feeds live in the footer. */

export function Socials() {
  return (
    <section id="socials" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
          {site.headings.socials}
        </h2>
        <HighlightList
          className="reveal -mx-3 flex flex-col"
          itemClassName="flex items-center justify-between px-3 py-2.5 text-[14px] font-normal text-gray-1000 no-underline"
          items={[
            /* Only a social whose handle is set in the editor (site.socials)
               gets a row; dev draft placeholders never show here. */
            ...site.socials
              .filter((s) => Boolean(s.handle?.trim()))
              .map((s) => ({
                key: s.label,
                href: s.href || undefined,
                external: s.href.startsWith("http"),
                children: (
                  <>
                    <span className="flex items-center gap-3">
                      <span className="text-quiet">
                        <SocialIcon kind={s.kind} />
                      </span>
                      <span className={s.href ? "" : "text-muted"}>{`${s.label} / ${s.handle}`}</span>
                    </span>
                    {s.href && <span aria-hidden>↗</span>}
                  </>
                ),
              })),
          ]}
        />
      </div>
    </section>
  );
}
