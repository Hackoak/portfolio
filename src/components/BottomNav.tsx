import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { site } from "../site.config";
import { has, playground, snaps } from "../content";
import { avatar } from "../lib/assets";
import { SocialIcon } from "../lib/socialIcons";
import { DropMenu } from "./DropMenu";
import { DockRiffle, type RiffleFrame } from "./DockRiffle";
import { GalleryLayoutSwitch } from "./GalleryLayoutSwitch";
import { openWrite } from "./write/WriteToMe";
import { isMuted, setMuted, unlockAudio } from "../lib/feedback";
import { getThemeChoice, setThemeChoice, type ThemeChoice } from "../lib/theme";

const SHADOW =
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1px_1px_rgba(0,0,0,0.02),0_8px_16px_-4px_rgba(0,0,0,0.04),0_24px_32px_-8px_rgba(0,0,0,0.06)] " +
  "dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_1px_1px_rgba(0,0,0,0.3),0_8px_16px_-4px_rgba(0,0,0,0.5),0_24px_32px_-8px_rgba(0,0,0,0.6)]";

/* ── Icons ──────────────────────────────────────────────────────────────── */

function BriefcaseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5">
      <rect x="3" y="7.5" width="18" height="12.5" rx="2.4" />
      <path d="M9 7.5V5.9A1.9 1.9 0 0 1 10.9 4h2.2A1.9 1.9 0 0 1 15 5.9v1.6" />
      <path d="M3 12.6h18" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden className="h-5 w-5">
      <rect x="4" y="4" width="7" height="7" rx="1.6" />
      <rect x="13" y="4" width="7" height="7" rx="1.6" />
      <rect x="4" y="13" width="7" height="7" rx="1.6" />
      <rect x="13" y="13" width="7" height="7" rx="1.6" />
    </svg>
  );
}

function ApertureIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5">
      <circle cx="12" cy="12" r="9" />
      <path d="M14.08 8.4 19.25 17.35" />
      <path d="M9.92 8.4H20.25" />
      <path d="M7.84 12 13.01 3.05" />
      <path d="M9.92 15.6 4.76 6.65" />
      <path d="M14.08 15.6H3.75" />
      <path d="M16.16 12 10.99 20.95" />
    </svg>
  );
}

function PenIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function ResumeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5">
      <path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v4h4" />
      <path d="M9 13h6" />
      <path d="M9 16.5h4" />
    </svg>
  );
}

function ChevronUpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4 w-4">
      <path d="M6 15l6-6 6 6" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-3.5 w-3.5">
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

/** Two bars that rotate into a cross — the mobile menu trigger's open state. */
function MenuGlyph({ open }: { open: boolean }) {
  const bar =
    "absolute h-[1.5px] w-[17px] rounded-full bg-current transition-transform duration-200 ease-geist motion-reduce:transition-none";
  return (
    <span aria-hidden className="relative flex h-[18px] w-[18px] items-center justify-center">
      <span className={`${bar} ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
      <span className={`${bar} ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
    </span>
  );
}

function SoundOnIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-[18px] w-[18px]">
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="M16 8.5a4 4 0 0 1 0 7" />
      <path d="M18.5 6a7 7 0 0 1 0 12" />
    </svg>
  );
}

function SoundOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-[18px] w-[18px]">
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="M22 9.5l-5 5" />
      <path d="M17 9.5l5 5" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-[18px] w-[18px]">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5">
      <path d="M12 3.5 14.8 9.2 21 10.1 16.5 14.5 17.6 20.7 12 17.8 6.4 20.7 7.5 14.5 3 10.1 9.2 9.2Z" />
    </svg>
  );
}

function SparklesIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5">
      <path d="M12 3.5 13.9 8.6 19 10.5 13.9 12.4 12 17.5 10.1 12.4 5 10.5 10.1 8.6Z" />
      <path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5">
      <rect x="3" y="5.5" width="18" height="13" rx="2.4" />
      <path d="m4 7.5 8 6 8-6" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-[18px] w-[18px]">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}

/**
 * Fallback for a missing avatar: the initials, in the same rounded square the
 * photo would have filled. Better than an empty tile on someone's first run,
 * and it means `src/assets/home.*` is genuinely optional.
 */
function AvatarMark({ className }: { className: string }) {
  const initials = site.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  if (avatar) return <img src={avatar} alt="" className={className} />;
  return (
    <span
      aria-hidden
      className={`${className} flex items-center justify-center bg-gray-200 text-[11px] font-medium tracking-[0.02em] text-gray-900`}
    >
      {initials}
    </span>
  );
}

