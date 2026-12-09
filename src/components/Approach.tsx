import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { approach, steps } from "../content/approach";
import "./approach.css";

const Draw = ({ i }: { i: number }) => {
  const frame = { className: "ap-vis", viewBox: "0 0 320 160", "aria-hidden": true } as const;
  if (i === 0)
    return (
      <svg {...frame}>
        <rect className="f" x="1" y="8" width="88" height="28" rx="6" /><path className="s" d="M13 22h56" />
        <rect className="f" x="1" y="46" width="88" height="28" rx="6" /><path className="s" d="M13 60h40" />
        <rect className="f" x="1" y="84" width="88" height="28" rx="6" /><path className="s" d="M13 98h48" />
        <path className="a" d="M96 60h26" /><path className="a" d="M116 54l6 6-6 6" />
        <path className="s" d="M150 36l24 24-24 24-24-24z" />
        <path className="a" d="M174 60h20M194 60v-26h26M194 60v26h26" />
        <rect className="af" x="222" y="22" width="40" height="24" rx="12" /><text className="on" x="242" y="38" textAnchor="middle">ok</text>
        <rect className="s" x="222" y="74" width="62" height="24" rx="6" /><path className="s" d="M232 86h42" />
        <text x="0" y="154">Rules</text><text className="ac" x="318" y="154" textAnchor="end">A flow</text>
      </svg>
    );
  if (i === 1)
    return (
      <svg {...frame}>
        <rect className="d" x="1" y="52" width="76" height="30" rx="15" /><path className="s" d="M26 67h26" />
        <path className="ad" d="M82 67h40" />
        <rect className="af" x="128" y="54" width="44" height="26" rx="13" /><text className="on" x="150" y="71" textAnchor="middle">why</text>
        <path className="ad" d="M176 67h40" />
        <rect className="s" x="222" y="32" width="96" height="70" rx="9" /><path className="a" d="M236 52h66M236 64h44" />
        <rect className="af" x="236" y="78" width="40" height="14" rx="7" />
        <text x="0" y="154">Blocked</text><text className="ac" x="318" y="154" textAnchor="end">A way forward</text>
      </svg>
    );
  if (i === 2)
    return (
      <svg {...frame}>
        <rect className="s" x="1" y="14" width="64" height="112" rx="12" /><path className="s" d="M13 38h40M13 50h26" />
        <path className="a" d="M72 70h38" /><path className="a" d="M104 64l6 6-6 6" />
        <rect className="f" x="118" y="30" width="84" height="22" rx="5" /><rect className="f" x="118" y="58" width="84" height="22" rx="5" /><rect className="f" x="118" y="86" width="84" height="22" rx="5" />
        <path className="s" d="M130 41h22M130 69h22M130 97h22" />
        <circle className="af" cx="188" cy="41" r="3" /><circle className="af" cx="188" cy="69" r="3" /><circle className="af" cx="188" cy="97" r="3" />
        <path className="a" d="M208 70h26" /><path className="a" d="M228 64l6 6-6 6" />
        <path className="s" d="M244 52c0-6 70-6 70 0v38c0 6-70 6-70 0z" /><path className="s" d="M244 52c0 6 70 6 70 0M244 71c0 6 70 6 70 0" />
        <text x="0" y="154">Client</text><text className="ac" x="318" y="154" textAnchor="end">Holds up</text>
      </svg>
    );
  return (
    <svg {...frame}>
      <rect className="d" x="1" y="14" width="86" height="96" rx="9" /><path className="d" d="M13 36h40M13 50h58M13 64h30" />
      <path className="a" d="M94 62h34" /><path className="a" d="M122 56l6 6-6 6" />
      <rect className="af" x="136" y="49" width="48" height="26" rx="13" /><text className="on" x="160" y="66" textAnchor="middle">&lt;/&gt;</text>
      <path className="a" d="M192 62h34" /><path className="a" d="M220 56l6 6-6 6" />
      <rect className="s" x="244" y="2" width="74" height="126" rx="14" /><path className="s" d="M258 26h46M258 38h30" />
      <rect className="f" x="258" y="54" width="46" height="34" rx="6" />
      <circle className="af" cx="290" cy="108" r="5" /><circle className="a" cx="290" cy="108" r="11" /><circle className="a" cx="290" cy="108" r="17" opacity=".45" />
      <text x="0" y="154">Build</text><text className="ac" x="318" y="154" textAnchor="end">Real taps</text>
    </svg>
  );
};

/**
 * How I work: a two-part heading over four short steps, each with a line
 * drawing that traces itself in the first time the grid scrolls into view.
 */
export function Approach() {
  const grid = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return el.classList.add("in");
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (el.classList.add("in"), io.disconnect()), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="approach" className="py-9" aria-labelledby="approach-h">
      <div className="col">
        <p className="ap-eyebrow">{approach.eyebrow}</p>
        <h2 id="approach-h" className="mb-5 mt-2 text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-gray-1000">
          {approach.heading} <span className="text-gray-600">{approach.soft}</span>
        </h2>
        <ol ref={grid} className="ap-grid reveal">
          {steps.map((s, i) => (
            <li key={s.title} className="ap-item">
              <Draw i={i} />
              <p className="ap-n">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="ap-t">{s.title}</h3>
              <p className="ap-p">{s.body}</p>
              {s.link && (
                <Link className="ap-link" to={s.link.to}>
                  {s.link.label} <span aria-hidden>→</span>
                </Link>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
