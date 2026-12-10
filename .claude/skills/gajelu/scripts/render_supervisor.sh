#!/bin/bash
# Penjaga render Ep3: ulangi render_tk3.sh (resumable) sampai FRAMES_DONE; dijalankan terpisah (setsid) supaya tidak ikut mati bersama proses sesi.
cd "$(dirname "$0")/.." || exit 1
while ! grep -q FRAMES_DONE out/render_tk3.out 2>/dev/null; do
  pgrep -f "tools/ep2/render_range.js terkenal_ep3" >/dev/null || bash scripts/render_tk3.sh 250 >> out/render_tk3.out 2>&1
  sleep 20
done
echo SUPERVISOR_DONE >> out/render_tk3.out
