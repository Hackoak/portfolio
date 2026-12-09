import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../site.config";
import { favorites, favoriteKinds, type FavKind } from "../content/favorites";
import { FavoritesList } from "../components/FavoritesList";
import { Footer } from "../components/Footer";

type Sort = "latest" | "oldest" | "az";
const chip = "rounded-full border px-2.5 py-0.5 text-[12px] transition-colors duration-150";

/** Every favourite: search, filter by kind, sort. */
export function FavoritesPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<FavKind | "All">("All");
  const [sort, setSort] = useState<Sort>("latest");

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    const list = favorites.filter(
      (f) => (kind === "All" || f.kind === kind) && (!n || `${f.name} ${f.note}`.toLowerCase().includes(n)),
    );
    if (sort === "oldest") return [...list].reverse();
    if (sort === "az") return [...list].sort((a, b) => a.name.localeCompare(b.name));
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
          <p className="reveal mt-3 text-[14px] text-muted">Sites, apps, people and things worth your time. {favorites.length} and counting.</p>

          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            aria-label="Search favourites"
            className="reveal mt-6 h-9 w-full rounded-lg border border-gray-alpha-300 bg-transparent px-3 text-[14px] text-gray-1000 outline-none placeholder:text-faint focus:border-gray-alpha-500"
          />
          <div className="reveal mt-3 flex flex-wrap items-center gap-2">
            {(["All", ...favoriteKinds] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                aria-pressed={kind === k}
                className={`${chip} ${kind === k ? "border-gray-1000 text-gray-1000" : "border-gray-alpha-300 text-muted"}`}
              >
                {k}
              </button>
            ))}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort"
              className="ml-auto h-7 rounded-md border border-gray-alpha-300 bg-transparent px-2 text-[12px] text-muted"
            >
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
              <option value="az">A–Z</option>
            </select>
          </div>

          <div className="mt-6">
            {shown.length ? <FavoritesList items={shown} /> : <p className="text-[14px] text-muted">Nothing matches.</p>}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
