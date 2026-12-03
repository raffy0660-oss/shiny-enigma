#!/bin/bash
# usage: sheet.sh <comp> <outprefix> <cols> frames...
comp=$1; pre=$2; cols=$3; shift 3
fr=$(IFS=,; echo "$*")
cd /root/gajelu/iman/intro
rm -rf out/$pre; mkdir -p out/$pre
npx remotion render $comp out/$pre --frames=$fr --image-format=jpeg --jpeg-quality=92 --log=error 2>&1 | tail -3
n=$#
rows=$(( (n + cols - 1) / cols ))
ffmpeg -loglevel error -y -pattern_type glob -i "out/$pre/element-*.jpeg" -vf "scale=640:-1,tile=${cols}x${rows}" -frames:v 1 out/${pre}_sheet.jpg
ls out/$pre | head -30
