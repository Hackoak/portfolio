import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../site.config";
import { openWrite } from "../components/write/WriteToMe";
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
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (path: string, value: boolean | string | number, apply: () => void) => {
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

        <Everything onError={setError} onBusy={setBusy} />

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
      const j = i + (value === -1 ? -1 : 1);
      if (j >= 0 && j < copy.length) [copy[i], copy[j]] = [copy[j], copy[i]];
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
  return (
    <div className="ed-list">
      {items.map((v, i) => {
        const controls = (
          <span className="ed-minis">
            <Mini label="Move up" disabled={i === 0} onClick={() => ctx.change([...path, i], "move", -1)}>
              ↑
            </Mini>
            <Mini label="Move down" disabled={i === items.length - 1} onClick={() => ctx.change([...path, i], "move", 1)}>
              ↓
            </Mini>
            <Mini label="Remove" onClick={() => ctx.change([...path, i], "remove")}>
              ×
            </Mini>
          </span>
        );
        if (simple)
          return (
            <div key={`${i}-${items.length}`} className="ed-item ed-item--simple">
              <div className="ed-item-field">
                <Field path={[...path, i]} value={v} ctx={ctx} label={`${i + 1}`} />
              </div>
              {controls}
            </div>
          );
        return (
          <div key={`${i}-${items.length}`} className="ed-item">
            <div className="ed-item-head">
              <span>{titleOf(v, i)}</span>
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

/** Every other setting in site.config.ts, grouped by its top-level name. */
function Everything({ onError, onBusy }: { onError: (e: string) => void; onBusy: (b: string | null) => void }) {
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
  const tops = childKeys(schema, "").filter((t) => t !== "typewriter" && t !== "effects");
  const plain = tops.filter((t) => !["object", "array"].includes(schema[t].kind ?? ""));
  const groups = tops.filter((t) => !plain.includes(t));

  return (
    <>
      <h2 className="ed-h">About you</h2>
      <div className="ed-card">
        {plain.map((t) => (
          <Field key={t} path={[t]} value={draft[t]} ctx={ctx} />
        ))}
      </div>
      {groups.map((t) => {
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
      })}
    </>
  );
}
