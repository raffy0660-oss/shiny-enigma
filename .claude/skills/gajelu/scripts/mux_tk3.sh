#!/bin/bash
# Tempel audio final Ep3 (terkenal/audio3/ep3_mix.m4a, sfxtk/mix_tk_ep3.py) ke frame out/tk3_frames (24 fps, 4054 frame = 168.917 s) -> out/ep3_final_1080x1920.mp4
cd "$(dirname "$0")/.." || exit 1
[ -f terkenal/audio3/ep3_mix.m4a ] || python3 -I sfxtk/mix_tk_ep3.py
python3 -I scripts/deglitch.py out/tk3_frames --fix
ffmpeg -y -loglevel error -framerate 24 -i out/tk3_frames/f_%05d.jpg -i terkenal/audio3/ep3_mix.m4a -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r 24 -c:a copy -shortest out/ep3_final_1080x1920.mp4 && echo FINISHED out/ep3_final_1080x1920.mp4
