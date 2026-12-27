import QtQuick

// A color to pick: the color with its number (or "Done") and its name below. The picked one has a black name plate
// and a heavy frame.
Item {
    id: s
    property real u: 1
    property color fill: "white"
    property alias mark: number.text
    property alias name: label.text
    property bool picked: false
    property bool plain: false      // small windows: without the name
    property real reach: 5 * u
    signal clicked

    Rectangle {
        id: face
        objectName: "face"
        anchors.fill: parent
        radius: 10 * s.u
        color: s.picked ? "black" : "white"
        border.width: Math.max(1, Math.round((s.picked ? (s.plain ? 12 : 8) : 3) * s.u))
        border.color: "black"
        Rectangle {
            id: patch
            x: face.border.width; y: x
            width: face.width - 2 * x; height: face.height - (s.plain ? y : 38 * s.u) - y
            color: s.fill
            border.color: "white"
            border.width: s.picked && s.fill.r + s.fill.g + s.fill.b === 0 ? Math.max(2, Math.round(4 * s.u)) : 0
            radius: s.picked ? 0 : 7 * s.u
            Label { id: number; u: s.u; size: 42; font.bold: true; anchors { fill: parent; margins: 4 * s.u }
                color: (0.299 * s.fill.r + 0.587 * s.fill.g + 0.114 * s.fill.b < 0.46) ? "white" : "black" }
        }
        Label {
            id: label
            u: s.u; size: 24; visible: !s.plain
            color: s.picked ? "white" : "black"
            anchors { left: parent.left; right: parent.right; top: patch.bottom; bottom: parent.bottom; leftMargin: 6 * s.u; rightMargin: 6 * s.u; bottomMargin: 3 * s.u }
        }
    }
    MouseArea { objectName: "hit"; anchors { fill: parent; margins: -s.reach } onClicked: s.clicked() }
}
