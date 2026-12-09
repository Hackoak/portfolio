import { useRef, useState } from "react";
import { favorites, type Favorite } from "../content/favorites";
import { previews } from "../content/favoritePreviews";
import { HighlightList } from "./HighlightList";
import "./favorites.css";

const icon = (url: string) => `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`;
const CARD_W = 232;
const CARD_H = 131;

/**
 * Rows of favourites, each with its logo. Over a row the others fade, and the
 * site's social card floats to the left of the list, gliding from row to row.
 * Where there's no room on the left it follows the pointer instead.
 */
export function FavoritesList({ items = favorites }: { items?: Favorite[] }) {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const [hot, setHot] = useState<Favorite | null>(null);

  const place = (row: HTMLElement | null, e?: React.PointerEvent | React.MouseEvent) => {
    const b = box.current?.getBoundingClientRect();
    const el = card.current;
    if (!b || !el || !row) return;
    const roomLeft = b.left >= CARD_W + 28;
    let x: number, y: number;
    if (roomLeft) {
      const r = row.getBoundingClientRect();
      x = -CARD_W - 24;
      y = r.top - b.top + r.height / 2 - CARD_H / 2;
    } else {
      x = Math.min((e?.clientX ?? b.left) - b.left + 24, b.width - CARD_W);
      y = (e?.clientY ?? b.top) - b.top + 18;
    }
    el.dataset.glide = seen.current && roomLeft ? "true" : "false";
    el.style.transform = `translate(${x}px, ${y}px)`;
    seen.current = true;
  };

  const shot = hot ? previews[hot.url] : undefined;

  return (
    <div
      ref={box}
      className="favs relative"
      data-hovering={hot ? "true" : undefined}
      onPointerLeave={() => {
        setHot(null);
        seen.current = false;
      }}
      onPointerMove={(e) => {
        if (hot && card.current?.dataset.glide === "false") place((e.target as HTMLElement).closest("a"), e);
      }}
    >
      <HighlightList
        className="-mx-3 flex flex-col text-[14px] font-normal leading-[1.55]"
        itemClassName="fav-row"
        items={items.map((f) => ({
          key: f.name,
          href: f.url,
          external: true,
          children: (
            <span
              className="contents"
              onMouseEnter={(e) => {
                setHot(f);
                place(e.currentTarget.closest("a"), e);
              }}
            >
              <span className="ic"><img src={icon(f.url)} alt="" width={20} height={20} loading="lazy" /></span>
              <span className="k">{f.kind}</span>
              <span className="n">{f.name}</span>
              <span className="d">{f.note}</span>
            </span>
          ),
        }))}
      />
      <div ref={card} className="favcard" data-on={hot ? "true" : "false"} aria-hidden="true">
        {hot &&
          (shot ? (
            <img key={shot} src={shot} alt="" />
          ) : (
            <span className="blank">
              <img src={icon(hot.url)} alt="" width={28} height={28} />
              <span>{hot.name}</span>
            </span>
          ))}
      </div>
    </div>
  );
}
