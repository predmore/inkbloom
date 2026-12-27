import QtQuick

// A color to pick: the color with its number (or "Done"), and its name below; the picked one has a black name plate.
Rectangle {
    id: s
    property real u: 1
    property color fill: "white"
    property alias mark: number.text
    property alias name: label.text
    property bool picked: false
    readonly property bool finger: true
    signal clicked

    radius: 14 * u
    color: picked ? "black" : "white"
    border.width: Math.max(2, Math.round((picked ? 12 : 4) * u))
    border.color: "black"

    Rectangle {
        id: patch
        x: s.border.width; y: x
        width: s.width - 2 * x; height: s.height - 58 * s.u - y
        color: s.fill
        radius: s.picked ? 0 : 10 * s.u
        Label { id: number; u: s.u; size: 60; anchors.fill: parent
            color: (0.299 * s.fill.r + 0.587 * s.fill.g + 0.114 * s.fill.b < 0.46) ? "white" : "black" }
    }
    Label {
        id: label
        u: s.u; size: 34
        color: s.picked ? "white" : "black"
        anchors { left: parent.left; right: parent.right; top: patch.bottom; bottom: parent.bottom; margins: 4 * s.u }
    }
    MouseArea { anchors.fill: parent; onClicked: s.clicked() }
}
