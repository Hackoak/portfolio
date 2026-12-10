import type { ReactNode } from "react";

/**
 * The typewriter's SKIN: the one file to replace when you have your own
 * artwork. It draws the machine (body, roller, keys) around a slot where the
 * paper goes, and nothing else in the Write to me feature depends on how it
 * looks.
 *
 * The contract:
 * - `children` is the letter; render it where the paper emerges from the roller.
 * - `rows` are the letter keys to draw, as strings of characters (a key per letter).
 * - `pressed` is the name of the key that is currently down: a letter ("A"),
 *   "SPACE", "RETURN", "BACK" or "SHIFT". Draw it pushed in.
 * - Call `onKey(name)` when a key is clicked or tapped.
 * - Keep the root element at `--tw-width` wide (the feature scales it to fit).
 *
 * To use images, put them in `src/assets/typewriter/` and import them here; the
 * default drawing below is plain CSS so it works with no files at all.
 */
export type SkinProps = {
  rows: string[];
  pressed: string | null;
  onKey: (name: string) => void;
  children: ReactNode;
};

export function TypewriterSkin({ rows, pressed, onKey, children }: SkinProps) {
  const key = (name: string, label: ReactNode, cls = "") => (
    <button
      key={name}
      type="button"
      tabIndex={-1}
      aria-label={name.length === 1 ? `Key ${name}` : name.toLowerCase()}
      className={`twkey ${cls}${pressed === name ? " is-down" : ""}`}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onKey(name)}
    >
      {label}
    </button>
  );
  return (
    <div className="twskin">
      <div className="twpaper">{children}</div>
      <div className="twroller" aria-hidden="true" />
      <div className="twbody">
        <div className="twrows">
          {rows.map((row, i) => (
            <div key={row} className="twrow" style={{ paddingLeft: i * 16 }}>
              {i === rows.length - 1 && key("SHIFT", "⇧", "wide")}
              {[...row].map((ch) => key(ch, ch))}
              {i === 1 && key("RETURN", "↵", "wide")}
              {i === rows.length - 1 && key("BACK", "⌫", "wide")}
            </div>
          ))}
          <div className="twrow twrow--space">{key("SPACE", "", "space")}</div>
        </div>
      </div>
    </div>
  );
}
