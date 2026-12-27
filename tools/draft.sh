#!/bin/bash
# A quick look at drawings being worked on, without touching the app or any other category:
#   tools/draft.sh CATEGORY [id ...]     builds them and renders build/draft/CATEGORY/look.png (blank, up to 9 on a sheet)
#   LOOK=both ...    also colored;   CELL=1000 ...    larger
set -euo pipefail
cd "$(dirname "$0")/.."
export DRAFT=$1; shift; export QT_LOGGING_RULES='*=false'
[ $# -gt 0 ] || set -- $(node -e "import('./art/$([ $DRAFT = classics ] || echo scenes/)$DRAFT.mjs').then(m => console.log(m.default.map(d => d.id).join(' ')))")
node tools/build-art.mjs "$@"
n=$#; [ "${LOOK:-blank}" = both ] && n=$((n * 2)); c=${COLS:-$((n < 3 ? n : n == 4 ? 2 : 3))}
.deps/venv/bin/python tools/render.py sheet "build/draft/$DRAFT/look.png" "${CELL:-640}" "$c" "${LOOK:-blank}" "$@"
