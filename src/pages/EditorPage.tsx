import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { site, type ProjectListing } from "../site.config";
import { openWrite } from "../components/write/WriteToMe";
import { githubUser } from "../content";
import { fetchRepoCandidates } from "../components/PersonalProjects";
import "./editor.css";

type EffectKey = keyof typeof site.effects;

/** Every switch in site.effects, in plain words. */
const EFFECTS: { key: EffectKey; label: string; note: string }[] = [
  { key: "topBanner", label: "Top banner", note: "The dot-matrix skyline above your name, and the title cards it turns into when a row is hovered." },
  { key: "pixelBar", label: "Pixel bar", note: "The small bar that scans in beside a hovered project or role." },
  { key: "smoothCursor", label: "Custom cursor", note: "The trailing arrowhead in place of the system cursor (mouse only)." },
  { key: "handNotes", label: "Handwritten notes", note: "The notes with hand-drawn arrows in the margins beside each section." },
  { key: "onRotation", label: "On rotation", note: "The record shelf on the home page." },
  { key: "game", label: "Flight game", note: "The plane button in the header, and the game behind your name when expanded." },
  { key: "writeToMe", label: "Write to me", note: "The typewriter letter that opens your mail app." },
];

type Seg = string | number;
type Op = "set" | "remove" | "append" | "move";

/**
 * POST one change to the dev server, which rewrites site.config.ts. Vite then
 * hot-updates every page that reads the setting, without a reload. Saves run
 * one after another so two quick edits can't overwrite each other.
 */
