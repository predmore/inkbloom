"""Draws the finished drawings (build/art/<id>.ini) as pictures, by the painting rules of ui/Geo.js.

    python tools/render.py thumbs
        Part of the build. Writes build/thumb/<id>.png, the blank small picture of each drawing in
        ui/Catalog.js. Next to it, <id>.sha tells what it was made from; if that is unchanged, the
        picture is kept.

    python tools/render.py sheet OUT.png CELL COLUMNS blank|color|both NAME ...
        Not part of the build. Writes a contact sheet of the named drawings or categories, or of
        "all". CELL is the size of one picture in pixels.

With DRAFT=<category> in the environment, `sheet` shows the drafts of tools/draft.sh instead.
Needs only PySide6 (Qt), which runs without a screen here.
"""

import hashlib
import json
import os
import pathlib
import re
import sys
from concurrent.futures import ProcessPoolExecutor

os.environ["QT_QPA_PLATFORM"] = "offscreen"  # must be set before Qt is loaded

from PySide6.QtCore import QRectF, Qt
from PySide6.QtGui import QColor, QGuiApplication, QImage, QPainter, QPainterPath, QPen

ROOT = pathlib.Path(__file__).resolve().parent.parent
CATALOG = ROOT / "ui/Catalog.js"
THUMBS = ROOT / "build/thumb"
DRAFT = os.environ.get("DRAFT")
ART = ROOT / "build/draft" / DRAFT / "art" if DRAFT else ROOT / "build/art"

PAGE = 1500  # the width and height of a drawing, in its own units
THUMB_SIZE = 496  # pixels
WORKERS = min(24, os.cpu_count())


# ---- Reading


def read_palette():
    """The colors of the app by name, such as {"red": "#e00000"}, from ui/Logic.js."""
    source = (ROOT / "ui/Logic.js").read_text()
    return dict(re.findall(r'id: "(\w+)",\s+name: "[^"]+",\s+hex: "(#\w+)"', source))


HEX = read_palette()


def art(drawing_id):
    """A drawing as tools/build-art.mjs made it: its color key, regions and ink lines."""
    text = (ART / f"{drawing_id}.ini").read_text()
    value = text.split("\nt=", 1)[1]
    drawing = json.loads(json.loads(value))  # a string in the .ini file that holds JSON

    # A path that repeats others is a list of texts and of the numbers of regions: see unpack in
    # ui/Geo.js. Put it together again.
    region_paths = [region["d"] for region in drawing["regions"]]
    for item in drawing["regions"] + drawing["inks"]:
        if not isinstance(item["d"], str):
            pieces = [region_paths[p] if isinstance(p, int) else p for p in item["d"]]
            item["d"] = " ".join(pieces)
    return drawing


def catalog():
    """The lists ROWS, CATEGORIES and COLLECTIONS of ui/Catalog.js."""
    source = CATALOG.read_text()

    def read_list(name):
        match = re.search(rf"var {name} = (\[.*?\n\])", source, re.S)
        return json.loads(match.group(1))

    return read_list("ROWS"), read_list("CATEGORIES"), read_list("COLLECTIONS")


# ---- Painting


def to_painter_path(text):
    """A Qt path from a path text such as "M 0 0 L 10 0 L 10 10 Z"."""
    path = QPainterPath()
    path.setFillRule(Qt.WindingFill)
    words = text.split(" ")
    i = 0
    while i < len(words):
        command = words[i]
        count = {"M": 2, "L": 2, "C": 6, "Z": 0}[command]
        numbers = [float(word) for word in words[i + 1 : i + 1 + count]]
        if command == "M":
            path.moveTo(*numbers)
        elif command == "L":
            path.lineTo(*numbers)
        elif command == "C":
            path.cubicTo(*numbers)
        else:
            path.closeSubpath()
        i += 1 + count
    return path


def fill_color(item, color_key):
    """What an item is filled with, or None. Only regions have an id; the others are ink."""
    if "id" in item:
        return QColor("white") if color_key is None else QColor(HEX[color_key[item["n"] - 1]])
    return QColor("black") if item.get("fill") else None


def paint(painter, drawing, color_key):
    """Paints regions and ink from back to front. Without a color key all regions are white."""
    for item in sorted(drawing["regions"] + drawing["inks"], key=lambda item: item["z"]):
        painter.save()
        path = to_painter_path(item["d"])
        if item.get("clip"):
            painter.setClipPath(to_painter_path(item["clip"]), Qt.IntersectClip)
        color = fill_color(item, color_key)
        if color:
            painter.fillPath(path, color)
        if item["w"]:
            pen = QPen(Qt.black, item["w"], Qt.SolidLine, Qt.RoundCap, Qt.RoundJoin)
            painter.strokePath(path, pen)
        painter.restore()


def picture(drawing_id, size, colored=False):
    """A drawing as an image of size x size pixels, blank or with all its colors."""
    drawing = art(drawing_id)
    image = QImage(size, size, QImage.Format_RGB32)
    image.fill(Qt.white)
    painter = QPainter(image)
    painter.setRenderHint(QPainter.Antialiasing)
    painter.scale(size / PAGE, size / PAGE)
    paint(painter, drawing, drawing["key"] if colored else None)
    painter.end()
    return image


# ---- Thumbnails


