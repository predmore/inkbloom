"""Drives the packaged app offscreen: loads dist/inkbloom/resources.rcc under a random prefix, as AppLoad does,
taps with mouse and touch events, looks at pixels, and restarts in a new process to check the autosaves.
Run through ./build.sh test.   python tests/test_ui.py list   names the tests;   python tests/test_ui.py drawings 2/8
looks at every eighth drawing: each white shape of the line art is one area, and it can be finished by numbers."""
import ctypes, json, os, pathlib, re, subprocess, sys, tempfile, time, unittest
os.environ["QT_QPA_PLATFORM"] = "offscreen"
os.environ["QT_QUICK_BACKEND"] = "software"
os.environ["QML_DISABLE_DISK_CACHE"] = "1"  # or Qt keeps the compiled files of every start in ~/.cache, and waits for the disk
os.environ["NUMPY_MADVISE_HUGEPAGE"] = "0"  # numpy asks for huge pages, which can stall for minutes in a container
from PySide6.QtCore import Q_ARG, QMetaObject, QObject, QPoint, QPointF, QResource, QSettings, Qt, QUrl, qInstallMessageHandler
from PySide6.QtGui import QFontDatabase, QGuiApplication, QImage, QInputDevice, QPointingDevice
import PySide6, shiboken6
from PySide6.QtQml import QQmlComponent
from PySide6.QtQuick import QQuickItem, QQuickView
from PySide6.QtTest import QTest

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT / "dist/inkbloom"
CATALOG = {n: json.loads(re.search(rf"var {n} = (\[.*?\n\])", (ROOT / "ui/Catalog.js").read_text(), re.S).group(1)) for n in ("ROWS", "CATEGORIES", "COLLECTIONS")}
IDS = [r[0] for r in CATALOG["ROWS"]]; AREAS = {r[0]: r[3] for r in CATALOG["ROWS"]}; LEVEL = {r[0]: r[4] for r in CATALOG["ROWS"]}
CATEGORY = {r[0]: r[2] for r in CATALOG["ROWS"]}


class Drawings(dict):
    """The finished drawings, read when they are asked for."""
    def __missing__(self, d):
        a = json.loads(json.loads((ROOT / f"build/art/{d}.ini").read_text().split("\nt=", 1)[1])); own = [r["d"] for r in a["regions"]]
        for r in a["regions"] + a["inks"]:      # as unpack in ui/Geo.js
            if not isinstance(r["d"], str): r["d"] = " ".join(own[p] if isinstance(p, int) else p for p in r["d"])
        self[d] = a; return a


ART = Drawings()
HEX = {"red": "#ff0000", "orange": "#ff7600", "sky": "#009aff", "yellow": "#ffff00", "blue": "#0057ff"}
warnings = []
qInstallMessageHandler(lambda kind, ctx, text: warnings.append(text) if "propagateSizeHints" not in text else None)
app = QGuiApplication.instance() or QGuiApplication(sys.argv[:1])


# The pen, sent in where Qt's own plugins for a digitizer send it (evdevtablet, xcb), so that Qt decides what the app gets to
# see: a tablet event first and, as nothing takes that, a mouse event that belongs to the stylus. A platform must ask for this
# second step; "offscreen" does not. Another platform may send a plain mouse instead, as tap() does. Not in PySide's API.
_gui = ctypes.CDLL(str(pathlib.Path(PySide6.__file__).parent / "Qt/lib/libQt6Gui.so.6"))
_tablet = getattr(_gui, "_ZN22QWindowSystemInterface17handleTabletEventEP7QWindowPK15QPointingDeviceRK7QPointFS7_6QFlagsIN2Qt11MouseButtonEEdiiddiS8_INS9_16KeyboardModifierEE")
_xy = ctypes.c_double * 2
getattr(_gui, "_ZN29QWindowSystemInterfacePrivate11TabletEvent27setPlatformSynthesizesMouseEb")(ctypes.c_bool(False))
_tablet.restype = ctypes.c_bool
_tablet.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.POINTER(_xy), ctypes.POINTER(_xy), ctypes.c_int, ctypes.c_double, ctypes.c_int, ctypes.c_int, ctypes.c_double, ctypes.c_double, ctypes.c_int, ctypes.c_int]
STYLUS = QPointingDevice("pen", 77, QInputDevice.DeviceType.Stylus, QPointingDevice.PointerType.Pen, QInputDevice.Capability.Position | QInputDevice.Capability.Pressure, 1, 1)
FINGERS = QTest.createTouchDevice()


class App:
    """One run of the app with its own save file."""
    serial = 0

    def __init__(self, save, w=1620, h=2160, wait=True):
        App.serial += 1
        self.prefix = f"/TEST{App.serial}"
        assert QResource.registerResource(str(APP / "resources.rcc"), self.prefix)
        self.view = QQuickView()
        self.view.setResizeMode(QQuickView.SizeRootObjectToView)
        self.view.setInitialProperties({"saveFile": QUrl.fromLocalFile(str(save)), "screenArea": 1620 * 2160})
        entry = json.loads((APP / "manifest.json").read_text())["entry"]
        self.view.resize(w, h)
        self.view.setSource(QUrl("qrc:" + self.prefix + entry))
        self.root = self.view.rootObject()
        assert self.root, warnings
        if not wait: return self.view.show()
        self.view.show()
        QTest.qWaitForWindowExposed(self.view)
        self.settle()

    def settle(self):
        """Time to answer, then until every picture hangs and, after the start, nothing is left to do."""
        QTest.qWait(60); end = time.time() + 20
        while not (self.root.property("complete") and self.root.property("settled")):
            assert time.time() < end, "the start does not end"; QTest.qWait(5)

    def close(self):
        self.root.unloading()
        self.view.close()
        self.view.deleteLater()
        QTest.qWait(60)
        QResource.unregisterResource(str(APP / "resources.rcc"), self.prefix)

    def items(self, item=None):
        item = item or self.root
        for c in item.childItems():
            if c.isVisible() and c.opacity():
                yield c
                yield from self.items(c)

    def find(self, name):
        for i in self.items():
            if i.objectName() == name: return i
        raise AssertionError("not on screen: " + name)

    def has(self, name): return any(i.objectName() == name for i in self.items())

    def tap(self, x, y): QTest.mouseClick(self.view, Qt.LeftButton, Qt.NoModifier, QPoint(round(x), round(y))); self.settle()

    def middle(self, name): i = self.find(name); return i.mapToScene(QPointF(i.width() / 2, i.height() / 2))
    def press(self, name): c = self.middle(name); self.tap(c.x(), c.y())

    def pen(self, at, down):
        """The pen touches down or lifts at a point of the window."""
        g = self.view.mapToGlobal(at)
        _tablet(shiboken6.getCppPointer(self.view)[0], shiboken6.getCppPointer(STYLUS)[0], _xy(at.x(), at.y()), _xy(g.x(), g.y()), int(down), .5 * down, 0, 0, 0, 0, 0, 0); self.settle()
    def pen_tap(self, at): self.pen(at, True); self.pen(at, False)

    def fingers(self, **points):
        """One touch event: fingers(press={0: point}, move={}, release={}, stay=[1])."""
        e = QTest.touchEvent(self.view, FINGERS)
        for what in ("press", "move", "release"): [getattr(e, what)(i, q.toPoint(), self.view) for i, q in points.get(what, {}).items()]
        for i in points.get("stay", ()): e.stationary(i)
        e.commit(); self.settle()
    def finger_tap(self, at): self.fingers(press={0: at}); self.fingers(release={0: at})

    def home(self):
        for _ in range(5):
            if self.has("back"): self.press("back")
        self.find("home")

    def category(self, n):
        self.home()
        while not self.has(f"category-{n}"): self.press("next")
        self.press(f"category-{n}")

    def page(self):
        """The drawings on this page."""
        return [i.objectName()[4:] for i in self.items() if i.objectName().startswith("art-")]

    def reach(self, drawing):
        """From any screen to the page that shows the drawing, by taps only."""
        self.category(CATEGORY[drawing])
        while drawing not in self.page(): self.press("next")

    def mode(self, mode):
        if self.has("mode-" + mode) and self.find("mode").property("text") != {"free": "Free color", "numbers": "By numbers"}[mode]: self.press("mode-" + mode)

    def open(self, drawing, mode):
        """From any screen: home, the category, its page, the drawing, the mode."""
        self.reach(drawing); self.press("art-" + drawing); self.mode(mode)

    def jump(self, drawing, mode):
        """The same without the way there, for tests of one drawing after the other."""
        QMetaObject.invokeMethod(self.root, "openDrawing", Q_ARG("QVariant", drawing)); self.settle(); self.mode(mode)

    def note(self, drawing): return self.find("note-" + drawing).property("text")
    def start_over(self): self.press("clear"); self.press("confirm-clear")
    def person(self): return self.find("person").property("text")
    def type(self, text):
        for c in text: self.press("key-space" if c == " " else "key-" + c.upper())
    def add(self, name): self.home(); self.press("person"); self.press("add"); self.type(name); self.press("save")
    def switch(self, id): self.home(); self.press("person"); self.press("person-" + id)

    def hits(self):
        """Every area that answers a finger, as [(name, rectangle in the window)]."""
        return [(i.parentItem().objectName(), i.mapRectToScene(i.boundingRect())) for i in self.items() if i.objectName() == "hit"]

    def percent(self, n):
        """What a category says of its progress; nothing at all while there is none."""
        return self.find(f"percent-{n}").property("text") if self.has(f"percent-{n}") else "0%"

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


