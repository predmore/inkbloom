#!/bin/bash
# The tests without a screen, side by side. TEST_JOBS: how many at a time.
set -euo pipefail
cd "$(dirname "$0")/.."
jobs=${TEST_JOBS:-8}
{ echo "node --test --test-reporter=tap tests/art.test.mjs tests/library.test.mjs tests/logic.test.mjs"; for i in $(seq 1 "$jobs"); do echo "ART_SHARD=$i/$jobs node --test --test-reporter=tap tests/drawings.test.mjs"; done; } |
  xargs -P "$jobs" -d '\n' -I{} bash -c 'out=$({} 2>&1) && echo "$out" | grep -E "^# pass|most shapes" || { echo "$out" | grep -A12 "^not ok" | head -60; exit 1; }'
