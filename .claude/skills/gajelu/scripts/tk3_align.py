#!/usr/bin/env python3
"""Ep2 'Satria Pengen Terkenal / Viral Banget': cocokkan naskah (terkenal/ep3/NASKAH_EP3_PARAGRAF.md) ke segmen STT (terkenal/ep3/vo_asr_segs.json)
-> terkenal/ep3_words.json [[mulai, selesai, teks]], ep3_spk.json [[mulai, selesai, label]], ep3_env.json (envelope 24 fps), terkenal/ep3/vo_lines.json.
python3 -I scripts/tk2_align.py"""
import json, re, os, difflib, subprocess, numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); T = f'{R}/terkenal'
segs = json.load(open(f'{T}/ep3/vo_asr_segs.json'))
md = open(f'{T}/ep3/NASKAH_EP3_PARAGRAF.md', encoding='utf-8').read().split('---', 1)[1]
SYN = {'tuhan': 'tuan', 'kolapnya': 'kolabnya', 'kolap': 'kolab', 'ucuk': 'ucup', 'mucuk': 'ucup', 'kaka': 'kakak', 'kak': 'kakak', 'adik': 'adek', 'perhame': 'rame', 'gw': 'gue', 'gua': 'gue', 'gue': 'gue', 'nggak': 'gak', 'ga': 'gak', 'sampai': 'sampe', 'kayak': 'kayak', 'ucup': 'ucup', 'ucub': 'ucup', 'ucuk': 'ucup', 'hucup': 'ucup', 'buas': 'buas', 'baling-baling': 'baling', 'kewarung': 'ke', 'buati': 'bu', 'bu': 'bu', 'kau': 'koh', 'ko': 'koh', 'ganjo': 'ganjel', 'ganjil': 'ganjel', 'berdahem': 'berdehem', 'dahem': 'dehem', 'nyarin': 'nyariin', 'nge-rekam': 'ngerekam', 'ngrekam': 'ngerekam', 'sekitar': 'sekitar', 'tuhan': 'tuan', 'saat': 'sat', 'sap': 'sat', 'milliar': 'miliar', 'disaat-saat': 'di', 'napas': 'napas'}
NUM = {'1000': 'seribu', '10': 'sepuluh', '5': 'lima'}
def norm(w):
    w = re.sub(r'[^\w\-]', '', w.lower().replace('—', ''))
    return SYN.get(w, w)
lines = []
for raw in md.splitlines():
    s = raw.strip()
    m = re.match(r'^\*\*([A-Z ]+?)(?: \(N\))?:\*\* (.*)$', s)
    if not m: continue
    spk, txt = m.group(1).strip(), m.group(2)
    narasi = '(N)' in s.split(':**')[0]
    txt = re.sub(r'\[[^\]]*\]\s*', '', txt).replace('*', '').strip()
    lines.append({'spk': 'NARASI' if (narasi or spk == 'SATRIA' and False) else spk, 'narasi': narasi, 'text': txt})
# SATRIA tanpa (N) = dialog langsung (bisik ke Adit, pengumuman) -> label SATRIA
sents = []; toks = []
for li, L in enumerate(lines):
    for p in re.findall(r'.+?(?:[.?!]+(?=\s|$)|$)', L['text']):
        p = p.strip()
        if not p or re.fullmatch(r'[.?!…]+', p): continue
        si = len(sents); sents.append({'line': li, 'spk': L['spk'], 'text': p})
        for w in p.split(): toks.append((norm(w), w, si))
# STT words: tiap segmen -> kata tersebar proporsional panjang huruf
sw = []
for s, e, tx in segs:
    ws = [w for w in re.sub(r'\[.*?\]', '', tx).split() if re.sub(r'\W', '', w)]
    if not ws: continue
    L = [max(2, len(re.sub(r'\W', '', w))) for w in ws]; tot = sum(L); x = s
    for w, l in zip(ws, L):
        d = (e - s) * l / tot; n = re.sub(r'[^\w\-]', '', w.lower()); n = NUM.get(n, n); sw.append({'n': SYN.get(n, n), 's': x, 'e': x + d}); x += d
def sim(a, b):
    if a == b: return 2.0
    r = difflib.SequenceMatcher(None, a, b).ratio()
    return (r - 0.5) * 3 if r >= 0.5 else -1.0
n, m = len(toks), len(sw); G = -0.6
S = np.zeros((n + 1, m + 1)); P = np.zeros((n + 1, m + 1), dtype=np.int8)
S[:, 0] = np.arange(n + 1) * G; S[0, :] = np.arange(m + 1) * G; P[1:, 0] = 1; P[0, 1:] = 2
for i in range(1, n + 1):
    for j in range(1, m + 1):
        c = [S[i - 1, j - 1] + sim(toks[i - 1][0], sw[j - 1]['n']), S[i - 1, j] + G, S[i, j - 1] + G]
        k = int(np.argmax(c)); S[i, j] = c[k]; P[i, j] = k
