#!/usr/bin/env bash
# Render one episode and run every picture check from STANDARDS.md, logging to build/<ep>/qa/.
#
# usage: tools/produce.sh ep002 [--workers 4] [--style 2] [--resume]   (--resume: keep the chunks a crashed render finished)
#   1. makes sure the static server on :8765 is up (starts one rooted at video/ if not)
#   2. node render.cjs <ep>            -> out/<ep>.mp4 (+ .en.srt, chapters)
#   3. lib/flashcheck.py               photosensitivity screen (must say PASS)
#   4. tools/visualqa.py               colourfulness / saturation / neon / warmth
#   5. tools/pacing.cjs                average shot length and shots under 1 s
# Prints a one-screen summary at the end. Exit status is non-zero if the render or the flash check fails.
set -uo pipefail
cd "$(dirname "$0")/.."
EP=${1:?usage: tools/produce.sh epNNN [--workers N] [--style 2]}; shift
WORKERS=4; STYLE=; RESUME=
while [ $# -gt 0 ]; do
  case $1 in
    --workers) WORKERS=$2; shift 2;;
    --style) STYLE=$2; shift 2;;
    --resume) RESUME=--resume; shift;;
    *) echo "unknown option $1"; exit 2;;
  esac
done
QA=build/$EP/qa; mkdir -p "$QA" out
if [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8765/engine/index.html)" != 200 ]; then
  echo "starting the static server on :8765"
  nohup python3 -m http.server 8765 --bind 127.0.0.1 > /dev/null 2>&1 &
  sleep 1.5
fi
t0=$(date +%s)
echo "== render $EP (workers $WORKERS${STYLE:+, style $STYLE})"
STYLE=$STYLE node render.cjs "$EP" --workers "$WORKERS" $RESUME 2>&1 | tee "$QA/render.log" | grep -v '^frame' | tail -20
rc=${PIPESTATUS[0]}
[ "$rc" = 0 ] && [ -s "out/$EP.mp4" ] || { echo "render failed ($rc); see $QA/render.log"; exit 1; }
echo "== flash check";  python3 lib/flashcheck.py "out/$EP.mp4" > "$QA/flash.txt" 2>&1; frc=$?; tail -4 "$QA/flash.txt"
echo "== colour";       python3 tools/visualqa.py "out/$EP.mp4" --report "$QA/visualqa.txt" > /dev/null 2>&1; tail -8 "$QA/visualqa.txt"
echo "== pacing";       node tools/pacing.cjs "$EP" > "$QA/pacing.txt" 2>&1; tail -6 "$QA/pacing.txt"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "out/$EP.mp4")
echo "== $EP: $(printf '%.1f' "$dur") s, $(du -h "out/$EP.mp4" | cut -f1), rendered in $(( ($(date +%s) - t0) / 60 )) min; logs in $QA/"
exit $frc
