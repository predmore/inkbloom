import QtQuick

// The color bar, like the one printers leave along the edge of a sheet: blocks of flat color side by side. It shows how far
// something is, in the colors used so far. `parts` are [{ hex, n }], and the bar is full at `total`.
Rectangle {
    id: bar
    objectName: "bar"
    property real u: 1
    property var parts: []
    property real total: 1
    property bool attached: false       // hangs on the lower edge of a picture, whose frame is its upper line
    readonly property int line: Math.max(1, Math.round(3 * u))
    readonly property real room: width - 2 * line
    // [{ x, width, hex }]; a single small part stays wide enough to see its color.
    readonly property var blocks: {
        const out = []; let x = 0
        parts.forEach(p => {
            if (!(p.n > 0)) return
            const w = Math.min(room - x, Math.max(parts.length === 1 ? 2 * line + 3 * u : 0, room * p.n / total))
            out.push({ x: x, width: w, hex: p.hex }); x += w
        })
        return out
    }
    height: 18 * u
    color: "black"
    Rectangle { x: bar.line; y: bar.attached ? 0 : bar.line; width: bar.room; height: bar.height - y - bar.line; color: "white" }
    Repeater {
        model: bar.blocks
        Rectangle {
            required property var modelData
            objectName: "bar-fill"
            x: bar.line + modelData.x; y: bar.attached ? 0 : bar.line
            width: modelData.width; height: bar.height - y - bar.line
            color: modelData.hex
            Rectangle { visible: parent.x + parent.width < bar.width - bar.line - 0.5; anchors.right: parent.right; width: Math.max(1, Math.round(2 * bar.u)); height: parent.height; color: "black" }
        }
    }
}
