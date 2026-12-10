import { useState, type ReactNode } from "react";

/**
 * The typewriter's SKIN: the one file to replace for a different look.
 *
 * The machine is the sage typewriter from the reference (platen and knobs,
 * chrome rails, paper lever, ribbon spools, the hood with its fan of type bars
 * and a hammer that strikes, the brand plate, a deep keyboard well), and in the
 * well sits the black "Keycaps" keyboard: round dark keys with a thin bright
 * ring and cream serif letters, a grey shift, a red delete, the type-bar hooks
 * and key rods behind them. A pressed key sinks into the machine: it drops,
 * shrinks to about 78% and its ring goes dull, exactly as on the phone keyboard.
 *
 * Contract with WriteToMe:
 * - `children` is the letter, drawn as the paper coming out of the platen.
 * - `pressed`: the key that is down ("A", "1", ".", "SPACE", "RETURN", "BACK", "SHIFT", "NUM", "EMOJI").
 * - `shift`: show capitals (the letters are lowercase otherwise).
 * - `column`: how far along the current line the typing is (0 to 36); the carriage moves with it.
 * - `strike` / `bell`: counters that change on every key strike / at the end of a line.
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

const VIEW_W = 760;
const VIEW_H = 530;
const R = 24; // key radius
const STEP = 55; // key centre to centre
const ROWS_Y = [228, 284, 340, 396];
const LINE = 36;

type Key = { name: string; label: ReactNode; x: number; y: number; w?: number; tone?: "shift" | "delete"; serif?: boolean };

const Icon = {
  shift: (x: number, y: number) => <path d={`M${x} ${y - 9} L${x - 9} ${y + 1} H${x - 4} V${y + 9} H${x + 4} V${y + 1} H${x + 9} Z`} fill="none" strokeWidth="1.6" strokeLinejoin="round" />,
  del: (x: number, y: number) => (
    <g fill="none" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x - 6} ${y - 8} H${x + 11} a2 2 0 0 1 2 2 V${y + 6} a2 2 0 0 1 -2 2 H${x - 6} L${x - 13} ${y} Z`} />
      <path d={`M${x - 1} ${y - 4} l7 8 m0 -8 l-7 8`} />
    </g>
  ),
  ret: (x: number, y: number) => (
    <g fill="none" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x + 11} ${y - 9} V${y - 1} a3 3 0 0 1 -3 3 H${x - 12}`} />
      <path d={`M${x - 6} ${y - 4} l-6 6 6 6`} />
    </g>
  ),
  emoji: (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r="10" fill="none" strokeWidth="1.6" />
      <path d={`M${x - 5} ${y + 2} a5 5 0 0 0 10 0 z`} stroke="none" fill="currentColor" />
      <circle cx={x - 3.4} cy={y - 3.2} r="1.2" stroke="none" fill="currentColor" />
      <circle cx={x + 3.4} cy={y - 3.2} r="1.2" stroke="none" fill="currentColor" />
    </g>
  ),
};

function layout(num: boolean, shift: boolean): Key[] {
  const rows = num ? ["1234567890", "-/:;()$&@", ".,?!'"] : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  const show = (c: string) => (num || shift ? c : c.toLowerCase());
  const keys: Key[] = [];
  [...rows[0]].forEach((c, i) => keys.push({ name: c, label: show(c), x: 132 + i * STEP, y: ROWS_Y[0], serif: true }));
  [...rows[1]].forEach((c, i) => keys.push({ name: c, label: show(c), x: 159.5 + i * STEP, y: ROWS_Y[1], serif: true }));
  keys.push({ name: "SHIFT", label: "shift", x: 128, y: ROWS_Y[2], w: 66, tone: "shift" });
  const start = num ? 214.5 + STEP : 214.5;
  [...rows[2]].forEach((c, i) => keys.push({ name: c, label: show(c), x: start + i * STEP, y: ROWS_Y[2], serif: true }));
  keys.push({ name: "BACK", label: "del", x: 627, y: ROWS_Y[2], w: 66, tone: "delete" });
  keys.push({ name: "NUM", label: num ? "ABC" : "123", x: 128, y: ROWS_Y[3], w: 68, serif: true });
  keys.push({ name: "EMOJI", label: "emoji", x: 195, y: ROWS_Y[3] });
  keys.push({ name: "SPACE", label: "", x: 338, y: ROWS_Y[3], w: 206 });
  keys.push({ name: ".", label: ".", x: 474, y: ROWS_Y[3], serif: true });
  keys.push({ name: "RETURN", label: "ret", x: 576, y: ROWS_Y[3], w: 118 });
  return keys;
}

/** One key: a dark edge, a raised rim, a thin bright ring, a groove and the face, then the legend. */
function KeyCap({ k, down, onKey }: { k: Key; down: boolean; onKey: (n: string) => void }) {
  const w = k.w ?? R * 2;
  const pill = Boolean(k.w);
  const shape = (inset: number, cls: string, extra: Record<string, string | number> = {}) =>
    pill ? (
      <rect className={cls} x={k.x - w / 2 + inset} y={k.y - R + inset} width={w - inset * 2} height={R * 2 - inset * 2} rx={R - inset} {...extra} />
    ) : (
      <circle className={cls} cx={k.x} cy={k.y} r={R - inset} {...extra} />
    );
  const legend =
    k.label === "shift" ? Icon.shift(k.x, k.y) : k.label === "del" ? Icon.del(k.x, k.y) : k.label === "ret" ? Icon.ret(k.x, k.y) : k.label === "emoji" ? Icon.emoji(k.x, k.y) : (
      <text x={k.x} y={k.y + (k.label === "." ? 5 : k.name === "NUM" ? 6.5 : 9)} textAnchor="middle" className={k.name === "NUM" ? "kc-text kc-text--small" : "kc-text"}>
        {k.label}
      </text>
    );
  return (
    <g
      className={`kc-key${down ? " is-down" : ""}${k.tone ? ` kc-key--${k.tone}` : ""}`}
      role="button"
      aria-label={k.name.length === 1 ? `Key ${k.name}` : k.name.toLowerCase()}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onKey(k.name)}
    >
      {/* the slot the key sinks into */}
      {shape(-1, "kc-slot")}
      <g className="kc-cap">
        {shape(0, "kc-edge")}
        {shape(1.5, "kc-rim")}
        {shape(3.4, "kc-ring", { fill: "none" })}
        {shape(4.6, "kc-groove")}
        {shape(5.6, "kc-face")}
        <g className="kc-legend">{legend}</g>
      </g>
    </g>
  );
}

