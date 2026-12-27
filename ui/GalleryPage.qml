import QtQuick
import "Art.js" as Art
import "Geo.js" as Geo
import "Logic.js" as Logic

Item {
    id: gallery
    objectName: "gallery-page"
    readonly property int pages: Art.PAGES.length
    property int page: app.page()      // four drawings each; kept, so the gallery opens where it was left
    property real u: 1
    property var app
    signal open(var art, string mode)
    signal closeApp

    Label { u: gallery.u; size: 84; text: "InkBloom"; x: 60 * gallery.u; y: 34 * gallery.u }
    Label { u: gallery.u; size: 44; font.bold: false; text: Art.PAGES[gallery.page]; objectName: "theme"; x: 64 * gallery.u; y: 132 * gallery.u }
    Btn { objectName: "close"; u: gallery.u; text: "Close"; width: 260 * gallery.u; x: 1300 * gallery.u; y: 36 * gallery.u; onClicked: gallery.closeApp() }

    function turn(by) {
        const to = Math.max(0, Math.min(pages - 1, page + by))
        if (to !== page) { page = to; app.turn(to) }
    }

    Repeater {
        model: Art.DRAWINGS.slice(gallery.page * 4, gallery.page * 4 + 4)
        Item {
            id: card
            required property int index
            required property var modelData
            readonly property var art: modelData
            function note(mode) {
                const n = Logic.count(art, gallery.app.read(art, mode))
                return n === 0 ? "New" : n === art.regions.length ? "Finished" : n + " of " + art.regions.length
            }
            x: (60 + (index % 2) * 770) * gallery.u
            y: (208 + Math.floor(index / 2) * 890) * gallery.u
            width: 730 * gallery.u; height: 870 * gallery.u

            // The whole picture, painted once, with the colors of the mode used last.
            Canvas {
                id: thumb
                width: 650 * gallery.u; height: width
                anchors.horizontalCenter: parent.horizontalCenter
                renderStrategy: Canvas.Immediate
                onPaint: {
                    const ctx = getContext("2d"), fills = gallery.app.read(card.art, gallery.app.lastMode(card.art)).fills
                    ctx.reset()
                    ctx.scale(width / Geo.SIZE, width / Geo.SIZE)
                    Geo.layers(card.art).forEach(function (i) {
                        Geo.paint(ctx, i, i.id ? (fills[i.id] ? Logic.colour(fills[i.id]).hex : "#ffffff") : i.fill ? "#000000" : "")
                    })
                }
                Rectangle { anchors.fill: parent; color: "transparent"; border.color: "black"; border.width: Math.max(2, Math.round(5 * gallery.u)) }
            }
            Label { u: gallery.u; size: 46; text: card.art.title; y: 655 * gallery.u; width: parent.width }
            Btn {
                objectName: "open-" + card.art.id + "-free"
                u: gallery.u; text: "Free color"; note: card.note("free")
                x: 20 * gallery.u; y: 722 * gallery.u; width: 335 * gallery.u; height: 136 * gallery.u
                onClicked: gallery.open(card.art, "free")
            }
            Btn {
                objectName: "open-" + card.art.id + "-numbers"
                u: gallery.u; text: "By numbers"; note: card.note("numbers")
                x: 375 * gallery.u; y: 722 * gallery.u; width: 335 * gallery.u; height: 136 * gallery.u
                onClicked: gallery.open(card.art, "numbers")
            }
        }
    }

    Btn {
        objectName: "prev"; u: gallery.u; text: "Previous"; enabled: gallery.page > 0
        x: 60 * gallery.u; y: 1996 * gallery.u; width: 500 * gallery.u; height: 140 * gallery.u
        onClicked: gallery.turn(-1)
    }
    Btn {
        objectName: "next"; u: gallery.u; text: "Next"; enabled: gallery.page < gallery.pages - 1
        x: 1060 * gallery.u; y: 1996 * gallery.u; width: 500 * gallery.u; height: 140 * gallery.u
        onClicked: gallery.turn(1)
    }
    Label { objectName: "page-text"; u: gallery.u; size: 46; text: "Page " + (gallery.page + 1) + " of " + gallery.pages; x: 580 * gallery.u; y: 2006 * gallery.u; width: 460 * gallery.u }
    Row {
        spacing: 22 * gallery.u
        x: (1620 * gallery.u - width) / 2; y: 2088 * gallery.u
        Repeater {
            model: gallery.pages
            Rectangle {
                required property int index
                width: Math.round(28 * gallery.u); height: width; radius: width / 2
                border.width: Math.max(1, Math.round(4 * gallery.u)); color: index === gallery.page ? "black" : "white"
            }
        }
    }
}
