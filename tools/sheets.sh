#!/bin/bash
# Draws the contact sheets in preview/ from what ./build.sh has built. Called by ./build.sh sheets.
set -euo pipefail
cd "$(dirname "$0")/.."

python=.deps/venv/bin/python
list_categories='
  import("./tests/art.mjs").then(({ C }) => {
    for (const category of C.CATEGORIES) console.log(category.id)
  })'

mkdir -p preview/sheets
for category in $(node -e "$list_categories"); do
  "$python" tools/render.py sheet "preview/sheets/$category.png" 300 7 color "$category"
done
"$python" tools/render.py sheet preview/library-overview.png 66 26 color all
