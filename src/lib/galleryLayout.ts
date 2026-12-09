import { useEffect, useState } from "react";

/** How a gallery page lays its photos out: the wall, the camera roll, or scattered stacks. */
export type GalleryLayout = "grid" | "roll" | "stack";

let current: GalleryLayout = "grid";
const listeners = new Set<(layout: GalleryLayout) => void>();

export function getGalleryLayout(): GalleryLayout {
  return current;
}

export function setGalleryLayout(next: GalleryLayout) {
  if (next === current) return;
  current = next;
  for (const listener of listeners) listener(next);
}

export function onGalleryLayoutChange(listener: (layout: GalleryLayout) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Read and write the shared layout. The switcher dock and the gallery sit in
 * different corners of the tree, so they meet in this one piece of state rather
 * than passing props through the router.
 */
export function useGalleryLayout() {
  const [layout, setLayout] = useState<GalleryLayout>(getGalleryLayout);

  useEffect(() => {
    // Read again after mount in case the first snapshot raced a change.
    setLayout(getGalleryLayout());
    return onGalleryLayoutChange(setLayout);
  }, []);

  return { layout, pickLayout: setGalleryLayout };
}
