#!/bin/bash
# Tempel audio final Ep2 (terkenal/audio2/ep2_mix.m4a, sfxtk/mix_tk_ep2.py) ke frame out/tk2_frames (24 fps, 3736 frame = 155.667 s) -> out/ep2_final_1080x1920.mp4
cd "$(dirname "$0")/.." || exit 1
[ -f terkenal/audio2/ep2_mix.m4a ] || python3 -I sfxtk/mix_tk_ep2.py
T=(); [ -n "$TEST" ] && T=(-t "$TEST")
ffmpeg -y -loglevel error -framerate 24 -i out/tk2_frames/f_%05d.jpg -i terkenal/audio2/ep2_mix.m4a -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r 24 -c:a copy -movflags +faststart "${T[@]}" out/ep2_final_1080x1920.mp4 && echo "FINISHED out/ep2_final_1080x1920.mp4"
