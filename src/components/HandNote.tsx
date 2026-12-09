import { site } from "../site.config";
import type { Note } from "../content/notes";
import "./notes.css";

/**
 * A handwritten aside in the margin beside a section, with a hand-drawn arrow
 * curling back toward the text. Purely decorative, so it is hidden from
 * assistive tech, and it only shows where there is room beside the column.
 */
export function HandNote({ note }: { note?: Note }) {
  if (!note || !site.effects.handNotes) return null;
  return (
    <div className="col notehost" aria-hidden="true">
      <div className="notebox">
        <aside className={`note note-${note.side}`} style={{ ["--nt" as string]: `${note.top}px` }}>
          <span className="note-in">
            {note.text}
            <svg className="note-arrow" viewBox="0 0 64 46">
              <path d="M58 2C52 20 38 36 14 42" />
              <path d="M23.5 32.5 13.5 42.5 24.5 44.5" />
            </svg>
          </span>
        </aside>
      </div>
    </div>
  );
}
