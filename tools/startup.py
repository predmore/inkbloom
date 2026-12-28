"""How long InkBloom takes to open, measured the way AppLoad opens it: a window that is already on the screen sets the
source of a Loader to the app's main.qml under a resource prefix. Every sample is a new process.
   .deps/venv/bin/python tools/startup.py [FOLDER ...] [-n SAMPLES]     FOLDER: a built app, dist/inkbloom unless given; several are compared
Medians, in milliseconds from the tap on the icon:
   blocked   AppLoad's window stands still: main.qml is read, compiled and built
   first     the first frame of the app is on the screen, with a Close that answers
   ready     every way to a picture is on the screen and answers
   settled   every picture is there
   longest   the longest time without an answer to a tap after the first frame
   redraws   not a time: how often the picture on the screen changes; on paper each one can be seen
Qt keeps what it compiled on disk, for each prefix, and AppLoad makes a new prefix when it starts itself or reads its list again. So
   cold      the first opening after that: every file the app reads is compiled, and written to disk
   warm      any opening after it
The library is "new" (a first start), "used" (five covers colored, one picture to go on with) or "full" (every cover colored)."""
import json, os, pathlib, statistics, subprocess, sys, tempfile, time
ROOT = pathlib.Path(__file__).resolve().parent.parent
HOST = b"""import QtQuick
Rectangle { property alias app: l.item; color: "gray"
    function open(url, save) { l.setSource(url, { saveFile: save }) }
    Text { text: "AppLoad"; font.pixelSize: 40 } Image { } MouseArea { } Repeater { model: 1; Canvas { width: 9; height: 9; onPaint: getContext("2d").fillRect(0, 0, 5, 5) } }
    Loader { id: l; anchors.fill: parent } }"""
KEYS = ("blocked", "first", "ready", "settled", "longest")


def seed(save, kind):
    """Files as the app writes them."""
    if kind == "new": return
    from PySide6.QtCore import QSettings
    covers = [json.loads(l.rstrip(","))["cover"][0] for l in (ROOT / "ui/Catalog.js").read_text().splitlines() if '"cover"' in l]
    at = save.parent / "artists/p1"; at.mkdir(parents=True); counts = {}
    def write(file, **values):
        s = QSettings(str(file), QSettings.IniFormat); [s.setValue(k.replace("_", "/") if file == save else k.replace("_", "-"), v) for k, v in values.items()]; s.sync()
    for d in covers[:5 if kind == "used" else 20]:
        a = json.loads(json.loads((ROOT / f"build/art/{d}.ini").read_text().split("\nt=", 1)[1])); rs = a["regions"][:len(a["regions"]) * 6 // 10]; counts[d] = [len(rs), 0]
        write(at / f"{d}.ini", free=json.dumps({"v": 3, "fills": {r["id"]: a["key"][r["n"] - 1] for r in rs}, "undo": [], "redo": []}), free_count=len(rs))
    write(at / "index.ini", owner="p1", state=json.dumps({"v": 1, "counts": counts, "numbers": {}, "favorites": [], "recent": list(counts)}))
    write(save, profiles_list='[{"id":"p1","name":"Ann"}]', profiles_next=2, profiles_active="p1")


def sample(folder, kind, look):
    """One start. `look`: count the redraws; that takes time, so nothing is timed then."""
    os.environ.update(QT_QPA_PLATFORM="offscreen", QT_QUICK_BACKEND="software")
    from PySide6.QtCore import QResource, Qt, QUrl
    from PySide6.QtGui import QGuiApplication
    from PySide6.QtQml import QQmlComponent
    from PySide6.QtQuick import QQuickView
    app = QGuiApplication([]); view = QQuickView(); view.setResizeMode(QQuickView.SizeRootObjectToView); view.resize(1620, 2160)
    here = QUrl("file:///host.qml"); c = QQmlComponent(view.engine()); c.setData(HOST, here); host = c.create(); view.setContent(here, c, host); view.show()
    end = time.perf_counter() + .15
    while time.perf_counter() < end: app.processEvents()
    def ready():
        seen = set(); todo = [host.property("app")]
        while todo:
            for i in todo.pop().childItems():
                if i.isVisible() and i.opacity(): seen.add(i.objectName()); todo.append(i)
        return {"close", "person", "continue", "find-all", "category-19"} <= seen
    with tempfile.TemporaryDirectory(dir=ROOT / "build") as d:      # on a disk, not in memory: a start may write
        save = pathlib.Path(d) / "inkbloom.ini"; seed(save, kind); QResource.registerResource(str(folder / "resources.rcc"), "/START")
        frames = []; longest = 0; screens = []
        # Up to 1.5.1 the app does not say when it is complete: with its last frame.
        view.afterRendering.connect(lambda: frames.append((1000 * (time.perf_counter() - t), ready(), host.property("app").property("complete"))), Qt.DirectConnection)
        t = time.perf_counter(); host.open("qrc:/START/ui/main.qml", f"file://{save}"); blocked = 1000 * (time.perf_counter() - t)
        assert host.property("app"), "not loaded"; last = None; seen = 0
        while time.perf_counter() - t < (frames[-1][0] / 1000 if frames else 9) + (.6 if look else .25):
            app.processEvents(); now = time.perf_counter()
            if last: longest = max(longest, 1000 * (now - last))
            if frames: last = now
            if look and len(frames) > seen:
                i = view.grabWindow(); seen = len(frames)
                if not screens or i != screens[-1]: screens.append(i)
            time.sleep(.0002)
        whole = [f for f, _, done in frames if done] or [frames[-1][0]]
        print(json.dumps(len(screens) if look else [blocked, frames[0][0], next(f for f, r, _ in frames if r), whole[0], longest]))
    sys.stdout.flush(); os._exit(0)


if __name__ == "__main__":
    if sys.argv[1:2] == ["sample"]: sample(pathlib.Path(sys.argv[2]).resolve(), sys.argv[3], "look" in sys.argv)
    args = sys.argv[1:]; n = 5
    if "-n" in args: k = args.index("-n"); n = int(args[k + 1]); del args[k:k + 2]
    folders = args or ["dist/inkbloom"]; print(" " * 34 + "".join(f"{k:>9}" for k in KEYS + ("redraws",)))
    def run(f, kind, cache, *look): return json.loads(subprocess.run([sys.executable, __file__, "sample", f, kind, *look], check=True, capture_output=True, text=True, env=dict(os.environ, LC_ALL="C.UTF-8", XDG_CACHE_HOME=cache)).stdout)
    for kind in ("new", "used", "full"):
        for f in folders:               # one after the other; the first one, not timed, also brings the package into memory
            with tempfile.TemporaryDirectory(dir=ROOT / "build") as d:
                redraws = run(f, kind, d + "/0", "look")
                for state in ("cold", "warm"):
                    got = [run(f, kind, f"{d}/{i if state == 'cold' else 0}") for i in range(1, n + 1)]
                    print(f"{state} {kind} {f:22}"[:34].ljust(34) + "".join(f"{statistics.median(v):9.0f}" for v in zip(*got)) + f"{redraws:9}", flush=True)
