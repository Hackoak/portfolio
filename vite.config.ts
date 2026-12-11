import { createServer, defineConfig, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import type { SiteConfig } from "./src/site.config";

/*
 * The site config is read when it is needed, not imported at the top: an
 * import here would make Vite restart the whole dev server (and reload every
 * page) whenever site.config.ts changes, which is exactly what the /editor
 * page does on every save. Read this way, a change is an ordinary hot update.
 */
type SiteModule = { site: SiteConfig; pageTitle: string };
let devServer: ViteDevServer | null = null;
let buildCopy: Promise<SiteModule> | null = null;
async function loadSite(): Promise<SiteModule> {
  if (devServer) return (await devServer.ssrLoadModule("/src/site.config.ts")) as unknown as SiteModule;
  if (!buildCopy)
    buildCopy = (async () => {
      const server = await createServer({ configFile: false, mode: "production", appType: "custom", logLevel: "silent", server: { middlewareMode: true } });
      try {
        return (await server.ssrLoadModule("/src/site.config.ts")) as unknown as SiteModule;
      } finally {
        await server.close();
      }
    })();
  return buildCopy;
}
function siteLoader(): Plugin {
  return {
    name: "site-loader",
    configureServer(server) {
      devServer = server;
    },
  };
}

/**
 * Fills the placeholders in index.html from site.config.ts, so the tab title,
 * the search-result description, the mobile browser chrome colour and <html lang>
 * aren't a second place to remember to edit. Vite type-checks this import for us
 * — which is also why the config file has to stay free of browser-only imports.
 */
function htmlFromConfig(): Plugin {
  return {
    name: "html-from-site-config",
    async transformIndexHtml(html) {
      const { site, pageTitle } = await loadSite();
      const values: Record<string, string> = {
        SITE_TITLE: pageTitle,
        SITE_DESCRIPTION: site.meta.description,
        SITE_THEME_COLOR: site.meta.themeColor,
        SITE_LANG: site.meta.lang,
      };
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
function rssXml(site: SiteConfig, base: string, items: FeedItem[]): string {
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
function jsonFeed(site: SiteConfig, base: string, items: FeedItem[]): string {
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
  const { site } = (await load("/src/site.config.ts")) as unknown as SiteModule;
  return { rss: rssXml(site, base, items), json: jsonFeed(site, base, items) };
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
    async transformIndexHtml(html) {
      const { site } = await loadSite();
      return site.url
        ? html.replace(
            "</head>",
            `    <link rel="alternate" type="application/rss+xml" title="${xml(site.name)}" href="/feed.xml" />\n    <link rel="alternate" type="application/feed+json" title="${xml(site.name)}" href="/feed.json" />\n  </head>`,
          )
        : html;
    },
    async generateBundle() {
      const { site } = await loadSite();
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
 * The /editor page's back end, while developing only.
 *
 * GET  /__editor/schema  describes every field of SiteConfig, read from the
 *      type itself: its doc comment, its kind, its allowed values, whether it can
 *      be null. Paths use "[]" for "any item of this list".
 * POST /__editor         { path: (string | number)[], value } replaces that
 *      value in src/site.config.ts, found with the TypeScript parser so only the
 *      value's own text changes (comments and layout elsewhere are untouched).
 *      A missing optional property is added. Vite then hot-updates the page.
 */
type FieldMeta = { doc?: string; kind?: "string" | "number" | "boolean" | "object" | "array" | "other"; options?: string[]; free?: boolean; nullable?: boolean; optional?: boolean };
function siteEditor(): Plugin {
  return {
    name: "site-editor",
    apply: "serve",
    async configureServer(server) {
      const fsName = "node:fs";
      const fs: { readFileSync(p: string, e: string): string; writeFileSync(p: string, d: string): void } = await import(/* @vite-ignore */ fsName);
      const tsName = "typescript";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const tsMod: any = await import(/* @vite-ignore */ tsName);
      const ts = tsMod.default ?? tsMod;
      const file = `${server.config.root}/src/site.config.ts`;
      const parse = (text: string) => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      type Node = any;
      const nameOf = (p: Node) => (p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : undefined);

      /* ---- writing values ---- */
      const isIdent = (k: string) => /^[A-Za-z_$][\w$]*$/.test(k);
      const lit = (v: unknown, indent: string): string => {
        if (v === null) return "null";
        if (typeof v === "string") return JSON.stringify(v);
        if (typeof v === "number" || typeof v === "boolean") return String(v);
        const inner = indent + "  ";
        if (Array.isArray(v)) {
          if (!v.length) return "[]";
          const flat = v.map((x) => lit(x, inner));
          const one = `[${flat.join(", ")}]`;
          if (one.length <= 80 && !one.includes("\n")) return one;
          return `[\n${flat.map((x) => inner + x).join(",\n")},\n${indent}]`;
        }
        const entries = Object.entries(v as Record<string, unknown>).filter(([, x]) => x !== undefined);
        if (!entries.length) return "{}";
        const parts = entries.map(([k, x]) => `${isIdent(k) ? k : JSON.stringify(k)}: ${lit(x, inner)}`);
        const one = `{ ${parts.join(", ")} }`;
        if (one.length <= 80 && !one.includes("\n")) return one;
        return `{\n${parts.map((x) => inner + x).join(",\n")},\n${indent}}`;
      };
      const siteObject = (sf: Node): Node => {
        let found: Node = null;
        sf.forEachChild((n: Node) => {
          if (!ts.isVariableStatement(n)) return;
          for (const d of n.declarationList.declarations) if (d.name.getText(sf) === "site" && d.initializer && ts.isObjectLiteralExpression(d.initializer)) found = d.initializer;
        });
        return found;
      };
      const indentAt = (text: string, pos: number) => {
        const lineStart = text.lastIndexOf("\n", pos - 1) + 1;
        return /^\s*/.exec(text.slice(lineStart))![0];
      };
      type Op = "set" | "remove" | "append" | "move";
      /** The node at a path, with the list it sits in (for remove and move). */
      const locate = (sf: Node, path: (string | number)[]) => {
        let node: Node = siteObject(sf);
        let holder: Node = null;
        let item: Node = null;
        for (const seg of path) {
          if (!node) return null;
          if (typeof seg === "number") {
            if (!ts.isArrayLiteralExpression(node) || !node.elements[seg]) return null;
            holder = node;
            item = node.elements[seg];
            node = item;
          } else {
            if (!ts.isObjectLiteralExpression(node)) return null;
            const prop = node.properties.find((p: Node) => ts.isPropertyAssignment(p) && nameOf(p) === seg);
            if (!prop) return { node: null, holder: node, item: null, missing: seg };
            holder = node;
            item = prop;
            node = prop.initializer;
          }
        }
        return { node, holder, item, missing: null as string | null };
      };
      /** Removes one entry of a list or object, with its comma and its line when it had one to itself. */
      const cut = (text: string, sf: Node, holder: Node, item: Node) => {
        const list = ts.isArrayLiteralExpression(holder) ? holder.elements : holder.properties;
        const i = list.indexOf(item);
        let start = item.getFullStart();
        let end = item.getEnd();
        if (i < list.length - 1) end = list[i + 1].getFullStart();
        else if (i > 0) start = list[i - 1].getEnd();
        else {
          start = holder.getStart(sf) + 1;
          end = holder.getEnd() - 1;
        }
        // (for the last entry, its own trailing comma, if any, stays and now follows the one before)
        return text.slice(0, start) + text.slice(end);
      };
      const write = (text: string, path: (string | number)[], value: unknown, op: Op = "set"): string | null => {
        const sf = parse(text);
        if (!siteObject(sf)) return null;
        const at = locate(sf, path);
        if (!at) return null;
        if (op === "remove") return at.item ? cut(text, sf, at.holder, at.item) : at.missing ? text : null;
        if (op === "append") {
          const arr = at.node;
          if (!arr || !ts.isArrayLiteralExpression(arr)) return null;
          const els = arr.elements;
          const multiline = text.slice(arr.getStart(sf), arr.getEnd()).includes("\n");
          if (!els.length) return text.slice(0, arr.getStart(sf)) + lit([value], indentAt(text, arr.getStart(sf))) + text.slice(arr.getEnd());
          const ind = multiline ? indentAt(text, els[0].getStart(sf)) : indentAt(text, arr.getStart(sf));
          const end = els[els.length - 1].getEnd();
          const comma = ",";
          return text.slice(0, end) + comma + (multiline ? `\n${ind}` : " ") + lit(value, ind) + (els.hasTrailingComma ? "," : "") + text.slice(end + (els.hasTrailingComma ? 1 : 0));
        }
        if (op === "move") {
          /* drag-and-drop reorder: value is the destination index. The list is
             rebuilt from each element's own text, so formatting inside an
             element (a multi-line object, say) survives the move untouched. */
          const arr = at.holder;
          if (!at.item || !arr || !ts.isArrayLiteralExpression(arr)) return null;
          const els = [...arr.elements];
          const i = els.indexOf(at.item);
          const j = Math.max(0, Math.min(els.length - 1, Number(value)));
          if (i === j) return text;
          const [moved] = els.splice(i, 1);
          els.splice(j, 0, moved);
          const texts = els.map((el) => text.slice(el.getStart(sf), el.getEnd()));
          const start = arr.getStart(sf);
          const multiline = text.slice(start, arr.getEnd()).includes("\n");
          if (multiline) {
            const ind = indentAt(text, els[0].getStart(sf));
            const closeInd = indentAt(text, start);
            return text.slice(0, start) + `[\n${ind}${texts.join(`,\n${ind}`)}${arr.elements.hasTrailingComma ? "," : ""}\n${closeInd}]` + text.slice(arr.getEnd());
          }
          return text.slice(0, start) + `[${texts.join(", ")}]` + text.slice(arr.getEnd());
        }
        if (at.missing) {
          /* add a missing (optional) property at the end of its object */
          const obj = at.holder;
          const seg = at.missing;
          const props = obj.properties;
          const ind = props.length ? indentAt(text, props[0].getStart(sf)) : indentAt(text, obj.getStart(sf)) + "  ";
          const entry = `${isIdent(seg) ? seg : JSON.stringify(seg)}: ${lit(value, ind)}`;
          if (props.length) {
            const end = props[props.length - 1].getEnd();
            const comma = ",";
            const multiline = text.slice(obj.getStart(sf), obj.getEnd()).includes("\n");
            return text.slice(0, end) + comma + (multiline ? `\n${ind}` : " ") + entry + (props.hasTrailingComma ? "," : "") + text.slice(end + (props.hasTrailingComma ? 1 : 0));
          }
          const open = obj.getStart(sf) + 1;
          return text.slice(0, open) + ` ${entry} ` + text.slice(obj.getEnd() - 1);
        }
        if (!at.node) return null;
        const start = at.node.getStart(sf);
        return text.slice(0, start) + lit(value, indentAt(text, start)) + text.slice(at.node.getEnd());
      };

      /* ---- describing fields, from the SiteConfig type ---- */
      const schema = (text: string) => {
        const sf = parse(text);
        const aliases = new Map<string, Node>();
        sf.forEachChild((n: Node) => {
          if (ts.isTypeAliasDeclaration(n)) aliases.set(n.name.text, n.type); // (a truthy return would stop forEachChild)
        });
        const out: Record<string, FieldMeta> = {};
        const docOf = (m: Node) => {
          const ranges = ts.getLeadingCommentRanges(text, m.pos) ?? [];
          const c = ranges.map((r: { pos: number; end: number }) => text.slice(r.pos, r.end)).join("\n");
          return c.replace(/\/\*\*?|\*\/|^\s*\*\s?|^\s*\/\/\s?/gm, "").replace(/\s+/g, " ").trim() || undefined;
        };
        const resolve = (t: Node): Node => (t && ts.isTypeReferenceNode(t) && aliases.has(t.typeName.getText(sf)) ? resolve(aliases.get(t.typeName.getText(sf))) : t);
        const walk = (t0: Node, path: string, meta: FieldMeta) => {
          let t = resolve(t0);
          if (t && ts.isParenthesizedTypeNode(t)) t = resolve(t.type);
          if (t && ts.isUnionTypeNode(t)) {
            const parts = t.types.map(resolve);
            const nonNull = parts.filter((x: Node) => !(ts.isLiteralTypeNode(x) && x.literal.kind === ts.SyntaxKind.NullKeyword));
            if (nonNull.length < parts.length) meta.nullable = true;
            const strs = nonNull.filter((x: Node) => ts.isLiteralTypeNode(x) && ts.isStringLiteral(x.literal)).map((x: Node) => x.literal.text);
            const free = nonNull.filter((x: Node) => !(ts.isLiteralTypeNode(x) && ts.isStringLiteral(x.literal)));
            if (strs.length && free.length && free.every((x: Node) => ts.isIntersectionTypeNode(x) || x.kind === ts.SyntaxKind.StringKeyword)) {
              /* e.g. SocialKind | (string & {}): suggest the known values, accept any text */
              meta.kind = "string";
              meta.options = strs;
              meta.free = true;
              out[path] = meta;
              return;
            }
            if (strs.length && strs.length === nonNull.length) {
              meta.kind = "string";
              meta.options = strs;
              out[path] = meta;
              return;
            }
            if (nonNull.length === 1) return walk(nonNull[0], path, meta);
          }
          if (!t) return;
          if (t.kind === ts.SyntaxKind.StringKeyword) meta.kind = "string";
          else if (t.kind === ts.SyntaxKind.NumberKeyword) meta.kind = "number";
          else if (t.kind === ts.SyntaxKind.BooleanKeyword) meta.kind = "boolean";
          else if (ts.isArrayTypeNode(t)) {
            meta.kind = "array";
            out[path] = meta;
            return walk(t.elementType, `${path}.[]`, {});
          } else if (ts.isTypeLiteralNode(t)) {
            meta.kind = "object";
            out[path] = meta;
            for (const m of t.members) {
              const n = nameOf(m);
              if (!n || !m.type) continue;
              walk(m.type, path ? `${path}.${n}` : n, { doc: docOf(m), optional: Boolean(m.questionToken) });
            }
            return;
          } else if (ts.isTypeReferenceNode(t) && /^Record$/.test(t.typeName.getText(sf))) meta.kind = "object";
          else meta.kind = "other";
          out[path] = meta;
        };
        walk(aliases.get("SiteConfig"), "", {});
        return out;
      };

      server.middlewares.use("/__editor", (req, res) => {
        const r = req as unknown as { method?: string; url?: string; headers: Record<string, string | undefined>; on: (e: string, f: (c?: unknown) => void) => void };
        res.setHeader("Content-Type", "application/json");
        /*
         * Only this page may use it. Another site open in the same browser could
         * otherwise POST here and rewrite your config: a JSON content type forces
         * a CORS preflight (which this server doesn't answer), the Origin must be
         * this server, and the Host must be local (no DNS rebinding).
         */
        const host = r.headers.host ?? "";
        const origin = r.headers.origin;
        const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
        // browsers always send Origin on a POST; a GET (the schema) from the address bar has none
        const originHost = origin ? (/^https?:\/\/([^/]+)$/i.exec(origin)?.[1] ?? null) : null;
        const sameOrigin = origin ? originHost === host : r.method !== "POST";
        const json = (r.headers["content-type"] ?? "").split(";")[0].trim() === "application/json";
        if (!local || !sameOrigin || (r.method === "POST" && !json)) {
          res.statusCode = 403;
          return res.end(JSON.stringify({ ok: false, error: "The editor only accepts changes from its own page." }));
        }
        if (r.method === "GET" && (r.url ?? "").startsWith("/schema")) return res.end(JSON.stringify(schema(fs.readFileSync(file, "utf8"))));
        if (r.method !== "POST") {
          res.statusCode = 405;
          return res.end("{}");
        }
        let body = "";
        r.on("data", (c) => (body += c ? String(c) : ""));
        r.on("end", () => {
          try {
            const { path, value, op } = JSON.parse(body) as { path: (string | number)[] | string; value: unknown; op?: Op };
            const segs = Array.isArray(path) ? path : String(path).split(".");
            const ok = segs.length > 0 && segs.every((x) => (typeof x === "string" && x.length > 0) || (typeof x === "number" && x >= 0));
            const text = fs.readFileSync(file, "utf8");
            const okOp = op === undefined || op === "set" || op === "remove" || op === "append" || op === "move";
            let next = ok && okOp ? write(text, segs, value, op) : null;
            /* never write a file that no longer parses */
            if (next !== null) {
              const check = parse(next);
              let hole = false;
              const look = (n: Node): void => {
                if (n.kind === ts.SyntaxKind.OmittedExpression) hole = true;
                else n.forEachChild(look);
              };
              look(check);
              if (check.parseDiagnostics?.length || hole) next = null;
            }
            if (next === null) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ ok: false, error: `Couldn't find ${segs.join(".")} in site.config.ts` }));
            }
            if (next !== text) fs.writeFileSync(file, next);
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
  plugins: [siteLoader(), react(), tailwindcss(), htmlFromConfig(), rssFeed(), siteEditor()],
});
