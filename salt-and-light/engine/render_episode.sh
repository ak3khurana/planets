#!/usr/bin/env bash
# Build one episode end to end:  engine/render_episode.sh episodes/s01e01-the-whisper [workers]
# Output: video/<episode>.mp4 (1080p30, H.264 + AAC, soft subtitles, chapters)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
EP_DIR="$(cd "$1" && pwd)"
EP="$(basename "$EP_DIR")"
WORKERS="${2:-3}"
BUILD="$ROOT/build/$EP"
OUT="$ROOT/video"
mkdir -p "$OUT" "$BUILD/chunks"

echo "== 1/3 voices, music, timeline"
python3 "$ROOT/engine/build_audio.py" "$EP_DIR"

FRAMES=$(python3 -c "import json;t=json.load(open('$BUILD/timeline.json'));print(int(t['duration']*t['fps']))")
echo "== 2/3 rendering $FRAMES frames with $WORKERS workers"
PER=$(( (FRAMES + WORKERS - 1) / WORKERS ))
pids=()
: > "$BUILD/chunks/list.txt"
for ((i=0; i<WORKERS; i++)); do
  S=$(( i * PER )); E=$(( S + PER )); (( E > FRAMES )) && E=$FRAMES
  F="$BUILD/chunks/part$i.mp4"
  echo "file '$F'" >> "$BUILD/chunks/list.txt"
  ( cd "$ROOT/engine" && X264_THREADS=1 node render/index.mjs "$BUILD" video "$S" "$E" "$F" ) &
  pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done

echo "== 3/3 muxing"
ffmpeg -y -v error -f concat -safe 0 -i "$BUILD/chunks/list.txt" -i "$BUILD/audio.wav" -i "$BUILD/subtitles.srt" -i "$BUILD/chapters.txt" \
  -map 0:v -map 1:a -map 2:s -map_metadata 3 -c:v copy \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -c:s mov_text \
  -metadata title="Salt & Light - $EP" -metadata:s:s:0 language=eng -movflags +faststart -shortest "$OUT/$EP.mp4"
ls -la "$OUT/$EP.mp4"
