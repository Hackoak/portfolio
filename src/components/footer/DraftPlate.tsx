import { K, ZETA, OMEGA, REACH, type Reading } from "./physics";

/** How far past the stub's edge the pointer is still followed, in px. */
export const REACH_PX = 120;
/** Degrees of rotation at full tilt. */
export const TILT_DEG = 10;
const SPRING_KEY = 34;

const sign = (n: number, d = 2) => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(d)}`;

/** Live readouts, in the order they are drawn on the right of the plate. */
export const READS: [string, (r: Reading) => string][] = [
  ["Rx", (r) => `${(r.py * TILT_DEG).toFixed(1)}°`],
  ["Ry", (r) => `${(-r.px * TILT_DEG).toFixed(1)}°`],
  ["Aim x", (r) => (r.held ? sign(r.tx) : "—")],
  ["Aim y", (r) => (r.held ? sign(r.ty) : "—")],
  ["Light", (r) => (r.held ? "on" : "off")],
];

const NOTES: [string, "h" | "p" | "gap"][] = [
  ["Tilt · an underdamped spring", "h"],
  ["ẍ = −k·x − 2ζ·ẋ", "p"],
  [`k = ${K}   ζ = ${ZETA}`, "p"],
  [`ω = √(k − ζ²) = ${OMEGA.toFixed(2)} rad/s`, "p"],
  [`|x| ≤ ${REACH}   at most ${TILT_DEG}°`, "p"],
  ["", "gap"],
  ["Light · critically damped", "h"],
  ["T = 0.4 s held · 0.8 s let go", "p"],
  ["", "gap"],
  ["Reach", "h"],
  [`followed ${REACH_PX} px past the edge,`, "p"],
  ["then let go", "p"],
  ["", "gap"],
  ["Fig 0.4 · The stub, sprung.", "p"],
];

type Box = { W: number; H: number; cx: number; cy: number; w: number; h: number; bb?: number };

/**
 * The drafting overlay behind the stub: the dashed reach box, the aim cross
 * and spring, and the working-out in the margins. It only draws; the stub's
 * frame loop calls `paintPlate` each frame to move the markers.
 */
export function DraftPlate({ box }: { box: Box }) {
  const { W, H, cx, cy, w, h, bb } = box;
  const l = cx - w / 2 - REACH_PX, r = cx + w / 2 + REACH_PX, t = cy - h / 2 - REACH_PX, b = Math.max(cy + h / 2 + REACH_PX, (bb ?? 0) + 24);
  const tick = (x: number, y: number, horizontal: boolean, key: string) =>
    horizontal ? <line key={key} x1={x - 5} y1={y} x2={x + 5} y2={y} /> : <line key={key} x1={x} y1={y - 5} x2={x} y2={y + 5} />;

  let ny = cy - h / 2 - 8;
  return (
    <svg className="plate" viewBox={`0 0 ${W} ${H}`} data-box={`${cx},${cy},${w},${h}`} aria-hidden="true">
      <g className="lines">
        <rect className="dash" x={l} y={t} width={r - l} height={b - t} />
        {[[l, t], [r, t], [l, b], [r, b]].map(([x, y], i) => (
          <g key={i}>{tick(x, y, true, "h")}{tick(x, y, false, "v")}</g>
        ))}
        <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} className="box" />
        <line className="spring" x1={cx} y1={cy} x2={cx} y2={cy} />
      </g>
      <g className="aim"><circle r="4" /><path d="M-8 0H8M0 -8V8" /></g>
      <g className="state"><rect x="-2.5" y="-2.5" width="5" height="5" /></g>
      <g className="light"><circle r="5" /><path d="M0 -9V-6M0 6V9M-9 0H-6M6 0H9" /></g>
      <g className="words" fontSize="10">
        {NOTES.map(([text, kind], i) => {
          const y = (ny += kind === "gap" ? 8 : 15.5);
          return kind === "gap" ? null : (
            <text key={i} x={Math.max(8, l - 270)} y={y} className={kind === "h" ? "h" : ""}>
              {kind === "h" ? `▸ ${text}` : text}
            </text>
          );
        })}
      </g>
      <g className="reads" fontSize="10">
        {READS.map(([label], i) => (
          <g key={label} transform={`translate(${Math.min(W - 120, r + 36)} ${cy - h / 2 + i * 15.5})`}>
            <text className="k">{label}</text>
            <text className="read v" x="64">—</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Move the plate's markers to match the stub's current reading. */
export function paintPlate(wrap: HTMLElement | null, r: Reading) {
  const svg = wrap?.querySelector<SVGSVGElement>(".plate");
  if (!svg?.dataset.box) return;
  const [cx, cy, w, h] = svg.dataset.box.split(",").map(Number);
  const place = (cls: string, x: number, y: number) =>
    svg.querySelector(`.${cls}`)?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);

  const ax = cx + (r.tx * w) / 2, ay = cy + (r.ty * h) / 2;
  const sx = cx + (r.px * w) / 2, sy = cy + (r.py * h) / 2;
  place("aim", ax, ay);
  place("state", sx, sy);
  const line = svg.querySelector(".spring");
  if (line) {
    line.setAttribute("x1", ax.toFixed(1));
    line.setAttribute("y1", ay.toFixed(1));
    line.setAttribute("x2", sx.toFixed(1));
    line.setAttribute("y2", sy.toFixed(1));
  }
  const orbit = Math.hypot(w / 2, h / 2) + SPRING_KEY;
  const a = ((r.ang - 90) * Math.PI) / 180;
  place("light", cx + Math.cos(a) * orbit, cy + Math.sin(a) * orbit);
  svg.style.setProperty("--held", r.held ? "1" : "0");
  svg.style.setProperty("--lit", r.lit.toFixed(3));
  svg.querySelectorAll(".read").forEach((el, i) => {
    const v = READS[i][1](r);
    if (el.textContent !== v) el.textContent = v;
  });
}
