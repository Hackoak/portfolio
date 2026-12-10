import { useState } from "react";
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

/** POST one change to the dev server, which rewrites site.config.ts; Vite then reloads the page with it. */
async function save(path: string, value: boolean | string | number) {
  const r = await fetch("/__editor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path, value }) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `Couldn't save ${path}`);
}

/** A slider that saves when you let go (not on every step, since each save rewrites the config file). */
function Slider({ label, hint, min, max, step, value, ends, onCommit }: { label: string; hint: string; min: number; max: number; step: number; value: number; ends: [string, string]; onCommit: (v: number) => void }) {
  const [v, setV] = useState(value);
  const commit = () => v !== value && onCommit(v);
  return (
    <div className="ed-row ed-row--slider">
      <span className="ed-label">
        <span>
          {label} <b>{step < 0.1 ? v.toFixed(2) : v.toFixed(1)}</b>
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

        <p className="ed-status" role="status" aria-live="polite">
          {error ? <span className="ed-err">{error}</span> : busy ? "Saving…" : "Saved to site.config.ts"}
        </p>
      </div>
    </main>
  );
}
