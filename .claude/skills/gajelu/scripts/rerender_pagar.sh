#!/bin/bash
# Re-render ep3 frames 0-391 and 732-749 (the fence of Satria's house was removed). Resumable: existing frames are skipped.
cd "$(dirname "$0")/.." || exit 1
OUT=out/ep3_frames_1080x1920; export PORT=8771
node tools/ep2/render_range.js ep3_all.html $OUT 0 131 24 1080 1920 > $OUT.fa.log 2>&1 &
node tools/ep2/render_range.js ep3_all.html $OUT 131 262 24 1080 1920 > $OUT.fb.log 2>&1 &
( node tools/ep2/render_range.js ep3_all.html $OUT 262 392 24 1080 1920; node tools/ep2/render_range.js ep3_all.html $OUT 732 750 24 1080 1920 ) > $OUT.fc.log 2>&1 &
wait; echo RERENDER_DONE
