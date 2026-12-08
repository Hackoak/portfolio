/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE ONE FILE YOU HAVE TO EDIT
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Everything that makes this site *yours* — name, role, bio, links, which
 * sections exist and in what order — lives here. Longer content lives next
 * door in `src/content/` (roles, posts, tools); images go in `src/assets/`.
 * See README.md for the full map.
 *
 * Edit the values here and in src/content/ to change what the site says.
 */

/* ── Types ───────────────────────────────────────────────────────────────────
   These exist so your editor autocompletes the options and flags typos before
   you ever load the page. You shouldn't need to change them. */

/** Sections of the home page, in the order they're allowed to appear. */
export type SectionName =
  | "work"
  | "projects"
  | "experience"
  | "skills"
  | "education"
  | "awards"
  | "life"
  | "watching"
  | "socials";

/** The folders that can appear in the "Work" row, in the order they're listed. */
export type WorkFolderName =
  | "projects"
  | "experience"
  | "resume"
  | "playground"
  | "writing"
  | "snaps";

/**
 * Picks the icon from `src/lib/socialIcons.tsx`. Anything outside this list
 * still works — it just falls back to a generic link glyph.
 */
export type SocialKind =
  | "email"
  | "linkedin"
  | "x"
  | "github"
  | "instagram"
  | "dribbble"
  | "behance"
  | "substack"
  | "bluesky"
  | "youtube"
  | "figma"
  | "threads"
  | "mastodon"
  | "website";

export type Social = {
  kind: SocialKind | (string & {});
  /** Used for tooltips and aria-labels. */
  label: string;
  /** Display text in the "Where to Find Me?" list. Omit to show the label alone. */
  handle?: string;
  href: string;
};

export type SiteConfig = {
  name: string;
  role: string;
  meta: { title?: string; description: string; themeColor: string; lang: string };
  bio: string[];
  socials: Social[];
  resume: string | null;
  location: { label: string; timeZone: string; abbr: string };
  wordmark: { text: string; tagline: string | null } | null;
  sections: SectionName[];
  /** Which Work folders render, and in what order. */
  workFolders: WorkFolderName[];
  headings: Record<Exclude<SectionName, "watching">, string>;
  life: { paragraphs: string[] } | null;
  nowPlaying: { alt: string; caption?: string } | null;
  pages: {
    experience: { title: string; dek?: string };
    writing: { title: string; dek?: string; folder: string; href?: string };
    playground: { folder: string; empty?: string };
    snaps: { folder: string; empty?: string };
    /** The readable CV at /resume; the PDF download stays on `resume`. */
    resume: { title: string };
  };
};

/* ── Your site ───────────────────────────────────────────────────────────── */

export const site: SiteConfig = {
  /** Shown as the <h1> on the home page. */
  name: "Harikrishnan R",
  /** The line under your name. */
  role: "Full Stack App Developer",

  /** Browser tab + search results. `title` falls back to "name · role". */
  meta: {
    title: "Harikrishnan R · Full Stack App Developer",
    description:
      "Full stack app developer building Android, iOS and web apps with Flutter, Node.js and Firebase.",
    /** Tints browser UI on mobile. */
    themeColor: "#ffffff",
    /** <html lang> — matters for screen readers and translation. */
    lang: "en",
  },

  /* ── The intro ─────────────────────────────────────────────────────────── */

  bio: [
    "I build Android, iOS and web apps, along with the Node.js and NestJS backends behind them.",
    "I like owning a release end to end, from architecture to the Play Store and App Store.",
  ],

  /* ── Where to find you ─────────────────────────────────────────────────── */

  /** Add GitHub, LinkedIn and others here; every surface reads this one list. */
  socials: [
    {
      kind: "email",
      label: "Email",
      handle: "harikrishnanprofessions@gmail.com",
      href: "mailto:harikrishnanprofessions@gmail.com",
    },
  ],

  /** Path to a file in `public/`, or null to hide every résumé link. */
  resume: "/resume.pdf",

  /** The local clock. Any IANA timezone; `abbr` is the label beside it. */
  location: {
    label: "Trivandrum, India",
    timeZone: "Asia/Kolkata",
    abbr: "IST",
  },

  /** Footer brand line; hovering it swaps in the tagline. */
  wordmark: {
    text: "Hari '26",
    tagline: "Welcome to my space on the web.",
  },

  /* ── The home page ─────────────────────────────────────────────────────── */

  /**
   * Which sections render in the right-hand column, and in what order.
   * "work" is the folder row; photo folders join it once there are images.
   */
  sections: ["work", "projects", "experience", "skills", "education", "awards", "socials"],

  workFolders: ["projects", "experience", "resume", "playground", "writing", "snaps"],

  headings: {
    work: "Explore",
    projects: "Projects",
    experience: "Experience",
    skills: "Toolbox",
    education: "Education",
    awards: "Awards",
    life: "Life",
    socials: "Get in touch",
  },

  life: null,

  nowPlaying: null,

  /* ── Sub-pages ─────────────────────────────────────────────────────────── */

  pages: {
    experience: {
      title: "Experience",
      dek: "Apps, backends and releases since 2020.",
    },
    writing: { title: "Writing", folder: "Writing" },
    playground: { folder: "Playground", empty: "Nothing here yet." },
    snaps: { folder: "Snaps", empty: "No snaps yet." },
    resume: { title: "Résumé" },
  },
};

/** The <title>, with a sane default so `meta.title` is optional. */
export const pageTitle = site.meta.title ?? `${site.name} · ${site.role}`;
