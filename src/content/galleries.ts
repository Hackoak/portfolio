import { buildItems, type GalleryItem } from "../lib/gallery";
import { playgroundDims } from "./playgroundDims";
import { snapsDims } from "./snapsDims";

/**
 * The image walls, collected once and shared.
 *
 * Add work by dropping number-prefixed files into the folder (01.png, 02.jpg, …)
 * and running `npm run images` — that resizes them to web scale and regenerates
 * the dimension manifests the grids use to reserve each tile's height. There's
 * no list to hand-edit; the number prefix sets the order and keeps stray exports
 * (raw full-res files, iCloud "#…" duplicates) out of the grid.
 *
 * The globs live here rather than in the pages because three places want them:
 * each gallery page, and the home page folders, whose preview cards are just the
 * first four tiles. Globbing once means the home page can never drift out of
 * sync with what's actually in the folder.
 */
const glob = (modules: Record<string, string>, dims: Record<string, [number, number]>) =>
  buildItems(modules, dims);

export const playground: GalleryItem[] = glob(
  import.meta.glob("../assets/playground/[0-9]*.{png,jpg,jpeg,webp,avif,svg}", {
    eager: true,
    query: "?url",
    import: "default",
  }) as Record<string, string>,
  playgroundDims
);

export const snaps: GalleryItem[] = glob(
  import.meta.glob("../assets/snaps/[0-9]*.{png,jpg,jpeg,webp,avif,svg}", {
    eager: true,
    query: "?url",
    import: "default",
  }) as Record<string, string>,
  snapsDims
);
