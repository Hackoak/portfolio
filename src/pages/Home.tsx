import { Fragment, type ReactNode } from "react";
import { site, type SectionName } from "../site.config";
import { sectionHasContent } from "../content";
import { SiteHeader } from "../components/SiteHeader";
import { Hero } from "../components/Hero";
import { Work } from "../components/Work";
import { Focus } from "../components/Focus";
import { Tools } from "../components/Tools";
import { GithubActivity } from "../components/GithubActivity";
import { ProjectsTable } from "../components/ProjectsTable";
import { FavoritesSection } from "../components/FavoritesSection";
import { SkillsSection } from "../components/SkillsSection";
import { PixelBanner } from "../components/PixelBanner";
import { HandNote } from "../components/HandNote";
import { OpenSource } from "../components/OpenSource";
import { Contact } from "../components/Contact";
import { Approach } from "../components/Approach";
import { OnRotation } from "../components/OnRotation";
import { PhotosSection } from "../components/PhotosSection";
import { PersonalProjects } from "../components/PersonalProjects";
import { QuoteGlobe } from "../components/QuoteGlobe";
import { notes } from "../content/notes";
import { Bookshelf } from "../components/Bookshelf";
import { Experience } from "../components/Experience";
import { MyLife } from "../components/MyLife";
import { Watching } from "../components/Watching";
import { Socials } from "../components/Socials";
import { Divider } from "../components/Divider";
import { Footer } from "../components/Footer";

/**
 * The home page sections, keyed by the names `site.sections` orders them with.
 *
 * `rule` is which sections earn a hairline above them. Work, Experience and Life
 * are the substantial blocks and get separated; Watching and Socials read as a
 * soft coda to Life, so they follow on without one. That's a typographic call
 * about rhythm rather than a preference, which is why it lives here and not in
 * the config — and it holds for whichever sections you keep.
 */
const SECTIONS: Record<SectionName, { node: ReactNode; rule: boolean; self?: boolean }> = {
  projects: { node: <ProjectsTable />, rule: true },
  favorites: { node: <FavoritesSection />, rule: true },
  skills: { node: <SkillsSection />, rule: true },
  /* Reads live data, so it draws its own rule and note, and only when there is something to show. */
  oss: { node: <OpenSource />, rule: false, self: true },
  approach: { node: <Approach />, rule: true },
  rotation: { node: <OnRotation />, rule: true },
  photos: { node: <PhotosSection />, rule: true },
  personal: { node: <PersonalProjects />, rule: false, self: true },
  work: { node: <Work />, rule: true },
  focus: { node: <Focus />, rule: true },
  experience: { node: <Experience />, rule: true },
  github: { node: <GithubActivity />, rule: true },
  bookshelf: { node: <Bookshelf />, rule: true },
  stack: { node: <Tools />, rule: true },
  life: { node: <MyLife />, rule: true },
  watching: { node: <Watching />, rule: false },
  contact: { node: <Contact />, rule: true },
  socials: { node: <Socials />, rule: false },
};

export function Home() {
  // Empty sections drop out before the dividers are placed, so a rule can never
  // end up hanging above nothing.
  const shown = site.sections.filter((name) => SECTIONS[name] && sectionHasContent[name]);

  return (
    <>
      <main id="main">
        {site.header.show && <SiteHeader />}
        <Hero />
        {shown.map((name) => (
          <Fragment key={name}>
            {SECTIONS[name].rule && <Divider />}
            {!SECTIONS[name].self && <HandNote note={notes[name]} />}
            {SECTIONS[name].node}
          </Fragment>
        ))}
      </main>
      {site.effects.topBanner && <PixelBanner dock />}
      <QuoteGlobe />
      <Footer />
    </>
  );
}
