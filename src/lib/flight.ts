import { useSyncExternalStore } from "react";

/** Whether the flight game has been expanded out of its popover into the banner behind the name. */
let expanded = false;
const subs = new Set<() => void>();

export const setGameExpanded = (v: boolean) => {
  if (v === expanded) return;
  expanded = v;
  subs.forEach((f) => f());
};
export const useGameExpanded = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => expanded, () => false);
