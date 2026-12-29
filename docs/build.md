# How the build works

This walks through everything that runs between the source and the package, in order. InkBloom has no compiled code: the
package is QML, JavaScript, fonts, and drawings that the build turns from code into data.

```sh
./build.sh setup   # once, uses the network
./build.sh         # offline
```

It needs bash, node (18.14 or newer), zip and python3 with its `venv` module. The result is `dist/inkbloom/`:

| File | What it is |
|---|---|
| `manifest.json`, `icon.png` | copied from the source, for AppLoad |
| `resources.rcc` | everything else, in Qt's resource format |

`dist/inkbloom-VERSION.zip` is the same folder again, to install by hand.

## Setup

`./build.sh setup` creates a Python virtual environment in `.deps/venv` and installs one package from PyPI,
`pyside6-essentials` 6.8.3, with its own dependency `shiboken6`. The build uses two things in it: Qt's resource compiler
`rcc`, and Qt's painter for the thumbnails. It installs with [uv](https://github.com/astral-sh/uv) if that is there, else with `python3 -m venv` and pip.

`./build.sh setup test` also installs numpy, scipy and python-xlib. Only the tests and some scripts in `tools` that are
not part of the build use them.

To use an environment of your own instead, have it at `.deps/venv` with `pyside6-essentials` in it, and skip the setup.

## Build

`./build.sh` does five things.

**1. Build the drawings**: `node tools/build-art.mjs`

A drawing is a small program in `art/` that says which shapes lie on top of each other. This step runs these programs, finds
the areas a finger can color, and writes one file for each drawing, `build/art/<id>.ini`. It also writes the index of all
drawings, `ui/Catalog.js`; that file is in the repository too, and comes out the same if no drawing has changed. It uses only
modules that come with node; there is no npm package.

**2. Draw the thumbnails**: `python tools/render.py thumbs`

Paints each `build/art/<id>.ini` as a small blank picture, `build/thumb/<id>.png`.

**3. Pack the resources**: `rcc`

`build.sh` lists all files of `ui/`, the `.ini` files of `build/art/` and the `.png` files of `build/thumb/` in
`application.qrc`, and `rcc` packs them into `resources.rcc`. It is an archive; nothing is compiled.

**4. Copy** `manifest.json` and `icon.png`.

**5. Zip** the folder.

Steps 1 and 2 skip what has not changed since the last build. Delete `build/` to start from nothing; that takes one to
a few minutes, depending on the number of cores.

## The files that run

| File | What it does |
|---|---|
| `build.sh` | the steps above |
| `tools/build-art.mjs` | step 1: finds the drawings that changed, gives them to worker threads, writes the index |
| `tools/art/*.mjs` | its parts; the top of `build-art.mjs` lists them |
| `tests/load.mjs` | lets node run `ui/Geo.js`, the app's own geometry, so that build and app agree on what a tap hits |
| `art/index.mjs`, `art/classics.mjs` | the list of all drawings |
| `art/kit.mjs` | the language the drawings are written in; it only passes on the names from `scene`, `outlines` and `motifs` |
| `art/scene.mjs` | collects the shapes of one drawing |
| `art/shapes.mjs`, `art/outlines.mjs` | circles, curves, outlines from points |
| `art/clip.mjs` | cuts one shape with another, for `scene` and `outlines` |
| `art/motifs.mjs` | things that many drawings use: trees, flowers, houses |
| `art/scenes/*.mjs`, the other `art/*.mjs` | the 521 drawings |
| `tools/render.py` | step 2 |

The drawings are content, much like the pictures of another app: long lists of coordinates, with one function call for each
shape. They import nothing but the files named here, and neither read nor write files.

### From a drawing to its file

`tools/art/drawing.mjs` does this for one drawing:

1. Each shape becomes a path text such as `M 0 0 L 10 0 L 10 10 Z`, without points it does not need (`paths.mjs`,
   `simplify.mjs`).
2. All shapes and black lines are painted, in order, onto a grid of 600 x 600 cells (`grid.mjs`).
3. What remains visible of each shape is divided into the parts that black lines enclose. Each part big enough for a finger
   becomes an area with a place for its number; smaller ones join a neighbor (`regions.mjs`).
4. Some findings call for a change, after which steps 2 and 3 run again: a hidden shape is left out, a hole is given to the
   shape next to it, and a gap between two lines that nearly meet is closed with a dot (`gaps.mjs`).
5. The areas, lines and numbers are written as JSON inside an `.ini` file, because the app reads it with Qt's `Settings`.

## Not part of the build

`tests/`, except for `load.mjs`, and every other script in `tools/`. `tools/package.py` makes the APK of a release from `dist/inkbloom/`.
