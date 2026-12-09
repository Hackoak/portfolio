import { site } from "../site.config";
import { coordinates } from "../lib/place";
import { apart, useVisits } from "./footer/visits";

/**
 * The place name, underlined; hover or focus reveals its coordinates in a small
 * glass tag. Works as plain text for anyone who never hovers.
 */
export function Place({ className = "" }: { className?: string }) {
  const away = apart(useVisits()?.you ?? {});
  return (
    <span
      tabIndex={0}
      aria-label={`${site.location.label}, ${coordinates}`}
      className={`group/place relative cursor-default underline decoration-dotted underline-offset-[3px] outline-none ${className}`}
    >
      {site.location.label.split(",")[0]}
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 top-full z-30 mt-2 origin-top-left scale-95 whitespace-nowrap rounded-md bg-gray-1000 px-2 py-1 font-mono text-[10.5px] font-normal leading-none text-background-100 no-underline opacity-0 shadow-[0_4px_10px_-4px_rgba(0,0,0,0.3)] transition-[opacity,transform] duration-150 ease-out group-hover/place:scale-100 group-hover/place:opacity-100 group-focus-visible/place:scale-100 group-focus-visible/place:opacity-100"
      >
        {coordinates}
        {away && <span className="mt-1 block text-[10px] opacity-70">{away}</span>}
      </span>
    </span>
  );
}
