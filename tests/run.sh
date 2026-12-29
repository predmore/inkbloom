#!/bin/bash
# Runs every test, without a screen, on what ./build.sh has built. Called by ./build.sh test.
# Also renders the pictures in preview/. TEST_JOBS sets how many tests run at a time.
set -euo pipefail
cd "$(dirname "$0")/.."
export LC_ALL=C.UTF-8 PYTHONDONTWRITEBYTECODE=1
export NUMPY_MADVISE_HUGEPAGE=0 # huge pages can stall numpy for minutes when memory is fragmented

python=.deps/venv/bin/python
jobs=${TEST_JOBS:-8}
shards=$((jobs * 2))

if ! "$python" -c 'import numpy, scipy' 2>/dev/null; then
  echo "the tests need more packages: run ./build.sh setup test" >&2
  exit 1
fi

# Prints one line for each job: a test of the app's screens (each has a process and a save folder of
# its own), a share of the drawings to be finished by taps in the app, or the search for lookalikes.
list_jobs() {
  "$python" tests/test_ui.py list
  for shard in $(seq 1 "$shards"); do
    echo "drawings $shard/$shards"
  done
  echo similar
}

# Runs one of these jobs. Its output goes to a log, and is shown only if it fails.
run_job() {
  local job=$1
  local log="build/log/${job//[\/ ]/-}.log"
  local command
  if [ "$job" = similar ]; then
    command=("$python" tools/similar.py)
  else
    read -ra command <<< "$python tests/test_ui.py $job"
  fi
  if ! timeout 900 "${command[@]}" > "$log" 2>&1; then
    echo "FAILED $job"
    tail -25 "$log"
    return 1
  fi
}
export -f run_job
export python

mkdir -p build/log
rm -f build/log/*

# The rules of the app, and the geometry of every drawing.
bash tests/unit.sh

# Everything that needs the app.
list_jobs | xargs -P "$jobs" -d '\n' -I{} bash -c 'run_job "$1"' run_job {}

grep -h "^drawings" build/log/*.log |
  awk '{ s += $3; t += $5 } END { print s " of " t " drawings finished by numbers in the app" }'
grep -h "closest looks" build/log/similar.log | cut -c1-160
echo "$(find build/log -name '*UiTest*' | wc -l) app tests, all tests passed"
