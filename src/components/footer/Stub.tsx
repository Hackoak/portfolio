import { useEffect, useRef, useState } from "react";
import { LazyMotion, domAnimation, m, useMotionValue, useMotionTemplate, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { site } from "../../site.config";

/** How many times this browser has opened the site; counted once per tab session. */
function useVisitNumber(): number {
  const [n, setN] = useState(1);
  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("visit-counted");
      let count = Number(localStorage.getItem("visit-count") ?? "0");
      if (!seen) {
        count += 1;
        localStorage.setItem("visit-count", String(count));
        sessionStorage.setItem("visit-counted", "1");
      }
      setN(Math.max(count, 1));
    } catch {
      /* storage blocked: the stub is just number one */
    }
  }, []);
  return n;
}

function useClaimed(): [boolean, () => void] {
  const [claimed, setClaimed] = useState(false);
  useEffect(() => {
    try {
      setClaimed(localStorage.getItem("stub-claimed") === "1");
    } catch {
      /* ignore */
    }
  }, []);
  return [
    claimed,
    () => {
      setClaimed(true);
      try {
        localStorage.setItem("stub-claimed", "1");
      } catch {
        /* ignore */
      }
    },
  ];
}

const place = () => {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  const city = zone.split("/").pop()?.replace(/_/g, " ");
  return (city || "Somewhere").toUpperCase();
};

const SPRING = { stiffness: 240, damping: 20 };
const MAX_TILT = 10;

/**
 * A ticket stub with the visitor's visit number on it. It tilts toward the
 * pointer on an underdamped spring and a soft highlight follows the cursor; the
 * blueprint readouts either side show the live values, so the notes on the sheet
 * describe what the ticket is actually doing. Claiming it keeps the stub on this
 * device. Nothing leaves the browser.
 */
