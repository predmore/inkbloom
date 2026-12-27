import QtQuick
import "Geo.js" as Geo
import "Logic.js" as Logic

Item {
    id: page
    property real u: 1
    property var app
    property var art
    property string mode: "free"
    readonly property bool numbers: mode === "numbers"
    property var work: Logic.fresh()
    property string picked: ""       // a color id; "" is the eraser
    property string message: ""
    signal back

    Component.onCompleted: {
        work = app.read(art, mode)
        const open = art.key.filter((c, i) => Logic.left(art, work, i + 1) > 0)
        picked = numbers ? (open[0] || art.key[0]) : "red"
        message = numbers && Logic.done(art, work) ? "Finished! Every area has its color." : ""
    }
    function nameOf(n) { return n + " " + Logic.colour(art.key[n - 1]).name }
    function change(next) {
        if (next === work) return
        const finished = !Logic.done(art, work) && Logic.done(art, next)
        work = next
        app.write(art, mode, work)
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
        if (picked === "") return "Eraser: tap an area to make it white."
        if (!numbers) return Logic.colour(picked).name + ": tap an area to color it."
        const n = art.key.indexOf(picked) + 1, k = Logic.left(art, work, n)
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
    Btn { objectName: "gallery"; u: page.u; text: "Gallery"; x: 60 * page.u; y: 28 * page.u; width: 270 * page.u; onClicked: page.back() }
    Label { u: page.u; size: 48; text: page.art.title; x: 350 * page.u; y: 32 * page.u; width: 690 * page.u }
    Label { u: page.u; size: 34; font.bold: false; text: page.numbers ? "By numbers" : "Free color"; x: 350 * page.u; y: 102 * page.u; width: 690 * page.u }
    Btn {
        objectName: "undo"; u: page.u; text: "Undo"; enabled: page.work.undo.length > 0
        x: 1060 * page.u; y: 28 * page.u; width: 240 * page.u
        onClicked: { page.message = ""; page.change(Logic.undo(page.work)) }
    }
    Btn {
        objectName: "redo"; u: page.u; text: "Redo"; enabled: page.work.redo.length > 0
        x: 1320 * page.u; y: 28 * page.u; width: 240 * page.u
        onClicked: { page.message = ""; page.change(Logic.redo(page.work)) }
    }

    // The picture: one small canvas for each area, so a tap draws only that area again.
    Item {
        id: picture
        objectName: "picture"
        x: Math.round(60 * page.u); y: Math.round(180 * page.u)
        width: Math.round(1500 * page.u); height: width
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
            anchors.fill: parent
            property real px; property real py
            onPressed: mouse => { px = mouse.x; py = mouse.y }
            // A finger that slid away was a swipe or a resting hand, not a tap.
            onClicked: mouse => { if (Math.hypot(mouse.x - px, mouse.y - py) < 45 * picture.k) page.tap(px / picture.k, py / picture.k) }
        }
    }
    Rectangle {
        anchors { fill: picture; margins: -Math.round(3 * page.u) }
        color: "transparent"; border.color: "black"; border.width: Math.max(2, Math.round(6 * page.u))
    }

    Label {
        objectName: "status"; u: page.u; size: 42
        text: page.message || page.hint()
        horizontalAlignment: Text.AlignLeft
        x: 60 * page.u; y: 1700 * page.u; width: 1200 * page.u; height: 104 * page.u
    }
    Btn {
        objectName: "clear"; u: page.u; text: "Start over"; enabled: Object.keys(page.work.fills).length > 0
        x: 1290 * page.u; y: 1700 * page.u; width: 270 * page.u; height: 104 * page.u
        onClicked: { page.change(Logic.clear(page.work)); page.message = "Cleared. Undo brings it back." }
    }

    Repeater {
        model: page.numbers ? page.art.key.length : Logic.PALETTE.length
        Swatch {
            required property int index
            readonly property var entry: page.numbers ? Logic.colour(page.art.key[index]) : Logic.PALETTE[index]
            objectName: "swatch-" + entry.id
            u: page.u; fill: entry.hex; name: entry.name; picked: page.picked === entry.id
            mark: !page.numbers ? "" : Logic.left(page.art, page.work, index + 1) ? index + 1 : "Done"
            x: (60 + index % 6 * 215) * page.u; y: (1822 + Math.floor(index / 6) * 162) * page.u
            width: 203 * page.u; height: 150 * page.u
            onClicked: { page.message = ""; page.picked = entry.id }
        }
    }
    Swatch {
        objectName: "eraser"
        u: page.u; name: "Eraser"; picked: page.picked === ""
        x: 1350 * page.u; y: 1822 * page.u; width: 210 * page.u; height: 312 * page.u
        onClicked: { page.message = ""; page.picked = "" }
    }
}
