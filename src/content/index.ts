import { site } from "../site.config";
import { widget } from "../lib/assets";
import { experiences, capabilities } from "./experience";
import { posts } from "./writing";
import { projects } from "./projects";
import { education, awards } from "./background";
import { stack } from "./stack";
import { draftLife, draftNow, draftSocials } from "./drafts";
import { playground, snaps } from "./galleries";
import { books } from "./books";
import { favorites } from "./favorites";
import { skillCount } from "./skills";
import { records } from "./records";
import { amaRows } from "./ama";

/**
 * What this site actually has to show.
 *
 * Every optional destination is gated on real content, and the nav, the routes,
 * and the home page folders all read these same flags — so a taker who has
 * photos but hasn't written anything gets no Writing folder, no dock icon, and
 * no `/writing` route, without deleting a line of code. One source of truth is
 * the point: three separate `posts.length > 0` checks would eventually disagree.
 */
/** Real links, then (on your computer only) placeholders for the platforms still to add. */
export const socials = [...site.socials, ...draftSocials.filter((d) => !site.socials.some((s) => s.kind === d.kind))];

/** GitHub username, from the github entry in `site.socials` (a link or an @handle). */
export const githubUser: string | null = (() => {
  const g = site.socials.find((x) => x.kind === "github");
  if (!g) return null;
  const fromLink = g.href.replace(/\/+$/, "").split("/").pop();
  const name = (fromLink || g.handle || "").replace(/^@/, "").trim();
  return name || null;
})();

export const has = {
  playground: playground.length > 0,
  snaps: snaps.length > 0,
  writing: posts.length > 0,
  projects: projects.length > 0,
  favorites: favorites.length > 0,
  skills: skillCount > 0,
  ama: amaRows.length > 0,
  /** /experience earns its page once there's something on it beyond the home list. */
  experience: capabilities.length > 0 || stack.length > 0 || experiences.some((e) => e.detailed),
  /** The home page list — a role with no detail page still belongs on it. */
  experienceList: experiences.length > 0,
  resume: Boolean(site.resume),
  /** The readable CV needs roles behind it; it exists even without the PDF. */
  resumePage: experiences.length > 0,
  /* null is "off": hidden, without the ✎ prompt */
  life: site.life !== null && (site.life.paragraphs.length > 0 || draftLife.length > 0),
  socials: socials.length > 0,
  /** The section needs both halves: something to describe, and the file itself. */
  watching: site.nowPlaying !== null && (Boolean(widget) || Boolean(draftNow)),
} as const;

/**
 * Whether each home page section has anything to render. The home page reads
 * these to decide where the dividers go — a rule above a section that turned out
 * to be empty would leave a hairline hanging over nothing.
 */
export const sectionHasContent = {
  work: site.showWorkSection && (has.projects || education.length > 0 || awards.length > 0 || has.playground || has.writing || has.snaps),
  projects: has.projects,
  favorites: has.favorites,
  skills: has.skills,
  oss: Boolean(githubUser),
  approach: true,
  personal: Boolean(githubUser),
  rotation: records.length > 0 && site.effects.onRotation,
  photos: snaps.length > 0,
  contact: site.socials.some((s) => s.kind === "email" && Boolean(s.href)),
  focus: capabilities.length > 0,
  experience: has.experienceList,
  github: Boolean(githubUser) || (import.meta.env.DEV && site.drafts),
  bookshelf: books.length > 0,
  stack: stack.length > 0,
  life: has.life,
  watching: has.watching,
  /* A social only shows when its handle is set in the editor (site.socials) —
     a placeholder with just a label (or a dev draft) doesn't earn the section a heading. */
  socials: site.socials.some((s) => Boolean(s.handle?.trim())),
} as const;

/** Route path → whether it should exist. Unlisted paths always exist. */
export const routeEnabled: Record<string, boolean> = {
  "/experience": has.experience,
  "/favorites": has.favorites,
  "/skills": has.skills,
  "/ama": has.ama,
  "/projects": has.projects,
  "/playground": has.playground,
  "/snaps": has.snaps,
  "/writing": has.writing,
  "/resume": has.resumePage,
};

export { education, awards, experiences, capabilities, posts, projects, stack, playground, snaps };

/** Whether the RSS feed exists: it needs the site's public URL to publish, and is always there while developing so you can see it. */
export const feedEnabled = Boolean(site.url) || import.meta.env.DEV;
