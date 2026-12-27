import QtQuick
import QtCore
import "Catalog.js" as Catalog
import "Library.js" as Library
import "Logic.js" as Logic

// Everything on disk. Beside the main file, <folder>/inkbloom.ini, which holds the people, each person has
//   profiles/<id>/index.ini           how far each drawing is, favorites, what was opened last
//   profiles/<id>/<drawing>.ini       the colors and the history of one drawing, both modes
// so a tap writes one small file, a start reads one index and the drawing colored last, and nobody's work can reach anybody else's.
// Drawings themselves are read one at a time from the package; the last few are kept.
QtObject {
    id: store
    property url file
    readonly property string folder: file.toString().replace(/[^\/]*$/, "")
    property var people: Library.firstPeople()
    property var index: Library.freshIndex()        // of the active person
    readonly property string name: Library.person(people, people.active).name

    property Component ini: Component { Settings {} }
    function open(url) { return ini.createObject(store, { location: url }) }
    function place(who, what) { return folder + "profiles/" + who + "/" + what + ".ini" }

    // ---- drawings
    readonly property int most: 12
    property var kept: ({})
    property var order: []
    function art(id) {
        if (!kept[id]) {
            const s = open(Qt.resolvedUrl("art/" + id + ".ini")), a = JSON.parse(s.value("a/t", "null")); s.destroy()
            a.title = Catalog.byId[id].title
            kept[id] = a
            if (order.length >= most) delete kept[order.shift()]
        } else order.splice(order.indexOf(id), 1)
        order.push(id)
        return kept[id]
    }

    // ---- people
    function start() {
        const main = open(file)
        const known = Library.parsePeople(main.value("profiles/list", ""), main.value("profiles/next", 0), main.value("profiles/active", ""))
        people = known || Library.firstPeople()
        if (!known) { adopt(main); savePeople(main) }
        main.destroy()
        load(!!known)
    }
    function savePeople(open) {
        const main = open || store.open(file)
        main.setValue("profiles/list", JSON.stringify(people.list)); main.setValue("profiles/next", people.next); main.setValue("profiles/active", people.active); main.sync()
        if (!open) main.destroy()
    }
    function load(existed) {
        const s = open(place(people.active, "index")), x = Library.parseIndex(s.value("state", ""), Catalog.byId); s.destroy()
        index = x ? caughtUp(x) : existed ? rebuilt() : Library.freshIndex()
        if (!x) saveIndex()
    }
    // The index is written when a drawing is put away. Should the app have been killed before that, the file of the
    // drawing opened last knows better.
    function caughtUp(x) { return x.recent.length ? counted(x, x.recent[0]) : x }
    function counted(x, id) {
        const s = open(place(people.active, id))
        for (const mode of ["free", "numbers"]) { const n = Number(s.value(mode + "-count", 0)); if (n >= 0) x = Library.withCount(x, id, mode, Math.min(n, Catalog.byId[id].areas)) }
        s.destroy()
        return x
    }
    // A lost or damaged index: the drawings' own files say how far they are. Favorites are gone then.
    function rebuilt() {
        let x = Library.freshIndex()
        Catalog.DRAWINGS.forEach(d => {
            x = counted(x, d.id)
            if (Library.best(x, d.id)) x = Library.withOpened(x, d.id, Library.counts(x, d.id)[1] > Library.counts(x, d.id)[0] ? "numbers" : "free")
        })
        return x
    }
    // What 1.0–1.2 saved belongs to the first person. It is copied; the old entries stay as they are. Only what this
    // person does not have yet is taken, so an adoption that was cut short is finished, and one that is done again
    // because the list of people was lost never overwrites newer work.
    function adopt(main) {
        const mine = open(place("p1", "index")), done = Library.parseIndex(mine.value("state", ""), Catalog.byId) !== null; mine.destroy()
        if (done) return
        const numbers = []
        Catalog.DRAWINGS.forEach(d => {
            const texts = ["free", "numbers"].map(mode => String(main.value(Logic.saveKey(d.id, mode), "") || ""))
            if (!texts[0] && !texts[1]) return
            const to = open(place("p1", d.id)), a = art(d.id)
            texts.forEach((text, i) => {
                const mode = i ? "numbers" : "free"
                if (text && String(to.value(mode + "-count", "")) === "") { to.setValue(mode, text); to.setValue(mode + "-count", Logic.filled(a, mode, text)) }
            })
            to.sync(); to.destroy()
            if (main.value("last/" + d.id, "free") === "numbers") numbers.push(d.id)
        })
        let x = rebuilt()
        numbers.forEach(id => x = Library.withOpened(x, id, "numbers"))
        index = x; saveIndex()
    }
    function select(id) {
        if (id === people.active || !Library.person(people, id)) return
        close()
        people = { list: people.list, next: people.next, active: id }
        savePeople(); load(true)
    }
    function add(name) {
        close()
        people = Library.addPerson(people, name, used)
        savePeople(); load(false)
    }
    // Whether a folder holds somebody's work, though the list of people does not know them.
    function used(id) {
        const has = (what, key) => { const s = open(place(id, what)), v = String(s.value(key, "")); s.destroy(); return v !== "" }
        return has("index", "owner") || Catalog.DRAWINGS.some(d => has(d.id, "free-count") || has(d.id, "numbers-count"))
    }
    function rename(id, name) { people = Library.renamePerson(people, id, name); savePeople() }

    // ---- the active person's work
    function saveIndex() {
        const s = open(place(people.active, "index"))
        s.setValue("owner", people.active); s.setValue("state", Library.indexText(index)); s.sync(); s.destroy(); late = false
    }
    function favorite(id, on) { index = Library.withFavorite(index, id, on); saveIndex() }
    // The colors of a drawing as last seen, for its picture in a list. {} without opening a file when there are none.
    function fills(id) {
        const mode = Library.mode(index, id)
        if (!Library.counts(index, id)[mode === "numbers" ? 1 : 0]) return {}
        const s = open(place(people.active, id)), f = Logic.parse(art(id), mode, s.value(mode, ""), true).fills; s.destroy()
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
    function close() { if (desk) { desk.sync(); desk.destroy(); desk = null } laid = ""; if (late) saveIndex() }
}
