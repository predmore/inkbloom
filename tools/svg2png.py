import sys
from PySide6.QtGui import QGuiApplication, QImage, QPainter
from PySide6.QtSvg import QSvgRenderer
app = QGuiApplication(["x", "-platform", "offscreen"])
i = QImage(1600, 1600, QImage.Format_RGB32); p = QPainter(i); QSvgRenderer(sys.argv[1]).render(p); p.end(); i.save(sys.argv[2])
