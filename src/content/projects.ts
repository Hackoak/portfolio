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

export const projects: Project[] = [
  {
    slug: "armordef",
    kind: "Password manager",
    title: "ArmorDef",
    short: "ArmorDef",
    body: "A password manager that keeps every account in one place, with double AES encryption.",
    platforms: ["Android", "iOS", "Web"],
    tags: ["Flutter", "AES encryption"],
    tone: "bg-teal-700",
    icon: "lock",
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
  {
    slug: "ai-assistant",
    kind: "AI assistant",
    title: "AI Personal Assistant",
    short: "Assistant",
    body: "An assistant for daily needs, from scheduling to home automation, built in Python.",
    platforms: ["Python"],
    tags: ["AI", "Voice", "Face detection"],
    tone: "bg-indigo-700",
    icon: "spark",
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
];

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
