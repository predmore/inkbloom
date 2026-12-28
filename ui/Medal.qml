import QtQuick
import "Look.js" as Look

// A person: their color and their first letter.
Rectangle {
    id: m
    property real u: 1
    property string person              // "p1", ...
    property string name
    width: 56 * u; height: width; radius: width / 2
    color: Look.medal(person)
    border.color: "black"; border.width: Math.max(1, Math.round(3 * u))
    Label { anchors.centerIn: parent; width: parent.width * 0.7; height: parent.height; u: 1; size: m.width * 0.5; serif: true; text: Look.initial(m.name); color: Look.on(m.color) }
}
