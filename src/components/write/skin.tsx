import { useState, type ReactNode } from "react";

/**
 * The typewriter's SKIN: the one file to replace for a different look.
 *
 * The machine is a plain white body (paper over a black roller, a rounded
 * body with a dark well), and in the well sits the black "Keycaps" keyboard,
 * studied off the phone frame by frame:
 * - round dark keys with a thin bright ring and cream serif letters, a grey
 *   shift, a dark red delete, pill keys for 123, space and return;
 * - behind them the mechanism: a comb of type bars with hooked tops, a rod down
 *   from every key with a pivot pin where it meets its row, and a spring and a
 *   bracket under the space bar;
 * - a press: the key drops about a quarter of its height, shrinks and darkens
 *   for a few frames, while its type bar shoots up above the others, then both
 *   spring back.
 *
 * Contract with WriteToMe:
 * - `children`: the letter, shown as the paper.
 * - `pressed`: the key that is down ("A", "1", ".", "SPACE", "RETURN", "BACK", "SHIFT", "NUM").
 * - `shift`: show capitals (lowercase otherwise).
 * - `column`: how far along the line the typing is (0 to 36); the paper moves with it.
 * - `onKey(name)`: a key was clicked or tapped.
 */
export type SkinProps = {
  pressed: string | null;
  shift: boolean;
  column: number;
  strike: number;
  bell: number;
  onKey: (name: string) => void;
  children: ReactNode;
};

const W = 620;
const H = 372;
const R = 26; // key radius (46px on the 1080px-wide phone)
const STEP = 56.5; // centre to centre along a row
const ROWS = [86, 152, 218, 284]; // measured off the phone, scaled to this 620-wide board
const LINE = 36;

type Key = { name: string; label: string; x: number; y: number; w?: number; tone?: "shift" | "delete" };

function layout(num: boolean, shift: boolean): Key[] {
  const rows = num ? ["1234567890", "-/:;()$&@", ".,?!'"] : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  const show = (c: string) => (num || shift ? c : c.toLowerCase());
  const keys: Key[] = [];
  [...rows[0]].forEach((c, i) => keys.push({ name: c, label: show(c), x: 55.7 + i * STEP, y: ROWS[0] }));
  [...rows[1]].forEach((c, i) => keys.push({ name: c, label: show(c), x: 83.2 + i * STEP, y: ROWS[1] }));
  keys.push({ name: "SHIFT", label: "shift", x: 67, y: ROWS[2], w: 70, tone: "shift" });
  const start = num ? 139.5 + STEP : 139.5;
  [...rows[2]].forEach((c, i) => keys.push({ name: c, label: show(c), x: start + i * STEP, y: ROWS[2] }));
  keys.push({ name: "BACK", label: "del", x: 554, y: ROWS[2], w: 70, tone: "delete" });
  keys.push({ name: "NUM", label: num ? "ABC" : "123", x: 67, y: ROWS[3], w: 72 });
  keys.push({ name: "SPACE", label: "", x: 250, y: ROWS[3], w: 276 });
  keys.push({ name: ".", label: ".", x: 423, y: ROWS[3] });
  keys.push({ name: "RETURN", label: "ret", x: 523.5, y: ROWS[3], w: 133 });
  return keys;
}

/* the comb of type bars across the top (17, as on the phone); each key drives the bar nearest above it */
const BARS = Array.from({ length: 17 }, (_, i) => 139.5 + i * 21.5);
const barFor = (x: number) => BARS.reduce((best, b, i) => (Math.abs(b - x) < Math.abs(BARS[best] - x) ? i : best), 0);

const glyph = (k: Key) => {
  const { x, y } = k;
  if (k.label === "shift") return <path d={`M${x} ${y - 10}L${x - 10} ${y + 1}H${x - 4.5}V${y + 10}H${x + 4.5}V${y + 1}H${x + 10}Z`} className="kc-ico" />;
  if (k.label === "del")
    return (
      <g className="kc-ico">
        <path d={`M${x - 6} ${y - 9}H${x + 12}a2.4 2.4 0 0 1 2.4 2.4V${y + 6.6}a2.4 2.4 0 0 1-2.4 2.4H${x - 6}L${x - 14} ${y}Z`} />
        <path d={`M${x - 1} ${y - 4.5}l8 9m0-9-8 9`} />
      </g>
    );
  if (k.label === "ret")
    return (
      <g className="kc-ico">
        <path d={`M${x + 13} ${y - 10}V${y - 1}a3.4 3.4 0 0 1-3.4 3.4H${x - 13}`} />
        <path d={`M${x - 6.5} ${y - 4}l-6.5 6.4 6.5 6.4`} />
      </g>
    );
  if (!k.label) return null;
  return (
    <text x={x} y={y + (k.label === "." ? 6 : k.name === "NUM" ? 7 : 9.5)} textAnchor="middle" className={k.name === "NUM" ? "kc-text kc-text--small" : "kc-text"}>
      {k.label}
    </text>
  );
};

