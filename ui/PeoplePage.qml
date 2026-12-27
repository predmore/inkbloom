import QtQuick
import "Library.js" as Library

// Who is coloring: tap a name to go on as that person. No passwords; it only keeps everyone's pictures apart.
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
    readonly property real body: ui.head + 96 * u
    readonly property real row: 122 * u
    readonly property int columns: width > 1300 * u && width > height * 0.7 ? 2 : 1
    readonly property int per: Math.max(1, Math.floor((height - body - 120 * u) / row)) * columns
    readonly property int pages: Library.pages(list.length, per)
    readonly property int shown: Math.min(at, pages - 1)
    readonly property real wide: (width - 2 * ui.margin - (columns - 1) * 44 * u) / columns
    Component.onCompleted: at = Math.floor(list.findIndex(p => p.id === store.people.active) / per)

    Btn { id: backButton; objectName: "back"; u: page.u; text: "Back"; width: 130 * page.u; x: page.ui.margin; y: (page.ui.head - height) / 2; onClicked: page.back() }
    Label { u: page.u; size: 40; font.bold: true; text: "Who is coloring?"; horizontalAlignment: Text.AlignLeft; x: backButton.x + backButton.width + 28 * page.u; width: page.width - x - page.ui.margin; height: page.ui.head }
    Label { u: page.u; size: 27; text: "Everyone has their own pictures, favorites and progress."; horizontalAlignment: Text.AlignLeft; x: page.ui.margin; width: page.width - 2 * x; y: page.ui.head; height: 70 * page.u; wrapMode: Text.WordWrap }

    Repeater {
        model: page.list.slice(page.shown * page.per, (page.shown + 1) * page.per)
        Item {
            id: line
            required property int index
            required property var modelData
            readonly property bool me: modelData.id === page.store.people.active
            x: page.ui.margin + index % page.columns * (page.wide + 44 * page.u); y: page.body + Math.floor(index / page.columns) * page.row
            width: page.wide; height: 98 * page.u
            Btn {
                objectName: "person-" + line.modelData.id
                u: page.u; size: 34; bold: true; text: line.modelData.name; note: line.me && page.width > 800 * page.u ? "Coloring now" : ""; noteSize: 24; chosen: line.me; reach: 6 * page.u
                width: parent.width - 190 * page.u; height: parent.height
                onClicked: { page.store.select(line.modelData.id); page.chosen() }
            }
            Btn { objectName: "rename-" + line.modelData.id; u: page.u; size: 27; text: "Rename"; reach: 6 * page.u; width: 170 * page.u; height: parent.height; x: parent.width - width; onClicked: page.typeName(line.modelData.id) }
        }
    }
    readonly property real footY: height - 100 * u
    readonly property real footEnd: Math.max(ui.margin, ui.corner ? ui.corner + 12 * u : 0)
    Btn { objectName: "add"; u: page.u; bold: true; text: page.width < 900 * page.u ? "Add" : "Add a person"; width: (page.width < 900 * page.u ? 170 : 300) * page.u; x: page.ui.margin; y: page.pages > 1 ? page.footY : page.body + Math.ceil(page.list.length / page.columns) * page.row + 6 * page.u; onClicked: page.typeName("") }
    Pager { u: page.u; page: page.shown; pages: page.pages; y: page.footY; width: Math.min(640 * page.u, page.width - page.ui.margin - page.footEnd - (page.width < 900 * page.u ? 200 : 330) * page.u); x: page.width - page.footEnd - width; onTurn: n => page.at = n }
}
