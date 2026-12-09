import { useEffect, useState } from "react";
import { site } from "../site.config";

/** 8.5241 → 8°31′ N style, for a coordinates tooltip. */
export function dms(value: number, axis: "lat" | "lon"): string {
  const hemi = axis === "lat" ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const min = Math.round((abs - deg) * 60);
  return `${deg}°${String(min).padStart(2, "0")}′ ${hemi}`;
}

export const coordinates = `${dms(site.location.lat, "lat")}  ${dms(site.location.lon, "lon")}`;

/** Wall-clock HH:MM where you are. */
export function useClock(seconds = false): string {
  const read = () =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone: site.location.timeZone,
      hour: "2-digit",
      minute: "2-digit",
      ...(seconds ? { second: "2-digit" } : {}),
      hour12: false,
    }).format(new Date());
  const [now, setNow] = useState(read);
  useEffect(() => {
    const id = setInterval(() => setNow(read()), seconds ? 1000 : 15000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds]);
  return now;
}

export type Weather = { temp: number; kind: "sun" | "cloud" | "rain" };

const KEY = "weather-v1";

/**
 * Current temperature at your coordinates from Open-Meteo (free, no key). It is
 * one small request from the visitor's browser, cached for half an hour, and the
 * header simply omits the reading if it fails or the visitor is offline.
 */
export function useWeather(): Weather | null {
  const [weather, setWeather] = useState<Weather | null>(null);
  useEffect(() => {
    let alive = true;
    try {
      const hit = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      if (hit && Date.now() - hit.at < 30 * 60_000) {
        setWeather(hit.w);
        return;
      }
    } catch {
      /* storage unavailable: fetch anyway */
    }
    const { lat, lon } = site.location;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        const code: number = d.current.weather_code;
        const kind: Weather["kind"] = code === 0 || code === 1 ? "sun" : code >= 51 && code !== 71 ? "rain" : "cloud";
        const w = { temp: Math.round(d.current.temperature_2m), kind };
        if (!alive) return;
        setWeather(w);
        try {
          sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), w }));
        } catch {
          /* ignore */
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return weather;
}
