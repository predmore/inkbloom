import QtQuick
import "Catalog.js" as Catalog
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
    QtObject {
        id: style
        // The size of type and controls: 1 on the full Paper Pro. It shrinks more slowly than the window (by the
        // square root) and not below 0.6, so a small window keeps readable text and targets for a finger.
        readonly property real u: Math.max(0.6, Math.min(1, Math.sqrt(Math.min(Math.min(root.width, root.height) / 1620, Math.max(root.width, root.height) / 2160))))
        readonly property real margin: (root.width < 1250 * u ? 44 : 60) * u
        readonly property real head: 112 * u
        readonly property real header: (root.width < 1100 * u ? 112 : 132) * u      // where no picture needs the room
        // In a window, AppLoad's resize handle takes all taps in the lower right 100 x 100 px.
        readonly property real corner: root.width * root.height < 0.9 * root.screenArea ? 104 : 0
    }

    Store {
        id: shelf
        file: root.saveFile
        // What several screens ask.
        readonly property var categories: Catalog.CATEGORIES.map((c, i) => ({ title: c.title, accent: Look.accent(c.id), cover: c.cover, drawings: Catalog.DRAWINGS.filter(d => d.category === i) }))
        readonly property var collections: Catalog.COLLECTIONS.map(c => ({ title: c.title, accent: Look.accent(c.id), cover: [c.ids[0], 750], drawings: Library.pick(c.ids, Catalog.byId) }))
        readonly property var begunOnes: Library.find(Catalog.DRAWINGS, index, -1, Library.STARTED)
        readonly property int begun: begunOnes.length
        // The drawing to go on with, or a first one to start with.
        readonly property var going: Library.unfinished(index, Catalog.byId)
        readonly property var offered: { const first = Library.pick(Catalog.COLLECTIONS[0].ids, Catalog.byId); return going || Library.find(first.concat(Catalog.DRAWINGS), index, -1, Library.NEW)[0] || first[0] }
        readonly property bool untouched: Object.keys(index.counts).length === 0        // nothing colored yet, ever
        function progress(drawings) { return Logic.progress(drawings, d => Library.best(index, d.id)) }
        // Of the way a drawing was colored last, which is the one its picture and its bar show.
        function seen(d) { return Library.counts(index, d.id)[Library.mode(index, d.id) === "numbers" ? 1 : 0] }
        function percent(d) { return Math.floor(100 * seen(d) / d.areas) }
        // Below a picture. Where the other way is the one that counts, because it is finished or the only one begun, say so.
        function note(d) {
            const n = seen(d), best = Library.best(index, d.id), other = Library.mode(index, d.id) === "numbers" ? " in free color" : " by numbers"
            if (best >= d.areas && n < best) return "Finished" + other
            if (best > 0 && n === 0) return best + " of " + d.areas + other
            return Catalog.LEVELS[d.level] + ", " + (n === 0 ? d.areas + " areas" : n >= d.areas ? "finished" : n + " of " + d.areas)
        }
    }
    Component.onCompleted: { shelf.start(); show([{ screen: "home", page: 0 }]) }

    // The way here, the first screen at the bottom. Back goes up one step and finds the step as it was left: its page
    // and its filters. Every screen is built anew when it is entered, so progress and pictures are always up to date.
    property var trail: []
    // The step on top, in a plain object: a screen reads its own step once and never sees that of the next one.
    readonly property var now: ({ step: null })
    function show(way) {
        stage.sourceComponent = null
        trail = way; now.step = way[way.length - 1]
        stage.sourceComponent = ({ home: homePage, picks: picksPage, drawings: shelfPage, color: colorPage, people: peoplePage, name: namePage })[now.step.screen]
    }
    function go(step) { show(trail.concat([step])) }
    function back() { if (now.step.screen === "color") shelf.close(); if (trail.length > 1) show(trail.slice(0, -1)) }
    function list(title, accent, drawings, icon, empty) { go({ screen: "drawings", title: title, accent: accent, drawings: drawings, icon: icon || "", empty: empty || "", page: 0, level: -1, state: -1 }) }
    function openDrawing(id) { go({ screen: "color", drawing: id }) }
    // After a finished picture: an unfinished one from its category, else from anywhere, in its place on the way back.
    function another(id) {
        shelf.close()
        const d = Library.surprise(shelf.categories[Catalog.byId[id].category].drawings, shelf.index, Math.random()) || Library.surprise(Catalog.DRAWINGS, shelf.index, Math.random())
        if (d) show(trail.slice(0, -1).concat([{ screen: "color", drawing: d.id }])); else back()
    }
    function find(what) {
        if (what === "continue") openDrawing(shelf.offered.id)
        else if (what === "surprise") { const d = Library.surprise(Catalog.DRAWINGS, shelf.index, Math.random()); if (d) openDrawing(d.id); else list("All pictures", Look.hex("sky"), () => Catalog.DRAWINGS) }
        else if (what === "picks") go({ screen: "picks", page: 0 })
        else if (what === "favorites") { const ids = shelf.index.favorites; list("Favorites", Look.hex("red"), () => Library.pick(ids, Catalog.byId), "heart", "No favorites yet. Tap the heart below a picture.") }
        else if (what === "started") { const ids = Library.pick(shelf.index.recent, Catalog.byId).concat(shelf.begunOnes).filter((d, i, all) => all.indexOf(d) === i && shelf.begunOnes.indexOf(d) >= 0); list("Started", Look.hex("orange"), () => ids, "started", "Nothing started yet. Pick a picture and color a bit.") }
        else list("All pictures", Look.hex("sky"), () => Catalog.DRAWINGS)
    }

    Loader { id: stage; anchors.fill: parent; focus: true }
    Component {
        id: homePage
        HomePage {
            ui: style; store: shelf; view: root.now.step
            onOpen: n => { const c = shelf.categories[n]; root.list(c.title, c.accent, () => c.drawings) }
            onFind: what => root.find(what)
            onSwitchPerson: root.go({ screen: "people" })
            onCloseApp: root.close()
        }
    }
    Component { id: picksPage; PicksPage { ui: style; store: shelf; view: root.now.step; onOpen: n => { const c = shelf.collections[n]; root.list(c.title, c.accent, () => c.drawings) } onBack: root.back() } }
    Component { id: shelfPage; ShelfPage { ui: style; store: shelf; view: root.now.step; onOpen: id => root.openDrawing(id); onBack: root.back(); onBrowse: { root.back(); root.find("all") } } }
    Component { id: colorPage; ColorPage { ui: style; app: shelf; art: shelf.art(root.now.step.drawing); mode: Library.mode(shelf.index, root.now.step.drawing); place: shelf.categories[Catalog.byId[root.now.step.drawing].category].title; onAnother: root.another(root.now.step.drawing); onBack: root.back() } }
    // Another person starts at the first screen, so nothing of the one before stays in sight.
    Component { id: peoplePage; PeoplePage { ui: style; store: shelf; onBack: root.back(); onChosen: root.show([{ screen: "home", page: 0 }]); onTypeName: id => root.go({ screen: "name", who: id }) } }
    Component { id: namePage; NamePage { ui: style; store: shelf; who: root.now.step.who; onBack: root.back(); onDone: { if (who) root.back(); else root.show([{ screen: "home", page: 0 }]) } } }
}
