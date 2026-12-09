import { useRef, useState } from "react";
import { favorites, type Favorite } from "../content/favorites";
import { previews } from "../content/favoritePreviews";
import "./favorites.css";

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
const icon = (url: string) => `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`;

const CARD_W = 232;
const CARD_H = 131;

/**
 * Favourites as quiet rows: icon, name, note and domain. Hovering one dims the
 * rest, underlines its name and floats its social card to the left of the list,
 * gliding between rows. Where there's no room on the left the card follows the
 * pointer instead.
 */
export function FavoritesList({ items = favorites }: { items?: Favorite[] }) {
  const list = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const [hot, setHot] = useState<Favorite | null>(null);

  const place = (row: HTMLElement, e?: React.PointerEvent) => {
    const box = list.current?.getBoundingClientRect();
    const el = card.current;
    if (!box || !el) return;
    const roomLeft = box.left >= CARD_W + 28;
    let x: number, y: number;
    if (roomLeft) {
      const r = row.getBoundingClientRect();
      x = -CARD_W - 24;
      y = r.top - box.top + r.height / 2 - CARD_H / 2;
    } else {
      x = Math.min((e?.clientX ?? box.left) - box.left + 24, box.width - CARD_W);
      y = (e?.clientY ?? box.top) - box.top + 18;
    }
    el.dataset.glide = seen.current && roomLeft ? "true" : "false";
    el.style.transform = `translate(${x}px, ${y}px)`;
    seen.current = true;
  };

  const enter = (f: Favorite) => (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === "touch") return;
    setHot(f);
    place(e.currentTarget, e);
  };
  const shot = hot ? previews[hot.url] : undefined;

  return (
    <div
      ref={list}
      className="favs"
      data-hovering={hot ? "true" : undefined}
      onPointerLeave={() => {
        setHot(null);
        seen.current = false;
      }}
      onPointerMove={(e) => {
        if (hot && card.current && card.current.dataset.glide === "false") {
          const row = (e.target as HTMLElement).closest("a");
          if (row) place(row, e);
        }
      }}
    >
      {items.map((f) => (
        <a
          key={f.name}
          href={f.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="fav"
          data-active={hot?.name === f.name ? "true" : undefined}
          onPointerEnter={enter(f)}
        >
          <span className="ic"><img src={icon(f.url)} alt="" width={20} height={20} loading="lazy" /></span>
          <span className="nm">{f.name}</span>
          <span className="sl" aria-hidden="true">/</span>
          <span className="nt">{f.note}</span>
          <span className="dm">{host(f.url)}</span>
        </a>
      ))}
      <div ref={card} className="favcard" data-on={hot ? "true" : "false"} aria-hidden="true">
        {hot && (shot ? <img key={shot} src={shot} alt="" /> : (
          <span className="blank">
            <img src={icon(hot.url)} alt="" width={28} height={28} />
            <span>{hot.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
