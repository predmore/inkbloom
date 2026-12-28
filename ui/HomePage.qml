import QtQuick
import "Catalog.js" as Catalog
import "Library.js" as Library
import "Logic.js" as Logic

// The first screen: the picture on the easel, five other ways to find one, and the categories.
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

    // Top bar. Its middle stays free of buttons: AppLoad's own swipe starts there.
    readonly property real head: (narrow ? 112 : 140) * u
    Icon { id: logo; name: "bloom"; visible: home.width > 700 * home.u; width: Math.round((home.narrow ? 60 : 88) * home.u); height: width; x: home.ui.margin; y: (home.head - height) / 2 }
    Label { u: home.u; size: home.narrow ? 46 : 74; serif: true; text: "InkBloom"; x: logo.visible ? logo.x + logo.width + 18 * home.u : home.ui.margin; width: Math.min(Math.ceil(implicitWidth), person.x - x - 16 * home.u); height: home.head; horizontalAlignment: Text.AlignLeft }
    Btn { id: person; objectName: "person"; u: home.u; text: home.store.name; note: home.narrow ? "" : "Switch"; size: 30; serif: true; lead: logo.visible ? 74 * home.u : 0; width: (home.narrow ? (logo.visible ? 360 : 312) : 430) * home.u; x: closer.x - width - 22 * home.u; y: closer.y; onClicked: home.switchPerson()
        Medal { visible: logo.visible; u: home.u; person: home.store.people.active; name: home.store.name; x: 10 * home.u; anchors.verticalCenter: parent.verticalCenter } }
    Btn { id: closer; objectName: "close"; u: home.u; text: "Close"; width: (home.narrow ? 120 : 150) * home.u; x: home.width - home.ui.margin - width; y: (home.head - height) / 2; onClicked: home.closeApp() }
    // The whole paint box, as printers leave it along the edge of a sheet.
    Bar { id: box; objectName: "paints"; u: home.u; parts: Logic.PALETTE.map(c => ({ hex: c.hex, n: 1 })); total: Logic.PALETTE.length; x: home.ui.margin; width: home.width - 2 * x; y: home.head; height: (home.narrow ? 14 : 20) * home.u }

    readonly property real body: box.y + box.height + (narrow ? 20 : 36) * u
    Item {
        id: easel
        objectName: "continue"
        readonly property var drawing: home.store.offered
        readonly property bool going: home.store.going !== null
        readonly property bool down: onPicture.pressed || onWords.pressed
        x: home.ui.margin; y: home.body
        width: home.narrow || home.aside ? (home.aside ? 470 * home.u : home.width - 2 * x) : picture.width
        height: picture.height

        Picture {
            id: picture
            objectName: "thumb"; u: home.u; store: home.store; art: easel.drawing.id
            sample: home.store.untouched
            width: home.narrow ? 128 * home.u : home.aside ? parent.width : Math.floor(Math.min(480 * home.u, Math.max(430 * home.u, home.width * 0.29))); height: width
        }
        Rectangle { visible: easel.down; anchors.fill: picture; color: "transparent"; border.color: "black"; border.width: 12 * home.u }
        MouseArea { id: onPicture; objectName: "hit"; anchors.fill: parent; onClicked: home.find("continue") }
    }
    Item {
        id: words
        x: home.narrow ? easel.x + picture.width + 24 * home.u : home.aside ? easel.x : easel.x + picture.width + 44 * home.u
        y: home.aside ? easel.y + easel.height + 16 * home.u : easel.y
        width: home.aside ? easel.width : home.width - home.ui.margin - x
        height: (home.narrow ? 128 : 286) * home.u

        Label { objectName: "continue-note"; u: home.u; size: home.narrow ? 34 : home.aside ? 52 : 70; serif: true; text: easel.drawing.title; horizontalAlignment: Text.AlignLeft; y: (home.narrow ? 54 : -12) * home.u; width: parent.width; height: (home.narrow ? 54 : 104) * home.u }
        Label { visible: !home.narrow; u: home.u; size: 30; horizontalAlignment: Text.AlignLeft; y: 86 * home.u; width: parent.width; height: 44 * home.u
                text: easel.going ? Catalog.CATEGORIES[easel.drawing.category].title + ", " + (Library.mode(home.store.index, easel.drawing.id) === "numbers" ? "by numbers" : "free color")
                    : picture.sample ? "This one is a sample. Yours starts blank." : Catalog.CATEGORIES[easel.drawing.category].title }
        Bar { id: far; visible: !home.narrow && picture.colored && !picture.sample; u: home.u; parts: Logic.spectrum(picture.fills); total: easel.drawing.areas; y: 148 * home.u; height: 22 * home.u; width: parent.width - 100 * home.u }
        Label { objectName: "continue-percent"; visible: far.visible && home.store.percent(easel.drawing) > 0; u: home.u; size: 30; font.bold: true; text: home.store.percent(easel.drawing) + "%"; horizontalAlignment: Text.AlignRight; x: parent.width - width; width: 86 * home.u; height: 46 * home.u; y: far.y + (far.height - height) / 2 }
        Rectangle { id: plate; visible: !home.narrow; y: (far.visible ? 200 : 156) * home.u; width: 260 * home.u; height: 76 * home.u; radius: height / 2; color: easel.down ? "white" : "black"; border.color: "black"; border.width: Math.max(1, Math.round(3 * home.u)) }
        Label { objectName: "continue-title"; u: home.u; size: home.narrow ? 28 : 32; font.bold: true; text: easel.going ? "Continue" : "Start here"
                color: home.narrow || easel.down ? "black" : "white"; horizontalAlignment: home.narrow ? Text.AlignLeft : Text.AlignHCenter
                x: 0; y: home.narrow ? 14 * home.u : plate.y; width: home.narrow ? parent.width : plate.width; height: home.narrow ? 42 * home.u : plate.height }
        MouseArea { id: onWords; objectName: "title-hit"; visible: !home.narrow; anchors.fill: parent; onClicked: home.find("continue") }
    }

    Item {
        id: ways
        x: home.narrow ? home.ui.margin : words.x; width: home.width - home.ui.margin - x
        y: home.narrow ? easel.y + easel.height + 14 * home.u : home.aside ? words.y + words.height + 20 * home.u : easel.y + easel.height - height
        height: (home.aside ? 5 * 92 : 144) * home.u
        readonly property real step: home.aside ? 92 * home.u : width / 5
        Rectangle { width: home.aside ? easel.width : parent.width; height: parent.height; radius: 24 * home.u; color: "white"; border.color: "black"; border.width: Math.max(1, Math.round(3 * home.u)) }
        Repeater {
            model: [["surprise", "Surprise", home.narrow ? "" : "any picture"], ["picks", "Picks", Catalog.COLLECTIONS.length + " sets"], ["favorites", "Favorites", String(home.store.index.favorites.length)],
                    ["started", "Started", String(home.store.begun)], ["all", "All", String(Catalog.DRAWINGS.length)]]
            Item {
                id: slot
                required property int index
                required property var modelData
                x: home.aside ? 0 : index * ways.step; y: home.aside ? index * ways.step : 0
                width: home.aside ? easel.width : ways.step; height: home.aside ? ways.step : ways.height
                Rectangle { visible: slot.index > 0; color: "black"; x: home.aside ? 20 * home.u : 0; width: home.aside ? parent.width - 40 * home.u : Math.max(1, Math.round(2 * home.u)); height: home.aside ? Math.max(1, Math.round(2 * home.u)) : parent.height - 36 * home.u; y: home.aside ? 0 : 18 * home.u }
                Way { objectName: "find-" + slot.modelData[0]; u: home.u; icon: slot.modelData[0] === "favorites" ? "heart" : slot.modelData[0]; text: slot.modelData[1]; note: slot.modelData[2]; flat: home.aside; anchors { fill: parent; margins: 6 * home.u }
                      onClicked: home.find(slot.modelData[0]) }
            }
        }
    }

    Shelves {
        ui: home.ui; store: home.store; sets: home.store.categories; page: home.page
        corner: Math.max(0, home.ui.corner - home.ui.margin)
        x: home.aside ? easel.x + easel.width + 56 * home.u : home.ui.margin; y: home.aside ? home.body : (home.narrow ? ways.y + ways.height + 20 * home.u : easel.y + easel.height + 44 * home.u)
        width: home.width - home.ui.margin - x; height: home.height - y - home.ui.margin * 0.6
        onOpen: set => home.open(set)
        onTurned: page => home.page = home.view.page = page
    }
}
