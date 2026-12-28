import QtQuick

// A way to find a picture: a small drawing, its name, and how many pictures wait there. Beside each other, or as a line of
// a list when `flat`.
Item {
    id: w
    property real u: 1
    property string icon
    property string text
    property string note: ""
    property bool flat: false
    signal clicked
    signal inked                    // the drawing is there
    readonly property color ink: area.pressed ? "white" : "black"
    Rectangle { visible: area.pressed; anchors.fill: parent; radius: 18 * w.u; color: "black" }
    Icon { id: mark; onPainted: w.inked(); name: w.icon; ink: w.ink; flat: area.pressed; width: Math.round(46 * w.u); height: width; x: w.flat ? 12 * w.u : (parent.width - width) / 2; y: w.flat ? (parent.height - height) / 2 : 5 * w.u }
    Label {
        u: w.u; size: 28; serif: true; text: w.text; color: w.ink
        x: w.flat ? 82 * w.u : 4 * w.u; y: w.flat ? 0 : mark.y + mark.height + 1 * w.u
        width: w.flat ? parent.width * 0.52 : parent.width - 2 * x; height: w.flat ? parent.height : 44 * w.u
        horizontalAlignment: w.flat ? Text.AlignLeft : Text.AlignHCenter
    }
    Label {
        u: w.u; size: 26; text: w.note; color: w.ink; visible: text !== ""
        x: w.flat ? parent.width * 0.52 + 82 * w.u : 4 * w.u; y: w.flat ? 0 : mark.y + mark.height + 42 * w.u
        width: w.flat ? parent.width - x - 12 * w.u : parent.width - 2 * x; height: w.flat ? parent.height : 38 * w.u
        horizontalAlignment: w.flat ? Text.AlignRight : Text.AlignHCenter
    }
    MouseArea { id: area; objectName: "hit"; anchors.fill: parent; onClicked: w.clicked() }
}
