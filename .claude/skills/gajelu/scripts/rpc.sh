#!/bin/bash
# bash scripts/rpc.sh '<json cmd>'  -> kirim perintah ke daemon (tools/terkenal/rpc.cjs) dan tunggu hasil; dir /tmp/rpc
D=${RPC_DIR:-/tmp/rpc}; n=$(ls $D/cmd_*.json 2>/dev/null | wc -l); n=$((n+1)); echo "$1" > $D/cmd_$n.json.tmp; mv $D/cmd_$n.json.tmp $D/cmd_$n.json
timeout ${RPC_TIMEOUT:-500} bash -c "until [ -s $D/res_$n.json ]; do sleep 0.5; done"; cat $D/res_$n.json; echo
