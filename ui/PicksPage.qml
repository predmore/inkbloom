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
    Btn { id: backButton; objectName: "back"; u: page.u; icon: "back"; text: "Back"; width: 160 * page.u; x: page.ui.margin; y: (page.ui.header - height) / 2; onClicked: page.back() }
    Label { u: page.u; size: 56; serif: true; text: "Picks"; horizontalAlignment: Text.AlignLeft; x: backButton.x + backButton.width + 32 * page.u; width: 180 * page.u; height: page.ui.header }
    Label { u: page.u; size: 30; text: "Twelve pictures each"; visible: page.width > 900 * page.u; horizontalAlignment: Text.AlignRight; x: page.width - page.ui.margin - width; width: 460 * page.u; height: page.ui.header }
    Shelves {
        ui: page.ui; store: page.store; sets: page.store.collections; page: page.at; wantSpread: true
        corner: Math.max(0, page.ui.corner - page.ui.margin)
        x: page.ui.margin; y: page.ui.header + 14 * page.u; width: page.width - 2 * page.ui.margin; height: page.height - y - page.ui.margin * 0.6
        onOpen: set => page.open(set)
        onTurned: n => page.at = page.view.page = n
    }
}
