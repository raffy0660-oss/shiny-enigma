#!/usr/bin/env python3
# Bayangan di frame (referensi vs render kita). Semua di 540x960 sRGB.
#   python3 -I ukur_bayangan.py tepi <dir_frame> <out.json> [set]        -> tepi bayangan otomatis per frame (lebar penumbra, rasio lit:shadow, warna sisi gelap)
#   python3 -I ukur_bayangan.py kontak <titik.json> <out.json>           -> bayangan kontak di bawah kaki dari titik manual
#   python3 -I ukur_bayangan.py garis <dir_frame> <out.json>             -> outline: porsi tepi kuat yang berupa GARIS gelap tipis (bukan tangga)
#   python3 -I ukur_bayangan.py ringkas <dir analisa_ref/bayangan>       -> _agregat.json
# TEPI BAYANGAN = tepi di mana kedua sisi (7-12 px dari tepi) seragam, rasio luminansi linear 1,3-6, dan kromatisitas hampir sama
#   (bahan sama, satu sisi terkena cahaya). Lebar = jarak 10 %->90 % transisi log-luminansi (px pada 540; x2 = px pada 1080).
#   Batas: terminator bayangan-diri di permukaan bulat dan tepi benda berwarna sama ikut terhitung; diterapkan SAMA ke dua set.
# KONTAK = titik kaki manual {"f": file, "set": .., "feet": [[x,y],...]} (0..1). Sisi gelap = p10 luminansi di kotak bawah kaki
#   (x +-0.035, y -0.005..+0.02); acuan tanah = median kotak di x +-0.10..0.16 pada pita y yang sama. darkness = Y_acuan / Y_kontak (linear).
#   Lebar = jarak (px@540) dari titik tergelap ke samping sampai kegelapan tinggal separuh.
import sys, os, json, glob
import numpy as np, cv2
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def load(f):
    bgr = cv2.imread(f); bgr = cv2.resize(bgr, (540, 960), interpolation=cv2.INTER_AREA) if bgr.shape[:2] != (960, 540) else bgr
    rgb = bgr[..., ::-1].astype(np.float32) / 255; L = lin(rgb); Y = L @ np.array([.2126, .7152, .0722], np.float32)
    return bgr, rgb, L, Y
def textmask(bgr):
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV); white = ((hsv[..., 1] < 50) & (hsv[..., 2] > 215)).astype(np.uint8)
    m = cv2.dilate(white, np.ones((9, 9), np.uint8)) > 0; m[:110] = True    # watermark + logo atas
    return m
def hue_sat(rgb):
    p = np.uint8([[np.clip(rgb[::-1] * 255, 0, 255)]]); h, s, v = cv2.cvtColor(p, cv2.COLOR_BGR2HSV)[0, 0]; return float(h) * 2, float(s) / 255
