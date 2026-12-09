import { useSyncExternalStore } from "react";
import { site } from "../site.config";

/** What the top banner shows in place of its scene: a title in dots over a flat colour. */
export type BannerCard = { key: string; title: string; sub?: string; color?: string };

let current: BannerCard | null = null;
const subs = new Set<() => void>();

export const getBanner = () => current;
export const useBannerCard = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), getBanner, () => null);

export function setBanner(card: BannerCard | null) {
  if (current?.key === card?.key) return;
  current = card;
  document.documentElement.toggleAttribute("data-banner-on", Boolean(card));
  subs.forEach((f) => f());
  document.dispatchEvent(new Event("banner:change"));
}

let mainOnScreen = true;
export const setBannerOnScreen = (v: boolean) => {
  if (v === mainOnScreen) return;
  mainOnScreen = v;
  subs.forEach((f) => f());
};
/** True when a card is showing but the main banner has scrolled out of view: time for the docked copy. */
export const useBannerDocked = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => Boolean(current) && !mainOnScreen, () => false);

/** Put on a row's inner wrapper: hovering or focusing it swaps the banner to this card. */
export const bannerProps = (card: BannerCard) => (site.effects.topBanner ? { "data-banner": JSON.stringify(card) } : {});

/** Flat colour for a Tailwind `bg-<colour>-<shade>` tone class. */
const TONES: Record<string, string> = {
  teal: "#0f766e", indigo: "#4338ca", blue: "#1d4ed8", violet: "#6d28d9", rose: "#be123c",
  amber: "#b45309", emerald: "#047857", sky: "#0369a1", slate: "#334155", orange: "#c2410c",
};
export const toneHex = (tone: string) => TONES[tone.match(/bg-([a-z]+)-/)?.[1] ?? ""] ?? "#52525b";

/**
 * One listener for the whole page: pointer or keyboard focus entering any
 * `[data-banner]` element switches the banner; leaving it switches back. Touch
 * is ignored, so a tap never leaves a card stuck on.
 */
export function watchBannerTargets(): () => void {
  let active: Element | null = null;
  const show = (el: Element | null) => {
    if (el === active) return;
    active?.removeAttribute("data-on");
    active = el;
    if (!el) return setBanner(null);
    el.setAttribute("data-on", "");
    try {
      setBanner(JSON.parse(el.getAttribute("data-banner") || "null"));
    } catch {
      setBanner(null);
    }
  };
  const over = (e: PointerEvent) => e.pointerType !== "touch" && show((e.target as Element)?.closest?.("[data-banner]") ?? null);
  const focus = (e: FocusEvent) => {
    const el = (e.target as Element)?.closest?.("[data-banner]") ?? null;
    if (el && (e.target as HTMLElement).matches?.(":focus-visible")) show(el);
  };
  const blur = () => show(null);
  const leave = (e: PointerEvent) => !e.relatedTarget && show(null);
  document.addEventListener("pointerover", over, { passive: true });
  document.addEventListener("pointerout", leave, { passive: true });
  document.addEventListener("focusin", focus);
  document.addEventListener("focusout", blur);
  window.addEventListener("blur", blur);
  return () => {
    document.removeEventListener("pointerover", over);
    document.removeEventListener("pointerout", leave);
    document.removeEventListener("focusin", focus);
    document.removeEventListener("focusout", blur);
    window.removeEventListener("blur", blur);
    show(null);
  };
}
