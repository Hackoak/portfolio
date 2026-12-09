import { Link } from "react-router-dom";
import { site } from "../site.config";
import { skillsShown, skillsSummary } from "../content/skills";
import { SkillsList } from "../components/SkillsList";
import { Footer } from "../components/Footer";

/** Every skill, grouped. */
export function SkillsPage() {
  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="col">
          <Link to="/" className="reveal inline-flex items-center gap-1.5 text-[13px] text-muted transition-opacity duration-150 hover:opacity-60">
            <span aria-hidden>←</span> Home
          </Link>
          <h1 className="reveal mt-7 text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-gray-1000">{site.headings.skills}</h1>
          <p className="reveal mt-3 text-[14px] leading-[1.65] text-gray-900">{skillsSummary}</p>
          <div className="mt-8 flex flex-col gap-8">
            <SkillsList groups={skillsShown} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
