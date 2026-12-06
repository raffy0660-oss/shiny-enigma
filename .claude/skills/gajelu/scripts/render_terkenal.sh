#!/bin/bash
# Render Ep1 "Dua Penonton": frame -> out/terkenal_ep1_frames_1080x1920 (resumable). bash scripts/render_terkenal.sh [workers=3] [w=1080] [h=1920] [fps=24]
cd "$(dirname "$0")/.." || exit 1
WK=${1:-3}; WW=${2:-1080}; HH=${3:-1920}; FPS=${4:-24}; export PORT=${PORT:-8771}; OUT=out/terkenal_ep1_frames_${WW}x${HH}; N=3743
curl -s -o /dev/null "http://127.0.0.1:$PORT/" || bash scripts/serve.sh "$PORT"
bash scripts/build_terkenal.sh >/dev/null || exit 1
mkdir -p "$OUT"
for pass in 1 2 3; do
  missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); echo "pass $pass: $missing / $N"; [ "$missing" = 0 ] && break
  for k in $(seq 0 $((WK - 1))); do a=$((N * k / WK)); b=$((N * (k + 1) / WK)); node tools/ep2/render_range.js terkenal_ep1.html "$OUT" $a $b $FPS $WW $HH > "$OUT.w$k.log" 2>&1 & done; wait
done
missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); [ "$missing" != 0 ] && { echo "STILL MISSING $missing"; exit 2; }
echo FRAMES_DONE
