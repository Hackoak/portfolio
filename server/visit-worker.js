/**
 * The visitor counter behind the footer's stub and world map, as one Cloudflare
 * Worker with one KV namespace. Cloudflare supplies each request's city, country
 * and coordinates (request.cf), so no third-party geolocation is involved.
 *
 * Deploy:
 *   1. Create a KV namespace and bind it to this Worker as VISITS.
 *   2. Add a route or use the workers.dev URL, then set
 *      `visits.endpoint` in src/site.config.ts to that URL.
 *   3. Allow your site's origin: set the ALLOW_ORIGIN variable (e.g. https://yoursite.dev).
 *
 * Endpoints (JSON):
 *   POST /visit  counts a visit and returns the data below, `you` included
 *   GET  /visit  returns the same without counting (used for your own browser)
 *   POST /claim  counts a claimed stub and returns { claims }
 *
 * Storage is one JSON document under the key "state". Writes are not atomic, so
 * two visits in the same instant can lose one; fine for a portfolio counter.
 *
 * Only a rounded location (about 1 degree) and a device class are kept, never an
 * IP address, and nothing identifies a person.
 */
const EMPTY = { total: 0, claims: 0, places: {}, devices: {}, hourly: {}, last: null };

const device = (ua = "") =>
  /iPhone/.test(ua) ? "iphone" : /iPad/.test(ua) ? "ipad" : /Android/.test(ua) ? "android"
  : /Windows/.test(ua) ? "windows" : /Mac OS X|Macintosh/.test(ua) ? "mac" : /Linux|X11/.test(ua) ? "linux" : "other";

export default {
  async fetch(request, env) {
    const origin = env.ALLOW_ORIGIN || "*";
    const cors = {
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type",
      "content-type": "application/json",
      "cache-control": "no-store",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const url = new URL(request.url);
    const now = Math.floor(Date.now() / 1000);
    const state = (await env.VISITS.get("state", "json")) ?? structuredClone(EMPTY);
    const save = () => env.VISITS.put("state", JSON.stringify(state));

    if (url.pathname.endsWith("/claim") && request.method === "POST") {
      state.claims += 1;
      await save();
      return new Response(JSON.stringify({ claims: state.claims }), { headers: cors });
    }

    const cf = request.cf ?? {};
    const la = cf.latitude != null ? Math.round(Number(cf.latitude)) : null;
    const lo = cf.longitude != null ? Math.round(Number(cf.longitude)) : null;
    const d = device(request.headers.get("user-agent") ?? "");
    let you = null;

    if (request.method === "POST") {
      state.total += 1;
      you = { no: state.total, c: cf.city, k: cf.country, la: cf.latitude != null ? Number(cf.latitude) : undefined, lo: cf.longitude != null ? Number(cf.longitude) : undefined, d, t: now };
      state.devices[d] = (state.devices[d] ?? 0) + 1;
      if (la !== null && lo !== null) {
        const key = `${la},${lo}`;
        const p = state.places[key] ?? { k: cf.country ?? "", c: cf.city, la, lo, n: 0, t: 0 };
        p.n += 1;
        p.t = now;
        state.places[key] = p;
        const hour = Math.floor(now / 3600);
        state.hourly[hour] = state.hourly[hour] ?? {};
        state.hourly[hour][key] = (state.hourly[hour][key] ?? 0) + 1;
        for (const h of Object.keys(state.hourly)) if (Number(h) < hour - 24) delete state.hourly[h];
        state.last = { c: cf.city, k: cf.country, la, lo, t: now };
      }
      await save();
    }

    const recent = {};
    for (const bucket of Object.values(state.hourly))
      for (const [key, n] of Object.entries(bucket)) recent[key] = (recent[key] ?? 0) + n;

    return new Response(
      JSON.stringify({ you, places: Object.values(state.places), last: state.last, now, devices: state.devices, recent, claims: state.claims }),
      { headers: cors },
    );
  },
};
