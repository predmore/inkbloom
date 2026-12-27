"""Smoke test in AppLoad's own PC emulator (built at .deps/emulator, see README): the real loader opens dist/inkbloom,
real X11 clicks color an area, the save lands in /home/root/.config (a private mount, not this computer's), a page
turn, Close unloads the app, and a second start still has the page and the color.   .deps/venv/bin/python tools/emulate.py"""
import json, os, pathlib, shutil, subprocess, tempfile, time
from Xlib import X, display
from Xlib.ext import xtest
from PySide6.QtGui import QImage
root = pathlib.Path(__file__).resolve().parent.parent
work = pathlib.Path(tempfile.mkdtemp(dir=root / "build", prefix="emulator-"))
apps = work / "run/applications_root"; home = work / "home"; home.mkdir(parents=True)
shutil.copytree(root / "dist/inkbloom", apps / "inkbloom")
shutil.copy(root / ".deps/emulator/_start.qml", work / "run")
r, w = os.pipe()
xvfb = subprocess.Popen(["Xvfb", "-displayfd", str(w), "-screen", "0", "1620x2160x24", "-nolisten", "tcp"], pass_fds=[w], stderr=subprocess.DEVNULL)
os.close(w); number = os.read(r, 20).decode().strip(); assert number, "Xvfb did not start"
d = display.Display(":" + number); log = open(work / "log.txt", "w+")

def start():
    env = dict(os.environ, LD_LIBRARY_PATH=str(root / ".deps/xcb/usr/lib/x86_64-linux-gnu"), DISPLAY=":" + number, LC_ALL="C.UTF-8", QT_QPA_PLATFORM="xcb", QT_QUICK_BACKEND="software")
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
    shot().save(str(root / "build/emulator-failed.png")); log.seek(0); raise SystemExit("FAILED: " + what + "\n" + log.read()[-3000:])
def click(x, y):
    xtest.fake_input(d, X.MotionNotify, x=x, y=y); xtest.fake_input(d, X.ButtonPress, 1); d.sync(); time.sleep(.05)
    xtest.fake_input(d, X.ButtonRelease, 1); d.sync()
def color(x, y): return shot().pixelColor(x, y).name()
def said(text): log.flush(); return text in (work / "log.txt").read_text()

try:
    p = start()
    gallery = lambda: color(1310, 60) == "#ffffff" and color(1430, 38) == "#000000"  # inside and frame of Close
    until("gallery on screen", gallery)
    click(247, 998)                                              # Harbor Light, Free color
    until("drawing on screen", lambda: color(100, 1860) == "#ff0000")   # the red swatch
    click(160, 1870); click(1150, 480)                           # Red, the sun
    until("sun is red", lambda: color(1150, 480) == "#ff0000")
    save = home / ".config/inkbloom/inkbloom.ini"
    until("save file", lambda: save.exists() and "sun" in save.read_text())
    shot().save(str(root / "preview/appload-emulator.png"))
    click(190, 90); until("gallery again", gallery)
    dot = lambda n: color(685 + 50 * (n - 1), 2102) == "#000000"  # the page marks
    click(1310, 2066); until("page 2", lambda: dot(2) and not dot(1))
    click(1430, 100); until("AppLoad unloaded the app", lambda: said("Resources unloaded for"))
    p.kill(); p.wait()
    top = d.screen().root                                        # wipe the old picture, so only the new start can match
    until_gone = time.time() + 5
    while top.query_tree().children and time.time() < until_gone: time.sleep(.1)
    top.change_attributes(background_pixel=0x808080); top.clear_area(0, 0, 0, 0); d.sync()
    p = start()
    until("gallery after restart, still page 2", lambda: gallery() and dot(2))
    click(310, 2066); until("page 1", lambda: dot(1) and not dot(2)); click(247, 998)
    until("color kept after restart", lambda: color(1150, 480) == "#ff0000")
    p.kill(); p.wait()
    bad = [l for l in (work / "log.txt").read_text().splitlines() if "inkbloom" in l.lower() and any(k in l for k in ("Error", "rror:", "Unable", "undefined"))]
    assert not bad, bad
    print("AppLoad emulator: open, color, save, turn page, close, restart: ok")
finally:
    xvfb.terminate()
shutil.rmtree(work)
