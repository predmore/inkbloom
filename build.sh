#!/bin/bash
# Builds InkBloom for AppLoad.   ./build.sh setup   puts Qt's Python package into .deps/venv (needs uv, network once)
#   ./build.sh         dist/inkbloom (manifest.json, icon.png, resources.rcc) and dist/inkbloom-VERSION.zip
#   ./build.sh test    build, then every test, headless; also renders preview/*.png. TEST_JOBS: how many at a time
#   ./build.sh sheets  build, then the contact sheets in preview/sheets
# Needs node, zip and an rcc of Qt 6: from .deps/venv, or named by RCC=/path/to/rcc.
set -euo pipefail
cd "$(dirname "$0")"
export LC_ALL=C.UTF-8 PYTHONDONTWRITEBYTECODE=1 NUMPY_MADVISE_HUGEPAGE=0   # numpy: huge pages can stall for minutes on a machine with fragmented memory
py=.deps/venv/bin/python
if [ "${1:-}" = setup ]; then
  uv venv -q --allow-existing .deps/venv && uv pip install -q --python $py 'pyside6-essentials==6.8.3' 'python-xlib==0.33' numpy scipy; exit
fi
[ -n "${RCC:-}" ] || RCC=$(ls .deps/venv/lib/python*/site-packages/PySide6/Qt/libexec/rcc 2>/dev/null) || { echo "no rcc: run ./build.sh setup" >&2; exit 1; }
version=$(cat VERSION)
mkdir -p build
node tools/build-art.mjs          # build/art and ui/Catalog.js; only drawings that changed
$py tools/render.py thumbs         # build/thumb
{ echo '<RCC><qresource prefix="/">'; find ui -type f | LC_ALL=C sort | sed 's#.*#<file>&</file>#'
  find build/art build/thumb -name '*.ini' -o -name '*.png' | LC_ALL=C sort | sed 's#build/\(.*\)#<file alias="ui/\1">build/\1</file>#'; echo '</qresource></RCC>'; } > application.qrc
rm -rf dist && mkdir -p dist/inkbloom
"$RCC" --binary --compress-algo zlib -o dist/inkbloom/resources.rcc application.qrc
cp manifest.json icon.png dist/inkbloom/
(cd dist && zip -qrX "inkbloom-$version.zip" inkbloom)
echo "built dist/inkbloom-$version.zip ($(stat -c %s "dist/inkbloom-$version.zip") bytes)"
if [ "${1:-}" = test ]; then
  # Four lanes of independent work share TEST_JOBS processes: the rules and every drawing's geometry, the app's
  # screens (one process and one save folder for each test), every drawing finished by taps in the app, the likeness.
  jobs=${TEST_JOBS:-8}
  mkdir -p build/log; rm -f build/log/*
  bash tests/unit.sh
  { $py tests/test_ui.py list; for i in $(seq 1 $((jobs * 2))); do echo "drawings $i/$((jobs * 2))"; done; echo similar; } |
    LANES=$jobs xargs -P "$jobs" -d '\n' -I{} bash -c '
      t="{}"; log="build/log/${t//[\/ ]/-}.log"; py=.deps/venv/bin/python
      if [ "$t" = similar ]; then set -- tools/similar.py; else set -- tests/test_ui.py $t; fi
      timeout 900 $py "$@" > "$log" 2>&1 || { echo "FAILED $t"; tail -25 "$log"; exit 1; }'
  grep -h "^drawings" build/log/*.log | awk '{ s += $3; t += $5 } END { print s " of " t " drawings finished by numbers in the app" }'
  grep -h "closest looks" build/log/similar.log | cut -c1-160
  echo "$(ls build/log | grep -c UiTest) app tests, all tests passed"
fi
if [ "${1:-}" = sheets ]; then
  mkdir -p preview/sheets
  for c in $(node -e 'import("./tests/art.mjs").then(({ C }) => console.log(C.CATEGORIES.map(c => c.id).join(" ")))'); do
    $py tools/render.py sheet "preview/sheets/$c.png" 300 7 color "$c"
  done
  $py tools/render.py sheet preview/library-overview.png 66 26 color all
fi
