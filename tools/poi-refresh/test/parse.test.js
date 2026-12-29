import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCampfire, coverCells } from "../src/campfire.js";
import { parsePowerSpots } from "../src/wayfarer.js";

const box = { minLat: 33.7585, minLng: -117.9695, maxLat: 33.7665, maxLng: -117.9645 };

test("cells cover the park at level 15", () => {
  const ids = coverCells(box);
  assert.ok(ids.length >= 4 && ids.length <= 30, `got ${ids.length}`);
  for (const id of ids) assert.match(id, /^\d+$/);
});

test("campfire: gyms, stops, routes, box filter", () => {
  const data = {
    realityChannelMapObjectsByS2Cells: {
      mapObjectsByS2CellsAndTypes: [{
        s2CellId: "1",
        mapObjectsByType: [
          { type: "PGO_GYM", mapObjects: [
            { pgoGym: { name: "Gazebo", isMegaEnhancedEligible: true, location: { latitude: 33.762, longitude: -117.967 } } },
            { pgoGym: { name: "Far Gym", location: { latitude: 34.1, longitude: -117.967 } } },
          ] },
          { type: "PGO_POKESTOP", mapObjects: [
            { pgoPokestop: { name: "Dragon Boat", location: { latitude: 33.761, longitude: -117.966 } } },
            { pgoPokestop: { name: "Dragon Boat dup", location: { latitude: 33.761, longitude: -117.966 } } },
          ] },
          { type: "PGO_ROUTE", mapObjects: [
            { pgoRoute: { id: "r1", name: "Gazebo Loop", distanceMeters: 501, locationList: [
              { latitude: 33.762, longitude: -117.967 }, { latitude: 33.76201, longitude: -117.96701 }, { latitude: 33.763, longitude: -117.966 },
            ] } },
          ] },
        ],
      }],
    },
  };
  const r = parseCampfire(data, box);
  assert.equal(r.pois.length, 2);
  const gym = r.pois.find((p) => p.t === "gym");
  assert.equal(gym.n, "Gazebo");
  assert.equal(gym.sm, 1);
  assert.deepEqual(gym.c, [-117.967, 33.762]);
  assert.equal(r.pois.find((p) => p.t === "stop").n, "Dragon Boat dup");
  assert.equal(r.routes.length, 1);
  assert.equal(r.routes[0].m, 501);
  assert.equal(r.routes[0].c.length, 2, "points under 4 m apart are dropped");
});

test("wayfarer: active, inactive, skips stops and dups", () => {
  const json = { code: "OK", result: { success: true, data: [{ pois: [
    { poiId: "a", latE6: 33762000, lngE6: -117967000, title: "Rose Garden", gmo: [{ gameBrand: "HOLOHOLO", entity: "POWERSPOT", status: "ACTIVE" }] },
    { poiId: "b", latE6: 33761000, lngE6: -117966000, title: "Blue Dolphin", gmo: [{ gameBrand: "HOLOHOLO", entity: "POWERSPOT", status: "INACTIVE" }] },
    { poiId: "c", latE6: 33761500, lngE6: -117966500, title: "A Stop", gmo: [{ gameBrand: "HOLOHOLO", entity: "POKESTOP", status: "ACTIVE" }] },
    { poiId: "a", latE6: 33762000, lngE6: -117967000, title: "Rose Garden dup", gmo: [{ gameBrand: "HOLOHOLO", entity: "POWERSPOT", status: "ACTIVE" }] },
  ] }] } };
  const s = parsePowerSpots(json, box);
  assert.equal(s.length, 2);
  assert.deepEqual(s.map((x) => [x.n, x.i]), [["Rose Garden", 0], ["Blue Dolphin", 1]]);
  assert.deepEqual(s[0].c, [-117.967, 33.762]);
});

import { pickNext } from "../src/events.js";

test("events: picks the next raid event and uses hand-entered windows", () => {
  const ev = [
    { eventID: "rh", name: "Lugia Raid Hour", eventType: "raid-hour", link: "https://leekduck.com/events/rh/", start: "2026-12-23T18:00:00.000", end: "2026-12-23T19:00:00.000" },
    { eventID: "lugia-in-5-star-raid-battles", name: "Lugia in 5-star", eventType: "raid-battles", start: "2026-12-23T06:00:00.000", end: "2026-12-29T22:00:00.000", extraData: { raidbattles: { bosses: [{ name: "Lugia" }] } } },
    { eventID: "cd", name: "Clone Day", eventType: "raid-day", link: "https://leekduck.com/events/clone-day/", start: "2026-12-19T00:00:00.000", end: "2026-12-19T23:59:00.000" },
    { eventID: "old", name: "Past", eventType: "raid-day", start: "2026-12-01T00:00:00.000", end: "2026-12-01T23:59:00.000" },
  ];
  const sched = { "clone-day": { windows: [{ start: "2026-12-19T06:00", end: "2026-12-19T14:00", eggs: true, raids: [{ tier: 3, bosses: ["X"] }] }], bonuses: ["b"] } };
  const a = pickNext(ev, "2026-12-18T19:00", sched);
  assert.equal(a.id, "clone-day");
  assert.equal(a.detailed, true);
  assert.equal(a.windows[0].targets, "gyms");
  const b = pickNext(ev, "2026-12-20T09:00", sched);
  assert.equal(b.name, "Lugia Raid Hour");
  assert.deepEqual(b.windows[0].raids, [{ tier: 5, bosses: ["Lugia"] }]);
  assert.equal(pickNext(ev, "2027-02-01T00:00", sched), null);
});
