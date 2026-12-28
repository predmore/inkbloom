import QtQuick
import "Library.js" as Library
import "Logic.js" as Logic
import "Look.js" as Look

// InkBloom: a coloring book for the reMarkable Paper Pro. An AppLoad app in QML only: no helper process,
// no network, no idle timer, no animation. Every change is saved at once.
Rectangle {
    id: root
    anchors.fill: parent
    color: "white"

    // AppLoad calls these.
    signal close
    function unloading() { shelf.close() }

    // A fixed path: the tablet's own app, which hosts this one, may run without HOME.
    property url saveFile: "file:///home/root/.config/inkbloom/inkbloom.ini"

    // The two typefaces come with the app: what the tablet has for others is not known.
    FontLoader { source: "fonts/serif.ttf" }
    FontLoader { source: "fonts/sans.ttf" }
    FontLoader { source: "fonts/sans-bold.ttf" }

    // AppLoad runs the app full screen or in a window of any size from 400 x 533, and may resize it at any time.
    property real screenArea: Screen.width * Screen.height
    // The size of the screens. Made small, AppLoad's window hides the app and gives it no height: the last size stays then. And
    // it stays while the first screen is being built: Qt loses cards of a list that changes meanwhile, and their pictures.
    property size room: Qt.size(0, 0)
    onWidthChanged: fit()
    onHeightChanged: fit()
    readonly property bool building: stage.item !== null && stage.item.building === true
    onBuildingChanged: fit()
    function fit() { if (width > 0 && height > 0 && !building) room = Qt.size(width, height) }
    QtObject {
        id: style
        // The size of type and controls: 1 on the full Paper Pro. It shrinks more slowly than the window (by the
        // square root) and not below 0.6, so a small window keeps readable text and targets for a finger.
        readonly property real u: Math.max(0.6, Math.min(1, Math.sqrt(Math.min(Math.min(root.room.width, root.room.height) / 1620, Math.max(root.room.width, root.room.height) / 2160))))
        readonly property real margin: (root.room.width < 1250 * u ? 44 : 60) * u
        readonly property real head: 112 * u
        readonly property real header: (root.room.width < 1100 * u ? 112 : 132) * u      // where no picture needs the room
        // In a window, AppLoad's resize handle takes all taps in the lower right 100 x 100 px.
        readonly property real corner: root.room.width * root.room.height < 0.9 * root.screenArea ? 104 : 0
    }

    Store {
        id: shelf
        file: root.saveFile
        // What several screens ask, as soon as the index is read.
        readonly property var categories: !loaded ? [] : catalog.CATEGORIES.map((c, i) => ({ title: c.title, accent: Look.accent(c.id), cover: c.cover, drawings: catalog.DRAWINGS.filter(d => d.category === i) }))
        readonly property var collections: !loaded ? [] : catalog.COLLECTIONS.map(c => ({ title: c.title, accent: Look.accent(c.id), cover: [c.ids[0], 750], drawings: Library.pick(c.ids, catalog.byId) }))
        readonly property var begunOnes: !loaded ? [] : Library.find(catalog.DRAWINGS, index, -1, Library.STARTED)
        readonly property int begun: begunOnes.length
        // The drawing to go on with, or a first one to start with.
        readonly property var going: !loaded ? null : Library.unfinished(index, catalog.byId)
        readonly property var offered: { if (!loaded) return null; const first = Library.pick(catalog.COLLECTIONS[0].ids, catalog.byId); return going || Library.find(first.concat(catalog.DRAWINGS), index, -1, Library.NEW)[0] || first[0] }
        readonly property bool untouched: Object.keys(index.counts).length === 0        // nothing colored yet, ever
        readonly property bool settled: root.settled
        function progress(drawings) { return Logic.progress(drawings, d => Library.best(index, d.id)) }
        // Of the way a drawing was colored last, which is the one its picture and its bar show.
        function seen(d) { return Library.counts(index, d.id)[Library.mode(index, d.id) === "numbers" ? 1 : 0] }
        function percent(d) { return Math.floor(100 * seen(d) / d.areas) }
        // Below a picture. Where the other way is the one that counts, because it is finished or the only one begun, say so.
        function note(d) {
            const n = seen(d), best = Library.best(index, d.id), other = Library.mode(index, d.id) === "numbers" ? " in free color" : " by numbers"
            if (best >= d.areas && n < best) return "Finished" + other
            if (best > 0 && n === 0) return best + " of " + d.areas + other
            return catalog.LEVELS[d.level] + ", " + (n === 0 ? d.areas + " areas" : n >= d.areas ? "finished" : n + " of " + d.areas)
        }
    }

    // ---- The start. AppLoad shows nothing until this file is built, so only the bar of the first screen is built with it.
    // The rest comes after the first frame, a piece at a time: the index, the first screen, its pictures. When all that is on
    // the screen, what a first start has to write is written, and nothing runs any more.
    // A tap can come at any time: show() reads what is still missing, and goes on.
    Component.onCompleted: { fit(); shelf.start(); show([{ screen: "home", page: 0 }]); patience.start() }
    property bool drawn: false
    Connections { enabled: !root.drawn; target: root.Window.window; function onFrameSwapped() { root.begin() } }
    Timer { id: patience; interval: 200; onTriggered: root.begin() }       // for a window that does not tell of its frames
    onDrawnChanged: patience.stop()
    function begin() { if (!drawn) { drawn = true; readOn() } }
    function readOn() { if (!shelf.loaded) shelf.later(() => { shelf.step(); readOn() }) }
    readonly property bool complete: drawn && shelf.loaded && shelf.hung && !(stage.item && stage.item.complete === false)
    onCompleteChanged: if (complete && !settled) shelf.later(() => { shelf.flush(); settled = true })
    property bool settled: false        // the start is over

    // The way here, the first screen at the bottom. Back goes up one step and finds the step as it was left: its page
    // and its filters. Every screen is built anew when it is entered, so progress and pictures are always up to date.
    property var trail: []
    property var now: null              // the step on top
    // Each screen is a file of its own, read when it is needed: { its file, what it is given, what it says }.
    function screen(step) {
        const over = () => show([{ screen: "home", page: 0 }])      // another person starts at the first screen, so nothing of the one before stays in sight
        switch (step.screen) {
        case "home": return { file: "HomePage", given: { view: step }, said: { open: n => open(shelf.categories[n]), find: find, switchPerson: () => go({ screen: "people" }), closeApp: close } }
        case "picks": return { file: "PicksPage", given: { view: step }, said: { open: n => open(shelf.collections[n]), back: back } }
        case "drawings": return { file: "ShelfPage", given: { view: step }, said: { open: openDrawing, back: back, browse: () => { back(); find("all") } } }
        case "color": return { file: "ColorPage", given: { art: shelf.art(step.drawing), mode: Library.mode(shelf.index, step.drawing), place: shelf.categories[shelf.catalog.byId[step.drawing].category].title }, said: { another: () => another(step.drawing), back: back } }
        case "people": return { file: "PeoplePage", given: {}, said: { back: back, chosen: over, typeName: id => go({ screen: "name", who: id }) } }
        case "name": return { file: "NamePage", given: { who: step.who }, said: { back: back, done: step.who ? back : over } }
        }
    }
    function show(way) {
        if (trail.length) shelf.ready()
        stage.source = ""
        trail = way; now = way[way.length - 1]
        const s = screen(now); s.given.ui = style; s.given[now.screen === "color" ? "app" : "store"] = shelf
        stage.setSource(s.file + ".qml", s.given)
        for (const word in s.said) stage.item[word].connect(s.said[word])
    }
    function open(set) { list(set.title, set.accent, () => set.drawings) }
    function go(step) { show(trail.concat([step])) }
    function back() { if (now.screen === "color") shelf.close(); if (trail.length > 1) show(trail.slice(0, -1)) }
    function list(title, accent, drawings, icon, empty) { go({ screen: "drawings", title: title, accent: accent, drawings: drawings, icon: icon || "", empty: empty || "", page: 0, level: -1, state: -1 }) }
    function openDrawing(id) { go({ screen: "color", drawing: id }) }
    // After a finished picture: an unfinished one from its category, else from anywhere, in its place on the way back.
    function another(id) {
        shelf.close()
        const d = Library.surprise(shelf.categories[shelf.catalog.byId[id].category].drawings, shelf.index, Math.random()) || Library.surprise(shelf.catalog.DRAWINGS, shelf.index, Math.random())
        if (d) show(trail.slice(0, -1).concat([{ screen: "color", drawing: d.id }])); else back()
    }
    function find(what) {
        if (what === "continue") openDrawing(shelf.offered.id)
        else if (what === "surprise") { const d = Library.surprise(shelf.catalog.DRAWINGS, shelf.index, Math.random()); if (d) openDrawing(d.id); else list("All pictures", Look.hex("sky"), () => shelf.catalog.DRAWINGS) }
        else if (what === "picks") go({ screen: "picks", page: 0 })
        else if (what === "favorites") { const ids = shelf.index.favorites; list("Favorites", Look.hex("red"), () => Library.pick(ids, shelf.catalog.byId), "heart", "No favorites yet. Tap the heart below a picture.") }
        else if (what === "started") { const ids = Library.pick(shelf.index.recent, shelf.catalog.byId).concat(shelf.begunOnes).filter((d, i, all) => all.indexOf(d) === i && shelf.begunOnes.indexOf(d) >= 0); list("Started", Look.hex("orange"), () => ids, "started", "Nothing started yet. Pick a picture and color a bit.") }
        else list("All pictures", Look.hex("sky"), () => shelf.catalog.DRAWINGS)
    }

    Loader { id: stage; width: root.room.width; height: root.room.height; focus: true }
}
