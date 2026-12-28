import QtQuick
import "Look.js" as Look

// A button: round at the ends, where pictures are square. Black while pressed. The finger's target is larger than the
// face: `reach` on each side.
Item {
    id: b
    property real u: 1
    property alias text: label.text
    property string note: ""            // beside the text, at the right
    property string icon: ""
    property alias size: label.size
    property real noteSize: 26
    property real lead: 0               // room at the left for something laid over the button
    property real reach: 10 * u
    property real side: reach           // the same to the left and right, where neighbors are close
    property bool chosen: false         // one of several, and the one that holds: black
    property bool primary: false        // the one thing to do here: black
    property bool flat: false           // without a frame: inside a group that has one
    property alias bold: label.font.bold
    property alias serif: label.serif
    property real radius: height / 2
    readonly property bool down: area.pressed !== (chosen || (primary && enabled))
    readonly property color ink: !enabled ? Look.FADED : down ? "white" : "black"
    signal clicked

    height: 76 * u

    // What cannot be tapped has no frame: fewer lines, and nothing that looks like a button and is none.
    Rectangle {
        objectName: "face"
        anchors.fill: parent
        radius: b.radius
        color: b.down ? "black" : b.flat ? "transparent" : "white"
        border.width: b.flat || !b.enabled ? 0 : Math.max(1, Math.round(3 * b.u))
        border.color: "black"
    }
    Item {
        id: inner
        readonly property real pad: Math.min(24 * b.u, b.width * 0.08)
        readonly property real drawn: b.icon ? 34 * b.u + (label.text ? 10 * b.u : 0) : 0
        readonly property bool beside: b.note !== "" || b.lead > 0
        anchors { fill: parent; leftMargin: b.lead || pad; rightMargin: beside ? 26 * b.u : pad }
        readonly property real room: width - drawn - (note.visible ? note.width + 14 * b.u : 0)
        readonly property real start: beside ? 0 : (width - drawn - label.width) / 2
        Icon { visible: b.icon !== ""; name: b.icon; ink: b.ink; flat: b.down || !b.enabled; x: inner.start; width: Math.round(34 * b.u); height: width; anchors.verticalCenter: parent.verticalCenter }
        Label {
            id: label
            u: b.u; color: b.ink; height: parent.height
            x: inner.start + inner.drawn; width: Math.max(0, Math.min(inner.room, Math.ceil(implicitWidth)))
            horizontalAlignment: Text.AlignLeft
        }
        Label {
            id: note
            u: b.u; size: b.noteSize; text: b.note; color: b.ink; visible: text !== ""
            width: Math.min(Math.ceil(implicitWidth), parent.width * 0.42); height: parent.height; anchors.right: parent.right
            horizontalAlignment: Text.AlignRight
        }
    }
    MouseArea { id: area; objectName: "hit"; anchors { fill: parent; margins: -b.reach; leftMargin: -b.side; rightMargin: -b.side } onClicked: b.clicked() }
}
