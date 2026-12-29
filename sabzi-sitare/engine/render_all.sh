#!/bin/bash
# render every built episode to videos/<id>.mp4 (4 in parallel)
cd "$(dirname "$0")"
mkdir -p ../build/logs ../videos
ls -d ../build/[0-9][0-9]_* | xargs -P 4 -I{} sh -c 'id=$(basename {}); [ -s ../videos/$id.mp4 ] || node render/main.js {} --out ../videos/$id.part.mp4 --preset fast --crf 20 --threads 1 > ../build/logs/$id.log 2>&1 && mv ../videos/$id.part.mp4 ../videos/$id.mp4; echo "finished $id"'
echo ALLDONE
