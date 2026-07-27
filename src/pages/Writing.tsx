import { Link } from "react-router-dom";
import { site } from "../site.config";
import { posts } from "../content/writing";
import { Footer } from "../components/Footer";

/**
 * Writing index — a quiet, typographic list of posts in the reading column.
 * Each row links to the article; the layout stays monochrome so the cover art
 * only appears once you're inside a piece. Falls back to an empty state when
 * there are no posts yet.
 */
export function Writing() {
  return (
    <>
      <main id="main" className="min-h-[100dvh] pb-28 pt-28 sm:pt-20">
        <div className="col">
          <h1 className="reveal mb-2 text-[18px] font-medium leading-[1.25] tracking-[-0.02em] text-gray-1000">
            {site.pages.writing.title}
          </h1>
          {site.pages.writing.dek && (
            <p className="reveal mb-10 text-[14px] leading-[1.5] text-gray-800">{site.pages.writing.dek}</p>
          )}

          {posts.length === 0 ? (
            <p className="reveal text-[14px] text-gray-800">No posts yet.</p>
          ) : (
            <ul className="flex flex-col">
              {posts.map((post) => (
                <li key={post.slug}>
                  <Link
                    to={`/writing/${post.slug}`}
                    className="reveal group block border-t border-gray-alpha-300 py-6 transition-opacity duration-150 ease-geist first:border-t-0 hover:opacity-70"
                  >
                    <h2 className="text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
                      {post.title}
                    </h2>
                    {post.dek && (
                      <p className="mt-1.5 text-[14px] leading-[1.55] text-gray-800">{post.dek}</p>
                    )}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                      <div className="flex flex-wrap gap-2">
                        {post.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-gray-alpha-300 px-2.5 py-0.5 text-[12px] text-gray-800"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="text-[13px] text-gray-500">
                        {post.date} · {post.readMinutes} min read
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
