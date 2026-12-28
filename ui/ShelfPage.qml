import QtQuick
import "Catalog.js" as Catalog
import "Library.js" as Library
import "Logic.js" as Logic

// Drawings of one category, one set, or found another way: filters, a page of pictures, and the pages.
Item {
    id: page
    objectName: "drawings"
    property var ui
    property var store
    property var view               // { title, icon, accent, drawings, page, level, state }: kept while a drawing is open
    readonly property real u: ui.u
    property int at: view.page
    property int level: view.level
    property int state_: view.state
    signal open(string drawing)
    signal back
    signal browse                   // from an empty list to all pictures

    // The list is taken when the page opens or a filter changes. So a heart that is taken back does not make its
    // picture jump away under the finger.
    readonly property var drawings: view.drawings()
    readonly property var found: Library.find(drawings, store.index, level, state_)
    readonly property var progress: store.progress(drawings)
    readonly property bool narrow: width < 1150 * u
    function choose(l, s) { level = view.level = l; state_ = view.state = s; at = view.page = 0 }

    // The layout: as many pictures as fit without becoming small.
    readonly property real barY: ui.head + 8 * u         // the color bar, under the title
    readonly property real body: barY + (narrow ? 112 : 130) * u
    // AppLoad's resize handle: the pager ends before it, or in the smallest windows stands above it.
    readonly property bool lift: ui.corner > 0 && width < 520
    readonly property real room: height - footY0
    readonly property real footY0: body + (lift ? ui.corner + 98 * u : Math.max(100 * u, ui.corner))
    readonly property real gapX: 28 * u
    readonly property real strip: 14 * u                // the colors used, on the lower edge of a picture
    readonly property real foot: strip + 82 * u
    readonly property var grid: {
        const small = Math.min(width, height), least = Math.min(440 * u, small * 0.32); let b = null
        for (let c = 1; c <= 6; c++) for (let r = 1; r <= 5; r++) {
            const wide = (width - 2 * ui.margin - (c - 1) * gapX) / c, size = Math.floor(Math.min(wide, (room - (r - 1) * 10 * u) / r - foot))
            const good = size >= least, n = c * r
            if (!b || (good && !b.good) || (good === b.good && (good ? n > b.per || (n === b.per && size > b.size) : size > b.size))) b = { columns: c, rows: r, per: n, size: size, wide: wide, good: good }
        }
        return b
    }
    readonly property int pages: Library.pages(found.length, grid.per)
    readonly property int shown: Math.min(at, pages - 1)
    readonly property real cardWidth: Math.min(grid.wide, Math.max(grid.size, 330 * u))
    readonly property real step: Math.min(room / grid.rows, grid.size + foot + 30 * u)
    readonly property int finished: Library.find(drawings, store.index, -1, Library.FINISHED).length

    Btn { id: backButton; objectName: "back"; u: page.u; icon: "back"; text: "Back"; width: 160 * page.u; x: page.ui.margin; y: (page.ui.head - height) / 2; onClicked: page.back() }
    Label { objectName: "shelf-title"; u: page.u; size: page.narrow ? 46 : 56; serif: true; text: page.view.title; horizontalAlignment: Text.AlignLeft
            x: backButton.x + backButton.width + (page.narrow ? 22 : 32) * page.u; width: total.x - x - 20 * page.u; height: page.ui.head }
    Label { visible: page.width > 1000 * page.u && page.drawings.length > 0; u: page.u; size: 28; horizontalAlignment: Text.AlignRight; x: total.x - width; width: 330 * page.u; height: page.ui.head
            text: page.drawings.length + (page.drawings.length === 1 ? " picture" : " pictures") + (page.finished ? ", " + page.finished + " finished" : "") }
    Label { id: total; visible: page.drawings.length > 0; objectName: "shelf-percent"; u: page.u; size: 34; font.bold: true; text: page.progress.percent + "%"; horizontalAlignment: Text.AlignRight; x: page.width - page.ui.margin - width; width: 104 * page.u; height: page.ui.head }
    Bar { visible: page.drawings.length > 0; u: page.u; parts: [{ hex: page.view.accent, n: page.progress.part }]; width: page.width - 2 * page.ui.margin; x: page.ui.margin; y: page.barY; height: 20 * page.u }

    // Filters: two groups side by side, or in a small window two buttons that go round.
    readonly property var levels: ["Any level"].concat(Catalog.LEVELS)
    readonly property var states: ["Any state", "New", "Started", "Finished"]
    Repeater {
        model: page.narrow || !page.drawings.length ? 0 : 2
        Rectangle {
            id: group
            required property int index
            readonly property bool level: index === 0
            x: page.ui.margin + index * (width + 28 * page.u); y: page.barY + 38 * page.u
            width: (page.width - 2 * page.ui.margin - 28 * page.u) / 2; height: 68 * page.u; radius: height / 2
            color: "white"; border.color: "black"; border.width: Math.max(1, Math.round(3 * page.u))
            Repeater {
                model: 4
                Btn {
                    required property int index
                    readonly property int value: index - 1
                    objectName: (group.level ? "level-" : "state-") + value
                    u: page.u; flat: true; size: 28; text: (group.level ? page.levels : page.states)[index]
                    reach: 8 * page.u; side: 0
                    width: group.width / 4; height: group.height; x: index * width
                    chosen: (group.level ? page.level : page.state_) === value
                    onClicked: group.level ? page.choose(value, page.state_) : page.choose(page.level, value)
                }
            }
        }
    }
    Repeater {
        model: page.narrow && page.drawings.length ? 2 : 0
        Btn {
            required property int index
            objectName: index ? "state" : "level"
            u: page.u; size: 28; text: index ? page.states[page.state_ + 1] : page.levels[page.level + 1]; chosen: (index ? page.state_ : page.level) >= 0
            width: (page.width - 2 * page.ui.margin - 20 * page.u) / 2; height: 62 * page.u; reach: 13 * page.u; side: 6 * page.u
            x: page.ui.margin + index * (width + 20 * page.u); y: page.barY + 34 * page.u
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
            readonly property bool finished: Library.status(page.store.index, drawing) === Library.FINISHED
            readonly property real words: page.grid.size + page.strip
            objectName: "art-" + modelData
            x: page.ui.margin + index % page.grid.columns * (page.grid.wide + page.gapX) + (page.grid.wide - page.cardWidth) / 2
            y: page.body + Math.floor(index / page.grid.columns) * page.step
            width: page.cardWidth; height: page.grid.size + page.foot
            Item {
                id: sheet
                width: page.grid.size; height: width; anchors.horizontalCenter: parent.horizontalCenter
                Picture { id: pic; objectName: "thumb"; anchors.fill: parent; u: page.u; store: page.store; art: card.modelData }
                Bar { visible: pic.colored; attached: true; u: page.u; parts: Logic.spectrum(pic.fills); total: card.drawing.areas; width: parent.width; y: parent.height; height: page.strip }
                Rectangle { visible: area.pressed; anchors.fill: parent; color: "transparent"; border.color: "black"; border.width: 12 * page.u }
            }
            Label { objectName: "title-" + card.modelData; u: page.u; size: 29; serif: true; text: card.drawing.title; horizontalAlignment: Text.AlignLeft; y: card.words + 2 * page.u; height: 42 * page.u; width: heart.x - 6 * page.u; elide: Text.ElideRight }
            Icon { id: seal; name: "seal"; visible: card.finished; width: Math.round(32 * page.u); height: width; y: card.words + 46 * page.u }
            Label { objectName: "note-" + card.modelData; u: page.u; size: 26; text: Catalog.LEVELS[card.drawing.level] + ", " + page.store.note(card.drawing); horizontalAlignment: Text.AlignLeft; x: card.finished ? seal.width + 8 * page.u : 0; y: card.words + 41 * page.u; height: 40 * page.u; width: heart.x - x - 6 * page.u }
            MouseArea { id: area; objectName: "hit"; width: parent.width; height: page.grid.size; onClicked: page.open(card.modelData) }
            MouseArea { objectName: "title-hit"; y: page.grid.size; width: heart.x; height: page.foot; onClicked: page.open(card.modelData) }
            Heart {
                id: heart
                objectName: "heart-" + card.modelData
                u: page.u; reach: 0; shift: 21 * page.u; width: 94 * page.u; height: page.foot; x: parent.width - width; y: page.grid.size
                on: page.store.index.favorites.indexOf(card.modelData) >= 0
                onClicked: page.store.favorite(card.modelData, !on)
            }
        }
    }
    Label {
        objectName: "empty"; visible: page.found.length === 0; u: page.u; size: 42; serif: true
        text: page.drawings.length ? "No picture fits these filters." : page.view.empty
        wrapMode: Text.WordWrap; x: page.ui.margin; width: page.width - 2 * page.ui.margin; y: page.body + (page.drawings.length ? 0 : page.room * 0.2); height: page.room * 0.4
    }
    // Nothing here yet: what would fill this page, and the way there.
    Icon { visible: !page.drawings.length; name: page.view.icon; width: Math.round(150 * page.u); height: width; anchors.horizontalCenter: parent.horizontalCenter; y: page.body + page.room * 0.18 - height / 2 }
    Btn { objectName: "browse"; visible: !page.drawings.length; u: page.u; primary: true; text: "See all pictures"; width: 330 * page.u; anchors.horizontalCenter: parent.horizontalCenter; y: page.body + page.room * 0.6; onClicked: page.browse() }

    // The foot. "Surprise me" picks from what the filters leave.
    readonly property real footY: height - (lift ? ui.corner + 88 * u : 92 * u)
    readonly property real footEnd: lift || !ui.corner ? ui.margin : Math.max(ui.margin, ui.corner + 12 * u)
    Btn {
        objectName: "surprise"; u: page.u; icon: page.narrow ? "" : "surprise"; text: page.narrow ? "Surprise" : "Surprise me"; visible: page.found.length > 0
        enabled: Library.surprise(page.found, page.store.index, 0) !== null
        width: (page.narrow ? 170 : 270) * page.u; x: page.ui.margin; y: page.footY
        onClicked: page.open(Library.surprise(page.found, page.store.index, Math.random()).id)
    }
    Pager {
        u: page.u; page: page.shown; pages: page.pages; y: page.footY
        width: page.narrow ? page.width - page.ui.margin - page.footEnd - 200 * page.u : 640 * page.u; x: page.width - page.footEnd - width
        onTurn: n => page.at = page.view.page = n
    }
}
