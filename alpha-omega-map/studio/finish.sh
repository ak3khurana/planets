#!/bin/bash
# finish.sh <video.mp4> <mix.wav> <out.mp4> [watermark 1|0] [overlay.mov] [crf] [x264 preset]
# Upscales the 720p render to 1080p, lays the graphics layer on top, burns in the monogram watermark
# (top-right, 4% inset) and adds the mix.
set -e
V="$1"; A="$2"; O="$3"; WM="${4:-1}"; OV="$5"; CRF="${6:-18}"; PRESET="${7:-slow}"
HERE="$(cd "$(dirname "$0")" && pwd)"
IN=(-i "$V" -i "$A" -i "$HERE/web/assets/brand/watermark_1080.png")
F="[0:v]scale=1920:1080:flags=lanczos,unsharp=5:5:0.35[v0]"
L="v0"
if [ -n "$OV" ]; then IN+=(-i "$OV"); F="$F;[$L][3:v]overlay=0:0:format=auto[v1]"; L="v1"; fi
if [ "$WM" = "1" ]; then F="$F;[$L][2:v]overlay=W-w-77+8:43-8[v2]"; L="v2"; fi
ffmpeg -y -loglevel error "${IN[@]}" -filter_complex "$F" -map "[$L]" -map 1:a -c:v libx264 -preset "$PRESET" -crf "$CRF" \
  -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
echo "wrote $O"
