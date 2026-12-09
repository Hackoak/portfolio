import { site } from "../site.config";
import { socials } from "../content";
import { SocialIcon } from "../lib/socialIcons";
import { HighlightList } from "./HighlightList";
import { CopyEmail } from "./CopyEmail";

export function Socials() {
  const email = site.socials.find((s) => s.kind === "email")?.handle;

  return (
    <section id="socials" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
          {site.headings.socials}
        </h2>
        <HighlightList
          className="reveal -mx-3 flex flex-col"
          itemClassName="flex items-center justify-between px-3 py-2.5 text-[14px] font-normal text-gray-1000 no-underline"
          items={socials.map((s) => ({
            key: s.label,
            href: s.href || undefined,
            external: s.href.startsWith("http"),
            children: (
              <>
                {/* A link with no handle stands on its label alone. */}
                <span className="flex items-center gap-3">
                  <span className="text-quiet">
                    <SocialIcon kind={s.kind} />
                  </span>
                  <span className={s.href ? "" : "text-muted"}>
                    {s.handle ? `${s.label} / ${s.handle}` : s.label}
                  </span>
                </span>
                {s.href && <span aria-hidden>↗</span>}
              </>
            ),
          }))}
        />
        {email && <CopyEmail email={email} />}
      </div>
    </section>
  );
}