export function Stub() {
  const reduce = useReducedMotion();
  const visit = useVisitNumber();
  const [claimed, claim] = useClaimed();
  const frame = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, SPRING);
  const ry = useSpring(0, SPRING);
  const lx = useMotionValue(50);
  const ly = useMotionValue(30);
  const glare = useMotionTemplate`radial-gradient(circle at ${lx}% ${ly}%, rgba(255,255,255,0.7), transparent 55%)`;
  const readout = useRef<Record<string, HTMLElement | null>>({});
  const when = new Date();

  const write = (k: string, v: string) => {
    const el = readout.current[k];
    if (el) el.textContent = v;
  };
  useMotionValueEvent(rx, "change", (v) => write("rx", v.toFixed(1)));
  useMotionValueEvent(ry, "change", (v) => write("ry", v.toFixed(1)));

  const aim = (e: React.PointerEvent) => {
    if (reduce || !frame.current) return;
    const r = frame.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ry.set(Math.max(-1, Math.min(1, x * 2)) * MAX_TILT);
    rx.set(Math.max(-1, Math.min(1, y * 2)) * -MAX_TILT);
    lx.set((x + 0.5) * 100);
    ly.set((y + 0.5) * 100);
    write("x", (x * 2).toFixed(2));
    write("y", (y * 2).toFixed(2));
    write("lit", "on");
  };
  const rest = () => {
    rx.set(0);
    ry.set(0);
    write("x", "—");
    write("y", "—");
    write("lit", "off");
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="relative mx-auto grid max-w-[860px] grid-cols-1 items-center gap-y-6 px-6 py-10 md:grid-cols-[1fr_auto_1fr]">
        <pre className="hidden whitespace-pre-wrap font-mono text-[9.5px] leading-[1.7] tracking-[0.04em] text-white/45 md:block">
{`TILT · A SPRING
k = ${SPRING.stiffness}   c = ${SPRING.damping}
max ±${MAX_TILT}° each way

LIGHT
follows the pointer
over the stub

FIG 0.4 · THE STUB`}
        </pre>

        <div
          ref={frame}
          onPointerMove={aim}
          onPointerLeave={rest}
          className="relative mx-auto w-[min(100%,300px)] p-6 [perspective:900px]"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 border border-dashed border-white/25" />
          <m.div
            style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
            className="relative overflow-hidden rounded-[10px] bg-[#f4f6fb] text-[#16213e] shadow-[0_18px_40px_-14px_rgba(5,15,60,0.7)]"
            initial={reduce ? false : { y: 16, rotate: -2, opacity: 0 }}
            whileInView={{ y: 0, rotate: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ type: "spring", stiffness: 140, damping: 16 }}
          >
            <div className="relative h-[84px] bg-[#16213e] text-white">
              <svg viewBox="0 0 240 84" className="absolute inset-0 h-full w-full" aria-hidden>
                <g fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1">
                  <path d="M0 62h240M0 48h240M0 34h240" />
                  <path d="M20 84V40l24-12 24 12v44M100 84V30h30v54M150 84V46l20-10 20 10v38" />
                  <circle cx="214" cy="22" r="9" />
                </g>
              </svg>
              <div className="relative flex items-start justify-between px-3 pt-2.5 font-mono text-[8.5px] font-semibold tracking-[0.14em]">
                <span>ADMIT ONE</span>
                <span>TO {site.location.label.split(",")[0].toUpperCase()}</span>
              </div>
            </div>
            <div className="border-t border-dashed border-[#16213e]/25 px-3.5 pb-3.5 pt-3">
              <p className="flex items-baseline gap-2">
                <span className="font-mono text-[9px] tracking-[0.1em] text-[#16213e]/60">VISIT</span>
                <span className="text-[30px] font-semibold leading-none tracking-[-0.02em]">{visit.toLocaleString()}</span>
              </p>
              <dl className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.04em]">
                <dt className="text-[#16213e]/55">FROM</dt>
                <dd>{place()}</dd>
                <dt className="text-[#16213e]/55">AT</dt>
                <dd>
                  {when.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} ·{" "}
                  {when.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()}
                </dd>
              </dl>
              <p className="mt-2.5 font-serif text-[13px] italic text-[#16213e]/75">
                {visit > 1 ? `Back for visit ${visit}. Thanks.` : "First visit. Welcome."}
              </p>
            </div>
            {/* The light: a soft spot that follows the pointer. */}
            <m.div
              aria-hidden
              className="pointer-events-none absolute inset-0 mix-blend-soft-light"
              style={{ background: glare }}
            />
            {claimed && (
              <span
                aria-hidden
                className="absolute right-3 top-[100px] -rotate-12 rounded border-2 border-[#d6336c]/70 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#d6336c]/80"
              >
                CLAIMED
              </span>
            )}
          </m.div>
        </div>

        <dl className="hidden grid-cols-[auto_1fr] gap-x-3 gap-y-1 self-start justify-self-end font-mono text-[9.5px] tracking-[0.08em] text-white/45 md:grid">
          {(
            [
              ["rx", "RX", "0.0"],
              ["ry", "RY", "0.0"],
              ["x", "X", "—"],
              ["y", "Y", "—"],
              ["lit", "LIGHT", "off"],
            ] as const
          ).map(([k, label, init]) => (
            <div key={k} className="contents">
              <dt>{label}</dt>
              <dd ref={(el) => void (readout.current[k] = el)} className="tabular-nums text-white/70">
                {init}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mx-auto max-w-[860px] px-6 pb-10 text-center">
        <p className="mx-auto max-w-[340px] font-mono text-[10px] uppercase leading-[1.8] tracking-[0.12em] text-white/60">
          Thanks for reading this far. Here is a stub with your visit number on it. Claim it and it is yours to keep on this device.
        </p>
        <button
          type="button"
          onClick={claim}
          disabled={claimed}
          className="mt-5 inline-flex items-center gap-2 rounded-[10px] bg-white px-4 py-2 text-[13px] font-medium text-[#2d4fd8] shadow-[0_6px_16px_-6px_rgba(5,15,60,0.6)] transition-transform duration-150 ease-out hover:-translate-y-px active:scale-[0.97] disabled:cursor-default disabled:opacity-80 disabled:hover:translate-y-0"
        >
          {claimed ? "Claimed" : "Claim stub"}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4 w-4">
            {claimed ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8ZM14 6v12" strokeDasharray="0" />}
          </svg>
        </button>
      </div>
    </LazyMotion>
  );
}