/* ── Data ───────────────────────────────────────────────────────────────── */

type PageItem = {
  label: string;
  icon: ReactNode;
  to?: string;
  href?: string;
  /** An action instead of a destination — opens the Write to me typewriter. */
  onClick?: () => void;
  /** Photos that riffle through the icon while it is pointed at. */
  frames?: RiffleFrame[];
};

/**
 * The destinations that actually exist. Each is gated on real content (see
 * content/index.ts), so a site with no photos has no Playground icon, no
 * Playground route, and no Playground folder on the home page — one flag, three
 * places, no dead ends.
 *
 * The gallery pages carry their own photos into the dock, so pointing at the
 * icon shows a little of what is behind it.
 */
const PAGES: PageItem[] = (
  [
    has.experience && { to: "/experience", label: site.pages.experience.title, icon: <BriefcaseIcon /> },
    has.favorites && { to: "/favorites", label: site.headings.favorites, icon: <StarIcon /> },
    has.skills && { to: "/skills", label: site.headings.skills, icon: <SparklesIcon /> },
    // Not a page: the typewriter overlay, opened in place (gated on the same
    // effects.writeToMe switch that used to gate the Contact button).
    site.effects.writeToMe && { label: "Write to me", icon: <MailIcon />, onClick: openWrite },
    // Writing normally lives at /writing, but a site whose posts live on their
    // own domain points the same icon out to it instead of dropping the item.
    has.writing
      ? { to: "/writing", label: site.pages.writing.title, icon: <PenIcon /> }
      : site.pages.writing.href && {
          href: site.pages.writing.href,
          label: site.pages.writing.title,
          icon: <PenIcon />,
        },
    has.playground && {
      to: "/playground",
      label: site.pages.playground.folder,
      icon: <GridIcon />,
      frames: playground.map(({ id, src }) => ({ id, src })),
    },
    has.snaps && {
      to: "/snaps",
      label: site.pages.snaps.folder,
      icon: <ApertureIcon />,
      frames: snaps.map(({ id, src }) => ({ id, src })),
    },
    has.resumePage
      ? { to: "/resume", label: "Resume", icon: <ResumeIcon /> }
      : site.resume && { href: site.resume, label: "Resume", icon: <ResumeIcon /> },
  ] as (PageItem | false | null)[]
).filter(Boolean) as PageItem[];

const SOCIALS = site.socials.map((s) => ({
  label: s.label,
  href: s.href,
  icon: <SocialIcon kind={s.kind} />,
}));

const THEMES: { choice: ThemeChoice; label: string; icon: ReactNode }[] = [
  { choice: "light", label: "Light", icon: <SunIcon /> },
  { choice: "dark", label: "Dark", icon: <MoonIcon /> },
];

type Hover = { x: number; y: number; w: number; h: number; cx: number; label: string };

const cfgBtn =
  "relative flex h-10 w-10 items-center justify-center rounded-[12px] transition-colors duration-150 ease-geist focus-visible:text-gray-1000";

const spring = { type: "spring", bounce: 0.2, duration: 0.4, opacity: { duration: 0.16, ease: "easeOut" } } as const;

/**
 * Sound + theme preferences, shared by the desktop config box and the mobile
 * menu. The mobile dock holds this state while closed (its trigger lives in the
 * dock), so `sync` re-reads the stored values as the sheet opens — otherwise a
 * change made in the desktop box, before the viewport crossed the breakpoint,
 * would leave the sheet displaying a stale toggle. The config box mounts fresh
 * on open and reads them on the way in, so it needs no such nudge.
 */
function useNavPrefs() {
  const [soundOn, setSoundOn] = useState(true);
  const [theme, setTheme] = useState<ThemeChoice>(getThemeChoice);

  useEffect(() => setSoundOn(!isMuted()), []);

  const sync = () => {
    setSoundOn(!isMuted());
    setTheme(getThemeChoice());
  };

  const setSound = (next: boolean) => {
    setSoundOn(next);
    setMuted(!next);
    if (next) unlockAudio();
  };

  const pickTheme = (c: ThemeChoice) => {
    setTheme(c);
    setThemeChoice(c);
  };

  return { soundOn, setSound, theme, pickTheme, sync };
}

/* ── Config & contact drop-up box ───────────────────────────────────────── */

