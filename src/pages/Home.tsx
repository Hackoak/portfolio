import type { ReactNode } from "react";
import { site, type SectionName } from "../site.config";
import { sectionHasContent } from "../content";
import { Hero } from "../components/Hero";
import { Work } from "../components/Work";
import { Projects } from "../components/Projects";
import { Experience } from "../components/Experience";
import { Skills } from "../components/Skills";
import { Education, Awards } from "../components/Background";
import { MyLife } from "../components/MyLife";
import { Watching } from "../components/Watching";
import { Socials } from "../components/Socials";
import { Footer } from "../components/Footer";

/** The home page sections, keyed by the names `site.sections` orders them with. */
const SECTIONS: Record<SectionName, ReactNode> = {
  work: <Work />,
  projects: <Projects />,
  experience: <Experience />,
  skills: <Skills />,
  education: <Education />,
  awards: <Awards />,
  life: <MyLife />,
  watching: <Watching />,
  socials: <Socials />,
};

export function Home() {
  const shown = site.sections.filter((name) => sectionHasContent[name]);

  return (
    <>
    <main
      id="main"
      className="shell grid grid-cols-[minmax(0,1fr)] gap-14 pb-10 pt-20 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-20"
    >
      <Hero />
      <div className="min-w-0">
        {shown.map((name) => (
          <div key={name} className="[&:first-child>section]:border-t-0 [&:first-child>section]:pt-0 [&:not(:first-child)>section]:border-t [&:not(:first-child)>section]:pt-10">
            {SECTIONS[name]}
          </div>
        ))}
      </div>
    </main>
    <Footer frame="shell" />
    </>
  );
}
