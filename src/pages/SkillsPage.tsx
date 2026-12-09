import { useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../site.config";
import { skillsShown, skillsSummary } from "../content/skills";
import { SkillsList } from "../components/SkillsList";
import { Folder, cover } from "../components/Work";
import { Footer } from "../components/Footer";

/** Every skill: one folder per group, and the open folder's skills listed beneath. */
export function SkillsPage() {
  const [open, setOpen] = useState(0);
  const group = skillsShown[Math.min(open, skillsShown.length - 1)];
  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="col">
          <Link to="/" className="reveal inline-flex items-center gap-1.5 text-[13px] text-muted transition-opacity duration-150 hover:opacity-60">
            <span aria-hidden>←</span> Home
          </Link>
          <h1 className="reveal mt-7 text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-gray-1000">{site.headings.skills}</h1>
          <p className="reveal mt-3 text-[14px] leading-[1.65] text-gray-900">{skillsSummary}</p>

          <div className="reveal mt-10 grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(3, skillsShown.length)}, minmax(0, 1fr))` }}>
            {skillsShown.map((g, i) => (
              <Folder
                key={g.title}
                label={`${g.title} (${g.items.length})`}
                selected={i === open}
                onSelect={() => setOpen(i)}
                cards={g.items.slice(0, 4).map((s) => cover(s.name.includes(".") ? s.name : `/${s.name}`))}
              />
            ))}
          </div>

          <div className="mt-10" key={group.title}>
            <SkillsList groups={[group]} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
