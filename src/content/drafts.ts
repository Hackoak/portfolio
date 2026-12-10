import type { Post } from "./writing";
import { site } from "../site.config";
import type { Social } from "../site.config";

/**
 * Writing prompts for sections that are still waiting for your words.
 *
 * Each export is empty unless running `npm run dev`: the `import.meta.env.DEV`
 * test is written inline so the build deletes the text rather than hiding it.
 * Every string starts with ✎, so `grep -r "✎" dist` proves none of it shipped.
 * Adding real content replaces the prompt; nothing here needs deleting.
 */
export const draftPosts: Post[] = (import.meta.env.DEV && site.drafts)
  ? [
      {
        slug: "first-article",
        index: "01",
        title: "✎ Your first article",
        dek: "✎ One line on what a reader will take away.",
        date: "✎ Draft",
        readMinutes: 1,
        tags: ["✎ Draft"],
        blocks: [
          { type: "lead", text: "✎ Open with a real moment: a bug, a release, a decision that surprised you." },
          { type: "h2", text: "✎ What happened" },
          { type: "p", text: "✎ The situation and why it mattered." },
          { type: "h2", text: "✎ What you did" },
          { type: "p", text: "✎ The approach, and the option you turned down." },
          { type: "h2", text: "✎ What you would tell someone else" },
          { type: "p", text: "✎ One or two things worth remembering." },
        ],
      },
    ]
  : [];

export const draftLife: string[] = (import.meta.env.DEV && site.drafts)
  ? [
      "✎ How you got into building apps.",
      "✎ What you do when you are not working.",
      "✎ What you want to build or learn next.",
    ]
  : [];

export const draftNow: string = (import.meta.env.DEV && site.drafts)
  ? "✎ Now: one image (a book, a show, something you're building) and a short caption. Save it as src/assets/widget.png and fill in nowPlaying in site.config.ts."
  : "";

/**
 * Platforms to fill in. Each shows as a dashed placeholder on your computer; a
 * platform with no `href` is never a link, and none ship in the build. To go
 * live, add the real entry to `site.socials` in site.config.ts.
 */
export const draftSocials: Social[] = (import.meta.env.DEV && site.drafts)
  ? [
      { kind: "github", label: "GitHub", handle: "✎ username", href: "" },
      { kind: "linkedin", label: "LinkedIn", handle: "✎ profile", href: "" },
      { kind: "x", label: "X", handle: "✎ @handle", href: "" },
      { kind: "instagram", label: "Instagram", handle: "✎ @handle", href: "" },
      { kind: "youtube", label: "YouTube", handle: "✎ channel", href: "" },
      { kind: "kaggle", label: "Kaggle", handle: "✎ username", href: "" },
      { kind: "huggingface", label: "Hugging Face", handle: "✎ username", href: "" },
      { kind: "medium", label: "Medium", handle: "✎ @handle", href: "" },
      { kind: "stackoverflow", label: "Stack Overflow", handle: "✎ profile", href: "" },
    ]
  : [];

/** Tools to confirm, so the Tools I Use section reflects your real daily work. */
export const draftTools: string = (import.meta.env.DEV && site.drafts)
  ? "✎ Add the backend and AI tools you actually use (databases, queues, Docker, ML libraries, cloud services) to src/content/stack.ts."
  : "";
