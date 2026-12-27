.pragma library
// The rules of colouring, without any screen: states are plain values and are never changed in place.
// state = { fills: {regionId: colourId}, undo: [step], redo: [step] }, step = [[regionId, before, after], ...]

var MAX_STEPS = 200
var PALETTE = [
    { id: "red",    name: "Red",    hex: "#ff0000" },
    { id: "orange", name: "Orange", hex: "#ff7600" },
    { id: "yellow", name: "Yellow", hex: "#ffff00" },
    { id: "sand",   name: "Sand",   hex: "#ffd473" },
    { id: "brown",  name: "Brown",  hex: "#a35212" },
    { id: "rose",   name: "Rose",   hex: "#ff8dd6" },
    { id: "green",  name: "Green",  hex: "#65ae00" },
    { id: "mint",   name: "Mint",   hex: "#a1ffcb" },
    { id: "sky",    name: "Sky",    hex: "#009aff" },
    { id: "blue",   name: "Blue",   hex: "#0057ff" },
    { id: "lilac",  name: "Lilac",  hex: "#992aff" },
    { id: "grey",   name: "Gray",   hex: "#667489" },
    { id: "black",  name: "Black",  hex: "#000000" },
    { id: "white",  name: "White",  hex: "#ffffff" }
]

function colour(id) {
    for (var i = 0; i < PALETTE.length; i++) if (PALETTE[i].id === id) return PALETTE[i]
    return null
}
function region(art, id) {
    for (var i = 0; i < art.regions.length; i++) if (art.regions[i].id === id) return art.regions[i]
    return null
}
function wanted(art, r) { return art.key[r.n - 1] }
function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k) }
function at(fills, id) { return has(fills, id) ? fills[id] : "" }

function fresh() { return { fills: {}, undo: [], redo: [] } }

function applied(fills, step, back) {
    var out = {}
    for (var k in fills) out[k] = fills[k]
    for (var i = 0; i < step.length; i++) {
        var c = step[i][back ? 1 : 2]
        if (c) out[step[i][0]] = c; else delete out[step[i][0]]
    }
    return out
}
function pushed(state, step) {
    return { fills: applied(state.fills, step, false), undo: state.undo.concat([step]).slice(-MAX_STEPS), redo: [] }
}

// One tap with a colour ("" is the eraser). kind: filled | erased | same | mismatch.
function tap(art, mode, state, id, colourId) {
    var r = region(art, id), before = at(state.fills, id)
    if (mode === "numbers" && colourId && wanted(art, r) !== colourId) return { kind: "mismatch", n: r.n, state: state }
    if (before === colourId) return { kind: "same", n: r.n, state: state }
    return { kind: colourId ? "filled" : "erased", n: r.n, state: pushed(state, [[id, before, colourId]]) }
}
function clear(state) {
    var step = []
    for (var k in state.fills) step.push([k, state.fills[k], ""])
    return step.length ? pushed(state, step) : state
}
function undo(state) {
    if (!state.undo.length) return state
    var step = state.undo[state.undo.length - 1]
    return { fills: applied(state.fills, step, true), undo: state.undo.slice(0, -1), redo: state.redo.concat([step]) }
}
function redo(state) {
    if (!state.redo.length) return state
    var step = state.redo[state.redo.length - 1]
    return { fills: applied(state.fills, step, false), undo: state.undo.concat([step]), redo: state.redo.slice(0, -1) }
}

function count(art, state) {
    return art.regions.filter(function (r) { return at(state.fills, r.id) !== "" }).length
}
function left(art, state, n) {
    return art.regions.filter(function (r) { return r.n === n && at(state.fills, r.id) === "" }).length
}
function done(art, state) { return count(art, state) === art.regions.length }

function saveKey(drawing, mode) { return "save/" + drawing + "-" + mode }
function text(state) { return JSON.stringify({ v: 3, fills: state.fills, undo: state.undo, redo: state.redo }) }

// Reads a save. What this version does not know (a region, a colour, a broken step) is left out, never shown.
// `fillsOnly` leaves the history out, for counting.
function parse(art, mode, saved, fillsOnly) {
    var o = null
    try { o = JSON.parse(saved) } catch (e) { }
    if (!o || (o.v !== 1 && o.v !== 2 && o.v !== 3)) return fresh()
    var split = o.v === 1 && art.id === "lighthouse"
    var byId = {}
    art.regions.forEach(function (r) { byId[r.id] = r })
    function ok(id, c) {
        var r = typeof id === "string" && has(byId, id) ? byId[id] : null
        return !!r && (c === "" || (!!colour(c) && (mode !== "numbers" || wanted(art, r) === c)))
    }
    function steps(list) {
        return Array.isArray(list) && list.every(function (s) {
            return Array.isArray(s) && s.length > 0 && s.every(function (c) {
                return Array.isArray(c) && ok(c[0], c[1]) && ok(c[0], c[2])
            })
        }) ? list.slice(-MAX_STEPS) : []
    }
    var out = fresh()
    if (o.fills && typeof o.fills === "object")
        for (var k in o.fills) if (o.fills[k] && ok(k, o.fills[k])) out.fills[k] = o.fills[k]
    if (!fillsOnly) {
        out.undo = steps(o.undo)
        out.redo = steps(o.redo)
    }
    if (split) {
        if (out.fills.lamp) out.fills["lamp-left"] = out.fills["lamp-right"] = out.fills.lamp
        // Keep each pre-split edit a single undoable action.
        out.undo.concat(out.redo).forEach(function (step) {
            step.slice().forEach(function (c) {
                if (c[0] === "lamp") step.push(["lamp-left", c[1], c[2]], ["lamp-right", c[1], c[2]])
            })
        })
    }
    // Before version 3 all parts of an area had one color: give the new parts theirs, in the same undo steps.
    if (o.v < 3) art.regions.forEach(function (r) {
        if (!r.of) return
        if (at(out.fills, r.of)) out.fills[r.id] = out.fills[r.of]
        out.undo.concat(out.redo).forEach(function (step) {
            step.slice().forEach(function (c) { if (c[0] === r.of) step.push([r.id, c[1], c[2]]) })
        })
    })
    return out
}
function filled(art, mode, saved) { return count(art, parse(art, mode, saved, true)) }

// How far a set of drawings is: the mean over them, each with its better mode, so no drawing counts twice.
// percent is rounded down and reaches 100 only when every drawing is complete. best(drawing) gives its filled areas;
// a drawing is an entry of the catalog.
function progress(drawings, best) {
    var sum = 0, all = drawings.length > 0
    drawings.forEach(function (d) {
        var n = Math.min(best(d), d.areas)
        if (n < d.areas) all = false
        sum += n / d.areas
    })
    var part = all ? 1 : drawings.length ? Math.min(sum / drawings.length, 0.999) : 0
    return { part: part, percent: all ? 100 : Math.min(99, Math.floor(part * 100 + 1e-9)) }
}