def to_16_grays(image):
    """The same picture in the 16 grays an e-ink panel shows, which makes a small file."""
    gray = image.convertToFormat(QImage.Format_Grayscale8)
    result = QImage(image.width(), image.height(), QImage.Format_Indexed8)
    result.setColorTable([QColor(level * 17, level * 17, level * 17).rgb() for level in range(16)])
    nearest_level = bytes((value + 8) // 17 for value in range(256))
    result.bits()[:] = bytes(gray.constBits()).translate(nearest_level)
    return result


def make_thumb(drawing_id):
    """Writes the thumbnail of a drawing. Returns False if the one there is up to date."""
    out = THUMBS / f"{drawing_id}.png"
    stamp_file = THUMBS / f"{drawing_id}.sha"
    made_from = (ART / f"{drawing_id}.ini").read_bytes() + pathlib.Path(__file__).read_bytes()
    stamp = hashlib.sha1(made_from).hexdigest()
    if out.exists() and stamp_file.exists() and stamp_file.read_text() == stamp:
        return False

    image = to_16_grays(picture(drawing_id, THUMB_SIZE))
    if not image.save(str(out), "PNG", 0):
        raise OSError(f"cannot write {out}")
    stamp_file.write_text(stamp)
    return True


def make_thumbs():
    rows, _, _ = catalog()
    ids = [row[0] for row in rows]
    THUMBS.mkdir(parents=True, exist_ok=True)
    for file in THUMBS.iterdir():
        if file.stem not in ids:  # of a drawing that is no longer in the library
            file.unlink()
    with ProcessPoolExecutor(WORKERS) as pool:
        made = sum(pool.map(make_thumb, ids, chunksize=4))
    print(f"thumbnails: {made} of {len(ids)} drawn")


# ---- Contact sheets


def select_drawings(names):
    """The ids of the named drawings or categories, and the caption of each drawing."""
    if DRAFT or not CATALOG.exists():
        captions = {}
        for drawing_id, title in json.loads((ART.parent / "titles.json").read_text()).items():
            if (ART / f"{drawing_id}.ini").exists():
                count = len(art(drawing_id)["regions"])
                captions[drawing_id] = f"{drawing_id}: {title}  ({count})"
        return names, captions

    rows, categories, _ = catalog()
    captions = {drawing_id: f"{title}  ({areas})" for drawing_id, title, _, areas, _ in rows}
    ids = []
    for name in names:
        for drawing_id, _, category, _, _ in rows:
            if name in (drawing_id, categories[category]["id"], "all"):
                ids.append(drawing_id)
    return ids or names, captions


def render_cell(job):
    """The pixels of one picture. A worker process can return bytes, but not a QImage."""
    drawing_id, size, colored = job
    image = picture(drawing_id, size, colored)  # the variable keeps it alive while it is read
    return bytes(image.constBits())


def sheet_palette():
    """256 colors for small files without a visible loss: each color of the app in shades towards
    black, and grays."""
    shades = set()
    for hex_color in HEX.values():
        color = QColor(hex_color)
        for k in range(4, 20):
            parts = (color.red() * k // 19, color.green() * k // 19, color.blue() * k // 19)
            shades.add(QColor(*parts).rgb())
    white = 0xFFFFFFFF
    grays = {QColor(value, value, value).rgb() for value in range(0, 256, 8)}
    return sorted(shades | grays | {white})[:255] + [white]


def sheet(out, size, columns, look, names):
    """Writes a contact sheet. look is "blank", "color", or "both" for the two side by side."""
    ids, captions = select_drawings(names)
    looks = {"blank": [False], "color": [True], "both": [False, True]}[look]
    jobs = [(drawing_id, size, colored) for drawing_id in ids for colored in looks]
    # Before QGuiApplication starts: worker processes forked after it can crash.
    with ProcessPoolExecutor(WORKERS) as pool:
        pictures = list(pool.map(render_cell, jobs))

    has_captions = size >= 150
    gap = 14 if has_captions else 6
    row_height = size + gap + (24 if has_captions else 0)
    row_count = -(-len(jobs) // columns)  # rounded up
    width = columns * (size + gap) + gap
    height = row_count * row_height + gap

    app = QGuiApplication(["render"])  # Qt needs one, kept in a variable, to draw text
    image = QImage(width, height, QImage.Format_RGB32)
    image.fill(Qt.white)
    painter = QPainter(image)
    font = painter.font()
    font.setPixelSize(17)
    painter.setFont(font)
    painter.setPen(QPen(Qt.black, 2))
    for k, pixels in enumerate(pictures):
        x = gap + k % columns * (size + gap)
        y = gap + k // columns * row_height
        painter.drawImage(x, y, QImage(pixels, size, size, QImage.Format_RGB32))
        painter.drawRect(x, y, size, size)
        if has_captions:
            drawing_id = jobs[k][0]
            caption = captions.get(drawing_id, drawing_id)
            painter.drawText(QRectF(x, y + size + 2, size, 22), Qt.AlignCenter, caption)
    painter.end()

    small = image.convertToFormat(QImage.Format_Indexed8, sheet_palette(), Qt.AvoidDither)
    if not small.save(out, "PNG", 0):
        raise OSError(f"cannot write {out}")


def main(arguments):
    if arguments == ["thumbs"]:
        make_thumbs()
    elif len(arguments) > 5 and arguments[0] == "sheet":
        _, out, size, columns, look, *names = arguments
        sheet(out, int(size), int(columns), look, names)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
