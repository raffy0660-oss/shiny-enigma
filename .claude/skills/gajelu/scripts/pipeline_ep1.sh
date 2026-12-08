#!/bin/bash
# Full overnight pipeline for episode 1: render (3 procs, resumable) -> encode -> Sonilo SFX -> mix -> final mp4.
# Resumable: rerun to continue; existing frames are skipped. Status in out/ep1_status.txt
G=/tmp/claude-0/-home-user-shiny-enigma/48d15af0-9018-550f-bcb6-5e1bd65c0ae0/scratchpad/gajelu/gajelu
S=/tmp/claude-0/-home-user-shiny-enigma/48d15af0-9018-550f-bcb6-5e1bd65c0ae0/scratchpad
cd $G; F=out/ep1f; N=1952; mkdir -p $F; ST=out/ep1_status.txt
log() { echo "$(date -u +%H:%M:%S) $*" >> $ST; }
curl -s -o /dev/null localhost:8770/ || (setsid nohup bash scripts/serve.sh 8770 >/dev/null 2>&1 &); sleep 2
log "pipeline start"
for pass in 1 2 3 4; do
  have=$(ls $F | wc -l); [ "$have" -ge "$N" ] && break
  log "render pass $pass, have $have/$N"
  node $S/tools/rrange.js $G ep1.html $F 0 651 24 1080 1920 > out/ep1_r0.log 2>&1 &
  node $S/tools/rrange.js $G ep1.html $F 651 1302 24 1080 1920 > out/ep1_r1.log 2>&1 &
  node $S/tools/rrange.js $G ep1.html $F 1302 $N 24 1080 1920 > out/ep1_r2.log 2>&1 &
  wait
done
have=$(ls $F | wc -l); log "frames $have/$N"
[ "$have" -lt "$N" ] && { log "FAILED: missing frames"; exit 1; }
ffmpeg -y -loglevel error -framerate 24 -i $F/f_%05d.jpg -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart out/ep1_silent.mp4 && log "encoded silent"
ffmpeg -y -loglevel error -i out/ep1_silent.mp4 -i audio/vo_full.m4a -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/ep1_vo.mp4 && log "vo muxed"
if [ ! -s sfx/sfx.wav ]; then
  log "sonilo start"
  SONILO_API_KEY=sk-dummy timeout 3600 sonilo video-to-sfx --video out/ep1_silent.mp4 --segments @sfx/segments.json --output sfx/sfx.wav --format wav > sfx/sonilo.log 2>&1
  log "sonilo rc=$? $(tail -c 300 sfx/sonilo.log | tr '\n' ' ')"
fi
if [ -s sfx/sfx.wav ]; then
  ffmpeg -y -loglevel error -i out/ep1_silent.mp4 -i audio/vo_full.m4a -i sfx/sfx.wav -filter_complex \
   "[1:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=9,asplit=2[vo][key];[2:a]aresample=48000,highpass=f=35,dynaudnorm=f=300:g=11:m=14:p=0.89:r=0.0,loudnorm=I=-18:TP=-2:LRA=7[sf];[sf][key]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=400:makeup=1[sfd];[vo][sfd]amix=inputs=2:normalize=0,alimiter=limit=0.93[a]" \
   -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest out/ep1_final.mp4 && log "FINAL with SFX ready: out/ep1_final.mp4"
else
  cp out/ep1_vo.mp4 out/ep1_final.mp4; log "FINAL (VO only, SFX failed): out/ep1_final.mp4"
fi
log "pipeline done"
