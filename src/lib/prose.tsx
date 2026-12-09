import { renderInline } from "./markdown";
import type { Block } from "../content/writing";

/**
 * Renders a post body (Block[]) as long-form typography. Reading measure is the
 * page's 640px column; type is a touch larger and more open than UI copy so it
 * sits comfortably for paragraphs at a time. Each block reveals on scroll.
 */
export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[16px] leading-[1.75] text-gray-1000">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "lead":
          case "p":
            return (
              <p key={i} className="reveal mb-6">
                {renderInline(b.text)}
              </p>
            );
          case "h2":
            return (
              <h2
                key={i}
                id={(b as { id?: string }).id}
                className="reveal mt-11 scroll-mt-24 mb-3 text-[19px] font-medium leading-[1.3] tracking-[-0.015em] text-gray-1000"
              >
                {renderInline(b.text)}
              </h2>
            );
          case "quote":
            return (
              <blockquote
                key={i}
                className="reveal my-8 border-l-2 border-gray-alpha-300 pl-5 text-[19px] leading-[1.5] tracking-[-0.01em] text-gray-900"
              >
                {renderInline(b.text)}
                {b.cite && <cite className="mt-2 block text-[13px] not-italic text-quiet">— {b.cite}</cite>}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={i} className="reveal mb-6 list-disc space-y-2 pl-5 marker:text-gray-500">
                {b.items.map((it, j) => (
                  <li key={j}>{renderInline(it)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="reveal mb-6 list-decimal space-y-2 pl-5 marker:text-gray-500">
                {b.items.map((it, j) => (
                  <li key={j}>{renderInline(it)}</li>
                ))}
              </ol>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
