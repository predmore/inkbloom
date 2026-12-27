import QtQuick

// The hand-picked sets.
Item {
    id: page
    objectName: "picks"
    property var ui
    property var store
    property var view
    readonly property real u: ui.u
    property int at: view.page
    signal open(int set)
    signal back
    Btn { id: backButton; objectName: "back"; u: page.u; text: "Back"; width: 130 * page.u; x: page.ui.margin; y: (page.ui.head - height) / 2; onClicked: page.back() }
    Label { u: page.u; size: 40; font.bold: true; text: "Picks"; horizontalAlignment: Text.AlignLeft; x: backButton.x + backButton.width + 28 * page.u; width: page.width - x - page.ui.margin; height: page.ui.head }
    Shelves {
        ui: page.ui; store: page.store; sets: page.store.collections; page: page.at
        corner: Math.max(0, page.ui.corner - page.ui.margin)
        x: page.ui.margin; y: page.ui.head + 4 * page.u; width: page.width - 2 * page.ui.margin; height: page.height - y - page.ui.margin * 0.7
        onOpen: set => page.open(set)
        onTurned: n => page.at = page.view.page = n
    }
}
