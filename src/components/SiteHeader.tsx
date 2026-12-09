import { site } from "../site.config";
import { symbol } from "../lib/assets";
import { SocialIcon } from "../lib/socialIcons";
import { useClock, useWeather } from "../lib/place";
import { Place } from "./Place";

const WEATHER_ICON = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
    </>
  ),
  cloud: <path d="M7 18.5h10a4.2 4.2 0 0 0 .6-8.4A5.8 5.8 0 0 0 6.4 9.4 4.6 4.6 0 0 0 7 18.5Z" />,
  rain: (
    <>
      <path d="M7 15.5h10a4.2 4.2 0 0 0 .6-8.4A5.8 5.8 0 0 0 6.4 6.4 4.6 4.6 0 0 0 7 15.5Z" />
      <path d="M8 19l-1 2M12 19l-1 2M16 19l-1 2" />
    </>
  ),
};

/**
 * The bar across the top of the home page: mark and name on the left; on the
 * right your place with its live local time and weather, then email and the
 * social links that have a real address.
 */
export function SiteHeader() {
  const time = useClock();
  const weather = useWeather();
  const email = site.socials.find((s) => s.kind === "email");
  const others = site.socials.filter((s) => s.kind !== "email" && s.href);
  const first = site.name.split(" ")[0];

  const link =
    "inline-flex items-center gap-1.5 text-gray-1000 no-underline transition-opacity duration-100 ease-out hover:opacity-60 focus-visible:opacity-60";

  return (
    <div className="reveal pt-6">
      <div className="mx-auto flex max-w-[860px] items-center justify-between gap-4 px-6 text-[13px] font-normal text-muted">
        <a href="#top" className="inline-flex items-center gap-2 text-gray-1000 no-underline">
          {symbol ? (
            <img src={symbol} alt="" aria-hidden className="h-4 w-4 rounded-[4px]" />
          ) : (
            <span aria-hidden className="h-3.5 w-3.5 rounded-[4px] bg-gray-1000" />
          )}
          <span className="font-medium">{first}</span>
        </a>
        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Place />
            <span aria-hidden>,</span>
            <span className="tabular-nums">{time}</span>
            {weather && (
              <span className="ml-1.5 inline-flex items-center gap-1 tabular-nums">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className="h-3.5 w-3.5"
                >
                  {WEATHER_ICON[weather.kind]}
                </svg>
                {weather.temp}°C
              </span>
            )}
          </span>
          {(email || others.length > 0) && <span aria-hidden className="hidden h-3.5 w-px bg-gray-alpha-400 sm:block" />}
          {email && (
            <a href={email.href} className={link}>
              <SocialIcon kind="email" /> Email
            </a>
          )}
          {others.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener" aria-label={s.label} className={link}>
              <SocialIcon kind={s.kind} />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
