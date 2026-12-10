#!/usr/bin/env python3
"""Deteksi + perbaikan frame 'kedip' (1-3 frame berubah drastis lalu kembali): python3 -I scripts/deglitch.py out/tk3_frames [--fix]
Frame i dianggap glitch bila ada run pendek (1-3 frame) yang jauh berbeda dari frame sebelum DAN sesudahnya, padahal frame sebelum dan sesudahnya mirip (A B A).
Potongan adegan asli (A B B B) tidak disentuh. --fix: ganti run glitch dengan salinan frame sebelumnya (blend halus A->A')."""
import sys, os, glob, numpy as np
from PIL import Image
d = sys.argv[1]; fix = '--fix' in sys.argv
fs = sorted(glob.glob(os.path.join(d, 'f_*.jpg'))); n = len(fs)
def small(f): return np.asarray(Image.open(f).convert('L').resize((54, 96), Image.BILINEAR), dtype=np.float32)
S = [small(f) for f in fs]
D = lambda a, b: float(np.mean(np.abs(S[a] - S[b])))
d1 = [0.0] + [D(i - 1, i) for i in range(1, n)]
med = float(np.median(d1)); thr = max(10.0, med * 8)
print('frame', n, 'median diff', round(med, 2), 'ambang', round(thr, 1))
bad = []; i = 1
while i < n - 1:
    if d1[i] > thr:                                   # lompatan masuk
        for L in (1, 2, 3):
            j = i + L                                  # frame pertama setelah run
            if j >= n: break
            if d1[j] > thr and D(i - 1, j) < thr * 0.55:  # lompatan keluar + sebelum/sesudah mirip
                bad.append((i, L, round(d1[i], 1), round(d1[j], 1))); i = j; break
    i += 1
print('glitch run:', len(bad))
for b in bad: print('  frame', b[0] + 1, 'panjang', b[1], 'diff masuk/keluar', b[2], b[3])
if fix:
    for i, L, _, _ in bad:
        src = fs[i - 1]; img = Image.open(src)
        for k in range(L): img.save(fs[i + k], quality=92)
    print('diperbaiki', len(bad))
