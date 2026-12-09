import { site } from "../../site.config";
import { sceneSvg, SCENE_W, SCENE_H } from "./stubScene";
import { DEVICE_NAME, ordinal, type Visitor } from "./visits";

const SANS = '"Archivo", system-ui, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';
const HAND = '"Segoe Script", "Bradley Hand", "Snell Roundhand", cursive';

const round = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => no(new Error("scene failed to load"));
    img.src = src;
  });

/** The ticket itself, drawn at `s` pixels per unit (236 × 318 units). */
async function ticket(v: Visitor, times: number, s: number): Promise<HTMLCanvasElement> {
  const w = 236 * s, artH = 150 * s, h = 318 * s, pad = 14 * s;
  const cv = document.createElement("canvas");
  cv.width = Math.round(w);
  cv.height = Math.round(h);
  const c = cv.getContext("2d")!;

  round(c, 0, 0, w, h, 6 * s);
  c.fillStyle = "#F7F9FC";
  c.fill();
  c.save();
  round(c, 0, 0, w, h, 6 * s);
  c.clip();

  const scene = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sceneSvg(false))}`);
  c.drawImage(scene, 0, 0, w, artH);
  const g = c.createLinearGradient(0, 0, 0, artH);
  g.addColorStop(0, "rgba(10,30,60,.5)");
  g.addColorStop(0.34, "rgba(10,30,60,.12)");
  g.addColorStop(0.55, "rgba(10,30,60,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, artH);
  c.restore();

  const ink = "#0F2F5C";
  const place = site.location.label.split(",")[0];
  c.fillStyle = "#fff";
  c.font = `500 ${9 * s}px ${MONO}`;
  c.textBaseline = "top";
  c.letterSpacing = `${0.16 * 9 * s}px`;
  c.textAlign = "left";
  c.fillText("ADMIT ONE", pad, 10 * s);
  c.textAlign = "right";
  c.fillText(`TO ${place.toUpperCase()}`, w - pad, 10 * s);

  c.setLineDash([3 * s, 3 * s]);
  c.strokeStyle = "rgba(15,47,92,.35)";
  c.lineWidth = s;
  c.beginPath();
  c.moveTo(0, artH);
  c.lineTo(w, artH);
  c.stroke();
  c.setLineDash([]);

  let y = artH + 16 * s;
  c.textAlign = "left";
  c.fillStyle = ink;
  c.globalAlpha = 0.6;
  c.font = `400 ${10 * s}px ${MONO}`;
  c.letterSpacing = `${0.12 * 10 * s}px`;
  c.fillText("NO.", pad, y + 14 * s);
  c.globalAlpha = 1;
  c.letterSpacing = `${-0.04 * 28 * s}px`;
  c.font = `700 ${28 * s}px ${SANS}`;
  c.fillText(v.no.toLocaleString("en-GB"), pad + 32 * s, y);

  const when = new Date(v.t * 1000);
  const rows: [string, string][] = [
    ["FROM", ([v.c, v.k].filter(Boolean).join(", ") || "Somewhere").toUpperCase()],
    ["ON", (DEVICE_NAME[v.d] ?? "Elsewhere").toUpperCase()],
    [
      "AT",
      `${String(when.getHours()).padStart(2, "0")}:${String(when.getMinutes()).padStart(2, "0")} · ${when
        .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        .toUpperCase()}`,
    ],
  ];
  y += 28 * s + 12 * s;
  c.font = `400 ${10 * s}px ${MONO}`;
  c.letterSpacing = `${0.06 * 10 * s}px`;
  for (const [k, val] of rows) {
    c.globalAlpha = 0.55;
    c.fillText(k, pad, y);
    c.globalAlpha = 1;
    c.fillText(val, pad + 42 * s, y);
    y += 19 * s;
  }
  c.letterSpacing = "0px";
  y += 10 * s;
  c.save();
  c.translate(pad, y);
  c.rotate((-1.5 * Math.PI) / 180);
  c.font = `500 ${16 * s}px ${HAND}`;
  c.globalAlpha = 0.8;
  c.fillText(times > 1 ? `Back for the ${ordinal(times)} time. Thanks.` : "Thanks for stopping by.", 0, 0);
  c.restore();

  // The notches either side of the perforation.
  c.globalCompositeOperation = "destination-out";
  for (const x of [0, w]) {
    c.beginPath();
    c.arc(x, artH, 6.3 * s, 0, Math.PI * 2);
    c.fill();
  }
  c.globalCompositeOperation = "source-over";
  return cv;
}

/**
 * The picture you keep: the ticket, tilted a little, on a blueprint-blue square
 * with scan lines, labelled with the visit. 1080 × 1080 at 2×, as a PNG blob.
 */
export async function stubCanvas(v: Visitor, times: number): Promise<HTMLCanvasElement> {
  await Promise.all([`700 28px ${SANS}`, `400 10px ${MONO}`].map((f) => document.fonts.load(f).catch(() => {})));
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--sheet").trim() || "#2D5BE3";
  const f = 2, size = 1080;
  const cv = document.createElement("canvas");
  cv.width = size * f;
  cv.height = size * f;
  const c = cv.getContext("2d")!;
  c.scale(f, f);
  c.imageSmoothingQuality = "high";
  c.fillStyle = accent;
  c.fillRect(0, 0, size, size);
  c.fillStyle = "rgba(255,255,255,.07)";
  for (let y = 0; y < size; y += 8) c.fillRect(0, y, size, 2);

  const s = 2.3 * f;
  const tw = (236 * s) / f, th = (318 * s) / f;
  const cx = size / 2, cy = size / 2 - 40;
  const t = await ticket(v, times, s);
  c.save();
  c.translate(cx, cy);
  c.rotate((-2 * Math.PI) / 180);
  c.shadowColor = "rgba(4,18,46,.35)";
  c.shadowBlur = 40;
  c.shadowOffsetY = 18;
  c.drawImage(t, -tw / 2, -th / 2, tw, th);
  c.restore();

  const from = [v.c, v.k].filter(Boolean).join(", ") || "somewhere";
  const line = `VISITOR NO. ${v.no.toLocaleString("en-GB")} · FROM ${from.toUpperCase()} · ON ${(DEVICE_NAME[v.d] ?? "elsewhere").toUpperCase()}`;
  const where = (site.domain ?? site.name).toUpperCase();
  c.fillStyle = "rgba(255,255,255,.75)";
  c.letterSpacing = "2px";
  c.textAlign = "center";
  c.textBaseline = "top";
  let px = 22;
  c.font = `400 ${px}px ${MONO}`;
  while (c.measureText(line).width > 984 && px > 12) c.font = `400 ${(px -= 1)}px ${MONO}`;
  c.fillText(line, size / 2, cy + th / 2 + 64);
  c.font = `400 22px ${MONO}`;
  c.fillStyle = "rgba(255,255,255,.5)";
  c.fillText(times > 1 ? `THEIR ${ordinal(times).toUpperCase()} VISIT AT ${where}` : `THEIR FIRST VISIT AT ${where}`, size / 2, cy + th / 2 + 100);

  return cv;
}

/** The picture as a PNG file, ready to save. */
export async function stubPicture(v: Visitor, times: number): Promise<Blob> {
  const cv = await stubCanvas(v, times);
  return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
}

export { SCENE_W, SCENE_H };
