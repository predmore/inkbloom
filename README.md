<h1 align="center">InkBloom</h1>

<p align="center"><b>A calm coloring book for the reMarkable Paper Pro. Pick a color, tap a shape, watch the page fill.</b></p>

<p align="center">
  <img src="docs/showcase/hero.webp" width="900" alt="InkBloom on a Paper Pro: a finished lighthouse by the sea with the fourteen colors below it, between an owl in free color and a koi pond by numbers">
</p>

InkBloom turns a Paper Pro into a coloring book the whole household can share. There are hundreds of pages, from a quick
picture for a child to an intricate one for a quiet evening, and everyone has pages and colors of their own. It works offline,
with nothing to sign up for and nothing that hurries you.

- **521 original drawings in 20 categories**: animals, flowers, landscapes, cozy rooms, storybook scenes, stained glass and more, each marked easy, medium or intricate.
- **Free color**: fourteen colors, black and white among them. Tap an area to fill it, tap it with another color to change it, or use the eraser.
- **Color by numbers**: every area takes only its own color. A wrong tap changes nothing and names the right one.
- **Several people, one tablet**: each person has their own pictures, favorites and progress.
- **Saved after every tap**: close it whenever you like and carry on later. Undo and Redo survive a restart too.
- **Pen only**: made for a hand that rests on the picture. Turn it on, and only the pen colors. ([Not yet tried on a real tablet](#limits).)
- **Start over asks first**, and even that can be undone.
- **Made to open quickly**: the top bar comes first, then the page, then its pictures.
- **Offline and quiet**: no network, no ads, no accounts, no animation, and no timer running while you look at your page.

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/showcase/library.webp" alt="The library: the picture you are working on, and twenty categories"><br><b>The library.</b> Continue where you left off, or choose from twenty categories.</td>
    <td width="50%" align="center"><img src="docs/showcase/category.webp" alt="The category Around the World, with filters for level and state"><br><b>A category.</b> Filter by level, or by new, started and finished.</td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/showcase/numbers.webp" alt="A koi pond, partly colored by numbers"><br><b>Color by numbers.</b> A check appears when a color is done.</td>
    <td width="50%" align="center"><img src="docs/showcase/people.webp" alt="The list of people, each with their latest picture"><br><b>People.</b> Everyone's latest picture hangs beside their name.</td>
  </tr>
</table>

<sub>These are the app's own screens in a frame drawn for this page. They show screen colors; the Paper Pro's color e-ink shows them differently.</sub>

See [all 521 drawings on one sheet](preview/library-overview.png), or [category by category](#the-drawings).

## Install

You need a reMarkable Paper Pro with developer mode, [xovi](https://github.com/asivery/xovi), qt-resource-rebuilder and
[AppLoad](https://github.com/asivery/rm-appload). InkBloom opens from AppLoad.

Get the files from the [latest release](https://github.com/predmore/inkbloom/releases/latest) and choose **one** of the two ways
below. In the commands, put the number of the release, such as `1.2.3`, in place of `VERSION`.

> **Updating?** Close InkBloom and back up `/home/root/.config/inkbloom` first. An update from 1.4 or 1.5 keeps people, favorites and
> colored pictures. Many drawings were mended since, though: a part that is new or has another color by numbers is blank again, a color
> can sit on the part beside it, and drawings that were drawn anew start blank. From 1.0–1.3 **colored pictures start anew**, because 1.4 drew
> every picture again; the people and favorites of 1.3 stay. [More about your files](#your-files).

### With Vellum

[Vellum](https://github.com/vellum-dev/vellum) is a package manager for reMarkable tablets. InkBloom is **not in the official Vellum index yet**; a package submission is being prepared. Until it is accepted,
`vellum add inkbloom` will not find it, and you install the APK from the release instead. It is an unsigned local package
for Vellum, not an Android app, so only install one you trust.

Download `inkbloom-VERSION-r0.apk` and `SHA256SUMS` from the same release and compare the checksum. Copy the APK to the tablet and,
with Vellum and AppLoad already installed, run there:

```sh
vellum add --allow-untrusted ./inkbloom-VERSION-r0.apk
```

The flag is for this one package; do not turn signature checks off globally. Reload AppLoad and open **InkBloom**. To update, do the same
with a newer APK. `vellum del inkbloom` removes it.

If you installed the ZIP before, move its InkBloom folder out of AppLoad first, and do not overwrite files that Vellum manages.

### With the ZIP

On your computer, with the tablet connected by USB:

```sh
unzip inkbloom-VERSION.zip
scp -r inkbloom root@10.11.99.1:/home/root/xovi/exthome/appload/
```

Open AppLoad, tap its reload button once, then **InkBloom**. Update the same way. To remove it, delete
`/home/root/xovi/exthome/appload/inkbloom`.

To leave InkBloom, tap **Close** on the first screen, or swipe from the top center to the middle and use AppLoad's bar.

### Your files

Everything is in `/home/root/.config/inkbloom`. Copy that folder to back it up; delete it only if you want the colors gone too.

| File | What it holds |
|---|---|
| `inkbloom.ini` | the names of the people and who is coloring |
| `artists/p1/index.ini` | one person's progress, favorites, last opened drawings and Pen only |
| `artists/p1/fox.ini` | one drawing of that person: colors and history of both modes |

Folders are named p1, p2, ... and never after a person; a number is not used twice. The app cannot delete a person. To do it
by hand, close InkBloom and delete their folder.

1.4 has new drawings under the old titles, so colors saved by 1.0–1.3 fit no area any more. The people of 1.3 and their favorites are taken over;
progress starts at zero. Nothing old is deleted: the saves of 1.3 stay in `profiles/`, those of 1.0–1.2 in `inkbloom.ini`.

## Good to know

- **Free color and By numbers are two pictures of their own.** Switch between them below the picture. When every number is
  done, a plaque with your name takes the place of the colors.
- **Pictures show your own colors**, as last saved. Untouched pictures are blank. Only the picture offered at the very first start is
  shown half colored, as an invitation; it opens blank.
- **The color bar** below a picture, as printers leave it on the edge of a sheet, fills with the colors you have used.
- **Finding a picture**: the categories; Continue; Surprise, an unfinished picture by chance; Picks, eight hand-picked sets;
  Favorites; Started; and All. Back returns to the page and the filters you left.
- **People** have no passwords. This keeps pictures apart, it does not lock them. Tap the name at the top to add a person or to switch.
- **Pen only** is a button below the picture, off at first and kept for each person. Fingers and palms then do nothing on the
  picture, still work every button, and a finger's tap on the picture is answered in the status line.
- **Undo** goes back 200 steps. Start over stands at the left, away from a resting right hand.
- **Progress** of a set is the mean of its drawings, each counted once with its better mode. It is rounded down and says 100% only
  when all are complete.
- **Small areas**: every enclosed shape is an area of its own; a sliver narrower than about 3 mm is colored together with the area
  beside it. The smallest areas have a spot 22 px (2.4 mm) wide, so an area narrower than 60 px also catches taps up to 24 px
  beside its number (sizes at full screen).
- **Windows**: it runs full screen, on its side, or in an AppLoad window.

## Limits

- **Pen only is not tested on a tablet yet**, neither the pen's way into the app nor a real palm.
- **1.5.2 is not tested on a tablet yet**: its speed there, ghosting and palm touches. On a PC a screen takes 50 to 75 ms
  and a tap about 20 ms, most of it the safe write to disk; the tablet is slower.
- **Colors on the panel**: rose, mint, sky and gray were changed after a look at a real Paper Pro, where the old ones ran
  together. Green is a true green (`#00be00`); the new mint and sky keep it apart from them. The values are measured apart
  on screen, but not yet checked on the tablet. The previews show screen colors; the panel shows them differently.
- Anyone can switch to anyone. A person cannot be deleted in the app.
- The name keys cover Latin letters with common accents. A connected keyboard can type others.
- The app does not turn with the tablet; a wide layout is used when AppLoad gives it a wide window.
- In AppLoad's smallest windows many areas are too small for a finger, and long titles end in dots.
- If the disk is full or not writable, the app cannot tell you that a save failed.

## The drawings

From 30 areas to 219: 94 easy (under 80 areas), 235 medium, 192 intricate (120 and more). Each one is a composition of its own,
drawn to one [standard](docs/art-standard.md).

[wildlife](preview/sheets/wildlife.png) · [birds](preview/sheets/birds.png) · [ocean life](preview/sheets/ocean.png) · [small wonders](preview/sheets/wonders.png) · [pets](preview/sheets/pets.png) · [flowers](preview/sheets/flowers.png) · [garden corners](preview/sheets/gardens.png) · [landscapes](preview/sheets/landscapes.png) · [coast and harbor](preview/sheets/coast.png) · [around the world](preview/sheets/travel.png) · [architecture](preview/sheets/buildings.png) · [cozy rooms](preview/sheets/interiors.png) · [still life](preview/sheets/stilllife.png) · [kitchen treats](preview/sheets/kitchen.png) · [seasons](preview/sheets/seasons.png) · [night and space](preview/sheets/sky.png) · [storybook](preview/sheets/storybook.png) · [journeys](preview/sheets/journeys.png) · [stained glass](preview/sheets/glass.png) · [patterns](preview/sheets/patterns.png)

## Build and test

InkBloom is plain QML and JavaScript, without a helper process.

```
./build.sh setup    # once: Qt's Python package into .deps/venv, with uv or else python3 and pip (needs network)
./build.sh          # dist/inkbloom/ and dist/inkbloom-VERSION.zip (needs node and zip)

./build.sh setup test   # once, for the tests and other tools: also numpy, scipy and python-xlib
./build.sh test     # build, then all tests, headless; also renders the screens in preview/. TEST_JOBS=4 sets how many at a time
./build.sh sheets   # build, then the contact sheets in preview/sheets
.deps/venv/bin/python tools/showcase.py   # after build.sh test: the framed screens above, in docs/showcase
python3 tools/package.py    # after build.sh: dist/inkbloom-VERSION-r0.apk for Vellum
sh tools/check-package.sh   # installs and removes that APK in a throwaway Alpine container (needs Docker)
```

**[How the build works](docs/build.md)** walks through the build step by step, with every file that runs in it.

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
sheets of line art to judge. `tools/areas.py OUT wildlife` shows what each tap fills, and lists what is joined or was left out. To add a drawing, write a `scene` with a new id.
`tools/build-art.mjs`, with its parts in `tools/art`, turns each into one file in `build/art`, places the numbers, and writes `ui/Catalog.js`, the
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

| | first frame, 1.5.1 | 1.5.2 | every button, 1.5.1 | 1.5.2 | every picture, 1.5.1 | 1.5.2 | longest wait for an answer, 1.5.1 | 1.5.2 |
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

## License

[MIT](LICENSE). InkBloom is an independent project, not made or endorsed by reMarkable.
