import { createServer, defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { site, pageTitle } from "./src/site.config";

/**
 * Fills the placeholders in index.html from site.config.ts, so the tab title,
 * the search-result description, the mobile browser chrome colour and <html lang>
 * aren't a second place to remember to edit. Vite type-checks this import for us
 * — which is also why the config file has to stay free of browser-only imports.
 */
function htmlFromConfig(): Plugin {
  const values: Record<string, string> = {
    SITE_TITLE: pageTitle,
    SITE_DESCRIPTION: site.meta.description,
    SITE_THEME_COLOR: site.meta.themeColor,
    SITE_LANG: site.meta.lang,
  };

  return {
    name: "html-from-site-config",
    transformIndexHtml(html) {
      return html.replace(/%(SITE_[A-Z_]+)%/g, (_, key: string) => {
        const value = values[key];
        if (value === undefined) throw new Error(`index.html references unknown placeholder %${key}%`);
        // Escaped because these land inside attributes and element text; an
        // unescaped apostrophe or ampersand in a name or bio would break the tag.
        return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      });
    },
  };
}

const xml = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type FeedPost = { slug: string; title: string; dek?: string; date: string };
type FeedProject = { slug: string; title: string; body: string };

/** The feed as RSS 2.0: posts first, then each project, with links under `origin`. */
async function buildFeed(origin: string, load: (id: string) => Promise<Record<string, unknown>>): Promise<string> {
  const { posts } = (await load("/src/content/writing.ts")) as { posts: FeedPost[] };
  const { projects } = (await load("/src/content/projects.ts")) as { projects: FeedProject[] };
  const base = origin.replace(/\/+$/, "");
  const item = (title: string, link: string, description: string, date?: string) => {
    const t = date ? new Date(date) : null;
    return [
      "    <item>",
      `      <title>${xml(title)}</title>`,
      `      <link>${xml(link)}</link>`,
      `      <guid isPermaLink="true">${xml(link)}</guid>`,
      description ? `      <description>${xml(description)}</description>` : "",
      t && !Number.isNaN(+t) ? `      <pubDate>${t.toUTCString()}</pubDate>` : "",
      "    </item>",
    ]
      .filter(Boolean)
      .join("\n");
  };
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${xml(site.name)}</title>`,
    `    <link>${xml(base)}/</link>`,
    `    <description>${xml(site.meta.description)}</description>`,
    `    <language>${xml(site.meta.lang)}</language>`,
    `    <atom:link href="${xml(base)}/feed.xml" rel="self" type="application/rss+xml" />`,
    ...posts.map((p) => item(p.title, `${base}/writing/${p.slug}`, p.dek ?? "", p.date)),
    ...projects.map((p) => item(p.title, `${base}/projects/${p.slug}`, p.body)),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

/**
 * /feed.xml: an RSS feed of your posts and projects. While developing it is
 * served from whatever address you are browsing; the published build writes it
 * only when `site.url` is set (feed readers need full links), and links to it
 * from the page <head>.
 */
function rssFeed(): Plugin {
  return {
    name: "rss-feed",
    configureServer(server) {
      server.middlewares.use("/feed.xml", async (req, res) => {
        const host = (req as { headers?: Record<string, string | undefined> }).headers?.host;
        const origin = `http://${host ?? "localhost"}`;
        res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
        res.end(await buildFeed(origin, (id) => server.ssrLoadModule(id)));
      });
    },
    transformIndexHtml(html) {
      return site.url ? html.replace("</head>", `    <link rel="alternate" type="application/rss+xml" title="${xml(site.name)}" href="/feed.xml" />\n  </head>`) : html;
    },
    async generateBundle() {
      if (!site.url) {
        this.warn("No RSS feed written: set `url` in src/site.config.ts to your published address to get /feed.xml.");
        return;
      }
      // A throwaway server just to read the typed content files the same way the app does. Production mode keeps the dev-only drafts out.
      const server = await createServer({ configFile: false, mode: "production", appType: "custom", logLevel: "silent", server: { middlewareMode: true } });
      try {
        this.emitFile({ type: "asset", fileName: "feed.xml", source: await buildFeed(site.url, (id) => server.ssrLoadModule(id)) });
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig({
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  plugins: [react(), tailwindcss(), htmlFromConfig(), rssFeed()],
});
