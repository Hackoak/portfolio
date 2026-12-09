/**
 * The revision table in the footer: newest first, the first row is the current
 * issue. Add a row (and bump the label) whenever you ship a visible change.
 */
export type Revision = { rev: string; note: string };

export const revisions: Revision[] = [
  { rev: "P5", note: "Blueprint header and footer, visit stub, career strip" },
  { rev: "P4", note: "What I Do, Tools I Use, longer About, social placeholders" },
  { rev: "P3", note: "Projects on a phone, case studies, search with ⌘K" },
  { rev: "P2", note: "Experience page, glass folders, bottom dock" },
  { rev: "P1", note: "First issue: the template rewritten around my work" },
];
