import { site } from "../site.config";
export type Skill = {
  /** The slash-command name, without the leading slash (a file like llms.txt keeps its own name). */
  name: string;
  /** One short line on what it does. */
  note: string;
  /** Optional: where to read it. Rows without one are plain text. */
  url?: string;
};

export type SkillGroup = { title: string; items: Skill[] };

export const skillsSummary = "The agent skills I keep installed and reach for when building: design, motion, and a few that save time.";

/**
 * Groups of agent skills, in the order they're listed. A group with no items is
 * left out, and with none at all the Skills section and page disappear.
 * Skills you've written yourself go under "Created Skills", with a `url` to the
 * SKILL.md.
 */
export const skillGroups: SkillGroup[] = [
  {
    title: "Created Skills",
    items: (import.meta.env.DEV && site.drafts)
      ? [{ name: "your-skill", note: "✎ A skill you wrote: add it here with a url to its SKILL.md. Hidden when published until you do." }]
      : [],
  },
  {
    title: "Installed Skills",
    items: [
      { name: "animate", note: "Motion decisions, from curve to exit" },
      { name: "animate-expo", note: "Reanimated and gestures for Expo apps" },
      { name: "animation-performance", note: "Keep animation inside the frame budget" },
      { name: "break-ui", note: "Stress-test UI with worst-case data" },
      { name: "emil-design-eng", note: "Polished web interface patterns" },
      { name: "fix-layout-shift", note: "Find and fix every layout shift" },
      { name: "frontend-design", note: "Distinctive, production-grade UI" },
      { name: "last30days", note: "Research topics from the last 30 days" },
      { name: "mobile-native", note: "Make a web app feel native on a phone" },
      { name: "unslop", note: "Turn AI-looking UI into a designed one" },
    ],
  },
  {
    title: "For Agents",
    items: [{ name: "llms.txt", note: "A plain-text map of this site, at /llms.txt", url: "/llms.txt" }],
  },
];

export const skillsShown = skillGroups.filter((g) => g.items.length > 0);
export const skillCount = skillsShown.reduce((n, g) => n + g.items.length, 0);
