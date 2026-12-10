import { useEffect, useState } from "react";
import { site } from "../../site.config";

/**
 * The visitor data behind the stub and the map. Shapes mirror what
 * server/visit-worker.js returns, so the page works the same against the real
 * counter, the local fallback, or the dev-only sample set.
 */
export type Device = "mac" | "windows" | "iphone" | "android" | "ipad" | "linux" | "other";

export type Visitor = {
  /** Running visit number: the stub's big number. */
  no: number;
  /** City and ISO country code. */
  c?: string;
  k?: string;
  la?: number;
  lo?: number;
  d: Device;
  /** Unix seconds. */
  t: number;
};

export type Place = { k: string; c?: string; la: number; lo: number; n: number; t: number };

export type VisitData = {
  you: Visitor;
  /** How many times this browser has been counted, for "Back for the 3rd time". */
  times: number;
  places: Place[];
  last: { c?: string; k?: string; la: number; lo: number; t: number } | null;
  now: number;
  devices: Partial<Record<Device, number>>;
  /** Visits in the last 24 hours, keyed "la,lo". */
  recent: Record<string, number>;
  claims: number | null;
  /** "live" is the real counter; "sample" is the dev-only demo; "local" has no map. */
  source: "live" | "local" | "sample";
};

export const DEVICES: [Device, string, string][] = [
  ["mac", "Mac", "M1.5 2h7v5h-7zM0.5 8.5h9M4 7v1.5M6 7v1.5"],
  ["windows", "Windows", "M1.5 1.5h7v7h-7zM5 1.5v7M1.5 5h7"],
  ["iphone", "iPhone", "M3 1h4v8H3zM4.5 8h1"],
  ["android", "Android", "M3 1h4v8H3zM4 1.5h2"],
  ["ipad", "iPad", "M2 1h6v8H2zM4.5 8h1"],
  ["linux", "Linux", "M1.5 1.5h7v7h-7zM3 4l1.5 1.5L3 7M5.5 7h2"],
  ["other", "Other", "M2 5h6M5 2v6"],
];

export const DEVICE_NAME: Record<Device, string> = {
  mac: "Mac",
  windows: "Windows",
  iphone: "iPhone",
  android: "Android",
  ipad: "iPad",
  linux: "Linux",
  other: "Elsewhere",
};

export function detectDevice(): Device {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iphone";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ipad";
  if (/Android/.test(ua)) return "android";
  if (/Windows/.test(ua)) return "windows";
  if (/Mac OS X|Macintosh/.test(ua)) return "mac";
  if (/Linux|X11/.test(ua)) return "linux";
  return "other";
}

export const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
};

/** Great-circle distance in km. */
export function haversine(la1: number, lo1: number, la2: number, lo2: number): number {
  const r = Math.PI / 180;
  const a = Math.sin(((la2 - la1) * r) / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** "8,210 km from Hari · 10 h 30 by air" — travel time is a rough estimate. */
export function apart(v: { la?: number; lo?: number }): string | null {
  if (v.la === undefined || v.lo === undefined) return null;
  const km = haversine(v.la, v.lo, site.location.lat, site.location.lon);
  const first = site.name.split(" ")[0];
  if (km < 30) return `same city as ${first}`;
  const hours = km < 300 ? km / 110 + 0.25 : 0.6 + km / 840;
  const q = Math.round(hours * 4), h = Math.floor(q / 4), m = (q % 4) * 15;
  const t = h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
  const dist = km < 100 ? `${Math.round(km)} km` : `${(Math.round(km / 10) * 10).toLocaleString("en-GB")} km`;
  return `${dist} from ${first} · ${t} by ${km < 300 ? "train" : "air"}`;
}

const STORE = "stub";

/* ── Local fallback and dev sample ─────────────────────────────────────────── */

function tzPlace(): { c?: string; k?: string } {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  const city = zone.split("/").pop()?.replace(/_/g, " ");
  return { c: city || undefined };
}

/**
 * Where this visit comes from, worked out from the connection's IP address by a
 * lookup service (the original does the same on its own server). Nothing is
 * asked of the visitor. Cached for a day; rounded to a degree; null if it fails.
 */
async function ipPlace(): Promise<{ c?: string; k?: string; la: number; lo: number } | null> {
  try {
    const cached = JSON.parse(localStorage.getItem("ip-place") ?? "null");
    if (cached && Date.now() - cached.at < 864e5) return cached.p;
  } catch {
    /* ignore */
  }
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 4000);
    const res = await fetch("https://ipwho.is/?fields=success,city,country_code,latitude,longitude", { signal: ctl.signal });
    clearTimeout(timer);
    const j = await res.json();
    if (!j?.success || typeof j.latitude !== "number") return null;
    const p = { c: j.city || undefined, k: j.country_code || undefined, la: Math.round(j.latitude), lo: Math.round(j.longitude) };
    try {
      localStorage.setItem("ip-place", JSON.stringify({ at: Date.now(), p }));
    } catch {
      /* ignore */
    }
    return p;
  } catch {
    return null;
  }
}