class Host:
    """The app inside a window that stays, as in AppLoad: one engine for every start."""
    QML = b"""import QtQuick
Rectangle { id: h; property alias app: l.item; property bool on: true; property bool flat: false; color: "gray"
    function open(url, save) { l.setSource(url, { saveFile: save, screenArea: 1620 * 2160 }) }
    function shut() { if (l.item) l.item.unloading(); l.source = "" }
    Item { visible: h.on; width: h.width; height: h.on || !h.flat ? h.height : 0; Loader { id: l; anchors.fill: parent } } }"""
    def __init__(self, save):
        self.save, self.prefix, here = QUrl.fromLocalFile(str(save)).toString(), "", QUrl("file:///host.qml"); self.view = QQuickView(); self.view.setResizeMode(QQuickView.SizeRootObjectToView); self.view.resize(1620, 2160)
        self.kept = c = QQmlComponent(self.view.engine()); c.setData(self.QML, here); self.root = c.create(); self.view.setContent(here, c, self.root); self.view.show(); QTest.qWaitForWindowExposed(self.view)
    def open(self, prefix):
        self.prefix = prefix; assert QResource.registerResource(str(APP / "resources.rcc"), prefix)
        QMetaObject.invokeMethod(self.root, "open", Q_ARG("QVariant", f"qrc:{prefix}/ui/main.qml"), Q_ARG("QVariant", self.save)); return self.root.property("app")
    def shut(self): QMetaObject.invokeMethod(self.root, "shut"); QResource.unregisterResource(str(APP / "resources.rcc"), self.prefix)
    def wait(self, ms):
        """Not longer than that, unlike qWait."""
        end = time.perf_counter() + ms / 1000
        while time.perf_counter() < end: app.processEvents()
    def starts(self, a, limit=5):
        end = time.time() + limit
        while time.time() < end and not (a.property("complete") and a.property("settled")): QTest.qWait(3)
        return bool(a.property("complete") and a.property("settled"))
    def close(self): self.view.close(); self.view.deleteLater(); QTest.qWait(60)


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

    def file(self, who, what): return self.save.parent / "artists" / who / (what + ".ini")
    def stored(self, who, drawing, mode):
        """What is on disk of one drawing: {area: color}."""
        f = self.file(who, drawing)
        return json.loads(QSettings(str(f), QSettings.IniFormat).value(mode) or '{"fills":{}}')["fills"] if f.exists() else {}
    def index(self, who): return json.loads(QSettings(str(self.file(who, "index")), QSettings.IniFormat).value("state"))
    def fills(self, d, k):
        """The first k areas (-1: all, -2: all but one) in the colors of the key."""
        rs = ART[d]["regions"]; return {r["id"]: ART[d]["key"][r["n"] - 1] for r in rs[:k if k >= 0 else len(rs) + k + 1]}
    def seed(self, saves, last=()):
        """The first person's files as the app writes them: {(drawing, mode): areas colored}; `last` were colored by numbers last."""
        counts = {}
        for (d, mode), k in saves.items():
            f = self.fills(d, k); at = self.file("p1", d); at.parent.mkdir(parents=True, exist_ok=True); s = QSettings(str(at), QSettings.IniFormat)
            s.setValue(mode, json.dumps({"v": 3, "fills": f, "undo": [[[r, "", c]] for r, c in f.items()][-5:], "redo": []})); s.setValue(mode + "-count", len(f)); s.sync(); del s
            counts.setdefault(d, [0, 0])[mode == "numbers"] = len(f)
        s = QSettings(str(self.file("p1", "index")), QSettings.IniFormat); s.setValue("owner", "p1")
        s.setValue("state", json.dumps({"v": 1, "counts": counts, "numbers": {d: 1 for d in last}, "favorites": [], "recent": list(counts)[:24]})); s.sync(); del s

    # ---- coloring
    def test_free_fill_recolor_erase_undo_redo(self):
        a = self.start(); a.open("lighthouse", "free")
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
        a = self.start(); a.open("lighthouse", "numbers")
        a.press("swatch-red"); a.paint("lighthouse", "sun")
        self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff")
        self.assertIn(str(ART["lighthouse"]["key"].index("yellow") + 1), a.status()); self.assertIn("Yellow", a.status())
        self.assertFalse(a.find("undo").isEnabled())
        a.press("swatch-yellow"); a.paint("lighthouse", "sun")
        self.assertEqual(a.pixel("lighthouse", "sun"), HEX["yellow"])

    def test_numbers_can_be_finished(self):
        a = self.start(); a.open("fox", "numbers"); art = ART["fox"]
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
        self.assertTrue(a.has("plaque")); self.assertFalse(a.has("eraser")); self.assertIn("Artist 1", a.find("signed").property("text"))
        a.press("back"); self.assertIn("finished", a.note("fox"))

    def test_nothing_changes_on_a_finished_page_and_another_one_follows(self):
        """The palette is gone then, so no color and no eraser may be left in the hand."""
        self.seed({("fox", "numbers"): -2}, last=["fox"]); last = ART["fox"]["regions"][-1]
        a = self.start(); a.reach("fox"); page = a.page(); a.press("art-fox"); self.assertFalse(a.has("plaque")); a.press("swatch-" + ART["fox"]["key"][last["n"] - 1]); a.paint("fox", last["id"]); QTest.qWait(900)
        a.press("undo"); self.assertFalse(a.has("plaque")); a.press("eraser"); a.press("redo"); QTest.qWait(900); self.assertTrue(a.has("plaque"))
        a.paint("fox", last["id"]); self.assertEqual(self.stored("p1", "fox", "numbers"), self.fills("fox", -1))
        a.press("mode-free"); self.assertFalse(a.has("plaque")); self.assertTrue(a.has("eraser")); a.press("mode-numbers"); self.assertTrue(a.has("plaque"))
        a.press("another"); now = self.index("p1")["recent"][0]; self.assertNotEqual(now, "fox"); self.assertEqual(CATEGORY[now], CATEGORY["fox"]); self.assertTrue(a.has("picture")); self.assertFalse(a.has("plaque"))
        a.press("back"); self.assertEqual(a.page(), page)

    def test_the_bar_shows_the_colors_used(self):
        a = self.start(); a.open("lighthouse", "free"); fills = lambda: [(i.property("color").name(), round(i.width() / i.parentItem().property("room") * AREAS["lighthouse"], 1)) for i in a.items() if i.objectName() == "bar-fill"]
        self.assertEqual(fills(), []); a.press("swatch-sky"); a.paint("lighthouse", "sky"); a.press("swatch-red"); a.paint("lighthouse", "sun"); self.assertEqual(fills(), [(HEX["red"], 1), (HEX["sky"], 1)])
        a.press("undo"); a.press("undo"); self.assertEqual(fills(), [])

    def test_both_modes_are_two_pictures(self):
        a = self.start(); a.open("koi", "free"); a.press("swatch-red"); a.paint("koi", "water")
        a.press("mode-numbers"); self.assertEqual(a.find("mode").property("text"), "By numbers"); self.assertEqual(a.pixel("koi", "water"), "#ffffff"); self.assertFalse(a.find("undo").isEnabled())
        a.press("swatch-blue"); a.paint("koi", "ripple-1"); self.assertEqual(a.pixel("koi", "ripple-1"), HEX["blue"])
        a.press("mode-free"); self.assertEqual(a.pixel("koi", "water"), HEX["red"]); self.assertEqual(a.pixel("koi", "ripple-1"), "#ffffff")
        a.press("undo"); self.assertEqual(a.pixel("koi", "water"), "#ffffff"); a.press("mode-numbers"); self.assertEqual(a.pixel("koi", "ripple-1"), HEX["blue"])

    def test_autosave_by_drawing_and_mode_across_restart(self):
        a = self.start()
        a.open("koi", "free"); a.press("swatch-red"); a.paint("koi", "water"); a.mode("numbers")
        a.press("swatch-blue"); a.paint("koi", "ripple-1")
        a.open("mandala", "free"); self.assertEqual(a.pixel("mandala", "ground"), "#ffffff")
        a = self.restart()
        a.open("koi", "free")
        self.assertEqual(a.pixel("koi", "water"), HEX["red"]); self.assertEqual(a.pixel("koi", "ripple-1"), "#ffffff")
        a.press("undo"); self.assertEqual(a.pixel("koi", "water"), "#ffffff")
        a.mode("numbers"); self.assertEqual(a.pixel("koi", "ripple-1"), HEX["blue"])

    def test_a_tap_is_on_disk_at_once(self):
        """The process is killed right after the tap: no clean shutdown, no unloading()."""
        code = f"""
import os, signal, sys
sys.path.insert(0, {str(ROOT / 'tests')!r})
import test_ui as t, pathlib
a = t.App(pathlib.Path({str(self.save)!r}))
a.open("lighthouse", "free"); a.press("swatch-orange"); a.paint("lighthouse", "sky"); a.paint("lighthouse", "sun")
os.kill(os.getpid(), signal.SIGKILL)"""
        self.assertEqual(subprocess.run([sys.executable, "-c", code]).returncode, -9)
        a = self.start(); self.assertEqual(a.find("continue-title").property("text"), "Continue"); a.reach("lighthouse"); self.assertIn("2 of", a.note("lighthouse")); a.home(); a.press("continue")
        self.assertEqual(a.pixel("lighthouse", "sky"), HEX["orange"])

    def test_start_over_can_be_undone_and_keeps_the_other_mode(self):
        a = self.start()
        a.open("koi", "numbers"); a.press("swatch-blue"); a.paint("koi", "ripple-1")
        a.mode("free"); a.press("swatch-red"); a.paint("koi", "water"); a.start_over()
        self.assertEqual(a.pixel("koi", "water"), "#ffffff")
        a.press("undo"); self.assertEqual(a.pixel("koi", "water"), HEX["red"])
        a.start_over(); a.mode("numbers")
        self.assertEqual(a.pixel("koi", "ripple-1"), HEX["blue"])

    def test_start_over_asks_first(self):
        for mode, color, area in (("free", "red", "sun"), ("numbers", "yellow", "sun")):
            with self.subTest(mode=mode):
                a = self.start(); a.open("lighthouse", mode); self.assertFalse(a.find("clear").isEnabled()); a.press("clear"); self.assertFalse(a.has("question"), "nothing to clear")
                a.press("swatch-" + color); a.paint("lighthouse", area); a.press("clear"); self.assertTrue(a.has("question")); self.assertEqual(self.stored("p1", "lighthouse", mode), {area: color})
                a.press("clear"); self.assertTrue(a.has("question"), "a second tap on the same place answers nothing")
                q, p = a.find("question"), a.find("picture"); a.tap(p.x() + 20, p.y() + 20); a.tap(q.x() + 12, q.y() + 12); self.assertTrue(a.has("question")); self.assertEqual(self.stored("p1", "lighthouse", mode), {area: color})
                a.press("cancel-clear"); self.assertFalse(a.has("question")); self.assertEqual(a.pixel("lighthouse", area), HEX[color]); self.assertEqual(self.stored("p1", "lighthouse", mode), {area: color})
                a.press("clear"); a.press("confirm-clear"); self.assertFalse(a.has("question")); self.assertEqual(a.pixel("lighthouse", area), "#ffffff"); self.assertEqual(self.stored("p1", "lighthouse", mode), {}); self.assertIn("Undo", a.status()); self.assertFalse(a.find("clear").isEnabled())
                a.press("undo"); self.assertEqual(a.pixel("lighthouse", area), HEX[color]); a.start_over()

    def test_every_other_control_takes_the_question_away(self):
        a = self.start(); a.open("lighthouse", "free"); a.press("swatch-red"); a.paint("lighthouse", "sun"); a.paint("lighthouse", "sky")
        for name in ("swatch-sky", "eraser", "pen-only", "pen-only", "undo", "redo", "heart", "mode-free", "mode-numbers"):
            a.press("clear"); self.assertTrue(a.has("question")); a.press(name); self.assertFalse(a.has("question"), name)
        a.press("mode-free"); self.assertFalse(a.has("question")); self.assertEqual(len(self.stored("p1", "lighthouse", "free")), 2)
        a.press("clear"); a.press("back"); a.press("art-lighthouse"); self.assertFalse(a.has("question")); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])

    def test_start_over_can_be_asked_of_a_finished_picture(self):
        self.seed({("fox", "numbers"): -1}, last=["fox"]); a = self.start(); a.jump("fox", "numbers"); a.press("clear"); a.press("cancel-clear"); self.assertTrue(a.has("plaque"))
        a.start_over(); self.assertFalse(a.has("plaque")); self.assertEqual(self.stored("p1", "fox", "numbers"), {})

    def test_the_question_answers_fingers_with_pen_only_and_a_resting_hand(self):
        a = self.start(); a.open("lighthouse", "free"); a.press("swatch-red"); a.paint("lighthouse", "sun"); sun, sky, corner = a.spot("lighthouse", "sun"), a.spot("lighthouse", "sky"), a.middle("picture") + QPointF(500, 600)
        for pen_only in (False, True):
            with self.subTest(pen_only=pen_only):
                if pen_only: a.finger_tap(a.middle("pen-only"))
                a.finger_tap(a.middle("clear")); a.finger_tap(a.middle("cancel-clear")); self.assertFalse(a.has("question")); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])
                # The hand comes to rest on the picture, the pen asks, the hand lifts: nothing is colored and nothing answered.
                a.fingers(press={0: corner}); a.pen_tap(a.middle("clear")) if pen_only else a.press("clear"); self.assertTrue(a.has("question")); a.fingers(release={0: corner}); self.assertTrue(a.has("question")); self.assertEqual(self.stored("p1", "lighthouse", "free"), {"sun": "red"})
                a.finger_tap(a.middle("confirm-clear")); self.assertEqual(self.stored("p1", "lighthouse", "free"), {}); self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff")
                a.finger_tap(a.middle("undo")); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])
        a.finger_tap(sky); self.assertIn("Pen only is on", a.status()); self.assertEqual(self.stored("p1", "lighthouse", "free"), {"sun": "red"})
        a.finger_tap(a.middle("clear")); a.pen_tap(a.middle("confirm-clear")); self.assertEqual(self.stored("p1", "lighthouse", "free"), {})

    def test_start_over_stands_at_the_left(self):
        """Away from the wrist of a right hand; and in the question the safe answer is on the side of the wrist."""
        self.seed({("fox", "free"): 9}); a = self.start(); a.jump("fox", "free")
        def span(name): i = a.find(name); return i.mapRectToScene(i.boundingRect())
        for w, h in SIZES:
            with self.subTest(size=(w, h)):
                a.view.resize(w, h); QTest.qWait(120); b = span("clear")
                if w < h:
                    self.assertLess(b.right(), w * .3)
                    for other in ("status", "pen-only"): self.assertLessEqual(b.right(), span(other).left())
                else: self.assertLess(b.left() - span("picture").right(), 100, "beside the picture, at the left of the controls")
                a.press("clear"); yes, no = span("confirm-clear"), span("cancel-clear"); self.assertLess(yes.right(), no.left()); self.assertFalse(yes.intersects(b)); self.assertLess(no.bottom(), h * .75)
                q, p = span("question"), span("picture"); self.assertTrue(p.top() < q.top() and q.bottom() < p.bottom() and q.left() >= 0 and q.right() <= w, "it lies on the picture, off every other control")
                for i in ("confirm-clear", "cancel-clear"): self.assertTrue(q.contains(span(i)), i)
                a.press("cancel-clear")

    def test_finger_touch_works_and_a_swipe_does_not_paint(self):
        a = self.start(); a.open("lighthouse", "free"); a.press("swatch-red")
        dev = QTest.createTouchDevice()
        def at(r): return a.spot("lighthouse", r).toPoint()
        p, q = at("sun"), at("sky")
        QTest.touchEvent(a.view, dev).press(0, p, a.view).commit(); QTest.touchEvent(a.view, dev).move(0, q, a.view).commit()
        QTest.touchEvent(a.view, dev).release(0, q, a.view).commit(); a.settle()
        self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff"); self.assertEqual(a.pixel("lighthouse", "sky"), "#ffffff")
        QTest.touchEvent(a.view, dev).press(0, p, a.view).commit(); QTest.touchEvent(a.view, dev).release(0, p, a.view).commit(); a.settle()
        self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])

    def test_pen_and_finger_both_color_unless_told_otherwise(self):
        a = self.start(); a.open("lighthouse", "free"); a.press("swatch-red"); self.assertFalse(a.find("pen-only").property("chosen")); self.assertFalse(a.has("palm-rest"))
        a.pen_tap(a.spot("lighthouse", "sun")); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])
        a.finger_tap(a.spot("lighthouse", "sky")); self.assertEqual(a.pixel("lighthouse", "sky"), HEX["red"])

    def test_pen_only_takes_the_pen_and_no_finger_on_the_picture(self):
        a = self.start(); a.open("lighthouse", "free"); sun, sky = a.spot("lighthouse", "sun"), a.spot("lighthouse", "sky")
        a.finger_tap(a.middle("pen-only")); self.assertTrue(a.find("pen-only").property("chosen")); self.assertEqual(a.find("pen-only").property("note"), "On")
        a.finger_tap(a.middle("swatch-red")); self.assertIn("with the pen", a.status())
        a.finger_tap(sun); self.assertEqual(self.stored("p1", "lighthouse", "free"), {}); self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff"); self.assertIn("Pen only is on", a.status())
        a.pen_tap(sun); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"]); self.assertNotIn("Pen only", a.status())
        a.press("undo"); a.tap(sun.x(), sun.y()); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"], "a platform that reports the pen as a plain mouse")
        # Every button still answers a finger, and the pen.
        a.finger_tap(a.middle("undo")); self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff"); a.finger_tap(a.middle("redo")); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])
        a.finger_tap(a.middle("clear")); a.finger_tap(a.middle("confirm-clear")); self.assertEqual(a.pixel("lighthouse", "sun"), "#ffffff"); a.finger_tap(a.middle("heart")); self.assertTrue(a.find("heart").property("on"))
        a.pen_tap(a.middle("swatch-sky")); a.pen_tap(sky); self.assertEqual(a.pixel("lighthouse", "sky"), HEX["sky"])
        a.finger_tap(a.middle("eraser")); a.finger_tap(sky); self.assertEqual(a.pixel("lighthouse", "sky"), HEX["sky"]); a.pen_tap(sky); self.assertEqual(a.pixel("lighthouse", "sky"), "#ffffff")
        a.finger_tap(a.middle("mode-numbers")); a.finger_tap(a.middle("swatch-yellow")); a.finger_tap(sun); self.assertEqual(self.stored("p1", "lighthouse", "numbers"), {})
        a.pen_tap(sun); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["yellow"])
        a.finger_tap(a.middle("mode-free")); a.finger_tap(a.middle("swatch-red")); a.finger_tap(a.middle("pen-only")); self.assertEqual(a.find("pen-only").property("note"), "Off")
        a.finger_tap(sun); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"])
        a.finger_tap(a.middle("back")); self.assertTrue(a.page())

    def test_pen_only_colors_under_a_resting_hand(self):
        a = self.start(); a.open("lighthouse", "free"); a.press("swatch-red"); a.press("pen-only"); a.press("swatch-red"); hint = a.status()
        sun, sky = a.spot("lighthouse", "sun"), a.spot("lighthouse", "sky"); p = a.middle("picture"); rest = {0: p, 1: p + QPointF(150, 60), 2: p + QPointF(90, 200)}
        a.fingers(press=rest); a.pen_tap(sun); self.assertEqual(a.pixel("lighthouse", "sun"), HEX["red"], "the hand keeps the pen out")
        a.fingers(press={3: a.middle("swatch-sky")}, stay=[0, 1, 2]); a.fingers(release={3: a.middle("swatch-sky")}, stay=[0, 1, 2]); a.pen(sky, True)      # a finger of the other hand picks a color
        a.fingers(release=rest); a.pen(sky, False); self.assertEqual(a.pixel("lighthouse", "sky"), HEX["sky"], "the hand lifts while the pen is down")
        self.assertEqual(len(self.stored("p1", "lighthouse", "free")), 2); a.press("swatch-red"); self.assertEqual(a.status(), hint)
        # A hand is no tap: neither several fingers at once, nor a long rest, nor a swipe changes the message.
        a.fingers(press=rest); a.fingers(release=rest); self.assertEqual(a.status(), hint)
        a.fingers(press={0: p}); QTest.qWait(600); a.fingers(release={0: p}); self.assertEqual(a.status(), hint)
        a.fingers(press={0: p}); a.fingers(move={0: sky}); a.fingers(release={0: sky}); self.assertEqual(a.status(), hint)
        # Nor does a short touch of the hand take the pen's own message away.
        a.press("mode-numbers"); a.press("swatch-red"); a.settle = lambda: QTest.qWait(10); a.fingers(press={0: p}); a.pen_tap(sun); a.fingers(release={0: p}); a.settle = lambda: QTest.qWait(60); self.assertIn("That area is", a.status()); a.press("mode-free")
        a.finger_tap(p); self.assertIn("Pen only is on", a.status()); self.assertEqual(len(self.stored("p1", "lighthouse", "free")), 2)

    def test_pen_only_counts_for_a_hand_that_already_rests(self):
        """The hand is on the picture when the pen turns the setting on."""
        a = self.start(); a.open("lighthouse", "free"); a.press("swatch-red")
        for lifts_first in (True, False):
            with self.subTest(lifts_first=lifts_first):
                sun, sky = a.spot("lighthouse", "sun"), a.spot("lighthouse", "sky")
                a.fingers(press={0: sky}); a.pen_tap(a.middle("pen-only")); self.assertTrue(a.find("pen-only").property("chosen"))
                if lifts_first: a.fingers(release={0: sky}); self.assertEqual(self.stored("p1", "lighthouse", "free"), {}, "the resting hand colors")
                a.pen_tap(sun); self.assertEqual(set(self.stored("p1", "lighthouse", "free")), {"sun"}, "the resting hand keeps the pen out")
                if not lifts_first: a.fingers(release={0: sky}); self.assertEqual(set(self.stored("p1", "lighthouse", "free")), {"sun"}, "the resting hand colors")
                a.finger_tap(sky); self.assertIn("Pen only is on", a.status()); a.start_over(); a.press("pen-only"); a.press("swatch-red")
                a.finger_tap(sky); self.assertEqual(set(self.stored("p1", "lighthouse", "free")), {"sky"}); a.start_over()

    def test_pen_only_belongs_to_a_person_and_is_kept(self):
        a = self.start(); a.open("koi", "free"); a.press("pen-only"); a.press("swatch-red"); a.pen_tap(a.spot("koi", "water")); a.press("back"); a.press("heart-koi")
        a = self.restart(); a.open("koi", "free"); self.assertTrue(a.find("pen-only").property("chosen")); a.finger_tap(a.spot("koi", "ripple-1")); self.assertEqual(set(self.stored("p1", "koi", "free")), {"water"})
        a.add("Kim"); a.open("koi", "free"); self.assertFalse(a.find("pen-only").property("chosen")); a.press("swatch-red"); a.finger_tap(a.spot("koi", "water")); self.assertEqual(a.pixel("koi", "water"), HEX["red"])
        a.switch("p1"); a.open("koi", "free"); self.assertTrue(a.find("pen-only").property("chosen")); a.press("pen-only")
        a = self.restart(); a.open("koi", "free"); self.assertFalse(a.find("pen-only").property("chosen"))
        s = QSettings(str(self.file("p1", "index")), QSettings.IniFormat); s.setValue("pen-only", "maybe"); s.sync(); del s
        a = self.restart(); a.open("koi", "free"); self.assertFalse(a.find("pen-only").property("chosen"), "a damaged value"); self.assertIn("koi", self.index("p1")["favorites"])

    def test_white_is_not_eraser(self):
        a = self.start(); a.open('lighthouse', 'free'); a.press('swatch-white'); a.paint('lighthouse', 'sun')
        a.press('back'); self.assertIn('1 of', a.note('lighthouse'))
        a.press('art-lighthouse'); a.press('eraser'); a.paint('lighthouse', 'sun'); a.press('back')
        self.assertNotIn(' of ', a.note('lighthouse'))

    def test_black_free_only(self):
        a = self.start(); a.open('lighthouse', 'free'); a.press('swatch-black'); a.paint('lighthouse', 'sun')
        self.assertEqual(a.pixel('lighthouse', 'sun'), '#000000')
        a = self.restart(); a.open('lighthouse', 'free')
        self.assertEqual(a.pixel('lighthouse', 'sun'), '#000000')
        a.press('undo'); self.assertEqual(a.pixel('lighthouse', 'sun'), '#ffffff')
        a.mode('numbers'); self.assertFalse(a.has('swatch-black'))

    # ---- finding pictures
    def test_home_shows_twenty_illustrated_categories(self):
        a = self.start(); self.assertFalse(a.has("back")); shot = a.view.grabWindow(); self.assertEqual(len(CATALOG["CATEGORIES"]), 20)
        for n, c in enumerate(CATALOG["CATEGORIES"]):
            card = a.find(f"category-{n}"); self.assertEqual(a.find(f"name-{n}").property("text"), c["title"]); self.assertEqual(a.percent(n), "0%")
            b = next(i for i in a.items(card) if i.objectName() == "cover"); r = b.mapRectToScene(b.boundingRect()); self.assertGreater(min(r.width(), r.height()), 250)
            seen = {shot.pixelColor(int(r.x() + r.width() * i / 40), int(r.y() + r.height() * j / 40)).name() for i in range(1, 40) for j in range(1, 40)}
            self.assertTrue(all(x[1:3] == x[3:5] == x[5:7] for x in seen), n); self.assertIn("#ffffff", seen); self.assertGreater(len(seen), 1, "an empty cover")
            self.assertGreaterEqual(a.find(f"name-{n}").mapToScene(QPointF(0, 0)).y(), r.bottom()); self.assertFalse(any(i.objectName() == "bar" for i in a.items(card)), "a bar with nothing in it")

    def test_every_drawing_is_reached_and_back_returns_where_it_was(self):
        a = self.start(); seen = []
        for n in range(20):
            a.press(f"category-{n}"); here = a.page()
            while a.has("next") and a.find("next").isEnabled(): a.press("next"); here += a.page()
            self.assertEqual(here, [d for d in IDS if CATEGORY[d] == n]); seen += here
            last = a.page()
            a.press("art-" + last[-1]); self.assertTrue(a.has("picture")); a.press("back"); self.assertEqual(a.page(), last, "another page after Back")
            a.press("back"); self.assertTrue(a.has("home"))
        self.assertEqual(seen, IDS)

    def test_the_last_mode_comes_back(self):
        a = self.start(); a.open("owl", "free"); a.press("back"); a.press("art-owl"); self.assertEqual(a.find("mode").property("text"), "Free color")
        a.press("mode-numbers"); a = self.restart(); a.reach("owl"); a.press("art-owl"); self.assertEqual(a.find("mode").property("text"), "By numbers")

    def test_a_first_picture_is_shown_half_colored_and_opens_blank(self):
        a = self.start(); easel = lambda: self.colors(a, next(i for i in a.items(a.find("continue")) if i.objectName() == "thumb")) & {f"#{r:02x}{g:02x}{b:02x}" for r, g, b in COLORS.values() if (r, g, b) not in ((0, 0, 0), (255, 255, 255))}
        self.assertGreater(len(easel()), 3); self.assertEqual(a.find("continue-title").property("text"), "Start here")
        a.press("continue"); d = self.index("p1")["recent"][0]; self.assertFalse(a.find("clear").isEnabled()); self.assertEqual(self.stored("p1", d, "free"), {}); r = ART[d]["regions"][0]["id"]; a.press("swatch-red"); a.paint(d, r)
        a.press("back"); self.assertEqual(a.find("continue-title").property("text"), "Continue"); self.assertLessEqual(easel(), {HEX["red"]})

    def test_the_sample_is_gone_for_good_with_the_first_color(self):
        """Nothing is in progress after a finished picture, and the next one is offered as it is: blank."""
        first = CATALOG["COLLECTIONS"][0]["ids"]; self.seed({(first[0], "free"): -1})
        a = self.start(); pic = next(i for i in a.items(a.find("continue")) if i.objectName() == "thumb"); self.assertEqual(pic.property("art"), first[1]); self.assertEqual(self.colors(a, pic) & set(HEX.values()), set())
        self.seed({(d, "free"): -1 for d in first}); a = self.restart(); pic = next(i for i in a.items(a.find("continue")) if i.objectName() == "thumb"); self.assertNotIn(pic.property("art"), first); self.assertFalse(pic.property("sample"))

    def test_the_words_beside_a_picture_mean_what_it_shows(self):
        """Both ways of a drawing, colored to a different extent: the one colored last is on show, and the other is named."""
        self.seed({("fox", "numbers"): 40, ("koi", "numbers"): -1, ("koi", "free"): 3, ("owl", "numbers"): 30}); many = AREAS["fox"]      # all three were in free color last
        bar = lambda a, inside: sum(i.width() for i in a.items(inside) if i.objectName() == "bar-fill")
        a = self.start(); a.jump("fox", "free"); a.press("swatch-red"); [a.paint("fox", r["id"]) for r in ART["fox"]["regions"][:6]]; a.press("back"); self.assertEqual(a.find("continue-percent").property("text"), f"{600 // many}%")
        a.reach("fox"); self.assertIn(f"6 of {many}", a.note("fox")); a.press("back"); a.reach("koi"); self.assertEqual(a.note("koi"), "Finished by numbers"); a.reach("owl"); self.assertEqual(a.note("owl"), f"30 of {AREAS['owl']} by numbers"); self.assertEqual(bar(a, a.find("art-owl")), 0)
        a.press("art-koi") if a.has("art-koi") else a.jump("koi", "numbers"); a.mode("numbers"); a.press("back"); a.reach("koi"); self.assertIn("finished", a.note("koi"))

    def test_a_zero_is_never_written(self):
        a = self.start(); a.jump("elephant", "free"); a.press("swatch-red"); a.paint("elephant", ART["elephant"]["regions"][0]["id"]); a.press("back")
        self.assertGreater(self.bar(a, 0), 0); self.assertFalse(a.has("percent-0")); self.assertFalse(a.has("continue-percent")); a.press("category-0"); self.assertFalse(a.has("shelf-percent"))

    def test_an_empty_list_leads_on(self):
        a = self.start()
        for way in ("favorites", "started"): a.press("find-" + way); self.assertEqual(a.page(), []); a.press("browse"); self.assertEqual(a.find("shelf-title").property("text"), "All pictures"); a.press("back"); self.assertTrue(a.has("home"))

    def test_the_typefaces_come_with_the_app(self):
        a = self.start(); have = set(QFontDatabase.families()); seen = {i.property("font").family() for i in a.items() if i.property("truncated") is not None}
        self.assertEqual(seen, {"InkBloom Serif", "InkBloom Sans"}); self.assertLessEqual(seen, have)

    def test_filters_by_level_and_state(self):
        self.seed({("canyon", "numbers"): -1, ("cabin", "free"): 7})
        a = self.start(); a.press("find-all")
        def all_pages():
            out = a.page()
            while a.has("next") and a.find("next").isEnabled(): a.press("next"); out += a.page()
            return out
        for level in (0, 1, 2):
            a.press(f"level-{level}"); self.assertEqual(all_pages(), [d for d in IDS if LEVEL[d] == level])
        a.press("level--1"); a.press("state-1"); self.assertEqual(all_pages(), ["cabin"]); a.press("state-2"); self.assertEqual(all_pages(), ["canyon"])
        a.press(f"level-{(LEVEL['canyon'] + 1) % 3}"); self.assertEqual(a.page(), []); self.assertTrue(a.has("empty")); self.assertFalse(a.has("surprise"))
        a.press("level--1"); a.press("state-0"); a.press("next"); page = a.page(); a.press("art-" + page[0]); a.press("back")
        self.assertEqual(a.page(), page); self.assertTrue(a.find("state-0").property("chosen"), "the filter is gone after Back")

    def test_favorites_are_kept(self):
        a = self.start(); a.press("find-favorites"); self.assertIn("No favorites", a.find("empty").property("text"))
        a.reach("koi"); a.press("heart-koi"); a.open("owl", "free"); a.press("heart"); a.home(); self.assertEqual(a.find("find-favorites").property("note"), "2")
        a = self.restart(); a.press("find-favorites"); self.assertEqual(a.page(), ["owl", "koi"])
        a.press("heart-owl"); self.assertEqual(a.page(), ["owl", "koi"], "it jumps away under the finger"); self.assertFalse(a.find("heart-owl").property("on"))
        a.press("back"); a.press("find-favorites"); self.assertEqual(a.page(), ["koi"])

    def test_continue_started_picks_and_surprise(self):
        a = self.start(); self.assertEqual(a.find("continue-title").property("text"), "Start here"); a.press("continue"); self.assertTrue(a.has("picture"))
        a.open("cabin", "free"); a.press("swatch-red"); a.paint("cabin", "sky"); a.open("owl", "free"); a.home()
        self.assertEqual(a.find("continue-title").property("text"), "Continue"); self.assertIn("Mountain Lake", a.find("continue-note").property("text"))
        self.assertEqual(a.find("find-started").property("note"), "1"); a.press("find-started"); self.assertEqual(a.page(), ["cabin"]); a.press("back")
        a.press("find-picks"); self.assertEqual(len([i for i in a.items() if i.objectName().startswith("category-")]), len(CATALOG["COLLECTIONS"]))
        a.press("category-3"); self.assertEqual(a.find("shelf-title").property("text"), CATALOG["COLLECTIONS"][3]["title"]); self.assertEqual(a.page(), CATALOG["COLLECTIONS"][3]["ids"][:len(a.page())])
        titles = set()
        for _ in range(4): a.home(); a.press("find-surprise"); titles.add(next(r[1] for r in CATALOG["ROWS"] if r[0] == self.index("p1")["recent"][0]))
        self.assertGreater(len(titles), 1); self.assertNotIn("Mountain Lake", titles)
        a.category(4); a.press("surprise"); self.assertEqual(CATEGORY[self.index("p1")["recent"][0]], 4)

    def colors(self, a, item):
        im = a.view.grabWindow().copy(item.mapRectToScene(item.boundingRect()).toRect())
        return {im.pixelColor(x, y).name() for x in range(10, im.width() - 8, 8) for y in range(10, im.height() - 8, 8)}

    def test_thumbnails_and_covers_show_the_saved_colors_only(self):
        a = self.start(); cover = lambda: self.colors(a, next(b for b in a.items(a.find("category-0")) if b.objectName() == "cover"))
        art = ART['fox']; moon = max((r for r in art['regions'] if art['key'][r['n'] - 1] == 'yellow'), key=lambda r: r['labels'][0][2])['id']
        a.open('fox', 'free'); a.press('swatch-red'); a.paint('fox', moon); a.home()
        self.assertIn(HEX['red'], cover()); self.assertNotIn(HEX['blue'], cover())
        a = self.restart(); self.assertIn(HEX['red'], cover())
        a.reach("fox"); self.assertIn(HEX["red"], self.colors(a, a.find("art-fox"))); self.assertEqual(self.colors(a, a.find("art-elephant")) & set(HEX.values()), set())
        a.press("art-fox"); a.press('undo'); a.home(); self.assertNotIn(HEX['red'], cover())
        a.open('fox', 'numbers'); a.press('swatch-yellow'); a.paint('fox', moon); a.home(); self.assertIn(HEX['yellow'], cover())

    def test_the_picture_stays_in_its_place_when_the_mode_changes(self):
        a = self.start(); a.jump("turtle", "free"); at = lambda: a.find("picture").mapRectToScene(a.find("picture").boundingRect()); free = at(); a.mode("numbers"); self.assertEqual(at(), free)

    def bar(self, a, n):
        c = a.find(f"category-{n}"); f = next(i for i in a.items(c) if i.objectName() == "bar-fill"); return f.width() / f.parentItem().property("room")

    def test_progress_counts_the_better_mode_once_and_updates_on_return(self):
        self.seed({("owl", "free"): 55, ("owl", "numbers"): 40, ("peacock", "numbers"): 30, ("peacock", "free"): 3})
        many = sum(c == 1 for c in CATEGORY.values()); want = lambda owl, pea: (owl / AREAS["owl"] + pea / AREAS["peacock"]) / many
        a = self.start(); self.assertEqual(a.percent(1), f"{int(100 * want(55, 30))}%"); self.assertAlmostEqual(self.bar(a, 1), want(55, 30), delta=.005)
        self.assertEqual({a.percent(i) for i in range(20) if i != 1}, {"0%"})
        a.open("peacock", "free"); a.press("swatch-red")
        for r in ART["peacock"]["regions"][:50]: a.paint("peacock", r["id"])
        self.assertEqual(len(self.stored("p1", "peacock", "free")), 50)
        a.press("back"); self.assertIn(f"50 of {AREAS['peacock']}", a.note("peacock"))
        a.press("back"); self.assertAlmostEqual(self.bar(a, 1), want(55, 50), delta=.005)
        a = self.restart(); self.assertAlmostEqual(self.bar(a, 1), want(55, 50), delta=.005)
        a.open("peacock", "free"); a.start_over(); a.home(); self.assertAlmostEqual(self.bar(a, 1), want(55, 30), delta=.005)

    def test_progress_is_100_only_when_all_are_complete(self):
        """A whole category, finished but for one area."""
        mine = [d for d in IDS if CATEGORY[d] == 4]; self.start()
        counts = {d: [AREAS[d], 0] for d in mine}; last = mine[-1]; counts[last] = [AREAS[last] - 1, 0]
        self.apps.pop().close(); s = QSettings(str(self.file("p1", "index")), QSettings.IniFormat); s.setValue("state", json.dumps({"v": 1, "counts": counts, "numbers": {}, "favorites": [], "recent": []})); s.sync(); del s
        f = self.fills(last, -2); s = QSettings(str(self.file("p1", last)), QSettings.IniFormat); s.setValue("free", json.dumps({"v": 3, "fills": f, "undo": [], "redo": []})); s.sync(); del s
        a = self.start(); self.assertEqual(a.percent(4), "99%"); self.assertLess(self.bar(a, 4), 1)
        a.open(last, "free"); a.press("swatch-red"); a.paint(last, ART[last]["regions"][-1]["id"]); QTest.qWait(900)
        a.home(); self.assertEqual(a.percent(4), "100%"); self.assertAlmostEqual(self.bar(a, 4), 1, delta=.001)
        a.open(last, "free"); a.press("undo"); a.home(); self.assertEqual(a.percent(4), "99%")

    # ---- saves of 1.3, and damage
    def test_people_and_favorites_of_1_3_stay_and_progress_starts_anew(self):
        old = self.save.parent / "profiles"; (old / "p2").mkdir(parents=True); (old / "p1").mkdir()
        s = QSettings(str(self.save), QSettings.IniFormat); s.setValue("profiles/list", json.dumps([{"id": "p1", "name": "Ann"}, {"id": "p2", "name": "Kim"}])); s.setValue("profiles/next", 3); s.setValue("profiles/active", "p2")
        s.setValue("save/canyon-free", json.dumps({"v": 3, "fills": self.fills("canyon", 9), "undo": [], "redo": []})); s.sync(); del s
        s = QSettings(str(old / "p2/index.ini"), QSettings.IniFormat); s.setValue("owner", "p2"); s.setValue("state", json.dumps({"v": 1, "counts": {"fox": [20, 3]}, "numbers": {}, "favorites": ["koi", "fox"], "recent": ["fox"]})); s.sync(); del s
        s = QSettings(str(old / "p2/fox.ini"), QSettings.IniFormat); s.setValue("free", json.dumps({"v": 3, "fills": self.fills("fox", 20), "undo": [], "redo": []})); s.setValue("free-count", 20); s.sync(); del s
        files = {f: f.read_bytes() for f in old.rglob("*.ini")}
        a = self.start(); self.assertEqual(a.person(), "Kim"); self.assertEqual({a.percent(i) for i in range(20)}, {"0%"})
        self.assertEqual(self.index("p2")["favorites"], ["koi", "fox"]); self.assertEqual(self.index("p2")["counts"], {})
        a.open("fox", "free"); self.assertFalse(a.find("undo").isEnabled()); r = ART["fox"]["regions"][0]["id"]; a.press("swatch-red"); a.paint("fox", r); self.assertEqual(self.stored("p2", "fox", "free"), {r: "red"})
        a = self.restart(); a.reach("fox"); self.assertIn("1 of", a.note("fox")); a.reach("canyon"); self.assertNotIn(" of ", a.note("canyon"))
        self.assertEqual(files, {f: f.read_bytes() for f in old.rglob("*.ini")}, "the old files changed")

    def test_damaged_files_open_blank_and_work_again(self):
        self.save.parent.mkdir()
        s = QSettings(str(self.save), QSettings.IniFormat); s.setValue("save/koi-free", '{"v":1,"fills":'); s.setValue("save/fox-free", "7"); s.setValue("profiles/active", "p9"); s.sync(); del s
        a = self.start(); a.open("koi", "free"); self.assertEqual(a.pixel("koi", "water"), "#ffffff")
        a.press("swatch-red"); a.paint("koi", "water"); self.assertEqual(a.pixel("koi", "water"), HEX["red"]); a.add("Kim"); a.press("find-all"); a.press("heart-fox"); a.open("koi", "free"); a.press("swatch-red"); a.paint("koi", "water")
        self.apps.pop().close()
        for f in (self.save, self.file("p1", "index"), self.file("p2", "index")): f.write_bytes(b"\x00\xff[[[ not a settings file")
        a = self.start(); self.assertEqual(a.person(), "Artist 1"); a.reach("koi"); self.assertIn("1 of", a.note("koi"), "work was lost with the index")
        a.add("Lee"); a.reach("koi"); self.assertNotIn(" of ", a.note("koi"), "a new person got the work of a lost one"); self.assertTrue(self.file("p3", "index").exists()); self.assertEqual(len(self.stored("p2", "koi", "free")), 1)

    # ---- people
    def test_two_people_never_meet(self):
        a = self.start(); a.open("koi", "free"); a.press("swatch-red"); a.paint("koi", "water"); a.press("heart"); a.mode("numbers"); a.press("swatch-blue"); a.paint("koi", "ripple-1")
        a.add("Kim"); self.assertEqual(a.person(), "Kim"); self.assertTrue(a.has("home")); self.assertEqual(a.find("find-favorites").property("note"), "0"); self.assertEqual(a.find("continue-title").property("text"), "Start here"); self.assertEqual(a.percent(2), "0%")
        a.reach("koi"); self.assertEqual(self.colors(a, a.find("art-koi")) & set(HEX.values()), set()); self.assertFalse(a.find("heart-koi").property("on"))
        a.press("art-koi"); self.assertEqual(a.find("mode").property("text"), "Free color"); self.assertEqual(a.pixel("koi", "water"), "#ffffff"); self.assertFalse(a.find("undo").isEnabled())
        a.press("swatch-orange"); a.paint("koi", "water"); a.paint("koi", "ripple-1"); a.open("owl", "free"); a.press("heart")
        a = self.restart(); self.assertEqual(a.person(), "Kim"); a.press("continue"); self.assertEqual(a.pixel("koi", "water"), HEX["orange"])
        a.switch("p1"); self.assertEqual(a.person(), "Artist 1"); a.press("find-favorites"); self.assertEqual(a.page(), ["koi"])
        a.press("art-koi"); self.assertEqual(a.find("mode").property("text"), "By numbers"); self.assertEqual(a.pixel("koi", "ripple-1"), HEX["blue"]); a.mode("free"); self.assertEqual(a.pixel("koi", "water"), HEX["red"])
        a.press("undo"); self.assertFalse(a.find("undo").isEnabled()); a.press("redo")
        self.assertEqual(self.stored("p1", "koi", "free"), {"water": "red"}); self.assertEqual(self.stored("p2", "koi", "free"), {"water": "orange", "ripple-1": "orange"}); self.assertEqual(self.stored("p2", "koi", "numbers"), {})
        self.assertEqual(self.index("p1")["favorites"], ["koi"]); self.assertEqual(self.index("p2")["favorites"], ["owl"]); self.assertEqual(sorted(p.name for p in (self.save.parent / "artists").iterdir()), ["p1", "p2"])

    def test_everyone_has_their_latest_picture_on_the_wall(self):
        a = self.start(); a.open("koi", "free"); a.press("swatch-red"); a.paint("koi", "water"); a.add("Kim"); a.open("koi", "numbers"); a.press("swatch-blue"); a.paint("koi", "ripple-1"); a.jump("owl", "free"); a.add("Lee")
        files = {f: f.read_bytes() for f in self.save.parent.rglob("*.ini")}; a.press("person"); walls = [i for i in a.items() if i.objectName() == "thumb"]
        self.assertEqual([i.property("art") for i in walls], ["koi", "koi"]); self.assertEqual([self.colors(a, i) & set(HEX.values()) for i in walls], [{HEX["red"]}, {HEX["blue"]}])
        self.assertEqual([a.find("person-" + p).property("note") for p in ("p1", "p2", "p3")], ["1 started", "1 started", ""]); self.assertEqual(files, {f: f.read_bytes() for f in self.save.parent.rglob("*.ini")}, "looking changed a file")
        c = walls[0].mapToScene(QPointF(walls[0].width() / 2, 40)); a.tap(c.x(), c.y()); self.assertTrue(a.has("home")); self.assertEqual(a.person(), "Artist 1")

    def test_names_by_the_keys_on_screen(self):
        a = self.start(); a.press("person"); a.press("add"); self.assertFalse(a.find("save").isEnabled())
        a.type("mary ann"); self.assertEqual(a.find("typed").property("text"), "Mary Ann"); a.press("key-erase"); a.press("key-more"); a.press("key-É"); a.press("key-7"); self.assertEqual(a.find("typed").property("text"), "Mary Ané7")
        for _ in range(3): a.press("key-7")
        for _ in range(20): a.press("key-1")
        self.assertEqual(len(a.find("typed").property("text")), 16); self.assertIn("longest", a.find("problem").property("text"))
        for _ in range(16): a.press("key-erase")
        a.press("key-more"); a.type("artist"); a.press("key-space"); a.press("key-more"); a.press("key-1"); a.press("save"); self.assertIn("already", a.find("problem").property("text")); self.assertTrue(a.has("typed"))
        a.press("key-2"); a.press("save"); self.assertTrue(a.has("home")); self.assertEqual(a.person(), "Artist 12")
        a.press("person"); a.press("rename-p1"); self.assertEqual(a.find("typed").property("text"), "Artist 1")
        [QTest.keyClick(a.view, k) for k in (Qt.Key_0, Qt.Key_Backspace, Qt.Key_Backspace, Qt.Key_Z, Qt.Key_O, Qt.Key_E, Qt.Key_Return)]; a.settle()   # a connected keyboard
        self.assertTrue(a.has("people")); self.assertEqual(a.find("person-p1").property("text"), "Artist zoe")
        a = self.restart(); self.assertEqual(a.person(), "Artist 12"); a.press("person"); a.press("add"); a.type("x"); a.press("back"); self.assertFalse(a.has("person-p3"))

    def test_many_people_and_awkward_names(self):
        self.save.parent.mkdir(); names = ["../../etc", "a=b;c", "[General]", "%n\\n", '"quote"', "Ünï", "p1"] + [f"Friend {i}" for i in range(20)]
        s = QSettings(str(self.save), QSettings.IniFormat); s.setValue("profiles/list", json.dumps([{"id": f"p{i + 1}", "name": n} for i, n in enumerate(names)])); s.setValue("profiles/next", 28); s.setValue("profiles/active", "p1"); s.sync(); del s
        a = self.start(); seen = {}
        a.press("person")
        while True:
            seen.update({i.objectName()[7:]: i.property("text") for i in a.items() if i.objectName().startswith("person-")})
            if not (a.has("next") and a.find("next").isEnabled()): break
            a.press("next")
        self.assertEqual(list(seen.values()), names); a.press("person-p25"); self.assertEqual(a.person(), names[24]); a.press("person"); self.assertTrue(a.has("person-p25"), "the page of the active person")
        a.home(); a.open("koi", "free"); a.press("swatch-red"); a.paint("koi", "water"); self.assertEqual({p.relative_to(self.save.parent).parts[0] for p in self.save.parent.rglob("*.ini")}, {"inkbloom.ini", "artists"}); self.assertTrue(self.file("p25", "koi").exists())

    # ---- the windows
    def geometry(self, w, h):
        """Every screen in this window: targets, margins, overlaps, clipped text, AppLoad's resize corner."""
        self.seed({("fox", "numbers"): -1}, last=["fox"]); a = self.start(w, h); native = min(w, h) >= 1620; windowed = w * h < .9 * 1620 * 2160
        touch, edge = (76, 20) if native else (56, 12) if w >= 900 else (43, 8)     # 76 px = 8.4 mm; what is lower than 94 px is wider for it
        def check(screen, least):
            hits = a.hits(); self.assertGreaterEqual(len(hits), least, f"{screen}: {[n for n, _ in hits]}")
            for k, (n, b) in enumerate(hits):
                where = f"{screen} {w}x{h}: {n} {b}"
                self.assertGreaterEqual(min(b.width(), b.height()), touch, where); self.assertGreaterEqual(b.width() * b.height(), touch * touch * 1.2, where)
                self.assertTrue(b.left() >= 0 and b.top() >= 0 and b.right() <= w and b.bottom() <= h, where)
                if windowed and not n.startswith("category-"):                       # AppLoad's resize handle takes these taps
                    self.assertFalse(b.right() > w - 100 and b.bottom() > h - 100, "under the resize handle: " + where)
                for m, c in hits[:k]:
                    x = b.intersected(c); self.assertFalse(x.width() > .5 and x.height() > .5, f"{where} over {m} {c}")
            for i in a.items():
                r = i.mapRectToScene(i.boundingRect())
                if i.objectName() in ("face", "picture", "thumb", "cover", "bar") or i.property("truncated") is not None and i.property("text"):
                    name = f"{screen} {w}x{h}: {i.objectName()} {i.property('text')} {r}"
                    inside = i; numbered = False
                    while inside: numbered |= inside.objectName() == "picture" and inside is not i; inside = inside.parentItem()
                    if numbered: continue
                    self.assertTrue(r.left() >= edge - .5 and r.top() >= edge / 2 and r.right() <= w - edge + .5 and r.bottom() <= h - edge / 2, "in the margin: " + name)
                    if i.property("truncated") is not None and not (w < 500 and i.objectName().startswith("title-")):   # in the smallest windows a title may end in dots
                        self.assertFalse(i.property("truncated"), "cut: " + name)
                        self.assertLessEqual(i.property("contentWidth"), i.width() + 1, "too wide: " + name)
                        self.assertLessEqual(i.property("contentHeight"), i.height() + 1, "too high: " + name)
        def fits():
            s = a.find("status"); self.assertLessEqual(s.property("contentHeight"), s.height() + 1, s.property("text")); self.assertLessEqual(s.property("contentWidth"), s.width() + 1, s.property("text"))
        check("home", 9)
        a.press("person"); check("people", 4); a.press("add"); check("name", 26); a.press("key-W")
        for _ in range(15): a.press("key-W")
        check("long name", 26); a.press("key-W"); check("too long", 26); a.press("key-more"); check("accents", 26); a.press("save"); check("home with a long name", 9)
        a.press("person"); check("two people", 6); a.home()
        a.press("find-picks"); check("picks", 3); a.home(); a.press("find-favorites"); check("nothing", 2); a.home()
        a.press("find-all"); check("drawings", 5)
        if a.has("level"): a.press("level"); a.press("state")
        else: a.press("level-2"); a.press("state-0")
        check("filtered", 5); a.press("next"); check("second page", 5)
        a.jump("fox", "numbers"); check("finished", 7); a.mode("free")
        a.jump("hummingbird", "free"); check("free", 20); a.press("eraser"); fits(); a.press("pen-only"); fits(); a.press("swatch-orange"); check("pen only", 20)
        a.paint("hummingbird", "sky"); a.press("clear"); self.assertTrue(a.has("question")); check("the question", 20); a.press("cancel-clear"); a.press("undo"); a.press("swatch-orange")
        a.finger_tap(a.spot("hummingbird", "sky")); self.assertIn("Pen only", a.status()); check("pen only, a finger", 20); a.press("pen-only"); check("pen and finger", 20); a.mode("numbers"); check("numbers", 15); a.press("eraser"); fits()
        a.press("swatch-green"); a.paint("hummingbird", "sky"); check("wrong number", 15)  # the longest message
        return a

    def test_every_title_fits(self):
        a = self.start(540, 720); a.settle = lambda: QTest.qWait(1); a.press("find-all"); bad = []
        while True:
            for i in a.items():
                if i.objectName().startswith(("title-", "note-")) and i.property("text") and (i.property("truncated") or i.property("contentWidth") > i.width() + 1): bad.append(i.property("text"))
            if not a.find("next").isEnabled(): break
            a.press("next")
        self.assertEqual(bad, [])

    def test_other_windows_keep_working_after_a_resize(self):
        a = self.start(); a.open("mandala", "free"); a.press("swatch-blue")
        for (w, h), part in zip(((954, 1696), (700, 700), (2160, 1620), (540, 645), (1620, 2160)), ("petal-3", "petal-1", "petal-5", "petal-7", "petal-2")):
            a.view.resize(w, h); QTest.qWait(120); a.paint("mandala", part)
            self.assertEqual(a.pixel("mandala", part), HEX["blue"], (w, h))
        a.press("undo"); self.assertEqual(a.pixel("mandala", "petal-2"), "#ffffff")
        a.press("back")
        for w, h in ((954, 1696), (540, 645), (2160, 1620), (1620, 2160)): a.view.resize(w, h); QTest.qWait(150); self.assertTrue(a.page())

    def test_light_controls_and_a_large_picture(self):
        a = self.start()
        faces = lambda: sum(i.width() * i.height() for i in a.items() if i.objectName() == "face") / (1620 * 2160)
        self.assertLess(faces(), .10); a.category(0); self.assertLess(faces(), .10); self.assertGreaterEqual(a.find("thumb").width(), 480); self.assertEqual(len(a.page()), 9)
        a.press("art-fox"); self.assertLess(faces(), .10); self.assertGreaterEqual(a.find("picture").width(), 1550)

    def test_close_and_idle(self):
        a = self.start(); fired = []
        a.root.close.connect(lambda: fired.append(1)); a.press("close"); self.assertEqual(fired, [1])
        def still(where):
            QTest.qWait(300); frames = []; c = a.view.afterRendering.connect(lambda: frames.append(1), Qt.DirectConnection); QTest.qWait(1000); a.view.afterRendering.disconnect(c)
            self.assertEqual(frames, [], "the screen is drawn again while nothing happens: " + where)
        still("home"); a.category(0); still("drawings"); a.jump("mandala", "numbers"); still("coloring"); a.press("swatch-" + ART["mandala"]["key"][0]); a.paint("mandala", next(r["id"] for r in ART["mandala"]["regions"] if r["n"] == 1)); a.press("clear"); still("the question"); a.press("cancel-clear"); a.press("pen-only"); still("pen only"); a.fingers(press={0: a.middle("picture")}); still("a hand on the picture"); a.fingers(release={0: a.middle("picture")}); a.home(); a.press("person"); a.press("add"); a.type("k"); still("typing a name")
        src = "".join(p.read_text() for p in (ROOT / "ui").glob("*.qml"))
        self.assertEqual(src.count("Timer {"), 4)       # two wipe a finished page, two at the start: Store.qml and main.qml
        self.assertNotRegex(src, r"(?:repeat|running)\s*:\s*true")
        for word in ("Animation", "Behavior", "Transition", "AnimatedImage"): self.assertNotIn(word, src)

    # ---- the start
    def quick(self, *a):
        """A start that is not waited for: AppLoad has loaded the app, and nothing else has happened yet."""
        self.apps.append(App(self.save, *a, wait=False)); return self.apps[-1]

    def clocks(self, a):
        """Every timer of the app that runs, wherever it is."""
        return [t for t in a.root.findChildren(QObject) if t.metaObject().className().startswith("QQmlTimer") and t.property("running")]

    def test_the_first_frame_needs_no_work_and_the_rest_follows_by_itself(self):
        self.seed({("fox", "free"): 9, ("koi", "numbers"): 5}, last=["koi"])
        a = self.quick(); self.assertTrue(a.has("home")); self.assertTrue(a.has("close")); self.assertEqual(a.person(), "Artist 1")
        self.assertFalse(a.has("category-0")); self.assertFalse(a.root.property("drawn")); self.assertFalse(self.save.exists(), "written before the first frame")
        shots = []; a.view.afterRendering.connect(lambda: shots.append(1), Qt.DirectConnection); seen = []; end = time.time() + 20
        while not a.root.property("settled") and time.time() < end:
            app.processEvents()
            if shots:
                shots.clear(); i = a.view.grabWindow()
                if not seen or i != seen[-1]: seen.append(i)
        self.assertTrue(a.root.property("complete")); self.assertTrue(a.has("category-19")); self.assertTrue(self.save.exists())
        self.assertLessEqual(len(seen), 5, "on paper every change is a flash"); a.settle(); self.assertEqual(a.view.grabWindow(), seen[-1])

    def test_no_clock_runs_after_the_start(self):
        a = self.start(); self.assertEqual(self.clocks(a), []); self.assertGreaterEqual(len([t for t in a.root.findChildren(QObject) if t.metaObject().className().startswith("QQmlTimer")]), 2, "the timers are not found")
        for go in ("category-0", "back", "find-picks", "back", "person", "back", "continue"): a.press(go); self.assertEqual(self.clocks(a), [], go)

    def test_a_tap_at_any_moment_of_the_start_is_answered(self):
        """The same tap after 0, 1, 2, ... turns of the start: on the person, on Continue as soon as it is there, on Close."""
        self.seed({("fox", "free"): 9, ("koi", "free"): 5, ("owl", "free"): 5, ("turtle", "free"): 5}); s = QSettings(str(self.file("p1", "index")), QSettings.IniFormat)
        whole = json.loads(s.value("state")); del s
        def tap(a, name): c = a.middle(name); QTest.mouseClick(a.view, Qt.LeftButton, Qt.NoModifier, QPoint(round(c.x()), round(c.y())))
        for turns in list(range(12)) + [16, 24, 40, 80]:
            for name, there in (("person", "people"), ("continue", "picture"), ("category-0", "drawings"), ("find-surprise", "picture")):
                with self.subTest(turns=turns, name=name):
                    offered = next(d for d in self.index("p1")["recent"] if d in whole["counts"])       # a surprise may have come first
                    a = self.quick(); QTest.qWaitForWindowExposed(a.view)
                    for _ in range(turns): app.processEvents()
                    while not a.has(name): app.processEvents()
                    tap(a, name); self.assertTrue(a.has(there)); a.settle(); self.assertTrue(a.has(there)); self.assertEqual(self.clocks(a), [])
                    if name == "continue": self.assertEqual(self.index("p1")["recent"][0], offered)
                    a.home(); self.assertEqual(a.find("find-started").property("note"), "4"); self.assertEqual(self.index("p1")["counts"], whole["counts"])
                    self.apps.pop().close()
        a = self.quick(); fired = []; a.root.close.connect(lambda: fired.append(1)); QTest.qWaitForWindowExposed(a.view); tap(a, "close"); self.assertEqual(fired, [1])

    def test_a_window_that_does_not_tell_of_its_frames(self):
        """The app starts all the same, a moment later."""
        a = self.quick(); next(c for c in a.root.findChildren(QObject) if c.metaObject().className().startswith("QQmlConnections")).setProperty("enabled", False)
        QTest.qWait(100); self.assertFalse(a.root.property("drawn")); a.settle(); self.assertTrue(a.has("category-0")); self.assertEqual(self.clocks(a), [])

    def test_closed_at_any_moment_of_the_start(self):
        """The window and its engine go away while something is still being read, built or painted."""
        self.seed({("fox", "free"): 9, ("koi", "free"): 5})
        for turns in range(30):
            a = self.quick(); [app.processEvents() for _ in range(turns)]; self.apps.pop().close()
        a = self.start(); self.assertEqual(a.find("find-started").property("note"), "2")

    def test_closed_while_it_starts_it_opens_again(self):
        """AppLoad has one resource prefix for all starts of an app, and takes the package away when it is closed."""
        self.seed({("fox", "free"): 9}); h = Host(self.save); lost = []
        for n in range(30):
            a = h.open(f"/SAME{n}")
            while not a.property("drawn"): app.processEvents()
            h.wait(n * .4); h.shut(); QTest.qWait(20); warnings.clear()     # a picture on its way may say that its file is gone
            if not h.starts(h.open(f"/SAME{n}")) or warnings: lost.append((n, warnings[:2]))
            h.shut(); QTest.qWait(5); warnings.clear()
        h.close(); self.assertEqual(lost, [])

    def test_out_of_sight_while_it_starts(self):
        """AppLoad hides an app that is moved, and one that is made small also has no height. Everything is there when it comes back."""
        self.seed({(d, "free"): 9 for d in ("fox", "peacock", "turtle")}); h = Host(self.save); lost = []
        for n in range(180):
            h.root.setProperty("flat", n % 3 > 0); early = n % 2       # not in sight when it opens; or in sight, away for a moment, and back
            h.root.setProperty("on", not early); a = h.open(f"/HIDE{n}"); h.wait(10 + n / 3)
            if not early: h.root.setProperty("on", False); h.wait(3)
            h.root.setProperty("on", True)
            if not h.starts(a, 3): lost.append(n)
            h.shut(); QTest.qWait(5)
        h.close(); self.assertEqual(lost, [])

    def test_resized_while_it_starts(self):
        """Pulled at AppLoad's handle: a new size every few milliseconds. The app ends up in the last one, with every picture."""
        self.seed({(d, "free"): 9 for d in ("fox", "peacock", "turtle")}); h = Host(self.save); lost = []
        for n in range(90):
            a = h.open(f"/PULL{n}"); h.wait(n * .6); w, k = 1620, 2160
            for i in range(1 + n % 12): w -= 37 + 11 * (i * n % 9); k -= 41 + 13 * (i * n % 11); h.view.resize(w, k); h.wait((i + n) % 5 * 2.5)
            if not h.starts(a, 3) or next(i for i in a.childItems() if i.childItems()).size() != a.size() or (a.width(), a.height()) != (w, k): lost.append(n)
            h.shut(); h.view.resize(1620, 2160); QTest.qWait(3)
        h.close(); self.assertEqual(lost, [])

    def test_closed_before_it_has_read_anything(self):
        """Nothing may be written over work that was not read yet."""
        self.seed({("fox", "free"): 9}); files = lambda: {f: f.read_bytes() for f in self.save.parent.rglob("*.ini")}; was = files()
        a = self.quick(); self.apps.pop().close(); self.assertEqual({f: b for f, b in files().items() if f != self.save}, was)
        self.file("p1", "index").unlink(); self.quick(); self.apps.pop().close(); a = self.start(); a.reach("fox"); self.assertIn("9 of", a.note("fox"))
        # Closed when a lost index is put together only in part: that part is not kept as if it were all.
        for turns in range(4):
            self.apps.pop().close(); self.file("p1", "index").unlink(); a = self.quick(); store = next(o for o in a.root.findChildren(QObject) if o.metaObject().className().startswith("Store"))
            while not store.property("late"): app.processEvents()
            for _ in range(turns): app.processEvents()
            if turns == 0: self.assertFalse(store.property("loaded"))
            self.apps.pop().close(); a = self.start(); self.assertEqual(a.find("find-started").property("note"), "1")

    def test_a_lost_index_is_found_again_whatever_is_tapped_meanwhile(self):
        self.seed({("fox", "free"): 9, (IDS[-1], "numbers"): 5}, last=[IDS[-1]])
        for turns in (0, 1, 2, 3, 5, 8):
            with self.subTest(turns=turns):
                self.file("p1", "index").unlink(); a = self.quick(); QTest.qWaitForWindowExposed(a.view)
                for _ in range(turns): app.processEvents()
                c = a.middle("person"); QTest.mouseClick(a.view, Qt.LeftButton, Qt.NoModifier, c.toPoint()); a.settle(); a.home()
                self.assertEqual(a.find("find-started").property("note"), "2"); self.assertEqual(self.index("p1")["counts"], {"fox": [9, 0], IDS[-1]: [0, 5]}); self.apps.pop().close()

    def test_a_first_tap_that_colors_is_safe_while_the_start_goes_on(self):
        a = self.quick(); QTest.qWaitForWindowExposed(a.view)
        while not a.has("continue"): app.processEvents()
        a.press("continue"); d = self.index("p1")["recent"][0]; r = ART[d]["regions"][0]["id"]; a.press("swatch-red"); a.paint(d, r); self.assertEqual(self.stored("p1", d, "free"), {r: "red"})
        a = self.restart(); self.assertEqual(self.index("p1")["counts"], {d: [1, 0]}); a.press("continue"); self.assertEqual(a.pixel(d, r), HEX["red"])

    def test_people_who_switch_during_the_start_keep_their_own(self):
        a = self.start(); a.open("koi", "free"); a.press("swatch-red"); a.paint("koi", "water"); a.add("Kim"); self.apps.pop().close()
        for turns in (0, 2, 4, 8, 16):
            with self.subTest(turns=turns):
                a = self.quick(); QTest.qWaitForWindowExposed(a.view)
                for _ in range(turns): app.processEvents()
                a.settle = lambda: None; who = a.person(); a.press("person"); a.press("person-p1" if who == "Kim" else "person-p2"); del a.settle; a.settle()
                self.assertNotEqual(a.person(), who); self.assertEqual(a.find("find-started").property("note"), "1" if who == "Kim" else "0"); self.apps.pop().close()
        self.assertEqual([self.index(p)["counts"] for p in ("p1", "p2")], [{"koi": [1, 0]}, {}])

    def test_pictures_come_all_at_once(self):
        """A page of blank and colored pictures: empty frames, then every picture."""
        self.seed({(d, "free"): 20 for d in IDS[:4]}); a = self.start(); c = a.middle("category-0"); QTest.mouseClick(a.view, Qt.LeftButton, Qt.NoModifier, c.toPoint()); seen = set()
        while not a.root.property("complete"): seen.add(tuple(i.property("shown") for i in a.items() if i.objectName() == "thumb")); app.processEvents()
        seen.add(tuple(i.property("shown") for i in a.items() if i.objectName() == "thumb")); self.assertEqual({len(set(s)) for s in seen}, {1}); self.assertEqual(sorted(s[0] for s in seen), [False, True])

    def test_memory_and_files_stay_bounded(self):
        """A walk through the whole library and forty drawings: only a few drawings are held, no save is made by looking."""
        rss = lambda: int(open("/proc/self/statm").read().split()[1]) * 4 / 1024
        a = self.start(); a.settle = lambda: QTest.qWait(1); a.press("find-all")
        def walk():
            while a.find("next").isEnabled(): a.press("next")
            a.home(); a.press("find-all")
        walk(); base = rss(); walk()
        self.assertLess(rss() - base, 60, "memory grows with every walk"); self.assertEqual([p.name for p in self.save.parent.rglob("*.ini") if p.name not in ("inkbloom.ini", "index.ini")], [])
        for d in IDS[::13]: a.jump(d, "free"); a.press("back")
        self.assertLess(rss() - base, 260)

    def shot(self, name):
        """Pictures for the README, from prepared saves; every tap is tested above."""
        if name != "first": self.seed({(d, m): round(AREAS[d] * p) if p < 1 else -1 for d, m, p in SHOTS}, last=[d for d, m, _ in SHOTS if m == "numbers"])
        a = self.start()
        if name == "people":
            for n, d in (("Sam", "sunflowers"), ("Grandma", "layercake"), ("Leo", None)):
                a.add(n)
                if d:
                    a.jump(d, "numbers")
                    for k, c in enumerate(ART[d]["key"][:7], 1):
                        a.press("swatch-" + c); [a.paint(d, r["id"]) for r in ART[d]["regions"] if r["n"] == k]
            a.home(); a.press("person")
        elif name == "name": a.press("person"); a.press("add"); a.type("grandma")
        elif name == "drawings": a.category(9)
        elif name == "picks": a.press("find-picks")
        elif name == "first": pass
        elif name == "finished": a.jump("rocket", "numbers")
        elif name == "editor": a.jump("turtle", "numbers")
        elif name == "start-over": a.jump("turtle", "numbers"); a.press("clear"); self.assertTrue(a.has("question"))
        elif name == "window": a.view.resize(540, 720); QTest.qWait(200)
        elif name != "library": a.jump(*name.rsplit("-", 1))
        QTest.qWait(200); a.shot(name + ".png")


