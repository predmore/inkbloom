import QtQuick
import "Look.js" as Look

// One line of text that shrinks to its width. `serif` is the voice of titles and names; everything else is sans.
Text {
    property real u: 1
    property real size: 32
    property bool serif: false
    font.family: serif ? Look.SERIF : Look.SANS
    font.pixelSize: Math.max(1, Math.round(size * u))
    fontSizeMode: Text.HorizontalFit
    minimumPixelSize: Math.max(1, Math.min(font.pixelSize, 10))
    horizontalAlignment: Text.AlignHCenter
    verticalAlignment: Text.AlignVCenter
    textFormat: Text.PlainText
    color: "black"
}
