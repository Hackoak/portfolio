import { Fragment, type ReactNode } from "react";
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
import { Divider } from "../components/Divider";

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
      <main id="main">
        <Hero />
        {/* Every section, the first included, gets a hairline above it. */}
        {shown.map((name) => (
          <Fragment key={name}>
            <Divider />
            {SECTIONS[name]}
          </Fragment>
        ))}
      </main>
      <Footer />
    </>
  );
}
