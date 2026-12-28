import QtQuick
import "Logic.js" as Logic

// The first screen. The bar at the top is there in the first frame after a tap on the app's icon; what hangs on the
// person's work and on the catalog, HomeBody.qml, follows as soon as that is read.
Item {
    id: home
    objectName: "home"
    property var ui
    property var store
    property var view               // { page }: kept while other screens are open
    readonly property real u: ui.u
    // Where the easel stands: a column at the left of a wide window, across the top of an upright one, or in a small one
    // no more than a strip.
    readonly property bool aside: width > height * 1.15 && height >= 1500 * u
    readonly property bool narrow: !aside && (width < 1100 * u || height < 1480 * u)
    signal open(int category)
    signal find(string what)        // "continue", "surprise", "picks", "favorites", "started", "all"
    signal switchPerson
    signal closeApp
    property int page: view.page

    // At the start it is put together between two frames, so the buttons above answer all the time. Coming back, all is there at once.
    Loader { id: rest; asynchronous: !home.store.settled }
    readonly property bool building: rest.status === Loader.Loading
    readonly property bool complete: rest.status === Loader.Ready && rest.item.opacity === 1
    readonly property bool known: store.loaded
    onKnownChanged: fill()
    onWidthChanged: fill()
    onHeightChanged: fill()
    Component.onCompleted: fill()
    // The file is read at once. Read beside the app, it would stay broken for the next start should this one be closed meanwhile:
    // AppLoad takes the package away, and Qt remembers what it could not read.
    property Component parts: null
    function fill() {
        if (!known || parts || !(width > 0 && height > 0)) return       // no size: AppLoad's window is made small
        parts = Qt.createComponent("HomeBody.qml", Component.PreferSynchronous, home)
        rest.setSource("HomeBody.qml", { home: home, whole: store.settled })
    }

    // Top bar. Its middle stays free of buttons: AppLoad's own swipe starts there.
    readonly property real head: (narrow ? 112 : 140) * u
    Image { id: logo; source: "bloom.png"; sourceSize: Qt.size(width, width); visible: home.width > 700 * home.u; width: Math.round((home.narrow ? 60 : 88) * home.u); height: width; x: home.ui.margin; y: (home.head - height) / 2 }
    Label { u: home.u; size: home.narrow ? 46 : 74; serif: true; text: "InkBloom"; x: logo.visible ? logo.x + logo.width + 18 * home.u : home.ui.margin; width: Math.min(Math.ceil(implicitWidth), person.x - x - 16 * home.u); height: home.head; horizontalAlignment: Text.AlignLeft }
    Btn { id: person; objectName: "person"; u: home.u; text: home.store.name; note: home.narrow ? "" : "Switch"; size: 30; serif: true; lead: logo.visible ? 74 * home.u : 0; width: (home.narrow ? (logo.visible ? 360 : 312) : 430) * home.u; x: closer.x - width - 22 * home.u; y: closer.y; onClicked: home.switchPerson()
        Medal { visible: logo.visible; u: home.u; person: home.store.people.active; name: home.store.name; x: 10 * home.u; anchors.verticalCenter: parent.verticalCenter } }
    Btn { id: closer; objectName: "close"; u: home.u; text: "Close"; width: (home.narrow ? 120 : 150) * home.u; x: home.width - home.ui.margin - width; y: (home.head - height) / 2; onClicked: home.closeApp() }
    // The whole paint box, as printers leave it along the edge of a sheet.
    Bar { id: box; objectName: "paints"; u: home.u; parts: Logic.PALETTE.map(c => ({ hex: c.hex, n: 1 })); total: Logic.PALETTE.length; x: home.ui.margin; width: home.width - 2 * x; y: home.head; height: (home.narrow ? 14 : 20) * home.u }

    readonly property real body: box.y + box.height + (narrow ? 20 : 36) * u
}
