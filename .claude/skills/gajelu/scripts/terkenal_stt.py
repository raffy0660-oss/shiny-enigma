#!/usr/bin/env python3
"""STT VO 'Misi Jadi Terkenal' Ep1: python3 -I scripts/terkenal_stt.py -> terkenal/audio/stt_raw.json
faster-whisper small, CPU, array float32 16 kHz (pola ep4)."""
import json, subprocess, glob, os, numpy as np
from faster_whisper import WhisperModel
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
mp3 = glob.glob(f'{R}/terkenal/bahan/3be2a9ac-*.mp3')[0]
au = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
print('dur', len(au) / 16000)
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
segs, info = m.transcribe(au, language='id', word_timestamps=True, vad_filter=False, beam_size=5, condition_on_previous_text=False)
out = []
for s in segs:
    out.append({'start': s.start, 'end': s.end, 'text': s.text, 'words': [{'text': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3), 'p': round(w.probability, 3)} for w in s.words]})
    print(round(s.start, 2), round(s.end, 2), s.text)
json.dump(out, open(f'{R}/terkenal/audio/stt_raw.json', 'w'), ensure_ascii=False, indent=1)
