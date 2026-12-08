#!/bin/bash
# TV in Pak Wowo's living room (ep2): frames of audio2/tv_clip.mp4 from the line "Gila kamu!" (3.6 s) to the end, 24 fps, 256x146 -> web/tv/f_00001.jpg ...
# episode time t shows clip time 3.6 + (t - 2.7)  (scene 02 starts at 2.7 s)
cd "$(dirname "$0")/.." && rm -rf web/tv && mkdir -p web/tv && ffmpeg -y -loglevel error -ss 3.6 -i audio2/tv_clip.mp4 -vf "fps=24,scale=256:146" -q:v 4 web/tv/f_%05d.jpg && ls web/tv | wc -l