def tepi(f):
    bgr, rgb, L, Y = load(f); tm = textmask(bgr)
    lg = np.log(Y + 0.004).astype(np.float32); lgs = cv2.GaussianBlur(lg, (0, 0), 1.0)
    u8 = cv2.normalize(lgs, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8); E = cv2.Canny(u8, 25, 60)
    gx = cv2.Sobel(lgs, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(lgs, cv2.CV_32F, 0, 1, ksize=3)
    ys, xs = np.where((E > 0) & ~tm); 
    if len(xs) == 0: return []
    sel = np.arange(0, len(xs), max(1, len(xs) // 5000)); ys, xs = ys[sel], xs[sel]
    g = np.hypot(gx[ys, xs], gy[ys, xs]) + 1e-6; nx, ny = gx[ys, xs] / g, gy[ys, xs] / g      # menuju sisi terang
    off = np.arange(-12, 13, dtype=np.float32)
    mx = (xs[:, None] + nx[:, None] * off).astype(np.float32); my = (ys[:, None] + ny[:, None] * off).astype(np.float32)
    P = cv2.remap(lg, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    C = np.stack([cv2.remap(L[..., k], mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) for k in range(3)], -1)
    d_, b_ = slice(0, 6), slice(19, 25)
    dl, bl = P[:, d_].mean(1), P[:, b_].mean(1); sd, sb = P[:, d_].std(1), P[:, b_].std(1)
    R = np.exp(bl - dl)
    cd, cb = C[:, d_].mean(1), C[:, b_].mean(1)
    chd = cd / (cd.sum(1, keepdims=True) + 1e-6); chb = cb / (cb.sum(1, keepdims=True) + 1e-6)
    ok = (R > 1.3) & (R < 6) & (sd < 0.08) & (sb < 0.08) & (np.abs(chd - chb).sum(1) < 0.10) & (cb.max(1) < 0.95)
    res = []
    for i in np.where(ok)[0]:
        p = (P[i] - dl[i]) / (bl[i] - dl[i])
        try:
            a = np.where(p >= 0.1)[0][0]; b = np.where(p >= 0.9)[0][0]
        except IndexError: continue
        if b <= a or np.any(np.diff(p[a:b + 1]) < -0.08): continue   # tidak monoton = bukan tepi tunggal
        def cross(th):
            k = np.where(p >= th)[0][0]; return off[k - 1] + (th - p[k - 1]) / max(1e-6, p[k] - p[k - 1]) if k > 0 else off[k]
        res.append([float(cross(0.9) - cross(0.1)), float(R[i]), int(ys[i]), *cd[i].tolist(), *cb[i].tolist()])
    return res
def garis(f):
    bgr, rgb, L, Y = load(f); tm = textmask(bgr); g = (rgb @ np.array([.299, .587, .114], np.float32))
    bh = cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, np.ones((5, 5), np.uint8))            # lembah gelap <= 4 px
    lap = np.abs(cv2.Sobel(cv2.GaussianBlur(g, (0, 0), 1), cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(cv2.GaussianBlur(g, (0, 0), 1), cv2.CV_32F, 0, 1))
    strong = (lap > 0.25) & ~tm
    line = (bh > 0.10) & (g < 0.35) & ~tm
    return dict(f=os.path.basename(f), strong=float(strong.mean()), line=float(line.mean()), line_per_strong=float((line & cv2.dilate(strong.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)).sum() / max(1, strong.sum())))
def kontak(pts):
    res = []
    for e in pts:
        bgr, rgb, L, Y = load(e['f'])
        for (x, y) in e['feet']:
            X, Yp = int(x * 540), int(y * 960); hx, y0, y1 = int(0.035 * 540), int(Yp - 0.005 * 960), int(Yp + 0.02 * 960)
            box = Y[max(0, y0):min(960, y1), max(0, X - hx):min(540, X + hx)]
            if box.size == 0: continue
            yc = float(np.percentile(box, 10))
            refs = []
            for s in (-1, 1):
                a, b = X + s * int(0.10 * 540), X + s * int(0.16 * 540)
                a, b = sorted((a, b)); a, b = max(0, a), min(540, b)
                if b - a > 5: refs.append(Y[max(0, y0):min(960, y1), a:b].ravel())
            if not refs: continue
            yr = float(np.median(np.concatenate(refs)))
            # profil samping dari titik tergelap
            iy, ix = np.unravel_index(np.argmin(cv2.blur(box, (5, 5))), box.shape); iy += max(0, y0); ix += max(0, X - hx)
            row = cv2.blur(Y, (5, 5))[iy]; dark0 = yr - row[ix]; wid = None
            if dark0 > 0:
                for dx in range(1, 120):
                    vals = [row[ix + s * dx] for s in (-1, 1) if 0 <= ix + s * dx < 540]
                    if vals and yr - np.mean(vals) < dark0 / 2: wid = dx; break
            cs = rgb[max(0, iy - 3):iy + 4, max(0, ix - 3):ix + 4].reshape(-1, 3).mean(0); cr = rgb[max(0, y0):min(960, y1)].reshape(-1, 3)
            h, s = hue_sat(cs)
            res.append(dict(set=e['set'], f=os.path.basename(e['f']), foot=[x, y], Y_contact=round(yc, 4), Y_ground=round(yr, 4), darkness=round(yr / max(yc, 1e-4), 2),
                            half_width_px540=wid, contact_hex='#%02x%02x%02x' % tuple(int(v * 255) for v in cs), contact_hue=h, contact_sat=round(s, 3)))
    return res
def ringkas(d):
    out = {}
    for fn in sorted(glob.glob(os.path.join(d, 'tepi_*.json'))):
        A = json.load(open(fn)); name = os.path.basename(fn)[5:-5]; W, R, low, dk, br = [], [], [], [], []
        per = []
        for fr, rows in A.items():
            if len(rows) < 20: continue
            a = np.array(rows); per.append(np.median(a[:, 0])); W += a[:, 0].tolist(); R += a[:, 1].tolist(); low += (a[:, 2] > 960 * 0.55).tolist(); dk += a[:, 3:6].tolist(); br += a[:, 6:9].tolist()
        W, R, low = np.array(W), np.array(R), np.array(low, bool); dk, br = np.array(dk), np.array(br)
        enc = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.clip(c, 0, None), 1 / 2.4) - 0.055)
        md, mb = np.median(dk, 0), np.median(br, 0); tint = (md / mb) / (md / mb).max()
        hd, sd = hue_sat(enc(md)); hb, sb = hue_sat(enc(mb))
        out[name] = dict(frames=len(per), edges=int(len(W)), width_px1080_p25_50_75=(np.percentile(W, [25, 50, 75]) * 2).round(2).tolist(),
                         width_px1080_bawah=(np.percentile(W[low], [25, 50, 75]) * 2).round(2).tolist() if low.any() else None,
                         frac_tajam_le2px1080=round(float((W * 2 <= 2).mean()), 3), frac_lunak_ge6px1080=round(float((W * 2 >= 6).mean()), 3),
                         ratio_lit_shadow_p25_50_75=np.percentile(R, [25, 50, 75]).round(2).tolist(), ratio_bawah_p50=round(float(np.median(R[low])), 2) if low.any() else None,
                         shadow_side_hex='#%02x%02x%02x' % tuple(int(v * 255) for v in enc(md)), lit_side_hex='#%02x%02x%02x' % tuple(int(v * 255) for v in enc(mb)),
                         hue_shadow=hd, sat_shadow=round(sd, 3), hue_lit=hb, sat_lit=round(sb, 3), tint_shadow_over_lit=tint.round(3).tolist(), frame_width_p50_px1080=round(float(np.median(per) * 2), 2))
    for fn in sorted(glob.glob(os.path.join(d, 'garis_*.json'))):
        A = json.load(open(fn)); name = os.path.basename(fn)[6:-5]
        out.setdefault(name, {})['garis'] = dict(line_frac_p50=round(float(np.median([a['line'] for a in A])), 4), line_per_strong_p50=round(float(np.median([a['line_per_strong'] for a in A])), 3))
    if os.path.exists(os.path.join(d, 'kontak.json')):
        A = json.load(open(os.path.join(d, 'kontak.json')))
        for s in sorted(set(a['set'] for a in A)):
            B = [a for a in A if a['set'] == s]; w = [a['half_width_px540'] for a in B if a['half_width_px540']]
            out.setdefault(s, {})['kontak'] = dict(n=len(B), darkness_p25_50_75=np.percentile([a['darkness'] for a in B], [25, 50, 75]).round(2).tolist(),
                                                   half_width_px1080_p50=round(float(np.median(w)) * 2, 1) if w else None, sat_p50=round(float(np.median([a['contact_sat'] for a in B])), 3), hue_p50=round(float(np.median([a['contact_hue'] for a in B])), 1))
    json.dump(out, open(os.path.join(d, '_agregat.json'), 'w'), indent=1, ensure_ascii=False); print(json.dumps(out, indent=1, ensure_ascii=False))
if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'tepi':
        res = {}
        for f in sorted(glob.glob(os.path.join(sys.argv[2], '*.jpg'))): res[os.path.basename(f)] = [[round(v, 4) for v in r] for r in tepi(f)]
        json.dump(res, open(sys.argv[3], 'w'))
    elif c == 'garis': json.dump([garis(f) for f in sorted(glob.glob(os.path.join(sys.argv[2], '*.jpg')))], open(sys.argv[3], 'w'), indent=0)
    elif c == 'kontak': json.dump(kontak(json.load(open(sys.argv[2]))), open(sys.argv[3], 'w'), indent=1)
    elif c == 'ringkas': ringkas(sys.argv[2])
