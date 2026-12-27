import QtQuick

// A still progress bar; `part` from 0 to 1.
Rectangle {
    id: bar
    objectName: "bar"
    property real u: 1
    property real part: 0
    readonly property int line: Math.max(1, Math.round(2 * u))
    readonly property real room: width - 2 * line

    height: Math.max(5, Math.round(14 * u))
    radius: height / 2
    color: "white"
    border.width: line; border.color: "black"
    Rectangle {
        objectName: "bar-fill"
        x: bar.line; y: bar.line
        width: bar.room * bar.part; height: bar.height - 2 * bar.line
        radius: Math.min(width, height) / 2
        color: "black"
    }
}
