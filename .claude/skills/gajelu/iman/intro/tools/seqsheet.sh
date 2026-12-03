#!/bin/bash
# usage: seqsheet.sh out.jpg cols seconds...
out=$1; cols=$2; shift 2
cd /root/gajelu/iman/intro
rm -rf out/_ss; mkdir -p out/_ss; i=0
for s in "$@"; do f=$(python3 -c "print(int(round($s*30)))"); ffmpeg -loglevel error -y -i out/seq/element-$(printf %03d $f).png -vf "scale=480:270,drawtext=text='$s':x=8:y=8:fontcolor=white:fontsize=18:box=1:boxcolor=black@0.5" out/_ss/$(printf %03d $i).png; i=$((i+1)); done
rows=$(( (i + cols - 1) / cols ))
ffmpeg -loglevel error -y -i out/_ss/%03d.png -vf "tile=${cols}x${rows}" -frames:v 1 -update 1 $out
