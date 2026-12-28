import QtQuick
import "Library.js" as Library
import "Look.js" as Look

// Typing a name, with keys of its own: the tablet's keyboard is not there for AppLoad apps. A connected keyboard works too.
Item {
    id: page
    objectName: "name"
    property var ui
    property var store
    property string who: ""         // "" for a new person
    readonly property real u: ui.u
    property string typed: ""
    property bool capital: true
    property int sheet: 0           // 0 letters, 1 accents and digits
    property string problem: ""
    signal back
    signal done
    Component.onCompleted: { if (who) { typed = Library.person(store.people, who).name; capital = false } forceActiveFocus() }

    function key(c) {
        problem = ""
        if (Array.from(typed).length >= Library.LONGEST || typed.length + c.length > Library.LONGEST) { problem = "That is the longest name."; return }
        if (c === " " && (typed === "" || typed.endsWith(" "))) return
        typed += c; capital = c === " " || c === "-"
    }
    function erase() { problem = ""; typed = Array.from(typed).slice(0, -1).join(""); capital = typed === "" }
    function save() {
        problem = Library.nameProblem(store.people, typed, who)
        if (problem) return
        if (who) store.rename(who, typed); else store.add(typed)
        done()
    }
    focus: true
    Keys.onPressed: e => {
        if (e.key === Qt.Key_Backspace) erase()
        else if (e.key === Qt.Key_Return || e.key === Qt.Key_Enter) save()
        else if (e.key === Qt.Key_Escape) back()
        else if (e.text && e.text >= " " && e.text !== "\u007f" && !(e.modifiers & (Qt.ControlModifier | Qt.AltModifier))) key(e.text)
        else return
        e.accepted = true
    }

    Btn { id: backButton; objectName: "back"; u: page.u; text: "Cancel"; width: 160 * page.u; x: page.ui.margin; y: (page.ui.header - height) / 2; onClicked: page.back() }
    Label { u: page.u; size: 56; serif: true; text: page.who ? "Rename" : "New person"; horizontalAlignment: Text.AlignLeft; x: backButton.x + backButton.width + 32 * page.u; width: saver.x - x - 16 * page.u; height: page.ui.header }
    Btn { id: saver; objectName: "save"; u: page.u; primary: true; text: "Save"; enabled: page.typed.trim() !== ""; width: 160 * page.u; x: page.width - page.ui.margin - width; y: backButton.y; onClicked: page.save() }

    // The name as it will stand beside its medal, on a line to write on.
    Item {
        id: field
        x: page.ui.margin; y: page.ui.header + (page.roomy ? 70 : 14) * page.u; width: page.width - 2 * x; height: (page.roomy ? 170 : 124) * page.u
        Medal { id: medal; u: page.u; person: page.who || "p" + page.store.people.next; name: page.typed; width: parent.height - 24 * page.u; anchors.verticalCenter: parent.verticalCenter }
        Label { objectName: "typed"; u: page.u; size: page.roomy ? 84 : 56; serif: true; text: page.typed; visible: text !== ""; horizontalAlignment: Text.AlignLeft; x: medal.width + 30 * page.u; width: parent.width - x - 16 * page.u; height: parent.height
            Rectangle { x: Math.min(parent.contentWidth + 6 * page.u, parent.width); width: Math.max(2, 4 * page.u); height: parent.height * 0.6; anchors.verticalCenter: parent.verticalCenter; color: "black" } }     // a still cursor
        Label { u: page.u; size: page.roomy ? 60 : 44; serif: true; color: Look.FADED; text: "Name"; visible: page.typed === ""; horizontalAlignment: Text.AlignLeft; x: medal.width + 30 * page.u; width: parent.width - x; height: parent.height }
        Rectangle { x: medal.width + 24 * page.u; width: parent.width - x; height: Math.max(1, Math.round(4 * page.u)); anchors.bottom: parent.bottom; color: "black" }
    }
    Label { objectName: "problem"; u: page.u; size: 32; font.bold: true; text: page.problem; visible: text !== ""; horizontalAlignment: Text.AlignLeft; x: page.ui.margin; width: page.width - 2 * x; y: field.y + field.height; height: 76 * page.u }

    // Keys: rows as on a typewriter where ten fit beside each other, else the alphabet in fewer, wider columns.
    readonly property bool roomy: width >= 1100 * u && height >= 1300 * u
    readonly property real least: Math.max(56, 96 * u)
    readonly property real span: Math.min(width - 2 * ui.margin, 1532 * u, (height - field.y - field.height - 80 * u) * 2.2)
    readonly property bool typewriter: span / 10 >= least
    readonly property var letters: sheet === 0 ? (typewriter ? ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"] : ["ABCDEFGHIJKLMNOPQRSTUVWXYZ"])
                                               : (typewriter ? ["1234567890", "ÄÖÜÅÆØÉÈÊ", "ÀÁÂÇÍÑÓÚ", "ßŁŞ&.'-"] : ["1234567890ÄÖÜÅÆØÉÈÀÇÑÓÚß&.'-"])
    readonly property int columns: typewriter ? 10 : Math.max(4, Math.floor((width - 2 * ui.margin) / least))
    readonly property real pitch: typewriter ? span / 10 : (width - 2 * ui.margin) / columns
    readonly property real body: field.y + field.height + 80 * u
    readonly property int rows: (typewriter ? letters.length : Math.ceil(letters[0].length / columns)) + 1
    readonly property real tall: Math.min(pitch * 0.92, 140 * u, (height - body - ui.margin * 0.6) / rows)
    readonly property var keys: {
        const out = []
        letters.forEach((row, r) => Array.from(row).forEach((c, i) => out.push(typewriter ? { c: c, x: (width - row.length * pitch) / 2 + i * pitch, y: r } : { c: c, x: ui.margin + i % columns * pitch, y: Math.floor(i / columns) })))
        return out
    }
    Repeater {
        model: page.keys
        Btn {
            required property var modelData
            readonly property string c: page.capital || modelData.c === "ß" ? modelData.c : modelData.c.toLowerCase()
            objectName: "key-" + modelData.c
            u: page.u; size: 46; text: c; reach: 0; radius: 16 * page.u
            x: modelData.x + 4 * page.u; y: page.body + modelData.y * page.tall + 4 * page.u; width: page.pitch - 8 * page.u; height: page.tall - 8 * page.u
            onClicked: page.key(c)
        }
    }
    Row {
        x: page.typewriter ? (page.width - page.span) / 2 + 4 * page.u : page.ui.margin + 4 * page.u; y: page.body + (page.rows - 1) * page.tall + 4 * page.u; spacing: 8 * page.u
        readonly property real w: Math.min(page.typewriter ? page.span - 8 * page.u : page.width, page.width - x - Math.max(page.ui.margin + 4 * page.u, ends ? page.ui.corner : 0)) - 3 * spacing
        readonly property bool ends: page.ui.corner > 0 && y + page.tall > page.height - page.ui.corner      // before the resize handle
        Btn { objectName: "key-shift"; u: page.u; size: 32; radius: 16 * page.u; text: "Shift"; chosen: page.capital; reach: 0; width: parent.w * 0.2; height: page.tall - 8 * page.u; onClicked: page.capital = !page.capital }
        Btn { objectName: "key-more"; u: page.u; size: 32; radius: 16 * page.u; text: page.sheet ? "abc" : "1 é"; reach: 0; width: parent.w * 0.2; height: page.tall - 8 * page.u; onClicked: page.sheet = 1 - page.sheet }
        Btn { objectName: "key-space"; u: page.u; size: 32; radius: 16 * page.u; text: "Space"; reach: 0; width: parent.w * 0.34; height: page.tall - 8 * page.u; onClicked: page.key(" ") }
        Btn { objectName: "key-erase"; u: page.u; size: 32; radius: 16 * page.u; text: "Erase"; enabled: page.typed !== ""; reach: 0; width: parent.w * 0.26; height: page.tall - 8 * page.u; onClicked: page.erase() }
    }
}
