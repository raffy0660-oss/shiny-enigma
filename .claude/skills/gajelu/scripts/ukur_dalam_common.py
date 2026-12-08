"""ukur_dalam_common.py — pemuat bersama untuk skrip ukur_dalam_*.py (kata, potongan, frame).
Sumber kata: K lama = analisa_ref/kamera/stt_kata (ElevenLabs Scribe), K v2 = analisa_ref/konteks/*_words.json
(faster-whisper small), ep4 = web/audio4/partN_words.json (+ partN_spk.json pembicara).
Potongan: dihitung ulang seragam dari frame/<id>.json (H>0.15 & D>6), jarak min 0,25 s.
"""
import json, os, glob, re
import numpy as np

R = '/root/gajelu'
DAL = R + '/analisa_ref/dalam'

def ids():
    out = []
    for ln in open(DAL + '/_daftar.txt'):
        f, i = ln.strip().split('|'); out.append((i, f))
    out.insert(0, (('kf8bf7f4e', R + '/ref_video/v/Referensi Detektif/AhaTik_kacaurus_f8bf7f4e-e984-4d3d-8d97-2ca6f0f9274b_.mp4')))
    return out

def is_ref(i): return not i.startswith('ep4')

def words(i):
    """-> list of (t0, t1, kata, pembicara|None)"""
    if i.startswith('ep4'):
        p = i[-1]
        W = json.load(open(f'{R}/web/audio4/part{p}_words.json'))
        try: S = json.load(open(f'{R}/web/audio4/part{p}_spk.json'))
        except Exception: S = []
        def spk(t):
            for a, b, s in S:
                if a - 0.05 <= t <= b + 0.05: return s
            return None
        return [(w[0], w[1], w[2], spk(w[0])) for w in W]
    if i.startswith('k'):
        g = glob.glob(f'{R}/analisa_ref/kamera/stt_kata/AhaTik_kacaurus_{i[1:]}*.json')
        return [tuple(w) for w in json.load(open(g[0]))]
    d = json.load(open(f'{R}/analisa_ref/konteks/{i[1:]}_words.json'))
    return [(w[0], w[1], w[2], None) for w in d['words']]

def frame(i):
    """koreksi fps: beberapa video K mengaku 30 fps (avg_frame_rate) tetapi ffmpeg mengeluarkan 22,5 fps;
    waktu frame = indeks x durasi / jumlah frame (VFR dianggap rata)."""
    F = json.load(open(f'{DAL}/frame/{i}.json'))
    real = F['n'] / F['dur']; k = F['fps'] / real
    if abs(k - 1) > 0.01:
        for h in F['heavy']: h['t'] = round(h['t'] * k, 2)
        for e in F['cap_ev']: e[0] = round(e[0] * k, 3)
    F['fps'] = real
    return F

def cuts(F, mind=0.25):
    H = np.array(F['H']); D = np.array(F['D']); fps = F['fps']
    idx = np.nonzero((H > 0.15) & (D > 6))[0]   # dikalibrasi vs kamera/cuts_t: recall 0,93-0,95, presisi 0,97-1,0 (3 video)
    out = []
    for k in idx:
        t = k / fps
        if not out or t - out[-1] > mind: out.append(t)
    return out

def sentences(W):
    """kalimat = berakhir tanda baca .?! atau jeda >= 0,6 s"""
    S, cur = [], []
    for k, w in enumerate(W):
        cur.append(w)
        end = re.search(r'[.?!…]$', w[2]) is not None
        gap = (W[k + 1][0] - w[1]) if k + 1 < len(W) else 9
        if end or gap >= 0.6:
            S.append((cur[0][0], cur[-1][1], ' '.join(x[2] for x in cur), cur[0][3])); cur = []
    if cur: S.append((cur[0][0], cur[-1][1], ' '.join(x[2] for x in cur), cur[0][3]))
    return S

def pct(a, q=(10, 50, 90)):
    a = np.asarray([x for x in a if x is not None and np.isfinite(x)], float)
    if not len(a): return [None] * len(q)
    return [round(float(v), 3) for v in np.percentile(a, q)]
