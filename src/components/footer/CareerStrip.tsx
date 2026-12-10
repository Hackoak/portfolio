import { experiences } from "../../content/experience";

const monthIndex = (label: string): number | null => {
  const d = new Date(`1 ${label}`);
  return Number.isNaN(d.getTime()) ? null : d.getFullYear() * 12 + d.getMonth();
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const name = (i: number) => `${MONTHS[i % 12]} ${Math.floor(i / 12)}`;

/**
 * One square for every month since the first role. Filled squares are months
 * worked, the ringed circles are the months a new role began, the larger square
 * is this month, and the hollow ones are the year ahead. It is built from the
 * dates in content/experience.ts, so adding a job redraws it.
 */
export function CareerStrip() {
  const starts = experiences.map((e) => monthIndex(e.dates.from)).filter((n): n is number => n !== null);
  if (!starts.length) return null;

  const first = Math.min(...starts);
  const now = new Date().getFullYear() * 12 + new Date().getMonth();
  const ahead = 12;
  const cells = Array.from({ length: now - first + 1 + ahead }, (_, i) => first + i);
  const worked = now - first + 1;

  return (
    <div className="mx-auto max-w-[860px] px-6">
      <p className="mb-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[rgb(var(--ink)/.55)]">
        Fig 0.5 · {worked} months on the job since {name(first)}. One square is one month.
      </p>
      <ul className="flex flex-wrap gap-[7px]" aria-label={`${worked} months of work since ${name(first)}`}>
        {cells.map((m) => {
          const isNow = m === now;
          const isStart = starts.includes(m);
          const future = m > now;
          const label = `${name(m)}${isStart ? ", a new role began" : ""}${isNow ? ", this month" : ""}`;
          return (
            <li
              key={m}
              title={label}
              className={[
                "block shrink-0 transition-transform duration-150 ease-out hover:scale-150",
                isStart ? "h-[9px] w-[9px] rounded-full bg-white" : isNow ? "h-[10px] w-[10px] bg-white ring-2 ring-white/40" : "h-[8px] w-[8px]",
                !isStart && !isNow ? (future ? "border border-white/35" : "bg-white/85") : "",
              ].join(" ")}
            >
              <span className="sr-only">{label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
