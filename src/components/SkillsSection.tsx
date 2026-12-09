import { Link } from "react-router-dom";
import { site } from "../site.config";
import { skillsShown, skillCount, skillsSummary } from "../content/skills";
import { SkillsList } from "./SkillsList";

const PER_GROUP = 3;

/** The first few skills on the home page, with a way through to all of them. */
export function SkillsSection() {
  if (!skillCount) return null;
  return (
    <section id="skills" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{site.headings.skills}</h2>
        <p className="reveal mb-6 text-[14px] leading-[1.65] text-gray-900">{skillsSummary}</p>
        <div className="reveal"><SkillsList groups={skillsShown} perGroup={PER_GROUP} /></div>
        {skillsShown.some((g) => g.items.length > PER_GROUP) && (
          <Link to="/skills" className="mt-5 inline-block text-[14px] text-gray-1000 transition-opacity duration-150 hover:opacity-60">
            See all {skillCount} <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </section>
  );
}
