import QtQuick
import QtCore
import "Library.js" as Library
import "Logic.js" as Logic

// Everything on disk. Beside the main file, <folder>/inkbloom.ini, which holds the people, each person has
//   artists/<id>/index.ini            how far each drawing is, favorites, what was opened last, pen only or not
//   artists/<id>/<drawing>.ini        the colors and the history of one drawing, both modes
// so a tap writes one small file, a start reads one index and the drawing colored last, and nobody's work can reach anybody else's.
// Drawings themselves are read one at a time from the package; the last few are kept.
// To open at once, the app starts with the people alone (start). The active person's index follows after the first frame, in
// steps (step), or at once when somebody taps before that (ready). What a start has to write waits till all is on the screen (flush).
QtObject {
    id: store
    property url file
    readonly property string folder: file.toString().replace(/[^\/]*$/, "")
    property var people: Library.firstPeople()
    property var index: Library.freshIndex()        // of the active person
    property bool penOnly: false                    // the active person's choice: only the pen colors
    property var catalog: null                      // Catalog.js and Geo.js, read with the index
    property var geo: null
    property bool loaded: false                     // the index is read
    readonly property string name: Library.person(people, people.active).name

    property Component ini: Component { Settings {} }
    function open(url) { return ini.createObject(store, { location: url }) }
    function place(who, what) { return folder + "artists/" + who + "/" + what + ".ini" }

    // ---- drawings
    readonly property int most: 12
    property var kept: ({})
    property var order: []
    function art(id) {
        if (!kept[id]) {
            const s = open(Qt.resolvedUrl("art/" + id + ".ini")), a = geo.unpack(JSON.parse(s.value("a/t", "null"))); s.destroy()
            a.title = catalog.byId[id].title
            kept[id] = a
            if (order.length >= most) delete kept[order.shift()]
        } else order.splice(order.indexOf(id), 1)
        order.push(id)
        return kept[id]
    }

    // ---- work that can wait, one piece at a time: between two pieces the screen is drawn and taps are answered. With nothing
    // left to do nothing runs, not even a clock.
    property var jobs: []
    function later(job) { jobs.push(job); if (!turn.running) turn.start() }
    property Timer turn: Timer { interval: 1; onTriggered: { store.jobs.shift()(); if (store.jobs.length) start() } }

    // ---- pictures in lists (Picture.qml). They come to their frames all at once, when the last of them is ready: on paper
    // each change is a flash. Blank ones are read beside the app, colored ones painted one at a time between taps.
    property var wall: []                           // waiting to be seen
    readonly property bool hung: waiting === 0
    property int waiting: 0
    function hang(p, colored) { wall.push(p); waiting = wall.length; if (colored) later(() => { if (wall.indexOf(p) >= 0) p.read() }); else p.blank = true }
    function take(p) { const i = wall.indexOf(p); if (i >= 0) { wall.splice(i, 1); look() } }
    function look() { if (wall.every(p => p.ready)) { const all = wall; wall = []; all.forEach(p => p.shown = true) } waiting = wall.length }

    // ---- people
    function start() {
        const main = open(file)
        const known = Library.parsePeople(main.value("profiles/list", ""), main.value("profiles/next", 0), main.value("profiles/active", ""))
        main.destroy()
        people = known || Library.firstPeople(); unsaved = !known
    }
    property bool unsaved: false    // the list of people on disk is missing
    function flush() { if (unsaved) savePeople(); if (late) saveIndex() }
    function savePeople() {
        const main = open(file)
        main.setValue("profiles/list", JSON.stringify(people.list)); main.setValue("profiles/next", people.next); main.setValue("profiles/active", people.active); main.sync()
        main.destroy(); unsaved = false
    }
    function load(existed) {
        const s = open(place(people.active, "index")), x = Library.parseIndex(s.value("state", ""), catalog.byId)
        penOnly = String(s.value("pen-only", "")) === "true"; s.destroy()
        if (x) { index = caughtUp(x); loaded = true; return }
        index = Library.freshIndex(); late = true
        if (existed) { loaded = false; lost = { x: index, at: 0 } } else loaded = true
    }
    function openBooks() { const b = Qt.createComponent("Books.qml", Component.PreferSynchronous, store).createObject(store); catalog = b.catalog; geo = b.geo }
    // The next piece of reading the index; ready() does all that is left.
    function step() { if (!catalog) openBooks(); else if (lost) rebuild(lost); else if (!loaded) load(true) }      // also when the list is lost: the first person's work may still be there
    function ready() { while (!loaded) step() }
    // The index is written when a drawing is put away. Should the app have been killed before that, the file of the
    // drawing opened last knows better.
    function caughtUp(x) { return x.recent.length ? counted(x, x.recent[0]) : x }
    function counted(x, id) {
        const s = open(place(people.active, id))
        for (const mode of ["free", "numbers"]) { const n = Number(s.value(mode + "-count", 0)); if (n >= 0) x = Library.withCount(x, id, mode, Math.min(n, catalog.byId[id].areas)) }
        s.destroy()
        return x
    }
    // A lost or damaged index: the drawings' own files say how far they are, some of them at each step. Favorites are gone then.
    property var lost: null         // { x: the index so far, at: the next drawing }
    function rebuild(l) {
        catalog.DRAWINGS.slice(l.at, l.at + 100).forEach(d => {
            l.x = counted(l.x, d.id)
            if (Library.best(l.x, d.id)) l.x = Library.withOpened(l.x, d.id, Library.counts(l.x, d.id)[1] > Library.counts(l.x, d.id)[0] ? "numbers" : "free")
        })
        l.at += 100
        if (l.at < catalog.DRAWINGS.length) return
        before(people.active).reverse().forEach(id => l.x = Library.withFavorite(l.x, id, true))
        index = l.x; lost = null; loaded = true
    }
    // 1.4 drew every picture again, so colors saved by 1.0 to 1.3 fit no area any more: progress starts anew, in a folder of
    // its own. The people stay, and so do their favorites. The old files are left as they are.
    function before(who) {
        const s = open(folder + "profiles/" + who + "/index.ini"), x = Library.parseIndex(s.value("state", ""), catalog.byId); s.destroy()
        return x ? x.favorites : []
    }
    function select(id) {
        if (id === people.active || !Library.person(people, id)) return
        close()
        people = { list: people.list, next: people.next, active: id }
        savePeople(); load(true); ready(); flush()
    }
    function add(name) {
        close()
        people = Library.addPerson(people, name, used)
        savePeople(); load(false); flush()
    }
    // Whether a folder holds somebody's work, though the list of people does not know them.
    function used(id) {
        const has = (what, key) => { const s = open(place(id, what)), v = String(s.value(key, "")); s.destroy(); return v !== "" }
        return has("index", "owner") || catalog.DRAWINGS.some(d => has(d.id, "free-count") || has(d.id, "numbers-count"))
    }
    function rename(id, name) { people = Library.renamePerson(people, id, name); savePeople() }

    // ---- the active person's work
    function saveIndex() {
        const s = open(place(people.active, "index"))
        s.setValue("owner", people.active); s.setValue("state", Library.indexText(index)); s.setValue("pen-only", penOnly); s.sync(); s.destroy(); late = false
    }
    function favorite(id, on) { index = Library.withFavorite(index, id, on); saveIndex() }
    function setPenOnly(on) { penOnly = on; saveIndex() }
    // What the list of people tells of each: { id, index, started, finished, latest }, latest being the drawing they colored
    // last. Only the active person's index is ever written.
    function glance(id) {
        let x = index
        if (id !== people.active) { const s = open(place(id, "index")); x = Library.parseIndex(s.value("state", ""), catalog.byId) || Library.freshIndex(); s.destroy() }
        const all = Object.keys(x.counts).map(d => Library.status(x, catalog.byId[d]))
        return { id: id, index: x, started: all.filter(s => s === Library.STARTED).length, finished: all.filter(s => s === Library.FINISHED).length,
                 latest: x.recent.filter(d => Library.best(x, d) > 0)[0] || "" }
    }
    function sample(id) {
        const a = art(id), out = {}
        a.regions.forEach(r => { if (r.box[0] + r.box[2] / 2 < geo.SIZE / 2) out[r.id] = Logic.wanted(a, r) })
        return out
    }
    // The colors of a drawing as last seen, for its picture in a list. {} without opening a file when there are none.
    // `of`: a glance, when it is not the active person's.
    function begunBy(id, of) { const x = of ? of.index : index; return Library.counts(x, id)[Library.mode(x, id) === "numbers" ? 1 : 0] > 0 }
    function fills(id, of) {
        if (!begunBy(id, of)) return {}
        const mode = Library.mode(of ? of.index : index, id), s = open(place(of ? of.id : people.active, id)), f = Logic.parse(art(id), mode, s.value(mode, ""), true).fills; s.destroy()
        return f
    }
    property var desk: null         // the file of the drawing on the desk
    property string laid: ""
    function read(id, mode) {
        if (laid !== id) { close(); desk = open(place(people.active, id)); laid = id }
        const state = Logic.parse(art(id), mode, desk.value(mode, "")), n = Logic.count(art(id), state)
        index = Library.withCount(Library.withOpened(index, id, mode), id, mode, n); saveIndex()
        return state
    }
    function write(id, mode, state) {
        const n = Logic.count(art(id), state)
        desk.setValue(mode, Logic.text(state)); desk.setValue(mode + "-count", n); desk.sync()
        if (n !== Library.counts(index, id)[mode === "numbers" ? 1 : 0]) { index = Library.withCount(index, id, mode, n); late = true }
    }
    property bool late: false       // the index on disk is behind
    function close() { if (desk) { desk.sync(); desk.destroy(); desk = null } laid = ""; if (loaded) flush() }
}
