#!/usr/bin/env python3
"""ukur_dalam_contoh.py — lembar contoh (strip frame) untuk dicek mata analis.

Pakai:
  python3 -I ukur_dalam_contoh.py hook   [id,...]      -> contoh/hook_<grup>.jpg  (0;0,5;1;2;3;4;5 s tiap video)
  python3 -I ukur_dalam_contoh.py akhir  [id,...]      -> contoh/akhir_<grup>.jpg (sekitar kalimat terakhir)
  python3 -I ukur_dalam_contoh.py jeda   <id> [n]      -> contoh/jeda_<id>.jpg (jeda VO >= 0,7 s: -0,6/awal/tengah/akhir/+0,5/+1,2 s)
  python3 -I ukur_dalam_contoh.py waktu  <id> <t,t,..> <nama>  -> contoh/<nama>.jpg (frame bebas)
Satu ffmpeg per frame (-ss cepat), lebar 180 px, label waktu digambar OpenCV. Jalankan dengan nice -n 19.
"""
import sys, os, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from ukur_dalam_common import *

OUT = DAL + '/contoh'; Wd = 180

def grab(f, t):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(t, 0):.3f}', '-i', f, '-frames:v', '1', '-vf', f'scale={Wd}:-2',
                        '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True)
    b = p.stdout; h = len(b) // (Wd * 3)
    if h < 10: return np.zeros((320, Wd, 3), np.uint8)
    return np.frombuffer(b[:h * Wd * 3], np.uint8).reshape(h, Wd, 3).copy()

def label(im, s):
    cv2.rectangle(im, (0, 0), (Wd, 16), (0, 0, 0), -1)
    cv2.putText(im, s, (3, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (255, 255, 255), 1, cv2.LINE_AA)
    return im

def row(f, ts, labs, name=''):
    ims = [label(grab(f, t), l) for t, l in zip(ts, labs)]
    h = max(i.shape[0] for i in ims); ims = [cv2.resize(i, (Wd, h)) for i in ims]
    r = np.hstack(ims)
    if name:
        band = np.zeros((18, r.shape[1], 3), np.uint8)
        cv2.putText(band, name[:150], (3, 13), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 255, 255), 1, cv2.LINE_AA)
        r = np.vstack([band, r])
    return r

def save(rows, nm):
    wmax = max(r.shape[1] for r in rows)
    rows = [np.hstack([r, np.zeros((r.shape[0], wmax - r.shape[1], 3), np.uint8)]) for r in rows]
    os.makedirs(OUT, exist_ok=True); p = f'{OUT}/{nm}.jpg'
    cv2.imwrite(p, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 82]); print(p)

def main():
    mode = sys.argv[1]; V = dict(ids())
    sel = sys.argv[2].split(',') if len(sys.argv) > 2 and mode in ('hook', 'akhir') else None
    if mode == 'hook':
        L = sel or [i for i, _ in ids()]
        for g in range(0, len(L), 6):
            rows = []
            for i in L[g:g + 6]:
                W = words(i); S = sentences(W)
                ts = [0.05, 0.5, 1, 2, 3, 4, 5]
                rows.append(row(V[i], ts, [f'{t:.1f}s' for t in ts], f'{i}: {S[0][2][:110] if S else ""}'))
            save(rows, f'hook_{g // 6}')
    elif mode == 'akhir':
        L = sel or [i for i, _ in ids()]
        for g in range(0, len(L), 6):
            rows = []
            for i in L[g:g + 6]:
                W = words(i); S = sentences(W); F = frame(i); dur = F['dur']; a, b = S[-1][0], S[-1][1]
                ts = [S[-2][0] if len(S) > 1 else a - 2, a - 0.5, a + 0.1, (a + b) / 2, b, min(b + 0.6, dur - 0.1), dur - 0.15]
                rows.append(row(V[i], ts, ['k-1', 'a-.5', 'a', 'mid', 'b', 'b+.6', 'END'], f'{i}: {S[-1][2][:110]}'))
            save(rows, f'akhir_{g // 6}')
    elif mode == 'jeda':
        i = sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 8
        W = words(i); gaps = [(W[k][1], W[k + 1][0], W[k][2], W[k + 1][2]) for k in range(len(W) - 1) if W[k + 1][0] - W[k][1] >= 0.7]
        gaps = sorted(gaps, key=lambda g: g[0] - g[1])[:n]; gaps.sort()
        rows = [row(V[i], [a - 0.6, a, (a + b) / 2, b, b + 0.5, b + 1.2], ['-.6', 'awal', 'tengah', 'akhir', '+.5', '+1.2'],
                    f'{i} jeda {a:.1f}-{b:.1f}s ({b - a:.1f}s): ..{p} | {q}..') for a, b, p, q in gaps]
        save(rows, f'jeda_{i}')
    elif mode == 'waktu':
        i = sys.argv[2]; ts = [float(x) for x in sys.argv[3].split(',')]; nm = sys.argv[4]
        rows = [row(V[i], ts[k:k + 8], [f'{t:.1f}s' for t in ts[k:k + 8]], f'{i}' if k == 0 else '') for k in range(0, len(ts), 8)]
        save(rows, nm)

if __name__ == '__main__':
    main()
