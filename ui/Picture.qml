import QtQuick
import "Geo.js" as Geo
import "Logic.js" as Logic

// A whole drawing in a frame, painted once. Without colors it is the ready-made blank picture; only a drawing the
// active person has colored is read and painted. When the frame is not square the drawing covers it, with the height
// `middle` (0..1500) kept in the middle.
Item {
    id: p
    property real u: 1
    property var store
    property string art
    property real middle: Geo.SIZE / 2
    readonly property real side: Math.max(width, height)
    readonly property real shift: -Math.max(0, Math.min(side - height, middle * side / Geo.SIZE - height / 2))
    property var glance: null           // of another person than the active one: Store.glance
    property bool sample: false         // the left half in the colors of the key, to show what the page wants to become
    property var fills: ({})
    property bool colored: false
    Component.onCompleted: { fills = sample ? store.sample(art) : store.fills(art, glance); colored = Object.keys(fills).length > 0 }
    clip: true

    Image {
        visible: !p.colored
        x: (p.width - p.side) / 2; y: p.shift; width: p.side; height: p.side
        source: p.colored || !(p.side > 1) ? "" : "thumb/" + p.art + ".png"
        sourceSize: Qt.size(Math.ceil(p.side), Math.ceil(p.side))
        cache: false; asynchronous: false
    }
    Loader {
        active: p.colored; anchors.fill: parent
        sourceComponent: Canvas {
            objectName: "colored"
            renderStrategy: Canvas.Immediate
            onPaint: {
                const ctx = getContext("2d"), k = p.side / Geo.SIZE
                ctx.reset()
                ctx.translate((width - p.side) / 2, p.shift)
                ctx.scale(k, k)
                Geo.layers(p.store.art(p.art)).forEach(i => {
                    const c = !i.id ? "" : Logic.at(p.fills, i.id)
                    Geo.paint(ctx, i, i.id ? (c ? Logic.colour(c).hex : "#ffffff") : i.fill ? "#000000" : "")
                })
            }
        }
    }
    Rectangle { anchors.fill: parent; color: "transparent"; border.color: "black"; border.width: Math.max(1, Math.round(3 * p.u)) }
}
