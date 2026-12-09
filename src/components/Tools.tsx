import { site } from "../site.config";
import { draftTools } from "../content/drafts";
import { Stack } from "./Stack";
import { DraftNote } from "./DraftNote";

/** The stack on the home page; the same list sits on /experience. */
export function Tools() {
  return (
    <section id="stack" className="py-9">
      <div className="col">
        <h2 className="mb-6 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
          {site.headings.stack}
        </h2>
        <Stack />
        {draftTools && (
          <div className="mt-6">
            <DraftNote>
              <p>{draftTools}</p>
            </DraftNote>
          </div>
        )}
      </div>
    </section>
  );
}
