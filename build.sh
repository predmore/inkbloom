#!/bin/bash
# Builds InkBloom for AppLoad.   ./build.sh setup   puts Qt's Python package into .deps/venv (needs uv, network once)
#   ./build.sh         dist/inkbloom (manifest.json, icon.png, resources.rcc) and dist/inkbloom-VERSION.zip
#   ./build.sh test    build, then every test, headless; also renders preview/*.png and preview/catalogue.png
# Needs node, zip and an rcc of Qt 6: from .deps/venv, or named by RCC=/path/to/rcc.
set -euo pipefail
cd "$(dirname "$0")"
export LC_ALL=C.UTF-8 PYTHONDONTWRITEBYTECODE=1
py=.deps/venv/bin/python
if [ "${1:-}" = setup ]; then
  uv venv -q --allow-existing .deps/venv && uv pip install -q --python $py 'pyside6-essentials==6.8.3' 'python-xlib==0.33' numpy scipy; exit
fi
[ -n "${RCC:-}" ] || RCC=$(ls .deps/venv/lib/python*/site-packages/PySide6/Qt/libexec/rcc 2>/dev/null) || { echo "no rcc: run ./build.sh setup" >&2; exit 1; }
version=$(cat VERSION)
mkdir -p build
node tools/build-art.mjs
{ echo '<RCC><qresource prefix="/">'; find ui -type f | LC_ALL=C sort | sed 's#.*#<file>&</file>#'; echo '</qresource></RCC>'; } > application.qrc
rm -rf dist && mkdir -p dist/inkbloom
"$RCC" --binary --compress-algo zlib -o dist/inkbloom/resources.rcc application.qrc
cp manifest.json icon.png dist/inkbloom/
(cd dist && zip -qrX "inkbloom-$version.zip" inkbloom)
echo "built dist/inkbloom-$version.zip ($(stat -c %s "dist/inkbloom-$version.zip") bytes)"
if [ "${1:-}" = test ]; then
  # Each UI test is its own process with its own save file, up to sixteen at a time.
  node --test tests/*.test.mjs & unit=$!
  $py tools/catalogue.py preview/catalogue.png & sheet=$!
  $py - <<'P' | xargs -P "${TEST_JOBS:-8}" -n 1 timeout 240 $py tests/test_ui.py
import sys; sys.path.insert(0, 'tests')
import test_ui
print(*('UiTest.' + n for n in sorted(dir(test_ui.UiTest)) if n.startswith('test_')), sep='\n')
P
  wait $unit; wait $sheet
  echo "all tests passed"
fi
