import QtQuick

// The foot of a paged list: Previous, "2 of 3", Next. `ends` keeps free room at both sides for other buttons.
Item {
    id: p
    property real u: 1
    property int page: 0
    property int pages: 1
    readonly property bool tight: width < 520 * u
    signal turn(int page)
    height: 76 * u
    visible: pages > 1
    readonly property real wide: Math.min(200 * u, (width - 120 * u) / 2)
    Btn { objectName: "previous"; u: p.u; text: p.tight ? "Prev" : "Previous"; enabled: p.page > 0; width: p.wide; onClicked: p.turn(p.page - 1) }
    Label { objectName: "page"; u: p.u; size: 28; text: (p.page + 1) + (p.tight ? "/" : " of ") + p.pages; x: p.wide + 10 * p.u; width: p.width - 2 * x; height: p.height }
    Btn { objectName: "next"; u: p.u; text: "Next"; enabled: p.page < p.pages - 1; width: p.wide; x: p.width - width; onClicked: p.turn(p.page + 1) }
}
