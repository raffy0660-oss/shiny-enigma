#!/usr/bin/env python3
# Fit getar benturan/aksen (shake-benturan dari _kejadian.json) pada KECEPATAN per frame (tanpa drift):
#   v(t) = A e^{-k (t-t0)} sin(2 pi f (t-t0) + phi),  t >= t0   (v dalam % layar per frame -> dilaporkan %/s)
# Amplitudo posisi setara = A / (2 pi f) (%/s -> % layar). Tulis analisa_ref/kamera/_getar_fit.json.
#   nice -n 19 python3 -I scripts/fit_getar.py
import json, numpy as np
EV = json.load(open('analisa_ref/kamera/_kejadian.json')).get('shake-benturan', [])
cache = {}; out = []
def fit(v, fps):
    n = len(v); t = np.arange(n) / fps; best = None
    for f in np.arange(1.5, 9.01, 0.25):
        if f > fps / 2 - 1: break
        for k in (2, 3, 4, 6, 8, 11, 15, 20):
            for ph in np.linspace(0, 2 * np.pi, 12, endpoint=False):
                for t0 in np.arange(0, t[-1] * 0.7, 1 / fps):
                    tt = t - t0; b = np.where(tt >= 0, np.exp(-k * tt) * np.sin(2 * np.pi * f * tt + ph), 0)
                    den = float(b @ b)
                    if den < 1e-9: continue
                    A = float(b @ v) / den; r = float(np.sqrt(np.mean((A * b - v) ** 2)))
                    if best is None or r < best[0]: best = (r, f, k, ph, t0, A)
    return best
for e in EV:
    if e['video'] not in cache: cache[e['video']] = json.load(open(f"analisa_ref/kamera/{e['video']}.json"))
    v = cache[e['video']]; fps = v['src_fps']; P = v['per_frame']
    i0, i1 = int(round(e['t0'] * fps)), int(round(e['t1'] * fps))
    res = {}
    for key, scale in (('tx', 1.0), ('lz', 100.0)):
        x = np.array(P[key][i0:i1], float) * scale * fps
        dup = np.array(P['dup'][i0:i1]) > 0
        x[dup] = np.nan
        x = np.where(np.isnan(x), np.interp(np.arange(len(x)), np.where(~np.isnan(x))[0], x[~np.isnan(x)]) if (~np.isnan(x)).sum() > 2 else 0, x)
        b = fit(x, fps)
        if not b: continue
        r, f, k, ph, t0, A = b
        tot = float(np.sqrt(np.mean(x ** 2)))
        res[key] = dict(A_pct_s=round(abs(A), 2), f_hz=round(float(f), 2), k_per_s=k, t0=round(float(t0), 3), amp_posisi_pct=round(abs(A) / (2 * np.pi * f), 3),
                        r2=round(1 - (r / max(tot, 1e-9)) ** 2, 3))
    out.append(dict(video=e['video'], K=e['K'], t0=e['t0'], t1=e['t1'], **res))
def summ(rows, key):
    R = [r[key] for r in rows if key in r and r[key]['r2'] >= 0.5]
    if not R: return None
    a = lambda q: {kk: round(float(np.percentile([x[q] for x in R], kk)), 3) for kk in (25, 50, 75)}
    return dict(n_fit_baik=len(R), dari=len(rows), f_hz=a('f_hz'), k_per_s=a('k_per_s'), amp_posisi_pct=a('amp_posisi_pct'), A_pct_s=a('A_pct_s'))
S = {g: {k: summ([r for r in out if r['K'] == (g == 'K')], k) for k in ('tx', 'lz')} for g in ('K', 'E')}
json.dump(dict(catatan='Fit pada kecepatan per frame; hanya fit dengan r2 >= 0,5 masuk ringkasan. tx = geser % lebar, lz = zoom %.', ringkas=S, kejadian=out),
          open('analisa_ref/kamera/_getar_fit.json', 'w'), indent=1)
print(json.dumps(S, indent=1))
