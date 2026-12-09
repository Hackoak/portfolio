import { useEffect, useRef, useState } from "react";
import { favorites, type Favorite } from "../content/favorites";
import { previews } from "../content/favoritePreviews";
import { HighlightList } from "./HighlightList";
import "./favorites.css";

const icon = (url: string) => `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`;
const CARD_W = 240;
const IMG_W = 232;
const GAP = 24;
const FALLBACK_RATIO = 1.91;

/** The image's own width / height, so the card can take its shape. Wide pictures sit at the default; very tall ones stop at 0.8. */
const heightFor = (ratio: number | undefined) => Math.round(IMG_W / Math.max(ratio || FALLBACK_RATIO, 0.8));

/** Decode every preview once the browser is idle, learning each one's aspect ratio. */
function useRatios() {
  const [ratios, setRatios] = useState<Record<string, number>>({});
  useEffect(() => {
    let dead = false;
    const run = () => {
      for (const src of new Set(Object.values(previews))) {
        const img = new Image();
        img.referrerPolicy = "no-referrer";
        img.src = src;
        img
          .decode()
          .then(() => img.naturalWidth / img.naturalHeight)
          .catch(() => 0)
          .then((r) => !dead && setRatios((p) => ({ ...p, [src]: r })));
      }
    };
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(run, { timeout: 2000 });
      return () => {
        dead = true;
        cancelIdleCallback(id);
      };
    }
    const t = setTimeout(run, 300);
    return () => {
      dead = true;
      clearTimeout(t);
    };
  }, []);
  return ratios;
}

/**
 * Rows of favourites, each with its logo. Over a row the others fade, and the
 * site's social card floats to the left of the list: a framed card that takes
 * the picture's own shape, grows or shrinks between rows, and cross-fades the
 * image. Where there's no room on the left it follows the pointer instead.
 */
export function FavoritesList({ items = favorites }: { items?: Favorite[] }) {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const ratios = useRatios();
  const [hot, setHot] = useState<Favorite | null>(null);

  const src = hot ? previews[hot.url] : undefined;
  const failed = src !== undefined && ratios[src] === 0;
  const h = heightFor(src && !failed ? ratios[src] : undefined);

  const place = (row: HTMLElement | null, height: number, e?: React.PointerEvent | React.MouseEvent) => {
    const b = box.current?.getBoundingClientRect();
    const el = card.current;
    if (!b || !el || !row) return;
    const roomLeft = b.left >= CARD_W + GAP + 4;
    let x: number, y: number;
    if (roomLeft) {
      const r = row.getBoundingClientRect();
      x = -CARD_W - GAP;
      y = r.top - b.top + r.height / 2 - (height + 8) / 2;
    } else {
      x = Math.min((e?.clientX ?? b.left) - b.left + 24, b.width - CARD_W);
      y = (e?.clientY ?? b.top) - b.top + 18;
    }
    el.dataset.glide = seen.current ? "true" : "false";
    el.dataset.side = roomLeft ? "left" : "cursor";
    el.style.transform = `translate(${x}px, ${y}px)`;
    seen.current = true;
  };

  // Re-centre when the card's height changes (the image's ratio arrives, or the row changes).
  const row = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (hot && row.current && card.current?.dataset.side === "left") place(row.current, h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h, hot]);

  return (
    <div
      ref={box}
      className="favs relative"
      data-hovering={hot ? "true" : undefined}
      onPointerLeave={() => {
        setHot(null);
        seen.current = false;
      }}
      onPointerOver={(e) => {
        if (e.pointerType === "touch") return;
        const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a.fav-row");
        const list = box.current;
        if (!a || !list) return;
        const f = items[[...list.querySelectorAll("a.fav-row")].indexOf(a)];
        if (!f || f === hot) return;
        row.current = a;
        const s = previews[f.url];
        place(a, heightFor(s && ratios[s] ? ratios[s] : undefined), e);
        setHot(f);
      }}
      onPointerMove={(e) => {
        if (hot && card.current?.dataset.side === "cursor") place((e.target as HTMLElement).closest("a"), h, e);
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
            <span className="contents">
              <span className="ic"><img src={icon(f.url)} alt="" width={20} height={20} loading="lazy" /></span>
              <span className="k">{f.kind}</span>
              <span className="n">{f.name}</span>
              <span className="d">{f.note}</span>
            </span>
          ),
        }))}
      />
      <div ref={card} className="favcard" aria-hidden="true">
        <div className="fc-in" data-on={hot ? "true" : "false"} style={{ height: h + 8 }}>
          <div className="fc-img">
            {Object.entries(previews).map(([url, s]) => (
              <img key={url} src={s} alt="" referrerPolicy="no-referrer" decoding="async" style={{ opacity: hot?.url === url && !failed ? 1 : 0 }} />
            ))}
            {hot && (!src || failed) && (
              <span className="blank">
                <img src={icon(hot.url)} alt="" width={28} height={28} style={{ opacity: 1, position: "static", width: 28, height: 28 }} />
                <span>{hot.name}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
