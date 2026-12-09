import type { ReactNode } from "react";

/**
 * Line icons for the capability headings, keyed by capability id. Drawn to the
 * same rules as the dock icons — 24x24 box, 1.7 stroke, round joins — so they
 * read as one family. Silhouettes are deliberately unalike (clip, shapes,
 * terminal, lens, strata) since they sit in a vertical list where similar
 * outlines would blur together.
 */
const PATHS: Record<string, ReactNode> = {
  product: (
    <>
      <rect x="4.5" y="4.5" width="15" height="16.5" rx="2.2" />
      <path d="M9.2 4.5V3.6A1.6 1.6 0 0 1 10.8 2h2.4a1.6 1.6 0 0 1 1.6 1.6v.9" />
      <path d="M8.8 11h6.4M8.8 14.6h4" />
    </>
  ),
  design: (
    <>
      <rect x="3" y="3" width="9.8" height="9.8" rx="1.8" />
      <circle cx="15.6" cy="15.6" r="5.4" />
    </>
  ),
  build: (
    <>
      <rect x="2.5" y="4" width="19" height="16" rx="2.4" />
      <path d="M6.8 10.2l2.6 1.9-2.6 1.9" />
      <path d="M12.4 14.4h4.8" />
    </>
  ),
  // A pointer, not another framed rectangle: Build is already a wide rect, and
  // two rects in one list would read as the same icon twice.
  prototype: <path d="M4.2 3.6 12 20.4l2.5-7.4 7.3-2.6L4.2 3.6Z" />,
  "research-and-strategy": (
    <>
      <circle cx="10.6" cy="10.6" r="6.6" />
      <path d="M15.4 15.4 21 21" />
    </>
  ),
  data: <path d="M4 20V11M10 20V4M16 20v-6M22 20H2" />,
  ai: (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
      <path d="M7 6.8l3.2 4M7 17.2l3.2-4M14 12h3" />
    </>
  ),
  cloud: <path d="M7 18.5h10a4.2 4.2 0 0 0 .6-8.4A5.8 5.8 0 0 0 6.4 9.4 4.6 4.6 0 0 0 7 18.5Z" />,
  security: <path d="M12 2.8 4.5 5.8v5.4c0 4.7 3.2 8.4 7.5 10 4.3-1.6 7.5-5.3 7.5-10V5.8L12 2.8Z" />,
  domains: (
    <>
      <path d="M12 2.8 3 7.4l9 4.6 9-4.6-9-4.6Z" />
      <path d="M3 12.3l9 4.6 9-4.6" />
      <path d="M3 16.9l9 4.6 9-4.6" />
    </>
  ),
};

export function CapabilityIcon({ id }: { id: string }) {
  const paths = PATHS[id];
  if (!paths) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-4 w-4 shrink-0 text-quiet"
    >
      {paths}
    </svg>
  );
}
