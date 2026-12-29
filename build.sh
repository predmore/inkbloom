#!/bin/bash
# Builds InkBloom for AppLoad. docs/build.md walks through the steps.
#
#   ./build.sh setup        once: installs what the build needs, Qt's Python package, into .deps/venv
#   ./build.sh setup test   the same, and what the tests and the other scripts in tools need
#   ./build.sh              builds dist/inkbloom/ and dist/inkbloom-VERSION.zip
#   ./build.sh test         builds, then runs every test (tests/run.sh)
#   ./build.sh sheets       builds, then draws the contact sheets in preview/sheets (tools/sheets.sh)
#
# Needs bash, node, zip and python3. Only `setup` uses the network.
# RCC=/path/to/rcc names another resource compiler of Qt 6 than the one `setup` installs.
set -euo pipefail
cd "$(dirname "$0")"

export LC_ALL=C.UTF-8              # the same sorting and text encoding on every machine
export PYTHONDONTWRITEBYTECODE=1   # no __pycache__ folders in the source

venv=.deps/venv
python=$venv/bin/python

build_packages=(pyside6-essentials==6.8.3)
test_packages=(numpy scipy python-xlib==0.33)

usage() {
  echo "usage: ./build.sh [setup [test] | test | sheets]" >&2
  exit 2
}

# Creates a virtual environment and installs the named Python packages, with uv if there is one.
setup() {
  if command -v uv >/dev/null; then
    uv venv --quiet --allow-existing "$venv"
    uv pip install --quiet --python "$python" "$@"
  else
    python3 -m venv "$venv"
    "$python" -m pip install --quiet --disable-pip-version-check "$@"
  fi
}

# Prints the path of Qt's resource compiler.
find_rcc() {
  if [ -n "${RCC:-}" ]; then
    echo "$RCC"
    return
  fi
  local rcc
  for rcc in "$venv"/lib/python*/site-packages/PySide6/Qt/libexec/rcc; do
    if [ -x "$rcc" ]; then
      echo "$rcc"
      return
    fi
  done
  echo "no rcc: run ./build.sh setup" >&2
  return 1
}

# Prints the list of files to pack, in the format of rcc. The app finds a file under its alias.
list_resources() {
  echo '<RCC><qresource prefix="/">'
  # The app itself, under the same names.
  find ui -type f | LC_ALL=C sort |
    sed 's#.*#<file>&</file>#'
  # What the build made: build/art/fox.ini becomes ui/art/fox.ini, build/thumb/fox.png ui/thumb/fox.png.
  find build/art build/thumb -name '*.ini' -o -name '*.png' | LC_ALL=C sort |
    sed 's#build/\(.*\)#<file alias="ui/\1">build/\1</file>#'
  echo '</qresource></RCC>'
}

case "$*" in
  setup)
    setup "${build_packages[@]}"
    exit
    ;;
  'setup test')
    setup "${build_packages[@]}" "${test_packages[@]}"
    exit
    ;;
  '' | test | sheets) ;;
  *) usage ;;
esac

rcc=$(find_rcc)
version=$(cat VERSION)
mkdir -p build

# 1. The drawings: art/*.mjs -> build/art/<id>.ini, and their index ui/Catalog.js.
node tools/build-art.mjs

# 2. Their blank thumbnails: build/art/<id>.ini -> build/thumb/<id>.png.
"$python" tools/render.py thumbs

# 3. The app, the drawings and the thumbnails in one file.
rm -rf dist
mkdir -p dist/inkbloom
list_resources > application.qrc
"$rcc" --binary --compress-algo zlib -o dist/inkbloom/resources.rcc application.qrc

# 4. The two files AppLoad reads beside it.
cp manifest.json icon.png dist/inkbloom/

# 5. The same folder as a ZIP, to install by hand.
zip_name=inkbloom-$version.zip
(cd dist && zip -qrX "$zip_name" inkbloom)
echo "built dist/$zip_name ($(stat -c %s "dist/$zip_name") bytes)"

case "${1:-}" in
  test) bash tests/run.sh ;;
  sheets) bash tools/sheets.sh ;;
esac