/** One key: the slot it sinks into, then the cap (edge, rim, bright ring, groove, face) and its legend. */
function KeyCap({ k, down, onKey }: { k: Key; down: boolean; onKey: (n: string) => void }) {
  const w = k.w ?? R * 2;
  const pill = Boolean(k.w);
  const shape = (inset: number, cls: string) =>
    pill ? (
      <rect className={cls} x={k.x - w / 2 + inset} y={k.y - R + inset} width={w - inset * 2} height={R * 2 - inset * 2} rx={R - inset} />
    ) : (
      <circle className={cls} cx={k.x} cy={k.y} r={R - inset} />
    );
  return (
    <g
      className={`kc-key${down ? " is-down" : ""}${pill ? " kc-key--pill" : ""}${k.tone ? ` kc-key--${k.tone}` : ""}`}
      role="button"
      aria-label={k.name.length === 1 ? `Key ${k.name}` : k.name.toLowerCase()}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onKey(k.name)}
    >
      {shape(-1.5, "kc-slot")}
      <g className="kc-cap">
        {shape(-0.5, "kc-shadow")}
        {shape(0, "kc-edge")}
        {shape(1.6, "kc-rim")}
        {shape(3.6, "kc-ring")}
        {shape(4.8, "kc-groove")}
        {shape(5.8, "kc-face")}
        {shape(5.8, "kc-sheen")}
        {glyph(k)}
      </g>
    </g>
  );
}

/** A spool joint: the short cylinder with two collars where a key's rod is pinned, seen end on. */
const Spool = ({ x, y }: { x: number; y: number }) => (
  <g className="kc-spool">
    <rect x={x - 6.5} y={y - 4.2} width="13" height="8.4" rx="3.2" className="kc-spool-body" />
    <rect x={x - 6.5} y={y - 4.2} width="3.2" height="8.4" rx="1.4" className="kc-spool-collar" />
    <rect x={x + 3.3} y={y - 4.2} width="3.2" height="8.4" rx="1.4" className="kc-spool-collar" />
  </g>
);

/** A hinge bracket under the space bar: a plate, two screws and a double-cylinder hinge. */
const Bracket = ({ x, y }: { x: number; y: number }) => (
  <g className="kc-under-part">
    <rect x={x - 19} y={y} width="38" height="17" rx="3" className="kc-plate2" />
    <circle cx={x - 13} cy={y + 6} r="2.3" className="kc-screw" />
    <circle cx={x + 13} cy={y + 6} r="2.3" className="kc-screw" />
    <rect x={x - 7} y={y - 1} width="6" height="18" rx="2.6" className="kc-hinge" />
    <rect x={x + 1} y={y - 1} width="6" height="18" rx="2.6" className="kc-hinge" />
  </g>
);

/** A leg: a flat bar that drops and curls back on itself at the bottom, like a J. */
const Leg = ({ x, y }: { x: number; y: number }) => (
  <g className="kc-under-part">
    <path d={`M${x} ${y}V${y + 34}a4 4 0 0 1-8 0V${y + 28}`} className="kc-leg-shade" />
    <path d={`M${x} ${y}V${y + 34}a4 4 0 0 1-8 0V${y + 28}`} className="kc-leg-steel" />
  </g>
);

/**
 * The works behind the keys, as on the phone: the comb of type bars rising out
 * of their slots, a rod beside every key with a spool joint where it is pinned,
 * the stems under the keys, and under the space bar the coil spring, two
 * hinge brackets and four J-shaped legs.
 */
