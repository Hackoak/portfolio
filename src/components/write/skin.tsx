import { useState, type ReactNode } from "react";

/**
 * The typewriter's SKIN: the one file to replace for a different look. It
 * draws the keyboard (and the paper slot above it); nothing else in Write to
 * me depends on how it looks.
 *
 * The contract:
 * - `children` is the letter; render it where the paper sits.
 * - `pressed` is the key currently down: a character ("A", "1", "."), or
 *   "SPACE", "RETURN", "BACK", "SHIFT", "NUM", "EMOJI". Draw it pushed in.
 * - Call `onKey(name)` when a key is clicked or tapped.
 *
 * This one is the black typewriter keyboard: round chrome-rimmed keys with
 * cream serif letters, a grey shift, a red delete, and the type bars, rods and
 * springs of the mechanism behind them. Everything is drawn in code, no images.
 */
export type SkinProps = {
  pressed: string | null;
  onKey: (name: string) => void;
  children: ReactNode;
};

/* The keyboard is laid out on a 620 × 352 board (measured off the reference photo). */
const BOARD_W = 620;
const BOARD_H = 352;
const KEY = 50; // round key diameter
const PILL_H = 47;
const ROW_Y = [92, 157, 222, 287]; // key centres, top to bottom
const STEP = 56.3; // centre to centre along a row

type Key = { name: string; label: ReactNode; x: number; y: number; w?: number; kind?: "round" | "pill"; tone?: "shift" | "delete" };

const icon = {
  shift: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4 4.5 12H9v7h6v-7h4.5z" />
    </svg>
  ),
  del: (
    <svg viewBox="0 0 28 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M9.5 5H23a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9.5L3 12z" />
      <path d="m12.5 9 6 6m0-6-6 6" />
    </svg>
  ),
  ret: (
    <svg viewBox="0 0 28 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M22 5v6.5a2.5 2.5 0 0 1-2.5 2.5H5" />
      <path d="m9.5 9.5-4.5 4.5 4.5 4.5" />
    </svg>
  ),
  emoji: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8 13.5a4.5 4.5 0 0 0 8 0z" fill="currentColor" stroke="none" />
      <circle cx="9.2" cy="9.6" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="9.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
};

function layout(num: boolean): Key[] {
  const rows = num ? ["1234567890", "-/:;()$&@", ".,?!'"] : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  const keys: Key[] = [];
  [...rows[0]].forEach((c, i) => keys.push({ name: c, label: c, x: 55.7 + i * STEP, y: ROW_Y[0] }));
  [...rows[1]].forEach((c, i) => keys.push({ name: c, label: c, x: 83 + i * STEP, y: ROW_Y[1] }));
  keys.push({ name: "SHIFT", label: icon.shift, x: 67.5, y: ROW_Y[2], w: 69, kind: "pill", tone: "shift" });
  const r3 = [...rows[2]];
  const r3start = num ? 139.5 + STEP : 139.5;
  r3.forEach((c, i) => keys.push({ name: c, label: c, x: r3start + i * STEP, y: ROW_Y[2] }));
  keys.push({ name: "BACK", label: icon.del, x: 553.5, y: ROW_Y[2], w: 69, kind: "pill", tone: "delete" });
  keys.push({ name: "NUM", label: num ? "ABC" : "123", x: 67.5, y: ROW_Y[3], w: 72, kind: "pill" });
  keys.push({ name: "EMOJI", label: icon.emoji, x: 138, y: ROW_Y[3] });
  keys.push({ name: "SPACE", label: "", x: 281, y: ROW_Y[3], w: 212, kind: "pill" });
  keys.push({ name: ".", label: <span className="dot">.</span>, x: 423, y: ROW_Y[3] });
  keys.push({ name: "RETURN", label: icon.ret, x: 523.5, y: ROW_Y[3], w: 133, kind: "pill" });
  return keys;
}

/* The type bars across the top: one hook per bar, standing up out of the comb. */
const BARS = Array.from({ length: 17 }, (_, i) => 77 + i * 25.6);

