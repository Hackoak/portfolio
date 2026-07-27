import type { GalleryItem } from "../lib/gallery";

/**
 * Shared image wall used by Playground and Snaps: a full-bleed CSS-columns
 * masonry on a grey field, borderless/shadowless square-cornered frames, 4px
 * gaps. Each tile reserves its aspect ratio up front so `loading="lazy"` only
 * fetches on-screen frames.
 */
export function Gallery({
  items,
  emptyText = "Nothing here yet.",
}: {
  items: GalleryItem[];
  emptyText?: string;
}) {
  return (
    <main id="main" className="min-h-[100dvh] bg-gray-100 p-1 pb-28">
      {items.length === 0 ? (
        <div className="flex min-h-[80vh] flex-col items-center justify-center text-center">
          <p className="text-[14px] text-gray-800">{emptyText}</p>
        </div>
      ) : (
        <div className="columns-3 gap-1 sm:columns-4">
          {items.map((d) => (
            <figure
              key={d.id}
              className="mb-1 overflow-hidden break-inside-avoid"
              style={{ aspectRatio: String(d.ratio) }}
            >
              <img
                src={d.src}
                alt=""
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-cover"
              />
            </figure>
          ))}
        </div>
      )}
    </main>
  );
}
