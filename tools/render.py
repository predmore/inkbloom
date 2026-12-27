"""Draws finished drawings (build/art/*.ini) with the painting rules of ui/Geo.js.
  python tools/render.py thumbs                          build/thumb/<id>.png, the blank thumbnails of the app
  python tools/render.py sheet OUT.png CELL COLUMNS blank|color|both NAME ...   a contact sheet of drawings or categories
"""
import hashlib, json, os, pathlib, re, sys
from concurrent.futures import ProcessPoolExecutor
os.environ["QT_QPA_PLATFORM"] = "offscreen"
from PySide6.QtCore import QPointF, QRectF, Qt
from PySide6.QtGui import QColor, QGuiApplication, QImage, QPainter, QPainterPath, QPen
ROOT = pathlib.Path(__file__).resolve().parent.parent
THUMB = 496
HEX = dict(re.findall(r'id: "(\w+)",\s+name: "[^"]+",\s+hex: "(#\w+)"', (ROOT / "ui/Logic.js").read_text()))

ART = ROOT / "build" / (f"draft/{os.environ['DRAFT']}/art" if os.environ.get("DRAFT") else "art")
def art(i):
    a = json.loads(json.loads((ART / f"{i}.ini").read_text().split("\nt=", 1)[1])); own = [r["d"] for r in a["regions"]]
    for r in a["regions"] + a["inks"]:      # paths that are said once: see unpack in ui/Geo.js
        if not isinstance(r["d"], str): r["d"] = " ".join(own[p] if isinstance(p, int) else p for p in r["d"])
    return a
def catalog():
    t = (ROOT / "ui/Catalog.js").read_text(); part = lambda n: json.loads(re.search(rf"var {n} = (\[.*?\n\])", t, re.S).group(1))
    return part("ROWS"), part("CATEGORIES"), part("COLLECTIONS")
def path(d):
    p = QPainterPath(); p.setFillRule(Qt.WindingFill); t = d.split(" "); i = 0
    while i < len(t):
        c = t[i]; n = {"C": 6, "Z": 0}.get(c, 2); v = [float(x) for x in t[i + 1:i + 1 + n]]; i += n + 1
        if c == "M": p.moveTo(*v)
        elif c == "L": p.lineTo(*v)
        elif c == "C": p.cubicTo(*v)
        else: p.closeSubpath()
    return p
def paint(q, a, colors):
    """colors: the number key, or None for the blank page."""
    for it in sorted(a["regions"] + a["inks"], key=lambda r: r["z"]):
        q.save(); p = path(it["d"])
        if it.get("clip"): q.setClipPath(path(it["clip"]), Qt.IntersectClip)
        fill = QColor("white" if colors is None else HEX[a["key"][it["n"] - 1]]) if "id" in it else QColor("black") if it.get("fill") else None
        if fill: q.fillPath(p, fill)
        if it["w"]: q.strokePath(p, QPen(Qt.black, it["w"], Qt.SolidLine, Qt.RoundCap, Qt.RoundJoin))
        q.restore()
def picture(i, size, colored=False):
    m = QImage(size, size, QImage.Format_RGB32); m.fill(Qt.white); q = QPainter(m); q.setRenderHint(QPainter.Antialiasing)
    q.scale(size / 1500, size / 1500); a = art(i); paint(q, a, a["key"] if colored else None); q.end(); return m
def thumb(i):
    src = hashlib.sha1((ROOT / f"build/art/{i}.ini").read_bytes() + pathlib.Path(__file__).read_bytes()).hexdigest(); out = ROOT / f"build/thumb/{i}.png"; mark = out.with_suffix(".sha")
    if out.exists() and mark.exists() and mark.read_text() == src: return 0
    m = picture(i, THUMB).convertToFormat(QImage.Format_Grayscale8)
    few = QImage(THUMB, THUMB, QImage.Format_Indexed8); few.setColorTable([0xff000000 | (k * 17) * 0x10101 for k in range(16)])   # 16 grays: what an e-ink panel shows
    src_bits, dst = m.constBits(), few.bits(); table = bytes((v + 8) // 17 for v in range(256)); dst[:] = bytes(src_bits).translate(table)
    assert few.save(str(out), "PNG", 0); mark.write_text(src); return 1
def cell(a): i, size, colored = a; m = picture(i, size, colored); return bytes(m.constBits())
def sheet(out, size, columns, look, names):
    rows, cats, _ = catalog() if (ROOT / "ui/Catalog.js").exists() and not os.environ.get("DRAFT") else ([], [], [])
    ids = [r[0] for n in names for r in rows if r[0] == n or cats[r[2]]["id"] == n or n == "all"] or names
    title = {r[0]: f"{r[1]}  ({r[3]})" for r in rows} or {i: f"{i}: {t}  ({len(art(i)['regions'])})" for i, t in json.loads((ART.parent / "titles.json").read_text()).items() if (ART / f"{i}.ini").exists()}
    jobs = [(i, size, c) for i in ids for c in ({"blank": [False], "color": [True], "both": [False, True]}[look])]
    app = QGuiApplication(["x"]); gap = 14 if size >= 150 else 6; cap = 24 if size >= 150 else 0; lines = -(-len(jobs) // columns)
    m = QImage(columns * (size + gap) + gap, lines * (size + gap + cap) + gap, QImage.Format_RGB32); m.fill(Qt.white); q = QPainter(m); f = q.font(); f.setPixelSize(17); q.setFont(f)
    with ProcessPoolExecutor(min(24, os.cpu_count())) as pool:
        for k, bits in enumerate(pool.map(cell, jobs)):
            x, y = gap + k % columns * (size + gap), gap + k // columns * (size + gap + cap)
            q.drawImage(x, y, QImage(bits, size, size, QImage.Format_RGB32)); q.setPen(QPen(Qt.black, 2)); q.drawRect(x, y, size, size)
            if size >= 150: q.drawText(QRectF(x, y + size + 2, size, 22), Qt.AlignCenter, title.get(jobs[k][0], jobs[k][0]))
    q.end()
    # Every color of the palette in twenty shades towards black and towards white: small files, no visible loss.
    flat = [QColor(h) for h in HEX.values()]; table = {QColor(c.red() * k // 19, c.green() * k // 19, c.blue() * k // 19).rgb() for c in flat for k in range(4, 20)}
    table |= {QColor(v, v, v).rgb() for v in range(0, 256, 8)} | {0xffffffff}
    assert m.convertToFormat(QImage.Format_Indexed8, sorted(table)[:255] + [0xffffffff], Qt.AvoidDither).save(out, "PNG", 0)
if __name__ == "__main__":
    if sys.argv[1] == "thumbs":
        (ROOT / "build/thumb").mkdir(parents=True, exist_ok=True); ids = [r[0] for r in catalog()[0]]
        for f in (ROOT / "build/thumb").iterdir():
            if f.stem not in ids: f.unlink()
        with ProcessPoolExecutor(min(24, os.cpu_count())) as pool: made = sum(pool.map(thumb, ids, chunksize=4))
        print(f"thumbnails: {made} of {len(ids)} drawn")
    else: sheet(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5], sys.argv[6:])
