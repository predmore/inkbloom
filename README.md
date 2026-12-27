# InkBloom

An offline tap-to-fill coloring book for the reMarkable Paper Pro. It runs in
[AppLoad](https://github.com/asivery/rm-appload) (a xovi extension) and is plain QML and JavaScript: no helper
process, no network, no idle timers, no animation.

![All 24 drawings](preview/catalogue.png)

- **24 original drawings** on six gallery pages, from easy (48 areas) to intricate (141):
  - First Blooms: Harbor Light, Moonlit Fox, Koi Pond, Garden Mandala
  - Wildlife: Wise Old Owl, Reef Turtle, Festival Elephant, Royal Peacock
  - Scenic Places: Mountain Lake, Tulip Windmill, Canyon Sunset, Blossom Bridge
  - Garden: Painted Butterfly, Sunny Bouquet, Busy Bee, Rainbow Snail
  - Adventures: Balloon Parade, Rocket to the Stars, Deep Sea Explorer, Storybook Castle
  - Stained Glass: Cathedral Rose, Glass Tulips, Glass Hummingbird, Glass Sunrise
- **Large Previous and Next buttons** and a page mark. The gallery comes back to the page you left, also after a restart.
- **Every enclosed shape is its own area**, in both modes: each pane, each bit of sky between two branches.
- **Free color**: pick one of twelve colors, tap an area. Tap again with another color to change it, or use the eraser.
- **By numbers**: each area takes only its matching color. A wrong tap changes nothing and names the right color.
- **Undo, Redo, Start over**: 200 steps, kept across restarts. Start over can be undone too.
- **Autosave after every tap**, separately for each drawing and mode.

Every button is at least 100 px (11 mm). Most areas are wider than a fingertip. The smallest have a spot 22 px (2.4 mm)
wide, so an area narrower than 60 px also catches taps up to 24 px beside its number. Gaps too narrow to tap are solid
ink.

## Install

[Download the latest release](https://github.com/predmore/inkbloom/releases/latest). Back up
`/home/root/.config/inkbloom/inkbloom.ini` before updating. Close InkBloom first.

### Local Vellum package (Paper Pro)

This is an **unsigned local APK**, not an Android application or a listing in the official Vellum index.
Only install a release you trust. Download the APK and SHA256SUMS from the same release,
verify the APK against the published checksum and copy it to the tablet. With Vellum and AppLoad
already installed, run on the tablet (replace the filename for later releases):

```sh
vellum add --allow-untrusted ./inkbloom-1.1.0-r0.apk
```

The flag is for this local package only. Do not disable signature checks globally.
Reload AppLoad and open InkBloom. Repeat with a newer APK to update; `vellum del inkbloom`
removes the package. Choose one installation method: move an existing manual InkBloom
folder outside AppLoad before switching to Vellum. Do not overwrite package-managed files.

### Manual AppLoad ZIP

You need a Paper Pro with developer mode, [xovi](https://github.com/asivery/xovi), qt-resource-rebuilder and AppLoad.

```
unzip dist/inkbloom-1.1.0.zip
scp -r inkbloom root@10.11.99.1:/home/root/xovi/exthome/appload/
```

Open AppLoad, tap its reload button once, then **InkBloom**. Update the same way. To leave, tap **Close** in the
gallery, or swipe from the top center to the middle and use AppLoad's bar.

Your colors are in `/home/root/.config/inkbloom/inkbloom.ini`; copy it to back them up. Progress from
1.0.0 and 1.0.1 is kept: where 1.1.0 splits an old area into several shapes, all of them get the old color. An older
version cannot read a drawing once 1.1.0 has saved it. To remove InkBloom, delete
`/home/root/xovi/exthome/appload/inkbloom` and, if you want the colors gone too, `/home/root/.config/inkbloom`.

## Build and test

```
./build.sh setup    # once: Qt's Python package into .deps/venv (needs uv and network)
./build.sh          # dist/inkbloom/ and dist/inkbloom-VERSION.zip (needs node and zip)
./build.sh test     # build, then all tests, headless; renders preview/*.png and the catalogue
```

- `tests/logic.test.mjs`: coloring rules, history, saves. `tests/art.test.mjs`: every area can be seen and hit, and
  1.0.1 progress (`tests/regions-1.0.1.json`) survives.
- `tests/test_ui.py`: the packaged `resources.rcc`, driven with mouse and touch events and checked by pixels; restarts
  and a kill right after a tap; paging; no redraw while idle. For each drawing it finds every enclosed white shape in
  the picture as drawn, checks that each is exactly one area, and finishes the drawing by numbers with one tap per area.
- `tools/emulate.py` (optional): the same package in AppLoad's own PC emulator with real X11 clicks. It needs Xvfb,
  bwrap, and rm-appload built with Qt 6.8 in `.deps/emulator`, with `_start.qml` set to 1620 x 2160.

`art/*.mjs` holds the drawings, `tools/build-art.mjs` turns them into `ui/Art.js` and places the numbers.
That tool also cuts areas that lines divide into separate ones (`sky`, `sky~2`, ...) and reports small ones.
To add drawings, list a page of four in `art/index.mjs`. Keep area ids stable: saves refer to them.
The cut parts are numbered from top to bottom, so changing a released drawing's lines can renumber them.

## AppLoad conventions used

Checked against rm-appload `df974a6` (loader source and its frontend-only example) and two working QML apps,
[guide-paper](https://github.com/weyfy/guide-paper) and [reGames](https://github.com/weyfy/reGames):
`manifest.json` + `icon.png` + binary `resources.rcc`; `loadsBackend: false`; a root item with `signal close` and
`unloading()`; relative imports, because the loader adds a random resource prefix; saves through `QtCore.Settings`
at a fixed path under `/home/root/.config`. No code was copied from them.

## Limits

- **Colors on the panel**: rose, green, mint, sky and gray were changed after a look at a real Paper Pro, where the old
  ones ran together. The new values are measured apart on screen, but not yet checked on the tablet. The previews show
  screen colors; the panel shows them differently. Speed, ghosting and palm touches of 1.1.0 are not tested there either.
- Upright only. Other window sizes scale the page; on small windows the buttons get small too.
- If the disk is full or not writable, the app cannot tell you that a save failed.
