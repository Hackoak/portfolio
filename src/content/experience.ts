/** A thing I do, with the paragraph that says what doing it actually looks like. */
export type Capability = {
  /** Anchor id and table-of-contents target on /experience. */
  id: string;
  title: string;
  body: string;
};

export type CaseStudy = {
  title: string;
  body: string;
};

/**
 * Case studies come in groups so client work can run unlabelled (it's the
 * default) while internal tools get called out as internal.
 */
export type CaseStudyGroup = {
  /** Blank for the default group; set to head the group with its own heading. */
  label?: string;
  /**
   * Anchor id. Set it alongside a label to give the group its own row in the
   * table of contents, as a sibling of "Case studies" rather than beneath it.
   */
  id?: string;
  items: CaseStudy[];
};

export type Experience = {
  /** Anchor id on /experience; also the React key in the home list. */
  id: string;
  company: string;
  title: string;
  blurb: string;
  dates: { from: string; to: string };
  /** Inline markdown (**bold**, *em*) — see lib/markdown. */
  bullets: string[];
  /**
   * Whether the company gets its own section on /experience. Roles with
   * nothing to say beyond the blurb stay on the home list only.
   */
  detailed?: boolean;
  caseStudies?: CaseStudyGroup[];
};


/**
 * What you do, as a handful of named capabilities. Each `id` doubles as the
 * anchor on /experience and picks the line icon from components/CapabilityIcon.
 * Available icon ids: product · design · build · prototype ·
 * research-and-strategy · domains. An id with no icon simply renders without
 * one, so you can invent your own headings freely.
 */
export const capabilities: Capability[] = [
  {
    id: "design",
    title: "Design",
    body: "Interface design for web and mobile products, design systems, and the documentation that keeps them honest once more than one person is using them. I work in Figma but I'd rather review a branch than a mockup — most of the decisions that matter only surface once something is real.",
  },
  {
    id: "build",
    title: "Build",
    body: "Front-end engineering, mostly React and TypeScript with an unreasonable interest in CSS. I own components end to end, from the token layer up, and I care about the parts nobody demos: focus order, reduced-motion behaviour, what happens on a slow connection.",
  },
  {
    id: "product",
    title: "Product",
    body: "Scoping, writing things down, and turning a vague ambition into a sequence someone can actually ship. I'm the person who asks what we're cutting, and asks it early enough that the answer is still cheap.",
  },
];

/**
 * Your roles, newest first. Only roles with `detailed: true` get their own
 * section on /experience — the rest stay on the home page list, which is the
 * right home for a job that needs one line rather than a page.
 */
export const experiences: Experience[] = [
  {
    id: "northwind",
    company: "Northwind Studio",
    title: "Design Engineer",
    blurb: "A product studio building tools for small teams.",
    dates: { from: "Mar 2024", to: "Present" },
    detailed: true,
    bullets: [
      "Own the design system used across **four products**, from the token layer through to the component library and its documentation.",
      "Rebuilt the onboarding flow, cutting time-to-first-value from **eleven minutes to under three** and halving drop-off at the account step.",
      "Introduced visual regression testing, which caught **40+ unintended changes** in its first quarter and ended the weekly argument about whether something had moved.",
      "Run the accessibility review for every release. The product went from a pile of known issues to WCAG 2.2 AA with no open blockers.",
    ],
    caseStudies: [
      {
        items: [
          {
            title: "One design system, four products",
            body: "Four products had drifted into four visual languages, each with its own button. I built a shared token layer and a component library on top of it, then migrated the products one surface at a time rather than in a big-bang rewrite. Six months in, a change to a token lands everywhere in an afternoon instead of a sprint.",
          },
          {
            title: "Rebuilding onboarding around the first useful moment",
            body: "The old flow collected everything up front because that was convenient for us. We reordered it around the first moment the product does something useful, deferred every field that wasn't strictly required, and let people skip the rest. Time-to-first-value went from eleven minutes to under three.",
          },
        ],
      },
      {
        label: "Internal tools",
        id: "northwind-internal",
        items: [
          {
            title: "A component playground the whole team uses",
            body: "Designers couldn't see real components without asking an engineer to run the app. I built a browsable playground covering every state — loading, empty, error, overflowing, right-to-left — deployed on every branch. Design review moved from screenshots to links, and the states we used to forget stopped being forgotten.",
          },
        ],
      },
    ],
  },
  {
    id: "meridian",
    company: "Meridian Labs",
    title: "Product Designer",
    blurb: "Data tooling for research teams.",
    dates: { from: "Jun 2021", to: "Feb 2024" },
    bullets: [],
  },
  {
    id: "freelance",
    company: "Freelance",
    title: "Designer & Front-end Developer",
    blurb: "Sites and interfaces for studios, charities, and a few musicians.",
    dates: { from: "2019", to: "2021" },
    bullets: [],
  },
];
