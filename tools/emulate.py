"""Smoke test in AppLoad's own PC emulator (built at .deps/emulator, see README): the real loader opens dist/inkbloom
full screen, then in the window AppLoad opens on a long press (540 x 720). Real X11 clicks go from the categories to a
drawing and color an area, the save lands in /home/root/.config (a private mount, not this computer's), Back goes up
level by level, a second person is typed in and starts blank, Close unloads the app, and a second start still has both.   .deps/venv/bin/python tools/emulate.py"""
import os, pathlib, shutil, subprocess, sys, tempfile, time
from Xlib import X, display
from Xlib.ext import xtest
from PySide6.QtGui import QImage
root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / 'tests')); sys.dont_write_bytecode = True
qt = next((root / ".deps/qt").glob("6.*/*/lib")).parent       # the Qt the emulator was built with
import test_ui   # the same package, offscreen: tells where things are in a window of a given size
work = pathlib.Path(tempfile.mkdtemp(dir=root / "build", prefix="emulator-"))
apps = work / "run/applications_root"; home = work / "home"; home.mkdir(parents=True)
shutil.copytree(root / "dist/inkbloom", apps / "inkbloom")
r, w = os.pipe()
xvfb = subprocess.Popen(["Xvfb", "-displayfd", str(w), "-screen", "0", "1620x2160x24", "-nolisten", "tcp"], pass_fds=[w], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
os.close(w); number = os.read(r, 20).decode().strip(); assert number, "Xvfb did not start"
d = display.Display(":" + number); log = open(work / "log.txt", "w+")

def places(w, h, dx=0, dy=0):
    """Where things are: {screen: {name: (x, y)}}, and the colors that tell the screens apart."""
    a = test_ui.App(work / f"places-{w}.ini", w, h); out = {}
    def note(screen): out[screen] = {n: (round(b.center().x() + dx), round(b.center().y() + dy)) for n, b in a.hits()}
    note("home"); n = 0
    while not a.has("category-8"): a.press("next"); n += 1
    note("coast"); out["turns"] = n; a.press("category-8"); note("drawings"); a.press("art-lighthouse"); note("color")
    s = a.spot("lighthouse", "sun"); out["color"]["sun"] = (round(s.x() + dx), round(s.y() + dy)); a.home(); a.press("person"); note("people"); a.press("add"); note("name"); a.close()
    return out
def start(windowed=False):
    qml = (root / ".deps/emulator/_start.qml").read_text(); assert "{}, false)" in qml
    (work / "run/_start.qml").write_text(qml.replace("{}, false)", "{}, true)") if windowed else qml)
    env = dict(os.environ, LD_LIBRARY_PATH=f"{root}/.deps/xcb/usr/lib/x86_64-linux-gnu:{qt}/lib", QT_PLUGIN_PATH=f"{qt}/plugins", QML2_IMPORT_PATH=f"{qt}/qml", DISPLAY=":" + number, LC_ALL="C.UTF-8", QT_QPA_PLATFORM="xcb", QT_QUICK_BACKEND="software")
    return subprocess.Popen(["bwrap", "--die-with-parent", "--unshare-net", "--dev-bind", "/", "/", "--tmpfs", "/tmp", "--bind", "/tmp/.X11-unix", "/tmp/.X11-unix", "--tmpfs", "/home", "--bind", str(root), str(root),
        "--bind", str(home), "/home/root", "--chdir", str(work / "run"), str(root / ".deps/emulator/appload"), "inkbloom"], env=env, stdout=log, stderr=log)
def shot():
    i = d.screen().root.get_image(0, 0, 1620, 2160, X.ZPixmap, 0xffffffff)
    return QImage(i.data, 1620, 2160, QImage.Format_RGB32).copy()
def until(what, ok):
    end = time.time() + 15
    while time.time() < end:
        if ok(): return
        if p.poll() is not None: break
        time.sleep(.1)
    shot().save(str(root / "build/emulator-failed.png")); log.seek(0); print("FAILED: " + what + "\n" + log.read()[-3000:], flush=True); p.kill(); xvfb.terminate(); os._exit(1)
def click(x, y):
    xtest.fake_input(d, X.MotionNotify, x=x, y=y); xtest.fake_input(d, X.ButtonPress, 1); d.sync(); time.sleep(.05)
    xtest.fake_input(d, X.ButtonRelease, 1); d.sync()
def color(x, y): return shot().pixelColor(x, y).name()
def said(text): log.flush(); return text in (work / "log.txt").read_text()

def wipe():                                                       # so only a new start can match
    p.kill(); p.wait(); top = d.screen().root; end = time.time() + 5
    while top.query_tree().children and time.time() < end: time.sleep(.1)
    top.change_attributes(background_pixel=0x808080); top.clear_area(0, 0, 0, 0); d.sync()
def look(): i = shot(); return bytes(i.constBits())
def goes(what, at):
    """A click, and another picture on the screen."""
    was = look(); time.sleep(.3); click(*at); until(what, lambda: look() != was); time.sleep(.4)
def tour(at, name):
    """Home, Coast and Harbor, Harbor Light."""
    until(name + ": home", lambda: b"\0" in look() and len(set(look()[::4001])) > 3 and color(*at["home"]["close"]) != "#808080"); time.sleep(1)
    for _ in range(at["turns"]): goes(name + ": next categories", at["home"]["next"])
    goes(name + ": drawings", at["coast"]["category-8"]); goes(name + ": drawing", at["drawings"]["art-lighthouse"])
    until(name + ": colors", lambda: color(*at["color"]["swatch-red"]) == "#ff0000")

try:
    full = places(1620, 2160); c = full["color"]
    p = start(); tour(full, "full screen")
    assert color(*c["sun"]) == "#ffffff"
    click(*c["swatch-red"]); click(*c["sun"]); until("sun is red", lambda: color(*c["sun"]) == "#ff0000")
    folder = home / ".config/inkbloom"; save = folder / "profiles/p1/lighthouse.ini"
    until("save file", lambda: save.exists() and "sun" in save.read_text())
    shot().save(str(root / "preview/appload-emulator.png"))
    goes("drawings again", c["back"]); goes("home again", full["drawings"]["back"])
    goes("people", full["home"]["person"]); goes("a new person", full["people"]["add"])
    for k in "KIM": goes("key " + k, full["name"]["key-" + k])
    goes("saved", full["name"]["save"]); until("Kim is there", lambda: "Kim" in (folder / "inkbloom.ini").read_text() and (folder / "profiles/p2/index.ini").exists())
    goes("Kim's drawings", full["coast"]["category-8"]); goes("Kim's drawing", full["drawings"]["art-lighthouse"]); until("Kim's colors", lambda: color(*c["swatch-red"]) == "#ff0000"); assert color(*c["sun"]) == "#ffffff", "Kim sees the other person's color"
    click(*c["swatch-sky"]); click(*c["sun"]); until("Kim's sun is sky blue", lambda: color(*c["sun"]) == "#009aff")
    goes("back", c["back"]); goes("back", full["drawings"]["back"])
    click(*full["home"]["close"]); until("AppLoad unloaded the app", lambda: said("Resources unloaded for"))
    wipe(); p = start(); tour(full, "restart")
    until("Kim's color kept after restart", lambda: color(*c["sun"]) == "#009aff"); assert '"red\\"' in save.read_text() or "red" in save.read_text()
    # In a window: at (100, 100) below a title bar of 75.
    small = places(540, 720, 100, 175); c = small["color"]
    wipe(); p = start(True); tour(small, "window")
    until("color in the window", lambda: color(*c["sun"]) == "#009aff")
    click(*c["swatch-yellow"]); click(*c["sun"]); until("sun is yellow", lambda: color(*c["sun"]) == "#ffff00")
    click(*c["eraser"]); click(*c["sun"]); until("the eraser beside the resize handle", lambda: color(*c["sun"]) == "#ffffff")
    shot().copy(100, 100, 540, 795).save(str(root / "preview/appload-window.png"))
    goes("drawings", c["back"]); goes("the next page, beside the resize handle", small["drawings"]["next"])
    p.kill(); p.wait()
    bad = [l for l in (work / "log.txt").read_text().splitlines() if "inkbloom" in l.lower() and any(k in l for k in ("Error", "rror:", "Unable", "undefined"))]
    assert not bad, bad
    print("AppLoad emulator: full screen, save, two people, close, restart, window: ok", flush=True)
finally:
    xvfb.terminate()
shutil.rmtree(work)
os._exit(0)