function localVisits(): number {
  try {
    const seen = sessionStorage.getItem("visit-counted");
    let n = Number(localStorage.getItem("visit-count") ?? "0");
    if (!seen) {
      n += 1;
      localStorage.setItem("visit-count", String(n));
      sessionStorage.setItem("visit-counted", "1");
    }
    return Math.max(1, n);
  } catch {
    return 1;
  }
}

/** A spread of cities for the design to be judged on. Dev only; never shipped. */
const SAMPLE: [string, string, number, number, number][] = (import.meta.env.DEV && site.drafts)
  ? [
      ["London", "GB", 51.5, -0.12, 14], ["Bengaluru", "IN", 12.97, 77.59, 22], ["Kochi", "IN", 9.93, 76.27, 9],
      ["Dubai", "AE", 25.2, 55.27, 7], ["New York", "US", 40.71, -74.0, 11], ["San Francisco", "US", 37.77, -122.42, 8],
      ["Singapore", "SG", 1.35, 103.82, 6], ["Berlin", "DE", 52.52, 13.4, 5], ["Sydney", "AU", -33.87, 151.2, 4],
      ["Toronto", "CA", 43.65, -79.38, 6], ["Chennai", "IN", 13.08, 80.27, 12], ["Tokyo", "JP", 35.68, 139.69, 3],
      ["Lagos", "NG", 6.52, 3.38, 2], ["São Paulo", "BR", -23.55, -46.63, 3],
    ]
  : [];

function sample(you: Visitor, times: number): VisitData {
  const now = Math.floor(Date.now() / 1000);
  const places: Place[] = SAMPLE.map(([c, k, la, lo, n], i) => ({ c, k, la, lo, n, t: now - 600 - i * 5400 }));
  const devices: Partial<Record<Device, number>> = { mac: 41, iphone: 33, windows: 18, android: 12, linux: 5, ipad: 3 };
  const recent: Record<string, number> = {};
  places.slice(0, 6).forEach((p, i) => (recent[`${p.la},${p.lo}`] = 1 + (i % 3)));
  return { you, times, places, last: { ...places[0] }, now, devices, recent, claims: 37, source: "sample" };
}

/* ── The real thing ────────────────────────────────────────────────────────── */

let pending: Promise<VisitData> | null = null;

/** Owner's own browser: `?me=1` once and visits from it are never counted. */
function notCounted(): boolean {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has("me")) q.get("me") === "0" ? localStorage.removeItem("notcounted") : localStorage.setItem("notcounted", "1");
    return localStorage.getItem("notcounted") === "1";
  } catch {
    return false;
  }
}

function load(): Promise<VisitData> {
  if (pending) return pending;
  pending = (async () => {
    let stored: { you?: Visitor; times: number } | null = null;
    try {
      stored = JSON.parse(localStorage.getItem(STORE) ?? "null");
    } catch {
      stored = null;
    }
    const endpoint = site.visits.endpoint;

    if (endpoint) {
      try {
        const res = await fetch(`${endpoint.replace(/\/$/, "")}/visit`, { method: notCounted() ? "GET" : "POST" });
        const data = res.ok ? await res.json() : null;
        if (data && Array.isArray(data.places)) {
          const you: Visitor | undefined = data.you ?? stored?.you;
          if (you) {
            const times = stored?.you?.no ? (data.you ? (stored.times ?? 1) + 1 : stored.times ?? 1) : 1;
            try {
              localStorage.setItem(STORE, JSON.stringify({ you: stored?.you ?? you, times }));
            } catch {
              /* ignore */
            }
            return { ...data, you: stored?.you ?? you, times, claims: typeof data.claims === "number" ? data.claims : null, source: "live" } as VisitData;
          }
        }
      } catch {
        /* fall through to the local stub */
      }
    }

    const times = localVisits();
    const ip = await ipPlace();
    const you: Visitor = { no: stored?.you?.no ?? times, ...(ip ?? tzPlace()), d: detectDevice(), t: Math.floor(Date.now() / 1000) };
    if ((import.meta.env.DEV && site.drafts)) return sample(you, times);
    return { you, times, places: [], last: null, now: you.t, devices: {}, recent: {}, claims: null, source: "local" };
  })();
  return pending;
}

export function useVisits(): VisitData | null {
  const [data, setData] = useState<VisitData | null>(null);
  useEffect(() => {
    let alive = true;
    load().then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

/** Tell the counter a stub was claimed; resolves to the new total, or null. */
export async function recordClaim(): Promise<number | null> {
  const endpoint = site.visits.endpoint;
  if (!endpoint || notCounted()) return null;
  try {
    const res = await fetch(`${endpoint.replace(/\/$/, "")}/claim`, { method: "POST" });
    const body = res.ok ? await res.json() : null;
    return typeof body?.claims === "number" ? body.claims : null;
  } catch {
    return null;
  }
}

/** Where the viewer is, for the green marker: the IP-derived place on their own visitor record. */
export function useViewerSpot(you?: Visitor): { la: number; lo: number } | null {
  return you?.la != null && you?.lo != null ? { la: you.la, lo: you.lo } : null;
}
