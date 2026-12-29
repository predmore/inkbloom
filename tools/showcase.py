"""Puts the app's own screens (preview/*.png, from ./build.sh test) on a tablet for the README: docs/showcase/*.webp
  .deps/venv/bin/python tools/showcase.py
The tablet and the pen are drawn here from nothing but sizes in millimeters: an 11.8 inch screen, 3:4, in a plain body. No
photo, logo or artwork of reMarkable is used. The screens are not retouched, only laid on paper white instead of pure white."""
import os, pathlib
os.environ["QT_QPA_PLATFORM"] = "offscreen"
import numpy as np
from PySide6.QtCore import QPointF, QRectF, Qt
from PySide6.QtGui import QColor, QGuiApplication, QImage, QLinearGradient, QPainter, QPainterPath, QPen
from scipy.ndimage import gaussian_filter

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs/showcase"
SCREEN_W, SCREEN_H = 179.8, 239.7                       # 1620 x 2160 at 229 dots to the inch
EDGE, SIDE = 9.0, 13.0                                  # the bezel; SIDE is where the pen holds on
W, H, ROUND = EDGE + SCREEN_W + SIDE, 2 * EDGE + SCREEN_H, 6.5
PEN_W, PEN_H, PEN_Y = 8.0, 146.0, 34.0
PAPER = QColor("#faf8f3")


def gradient(a, b, *stops):
    g = QLinearGradient(QPointF(*a), QPointF(*b))
    for at, color in stops: g.setColorAt(at, QColor(color))
    return g


def rounded(x, y, w, h, r):
    p = QPainterPath(); p.addRoundedRect(QRectF(x, y, w, h), r, r); return p


def pen_shape():
    """Upright beside the tablet, the tip down."""
    x, y, w, tip = W + .5, PEN_Y, PEN_W, 15.0; end = y + PEN_H; mid = x + w / 2; p = QPainterPath(QPointF(x, end - tip))
    p.lineTo(x, y + 2.4); p.quadTo(x, y, x + 2.4, y); p.lineTo(x + w - 2.4, y); p.quadTo(x + w, y, x + w, y + 2.4); p.lineTo(x + w, end - tip)
    p.cubicTo(x + w, end - 8, mid + 1.5, end - 4, mid + 1.1, end - 2.2); p.lineTo(mid - 1.1, end - 2.2); p.cubicTo(mid - 1.5, end - 4, x, end - 8, x, end - tip); p.closeSubpath()
    return p


def tablet(q, screen, k, pen):
    """Draws at the origin; one unit is a millimeter, k pixels wide."""
    q.setPen(Qt.NoPen)
    if pen:
        x, end = W + .5, PEN_Y + PEN_H; mid = x + PEN_W / 2
        q.fillPath(rounded(mid - .7, end - 3.2, 1.4, 3.2, .7), QColor("#3a3733"))
        q.fillPath(pen_shape(), gradient((x, 0), (x + PEN_W, 0), (0, "#8d8881"), (.18, "#c9c4bc"), (.42, "#e9e5de"), (.72, "#c3beb6"), (1, "#87827b")))
        q.fillRect(QRectF(x, PEN_Y + 13, PEN_W, .5), QColor(60, 56, 52, 90))
    q.fillPath(rounded(0, 0, W, H, ROUND), gradient((0, 0), (W, H), (0, "#a39e96"), (.5, "#7b766f"), (1, "#5f5b55")))                    # the metal edge
    q.fillPath(rounded(.9, .9, W - 1.8, H - 1.8, ROUND - .9), gradient((0, 0), (W * .4, H), (0, "#4b4844"), (1, "#3d3a37")))              # the front
    at = QRectF(EDGE, EDGE, SCREEN_W, SCREEN_H)
    q.fillRect(at.adjusted(-.35, -.35, .35, .35), QColor("#24221f"))
    m = screen.scaled(round(SCREEN_W * k), round(SCREEN_H * k), Qt.IgnoreAspectRatio, Qt.SmoothTransformation); t = q.worldTransform()
    o = t.map(at.topLeft()); q.save(); q.resetTransform(); q.drawImage(round(o.x()), round(o.y()), m); q.restore()


def shadow(size, place, blur, down, dark):
    """A soft shadow of what `place` draws, as a picture of its own."""
    m = QImage(*size, QImage.Format_ARGB32_Premultiplied); m.fill(Qt.transparent); q = QPainter(m); q.setRenderHint(QPainter.Antialiasing); q.translate(0, down); place(q); q.end()
    a = np.frombuffer(m.constBits(), np.uint8).reshape(size[1], size[0], 4)[..., 3].astype(np.float32)
    a = np.round(gaussian_filter(a, blur) * dark).astype(np.uint8); out = np.zeros((*a.shape, 4), np.uint8); out[..., 3] = a
    return QImage(out.tobytes(), *size, QImage.Format_ARGB32_Premultiplied).copy()


def load(name):
    m = QImage(str(ROOT / "preview" / f"{name}.png")).convertToFormat(QImage.Format_RGB32); assert not m.isNull(), name
    q = QPainter(m); q.setCompositionMode(QPainter.CompositionMode_Multiply); q.fillRect(m.rect(), PAPER); q.end(); return m


def scene(out, size, *tablets):
    """tablets: (screen, x, y, pixels in a millimeter, with a pen), from the back to the front."""
    m = QImage(*size, QImage.Format_ARGB32_Premultiplied); m.fill(Qt.transparent); q = QPainter(m); q.setRenderHints(QPainter.Antialiasing | QPainter.SmoothPixmapTransform)
    for name, x, y, k, pen in tablets:
        def body(p):
            p.translate(x, y); p.scale(k, k); p.fillPath(rounded(0, 0, W, H, ROUND), Qt.black)
            if pen: p.fillPath(pen_shape(), Qt.black)
        q.drawImage(0, 0, shadow(size, body, 5.5 * k, 4 * k, .30)); q.drawImage(0, 0, shadow(size, body, 1.1 * k, .8 * k, .28))
        q.save(); q.translate(x, y); q.scale(k, k); tablet(q, load(name), k, pen); q.restore()
    q.end(); OUT.mkdir(parents=True, exist_ok=True); f = OUT / f"{out}.webp"
    assert m.save(str(f), "WEBP", 100)                  # 100: without loss, and smaller than a PNG
    print(f"{f.relative_to(ROOT)}  {size[0]} x {size[1]}  {f.stat().st_size // 1024} KB")


if __name__ == "__main__":
    app = QGuiApplication(["x"])
    back, front = 3.7, 4.75
    scene("hero", (1800, 1340), ("owl-free", 46, 165, back, False), ("koi-numbers", 1722 - W * back, 165, back, True), ("lighthouse-free", 884 - W * front / 2, 38, front, False))
    for name, screen in (("library", "library"), ("category", "drawings"), ("numbers", "koi-numbers"), ("people", "people")):
        k = 4.2; scene(name, (960, 1200), (screen, 480 - W * k / 2, 42, k, False))
