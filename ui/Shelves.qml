import QtQuick
import "Library.js" as Library

// Cards for sets of drawings: a cover, how far the set is in its own color, the name. As many as fit, the rest on further
// pages. sets: [{ title, accent, cover: [drawing, middle], drawings }]. `spread` shows three drawings
// of a set, not one, where there is room.
Item {
    id: g
    property var ui
    property var store
    property var sets: []
    property bool wantSpread: false
    readonly property bool spread: wantSpread && width > 1200 * u
    property int page: 0
    property real corner: 0             // what the resize handle takes of the lower right
    readonly property real u: ui.u
    signal open(int set)
    signal turned(int page)

    readonly property real gapX: (spread ? 44 : 26) * u
    readonly property real gapY: (spread ? 26 : 22) * u
    readonly property real strip: Math.max(8, Math.round((spread ? 18 : 15) * u))
    readonly property real foot: strip + (spread ? 64 : 46) * u
    readonly property var plan: {
        // All on one page where the covers are still pictures and not stamps, else as many as fit. Of the ways to
        // lay them out, the one with the best covers: the larger their shorter side, the better. Three pictures want a
        // cover more than half as wide again as high.
        const shape = spread ? 1.6 : 1, least = Math.max(150, 215 * u) * shape, low = 215 * u, n = sets.length
        const best = (room) => {
            let b = null
            for (let c = 1; c <= 6; c++) for (let r = 1; r <= 8; r++) {
                if (r > 1 && c * (r - 1) >= n) continue
                const wide = (width - (c - 1) * gapX) / c, high = Math.floor(Math.min(wide * 1.05 / shape + foot, (room - (r - 1) * gapY) / r))
                if ((wide < least && c > 1) || (r > 1 && (high < low || high - foot < wide * 0.5))) continue
                const a = { columns: c, rows: r, per: c * r, wide: wide, high: high, good: Math.min(wide / shape, high - foot), all: c * r >= n }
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
            readonly property bool begun: progress.part > 0          // nothing yet: no bar; and never a zero
            readonly property bool three: g.spread && width > 1.5 * (height - g.foot)
            objectName: "category-" + set
            x: Math.round(index % g.plan.columns * (g.plan.wide + g.gapX)); y: Math.floor(index / g.plan.columns) * (g.plan.high + g.gapY)
            width: Math.floor(g.plan.wide); height: g.plan.high
            Item {
                id: front
                width: parent.width; height: Math.floor(parent.height - g.foot)
                readonly property int line: Math.max(1, Math.round(3 * g.u))        // frames that meet share their line
                Picture { id: cover; objectName: "cover"; u: g.u; store: g.store; width: card.three ? Math.floor(parent.width * 0.64) : parent.width; height: parent.height; art: card.modelData.cover[0]; middle: card.modelData.cover[1] }
                Repeater {
                    model: card.three ? 2 : 0
                    Picture { required property int index; objectName: "cover"; u: g.u; store: g.store; art: card.modelData.drawings[index + 1].id; x: cover.width - front.line; width: front.width - x; y: index * (Math.floor(front.height / 2) - front.line); height: index ? front.height - y : Math.floor(front.height / 2) }
                }
            }
            Bar { visible: card.begun; u: g.u; attached: true; parts: [{ hex: card.modelData.accent, n: card.progress.part }]; width: parent.width; height: g.strip; y: front.height }
            Label { id: name; objectName: "name-" + card.set; u: g.u; size: g.spread ? 38 : 25; serif: true; text: card.modelData.title; horizontalAlignment: Text.AlignLeft; y: front.height + g.strip + 4 * g.u; height: card.height - y; width: parent.width - Math.min(far.width, Math.ceil(far.implicitWidth)) - 6 * g.u }
            Label { id: far; visible: card.progress.percent > 0; objectName: "percent-" + card.set; u: g.u; size: g.spread ? 32 : 25; text: card.progress.percent + "%"; horizontalAlignment: Text.AlignRight; x: parent.width - width; y: name.y; height: name.height; width: (g.spread ? 96 : 62) * g.u }
            // Pressed: a heavier frame, so the answer is there at once and only a little of the screen changes.
            Rectangle { visible: area.pressed; anchors.fill: front; color: "transparent"; border.color: "black"; border.width: 12 * g.u }
            MouseArea { id: area; objectName: "hit"; anchors.fill: parent; onClicked: g.open(card.set) }
        }
    }
    Pager { u: g.u; page: g.shown; pages: g.plan.pages; width: Math.min(parent.width - 2 * (g.corner > 0 ? g.corner + 16 * g.u : 0), 640 * g.u); anchors.horizontalCenter: parent.horizontalCenter; y: parent.height - height - 6 * g.u; onTurn: page => g.turned(page) }
}
