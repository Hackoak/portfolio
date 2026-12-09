import { useEffect, useRef, useState } from "react";
import { site } from "../../site.config";
import { Stub as StubPhysics } from "./physics";
import { DraftPlate, paintPlate, REACH_PX, TILT_DEG } from "./DraftPlate";
import { sceneSvg } from "./stubScene";
import { stubPicture } from "./stubImage";
import { DEVICE_NAME, recordClaim, useVisits } from "./visits";

const WIDE = "(hover: hover) and (pointer: fine) and (min-width: 1100px)";

/** Floating toast under the button: what happened, then gone. */
function useToast(): [{ text: string; ok: boolean; open: boolean }, (text: string, ok?: boolean) => void] {
  const [t, setT] = useState({ text: "", ok: true, open: false });
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [
    t,
    (text, ok = true) => {
      setT({ text, ok, open: true });
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setT((s) => ({ ...s, open: false })), 3200);
    },
  ];
}

/**
 * The visit stub. It is a ticket with the visitor's number, place and device on
 * it. A spring tilts it toward the pointer from up to 120 px away (or toward the
 * phone's tilt, once allowed), a foil and sheen follow the light, and "Claim
 * stub" prints it to a PNG and saves it. On a wide screen the drafting plate
 * behind it shows the same spring as numbers.
 */
