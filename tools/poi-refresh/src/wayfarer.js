// Power Spots and their active/inactive status from Wayfarer's map view.
// Needs the SESSION and XSRF-TOKEN cookies from a signed-in Wayfarer browser session.
// Request and response handling follow topi314/campfire-map (Apache 2.0):
// server/wayfarer/client.go and parse.go.

const ENDPOINT = process.env.WAYFARER_API_URL || "https://wayfarer.scopely.com/api/v1/vault/mapview/gcs";

export class WayfarerAuthError extends Error {}

export async function fetchPowerSpots(bbox, session, xsrf) {
  session = String(session || "").trim();
  xsrf = String(xsrf || "").trim();
  if (!session || !xsrf) throw new WayfarerAuthError("WAYFARER_SESSION or WAYFARER_XSRF secret is empty.");

  const u = new URL(ENDPOINT);
  u.searchParams.set("ne", `(${bbox.maxLat},${bbox.maxLng})`);
  u.searchParams.set("sw", `(${bbox.minLat},${bbox.minLng})`);
  u.searchParams.set("cellLevel", "14");

  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(u, {
      redirect: "manual", // an expired SESSION answers 302 to the login page
      headers: {
        Accept: "application/json",
        "User-Agent": "ggpogo-poi-refresh/1.0",
        Cookie: `SESSION=${session}; XSRF-TOKEN=${xsrf}`,
        "X-XSRF-TOKEN": xsrf,
      },
    });
    const text = await res.text();
    if (res.status === 429 || res.status === 502) {
      last = new Error(`Wayfarer HTTP ${res.status}`);
      await sleep(attempt * 2000);
      continue;
    }
    const type = (res.headers.get("content-type") || "").toLowerCase();
    const html = type.includes("text/html") || /^\s*<(!doctype|html)/i.test(text);
    if ([301, 302, 303, 307, 308, 401, 403].includes(res.status) || html) {
      throw new WayfarerAuthError(`Wayfarer rejected the cookies (HTTP ${res.status}).`);
    }
    if (res.status !== 200) throw new Error(`Wayfarer HTTP ${res.status}: ${text.slice(0, 300)}`);
    return parsePowerSpots(JSON.parse(text), bbox);
  }
  throw last;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function parsePowerSpots(json, bbox) {
  const r = json && json.result;
  if (!r) throw new Error("Wayfarer: empty result");
  if (!r.success && json.code && json.code !== "OK") throw new Error("Wayfarer: " + json.code);
  const out = new Map();
  for (const cell of r.data || []) {
    for (const p of cell.pois || []) {
      const g = (p.gmo || []).find((x) => String(x.gameBrand).toUpperCase() === "HOLOHOLO" && String(x.entity).toUpperCase() === "POWERSPOT");
      if (!g || !p.poiId || out.has(p.poiId)) continue;
      const lat = p.latE6 / 1e6;
      const lng = p.lngE6 / 1e6;
      if (bbox && !(lat >= bbox.minLat && lat <= bbox.maxLat && lng >= bbox.minLng && lng <= bbox.maxLng)) continue;
      out.set(p.poiId, {
        id: p.poiId,
        n: String(p.title || "Power Spot").trim(),
        t: "spot",
        i: String(g.status).toUpperCase().trim() === "INACTIVE" ? 1 : 0,
        c: [lng, lat],
      });
    }
  }
  return [...out.values()];
}