function Works({ keys, hot, space }: { keys: Key[]; hot: number; space: boolean }) {
  const letters = keys.filter((k) => !k.w);
  return (
    <g className={`kc-works${space ? " is-space" : ""}`}>
      {/* rods: a vertical rod down the left of each key in the lower rows, pinned with a spool */}
      {letters
        .filter((k) => k.y !== ROWS[0])
        .map((k) => (
          <g key={`rod-${k.name}-${k.x}`}>
            <path d={`M${k.x - R - 1} ${k.y - R - 14}V${k.y + R + 22}`} className="kc-rod-shade" />
            <path d={`M${k.x - R - 1} ${k.y - R - 14}V${k.y + R + 22}`} className="kc-rod-steel" />
            <Spool x={k.x - R - 1} y={k.y} />
          </g>
        ))}
      {/* stems: from under every key down toward the row below */}
      {keys.map((k) => (
        <g key={`stem-${k.name}-${k.x}`}>
          <path d={`M${k.x} ${k.y + R - 4}V${k.y + R + 18}`} className="kc-rod-shade" />
          <path d={`M${k.x} ${k.y + R - 4}V${k.y + R + 18}`} className="kc-rod-steel" />
        </g>
      ))}
      {/* the type bars, each rising out of its dark slot; the struck one shoots up */}
      {BARS.map((x, i) => (
        <g key={x}>
          <rect x={x - 4.2} y="11" width="8.4" height="26" rx="4.2" className="kc-slot2" />
          <g className={`kc-bar${i === hot ? " is-hit" : ""}`}>
            <path d={`M${x} ${ROWS[0] - 4}V19a3 3 0 0 0-3-3`} className="kc-bar-shade" />
            <path d={`M${x} ${ROWS[0] - 4}V19a3 3 0 0 0-3-3`} className="kc-bar-steel" />
            <path d={`M${x - 1.6} ${ROWS[0] - 8}V21`} className="kc-bar-glint" />
          </g>
        </g>
      ))}
      {/* the coil spring behind the period, and the brackets and legs under the space bar */}
      <path d={`M${386} ${ROWS[3] - 30}${Array.from({ length: 14 }, (_, i) => `l${i % 2 ? -7 : 7} 4`).join("")}`} className="kc-spring" />
      <g className="kc-under">
        <Bracket x={224} y={ROWS[3] + 23} />
        <Bracket x={392} y={ROWS[3] + 23} />
        <Leg x={204} y={ROWS[3] + 24} />
        <Leg x={268} y={ROWS[3] + 24} />
        <Leg x={373} y={ROWS[3] + 24} />
        <Leg x={418} y={ROWS[3] + 24} />
      </g>
    </g>
  );
}

export function TypewriterSkin({ pressed, shift, column, onKey, children }: SkinProps) {
  const [num, setNum] = useState(false);
  const keys = layout(num, shift);
  const down = keys.find((k) => k.name === pressed);
  const hot = down ? barFor(down.x) : -1;
  /* the paper travels left as the line fills, and snaps back on return */
  const travel = 54 - Math.min(LINE, column) * 3;

  return (
    <div className="twskin">
      <div className="twpaper" style={{ transform: `translateX(${travel}px)` }}>
        {children}
      </div>
      <div className="twroller" aria-hidden="true" />
      <div className="twbody">
        <div className="twwell">
          <svg className="kc" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Typewriter keys">
            <defs>
              <linearGradient id="kc-steel" x1="0" x2="1">
                <stop offset="0" stopColor="#5d5e62" />
                <stop offset=".3" stopColor="#a6a7ab" />
                <stop offset=".5" stopColor="#c4c5c9" />
                <stop offset=".72" stopColor="#8e8f93" />
                <stop offset="1" stopColor="#56575b" />
              </linearGradient>
              <linearGradient id="kc-spoolg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c9cacd" />
                <stop offset=".45" stopColor="#8f9094" />
                <stop offset="1" stopColor="#55565a" />
              </linearGradient>
              <linearGradient id="kc-plateg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#9a9b9f" />
                <stop offset="1" stopColor="#6f7074" />
              </linearGradient>
              <linearGradient id="kc-ringg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#a6a6a6" />
                <stop offset=".45" stopColor="#787878" />
                <stop offset="1" stopColor="#474747" />
              </linearGradient>
              <linearGradient id="kc-rimg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4a4a4a" />
                <stop offset=".5" stopColor="#363636" />
                <stop offset="1" stopColor="#2a2a2a" />
              </linearGradient>
              <radialGradient id="kc-faceg" cx=".5" cy=".32" r=".75">
                <stop offset="0" stopColor="#3a3a3a" />
                <stop offset=".7" stopColor="#323232" />
                <stop offset="1" stopColor="#2a2a2a" />
              </radialGradient>
              <radialGradient id="kc-delg" cx=".5" cy=".32" r=".8">
                <stop offset="0" stopColor="#5e1a2a" />
                <stop offset="1" stopColor="#43121e" />
              </radialGradient>
              <radialGradient id="kc-pinA" cx=".35" cy=".3" r=".8">
                <stop offset="0" stopColor="#e4e5e8" />
                <stop offset=".5" stopColor="#8d8e92" />
                <stop offset="1" stopColor="#4a4b4f" />
              </radialGradient>
              <filter id="kc-blur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.4" />
              </filter>
            </defs>
            <Works keys={keys} hot={hot} space={pressed === "SPACE"} />
            {keys.map((k) => (
              <KeyCap key={k.name + k.x} k={k} down={pressed === k.name} onKey={(n) => (n === "NUM" && setNum((v) => !v), onKey(n))} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
