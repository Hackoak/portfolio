import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { site } from "../site.config";
import { projects, type Project } from "../content/projects";
import { AppGlyph, Phone, Screens } from "../components/Phone";
import { HighlightList } from "../components/HighlightList";
import { Footer } from "../components/Footer";

/** Where the tapped icon sits on the screen, so the app grows out of it. */
type Open = { project: Project; origin: string };

/** React honours autoFocus on form controls only, so links are focused by ref. */
const focusOnOpen = (el: HTMLAnchorElement | null) => el?.focus({ preventScroll: true });

const dockItems = [
  { to: "/experience", label: "Work", path: "M4 8h16v11H4zM9 8V5h6v3" },
  { to: "/resume", label: "CV", path: "M7 3h7l4 4v14H7zM10 12h5M10 16h5" },
];

/**
 * Projects as a phone you can use: tap an icon and the app springs open from it,
 * home bar or Escape sends it back. The list underneath is the same content for
 * anyone who would rather just read.
 */
export function Projects() {
  const [open, setOpen] = useState<Open | null>(null);
  const reduce = useReducedMotion();
  const screen = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const launch = (project: Project, button: HTMLButtonElement) => {
    const frame = screen.current!.getBoundingClientRect();
    const icon = button.getBoundingClientRect();
    const x = ((icon.left + icon.width / 2 - frame.left) / frame.width) * 100;
    const y = ((icon.top + icon.height / 2 - frame.top) / frame.height) * 100;
    opener.current = button;
    setOpen({ project, origin: `${x}% ${y}%` });
  };

  const close = () => setOpen(null);

  // Focus goes back after the render that lifts `inert` off the icons.
  useEffect(() => {
    if (!open) opener.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <main id="main" className="pb-20 pt-28 sm:pt-20">
        <div className="col">
          <h1 className="reveal text-[18px] font-medium leading-[1.25] tracking-[-0.02em] text-gray-1000">
            {site.headings.projects}
          </h1>
          <p className="reveal mt-2 text-[14px] leading-[1.55] text-muted">Tap an app to open it.</p>

          <Phone className="reveal mt-10">
            <div ref={screen} className="absolute inset-0 flex flex-col bg-gradient-to-b from-slate-700 via-slate-800 to-slate-950 px-5 pb-6 pt-16">
              {/* Hidden from the keyboard while an app covers it. */}
              <div className="flex flex-1 flex-col" inert={Boolean(open)}>
                <ul className="grid grid-cols-3 gap-x-3 gap-y-5">
                  {projects.map((p) => (
                    <li key={p.slug} className="min-w-0 text-center">
                      <button
                        type="button"
                        aria-label={`Open ${p.title}`}
                        onClick={(e) => launch(p, e.currentTarget)}
                        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-[15px] bg-gradient-to-br text-white shadow-lg transition-transform duration-150 ease-out active:scale-95 ${p.tone}`}
                      >
                        <AppGlyph name={p.icon} className="h-7 w-7" />
                      </button>
                      <span className="mt-1.5 block truncate text-[11px] text-white">{p.short}</span>
                    </li>
                  ))}
                </ul>

                <ul className="mt-auto flex justify-center gap-5 rounded-[28px] border border-white/20 bg-white/15 p-3 backdrop-blur-xl">
                  {dockItems.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        aria-label={item.label}
                        className="flex h-12 w-12 items-center justify-center rounded-[13px] bg-white/90 text-slate-800 transition-transform duration-150 ease-out active:scale-95"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden className="h-6 w-6">
                          <path d={item.path} />
                        </svg>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <LazyMotion features={domAnimation} strict>
              <AnimatePresence>
                {open && (
                  <m.div
                    key={open.project.slug}
                    role="group"
                    aria-label={open.project.title}
                    className="absolute inset-0 z-20 overflow-hidden rounded-[40px]"
                    style={{ transformOrigin: open.origin }}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.18 }}
                    animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.18 }}
                    transition={reduce ? { duration: 0.15 } : { type: "spring", bounce: 0.12, duration: 0.42 }}
                  >
                    <Screens project={open.project} />
                    <div className="glass-panel absolute inset-x-3 bottom-9 rounded-3xl border-[0.5px] border-gray-alpha-400 p-3.5">
                      <p className="line-clamp-3 text-[12px] leading-[1.5] text-gray-1000">{open.project.body}</p>
                      <Link
                        ref={focusOnOpen}
                        to={`/projects/${open.project.slug}`}
                        className="mt-3 flex h-9 items-center justify-center rounded-full bg-gray-1000 text-[12px] font-medium text-background-100 transition-transform duration-150 ease-out active:scale-[0.97]"
                      >
                        Read the case study
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={close}
                      aria-label="Close app"
                      className="absolute inset-x-0 bottom-0 flex h-8 items-center justify-center"
                    >
                      <span className="h-1 w-28 rounded-full bg-white/80 shadow-[0_0_4px_rgba(0,0,0,0.5)]" />
                    </button>
                  </m.div>
                )}
              </AnimatePresence>
            </LazyMotion>
          </Phone>

          <HighlightList
            className="reveal -mx-3 mt-12 flex flex-col"
            itemClassName="block px-3 py-3 text-[14px] leading-[1.55]"
            items={projects.map((p) => ({
              key: p.slug,
              to: `/projects/${p.slug}`,
              children: (
                <>
                  <h2 className="break-words text-gray-1000">{p.title}</h2>
                  <p className="text-muted">{p.body}</p>
                </>
              ),
            }))}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
