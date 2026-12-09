import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

type Unit = { start: number; el: HTMLElement };
export type ReadState = "idle" | "playing" | "paused";
export const RATES = [1, 1.25, 1.5, 2, 0.75];
/** Rough speaking speed, in characters per second at 1×, for the time-left readout. */
const CPS = 15;

type Highlights = { set(k: string, v: unknown): void; delete(k: string): void };
const highlights = (): Highlights | undefined => (globalThis as { CSS?: { highlights?: Highlights } }).CSS?.highlights;

/** Walks an element's text nodes to turn a character offset into a DOM point. */
function pointAt(el: HTMLElement, offset: number): [Node, number] | null {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let seen = 0;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const len = n.textContent?.length ?? 0;
    if (offset <= seen + len) return [n, offset - seen];
    seen += len;
  }
  return null;
}

/**
 * Reads the `[data-read]` blocks inside `box` aloud with the browser's own
 * voice, and follows along: a soft marker glides under the word being spoken,
 * everything already read turns full-strength, and the page scrolls to keep up.
 * Pausing stops the voice and remembers the word, so resuming (or changing the
 * speed) carries on from there.
 */
export function useReadAlong(box: RefObject<HTMLElement | null>) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [state, setState] = useState<ReadState>("idle");
  const [pos, setPos] = useState(0);
  const [total, setTotal] = useState(0);
  const [rate, setRate] = useState(1);
  const r = useRef({ units: [] as Unit[], text: "", pos: 0, rate: 1, token: 0, got: false, from: 0, at: 0, timer: 0, marker: null as HTMLElement | null, glide: false });

  const build = useCallback(() => {
    const root = box.current;
    if (!root) return false;
    const units: Unit[] = [];
    let text = "";
    root.querySelectorAll<HTMLElement>("[data-read]").forEach((el) => {
      units.push({ start: text.length, el });
      text += `${el.textContent ?? ""}\n`;
    });
    r.current.units = units;
    r.current.text = text;
    setTotal(text.length);
    return text.trim().length > 0;
  }, [box]);

  const clear = useCallback(() => {
    const m = r.current.marker;
    if (m) {
      m.dataset.visible = "false";
      m.dataset.glide = "false";
    }
    r.current.glide = false;
    highlights()?.delete("read-along-spoken");
    box.current?.removeAttribute("data-reading");
  }, [box]);

  /** Move the marker to the word at `index`, mark what came before as read, keep it in view. */
  const show = useCallback(
    (index: number, length?: number) => {
      const c = r.current;
      const root = box.current;
      if (!root || !c.units.length) return;
      let u = c.units[0];
      for (const x of c.units) if (x.start <= index) u = x;
      const off = index - u.start;
      const t = u.el.textContent ?? "";
      let end = off + (length || 0);
      if (!length) {
        end = off;
        while (end < t.length && !/\s/.test(t[end])) end++;
      }
      const a = pointAt(u.el, off);
      const b = pointAt(u.el, end);
      if (!a || !b) return;
      const range = document.createRange();
      range.setStart(a[0], a[1]);
      range.setEnd(b[0], b[1]);
      const rect = range.getBoundingClientRect();
      const base = root.getBoundingClientRect();
      if (!c.marker) {
        c.marker = document.createElement("div");
        c.marker.className = "cs-marker";
        c.marker.setAttribute("aria-hidden", "true");
        root.appendChild(c.marker);
      }
      const m = c.marker;
      m.style.width = `${rect.width}px`;
      m.style.height = `${rect.height}px`;
      m.style.transform = `translate(${rect.left - base.left}px, ${rect.top - base.top}px)`;
      m.dataset.glide = c.glide ? "true" : "false";
      m.dataset.visible = "true";
      c.glide = true;

      const h = highlights();
      const H = (globalThis as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
      const first = pointAt(c.units[0].el, 0);
      if (h && H && first) {
        const done = document.createRange();
        done.setStart(first[0], first[1]);
        done.setEnd(a[0], a[1]);
        h.set("read-along-spoken", new H(done));
      }
      root.setAttribute("data-reading", "");

      c.pos = index;
      setPos(index);
      if (rect.top < 90 || rect.bottom > window.innerHeight - 150) {
        window.scrollTo({ top: window.scrollY + rect.top - window.innerHeight * 0.38, behavior: "smooth" });
      }
    },
    [box],
  );

  const stopTimer = () => window.clearInterval(r.current.timer);

  const finish = useCallback(() => {
    stopTimer();
    r.current.pos = 0;
    setPos(0);
    setState("idle");
    clear();
  }, [clear]);

  const speak = useCallback(
    (from: number) => {
      const c = r.current;
      const synth = window.speechSynthesis;
      synth.cancel();
      stopTimer();
      const my = ++c.token;
      const u = new SpeechSynthesisUtterance(c.text.slice(from));
      u.rate = c.rate;
      const voices = synth.getVoices();
      const v = voices.find((x) => x.lang.startsWith("en") && x.localService) ?? voices.find((x) => x.lang.startsWith("en"));
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      }
      c.got = false;
      c.from = from;
      c.at = performance.now();
      u.onboundary = (e) => {
        if (my !== c.token || (e.name && e.name !== "word")) return;
        c.got = true;
        show(from + e.charIndex, e.charLength || undefined);
      };
      u.onend = () => my === c.token && finish();
      u.onerror = (e) => {
        if (my !== c.token || e.error === "interrupted" || e.error === "canceled") return;
        finish();
      };
      // Some voices never report word boundaries; estimate from elapsed time instead.
      c.timer = window.setInterval(() => {
        if (c.got) return;
        const idx = Math.min(c.text.length - 1, from + Math.floor(((performance.now() - c.at) / 1000) * CPS * c.rate));
        const word = c.text.slice(0, idx + 1).search(/\S+$/);
        show(word < 0 ? idx : word);
      }, 250);
      synth.speak(u);
      setState("playing");
    },
    [finish, show],
  );

  const toggle = useCallback(() => {
    if (!supported) return;
    const c = r.current;
    if (state === "playing") {
      c.token++;
      window.speechSynthesis.cancel();
      stopTimer();
      setState("paused");
      return;
    }
    if (state === "idle" && !build()) return;
    speak(state === "paused" ? c.pos : 0);
  }, [build, speak, state, supported]);

  const cycleRate = useCallback(() => {
    const c = r.current;
    const next = RATES[(RATES.indexOf(c.rate) + 1) % RATES.length];
    c.rate = next;
    setRate(next);
    if (state === "playing") speak(c.pos);
  }, [speak, state]);

  useEffect(
    () => () => {
      if (!supported) return;
      r.current.token++;
      window.speechSynthesis.cancel();
      stopTimer();
      highlights()?.delete("read-along-spoken");
    },
    [supported],
  );

  const left = Math.max(0, Math.round((total - pos) / (CPS * rate)));
  return { supported, state, rate, progress: total ? pos / total : 0, left, total, toggle, cycleRate, estimate: (chars: number) => Math.max(1, Math.round(chars / (CPS * 60))) };
}
