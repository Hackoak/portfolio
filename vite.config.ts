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

type Block = { type: string; text?: string; items?: string[]; cite?: string };
type FeedPost = { slug: string; title: string; dek?: string; date: string; tags: string[]; blocks: Block[] };
type FeedProject = { slug: string; title: string; kind: string; body: string; platforms: string[]; tags: string[]; links?: { label: string; href: string }[]; blocks: Block[] };
type FeedItem = { id: string; url: string; title: string; summary: string; html: string; date?: Date; tags: string[] };

/** Inline **bold** and *emphasis* from the content files, as HTML. */
const inline = (t: string) =>
  xml(t)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/~(.+?)~/g, "<s>$1</s>");

/** A body (an array of typed blocks) as HTML, so feed readers show the whole thing. */
function blocksToHtml(blocks: Block[]): string {
  return blocks
    .map((b) => {
      if (b.type === "ul" || b.type === "ol") return `<${b.type}>${(b.items ?? []).map((i) => `<li>${inline(i)}</li>`).join("")}</${b.type}>`;
      if (b.type === "h2") return `<h2>${inline(b.text ?? "")}</h2>`;
      if (b.type === "quote") return `<blockquote><p>${inline(b.text ?? "")}</p>${b.cite ? `<p>${inline(b.cite)}</p>` : ""}</blockquote>`;
      return `<p>${inline(b.text ?? "")}</p>`;
    })
    .join("\n");
}

