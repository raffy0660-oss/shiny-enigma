#!/usr/bin/env python3
"""Data ep1 "Dua Penonton" untuk browser (waktu VIDEO = VO + jeda). python3 -I scripts/terkenal_data.py -> web/terkenal/ep1_{words,spk,env}.json
words [[v0,v1,'Kata,']], spk [[v0,v1,'NARASI'|'UCUP'...]], env {fps:24, env:[...]} (hening di jeda)."""
import json, os, subprocess, sys, glob
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = f'{R}/terkenal/audio'
P = json.load(open(f'{A}/peta_waktu.json')); J = [(j['pos'], j['len']) for j in P['jeda']]
V = lambda t: round(t + sum(l for p, l in J if p <= t + 1e-9), 4)
words = [[V(w['start']), V(w['end']), w['text']] for w in json.load(open(f'{A}/vo_words.json'))]
spk = [[V(a), V(b), s] for a, b, s in json.load(open(f'{A}/vo_spk.json'))]
out = f'{R}/terkenal/ep1'; os.makedirs(out, exist_ok=True)
json.dump(words, open(f'{out}_words.json', 'w'), ensure_ascii=False); json.dump(spk, open(f'{out}_spk.json', 'w'), ensure_ascii=False)
mp3 = glob.glob(f'{R}/terkenal/bahan/*.mp3')[0]; tmp = '/tmp/tk_env_vo.json'
subprocess.run([sys.executable, '-I', f'{R}/scripts/vo_env.py', mp3, tmp], check=True)
e = json.load(open(tmp)); fps = e['fps']; env = e['env']; N = int(round(P['durasi_video'] * fps)) + 2; o = [0.0] * N
for i in range(N):
    tv = i / fps; tvo = tv; ins = 0
    for p, l in J:                                   # video -> VO: kurangi jeda yang sudah lewat; di dalam jeda = hening
        if tv >= V(p) - l + 1e-9 and tv < V(p) + 1e-9 and tv >= p + sum(L for P_, L in J if P_ < p) - 1e-9 and False: pass
    s = 0; inside = False
    for p, l in J:
        a = p + s                                    # jeda mulai (video) = pos + jeda sebelumnya
        if tv >= a + l - 1e-9: s += l
        elif tv >= a - 1e-9: inside = True; break
        else: break
    if inside: continue
    k = int(round((tv - s) * fps)); o[i] = env[k] if 0 <= k < len(env) else 0.0
json.dump({'fps': fps, 'env': o}, open(f'{out}_env.json', 'w'))
print('ep1 data', len(words), 'kata', len(spk), 'span', len(o), 'frame env; durasi', P['durasi_video'])
