import { useEffect, useRef, useState } from "react";
import "./favorites.css";

const Icon = ({ d }: { d: string[] }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d.map((x) => <path key={x} d={x} />)}</svg>
);

/** The "Latest" picker: icon, label and chevron in one text button, opening a small framed menu. */
export function SortMenu<T extends string>({ value, options, onChange, label, lead }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string; lead?: boolean }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={box} className="sortmenu">
      <button type="button" className="sortbtn" aria-label={label} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {lead && <Icon d={["m21 16-4 4-4-4", "M17 20V4", "m3 8 4-4 4 4", "M7 4v16"]} />}
        <span>{value}</span>
        <Icon d={["m6 9 6 6 6-6"]} />
      </button>
      {open && (
        <div className="sortpop" role="menu">
          {options.map((o) => (
            <button key={o} type="button" role="menuitem" aria-current={o === value} onClick={() => { onChange(o); setOpen(false); }}>
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
