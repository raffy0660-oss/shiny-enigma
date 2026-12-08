#!/usr/bin/env python3
"""Perhalus waktu kalimat dengan energi 10 ms, cari celah hening VO, ukur nada dasar (F0) per kalimat. python3 -I scripts/terkenal_refine.py"""
import json, os, glob, subprocess, numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = f'{R}/terkenal/audio'
mp3 = glob.glob(f'{R}/terkenal/bahan/3be2a9ac-*.mp3')[0]
sr = 16000
au = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
H = 160  # 10 ms
n = len(au) // H; rms = np.sqrt((au[:n * H].reshape(n, H) ** 2).mean(1)); db = 20 * np.log10(rms + 1e-9)
ref = np.percentile(db, 95); thr = ref - 32      # ambang 32 dB di bawah p95
act = db > thr
J = json.load(open(f'{A}/vo_lines.json')); S = J['sentences']; W = json.load(open(f'{A}/vo_words.json'))
# hening digital VO ~ -85 dB: cari celah (< -55 dB) lalu tempelkan batas kalimat ke celah terdekat
sil = db < -55; runs = []; i = 0
while i < n:
    if sil[i]:
        j = i
        while j < n and sil[j]: j += 1
        runs.append((i / 100, j / 100)); i = j
    else: i += 1
runs = [r for r in runs if r[1] - r[0] >= 0.05]
def f0(a, b):
    seg = au[int(a * sr):int(b * sr)]; out = []
    for k in range(0, len(seg) - 800, 320):
        x = seg[k:k + 800]; x = x - x.mean()
        if np.sqrt((x ** 2).mean()) < 0.01: continue
        ac = np.correlate(x, x, 'full')[800 - 1:]; lo, hi = sr // 400, sr // 70
        p = lo + int(np.argmax(ac[lo:hi]))
        if ac[p] / ac[0] > 0.45: out.append(sr / p)
    return float(np.median(out)) if len(out) > 5 else None
first_act = next(i for i in range(n) if not sil[i]) / 100; last_act = (n - next(i for i in range(n - 1, 0, -1) if not sil[i])) and (next(i for i in range(n - 1, 0, -1) if not sil[i]) + 1) / 100
for s in S: s['start_stt'], s['end_stt'] = s['start'], s['end']
used = -1; bnd = []
for k in range(len(S) - 1):
    b0 = 0.5 * (S[k]['end_stt'] + S[k + 1]['start_stt']); best = None
    for ri, (a, bb) in enumerate(runs):
        if ri <= used: continue
        c = 0.5 * (a + bb)
        if abs(c - b0) > 0.55: continue
        sc = (bb - a) - 0.6 * abs(c - b0)
        if best is None or sc > best[0]: best = (sc, ri)
    if best: used = best[1]; bnd.append(runs[best[1]])
    else: bnd.append(None)
S[0]['start'] = round(first_act, 2); S[-1]['end'] = round(last_act, 2)
for k, r in enumerate(bnd):
    if r: S[k]['end'] = round(r[0], 2); S[k + 1]['start'] = round(r[1], 2)
    else: S[k]['end'] = S[k]['end_stt']; S[k + 1]['start'] = S[k + 1]['start_stt']
OVR = {79: ('end', 128.60), 80: ('start', 129.38)}    # 128,65-129,38 = derau non-ucapan (cipratan/napas, flat 0,77, tanpa F0), bukan kata; ucapan 'Ucup kesandung' mulai 129,38 (lonjakan -28 -> -12 dB)
for k, (key, v) in OVR.items(): S[k][key] = v
for s in S: s['f0'] = f0(s['start'], s['end']); s['batas_energi'] = True
for k, r in enumerate(bnd):
    if not r: S[k]['batas_energi'] = False
# kata: peta linear dari rentang STT kalimat ke rentang halus
for si, s in enumerate(S):
    ws = [w for w in W if w['sent'] == si]; a0, a1 = s['start_stt'], s['end_stt']; sc = (s['end'] - s['start']) / max(a1 - a0, 0.05)
    for w in ws:
        w['start'] = round(s['start'] + (w['start'] - a0) * sc, 3); w['end'] = round(s['start'] + (w['end'] - a0) * sc, 3)
    ws[0]['start'] = s['start']; ws[-1]['end'] = s['end']
for k in range(len(S) - 1):                     # tidak boleh saling tindih
    if S[k]['end'] > S[k + 1]['start']: S[k]['end'] = S[k + 1]['start']
# celah hening (antar kalimat)
gaps = []
for k in range(len(S) - 1):
    g = S[k + 1]['start'] - S[k]['end']
    gaps.append({'after': k, 'pos': S[k]['end'], 'len': round(g, 2), 'prev': S[k]['text'], 'next': S[k + 1]['text']})
J['sentences'] = S; J['ambang_db'] = round(float(thr), 1); J['p95_db'] = round(float(ref), 1)
json.dump(J, open(f'{A}/vo_lines.json', 'w'), ensure_ascii=False, indent=1)
json.dump(W, open(f'{A}/vo_words.json', 'w'), ensure_ascii=False)
json.dump([[s['start'], s['end'], 'NARASI' if s['narasi'] else s['spk']] for s in S], open(f'{A}/vo_spk.json', 'w'), ensure_ascii=False)
json.dump({'durasi': round(len(au) / sr, 3), 'celah': gaps}, open(f'{A}/vo_gaps.json', 'w'), ensure_ascii=False, indent=1)
env = [round(float(x), 4) for x in np.clip((db - thr) / 40, 0, 1)]
print('p95', ref, 'ambang', thr, 'awal bicara', S[0]['start'], 'akhir', S[-1]['end'], 'durasi', len(au) / sr)
print('celah >= 0.5 s:'); [print(f"  {g['pos']:.2f} +{g['len']} | {g['prev'][-28:]} || {g['next'][:28]}") for g in gaps if g['len'] >= 0.5]
print('median celah', np.median([g['len'] for g in gaps]), 'n>=0.5', sum(g['len'] >= 0.5 for g in gaps), 'terpanjang', max(g['len'] for g in gaps))
import collections
d = collections.defaultdict(list)
for s in S:
    if s['f0']: d[('N' if s['narasi'] else '') + s['spk']].append(s['f0'])
for k, v in d.items(): print(f'F0 {k:10s} n={len(v):2d} median {np.median(v):.0f} Hz  min {min(v):.0f} max {max(v):.0f}')
