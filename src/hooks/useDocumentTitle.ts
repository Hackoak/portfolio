import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { site, pageTitle } from "../site.config";
import { has } from "../content";
import { postBySlug } from "../content/writing";
import { projects } from "../content/projects";

/**
 * Names the tab per route ("Résumé · Your Name"). SPA navigation doesn't reload
 * the document, so the title has to be set on every route change; the home page
 * keeps the full `meta.title`.
 */
function titleFor(pathname: string): string | null {
  if (pathname === "/experience" && has.experience) return site.pages.experience.title;
  if (pathname === "/projects" && has.projects) return site.headings.projects;
  if (pathname.startsWith("/projects/")) {
    return projects.find((p) => pathname === `/projects/${p.slug}`)?.title ?? null;
  }
  if (pathname === "/playground" && has.playground) return site.pages.playground.folder;
  if (pathname === "/snaps" && has.snaps) return site.pages.snaps.folder;
  if (pathname === "/resume" && has.resumePage) return site.pages.resume.title;
  if (pathname === "/writing" && has.writing) return site.pages.writing.title;
  if (pathname.startsWith("/writing/") && has.writing) {
    return postBySlug(decodeURIComponent(pathname.slice("/writing/".length)))?.title ?? null;
  }
  return null;
}

export function useDocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const name = titleFor(pathname);
    document.title = name ? `${name} · ${site.name}` : pageTitle;
  }, [pathname]);
}
