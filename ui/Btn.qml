import QtQuick

// A plain button: black frame, black while pressed, no animation. `note` is an optional second line.
Rectangle {
    id: b
    property real u: 1
    property alias text: label.text
    property alias note: small.text
    readonly property bool finger: true
    readonly property bool down: area.pressed
    signal clicked

    height: 130 * u
    radius: 14 * u
    color: down ? "black" : "white"
    border.width: Math.max(2, Math.round(5 * u))
    border.color: enabled ? "black" : "#a0a0a0"

    Column {
        anchors.centerIn: parent
        width: b.width - 28 * b.u
        Label { id: label; u: b.u; width: parent.width; size: 40; color: !b.enabled ? "#808080" : b.down ? "white" : "black" }
        Label { id: small; u: b.u; width: parent.width; size: 32; font.bold: false; visible: text !== ""; color: label.color }
    }
    MouseArea { id: area; anchors.fill: parent; onClicked: b.clicked() }
}
