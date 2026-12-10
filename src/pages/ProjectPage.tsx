import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "../site.config";
import { Link, Navigate, useParams } from "react-router-dom";
import { projects } from "../content/projects";
import type { Block } from "../content/writing";
import { Phone, Screens } from "../components/Phone";
import { renderInline } from "../lib/markdown";
import { getThemeChoice, setThemeChoice, type ThemeChoice } from "../lib/theme";
import { useReadAlong } from "../hooks/useReadAlong";
import "../components/casepage.css";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const plain = (s: string) => s.replace(/\*\*|\*|`/g, "");
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const Play = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 4.1c0-.78.85-1.26 1.52-.86l6.17 3.9c.62.39.62 1.3 0 1.7l-6.17 3.9C5.85 13.15 5 12.67 5 11.9V4.1Z" /></svg>
);
const Pause = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="4.5" y="3.5" width="2.5" height="9" rx=".8" /><rect x="9" y="3.5" width="2.5" height="9" rx=".8" /></svg>
);

/** The back link: a chevron that turns into a little house with a smoking chimney on hover. */
function BackLink({ mobile }: { mobile?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <Link to="/" className={`cs-back${mobile ? " cs-back-m" : ""}`} onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)}>
      <svg className="hm" data-active={on} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path className="wall" pathLength="1" d="M4.5 7V12.5H8" />
        <path className="wall" pathLength="1" d="M11.5 7V12.5H8" />
        <g fill="currentColor" stroke="none">{[0.9, 0.75, 1, 0.8].map((r, i) => <circle key={i} className="puff" cx="10.5" cy="3.4" r={r} />)}</g>
        <path className="chimney" d="M10.5 6V3.6" />
        <path className="roof" d="M9.5 4L5.5 8L9.5 12" />
      </svg>
      <span>Back to home</span>
    </Link>
  );
}

/** Light and dark as two slots with a sliding thumb. */
function ThemeSwitch() {
  const [t, setT] = useState<ThemeChoice>(getThemeChoice);
  const flip = () => {
    const to = t === "dark" ? "light" : "dark";
    setThemeChoice(to);
    setT(to);
  };
  return (
    <button type="button" className="cs-switch" onClick={flip} role="switch" aria-checked={t === "dark"} aria-label="Dark mode">
      <span className="ind" />
      <span className="slot" data-on={t === "light" || undefined}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="2.75" /><path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" /></svg>
      </span>
      <span className="slot" data-on={t === "dark" || undefined}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M13 9.6A5.5 5.5 0 0 1 6.4 3 5.5 5.5 0 1 0 13 9.6Z" /></svg>
      </span>
    </button>
  );
}

function renderBlock(b: Block, i: number, id?: string) {
  switch (b.type) {
    case "lead":
    case "p":
      return <p key={i} data-read className="cs-text">{renderInline(b.text)}</p>;
    case "h2":
      return <h2 key={i} id={id} data-read className="cs-text">{renderInline(b.text)}</h2>;
    case "quote":
      return (
        <blockquote key={i} data-read className="cs-text">
          {renderInline(b.text)}
          {b.cite && <cite>— {b.cite}</cite>}
        </blockquote>
      );
    case "ul":
      return <ul key={i} className="cs-text">{b.items.map((it, j) => <li key={j} data-read>{renderInline(it)}</li>)}</ul>;
    case "ol":
      return <ol key={i} className="cs-text">{b.items.map((it, j) => <li key={j} data-read>{renderInline(it)}</li>)}</ol>;
    default:
      return null;
  }
}

/**
 * One project, laid out like the reference's case study: back link and section
 * rail on the left, a centred header with Listen / Share / theme, the work shown
 * wide, then the story. Listening reads it aloud and follows along.
 */
export function ProjectPage() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];

  const prose = useRef<HTMLDivElement>(null);
  const inline = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [active, setActive] = useState("");
  const [inView, setInView] = useState(true);
  const read = useReadAlong(prose);

  // This page has its own paper colour; give it to the whole document while it's open.
  useEffect(() => {
    document.documentElement.classList.add("case-page");
    return () => document.documentElement.classList.remove("case-page");
  }, []);

  const sections = useMemo(
    () => (project ? project.blocks.filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2").map((b) => ({ id: slugify(plain(b.text)), text: plain(b.text) })) : []),
    [project],
  );
  const chars = useMemo(
    () => (project ? project.blocks.reduce((n, b) => n + ("text" in b ? b.text.length : b.items.join(" ").length), 0) : 0),
    [project],
  );

  useEffect(() => {
    const el = inline.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "-40px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);

  useEffect(() => {
    if (!sections.length) return;
    const onScroll = () => {
      let cur = "";
      for (const s of sections) {
        const h = document.getElementById(s.id);
        if (h && h.getBoundingClientRect().top < window.innerHeight * 0.35) cur = s.id;
      }
      setActive(cur || sections[0].id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  if (!project) return <Navigate to="/" replace />;
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: project.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }
    } catch {
      /* dismissed */
    }
  };

  const playing = read.state === "playing";
  const label = playing ? "Pause" : read.state === "paused" ? "Resume" : "Listen";
  const time = read.state === "idle" ? `${read.estimate(chars)} min` : `${mmss(read.left)} left`;
  const C = 2 * Math.PI * 17;
  let h2 = -1;

  return (
    <div className="case">
      <div className="case-fade" data-side="top" aria-hidden="true" />
      <div className="case-fade" data-side="bottom" aria-hidden="true" />
      <main id="main" className="cs-frame">
        <aside className="cs-left" aria-label="Section navigation">
          <div className="cs-left-inner">
            <BackLink />
            {sections.length > 1 && (
              <nav className="cs-toc" aria-label="Page sections">
                {sections.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    data-on={active === s.id}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    <span className="rule" aria-hidden="true" />
                    <span className="lab">{s.text}</span>
                  </a>
                ))}
              </nav>
            )}
          </div>
        </aside>

        <section className="cs-col">
          <BackLink mobile />
          <header className="cs-head">
            <div className="cs-titles">
              <p className="cs-date">{[project.year, project.kind].filter(Boolean).join(" · ")}</p>
              <h1 className="cs-title">{project.title}</h1>
              <p className="cs-sub">{project.body}</p>
            </div>
            <div className="cs-meta">
              <div ref={inline} className="cs-inline">
                {read.supported && (
                  <button type="button" className="cs-listen" data-playing={playing || undefined} aria-label="Listen to article" onClick={read.toggle}>
                    <span className="i">{playing ? <Pause /> : <Play />}</span>
                    <span>{label}</span>
                    <span className="t" aria-hidden="true">{time}</span>
                  </button>
                )}
                {read.state !== "idle" && (
                  <button type="button" className="cs-rate" onClick={read.cycleRate} aria-label="Playback speed">{read.rate}×</button>
                )}
              </div>
              <div className="cs-actions">
                <button type="button" className="cs-share" data-copied={copied || undefined} aria-live="polite" onClick={share}>
                  <span className="i">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.75 9.25L9.25 6.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M10.5 9.5L12 8C13.1 6.9 13.1 5.1 12 4C10.9 2.9 9.1 2.9 8 4L6.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M5.5 6.5L4 8C2.9 9.1 2.9 10.9 4 12C5.1 13.1 6.9 13.1 8 12L9.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </span>
                  <span>{copied ? "Copied" : "Share"}</span>
                </button>
                <ThemeSwitch />
              </div>
            </div>
          </header>

          <div className="cs-body">
            <div ref={prose} className="cs-prose" style={{ position: "relative" }}>
              <figure className="cs-figure">
                <div className="cs-media">
                  <Phone>
                    <div className="absolute inset-0">
                      <Screens project={project} />
                    </div>
                  </Phone>
                </div>
                <figcaption>{[...project.platforms, ...project.tags].join(" · ")}</figcaption>
              </figure>
              {project.links?.length ? (
                <p className="cs-text">
                  {project.links.map((l, i) => (
                    <span key={l.href}>
                      {i > 0 && " · "}
                      <a href={l.href} target="_blank" rel="noopener">{l.label} ↗</a>
                    </span>
                  ))}
                </p>
              ) : null}
              {project.blocks.map((b, i) => renderBlock(b, i, b.type === "h2" ? sections[++h2]?.id : undefined))}
            </div>
            {(import.meta.env.DEV && site.drafts) && project.draft.length > 0 && (
              <div className="cs-text draft">
                <p style={{ color: "var(--muted)" }}>✎ Still to write. Visible only on your computer.</p>
                {project.draft.map((b, i) => renderBlock(b, i))}
              </div>
            )}
          </div>

          {next && (
            <nav aria-label="More projects" className="cs-next">
              <Link to={`/projects/${next.slug}`}>
                <small>Next project</small>
                {next.title}
              </Link>
            </nav>
          )}
        </section>
      </main>

      {read.state !== "idle" && !inView && (
        <div className="cs-float" role="group" aria-label="Reading controls">
          <button type="button" className="play" onClick={read.toggle} aria-label={playing ? "Pause" : "Resume"}>
            <svg className="cs-ring" viewBox="0 0 36 36" aria-hidden="true">
              <circle className="cs-track" cx="18" cy="18" r="17" />
              <circle className="cs-val" cx="18" cy="18" r="17" strokeDasharray={C} strokeDashoffset={C * (1 - read.progress)} />
            </svg>
            {playing ? <Pause /> : <Play />}
          </button>
          <button type="button" className="rate" onClick={read.cycleRate} aria-label="Playback speed">{read.rate}×</button>
        </div>
      )}
    </div>
  );
}
