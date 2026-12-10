import { site } from "../site.config";
import { widget } from "../lib/assets";
import { draftNow } from "../content/drafts";
import { DraftNote } from "./DraftNote";
import shell from "../assets/tv/tv-frame.png";
import lines from "../assets/tv/lines.png";
import "./tv.css";

/**
 * The TV: a CRT showing the picture in `src/assets/widget.png`, with a title and
 * line over the bottom of the screen. It sits still. Needs both the config entry
 * and the picture; with either missing it shows a prompt on your computer and
 * nothing when published.
 */
export function Watching() {
  const now = site.nowPlaying;

  if (!now || !widget) {
    return draftNow ? (
      <section id="watching" className="py-9">
        <div className="col">
          <DraftNote>
            <p>{draftNow}</p>
          </DraftNote>
        </div>
      </section>
    ) : null;
  }

  return (
    <section id="watching" className="tvx" style={now.size ? ({ "--tv-base-width": `min(${Math.max(320, Math.min(900, now.size))}px, calc(100vw - 56px))` } as React.CSSProperties) : undefined}>
      <figure className="tv-frame" aria-label={now.alt}>
        <div className="tv-frame__stage">
          <img className="tv-frame__image" alt="" src={widget} decoding="async" />
          {(now.title || now.caption) && (
            <figcaption className="tv-frame__caption" aria-hidden="true">
              {now.title && <strong>{now.title}</strong>}
              {now.caption && <span>{now.caption}</span>}
            </figcaption>
          )}
          <img className="tv-frame__lines" alt="" aria-hidden="true" src={lines} />
          <span className="tv-frame__scanlines" aria-hidden="true" />
          <span className="tv-frame__vignette" aria-hidden="true" />
          <span className="tv-frame__grain" aria-hidden="true" />
          <span className="tv-frame__glass" aria-hidden="true" />
          <img className="tv-frame__shell" alt="" aria-hidden="true" src={shell} />
        </div>
      </figure>
    </section>
  );
}