export function Stub() {
  const data = useVisits();
  const stubRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sim = useRef(new StubPhysics());
  const raf = useRef(0);
  const last = useRef(0);
  const [printing, setPrinting] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [claims, setClaims] = useState<number | null>(null);
  const [toast, say] = useToast();
  const [box, setBox] = useState<{ W: number; H: number; cx: number; cy: number; w: number; h: number; bb?: number } | null>(null);
  const [motion, setMotion] = useState<"off" | "ask" | "on">("off");

  useEffect(() => {
    if (typeof data?.claims === "number") setClaims(data.claims);
  }, [data]);

  /* The animation loop: step the springs, write the result as CSS variables. */
  const frame = (now: number) => {
    raf.current = 0;
    const el = stubRef.current;
    if (!el) return;
    const dt = last.current ? Math.min((now - last.current) / 1000, 0.064) : 1 / 60;
    last.current = now;
    const more = sim.current.step(dt);
    const r = sim.current.read();
    const set = (k: string, v: string) => el.style.setProperty(k, v);
    set("--mx", `${r.lx * 100}%`);
    set("--my", `${r.ly * 100}%`);
    set("--rx", `${r.py * TILT_DEG}deg`);
    set("--ry", `${-r.px * TILT_DEG}deg`);
    set("--sx", `${-r.px * 11}px`);
    set("--sy", `${14 - r.py * 7}px`);
    set("--ang", `${r.ang}deg`);
    const tilt = `${Math.min(1, Math.hypot(r.px, r.py)) * r.lit}`;
    set("--tilt", tilt);
    set("--lit", `${r.lit}`);
    const wrap = wrapRef.current;
    wrap?.style.setProperty("--gx", `${Math.max(-1, Math.min(1, r.px))}`);
    wrap?.style.setProperty("--gy", `${Math.max(-1, Math.min(1, r.py))}`);
    wrap?.style.setProperty("--tilt", tilt);
    paintPlate(wrap, r);
    el.style.willChange = more ? "transform, filter" : "";
    if (more || sim.current.moving) raf.current = requestAnimationFrame(frame);
    else last.current = 0;
  };
  const wake = () => {
    if (!raf.current) raf.current = requestAnimationFrame(frame);
  };
  const aim = (x: number, y: number) => {
    sim.current.aim(x, y);
    wake();
  };
  const release = () => {
    if (sim.current.held) {
      sim.current.release();
      wake();
    }
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* Pointer: follow it while it is within REACH_PX of the stub, in or out of view. */
  useEffect(() => {
    const el = stubRef.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let at: [number, number] | null = null;
    let queued = 0;
    const run = () => {
      queued = 0;
      if (!at) return;
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) return;
      const [x, y] = at;
      const offscreen = b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth;
      const far = x < b.left - REACH_PX || x > b.right + REACH_PX || y < b.top - REACH_PX || y > b.bottom + REACH_PX;
      if (offscreen || far) release();
      else aim((x - b.left) / b.width, (y - b.top) / b.height);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      at = [e.clientX, e.clientY];
      run();
    };
    const leave = (e: Event) => {
      if ((e as PointerEvent).pointerType === "touch") return;
      at = null;
      release();
    };
    const again = () => {
      if (at && !queued) queued = requestAnimationFrame(run);
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("scroll", again, { capture: true, passive: true });
    window.addEventListener("resize", again, { passive: true });
    window.addEventListener("blur", release);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("scroll", again, { capture: true });
      window.removeEventListener("resize", again);
      window.removeEventListener("blur", release);
      cancelAnimationFrame(queued);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  /* Touch screens: tilt follows the phone, after the visitor allows it (iOS asks). */
  const canMotion =
    typeof window !== "undefined" &&
    window.isSecureContext &&
    window.matchMedia("(hover: none)").matches &&
    "DeviceOrientationEvent" in window;
  useEffect(() => {
    if (!canMotion || !data) return;
    const needsAsk = typeof (DeviceOrientationEvent as unknown as { requestPermission?: unknown }).requestPermission === "function";
    setMotion(needsAsk ? "ask" : "on");
  }, [canMotion, data]);
  const allowMotion = async () => {
    if (motion !== "ask") return;
    try {
      const ask = (DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission;
      setMotion((await ask()) === "granted" ? "on" : "off");
    } catch {
      setMotion("off");
    }
  };
  useEffect(() => {
    const el = stubRef.current;
    if (motion !== "on" || !el) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) release();
    });
    io.observe(el);
    let zero: { b: number; g: number } | null = null;
    const span = 20;
    const on = (e: DeviceOrientationEvent) => {
      if (!visible || e.beta === null || e.gamma === null) return;
      zero ??= { b: e.beta, g: e.gamma };
      const x = 0.5 + Math.max(-0.5, Math.min(0.5, (e.gamma - zero.g) / (span * 2)));
      const y = 0.5 + Math.max(-0.5, Math.min(0.5, (e.beta - zero.b) / (span * 2)));
      aim(x, y);
    };
    window.addEventListener("deviceorientation", on);
    return () => {
      io.disconnect();
      window.removeEventListener("deviceorientation", on);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion]);

  /* The plate needs the stub's measured box; wide screens only. */
  useEffect(() => {
    const wrap = wrapRef.current, el = stubRef.current;
    if (!wrap || !el) return;
    const mq = window.matchMedia(WIDE);
    const measure = () =>
      setBox(
        mq.matches
          ? { W: wrap.clientWidth, H: wrap.clientHeight, cx: el.offsetLeft + el.offsetWidth / 2, cy: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight, bb: (() => { const last = wrap.querySelector(".stubtoast")?.previousElementSibling as HTMLElement | null; return last ? last.offsetTop + last.offsetHeight : 0; })() }
          : null,
      );
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    ro.observe(el);
    mq.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
    };
  }, [data]);

  useEffect(() => {
    try {
      setClaimed(localStorage.getItem("stub-claimed") === "1");
    } catch {
      /* ignore */
    }
  }, []);

  const claim = async () => {
    if (!data || printing || claimed) return;
    setPrinting(true);
    try {
      const blob = await stubPicture(data.you, data.times);
      const name = `${site.name.split(" ")[0].toLowerCase()}-stub-${data.you.no}.png`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setClaimed(true);
      try {
        localStorage.setItem("stub-claimed", "1");
      } catch {
        /* ignore */
      }
      say(`Saved · ${name}`);
      setClaims((n) => (n ?? 0) + 1);
      recordClaim().then((n) => n !== null && setClaims(n));
    } catch {
      say("Couldn't print the stub. Try again.", false);
    } finally {
      setPrinting(false);
    }
  };

  if (!data) return null;
  const v = data.you;
  const from = [v.c, v.k].filter(Boolean).join(", ") || "Somewhere";
  const when = new Date(v.t * 1000);
  const time = `${String(when.getHours()).padStart(2, "0")}:${String(when.getMinutes()).padStart(2, "0")}`;
  const date = when.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const place = site.location.label.split(",")[0];

  return (
    <div ref={wrapRef} className="stubwrap" data-fig="0.4">
      {box && <DraftPlate box={box} />}
      <div ref={stubRef} className="stub" onClick={allowMotion}>
        <div className="stubface">
          <div className="stubart">
            <div className="scene" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sceneSvg(true) }} />
            <div className="stubhead">
              <span>Admit one</span>
              <span>To {place}</span>
            </div>
          </div>
          <div className="stubbody">
            <div className="stubno">
              <span className="no">No.</span>
              {v.no.toLocaleString("en-GB")}
            </div>
            <dl className="stubrows">
              <dt>From</dt>
              <dd>{from}</dd>
              <dt>On</dt>
              <dd>{DEVICE_NAME[v.d] ?? "Elsewhere"}</dd>
              <dt>At</dt>
              <dd>{time} · {date}</dd>
            </dl>
            <p className="stubhand">{data.times > 1 ? `Back for visit ${data.times}. Thanks.` : "Thanks for stopping by."}</p>
            <span className="stubby" aria-hidden="true">Issued by {(site.domain ?? site.name).toLowerCase()}</span>
          </div>
          <i className="foil" />
          <i className="sheen" />
          <i className="rim" />
        </div>
      </div>

      <p className="stubnote">Thanks for reading this far. Here is a stub with your number on it; claim it and it is yours to keep.</p>
      <button type="button" className={`btn stubclaim${claimed ? " done" : ""}`} onClick={claim} disabled={printing || claimed} aria-live="polite">
        {claimed ? "Claimed" : printing ? "Printing…" : "Claim stub"}
        <svg className="ticket" viewBox="0 0 16 12" aria-hidden="true">
          {claimed ? (
            <path d="M2.5 6.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h11A1.5 1.5 0 0 1 15 2.5V4a2 2 0 0 0 0 4v1.5A1.5 1.5 0 0 1 13.5 11h-11A1.5 1.5 0 0 1 1 9.5V8a2 2 0 0 0 0-4Zm9 0v7" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="0" />
          )}
        </svg>
      </button>
      {motion === "ask" && (
        <button type="button" className="stubmotion" onClick={allowMotion}>Tap the stub to tilt it with your phone</button>
      )}
      {claims !== null && (
        <p className="stubnote count">{claims.toLocaleString("en-GB")} {claims === 1 ? "stub" : "stubs"} claimed so far</p>
      )}
      <div className={`stubtoast${toast.open ? " open" : ""}${toast.ok ? "" : " bad"}`} role="status">{toast.text}</div>
    </div>
  );
}
