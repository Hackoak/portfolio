import type { SkillGroup } from "../content/skills";
import "./skills.css";

const Doc = () => (
  <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M213.66,66.34l-40-40A8,8,0,0,0,168,24H88A16,16,0,0,0,72,40V56H56A16,16,0,0,0,40,72V216a16,16,0,0,0,16,16H168a16,16,0,0,0,16-16V200h16a16,16,0,0,0,16-16V72A8,8,0,0,0,213.66,66.34ZM136,192H88a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Zm0-32H88a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Zm64,24H184V104a8,8,0,0,0-2.34-5.66l-40-40A8,8,0,0,0,136,56H88V40h76.69L200,75.31Z" />
  </svg>
);
const Out = () => (
  <svg className="go" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M204,64V168a12,12,0,0,1-24,0V93L72.49,200.49a12,12,0,0,1-17-17L163,76H88a12,12,0,0,1,0-24H192A12,12,0,0,1,204,64Z" />
  </svg>
);

/** Titled lists of skills: a dotted rule after the title, then a document icon, /name and a line. */
export function SkillsList({ groups, limit }: { groups: SkillGroup[]; limit?: number }) {
  let left = limit ?? Infinity;
  return (
    <>
      {groups.map((g, gi) => {
        const items = g.items.slice(0, Math.max(0, left));
        left -= items.length;
        if (!items.length) return null;
        return (
          <div key={g.title} className="skillgroup" style={{ ["--i" as string]: gi }}>
            <div className="skillhead"><span>{g.title}</span><i /></div>
            <div className="skillrows">
              {items.map((s) => {
                const inner = (
                  <>
                    <Doc />
                    <div><b>/{s.name}</b><small>{s.note}</small></div>
                    {s.url && <Out />}
                  </>
                );
                return s.url ? (
                  <a key={s.name} href={s.url} target="_blank" rel="noreferrer noopener" className="skillrow">{inner}</a>
                ) : (
                  <div key={s.name} className="skillrow">{inner}</div>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