/**
 * Centered horizontal drop-up box (same glass as the dock): socials & email ·
 * sound · theme, split by hairline dividers. A white highlight and a name
 * tooltip slide to the hovered/focused item.
 */
function ConfigBox() {
  const [hovered, setHovered] = useState<Hover | null>(null);
  const { soundOn, setSound, theme, pickTheme } = useNavPrefs();
  const reduce = useReducedMotion();
  const tween = reduce ? { duration: 0.15 } : spring;

  const enter = (el: HTMLElement, label: string) =>
    setHovered({
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
      cx: el.offsetLeft + el.offsetWidth / 2,
      label,
    });

  const soundLabel = soundOn ? "Sound on" : "Sound off";
  const divider = <span aria-hidden className="mx-0.5 h-6 w-[0.5px] self-center bg-gray-alpha-300" />;

  return (
    <LazyMotion features={domAnimation} strict>
      <div
        className={`glass-panel relative isolate flex items-center gap-1 rounded-2xl border-[0.5px] border-gray-alpha-400 p-1 ${SHADOW}`}
        onMouseLeave={() => setHovered(null)}
      >
        {/* Tooltip, above the hovered item */}
        <m.div
          aria-hidden
          className="pointer-events-none absolute bottom-full left-0 mb-2"
          initial={false}
          animate={hovered ? { x: hovered.cx, opacity: 1 } : { opacity: 0 }}
          transition={tween}
        >
          <div className="-translate-x-1/2 whitespace-nowrap rounded-md bg-gray-1000 px-2 py-1 text-[11px] font-normal leading-none text-background-100 shadow-[0_4px_10px_-4px_rgba(0,0,0,0.3)]">
            {hovered?.label}
          </div>
        </m.div>

        {/* Sliding highlight */}
        <m.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 -z-10 rounded-[12px] bg-highlight"
          initial={false}
          animate={hovered ? { x: hovered.x, y: hovered.y, width: hovered.w, height: hovered.h, opacity: 1 } : { opacity: 0 }}
          transition={tween}
        />

        {/* Socials & email — with none configured, the box opens on Sound and
            the leading divider goes with them. */}
        {SOCIALS.length > 0 && (
          <>
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener"
                aria-label={s.label}
                onMouseEnter={(e) => enter(e.currentTarget, s.label)}
                onFocus={(e) => enter(e.currentTarget, s.label)}
                className={`${cfgBtn} text-quiet hover:text-gray-1000`}
              >
                {s.icon}
              </a>
            ))}
            {divider}
          </>
        )}

        {/* Sound — solo toggle */}
        <button
          type="button"
          aria-pressed={soundOn}
          aria-label={soundLabel}
          onClick={() => setSound(!soundOn)}
          onMouseEnter={(e) => enter(e.currentTarget, soundLabel)}
          onFocus={(e) => enter(e.currentTarget, soundLabel)}
          className={`${cfgBtn} text-quiet hover:text-gray-1000`}
        >
          {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
        </button>
        {divider}

        {/* Theme */}
        {THEMES.map((t) => (
          <button
            key={t.choice}
            type="button"
            aria-label={`${t.label} theme`}
            aria-pressed={theme === t.choice}
            onClick={() => pickTheme(t.choice)}
            onMouseEnter={(e) => enter(e.currentTarget, t.label)}
            onFocus={(e) => enter(e.currentTarget, t.label)}
            className={`${cfgBtn} ${theme === t.choice ? "text-gray-1000" : "text-quiet hover:text-gray-1000"}`}
          >
            {t.icon}
          </button>
        ))}
      </div>
    </LazyMotion>
  );
}

/* ── Mobile dock ────────────────────────────────────────────────────────── */

const mRow =
  "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] leading-none transition-colors duration-150 ease-geist";

const mDivider = <span aria-hidden className="mx-3 my-1 block h-[0.5px] bg-gray-alpha-300" />;

/**
 * The phone dock: avatar (Home) + a menu button, since five icons plus the
 * config box can't survive on a narrow screen — and the desktop dock reveals
 * both of those on hover, which touch never fires.
 *
 * The menu is a drop-up sheet in the same glass as the desktop box, listing the
 * pages as text and ending with socials, sound and mode. Toggling a preference
 * leaves the sheet open; navigating or tapping outside closes it.
 */
