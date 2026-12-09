import { useEffect, useState } from "react";
import { books, type Book } from "../content/books";
import { site } from "../site.config";
import "./about.css";

/** Break a title into lines of roughly `max` characters, on word boundaries. */
function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    if (line && (line + " " + w).length > max) {
      out.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out;
}

/** The closed book: a flat coloured spine with the title running up it. */
function Spine({ b }: { b: Book }) {
  const { w, h } = b.spine;
  const size = Math.min(w * 0.4, 12);
  return (
    <svg className="spine" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <rect width={w} height={h} fill={b.paper} />
      <rect x={0} y={10} width={w} height={2} fill={b.ink} opacity=".55" />
      <rect x={0} y={h - 14} width={w} height={2} fill={b.ink} opacity=".55" />
      <text x={w / 2} y={h * 0.48} fill={b.ink} fontFamily="Geist, system-ui, sans-serif" fontSize={size} fontWeight="700" textAnchor="middle" dominantBaseline="middle" transform={`rotate(90 ${w / 2} ${h * 0.48})`} letterSpacing=".02em">
        {b.title.length > 24 ? b.title.slice(0, 23) + "…" : b.title}
      </text>
    </svg>
  );
}

/** The open book: the same colours as a front cover, title and author set plainly. */
function Cover({ b }: { b: Book }) {
  const { w, h } = b.cover;
  const lines = wrap(b.title, 12);
  const size = Math.round(w * 0.12);
  const y0 = h * 0.38 - ((lines.length - 1) * size * 1.1) / 2;
  return (
    <svg className="cover" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${b.title} by ${b.author}`}>
      <rect width={w} height={h} fill={b.paper} />
      <rect x={w * 0.1} y={h * 0.08} width={w * 0.8} height={3} fill={b.ink} opacity=".6" />
      {lines.map((l, i) => (
        <text key={i} x={w / 2} y={y0 + i * size * 1.1} fill={b.ink} fontFamily="Geist, system-ui, sans-serif" fontSize={size} fontWeight="700" textAnchor="middle">
          {l}
        </text>
      ))}
      <text x={w / 2} y={h * 0.9} fill={b.ink} fontFamily="Geist, system-ui, sans-serif" fontSize={Math.round(w * 0.055)} textAnchor="middle" opacity=".85">
        {b.author}
      </text>
    </svg>
  );
}

/**
 * A single-row shelf. Click a spine and the book widens to show its cover;
 * click again, press Escape, or click elsewhere to close it.
 */
export function Bookshelf() {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (open && !(e.target as Element).closest(".book")) setOpen(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (!books.length) return null;
  return (
    <section id="bookshelf" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{site.headings.bookshelf}</h2>
        <div className="shelf reveal" role="region" aria-label="Bookshelf">
          <div className="shelfrail">
            {books.map((b) => {
              const ow = Math.round(b.spine.h * (b.cover.w / b.cover.h));
              return (
                <button
                  key={b.id}
                  type="button"
                  className="book"
                  aria-pressed={open === b.id}
                  aria-label={`${b.title} by ${b.author}`}
                  style={{ ["--sw" as string]: `${b.spine.w}px`, ["--bh" as string]: `${b.spine.h}px`, ["--ow" as string]: `${ow}px` }}
                  onClick={() => setOpen(open === b.id ? null : b.id)}
                >
                  <Spine b={b} />
                  <Cover b={b} />
                </button>
              );
            })}
          </div>
          <div className="ledge" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
