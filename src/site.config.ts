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
export type SectionName = "work" | "projects" | "focus" | "experience" | "github" | "bookshelf" | "favorites" | "skills" | "oss" | "approach" | "personal" | "rotation" | "photos" | "stack" | "life" | "watching" | "contact" | "socials";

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
  /** The address the site is published at, like "https://example.com". The RSS feed needs it, because feed readers want full links; leave it null until you have one. */
  url: string | null;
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
    "work" | "focus" | "experience" | "github" | "bookshelf" | "favorites" | "skills" | "oss" | "approach" | "personal" | "rotation" | "photos" | "stack" | "projects" | "awards" | "education" | "life" | "contact" | "socials",
    string
  >;
  life: { paragraphs: string[] } | null;
  nowPlaying: {
    alt: string;
    title?: string;
    caption?: string;
    /** The TV's width in pixels, 320–900 (it still shrinks to fit small screens). */
    size?: number;
  } | null;
  /** A closing quote above the footer, over a slowly turning pixel Earth. Set to null to leave it out. */
  quote: { text: string; by: string } | null;
  /**
   * The Write to me typewriter's keys, as the phone keyboard offers them:
   * "cream" (light keys, dark letters) or "darkmatter" (dark keys, cream
   * letters). With matchDarkMode on, the keys turn dark whenever the site is in
   * dark mode, whichever theme is picked.
   *
   * numKey and dotKey show the 123 and . keys (off: the key is hidden and its place stays empty). keyBorder is
   * the thickness of each key's metal rim (1 to 8), pinWidth the width of the
   * steel bars and rods behind the keys (2 to 12), and keyRoundness the key
   * shape, from 1 (round, as on the phone) down to 0 (square).
   */
  typewriter: {
    theme: "cream" | "darkmatter";
    matchDarkMode: boolean;
    numKey: boolean;
    dotKey: boolean;
    keyBorder: number;
    pinWidth: number;
    keyRoundness: number;
  };
  /** The "Open to work" badge above your name, and the line about it under your bio. */
  openToWork: {
    /** Off hides both the badge and the line. */
    show: boolean;
    /** The badge's words, e.g. "Open to work" or "Available for select projects". */
    label: string;
    /** The line after your bio. {linkedin} and {mail} turn into links; leave it empty for the badge alone. */
    note: string;
    /** The status dot and its pulse, any CSS colour. */
    color: string;
  };
  /**
   * The ✎ writing prompts that stand in for missing content while you work
   * (and the sample visitor data in the footer). They only ever show on your
   * computer; off hides them there too. A setting switched off (null) is
   * always hidden, prompt and all.
   */
  drafts: boolean;
  /** The bar across the top of the home page: your initial, place, time, weather, links and the flight game button. */
  header: {
    /** Off hides the whole bar (and with it the flight game button). */
    show: boolean;
  };
  /** The blueprint sheet at the bottom of every page. */
  footer: {
    /** Off hides the whole footer. */
    show: boolean;
    /** The sheet's colour, any CSS colour; its buttons, tooltips and highlights follow it. */
    color: string;
    /** On: the footer takes the site's own light/dark colours (paper and ink) instead of `color`. */
    themeColors: boolean;
    /** "Say hello." with the note and résumé buttons. */
    sayHello: boolean;
    /** The world map of who has visited. */
    visitors: boolean;
    /** The visit ticket stub. */
    stub: boolean;
    /** The row with your name, place, email and social links. */
    meta: boolean;
    /** The strip of squares, one per year (also needs `strip` set). */
    lifeStrip: boolean;
    /** The drafting title block. */
    titleBlock: boolean;
    /** The closing "Rev." line. */
    revision: boolean;
  };
  /** Visual extras that can each be switched off; off restores the page as it was without them. */
  effects: {
    /** The dot-matrix banner above the intro, and the title card it changes to when a project or experience row is hovered. */
    topBanner: boolean;
    /** The small pixel bar that scans in beside a hovered project or experience row. The dotted underline is separate and always on. */
    pixelBar: boolean;
    /** The trailing arrow that replaces the system cursor with a mouse. Touch screens and reduced motion keep the normal cursor either way. */
    smoothCursor: boolean;
    /** The handwritten notes with hand-drawn arrows in the margins beside each home section (wide screens only). */
    handNotes: boolean;
    /** The "On rotation" record shelf on the home page. */
    onRotation: boolean;
    /** The small flight game that opens from a button in the page header. */
    game: boolean;
    /** "Write to me": a letter on a typewriter that opens your mail app with the message ready. */
    writeToMe: boolean;
  };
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
  name: "Hari Krishnan R",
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

  /* The About text. Markup: {{flutter|Flutter}} adds a logo, *bold ink*, ~struck~, [text](link). */
  bio: [
    "*Hi, നമസ്കാരം, नमस्ते*",
    "I'm a *Full Stack App Developer*. I love {{flutter|Flutter}}, *Backends, Real-time apps* and *AI engineering*. As well as holding an MCA from Bharathiar University, India. While building chat, payments and e-commerce apps at ILapz Technologies.",
    "I build apps and backends that don't break ~(most days)~, mostly in {{dart|Dart}}, {{nodedotjs|Node.js}}, {{nestjs|NestJS}}, {{socketdotio|Socket.io}} and {{mongodb|MongoDB}}, with {{firebase|Firebase}} behind the apps. For models, I use {{python|Python}}, {{tensorflow|TensorFlow}} and {{pytorch|PyTorch}}.",
    "Lately, I've been also focused on AI engineering, servers on AWS and {{linux|Linux}}, and shipping full releases to Google Play and the App Store, version after version.",
    "Off the clock, I watch <<films>> and listen to <<music>>.",
    "Besides, I love *Cyber security, IoT* and *Automation*, from AES encryption in ArmorDef to learning how systems get attacked so I can build ones that hold up.",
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
    {
      kind: "github",
      label: "GitHub",
      handle: "Hackoak",
      href: "https://github.com/Hackoak",
    }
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
  url: null,
  visits: { endpoint: null },
  strip: null,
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
  sections: ["approach", "work", "focus", "experience", "github", "oss", "projects", "personal", "bookshelf", "rotation", "photos", "favorites", "skills", "stack", "life", "watching", "contact", "socials"],

  /** Folders in the Work row; photo folders join once there are images. */
  workFolders: ["projects", "awards", "education", "playground", "writing", "snaps"],

  headings: {
    work: "Things I've Done",
    focus: "What I Do",
    experience: "Experience",
    stack: "Tools I Use",
    github: "GitHub",
    bookshelf: "Bookshelf",
    favorites: "Favorites",
    skills: "Skills",
    oss: "Open source",
    approach: "How I work",
    personal: "Off the clock",
    rotation: "On rotation",
    photos: "Photos",
    contact: "Contact",
    projects: "Projects",
    awards: "Awards",
    education: "Education",
    life: "My Life",
    socials: "Say Hello",
  },

  life: null,

  /** The TV in the intro: the image is src/assets/widget.png. */
  nowPlaying: { alt: "Steve Jobs, on a small retro TV", title: "My objective principle", caption: "“Make something wonderful and put it out there”", size: 450 },

  quote: { text: "the hottest new programming language is english", by: "andrej karpathy" },

  typewriter: { theme: "cream", matchDarkMode: false, numKey: true, dotKey: true, keyBorder: 2.6, pinWidth: 5, keyRoundness: 1 },

  openToWork: {
    show: true,
    label: "Open to work",
    note: "Open to work on app, backend or AI engineering roles. Connect on {linkedin} or drop a {mail}.",
    color: "#3fae6a",
  },

  drafts: true,

  header: { show: true },

  footer: {
    show: true,
    color: "#3451e5",
    themeColors: true,
    sayHello: false,
    visitors: false,
    stub: true,
    meta: true,
    lifeStrip: false,
    titleBlock: false,
    revision: false,
  },

  effects: {
    topBanner: false,
    pixelBar: false,
    smoothCursor: true,
    handNotes: true,
    onRotation: true,
    game: true,
    writeToMe: true,
  },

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
