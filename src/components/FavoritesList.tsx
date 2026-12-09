import { useRef, useState } from "react";
import { favorites, type Favorite } from "../content/favorites";
import { HighlightList } from "./HighlightList";
import "./projects.css";

/** Rows of favourites with a tip that follows the pointer; each row opens the site. */
export function FavoritesList({ items = favorites }: { items?: Favorite[] }) {
  const box = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<Favorite | null>(null);

  const follow = (e: React.PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || !tip.current) return;
    tip.current.style.setProperty("--px", `${e.clientX - r.left + 20}px`);
    tip.current.style.setProperty("--py", `${e.clientY - r.top}px`);
  };

  return (
    <div ref={box} className="relative" onPointerMove={follow} onPointerLeave={() => setHot(null)}>
      <HighlightList
        className="-mx-3 flex flex-col text-[14px] font-normal leading-[1.55]"
        itemClassName="fav-row"
        items={items.map((f) => ({
          key: f.name,
          href: f.url,
          external: true,
          children: (
            <span className="contents" onMouseEnter={() => setHot(f)}>
              <span className="k">{f.kind}</span>
              <span className="n">{f.name}</span>
              <span className="d">{f.note}</span>
            </span>
          ),
        }))}
      />
      <div ref={tip} className="fav-tip" data-on={hot ? "true" : "false"} aria-hidden="true">
        {hot && (
          <>
            <b>{hot.name}</b>
            {hot.note}
          </>
        )}
      </div>
    </div>
  );
}
