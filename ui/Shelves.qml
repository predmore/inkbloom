import QtQuick
import "Library.js" as Library

// Cards for sets of drawings: a cover, the name, how far the set is. As many as fit, the rest on further pages.
// sets: [{ title, cover: [drawing, middle], drawings }]
Item {
    id: g
    property var ui
    property var store
    property var sets: []
    property int page: 0
    property real corner: 0             // what the resize handle takes of the lower right
    readonly property real u: ui.u
    signal open(int set)
    signal turned(int page)

    readonly property real gapX: 28 * u
    readonly property real gapY: 26 * u
    readonly property var plan: {
        // All on one page where the covers are still pictures and not stamps, else as many as fit. Of the ways to
        // lay them out, the one with the best covers: the larger their shorter side, the better.
        const least = Math.max(130, 330 * u), low = 215 * u, n = sets.length, foot = 58 * u
        const best = (room) => {
            let b = null
            for (let c = 1; c <= 6; c++) for (let r = 1; r <= 8; r++) {
                if (r > 1 && c * (r - 1) >= n) continue
                const wide = (width - (c - 1) * gapX) / c, high = Math.min(wide * 1.05 + foot, (room - (r - 1) * gapY) / r)
                if ((wide < least && c > 1) || (high < low && r > 1)) continue
                const a = { columns: c, rows: r, per: c * r, wide: wide, high: high, good: Math.min(wide, high - foot), all: c * r >= n }
                if (!b || (a.all && !b.all) || (a.all === b.all && (a.all ? a.good > b.good : a.per > b.per || (a.per === b.per && a.good > b.good)))) b = a
            }
            return b
        }
        let a = best(height)
        if (!a.all) a = best(height - Math.max(100 * u, corner))
        a.pages = Library.pages(n, a.per)
        return a
    }
    readonly property int shown: Math.min(page, plan.pages - 1)

    Repeater {
        model: g.sets.slice(g.shown * g.plan.per, (g.shown + 1) * g.plan.per)
        Item {
            id: card
            required property int index
            required property var modelData
            readonly property int set: g.shown * g.plan.per + index
            readonly property var progress: g.store.progress(modelData.drawings)
            objectName: "category-" + set
            x: index % g.plan.columns * (g.plan.wide + g.gapX); y: Math.floor(index / g.plan.columns) * (g.plan.high + g.gapY)
            width: g.plan.wide; height: g.plan.high
            Picture { id: cover; objectName: "cover"; u: g.u; store: g.store; width: parent.width; height: parent.height - 58 * g.u; art: card.modelData.cover[0]; middle: card.modelData.cover[1] }
            Label { id: name; objectName: "name-" + card.set; u: g.u; size: 27; font.bold: true; text: card.modelData.title; horizontalAlignment: Text.AlignLeft; y: cover.height + 3 * g.u; height: 38 * g.u; width: parent.width - 74 * g.u }
            Label { objectName: "percent-" + card.set; u: g.u; size: 25; text: card.progress.percent + "%"; horizontalAlignment: Text.AlignRight; x: parent.width - width; y: name.y; height: name.height; width: 70 * g.u }
            Bar { u: g.u; part: card.progress.part; width: parent.width; height: Math.max(5, Math.round(12 * g.u)); y: parent.height - height }
            // Pressed: a heavier frame, so the answer is there at once and only a little of the screen changes.
            Rectangle { visible: area.pressed; anchors.fill: cover; color: "transparent"; border.color: "black"; border.width: 12 * g.u }
            MouseArea { id: area; objectName: "hit"; anchors.fill: parent; onClicked: g.open(card.set) }
        }
    }
    Pager { u: g.u; page: g.shown; pages: g.plan.pages; width: Math.min(parent.width - 2 * (g.corner > 0 ? g.corner + 16 * g.u : 0), 640 * g.u); anchors.horizontalCenter: parent.horizontalCenter; y: parent.height - height - 6 * g.u; onTurn: page => g.turned(page) }
}
