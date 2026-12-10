import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "../../site.config";
import { landMask } from "../../lib/landMask";
import { DEVICES, useVisits, useViewerSpot, type Place } from "./visits";
import { DraftNote } from "../DraftNote";

const { cols: COLS, rows: ROWS, north: NORTH, south: SOUTH, cells } = landMask;

const merc = (lat: number) => {
  const r = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return Math.log(Math.tan(r) + 1 / Math.cos(r));
};
const TOP = merc(NORTH);
const SPAN = TOP - merc(SOUTH);
/** Position of a lat/lon on the 128 × 57 grid. */
const project = (lat: number, lon: number) => ({ x: ((lon + 180) / 360) * COLS, y: ((TOP - merc(lat)) / SPAN) * ROWS });

const regions = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
const countryName = (code: string) => {
  try {
    return regions?.of(code) ?? code;
  } catch {
    return code;
  }
};

const ago = (from: number, now: number) => {
  const s = Math.max(0, now - from);
  return s < 60 ? "just now" : s < 3600 ? `${Math.floor(s / 60)} min ago` : s < 86400 ? `${Math.floor(s / 3600)} h ago` : `${Math.floor(s / 86400)} d ago`;
};

/** True where it is currently night: the sun is below the horizon at lat/lon. */
function isNight(lat: number, lon: number, ms: number): boolean {
  const d = new Date(ms);
  const doy = Math.floor((ms - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
  const decl = ((23.44 * Math.sin(((2 * Math.PI) / 365) * (284 + doy))) * Math.PI) / 180;
  const utcHours = (ms / 36e5) % 24;
  const noonLon = (12 - utcHours) * 15;
  const ha = ((lon - noonLon) * Math.PI) / 180;
  const la = (lat * Math.PI) / 180;
  return Math.sin(la) * Math.sin(decl) + Math.cos(la) * Math.cos(decl) * Math.cos(ha) < 0;
}

/**
 * Fig 0.3 · Who has been here. A dot-matrix world map: land as squares, the
 * night side shaded from the real sun position, a square for every place a
 * visit came from (sized on a log scale), a pulsing ring on the latest one.
 * Below it: devices, and the countries ranked. Hover a country to light it up
 * on the map. Needs the visitor counter; without one it renders nothing.
 */
export function Visitors() {
  const data = useVisits();
  const spot = useViewerSpot(data?.you);
  const [range, setRange] = useState<"all" | "day">("all");
  const [hotCountry, setHotCountry] = useState<string | null>(null);
  const [tip, setTip] = useState<Place | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => setClock(Date.now()), 20_000);
    return () => clearInterval(id);
  }, []);

  const land = useMemo(() => {
    const out: [number, number][] = [];
    cells.forEach((row, y) => [...row].forEach((c, x) => c === "1" && out.push([x, y])));
    return out;
  }, []);

  if (!data || data.source === "local" || !data.last) return null;
  const { places: all, last, now, devices, recent } = data;
  const places = range === "day" ? all.map((p) => ({ ...p, n: recent[`${p.la},${p.lo}`] ?? 0 })).filter((p) => p.n > 0) : all;
  const max = Math.max(2, ...places.map((p) => p.n));
  const size = (p: Place) => 0.7 + Math.min(1, Math.log10(Math.max(1, p.n)) / 2) * 0.5;
  const alpha = (p: Place) => (range === "day" ? 1 : 0.12 + 0.88 * Math.pow(Math.log(Math.max(1, p.n)) / Math.log(max), 2));

  const byCountry = new Map<string, number>();
  for (const p of places) byCountry.set(p.k, (byCountry.get(p.k) ?? 0) + p.n);
  const top = [...byCountry.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8);
  const topMax = top[0]?.[1] ?? 1;
  const deviceRows = DEVICES.filter(([k]) => (devices[k] ?? 0) > 0).sort((a, b) => (devices[b[0]] ?? 0) - (devices[a[0]] ?? 0));
  const lastName = [last.c, last.k ? countryName(last.k) : null].filter(Boolean).join(", ") || "somewhere";
  const lastAt = project(spot?.la ?? last.la, spot?.lo ?? last.lo);
  const nowMs = clock;

  return (
    <div className="visitors" ref={ref} aria-label={`Last visitor from ${lastName}, ${ago(last.t, now)}`}>
      <div className="visithead">
        <p className="fig visitfig">Fig 0.3 · Who has been here.</p>
        <div className="visitrange" role="group" aria-label="Time range">
          {(["all", "day"] as const).map((r) => (
            <button key={r} type="button" className={range === r ? "on" : ""} aria-pressed={range === r} onClick={() => { setRange(r); setHotCountry(null); setTip(null); }}>
              {r === "all" ? "All time" : "24 h"}
            </button>
          ))}
        </div>
      </div>
      <p className="visitline note">Last visit from {lastName}, {ago(last.t, now)}.</p>

      <div className="visitfield">
        <svg className="visitmap" viewBox={`0 0 ${COLS} ${ROWS}`} role="img" aria-label="World map of visits">
          <g className="graticule">
            {Array.from({ length: 11 }, (_, i) => ((-150 + i * 30 + 180) / 360) * COLS).map((x) => (
              <line key={x} x1={x} x2={x} y1={0} y2={ROWS} />
            ))}
            {([[23.44, "tropic"], [0, "equator"], [-23.44, "tropic"]] as [number, string][]).map(([lat, cls]) => (
              <line key={`${cls}${lat}`} className={cls} x1={0} x2={COLS} y1={project(lat, 0).y} y2={project(lat, 0).y} />
            ))}
          </g>
          <g>
            {land.map(([x, y]) => {
              const lat = (Math.atan(Math.sinh(TOP - ((y + 0.5) / ROWS) * SPAN)) * 180) / Math.PI;
              const lon = ((x + 0.5) / COLS) * 360 - 180;
              return <rect key={`${x},${y}`} className={isNight(lat, lon, nowMs) ? "night" : ""} x={x + 0.28} y={y + 0.28} width={0.44} height={0.44} />;
            })}
          </g>
          <g>
            {places.map((p, i) => {
              const { x, y } = project(p.la, p.lo);
              const s = size(p);
              const hot = hotCountry === p.k || tip === p;
              return (
                <g key={`${p.la},${p.lo}`} className={`visit${hot ? " hot" : ""}`} style={{ ["--i" as string]: Math.floor((x / COLS) * 18) }}>
                  <rect x={x - s / 2} y={y - s / 2} width={s} height={s} style={{ opacity: hot ? 1 : alpha(p) }} />
                  <rect className="target" x={x - 2} y={y - 2} width={4} height={4} onPointerEnter={() => setTip(p)} onPointerLeave={() => setTip(null)} tabIndex={0} onFocus={() => setTip(p)} onBlur={() => setTip(null)} aria-label={`${p.c ?? "Somewhere"}, ${p.n} ${p.n === 1 ? "visit" : "visits"}`} data-i={i} />
                </g>
              );
            })}
            <g className="lastvisit">
              <title>{spot ? "You are here" : "Latest visit"}</title>
              <rect className="pulse" x={lastAt.x - 1.5} y={lastAt.y - 1.5} width={3} height={3} />
              <rect className="pulse late" x={lastAt.x - 1.5} y={lastAt.y - 1.5} width={3} height={3} />
              <rect className="ring" x={lastAt.x - 1.5} y={lastAt.y - 1.5} width={3} height={3} />
              <rect className="dot" x={lastAt.x - 0.6} y={lastAt.y - 0.6} width={1.2} height={1.2} />
            </g>
          </g>
          <g className="hourrule">
            {[0, 1, 2, 3].map((i) => {
              const lon = -180 + i * 90;
              const hour = Math.floor(((nowMs / 36e5) % 24 + lon / 15 + 24) % 24);
              return <text key={i} x={((lon + 180) / 360) * COLS + (i === 0 ? 0.5 : 0)} y={ROWS + 3.4}>{String(hour).padStart(2, "0")}:00</text>;
            })}
          </g>
        </svg>
        {tip && (
          <span className="visittip" style={{ left: `${(project(tip.la, tip.lo).x / COLS) * 100}%`, top: `${(project(tip.la, tip.lo).y / ROWS) * 100}%` }}>
            {tip.c ?? "Somewhere"} · {tip.n === 1 ? "1 visit" : `${tip.n} visits`}
          </span>
        )}
      </div>

      {deviceRows.length > 0 && (
        <ul className="visitdevices" aria-label="Visits by device">
          {deviceRows.map(([k, label, d]) => (
            <li key={k}>
              <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><path d={d} /></svg>
              {label} <span className="dcount">{devices[k]}</span>
            </li>
          ))}
        </ul>
      )}

      <ul className="visittop" aria-label="Top countries">
        {top.map(([k, n], i) => (
          <li key={k} className={hotCountry === k ? "hot" : ""} onPointerEnter={() => setHotCountry(k)} onPointerLeave={() => setHotCountry(null)}>
            <span className="rank">{String(i + 1).padStart(2, "0")}</span>
            <span className="name">{countryName(k)}</span>
            <span className="lead" aria-hidden="true" />
            <span className="bar" aria-hidden="true"><i style={{ width: `${(n / topMax) * 100}%` }} /></span>
            <span className="count">{n.toLocaleString("en-GB")}</span>
          </li>
        ))}
      </ul>

      {(import.meta.env.DEV && site.drafts) && data.source === "sample" && (
        <div className="mt-4">
          <DraftNote>
            <p>✎ These dots are sample data, shown on your computer only. Deploy server/visit-worker.js and set visits.endpoint in site.config.ts to show who really visits.</p>
          </DraftNote>
        </div>
      )}
    </div>
  );
}
