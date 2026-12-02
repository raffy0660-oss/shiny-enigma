#!/usr/bin/env python3
# Ukur CAHAYA dan WARNA dari frame (bukan video): bayangan, highlight hangat, rim, bloom, histogram.
#   nice -n 10 python3 -I ukur_cahaya.py <folder_frame_A> <labelA> <folder_frame_B> <labelB> ... --out hasil.json
# Semua frame diubah ke 540x960 (frame sudah diperkecil oleh ffmpeg). Definisi:
#   luma L = BT.601 (0-1, sRGB tersandi); saturasi = HSV OpenCV (0-1); hue derajat 0-360; suhu = mean(R-B)*255.
#   BAYANGAN-PITA  : piksel dengan L di persentil 10-35 frame itu (seluruh frame).
#   BAYANGAN-LOKAL : piksel yang >= 0,05 lebih gelap dari sekitarnya (blur gauss sigma 18 px) DAN L di persentil 8-45,
#                    di kotak subjek (x 12-88 %, y 18-92 %). Ini menangkap bayangan bentuk: bawah rambut, dagu, lengan, atap.
#   LIT            : piksel kotak subjek dengan L di persentil 75-95. Rasio lit:shadow = mean L lit / mean L bayangan-lokal
#                    (sRGB) dan versi linear (setelah sRGB->linear).
#   HANGAT TERANG  : hue 15-45 derajat, S >= 0,25, L >= 0,55.
#   RIM            : tepi tipis terang: L - blur(sigma 2) >= 0,05 dan L >= persentil 80 dan bukan coretan teks putih.
#   BLOOM          : profil luma di luar blob highlight (L >= max(0,6, p99,5 frame), blob tebal >=5 px, bukan teks) per jarak 1..60 px
#                    (dikali 2 = px pada 1080); lebar glow = jarak saat kelebihan luma turun ke 50 % / 20 %.
#   TEKS           : coretan putih tipis (S < 0,15, L > 0,85, hilang setelah opening 7x7) dikeluarkan dari clipped/rim/bloom.
import sys, os, json, glob
import numpy as np, cv2


def srgb2lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def hexc(rgb):
    r, g, b = [int(round(max(0, min(1, x)) * 255)) for x in rgb]
    return '#%02x%02x%02x' % (r, g, b)


def hue_of(rgb):
    px = np.uint8([[[int(rgb[2] * 255), int(rgb[1] * 255), int(rgb[0] * 255)]]])
    h, s, v = cv2.cvtColor(px, cv2.COLOR_BGR2HSV)[0, 0]
    return float(h) * 2, float(s) / 255, float(v) / 255


def region_stats(rgb, m):
    n = int(m.sum())
    if n < 50:
        return None
    px = rgb[m]
    mu = px.mean(0)
    L = (px @ np.array([.299, .587, .114])).mean()
    h, s, v = hue_of(mu)
    hsv = cv2.cvtColor((px[None] * 255).astype(np.uint8)[..., ::-1], cv2.COLOR_BGR2HSV)[0]
    return dict(n=n, rgb=[float(x) for x in mu], hex=hexc(mu), L=float(L), b_minus_r=float((mu[2] - mu[0]) * 255),
                hue_of_mean=h, sat_of_mean=s, sat_mean=float(hsv[:, 1].mean() / 255))


