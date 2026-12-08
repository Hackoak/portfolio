import { site } from "../site.config";
import { experiences } from "../content/experience";
import { summary, phone, skillGroups } from "../content/resume";
import { education, awards } from "../content/background";
import { projects } from "../content/projects";
import { renderInline } from "../lib/markdown";

/**
 * The CV as a page, not just a file: the same résumé the PDF carries, set in the
 * site's reading column so it can be skimmed on a phone and linked to directly.
 * The PDF stays one click away in the header row.
 *
 * Roles come from `content/experience.ts` and skills from `content/resume.ts`,
 * so this page, /experience, and the PDF stay in step by construction.
 */

const email = site.socials.find((s) => s.kind === "email");

/** The three selected case studies, in the order Experience lists them. */
const selectedWork = (experiences[0]?.caseStudies ?? [])
  .flatMap((group) => group.items)
  .filter((item) => item.href);

const contact = [site.location.label, email?.handle, phone].filter(Boolean) as string[];

const linkClass =
  "inline-flex items-baseline gap-1 no-underline transition-opacity duration-150 ease-geist hover:opacity-60 focus-visible:opacity-60";

export function Resume() {
  return (
    <main id="main" className="pb-24 pt-28 sm:pt-20">
      <div className="col">
        {/* Header — who this CV belongs to, and how to reach them. */}
        <h1 className="reveal text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
          {site.name}
        </h1>
        <p className="reveal mt-1.5 text-[14px] font-medium leading-[1.5] text-muted">{site.role}</p>
        <p className="reveal mt-3 text-[13px] leading-[1.6] text-faint">
          {contact.map((line, i) => (
            <span key={line}>
              {i > 0 && <span aria-hidden> · </span>}
              {line}
            </span>
          ))}
        </p>

        <div className="reveal mt-4 flex flex-wrap items-center gap-[22px] text-[13px] font-normal text-gray-1000">
          {site.socials
            .filter((s) => s.kind !== "email")
            .map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener" className={linkClass}>
                {s.label} <span aria-hidden className="text-quiet">↗</span>
              </a>
            ))}
          {site.resume && (
            <a href={site.resume} target="_blank" rel="noopener" className="underline underline-offset-2">
              Download PDF
            </a>
          )}
        </div>

        {/* Summary */}
        <section className="reveal mt-12 border-t border-gray-alpha-300 pt-8">
          <h2 className="text-[12px] font-medium leading-[1.4] text-muted">Summary</h2>
          <p className="mt-3 text-[14px] leading-[1.65] text-gray-1000">{summary}</p>
        </section>

        {/* Experience */}
        <section className="reveal mt-12 border-t border-gray-alpha-300 pt-8">
          <h2 className="text-[12px] font-medium leading-[1.4] text-muted">Experience</h2>
          <div className="mt-7 flex flex-col gap-9">
            {experiences.map((role) => (
              <article key={role.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-[14px] font-medium leading-[1.4] text-gray-1000">
                    {role.company}
                    <span className="font-normal text-muted"> · {role.title}</span>
                  </h3>
                  <p className="text-[12px] leading-[1.4] tabular-nums text-faint">
                    {role.dates.from}–{role.dates.to}
                  </p>
                </div>
                {role.bullets.length > 0 && (
                  <ul className="mt-3 flex flex-col gap-2.5">
                    {role.bullets.map((bullet, i) => (
                      <li key={i} className="flex gap-2.5 text-[14px] leading-[1.65] text-muted">
                        <span aria-hidden className="select-none text-quiet">·</span>
                        <span>{renderInline(bullet)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Selected work */}
        {selectedWork.length > 0 && (
          <section className="reveal mt-12 border-t border-gray-alpha-300 pt-8">
            <h2 className="text-[12px] font-medium leading-[1.4] text-muted">Selected work</h2>
            <div className="mt-6 flex flex-col gap-5">
              {selectedWork.map((item) => (
                <p key={item.title} className="text-[14px] leading-[1.65] text-muted">
                  <a href={item.href} target="_blank" rel="noopener" className="group">
                    <span className="font-medium text-gray-1000 transition-opacity duration-150 ease-geist group-hover:opacity-60">
                      {item.shortTitle ?? item.title}
                    </span>
                    <span aria-hidden> · </span>
                  </a>
                  {item.body}
                </p>
              ))}
            </div>
          </section>
        )}

        {[
          { heading: "Projects", rows: projects.map((p) => ({ title: p.title, detail: p.body, when: "" })) },
          { heading: "Education", rows: education },
          { heading: "Awards", rows: awards },
        ].map(({ heading, rows }) => (
          <section key={heading} id={heading.toLowerCase()} className="reveal mt-12 border-t border-gray-alpha-300 pt-8">
            <h2 className="text-[12px] font-medium leading-[1.4] text-muted">{heading}</h2>
            <ul className="mt-6 flex flex-col gap-3">
              {rows.map((row) => (
                <li key={row.title} className="flex items-baseline justify-between gap-4 text-[14px] leading-[1.6]">
                  <p className="text-muted">
                    <span className="font-medium text-gray-1000">{row.title}</span> · {row.detail}
                  </p>
                  <span className="shrink-0 text-[12px] text-faint">{row.when}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* Skills */}
        <section className="reveal mt-12 border-t border-gray-alpha-300 pt-8">
          <h2 className="text-[12px] font-medium leading-[1.4] text-muted">Skills</h2>
          <dl className="mt-6 flex flex-col gap-4">
            {skillGroups.map((group) => (
              <div key={group.label} className="grid gap-1 sm:grid-cols-[150px_1fr] sm:gap-6">
                <dt className="text-[13px] leading-[1.6] text-faint">{group.label}</dt>
                <dd className="text-[14px] leading-[1.6] text-muted">{group.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
