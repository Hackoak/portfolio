import { Link, useParams, Navigate } from "react-router-dom";
import { Prose } from "../lib/prose";
import { Footer } from "../components/Footer";
import { posts, postBySlug, coverUrl } from "../content/writing";

/**
 * Long-form reading page. Everything lives in the 640px reading column: a back
 * link, the title and meta, then the cover (the post's real image dropped into
 * src/assets/writing/, layered over a navy constellation fallback), then the
 * body. Cover width matches the reading measure so the page reads as one block.
 */
export function Article() {
  const { slug } = useParams();
  const post = postBySlug(slug);
  if (!post) return <Navigate to="/writing" replace />;

  const cover = coverUrl(post.coverName);
  const i = posts.findIndex((p) => p.slug === post.slug);
  const prev = i > 0 ? posts[i - 1] : undefined;
  const next = i < posts.length - 1 ? posts[i + 1] : undefined;

  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="col">
          {/* Back */}
          <Link
            to="/writing"
            className="reveal inline-flex items-center gap-1.5 text-[13px] text-muted transition-opacity duration-150 ease-geist hover:opacity-60"
          >
            <span aria-hidden>←</span> Writing
          </Link>

          {/* Title */}
          <h1 className="reveal mt-7 text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-gray-1000 sm:text-[26px]">
            {post.title}
          </h1>
          {post.dek && (
            <p className="reveal mt-4 text-[17px] leading-[1.55] text-muted">{post.dek}</p>
          )}

          {/* Meta — tags left, date · read time right */}
          <div className="reveal mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <div className="flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-gray-alpha-300 px-2.5 py-0.5 text-[12px] text-muted"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="text-[13px] text-faint">
              {post.date} · {post.readMinutes} min read
            </div>
          </div>

          {/* Cover — constrained to the reading column */}
          <div className="reveal mt-8 overflow-hidden bg-gray-100">
            <div style={{ aspectRatio: post.coverAspect ?? "16 / 7" }}>
              {cover ? (
                <img src={cover} alt="" className="h-full w-full object-cover" />
              ) : (
                <ConstellationHero tags={post.tags} />
              )}
            </div>
          </div>

          {/* Body */}
          <article className="mt-10">
            <Prose blocks={post.blocks} />
          </article>

          {/* Foot of the piece — previous / next, then back to the index */}
          <nav
            aria-label="More writing"
            className="mt-14 flex items-start justify-between gap-6 border-t border-gray-alpha-300 pt-8"
          >
            {prev ? (
              <Link to={`/writing/${prev.slug}`} className="group max-w-[47%]">
                <span className="text-[12px] text-faint">← Previous</span>
                <span className="mt-1 block text-[14px] font-medium leading-[1.35] text-gray-1000 transition-opacity duration-150 ease-geist group-hover:opacity-60 line-clamp-2">
                  {prev.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`/writing/${next.slug}`} className="group ml-auto max-w-[47%] text-right">
                <span className="text-[12px] text-faint">Next →</span>
                <span className="mt-1 block text-[14px] font-medium leading-[1.35] text-gray-1000 transition-opacity duration-150 ease-geist group-hover:opacity-60 line-clamp-2">
                  {next.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}

/**
 * Navy constellation fallback that echoes the cover art: a dark sky, a soft
 * cloud band, and a loose polygon of labelled nodes (the post's tags). Shown
 * only until a real cover image is dropped into src/assets/writing/.
 */
function ConstellationHero({ tags }: { tags: string[] }) {
  // Node anchor points in the 1000×437 (16:7) viewBox, following the cover's
  // rough layout: apex up top, two flanking labels, two lower nodes.
  const nodes = [
    { x: 120, y: 110, label: tags[0] ?? "", anchor: "start" as const, dy: -14 },
    { x: 490, y: 46 }, // unlabelled apex
    { x: 878, y: 176, label: tags[1] ?? "", anchor: "start" as const, dy: -14 },
    { x: 705, y: 356, label: tags[2] ?? "", anchor: "middle" as const, dy: 30 },
    { x: 78, y: 300 }, // unlabelled lower-left
  ];
  const order = [0, 1, 2, 3, 4, 0];
  const path = order.map((i, k) => `${k === 0 ? "M" : "L"} ${nodes[i].x} ${nodes[i].y}`).join(" ");

  return (
    <svg viewBox="0 0 1000 437" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101a2c" />
          <stop offset="0.55" stopColor="#18253d" />
          <stop offset="1" stopColor="#243652" />
        </linearGradient>
        <linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cdd8e6" stopOpacity="0" />
          <stop offset="1" stopColor="#e8eef5" stopOpacity="0.85" />
        </linearGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>

      <rect width="1000" height="437" fill="url(#sky)" />

      {/* Soft cloud band */}
      <g filter="url(#soft)" opacity="0.9">
        <ellipse cx="300" cy="470" rx="360" ry="120" fill="#dbe4ee" />
        <ellipse cx="720" cy="490" rx="380" ry="130" fill="#e6edf5" />
      </g>
      <rect x="0" y="300" width="1000" height="137" fill="url(#cloud)" />

      {/* Constellation */}
      <path d={path} fill="none" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.85" />
      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r="3.2" fill="#ffffff" />
          {"label" in n && n.label && (
            <text
              x={n.x + (n.anchor === "middle" ? 0 : 12)}
              y={n.y + (n.dy ?? 0)}
              fill="#eaf0f7"
              fontSize="19"
              fontWeight="500"
              textAnchor={n.anchor}
              style={{ fontFamily: "Archivo, system-ui, sans-serif" }}
            >
              {n.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
