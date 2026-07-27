export type GalleryItem = { src: string; id: string; ratio: number };

/**
 * Turn an `import.meta.glob` result + a dimensions manifest into ordered gallery
 * items. Sorts by filename (number-prefixed), and carries each image's aspect
 * ratio so tiles can reserve height before the image loads (real lazy-loading).
 */
export function buildItems(
  modules: Record<string, string>,
  dims: Record<string, [number, number]>
): GalleryItem[] {
  return Object.entries(modules)
    // Only pure-numeric names (01.webp, 02.webp …). Guards against digit-leading
    // junk like Apple Photos UUIDs (02FCEA8D….jpeg) that the glob can partial-match.
    .filter(([path]) => /^\d+\.\w+$/.test(path.split("/").pop()!))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, src]) => {
      const id = path.split("/").pop()!;
      const [w, h] = dims[id] ?? [1, 1];
      return { src, id, ratio: w / h };
    });
}
