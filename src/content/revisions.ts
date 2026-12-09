/**
 * The revision table in the footer: newest first, the first row is the current
 * issue. Add a row (and its date) whenever you ship a visible change.
 */
export type Revision = { rev: string; date: string; note: string };

export const revisions: Revision[] = [
  { rev: "P6", date: "2026-12-09", note: "Footer redrawn: sprung stub, visitor map, strip" },
  { rev: "P5", date: "2026-12-09", note: "Blueprint header, name block, title block" },
  { rev: "P4", date: "2026-12-09", note: "What I Do, Tools I Use, longer About" },
  { rev: "P3", date: "2026-12-08", note: "Projects on a phone, case studies, search" },
  { rev: "P2", date: "2026-12-08", note: "Experience page, glass folders, dock" },
  { rev: "P1", date: "2026-12-08", note: "First issue: the template rewritten around my work" },
];
