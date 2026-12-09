/**
 * The picture on the stub: a line-engraved coast with a lighthouse, a boat and
 * a pair of palms, drawn as SVG so the same markup is both the live art (with
 * drifting waves) and the source for the downloaded picture. It is an original
 * drawing, not a trace of anything.
 */
export const SCENE_W = 236;
export const SCENE_H = 150;

const ink = "#0f2f5c";

const waves = (y: number, n: number, amp: number) => {
  let d = `M-40 ${y}`;
  for (let i = 0; i < n; i++) d += ` q 10 ${-amp} 20 0 t 20 0`;
  return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="1" stroke-linecap="round" opacity=".55"/>`;
};

export const sceneSvg = (animated = true): string => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" width="${SCENE_W}" height="${SCENE_H}" preserveAspectRatio="xMidYMid slice">
  <rect width="${SCENE_W}" height="${SCENE_H}" fill="#cfe6f6"/>
  <g stroke="${ink}" stroke-width=".6" opacity=".18">
    ${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${6 + i * 6}H${SCENE_W}"/>`).join("")}
  </g>
  <circle cx="172" cy="46" r="17" fill="#fff6dc" stroke="${ink}" stroke-width="1"/>
  <g stroke="${ink}" stroke-width=".7" opacity=".6">
    ${Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return `<path d="M${(172 + Math.cos(a) * 21).toFixed(1)} ${(46 + Math.sin(a) * 21).toFixed(1)}L${(172 + Math.cos(a) * 27).toFixed(1)} ${(46 + Math.sin(a) * 27).toFixed(1)}"/>`;
    }).join("")}
  </g>
  <g fill="none" stroke="${ink}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 96C30 90 60 94 92 92S160 88 ${SCENE_W} 92V${SCENE_H}H0Z" fill="#eaf4fb"/>
    <path d="M40 96 50 40h12l8 56Z" fill="#fff"/>
    <path d="M47 40h18v-7H47ZM51 33l7-9 7 9M58 24v-6"/>
    <path d="M50 58h18M48.5 72h21M47 86h24" opacity=".7"/>
    <path d="M24 96c-1-16 2-30 8-44M32 52c-6-2-12-1-16 3M32 52c5-4 11-5 16-3M32 52c-1-6 1-11 5-14M32 52c-4-6-9-9-15-8"/>
    <path d="M96 100c0-14 3-26 10-36M106 64c-5-2-10-1-14 3M106 64c4-4 10-5 15-3M106 64c0-5 1-9 5-12"/>
  </g>
  <g class="${animated ? "wv-a" : ""}">${waves(108, 14, 3)}${waves(122, 14, 3.4)}</g>
  <g class="${animated ? "wv-b" : ""}">${waves(115, 14, 3.2)}${waves(131, 14, 3.6)}${waves(143, 14, 4)}</g>
  <g class="${animated ? "boat" : ""}" fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M150 112h34l-6 8h-22Z" fill="#fff"/>
    <path d="M167 112V90l12 20Z" fill="#fff"/>
    <path d="M167 112V94"/>
  </g>
</svg>`;
