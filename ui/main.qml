import QtQuick
import QtCore
import "Art.js" as Art
import "Logic.js" as Logic

// InkBloom: a coloring book for the reMarkable Paper Pro. An AppLoad app in QML only: no helper process,
// no network, no idle timer, no animation. Every change is saved at once.
Rectangle {
    id: root
    anchors.fill: parent
    color: "white"

    // AppLoad calls these.
    signal close
    function unloading() { store.sync() }

    // A fixed path: the tablet's own app, which hosts this one, may run without HOME.
    property url saveFile: "file:///home/root/.config/inkbloom/inkbloom.ini"
    Settings { id: store; location: root.saveFile }

    QtObject {
        id: saves
        function read(art, mode) { return Logic.parse(art, mode, store.value(Logic.saveKey(art.id, mode), "")) }
        function write(art, mode, state) { store.setValue(Logic.saveKey(art.id, mode), Logic.text(state)); store.sync() }
        function lastMode(art) { return store.value("last/" + art.id, "free") === "numbers" ? "numbers" : "free" }
        function page() { const n = parseInt(store.value("gallery/page", 0)); return n > 0 && n < Art.PAGES.length ? n : 0 }
        function turn(n) { store.setValue("gallery/page", n); store.sync() }
        function remember(art, mode) { store.setValue("last/" + art.id, mode); store.sync() }
    }

    // The page is laid out for 1620 x 2160 and scaled to the window.
    Item {
        id: stage
        readonly property real u: Math.min(root.width / 1620, root.height / 2160)
        property var art: null
        property string mode: "free"
        width: 1620 * u; height: 2160 * u
        x: Math.round((root.width - width) / 2); y: Math.round((root.height - height) / 2)

        Loader { anchors.fill: parent; sourceComponent: stage.art ? colorPage : galleryPage }
        Component {
            id: galleryPage
            GalleryPage {
                u: stage.u; app: saves
                onOpen: (art, mode) => { saves.remember(art, mode); stage.mode = mode; stage.art = art }
                onCloseApp: root.close()
            }
        }
        Component {
            id: colorPage
            ColorPage { u: stage.u; app: saves; art: stage.art; mode: stage.mode; onBack: stage.art = null }
        }
    }
}
