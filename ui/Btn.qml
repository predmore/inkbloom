import QtQuick

// A light button: a thin frame, black while pressed. The finger's target is larger than the frame: `reach` on each
// side. `note` stands beside the text, or below it when `stacked`.
Item {
    id: b
    property real u: 1
    property alias text: label.text
    property string note: ""
    property bool stacked: false
    property alias size: label.size
    property real noteSize: 22
    property real reach: 10 * u
    property real side: reach           // the same to the left and right, where neighbors are close
    property bool chosen: false         // one of several, and the one that holds: black
    property bool bold: false
    readonly property bool down: area.pressed !== chosen
    readonly property color ink: !enabled ? "#767676" : down ? "white" : "black"
    signal clicked

    height: 76 * u

    Rectangle {
        objectName: "face"
        anchors.fill: parent
        radius: 10 * b.u
        color: b.down ? "black" : "white"
        border.width: Math.max(1, Math.round(3 * b.u))
        border.color: b.enabled ? "black" : "#a0a0a0"
    }
    Item {
        anchors { fill: parent; leftMargin: (beside ? 20 : 11) * b.u; rightMargin: (beside ? 20 : 11) * b.u }
        readonly property bool beside: b.note !== "" && !b.stacked
        Label {
            id: label
            u: b.u; color: b.ink; font.bold: b.bold
            width: parent.beside ? parent.width * 0.56 : parent.width
            height: b.note !== "" && b.stacked ? parent.height * 0.54 : parent.height
            horizontalAlignment: parent.beside ? Text.AlignLeft : Text.AlignHCenter
        }
        Label {
            u: b.u; size: b.noteSize; text: b.note; color: b.ink; visible: text !== ""
            width: parent.beside ? parent.width * 0.42 : parent.width
            height: b.stacked ? parent.height * 0.46 : parent.height
            anchors { right: parent.right; bottom: parent.bottom }
            horizontalAlignment: parent.beside ? Text.AlignRight : Text.AlignHCenter
        }
    }
    MouseArea { id: area; objectName: "hit"; anchors { fill: parent; margins: -b.reach; leftMargin: -b.side; rightMargin: -b.side } onClicked: b.clicked() }
}
