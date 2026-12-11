import "./footer/footer.css";
import { useState } from "react";
import { LazyMotion, domAnimation, m, AnimatePresence, useReducedMotion } from "motion/react";
import { site } from "../site.config";
import { feedEnabled } from "../content";
import { SocialIcon } from "../lib/socialIcons";

import { Place } from "./Place";
import { Stub } from "./footer/Stub";
import { Visitors } from "./footer/Visitors";
import { LifeStrip } from "./footer/LifeStrip";
import { TitleBlock } from "./footer/TitleBlock";

function BrandMark({ text, tagline }: { text: string; tagline: string | null }) {
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();
  const blur = reduce ? "blur(0px)" : "blur(4px)";
  const showTagline = hovered && Boolean(tagline);

  return (
    <LazyMotion features={domAnimation} strict>
      <span
        className="inline-flex shrink-0 cursor-default items-center text-[13px] font-medium text-[rgb(var(--ink))]"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={showTagline ? "tagline" : "brand"}
            className="whitespace-nowrap"
            initial={{ opacity: 0, filter: blur }}
            animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: 0.28, ease: "easeOut" } }}
            exit={{ opacity: 0, filter: blur, transition: { duration: 0.18, ease: "easeIn" } }}
          >
            {showTagline ? tagline : text}
          </m.span>
        </AnimatePresence>
      </span>
    </LazyMotion>
  );
}

/** Pencil-line wobble for the rails and the hatching, as a reusable filter. */
function Graphite() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id="graphite" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" />
      </filter>
    </svg>
  );
}

const revision = () => {
  const d = new Date();
  return `Rev. ${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")} · hello from ${site.location.label.split(",")[0].toLowerCase()}`;
};

/**
 * The footer, drawn as a blueprint sheet: a "Say hello" call, who has visited
 * (a world map), the visit stub, a meta row, the strip of squares, the revision
 * table and title block, and a closing line. The blue is the same in light and
 * dark, like paper that was never part of the page. No rulers.
 */
export function Footer() {
  const on = site.footer;
  if (!on.show) return null;
  const email = site.socials.find((s) => s.kind === "email");
  const links = site.socials.filter((s) => s.kind !== "email" && s.href);

  return (
    <footer className={`sheetfoot${on.themeColors ? " sheetfoot--theme" : ""}`} id="contact" style={on.themeColors ? undefined : ({ "--sheet": on.color } as React.CSSProperties)}>
      <Graphite />
      <div className="footframe" aria-hidden="true">
        <i className="frail l" />
        <i className="frail r" />
        <i className="fhatch" />
      </div>
      <div className="wrap footinner">
        {(on.sayHello || on.visitors) && (
        <div className={`footgrid${on.sayHello && on.visitors ? "" : " footgrid--one"}`}>
          {on.sayHello && (
          <div className="cta">
            <h3>Say hello.</h3>
            <p>Apps, backends, models, or a chat about any of them. Always glad to hear from you.</p>
            <div className="row">
              {email && <a className="btn" href={email.href}>Send a note</a>}
              {site.resume && <a className="btn alt" href={site.resume} target="_blank" rel="noopener">Résumé</a>}
            </div>
          </div>
          )}
          {on.visitors && <Visitors />}
        </div>
        )}

        {on.stub && <Stub />}

        {on.meta && (
        <div className="footmeta">
          <div>{site.domain ?? (site.wordmark ? <BrandMark text={site.wordmark.text} tagline={site.wordmark.tagline} /> : site.name)}</div>
          <div><Place /></div>
          <div className="sp" />
          {email && (
            <a className="footlink" href={email.href}>
              <SocialIcon kind="email" /> Email
            </a>
          )}
          {links.map((s) => (
            <a key={s.label} className="footlink" href={s.href} target="_blank" rel="noopener" aria-label={s.label}>
              <SocialIcon kind={s.kind} />
            </a>
          ))}
          {feedEnabled && on.showRssFeed && (
            <a className="footlink" href="/feed.xml" aria-label="RSS feed">
              RSS
            </a>
          )}
          {feedEnabled && on.showJsonFeed && (
            <a className="footlink" href="/feed.json" aria-label="JSON feed">
              JSON Feed
            </a>
          )}
        </div>
        )}

        {on.lifeStrip && <LifeStrip />}
        {on.titleBlock && <TitleBlock />}
        {on.revision && <div className="footrev note">{revision()}</div>}
      </div>
    </footer>
  );
}
