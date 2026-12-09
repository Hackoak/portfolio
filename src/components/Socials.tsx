import { site } from "../site.config";
import { socials, has, feedEnabled } from "../content";
import { SocialIcon } from "../lib/socialIcons";
import { HighlightList } from "./HighlightList";
import { CopyEmail } from "./CopyEmail";

const Row = ({ icon, label, arrow }: { icon: React.ReactNode; label: string; arrow?: boolean }) => (
  <>
    <span className="flex items-center gap-3">
      <span className="text-quiet">{icon}</span>
      <span>{label}</span>
    </span>
    <span aria-hidden>{arrow ? "↗" : "→"}</span>
  </>
);
const RssIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M5 5a14 14 0 0 1 14 14M5 11a8 8 0 0 1 8 8" />
    <circle cx="6" cy="18" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);
const AmaIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15h-.5A2.5 2.5 0 0 1 4 12.5" transform="translate(.5 .5)" />
  </svg>
);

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
          items={[
            ...socials.map((s) => ({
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
          })),
            ...(has.ama
              ? [{ key: "ama", to: "/ama", children: <Row icon={<AmaIcon />} label="AMA / ask me anything" /> }]
              : []),
            ...(feedEnabled
              ? [
                  { key: "rss", href: "/feed.xml", external: true, children: <Row icon={<RssIcon />} label="RSS / feed.xml" arrow /> },
                  { key: "jsonfeed", href: "/feed.json", external: true, children: <Row icon={<RssIcon />} label="JSON Feed / feed.json" arrow /> },
                ]
              : []),
          ]}
        />
        {email && <CopyEmail email={email} />}
      </div>
    </section>
  );
}
