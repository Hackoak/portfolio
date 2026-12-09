import { Link } from "react-router-dom";
import { site } from "../site.config";
import { skillsShown, skillsSummary } from "../content/skills";
import { SkillsList } from "../components/SkillsList";
import { Footer } from "../components/Footer";

/**
 * Every skill, in two columns: the longest group on the right, the shorter
 * ones stacked on the left (the arrangement the source's page uses). On narrow
 * screens they stack.
 */
export function SkillsPage() {
  const biggest = skillsShown.reduce((a, g) => (g.items.length > a.items.length ? g : a), skillsShown[0]);
  const left = skillsShown.filter((g) => g !== biggest);
  const right = [biggest];
  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="mx-auto max-w-[768px] px-8">
          <Link to="/" className="reveal inline-flex items-center gap-1.5 text-[13px] text-muted transition-opacity duration-150 hover:opacity-60">
            <span aria-hidden>←</span> Home
          </Link>
          <h1 className="reveal mt-7 text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-gray-1000">{site.headings.skills}</h1>
          <p className="reveal mt-3 max-w-[520px] text-[14px] leading-[1.65] text-gray-900">{skillsSummary}</p>

          <div className="mt-10 grid items-start gap-x-16 gap-y-8 md:grid-cols-2">
            <div className="flex flex-col gap-8"><SkillsList groups={left} /></div>
            <div className="flex flex-col gap-8"><SkillsList groups={right} /></div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
