import { useEffect, useState } from "react";
import { LazyMotion, domAnimation, m, AnimatePresence, useReducedMotion } from "motion/react";
import { site } from "../site.config";

/** Wall-clock time where you are — any IANA zone from site.config.location. */
function localTime() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: site.location.timeZone,
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date());
}

function BrandMark({ text, tagline }: { text: string; tagline: string | null }) {
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();
  const blur = reduce ? "blur(0px)" : "blur(4px)";
  const showTagline = hovered && Boolean(tagline);

  return (
    <LazyMotion features={domAnimation} strict>
      <span
        className="inline-flex shrink-0 cursor-default items-center text-[13px] font-medium text-gray-1000"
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

export function Footer({ frame = "col" }: { frame?: "col" | "shell" }) {
  const [now, setNow] = useState(localTime);

  useEffect(() => {
    const id = setInterval(() => setNow(localTime()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="pt-8 pb-28 text-[13px] font-normal text-muted">
      <div className={`${frame} flex flex-wrap items-center justify-between gap-x-6 gap-y-3`}>
        {/* Without a wordmark the clock keeps its right-hand berth rather than
            sliding over to fill the row. */}
        {site.wordmark ? <BrandMark text={site.wordmark.text} tagline={site.wordmark.tagline} /> : <span />}
        <span>
          {site.location.label} · <span className="tabular-nums">{now}</span> {site.location.abbr}
        </span>
      </div>
    </footer>
  );
}
