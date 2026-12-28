import QtQuick
import "Look.js" as Look

// The small drawings beside words, in the manner of the pictures: a black contour, and flat color where there is any.
// They are drawn on a field of 46 x 46.
Canvas {
    id: icon
    property string name
    property color ink: "black"
    property bool flat: false               // the contour only: on black, or where nothing can be tapped
    renderStrategy: Canvas.Immediate
    readonly property string look: name + ink + flat
    onLookChanged: requestPaint()
    onVisibleChanged: if (visible) requestPaint()       // a window that was away when it should have been painted
    onPaint: {
        const c = getContext("2d")
        const line = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]) }
        const shape = color => { c.closePath(); if (color && !flat) { c.fillStyle = Look.hex(color); c.fill() } c.stroke() }
        const box = (x, y, w, h, color) => { line(x, y, x + w, y, x + w, y + h, x, y + h); shape(color) }
        c.reset(); c.scale(width / 46, height / 46)
        c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 3.4; c.lineJoin = "round"; c.lineCap = "round"
        if (name === "back") { line(28, 9, 14, 23, 28, 37); c.stroke() }
        else if (name === "next") { line(18, 9, 32, 23, 18, 37); c.stroke() }
        else if (name === "undo" || name === "redo") {
            if (name === "redo") { c.translate(46, 0); c.scale(-1, 1) }
            line(15, 8, 6, 17, 15, 26); c.stroke()
            c.beginPath(); c.moveTo(6, 17); c.lineTo(29, 17); c.bezierCurveTo(43, 17, 43, 38, 29, 38); c.lineTo(17, 38); c.stroke()
        }
        else if (name === "heart" || name === "heart-off") {
            c.beginPath(); c.moveTo(23, 41)
            c.bezierCurveTo(8, 30, 3, 23, 3, 15); c.bezierCurveTo(3, 4, 17, 1, 23, 12); c.bezierCurveTo(29, 1, 43, 4, 43, 15); c.bezierCurveTo(43, 23, 38, 30, 23, 41)
            shape(name === "heart" ? "red" : "")
        }
        else if (name === "surprise") {
            c.beginPath()
            for (let k = 0; k < 10; k++) { const a = Math.PI * (k / 5 - 0.5), r = k % 2 ? 9.5 : 21; c.lineTo(23 + r * Math.cos(a), 25 + r * Math.sin(a)) }
            shape("yellow")
        }
        else if (name === "picks") { box(16, 4, 26, 26, "lilac"); box(4, 16, 26, 26, "rose"); }
        else if (name === "started") {
            line(5, 41, 9, 28, 31, 6, 40, 15, 18, 37); shape("orange")
            line(9, 28, 18, 37); c.stroke()
        }
        else if (name === "all") { box(4, 4, 17, 17, "red"); box(25, 4, 17, 17, "yellow"); box(4, 25, 17, 17, "sky"); box(25, 25, 17, 17, "green") }
        else if (name === "eraser") {
            line(17, 39, 5, 27, 27, 5, 41, 19, 21, 39); shape("rose")
            line(15, 17, 30, 31); c.stroke()
            line(10, 42, 40, 42); c.stroke()
        }
        else if (name === "check") { c.lineWidth = 6; line(9, 25, 19, 35, 38, 12); c.stroke() }
        else if (name === "seal") {
            c.beginPath()
            for (let k = 0; k <= 72; k++) { const a = Math.PI * k / 36, r = 19 + 2.4 * Math.cos(12 * a); c.lineTo(23 + r * Math.cos(a), 23 + r * Math.sin(a)) }
            c.lineWidth = 2.6; shape("yellow"); c.lineWidth = 4.4; line(14, 24, 21, 31, 33, 16); c.stroke()
        }
        else if (name === "plus") { line(23, 8, 23, 38); c.stroke(); line(8, 23, 38, 23); c.stroke() }
        else if (name === "bloom") {        // as on the app's icon
            c.lineWidth = 2.4
            for (let k = 0; k < 6; k++) {
                c.save(); c.translate(23, 23); c.rotate(k * Math.PI / 3)
                c.beginPath(); c.moveTo(0, -3); c.bezierCurveTo(-9, -9, -7, -21, 0, -21); c.bezierCurveTo(7, -21, 9, -9, 0, -3)
                c.fillStyle = "white"; c.fill(); shape(k % 2 ? "" : "red"); c.restore()
            }
            c.beginPath(); c.arc(23, 23, 5.6, 0, 2 * Math.PI); c.fillStyle = "white"; c.fill(); shape("yellow")
        }
    }
}