let queue: Promise<unknown> = Promise.resolve();
function save(path: string | Seg[], value?: unknown, op: Op = "set") {
  const segs = typeof path === "string" ? path.split(".") : path;
  const run = async () => {
    const r = await fetch("/__editor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: segs, value, op }) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `Couldn't save ${segs.join(".")}`);
  };
  const next = queue.then(run, run);
  queue = next.catch(() => {});
  return next;
}

/** A slider that saves when you let go (not on every step, since each save rewrites the config file). */
function Slider({ label, hint, min, max, step, value, ends, onCommit }: { label: string; hint: string; min: number; max: number; step: number; value: number; ends: [string, string]; onCommit: (v: number) => void }) {
  const [v, setV] = useState(value);
  const commit = () => v !== value && onCommit(v);
  return (
    <div className="ed-row ed-row--slider">
      <span className="ed-label">
        <span>
          {label} <b>{v.toFixed(step >= 1 ? 0 : step < 0.1 ? 2 : 1)}</b>
        </span>
        <small>{hint}</small>
      </span>
      <div className="ed-range">
        <small>{ends[0]}</small>
        <input type="range" min={min} max={max} step={step} value={v} aria-label={label} onChange={(e) => setV(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} onBlur={commit} />
        <small>{ends[1]}</small>
      </div>
    </div>
  );
}

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="ed-switch" onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}

/**
 * Editor (on your computer only): the site's switches as a settings screen.
 * Each change is written straight into src/site.config.ts, so the file stays
 * the one place the settings live, and the page reloads with it applied.
 */
export function EditorPage() {
  const [effects, setEffects] = useState({ ...site.effects });
  const [tw, setTw] = useState({ ...site.typewriter });
  const [headerShow, setHeaderShow] = useState(site.header.show);
  const [listings, setListings] = useState<ProjectListing[]>(site.projectListings ?? []);
  const [hiddenPersonal, setHiddenPersonal] = useState<string[]>(site.hiddenPersonalProjects ?? []);
  const [extraPersonal, setExtraPersonal] = useState<string[]>(site.extraPersonalProjects ?? []);
  const [newProject, setNewProject] = useState({ slug: "", title: "", short: "", year: "", kind: "", body: "", platforms: "", tags: "", tone: "bg-teal-700", icon: "spark" as ProjectListing["icon"] });
  const [newRepo, setNewRepo] = useState("");
  const [repos, setRepos] = useState<{ name: string; description: string }[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  /* the repos Off the clock can show, for the toggles below (same live list the home page reads) */
  useEffect(() => {
    if (!githubUser) return;
    let alive = true;
    fetchRepoCandidates(githubUser)
      .then((d) => alive && setRepos(d.slice(0, 12)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const run = async (path: string, value: unknown, apply: () => void) => {
    setError("");
    setBusy(path);
    apply();
    try {
      await save(path, value);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  /** Show/hide one listing item by writing the whole hide-list back to the config. */
  const toggleHidden = (path: string, current: string[], set: (v: string[]) => void, key: string, show: boolean) => {
    const next = show ? current.filter((k) => k !== key) : [...current, key];
    void run(path, next, () => set(next));
  };

  /** Remove a project listing from the config entirely (re-add it with the form below). */
  const removeProject = (slug: string) => {
    const next = listings.filter((p) => p.slug !== slug);
    void run("projectListings", next, () => setListings(next));
  };

  /** Add a project listing from the form; the slug is derived from the title when left blank. */
  const addProject = () => {
    const title = newProject.title.trim();
    const kind = newProject.kind.trim();
    const body = newProject.body.trim();
    if (!title || !kind || !body) {
      setError("A new project needs a title, a kind and one line about it.");
      return;
    }
    const slug = (newProject.slug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
    if (!slug || listings.some((p) => p.slug === slug)) {
      setError(slug ? `There's already a project with the slug “${slug}”.` : "That title doesn't make a usable slug — type one in the slug field.");
      return;
    }
    const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
    const listing: ProjectListing = {
      slug,
      title,
      short: newProject.short.trim() || title,
      ...(newProject.year.trim() ? { year: newProject.year.trim() } : {}),
      kind,
      body,
      platforms: list(newProject.platforms),
      tags: list(newProject.tags),
      tone: newProject.tone,
      icon: newProject.icon,
    };
    const next = [...listings, listing];
    setNewProject({ slug: "", title: "", short: "", year: "", kind: "", body: "", platforms: "", tags: "", tone: "bg-teal-700", icon: "spark" });
    void run("projectListings", next, () => setListings(next));
  };

  /** Force-include a repo in Off the clock (and un-hide it if it was hidden). */
  const addRepo = () => {
    const name = newRepo.trim().replace(/^https?:\/\/github\.com\/[^/]+\//, "").replace(/\/+$/, "");
    if (!name) return;
    setNewRepo("");
    if (!extraPersonal.includes(name)) {
      const next = [...extraPersonal, name];
      void run("extraPersonalProjects", next, () => setExtraPersonal(next));
    }
    if (hiddenPersonal.includes(name)) {
      const next = hiddenPersonal.filter((k) => k !== name);
      void run("hiddenPersonalProjects", next, () => setHiddenPersonal(next));
    }
  };

  /** Stop force-including a repo (it may still appear via the starred list). */
  const removeRepo = (name: string) => {
    const next = extraPersonal.filter((k) => k !== name);
    void run("extraPersonalProjects", next, () => setExtraPersonal(next));
  };

  /* The header card: site.header.show on its own, so it can sit first in the
     editor exactly where the header sits on the home page. */
  const headerBlock = (
    <>
      <h2 className="ed-h">Header</h2>
      <div className="ed-card">
        <div className="ed-row ed-row--tall">
          <span className="ed-label">
            Show header
            <small>The bar across the top of the home page — your initial, place, time, weather and links.</small>
          </span>
          <Toggle on={headerShow} label="Show header" onChange={(v) => run("header.show", v, () => setHeaderShow(v))} />
        </div>
      </div>
    </>
  );

  /* Hand-built blocks, handed to Everything as slots so they can sit in the
     editor in the same order the home page renders their sections. */
  const typewriterBlock = (
    <>
<h2 className="ed-h">Typewriter keyboard</h2>
        <div className="ed-card">
          {(["cream", "darkmatter"] as const).map((t) => (
            <button
              key={t}
              type="button"
              className="ed-row ed-row--pick"
              aria-pressed={tw.theme === t}
              disabled={busy !== null}
              onClick={() => run("typewriter.theme", t, () => setTw((x) => ({ ...x, theme: t })))}
            >
              <span>{t === "cream" ? "Cream" : "Darkmatter Edition"}</span>
              {tw.theme === t && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              )}
            </button>
          ))}
        </div>
        <div className="ed-card">
          <div className="ed-row">
            <span>Match Dark Mode</span>
            <Toggle on={tw.matchDarkMode} label="Match Dark Mode" onChange={(v) => run("typewriter.matchDarkMode", v, () => setTw((x) => ({ ...x, matchDarkMode: v })))} />
          </div>
        </div>
        <p className="ed-note">Automatically switch to the dark keys when the site is in dark mode.</p>

        <div className="ed-card">
          <div className="ed-row">
            <span>123 key</span>
            <Toggle on={tw.numKey} label="123 key" onChange={(v) => run("typewriter.numKey", v, () => setTw((x) => ({ ...x, numKey: v })))} />
          </div>
          <Slider label="Key border" hint="the metal rim around each key" min={1} max={8} step={0.1} value={tw.keyBorder} ends={["Thin", "Thick"]} onCommit={(v) => run("typewriter.keyBorder", v, () => setTw((x) => ({ ...x, keyBorder: v })))} />
          <Slider label="Pin width" hint="the steel bars and rods behind the keys" min={2} max={12} step={0.1} value={tw.pinWidth} ends={["Thin", "Wide"]} onCommit={(v) => run("typewriter.pinWidth", v, () => setTw((x) => ({ ...x, pinWidth: v })))} />
          <Slider label="Key shape" hint="from square to round" min={0} max={1} step={0.01} value={tw.keyRoundness} ends={["Square", "Round"]} onCommit={(v) => run("typewriter.keyRoundness", v, () => setTw((x) => ({ ...x, keyRoundness: v })))} />
        </div>
        <button type="button" className="ed-try" onClick={openWrite} disabled={!effects.writeToMe}>
          Open the typewriter
        </button>
    </>
  );

  const effectsBlock = (
    <>
<h2 className="ed-h">Effects</h2>
        <div className="ed-card">
          {EFFECTS.map((e) => (
            <div key={e.key} className="ed-row ed-row--tall">
              <span className="ed-label">
                {e.label}
                <small>{e.note}</small>
              </span>
              <Toggle on={effects[e.key]} label={e.label} onChange={(v) => run(`effects.${e.key}`, v, () => setEffects((x) => ({ ...x, [e.key]: v })))} />
            </div>
          ))}
        </div>
    </>
  );

  const listingsBlock = (
    <>
<h2 className="ed-h">Listings</h2>
        <div className="ed-card">
          {listings.length === 0 ? (
            <div className="ed-row">
              <span>No projects listed.</span>
              <small>Add one below.</small>
            </div>
          ) : (
            listings.map((p) => (
              <div key={p.slug} className="ed-row ed-row--tall">
                <span className="ed-label">
                  {p.title}
                  <small>{p.kind} — {p.body}</small>
                </span>
                <button type="button" className="ed-remove" aria-label={`Remove ${p.title} from listings`} onClick={() => removeProject(p.slug)}>
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
        <div className="ed-card">
          {(
            [
              ["title", "Title *"],
              ["slug", "Slug (blank = from title)"],
              ["short", "Short name (icon label)"],
              ["year", "Year"],
              ["kind", "Kind * — the Type column"],
              ["body", "One line about it *"],
              ["platforms", "Platforms, comma-separated"],
              ["tags", "Tags, comma-separated"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="ed-row ed-row--field">
              <label className="ed-label" htmlFor={`new-project-${key}`}>{label}</label>
              <input
                id={`new-project-${key}`}
                className="ed-input"
                value={newProject[key]}
                onChange={(e) => setNewProject((x) => ({ ...x, [key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="ed-row ed-row--field">
            <label className="ed-label" htmlFor="new-project-tone">Tile colour</label>
            <select id="new-project-tone" className="ed-input" value={newProject.tone} onChange={(e) => setNewProject((x) => ({ ...x, tone: e.target.value }))}>
              {["bg-teal-700", "bg-indigo-700", "bg-blue-700", "bg-emerald-700", "bg-rose-700", "bg-amber-600", "bg-zinc-700"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="ed-row ed-row--field">
            <label className="ed-label" htmlFor="new-project-icon">Icon</label>
            <select id="new-project-icon" className="ed-input" value={newProject.icon} onChange={(e) => setNewProject((x) => ({ ...x, icon: e.target.value as ProjectListing["icon"] }))}>
              <option value="spark">Spark</option>
              <option value="lock">Lock</option>
            </select>
          </div>
          <div className="ed-row">
            <span className="ed-label">
              New project
              <small>Remove deletes a listing above; this adds one. A new project’s case page starts from its one line — write the long version in src/content/projects.ts later.</small>
            </span>
            <button type="button" className="ed-add" onClick={addProject} disabled={busy !== null}>Add project</button>
          </div>
        </div>
        {githubUser && (
          <>
            <div className="ed-card">
              {repos.length === 0 ? (
                <div className="ed-row">
                  <span>Off the clock repos</span>
                  <small>Reading GitHub…</small>
                </div>
              ) : (
                repos.map((r) => (
                  <div key={r.name} className="ed-row ed-row--tall">
                    <span className="ed-label">
                      {r.name}
                      <small>{r.description} — in Off the clock.</small>
                    </span>
                    <Toggle
                      on={!hiddenPersonal.includes(r.name)}
                      label={`Show ${r.name}`}
                      onChange={(v) => toggleHidden("hiddenPersonalProjects", hiddenPersonal, setHiddenPersonal, r.name, v)}
                    />
                  </div>
                ))
              )}
              {extraPersonal.map((name) => (
                <div key={name} className="ed-row ed-row--tall">
                  <span className="ed-label">
                    {name}
                    <small>Added here — always listed first in Off the clock.</small>
                  </span>
                  <button type="button" className="ed-remove" aria-label={`Remove ${name} from Off the clock`} onClick={() => removeRepo(name)}>Remove</button>
                </div>
              ))}
              <div className="ed-row ed-row--field">
                <label className="ed-label" htmlFor="new-repo">Add a repo by name</label>
                <input id="new-repo" className="ed-input" placeholder="repo-name or a github.com URL" value={newRepo} onChange={(e) => setNewRepo(e.target.value)} />
              </div>
              <div className="ed-row">
                <span className="ed-label">
                  New Off the clock repo
                  <small>Force-includes the repo at the front of the list, even if GitHub wouldn’t pick it.</small>
                </span>
                <button type="button" className="ed-add" onClick={addRepo} disabled={busy !== null || !newRepo.trim()}>Add repo</button>
              </div>
            </div>
            <p className="ed-note">Toggling a repo off removes it from Off the clock and the next most-starred takes its place. Added repos are forced in first; remove them here to drop them.</p>
          </>
        )}
    </>
  );
  return (
    <main id="main" className="ed">
      <div className="ed-col">
        <Link to="/" className="ed-back">
          <span aria-hidden>‹</span> Home
        </Link>
        <h1 className="ed-title">Editor</h1>
        <p className="ed-lede">
          Changes are written to <code>src/site.config.ts</code> and show up on the site right away. This page only exists on your computer.
        </p>

                <Everything
          onError={setError}
          onBusy={setBusy}
          header={headerBlock}
          listings={listingsBlock}
          typewriter={typewriterBlock}
          effects={effectsBlock}
        />


        <p className="ed-status" role="status" aria-live="polite">
          {error ? <span className="ed-err">{error}</span> : busy ? "Saving…" : "Saved to site.config.ts"}
        </p>
      </div>
    </main>
  );
}


/* ─────────────────────────── Every other setting ─────────────────────────── */

type Meta = { doc?: string; kind?: "string" | "number" | "boolean" | "object" | "array" | "other"; options?: string[]; free?: boolean; nullable?: boolean; optional?: boolean };
type Schema = Record<string, Meta>;
type Ctx = { schema: Schema; change: (path: Seg[], op: Op, value?: unknown) => void };

/** "socials.0.label" and "socials.[].label" name the same field in the schema. */
const keyOf = (path: Seg[]) => path.map((s) => (typeof s === "number" ? "[]" : s)).join(".");
const human = (k: string) => k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
const childKeys = (schema: Schema, k: string) =>
  Object.keys(schema).filter((x) => x.startsWith(k ? `${k}.` : "") && x !== k && !x.slice(k ? k.length + 1 : 0).includes("."));
/** The first sentence of a doc comment is enough for a hint. */
const hint = (doc?: string) => doc?.replace(/`/g, "");

/** A starting value for something new: a list item, or a setting turned back on. */
function blank(schema: Schema, k: string): unknown {
  const m = schema[k];
  if (!m) return "";
  if (m.kind === "string") return m.options && !m.free ? m.options[0] : "";
  if (m.kind === "number") return 0;
  if (m.kind === "boolean") return false;
  if (m.kind === "array") return [];
  if (m.kind === "object") {
    const o: Record<string, unknown> = {};
    for (const c of childKeys(schema, k)) if (!schema[c].optional) o[c.slice(k.length + 1)] = blank(schema, c);
    return o;
  }
  return "";
}

/* immutable edits of the local copy, mirroring what the server writes */
function edit(root: unknown, path: Seg[], op: Op, value?: unknown): unknown {
  if (!path.length) return value;
  const [head, ...rest] = path;
  const copy: any = Array.isArray(root) ? [...root] : { ...(root as object) }; // eslint-disable-line @typescript-eslint/no-explicit-any
  if (rest.length === 0) {
    if (op === "remove") {
      if (Array.isArray(copy)) copy.splice(head as number, 1);
      else delete copy[head];
    } else if (op === "append") copy[head] = [...(copy[head] ?? []), value];
    else if (op === "move") {
      const i = head as number;
      /* value is the destination index (drag-and-drop), clamped to the list */
      const j = Math.max(0, Math.min(copy.length - 1, Number(value)));
      const [moved] = copy.splice(i, 1);
      copy.splice(j, 0, moved);
    } else copy[head] = value;
    return copy;
  }
  copy[head] = edit(copy[head], rest, op, value);
  return copy;
}

/** Commits on Enter or when you leave the field, so each save is one finished edit. */
function TextField({ value, label, long, number, options, onCommit }: { value: string; label: string; long?: boolean; number?: boolean; options?: string[]; onCommit: (v: string) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const commit = () => v !== value && onCommit(v);
  const list = useRef(`ed-l-${Math.random().toString(36).slice(2)}`).current;
  if (long)
    return <textarea className="ed-input ed-input--long" aria-label={label} value={v} rows={Math.min(8, Math.max(2, Math.ceil(v.length / 52)))} onChange={(e) => setV(e.target.value)} onBlur={commit} />;
  return (
    <>
      <input
        className="ed-input"
        aria-label={label}
        type={number ? "number" : "text"}
        step="any"
        value={v}
        list={options ? list : undefined}
        onChange={(e) => setV(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
      />
      {options && (
        <datalist id={list}>
          {options.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
    </>
  );
}

/** A swatch beside a colour field. Saves once you stop moving through the picker, not on every step. */
function ColorPick({ value, label, onCommit }: { value: string; label: string; onCommit: (v: string) => void }) {
  const hex = /^#[0-9a-f]{6}$/i.test(value) ? value : /^#[0-9a-f]{3}$/i.test(value) ? `#${[...value.slice(1)].map((c) => c + c).join("")}` : "#000000";
  const [v, setV] = useState(hex);
  useEffect(() => setV(hex), [hex]);
  const timer = useRef(0);
  return (
    <input
      type="color"
      className="ed-swatch"
      aria-label={`${label} colour`}
      value={v}
      onChange={(e) => {
        const next = e.target.value;
        setV(next);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => next.toLowerCase() !== value.toLowerCase() && onCommit(next), 350);
      }}
    />
  );
}

function Mini({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" className="ed-mini" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

/** One setting, whatever its shape, drawn from its type in site.config.ts. */
function Field({ path, value, ctx, label, top }: { path: Seg[]; value: unknown; ctx: Ctx; label?: string; top?: boolean }) {
  const k = keyOf(path);
  const m: Meta = ctx.schema[k] ?? { kind: typeof value === "boolean" ? "boolean" : typeof value === "number" ? "number" : "string" };
  const name = label ?? human(String(path[path.length - 1]));
  const set = (v: unknown) => ctx.change(path, "set", v);

  /* a setting that can be switched off (null) */
  if (m.nullable && value === null)
    return (
      <div className="ed-row ed-row--tall">
        <span className="ed-label">
          {name}
          <small>Off. {hint(m.doc)}</small>
        </span>
        <Toggle on={false} label={name} onChange={() => set(blank(ctx.schema, k))} />
      </div>
    );
  const off = m.nullable ? <Toggle on label={`${name} on`} onChange={() => set(null)} /> : null;

  if (m.kind === "boolean")
    return (
      <div className="ed-row ed-row--tall">
        <span className="ed-label">
          {name}
          {m.doc && <small>{hint(m.doc)}</small>}
        </span>
        <Toggle on={Boolean(value)} label={name} onChange={set} />
      </div>
    );

  if (m.kind === "object" || m.kind === "array") {
    const body =
      m.kind === "array" ? (
        <ListField path={path} items={(value as unknown[]) ?? []} ctx={ctx} name={name} />
      ) : (
        <>
          {(childKeys(ctx.schema, k).length ? childKeys(ctx.schema, k).map((c) => c.slice(k.length + 1)) : Object.keys((value as object) ?? {})).map((c) => (
            <Field key={c} path={[...path, c]} value={(value as Record<string, unknown>)?.[c]} ctx={ctx} />
          ))}
        </>
      );
    if (top) return body;
    return (
      <div className="ed-group">
        <div className="ed-group-head">
          <span className="ed-label">
            {name}
            {m.doc && <small>{hint(m.doc)}</small>}
          </span>
          {off}
        </div>
        <div className="ed-group-body">{body}</div>
      </div>
    );
  }

  /* a number whose description gives its range ("320–900") gets a slider */
  const range = m.kind === "number" ? /(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/.exec(m.doc ?? "") : null;
  if (range) {
    const [lo, hi] = [Number(range[1]), Number(range[2])];
    const step = hi - lo > 20 ? 1 : 0.1;
    return <Slider label={name} hint={hint(m.doc) ?? ""} min={lo} max={hi} step={step} value={typeof value === "number" ? value : Math.round((lo + hi) / 2)} ends={[String(lo), String(hi)]} onCommit={set} />;
  }

  /* text, number, or one of a few choices */
  const str = value === undefined ? "" : String(value);
  const commit = (v: string) => {
    if (m.kind === "number") {
      const n = Number(v);
      if (v.trim() !== "" && Number.isFinite(n)) set(n);
      return;
    }
    if (v === "" && m.optional) ctx.change(path, "remove");
    else set(v);
  };
  const long = m.kind === "string" && !m.options && (str.length > 60 || /description|paragraph|text|caption|dek|tagline/i.test(String(path[path.length - 1])));
  return (
    <div className={`ed-row ed-row--field${long ? " ed-row--stack" : ""}`}>
      <span className="ed-label">
        {name}
        {m.doc && <small>{hint(m.doc)}</small>}
      </span>
      <span className="ed-control">
        {/colou?r$/i.test(String(path[path.length - 1])) && m.kind === "string" && <ColorPick value={str} label={name} onCommit={commit} />}
        {m.options && !m.free ? (
          <select className="ed-input" aria-label={name} value={str} onChange={(e) => set(e.target.value)}>
            {m.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        ) : (
          <TextField value={str} label={name} long={long} number={m.kind === "number"} options={m.free ? m.options : undefined} onCommit={commit} />
        )}
        {off}
      </span>
    </div>
  );
}

function ListField({ path, items, ctx, name }: { path: Seg[]; items: unknown[]; ctx: Ctx; name: string }) {
  const k = keyOf(path);
  const item = ctx.schema[`${k}.[]`];
  const simple = item?.kind !== "object";
  const titleOf = (v: unknown, i: number) => {
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      const t = o.label ?? o.title ?? o.name ?? o.text ?? o.year;
      if (t !== undefined && t !== "") return String(t);
    }
    return `${name} ${i + 1}`;
  };
  /* Drag to reorder: grab an item's handle and drop it where the green line is.
     The drop commits one "move" whose value is the destination index. */
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const fromRef = useRef<number | null>(null);
  const clearDrag = () => {
    fromRef.current = null;
    setDragFrom(null);
    setDropAt(null);
  };
  const insertAt = (e: React.DragEvent, i: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return e.clientY <= rect.top + rect.height / 2 ? i : i + 1;
  };
  const itemOver = (i: number) => (e: React.DragEvent) => {
    if (fromRef.current === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropAt(insertAt(e, i));
  };
  const itemDrop = (i: number) => (e: React.DragEvent) => {
    e.preventDefault();
    const from = fromRef.current;
    if (from === null) return;
    const ins = insertAt(e, i);
    const to = ins > from ? ins - 1 : ins;
    if (to !== from) ctx.change([...path, from], "move", to);
    clearDrag();
  };
  const ring = (i: number) => (dragFrom === i ? " ed-item--dragging" : dropAt === i ? " ed-item--dropabove" : dropAt === i + 1 ? " ed-item--dropbelow" : "");
  const grip = (i: number) => (
    <button
      type="button"
      className="ed-drag"
      draggable
      aria-label="Drag to reorder"
      title="Drag to reorder"
      onDragStart={(e) => {
        fromRef.current = i;
        setDragFrom(i);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(i));
      }}
      onDragEnd={clearDrag}
    >
      ⠿
    </button>
  );
  return (
    <div
      className="ed-list"
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropAt(null);
      }}
    >
      {items.map((v, i) => {
        const controls = (
          <span className="ed-minis">
            <Mini label="Remove" onClick={() => ctx.change([...path, i], "remove")}>
              ×
            </Mini>
          </span>
        );
        if (simple)
          return (
            <div key={`${i}-${items.length}`} className={`ed-item ed-item--simple${ring(i)}`} onDragOver={itemOver(i)} onDrop={itemDrop(i)}>
              {grip(i)}
              <div className="ed-item-field">
                <Field path={[...path, i]} value={v} ctx={ctx} label={`${i + 1}`} />
              </div>
              {controls}
            </div>
          );
        return (
          <div key={`${i}-${items.length}`} className={`ed-item${ring(i)}`} onDragOver={itemOver(i)} onDrop={itemDrop(i)}>
            <div className="ed-item-head">
              <span className="ed-item-title">
                {grip(i)}
                {titleOf(v, i)}
              </span>
              {controls}
            </div>
            {Object.keys(v as object)
              .concat(
                Object.keys(ctx.schema)
                  .filter((x) => x.startsWith(`${k}.[].`) && !x.slice(k.length + 4).includes("."))
                  .map((x) => x.slice(k.length + 4))
                  .filter((c) => !(c in (v as object))),
              )
              .map((c) => (
                <Field key={c} path={[...path, i, c]} value={(v as Record<string, unknown>)[c]} ctx={ctx} />
              ))}
          </div>
        );
      })}
      <button type="button" className="ed-add" onClick={() => ctx.change(path, "append", blank(ctx.schema, `${k}.[]`))}>
        + Add
      </button>
    </div>
  );
}

/**
 * Every other setting in site.config.ts, grouped by its top-level name and
 * rendered top to bottom in the order the home page renders: header, hero,
 * the sections' controls in page order, the footer, then the site-wide
 * typewriter and effects. The hand-built blocks arrive as slots.
 */
function Everything({
  onError,
  onBusy,
  header,
  listings,
  typewriter,
  effects,
}: {
  onError: (e: string) => void;
  onBusy: (b: string | null) => void;
  header: ReactNode;
  listings: ReactNode;
  typewriter: ReactNode;
  effects: ReactNode;
}) {
  const [schema, setSchema] = useState<Schema | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>(() => structuredClone(site) as unknown as Record<string, unknown>);
  /* when the file changes by any other route (your editor, a hot update), follow it */
  useEffect(() => setDraft(structuredClone(site) as unknown as Record<string, unknown>), []);
  useEffect(() => {
    fetch("/__editor/schema")
      .then((r) => r.json())
      .then(setSchema)
      .catch(() => onError("Couldn't read the settings from site.config.ts"));
  }, [onError]);
  if (!schema) return null;

  const change = (path: Seg[], op: Op, value?: unknown) => {
    onError("");
    onBusy(path.join("."));
    setDraft((d) => edit(d, path, op, value) as Record<string, unknown>);
    save(path, value, op)
      .catch((e) => onError(e instanceof Error ? e.message : String(e)))
      .finally(() => onBusy(null));
  };
  const ctx: Ctx = { schema, change };
  /* the hand-built blocks and the hide-lists get their own cards; listing them
     again here would only confuse. showWorkSection leaves the plain card too,
     so it can sit beside Work Folders, the section it switches. */
  const tops = childKeys(schema, "").filter((t) => !["typewriter", "effects", "header", "projectListings", "hiddenPersonalProjects", "extraPersonalProjects"].includes(t));
  const plain = tops.filter((t) => t !== "showWorkSection" && !["object", "array"].includes(schema[t].kind ?? ""));
  const groups = tops.filter((t) => !plain.includes(t));

  const groupSection = (t: string) => {
    const m = schema[t];
    const v = draft[t];
    return (
      <section key={t}>
        <h2 className="ed-h">{human(t)}</h2>
        {m.doc && <p className="ed-note ed-note--top">{hint(m.doc)}</p>}
        <div className="ed-card">
          {m.nullable ? (
            v === null ? (
              <Field path={[t]} value={v} ctx={ctx} />
            ) : (
              <>
                <div className="ed-row">
                  <span>Show</span>
                  <Toggle on label={`${human(t)} on`} onChange={() => change([t], "set", null)} />
                </div>
                <Field path={[t]} value={v} ctx={ctx} top />
              </>
            )
          ) : (
            <Field path={[t]} value={v} ctx={ctx} top />
          )}
        </div>
      </section>
    );
  };

  /* The editor, top to bottom like the home page: header, hero (about you and
     its details), section order and headings, Work, Experience pages, the
     Listings (Projects and Off the clock), Life, Watching, Socials, the quote
     globe, the footer with its visitor strip, then the typewriter and effects
     overlays. A group added to the config later slots in just before the
     overlays rather than vanishing. */
  const FLOW = ["__header", "__about", "meta", "bio", "portrait", "openToWork", "wordmark", "location", "sections", "headings", "__workToggle", "workFolders", "pages", "__listings", "life", "nowPlaying", "socials", "quote", "footer", "visits", "strip", "__typewriter", "__effects"];
  const extras = groups.filter((t) => !FLOW.includes(t));
  const flow = [...FLOW.slice(0, FLOW.indexOf("__typewriter")), ...extras, ...FLOW.slice(FLOW.indexOf("__typewriter"))];

  const block = (id: string) => {
    switch (id) {
      case "__header":
        return header;
      case "__about":
        return (
          <>
            <h2 className="ed-h">About you</h2>
            <div className="ed-card">
              {plain.map((t) => (
                <Field key={t} path={[t]} value={draft[t]} ctx={ctx} />
              ))}
            </div>
          </>
        );
      case "__workToggle":
        return (
          <section>
            <div className="ed-card">
              <Field path={["showWorkSection"]} value={draft["showWorkSection"]} ctx={ctx} />
            </div>
          </section>
        );
      case "__listings":
        return listings;
      case "__typewriter":
        return typewriter;
      case "__effects":
        return effects;
      default:
        return groups.includes(id) ? groupSection(id) : null;
    }
  };

  return (
    <>
      {flow.map((id) => (
        <Fragment key={id}>{block(id)}</Fragment>
      ))}
    </>
  );
}
