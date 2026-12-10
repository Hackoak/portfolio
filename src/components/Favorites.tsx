import { useEffect, useRef } from "react";
import { site } from "../site.config";
import { films, music } from "../content/favorites";
import { HoverCard } from "./HoverCard";
import { DraftNote } from "./DraftNote";
import "./hovercard.css";

/** Soft springs, one per poster: each card lags a little more than the last. */
const SPRINGS = [
  { k: 260, c: 13, m: 0.6 },
  { k: 230, c: 12, m: 0.7 },
  { k: 200, c: 11, m: 0.8 },
  { k: 175, c: 10, m: 0.9 },
];

/** A poster drawn from the title: flat colour, big type, the year in the corner. */
function Poster({ f }: { f: (typeof films)[number] }) {
  const words = f.title.split(" ");
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + w).length <= 9) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return (
    <svg viewBox="0 0 56 84" role="img" aria-label={`${f.title} (${f.year})`}>
      <rect width="56" height="84" fill={f.paper} />
      {lines.map((l, i) => (
        <text key={i} x="5" y={44 + i * 9} fill={f.ink} fontFamily="Geist, system-ui, sans-serif" fontSize="8.5" fontWeight="700" letterSpacing="-.2">
          {l.toUpperCase()}
        </text>
      ))}
      <text x="5" y="77" fill={f.ink} opacity=".7" fontFamily="Geist, system-ui, sans-serif" fontSize="5.5">{f.year}</text>
    </svg>
  );
}

/**
 * The posters sit overlapped; the further the pointer drifts sideways from the
 * word, the further they fan apart (up to 14 px each), each on its own spring.
 */
function Fan({ dx }: { dx: number }) {
  const els = useRef<(HTMLSpanElement | null)[]>([]);
  const state = useRef(films.map(() => ({ x: 0, v: 0 })));
  const target = useRef(0);
  target.current = 14 * Math.min(Math.abs(dx) / 500, 1);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      state.current.forEach((s, i) => {
        const u = i - (films.length - 1) / 2;
        const goal = target.current * u;
        if (reduce) s.x = goal;
        else {
          const sp = SPRINGS[i % SPRINGS.length];
          const a = (sp.k * (goal - s.x) - sp.c * s.v) / sp.m;
          s.v += a * dt;
          s.x += s.v * dt;
        }
        const el = els.current[i];
        if (el) el.style.translate = `${s.x}px 0`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <span className="fan">
      {films.map((f, i) => (
        <span key={f.title} className="poster" ref={(el) => { els.current[i] = el; }}>
          <Poster f={f} />
        </span>
      ))}
    </span>
  );
}

export const FilmsCard = () => (
  <HoverCard label="films" ariaLabel="Favourite films preview">
    {(dx) => <Fan dx={dx} />}
  </HoverCard>
);

/** The song on repeat: a vinyl that turns beside the title, artist and a line of note. */
export const MusicCard = () => {
  if (!music) {
    if (!(import.meta.env.DEV && site.drafts)) return <>music</>;
    return (
      <HoverCard label="music" ariaLabel="Music preview">
        {() => (
          <span className="tune">
            <DraftNote>
              <span>✎ Set `music` in content/favorites.ts to the song you have on repeat and it shows here.</span>
            </DraftNote>
          </span>
        )}
      </HoverCard>
    );
  }
  const m = music as NonNullable<typeof music>;
  return (
    <HoverCard label="music" ariaLabel="Music preview">
      {() => (
        <span className="tune">
          <span className="disc" aria-hidden="true">
            <i />
            <b style={{ background: m.sleeve }} />
            <u />
          </span>
          <span>
            <p className="t">{m.track}</p>
            <p className="a">{m.artist}</p>
            <p className="n">{m.note}</p>
          </span>
        </span>
      )}
    </HoverCard>
  );
};
