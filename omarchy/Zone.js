// When a picked place's clocks change. engine/Places.js can ask for a zone's
// offset right now; a label for the morning after a clock change needs the
// one that will be showing then.

var ZONE_ID = /^[A-Za-z0-9_+][A-Za-z0-9_+\-\/]*$/

// argv printing a zone's offsets from last year through next year, from this
// machine's tzdata. Dragging the lunar cycle looks about four months away.
function changesCommand(zone, nowMs) {
  if (!ZONE_ID.test(String(zone || ""))) return []
  var year = new Date(nowMs).getUTCFullYear()
  return ["zdump", "-i", "-c", (year - 1) + "," + (year + 2), "--", String(zone)]
}

// "-05" -> -18000, "+0530" -> 19800, else null.
function parseOffset(text) {
  var m = /^([+-])(\d{2})(\d{2})?(\d{2})?$/.exec(text)
  if (!m) return null
  var seconds = Number(m[2]) * 3600 + Number(m[3] || 0) * 60 + Number(m[4] || 0)
  return m[1] === "-" ? -seconds : seconds
}

// zdump's lines -> the arguments of Sun.offsetSchedule: the first offset, then
// each change's instant and the offset from then on. null if it isn't that.
//   -           -   -05  EST        what it starts at
//   2026-03-08  03  -04  EDT  1     the clock time just after a change
function parseChanges(text) {
  var out = []
  var lines = String(text || "").split("\n")
  for (var i = 0; i < lines.length; i++) {
    var cells = lines[i].split("\t")
    if (cells.length < 3) continue
    var offset = parseOffset(cells[2])
    if (offset === null) return null
    if (cells[0] === "-") {
      if (out.length) return null
      out.push(offset)
      continue
    }
    var day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cells[0])
    var time = /^(\d{2})(?::(\d{2}))?(?::(\d{2}))?$/.exec(cells[1])
    if (!day || !time || !out.length) return null
    var clock = Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3]),
                         Number(time[1]), Number(time[2] || 0), Number(time[3] || 0))
    out.push(clock - offset * 1000, offset)
  }
  return out.length ? out : null
}

if (typeof module !== "undefined") {
  module.exports = {
    changesCommand: changesCommand,
    parseChanges: parseChanges
  }
}
