import QtQuick

// One line of text that shrinks to its width, whatever font the tablet falls back to.
Text {
    property real u: 1
    property real size: 30
    font.family: "Noto Sans"
    font.pixelSize: Math.max(1, Math.round(size * u))
    fontSizeMode: Text.HorizontalFit
    minimumPixelSize: Math.max(1, Math.min(font.pixelSize, 10))
    horizontalAlignment: Text.AlignHCenter
    verticalAlignment: Text.AlignVCenter
    textFormat: Text.PlainText
    color: "black"
}
