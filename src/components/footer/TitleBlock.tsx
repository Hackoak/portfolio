import { Link } from "react-router-dom";
import { site } from "../../site.config";
import { revisions } from "../../content/revisions";
import { has } from "../../content";

const fmt = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/**
 * The drawing's title block and revision table: what this is, who drew it,
 * which issue it is, and what changed in each one. The first row is current.
 */
export function TitleBlock() {
  const current = revisions[0];
  return (
    <div className="titleblock">
      <table className="revs" aria-label="Revisions">
        <thead>
          <tr><th>Rev</th><th>Description</th></tr>
        </thead>
        <tbody>
          {revisions.map((r) => (
            <tr key={r.rev} className={r === current ? "now" : undefined}>
              <td>{r.rev}</td>
              <td>{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="tblock">
        <div className="wide"><dt>Project</dt><dd>{site.domain ?? site.name} · a drafting sheet</dd></div>
        <div><dt>Drawn by</dt><dd>{site.name}</dd></div>
        <div><dt>Checked by</dt><dd>whoever reads this far</dd></div>
        <div><dt>Scale</dt><dd>1:1</dd></div>
        <div><dt>Drawn on</dt><dd>{fmt(current.date)}</dd></div>
        <div><dt>Issue</dt><dd>{current.rev}</dd></div>
        <div>
          <dt>Drawn to</dt>
          <dd>{has.experience ? <Link to="/experience">Experience</Link> : "Home"}</dd>
        </div>
        {(has.projects || (has.resume && site.resume)) && (
          <div className="wide">
            <dt>Sheets</dt>
            <dd>
              {has.projects && <Link to="/projects">Projects</Link>}
              {has.projects && has.resume && site.resume && " · "}
              {has.resume && site.resume && <a href={site.resume} target="_blank" rel="noopener">Résumé, PDF</a>}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
