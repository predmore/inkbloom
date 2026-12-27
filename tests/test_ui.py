"""Drives the packaged app offscreen: loads dist/inkbloom/resources.rcc under a random prefix, as AppLoad does,
taps with mouse and touch events, looks at pixels, and restarts in a new process to check the autosaves.
Run through ./build.sh test."""
import json, os, pathlib, re, subprocess, sys, tempfile, unittest
os.environ["QT_QPA_PLATFORM"] = "offscreen"
os.environ["QT_QUICK_BACKEND"] = "software"
os.environ["NUMPY_MADVISE_HUGEPAGE"] = "0"  # numpy asks for huge pages, which can stall for minutes in a container
from PySide6.QtCore import QObject, QPoint, QPointF, QResource, QSettings, Qt, QUrl, qInstallMessageHandler
from PySide6.QtGui import QGuiApplication, QImage
from PySide6.QtQuick import QQuickItem, QQuickView
from PySide6.QtTest import QTest

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT / "dist/inkbloom"
ART = {a["id"]: a for a in json.loads((ROOT / "ui/Art.js").read_text().split("DRAWINGS = ", 1)[1])}
IDS = list(ART)
HEX = {"red": "#ff0000", "orange": "#ff7600", "sky": "#009aff", "yellow": "#ffff00", "blue": "#0057ff"}
warnings = []
qInstallMessageHandler(lambda kind, ctx, text: warnings.append(text) if "propagateSizeHints" not in text else None)
app = QGuiApplication.instance() or QGuiApplication(sys.argv[:1])


class App:
    """One run of the app with its own save file."""
    serial = 0

    def __init__(self, save, w=1620, h=2160):
        App.serial += 1
        self.prefix = f"/TEST{App.serial}"
        assert QResource.registerResource(str(APP / "resources.rcc"), self.prefix)
        self.view = QQuickView()
        self.view.setResizeMode(QQuickView.SizeRootObjectToView)
        self.view.setInitialProperties({"saveFile": QUrl.fromLocalFile(str(save))})
        entry = json.loads((APP / "manifest.json").read_text())["entry"]
        self.view.resize(w, h)
        self.view.setSource(QUrl("qrc:" + self.prefix + entry))
        self.root = self.view.rootObject()
        assert self.root, warnings
        self.view.show()
        QTest.qWaitForWindowExposed(self.view)
        self.settle()

    def settle(self): QTest.qWait(60)

    def close(self):
        self.root.unloading()
        self.view.close()
        self.view.deleteLater()
        self.settle()
        QResource.unregisterResource(str(APP / "resources.rcc"), self.prefix)

    def items(self, item=None):
        item = item or self.root
        for c in item.childItems():
            if c.isVisible():
                yield c
                yield from self.items(c)

    def find(self, name):
        for i in self.items():
            if i.objectName() == name: return i
        raise AssertionError("not on screen: " + name)

    def has(self, name): return any(i.objectName() == name for i in self.items())

    def tap(self, x, y): QTest.mouseClick(self.view, Qt.LeftButton, Qt.NoModifier, QPoint(round(x), round(y))); self.settle()

    def press(self, name):
        i = self.find(name)
        c = i.mapToScene(QPointF(i.width() / 2, i.height() / 2))
        self.tap(c.x(), c.y())

    def open(self, drawing, mode):
        """From any gallery page, with the large page buttons."""
        want = IDS.index(drawing) // 4
        for _ in range(6):
            at = self.find("gallery-page").property("page")
            if at != want: self.press("next" if at < want else "prev")
        assert self.find("gallery-page").property("page") == want, "the page buttons do not reach the page"
        self.press(f"open-{drawing}-{mode}")

    def spot(self, drawing, region):
        p = self.find("picture")
        x, y, _ = next(r for r in ART[drawing]["regions"] if r["id"] == region)["labels"][0]
        k = p.width() / 1500
        return p.mapToScene(QPointF(x * k, y * k))

    def paint(self, drawing, region): s = self.spot(drawing, region); self.tap(s.x(), s.y())

    def pixel(self, drawing, region, dx=22):
        s = self.spot(drawing, region)  # beside the number, which sits on the spot itself
        k = self.find("picture").width() / 1500
        return self.view.grabWindow().pixelColor(round(s.x() + dx * k), round(s.y() + 12 * k)).name()

    def status(self): return self.find("status").property("text")
    def shot(self, name):
        (ROOT / "preview").mkdir(exist_ok=True)
        assert self.view.grabWindow().save(str(ROOT / "preview" / name))