/** Posts first (newest), then each project, as items that both feeds share. */
async function feedItems(base: string, load: (id: string) => Promise<Record<string, unknown>>): Promise<FeedItem[]> {
  const { posts } = (await load("/src/content/writing.ts")) as { posts: FeedPost[] };
  const { projects } = (await load("/src/content/projects.ts")) as { projects: FeedProject[] };
  const when = (label: string) => {
    const d = new Date(label);
    return Number.isNaN(+d) ? undefined : d;
  };
  return [
    ...posts.map((p) => ({
      id: `${base}/writing/${p.slug}`,
      url: `${base}/writing/${p.slug}`,
      title: p.title,
      summary: p.dek ?? "",
      html: blocksToHtml(p.blocks),
      date: when(p.date),
      tags: p.tags,
    })),
    ...projects.map((p) => ({
      id: `${base}/projects/${p.slug}`,
      url: `${base}/projects/${p.slug}`,
      title: p.title,
      summary: p.body,
      html: [
        `<p>${inline(p.body)}</p>`,
        `<p>${xml(p.kind)} · ${xml([...p.platforms, ...p.tags].join(" · "))}</p>`,
        blocksToHtml(p.blocks),
        p.links?.length ? `<p>${p.links.map((l) => `<a href="${xml(l.href)}">${xml(l.label)}</a>`).join(" · ")}</p>` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      tags: [p.kind, ...p.platforms, ...p.tags],
    })),
  ];
}

/** RSS 2.0 with the full body in each item, categories, and the channel's image and build date. */
function rssXml(base: string, items: FeedItem[]): string {
  const cdata = (v: string) => `<![CDATA[${v.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
  const newest = items.map((i) => i.date).filter((d): d is Date => Boolean(d)).sort((a, b) => +b - +a)[0];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "  <channel>",
    `    <title>${xml(site.name)}</title>`,
    `    <link>${xml(base)}/</link>`,
    `    <description>${xml(site.meta.description)}</description>`,
    `    <language>${xml(site.meta.lang)}</language>`,
    `    <lastBuildDate>${(newest ?? new Date()).toUTCString()}</lastBuildDate>`,
    "    <ttl>1440</ttl>",
    "    <generator>portfolio-template</generator>",
    "    <image>",
    `      <url>${xml(base)}/favicon-512.png</url>`,
    `      <title>${xml(site.name)}</title>`,
    `      <link>${xml(base)}/</link>`,
    "    </image>",
    `    <atom:link href="${xml(base)}/feed.xml" rel="self" type="application/rss+xml" />`,
    ...items.map((i) =>
      [
        "    <item>",
        `      <title>${xml(i.title)}</title>`,
        `      <link>${xml(i.url)}</link>`,
        `      <guid isPermaLink="true">${xml(i.id)}</guid>`,
        `      <dc:creator>${xml(site.name)}</dc:creator>`,
        i.summary ? `      <description>${xml(i.summary)}</description>` : "",
        i.html ? `      <content:encoded>${cdata(i.html)}</content:encoded>` : "",
        ...[...new Set(i.tags)].map((t) => `      <category>${xml(t)}</category>`),
        i.date ? `      <pubDate>${i.date.toUTCString()}</pubDate>` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n"),
    ),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

/** The same items as a JSON Feed 1.1, which many newer readers prefer. */
function jsonFeed(base: string, items: FeedItem[]): string {
  return JSON.stringify(
    {
      version: "https://jsonfeed.org/version/1.1",
      title: site.name,
      home_page_url: `${base}/`,
      feed_url: `${base}/feed.json`,
      description: site.meta.description,
      language: site.meta.lang,
      icon: `${base}/favicon-512.png`,
      authors: [{ name: site.name, url: `${base}/` }],
      items: items.map((i) => ({
        id: i.id,
        url: i.url,
        title: i.title,
        summary: i.summary,
        content_html: i.html,
        ...(i.date ? { date_published: i.date.toISOString() } : {}),
        tags: [...new Set(i.tags)],
      })),
    },
    null,
    2,
  );
}

async function buildFeeds(origin: string, load: (id: string) => Promise<Record<string, unknown>>) {
  const base = origin.replace(/\/+$/, "");
  const items = await feedItems(base, load);
  return { rss: rssXml(base, items), json: jsonFeed(base, items) };
}

/**
 * /feed.xml and /feed.json: RSS and JSON feeds of your posts and projects, each with its full text. While developing it is
 * served from whatever address you are browsing; the published build writes it
 * only when `site.url` is set (feed readers need full links), and links to it
 * from the page <head>.
 */
function rssFeed(): Plugin {
  return {
    name: "rss-feed",
    configureServer(server) {
      for (const [path, kind, type] of [["/feed.xml", "rss", "application/rss+xml"], ["/feed.json", "json", "application/feed+json"]] as const) {
        server.middlewares.use(path, async (req, res) => {
          const host = (req as { headers?: Record<string, string | undefined> }).headers?.host;
          res.setHeader("Content-Type", `${type}; charset=utf-8`);
          res.end((await buildFeeds(`http://${host ?? "localhost"}`, (id) => server.ssrLoadModule(id)))[kind]);
        });
      }
    },
    transformIndexHtml(html) {
      return site.url
        ? html.replace(
            "</head>",
            `    <link rel="alternate" type="application/rss+xml" title="${xml(site.name)}" href="/feed.xml" />\n    <link rel="alternate" type="application/feed+json" title="${xml(site.name)}" href="/feed.json" />\n  </head>`,
          )
        : html;
    },
    async generateBundle() {
      if (!site.url) {
        this.warn("No RSS feed written: set `url` in src/site.config.ts to your published address to get /feed.xml.");
        return;
      }
      // A throwaway server just to read the typed content files the same way the app does. Production mode keeps the dev-only drafts out.
      const server = await createServer({ configFile: false, mode: "production", appType: "custom", logLevel: "silent", server: { middlewareMode: true } });
      try {
        const feeds = await buildFeeds(site.url, (id) => server.ssrLoadModule(id));
        this.emitFile({ type: "asset", fileName: "feed.xml", source: feeds.rss });
        this.emitFile({ type: "asset", fileName: "feed.json", source: feeds.json });
      } finally {
        await server.close();
      }
    },
  };
}

