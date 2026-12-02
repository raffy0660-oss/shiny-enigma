#!/usr/bin/env python3
# Warna bayangan PADA KARAKTER dari kotak manual (wajah = kulit, kain = kain netral/terang).
#   python3 -I ukur_bayangan_karakter.py kotak.json out.json
# kotak.json: [{"set":"kacaurus","f":"frames_k/x.jpg","face":[x0,y0,x1,y1] atau null,"cloth":[...] atau null}, ...] (koordinat 540x960)
# Di dalam kotak: kulit = hue 0-50 atau 330-360, S 0,15-0,75, L > 0,22; kain = L > 0,15, S < 0,55; coretan teks putih dikeluarkan.
# Bayangan = 20 % piksel tergelap bahan itu, lit = 20 % terterang. Pada bahan yang sama, rasio linear bayangan/lit per kanal
# = warna cahaya yang tersisa di bayangan relatif terhadap sisi terang ("tint pengisi"; dinormalkan ke kanal terbesar = 1).
import sys, json, os
import numpy as np, cv2
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
enc = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.clip(c, 0, None), 1 / 2.4) - 0.055)
hx = lambda c: '#%02x%02x%02x' % tuple(int(round(max(0, min(1, v)) * 255)) for v in c)
def hue(c):
    p = np.uint8([[[int(c[2] * 255), int(c[1] * 255), int(c[0] * 255)]]]); h, s, v = cv2.cvtColor(p, cv2.COLOR_BGR2HSV)[0, 0]; return float(h) * 2, float(s) / 255
def one(rgb, hsv, L, box, kind, text):
    x0, y0, x1, y1 = box; sl = np.s_[y0:y1, x0:x1]
    h = hsv[sl][..., 0] * 2.0; s = hsv[sl][..., 1] / 255.0; l = L[sl]; ok = ~text[sl]
    m = ok & (((h <= 50) | (h >= 330)) & (s > 0.15) & (s < 0.75) & (l > 0.22)) if kind == 'face' else ok & (l > 0.15) & (s < 0.55)
    if m.sum() < 200: return None
    px = rgb[sl][m]; lv = l[m]; a, b = np.percentile(lv, [20, 80])
    sh = px[lv <= a].mean(0); li = px[lv >= b].mean(0)
    r = lin(sh) / np.maximum(lin(li), 1e-4); tint = r / r.max()
    Ls, Ll = float(sh @ [.299, .587, .114]), float(li @ [.299, .587, .114])
    Yl = lambda c: float(lin(c) @ [.2126, .7152, .0722])
    hs, ss = hue(sh); hl, sll = hue(li)
    return dict(n=int(m.sum()), shadow_hex=hx(sh), lit_hex=hx(li), shadow_rgb=sh.tolist(), lit_rgb=li.tolist(), L_sh=Ls, L_lit=Ll,
                ratio_srgb=Ll / Ls, ratio_lin=Yl(li) / max(Yl(sh), 1e-4), bmr_sh=float((sh[2] - sh[0]) * 255), bmr_lit=float((li[2] - li[0]) * 255),
                shift_bmr=float((sh[2] - sh[0] - li[2] + li[0]) * 255), hue_sh=hs, hue_lit=hl, sat_sh=ss, sat_lit=sll,
                fill_tint=tint.tolist(), fill_tint_hex=hx(enc(tint)), fill_b_over_r=float(r[2] / r[0]))
boxes = json.load(open(sys.argv[1])); base = os.path.dirname(os.path.abspath(sys.argv[1])); res = []
for e in boxes:
    bgr = cv2.imread(os.path.join(base, e['f'])); rgb = bgr[..., ::-1] / 255.0; hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(float)
    L = rgb @ np.array([.299, .587, .114]); S = hsv[..., 1] / 255
    white = ((S < .15) & (L > .85)).astype(np.uint8); thick = cv2.morphologyEx(white, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    text = cv2.dilate(((white > 0) & (thick == 0)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    for k in ('face', 'cloth'):
        if e.get(k): 
            r = one(rgb, hsv, L, e[k], k, text)
            if r: res.append(dict(set=e['set'], f=e['f'], kind=k, box=e[k], **r))
json.dump(res, open(sys.argv[2], 'w'), indent=1)
for st in sorted(set(r['set'] for r in res)):
    for k in ('face', 'cloth'):
        R = [r for r in res if r['set'] == st and r['kind'] == k]
        if not R: continue
        md = lambda key: np.median([r[key] for r in R])
        sh = np.median([r['shadow_rgb'] for r in R], 0); li = np.median([r['lit_rgb'] for r in R], 0); tt = np.median([r['fill_tint'] for r in R], 0)
        print(f"{st:9s} {k:5s} n={len(R):2d} video={len(set(r['f'].split('/')[-1][:8] for r in R)):2d}  bayangan {hx(sh)}  lit {hx(li)}  L {md('L_sh'):.3f}/{md('L_lit'):.3f}  "
              f"rasio sRGB {md('ratio_srgb'):.2f} lin {md('ratio_lin'):.2f}  B-R bay {md('bmr_sh'):+.1f} lit {md('bmr_lit'):+.1f} geser {md('shift_bmr'):+.1f}  "
              f"hue {md('hue_sh'):.0f}/{md('hue_lit'):.0f} sat {md('sat_sh'):.2f}/{md('sat_lit'):.2f}  tint {hx(enc(tt/tt.max()))} B/R {md('fill_b_over_r'):.2f}  geser>0: {np.mean([r['shift_bmr']>0 for r in R])*100:.0f}%")
