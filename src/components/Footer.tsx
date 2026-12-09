import { useState } from "react";
import { LazyMotion, domAnimation, m, AnimatePresence, useReducedMotion } from "motion/react";
import { site } from "../site.config";
import { SocialIcon } from "../lib/socialIcons";
import { Place } from "./Place";
import { Stub } from "./footer/Stub";
import { CareerStrip } from "./footer/CareerStrip";
import { TitleBlock } from "./footer/TitleBlock";

function BrandMark({ text, tagline }: { text: string; tagline: string | null }) {
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();
  const blur = reduce ? "blur(0px)" : "blur(4px)";
  const showTagline = hovered && Boolean(tagline);

  return (
    <LazyMotion features={domAnimation} strict>
      <span
        className="inline-flex shrink-0 cursor-default items-center text-[13px] font-medium text-white"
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

/** Faint drafting grid: fine squares every 12px, heavier every 60px. */
const GRID =
  "bg-[linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[length:60px_60px,60px_60px,12px_12px,12px_12px]";

/**
 * The footer, drawn as a blueprint sheet: a visit stub, a strip of months, the
 * revision table and title block, and a closing line. The blue is the same in
 * light and dark, like paper that was never part of the page. No rulers.
 */
export function Footer() {
  const email = site.socials.find((s) => s.kind === "email");
  const links = site.socials.filter((s) => s.kind !== "email" && s.href);

  const link =
    "inline-flex items-center gap-1.5 text-white no-underline transition-opacity duration-100 ease-out hover:opacity-70 focus-visible:opacity-70";

  return (
    <footer id="contact" className={`relative isolate mt-10 bg-[#2d5be3] pb-32 pt-2 text-[13px] font-normal text-white ${GRID}`}>
      <Stub />

      <div className="mx-auto max-w-[860px] px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/25 pt-6">
          <div className="flex items-center gap-5">
            {site.wordmark && <BrandMark text={site.wordmark.text} tagline={site.wordmark.tagline} />}
            <Place className="text-white/90" />
          </div>
          <div className="flex items-center gap-4">
            {email && (
              <a href={email.href} className={link}>
                <SocialIcon kind="email" /> Email
              </a>
            )}
            {links.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener" aria-label={s.label} className={link}>
                <SocialIcon kind={s.kind} />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <CareerStrip />
      </div>
      <div className="mt-12">
        <TitleBlock />
      </div>

      <p className="mt-14 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">
        <span aria-hidden>◇ </span>Rev. {__BUILD_DATE__.slice(0, 7).replace("-", ".")} · Hello from{" "}
        {site.location.label.split(",")[0]}
      </p>
    </footer>
  );
}
