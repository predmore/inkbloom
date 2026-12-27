.pragma library
// The rules of the library and of the people who share it, without any screen or file.

// ---- People. people = { list: [{ id, name }], next, active }. An id is "p1", "p2", ... and is never used again; a
// name is only a label, so any name is safe and can change.
var LONGEST = 16
var FIRST = "Artist 1"

function cleanName(text) {
    return String(text === undefined || text === null ? "" : text).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\ufeff]/g, " ").replace(/\s+/g, " ").trim().slice(0, LONGEST).trim()
}
function idNumber(id) { var m = typeof id === "string" ? /^p([1-9][0-9]{0,5})$/.exec(id) : null; return m ? Number(m[1]) : 0 }

// Reads the list of people. What is broken is left out; null when there is no list at all.
function parsePeople(list, next, active) {
    var raw = null
    try { raw = JSON.parse(list) } catch (e) { }
    if (!Array.isArray(raw)) return null
    var seen = {}, out = [], top = 0
    raw.forEach(function (p) {
        var n = p ? idNumber(p.id) : 0
        if (!n || seen[p.id]) return
        seen[p.id] = true; top = Math.max(top, n)
        out.push({ id: p.id, name: cleanName(p.name) || "Artist " + n })
    })
    if (!out.length) return null
    var following = Math.floor(Number(next))
    return { list: out, next: following > top ? following : top + 1, active: idNumber(active) && seen[active] === true ? active : out[0].id }
}
function firstPeople() { return { list: [{ id: "p1", name: FIRST }], next: 2, active: "p1" } }
function person(people, id) {
    for (var i = 0; i < people.list.length; i++) if (people.list[i].id === id) return people.list[i]
    return null
}
// Why a name cannot be used, or "". `self` is the id that may keep it.
function nameProblem(people, text, self) {
    var name = cleanName(text)
    if (!name) return "Type a name first."
    for (var i = 0; i < people.list.length; i++)
        if (people.list[i].id !== self && people.list[i].name.toLowerCase() === name.toLowerCase()) return "There is already a " + people.list[i].name + "."
    return ""
}
// `taken(id)` tells whether a folder of that id exists, should the counter have been lost.
function addPerson(people, text, taken) {
    var n = people.next
    while (person(people, "p" + n) || (taken && taken("p" + n))) n++
    return { list: people.list.concat([{ id: "p" + n, name: cleanName(text) }]), next: n + 1, active: "p" + n }
}
function renamePerson(people, id, text) {
    return { list: people.list.map(function (p) { return p.id === id ? { id: id, name: cleanName(text) } : p }), next: people.next, active: people.active }
}

// ---- One person's index: { counts: { drawing: [free, numbers] }, numbers: { drawing: 1 }, favorites, recent }.
// counts are filled areas, numbers marks drawings last colored by numbers, recent is newest first.
var RECENT = 24
function freshIndex() { return { counts: {}, numbers: {}, favorites: [], recent: [] } }
function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k) }
function parseIndex(text, byId) {
    var o = null, out = freshIndex()
    try { o = JSON.parse(text) } catch (e) { }
    if (!o || typeof o !== "object" || Array.isArray(o) || o.v !== 1) return null
    function known(id) { return typeof id === "string" && has(byId, id) }
    function ids(list, most) { var seen = {}; return !Array.isArray(list) ? [] : list.filter(function (id) { if (!known(id) || has(seen, id)) return false; return seen[id] = true }).slice(0, most) }
    function whole(n, most) { return typeof n === "number" && n > 0 ? Math.min(most, Math.floor(n)) : 0 }
    if (o.counts && typeof o.counts === "object") for (var k in o.counts) {
        var c = o.counts[k]
        if (known(k) && Array.isArray(c)) { var f = whole(c[0], byId[k].areas), n = whole(c[1], byId[k].areas); if (f || n) out.counts[k] = [f, n] }
    }
    if (o.numbers && typeof o.numbers === "object") for (var m in o.numbers) if (known(m)) out.numbers[m] = 1
    out.favorites = ids(o.favorites, 100000); out.recent = ids(o.recent, RECENT)
    return out
}
function indexText(x) { return JSON.stringify({ v: 1, counts: x.counts, numbers: x.numbers, favorites: x.favorites, recent: x.recent }) }
// Changed copies: an index is never changed in place.
function changed(x, key, value) { return { counts: key === "counts" ? value : x.counts, numbers: key === "numbers" ? value : x.numbers, favorites: key === "favorites" ? value : x.favorites, recent: key === "recent" ? value : x.recent } }
function plus(o, k, v) { var out = {}; for (var i in o) out[i] = o[i]; if (v === null) delete out[k]; else out[k] = v; return out }
function counts(x, id) { return has(x.counts, id) ? x.counts[id] : [0, 0] }
function withCount(x, id, mode, n) {
    var c = counts(x, id), now = mode === "numbers" ? [c[0], n] : [n, c[1]]
    return changed(x, "counts", plus(x.counts, id, now[0] || now[1] ? now : null))
}
function withOpened(x, id, mode) {
    return changed(changed(x, "numbers", plus(x.numbers, id, mode === "numbers" ? 1 : null)), "recent", [id].concat(x.recent.filter(function (r) { return r !== id })).slice(0, RECENT))
}
function withFavorite(x, id, on) {
    var rest = x.favorites.filter(function (f) { return f !== id })
    return changed(x, "favorites", on ? [id].concat(rest) : rest)
}
function mode(x, id) { return has(x.numbers, id) ? "numbers" : "free" }
function best(x, id) { var c = counts(x, id); return Math.max(c[0], c[1]) }

// ---- Finding drawings. A drawing here is an entry of the catalog: { id, title, category, areas, level }.
var NEW = 0, STARTED = 1, FINISHED = 2
function status(x, d) { var n = best(x, d.id); return n === 0 ? NEW : n >= d.areas ? FINISHED : STARTED }
// level and state: -1 for all.
function find(drawings, x, level, state) {
    return drawings.filter(function (d) { return (level < 0 || d.level === level) && (state < 0 || status(x, d) === state) })
}
function pick(ids, byId) { return ids.filter(function (id) { return has(byId, id) }).map(function (id) { return byId[id] }) }
// The drawing to go on with: the newest one that is started and not finished.
function unfinished(x, byId) { return pick(x.recent, byId).filter(function (d) { return status(x, d) === STARTED })[0] || null }
// A drawing not finished yet, by chance; not one of the last three opened, as long as there are others.
function surprise(drawings, x, chance) {
    var open = drawings.filter(function (d) { return status(x, d) !== FINISHED }), last = x.recent.slice(0, 3)
    var other = open.filter(function (d) { return last.indexOf(d.id) < 0 })
    var from = other.length ? other : open
    return from.length ? from[Math.min(from.length - 1, Math.floor(chance * from.length))] : null
}
function pages(n, size) { return Math.max(1, Math.ceil(n / size)) }
