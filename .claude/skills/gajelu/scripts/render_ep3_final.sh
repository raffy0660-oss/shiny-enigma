#!/bin/bash
# Final render of episode 3 "Bakso Tergantung" -> out/ep3_final_1080x1920.mp4 (24 fps, VO audio3/vo_ep3.mp3, hard cut to black at the end)
#   bash scripts/render_ep3_final.sh [workers=3] [w=1080] [h=1920] [fps=24]
# Resumable: frames already in out/ep3_final_WxH are skipped; just run it again after a crash. More than 3 workers = out of memory (16 GB).
cd "$(dirname "$0")/.." || exit 1
WK=${1:-3}; WW=${2:-1080}; HH=${3:-1920}; FPS=${4:-24}; export PORT=${PORT:-8771}; OUT=out/ep3_frames_${WW}x${HH}
curl -s -o /dev/null "http://127.0.0.1:$PORT/" || bash scripts/serve.sh "$PORT"
bash scripts/build_ep3.sh all || exit 1
N=$(python3 -c "import math;print(math.ceil(96.6*$FPS))"); mkdir -p "$OUT"
for pass in 1 2 3; do
  missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); echo "pass $pass: $missing / $N frames to render"; [ "$missing" = 0 ] && break
  for k in $(seq 0 $((WK - 1))); do a=$((N * k / WK)); b=$((N * (k + 1) / WK)); node tools/ep2/render_range.js ep3_all.html "$OUT" $a $b $FPS $WW $HH > "$OUT.w$k.log" 2>&1 & done; wait
done
missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); [ "$missing" != 0 ] && { echo "STILL MISSING $missing frames"; exit 2; }
ffmpeg -y -loglevel error -framerate $FPS -i "$OUT/f_%05d.jpg" -i audio3/vo_ep3.mp3 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "out/ep3_final_${WW}x${HH}.mp4" && echo "FINISHED out/ep3_final_${WW}x${HH}.mp4"
