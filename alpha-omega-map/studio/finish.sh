#!/bin/bash
# finish.sh <video.mp4> <mix.wav> <out.mp4> [watermark 1|0]
# Upscales the 720p render to 1080p, burns in the monogram watermark (top-right, 4% inset) and adds the mix.
set -e
V="$1"; A="$2"; O="$3"; WM="${4:-1}"
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ "$WM" = "1" ]; then
  ffmpeg -y -loglevel error -i "$V" -i "$A" -i "$HERE/web/assets/brand/watermark_1080.png" \
    -filter_complex "[0:v]scale=1920:1080:flags=lanczos,unsharp=5:5:0.35[v];[v][2:v]overlay=W-w-77+8:43-8[o]" \
    -map "[o]" -map 1:a -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
else
  ffmpeg -y -loglevel error -i "$V" -i "$A" -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.35" \
    -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
fi
echo "wrote $O"
