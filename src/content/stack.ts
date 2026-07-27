import { stackIconPaths, type StackIconSlug } from "../lib/stackIcons";

/**
 * How a tool is marked. Most carry their official logo; the few with no mark in
 * simple-icons get a lettermark instead, which is honest about being a stand-in
 * rather than a logo drawn from memory.
 */
export type StackMark =
  /** A mark from the generated simple-icons set. */
  | { kind: "logo"; slug: StackIconSlug }
  /** A mark simple-icons doesn't carry — paste the official 24x24 path here. */
  | { kind: "path"; d: string }
  /** No official mark to hand, so a lettermark stands in honestly. */
  | { kind: "letters"; letters: string };

export type StackTool = {
  label: string;
  mark: StackMark;
};

// Exported, not local, so emptying the `stack` array below doesn't fail the
// build on an unused helper — the shortest valid version of this file is an
// empty list.
export const logo = (slug: StackIconSlug): StackMark => ({ kind: "logo", slug });
export const letters = (value: string): StackMark => ({ kind: "letters", letters: value });
export const path = (d: string): StackMark => ({ kind: "path", d });

/**
 * The tools you actually work in, in the order you'd list them.
 *
 * `logo(slug)` pulls a mark from the generated set in lib/stackIcons.ts — your
 * editor will autocomplete the available slugs, and adding more is a matter of
 * editing the list at the top of scripts/build-stack-icons.mjs and running
 * `npm run icons`.
 *
 * Some brands aren't in simple-icons at all. OpenAI is the notable one: its
 * brand terms don't permit the redistribution simple-icons relies on, so there's
 * no ChatGPT or Codex entry. For those, either paste the official path yourself
 * as `{ kind: "path", d: "…" }` — check the brand's guidelines first, it's their
 * trademark — or use `letters("GPT")` and let a lettermark stand in. A
 * lettermark is the honest option; a logo redrawn from memory isn't.
 */
export const stack: StackTool[] = [
  { label: "Figma", mark: logo("figma") },
  { label: "React", mark: logo("react") },
  { label: "Tailwind", mark: logo("tailwindcss") },
  { label: "Linear", mark: logo("linear") },
  { label: "Notion", mark: logo("notion") },
  { label: "Supabase", mark: logo("supabase") },
  { label: "Vercel", mark: logo("vercel") },
  // No mark in the set, so a lettermark stands in — see the note above.
  { label: "Ableton Live", mark: letters("AL") },
];

export { stackIconPaths };
