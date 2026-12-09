import { useEffect, useRef } from "react";
import { site } from "../site.config";

const PITCH = 2; // px per cell; each cell is one 1px dot
const SCAN_MS = 420;
const FADE_MS = 380;
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const ease = (t: number) => 1 - (1 - t) ** 3;

/**
 * A small dot-matrix bar that lives inside a row and only draws while the row
 * is hovered or focused: a scan sweeps across it, a wavy field of dots shimmers,
 * and a bright spot follows the pointer along the row. It listens to the row
 * itself (its nearest `.ptable-row` or `.group`), so the parent needs no state.
 */
export function PixelBar({ color, width = 56 }: { color?: string; width?: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const enabled = site.effects.pixelBar;

  useEffect(() => {
    const canvas = cv.current;
    if (!enabled || !canvas) return;
    const row = canvas.closest<HTMLElement>(".ptable-row, .group");
    const ctx = canvas.getContext("2d");
    if (!row || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cols = 0, rows = 0, w = 0, h = 0, dpr = 1;
    let on = false, scan = 0, presence = 0, glint = 0.5, glintTo = 0.5;
    const phase = Math.random() * 6;
    let raf = 0, last = 0;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(1, Math.floor((w - 1) / PITCH) + 1);
      rows = Math.max(1, Math.floor((h - 1) / PITCH) + 1);
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      if (presence <= 0 || !cols) return;
      const t = now / 1000;
      const A = ease(scan) * (cols + 2) - 1;
      const lt = glint * (cols - 1);
      const gone = 1 - presence;
      const col = color || getComputedStyle(canvas).color;
      const x0 = (w - ((cols - 1) * PITCH + 1)) / 2;
      const y0 = (h - ((rows - 1) * PITCH + 1)) / 2;
      const snap = (v: number) => Math.round(v * dpr) / dpr;
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.12 * presence;
      ctx.fillRect(0, 0, Math.min(w, Math.max(0, (A + 1) * PITCH + x0)), h);
      for (let c = 0; c < cols && c <= A + 0.5; c++) {
        const j = A - c;
        const z = (c - lt) / 2.6;
        for (let r = 0; r < rows; r++) {
          const x = snap(x0 + c * PITCH), y = snap(y0 + r * PITCH);
          if (scan < 1 && j < 1.5) {
            ctx.fillStyle = j < 0.5 ? "#fff" : col;
            ctx.globalAlpha = presence;
            ctx.fillRect(x, y, 1, 1);
            continue;
          }
          const v =
            0.32 + 0.36 * Math.sin(c * 0.5 - t * 3.2 + phase + 1.2 * Math.sin(r * 0.8 + t * 1.6)) +
            0.14 * Math.sin((c - r) * 0.41 + t * 1.9 + phase * 0.5) +
            0.5 * Math.exp(-z * z) +
            (scan < 1 ? 0.5 * Math.max(0, 1 - j / 5) : 0) -
            gone * 1.15;
          const th = BAYER4[(r & 3) * 4 + (c & 3)];
          if (v <= th) continue;
          const strong = v > th + 0.45;
          const bright = strong && v > 1.05;
          ctx.fillStyle = bright ? "#fff" : col;
          ctx.globalAlpha = bright ? 0.85 : strong ? 1 : 0.45;
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - (last || now));
      last = now;
      if (on) {
        presence = 1;
        scan = Math.min(1, scan + dt / SCAN_MS);
      } else if (presence > 0) {
        presence = Math.max(0, presence - dt / FADE_MS);
        if (presence === 0) scan = 0;
      }
      glint += (glintTo - glint) * Math.min(1, dt / 90);
      if (!cols) size();
      draw(now);
      if (on || presence > 0) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        last = 0;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const aim = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      glintTo = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      aim(e);
      glint = glintTo;
      if (presence === 0) scan = 0;
      on = true;
      kick();
    };
    const leave = () => {
      on = false;
      kick();
    };
    const focus = () => {
      glintTo = 0.5;
      if (row.matches(":focus-within")) {
        on = true;
        kick();
      }
    };
    row.addEventListener("pointerenter", enter);
    row.addEventListener("pointermove", aim);
    row.addEventListener("pointerleave", leave);
    row.addEventListener("focusin", focus);
    row.addEventListener("focusout", leave);
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    size();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      row.removeEventListener("pointerenter", enter);
      row.removeEventListener("pointermove", aim);
      row.removeEventListener("pointerleave", leave);
      row.removeEventListener("focusin", focus);
      row.removeEventListener("focusout", leave);
    };
  }, [color, enabled]);

  if (!enabled) return null;
  return <canvas ref={cv} className="pixelbar" style={{ width }} aria-hidden="true" />;
}
