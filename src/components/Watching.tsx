import { site } from "../site.config";
import { widget } from "../lib/assets";

/**
 * The wide image near the foot of the home page. Needs both halves to exist —
 * the config entry that describes it and the file itself — so removing either
 * one takes the section with it rather than leaving an alt-text ghost.
 */
export function Watching() {
  if (!site.nowPlaying || !widget) return null;

  return (
    <section id="watching" className="py-9">
      <div className="col">
        <div className="reveal">
          <img
            src={widget}
            alt={site.nowPlaying.alt}
            loading="lazy"
            decoding="async"
            className="mx-auto block w-[65%]"
          />
          {site.nowPlaying.caption && (
            <p className="mt-4 text-center text-[14px] font-medium text-gray-800">
              {site.nowPlaying.caption}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
