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
    title: "Rules before screens.",
    body: "I write down every rule and edge case first, then build the flow around them.",
    link: { label: "ArmorDef", to: "/projects/armordef" },
  },
  {
    title: "Explain, don’t hide.",
    body: "When something can’t be done, the screen says why and offers a way forward.",
  },
  {
    title: "Backends that hold up.",
    body: "Real-time and encrypted features get tested against failure before they get polish.",
  },
  {
    title: "Prove it in code.",
    body: "Before it ships, people use a working build with real data, not a picture of it.",
    link: { label: "All projects", to: "/projects" },
  },
];
