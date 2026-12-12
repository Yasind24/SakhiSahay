import assert from "node:assert/strict";
import { getMapOscs, getOscById } from "./local-api";
import { ALL_OSCS } from "../../../api-server/src/data/oscs";

const ids = new Set<number>();
const pins = new Map<string, number[]>();
const issues: string[] = [];
for (const { id, state, district, address, lat, lon } of ALL_OSCS) {
  if (ids.has(id) || !Number.isSafeInteger(id) || id <= 0)
    issues.push(`Invalid or repeated ID #${id}`);
  ids.add(id);
  if (![state, district, address].every((value) => value.trim()))
    issues.push(`Incomplete address #${id}`);
  if (lat == null && lon == null) continue;
  // Broad bounding box for India. This catches typos, not misplaced local pins.
  if (
    lat == null ||
    lon == null ||
    !(lat >= 6 && lat <= 38 && lon >= 68 && lon <= 98)
  ) {
    issues.push(`Check coordinates #${id}`);
    continue;
  }
  const key = `${lat},${lon}`;
  const group = pins.get(key) ?? [];
  group.push(id);
  pins.set(key, group);
}
console.log(`${ids.size} IDs, ${pins.size} distinct pins`);
const mapped = new Set(getMapOscs().data.map((osc) => osc.id));
for (const group of pins.values()) {
  const members = group.map((id) => getOscById(id)!);
  if (new Set(members.map((osc) => osc.state + "|" + osc.district)).size > 1) {
    for (const osc of members) {
      assert.equal(mapped.has(osc.id), false);
      assert.equal(osc.lat, null);
      assert.equal(osc.lon, null);
    }
  }
  if (group.length > 1)
    console.log("Review shared pin for IDs", group.join(", "));
}
if (issues.length) {
  console.error(issues.join("\n"));
  process.exitCode = 1;
}
