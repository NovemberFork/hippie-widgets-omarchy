#!/usr/bin/env node
"use strict"

// Which place the widget uses.
const assert = require("assert")
const Location = require("../omarchy/Location.js")
const stored = Location.parseLocationFile('{"name":" Virginia Beach ","latitude":"36.85","longitude":-75.98}')
assert.deepStrictEqual(stored, { name: "Virginia Beach", latitude: 36.85, longitude: -75.98 })
assert.deepStrictEqual(Location.parseLocationFile("not json"), { name: "", latitude: null, longitude: null })
assert.deepStrictEqual(Location.parseLocationFile('{"name":"X","latitude":999,"longitude":0}'), { name: "X", latitude: null, longitude: null })
assert.ok(Location.isAutoLocation(Location.parseLocationFile("")))
assert.ok(!Location.isAutoLocation(stored))
assert.ok(Location.hasCoordinates(stored))
const detected = { name: "Norfolk", latitude: 36.9, longitude: -76.2 }
assert.strictEqual(Location.effectiveLocation(Location.parseLocationFile(""), detected), detected)
assert.strictEqual(Location.effectiveLocation(stored, detected), stored)
assert.ok(Location.geocodeUrl("São Paulo").includes("name=S%C3%A3o%20Paulo&count=1"))
assert.strictEqual(Location.geocodeUrl("  "), "")
assert.deepStrictEqual(Location.parseGeocode('{"results":[{"latitude":-23.5,"longitude":-46.6}]}', "São Paulo"),
  { name: "São Paulo", latitude: -23.5, longitude: -46.6 })
assert.deepStrictEqual(Location.parseGeocode('{}', "Nowhere"), { name: "", latitude: null, longitude: null })

console.log("location tests ok")
