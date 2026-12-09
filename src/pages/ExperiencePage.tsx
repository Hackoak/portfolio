import { useCallback, useMemo } from "react";
import { useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { CapabilityIcon } from "../components/CapabilityIcon";
import { Stack } from "../components/Stack";
import { SectionNav, SectionNavCompact, tocIds, type TocNode } from "../components/SectionNav";
import { useActiveSection } from "../hooks/useActiveSection";
import { renderInline } from "../lib/markdown";
import { site } from "../site.config";
import { projects } from "../content/projects";
import { repos } from "../content/github";
import { HighlightList } from "../components/HighlightList";
import { awards, education } from "../content/background";
import { capabilities, experiences, type Experience } from "../content/experience";

/** Everything that isn't a job, listed after the roles. */
const extras = [
  { id: "projects", rows: projects.map((p) => ({ title: p.title, body: p.body, to: `/projects/${p.slug}` })) },
  { id: "awards", rows: awards.map((a) => ({ title: a.title, body: `${a.detail}, ${a.when}` })) },
  { id: "education", rows: education.map((e) => ({ title: e.title, body: `${e.detail}, ${e.when}` })) },
] as const;

/** Matches READING_LINE in useActiveSection, so a jump lands on its own row. */
const ANCHOR = "scroll-mt-28";

const companies = experiences.filter((e) => e.detailed);

const roleId = (e: Experience) => `${e.id}-role`;
const caseStudyId = (e: Experience) => `${e.id}-case-studies`;

const toc: TocNode[] = [
  {
    id: "capabilities",
    label: "Capabilities",
    children: capabilities.map((c) => ({ id: c.id, label: c.title })),
  },
  { id: "stack", label: "Stack" },
  ...(repos.length ? [{ id: "github", label: "On GitHub" }] : []),
  ...companies.map((e) => ({
    id: e.id,
    label: e.company,
    children: [
      { id: roleId(e), label: "My role" },
      ...(e.caseStudies?.length ? [{ id: caseStudyId(e), label: "Case studies" }] : []),
      // Groups carrying their own id get a row of their own, in document order
      // after "Case studies" — which is where they render.
      ...(e.caseStudies ?? [])
        .filter((g) => g.id && g.label)
        .map((g) => ({ id: g.id!, label: g.label! })),
    ],
  })),
  ...extras.map(({ id }) => ({ id, label: site.headings[id] })),
];

const sectionIds = tocIds(toc);

/**
 * The long version of the experience section on the home page: what I can do,
 * then each company with the role and the work that came out of it.
 *
 * The reading column stays the same 640px measure as every other page, so
 * arriving here from the home list doesn't move the text. The table of contents
 * is parked in the left margin of a centred 1280px frame — both are anchored to
 * that same frame, so the gap between them holds steady from 1280px up. Below
 * that there's no margin to spare and it becomes a disclosure above the text.
 */
export function ExperiencePage() {
  const active = useActiveSection(sectionIds);
  const reduce = useReducedMotion();

  const jump = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      // Deep-linkable without going through the router, which would re-run the
      // navigation scroll in App and cut the smooth scroll short.
      window.history.replaceState(null, "", `#${id}`);
    },
    [reduce]
  );

  const nav = useMemo(() => ({ nodes: toc, active, onJump: jump }), [active, jump]);

  return (
    <>
      <main id="main" className="pb-20 pt-28 sm:pt-20">
        <div className="relative mx-auto max-w-[1280px]">
          {/* Rail — absolute so it can sit outside the reading column, with a
              sticky child so it stays put as the page scrolls past it. */}
          <div className="absolute inset-y-0 left-8 hidden w-[196px] xl:block">
            <div className="sticky top-28 max-h-[calc(100dvh-11rem)] overflow-y-auto">
              <SectionNav {...nav} />
            </div>
          </div>

          <div className="col">
            <h1 className="reveal text-[18px] font-medium leading-[1.25] tracking-[-0.02em] text-gray-1000">
              {site.pages.experience.title}
            </h1>
            {site.pages.experience.dek && (
              <p className="reveal mt-2 text-[14px] leading-[1.55] text-muted">
                {site.pages.experience.dek}
              </p>
            )}

            <div className="reveal mt-8 xl:hidden">
              <SectionNavCompact {...nav} />
            </div>

            {/* Capabilities */}
            <section className="mt-14">
              <h2
                id="capabilities"
                className={`reveal ${ANCHOR} text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000`}
              >
                Capabilities
              </h2>
              <div className="mt-7 flex flex-col gap-8">
                {capabilities.map((c) => (
                  <div key={c.id} className="reveal">
                    <h3
                      id={c.id}
                      className={`${ANCHOR} flex items-center gap-2 text-[14px] font-medium leading-[1.4] text-gray-1000`}
                    >
                      <CapabilityIcon id={c.id} />
                      {c.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.65] text-muted">{c.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Stack */}
            <section className="mt-16 border-t border-gray-alpha-300 pt-10">
              <h2
                id="stack"
                className={`reveal ${ANCHOR} text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000`}
              >
                Stack
              </h2>
              <div className="mt-6">
                <Stack />
              </div>
            </section>

            {repos.length > 0 && (
              <section className="mt-16 border-t border-gray-alpha-300 pt-10">
                <h2
                  id="github"
                  className={`reveal ${ANCHOR} text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000`}
                >
                  On GitHub
                </h2>
                <HighlightList
                  className="reveal -mx-3 mt-4 flex flex-col"
                  itemClassName="block px-3 py-3 text-[14px] leading-[1.55]"
                  items={repos.map((r) => ({
                    key: r.url,
                    href: r.url,
                    external: true,
                    children: (
                      <>
                        <span className="flex items-baseline justify-between gap-4">
                          <h3 className="min-w-0 break-words text-gray-1000">{r.name}</h3>
                          {r.language && <span className="shrink-0 text-[12px] text-faint">{r.language}</span>}
                        </span>
                        {r.description && <p className="break-words text-muted">{r.description}</p>}
                      </>
                    ),
                  }))}
                />
              </section>
            )}

            {companies.map((e) => (
              <Company key={e.id} experience={e} />
            ))}

            {extras.map(({ id, rows }) => (
              <section key={id} className="mt-16 border-t border-gray-alpha-300 pt-10">
                <h2
                  id={id}
                  className={`reveal ${ANCHOR} text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000`}
                >
                  {site.headings[id]}
                </h2>
                <div className="mt-5 flex flex-col">
                  {rows.map((row) => (
                    <article key={row.title} className="reveal border-t border-gray-alpha-300 py-5 first:border-t-0 first:pt-1">
                      <h3 className="text-[14px] font-medium leading-[1.4] text-gray-1000">{"to" in row ? (
                          <Link to={row.to} className="transition-opacity duration-150 ease-geist hover:opacity-60">
                            {row.title} <span aria-hidden className="text-quiet">→</span>
                          </Link>
                        ) : (
                          row.title
                        )}</h3>
                      <p className="mt-1.5 text-[14px] leading-[1.65] text-muted">{row.body}</p>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Company({ experience: e }: { experience: Experience }) {
  return (
    <section className="mt-16 border-t border-gray-alpha-300 pt-10">
      <header className="reveal">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id={e.id}
            className={`${ANCHOR} text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000`}
          >
            {e.company}
          </h2>
          <span className="text-[13px] text-faint">
            {e.dates.from} – {e.dates.to}
          </span>
        </div>
        <p className="mt-1.5 text-[14px] font-medium leading-[1.5] text-gray-900">{e.title}</p>
        <p className="mt-0.5 text-[14px] leading-[1.55] text-muted">{e.blurb}</p>
      </header>

      <h3
        id={roleId(e)}
        className={`reveal ${ANCHOR} mt-9 text-[14px] font-medium leading-[1.4] text-gray-1000`}
      >
        My role
      </h3>
      <ul className="reveal mt-3.5 flex flex-col gap-2.5">
        {e.bullets.map((b, i) => (
          <li key={i} className="flex gap-2.5 text-[14px] leading-[1.65] text-muted">
            <span
              aria-hidden
              className="mt-[9px] h-[3px] w-[3px] shrink-0 rounded-full bg-gray-500"
            />
            <span>{renderInline(b)}</span>
          </li>
        ))}
      </ul>

      {e.caseStudies?.length ? (
        <>
          <h3
            id={caseStudyId(e)}
            className={`reveal ${ANCHOR} mt-11 text-[14px] font-medium leading-[1.4] text-gray-1000`}
          >
            Case studies
          </h3>
          {e.caseStudies.map((group, gi) => (
            <div key={group.label ?? gi}>
              {/* A labelled group heads itself, at the same level as "Case
                  studies" — it's a peer in the contents, so it reads as one
                  on the page too. Unlabelled groups just follow on. */}
              {group.label ? (
                <h3
                  id={group.id}
                  className={`reveal ${ANCHOR} mt-11 mb-3.5 text-[14px] font-medium leading-[1.4] text-gray-1000`}
                >
                  {group.label}
                </h3>
              ) : null}
              <div className={`flex flex-col ${!group.label && gi === 0 ? "mt-3.5" : ""}`}>
                {group.items.map((cs) => (
                  <article
                    key={cs.title}
                    className="reveal border-t border-gray-alpha-300 py-5 first:border-t-0 first:pt-1"
                  >
                    <h4 className="text-[14px] font-medium leading-[1.4] text-gray-1000">
                      {cs.href ? (
                        <a
                          href={cs.href}
                          target="_blank"
                          rel="noopener"
                          className="group inline-flex items-baseline gap-1 no-underline transition-opacity duration-150 ease-geist hover:opacity-60 focus-visible:opacity-60"
                        >
                          {cs.title}
                          <span
                            aria-hidden
                            className="text-quiet opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                          >
                            ↗
                          </span>
                        </a>
                      ) : (
                        cs.title
                      )}
                    </h4>
                    <p className="mt-1.5 text-[14px] leading-[1.65] text-muted">{cs.body}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </>
      ) : null}
    </section>
  );
}
