import { Link } from "react-router-dom";
import { site } from "../site.config";
import { favorites, favoritesSummary } from "../content/favorites";
import { FavoritesList } from "./FavoritesList";

/** The first few favourites on the home page, with a way through to all of them. */
export function FavoritesSection() {
  if (!favorites.length) return null;
  return (
    <section id="favorites" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{site.headings.favorites}</h2>
        <p className="reveal mb-4 text-[14px] leading-[1.65] text-gray-900">{favoritesSummary}</p>
        <div className="reveal">
          <FavoritesList items={favorites.slice(0, 8)} />
        </div>
        <Link to="/favorites" className="mt-4 inline-block text-[14px] text-gray-1000 transition-opacity duration-150 hover:opacity-60">
          See all {favorites.length} <span aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}
