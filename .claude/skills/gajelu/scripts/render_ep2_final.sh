#!/bin/bash
# Final render of episode 2 "Ikan Peliharaan Gue Hilang!" -> out/ep2_final_1080x1920.mp4 (24 fps, VO + quiet TV clip audio)
#   bash scripts/render_ep2_final.sh [workers=3] [w=1080] [h=1920] [fps=24]
# Resumable: frames already in out/final are skipped; just run it again after a crash. More than 3 workers = out of memory (16 GB).
cd "$(dirname "$0")/.." || exit 1
WK=${1:-3}; WW=${2:-1080}; HH=${3:-1920}; FPS=${4:-24}; export PORT=${PORT:-8771}; OUT=out/final_${WW}x${HH}
curl -s -o /dev/null "http://127.0.0.1:$PORT/" || bash scripts/serve.sh "$PORT"
bash scripts/build_ep2.sh all || exit 1
[ -d web/tv ] || bash scripts/tv_frames.sh
N=$(python3 -c "import math;print(math.ceil(117.3*$FPS))"); mkdir -p "$OUT"
for pass in 1 2 3; do
  missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); echo "pass $pass: $missing / $N frames to render"; [ "$missing" = 0 ] && break
  for k in $(seq 0 $((WK - 1))); do a=$((N * k / WK)); b=$((N * (k + 1) / WK)); node tools/ep2/render_range.js ep2_all.html "$OUT" $a $b $FPS $WW $HH > "$OUT.w$k.log" 2>&1 & done; wait
done
missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); [ "$missing" != 0 ] && { echo "STILL MISSING $missing frames"; exit 2; }
ffmpeg -y -loglevel error -i audio2/vo_ep2.mp3 -i audio2/tv_clip.mp4 -filter_complex "[1:a]atrim=3.6:9.2,asetpts=PTS-STARTPTS,volume=0.07,afade=t=in:d=0.15,afade=t=out:st=5.45:d=0.15,adelay=2700|2700[a1];[1:a]atrim=39.4:44.9,asetpts=PTS-STARTPTS,volume=0.07,afade=t=in:d=0.15,afade=t=out:st=5.35:d=0.15,adelay=38500|38500[a2];[0:a][a1][a2]amix=inputs=3:normalize=0:duration=first[m]" -map "[m]" -c:a aac -b:a 192k out/ep2_mix.m4a
ffmpeg -y -loglevel error -framerate $FPS -i "$OUT/f_%05d.jpg" -i out/ep2_mix.m4a -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a copy -shortest "out/ep2_final_${WW}x${HH}.mp4" && echo "FINISHED out/ep2_final_${WW}x${HH}.mp4"
