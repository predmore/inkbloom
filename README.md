# InkBloom

An offline tap-to-fill coloring book for the reMarkable Paper Pro. It runs in
[AppLoad](https://github.com/asivery/rm-appload) (a xovi extension) and is plain QML and JavaScript: no helper
process, no network, no idle timers, no animation. It opens at once and fills in what takes longer: [the start](#the-start).

| Library | A category | Coloring by numbers | Free color |
|---|---|---|---|
| ![Library](preview/library.png) | ![A category](preview/drawings.png) | ![Coloring by numbers](preview/editor.png) | ![Free color](preview/castle-free.png) |

| A finished page | People | Picks | The first start |
|---|---|---|---|
| ![A finished page](preview/finished.png) | ![People](preview/people.png) | ![Picks](preview/picks.png) | ![The first start](preview/first.png) |

![All 521 drawings](preview/library-overview.png)

- **521 original drawings** in 20 categories, from 24 areas to 220: 100 easy (under 80 areas), 234 medium, 187 intricate (120 and more).
  Each one is a composition of its own, drawn to one [standard](docs/art-standard.md). Contact sheets: [wildlife](preview/sheets/wildlife.png), [birds](preview/sheets/birds.png),
  [ocean life](preview/sheets/ocean.png), [small wonders](preview/sheets/wonders.png), [pets](preview/sheets/pets.png),
  [flowers](preview/sheets/flowers.png), [garden corners](preview/sheets/gardens.png), [landscapes](preview/sheets/landscapes.png),
  [coast and harbor](preview/sheets/coast.png), [around the world](preview/sheets/travel.png), [architecture](preview/sheets/buildings.png),
  [cozy rooms](preview/sheets/interiors.png), [still life](preview/sheets/stilllife.png), [kitchen treats](preview/sheets/kitchen.png),
  [seasons](preview/sheets/seasons.png), [night and space](preview/sheets/sky.png), [storybook](preview/sheets/storybook.png),
  [journeys](preview/sheets/journeys.png), [stained glass](preview/sheets/glass.png), [patterns](preview/sheets/patterns.png).
- **Several people, one tablet**: tap the name at the top to add a person or to switch. Everyone has their own colors,
  history, favorites and progress, and their latest picture hangs beside their name for all to see. There are no passwords: it keeps pictures apart, it does not lock them.
- **Ways to find a picture**: the categories with their progress; Continue; Surprise, an unfinished picture by chance;
  Picks, eight hand-picked sets; Favorites; Started; and All. Every list has filters for level and state, and Back
  returns to the page and the filters you left.
- **Pictures show your own colors**, as last saved. Untouched pictures and areas are blank. Only the picture offered at the very
  first start is shown half colored, as an invitation; it opens blank.
- **The color bar** below a picture, as printers leave it on the edge of a sheet, fills with the colors you have used.
- **Free color**: pick one of fourteen colors including black and white, tap an area. Tap again with another color to change it, or use the eraser.
- **By numbers**: each area takes only its matching color. A wrong tap changes nothing and names the right color.
  The two ways are two pictures of their own; switch between them below the picture. When every number is done, a plaque
  with your name takes the place of the colors.
- **Pen only**, for a hand that rests on the picture: a button below it. When on, only the pen colors; fingers and palms do
  nothing on the picture and still work every button. A finger's tap there is answered in the status line. Off at first, and kept for each person.
- **Undo, Redo, Start over**: 200 steps, kept across restarts. Start over stands at the left, away from a resting right hand, asks first, and can be undone too.
- **Autosave after every tap**, separately for each person, drawing and mode.
- **Fits its window**: full screen, on its side, or in an AppLoad window. The picture gets the room; type and controls
  stay readable and large enough for a finger.

A set's progress is the mean of its drawings, each counted once with its better mode. It is rounded down and says 100%
only when all are complete. Every enclosed shape is an area of its own; a sliver narrower than about 3 mm is colored
together with the area beside it. The smallest areas have a spot 22 px (2.4 mm) wide, so an area narrower than 60 px also
catches taps up to 24 px beside its number (sizes at full screen).

## Install

> InkBloom 1.5.1 looks new and keeps what you have in 1.4: people, favorites and colored pictures, except in 26 drawings that were
> drawn again since. From 1.0–1.3 people and favorites stay, but **colored pictures start anew**, because 1.4 drew every picture again.

[Download the latest release](https://github.com/predmore/inkbloom/releases/latest). Back up
the folder `/home/root/.config/inkbloom` before updating. Close InkBloom first.

### Local Vellum package (Paper Pro)

This is an **unsigned local APK**, not an Android application or a listing in the official Vellum index.
Only install a release you trust. Download the APK and SHA256SUMS from the same release,
verify the APK against the published checksum and copy it to the tablet. With Vellum and AppLoad
already installed, run on the tablet (replace the filename
for later releases):

```sh
vellum add --allow-untrusted ./inkbloom-1.5.1-r0.apk
```

The flag is for this local package only. Do not disable signature checks globally.
Reload AppLoad and open InkBloom. Repeat with a newer APK to update; `vellum del inkbloom`
removes the package. Choose one installation method: move an existing manual InkBloom
folder outside AppLoad before switching to Vellum. Do not overwrite package-managed files.

### Manual AppLoad ZIP

You need a Paper Pro with developer mode, [xovi](https://github.com/asivery/xovi), qt-resource-rebuilder and AppLoad.

```
unzip dist/inkbloom-1.5.1.zip
scp -r inkbloom root@10.11.99.1:/home/root/xovi/exthome/appload/
```

Open AppLoad, tap its reload button once, then **InkBloom**. Update the same way. To leave, tap **Close** on the
first screen, or swipe from the top center to the middle and use AppLoad's bar.

### Your files, and updating from 1.0–1.3

Everything is in `/home/root/.config/inkbloom`; copy that folder to back it up.

| File | What it holds |
|---|---|
| `inkbloom.ini` | the names of the people and who is coloring |
| `artists/p1/index.ini` | one person's progress, favorites, last opened drawings and Pen only |
| `artists/p1/fox.ini` | one drawing of that person: colors and history of both modes |

1.4 has new drawings under the old titles, so colors saved by earlier versions fit no area any more. The people of 1.3 and
their favorites are taken over; progress starts at zero. Nothing old is deleted: the saves of 1.3 stay in `profiles/`, those of
1.0–1.2 in `inkbloom.ini`. Folders are named p1, p2, ... and never after a person; a number is not used twice. The app
cannot delete a person. To do it by hand, close InkBloom and delete their folder.

To remove InkBloom, delete `/home/root/xovi/exthome/appload/inkbloom` and, if you want the colors gone too,
`/home/root/.config/inkbloom`.

## Build and test

```
./build.sh setup    # once: Qt's Python package into .deps/venv (needs uv and network)
./build.sh          # dist/inkbloom/ and dist/inkbloom-VERSION.zip (needs node and zip)
./build.sh test     # build, then all tests, headless; also renders the screens in preview/. TEST_JOBS=4 sets how many at a time
./build.sh sheets   # build, then the contact sheets in preview/sheets
python3 tools/package.py    # after build.sh: dist/inkbloom-VERSION-r0.apk for Vellum
sh tools/check-package.sh   # installs and removes that APK in a throwaway Alpine container (needs Docker)
```

The drawings are built in parallel, and one that has not changed is not built again. From nothing, build and tests took
10 minutes on four cores, and a bit over one minute on 24 threads.

- `tests/logic.test.mjs`, `tests/library.test.mjs`: coloring, history, saves; people, progress, filters, damaged files.
- `tests/art.test.mjs`, `tests/drawings.test.mjs`: every area of every drawing can be seen and hit; released areas stay as
  they are (`tests/areas.json`); no two drawings share more than a third of their shapes. `tools/similar.py` compares how all drawings look, pair by pair.
- `tests/test_ui.py`: the packaged `resources.rcc`, driven with mouse and touch events and checked by pixels: restarts
  and a kill right after a tap, Pen only with a pen, fingers and a resting hand, two people, the change from 1.3, damaged files, all ways to find a picture, typing a name, the
  geometry of every screen in ten window sizes, no redraw while idle, bounded memory, and the start: taps, closing, hiding and
  resizing at every moment of it. For each of the 521 drawings it
  finds every enclosed white shape in the picture as drawn, checks that each is exactly one area, and finishes the
  drawing by numbers with one tap per area.
- `tools/fonts.py` (only to change them) makes the two typefaces in `ui/fonts`, cut to Latin letters.
- `tools/emulate.py` (optional): the same package in AppLoad's own PC emulator with real X11 clicks, full screen and in
  a window. It needs Xvfb, bwrap, and rm-appload built with Qt 6.8 in `.deps/emulator`, with `_start.qml` set to
  1620 x 2160, and that Qt in `.deps/qt`.

`art/scenes/*.mjs` holds the drawings, one file for each category, written with the small drawing language of `art/kit.mjs`; the
24 titles of 1.x are in `art/*.mjs`. [docs/art-standard.md](docs/art-standard.md) says what a page must be like and how to
get there; `tools/draft.sh wildlife wolf` shows a drawing being worked on in a second, `tools/review.sh OUT wildlife` makes large
sheets of line art to judge. To add a drawing, write a `scene` with a new id.
`tools/build-art.mjs` turns each into one file in `build/art`, places the numbers, and writes `ui/Catalog.js`, the
index the app keeps in memory. It cuts areas that lines divide into separate ones (`sky`, `sky~2`, ...), leaves out what
is hidden or too small to tap, closes hairline gaps between lines, and says repeated outlines only once. Saves refer to the ids of the
areas, so do not change a released drawing; after adding new ones run `node tests/art.mjs lock`.

The reasons for the look: [docs/ux-review-1.5.md](docs/ux-review-1.5.md), for the ways through the library
[docs/ux-review-1.3.md](docs/ux-review-1.3.md), and for the sizes [docs/ux-review-1.2.0.md](docs/ux-review-1.2.0.md).

Titles are set in a cut of [Young Serif](https://github.com/noirblancrouge/YoungSerif), everything else in one of
[Source Sans](https://github.com/adobe-fonts/source-sans), both under the [SIL Open Font License](ui/fonts/OFL.txt).

## The start

AppLoad's window stands still until `main.qml` is read and built, so that does as little as it can. In order:

1. The list of people is read, and the bar of the first screen is built: name, Switch, Close. That is the first frame.
2. The catalog and the active person's index are read. A lost index is put together again from their drawings, a hundred at a time.
3. The first screen is built between frames and shown in one piece, with empty frames where pictures go. Everything answers.
4. Blank pictures are read on another thread, colored ones painted one at a time. They all appear together, because on paper each change is a flash.
5. What a first start has to write is written. After that nothing runs, not even a timer.

So the screen changes three times: the bar, the rest, the pictures. A tap at any moment first reads what is still missing of 2, then
does what it says. The other screens are files of their own, read when they are opened, and fill their pictures as in 4.

`.deps/venv/bin/python tools/startup.py [FOLDER ...]` measures it, and compares builds. On a PC, medians in milliseconds from the tap on
the icon. Cold is the first opening after AppLoad has started or read its list again, when Qt compiles the files and keeps the
result on disk; warm is any later one. Five covers are colored, or all twenty:

| | first frame, 1.5.1 | now | every button, 1.5.1 | now | every picture, 1.5.1 | now | longest wait for an answer, 1.5.1 | now |
|---|---|---|---|---|---|---|---|---|
| cold, five | 540 | 203 | 540 | 409 | 663 | 512 | 115 | 103 |
| warm, five | 110 | 18 | 110 | 65 | 231 | 163 | 114 | 24 |
| cold, twenty | 570 | 206 | 570 | 386 | 992 | 726 | 416 | 77 |
| warm, twenty | 147 | 18 | 147 | 66 | 566 | 407 | 415 | 28 |

## AppLoad conventions used

Checked against rm-appload `df974a6` (loader source and its frontend-only example) and two working QML apps,
[guide-paper](https://github.com/weyfy/guide-paper) and [reGames](https://github.com/weyfy/reGames):
`manifest.json` + `icon.png` + binary `resources.rcc`; `loadsBackend: false`; a root item with `signal close` and
`unloading()`; relative imports, because the loader adds a random resource prefix; saves through `QtCore.Settings`
at a fixed path under `/home/root/.config`. Qt 6 opens no packaged file with XMLHttpRequest, so a drawing is read through
`Settings` as well, from its own file in the package. No code was copied from them.

### Pen and finger

Pen only tells them apart by the kind of event, not by the name of a device. On the tablet a finger or a palm arrives as a
touch event. The pen never does: AppLoad's own drawing surface (`FBController`) takes touch events as fingers and mouse
events as the pen. So a `MultiPointTouchArea` that ignores the mouse lies over the picture while Pen only is on. It takes
all touches, and the pen goes through to the `MouseArea` that colors in either setting. A handler for
`PointerDevice.Stylus` alone would miss the pen if the tablet's platform plugin, which is not public, reports it as a plain mouse.
The tests send the pen into Qt where a digitizer's plugin does (`QWindowSystemInterface::handleTabletEvent`), and as a plain mouse too.

## Limits

- **Pen only is not tested on a tablet yet**, neither the pen's way into the app nor a real palm.
- **1.5.1 is not tested on a tablet yet**: its speed there, ghosting and palm touches. On a PC a screen takes 50 to 75 ms
  and a tap about 20 ms, most of it the safe write to disk; the tablet is slower.
- **Colors on the panel**: rose, mint, sky and gray were changed after a look at a real Paper Pro, where the old ones ran
  together. Green is a true green (`#00be00`); the new mint and sky keep it apart from them. The values are measured apart
  on screen, but not yet checked on the tablet. The previews show screen colors; the panel shows them differently.
- Anyone can switch to anyone. A person cannot be deleted in the app.
- The name keys cover Latin letters with common accents. A connected keyboard can type others.
- The app does not turn with the tablet; a wide layout is used when AppLoad gives it a wide window.
- In AppLoad's smallest windows many areas are too small for a finger, and long titles end in dots.
- If the disk is full or not writable, the app cannot tell you that a save failed.
