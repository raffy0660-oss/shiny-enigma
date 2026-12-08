#!/bin/bash
# Put the mixed audio (VO + SFX + music + ambience, sfx3/mix_ep3.py) onto the finished ep3 video without re-rendering.
#   bash scripts/mux_ep3.sh [w=1080] [h=1920]   -> out/ep3_final_sfx_WxH.mp4
cd "$(dirname "$0")/.." || exit 1
WW=${1:-1080}; HH=${2:-1920}
[ -f out/ep3_mix.m4a ] || python3 sfx3/mix_ep3.py
ffmpeg -y -loglevel error -i "out/ep3_final_${WW}x${HH}.mp4" -i out/ep3_mix.m4a -map 0:v -map 1:a -c:v copy -c:a copy -shortest "out/ep3_final_sfx_${WW}x${HH}.mp4" && echo "FINISHED out/ep3_final_sfx_${WW}x${HH}.mp4"
