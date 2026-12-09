import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../site.config";
import { projects, screenshots, type Project } from "../content/projects";
import { AppGlyph } from "./Phone";
import { bannerProps, toneHex } from "../lib/banner";
import { PixelBar } from "./PixelBar";
import { HighlightList } from "./HighlightList";
import "./projects.css";

/** What floats beside the pointer over a row: the first screenshot, or a flat tile with the name. */
function Peek({ p }: { p: Project }) {
  const shot = screenshots(p.slug)[0];
  return shot ? (
    <img src={shot} alt="" className="h-full w-full object-cover object-top" />
  ) : (
    <span className={`flex h-full w-full flex-col items-center justify-center gap-2 text-white ${p.tone}`}>
      <AppGlyph name={p.icon} className="h-7 w-7" />
      <span className="text-[13px] font-medium">{p.short}</span>
    </span>
  );
}

/**
 * Projects as a table: year, name, type. One highlight slides between rows, a
 * small preview follows the pointer beside the row, and each row opens its case
 * study. Hover and click ticks come from the site-wide feedback sounds.
 */
export function ProjectsTable() {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<Project | null>(null);

  const follow = (e: React.PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || !card.current) return;
    card.current.style.setProperty("--px", `${e.clientX - r.left + 22}px`);
    card.current.style.setProperty("--py", `${e.clientY - r.top}px`);
  };

  if (!projects.length) return null;
  return (
    <section id="projects" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{site.headings.projects}</h2>
        <div ref={box} className="reveal relative" onPointerMove={follow} onPointerLeave={() => setHot(null)}>
          <div className="ptable-head" aria-hidden="true">
            <span className="y">Year</span>
            <span className="s" />
            <span className="n">Project</span>
            <span className="t">Type</span>
          </div>
          <HighlightList
            className="-mx-3 flex flex-col text-[14px] font-normal leading-[1.55]"
            itemClassName="ptable-row group"
            items={projects.map((p) => ({
              key: p.slug,
              to: `/projects/${p.slug}`,
              children: (
                <span className="contents" onMouseEnter={() => setHot(p)} {...bannerProps({ key: `project:${p.slug}`, title: p.title, sub: p.kind, color: toneHex(p.tone) })}>
                  <span className="y">{p.year ?? "—"}</span>
                  <span className="s" aria-hidden="true">/</span>
                  <span className="n"><span className="uline">{p.title}</span></span>
                  <PixelBar color={toneHex(p.tone)} />
                  <span className="t">{p.kind}</span>
                </span>
              ),
            }))}
          />
          <div ref={card} className="peek" data-on={hot ? "true" : "false"} aria-hidden="true">
            {hot && <Peek p={hot} />}
          </div>
        </div>
        {projects[0] && <Featured p={projects[0]} />}
      </div>
    </section>
  );
}

/** One project told a little longer, with a button that slides its arrow through on hover. */
function Featured({ p }: { p: Project }) {
  const bullets = p.blocks.find((b) => b.type === "ul");
  return (
    <div className="featured reveal">
      <div className="mb-3 flex items-center gap-3">
        <span className={`flex h-9 w-9 items-center justify-center rounded-[9px] text-white ${p.tone}`}>
          <AppGlyph name={p.icon} className="h-[18px] w-[18px]" />
        </span>
        <span>
          <span className="block text-[14px] font-medium text-gray-1000">{p.title}</span>
          <span className="block text-[13px] text-muted">{p.platforms.join(" · ")}</span>
        </span>
      </div>
      <p className="text-[14px] leading-[1.6] text-gray-900">{p.body}</p>
      {bullets && bullets.type === "ul" && (
        <ul className="mt-3 list-disc pl-5 text-[14px] leading-[1.6] text-gray-900">
          {bullets.items.map((it) => (
            <li key={it}>{it.replace(/\*\*/g, "")}</li>
          ))}
        </ul>
      )}
      <div className="mt-5">
        <Link to={`/projects/${p.slug}`} className="arrowbtn">
          <span>Read the case study</span>
          <span className="arrows" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <svg key={i} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            ))}
          </span>
        </Link>
      </div>
    </div>
  );
}
