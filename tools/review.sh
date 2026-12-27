#!/bin/bash
# Large line-art sheets to judge the drawings by, up to nine on each:   tools/review.sh OUTDIR CATEGORY [id ...]
# Draws from the drafts of tools/draft.sh.
set -euo pipefail
cd "$(dirname "$0")/.."
out=$1; export DRAFT=$2 QT_LOGGING_RULES='*=false'; shift 2; mkdir -p "$out"
node tools/build-art.mjs "$@" > /dev/null
[ $# -gt 0 ] || set -- $(node -e "import('./art/$([ $DRAFT = classics ] || echo scenes/)$DRAFT.mjs').then(m => console.log(m.default.map(d => d.id).join(' ')))")
printf '%s\n' "$@" | xargs -n 9 | nl -w1 -s' ' | xargs -P 4 -L 1 bash -c '.deps/venv/bin/python tools/render.py sheet "$0/$DRAFT-$1.png" 640 3 blank "${@:2}"' "$out"
