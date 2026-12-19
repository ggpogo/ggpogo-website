// Gyms, PokéStops and routes from Campfire's public map query (no sign-in needed).
// Query shape and variables follow topi314/campfire-map (Apache 2.0):
// server/campfire/client.go and queries/map_objects_by_s2_cells.graphql.

import s2 from "s2-geometry";
const { S2 } = s2;

const ENDPOINT = process.env.CAMPFIRE_API_URL || "https://niantic-social-api.nianticlabs.com/graphql";
const REALITY_CHANNEL_ID = "da83476a-c4da-4312-a610-a4f2fc2c37f0"; // Pokémon GO
const LEVEL = 15;
const OPERATION = "PgoGameMapObjectsByS2CellsProvider_mapObjectsByS2Cells_Query";

const QUERY = `query ${OPERATION}(
  $realityChannelMapObjectsByS2CellsInput: RealityChannelMapObjectsByS2CellsInput!
) {
  realityChannelMapObjectsByS2Cells(input: $realityChannelMapObjectsByS2CellsInput) {
    mapObjectsByS2CellsAndTypes {
      s2CellId
      mapObjectsByType {
        type
        mapObjects {
          mapObjectType
          pgoGym { name isMegaEnhancedEligible location { latitude longitude } }
          pgoPokestop { name location { latitude longitude } }
          pgoRoute { id name distanceMeters locationList { latitude longitude } }
        }
      }
    }
  }
}`;

// Level-15 cells (about 280 m across) covering the box, found by sampling it every ~60 m.
export function coverCells(b) {
  const ids = new Set();
  const step = 0.0005;
  for (let lat = b.minLat; lat <= b.maxLat + step; lat += step) {
    for (let lng = b.minLng; lng <= b.maxLng + step; lng += step) {
      const la = Math.min(lat, b.maxLat);
      const lo = Math.min(lng, b.maxLng);
      ids.add(S2.keyToId(S2.latLngToKey(la, lo, LEVEL)));
    }
  }
  return [...ids];
}

function vars(cellIds) {
  return {
    realityChannelMapObjectsByS2CellsInput: {
      realityChannelId: REALITY_CHANNEL_ID,
      s2CellLevel: LEVEL,
      sourcesByS2Cells: cellIds.map((id) => ({
        s2CellId: id,
        sources: [{ name: "PGO", dropTypes: ["PGO_GYM", "PGO_POKESTOP", "PGO_ROUTE"] }],
      })),
    },
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function fetchCampfire(bbox) {
  const cells = coverCells(bbox);
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "ggpogo-poi-refresh/1.0",
        "X-APOLLO-OPERATION-NAME": OPERATION,
      },
      body: JSON.stringify({ query: QUERY, variables: vars(cells) }),
    });
    const text = await res.text();
    if ([429, 502, 503].includes(res.status)) {
      last = new Error(`Campfire HTTP ${res.status}`);
      await sleep(attempt * 3000);
      continue;
    }
    if (res.status !== 200) throw new Error(`Campfire HTTP ${res.status}: ${text.slice(0, 300)}`);
    const json = JSON.parse(text);
    if (json.errors && json.errors.length && !json.data) {
      throw new Error("Campfire error: " + json.errors.map((e) => e.message).join("; "));
    }
    return { cells: cells.length, ...parseCampfire(json.data, bbox) };
  }
  throw last;
}

const inBox = (b, lat, lng) => lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng;
const loc = (l) => (l && typeof l.latitude === "number" && typeof l.longitude === "number" ? [l.longitude, l.latitude] : null);
const r6 = (n) => Math.round(n * 1e6) / 1e6;

export function parseCampfire(data, bbox) {
  const pois = new Map();
  const routes = new Map();
  const groups = data?.realityChannelMapObjectsByS2Cells?.mapObjectsByS2CellsAndTypes || [];
  for (const cell of groups) {
    for (const g of cell.mapObjectsByType || []) {
      for (const o of g.mapObjects || []) {
        if (o.pgoGym || o.pgoPokestop) {
          const src = o.pgoGym || o.pgoPokestop;
          const c = loc(src.location);
          if (!c || !inBox(bbox, c[1], c[0])) continue;
          const t = o.pgoGym ? "gym" : "stop";
          const key = `${t}:${c[1].toFixed(6)},${c[0].toFixed(6)}`;
          const p = { n: (src.name || (t === "gym" ? "Gym" : "PokéStop")).trim(), t, c: [r6(c[0]), r6(c[1])] };
          if (o.pgoGym) {
            const sm = o.pgoGym.isMegaEnhancedEligible;
            if (sm === true || sm === "true" || sm === 1) p.sm = 1;
          }
          pois.set(key, p);
        } else if (o.pgoRoute) {
          const r = o.pgoRoute;
          const path = (r.locationList || []).map(loc).filter(Boolean);
          if (path.length < 2) continue;
          if (!inBox(bbox, path[0][1], path[0][0])) continue;
          const id = r.id || `route:${path[0][1]},${path[0][0]}`;
          routes.set(id, {
            id,
            n: (r.name || "Route").trim(),
            m: Math.round(typeof r.distanceMeters === "number" ? r.distanceMeters : pathLength(path)),
            c: simplify(path).map((q) => [r6(q[0]), r6(q[1])]),
          });
        }
      }
    }
  }
  return { pois: [...pois.values()], routes: [...routes.values()] };
}

const dist = (a, b) => Math.hypot((a[0] - b[0]) * 92500, (a[1] - b[1]) * 111000);
const pathLength = (p) => p.slice(1).reduce((s, q, i) => s + dist(p[i], q), 0);

// Drop points closer than 4 m to the last kept point; keeps the file small.
function simplify(p) {
  const out = [p[0]];
  for (const q of p.slice(1)) if (dist(q, out[out.length - 1]) > 4) out.push(q);
  if (out[out.length - 1] !== p[p.length - 1]) out.push(p[p.length - 1]);
  return out;
}
