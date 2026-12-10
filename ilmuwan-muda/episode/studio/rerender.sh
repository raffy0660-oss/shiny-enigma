#!/bin/bash
OUT=$1; cd "$(dirname "$0")"
( node render.js frames $OUT 1666 1774 30 720; ) > $OUT/r1.txt 2>&1 &
( node render.js frames $OUT 1774 1881 30 720; ) > $OUT/r2.txt 2>&1 &
( node render.js frames $OUT 615 711 30 720; node render.js frames $OUT 0 57 30 720; ) > $OUT/r3.txt 2>&1 &
( node render.js frames $OUT 870 930 30 720; node render.js frames $OUT 437 490 30 720; node render.js frames $OUT 1630 1666 30 720; node render.js frames $OUT 2015 2056 30 720; ) > $OUT/r4.txt 2>&1 &
wait; echo done > $OUT/DONE2
