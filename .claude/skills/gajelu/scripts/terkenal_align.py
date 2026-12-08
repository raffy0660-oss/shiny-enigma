#!/usr/bin/env python3
"""Cocokkan STT (terkenal/audio/stt_raw.json) ke naskah EP1 -> vo_words.json, vo_lines.json, vo_spk.json, vo_gaps.json.
python3 -I scripts/terkenal_align.py"""
import json, re, os, difflib, subprocess, glob, numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = f'{R}/terkenal/audio'
raw = json.load(open(f'{A}/stt_raw.json'))
# ---- naskah EP1
txt = open(f'{R}/docs/NASKAH_FINAL_v2_DIALOG.md', encoding='utf-8').read().split('## EP 2')[0].split('## EP 1')[1]
NUM = {'1': 'satu', '2': 'dua', '3': 'tiga', '52': 'lima puluh dua'}
SYN = {'gw': 'gue', 'nggak': 'gak', 'engga': 'gak', 'reyhan': 'rehan', 'waaa': 'wah', 'byur': 'biar', 'kayak': 'kayak', 'sampai': 'sampe', 'habis': 'abis', 'kalau': 'kalo', 'semuanya': 'semuanya', 'yang': 'yang', 'se-kampung': 'sekampung', 'ketiduran': 'ketiduran', 'tim': 'tim', 'teori': 'teori', 'kerupuk': 'krupuk', 'sekadar': 'sekedar', 'nyiapin': 'nyapin', 'sat': 'sap', 'nonton': 'nonton', 'dandan': 'dan', 'kesandung': 'kesandung', 'hape': 'hape'}
def norm(w):
    w = re.sub(r'[^\w\-]', '', w.lower().replace('—', ''))
    return SYN.get(w, w)
lines = []; cur_beat = []
for raw_l in txt.splitlines():
    s = raw_l.strip()
    if s.startswith('*(') and s.endswith(')*'):
        lines.append({'marker': s[2:-2]}); continue
    m = re.match(r'^([A-Z]+(?: \(N\))?): (?:\[([^\]]*)\] )?(.*)$', s)
    if m: lines.append({'spk': m.group(1), 'tag': m.group(2), 'text': m.group(3), 'narasi': m.group(1).endswith('(N)')})
# sentences
sents = []; toks = []   # toks: (norm, display, sentIdx)
ln_no = 0
for L in lines:
    if 'marker' in L: continue
    ln_no += 1; L['line'] = ln_no
    parts = re.findall(r'.+?(?:[.?!]+(?=\s|$)|$)', L['text'])
    for p in parts:
        p = p.strip()
        if not p: continue
        if sents and re.fullmatch(r'[.?!…]+', p): continue
        si = len(sents)
        sents.append({'line': ln_no, 'spk': L['spk'].replace(' (N)', ''), 'narasi': L['narasi'], 'tag': L['tag'], 'text': p})
        for w in p.split():
            toks.append((norm(w), w, si))
# ---- STT words (digits -> words)
sw = []
for seg in raw:
    for w in seg['words']:
        t = w['text'].strip(); n = re.sub(r'[^\w]', '', t.lower())
        if n in NUM:
            parts = NUM[n].split(); d = (w['end'] - w['start']) / len(parts)
            for k, pt in enumerate(parts): sw.append({'n': pt, 't': pt, 's': w['start'] + k * d, 'e': w['start'] + (k + 1) * d})
        elif n:
            sw.append({'n': n, 't': t, 's': w['start'], 'e': w['end']})
# naskah numbers likewise already words ("Sejuta","Dua","Tiga","Lima","puluh") ; naskah has "Dua juta", "Tiga juta", "Lima puluh dua"
# ---- DP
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
# ---- timing: matched tokens take STT times; unmatched are interpolated between matched neighbours by char length
T = [None] * n
for i, j in mt.items(): T[i] = [sw[j]['s'], sw[j]['e']]
i = 0
while i < n:
    if T[i] is None:
        a = i
        while i < n and T[i] is None: i += 1
        b = i
        left = T[a - 1][1] if a > 0 else 0.0; right = T[b][0] if b < n else raw[-1]['end']
        if right < left: right = left + 0.1 * (b - a)
        w = [max(2, len(toks[k][0])) for k in range(a, b)]; tot = sum(w); x = left
        for k, wk in zip(range(a, b), w):
            d = (right - left) * wk / tot; T[k] = [x, x + d]; x += d
    else: i += 1
matched = len(mt)
# enforce monotone, no overlap
for k in range(1, n):
    if T[k][0] < T[k - 1][1] - 0.001: T[k][0] = T[k - 1][1]
    if T[k][1] < T[k][0] + 0.04: T[k][1] = T[k][0] + 0.04
words = [{'text': toks[k][1], 'start': round(T[k][0], 3), 'end': round(T[k][1], 3), 'sent': toks[k][2], 'stt': k in mt} for k in range(n)]
for si, s in enumerate(sents):
    ws = [w for w in words if w['sent'] == si]; s['start'] = ws[0]['start']; s['end'] = ws[-1]['end']; s['idx'] = si
    s['n_words'] = len(ws); s['n_stt'] = sum(w['stt'] for w in ws)
json.dump(words, open(f'{A}/vo_words.json', 'w'), ensure_ascii=False, indent=0)
json.dump({'durasi_vo': 141.636, 'sentences': sents}, open(f'{A}/vo_lines.json', 'w'), ensure_ascii=False, indent=1)
json.dump([[s['start'], s['end'], 'NARASI' if s['narasi'] else s['spk']] for s in sents], open(f'{A}/vo_spk.json', 'w'), ensure_ascii=False)
print('naskah token', n, 'stt', m, 'cocok langsung', matched, f'{100*matched/n:.1f}%')
for s in sents: print(f"{s['idx']:2d} L{s['line']:2d} {s['spk'][:6]:6s}{'N' if s['narasi'] else ' '} {s['start']:7.2f} {s['end']:7.2f} {s['n_stt']}/{s['n_words']} {s['text'][:70]}")
