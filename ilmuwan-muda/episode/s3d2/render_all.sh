#!/bin/bash
# render_all.sh RES FPS NWORK -> frames720/f#####.jpg (paralel, kontigu per worker)
cd "$(dirname "$0")"; RES=${1:-720}; FPS=${2:-60}; NW=${3:-4}; OUT=frames$RES
TOTAL=$(python3 -c "print(int(127.33*$FPS))"); mkdir -p $OUT; PER=$(( (TOTAL + NW - 1) / NW ))
for w in $(seq 0 $((NW-1))); do a=$((w*PER)); z=$(( (w+1)*PER )); [ $z -gt $TOTAL ] && z=$TOTAL
  nohup node render2.js frames $OUT $RES $a $z $FPS > $OUT/w$w.log 2>&1 &
done
