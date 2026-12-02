#!/bin/bash
# full relight render + mux; resumable (rerun after a crash)
cd /root/gajelu || exit 1
bash scripts/render_ep3_final.sh 3 1080 1920 24 && bash scripts/mux_ep3.sh 1080 1920 && echo ALLDONE
