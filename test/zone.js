#!/usr/bin/env node
"use strict"

// A picked place's clock changes, read from this machine's tzdata.
const assert = require("assert")
const { execFileSync } = require("child_process")
const Zone = require("../omarchy/Zone.js")
const Sun = require("../engine/Sun.js")

const now = Date.UTC(2026, 11, 23)
assert.deepStrictEqual(Zone.changesCommand("Asia/Tokyo", now), ["zdump", "-i", "-c", "2025,2028", "--", "Asia/Tokyo"])
for (const bad of ["", null, "-v", "a b", "$(x)", "../x"]) assert.deepStrictEqual(Zone.changesCommand(bad, now), [])

assert.deepStrictEqual(Zone.parseChanges('\nTZ="Asia/Tokyo"\n-\t-\t+09\tJST\n'), [32400])
assert.deepStrictEqual(
  Zone.parseChanges('\nTZ="America/New_York"\n-\t-\t-05\tEST\n2026-03-08\t03\t-04\tEDT\t1\n2026-11-01\t01\t-05\tEST\n'),
  [-18000, Date.UTC(2026, 2, 8, 7), -14400, Date.UTC(2026, 10, 1, 6), -18000])
assert.deepStrictEqual(Zone.parseChanges("-\t-\t+1030\t+1030\n2026-10-04\t02:30\t+11\t+11\t1\n"),
  [37800, Date.UTC(2026, 9, 3, 15, 30), 39600])
for (const bad of ["", "zdump: unknown timezone", "2026-03-08\t03\t-04\tEDT\t1\n", "-\t-\tsoon\tX\n"])
  assert.strictEqual(Zone.parseChanges(bad), null)

// The real command, against Node's own time zones, every five hours for the
// eight months the popup can be dragged across.
const wall = {}
function offsetByNode(zone, ms) {
  wall[zone] = wall[zone] || new Intl.DateTimeFormat("sv-SE", { timeZone: zone, dateStyle: "short", timeStyle: "medium" })
  return Math.round((Date.parse(wall[zone].format(ms).replace(" ", "T") + "Z") - ms) / 1000)
}
for (const zone of ["America/New_York", "Asia/Tokyo", "Europe/Oslo", "Australia/Lord_Howe", "Asia/Kolkata", "America/St_Johns"]) {
  const [command, ...args] = Zone.changesCommand(zone, now)
  const at = Sun.offsetSchedule(...Zone.parseChanges(execFileSync(command, args, { encoding: "utf8" })))
  for (let ms = now - 122 * 864e5; ms < now + 122 * 864e5; ms += 5 * 36e5)
    assert.strictEqual(at(ms), offsetByNode(zone, ms), zone + " " + new Date(ms).toISOString())
}

console.log("zone tests ok")
