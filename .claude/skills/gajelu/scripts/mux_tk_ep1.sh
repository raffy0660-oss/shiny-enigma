#!/bin/bash
# Tempel audio final Ep1 "Dua Penonton" (terkenal/audio/ep1_mix.m4a, sfxtk/mix_tk_ep1.py) ke video TANPA render ulang frame.
#   bash scripts/mux_tk_ep1.sh [w=1080] [h=1920] [video_in.mp4]  -> out/terkenal_ep1_final_sfx_WxH.mp4
#   - Bila video_in ada (mis. out/terkenal_ep1_final_1080x1920.mp4): stream copy gambar + AAC dari ep1_mix.m4a.
#   - Bila tidak: encode frame out/terkenal_ep1_frames_WxH/f_%05d.jpg (24 fps, 3743 frame = 155.958 s) dengan libx264 crf 18 + audio.
#   Tanpa -shortest: audio 155.938 s, gambar 155.958 s (3743 frame); -shortest pernah membuang frame terakhir (catatan ep4). TEST=<detik> memuat hanya N detik pertama (uji sinkron).
cd "$(dirname "$0")/.." || exit 1
WW=${1:-1080}; HH=${2:-1920}; VIN=${3:-out/terkenal_ep1_final_${WW}x${HH}.mp4}; OUT="out/terkenal_ep1_final_sfx_${WW}x${HH}.mp4"
[ -f terkenal/audio/ep1_mix.m4a ] || python3 sfxtk/mix_tk_ep1.py
T=(); [ -n "$TEST" ] && T=(-t "$TEST") && OUT="out/_test_mux_ep1.mp4"
if [ -f "$VIN" ]; then
  ffmpeg -y -loglevel error -i "$VIN" -i terkenal/audio/ep1_mix.m4a -map 0:v -map 1:a -c:v copy -c:a copy "${T[@]}" "$OUT" && echo "FINISHED $OUT (video copy)"
else
  ffmpeg -y -loglevel error -framerate 24 -i "out/terkenal_ep1_frames_${WW}x${HH}/f_%05d.jpg" -i terkenal/audio/ep1_mix.m4a -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r 24 -c:a copy -movflags +faststart "${T[@]}" "$OUT" && echo "FINISHED $OUT (frames encoded)"
fi