class UiTest(unittest.TestCase):
    def setUp(self):
        warnings.clear()
        self.dir = tempfile.TemporaryDirectory(dir=ROOT / "build")
        self.save = pathlib.Path(self.dir.name) / "new folder" / "inkbloom.ini"
        self.apps = []

    def tearDown(self):
        for a in self.apps: a.close()
        self.dir.cleanup()
        self.assertEqual(warnings, [])

    def start(self, *a):
        self.apps.append(App(self.save, *a)); return self.apps[-1]

    def restart(self):
        self.apps.pop().close(); return self.start()

    def test_free_fill_recolor_erase_undo_redo(self):
        a = self.start(); a.press("open-lighthouse-free")
        self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff")
        a.press("swatch-red"); a.paint("lighthouse", "sun"); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])
        self.assertEqual(a.pixel("lighthouse", "sky"), "#ffffff")
        a.press("swatch-sky"); a.paint("lighthouse", "sun"); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["sky"])
        a.press("undo"); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])
        a.press("undo"); self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff")
        self.assertFalse(a.find("undo").isEnabled())
        a.press("redo"); a.press("redo"); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["sky"])
        self.assertFalse(a.find("redo").isEnabled())
        a.press("eraser"); a.paint("lighthouse", "sun"); self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff")

    def test_numbers_reject_wrong_accept_right(self):
        a = self.start(); a.press("open-lighthouse-numbers")
        a.press("swatch-red"); a.paint("lighthouse", "sun")
        self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff")
        self.assertIn("2", a.status()); self.assertIn("Yellow", a.status())
        self.assertFalse(a.find("undo").isEnabled())
        a.press("swatch-yellow"); a.paint("lighthouse", "sun")
        self.assertEqual(a.pixel("lighthouse", "sun"), HEX["yellow"])

    def test_numbers_can_be_finished(self):
        a = self.start(); a.press("open-fox-numbers"); art = ART["fox"]
        for n, color in enumerate(art["key"], 1):
            a.press("swatch-" + color)
            for r in art["regions"]:
                if r["n"] == n: a.paint("fox", r["id"])
        self.assertIn("Finished", a.status())
        def frame(): return a.view.grabWindow().pixelColor(800, 900).name()
        self.assertEqual(frame(), '#000000')
        QTest.qWait(360)
        self.assertEqual(frame(), '#ffffff')
        QTest.qWait(550)
        self.assertNotEqual(frame(), '#ffffff')
        a.press('undo'); self.assertNotEqual(frame(), '#000000')
        a.press('redo'); self.assertEqual(frame(), '#000000')
        QTest.qWait(900)
        a.press("gallery"); self.assertIn("Finished", a.find("open-fox-numbers").property("note"))

    def test_autosave_by_drawing_and_mode_across_restart(self):
        a = self.start()
        a.press("open-koi-free"); a.press("swatch-red"); a.paint("koi", "water"); a.press("gallery")
        a.press("open-koi-numbers"); self.assertEqual(a.pixel("koi", "water"), "#ffffff")
        a.press("swatch-blue"); a.paint("koi", "ripple-1"); a.press("gallery")
        a.press("open-mandala-free"); self.assertEqual(a.pixel("mandala", "ground"), "#ffffff")
        a = self.restart()
        a.press("open-koi-free")
        self.assertEqual(a.pixel("koi", "water"), HEX["red"]); self.assertEqual(a.pixel("koi", "ripple-1"), "#ffffff")
        a.press("undo"); self.assertEqual(a.pixel("koi", "water"), "#ffffff")
        a.press("gallery"); a.press("open-koi-numbers"); self.assertEqual(a.pixel("koi", "ripple-1"), HEX["blue"])

    def test_a_tap_is_on_disk_at_once(self):
        """The process is killed right after the tap: no clean shutdown, no unloading()."""
        code = f"""
import os, signal, sys
sys.path.insert(0, {str(ROOT / 'tests')!r})
import test_ui as t, pathlib
a = t.App(pathlib.Path({str(self.save)!r}))
a.press("open-lighthouse-free"); a.press("swatch-orange"); a.paint("lighthouse", "sky")
os.kill(os.getpid(), signal.SIGKILL)"""
        self.assertEqual(subprocess.run([sys.executable, "-c", code]).returncode, -9)
        a = self.start(); a.press("open-lighthouse-free")
        self.assertEqual(a.pixel("lighthouse", "sky"), HEX["orange"])

    def test_start_over_can_be_undone_and_keeps_the_other_mode(self):
        a = self.start()
        a.press("open-koi-numbers"); a.press("swatch-blue"); a.paint("koi", "ripple-1"); a.press("gallery")
        a.press("open-koi-free"); a.press("swatch-red"); a.paint("koi", "water"); a.press("clear")
        self.assertEqual(a.pixel("koi", "water"), "#ffffff")
        a.press("undo"); self.assertEqual(a.pixel("koi", "water"), HEX["red"])
        a.press("clear"); a.press("gallery"); a.press("open-koi-numbers")
        self.assertEqual(a.pixel("koi", "ripple-1"), HEX["blue"])

    def test_damaged_save_opens_blank(self):
        self.save.parent.mkdir()
        s = QSettings(str(self.save), QSettings.IniFormat); s.setValue("save/koi-free", '{"v":1,"fills":'); s.sync(); del s
        a = self.start(); a.press("open-koi-free"); self.assertEqual(a.pixel("koi", "water"), "#ffffff")
        a.press("swatch-red"); a.paint("koi", "water"); self.assertEqual(a.pixel("koi", "water"), HEX["red"])

    def test_finger_touch_works_and_a_swipe_does_not_paint(self):
        a = self.start(); a.press("open-lighthouse-free"); a.press("swatch-red")
        dev = QTest.createTouchDevice()
        def at(r): return a.spot("lighthouse", r).toPoint()
        p, q = at("sun"), at("sky")
        QTest.touchEvent(a.view, dev).press(0, p, a.view).commit(); QTest.touchEvent(a.view, dev).move(0, q, a.view).commit()
        QTest.touchEvent(a.view, dev).release(0, q, a.view).commit(); a.settle()
        self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff"); self.assertEqual(a.pixel("lighthouse", "sky"), "#ffffff")
        QTest.touchEvent(a.view, dev).press(0, p, a.view).commit(); QTest.touchEvent(a.view, dev).release(0, p, a.view).commit(); a.settle()
        self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])

    def test_buttons_are_finger_sized_apart_and_on_screen(self):
        a = self.start()
        def check():
            boxes = []
            for i in a.items():
                if i.property("finger"):
                    b = i.mapRectToScene(i.boundingRect()); boxes.append((i.objectName(), b))
                    self.assertGreaterEqual(min(b.width(), b.height()), 100, i.objectName())  # 100 px = 11 mm
                    self.assertTrue(a.view.geometry().size().width() >= b.right() and b.left() >= 0 and b.top() >= 0 and b.bottom() <= 2160, i.objectName())
                if i.property("truncated"): self.fail("cut text: " + i.property("text"))
            for k, (n, b) in enumerate(boxes):
                for m, c in boxes[:k]: self.assertFalse(b.intersects(c), n + " over " + m)
            return len(boxes)
        self.assertEqual(check(), 11)
        a.press("open-koi-free"); self.assertEqual(check(), 17)
        a.press("gallery"); a.press("open-koi-numbers"); self.assertEqual(check(), 14)

    def test_close_and_idle(self):
        a = self.start(); fired = []
        a.root.close.connect(lambda: fired.append(1)); a.press("close"); self.assertEqual(fired, [1])
        a.press("open-mandala-numbers"); QTest.qWait(300)
        frames = []; a.view.afterRendering.connect(lambda: frames.append(1), Qt.DirectConnection)
        QTest.qWait(1500); self.assertEqual(frames, [], "the screen is drawn again while nothing happens")
        src = "".join(p.read_text() for p in (ROOT / "ui").glob("*.qml"))
        self.assertEqual(src.count("Timer {"), 2)
        self.assertNotRegex(src, r"(?:repeat|running)\s*:\s*true")
        for word in ("Animation", "Behavior", "Transition", "AnimatedImage"): self.assertNotIn(word, src)

    def test_other_window_sizes_still_map_taps(self):
        for w, h in ((954, 1696), (700, 700), (2160, 1620)):
            a = self.start(w, h); a.press("open-mandala-free"); a.press("swatch-blue"); a.paint("mandala", "petal-3")
            self.assertEqual(a.pixel("mandala", "petal-3"), HEX["blue"], (w, h))
            a.press("undo"); self.apps.pop().close()

    def test_pages_turn_and_come_back(self):
        a = self.start(); seen = []
        self.assertFalse(a.find("prev").isEnabled())
        for n in range(6):
            self.assertEqual(a.find("page-text").property("text"), f"Page {n + 1} of 6")
            here = [i.objectName()[5:-5] for i in a.items() if i.objectName().startswith("open-") and i.objectName().endswith("-free")]
            self.assertEqual(here, IDS[n * 4:n * 4 + 4]); seen += here
            for b in ("prev", "next"): self.assertGreaterEqual(min(a.find(b).width() / 2, a.find(b).height()), 130)
            if n < 5: a.press("next")
        self.assertEqual(seen, IDS); self.assertFalse(a.find("next").isEnabled())
        a.press("next"); self.assertEqual(a.find("page-text").property("text"), "Page 6 of 6")
        a.press("prev"); a.press("prev")
        a.press(f"open-{IDS[13]}-numbers"); a.press("gallery")
        self.assertEqual(a.find("page-text").property("text"), "Page 4 of 6")
        a = self.restart(); self.assertEqual(a.find("page-text").property("text"), "Page 4 of 6")

    def test_bad_saved_page_opens_a_real_page(self):
        self.save.parent.mkdir()
        for value in ("99", "-3", "x", "1.5"):
            s = QSettings(str(self.save), QSettings.IniFormat); s.setValue("gallery/page", value); s.sync(); del s
            a = self.start(); self.assertRegex(a.find("page-text").property("text"), "^Page [1-6] of 6$"); self.apps.pop().close()

    def test_old_save_keeps_its_progress(self):
        """A file as 1.0.1 wrote it."""
        old = json.loads((ROOT / "tests/regions-1.0.1.json").read_text())
        self.save.parent.mkdir()
        s = QSettings(str(self.save), QSettings.IniFormat)
        for d, fills in old.items():
            s.setValue(f"save/{d}-numbers", json.dumps({"v": 2, "fills": fills, "undo": [], "redo": []})); s.setValue("last/" + d, "numbers")
        s.sync(); del s
        a = self.start()
        for d in old: self.assertEqual(a.find(f"open-{d}-numbers").property("note"), "Finished")
        a.press("open-lighthouse-numbers"); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["yellow"])

    def shapes(self, d):
        """Looks at the blank line-art as drawn, finds every white shape enclosed by black, and taps through all areas."""
        import numpy as np
        from scipy import ndimage
        def grab(a):
            p = a.find("picture"); o = p.mapToScene(QPointF(0, 0)); w = int(p.width())
            i = a.view.grabWindow().convertToFormat(QImage.Format_RGB32)
            return np.frombuffer(bytes(i.constBits()), np.uint8).reshape(i.height(), i.bytesPerLine() // 4, 4)[int(o.y()):int(o.y()) + w, int(o.x()):int(o.x()) + w, 2::-1].astype(int)
        art = ART[d]; a = self.start(); a.settle = lambda: QTest.qWait(1)
        a.open(d, "free"); QTest.qWait(60)
        blank = grab(a); self.assertTrue((abs(blank.max(2) - blank.min(2)) == 0).all(), "not blank")
        white, n = ndimage.label(blank.min(2) > 128)
        size = ndimage.maximum(ndimage.distance_transform_edt(np.pad(blank.min(2) > 128, 1))[1:-1, 1:-1], white, range(1, n + 1))
        shapes = {i + 1 for i in range(n) if size[i] > 4}      # what is narrower than 1 mm is a gap in a line, not a shape
        owner = {}
        for r in art["regions"]:
            x, y, _ = r["labels"][0]; i = int(white[int(y), int(x)])
            self.assertIn(i, shapes, r["id"]); self.assertNotIn(i, owner, f"{r['id']} and {owner.get(i)} are one shape"); owner[i] = r["id"]
        lost = [tuple(int(v) for v in np.argwhere(white == i)[0][::-1]) for i in shapes - set(owner)]
        self.assertEqual(lost, [], "enclosed shapes with no area of their own (x, y)")
        # By numbers, with real taps: each tap colors its own shape and nothing else.
        a.press("gallery"); a.open(d, "numbers"); QTest.qWait(60)
        work = lambda: json.loads(QSettings(str(self.save), QSettings.IniFormat).value(f"save/{d}-numbers") or '{"fills":{}}')["fills"]
        done = 0
        for n, c in enumerate(art["key"], 1):
            a.press("swatch-" + c)
            for r in art["regions"]:
                if r["n"] == n: a.paint(d, r["id"]); done += 1
            self.assertIn("Finished" if done == len(art["regions"]) else "all done", a.status())
        QTest.qWait(950)
        full = grab(a); where = ndimage.find_objects(white)
        for i, rid in owner.items():
            r = next(r for r in art["regions"] if r["id"] == rid); want = COLORS[art["key"][r["n"] - 1]]
            box = where[i - 1]; inside = white[box] == i
            if size[i - 1] > 6: inside = ndimage.binary_erosion(np.pad(inside, 1))[1:-1, 1:-1]
            px = full[box][inside]; right = (abs(px - want).max(1) < 60).mean()
            self.assertGreater(right, .97, f"{rid}: only {right:.0%} of its shape has its color")
        a.press("gallery"); self.assertEqual(a.find(f"open-{d}-numbers").property("note"), "Finished")

    def shot(self, name):
        """Pictures for the README, from prepared saves; every tap is tested above."""
        self.save.parent.mkdir()
        s = QSettings(str(self.save), QSettings.IniFormat)
        for d, mode, part in SHOTS:
            rs = sorted(ART[d]["regions"], key=lambda r: r["n"]); fills = {r["id"]: ART[d]["key"][r["n"] - 1] for r in rs[:round(len(rs) * part)]}
            s.setValue(f"save/{d}-{mode}", json.dumps({"v": 3, "fills": fills, "undo": [[[k, "", c]] for k, c in fills.items()][-9:], "redo": []})); s.setValue("last/" + d, mode)
        s.setValue("gallery/page", "1" if name == "gallery-wildlife" else "0"); s.sync(); del s
        a = self.start()
        if not name.startswith("gallery"): a.open(*name.rsplit("-", 1))
        QTest.qWait(200); a.shot(name + ".png")


COLORS = {c: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for c, h in re.findall(r'id: "(\w+)",.*?hex: "(#\w+)"', (ROOT / "ui/Logic.js").read_text())}
SHOTS = (("lighthouse", "free", 1), ("fox", "free", 1), ("koi", "numbers", .6), ("mandala", "numbers", .45), ("owl", "free", 1), ("turtle", "numbers", .55), ("elephant", "free", 1), ("peacock", "numbers", .7))
for _n in ["gallery", "gallery-wildlife"] + [f"{d}-{m}" for d, m, _ in SHOTS[:6]]:
    setattr(UiTest, "test_shot_" + _n.replace("-", "_"), lambda self, n=_n: self.shot(n))
for _d in IDS:  # one test for each drawing, so they can run side by side
    setattr(UiTest, "test_shapes_" + _d.replace("-", "_"), lambda self, d=_d: self.shapes(d))

if __name__ == "__main__": unittest.main(verbosity=2)