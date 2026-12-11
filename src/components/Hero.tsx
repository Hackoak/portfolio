import { useState } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { site } from "../site.config";
import { has, socials } from "../content";
import { SocialIcon } from "../lib/socialIcons";
import { DropMenu } from "./DropMenu";
import { Rich } from "../lib/rich";
import { Signoff } from "./Signoff";
import { SayHey } from "./SayHey";
import { PixelBanner } from "./PixelBanner";
import { HalftonePortrait } from "./HalftonePortrait";
import { GameBanner } from "./GameBanner";
import { useGameExpanded } from "../lib/flight";
import "./projects.css";
import "./about.css";

export function Hero() {
  const [socialsOpen, setSocialsOpen] = useState(false);
  const hasSocials = socials.length > 0;
  const gameOpen = useGameExpanded() && site.effects.game;
  const linkedin = site.socials.find((x) => x.kind === "linkedin" && x.href);
  const mail = site.socials.find((x) => x.kind === "email" && x.href);

  const name = (
    <>
        {/* The name block: a quiet greeting, the first name heavy and the rest
            light, then a one-line tagline. */}
        <p className="reveal mb-1 text-[14px] font-normal leading-[1.4] text-gray-1000">Hello, I'm</p>
        <h1 className="reveal text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] text-gray-1000 sm:text-[52px]">
          {site.name.startsWith(site.nameStrong) ? (
            <>
              {site.nameStrong}
              <span className="font-medium text-quiet">{site.name.slice(site.nameStrong.length)}</span>
            </>
          ) : (
            site.name
          )}
        </h1>
        <p className="reveal mb-7 mt-2 text-[14px] font-normal leading-[1.5] text-muted">{site.tagline}</p>
    </>
  );

  return (
    <header id="top" className="pb-14 pt-20 sm:pb-11 sm:pt-24">
      <div className="col">
        {site.effects.topBanner && !gameOpen && <PixelBanner />}
        {site.openToWork.show && <WorkBadge href={mail?.href ?? "#contact"} />}
        <GameBanner active={Boolean(gameOpen)}>{name}</GameBanner>
        {/* The halftone pixel portrait, floating beside the intro paragraphs;
            hidden until a photo is set in the editor (site.portrait). */}
        {(site.portrait.light.trim() || site.portrait.dark.trim()) && (
          <div className="hero-portrait">
            <HalftonePortrait
              light={site.portrait.light.trim() || site.portrait.dark.trim()}
              dark={site.portrait.dark.trim() || undefined}
              cell={site.portrait.cell}
              alt={`${site.name}, as a halftone dot portrait`}
            />
          </div>
        )}
        {/* However many paragraphs you wrote; the last carries the wider gap
            down to the links. */}
        {site.bio.map((para, i) => (
          <p
            key={i}
            className="fadein mb-4 text-[14px] font-normal leading-[1.65] text-gray-900"
            style={{ ["--d" as string]: i + 2 }}
          >
            <Rich text={para} />
          </p>
        ))}
        {site.openToWork.show && site.openToWork.note.trim() && (
          <p className="fadein mb-4 text-[14px] font-normal leading-[1.65] text-gray-900" style={{ ["--d" as string]: site.bio.length + 2 }}>
            {site.openToWork.note.split(/(\{linkedin\}|\{mail\})/).map((part, i) =>
              part === "{linkedin}" ? (
                linkedin ? (
                  <a key={i} href={linkedin.href} target="_blank" rel="noreferrer" className="dashed-link">LinkedIn</a>
                ) : (
                  <span key={i} className="text-muted">LinkedIn</span>
                )
              ) : part === "{mail}" ? (
                mail ? (
                  <a key={i} href={mail.href} className="dashed-link">mail</a>
                ) : (
                  <span key={i} className="text-muted">mail</span>
                )
              ) : (
                part
              ),
            )}
          </p>
        )}
        <div className="fadein mb-5" style={{ ["--d" as string]: site.bio.length + 3 }}>
          <SayHey />
        </div>
        <div className="fadein mb-8" style={{ ["--d" as string]: site.bio.length + 3 }}>
          <Signoff />
        </div>
        {(hasSocials || site.resume || has.resumePage) && (
          <div className="reveal flex flex-wrap items-center gap-[22px] text-[14px] font-normal text-gray-1000">
            {hasSocials && (
              <div
                className="relative"
                onMouseEnter={() => setSocialsOpen(true)}
                onMouseLeave={() => setSocialsOpen(false)}
                onFocus={() => setSocialsOpen(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setSocialsOpen(false);
                }}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={socialsOpen}
                  className="inline-flex items-center gap-1 transition-opacity duration-100 ease-out hover:opacity-60 focus-visible:opacity-60"
                >
                  Socials <span aria-hidden>↗</span>
                </button>
                {/* pt-2.5 is the hover bridge from the button down to the pill */}
                <DropMenu
                  open={socialsOpen}
                  placement="down"
                  origin="origin-top-left"
                  className="absolute left-0 top-full z-20 pt-2.5"
                >
                  <SocialsDock />
                </DropMenu>
              </div>
            )}
            {(site.resume || has.resumePage) && (
              <SocialLink href={site.resume ?? "/resume"}>
                Resume{site.resume ? " ↗" : ""}
              </SocialLink>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

type Hover = { x: number; y: number; w: number; h: number; cx: number; label: string };

/**
 * The Socials menu, reworked as a compact echo of the bottom nav: a grey glass
 * pill of icon buttons with a white highlight and a name tooltip that both
 * slide to the hovered/focused item (shared Motion elements). Tooltip sits
 * below the dock since the pill itself is already a dropdown.
 */
function SocialsDock() {
  const [hovered, setHovered] = useState<Hover | null>(null);
  const reduce = useReducedMotion();
  const spring = reduce
    ? { duration: 0.15 }
    : ({ type: "spring", bounce: 0.2, duration: 0.4, opacity: { duration: 0.16, ease: "easeOut" } } as const);

  const enter = (el: HTMLElement, label: string) =>
    setHovered({
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
      cx: el.offsetLeft + el.offsetWidth / 2,
      label,
    });

  return (
    <LazyMotion features={domAnimation} strict>
      <ul
        className="glass-nav relative isolate flex max-w-[calc(100vw-2rem)] flex-wrap items-center rounded-2xl border-[0.5px] border-gray-alpha-400 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1px_1px_rgba(0,0,0,0.02),0_8px_16px_-4px_rgba(0,0,0,0.04),0_24px_32px_-8px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_1px_1px_rgba(0,0,0,0.3),0_8px_16px_-4px_rgba(0,0,0,0.5),0_24px_32px_-8px_rgba(0,0,0,0.6)]"
        onMouseLeave={() => setHovered(null)}
      >
        {/* Sliding name tooltip, below the dock */}
        <m.div
          aria-hidden
          className="pointer-events-none absolute top-full left-0 mt-2"
          initial={false}
          animate={hovered ? { x: hovered.cx, opacity: 1 } : { opacity: 0 }}
          transition={spring}
        >
          <div className="-translate-x-1/2 whitespace-nowrap rounded-md bg-gray-1000 px-2 py-1 text-[11px] font-normal leading-none text-background-100 shadow-[0_4px_10px_-4px_rgba(0,0,0,0.3)]">
            {hovered?.label}
          </div>
        </m.div>

        {/* Sliding highlight bar, behind the icons */}
        <m.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 -z-10 rounded-[12px] bg-highlight"
          initial={false}
          animate={
            hovered ? { x: hovered.x, y: hovered.y, width: hovered.w, height: hovered.h, opacity: 1 } : { opacity: 0 }
          }
          transition={spring}
        />

        {socials.map((s) => (
          <li key={s.label}>
            <a
              href={s.href || undefined}
              role={s.href ? undefined : "img"}
              target={s.href ? "_blank" : undefined}
              rel={s.href ? "noopener" : undefined}
              aria-label={s.label}
              onMouseEnter={(e) => enter(e.currentTarget, s.label)}
              onFocus={(e) => enter(e.currentTarget, s.label)}
              className={`relative flex h-10 w-10 items-center justify-center rounded-[12px] transition-colors duration-150 ease-geist ${
                s.href ? "text-quiet hover:text-gray-1000 focus-visible:text-gray-1000" : "text-quiet/40"
              }`}
            >
              <SocialIcon kind={s.kind} />
            </a>
          </li>
        ))}
      </ul>
    </LazyMotion>
  );
}

function SocialLink({ href, children }: { href: string; children: React.ReactNode }) {
  const external = href.startsWith("http") || href.endsWith(".pdf");
  const className = "no-underline transition-opacity duration-100 ease-out hover:opacity-60";
  if (!external) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener" className={className}>
      {children}
    </a>
  );
}

/**
 * "Open to work": a quiet pill above your name with a live status dot whose
 * ring pings outward (the dot itself never moves). Tapping it starts a mail.
 */
function WorkBadge({ href }: { href: string }) {
  const { label, color } = site.openToWork;
  return (
    <a href={href} className="workbadge fadein" style={{ ["--d" as string]: 1, ["--wb" as string]: color }}>
      <span className="workbadge__dot" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
