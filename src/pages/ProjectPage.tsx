import { Link, Navigate, useParams } from "react-router-dom";
import { site } from "../site.config";
import { projects } from "../content/projects";
import { Phone, Screens } from "../components/Phone";
import { Prose } from "../lib/prose";
import { Footer } from "../components/Footer";

const chip = "rounded-full border border-gray-alpha-300 px-2.5 py-0.5 text-[12px] text-muted";
const quiet = "transition-opacity duration-150 ease-geist hover:opacity-60";

/** One project, laid out like the template's long-form article. */
export function ProjectPage() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) return <Navigate to="/projects" replace />;

  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;

  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="col">
          <Link to="/projects" className={`reveal inline-flex items-center gap-1.5 text-[13px] text-muted ${quiet}`}>
            <span aria-hidden>←</span> {site.headings.projects}
          </Link>

          <h1 className="reveal mt-7 break-words text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-gray-1000">
            {project.title}
          </h1>
          <p className="reveal mt-4 text-[17px] leading-[1.55] text-muted">{project.body}</p>

          <ul className="reveal mt-6 flex flex-wrap gap-2">
            {[...project.platforms, ...project.tags].map((tag) => (
              <li key={tag} className={chip}>
                {tag}
              </li>
            ))}
          </ul>

          {project.links?.length ? (
            <div className="reveal mt-5 flex flex-wrap gap-[22px] text-[14px] text-gray-1000">
              {project.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener" className={quiet}>
                  {l.label} <span aria-hidden>↗</span>
                </a>
              ))}
            </div>
          ) : null}

          <div className={`reveal mt-8 rounded-3xl bg-gradient-to-br px-6 py-10 ${project.tone}`}>
            <Phone>
              <div className="absolute inset-0">
                <Screens project={project} />
              </div>
            </Phone>
          </div>

          <article className="mt-4">
            <Prose blocks={project.blocks} />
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
