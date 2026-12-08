import { useEffect, useState } from "react";
import { site } from "../site.config";

/** Wall-clock time where you are — any IANA zone from site.config.location. */
function localTime() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: site.location.timeZone,
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date());
}

export function LocalClock() {
  const [now, setNow] = useState(localTime);

  useEffect(() => {
    const id = setInterval(() => setNow(localTime()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <p className="reveal mt-8 border-t border-gray-alpha-300 pt-4 text-[13px] text-muted">
      {site.location.label} · <span className="tabular-nums">{now}</span> {site.location.abbr}
    </p>
  );
}
