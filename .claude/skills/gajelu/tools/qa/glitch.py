#!/usr/bin/env python3
"""Detektor frame loncat untuk folder frame f_00001.jpg... (streaming, hemat memori).
  python3 tools/qa/glitch.py <dir_frame> [out.json] [fps=24]
Per frame i: A=d(i-1,i), B=d(i,i+1), C=d(i-1,i+1); d = petak 6x8 terbesar dari |selisih| luminansi 270x480,
pita subtitle (y 0.60-0.82) dan watermark (pojok kiri atas) DIABAIKAN.
 POP    : frame i nyasar sendiri: min(A,B) besar dan C kecil.
 JUMP   : lompatan besar di satu frame (B >> median lokal) padahal gambar sebelum/sesudah masih mirip (histogram + struktur)
          -> jump cut (potong ke sudut hampir sama), karakter/benda muncul-hilang, teleport.
 CUT    : potongan biasa (histogram/struktur beda) -> tidak dilaporkan sebagai glitch."""
import sys, os, glob, json, numpy as np
from PIL import Image, ImageFilter
src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None; FPS = float(sys.argv[3]) if len(sys.argv) > 3 else 24
fs = sorted(glob.glob(os.path.join(src, 'f_*.jpg')))
H, W = 480, 270; mask = np.ones((H, W), bool); mask[:int(H*.06), :int(W*.35)] = False
def load(p): return np.asarray(Image.open(p).convert('L').resize((W, H)), np.float32)
def capmask(a, b):
    m = mask.copy(); band = np.zeros((H, W), bool); band[int(H*.58):int(H*.86), :] = True
    hot = ((np.maximum(a, b) > 215) | (np.minimum(a, b) < 28)) & band
    hot = np.asarray(Image.fromarray((hot*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
    m[hot] = False; return m
def d(a, b):
    m = capmask(a, b); x = np.abs(a - b) * m; th, tw = H // 8, W // 6
    t = x[:th*8, :tw*6].reshape(8, th, 6, tw).sum(axis=(1, 3)) / np.maximum(m[:th*8, :tw*6].reshape(8, th, 6, tw).sum(axis=(1, 3)), 1)
    return float(t.max()), float(x.sum() / max(m.sum(), 1))
def struct(a, b):  # korelasi gradien (struktur sama -> sudut kamera hampir sama)
    ga = np.hypot(*np.gradient(a[::2, ::2])); gb = np.hypot(*np.gradient(b[::2, ::2]))
    ga -= ga.mean(); gb -= gb.mean(); return float((ga*gb).sum() / (np.sqrt((ga*ga).sum()*(gb*gb).sum()) + 1e-6))
n = len(fs); res = []; buf = {}
def get(i):
    if i not in buf: buf[i] = load(fs[i])
    for k in [k for k in buf if k < i - 2]: del buf[k]
    return buf[i]
hist = []  # B per i
Bs = [None] * n
for i in range(n - 1): Bs[i] = d(get(i), get(i+1)); 
buf.clear()
for i in range(1, n - 1):
    A, Am = Bs[i-1]; B, Bm = Bs[i]
    loc = [Bs[j][0] for j in range(max(0, i-8), min(n-1, i+8)) if j not in (i-1, i)]; med = float(np.median(loc)) if loc else 0
    if not (min(A, B) > 6 or B > max(8, 3.5*med)): continue
    a, b, c = get(i-1), get(i), get(i+1); C, Cm = d(a, c)
    pop = min(A, B) > 6 and C < 0.6 * min(A, B)
    big = B > max(8, 3.5*med)
    s = struct(b, c)
    kind = None
    if pop: kind = 'POP'
    elif big and s > 0.55: kind = 'JUMP'
    elif min(A, B) > 9 and med < 4: kind = 'SENTAK'   # gerak tiba-tiba cepat di tengah shot yang tenang          # struktur masih mirip -> loncat, bukan potongan
    if kind: res.append({'frame': i+1, 't': round(i/FPS, 3), 'kind': kind, 'A': round(A, 1), 'B': round(B, 1), 'C': round(C, 1), 'med': round(med, 1), 'struct': round(s, 2)})
print(json.dumps({'frames': n, 'flagged': len(res), 'pop': sum(r['kind']=='POP' for r in res), 'jump': sum(r['kind']=='JUMP' for r in res)}))
for r in res[:200]: print(r['frame'], r['t'], r['kind'], 'A', r['A'], 'B', r['B'], 'C', r['C'], 'med', r['med'], 's', r['struct'])
if out: json.dump(res, open(out, 'w'))
