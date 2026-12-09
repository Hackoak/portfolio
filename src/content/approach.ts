export type Step = {
  title: string;
  body: string;
  /** Optional link to the work that shows it. Internal paths only. */
  link?: { label: string; to: string };
};

/** The heading, in two weights: the second part reads softer. */
export const approach = {
  eyebrow: "How I work",
  heading: "Rules first.",
  soft: "The screens follow.",
};

/**
 * Four steps, each drawn by the matching picture in components/Approach.tsx
 * (so keep it to four, in this order). Edit the words freely.
 */
export const steps: Step[] = [
  {
    title: "List the rules first.",
    body: "Every case and exception is written down before anything is drawn or coded, so the flow has something solid to follow.",
    link: { label: "ArmorDef", to: "/projects/armordef" },
  },
  {
    title: "Say why, not just no.",
    body: "If an action isn’t allowed, the screen explains the reason and points to what to do next.",
  },
  {
    title: "Build the backend to fail well.",
    body: "I test the awkward cases first: bad connections, repeated taps, half-finished requests.",
  },
  {
    title: "Ship something you can tap.",
    body: "A working build with real data goes into people’s hands early, long before launch.",
    link: { label: "All projects", to: "/projects" },
  },
];
