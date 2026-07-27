import { useEffect } from "react";

/**
 * Adds the `in` class to any `.reveal` element when it scrolls into view.
 * Pass a value that changes on navigation (e.g. the pathname) so the observer
 * re-attaches to the new page's `.reveal` elements after a route change.
 */
export function useReveal(dep?: unknown) {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dep]);
}
