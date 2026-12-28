import QtQuick
import "Catalog.js" as Catalog
import "Library.js" as Library

// Who is coloring: tap a person to go on as them. A wall with everyone's latest picture; where there is no room for one,
// a list of names. No passwords; it only keeps everyone's pictures apart.
Item {
    id: page
    objectName: "people"
    property var ui
    property var store
    readonly property real u: ui.u
    property int at: 0
    signal back
    signal chosen
    signal typeName(string id)      // "" for a new person
    readonly property var list: store.people.list
    readonly property real body: ui.header + 86 * u
    readonly property real room: height - body - 116 * u        // above the foot
    readonly property real words: 118 * u                       // the name below a picture
    readonly property bool wall: room >= 2 * (260 * u + words) && width >= 1100 * u
    readonly property int columns: !wall ? (width > 1300 * u && width > height * 0.7 ? 2 : 1) : width > height * 1.15 ? 3 : 2
    readonly property real gapX: 44 * u
    readonly property real wide: Math.floor((width - 2 * ui.margin - (columns - 1) * gapX) / columns)
    readonly property int most: Math.max(1, Math.floor(room / (wall ? 260 * u + words : 122 * u)))     // rows
    readonly property int per: most * columns
    readonly property bool tile: wall && list.length < per              // an empty frame waits for the next person
    readonly property int pages: Library.pages(list.length, per)
    readonly property int shown: Math.min(at, pages - 1)
    readonly property var here: list.slice(shown * per, (shown + 1) * per)
    // Fewer people have larger pictures, up to square ones.
    readonly property real row: !wall ? 122 * u : Math.floor(Math.min(wide * 0.92 + words, room / Math.max(1, Math.ceil((here.length + (tile ? 1 : 0)) / columns))))
    Component.onCompleted: at = Math.floor(list.findIndex(p => p.id === store.people.active) / per)

    Btn { id: backButton; objectName: "back"; u: page.u; icon: "back"; text: "Back"; width: 160 * page.u; x: page.ui.margin; y: (page.ui.header - height) / 2; onClicked: page.back() }
    Label { u: page.u; size: 56; serif: true; text: "Who is coloring?"; horizontalAlignment: Text.AlignLeft; x: backButton.x + backButton.width + 32 * page.u; width: page.width - x - page.ui.margin; height: page.ui.header }
    Label { u: page.u; size: 30; text: "Everyone has their own pictures, favorites and progress."; horizontalAlignment: Text.AlignLeft; x: page.ui.margin; width: page.width - 2 * x; y: page.ui.header; height: 70 * page.u; wrapMode: Text.WordWrap }

    Repeater {
        model: page.here
        Item {
            id: card
            required property int index
            required property var modelData
            readonly property bool me: modelData.id === page.store.people.active
            readonly property var glance: page.wall ? page.store.glance(modelData.id) : null
            x: page.ui.margin + index % page.columns * (page.wide + page.gapX); y: page.body + Math.floor(index / page.columns) * page.row
            width: page.wide; height: page.row

            Item {
                id: frame
                visible: page.wall; width: parent.width; height: page.wall ? page.row - page.words : 0
                Loader {
                    active: page.wall && card.glance.latest !== ""; anchors.fill: parent
                    sourceComponent: Picture { objectName: "thumb"; u: page.u; store: page.store; glance: card.glance; art: card.glance.latest }
                }
                Rectangle {
                    visible: page.wall && card.glance.latest === ""; anchors.fill: parent; color: "white"; border.color: "black"; border.width: Math.max(1, Math.round(3 * page.u))
                    Icon { name: "bloom"; flat: true; width: Math.round(Math.min(170 * page.u, parent.height * 0.44)); height: width; anchors { centerIn: parent; verticalCenterOffset: -30 * page.u } }
                    Label { u: page.u; size: 30; text: "No picture yet"; width: parent.width; height: 50 * page.u; y: parent.height / 2 + Math.min(85 * page.u, parent.height * 0.22) - 14 * page.u }
                }
                Rectangle { visible: onPicture.pressed; anchors.fill: parent; color: "transparent"; border.color: "black"; border.width: 12 * page.u }
                MouseArea { id: onPicture; objectName: page.wall ? "hit" : ""; enabled: page.wall; anchors.fill: parent; onClicked: plate.clicked() }
            }
            Btn {
                id: plate
                objectName: "person-" + card.modelData.id
                u: page.u; size: 36; serif: true; text: card.modelData.name; chosen: card.me; reach: 6 * page.u; lead: 92 * page.u
                note: !(page.wide > 640 * page.u) ? "" : !page.wall ? (card.me ? "Coloring now" : "") : card.glance.finished ? card.glance.finished + " finished" : card.glance.started ? card.glance.started + " started" : ""
                x: 0; y: frame.height + 10 * page.u; width: parent.width - 154 * page.u; height: 84 * page.u
                onClicked: { page.store.select(card.modelData.id); page.chosen() }
                Medal { u: page.u; person: card.modelData.id; name: card.modelData.name; width: 64 * page.u; x: 12 * page.u; anchors.verticalCenter: parent.verticalCenter }
            }
            Btn { objectName: "rename-" + card.modelData.id; u: page.u; size: 28; text: "Rename"; reach: 6 * page.u; width: 140 * page.u; height: plate.height; x: parent.width - width; y: plate.y; onClicked: page.typeName(card.modelData.id) }
        }
    }
    readonly property real footY: height - 100 * u
    readonly property real footEnd: Math.max(ui.margin, ui.corner ? ui.corner + 12 * u : 0)
    Btn {
        objectName: "add"; u: page.u; icon: "plus"; text: page.width < 900 * page.u ? "Add" : "Add a person"
        radius: page.tile ? 0 : height / 2; reach: page.tile ? 0 : 10 * page.u; size: page.tile ? 40 : 32; serif: page.tile
        width: page.tile ? page.wide : (page.width < 900 * page.u ? 170 : 300) * page.u; height: page.tile ? page.row - page.words : 76 * page.u
        x: page.ui.margin + (page.tile ? page.here.length % page.columns * (page.wide + page.gapX) : 0)
        y: page.tile ? page.body + Math.floor(page.here.length / page.columns) * page.row : page.pages > 1 || page.wall ? page.footY : page.body + Math.ceil(page.list.length / page.columns) * page.row + 6 * page.u
        onClicked: page.typeName("")
    }
    Pager { u: page.u; page: page.shown; pages: page.pages; y: page.footY; width: Math.min(640 * page.u, page.width - page.ui.margin - page.footEnd - (page.width < 900 * page.u ? 200 : 330) * page.u); x: page.width - page.footEnd - width; onTurn: n => page.at = n }
}