function MobileDock() {
  const [open, setOpen] = useState(false);
  const { soundOn, setSound, theme, pickTheme, sync } = useNavPrefs();
  const { pathname } = useLocation();

  // Close on navigation — including a tap on the page you're already on.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggle = () => {
    if (!open) sync();
    setOpen((o) => !o);
  };

  const state = (v: string) => <span className="ml-auto text-[13px] text-quiet">{v}</span>;

  return (
    <>
      {/* Tap-outside catcher — sits under the dock but over the page */}
      {open && (
        <div
          aria-hidden
          onClick={() => setOpen(false)}
          className="pointer-events-auto fixed inset-0 z-40 sm:hidden"
        />
      )}

      <div className="pointer-events-auto relative z-50 sm:hidden">
        {/* Drop-up sheet — DropMenu pads and animates, the panel carries the
            glass (its own transform would weaken a backdrop blur) */}
        <DropMenu
          open={open}
          id="mobile-nav-menu"
          className="absolute bottom-full left-1/2 mb-2 w-screen max-w-[420px] -translate-x-1/2 px-4"
        >
          <ul
            className={`glass-panel flex flex-col rounded-2xl border-[0.5px] border-gray-alpha-400 p-1.5 ${SHADOW}`}
          >
            {PAGES.map((p) => (
              <li key={p.label}>
                {p.onClick ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      p.onClick?.();
                    }}
                    className={`${mRow} text-gray-900 active:bg-highlight`}
                  >
                    {p.icon}
                    {p.label}
                  </button>
                ) : p.href ? (
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener"
                    onClick={() => setOpen(false)}
                    className={`${mRow} text-gray-900 active:bg-highlight`}
                  >
                    {p.icon}
                    {p.label}
                    <span className="ml-auto text-quiet">
                      <ArrowUpRightIcon />
                    </span>
                  </a>
                ) : (
                  <NavLink
                    to={p.to!}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `${mRow} ${isActive ? "bg-highlight text-gray-1000" : "text-gray-900 active:bg-highlight"}`
                    }
                  >
                    {p.icon}
                    {p.label}
                  </NavLink>
                )}
              </li>
            ))}

            {PAGES.length > 0 && <li aria-hidden>{mDivider}</li>}

            {/* Socials — one row, every destination as an icon button */}
            {SOCIALS.length > 0 && (
              <>
                <li className={`${mRow} pr-1 text-gray-900`}>
                  <span>Socials</span>
                  <span className="ml-auto flex items-center gap-0.5">
                    {SOCIALS.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener"
                        aria-label={s.label}
                        onClick={() => setOpen(false)}
                        className="flex h-10 w-10 items-center justify-center rounded-[12px] text-quiet transition-colors duration-150 ease-geist active:bg-highlight active:text-gray-1000"
                      >
                        {s.icon}
                      </a>
                    ))}
                  </span>
                </li>
                <li aria-hidden>{mDivider}</li>
              </>
            )}

            <li>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  window.dispatchEvent(new Event("open-search"));
                }}
                className={`${mRow} text-gray-900 active:bg-highlight`}
              >
                <span className="text-quiet">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden className="h-[18px] w-[18px]">
                    <circle cx="10.6" cy="10.6" r="6.6" />
                    <path d="M15.4 15.4 21 21" />
                  </svg>
                </span>
                Search
              </button>
            </li>

            {/* Sound & mode — tap the row to flip it, sheet stays open */}
            <li>
              <button
                type="button"
                aria-pressed={soundOn}
                onClick={() => setSound(!soundOn)}
                className={`${mRow} text-gray-900 active:bg-highlight`}
              >
                <span className="text-quiet">{soundOn ? <SoundOnIcon /> : <SoundOffIcon />}</span>
                Sound
                {state(soundOn ? "On" : "Off")}
              </button>
            </li>
            <li>
              <button
                type="button"
                aria-pressed={theme === "dark"}
                onClick={() => pickTheme(theme === "dark" ? "light" : "dark")}
                className={`${mRow} text-gray-900 active:bg-highlight`}
              >
                <span className="text-quiet">{theme === "dark" ? <MoonIcon /> : <SunIcon />}</span>
                Mode
                {state(theme === "dark" ? "Dark" : "Light")}
              </button>
            </li>
          </ul>
        </DropMenu>

        {/* The dock itself — avatar + menu */}
        <div
          className={`glass-nav relative flex items-center rounded-2xl border-[0.5px] border-gray-alpha-400 p-1 ${SHADOW}`}
        >
          <NavLink
            to="/"
            end
            aria-label="Home"
            onClick={() => setOpen(false)}
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[12px] transition-transform duration-150 ease-geist active:scale-[0.92]"
          >
            <AvatarMark className="h-9 w-9 rounded-[10px] object-cover" />
          </NavLink>

          <span aria-hidden className="mx-1 h-6 w-[0.5px] shrink-0 bg-gray-alpha-300" />

          <button
            type="button"
            aria-haspopup="true"
            aria-expanded={open}
            aria-controls="mobile-nav-menu"
            aria-label="Menu"
            onClick={toggle}
            className={`flex h-10 w-10 items-center justify-center rounded-[12px] transition-[color,background-color,transform] duration-150 ease-geist active:scale-[0.92] ${
              open ? "bg-highlight text-gray-1000" : "text-quiet"
            }`}
          >
            <MenuGlyph open={open} />
          </button>
        </div>
      </div>
    </>
  );
}

