import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { projects } from "../content/projects";
import { Phone, Screens } from "../components/Phone";
import { Prose } from "../lib/prose";
import { Footer } from "../components/Footer";
import { getThemeChoice, setThemeChoice } from "../lib/theme";
import "../components/projects.css";

const quiet = "transition-opacity duration-150 ease-geist hover:opacity-60";
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const plain = (s: string) => s.replace(/\*\*|\*|`|\[([^\]]+)\]\([^)]*\)/g, "$1");

/**
 * One project as a case study: a quiet back link, date, centred title and
 * subtitle, a Listen / Share / theme bar, the work shown wide, then the story
 * with a table of contents that follows you down the margin.
 */
export function ProjectPage() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];

  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dark, setDark] = useState(() => getThemeChoice() === "dark");
  const [active, setActive] = useState("");

  const sections = useMemo(
    () => (project ? project.blocks.filter((b) => b.type === "h2").map((b) => ({ id: slugify(plain(b.text)), text: plain(b.text) })) : []),
    [project],
  );
  const text = useMemo(
    () =>
      project
        ? [project.title, project.body, ...project.blocks.map((b) => ("text" in b ? plain(b.text) : "items" in b ? b.items.map(plain).join(". ") : ""))]
            .filter(Boolean)
            .join(". ")
        : "",
    [project],
  );
  const minutes = Math.max(1, Math.round(text.split(/\s+/).length / 200));
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => () => void (canSpeak && window.speechSynthesis.cancel()), [canSpeak, slug]);

  // The heading nearest the top of the screen is the one the rail marks.
  useEffect(() => {
    if (!sections.length) return;
    const hs = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      let cur = "";
      for (const h of hs) if (h.getBoundingClientRect().top < window.innerHeight * 0.35) cur = h.id;
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  if (!project) return <Navigate to="/" replace />;
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;

  const listen = () => {
    if (!canSpeak) return;
    const s = window.speechSynthesis;
    if (speaking) {
      s.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.onend = u.onerror = () => setSpeaking(false);
    s.speak(u);
    setSpeaking(true);
  };
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: project.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }
    } catch {
      /* dismissed */
    }
  };
  const flip = () => {
    const to = dark ? "light" : "dark";
    setThemeChoice(to);
    setDark(to === "dark");
  };

  let h2 = -1;
  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="col">
          <Link to="/" className={`reveal inline-flex items-center gap-1.5 text-[13px] text-muted ${quiet}`}>
            <span aria-hidden>←</span> Back to home
          </Link>

          <header className="mt-10 text-center">
            <p className="reveal text-[13px] text-muted">{[project.year, project.kind].filter(Boolean).join(" · ")}</p>
            <h1 className="reveal mt-3 break-words text-[34px] font-medium leading-[1.1] tracking-[-0.03em] text-gray-1000 sm:text-[40px]">
              {project.title}
            </h1>
            <p className="reveal mx-auto mt-4 max-w-[34rem] text-[16px] leading-[1.55] text-muted">{project.body}</p>

            <div className="reveal mt-6 inline-flex items-center gap-1 rounded-full border border-gray-alpha-300 p-1 text-[13px] text-gray-1000">
              {canSpeak && (
                <button type="button" onClick={listen} aria-pressed={speaking} className="rounded-full px-3 py-1 transition-colors hover:bg-gray-alpha-200">
                  {speaking ? "■ Stop" : `▶ Listen · ${minutes} min`}
                </button>
              )}
              <button type="button" onClick={share} className="rounded-full px-3 py-1 transition-colors hover:bg-gray-alpha-200">
                {copied ? "Link copied" : "Share"}
              </button>
              <button type="button" onClick={flip} aria-label="Switch theme" className="rounded-full px-3 py-1 transition-colors hover:bg-gray-alpha-200">
                {dark ? "☀" : "☾"}
              </button>
            </div>

            {project.links?.length ? (
              <div className="reveal mt-5 flex flex-wrap justify-center gap-[22px] text-[14px] text-gray-1000">
                {project.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener" className={quiet}>
                    {l.label} <span aria-hidden>↗</span>
                  </a>
                ))}
              </div>
            ) : null}
          </header>

          <figure className="reveal mt-10">
            <div className={`rounded-3xl px-6 py-10 ${project.tone}`}>
              <Phone>
                <div className="absolute inset-0">
                  <Screens project={project} />
                </div>
              </Phone>
            </div>
            <figcaption className="mt-3 text-center text-[13px] text-muted">{[...project.platforms, ...project.tags].join(" · ")}</figcaption>
          </figure>

          {sections.length > 1 && (
            <nav aria-label="On this page" className="toc">
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} data-on={active === s.id} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
                  {s.text}
                </a>
              ))}
            </nav>
          )}

          <article className="mt-10">
            <Prose
              blocks={project.blocks.map((b) => (b.type === "h2" ? { ...b, id: sections[++h2]?.id } : b)) as typeof project.blocks}
            />
            {import.meta.env.DEV && project.draft.length > 0 && (
              <div className="mt-10 rounded-2xl border border-dashed border-gray-alpha-500 p-5">
                <p className="text-[12px] text-muted">✎ Still to write. Visible only on your computer.</p>
                <Prose blocks={project.draft} />
              </div>
            )}
          </article>

          {next && (
            <nav aria-label="More projects" className="mt-14 border-t border-gray-alpha-300 pt-8">
              <Link to={`/projects/${next.slug}`} className={`block text-right ${quiet}`}>
                <span className="block text-[12px] text-faint">Next project</span>
                <span className="mt-1 block text-[14px] text-gray-1000">{next.title}</span>
              </Link>
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
