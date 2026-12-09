import { useEffect, useState, type ReactNode } from "react";
import { site } from "../site.config";
import { screenshots, type Project } from "../content/projects";

const ICONS: Record<Project["icon"], ReactNode> = {
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" />
    </>
  ),
  spark: <path d="M12 3c.8 4.8 4.2 8.2 9 9-4.8.8-8.2 4.2-9 9-.8-4.8-4.2-8.2-9-9 4.8-.8 8.2-4.2 9-9Z" />,
};

export function AppGlyph({ name, className }: { name: Project["icon"]; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {ICONS[name]}
    </svg>
  );
}

function useClock() {
  const read = () =>
    new Intl.DateTimeFormat("en-GB", { timeZone: site.location.timeZone, hour: "2-digit", minute: "2-digit" }).format(
      new Date()
    );
  const [now, setNow] = useState(read);
  useEffect(() => {
    const id = setInterval(() => setNow(read()), 10_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** A device frame. The status bar shows the real time where you are. */
export function Phone({ children, className = "" }: { children: ReactNode; className?: string }) {
  const now = useClock();
  return (
    <div
      className={`mx-auto w-full max-w-[272px] rounded-[48px] bg-[#101012] p-[9px] shadow-[0_32px_60px_-24px_rgba(0,0,0,0.45)] ring-1 ring-white/15 ${className}`}
    >
      <div className="relative aspect-[9/19] overflow-hidden rounded-[40px] bg-background-100">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-11 items-center justify-between px-6 text-[11px] font-semibold text-white [text-shadow:0_0_4px_rgba(0,0,0,0.5)]">
          <span>{now}</span>
          <span aria-hidden className="h-2.5 w-5 rounded-[3px] border border-current bg-current/60" />
        </div>
        <div aria-hidden className="absolute left-1/2 top-2.5 z-30 h-6 w-20 -translate-x-1/2 rounded-full bg-black" />
        {children}
      </div>
    </div>
  );
}

/** Screenshots as a swipeable strip, or a coloured stand-in until there are some. */
export function Screens({ project }: { project: Project }) {
  const shots = screenshots(project.slug);

  if (!shots.length) {
    return (
      <div className={`flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br px-6 text-center text-white ${project.tone}`}>
        <AppGlyph name={project.icon} className="h-14 w-14" />
        <p className="break-words text-[17px] font-medium tracking-[-0.015em]">{project.title}</p>
        {import.meta.env.DEV && <p className="text-[11px] leading-[1.5] text-white/80">✎ Add screenshots to see them here</p>}
      </div>
    );
  }

  return (
    <div className="flex h-full snap-x snap-mandatory overflow-x-auto" tabIndex={0} aria-label={`${project.title} screenshots`}>
      {shots.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`${project.title} screen ${i + 1} of ${shots.length}`}
          loading="lazy"
          className="h-full w-full shrink-0 snap-center object-cover"
        />
      ))}
    </div>
  );
}
