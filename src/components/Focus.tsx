import { site } from "../site.config";
import { capabilities, has } from "../content";
import { CapabilityIcon } from "./CapabilityIcon";
import { HighlightList } from "./HighlightList";

/**
 * What I do, as the same sliding-highlight list the rest of the page uses. Each
 * row opens its paragraph on /experience, so the home page stays a skim and the
 * detail is one click away.
 */
export function Focus() {
  if (!capabilities.length) return null;

  return (
    <section id="focus" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
          {site.headings.focus}
        </h2>
        <HighlightList
          className="reveal -mx-3 flex flex-col text-[14px] font-normal leading-[1.55]"
          itemClassName="group flex items-start gap-3 px-3 py-3"
          items={capabilities.map((c) => ({
            key: c.id,
            to: has.experience ? `/experience#${c.id}` : undefined,
            children: (
              <>
                <span className="mt-[3px]">
                  <CapabilityIcon id={c.id} />
                </span>
                <span className="min-w-0">
                  <span className="block text-gray-1000">{c.title}</span>
                  <span className="mt-0.5 block text-muted">{c.body.split(". ")[0].replace(/\.$/, "")}.</span>
                </span>
              </>
            ),
          }))}
        />
      </div>
    </section>
  );
}
