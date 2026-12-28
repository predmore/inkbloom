import QtQuick

// The favorite mark: an outline, or filled in red.
Item {
    id: h
    property real u: 1
    property bool on: false
    property real reach: 8 * u
    property real shift: 0              // of the mark, towards an edge it lines up with
    signal clicked
    width: 78 * u; height: 78 * u
    Rectangle { visible: area.pressed; anchors { centerIn: parent; horizontalCenterOffset: h.shift } width: Math.min(parent.width, parent.height); height: width; radius: width / 2; color: "black" }
    Icon { anchors { centerIn: parent; horizontalCenterOffset: h.shift } width: Math.round(48 * h.u); height: width; name: h.on ? "heart" : "heart-off"; ink: area.pressed ? "white" : "black" }
    MouseArea { id: area; objectName: "hit"; anchors { fill: parent; margins: -h.reach } onClicked: h.clicked() }
}
