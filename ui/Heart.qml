import QtQuick

// The favorite mark: an outline, or filled.
Item {
    id: h
    property real u: 1
    property bool on: false
    property real reach: 8 * u
    readonly property bool down: area.pressed
    signal clicked
    width: 78 * u; height: 78 * u
    Rectangle { anchors.fill: parent; radius: 10 * h.u; color: h.down ? "black" : "white" }
    Canvas {
        id: mark
        anchors.centerIn: parent
        width: Math.round(46 * h.u); height: width
        renderStrategy: Canvas.Immediate
        property string look: h.on + "," + h.down
        onLookChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), ink = h.down ? "white" : "black"
            c.reset(); c.scale(width / 46, height / 46); c.beginPath(); c.moveTo(23, 41)
            c.bezierCurveTo(8, 30, 3, 23, 3, 15); c.bezierCurveTo(3, 4, 17, 1, 23, 12); c.bezierCurveTo(29, 1, 43, 4, 43, 15); c.bezierCurveTo(43, 23, 38, 30, 23, 41); c.closePath()
            if (h.on) { c.fillStyle = ink; c.fill() }
            c.strokeStyle = ink; c.lineWidth = 3.4; c.lineJoin = "round"; c.stroke()
        }
    }
    MouseArea { id: area; objectName: "hit"; anchors { fill: parent; margins: -h.reach } onClicked: h.clicked() }
}
