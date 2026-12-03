#!/bin/bash
# Render film Iman: frames -> out/iman_frames_1920x1080 -> out/iman_video.mp4 (tanpa audio). Resumable.
#   bash scripts/render_iman.sh [workers=3] [w=1920] [h=1080] [fps=24] [dur=141.94]
cd "$(dirname "$0")/.." || exit 1
WK=${1:-3}; WW=${2:-1920}; HH=${3:-1080}; FPS=${4:-24}; DUR=${5:-141.94}; export PORT=${PORT:-8771}; OUT=out/iman_frames_${WW}x${HH}
curl -s -o /dev/null "http://127.0.0.1:$PORT/" || bash scripts/serve.sh "$PORT"
bash scripts/build_iman.sh || exit 1
N=$(python3 -c "import math;print(math.ceil($DUR*$FPS))"); mkdir -p "$OUT"
for pass in 1 2 3; do
  missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); echo "pass $pass: $missing / $N"; [ "$missing" = 0 ] && break
  for k in $(seq 0 $((WK - 1))); do a=$((N * k / WK)); b=$((N * (k + 1) / WK)); node tools/ep2/render_range.js iman.html "$OUT" $a $b $FPS $WW $HH > "$OUT.w$k.log" 2>&1 & done; wait
done
missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); [ "$missing" != 0 ] && { echo "STILL MISSING $missing"; exit 2; }
ffmpeg -y -loglevel error -framerate $FPS -i "$OUT/f_%05d.jpg" -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -t $DUR out/iman_video.mp4 && echo "FINISHED out/iman_video.mp4"
