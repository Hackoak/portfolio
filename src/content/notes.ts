export type Note = {
  /** Which margin: left or right of the section. */
  side: "l" | "r";
  /** Distance from the top of the section, in px. */
  top: number;
  /** A few words, in your own voice. Lowercase reads best in handwriting. */
  text: string;
};

/**
 * The handwritten notes in the margins, one per section at most. Delete a line
 * to drop that note; they only appear on wide screens, where there is a margin.
 */
/** Keyed by section name (the names in `site.sections`). */
export const notes: Partial<Record<string, Note>> = {
  projects: { side: "r", top: 120, text: "built, shipped, maintained" },
  experience: { side: "l", top: 70, text: "where it got real" },
  github: { side: "r", top: 24, text: "small commits, most days" },
  favorites: { side: "l", top: 120, text: "worth your time" },
  skills: { side: "r", top: 110, text: "what i reach for" },
  oss: { side: "l", top: 120, text: "yes, they're all real" },
  approach: { side: "r", top: 60, text: "rules, then screens" },
  rotation: { side: "r", top: 50, text: "on repeat lately" },
  contact: { side: "l", top: 60, text: "i actually reply" },
};
