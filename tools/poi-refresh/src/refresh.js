// Weekly POI refresh for the Garden Grove Park map.
// Writes data/park-pois.json. Exits 1 (so GitHub emails you) when something needs attention,
// but still saves whatever part of the refresh worked.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchCampfire } from "./campfire.js";
import { fetchPowerSpots, WayfarerAuthError } from "./wayfarer.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(here, "..", "config.json"), "utf8"));
const repoRoot = path.resolve(here, "..", "..", "..");
const outFile = path.join(repoRoot, cfg.output);
const dryRun = process.argv.includes("--dry-run");

const lines = ["## Park POI refresh", ""];
const say = (l = "") => {
  lines.push(l);
  console.log(l);
};
function summary() {
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}

const prev = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, "utf8")) : null;
const count = (d, t) => (d ? d.pois.filter((p) => p.t === t).length : 0);
const now = new Date().toISOString();
let fail = false;

// 1. Gyms, stops, routes
let pois = prev ? prev.pois.filter((p) => p.t !== "spot") : [];
let routes = prev ? prev.routes : [];
let poisAsOf = prev ? prev.poisAsOf : null;
try {
  const cf = await fetchCampfire(cfg.bbox);
  const before = prev ? prev.pois.filter((p) => p.t !== "spot").length : 0;
  const after = cf.pois.length;
  if (after === 0 || (before > 0 && after < before * cfg.minKeepRatio)) {
    say(`❌ Campfire returned ${after} gyms and stops (last time ${before}). Kept the old list in case this is a glitch.`);
    fail = true;
  } else {
    pois = cf.pois;
    routes = cf.routes.length || !prev ? cf.routes : prev.routes;
    poisAsOf = now;
    say(`✅ Campfire: ${count(cf, "gym")} gyms, ${count(cf, "stop")} PokéStops, ${cf.routes.length} routes (${cf.cells} map cells).`);
  }
} catch (err) {
  say(`❌ Campfire: ${err.message}${err.cause ? ` (${err.cause.code || err.cause.message})` : ""}. Kept the old gyms, stops and routes.`);
  fail = true;
}

// 2. Power Spots
let spotLog = null; // set when Wayfarer answered, appended to the history file below
let spots = prev ? prev.pois.filter((p) => p.t === "spot") : [];
let spotsAsOf = prev ? prev.powerSpotsAsOf : null;
try {
  const found = await fetchPowerSpots(cfg.bbox, process.env.WAYFARER_SESSION, process.env.WAYFARER_XSRF);
  if (found.length === 0 && spots.length > 0) {
    say(`⚠️ Wayfarer returned no Power Spots (last time ${spots.length}). Kept the old ones.`);
    fail = true;
  } else {
    const before = new Map(spots.map((s) => [s.id || s.n + s.c.join(), s.i ? "inactive" : "active"]));
    spots = found;
    spotsAsOf = now;
    const on = found.filter((s) => !s.i).length;
    say(`✅ Wayfarer: ${found.length} Power Spots, ${on} active, ${found.length - on} inactive.`);
    const flips = found.filter((s) => before.has(s.id) ? before.get(s.id) !== (s.i ? "inactive" : "active") : false);
    if (flips.length) for (const s of flips) say(`- ${s.n}: now ${s.i ? "inactive" : "active"}`);
    else if (before.size) say("- No Power Spot changed status since the last successful check.");
    spotLog = found;
  }
} catch (err) {
  if (err instanceof WayfarerAuthError) {
    say(`❌ ${err.message} Power Spot status was not updated.`);
    say("Refresh the WAYFARER_SESSION and WAYFARER_XSRF secrets (see tools/poi-refresh/README.md).");
  } else {
    say(`❌ Wayfarer: ${err.message}. Power Spot status was not updated.`);
  }
  fail = true;
}

// 3. Campsite flag, sort, write
const all = [...pois, ...spots].map((p) => {
  const q = { ...p };
  delete q.camp;
  if (q.n.indexOf(cfg.campsitePrefix) === 0) q.camp = 1;
  return q;
});
const order = { gym: 0, stop: 1, spot: 2 };
all.sort((a, b) => order[a.t] - order[b.t] || a.n.localeCompare(b.n) || a.c[1] - b.c[1]);
routes.sort((a, b) => a.n.localeCompare(b.n));

const out = {
  area: cfg.area,
  source: "Campfire (gyms, PokéStops, routes) and Wayfarer (Power Spots), via the method in topi314/campfire-map",
  poisAsOf,
  powerSpotsAsOf: spotsAsOf,
  pois: all,
  routes,
};

const sameData = (x) => JSON.stringify([x.pois, x.routes]);
const changed = !prev || sameData(prev) !== sameData(out);
say();
say(changed ? "ℹ️ Map data changed since the last run." : "ℹ️ No changes since the last run.");
if (dryRun) {
  say("Dry run: nothing written.");
} else {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  // One POI or route per line, so each week's git diff shows exactly what changed.
  const body = Object.entries(out).map(([k, v]) =>
    Array.isArray(v)
      ? `  ${JSON.stringify(k)}: [\n${v.map((x) => "    " + JSON.stringify(x)).join(",\n")}\n  ]`
      : `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`
  );
  fs.writeFileSync(outFile, "{\n" + body.join(",\n") + "\n}\n");
  // One row per Power Spot per successful Wayfarer check, for working out when they rotate.
  if (spotLog) {
    const hist = path.join(repoRoot, cfg.powerSpotHistory);
    const local = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).format(new Date(now));
    const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const rows = spotLog.map((s) => [now, local, s.id, s.n, s.n.indexOf(cfg.campsitePrefix) === 0 ? "yes" : "no", s.i ? "inactive" : "active"].map(q).join(","));
    if (!fs.existsSync(hist)) fs.writeFileSync(hist, "checked_at_utc,checked_at_local,poi_id,name,campsite,status\n");
    fs.appendFileSync(hist, rows.join("\n") + "\n");
    say(`Logged ${rows.length} rows to ${cfg.powerSpotHistory}.`);
  }
  say(`Wrote ${cfg.output}.`);
}
summary();
if (fail) process.exit(1);
