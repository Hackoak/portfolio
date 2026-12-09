import { Link } from "react-router-dom";
import { site } from "../site.config";
import { snaps } from "../content/galleries";
import { PhotoStacks } from "./PhotoStacks";

const SHOWN = 10;

/** A board of tilted photo stacks on the home page, with a way through to the whole gallery. */
export function PhotosSection() {
  if (!snaps.length) return null;
  return (
    <section id="photos" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{site.headings.photos}</h2>
        <div className="reveal">
          <PhotoStacks items={snaps.slice(0, SHOWN)} embedded />
        </div>
        {snaps.length > SHOWN && (
          <Link to="/snaps" className="mt-4 inline-block text-[14px] text-gray-1000 transition-opacity duration-150 hover:opacity-60">
            See all {snaps.length} <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </section>
  );
}
