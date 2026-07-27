// Long-form posts. Each post is typed data; the body is an array of blocks so
// the reader can render varied rhythm (lead paragraph, headings, pull-quotes,
// lists) without a full markdown pipeline. Inline **bold** / *emphasis* inside
// any `text` is handled by renderInline (see lib/markdown).

export type Block =
  | { type: "lead"; text: string } // oversized opening paragraph
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

export type Post = {
  slug: string;
  index: string; // display number, e.g. "01"
  title: string;
  dek?: string; // one-line standfirst under the title
  date: string; // human label, e.g. "Jul 2026"
  readMinutes: number;
  tags: string[];
  coverName?: string; // filename in src/assets/writing/ — falls back to the constellation hero
  coverAspect?: string; // CSS aspect-ratio for the hero box, e.g. "16 / 7". Match the image to avoid cropping.
  blocks: Block[];
};

// Covers are auto-collected from src/assets/writing/. Drop an optimized
// <name>.webp there and reference it by filename in `coverName`; a missing file
// falls back to the navy constellation hero. Mirrors the Playground/Snaps glob.
const covers = import.meta.glob("../assets/writing/*.{webp,png,jpg,jpeg,avif}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export function coverUrl(name?: string): string | undefined {
  if (!name) return undefined;
  const hit = Object.entries(covers).find(([path]) => path.endsWith("/" + name));
  return hit?.[1];
}


/**
 * Your posts, newest first. `index` is the display number beside the title, and
 * `blocks` is the body: a lead paragraph, headings, quotes and lists, so a post
 * has some typographic rhythm instead of being a wall of <p>. Inline **bold**
 * and *emphasis* work inside any `text`.
 *
 * Delete this example and the Writing folder, its nav icon and its routes all
 * disappear on their own — nothing else to clean up.
 */
export const posts: Post[] = [
  {
    slug: "the-spacing-always-drifts",
    index: "01",
    title: "The Spacing Always Drifts",
    dek: "Why handoff fails, and what to do instead of complaining about it.",
    date: "Mar 2026",
    readMinutes: 4,
    tags: ["Design Systems", "Process"],
    coverName: "01-cover.webp",
    coverAspect: "1600 / 640",
    blocks: [
      {
        type: "lead",
        text: "Every designer who has worked with engineers has had this experience. You spend a week on a screen, you get the rhythm right, you hand it over — and what ships is almost the same. A gap that should be sixteen pixels is twelve. The line height is off. Nothing is wrong enough to file a bug about, and the whole thing is somehow worse.",
      },
      {
        type: "p",
        text: "The usual reading of this is that engineers don't care about detail. That's not it. The engineer implementing your screen made forty decisions you never specified, at a moment when asking you would have cost twenty minutes each. They picked something reasonable and moved on. Forty reasonable choices, and the design drifts.",
      },
      { type: "h2", text: "Handoff is the bug" },
      {
        type: "p",
        text: "The problem isn't the care taken on either side. It's the shape of the exchange: a static artefact describing an interactive thing, handed across a gap, at the exact moment when the number of unanswered questions is at its highest. No amount of redlining fixes a format that can't answer follow-up questions.",
      },
      {
        type: "quote",
        text: "A mockup is a claim about one state of a system that has hundreds.",
      },
      {
        type: "p",
        text: "Which is why the fix is never a better mockup. It's reducing how many of those forty decisions are open in the first place.",
      },
      { type: "h2", text: "What actually helps" },
      {
        type: "ul",
        items: [
          "**Tokens, not values.** If spacing comes from a scale, there is no twelve-versus-sixteen argument to have. The choice was made once, upstream, by both of you.",
          "**Design the states nobody asks about.** Empty, loading, error, too-long, too-many. These are where drift concentrates, because they're where the mockup was silent.",
          "**Review the branch, not the screenshot.** Real type rendering, real overflow, real focus order. You'll find things no static frame could have shown you.",
          "**Learn enough of the implementation to read it.** You don't need to write the component. You need to be able to tell whether it used the token.",
        ],
      },
      {
        type: "p",
        text: "None of this is a process change so much as a change in where the seam sits. Move the seam down into the token layer, and the surface where drift can happen gets dramatically smaller.",
      },
      { type: "h2", text: "The uncomfortable part" },
      {
        type: "p",
        text: "This asks more of designers than handoff does. It's genuinely easier to produce a beautiful frame and be disappointed later than to sit in a pull request arguing about a flex property. But the drift was never really about spacing. It was about a working arrangement that put the person with the most context furthest from the moment of decision.",
      },
      {
        type: "p",
        text: "Close that distance and the spacing takes care of itself.",
      },
    ],
  },
];

export function postBySlug(slug?: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