/* ── Dock ───────────────────────────────────────────────────────────────── */

/**
 * Fixed, bottom-centered glass dock in two sections split by a divider:
 * Config & contact (the avatar clicks home; a permanent up-arrow beside it opens
 * a centered drop-up box on hover) and the pages (Playground · Writing · Snaps ·
 * Resume, with a sliding highlight + tooltip). On scroll-down the dock collapses
 * to the avatar + arrow; scroll-up, reaching the top, or hovering expands it.
 *
 * Hidden below `sm`, where MobileDock takes over.
 */
function DesktopDock() {
  const [hovered, setHovered] = useState<Hover | null>(null); // pages highlight/tooltip
  const [dockHover, setDockHover] = useState(false);
  const [configOpen, setConfigOpen] = useState(false); // arrow hovered → box open
  const [shrunk, setShrunk] = useState(false);
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const expanded = !shrunk || dockHover;
  const tween = reduce ? { duration: 0.15 } : spring;
  const closeTimer = useRef<number | null>(null);

  const openBox = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setConfigOpen(true);
  };
  // Small grace period so moving the cursor from the arrow into the box keeps it open.
  const closeBoxSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setConfigOpen(false), 100);
  };
  const closeBoxNow = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setConfigOpen(false);
  };

  // Close the config box on navigation; clean the timer on unmount.
  useEffect(() => setConfigOpen(false), [pathname]);
  useEffect(() => () => void (closeTimer.current && clearTimeout(closeTimer.current)), []);

  useEffect(() => {
    // Only collapse where a cursor can bring the dock back: on a touch screen
    // there's no hover, so a shrunk dock would strand the pages.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      // Return to the default (expanded) state at the top and at the very
      // bottom of the page (where the footer sits).
      const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (y < 24 || atBottom) setShrunk(false);
      else if (y > last + 6) setShrunk(true);
      else if (y < last - 6) setShrunk(false);
      last = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const enter = (el: HTMLElement, label: string) =>
    setHovered({
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
      cx: el.offsetLeft + el.offsetWidth / 2,
      label,
    });

  const pageClass = ({ isActive }: { isActive: boolean }) =>
    `relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] transition-[color,background-color,box-shadow,transform] duration-150 ease-geist active:scale-[0.92] ${
      isActive
        ? `text-gray-1000 ${dockHover ? "" : "bg-highlight shadow-[0_2px_2px_rgba(0,0,0,0.04)]"}`
        : "text-quiet hover:text-gray-1000"
    }`;

  /**
   * Gallery items show their photos through the icon while pointed at. `armed`
   * follows the whole dock rather than the one icon, so the five frames are
   * already on the way by the time the cursor arrives.
   */
  const iconFor = (p: PageItem) =>
    p.frames ? (
      <DockRiffle
        icon={p.icon}
        frames={p.frames}
        play={hovered?.label === p.label}
        armed={dockHover}
        radius={10}
      />
    ) : (
      p.icon
    );

  return (
    <div className="pointer-events-auto hidden sm:block">
      <LazyMotion features={domAnimation} strict>
        <ul
          className={`glass-nav relative isolate flex items-center rounded-2xl border-[0.5px] border-gray-alpha-400 p-1 ${SHADOW}`}
          onMouseEnter={() => setDockHover(true)}
          onMouseLeave={() => {
            setDockHover(false);
            setHovered(null);
            closeBoxNow();
          }}
        >
          {/* Config drop-up box — centered to the dock, expanding upward */}
          <DropMenu
            open={configOpen}
            onMouseEnter={openBox}
            onMouseLeave={closeBoxSoon}
            className="absolute inset-x-0 bottom-full flex justify-center pb-2"
          >
            <ConfigBox />
          </DropMenu>

          {/* Pages sliding name tooltip, above the dock */}
          <m.div
            aria-hidden
            className="pointer-events-none absolute bottom-full left-0 mb-2"
            initial={false}
            animate={hovered ? { x: hovered.cx, opacity: 1 } : { opacity: 0 }}
            transition={tween}
          >
            <div className="-translate-x-1/2 whitespace-nowrap rounded-md bg-gray-1000 px-2 py-1 text-[11px] font-normal leading-none text-background-100 shadow-[0_4px_10px_-4px_rgba(0,0,0,0.3)]">
              {hovered?.label}
            </div>
          </m.div>

          {/* Pages sliding highlight, behind the icons */}
          <m.div
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 -z-10 rounded-[12px] bg-highlight"
            initial={false}
            animate={hovered ? { x: hovered.x, y: hovered.y, width: hovered.w, height: hovered.h, opacity: 1 } : { opacity: 0 }}
            transition={tween}
          />

          {/* Config & contact — avatar (Home) + permanent arrow (separate instances) */}
          <li className="flex items-center">
            <NavLink
              to="/"
              end
              aria-label="Home"
              onMouseEnter={(e) => enter(e.currentTarget, "Home")}
              onFocus={(e) => enter(e.currentTarget, "Home")}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[12px] transition-transform duration-150 ease-geist active:scale-[0.92]"
            >
              <AvatarMark className="h-9 w-9 rounded-[10px] object-cover" />
            </NavLink>

            {/* Permanent drop-up arrow — no hover background; opens the box on hover */}
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={configOpen}
              aria-label="Settings and contact"
              onMouseEnter={openBox}
              onMouseLeave={closeBoxSoon}
              onFocus={openBox}
              onBlur={closeBoxSoon}
              className={`ml-0.5 flex h-10 w-6 items-center justify-center transition-colors duration-150 ease-geist ${
                configOpen ? "text-gray-1000" : "text-quiet hover:text-gray-1000"
              }`}
            >
              <ChevronUpIcon />
            </button>
          </li>

          {/* Divider + pages — collapse away when shrunk (CSS grid 1fr↔0fr).
              A site with no sub-pages is just the avatar and the config arrow. */}
          <li
            className={`grid transition-[grid-template-columns] duration-300 ease-geist motion-reduce:transition-none ${
              PAGES.length === 0 ? "hidden" : ""
            }`}
            style={{ gridTemplateColumns: expanded ? "1fr" : "0fr" }}
          >
            <div className="flex min-w-0 items-center overflow-hidden" onMouseLeave={() => setHovered(null)}>
              <span aria-hidden className="mx-1 h-6 w-[0.5px] shrink-0 bg-gray-alpha-300" />
              {PAGES.map((p) =>
                p.onClick ? (
                  <button
                    key={p.label}
                    type="button"
                    aria-label={p.label}
                    onClick={p.onClick}
                    onMouseEnter={(e) => enter(e.currentTarget, p.label)}
                    onFocus={(e) => enter(e.currentTarget, p.label)}
                    className={pageClass({ isActive: false })}
                  >
                    {iconFor(p)}
                  </button>
                ) : p.href ? (
                  <a
                    key={p.label}
                    href={p.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={p.label}
                    onMouseEnter={(e) => enter(e.currentTarget, p.label)}
                    onFocus={(e) => enter(e.currentTarget, p.label)}
                    className={pageClass({ isActive: false })}
                  >
                    {iconFor(p)}
                  </a>
                ) : (
                  <NavLink
                    key={p.label}
                    to={p.to!}
                    aria-label={p.label}
                    onMouseEnter={(e) => enter(e.currentTarget, p.label)}
                    onFocus={(e) => enter(e.currentTarget, p.label)}
                    className={pageClass}
                  >
                    {iconFor(p)}
                  </NavLink>
                )
              )}
            </div>
          </li>
        </ul>
      </LazyMotion>
    </div>
  );
}

/**
 * The primary navigation. Two presentations of the same set of destinations —
 * the hover-driven icon dock on wide screens, the avatar + menu dock on phones.
 * The strip is click-through so the centred dock is the only hit target; note it
 * carries no transform, which would otherwise become the containing block for
 * the mobile sheet's full-bleed overlay.
 */
export function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center"
    >
      <MobileDock />
      <DesktopDock />
      <GalleryLayoutSwitch />
    </nav>
  );
}
