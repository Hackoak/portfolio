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
export type Theme = "darkmatter" | "cream";

/** The adjustable parts of the look (from site.typewriter): rim thickness, pin width, key roundness, the 123 key. */
export type Look = { keyBorder: number; pinWidth: number; keyRoundness: number; numKey: boolean; dotKey: boolean };

export type SkinProps = {
  look: Look;
  /** Which key finish: dark keys with cream letters, or cream keys with dark letters. */
  theme: Theme;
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

function layout(num: boolean, shift: boolean, numKey: boolean, dotKey: boolean): Key[] {
  const rows = num ? ["1234567890", "-/:;()$&@", ".,?!'"] : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  const show = (c: string) => (num || shift ? c : c.toLowerCase());
  const keys: Key[] = [];
  [...rows[0]].forEach((c, i) => keys.push({ name: c, label: show(c), x: 55.7 + i * STEP, y: ROWS[0] }));
  [...rows[1]].forEach((c, i) => keys.push({ name: c, label: show(c), x: 83.2 + i * STEP, y: ROWS[1] }));
  keys.push({ name: "SHIFT", label: "shift", x: 67, y: ROWS[2], w: 70, tone: "shift" });
  const start = num ? 139.5 + STEP : 139.5;
  [...rows[2]].forEach((c, i) => keys.push({ name: c, label: show(c), x: start + i * STEP, y: ROWS[2] }));
  keys.push({ name: "BACK", label: "del", x: 554, y: ROWS[2], w: 70, tone: "delete" });
  /* a hidden 123 or . key leaves its place empty, so the rest of the board keeps its look */
  if (numKey) keys.push({ name: "NUM", label: num ? "ABC" : "123", x: 67, y: ROWS[3], w: 72 });
  keys.push({ name: "SPACE", label: "", x: 250, y: ROWS[3], w: 276 });
  if (dotKey) keys.push({ name: ".", label: ".", x: 423, y: ROWS[3] });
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

/**
 * One key, layered as the phone draws it (radial profile measured off a
 * screenshot): a soft shadow cast onto the works, a crisp dark outer edge, a
 * polished torus ring lit from above (bright outside at the top, bright inside
 * at the bottom), a black gap, and a recessed face that is darker at the top.
 */
function KeyCap({ k, down, theme, look, onKey }: { k: Key; down: boolean; theme: Theme; look: Look; onKey: (n: string) => void }) {
  const w = k.w ?? R * 2;
  const pill = Boolean(k.w);
  /* every layer is a rounded rectangle; keyRoundness 1 makes them circles and pills, 0 makes them square */
  const round = Math.max(0, Math.min(1, look.keyRoundness));
  const shape = (inset: number, cls: string, fill?: string, dx = 0, dy = 0) => {
    const h = R * 2 - inset * 2;
    const rx = Math.max(0, (R - inset) * (0.12 + 0.88 * round));
    return <rect className={cls} fill={fill} x={k.x - w / 2 + inset + dx} y={k.y - R + inset + dy} width={w - inset * 2} height={h} rx={rx} />;
  };
  const t = Math.max(1, Math.min(8, look.keyBorder)); // the rim's thickness
  const face = k.tone === "delete" ? `url(#kc-del-${theme})` : k.tone === "shift" ? `url(#kc-shift-${theme})` : `url(#kc-face-${theme})`;
  return (
    <g
      className={`kc-key${down ? " is-down" : ""}${pill ? " kc-key--pill" : ""}${k.tone ? ` kc-key--${k.tone}` : ""}`}
      role="button"
      aria-label={k.name.length === 1 ? `Key ${k.name}` : k.name.toLowerCase()}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onKey(k.name)}
    >
      <g className="kc-cap">
        {shape(-1, "kc-cast", undefined, 1.5, 6)}
        {shape(-0.5, "kc-contact", undefined, 0, 1.6)}
        {shape(0, "kc-edge")}
        {shape(0.9, "kc-torus", `url(#kc-torus-${theme})`)}
        {shape(0.9 + t, "kc-lip", "none")}
        {shape(1.4 + t, "kc-gap")}
        {shape(2.9 + t, "kc-face", face)}
        {shape(2.9 + t, "kc-inset", "url(#kc-inset)")}
        {glyph(k)}
      </g>
    </g>
  );
}

/**
 * The joint where a key's rod is pinned (the piece beside A on the phone): a
 * horizontal cylinder of three turned segments, the middle one narrower, shaded
 * like machined steel, with a soft shadow under it.
 */
const Spool = ({ x, y }: { x: number; y: number }) => (
  <g className="kc-spool">
    <rect x={x - 9.5} y={y - 7} width="19" height="16" rx="6" className="kc-drop" />
    <rect x={x - 9} y={y - 8.5} width="6" height="17" rx="2.8" fill="url(#kc-cyl)" className="kc-cyl" />
    <rect x={x - 3} y={y - 7} width="6" height="14" rx="2.4" fill="url(#kc-cyl)" className="kc-cyl" />
    <rect x={x + 3} y={y - 8.5} width="6" height="17" rx="2.8" fill="url(#kc-cyl)" className="kc-cyl" />
    <path d={`M${x - 8} ${y - 5.6}h4M${x - 2} ${y - 4.4}h4M${x + 4} ${y - 5.6}h4`} className="kc-cyl-glint" />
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
 * A flat steel strip, as the phone draws its rods: a bright bevel down the left
 * edge, a brushed face, a dark bevel on the right, a hairline outline and a soft
 * shadow thrown onto the plate to its right.
 */
const Strip = ({ x, y1, y2, w }: { x: number; y1: number; y2: number; w: number }) => (
  <g className="kc-strip">
    <rect x={x - w / 2 + 2} y={y1 + 1.5} width={w} height={y2 - y1} rx={w / 2.6} className="kc-strip-shadow" />
    <rect x={x - w / 2} y={y1} width={w} height={y2 - y1} rx={w / 2.6} fill="url(#kc-stripg)" className="kc-strip-body" />
    <path d={`M${x - w / 2 + 1} ${y1 + 3}V${y2 - 3}`} className="kc-strip-hi" />
  </g>
);

/**
 * A type bar at the top: a strip rising to its slot, whose shoulder curves over
 * to the right and disappears into the slot, so it reads as hooked into the
 * comb above. The slot is a tall rounded opening with a lit bevel on its left lip.
 */
const TypeBar = ({ x, w, hit, bottom }: { x: number; w: number; hit: boolean; bottom: number }) => {
  const sw = w + 5; // slot width: wider than the bar, so dark space shows to its right
  const top = 10;
  const l = x - w / 2 - 1.4; // the bar rides on the left side of its slot
  return (
    <g>
      <rect x={x - sw / 2} y={top} width={sw} height="27" rx={sw / 2} fill="url(#kc-slotg)" className="kc-slot3" />
      <path d={`M${x - sw / 2 + 1} ${top + sw / 2}V${top + 27}`} className="kc-slot-lip" />
      <g className={`kc-bar${hit ? " is-hit" : ""}`}>
        <rect x={l + 2} y={top + 16} width={w} height={bottom - top - 16} rx={w / 2.6} className="kc-strip-shadow" />
        {/* the body, then the shoulder curving into the slot */}
        <path
          d={`M${l} ${bottom}V${top + 13}Q${l} ${top + 4} ${l + w + 0.6} ${top + 4}V${bottom}Z`}
          fill="url(#kc-stripg)"
          className="kc-strip-body"
        />
        <path d={`M${l + 1} ${bottom - 3}V${top + 13.5}Q${l + 1.2} ${top + 6.5} ${l + w / 2 + 0.5} ${top + 5.4}`} className="kc-strip-hi" />
        {/* where it enters the slot, the bar falls into shadow */}
        <rect x={l} y={top + 3} width={w + 1} height="7" fill="url(#kc-intog)" />
      </g>
    </g>
  );
};

/**
 * The works behind the keys, as on the phone: the comb of type bars rising out
 * of their slots, a rod beside every key with a spool joint where it is pinned,
 * the stems under the keys, and under the space bar the coil spring, two
 * hinge brackets and four J-shaped legs.
 */
/*
 * The linkage, as on the phone. Joints (steel spools) sit on the left of the
 * keys in the middle rows, on the left of delete, and on the right of L. Every
 * piece ends on something: a stem drops from a key onto the joint below it, or
 * behind the key below; a rod carries on from a joint to the joint below it,
 * behind a key, or into the spring. Anything that would end in mid-air (a key
 * hidden, or no key there) is left out, and the bottom row hangs nothing.
 */
type Joint = { x: number; y: number };
const spoolX = (k: Key) => k.x - R - (k.x < 150 ? 9 : 5);
function jointsOf(keys: Key[]): Joint[] {
  const js = keys.filter((k) => !k.w && (k.y === ROWS[1] || k.y === ROWS[2])).map((k) => ({ x: spoolX(k), y: k.y - 1 }));
  const del = keys.find((k) => k.name === "BACK");
  if (del) js.push({ x: del.x - (del.w ?? 0) / 2 - 7, y: del.y - 1 });
  const lastMid = keys.filter((k) => k.y === ROWS[1] && !k.w).sort((a, b) => b.x - a.x)[0];
  if (lastMid) js.push({ x: lastMid.x + R + 5, y: lastMid.y - 1 });
  return js;
}
const SPRING_X = 386;
/** Where something dropping at x from row r comes to rest in the next row: a joint, behind a key, or the spring. */
function landing(keys: Key[], joints: Joint[], x: number, r: number): { x: number; y: number } | null {
  const y = ROWS[r + 1];
  if (y === undefined) return null;
  const j = joints.filter((q) => q.y === y - 1 && Math.abs(q.x - x) < 10).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  if (j) return j;
  const behind = keys.find((k) => k.y === y && Math.abs(k.x - x) <= (k.w ?? R * 2) / 2 - 7);
  if (behind) return { x, y };
  if (r + 1 === 3 && Math.abs(x - SPRING_X) < 10) return { x: SPRING_X, y: ROWS[3] - 30 };
  return null;
}

function Link({ x1, y1, x2, y2, pin }: { x1: number; y1: number; x2: number; y2: number; pin: number }) {
  if (Math.abs(x2 - x1) < 0.6) return <Strip x={x1} y1={y1} y2={y2} w={pin} />;
  const mid = (y1 + y2) / 2;
  const d = `M${x1} ${y1}V${mid - 6}C${x1} ${mid + 2} ${x2} ${mid - 2} ${x2} ${mid + 6}V${y2}`;
  return (
    <g className="kc-link">
      <path d={d} className="kc-link-shadow" style={{ strokeWidth: pin }} />
      <path d={d} className="kc-link-edge" style={{ strokeWidth: pin + 1.2 }} />
      <path d={d} className="kc-link-body" style={{ strokeWidth: pin }} />
      <path d={d} className="kc-link-hi" transform={`translate(${-pin / 2 + 1} 0)`} />
    </g>
  );
}

function Works({ keys, hot, space, pin }: { keys: Key[]; hot: number; space: boolean; pin: number }) {
  const joints = jointsOf(keys);
  const rowOf = (y: number) => ROWS.indexOf(y);
  /* a type bar ends behind the first key it meets on the way down */
  const barEnd = (x: number) => (keys.some((k) => k.y === ROWS[0] && Math.abs(k.x - x) <= R - 4) ? ROWS[0] : ROWS[1]);
  return (
    <g className={`kc-works${space ? " is-space" : ""}`}>
      {joints.map((j) => {
        const to = landing(keys, joints, j.x, rowOf(j.y + 1));
        return to ? <Link key={`rod${j.x}-${j.y}`} x1={j.x} y1={j.y} x2={to.x} y2={to.y + (to.y === ROWS[3] - 30 ? 0 : 2)} pin={pin} /> : null;
      })}
      {keys
        .filter((k) => k.y !== ROWS[3])
        .map((k) => {
          const to = landing(keys, joints, k.x, rowOf(k.y));
          return to ? <Link key={`stem${k.name}${k.x}`} x1={k.x} y1={k.y + R - 6} x2={to.x} y2={to.y + 2} pin={pin} /> : null;
        })}
      {/* the type bars, hooked into their slots; the struck one shoots up */}
      {BARS.map((x, i) => (
        <TypeBar key={x} x={x} w={pin} hit={i === hot} bottom={barEnd(x)} />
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

export function TypewriterSkin({ theme, look, pressed, shift, column, onKey, children }: SkinProps) {
  const [num, setNum] = useState(false);
  const keys = layout(num && look.numKey, shift, look.numKey, look.dotKey);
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
          <svg className={`kc kc--${theme}`} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Typewriter keys">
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
              {/* the torus ring and face, per finish: values read off the phone's screenshots */}
              <linearGradient id="kc-torus-darkmatter" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#87878b" />
                <stop offset=".14" stopColor="#4c4c4f" />
                <stop offset=".5" stopColor="#3f3f41" />
                <stop offset=".86" stopColor="#505053" />
                <stop offset="1" stopColor="#38383a" />
              </linearGradient>
              <linearGradient id="kc-torus-cream" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f3f4f7" />
                <stop offset=".16" stopColor="#a9aaae" />
                <stop offset=".55" stopColor="#87888c" />
                <stop offset=".86" stopColor="#6e6f72" />
                <stop offset="1" stopColor="#58595c" />
              </linearGradient>
              <linearGradient id="kc-lipg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1a1a1b" stopOpacity="0" />
                <stop offset=".55" stopColor="#5a5a5e" stopOpacity=".2" />
                <stop offset="1" stopColor="#8c8c90" />
              </linearGradient>
              <linearGradient id="kc-face-darkmatter" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#242425" />
                <stop offset="1" stopColor="#353537" />
              </linearGradient>
              <linearGradient id="kc-face-cream" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#dcdde3" />
                <stop offset="1" stopColor="#eceef3" />
              </linearGradient>
              <linearGradient id="kc-shift-darkmatter" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#303136" />
                <stop offset="1" stopColor="#3f4046" />
              </linearGradient>
              <linearGradient id="kc-shift-cream" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#b9bac3" />
                <stop offset="1" stopColor="#cbccd4" />
              </linearGradient>
              <linearGradient id="kc-del-darkmatter" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3f101b" />
                <stop offset="1" stopColor="#56182a" />
              </linearGradient>
              <linearGradient id="kc-del-cream" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c62f3a" />
                <stop offset="1" stopColor="#dd3a45" />
              </linearGradient>
              <linearGradient id="kc-inset" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity=".38" />
                <stop offset=".28" stopColor="#000" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="kc-stripg" x1="0" x2="1">
                <stop offset="0" stopColor="#e2e3e6" />
                <stop offset=".16" stopColor="#b3b4b8" />
                <stop offset=".42" stopColor="#8d8e92" />
                <stop offset=".72" stopColor="#6c6d71" />
                <stop offset=".88" stopColor="#4a4b4e" />
                <stop offset="1" stopColor="#2e2f31" />
              </linearGradient>
              <linearGradient id="kc-slotg" x1="0" x2="1">
                <stop offset="0" stopColor="#2a2a2c" />
                <stop offset=".25" stopColor="#060606" />
                <stop offset=".8" stopColor="#0b0b0c" />
                <stop offset="1" stopColor="#3a3a3d" />
              </linearGradient>
              <linearGradient id="kc-intog" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity=".85" />
                <stop offset="1" stopColor="#000" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="kc-cyl" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5a5b5e" />
                <stop offset=".22" stopColor="#d9dadd" />
                <stop offset=".42" stopColor="#9fa0a4" />
                <stop offset=".75" stopColor="#5f6064" />
                <stop offset="1" stopColor="#2e2f31" />
              </linearGradient>
              <filter id="kc-blur" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.4" />
              </filter>
              <filter id="kc-soft" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="1.1" />
              </filter>
            </defs>
            <Works keys={keys} hot={hot} space={pressed === "SPACE"} pin={Math.max(2, Math.min(12, look.pinWidth))} />
            {jointsOf(keys).map((j) => (
              <Spool key={`sp${j.x}-${j.y}`} x={j.x} y={j.y} />
            ))}
            {keys.map((k) => (
              <KeyCap key={k.name + k.x} k={k} theme={theme} look={look} down={pressed === k.name} onKey={(n) => (n === "NUM" && setNum((v) => !v), onKey(n))} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
