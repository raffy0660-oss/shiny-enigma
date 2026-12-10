#!/bin/bash
# Render Ep2 "Viral Banget": frame -> out/tk3_frames (1080x1920 24fps, resumable, 1 worker, restart halaman tiap CH frame). bash scripts/render_tk3.sh [CH=250]
cd "$(dirname "$0")/.." || exit 1
CH=${1:-250}; export PORT=${PORT:-8771}; OUT=out/tk3_frames; N=4054; mkdir -p $OUT
curl -s -o /dev/null "http://127.0.0.1:$PORT/" || bash scripts/serve.sh "$PORT"
bash scripts/build_tk3.sh >/dev/null || exit 1
for pass in 1 2 3 4; do
  missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); echo "pass $pass: $missing / $N missing"; [ "$missing" = 0 ] && break
  a=0; while [ $a -lt $N ]; do b=$((a + CH)); [ $b -gt $N ] && b=$N; node tools/ep2/render_range.js terkenal_ep3.html "$OUT" $a $b 24 1080 1920 >> $OUT.log 2>&1; a=$b; done
done
missing=$(python3 -c "import os;print(sum(1 for i in range($N) if not os.path.exists('$OUT/f_%05d.jpg'%(i+1))))"); [ "$missing" != 0 ] && { echo "STILL MISSING $missing"; exit 2; }
echo FRAMES_DONE; echo FRAMES_DONE >> $OUT.log
