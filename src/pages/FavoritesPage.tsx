import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../site.config";
import { favorites, favoriteKinds, favoritesSummary, type FavKind } from "../content/favorites";
import { FavoritesList } from "../components/FavoritesList";
import { Footer } from "../components/Footer";
import "../components/favorites.css";

type Sort = "Latest" | "Oldest" | "A–Z";
const sorts: Sort[] = ["Latest", "Oldest", "A–Z"];

const Chevron = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 6.5 8 10l3.5-3.5" /></svg>
);

/** A text button that opens a small menu, like the source's Latest / All pickers. */
function Drop<T extends string>({ value, options, onChange, label, lead }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string; lead?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={box} className="fdrop">
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {lead}
        {value}
        <Chevron />
      </button>
      {open && (
        <div className="fmenu" role="menu">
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

/** Every favourite: a summary, search, sort and category pickers, then the list. */
export function FavoritesPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<FavKind | "All">("All");
  const [sort, setSort] = useState<Sort>("Latest");

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    const list = favorites.filter(
      (f) => (kind === "All" || f.kind === kind) && (!n || `${f.name} ${f.note} ${f.url}`.toLowerCase().includes(n)),
    );
    if (sort === "Oldest") return [...list].reverse();
    if (sort === "A–Z") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [q, kind, sort]);

  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="col">
          <Link to="/" className="reveal inline-flex items-center gap-1.5 text-[13px] text-muted transition-opacity duration-150 hover:opacity-60">
            <span aria-hidden>←</span> Home
          </Link>
          <h1 className="reveal mt-7 text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-gray-1000">{site.headings.favorites}</h1>
          <p className="reveal mt-3 text-[14px] leading-[1.65] text-gray-900">{favoritesSummary}</p>

          <div className="reveal mt-6 flex items-center gap-4">
            <label className="fsearch min-w-0 flex-1">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.25" /><path d="m10.5 10.5 3 3" /></svg>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search links" aria-label="Search favourites" />
            </label>
            <Drop value={sort} options={sorts} onChange={setSort} label="Sort" lead={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13V3M2.5 5.5 5 3l2.5 2.5M11 3v10M8.5 10.5 11 13l2.5-2.5" /></svg>} />
            <Drop value={kind} options={["All", ...favoriteKinds] as const} onChange={setKind} label="Category" />
          </div>

          <div className="reveal mt-5">
            {shown.length ? <FavoritesList items={shown} /> : <p className="text-[14px] text-muted">Nothing matches.</p>}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