COLORS = {c: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for c, h in re.findall(r'id: "(\w+)",.*?hex: "(#\w+)"', (ROOT / "ui/Logic.js").read_text())}
SHOTS = (("lighthouse", "free", 1), ("fox", "free", 1), ("koi", "numbers", .6), ("mandala", "numbers", .45), ("owl", "free", 1), ("turtle", "numbers", .55), ("elephant", "free", 1), ("peacock", "numbers", .7), ("canyon", "free", 1), ("bridge", "numbers", .5), ("windmill", "free", 1), ("butterfly", "free", .4), ("rocket", "numbers", 1), ("castle", "free", .3), ("balloons", "free", .8), ("sunrise", "numbers", 1))
for _n in ["library", "drawings", "picks", "people", "name", "editor", "start-over", "window", "first", "finished", "lighthouse-free", "koi-numbers", "owl-free", "castle-free"]:
    setattr(UiTest, "test_shot_" + _n.replace("-", "_"), lambda self, n=_n: self.shot(n))
SIZES = ((1620, 2160), (2160, 1620), (954, 1696), (1080, 1440), (810, 1080), (640, 853), (540, 720), (540, 645), (720, 540), (400, 533))
for _w, _h in SIZES:
    setattr(UiTest, f"test_geometry_{_w}x{_h}", lambda self, w=_w, h=_h: self.geometry(w, h))


