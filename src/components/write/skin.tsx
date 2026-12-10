import { useState, type ReactNode } from "react";

/**
 * The typewriter's SKIN: the one file to replace for a different look.
 *
 * The machine is the plain green body (paper over a black roller, a rounded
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
const H = 356;
const R = 25; // key radius
const STEP = 56.3; // centre to centre along a row
const ROWS = [96, 161, 226, 291];
const LINE = 36;

type Key = { name: string; label: string; x: number; y: number; w?: number; tone?: "shift" | "delete" };

function layout(num: boolean, shift: boolean): Key[] {
  const rows = num ? ["1234567890", "-/:;()$&@", ".,?!'"] : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  const show = (c: string) => (num || shift ? c : c.toLowerCase());
  const keys: Key[] = [];
  [...rows[0]].forEach((c, i) => keys.push({ name: c, label: show(c), x: 55.7 + i * STEP, y: ROWS[0] }));
  [...rows[1]].forEach((c, i) => keys.push({ name: c, label: show(c), x: 83.8 + i * STEP, y: ROWS[1] }));
  keys.push({ name: "SHIFT", label: "shift", x: 64, y: ROWS[2], w: 66, tone: "shift" });
  const start = num ? 139.5 + STEP : 139.5;
  [...rows[2]].forEach((c, i) => keys.push({ name: c, label: show(c), x: start + i * STEP, y: ROWS[2] }));
  keys.push({ name: "BACK", label: "del", x: 556, y: ROWS[2], w: 66, tone: "delete" });
  keys.push({ name: "NUM", label: num ? "ABC" : "123", x: 64, y: ROWS[3], w: 70 });
  keys.push({ name: "SPACE", label: "", x: 258, y: ROWS[3], w: 286 });
  keys.push({ name: ".", label: ".", x: 438, y: ROWS[3] });
  keys.push({ name: "RETURN", label: "ret", x: 540, y: ROWS[3], w: 126 });
  return keys;
}

/* the comb of type bars across the top; each key drives the bar nearest above it */
const BARS = Array.from({ length: 19 }, (_, i) => 86 + i * 24.6);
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

/** The works behind the keys: type bars, rods with their pivot pins, the spring and bracket under the space bar. */
function Works({ keys, hot, space }: { keys: Key[]; hot: number; space: boolean }) {
  return (
    <g className={`kc-works${space ? " is-space" : ""}`}>
      {/* the slot plate the bars rise out of */}
      <rect x="70" y="0" width="474" height="6" rx="2" className="kc-plate" />
      {BARS.map((x, i) => (
        <g key={x} className={`kc-bar${i === hot ? " is-hit" : ""}`}>
          <path d={`M${x} 84V17Q${x} 7 ${x + 7.5} 7.5`} className="kc-bar-shade" />
          <path d={`M${x} 84V17Q${x} 7 ${x + 7.5} 7.5`} className="kc-bar-steel" />
          <path d={`M${x - 1} 80V18`} className="kc-bar-glint" />
        </g>
      ))}
      {keys.map((k) => (
        <g key={`rod-${k.name}-${k.x}`}>
          {/* the rod down from the key, and the short arm back to the next rod */}
          <path d={`M${k.x} ${k.y + 14}V${H}`} className="kc-rod-shade" />
          <path d={`M${k.x} ${k.y + 14}V${H}`} className="kc-rod-steel" />
          <path d={`M${k.x - 3} ${k.y + R - 1}q-10 6-11 17`} className="kc-arm" />
          {/* a pivot pin at the key's left, where its lever crosses the row */}
          {!k.w && <circle cx={k.x - R - 2.6} cy={k.y + 1} r="3.4" className="kc-pin" />}
        </g>
      ))}
      {/* the coil spring between the space bar and the period, and the bracket under them */}
      <path d={`M402 ${ROWS[3] - 26}${Array.from({ length: 12 }, (_, i) => `l${i % 2 ? -6 : 6} 4.2`).join("")}`} className="kc-spring" />
      <g className="kc-under">
      <rect x="378" y={ROWS[3] + 24} width="30" height="20" rx="3" className="kc-bracket" />
      <circle cx="386" cy={ROWS[3] + 34} r="2.4" className="kc-screw" />
      <circle cx="400" cy={ROWS[3] + 34} r="2.4" className="kc-screw" />
      <rect x="178" y={ROWS[3] + 24} width="26" height="18" rx="3" className="kc-bracket" />
      <circle cx="191" cy={ROWS[3] + 33} r="2.4" className="kc-screw" />
      {[186, 228, 384, 424].map((x) => (
        <path key={x} d={`M${x} ${ROWS[3] + 40}V${H}`} className="kc-leg" />
      ))}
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
                <stop offset="0" stopColor="#111" />
                <stop offset=".3" stopColor="#4a4a4a" />
                <stop offset=".5" stopColor="#7a7a7a" />
                <stop offset=".68" stopColor="#3a3a3a" />
                <stop offset="1" stopColor="#101010" />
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
                <stop offset="0" stopColor="#8a8a8a" />
                <stop offset=".5" stopColor="#3a3a3a" />
                <stop offset="1" stopColor="#141414" />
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
