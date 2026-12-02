#!/bin/bash
# Put the mixed audio (VO + SFX + music + ambience, sfx4/mix_ep4.py) onto the rendered ep4 part WITHOUT re-rendering: the picture is stream-copied from out/ep4_pN_vo.mp4
# (frames + the old VO-only audio), the audio track is replaced by out/ep4_pN_audio.wav (AAC 192k, the same encode mix_ep4.py used to verify the -2 dBTP ceiling).
#   bash scripts/mux_ep4.sh <part=1>        -> out/ep4_pN_final.mp4
#   Optional env overrides: VIDEO_IN, AUDIO_IN, VIDEO_OUT.   Only Part 1 has a mix so far (sfx4/mix_ep4.py); the audio is made first if it is missing.
cd "$(dirname "$0")/.." || exit 1
P=${1:-1}
VIDEO_IN=${VIDEO_IN:-out/ep4_p${P}_vo.mp4}; AUDIO_IN=${AUDIO_IN:-out/ep4_p${P}_audio.wav}; VIDEO_OUT=${VIDEO_OUT:-out/ep4_p${P}_final.mp4}
[ -f "$VIDEO_IN" ] || { echo "missing $VIDEO_IN (render first: bash scripts/render_ep4.sh $P)"; exit 1; }
if [ ! -f "$AUDIO_IN" ]; then
  [ "$P" = 1 ] || { echo "no mix for part $P yet ($AUDIO_IN)"; exit 1; }
  python3 sfx4/mix_ep4.py || exit 1
fi
# no -shortest: that drops the last video frame (4541 frames = 189.208 s, the audio is 189.200 s). Nothing is padded, faded or trimmed here (the ending is a hard cut made in the mix).
ffmpeg -y -loglevel error -i "$VIDEO_IN" -i "$AUDIO_IN" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$VIDEO_OUT" || exit 1
ffmpeg -nostats -i "$VIDEO_OUT" -vn -af ebur128=peak=true -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{i=$2} s&&/Peak:/{p=$2} END{print "audio of the final file: " i " LUFS, true peak " p " dBTP"}'
echo "FINISHED $VIDEO_OUT"
