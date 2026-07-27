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
 * Everything below is placeholder. Ada Sinclair is not a real person — overwrite
 * the lot. The site ships filled in so you can see every section working before
 * you start replacing things.
 *
 * Anything you leave out disappears cleanly: no résumé means no résumé link, no
 * posts means no Writing folder / nav item / route, no `nowPlaying` means no
 * widget. Nothing 404s and nothing renders half-empty.
 *
 * ⚠️  Keep this file pure data — no imports, no JSX, no asset references.
 *     `vite.config.ts` reads it in Node to write the <title> and <meta> tags,
 *     so a browser-only import here would break the build.
 */

/* ── Types ───────────────────────────────────────────────────────────────────
   These exist so your editor autocompletes the options and flags typos before
   you ever load the page. You shouldn't need to change them. */

/** Sections of the home page, in the order they're allowed to appear. */
export type SectionName = "work" | "experience" | "life" | "watching" | "socials";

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
  headings: Record<"work" | "experience" | "life" | "socials", string>;
  life: { paragraphs: string[] } | null;
  nowPlaying: { alt: string; caption?: string } | null;
  pages: {
    experience: { title: string; dek?: string };
    writing: { title: string; dek?: string; folder: string };
    playground: { folder: string; empty?: string };
    snaps: { folder: string; empty?: string };
  };
};

/* ── Your site ───────────────────────────────────────────────────────────── */

export const site: SiteConfig = {
  /** Shown as the <h1> on the home page. */
  name: "Ada Sinclair",
  /** The line under your name. */
  role: "Design Engineer (Northwind Studio)",

  /** Browser tab + search results. `title` falls back to "name · role". */
  meta: {
    title: "Ada Sinclair · Design Engineer",
    description:
      "Design engineer working on interfaces, design systems, and the details that make software feel considered.",
    /** Tints browser UI on mobile. Usually your brand colour. */
    themeColor: "#1e3a8a",
    /** <html lang> — matters for screen readers and translation. */
    lang: "en",
  },

  /**
   * The intro paragraphs, in order. Add or remove freely — the hero renders
   * however many you give it. Two or three is the sweet spot: enough to say what
   * you do and what you care about, short enough that people actually read it.
   */
  bio: [
    "I design and build interfaces. Mostly that means design systems, component libraries, and the unglamorous work of making a product feel like one thing instead of forty screens that happen to share a logo.",
    "I started out in visual design and drifted into engineering because the interesting decisions kept turning out to be implementation decisions. These days I do both, which mainly means I have opinions about spacing and about bundle size.",
    "Outside work: long walks, secondhand bookshops, and an ongoing argument with a sourdough starter.",
  ],

  /* ── Where to find you ─────────────────────────────────────────────────── */

  /**
   * Your links, in the order they should appear — this one list feeds the nav
   * dock, the hero's Socials menu, and the "Where to Find Me?" section, so they
   * can't drift apart.
   */
  socials: [
    { kind: "github", label: "GitHub", handle: "@adasinclair", href: "https://github.com/adasinclair" },
    { kind: "linkedin", label: "LinkedIn", handle: "@adasinclair", href: "https://linkedin.com/in/adasinclair" },
    { kind: "email", label: "Email", handle: "ada@example.com", href: "mailto:ada@example.com" },
  ],

  /**
   * Path to a PDF in `public/`, or null to drop the résumé link from the hero
   * and the nav entirely.
   */
  resume: "/resume.pdf",

  /** The footer clock. Any IANA timezone; `abbr` is the label beside it. */
  location: {
    label: "Lisbon, Portugal",
    timeZone: "Europe/Lisbon",
    abbr: "WEST",
  },

  /**
   * The footer wordmark. It crossfades to `tagline` on hover — set `tagline` to
   * null for a mark that just sits there, or the whole thing to null for no
   * wordmark at all.
   */
  wordmark: {
    text: "Workshop '26",
    tagline: "A small place on the web",
  },

  /* ── The home page ─────────────────────────────────────────────────────── */

  /**
   * Which sections render, and in what order. Drop a name to remove it.
   * The hero and footer are always present.
   */
  sections: ["work", "experience", "life", "watching", "socials"],

  /** Section headings, so you can rename any of them without touching JSX. */
  headings: {
    work: "My Work",
    experience: "Experience",
    life: "My Life",
    socials: "Where to Find Me?",
  },

  /**
   * The "My Life" essay — the part that isn't a CV. Set to null to remove the
   * section; the divider above it goes with it.
   */
  life: {
    paragraphs: [
      "I grew up in a house full of half-finished projects. A radio with its back off on the kitchen table, a bicycle in three pieces in the hall. Nobody in my family finished anything quickly, but everything eventually worked, and I absorbed the idea that understanding a thing meant taking it apart first.",
      "I found design late and by accident, through a summer job laying out a community newsletter almost nobody read. It was the first time I noticed that where you put something changes whether people understand it. That felt like a much bigger idea than a newsletter.",
      "The engineering came after, out of frustration — I was tired of handing off work and watching the spacing drift. Learning to build it myself was less a career move than an act of quality control that got out of hand.",
    ],
  },

  /**
   * The wide image near the bottom of the home page — a now-playing widget, a
   * poster, whatever you like. Drop the file at `src/assets/widget.png` (or
   * .webp/.jpg) and describe it here. Set to null to remove the section; if the
   * file is missing it hides itself anyway.
   *
   * Write the `alt` as if describing it to someone who can't see it.
   */
  nowPlaying: {
    alt: "Now reading: a book on interface design, cover propped beside a track listing",
    caption: "Craft / Curiosity / Patience",
  },

  /* ── Sub-pages ─────────────────────────────────────────────────────────── */

  /**
   * Titles and standfirsts for the pages behind the folders. Each page only
   * appears if it has content — no posts means no Writing page, no nav icon and
   * no route.
   */
  pages: {
    experience: {
      title: "Experience",
      dek: "What I do, where I've done it, and the work that came out of it.",
    },
    writing: {
      title: "Writing",
      dek: "Occasional notes on design systems, interface craft, and working across the design–engineering seam.",
      /** Label on the home page folder. */
      folder: "Writing",
    },
    playground: {
      folder: "Playground",
      /** Shown when the gallery folder is empty. */
      empty: "Nothing here yet.",
    },
    snaps: {
      folder: "Snaps",
      empty: "No snaps yet.",
    },
  },
};

/** The <title>, with a sane default so `meta.title` is optional. */
export const pageTitle = site.meta.title ?? `${site.name} · ${site.role}`;
