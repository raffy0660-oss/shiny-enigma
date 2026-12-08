#!/bin/bash
# Tempel audio sample 10.54 s (scripts/mix_sample.py -> out/ep4_sample_audio.wav) ke video sample TANPA render ulang: gambar di-copy, audio AAC 192k 48k stereo.
#   bash scripts/mux_sample.sh <video.mp4> <out.mp4>        (opsi env AUDIO_IN=...; audio dibuat dulu bila belum ada)
# Tanpa -shortest (tidak membuang frame terakhir); tidak ada fade/padding: akhir adalah potongan keras dari mix.
cd "$(dirname "$0")/.." || exit 1
VIN=${1:?pakai: bash scripts/mux_sample.sh <video.mp4> <out.mp4>}; VOUT=${2:?pakai: bash scripts/mux_sample.sh <video.mp4> <out.mp4>}; AIN=${AUDIO_IN:-out/ep4_sample_audio.wav}
[ -f "$VIN" ] || { echo "tidak ada $VIN"; exit 1; }
[ -f "$AIN" ] || python3 scripts/mix_sample.py || exit 1
ffmpeg -y -loglevel error -i "$VIN" -i "$AIN" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$VOUT" || exit 1
vd=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$VOUT"); ad=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$VOUT")
echo "durasi video $vd s, audio $ad s (audio sumber: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$AIN") s)"
ffmpeg -nostats -i "$VOUT" -vn -af ebur128=peak=true -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{i=$2} s&&/LRA:/&&!/LRA [lh]/{l=$2} s&&/Peak:/{p=$2} END{print "audio file akhir: " i " LUFS, LRA " l ", true peak " p " dBTP"}'
echo "FINISHED $VOUT"
