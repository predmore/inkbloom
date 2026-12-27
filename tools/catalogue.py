"""The contact sheet: every drawing in the colors of its number key, with its title, painted by the app's own Geo.js.
.deps/venv/bin/python tools/catalogue.py OUT.png [Art.js [CELL [COLUMNS [blank]]]]"""
import os, pathlib, sys, tempfile
os.environ["QT_QPA_PLATFORM"] = "offscreen"; os.environ["QT_QUICK_BACKEND"] = "software"
from PySide6.QtCore import QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQuick import QQuickView
from PySide6.QtTest import QTest
root = pathlib.Path(__file__).resolve().parent.parent
out, art, cell, columns, blank = (sys.argv[1:] + [None] * 5)[:5]
art = pathlib.Path(art or root / "ui/Art.js").resolve(); cell = int(cell or 560); columns = int(columns or 4)
qml = f'''import QtQuick
import "{art.as_uri()}" as Art
import "{(root / "ui/Geo.js").as_uri()}" as Geo
import "{(root / "ui/Logic.js").as_uri()}" as Logic
Rectangle {{
    id: sheet
    readonly property int c: {cell}
    readonly property bool themed: Art.DRAWINGS.length === Art.PAGES.length * 4 && {columns} === 4
    readonly property int row: c + 90 + (themed ? 70 : 0)
    width: {columns} * (c + 40) + 40; height: Math.ceil(Art.DRAWINGS.length / {columns}) * row + 130
    Text {{ x: 40; y: 24; font.pixelSize: 64; font.bold: true; text: "InkBloom" }}
    Repeater {{
        model: sheet.themed ? Art.PAGES.length : 0
        Text {{ required property int index; x: 40; y: 125 + index * sheet.row; font.pixelSize: 40; font.bold: true; color: "#505050"; text: (index + 1) + "  " + Art.PAGES[index] }}
    }}
    Repeater {{
        model: Art.DRAWINGS.length
        Item {{
            required property int index
            readonly property var art: Art.DRAWINGS[index]
            x: 40 + index % {columns} * (sheet.c + 40); y: 120 + Math.floor(index / {columns}) * sheet.row + (sheet.themed ? 70 : 0)
            Canvas {{
                width: sheet.c; height: sheet.c; renderStrategy: Canvas.Immediate
                onPaint: {{
                    const ctx = getContext("2d"); ctx.reset(); ctx.scale(width / 1500, width / 1500)
                    Geo.layers(art).forEach(i => Geo.paint(ctx, i, i.id ? ({"true" if blank else "false"} ? "#ffffff" : Logic.colour(art.key[i.n - 1]).hex) : i.fill ? "#000000" : ""))
                }}
                Rectangle {{ anchors.fill: parent; color: "transparent"; border.width: 3 }}
            }}
            Text {{ y: sheet.c + 8; width: sheet.c; horizontalAlignment: Text.AlignHCenter; font.pixelSize: 34; font.bold: true; text: art.title }}
        }}
    }}
}}'''
app = QGuiApplication(sys.argv[:1])
with tempfile.TemporaryDirectory(dir=root / "build") as d:
    f = pathlib.Path(d) / "Sheet.qml"; f.write_text(qml)
    v = QQuickView(QUrl.fromLocalFile(str(f))); assert v.rootObject(), v.errors()
    v.show(); QTest.qWaitForWindowExposed(v); QTest.qWait(300)
    assert v.grabWindow().save(out)
