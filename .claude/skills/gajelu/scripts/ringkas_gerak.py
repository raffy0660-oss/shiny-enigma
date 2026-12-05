#!/usr/bin/env python3
# Agregat hasil ukur_gerak_karakter.py -> analisa_ref/gerak/_agregat.json (dipanggil: ukur_gerak_karakter.py agregat)
import os, json, glob
import numpy as np
def pct(a, p): a = np.asarray(a, float); return [round(float(x), 3) for x in np.percentile(a, p)] if len(a) else None
def one(js, npz):
    d = json.load(open(js)); A = np.array(d['rows'][1:], float); t = np.array(d['t']); n = len(A)
    fps = 1 / np.median(np.diff(t)); S = 720 / 180   # px di 180 -> px di 720
    cut = A[:, 2] > 0; near = np.convolve(cut, np.ones(5), 'same') > 0          # +-2 frame dari cut
    md = A[:, 0]; area = A[:, 7]; en = A[:, 8] * S; cam = A[:, 9] * S
    m = area * en                                                             # gerak residu rata-rata per frame (px@720 x luas)
    ok = ~near & (cam < 30)
    # per detik: gerak tokoh
    sec = np.floor(t[1:] - t[1]).astype(int); ps = [m[(sec == s) & ok].mean() for s in np.unique(sec) if ((sec == s) & ok).sum() > fps / 2]
    # hold / step di segmen bergerak
    k = int(round(fps / 2)) | 1; pad = k // 2; mm = np.where(ok, m, np.nan)
    med = np.array([np.nanmedian(mm[max(0, i - pad):i + pad + 1]) if np.isfinite(mm[max(0, i - pad):i + pad + 1]).any() else np.nan for i in range(n)])
    moving = ok & (med > 0.12)
    hold = moving & (m < 0.15 * med)
    dup = moving & (md < 0.25)
    # alternasi (on 2s): korelasi m_t dengan m_{t-1} di segmen bergerak (on 2s -> negatif kuat)
    idx = np.where(moving[1:] & moving[:-1])[0]
    alt = float(np.corrcoef(m[idx], m[idx + 1])[0, 1]) if len(idx) > 30 else None
    z = np.load(npz); C = z['cells'][1:]; B = z['blur']
    # sel: deret kecepatan
    V = C[..., :2] * S; F = C[..., 2]; act = F >= 0.2
    accrel, jerk, spk, hf, strokes = [], [], [], [], []
    for gy in range(C.shape[1]):
        for gx in range(C.shape[2]):
            a = act[:, gy, gx] & ok; v = V[:, gy, gx]
            # runs
            i = 0
            while i < n:
                if not a[i]: i += 1; continue
                j = i
                while j < n and a[j]: j += 1
                L = j - i
                if L >= 6:
                    vv = v[i:j]; sp = np.hypot(vv[:, 0], vv[:, 1]); ac = np.hypot(*np.diff(vv, axis=0).T); je = np.hypot(*np.diff(vv, 2, axis=0).T)
                    if sp.mean() > 0.6:
                        accrel.append(float(np.median(ac) / max(np.median(sp), 1e-3))); jerk.append(float(np.median(je) / max(np.median(sp), 1e-3)))
                        lm = np.array([np.median(ac[max(0, q - 4):q + 5]) for q in range(len(ac))]); spk.extend(((ac > 3 * lm) & (ac > 1.5)).tolist())
                    if L >= 16 and sp.mean() > 0.6:
                        for c in (0, 1):
                            x = vv[:, c] - vv[:, c].mean(); P = np.abs(np.fft.rfft(x * np.hanning(L))) ** 2; fr = np.fft.rfftfreq(L, 1 / fps)
                            if P.sum() > 0: hf.append(float(P[fr > 6].sum() / P.sum()))
                # stroke = satu run aktif yang diapit diam (sel tidak bergerak) 4..45 frame: profil kecepatan dari diam ke diam
                if 4 <= L <= 45 and i > 0 and j < n:
                    vv = v[i:j]; sp = np.hypot(vv[:, 0], vv[:, 1])
                    if sp.max() > 2.0:
                        pk = int(np.argmax(sp)); d0 = vv.sum(0); dn = np.linalg.norm(d0)
                        tail = vv[int(L * 0.6):]; ov = float(max(0.0, -(tail @ (d0 / dn))[(tail @ (d0 / dn)) < 0].sum()) / dn) if dn > 0 else 0.0
                        strokes.append([L / fps, pk / max(1, L - 1), float(sp.max() / max(sp.mean(), 1e-3)), ov, float(dn)])
                i = j
    st = np.array(strokes) if strokes else np.zeros((0, 5))
    mv = B[B[:, 3] == 1]; sb = B[B[:, 3] == 0]
    blur = {f'{lo}-{hi}': (round(float(np.median(mv[(mv[:, 0] >= lo) & (mv[:, 0] < hi), 1])), 3), int(((mv[:, 0] >= lo) & (mv[:, 0] < hi)).sum()), round(float(np.median(mv[(mv[:, 0] >= lo) & (mv[:, 0] < hi), 2])), 0)) for lo, hi in [(0.5, 2), (2, 4), (4, 8), (8, 16), (16, 64)] if ((mv[:, 0] >= lo) & (mv[:, 0] < hi)).sum() > 20}
    shots = np.diff(np.r_[0, np.where(cut)[0], n]) / fps
    quiet = ok & (cam < 0.5)
    return dict(video=d['video'], fps=round(float(fps), 2), dur=round(float(t[-1]), 1), cuts=int(cut.sum()), shot_p50=round(float(np.median(shots)), 2),
                gerak_per_detik_p50_p95=pct(ps, [50, 95]), area_bergerak_p50=pct(area[ok], [50])[0],
                frame_bergerak=int(moving.sum()), hold_ratio=round(float(hold.sum() / max(1, moving.sum())), 4), dup_ratio=round(float(dup.sum() / max(1, moving.sum())), 4), lag1_corr=round(alt, 3) if alt is not None else None,
                diam_total_ratio=round(float((quiet & (area < 0.003)).sum() / max(1, quiet.sum())), 3),
                akselerasi_rel_p50=pct(accrel, [50])[0] if accrel else None, jerk_rel_p50=pct(jerk, [50])[0] if jerk else None, lonjakan_ratio=round(float(np.mean(spk)), 4) if spk else None,
                hf_di_atas_6Hz_p50=pct(hf, [50])[0] if hf else None, n_stroke=len(st),
                stroke_durasi_p25_50_75=pct(st[:, 0], [25, 50, 75]) if len(st) else None, stroke_puncak_pos_p50=pct(st[:, 1], [50])[0] if len(st) else None,
                stroke_puncak_per_rata_p50=pct(st[:, 2], [50])[0] if len(st) else None, overshoot_ratio_gt10=round(float((st[:, 3] > 0.1).mean()), 3) if len(st) else None,
                blur_par_perp_per_kecepatan=blur, blur_kontrol_diam=round(float(np.median(sb[:, 1])), 3) if len(sb) else None, lap_diam=round(float(np.median(sb[:, 2])), 0) if len(sb) else None)
def main(out):
    res = []
    for js in sorted(glob.glob(os.path.join(out, '*.json'))):
        if os.path.basename(js).startswith('_'): continue
        npz = os.path.join(out, 'raw', os.path.basename(js)[:-5] + '.npz')
        if os.path.exists(npz): res.append(one(js, npz)); print(json.dumps(res[-1], ensure_ascii=False))
    json.dump(res, open(os.path.join(out, '_agregat.json'), 'w'), indent=1, ensure_ascii=False)
if __name__ == '__main__':
    import sys; main(sys.argv[1] if len(sys.argv) > 1 else '/root/gajelu/analisa_ref/gerak')
