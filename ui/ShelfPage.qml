import QtQuick
import "Catalog.js" as Catalog
import "Library.js" as Library

// Drawings of one category, one set, or found another way: filters, a page of pictures, and the pages.
Item {
    id: page
    objectName: "drawings"
    property var ui
    property var store
    property var view               // { title, drawings, page, level, state }: kept while a drawing is open
    readonly property real u: ui.u
    property int at: view.page
    property int level: view.level
    property int state_: view.state
    signal open(string drawing)
    signal back

    // The list is taken when the page opens or a filter changes. So a heart that is taken back does not make its
    // picture jump away under the finger.
    readonly property var drawings: view.drawings()
    readonly property var found: Library.find(drawings, store.index, level, state_)
    readonly property var progress: store.progress(drawings)
    readonly property bool narrow: width < 1150 * u
    function choose(l, s) { level = view.level = l; state_ = view.state = s; at = view.page = 0 }

    // The layout: as many pictures as fit without becoming small.
    readonly property real body: ui.head + (narrow ? 84 : 92) * u
    // AppLoad's resize handle: the pager ends before it, or in the smallest windows stands above it.
    readonly property bool lift: ui.corner > 0 && width < 520
    readonly property real room: height - footY0
    readonly property real footY0: body + (lift ? ui.corner + 98 * u : Math.max(108 * u, ui.corner))
    readonly property real gapX: 28 * u
    readonly property real foot: 92 * u
    readonly property var grid: {
        const small = Math.min(width, height), least = Math.min(440 * u, small * 0.34); let b = null
        for (let c = 1; c <= 6; c++) for (let r = 1; r <= 5; r++) {
            const wide = (width - 2 * ui.margin - (c - 1) * gapX) / c, size = Math.floor(Math.min(wide, (room - (r - 1) * 14 * u) / r - foot))
            const good = size >= least, n = c * r
            if (!b || (good && !b.good) || (good === b.good && (good ? n > b.per || (n === b.per && size > b.size) : size > b.size))) b = { columns: c, rows: r, per: n, size: size, wide: wide, good: good }
        }
        return b
    }
    readonly property int pages: Library.pages(found.length, grid.per)
    readonly property int shown: Math.min(at, pages - 1)
    readonly property real cardWidth: Math.min(grid.wide, Math.max(grid.size, 330 * u))
    readonly property real step: Math.min(room / grid.rows, grid.size + foot + 30 * u)

    Btn { id: backButton; objectName: "back"; u: page.u; text: "Back"; width: 130 * page.u; x: page.ui.margin; y: (page.ui.head - height) / 2; onClicked: page.back() }
    Label { objectName: "shelf-title"; u: page.u; size: 40; font.bold: true; text: page.view.title; horizontalAlignment: Text.AlignLeft
            x: backButton.x + backButton.width + 28 * page.u; width: total.x - x - 20 * page.u; height: page.ui.head }
    Label { id: total; objectName: "shelf-percent"; u: page.u; text: page.progress.percent + "%"; horizontalAlignment: Text.AlignRight; x: bar.x - width - 16 * page.u; width: 84 * page.u; height: page.ui.head }
    Bar { id: bar; u: page.u; part: page.progress.part; width: (page.width < 800 * page.u ? 90 : 220) * page.u; x: page.width - page.ui.margin - width; y: (page.ui.head - height) / 2 }

    // Filters: side by side, or in a small window two buttons that go round.
    readonly property var levels: ["Any level"].concat(Catalog.LEVELS)
    readonly property var states: ["Any state", "New", "Started", "Finished"]
    Row {
        visible: !page.narrow
        x: page.ui.margin; y: page.ui.head + 8 * page.u; spacing: 12 * page.u
        Repeater {
            model: page.narrow ? [] : [0, 1, 2, 3, -1, 4, 5, 6, 7]
            Item {
                id: slot
                required property int modelData
                readonly property bool level: modelData < 4
                readonly property int value: (level ? modelData : modelData - 4) - 1
                width: modelData < 0 ? 28 * page.u : (page.width - 2 * page.ui.margin - 8 * 12 * page.u - 28 * page.u) / 8; height: 68 * page.u
                Btn {
                    visible: slot.modelData >= 0
                    objectName: (slot.level ? "level-" : "state-") + slot.value
                    u: page.u; size: 25; text: slot.modelData < 0 ? "" : slot.level ? page.levels[slot.value + 1] : page.states[slot.value + 1]
                    reach: 12 * page.u; side: 6 * page.u; anchors.fill: parent
                    chosen: slot.level ? page.level === slot.value : page.state_ === slot.value
                    onClicked: slot.level ? page.choose(slot.value, page.state_) : page.choose(page.level, slot.value)
                }
            }
        }
    }
    Repeater {
        model: page.narrow ? 2 : 0
        Btn {
            required property int index
            objectName: index ? "state" : "level"
            u: page.u; size: 25; text: index ? page.states[page.state_ + 1] : page.levels[page.level + 1]; chosen: (index ? page.state_ : page.level) >= 0
            width: (page.width - 2 * page.ui.margin - 20 * page.u) / 2; height: 62 * page.u; reach: 13 * page.u; side: 6 * page.u
            x: page.ui.margin + index * (width + 20 * page.u); y: page.ui.head + 8 * page.u
            onClicked: index ? page.choose(page.level, page.state_ === 2 ? -1 : page.state_ + 1) : page.choose(page.level === 2 ? -1 : page.level + 1, page.state_)
        }
    }

    Repeater {
        model: page.found.slice(page.shown * page.grid.per, (page.shown + 1) * page.grid.per).map(d => d.id)
        Item {
            id: card
            required property int index
            required property string modelData
            readonly property var drawing: Catalog.byId[modelData]
            objectName: "art-" + modelData
            x: page.ui.margin + index % page.grid.columns * (page.grid.wide + page.gapX) + (page.grid.wide - page.cardWidth) / 2
            y: page.body + Math.floor(index / page.grid.columns) * page.step
            width: page.cardWidth; height: page.grid.size + page.foot - 12 * page.u
            Item {
                id: sheet
                width: page.grid.size; height: width; anchors.horizontalCenter: parent.horizontalCenter
                Picture { objectName: "thumb"; anchors.fill: parent; u: page.u; store: page.store; art: card.modelData }
                Rectangle { visible: area.pressed; anchors.fill: parent; color: "transparent"; border.color: "black"; border.width: 12 * page.u }
            }
            Label { objectName: "title-" + card.modelData; u: page.u; size: 27; font.bold: true; text: card.drawing.title; horizontalAlignment: Text.AlignLeft; y: page.grid.size + 4 * page.u; height: 40 * page.u; width: heart.x - 6 * page.u; elide: Text.ElideRight }
            Label { objectName: "note-" + card.modelData; u: page.u; size: 23; text: Catalog.LEVELS[card.drawing.level] + ", " + page.store.note(card.drawing); horizontalAlignment: Text.AlignLeft; y: page.grid.size + 42 * page.u; height: 34 * page.u; width: heart.x - 6 * page.u }
            MouseArea { id: area; objectName: "hit"; width: parent.width; height: page.grid.size; onClicked: page.open(card.modelData) }
            MouseArea { objectName: "title-hit"; y: page.grid.size; width: heart.x; height: page.foot - 12 * page.u; onClicked: page.open(card.modelData) }
            Heart {
                id: heart
                objectName: "heart-" + card.modelData
                u: page.u; reach: 0; width: 94 * page.u; height: page.foot - 0; x: parent.width - width; y: page.grid.size
                on: page.store.index.favorites.indexOf(card.modelData) >= 0
                onClicked: page.store.favorite(card.modelData, !on)
            }
        }
    }
    Label {
        objectName: "empty"; visible: page.found.length === 0; u: page.u; size: 32
        text: page.drawings.length ? "No picture fits these filters." : page.view.empty
        wrapMode: Text.WordWrap; x: page.ui.margin; width: page.width - 2 * page.ui.margin; y: page.body; height: page.room * 0.6
    }

    // The foot. "Surprise me" picks from what the filters leave.
    readonly property real footY: height - (lift ? ui.corner + 88 * u : 92 * u)
    readonly property real footEnd: lift || !ui.corner ? ui.margin : Math.max(ui.margin, ui.corner + 12 * u)
    Btn {
        objectName: "surprise"; u: page.u; size: 28; text: page.narrow ? "Surprise" : "Surprise me"; visible: page.found.length > 0
        enabled: Library.surprise(page.found, page.store.index, 0) !== null
        width: (page.narrow ? 170 : 240) * page.u; x: page.ui.margin; y: page.footY
        onClicked: page.open(Library.surprise(page.found, page.store.index, Math.random()).id)
    }
    Pager {
        u: page.u; page: page.shown; pages: page.pages; y: page.footY
        width: page.narrow ? page.width - page.ui.margin - page.footEnd - 200 * page.u : 640 * page.u; x: page.width - page.footEnd - width
        onTurn: n => page.at = page.view.page = n
    }
}
