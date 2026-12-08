#!/usr/bin/env python3
# Deduplikasi isi video Kacaurus (bukan hanya md5): sidik 1 fps 16x16 gray, korelasi silang dengan geseran.
#   nice -n 19 python3 -I scripts/dedup_kacaurus.py  -> analisa_ref/gerak2/_daftar_video.json
import glob, os, json, subprocess, hashlib
import numpy as np
R = '/root/gajelu/ref_video'
fs = sorted(glob.glob(R + '/v/Referensi Detektif/AhaTik_kacaurus*.mp4')) + sorted(glob.glob(R + '/v2/*.mp4'))
def sig(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'fps=1,scale=16:16:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, 256).astype(np.float32)
S = {}; info = {}
for f in fs:
    k = os.path.relpath(f, R); S[k] = sig(f)
    p = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,nb_frames:format=duration', '-of', 'json', f], capture_output=True, text=True).stdout
    j = json.loads(p); st = j['streams'][0]; info[k] = dict(w=st['width'], h=st['height'], n=int(st.get('nb_frames', 0)), dur=float(j['format']['duration']), md5=hashlib.md5(open(f, 'rb').read()).hexdigest()[:10])
    print(k, len(S[k]), flush=True)
def sim(a, b):
    best = 0
    for sh in range(-5, 6):
        x = a[max(0, sh):]; y = b[max(0, -sh):]; n = min(len(x), len(y))
        if n < 20: continue
        x, y = x[:n], y[:n]; d = np.abs(x - y).mean(1); best = max(best, float((d < 12).mean()))
    return best
keys = list(S); pairs = []
for i in range(len(keys)):
    for j in range(i + 1, len(keys)):
        s = sim(S[keys[i]], S[keys[j]])
        if s > 0.5: pairs.append([keys[i], keys[j], round(s, 3)])
# pilih representan: v2 dulu, lalu resolusi tertinggi
rep = {k: k for k in keys}
def score(k): return (1 if k.startswith('v2/') else 0, info[k]['w'])
for a, b, s in pairs:
    ra, rb = rep[a], rep[b]; keep = max(ra, rb, key=score); drop = rb if keep == ra else ra
    for k in rep:
        if rep[k] == drop: rep[k] = keep
uniq = sorted(set(rep.values()))
json.dump(dict(pasangan_duplikat=pairs, representan=rep, unik=uniq, n_unik=len(uniq), info=info), open('/root/gajelu/analisa_ref/gerak2/_daftar_video.json', 'w'), indent=1)
print('unik', len(uniq)); print(json.dumps(pairs, indent=0))