/* The type-bar hooks standing behind the top row, as on the Keycaps keyboard. */
const HOOKS = Array.from({ length: 17 }, (_, i) => 156 + i * 28);

export function TypewriterSkin({ pressed, shift, column, strike, bell, onKey, children }: SkinProps) {
  const [num, setNum] = useState(false);
  const keys = layout(num, shift);
  /* the carriage travels left as the line fills, and snaps back on return */
  const travel = 66 - Math.min(LINE, column) * 3.7;

  return (
    <div className="twskin">
      <div className="twpaper" style={{ transform: `translateX(${travel * (680 / VIEW_W)}px)` }}>
        {children}
      </div>
      <svg className="tw" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label="A typewriter. Its keys can be clicked to type.">
        <defs>
          <linearGradient id="tw-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--tw-a)" />
            <stop offset=".5" stopColor="var(--tw-b)" />
            <stop offset="1" stopColor="var(--tw-c)" />
          </linearGradient>
          <linearGradient id="tw-side" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity=".22" />
            <stop offset=".1" stopColor="#000" stopOpacity="0" />
            <stop offset=".9" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".22" />
          </linearGradient>
          <linearGradient id="tw-hood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--tw-hood-a)" />
            <stop offset="1" stopColor="var(--tw-hood-b)" />
          </linearGradient>
          <linearGradient id="tw-skirt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--tw-c)" />
            <stop offset="1" stopColor="var(--tw-d)" />
          </linearGradient>
          <linearGradient id="tw-chrome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbfbfb" />
            <stop offset=".35" stopColor="#cfd2d6" />
            <stop offset=".55" stopColor="#8b9096" />
            <stop offset=".78" stopColor="#e8eaec" />
            <stop offset="1" stopColor="#9da2a8" />
          </linearGradient>
          <linearGradient id="tw-platen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5b5b5b" />
            <stop offset=".42" stopColor="#1d1d1d" />
            <stop offset=".62" stopColor="#0b0b0b" />
            <stop offset="1" stopColor="#2f2f2f" />
          </linearGradient>
          <linearGradient id="tw-knob" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0c0c0c" />
            <stop offset=".45" stopColor="#3d3d3d" />
            <stop offset="1" stopColor="#0c0c0c" />
          </linearGradient>
          <linearGradient id="tw-well" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#232323" />
            <stop offset="1" stopColor="#151515" />
          </linearGradient>
          <radialGradient id="tw-ring" cx=".38" cy=".3" r=".85">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".45" stopColor="#c7cbcf" />
            <stop offset=".8" stopColor="#8a8f95" />
            <stop offset="1" stopColor="#e3e5e7" />
          </radialGradient>
          <radialGradient id="tw-spool" cx=".5" cy=".5" r=".5">
            <stop offset=".5" stopColor="#1a1a1a" />
            <stop offset=".75" stopColor="#5a1015" />
            <stop offset="1" stopColor="#1a1a1a" />
          </radialGradient>
          {/* Keycaps: the bright ring is lit from above */}
          <linearGradient id="kc-ring" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9b9b9b" />
            <stop offset=".5" stopColor="#737373" />
            <stop offset="1" stopColor="#4a4a4a" />
          </linearGradient>
          <linearGradient id="kc-rod" x1="0" x2="1">
            <stop offset="0" stopColor="#0f0f0f" />
            <stop offset=".45" stopColor="#363636" />
            <stop offset="1" stopColor="#0f0f0f" />
          </linearGradient>
          <filter id="tw-blur" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id="kc-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
          <clipPath id="kc-well">
            <path d="M98 190Q100 180 112 180H648Q660 180 662 190L692 438Q694 452 680 452H80Q66 452 68 438Z" />
          </clipPath>
        </defs>

        {/* shadow on the table, chassis, body, side shading, gloss band, skirt, lip and feet */}
        <ellipse cx="380" cy="512" rx="340" ry="14" fill="rgba(0,0,0,.28)" filter="url(#tw-blur)" />
        <rect x="104" y="56" width="552" height="40" rx="10" className="tw-chassis" />
        <path d="M120 80Q124 68 138 68H622Q636 68 640 80L716 454Q720 472 700 472H60Q40 472 44 454Z" fill="url(#tw-body)" />
        <path d="M120 80Q124 68 138 68H622Q636 68 640 80L716 454Q720 472 700 472H60Q40 472 44 454Z" fill="url(#tw-side)" className="tw-outline" />
        <path d="M146 76H614Q624 76 627 86L632 104H128L133 86Q136 76 146 76Z" className="tw-gloss-band" />
        <rect x="46" y="460" width="668" height="34" rx="14" fill="url(#tw-skirt)" />
        <rect x="56" y="462" width="648" height="3" rx="1.5" className="tw-lip" />
        <rect x="84" y="490" width="46" height="12" rx="5" className="tw-foot" />
        <rect x="630" y="490" width="46" height="12" rx="5" className="tw-foot" />

        {/* ribbon spools */}
        {[198, 562].map((x) => (
          <g key={x}>
            <circle cx={x} cy="118" r="36" fill="url(#tw-chrome)" />
            <circle cx={x} cy="118" r="30" className="tw-cup" />
            <circle cx={x} cy="118" r="24" fill="url(#tw-spool)" />
            <circle cx={x} cy="118" r="8" fill="url(#tw-ring)" />
            <circle cx={x} cy="118" r="2" className="tw-cup" />
          </g>
        ))}

        {/* hood, window, the fan of type bars, the guide, the hammer and the brand plate */}
        <path d="M264 76H496Q510 76 514 90L532 160Q535 172 522 172H238Q225 172 228 160L246 90Q250 76 264 76Z" fill="url(#tw-hood)" className="tw-outline" />
        <path d="M322 84H438L430 128Q428 138 418 138H342Q332 138 330 128Z" className="tw-window" />
        {Array.from({ length: 15 }, (_, i) => {
          const a = (-70 + i * 10) * (Math.PI / 180);
          return <line key={i} x1={380 + Math.sin(a) * 52} y1={138 - Math.cos(a) * 22} x2={380 + Math.sin(a) * 18} y2={138 - Math.cos(a) * 6} className="tw-bar" />;
        })}
        <path d="M372 88L380 98L388 88" className="tw-guide" />
        <g key={strike} className={`tw-hammer${strike ? " is-strike" : ""}`}>
          <line x1="380" y1="138" x2="380" y2="100" />
          <rect x="375" y="94" width="10" height="9" rx="2" />
        </g>
        <rect x="318" y="146" width="124" height="18" rx="9" fill="url(#tw-chrome)" />
        <text x="380" y="159" textAnchor="middle" className="tw-brand">HARI</text>

        {/* the keyboard well, with the Keycaps mechanism and keys inside it */}
        <path d="M98 190Q100 180 112 180H648Q660 180 662 190L692 438Q694 452 680 452H80Q66 452 68 438Z" fill="url(#tw-well)" />
        <g clipPath="url(#kc-well)">
          {HOOKS.map((x) => (
            <g key={x}>
              <path d={`M${x} 214 V192 Q${x} 185 ${x + 6} 185`} fill="none" stroke="#0b0b0b" strokeWidth="5.5" strokeLinecap="round" />
              <path d={`M${x} 214 V192 Q${x} 185 ${x + 6} 185`} fill="none" stroke="url(#kc-rod)" strokeWidth="3.6" strokeLinecap="round" />
            </g>
          ))}
          {keys.map((k) => (
            <g key={`rod${k.name}${k.x}`}>
              <path d={`M${k.x} ${k.y + 12} V452`} stroke="#0b0b0b" strokeWidth="4.6" />
              <path d={`M${k.x} ${k.y + 12} V452`} stroke="url(#kc-rod)" strokeWidth="3" />
              <path d={`M${k.x - 2} ${k.y + R - 2} q-9 5 -10 15`} fill="none" stroke="#2a2a2a" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          ))}
          <path d={`M407 ${ROWS_Y[3] - 22} ${Array.from({ length: 9 }, (_, i) => `l${i % 2 ? -6 : 6} 5`).join(" ")}`} fill="none" stroke="#3c3c3c" strokeWidth="1.5" />
          {keys.map((k) => (
            <KeyCap key={k.name + k.x} k={k} down={pressed === k.name} onKey={(n) => (n === "NUM" && setNum((v) => !v), onKey(n))} />
          ))}
        </g>
        <path d="M112 181H648" className="tw-well-edge" />

        {/* the carriage: rail, platen, its end caps and knobs, the paper bail and rollers, the return lever */}
        <g className="tw-carriage" style={{ transform: `translateX(${travel}px)` }}>
          <rect x="86" y="60" width="588" height="14" rx="7" fill="url(#tw-chrome)" />
          <rect x="128" y="20" width="504" height="48" rx="24" fill="url(#tw-platen)" />
          <rect x="140" y="27" width="480" height="4" rx="2" fill="rgba(255,255,255,.18)" />
          <rect x="118" y="24" width="16" height="40" rx="4" fill="url(#tw-chrome)" />
          <rect x="626" y="24" width="16" height="40" rx="4" fill="url(#tw-chrome)" />
          {[70, 642].map((x) => (
            <g key={x}>
              <rect x={x} y="14" width="48" height="60" rx="13" fill="url(#tw-knob)" />
              {Array.from({ length: 7 }, (_, i) => (
                <line key={i} x1={x + 6 + i * 6} y1="18" x2={x + 6 + i * 6} y2="70" className="tw-ridge" />
              ))}
              <rect x={x + 8} y="18" width="14" height="8" rx="4" fill="rgba(255,255,255,.12)" />
            </g>
          ))}
          <rect x="176" y="8" width="408" height="5" rx="2.5" fill="url(#tw-chrome)" />
          <rect x="244" y="4" width="30" height="13" rx="6.5" className="tw-roller" />
          <rect x="486" y="4" width="30" height="13" rx="6.5" className="tw-roller" />
          <path d="M74 30Q50 18 34 -6" className="tw-lever" />
          <rect x="14" y="-22" width="30" height="14" rx="6" fill="url(#tw-chrome)" transform="rotate(-38 29 -15)" />
        </g>
        <g key={`bell${bell}`} className={`tw-bell${bell ? " is-ring" : ""}`}>
          <text x="700" y="-4" className="tw-ding">ding!</text>
        </g>
      </svg>
    </div>
  );
}