/** The mechanism behind the keys: type bars, the rods down from each key, a spring and the hinges. */
function Mechanism({ keys, pressedX }: { keys: Key[]; pressedX: number | null }) {
  const hot = pressedX === null ? -1 : BARS.reduce((best, x, i) => (Math.abs(x - pressedX) < Math.abs(BARS[best] - pressedX) ? i : best), 0);
  return (
    <svg className="tmech" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} aria-hidden="true">
      <defs>
        <linearGradient id="trod" x1="0" x2="1">
          <stop offset="0" stopColor="#141414" />
          <stop offset=".45" stopColor="#3a3a3a" />
          <stop offset=".7" stopColor="#262626" />
          <stop offset="1" stopColor="#101010" />
        </linearGradient>
      </defs>
      {/* the comb the bars rise from */}
      <rect x="60" y="0" width="440" height="5" rx="2" fill="#141414" />
      {/* type bars: each a hook curling over at the top */}
      {BARS.map((x, i) => (
        <g key={x} className={i === hot ? "tbar is-hit" : "tbar"}>
          <path d={`M${x} 78 V16 Q${x} 7 ${x + 7} 7`} fill="none" stroke="#0e0e0e" strokeWidth="6" strokeLinecap="round" />
          <path d={`M${x} 78 V16 Q${x} 7 ${x + 7} 7`} fill="none" stroke="url(#trod)" strokeWidth="4" strokeLinecap="round" />
          <path d={`M${x - 0.8} 70 V17`} fill="none" stroke="#5a5a5a" strokeWidth=".8" opacity=".6" />
        </g>
      ))}
      {/* a rod down from every key, and the short curved arm that joins them */}
      {keys.map((k) => (
        <g key={k.name + k.x}>
          <path d={`M${k.x} ${k.y + 18} V${BOARD_H}`} stroke="#0d0d0d" strokeWidth="4.5" />
          <path d={`M${k.x} ${k.y + 18} V${BOARD_H}`} stroke="url(#trod)" strokeWidth="3" />
          <path d={`M${k.x - 2} ${k.y + 22} q-10 6 -12 18`} fill="none" stroke="#2c2c2c" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ))}
      {/* the coil spring by the space bar, and the two hinges under it */}
      <path d={`M393 252 ${Array.from({ length: 9 }, (_, i) => `l${i % 2 ? -7 : 7} 5`).join(" ")} V318`} fill="none" stroke="#3c3c3c" strokeWidth="1.6" />
      <rect x="203" y="318" width="14" height="18" rx="2" fill="#1a1a1a" stroke="#333" />
      <rect x="226" y="318" width="14" height="18" rx="2" fill="#1a1a1a" stroke="#333" />
      <rect x="385" y="318" width="16" height="22" rx="2" fill="#1a1a1a" stroke="#333" />
    </svg>
  );
}

export function TypewriterSkin({ pressed, onKey, children }: SkinProps) {
  const [num, setNum] = useState(false);
  const keys = layout(num);
  const down = keys.find((k) => k.name === pressed);

  return (
    <div className="twskin">
      <div className="twpaper">{children}</div>
      <div className="tboard" style={{ width: BOARD_W, height: BOARD_H }}>
        <Mechanism keys={keys} pressedX={down ? down.x : null} />
        {keys.map((k) => {
          const w = k.w ?? KEY;
          const h = k.kind === "pill" ? PILL_H : KEY;
          return (
            <button
              key={k.name + k.x}
              type="button"
              tabIndex={-1}
              aria-label={k.name.length === 1 ? `Key ${k.name}` : k.name.toLowerCase()}
              className={`tkey tkey--${k.kind ?? "round"}${k.tone ? ` tkey--${k.tone}` : ""}${pressed === k.name ? " is-down" : ""}`}
              style={{ left: k.x - w / 2, top: k.y - h / 2, width: w, height: h }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (k.name === "NUM") setNum((n) => !n);
                onKey(k.name);
              }}
            >
              <span className="tface">{k.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