def shapes(a, save, d):
    """Looks at the blank line art as drawn, finds every white shape enclosed by black, and finishes the drawing by
    numbers with one tap for each area. Returns what is wrong."""
    import numpy as np
    from scipy import ndimage
    def grab():
        p = a.find("picture"); o = p.mapToScene(QPointF(0, 0)); w = int(p.width())
        i = a.view.grabWindow().convertToFormat(QImage.Format_RGB32)
        return np.frombuffer(bytes(i.constBits()), np.uint8).reshape(i.height(), i.bytesPerLine() // 4, 4)[int(o.y()):int(o.y()) + w, int(o.x()):int(o.x()) + w, 2::-1].astype(np.int16)
    art = ART[d]; bad = []; a.jump(d, "free"); QTest.qWait(40); blank = grab(); k = blank.shape[0] / 1500
    if not (blank.max(2) == blank.min(2)).all(): bad.append("not blank")
    white, n = ndimage.label(blank.min(2) > 128)
    size = ndimage.maximum(ndimage.distance_transform_edt(np.pad(blank.min(2) > 128, 1))[1:-1, 1:-1], white, range(1, n + 1))
    owner = {}
    for r in art["regions"]:
        x, y, _ = r["labels"][0]; i = int(white[int(y * k), int(x * k)])
        if not i or i in owner: bad.append(f"{r['id']} is no shape of its own ({owner.get(i)})")
        owner[i] = r["id"]
    # What has no area of its own is a sliver, narrower than a fingertip, colored with its neighbor.
    for i in range(1, n + 1):
        if i not in owner and size[i - 1] > 16.5 * k: bad.append(f"no area at {[int(v / k) for v in np.argwhere(white == i)[0][::-1]]}")
    a.mode("numbers"); QTest.qWait(20); p = a.find("picture"); o = p.mapToScene(QPointF(0, 0)); done = 0
    on = {i.objectName(): i for i in a.items() if i.objectName()}; click = lambda x, y: QTest.mouseClick(a.view, Qt.LeftButton, Qt.NoModifier, QPoint(round(x), round(y)))
    for n_, c in enumerate(art["key"], 1):
        w = on["swatch-" + c]; m = w.mapToScene(QPointF(w.width() / 2, w.height() / 2)); click(m.x(), m.y())
        for r in art["regions"]:
            if r["n"] == n_: x, y, _ = r["labels"][0]; click(o.x() + x * k, o.y() + y * k); done += 1
        if ("Finished" if done == len(art["regions"]) else "all done") not in on["status"].property("text"): bad.append(f"color {n_}: {on['status'].property('text')}")
    QTest.qWait(850); full = grab(); where = ndimage.find_objects(white); wanted = {r["id"]: COLORS[art["key"][r["n"] - 1]] for r in art["regions"]}
    for i in range(1, n + 1):
        if size[i - 1] <= 4: continue
        box = where[i - 1]; inside = white[box] == i
        if size[i - 1] > 6: inside = ndimage.binary_erosion(np.pad(inside, 1))[1:-1, 1:-1]
        px = full[box][inside]
        if i in owner:
            right = (abs(px - np.array(wanted[owner[i]])).max(1) < 60).mean()
            if right <= .97: bad.append(f"{owner[i]}: only {right:.0%} of its shape has its color")
        elif (px.min(1) > 250).mean() > .05: bad.append(f"a sliver stays white at {[int(v / k) for v in np.argwhere(white == i)[0][::-1]]}")
    s = QSettings(str(save.parent / f"artists/p1/{d}.ini"), QSettings.IniFormat)
    if int(s.value("numbers-count") or 0) != len(art["regions"]): bad.append("not saved as finished")
    a.press("back"); return bad


def drawings(part, parts):
    t = time.time(); failed = {}; mine = IDS[part - 1::parts]
    # In memory where there is such a place: forty thousand taps, each safe on a disk, take longer than the looking.
    with tempfile.TemporaryDirectory(dir="/dev/shm" if os.access("/dev/shm", os.W_OK) else ROOT / "build") as d:
        save = pathlib.Path(d) / "inkbloom.ini"; a = App(save); a.settle = lambda: QTest.qWait(1)
        for i in mine:
            try: bad = shapes(a, save, i)
            except Exception as e: bad = [repr(e)]; a.home()
            if bad or warnings: failed[i] = bad + warnings[:]; warnings.clear()
        a.close()
    for i, b in failed.items(): print(f"FAIL {i}: " + "; ".join(b[:6]))
    print(f"drawings {part}/{parts}: {len(mine) - len(failed)} of {len(mine)} right, {time.time() - t:.0f} s"); return len(failed)


if __name__ == "__main__":
    if sys.argv[1:] == ["list"]: print(*("UiTest." + n for n in sorted(dir(UiTest)) if n.startswith("test_")), sep="\n")
    elif sys.argv[1:2] == ["drawings"]: sys.exit(1 if drawings(*map(int, sys.argv[2].split("/"))) else 0)
    else: unittest.main(verbosity=2)
