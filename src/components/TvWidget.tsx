import { useEffect, useRef } from "react";
import { site } from "../site.config";
import { widget } from "../lib/assets";
import { draftNow } from "../content/drafts";
import { DraftNote } from "./DraftNote";
import "./tv.css";

/**
 * A small retro TV showing the picture in `src/assets/widget.png`, with a title
 * and a line laid over the bottom of the screen. The screen "switches on" once,
 * the first time it scrolls into view. Needs both the config entry and the
 * file; with either missing it shows a prompt on your computer and nothing when
 * published.
 */
export function TvWidget({ delay = 0 }: { delay?: number }) {
  const tv = useRef<HTMLElement>(null);
  const now = site.nowPlaying;

  useEffect(() => {
    const el = tv.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return el.setAttribute("data-on", "");
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (el.setAttribute("data-on", ""), io.disconnect()), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [now, widget]);

  if (!now || !widget) {
    return draftNow ? (
      <div className="fadein mb-4" style={{ ["--d" as string]: delay }}>
        <DraftNote>
          <p>{draftNow}</p>
        </DraftNote>
      </div>
    ) : null;
  }

  return (
    <figure ref={tv} className="tv fadein" style={{ ["--d" as string]: delay }}>
      <div className="tv-body">
        <div className="tv-screen">
          <img src={widget} alt={now.alt} decoding="async" />
          {(now.title || now.caption) && (
            <figcaption className="tv-cap">
              {now.title && <strong>{now.title}</strong>}
              {now.caption && <span>{now.caption}</span>}
            </figcaption>
          )}
        </div>
        <span className="tv-led" aria-hidden="true" />
      </div>
    </figure>
  );
}
