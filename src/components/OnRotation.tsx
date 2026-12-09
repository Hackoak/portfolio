import { useRef, useState } from "react";
import { site } from "../site.config";
import { records, recordHref, type RecordItem } from "../content/records";
import "./rotation.css";

/** A small number from a string, so each record always gets the same sleeve. */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/**
 * A sleeve drawn from the record's name: a flat colour and one of four simple
 * motifs. They stand in for cover art (which isn't ours to copy) and are the
 * same every time.
 */
function Sleeve({ r }: { r: RecordItem }) {
  const h = hash(`${r.artist}${r.title}`);
  const hue = h % 360;
  const bg = `hsl(${hue} 42% 30%)`;
  const fg = `hsl(${(hue + 28) % 360} 70% 74%)`;
  const ink = `hsl(${hue} 30% 12%)`;
  const motif = (h >> 9) % 4;
  return (
    <svg className="sleeve" viewBox="0 0 128 128" aria-hidden="true">
      <rect width="128" height="128" fill={bg} />
      {motif === 0 && <circle cx="64" cy="56" r="34" fill={fg} />}
      {motif === 1 && [0, 1, 2, 3, 4].map((i) => <rect key={i} x="0" y={14 + i * 18} width="128" height="9" fill={i % 2 ? ink : fg} />)}
      {motif === 2 && <path d="M0 96a64 64 0 0 1 128 0z" fill={fg} />}
      {motif === 3 && Array.from({ length: 25 }, (_, i) => <circle key={i} cx={20 + (i % 5) * 22} cy={18 + Math.floor(i / 5) * 20} r={i % 7 === 0 ? 7 : 3.5} fill={fg} />)}
      <rect x="0" y="100" width="128" height="28" fill={ink} />
      <text x="8" y="119" fontSize="11" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">{r.title.length > 18 ? `${r.title.slice(0, 17)}…` : r.title}</text>
    </svg>
  );
}

/**
 * A shelf of records standing spine out. The one you point at slides forward and
 * shows its sleeve; the rest stay as narrow spines with their names running up
 * them. Arrow keys move along the shelf, and the name below links to listen.
 */
export function OnRotation() {
  const [at, setAt] = useState(Math.min(7, records.length - 1));
  const list = useRef<HTMLUListElement>(null);
  if (!records.length || !site.effects.onRotation) return null;
  const cur = records[at];

  const key = (e: React.KeyboardEvent) => {
    const to = e.key === "ArrowRight" ? Math.min(records.length - 1, at + 1) : e.key === "ArrowLeft" ? Math.max(0, at - 1) : at;
    if (to === at) return;
    e.preventDefault();
    setAt(to);
    list.current?.querySelectorAll<HTMLButtonElement>("button")[to]?.focus();
  };

  return (
    <section id="rotation" className="py-9" aria-label={site.headings.rotation}>
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{site.headings.rotation}</h2>
        <div className="reveal">
          <ul ref={list} className="rack" aria-label="Favourite records" onKeyDown={key}>
            {records.map((r, i) => (
              <li key={`${r.artist}-${r.title}`}>
                <button
                  type="button"
                  className="rec"
                  data-active={i === at ? "" : undefined}
                  aria-label={`${r.title}, ${r.artist} (${r.year})`}
                  aria-pressed={i === at}
                  tabIndex={i === at ? 0 : -1}
                  onMouseEnter={() => setAt(i)}
                  onFocus={() => setAt(i)}
                  onClick={() => setAt(i)}
                >
                  <Sleeve r={r} />
                  <span className="spine" aria-hidden="true">{r.title} · {r.artist}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="ledge" />
          <a className="nowspin" href={recordHref(cur)} target="_blank" rel="noopener noreferrer">
            <span key={at} className="route-fade">{cur.title}</span> <span aria-hidden>↗</span>
            <span className="sr-only"> by {cur.artist}, {cur.year}, opens in a new tab</span>
          </a>
        </div>
      </div>
    </section>
  );
}
