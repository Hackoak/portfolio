import { site } from "../../site.config";
import { revisions } from "../../content/revisions";
import { has } from "../../content";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/**
 * The drawing's title block and revision table, in the corner of the sheet:
 * what this is, who drew it, which issue it is, and what changed in each one.
 */
export function TitleBlock() {
  /** [label, value, span] — span 2 takes the full width of the block. */
  const rows: [string, React.ReactNode, 1 | 2][] = [
    ["Project", `${site.name} · portfolio`, 2],
    ["Drawn by", site.name, 2],
    ["Checked by", "Whoever reads this far", 2],
    ["Scale", "1:1", 1],
    ["Issue", revisions[0].rev, 1],
    ["Drawn on", fmt(__BUILD_DATE__), 1],
    [
      "Sheets",
      has.resume && site.resume ? (
        <a href={site.resume} target="_blank" rel="noopener" className="underline underline-offset-2">
          Résumé, PDF
        </a>
      ) : (
        "Home"
      ),
      1,
    ],
  ];

  return (
    <div className="mx-auto grid max-w-[860px] grid-cols-1 items-start gap-px px-6 md:grid-cols-[1fr_17rem]">
      <table className="w-full border border-white/35 text-left font-mono text-[10.5px] leading-[1.5] tracking-[0.03em] text-white/85">
        <thead>
          <tr className="text-[9px] uppercase tracking-[0.12em] text-white/50">
            <th className="w-16 px-3 py-2.5 font-normal">Rev</th>
            <th className="px-3 py-2.5 font-normal">Description</th>
          </tr>
        </thead>
        <tbody>
          {revisions.map((r, i) => (
            <tr key={r.rev} className={i === 0 ? "bg-white/10 text-white" : "text-white/55"}>
              <td className="border-t border-white/25 px-3 py-2">
                {r.rev}
                {i === 0 && <span aria-label="current issue"> ◆</span>}
              </td>
              <td className="border-t border-white/25 px-3 py-2">{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="grid grid-cols-2 border border-white/35 font-mono text-[10.5px] tracking-[0.03em] text-white/85 md:border-l-0">
        {rows.map(([k, v, span], i) => (
          <div
            key={k}
            className={`border-white/25 px-3 py-2 ${i > 0 ? "border-t" : ""} ${span === 2 ? "col-span-2" : ""} ${
              span === 1 && i % 2 === 0 ? "border-l" : ""
            }`}
          >
            <dt className="text-[9px] uppercase tracking-[0.12em] text-white/50">{k}</dt>
            <dd className="mt-0.5">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
