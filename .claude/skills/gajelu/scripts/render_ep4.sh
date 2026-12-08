#!/bin/bash
# Render ep4 PART N: frames -> out/ep4_pN_frames_1080x1920, then encode out/ep4_pN_vo.mp4 (VO + ekor hening).
#   bash scripts/render_ep4.sh <part> [workers=3] [w=1080] [h=1920] [fps=24]    Resumable (frame yang sudah ada dilewati).
cd "$(dirname "$0")/.." || exit 1
P=${1:-1}; WK=${2:-3}; WW=${3:-1080}; HH=${4:-1920}; FPS=${5:-24}; export PORT=${PORT:-8771}; OUT=out/ep4_p${P}_frames_${WW}x${HH}
case $P in 1) DUR=189.2; VO=ep4_bahan/c022893a-*.mp3;; 2) DUR=196.49; VO=ep4_bahan/5234fa7e-*.mp3;; 3) DUR=196.21; VO=ep4_bahan/8ae5a81d-*.mp3;; esac
curl -s -o /dev/null "http://127.0.0.1:$PORT/" || bash scripts/serve.sh "$PORT"
bash scripts/build_ep4.sh $P || exit 1
N=$(python3 -c "import math;print(math.ceil($DUR*$FPS))"); mkdir -p "$OUT"
for pass in 1 2 3; do
  missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); echo "pass $pass: $missing / $N"; [ "$missing" = 0 ] && break
  for k in $(seq 0 $((WK - 1))); do a=$((N * k / WK)); b=$((N * (k + 1) / WK)); node tools/ep2/render_range.js ep4_p$P.html "$OUT" $a $b $FPS $WW $HH > "$OUT.w$k.log" 2>&1 & done; wait
done
missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); [ "$missing" != 0 ] && { echo "STILL MISSING $missing"; exit 2; }
ffmpeg -y -loglevel error -framerate $FPS -i "$OUT/f_%05d.jpg" -i $VO -af apad -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -t $DUR "out/ep4_p${P}_vo.mp4" && echo "FINISHED out/ep4_p${P}_vo.mp4"
