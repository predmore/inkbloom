import QtQuick
import "Geo.js" as Geo
import "Logic.js" as Logic

Item {
    id: page
    property var ui
    property var app
    readonly property real u: ui.u
    property var art
    property string mode: "free"
    readonly property bool numbers: mode === "numbers"
    property var work: Logic.fresh()
    property string picked: ""       // a color id; "" is the eraser
    property string message: ""
    signal back

    readonly property real button: (width < 800 * u ? 102 : 130) * u    // the top bar's buttons

    // The layout. Upright: picture, status, colors. In a wide window the status and the colors stand beside the
    // picture. Whichever shows the picture larger is used. The colors wrap into as many rows as they need.
    readonly property bool slim: width < 1000 * u
    readonly property int swatches: (numbers ? art.key.length : Logic.PALETTE.length) + 1
    readonly property real gap: 10 * u
    function palette(room, plain) {
        const least = (plain ? 78 : 98) * u, columns = Math.max(1, Math.min(swatches, Math.floor((room + gap) / (least + gap)))), rows = Math.ceil(swatches / columns)
        const even = Math.ceil(swatches / rows), high = (plain ? 84 : rows > 1 ? 104 : 138) * u
        return { plain: plain, columns: even, wide: Math.min(170 * u, (room - (even - 1) * gap) / even), high: high, height: rows * (high + gap) - gap }
    }
    // Picture above colors. `cut`: AppLoad's resize handle covers the lower right corner, so the colors end before it.
    function upright(plain, cut) {
        const p = palette(width - 2 * ui.margin - (cut ? ui.corner - ui.margin + gap : 0), plain)
        const status = 100 * u, foot = 28 * u, chrome = ui.head + status + p.height + foot, clear = (slim ? 104 : 170) * u, ways = slim ? 124 * u : 2 * 172 * u + 12 * u
        const size = Math.floor(Math.min(width - 56 * u, height - chrome)), spare = height - chrome - size
        const y = ui.head + spare * 0.16, sy = y + size + spare * 0.2, py = sy + status + spare * 0.16
        if (!cut && py + p.height > height - ui.corner) return upright(plain, true)
        const end = ui.corner && sy + status > height - ui.corner ? ui.corner + 14 * u : ui.margin      // before the resize handle
        return { size: size, x: Math.floor((width - size) / 2), y: Math.floor(y), statusX: ui.margin, statusY: sy, statusWidth: width - ui.margin - end - clear - ways - 48 * u, statusHeight: status, way: slim ? ways : (ways - 12 * u) / 2, wayX: width - end - clear - 24 * u - ways, wayY: sy + (status - 6 * u - 68 * u) / 2, clear: clear,
                 clearX: width - end - clear, clearY: sy + (status - 6 * u - 68 * u) / 2, palette: p, paletteX: ui.margin, paletteY: py }
    }
    // Colors beside the picture.
    function beside() {
        const edge = 28 * u, size = Math.floor(Math.min(height - ui.head - edge, width - edge - 2 * ui.margin - 4 * 98 * u - 3 * gap))
        const x = edge + size + ui.margin, panel = width - x - ui.margin, tall = 110 * u, top = ui.head + tall + 10 * u
        let p = palette(panel, false)
        if (top + p.height + 234 * u > height - ui.corner) p = palette(panel, true)
        return { size: size, x: edge, y: ui.head, statusX: x, statusY: ui.head, statusWidth: panel, statusHeight: tall, clearX: x, clearY: top + p.height + 40 * u + 104 * u, way: Math.min(172 * u, (panel - 12 * u) / 2), wayX: x, wayY: top + p.height + 40 * u, clear: 170 * u,
                 palette: p, paletteX: x, paletteY: top, both: true }
    }
    readonly property var plan: {
        const named = upright(false, false), b = beside()
        // Where the names would cost picture, the colors stand without them; the status line names the picked one.
        const a = named.size < Math.floor(width - 56 * u) ? upright(true, false) : named
        return b.size > a.size && b.clearY + 80 * u < height - ui.corner ? b : a
    }

    Component.onCompleted: begin()
    function begin() {
        work = app.read(art.id, mode)
        const open = art.key.filter((c, i) => Logic.left(art, work, i + 1) > 0)
        picked = numbers ? (open[0] || art.key[0]) : "red"
        message = numbers && Logic.done(art, work) ? "Finished! Every area has its color." : ""
    }
    // The two ways to color a drawing are two pictures of their own; nothing goes over from one to the other.
    function turnTo(other) { if (other !== mode) { mode = other; begin() } }
    function nameOf(n) { return n + " " + Logic.colour(art.key[n - 1]).name }
    function change(next) {
        if (next === work) return
        const finished = !Logic.done(art, work) && Logic.done(art, next)
        work = next
        app.write(art.id, mode, work)
        if (finished) {
            wipe.phase = 1
            clearInk.restart()
        }
    }

    // Force two contrasting frames, not just a repaint of identical pixels.
    Rectangle {
        id: wipe
        property int phase: 0
        anchors.fill: parent
        z: 100
        visible: phase !== 0
        color: phase === 1 ? "black" : "white"
        MouseArea { anchors.fill: parent }
        Timer {
            id: clearInk
            interval: 350
            onTriggered: {
                wipe.phase = 2
                reveal.restart()
            }
        }
        Timer {
            id: reveal
            interval: 400
            onTriggered: {
                for (let i = 0; i < layers.count; ++i) layers.itemAt(i).requestPaint()
                wipe.phase = 0
            }
        }
    }
    function hint() {
        if (picked === "") return numbers ? "Eraser: restore the number." : "Eraser: clear a fill. White counts as colored."
        if (!numbers) return Logic.colour(picked).name + ": tap an area to color it."
        const n = art.key.indexOf(picked) + 1
        if (n === 0) return ""        // while the mode changes
        const k = Logic.left(art, work, n)
        return nameOf(n) + ": " + (k === 0 ? "all done. Pick another number." : k + (k === 1 ? " area" : " areas") + " left.")
    }
    function tap(x, y) {
        const r = Geo.hit(art, x, y)
        if (!r) return
        const t = Logic.tap(art, mode, work, r.id, picked)
        change(t.state)
        message = t.kind === "mismatch" ? "That area is " + nameOf(t.n) + "."
                : numbers && Logic.done(art, work) ? "Finished! Every area has its color." : ""
    }

    // Top bar. Its middle stays free of buttons: AppLoad's own swipe starts there.
    Btn { id: backButton; objectName: "back"; u: page.u; text: "Back"; width: page.button; x: page.ui.margin; y: (page.ui.head - height) / 2; onClicked: page.back() }
    Column {
        x: backButton.x + backButton.width + 28 * page.u; width: undoButton.x - x - 24 * page.u
        y: (page.ui.head - height) / 2
        Label { u: page.u; size: 36; font.bold: true; text: page.art.title; width: parent.width; horizontalAlignment: Text.AlignLeft }
        Label { objectName: "mode"; u: page.u; size: 24; text: page.numbers ? "By numbers" : "Free color"; width: parent.width; horizontalAlignment: Text.AlignLeft }
    }
    Btn {
        id: undoButton
        objectName: "undo"; u: page.u; text: "Undo"; enabled: page.work.undo.length > 0
        x: redoButton.x - width - 22 * page.u; y: backButton.y; width: page.button
        onClicked: { page.message = ""; page.change(Logic.undo(page.work)) }
    }
    Btn {
        id: redoButton
        objectName: "redo"; u: page.u; text: "Redo"; enabled: page.work.redo.length > 0
        x: (heart.visible ? heart.x : page.width - page.ui.margin) - width - (heart.visible ? 22 : 0) * page.u; y: backButton.y; width: page.button
        onClicked: { page.message = ""; page.change(Logic.redo(page.work)) }
    }

    Heart {
        id: heart
        objectName: "heart"; u: page.u; visible: page.width >= 800 * page.u; x: page.width - page.ui.margin - width; y: backButton.y
        on: page.app.index.favorites.indexOf(page.art.id) >= 0
        onClicked: page.app.favorite(page.art.id, !on)
    }

    // The picture: one small canvas for each area, so a tap draws only that area again.
    Item {
        id: picture
        objectName: "picture"
        x: page.plan.x; y: page.plan.y
        width: page.plan.size; height: width
        clip: true
        readonly property real k: width / Geo.SIZE

        Repeater {
            id: layers
            readonly property var items: Geo.layers(page.art)
            model: items.length
            Canvas {
                required property int index
                readonly property var item: layers.items[index]
                readonly property string fill: !item.id ? (item.fill ? "#000000" : "")
                    : Logic.at(page.work.fills, item.id) ? Logic.colour(page.work.fills[item.id]).hex : "#ffffff"
                x: Math.floor(item.box[0] * picture.k); y: Math.floor(item.box[1] * picture.k)
                width: Math.ceil((item.box[0] + item.box[2]) * picture.k) - x
                height: Math.ceil((item.box[1] + item.box[3]) * picture.k) - y
                renderStrategy: Canvas.Immediate
                onFillChanged: requestPaint()
                onPaint: {
                    const ctx = getContext("2d")
                    ctx.reset()
                    ctx.translate(-x, -y)
                    ctx.scale(picture.k, picture.k)
                    Geo.paint(ctx, item, fill)
                }
            }
        }
        Repeater {
            model: page.numbers ? page.art.regions.length : 0
            Item {
                id: tag
                required property int index
                readonly property var region: page.art.regions[index]
                visible: Logic.at(page.work.fills, region.id) === ""
                Repeater {
                    model: tag.region.labels.length
                    Label {
                        font.bold: true
                        required property int index
                        readonly property var spot: tag.region.labels[index]
                        u: picture.k; size: spot[2] < 30 ? Math.max(24, spot[2] * 1.35) : Math.min(56, Math.max(40, spot[2] * 1.1))
                        text: tag.region.n
                        x: spot[0] * picture.k - width / 2; y: spot[1] * picture.k - height / 2
                    }
                }
            }
        }
        MouseArea {
            objectName: "hit"
            anchors.fill: parent
            property real px; property real py
            onPressed: mouse => { px = mouse.x; py = mouse.y }
            // A finger that slid away was a swipe or a resting hand, not a tap.
            onClicked: mouse => { if (Math.hypot(mouse.x - px, mouse.y - py) < 45 * picture.k) page.tap(px / picture.k, py / picture.k) }
        }
    }
    Rectangle {
        anchors { fill: picture; margins: -Math.round(2 * page.u) }
        color: "transparent"; border.color: "black"; border.width: Math.max(1, Math.round(4 * page.u))
    }

    Label {
        objectName: "status"; u: page.u
        text: page.message || page.hint()
        horizontalAlignment: Text.AlignLeft
        wrapMode: Text.WordWrap; size: page.slim ? 26 : 30
        x: page.plan.statusX; y: page.plan.statusY; width: page.plan.statusWidth; height: page.plan.statusHeight
    }
    // Both ways side by side, or in a small window the button for the other one.
    Repeater {
        model: page.slim && !page.plan.both ? [page.numbers ? "free" : "numbers"] : ["free", "numbers"]
        Btn {
            required property int index
            required property string modelData
            objectName: "mode-" + modelData; u: page.u; size: 25
            text: modelData === "free" ? (page.slim ? "Free" : "Free color") : page.slim ? "Numbers" : "By numbers"
            chosen: page.mode === modelData
            x: page.plan.wayX + index * (width + 12 * page.u); y: page.plan.wayY; width: page.plan.way; height: 68 * page.u; reach: 13 * page.u; side: 6 * page.u
            onClicked: page.turnTo(modelData)
        }
    }
    Btn {
        objectName: "clear"; u: page.u; text: page.slim ? "Clear" : "Start over"; size: page.slim ? 25 : 30; enabled: Object.keys(page.work.fills).length > 0
        x: page.plan.clearX; y: page.plan.clearY; width: page.plan.clear; height: 68 * page.u; reach: 13 * page.u; side: 11 * page.u
        onClicked: { page.change(Logic.clear(page.work)); page.message = "Cleared. Undo brings it back." }
    }

    Repeater {
        model: page.swatches
        Swatch {
            required property int index
            readonly property bool eraser: index === page.swatches - 1
            readonly property var entry: eraser ? { id: "", name: "Eraser", hex: "#ffffff" }
                : page.numbers ? Logic.colour(page.art.key[index]) : Logic.PALETTE[index]
            readonly property var grid: page.plan.palette
            objectName: eraser ? "eraser" : "swatch-" + entry.id
            u: page.u; fill: entry.hex; name: entry.name; plain: grid.plain; picked: page.picked === entry.id
            mark: eraser ? (grid.plain ? "Eraser" : "×") : !page.numbers ? "" : Logic.left(page.art, page.work, index + 1) ? index + 1 : "Done"
            x: page.plan.paletteX + index % grid.columns * (grid.wide + page.gap); y: page.plan.paletteY + Math.floor(index / grid.columns) * (grid.high + page.gap)
            width: grid.wide; height: grid.high
            onClicked: { page.message = ""; page.picked = entry.id }
        }
    }
}
