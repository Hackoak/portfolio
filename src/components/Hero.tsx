import { useState } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { site } from "../site.config";
import { has } from "../content";
import { symbol } from "../lib/assets";
import { SocialIcon } from "../lib/socialIcons";
import { DropMenu } from "./DropMenu";
import { LocalClock } from "./LocalClock";

/**
 * The identity rail. On wide screens it stays put while the content column
 * scrolls past; below `lg` it is simply the top of the page.
 */
export function Hero() {
  const [socialsOpen, setSocialsOpen] = useState(false);
  // A dropdown holding a single icon is a detour, so one social links directly.
  const hasSocials = site.socials.length > 1;
  const only = site.socials.length === 1 ? site.socials[0] : null;

  return (
    <header id="top" className="lg:sticky lg:top-20 lg:self-start">
      <div>
        {/* Optional — with no src/assets/symbol.*, the hero opens on the name. */}
        {symbol && <img src={symbol} alt="" aria-hidden className="reveal mb-5 block h-auto w-8" />}
        <h1 className="reveal mb-2 text-[28px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">
          {site.name}
        </h1>
        <p className="reveal mb-6 text-[14px] font-medium leading-[1.5] text-muted">{site.role}</p>
        {/* However many paragraphs you wrote; the last carries the wider gap
            down to the links. */}
        {site.bio.map((para, i) => (
          <p
            key={i}
            className={`reveal text-[14px] font-normal leading-[1.65] text-gray-1000 ${
              i === site.bio.length - 1 ? "mb-8" : "mb-4"
            }`}
          >
            {para}
          </p>
        ))}
        {(hasSocials || only || site.resume || has.resumePage) && (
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
            {only && (
              <a href={only.href} className="transition-opacity duration-100 ease-out hover:opacity-60">
                {only.label} <span aria-hidden>↗</span>
              </a>
            )}
            {(site.resume || has.resumePage) && (
              <SocialLink href={site.resume ?? "/resume"}>
                Resume{site.resume ? " ↗" : ""}
              </SocialLink>
            )}
          </div>
        )}
        <LocalClock />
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
        className="glass-nav relative isolate flex items-center rounded-2xl border-[0.5px] border-gray-alpha-400 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1px_1px_rgba(0,0,0,0.02),0_8px_16px_-4px_rgba(0,0,0,0.04),0_24px_32px_-8px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_1px_1px_rgba(0,0,0,0.3),0_8px_16px_-4px_rgba(0,0,0,0.5),0_24px_32px_-8px_rgba(0,0,0,0.6)]"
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

        {site.socials.map((s) => (
          <li key={s.label}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener"
              aria-label={s.label}
              onMouseEnter={(e) => enter(e.currentTarget, s.label)}
              onFocus={(e) => enter(e.currentTarget, s.label)}
              className="relative flex h-10 w-10 items-center justify-center rounded-[12px] text-quiet transition-colors duration-150 ease-geist hover:text-gray-1000 focus-visible:text-gray-1000"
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
