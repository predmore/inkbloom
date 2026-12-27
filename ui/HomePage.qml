import QtQuick
import "Catalog.js" as Catalog
import "Library.js" as Library

// The first screen: who is coloring, the ways to find a picture, and the categories.
Item {
    id: home
    objectName: "home"
    property var ui
    property var store
    property var view               // { page }: kept while other screens are open
    readonly property real u: ui.u
    readonly property bool narrow: width < 1250 * u
    readonly property var going: Library.unfinished(store.index, Catalog.byId)
    signal open(int category)
    signal find(string what)        // "continue", "surprise", "picks", "favorites", "started", "all"
    signal switchPerson
    signal closeApp
    property int page: view.page

    // Top bar. Its middle stays free of buttons: AppLoad's own swipe starts there.
    Label { u: home.u; size: 46; font.bold: true; text: "InkBloom"; x: home.ui.margin; width: Math.min(implicitWidth, person.x - x - 16 * home.u); height: home.ui.head; horizontalAlignment: Text.AlignLeft }
    Btn { id: person; objectName: "person"; u: home.u; text: home.store.name; note: home.narrow ? "" : "Switch"; size: 28; bold: true; width: (home.narrow ? 290 : 400) * home.u; x: closer.x - width - 22 * home.u; y: closer.y; onClicked: home.switchPerson() }
    Btn { id: closer; objectName: "close"; u: home.u; text: "Close"; width: (home.narrow ? 120 : 150) * home.u; x: home.width - home.ui.margin - width; y: (home.ui.head - height) / 2; onClicked: home.closeApp() }

    // Go on where you left off, or five other ways in.
    Item {
        id: strip
        x: home.ui.margin; y: home.ui.head + 4 * home.u; width: home.width - 2 * home.ui.margin
        readonly property real gap: 18 * home.u
        readonly property real high: 128 * home.u
        height: home.narrow ? 2 * high + gap - 24 * home.u : high
        Item {
            id: goOn
            objectName: "continue"
            width: home.narrow ? strip.width : 500 * home.u; height: strip.high
            readonly property var drawing: home.going || Catalog.byId[Catalog.COLLECTIONS[0].ids[0]]
            Rectangle { objectName: "face"; anchors.fill: parent; radius: 10 * home.u; color: "white"; border.color: "black"; border.width: Math.max(1, Math.round((goArea.pressed ? 10 : 3) * home.u)) }
            Picture { id: small; objectName: "thumb"; u: home.u; store: home.store; art: goOn.drawing.id; x: 11 * home.u; y: x; width: parent.height - 2 * x; height: width }
            Label { objectName: "continue-title"; u: home.u; size: 32; font.bold: true; text: home.going ? "Continue" : "Start here"; horizontalAlignment: Text.AlignLeft; x: small.x + small.width + 20 * home.u; y: 18 * home.u; height: 46 * home.u; width: parent.width - x - 16 * home.u }
            Label { objectName: "continue-note"; u: home.u; size: 25; text: goOn.drawing.title + (home.going ? ", " + home.store.percent(goOn.drawing) + "%" : ""); horizontalAlignment: Text.AlignLeft; x: small.x + small.width + 20 * home.u; y: 66 * home.u; height: 40 * home.u; width: parent.width - x - 16 * home.u }
            MouseArea { id: goArea; objectName: "hit"; anchors.fill: parent; onClicked: home.find("continue") }
        }
        Repeater {
            model: [["surprise", "Surprise", home.narrow ? "" : "by chance"], ["picks", "Picks", Catalog.COLLECTIONS.length + " sets"], ["favorites", "Favorites", String(home.store.index.favorites.length)],
                    ["started", "Started", String(home.store.begun)], ["all", "All", Catalog.DRAWINGS.length + (home.narrow ? "" : " pictures")]]
            Btn {
                required property int index
                required property var modelData
                readonly property real start: home.narrow ? 0 : goOn.width + strip.gap
                objectName: "find-" + modelData[0]
                u: home.u; text: modelData[1]; note: modelData[2]; stacked: true; size: 28; noteSize: 21; reach: 0
                width: (strip.width - start - 4 * strip.gap) / 5; height: home.narrow ? strip.high - 24 * home.u : strip.high
                x: start + index * (width + strip.gap); y: home.narrow ? strip.high + strip.gap : 0
                onClicked: home.find(modelData[0])
            }
        }
    }

    Shelves {
        ui: home.ui; store: home.store; sets: home.store.categories; page: home.page
        corner: Math.max(0, home.ui.corner - home.ui.margin)
        x: home.ui.margin; y: strip.y + strip.height + 28 * home.u; width: home.width - 2 * home.ui.margin; height: home.height - y - home.ui.margin * 0.7
        onOpen: set => home.open(set)
        onTurned: page => home.page = home.view.page = page
    }
}
