#!/bin/bash
# usage: run_plates.sh QUALITY [ids...]   (draft|mid|final) — render semua plate berurutan per lokasi
cd "$(dirname "$0")"; Q=${1:-draft}; shift
for L in lab clearing brachio lake raptor valley pool; do /tmp/bvenv/bin/python plates.py $L $Q "$@" 2>&1 | grep -E "^PLATE|Traceback|Error"; done
