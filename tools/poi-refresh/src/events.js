// Picks the next raid or Max Battle event for the park map's Event day tab.
// Event list: ScrapedDuck (a public JSON mirror of Leek Duck's events page).
// Boss windows: data/event-schedules.json when an event has an entry there,
// otherwise built from the event's own times and any raid rotation running alongside it.
// Writes data/next-event.json. Times stay in Leek Duck's local-time form (no time zone).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..", "..", "..");
const EVENTS_URL = process.env.EVENTS_URL || "https://raw.githubusercontent.com/bigfoott/ScrapedDuck/data/events.json";
const TYPES = ["raid-day", "raid-hour", "raid-weekend", "max-battles", "max-mondays", "elite-raids"];
const LOOKAHEAD_DAYS = 21;

const slug = (link, id) => (String(link || "").match(/\/events\/([^/]+)/) || [])[1] || id;
const local = (s) => String(s).slice(0, 16); // "2026-12-19T06:00"

// "Now" in Garden Grove, in the same local form as the event times.
export function localNow(date = new Date(), tz = "America/Los_Angeles") {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
const addDays = (s, n) => {
  const d = new Date(s + ":00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 16);
};

function tierFromId(id) {
  if (/shadow/.test(id)) return "shadow";
  if (/mega/.test(id)) return "mega";
  if (/5-star/.test(id)) return 5;
  if (/3-star/.test(id)) return 3;
  if (/1-star/.test(id)) return 1;
  return null;
}

export function pickNext(events, now, schedules = {}) {
  const horizon = addDays(now, LOOKAHEAD_DAYS);
  const cand = events
    .filter((e) => TYPES.includes(e.eventType))
    .filter((e) => local(e.end) > now && local(e.start) < horizon)
    .sort((a, b) => local(a.start).localeCompare(local(b.start)));
  const e = cand[0];
  if (!e) return null;

  const key = slug(e.link, e.eventID);
  const sched = schedules[key];
  const isMax = e.eventType.startsWith("max");
  let windows;
  let bonuses = [];
  if (sched) {
    windows = sched.windows;
    bonuses = sched.bonuses || [];
  } else {
    // Bosses from raid rotations that overlap the event (helps Raid Hours: the 5-star boss that week).
    const overlap = events.filter((x) => x.eventType === "raid-battles" && local(x.start) <= local(e.start) && local(x.end) >= local(e.end));
    let raids = [];
    const own = e.extraData?.raidbattles?.bosses;
    if (own && own.length) raids.push({ tier: tierFromId(e.eventID) || (e.eventType === "raid-hour" ? 5 : null), bosses: own.map((b) => b.name) });
    else if (e.eventType === "raid-hour") {
      const five = overlap.filter((x) => tierFromId(x.eventID) === 5).flatMap((x) => x.extraData?.raidbattles?.bosses || []).map((b) => b.name);
      if (five.length) raids.push({ tier: 5, bosses: [...new Set(five)] });
    }
    if (isMax) raids = raids.length ? raids : [{ tier: "max", bosses: [] }];
    windows = [{ start: local(e.start), end: local(e.end), format: isMax ? "block" : "waves", every: 30, length: 25, raids, targets: isMax ? "spots" : "gyms" }];
  }
  windows = windows.map((w) => ({ targets: isMax ? "spots" : "gyms", ...w, start: local(w.start), end: local(w.end) }));

  return {
    id: key,
    name: e.name,
    type: e.eventType,
    heading: e.heading,
    link: e.link,
    start: local(e.start),
    end: local(e.end),
    windows,
    bonuses,
    note: sched ? sched.note || "" : "",
    detailed: !!sched,
  };
}

export async function refreshEvents() {
  const res = await fetch(EVENTS_URL, { headers: { "User-Agent": "ggpogo-poi-refresh/1.0" } });
  if (!res.ok) throw new Error(`ScrapedDuck HTTP ${res.status}`);
  const events = await res.json();
  const schedFile = path.join(repoRoot, "data", "event-schedules.json");
  const schedules = fs.existsSync(schedFile) ? JSON.parse(fs.readFileSync(schedFile, "utf8")) : {};
  const next = pickNext(events, localNow(), schedules);
  const out = { generatedAt: new Date().toISOString(), source: "ScrapedDuck / Leek Duck, plus data/event-schedules.json", event: next };
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dry = process.argv.includes("--dry-run");
  const lines = ["## Next raid event", ""];
  try {
    const out = await refreshEvents();
    const e = out.event;
    if (!e) lines.push(`ℹ️ No raid or Max Battle events in the next ${LOOKAHEAD_DAYS} days.`);
    else {
      lines.push(`✅ **${e.name}** (${e.type}), ${e.start.replace("T", " ")} to ${e.end.replace("T", " ")}`);
      for (const w of e.windows) lines.push(`- ${w.start.slice(11)} to ${w.end.slice(11)}: ${w.raids.map((r) => `${r.tier}★ ${r.bosses.join(", ") || "(bosses not listed)"}`).join("; ")}`);
      if (!e.detailed) lines.push("", `ℹ️ No hand-entered schedule for \`${e.id}\`. Add one to data/event-schedules.json if this event has boss windows.`);
    }
    if (!dry) fs.writeFileSync(path.join(repoRoot, "data", "next-event.json"), JSON.stringify(out, null, 1) + "\n");
  } catch (err) {
    lines.push(`❌ ${err.message}. Kept the previous next-event.json.`);
    console.log(lines.join("\n"));
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
    process.exit(1);
  }
  console.log(lines.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}
