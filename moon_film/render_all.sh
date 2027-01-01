#!/usr/bin/env bash
# Render all 1800 frames in 4 parallel segments, concatenate, and mux the final mix.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build
N=1800; W=${WORKERS:-4}; STEP=$(( (N + W - 1) / W ))
rm -f build/seg*.mp4 build/list.txt
for i in $(seq 0 $((W - 1))); do
  a=$(( i * STEP )); b=$(( a + STEP )); [ $b -gt $N ] && b=$N
  node render.mjs $a $b build/seg$i.mp4 &
  echo "file 'seg$i.mp4'" >> build/list.txt
done
wait
ffmpeg -y -loglevel error -f concat -safe 0 -i build/list.txt -c copy build/video.mp4
ffmpeg -y -loglevel error -i build/video.mp4 -i audio/final_mix.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest The_Moon_That_Never_Changed.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact The_Moon_That_Never_Changed.mp4
