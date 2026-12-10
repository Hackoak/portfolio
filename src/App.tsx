import { useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { has } from "./content";
import { useReveal } from "./hooks/useReveal";
import { useInteractionFeedback } from "./hooks/useInteractionFeedback";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import { ClickSpark } from "./components/ClickSpark";
import { SmoothCursor } from "./components/SmoothCursor";
import { WriteToMe } from "./components/write/WriteToMe";
import { Preloader } from "./components/Preloader";
import { BottomNav } from "./components/BottomNav";
import { CommandMenu } from "./components/CommandMenu";
import { Home } from "./pages/Home";
import { Playground } from "./pages/Playground";
import { Snaps } from "./pages/Snaps";
import { Writing } from "./pages/Writing";
import { Article } from "./pages/Article";
import { ExperiencePage } from "./pages/ExperiencePage";
import { Resume } from "./pages/Resume";
import { Projects } from "./pages/Projects";
import { ProjectPage } from "./pages/ProjectPage";
import { FavoritesPage } from "./pages/FavoritesPage";
import { SkillsPage } from "./pages/SkillsPage";
import { AmaPage } from "./pages/AmaPage";

/** The editor exists only while developing, so it is loaded lazily and never ends up in the published build. */
const EditorPage = import.meta.env.DEV ? lazy(() => import("./pages/EditorPage").then((m) => ({ default: m.EditorPage }))) : null;

export function App() {
  const { pathname, hash } = useLocation();

  useInteractionFeedback();
  useReveal(pathname);
  useDocumentTitle();

  // Land at the top of every screen on navigation — or at the anchor, when the
  // link carried one (the home experience rows deep-link into /experience).
  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <>
      <Preloader />
      <ClickSpark />
      <SmoothCursor />
      <WriteToMe />
      <a href="#main" className="skip">
        Skip to content
      </a>
      {/* Keyed by path so the incoming screen replays a soft fade on navigation. */}
      <div key={pathname} className="route-fade">
        {/* Routes exist only where there's content behind them, so an empty
            section is a redirect home rather than a blank page — and an old
            link to a page you've since emptied still lands somewhere real. */}
        <Routes>
          <Route path="/" element={<Home />} />
          {has.experience && <Route path="/experience" element={<ExperiencePage />} />}
          {has.resumePage && <Route path="/resume" element={<Resume />} />}
          {has.projects && (
            <>
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:slug" element={<ProjectPage />} />
            </>
          )}
          {has.favorites && <Route path="/favorites" element={<FavoritesPage />} />}
          {has.skills && <Route path="/skills" element={<SkillsPage />} />}
          {has.ama && <Route path="/ama" element={<AmaPage />} />}
          {EditorPage && (
            <Route
              path="/editor"
              element={
                <Suspense fallback={null}>
                  <EditorPage />
                </Suspense>
              }
            />
          )}
          {has.playground && <Route path="/playground" element={<Playground />} />}
          {has.snaps && <Route path="/snaps" element={<Snaps />} />}
          {has.writing && (
            <>
              <Route path="/writing" element={<Writing />} />
              <Route path="/writing/:slug" element={<Article />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <BottomNav />
      <CommandMenu />
    </>
  );
}
