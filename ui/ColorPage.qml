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
    property string place: ""        // the title of its category
    property bool asking: false      // whether to start over; every other control takes the question away
    signal back
    signal another                   // a finished picture is put away for a new one

    readonly property bool done: Logic.done(art, work)
    readonly property bool over: numbers && done        // nothing is left to pick: the palette makes room for the plaque
    readonly property real button: (width < 800 * u ? 102 : drawn ? 156 : 130) * u    // the top bar's buttons
    readonly property bool drawn: width >= 1000 * u                      // with their small drawings
    readonly property real pad: 28 * u                                  // everything stands on the edges of the picture

    // The layout. Upright: picture, status, colors. In a wide window the status and the colors stand beside the
    // picture. Whichever shows the picture larger is used. The colors wrap into as many rows as they need.
    readonly property bool slim: width < 1000 * u
    readonly property bool tight: width < 1200 * u                      // the controls below the picture say it shorter
    readonly property int swatches: (numbers ? art.key.length : Logic.PALETTE.length) + 1
    readonly property real gap: 14 * u
    // Where each color stands: cells [{ x, y, w, h }], the eraser last. In one or two rows it stands apart at the right end,
    // as high as they are; in more it is one of them.
    function palette(room, plain, high) {
        const n = swatches - 1, least = (plain ? 78 : 98) * u, cells = [], put = (x, y, w, h) => cells.push({ x: x, y: y, w: w, h: h })
        for (let rows = 1; rows <= 2; rows++) {
            const columns = Math.ceil(n / rows), wide = Math.min(210 * u, (room - 14 * u - columns * gap) / (columns + 1)), tall = rows === 1 && high ? high : (plain ? 84 : rows > 1 ? 124 : 152) * u
            if (wide < least) continue
            const height = rows * (tall + gap) - gap
            for (let i = 0; i < n; i++) put(i % columns * (wide + gap), Math.floor(i / columns) * (tall + gap), wide, tall)
            put(room - wide, 0, wide, height)
            return { plain: plain, cells: cells, height: height, single: rows === 1 }
        }
        const columns = Math.max(1, Math.floor((room + gap) / (least + gap))), rows = Math.ceil(swatches / columns), even = Math.ceil(swatches / rows)
        const wide = (room - (even - 1) * gap) / even, tall = high || (plain ? 84 : 112) * u
        for (let i = 0; i < swatches; i++) put(i % even * (wide + gap), Math.floor(i / even) * (tall + gap), wide, tall)
        return { plain: plain, cells: cells, height: rows * (tall + gap) - gap }
    }
    // Start over stands at the left, away from the wrist of a right hand, which rests below the picture at the right.
    // Picture above colors. `cut`: AppLoad's resize handle covers the lower right corner, so the colors end before it.
    function upright(plain, cut) {
        const room = width - 2 * pad - (cut ? ui.corner - pad + gap : 0), two = 262 * u
        let p = palette(room, plain)
        const status = (slim ? 100 : 112) * u, foot = 28 * u, chrome = ui.head + status + p.height + foot, clear = (tight ? 104 : 170) * u, ways = (tight ? 124 : 2 * 180) * u, pen = (tight ? 172 : 236) * u
        const size = Math.floor(Math.min(width - 2 * pad, height - chrome)), more = p.single && !plain && height - chrome - size >= two - p.height ? two - p.height : 0
        // Fewer colors, in one row, take the room of two: the picture stays in its place when the mode changes.
        if (more) p = palette(room, plain, 206 * u)
        const spare = height - chrome - more - size
        const top = Math.round(spare * 0.1), y = top + ui.head + spare * 0.06, sy = y + size + spare * 0.18, py = sy + status + spare * 0.34
        if (!cut && py + p.height > height - ui.corner) return upright(plain, true)
        const end = ui.corner && sy + status > height - ui.corner ? ui.corner + 14 * u : pad       // before the resize handle
        return { top: top, size: size, x: Math.floor((width - size) / 2), y: Math.floor(y), statusX: pad + clear + 26 * u, statusY: sy, statusWidth: width - pad - end - clear - ways - pen - 78 * u, statusHeight: status, ways: ways, wayX: width - end - ways, wayY: sy + (status - 76 * u) / 2, clear: clear,
                 pen: pen, penX: width - end - ways - pen - 22 * u, penY: sy + (status - 76 * u) / 2,
                 clearX: pad, clearY: sy + (status - 76 * u) / 2, palette: p, paletteX: pad, paletteY: py, room: room }
    }
    // Colors beside the picture. Everything stands at its right here, so Start over at least stands at the left of that.
    function beside() {
        const edge = 28 * u, size = Math.floor(Math.min(height - ui.head - edge, width - edge - 2 * ui.margin - 4 * 98 * u - 3 * gap))
        const x = edge + size + ui.margin, panel = width - x - pad, tall = 128 * u, top = ui.head + tall + 28 * u
        const fits = p => top + p.height + 234 * u <= height - ui.corner
        let p = palette(panel, false, 150 * u)
        if (!fits(p)) p = palette(panel, false)
        if (!fits(p)) p = palette(panel, true)
        return { top: 0, size: size, x: edge, y: ui.head, statusX: x, statusY: ui.head, statusWidth: panel, statusHeight: tall, clearX: x, clearY: top + p.height + 40 * u + 104 * u, ways: Math.min(360 * u, panel), wayX: x, wayY: top + p.height + 40 * u, clear: 170 * u,
                 pen: Math.min(236 * u, panel - 194 * u), penX: x + 194 * u, penY: top + p.height + 40 * u + 104 * u,
                 palette: p, paletteX: x, paletteY: top, room: panel, both: true }
    }
    readonly property var plan: {
        const named = upright(false, false), b = beside()
        // Where the names would cost picture, the colors stand without them; the status line names the picked one.
        const a = named.size < Math.floor(width - 2 * pad) ? upright(true, false) : named
        return b.size > a.size && b.clearY + 80 * u < height - ui.corner ? b : a
    }

    Component.onCompleted: begin()
    function begin() {
        work = app.read(art.id, mode)
        const open = art.key.filter((c, i) => Logic.left(art, work, i + 1) > 0)
        picked = numbers ? (open[0] || art.key[0]) : "red"
        message = done ? cheer : ""
    }
    readonly property string cheer: "Finished! Every area has " + (numbers ? "its color." : "a color.")
    // The two ways to color a drawing are two pictures of their own; nothing goes over from one to the other.
    function turnTo(other) { asking = false; if (other !== mode) { mode = other; begin() } }
    function nameOf(n) { return n + " " + Logic.colour(art.key[n - 1]).name }
    function change(next) {
        asking = false
        if (next === work) return
        const finished = !done && Logic.done(art, next)
        work = next
        app.write(art.id, mode, work)
        message = done ? cheer : ""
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
        if (!numbers) return Logic.colour(picked).name + (app.penOnly ? ": tap an area with the pen." : ": tap an area to color it.")
        const n = art.key.indexOf(picked) + 1
        if (n === 0) return ""        // while the mode changes
        const k = Logic.left(art, work, n)
        return nameOf(n) + ": " + (k === 0 ? "all done. Pick another number." : k + (k === 1 ? " area" : " areas") + " left.")
    }
    function tap(x, y) {
        palm.since = 0              // a hand that came down with the pen has nothing to say
        if (over) return            // no color can be picked: nothing to change, and no eraser left in the hand
        const r = Geo.hit(art, x, y)
        if (!r) return
        const t = Logic.tap(art, mode, work, r.id, picked)
        change(t.state)
        if (t.kind === "mismatch") message = "That area is " + nameOf(t.n) + "."
        else if (!done) message = ""
    }

    // Top bar. Its middle stays free of buttons: AppLoad's own swipe starts there.
    Btn { id: backButton; objectName: "back"; u: page.u; icon: page.drawn ? "back" : ""; text: "Back"; width: page.button; x: page.pad; y: page.plan.top + (page.ui.head - height) / 2; onClicked: page.back() }
    Item {
        x: backButton.x + backButton.width + 28 * page.u; width: undoButton.x - x - 24 * page.u; y: page.plan.top; height: page.ui.head
        Label { u: page.u; size: page.drawn ? 42 : 38; serif: true; text: page.art.title; y: 10 * page.u; width: parent.width; height: 60 * page.u; horizontalAlignment: Text.AlignLeft }
        Label { id: way; objectName: "mode"; u: page.u; size: 28; text: page.numbers ? "By numbers" : "Free color"; y: 67 * page.u; width: Math.min(Math.ceil(implicitWidth), parent.width); height: 41 * page.u; horizontalAlignment: Text.AlignLeft }
        Label { u: page.u; size: 28; visible: page.width >= 1100 * page.u; text: ", " + page.place; x: way.width; y: way.y; width: parent.width - x; height: way.height; horizontalAlignment: Text.AlignLeft }
    }
    Btn {
        id: undoButton
        objectName: "undo"; u: page.u; icon: page.drawn ? "undo" : ""; text: "Undo"; enabled: page.work.undo.length > 0
        x: redoButton.x - width - 20 * page.u; y: backButton.y; width: page.button
        onClicked: page.change(Logic.undo(page.work))
    }
    Btn {
        id: redoButton
        objectName: "redo"; u: page.u; icon: page.drawn ? "redo" : ""; text: "Redo"; enabled: page.work.redo.length > 0
        x: (heart.visible ? heart.x - 20 * page.u : page.width - page.pad) - width; y: backButton.y; width: page.button
        onClicked: page.change(Logic.redo(page.work))
    }

    Heart {
        id: heart
        objectName: "heart"; u: page.u; visible: page.width >= 800 * page.u; x: page.width - page.pad - width + 10 * page.u; y: backButton.y
        on: page.app.index.favorites.indexOf(page.art.id) >= 0
        onClicked: { page.asking = false; page.app.favorite(page.art.id, !on) }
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
        // What takes the taps on the picture. It is gone while the question lies over it: a hand that rests there is let go.
        Item {
            anchors.fill: parent
            visible: !page.asking
            MouseArea {
                id: brush
                objectName: "hit"
                anchors.fill: parent
                property real px; property real py
                // Drops a hand that already rests on the picture when Pen only is switched: it must neither color when it
                // lifts nor keep the pen out. Hiding makes Qt let go of a touch; `enabled` of a MouseArea does not.
                function letGo() { visible = false; visible = true }
                onPressed: mouse => { px = mouse.x; py = mouse.y }
                // A finger that slid away was a swipe or a resting hand, not a tap.
                onClicked: mouse => { if (Math.hypot(mouse.x - px, mouse.y - py) < 45 * picture.k) page.tap(px / picture.k, py / picture.k) }
            }
            // Pen only: this lies over the area above and takes every finger and palm, so none of them can color, or hold
            // the area above while the pen wants it. The pen is no touch: Qt hands it on as a mouse, which passes through.
            MultiPointTouchArea {
                id: palm
                objectName: "palm-rest"
                anchors.fill: parent
                visible: page.app.penOnly
                mouseEnabled: false
                property int down: 0            // fingers on the picture
                property real since: 0          // when a single finger came down; 0 for a hand
                onTouchUpdated: points => down = points.length      // after the signals below
                onPressed: points => since = down === 0 && points.length === 1 ? Date.now() : 0
                // A short tap of one finger was meant to color, so say why it did not. A resting hand changes nothing.
                onReleased: points => {
                    const p = points[0], tapped = since > 0 && Date.now() - since < 500 && Math.hypot(p.x - p.startX, p.y - p.startY) < 45 * picture.k
                    since = 0
                    if (tapped && !page.over) page.message = "Pen only is on, so a finger does not color."
                }
                onCanceled: since = 0
            }
        }
    }
    Rectangle {
        anchors { fill: picture; margins: -Math.round(2 * page.u) }
        color: "transparent"; border.color: "black"; border.width: Math.max(1, Math.round(4 * page.u))
    }

    // Start over asks first, on the picture and out of the way of every other control. Cancel is the black one and stands at
    // the right, where a wrist may come down; beside the two buttons a tap does nothing.
    Rectangle {
        id: question
        objectName: "question"
        visible: page.asking
        readonly property real pad: Math.min(48 * page.u, width * 0.05)
        // In a small window the picture is narrow, and the empty room beside it is taken too.
        width: Math.min(Math.max(picture.width - 32 * page.u, page.plan.both ? 0 : Math.min(page.width - 2 * page.pad, 600 * page.u)), 1020 * page.u); height: words.height + answers.height + 2.8 * pad
        x: picture.x + (picture.width - width) / 2; y: picture.y + (picture.height - height) * 0.4
        color: "white"; border.color: "black"; border.width: Math.max(2, Math.round(6 * page.u))
        Column {
            id: words
            x: question.pad; y: question.pad; width: parent.width - 2 * question.pad; spacing: 12 * page.u
            Label { objectName: "question-title"; u: page.u; size: question.width < 700 * page.u ? 36 : 48; serif: true; text: "Are you sure you want" + (question.width < 1000 * page.u ? "\n" : " ") + "to start over?"; width: parent.width; wrapMode: Text.WordWrap; fontSizeMode: Text.FixedSize }
            Label { objectName: "question-note"; u: page.u; size: question.width < 700 * page.u ? 28 : 34; text: "This clears all the colors in this picture."; width: parent.width; wrapMode: Text.WordWrap; fontSizeMode: Text.FixedSize }
        }
        Item {
            id: answers
            readonly property real gap: Math.min(48 * page.u, width * 0.1)
            x: question.pad; y: words.y + words.height + 0.8 * question.pad; width: words.width; height: Math.min(108 * page.u, width * 0.3)
            Btn { objectName: "confirm-clear"; u: page.u; size: 34; text: "Start over"; width: (parent.width - parent.gap) / 2; height: parent.height; onClicked: { page.change(Logic.clear(page.work)); page.message = "Cleared. Undo brings it back." } }
            Btn { objectName: "cancel-clear"; u: page.u; size: 34; text: "Cancel"; primary: true; width: (parent.width - parent.gap) / 2; height: parent.height; x: parent.width - width; onClicked: page.asking = false }
        }
    }

    // What the hand holds, and below it the colors used so far.
    readonly property bool measured: !slim || plan.both === true
    // A picture finished in free color may always be changed, so its palette stays and the seal stands here.
    readonly property bool sealed: done && !over && measured && plan.statusWidth > 640 * u
    Icon { visible: page.sealed; name: "seal"; width: Math.round(72 * page.u); height: width; x: page.plan.statusX; y: page.plan.statusY + (page.plan.statusHeight - 26 * page.u - height) / 2 }
    Label {
        objectName: "status"; u: page.u; visible: !(page.over && plaque.full); serif: page.sealed
        text: page.message || page.hint()
        horizontalAlignment: Text.AlignLeft
        wrapMode: Text.WordWrap; fontSizeMode: Text.Fit; size: page.slim ? 28 : page.sealed ? 42 : 34      // wraps before it shrinks
        x: page.plan.statusX + (page.sealed ? 92 * page.u : 0); y: page.plan.statusY; width: page.plan.statusWidth - (page.sealed ? 92 * page.u : 0); height: page.plan.statusHeight - (page.measured ? 26 * page.u : 0)
    }
    Bar {
        visible: page.measured; u: page.u; parts: Logic.spectrum(page.work.fills); total: page.art.regions.length
        x: page.plan.statusX; y: page.plan.statusY + (page.over && plaque.full ? (page.plan.statusHeight - 8 * page.u - height) / 2 : page.plan.statusHeight - height - 4 * page.u); width: Math.min(page.plan.statusWidth, 720 * page.u); height: 20 * page.u
    }
    // Both ways side by side, or in a small window the button for the other one.
    readonly property bool one: tight && !plan.both
    Rectangle { visible: !page.one; x: page.plan.wayX; y: page.plan.wayY; width: page.plan.ways; height: 68 * page.u; radius: height / 2; color: "white"; border.color: "black"; border.width: Math.max(1, Math.round(3 * page.u)) }
    Repeater {
        model: page.one ? [page.numbers ? "free" : "numbers"] : ["free", "numbers"]
        Btn {
            required property int index
            required property string modelData
            objectName: "mode-" + modelData; u: page.u; size: 28; flat: !page.one
            text: modelData === "free" ? (page.one ? "Free" : "Free color") : page.one ? "Numbers" : "By numbers"
            chosen: page.mode === modelData
            x: page.plan.wayX + index * width; y: page.plan.wayY; width: page.plan.ways / (page.one ? 1 : 2); height: 68 * page.u; reach: 13 * page.u; side: page.one ? 6 * page.u : 0
            onClicked: page.turnTo(modelData)
        }
    }
    // Says On or Off; where there is no room for that, a check.
    Btn {
        objectName: "pen-only"; u: page.u; size: 28; text: "Pen only"; chosen: page.app.penOnly
        note: page.one ? "" : chosen ? "On" : "Off"; noteSize: 28; icon: page.one && chosen ? "check" : ""
        x: page.plan.penX; y: page.plan.penY; width: page.plan.pen; height: 68 * page.u; reach: 13 * page.u; side: 11 * page.u
        onClicked: {
            page.asking = false
            page.app.setPenOnly(!page.app.penOnly)
            brush.letGo()
            page.message = !page.app.penOnly ? "Pen and finger both color now." : page.one ? "Only the pen colors now." : "Only the pen colors now. Fingers still work the buttons."
        }
    }
    Btn {
        objectName: "clear"; u: page.u; text: page.one ? "Clear" : "Start over"; size: 28; enabled: Object.keys(page.work.fills).length > 0
        x: page.plan.clearX; y: page.plan.clearY; width: page.plan.clear; height: 68 * page.u; reach: 13 * page.u; side: 11 * page.u
        onClicked: page.asking = true
    }

    Repeater {
        model: page.swatches
        Swatch {
            required property int index
            readonly property bool eraser: index === page.swatches - 1
            readonly property var entry: eraser ? { id: "", name: "Eraser", hex: "#ffffff" }
                : page.numbers ? Logic.colour(page.art.key[index]) : Logic.PALETTE[index]
            readonly property var cell: page.plan.palette.cells[index] || { x: 0, y: 0, w: 0, h: 0 }     // one too many while the mode changes
            objectName: eraser ? "eraser" : "swatch-" + entry.id
            visible: !page.over
            u: page.u; fill: entry.hex; name: entry.name; plain: page.plan.palette.plain; picked: page.picked === entry.id
            mark: page.numbers && !eraser ? index + 1 : ""
            icon: eraser ? "eraser" : page.numbers && Logic.left(page.art, page.work, index + 1) === 0 ? "check" : ""
            x: page.plan.paletteX + cell.x; y: page.plan.paletteY + cell.y; width: cell.w; height: cell.h
            onClicked: { page.asking = false; page.message = ""; page.picked = entry.id }
        }
    }

    // Finished by numbers: the plaque below the picture, as in a gallery.
    Item {
        id: plaque
        objectName: "plaque"
        visible: page.over
        x: page.plan.paletteX; y: page.plan.paletteY; width: page.plan.room; height: page.plan.palette.height
        readonly property bool full: width >= 1100 * page.u && height >= 120 * page.u
        Icon { visible: plaque.full; name: "seal"; width: Math.round(140 * page.u); height: width; anchors.verticalCenter: parent.verticalCenter }
        Label { objectName: "status"; visible: plaque.full; u: page.u; size: 58; serif: true; text: "Finished!"; horizontalAlignment: Text.AlignLeft; x: 172 * page.u; width: next.x - x - 24 * page.u; y: parent.height / 2 - 74 * page.u; height: 86 * page.u }
        Label { objectName: "signed"; visible: plaque.full; u: page.u; size: 32; text: "Colored by " + page.app.name + " in " + page.art.key.length + " colors"; horizontalAlignment: Text.AlignLeft; x: 172 * page.u; width: next.x - x - 24 * page.u; y: parent.height / 2 + 14 * page.u; height: 46 * page.u }
        Btn { id: next; objectName: "another"; u: page.u; primary: true; icon: plaque.full ? "surprise" : ""; text: "Another picture"; width: Math.min(330 * page.u, parent.width); x: plaque.full ? parent.width - width : 0; y: plaque.full ? (parent.height - height) / 2 : 0; onClicked: page.another() }
    }
}