def frame_stats(path):
    bgr = cv2.imread(path)
    bgr = cv2.resize(bgr, (540, 960), interpolation=cv2.INTER_AREA)
    rgb = bgr[..., ::-1].astype(np.float32) / 255
    H, W = rgb.shape[:2]
    L = rgb @ np.array([.299, .587, .114], np.float32)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    hue = hsv[..., 0].astype(np.float32) * 2; S = hsv[..., 1].astype(np.float32) / 255
    out = {}
    # teks putih tipis
    white = ((S < 0.15) & (L > 0.85)).astype(np.uint8)
    thick = cv2.morphologyEx(white, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    text = (white > 0) & (thick == 0)
    text = cv2.dilate(text.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    keep = ~text
    p = np.percentile(L[keep], [1, 2, 5, 10, 35, 50, 75, 95, 98, 99])
    out['p1'], out['p2'], out['p5'], out['p50'], out['p95'], out['p98'], out['p99'] = map(float, p[[0, 1, 2, 5, 7, 8, 9]])
    out['bright'] = float(L[keep].mean() * 255); out['contrast'] = float((p[7] - p[2]) * 255)
    out['sat'] = float(S[keep].mean() * 255); out['temp_rb'] = float((rgb[..., 0] - rgb[..., 2])[keep].mean() * 255)
    mx = rgb.max(2)
    out['clip_any250_pct'] = float(((mx >= 250 / 255) & keep).mean() * 100)
    out['clip_L245_pct'] = float(((L >= 245 / 255) & keep).mean() * 100)
    out['L_over_085_pct'] = float(((L > 0.85) & keep).mean() * 100)
    out['bright_sat_pct'] = float(((L > 0.7) & (S > 0.5) & keep).mean() * 100)   # piksel terang DAN jenuh
    out['hist_L'] = np.histogram(L[keep], 32, (0, 1))[0].astype(float).tolist()
    out['hist_S'] = np.histogram(S[keep], 32, (0, 1))[0].astype(float).tolist()
    # bayangan pita
    band = (L >= p[3]) & (L <= p[4]) & keep
    out['shadow_band'] = region_stats(rgb, band)
    # kotak subjek
    box = np.zeros_like(L, bool); box[int(.18 * H):int(.92 * H), int(.12 * W):int(.88 * W)] = True
    Lb = cv2.GaussianBlur(L, (0, 0), 18)
    qb = np.percentile(L[box & keep], [8, 45, 75, 95])
    loc = box & keep & (L < Lb - 0.05) & (L >= qb[0]) & (L <= qb[1])
    lit = box & keep & (L >= qb[2]) & (L <= qb[3])
    out['shadow_local'] = region_stats(rgb, loc)
    out['lit'] = region_stats(rgb, lit)
    if out['shadow_local'] and out['lit']:
        ls, ll = out['shadow_local']['L'], out['lit']['L']
        out['lit_shadow_ratio'] = ll / ls
        lin = lambda m: float((srgb2lin(rgb[m]) @ np.array([.2126, .7152, .0722])).mean())
        out['lit_shadow_ratio_lin'] = lin(lit) / max(lin(loc), 1e-4)
        out['shift_bmr'] = out['shadow_local']['b_minus_r'] - out['lit']['b_minus_r']   # + = bayangan lebih biru dari sisi terang
        out['shift_bmr_band'] = out['shadow_band']['b_minus_r'] - out['lit']['b_minus_r'] if out['shadow_band'] else None
        out['shadow_chroma'] = float(np.ptp(np.array(out['shadow_local']['rgb'])) * 255)
    # hangat terang
    warm = (hue >= 15) & (hue <= 45) & (S >= 0.25) & (L >= 0.55) & keep
    nw = int(warm.sum()); out['warm_pct'] = float(warm.mean() * 100)
    if nw > 100:
        Lw, Sw = L[warm], S[warm]
        out['warm'] = dict(L_p50=float(np.median(Lw)), L_p99=float(np.percentile(Lw, 99)), S_mean=float(Sw.mean()),
                           S_p90=float(np.percentile(Sw, 90)), pct_S06=float((Sw > 0.6).mean() * 100), pct_L085=float((Lw > 0.85).mean() * 100),
                           top=region_stats(rgb, warm & (L >= np.percentile(Lw, 80))))
    # rim
    Ls = cv2.GaussianBlur(L, (0, 0), 2)
    rim = (L - Ls >= 0.05) & (L >= np.percentile(L, 80)) & keep
    out['rim_pct'] = float(rim.mean() * 100)
    out['rim'] = region_stats(rgb, rim)
    # bloom
    hi = ((L >= max(0.6, float(np.percentile(L[keep], 99.5)))) & keep).astype(np.uint8)
    hi = cv2.morphologyEx(hi, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    if hi.sum() > 150:
        dist = cv2.distanceTransform(1 - hi, cv2.DIST_L2, 5)
        prof = np.array([L[(dist > d - 1) & (dist <= d) & keep].mean() if ((dist > d - 1) & (dist <= d) & keep).any() else np.nan for d in range(1, 61)])
        base = np.nanmean(prof[45:]); ex = prof - base
        if ex[1] > 0.03:   # mulai d=2 (lewati tepi antialias)
            def w(fr):
                idx = np.where(ex[1:] < ex[1] * fr)[0]
                return float((idx[0] + 2) * 2) if len(idx) else 120.0
            out['bloom'] = dict(w50_px1080=w(0.5), w20_px1080=w(0.2), excess2=float(ex[1]), ex10_rel=float(ex[4] / ex[1]), ex20_rel=float(ex[9] / ex[1]),
                                ex40_rel=float(ex[19] / ex[1]), prof=[float(x) for x in prof])
    return out


def agg(vals):
    v = np.array([x for x in vals if x is not None and np.isfinite(x)])
    if not len(v):
        return None
    return dict(med=float(np.median(v)), p25=float(np.percentile(v, 25)), p75=float(np.percentile(v, 75)), n=int(len(v)))


def summarize(stats):
    S = {}
    keys = ['bright', 'contrast', 'sat', 'temp_rb', 'p1', 'p2', 'p5', 'p50', 'p95', 'p98', 'p99', 'clip_any250_pct', 'clip_L245_pct', 'L_over_085_pct',
            'bright_sat_pct', 'warm_pct', 'rim_pct', 'lit_shadow_ratio', 'lit_shadow_ratio_lin', 'shift_bmr', 'shift_bmr_band', 'shadow_chroma']
    for k in keys:
        S[k] = agg([s.get(k) for s in stats])
    for reg in ['shadow_band', 'shadow_local', 'lit', 'rim']:
        rs = [s[reg] for s in stats if s.get(reg)]
        S[reg] = {k: agg([r[k] for r in rs]) for k in ['L', 'b_minus_r', 'hue_of_mean', 'sat_of_mean', 'sat_mean']}
        mu = np.median(np.array([r['rgb'] for r in rs]), 0); S[reg]['hex_median'] = hexc(mu); S[reg]['rgb_median'] = mu.tolist()
        S[reg]['pct_frames_blue'] = float(np.mean([r['b_minus_r'] > 0 for r in rs]) * 100)
    ws = [s['warm'] for s in stats if s.get('warm')]
    S['warm'] = {k: agg([w[k] for w in ws]) for k in ['L_p50', 'L_p99', 'S_mean', 'S_p90', 'pct_S06', 'pct_L085']}
    S['warm']['top_hex_median'] = hexc(np.median(np.array([w['top']['rgb'] for w in ws if w['top']]), 0)); S['warm']['n_frames'] = len(ws)
    bl = [s['bloom'] for s in stats if s.get('bloom')]
    S['bloom'] = {k: agg([b[k] for b in bl]) for k in ['w50_px1080', 'w20_px1080', 'excess2', 'ex10_rel', 'ex20_rel', 'ex40_rel']}
    S['bloom']['prof_med'] = np.nanmedian(np.array([b['prof'] for b in bl]), 0).tolist() if bl else None; S['bloom']['n_frames'] = len(bl)
    hL = np.sum([s['hist_L'] for s in stats], 0); hS = np.sum([s['hist_S'] for s in stats], 0)
    S['hist_L'] = (hL / hL.sum()).tolist(); S['hist_S'] = (hS / hS.sum()).tolist()
    S['n_frames'] = len(stats)
    return S


if __name__ == '__main__':
    a = sys.argv[1:]; out = a[a.index('--out') + 1]; a = a[:a.index('--out')]
    res = {}
    for i in range(0, len(a), 2):
        files = sorted(glob.glob(os.path.join(a[i], '*.jpg')) + glob.glob(os.path.join(a[i], '*.png')))
        per = {}
        for f in files:
            per[os.path.basename(f)] = frame_stats(f)
        res[a[i + 1]] = dict(summary=summarize(list(per.values())), frames=per)
        print(a[i + 1], len(files), 'frame', file=sys.stderr)
    json.dump(res, open(out, 'w'), indent=1)
