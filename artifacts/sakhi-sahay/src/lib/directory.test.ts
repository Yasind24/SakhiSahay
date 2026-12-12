import assert from "node:assert/strict";
import test from "node:test";
import { closestCentre, googleMapsDirectionsUrl } from "./geo";
import { getMapOscs, getOscs, matchesSearch } from "./local-api";

test("directions contain only the destination and route settings", () => {
  const url = new URL(googleMapsDirectionsUrl({ lat: 19, lon: 73 }));
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    api: "1",
    destination: "19,73",
    travelmode: "driving",
  });
});

test("nearest lookup handles empty data and keeps the first pin on ties", () => {
  const here = { lat: 19, lon: 73 };
  assert.equal(closestCentre(here, []), undefined);
  const entries = [
    { id: 1, lat: 20, lon: 72 },
    { id: 2, ...here },
    { id: 3, ...here },
  ];
  assert.deepEqual(closestCentre(here, entries), { id: 2, ...here, distanceKm: 0 });
});

test("directory and map agree on mixed-case, multi-field searches", () => {
  const sample = getMapOscs().data[0]!;
  const q = `  ${sample.district.toUpperCase()}   ${sample.state.toLowerCase()} `;
  const list = getOscs({ q, limit: 100 });
  const map = getMapOscs().data.filter(osc => matchesSearch(osc, q));
  assert.ok(list.data.some(osc => osc.id === sample.id));
  assert.deepEqual(
    list.data.filter(osc => osc.lat !== null && osc.lon !== null).map(osc => osc.id),
    map.slice(0, list.data.length).map(osc => osc.id),
  );
  assert.equal(matchesSearch(sample, "nonexistentdistrict"), false);
});
