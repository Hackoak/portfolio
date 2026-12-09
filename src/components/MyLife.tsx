import { site } from "../site.config";
import { draftLife } from "../content/drafts";
import { DraftNote } from "./DraftNote";

export function MyLife() {
  const paragraphs = site.life?.paragraphs ?? [];
  if (!paragraphs.length && !draftLife.length) return null;

  return (
    <section id="life" className="py-9 text-[14px]">
      <div className="col">
        <h2 className="mb-5 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
          {site.headings.life}
        </h2>
        {paragraphs.length ? (
          <div className="reveal flex flex-col gap-4 font-normal leading-[1.65] text-gray-1000">
            {paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        ) : (
          <DraftNote>
            {draftLife.map((prompt) => (
              <p key={prompt}>{prompt}</p>
            ))}
          </DraftNote>
        )}
      </div>
    </section>
  );
}
