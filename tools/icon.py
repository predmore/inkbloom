"""Draws icon.png (512 x 512, black on white): a flower with one filled petal. python tools/icon.py"""
import pathlib
from PySide6.QtCore import QPointF, QRectF, Qt
from PySide6.QtGui import QColor, QGuiApplication, QImage, QPainter, QPen
app = QGuiApplication(["x", "-platform", "offscreen"])
i = QImage(512, 512, QImage.Format_RGB32); i.fill(Qt.white)
p = QPainter(i); p.setRenderHint(QPainter.Antialiasing); p.translate(256, 256)
p.setPen(QPen(Qt.black, 20))
for k in range(6):
    p.save(); p.rotate(60 * k); p.setBrush(QColor("#d9534a" if k in (0, 2, 4) else "white")); p.drawEllipse(QRectF(-66, -226, 132, 190)); p.restore()
p.setBrush(QColor("#f7e851")); p.drawEllipse(QPointF(0, 0), 62, 62); p.end()
i.save(str(pathlib.Path(__file__).resolve().parent.parent / "icon.png"))
