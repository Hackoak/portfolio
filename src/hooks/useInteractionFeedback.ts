import { useEffect } from "react";
import { unlockAudio, playHover, playClick } from "../lib/feedback";

const SELECTOR = "a, button, [role='button'], summary";

/**
 * Global hover/click feedback for interactive elements. Plays a soft tick on
 * mouse hover and a click sound + haptic on activation. Delegated from the
 * document so it covers every link/button without per-element wiring.
 */
export function useInteractionFeedback(): void {
  useEffect(() => {
    let lastHover: Element | null = null;

    const onPointerDown = () => unlockAudio();

    const onOver = (e: PointerEvent) => {
      // Only mouse hovers — touch has no hover, and we don't want a tick on tap.
      if (e.pointerType && e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest?.(SELECTOR) ?? null;
      if (el === lastHover) return;
      lastHover = el;
      if (el) playHover();
    };

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(SELECTOR);
      if (!el) return;
      playClick();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick);
    };
  }, []);
}
