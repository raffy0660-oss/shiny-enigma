#!/bin/bash
# usage: run_render.sh OUTDIR [workers] [total_frames]
OUT=${1:?}; NW=${2:-4}; TOT=${3:-2116}
mkdir -p "$OUT"
cd "$(dirname "$0")"
per=$(( (TOT + NW - 1) / NW ))
for i in $(seq 0 $((NW-1))); do
  a=$((i*per)); b=$(( (i+1)*per )); [ $b -gt $TOT ] && b=$TOT
  node render.js frames "$OUT" $a $b 30 720 > "$OUT/log$i.txt" 2>&1 &
done
wait
echo done > "$OUT/DONE"
