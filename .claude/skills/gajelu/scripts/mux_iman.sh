#!/bin/bash
# Film "Tiga Unsur dalam Satu Cahaya": put the mixed audio on the rendered picture WITHOUT re-rendering, then build the full video with the intro.
#   bash scripts/mux_iman.sh        -> (a) out/iman_final_film.mp4 = out/iman_video.mp4 (stream-copied frames) + out/iman_audio.wav (AAC 192k)
#                                      (b) out/iman_full.mp4 = intro (iman/out/intro_final.mp4, 15.5 s) + film, 1920x1080, 30 fps, H.264 CRF 18 + AAC 192k
#   Optional env overrides (used to test with a stand-in picture): VIDEO_IN AUDIO_IN INTRO OUT_FILM OUT_FULL.   The audio is made first (sfximan/mix_iman.py) if it is missing.
# (b): the intro fades to black over its last 0.3 s, the film fades in from black over 0.3 s (a dip, no crossfade); the audio does not stop: the intro audio is levelled to -14 LUFS (same as the film), faded out 0.15 s at its end,
# and the film's audio (VO + bed, which already starts with a 0.3 s fade-in) follows it. The 24 fps film is converted to 30 fps (frame repeat) so the whole file has one frame rate.
cd "$(dirname "$0")/.." || exit 1
VIDEO_IN=${VIDEO_IN:-out/iman_video.mp4}; AUDIO_IN=${AUDIO_IN:-out/iman_audio.wav}; INTRO=${INTRO:-iman/out/intro_final.mp4}
OUT_FILM=${OUT_FILM:-out/iman_final_film.mp4}; OUT_FULL=${OUT_FULL:-out/iman_full.mp4}
[ -f "$VIDEO_IN" ] || { echo "missing $VIDEO_IN (the film frames are not rendered yet: bash scripts/render_iman.sh 3)"; exit 1; }
[ -f "$INTRO" ] || { echo "missing $INTRO"; exit 1; }
if [ ! -f "$AUDIO_IN" ]; then python3 sfximan/mix_iman.py || exit 1; fi
meas() { ffmpeg -nostats -i "$1" -vn -af ebur128=peak=true -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{i=$2} s&&/Peak:/{p=$2} END{print i " LUFS, true peak " p " dBTP"}'; }
# (a) film = frames + new audio. No -shortest (it would drop the last frame); the audio is a hair longer than the picture and ends faded.
ffmpeg -y -loglevel error -i "$VIDEO_IN" -i "$AUDIO_IN" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$OUT_FILM" || exit 1
echo "film: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT_FILM") s, audio $(meas "$OUT_FILM")"
# (b) full = intro + film
IL=$(ffmpeg -nostats -i "$INTRO" -vn -af ebur128 -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{print $2}')
IG=$(python3 -c "print(round(max(-20,min(12,-14.0-float('${IL:--23}'))),2))")
ID=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$INTRO"); FD=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$VIDEO_IN")
echo "intro $ID s at $IL LUFS -> gain $IG dB; film picture $FD s"
ffmpeg -y -loglevel error -i "$INTRO" -i "$VIDEO_IN" -i "$AUDIO_IN" -filter_complex \
 "[0:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p,fade=t=out:st=$(python3 -c "print(round($ID-0.3,3))"):d=0.3[v0];\
  [1:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p,fade=t=in:st=0:d=0.3[v1];\
  [0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${IG}dB,alimiter=limit=0.7:attack=3:release=40:level=0,afade=t=out:st=$(python3 -c "print(round($ID-0.15,3))"):d=0.15,atrim=duration=$ID,asetpts=N/SR/TB[a0];\
  [2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=duration=$FD,asetpts=N/SR/TB[a1];\
  [v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$OUT_FULL" || exit 1
echo "full: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT_FULL") s, $(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$OUT_FULL"), audio $(meas "$OUT_FULL")"
echo "FINISHED $OUT_FILM and $OUT_FULL"