i, j = n, m; mt = {}
while i > 0 or j > 0:
    k = P[i, j]
    if i > 0 and j > 0 and k == 0:
        if sim(toks[i - 1][0], sw[j - 1]['n']) > 0: mt[i - 1] = j - 1
        i -= 1; j -= 1
    elif i > 0 and (j == 0 or k == 1): i -= 1
    else: j -= 1
Tm = [None] * n
for i, j in mt.items(): Tm[i] = [sw[j]['s'], sw[j]['e']]
i = 0
while i < n:
    if Tm[i] is None:
        a = i
        while i < n and Tm[i] is None: i += 1
        b = i; left = Tm[a - 1][1] if a > 0 else 0.0; right = Tm[b][0] if b < n else segs[-1][1]
        if right < left: right = left + 0.1 * (b - a)
        w = [max(2, len(toks[k][0])) for k in range(a, b)]; tot = sum(w); x = left
        for k, wk in zip(range(a, b), w):
            d = (right - left) * wk / tot; Tm[k] = [x, x + d]; x += d
    else: i += 1
for k in range(1, n):
    if Tm[k][0] < Tm[k - 1][1] - 0.001: Tm[k][0] = Tm[k - 1][1]
    if Tm[k][1] < Tm[k][0] + 0.04: Tm[k][1] = Tm[k][0] + 0.04
# ---- envelope 24 fps (RMS) + batas pembicara di dalam satu segmen: geser ke energi terendah (+-0.4 s)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{T}/audio3/vo_ep3_raw.mp3', '-ar', '16000', '-ac', '1', '-f', 's16le', '/tmp/ep3_vo.raw'], check=True)
a = np.frombuffer(open('/tmp/ep3_vo.raw', 'rb').read(), dtype=np.int16).astype(np.float32) / 32768; DUR = len(a) / 16000
hop = 160; rms = np.sqrt(np.convolve(a * a, np.ones(400) / 400, mode='same'))[::hop]
def lowpoint(t, w=0.4):
    i0, i1 = int(max(0, t - w) * 100), int(min(DUR, t + w) * 100); return (i0 + int(np.argmin(rms[i0:i1]))) / 100
words = [{'text': toks[k][1], 'start': Tm[k][0], 'end': Tm[k][1], 'sent': toks[k][2]} for k in range(n)]
for k in range(1, n):
    if sents[words[k]['sent']]['spk'] != sents[words[k - 1]['sent']]['spk'] and words[k]['start'] - words[k - 1]['end'] < 0.25:
        b = lowpoint((words[k]['start'] + words[k - 1]['end']) / 2); b = min(max(b, words[k - 1]['start'] + 0.05), words[k]['end'] - 0.05)
        words[k - 1]['end'] = b - 0.01; words[k]['start'] = b + 0.01
for k in range(n):
    words[k]['start'] = round(words[k]['start'], 3); words[k]['end'] = round(max(words[k]['end'], words[k]['start'] + 0.05), 3)
VW = [[w['start'], w['end'], w['text']] for w in words]
json.dump(VW, open(f'{T}/ep3_words.json', 'w'), ensure_ascii=False)
spk = []
for w in words:
    sp = sents[w['sent']]['spk']
    if spk and spk[-1][2] == sp and w['start'] - spk[-1][1] < 0.9: spk[-1][1] = w['end']
    else: spk.append([w['start'], w['end'], sp])
json.dump(spk, open(f'{T}/ep3_spk.json', 'w'), ensure_ascii=False)
env = rms[:int(DUR * 100)]; F = 24; e = [float(np.max(env[int(i / F * 100):max(int(i / F * 100) + 1, int((i + 1) / F * 100))])) for i in range(int(DUR * F))]
mx = max(e) or 1; json.dump({'fps': F, 'env': [round(x / mx, 3) for x in e]}, open(f'{T}/ep3_env.json', 'w'))
json.dump({'durasi_vo': round(DUR, 3), 'sentences': sents}, open(f'{T}/ep3/vo_lines.json', 'w'), ensure_ascii=False, indent=1)
print('naskah token', n, 'stt', m, 'cocok', len(mt), f'{100 * len(mt) / n:.1f}%', 'durasi', round(DUR, 2))
for si, s in enumerate(sents):
    ws = [w for w in words if w['sent'] == si]; print(f"{si:2d} {s['spk'][:9]:9s} {ws[0]['start']:7.2f} {ws[-1]['end']:7.2f} {s['text'][:70]}")
