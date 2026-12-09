// Long-form posts. Each post is typed data; the body is an array of blocks so
// the reader can render varied rhythm (lead paragraph, headings, pull-quotes,
// lists) without a full markdown pipeline. Inline **bold** / *emphasis* inside
// any `text` is handled by renderInline (see lib/markdown).

import { draftPosts } from "./drafts";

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
 * `blocks` is the body: a lead paragraph, headings, quotes and lists. Inline
 * **bold** and *emphasis* work inside any `text`.
 *
 * While this is empty, `npm run dev` shows a draft outline and the published
 * site has no Writing page at all.
 */
const published: Post[] = [];

export const posts: Post[] = published.length ? published : draftPosts;

export function postBySlug(slug?: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
