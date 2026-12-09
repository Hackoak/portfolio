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
export type SectionName = "work" | "focus" | "experience" | "stack" | "life" | "watching" | "socials";

/** The folders that can appear in the "Work" row, in the order they're listed. */
export type WorkFolderName = "projects" | "awards" | "education" | "playground" | "writing" | "snaps";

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
  | "kaggle"
  | "huggingface"
  | "medium"
  | "stackoverflow"
  | "website";

export type Social = {
  kind: SocialKind | (string & {});
  /** Used for tooltips and aria-labels. */
  label: string;
  /** Display text in the "Where to Find Me?" list. Omit to show the label alone. */
  handle?: string;
  /** Leave empty for a dev-only placeholder (see content/drafts.ts). */
  href: string;
};

export type SiteConfig = {
  name: string;
  role: string;
  /** The short line under your name in the hero. */
  tagline: string;
  nameStrong: string;
  meta: { title?: string; description: string; themeColor: string; lang: string };
  bio: string[];
  socials: Social[];
  resume: string | null;
  location: { label: string; timeZone: string; abbr: string; lat: number; lon: number };
  /** Shown in the footer's title block and on the claimed stub. */
  domain: string | null;
  /**
   * The visitor counter behind the footer's stub and world map. Deploy
   * server/visit-worker.js and paste its URL here; leave null and the stub
   * counts this browser's own visits and the map stays hidden.
   */
  visits: { endpoint: string | null };
  /**
   * The strip of squares in the footer. With `born`, one square per year of
   * your life with `milestones` marked and typed out on hover; without it, one
   * square per month of working life, drawn from content/experience.ts.
   */
  strip: { born: string; years: number; milestones: { year: number; label: string }[] } | null;
  wordmark: { text: string; tagline: string | null } | null;
  sections: SectionName[];
  /** Which Work folders render, and in what order. */
  workFolders: WorkFolderName[];
  headings: Record<
    "work" | "focus" | "experience" | "stack" | "projects" | "awards" | "education" | "life" | "socials",
    string
  >;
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
  /** The short line under your name in the hero. */
  tagline: "A curious builder of apps, backends and models",
  /** The part of your name set in bold; the rest is set in grey. */
  nameStrong: "Hari",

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
    "I'm Hari, a full stack developer in Trivandrum. I build Android, iOS and web apps, mostly in Flutter, along with the Node.js and NestJS backends behind them.",
    "Since 2020 I've worked on chat, payments and e-commerce apps, real-time services with Socket.io, and Firebase. I like owning a release end to end: the architecture, the Play Store and App Store rollout, and the updates that follow.",
    "Beyond the apps, I work on the backend side (APIs, servers on AWS and Linux, MongoDB) and in AI engineering: Python with TensorFlow and PyTorch, building and training models, and turning data into something people can use.",
    "Security is a standing interest, from AES encryption in ArmorDef to learning how systems get attacked, so I can build ones that hold up.",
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
    /** Powers the coordinates tooltip and the weather reading. */
    lat: 8.5241,
    lon: 76.9366,
  },

  domain: null,
  visits: { endpoint: null },
  strip: null,
  // strip: { born: 2000 },

  /** Footer brand line; hovering it swaps in the tagline. */
  wordmark: {
    text: "Hari '26",
    tagline: "Apps, shipped end to end.",
  },

  /* ── The home page ─────────────────────────────────────────────────────── */

  /**
   * Which sections render, and in what order. Drop a name to remove it.
   * The hero and footer are always present.
   */
  sections: ["work", "focus", "experience", "stack", "life", "watching", "socials"],

  /** Folders in the Work row; photo folders join once there are images. */
  workFolders: ["projects", "awards", "education", "playground", "writing", "snaps"],

  headings: {
    work: "Things I've Done",
    focus: "What I Do",
    experience: "Experience",
    stack: "Tools I Use",
    projects: "Projects",
    awards: "Awards",
    education: "Education",
    life: "My Life",
    socials: "Say Hello",
  },

  life: null,

  nowPlaying: null,

  /* ── Sub-pages ─────────────────────────────────────────────────────────── */

  pages: {
    experience: {
      title: "Experience",
      dek: "What I do, where I've done it, and what came out of it.",
    },
    writing: { title: "Writing", folder: "Writing" },
    playground: { folder: "Playground", empty: "Nothing here yet." },
    snaps: { folder: "Snaps", empty: "No snaps yet." },
    resume: { title: "Résumé" },
  },
};

/** The <title>, with a sane default so `meta.title` is optional. */
export const pageTitle = site.meta.title ?? `${site.name} · ${site.role}`;
