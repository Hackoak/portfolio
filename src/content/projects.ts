import type { Block } from "./writing";
import { site } from "../site.config";

export type Project = {
  slug: string;
  title: string;
  /** Short name under the app icon. */
  short: string;
  /** The year, or a range like "2022–24". Leave out until you know it; a dash shows meanwhile. */
  year?: string;
  /** What kind of thing it is, shown in the Type column. */
  kind: string;
  /** One line that says what it is for. */
  body: string;
  platforms: string[];
  tags: string[];
  /** Flat Tailwind background for the icon and the screen placeholder. */
  tone: string;
  icon: "lock" | "spark";
  /** Store, repo or live links. Leave out until there is a real one. */
  links?: { label: string; href: string }[];
  blocks: Block[];
  /** Sections still to be written. Present only in `npm run dev`. */
  draft: Block[];
};

/**
 * Writing prompts for the parts of a case study only you can fill in. The
 * `import.meta.env.DEV` test means they are compiled out of the published site,
 * so an unfinished page can never ship them. Move a section into `blocks` once
 * it is written.
 */
const prompts = (items: [string, string][]): Block[] =>
  items.flatMap(([heading, text]): Block[] => [
    { type: "h2", text: `✎ ${heading}` },
    { type: "p", text: `✎ ${text}` },
  ]);

/**
 * Case-study bodies, keyed by slug. The listings themselves (title, kind,
 * tone…) live in `site.projectListings` so they can be added/removed in
 * /editor; a listing with no entry here gets a one-section body generated
 * from its `body` line below.
 */
const caseStudies: Record<string, { blocks: Block[]; draft: Block[] }> = {
  armordef: {
    blocks: [
      { type: "h2", text: "What it does" },
      {
        type: "ul",
        items: [
          "Stores social and account passwords in one place.",
          "Protects them with **double AES encryption**.",
          "Runs on Android, iOS and the web.",
        ],
      },
    ],
    draft: (import.meta.env.DEV && site.drafts)
      ? prompts([
          ["The problem", "What was painful about managing passwords before you built this, and who felt it?"],
          ["The hard part", "How keys are derived and stored, and the trade-off you had to make."],
          ["Outcome", "Where it is available now, and anything you can measure."],
        ])
      : [],
  },
  "ai-assistant": {
    blocks: [
      { type: "h2", text: "What it does" },
      {
        type: "ul",
        items: ["Scheduling and reminders.", "Home automation.", "Weather.", "Face detection.", "Voice conversation."],
      },
    ],
    draft: (import.meta.env.DEV && site.drafts)
      ? prompts([
          ["The problem", "Which daily chore made you start building it?"],
          ["How it works", "The path from a spoken request to an action, and the libraries involved."],
          ["Outcome", "How you use it today, and what you would change."],
        ])
      : [],
  },
};

/** Every project listing the site shows — add/remove them in /editor → Listings (`site.projectListings`). */
export const allProjects: Project[] = site.projectListings.map((listing) => {
  const study = caseStudies[listing.slug];
  return {
    ...listing,
    blocks: study?.blocks ?? [
      { type: "h2", text: "What it does" },
      { type: "p", text: listing.body },
    ],
    draft: study?.draft ?? [],
  };
});

/** The projects the site shows — the same list `allProjects` exposes to the editor. */
export const projects: Project[] = allProjects;

const shots = import.meta.glob("../assets/projects/*/[0-9]*.{png,jpg,jpeg,webp,avif}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export function screenshots(slug: string): string[] {
  return Object.keys(shots)
    .filter((path) => path.includes(`/projects/${slug}/`))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((path) => shots[path]);
}
