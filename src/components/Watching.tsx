import { useEffect, useRef } from "react";
import { site } from "../site.config";
import { widget } from "../lib/assets";
import { draftNow } from "../content/drafts";
import { DraftNote } from "./DraftNote";
import shell from "../assets/tv/tv-frame.png";
import lines from "../assets/tv/lines.png";
import "./tv.css";

/* The numbers below are the source page's own, read from its scroll script. */
const INITIAL_WIDTH = 720; // px, the TV's resting width on a wide screen
const ASPECT = 720 / 598.57; // the frame image's proportions
const FINAL_SCALE = 1.22; // how far past "just fills the screen" it grows
const SECTION_VH = 190; // the section is this many screens tall, so there is room to scroll through it
const RADIUS_START = 72; // px: rounded screen corners at rest, square at full size
const FULL_AT = 0.82; // the zoom peaks here (and the frame starts to blur away)
const UP = 0.42; // scroll share spent growing
const DOWN = 0.72; // ...held until here, then shrinking back

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const ramp = (d: number) => (d <= UP ? clamp(d / UP) : d <= DOWN ? 1 : clamp(1 - (d - DOWN) / (1 - DOWN)));
const baseWidth = () => {
  const w = window.innerWidth;
  return w <= 720 ? w * 0.92 : w <= 1024 ? w * 0.8 : Math.min(INITIAL_WIDTH, w - 56);
};

/**
 * The TV: a CRT showing the picture in `src/assets/widget.png`, with a title and
 * line over the bottom of the screen. As you scroll through the section it
 * grows toward full screen, its corners square off and the stage darkens
 * around it, then it settles back. Needs both the config entry and the picture;
 * with either missing it shows a prompt on your computer and nothing when
 * published. Under reduced motion it is a still TV at its resting size.
 */
export function Watching() {
  const now = site.nowPlaying;
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const active = Boolean(now && widget);

  useEffect(() => {
    const sec = section.current, st = stage.current, w = wrap.current;
    if (!active || !sec || !st || !w) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let width = INITIAL_WIDTH, raf = 0;

    const resize = () => {
      width = baseWidth();
      w.style.setProperty("--tv-base-width", `${width}px`);
      update();
    };
    const update = () => {
      raf = 0;
      if (still.matches) {
        sec.style.setProperty("--tv-cinematic-progress", "0");
        w.style.setProperty("--tv-scale-live", "1");
        return;
      }
      const r = sec.getBoundingClientRect();
      const vh = st.clientHeight || window.innerHeight;
      const c = clamp(-r.top / Math.max(1, r.height - vh));
      const p = smooth(ramp(c)) * FULL_AT;
      const height = width / ASPECT;
      const scale = lerp(1, Math.max(window.innerWidth / width, vh / height) * FINAL_SCALE, p);
      const y = clamp((p - FULL_AT) / Math.max(0.001, 1 - FULL_AT));
      sec.style.setProperty("--tv-scroll-progress", c.toFixed(4));
      sec.style.setProperty("--tv-cinematic-progress", p.toFixed(4));
      w.style.setProperty("--tv-scale-live", scale.toFixed(4));
      w.style.setProperty("--tv-screen-radius", `${lerp(RADIUS_START, 0, p).toFixed(2)}px`);
      w.style.setProperty("--tv-frame-opacity", (1 - y * 0.38).toFixed(4));
      w.style.setProperty("--tv-frame-blur", `${(y * 1.6).toFixed(2)}px`);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    resize();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", resize);
    still.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", resize);
      still.removeEventListener("change", queue);
    };
  }, [active]);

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
    <section
      id="watching"
      ref={section}
      className="tvx"
      style={{ ["--tv-section-height" as string]: `${SECTION_VH}svh`, ["--tv-initial-width" as string]: `${INITIAL_WIDTH}px`, ["--tv-screen-radius" as string]: `${RADIUS_START}px` }}
    >
      <div ref={stage} className="tvx-stage">
        <div className="tvx-backdrop" aria-hidden="true" />
        <div ref={wrap} className="tvx-wrap">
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
        </div>
      </div>
    </section>
  );
}
