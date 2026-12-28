import QtQuick
import "Look.js" as Look

// A color to pick, like a pan in a paint box: flat color to the edge, its number on it, its name below. The picked one has
// a heavy black ring, with white between, which holds on every color.
Item {
    id: s
    property real u: 1
    property color fill: "white"
    property alias mark: number.text
    property string icon: ""        // instead of a number
    property alias name: label.text
    property bool picked: false
    property bool plain: false      // small windows: without the name
    property real reach: 5 * u
    signal clicked

    readonly property real foot: plain ? 0 : 41 * u
    readonly property color ink: Look.on(fill)

    Rectangle {
        id: face
        objectName: "face"
        width: parent.width; height: parent.height - s.foot
        radius: 16 * s.u
        color: "white"
        border.width: Math.max(1, Math.round((s.picked ? 7 : 3) * s.u)); border.color: "black"
        Rectangle {
            readonly property real inset: s.picked ? Math.round(13 * s.u) : face.border.width
            anchors { fill: parent; margins: inset }
            radius: Math.max(0, face.radius - inset); color: s.fill
            border.width: s.picked ? Math.max(1, Math.round(2 * s.u)) : 0; border.color: "black"
        }
        Label { id: number; visible: !s.icon; u: s.u; size: 44; font.bold: true; color: s.ink; anchors { fill: parent; margins: 4 * s.u } }
        Icon { visible: s.icon !== ""; name: s.icon; ink: s.ink; anchors.centerIn: parent; width: Math.round(Math.min(48 * s.u, parent.height * 0.6)); height: width }
    }
    Label {
        id: label
        u: s.u; size: 26; visible: !s.plain; font.bold: s.picked
        anchors { left: parent.left; right: parent.right; bottom: parent.bottom }
        height: s.foot
    }
    MouseArea { objectName: "hit"; anchors { fill: parent; margins: -s.reach } onClicked: s.clicked() }
}