/**
 * The /editor page's write-back, while developing only: POST /__editor with
 * { path, value } and the matching value in src/site.config.ts is rewritten in
 * place (so the file stays the source of truth), then Vite reloads the page.
 * Only the known switches can be changed, and only to values of the right kind.
 */
function siteEditor(): Plugin {
  const set = (whole: string, path: string, value: unknown): string | null => {
    const [group, key] = path.split(".");
    // Only ever touch the values, never the type declarations above them.
    const at = whole.indexOf("export const site");
    if (at < 0) return null;
    const head = whole.slice(0, at);
    const text = whole.slice(at);
    const out = (next: string | null) => (next === null ? null : head + next);
    if (group === "effects" && typeof value === "boolean" && /^[a-zA-Z]+$/.test(key)) {
      const start = text.indexOf("\n  effects: {\n");
      const end = text.indexOf("\n  },", start);
      if (start < 0 || end < 0) return null;
      const block = text.slice(start, end);
      const re = new RegExp(`(\\n    ${key}: )(true|false)(,)`);
      if (!re.test(block)) return null;
      return out(text.slice(0, start) + block.replace(re, `$1${value}$3`) + text.slice(end));
    }
    if (group === "typewriter") {
      const rules: Record<string, (v: unknown) => string | null> = {
        theme: (v) => (v === "cream" || v === "darkmatter" ? `"${v}"` : null),
        matchDarkMode: (v) => (typeof v === "boolean" ? String(v) : null),
        numKey: (v) => (typeof v === "boolean" ? String(v) : null),
        dotKey: (v) => (typeof v === "boolean" ? String(v) : null),
        keyBorder: (v) => (typeof v === "number" && v >= 1 && v <= 8 ? String(Math.round(v * 10) / 10) : null),
        pinWidth: (v) => (typeof v === "number" && v >= 2 && v <= 12 ? String(Math.round(v * 10) / 10) : null),
        keyRoundness: (v) => (typeof v === "number" && v >= 0 && v <= 1 ? String(Math.round(v * 100) / 100) : null),
      };
      const lit = rules[key]?.(value);
      if (!lit) return null;
      const lineAt = text.indexOf("\n  typewriter: {");
      const lineEnd = text.indexOf("\n", lineAt + 1);
      if (lineAt < 0 || lineEnd < 0) return null;
      const line = text.slice(lineAt, lineEnd);
      const re = new RegExp(`(\\b${key}: )([^,}\\s]+)`);
      if (!re.test(line)) return null;
      return out(text.slice(0, lineAt) + line.replace(re, `$1${lit}`) + text.slice(lineEnd));
    }
    return null;
  };
  return {
    name: "site-editor",
    apply: "serve",
    async configureServer(server) {
      // Node's fs, loaded untyped: this project has no Node type definitions, and only the dev server runs this.
      const fsName = "node:fs";
      const fs: { readFileSync(p: string, e: string): string; writeFileSync(p: string, d: string): void } = await import(/* @vite-ignore */ fsName);
      const file = `${server.config.root}/src/site.config.ts`;
      server.middlewares.use("/__editor", (req, res) => {
        const r = req as unknown as { method?: string; on: (e: string, f: (c?: unknown) => void) => void };
        if (r.method !== "POST") {
          res.statusCode = 405;
          return res.end();
        }
        let body = "";
        r.on("data", (c) => (body += c ? String(c) : ""));
        r.on("end", () => {
          try {
            const { path, value } = JSON.parse(body);
            const text = fs.readFileSync(file, "utf8");
            const next = set(text, String(path), value);
            if (next === null) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ ok: false, error: `Can't change ${path} to ${JSON.stringify(value)}` }));
            }
            if (next !== text) fs.writeFileSync(file, next);
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ ok: true }));
          } catch (e) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: String(e) }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  plugins: [react(), tailwindcss(), htmlFromConfig(), rssFeed(), siteEditor()],
});
