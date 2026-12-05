#!/usr/bin/env python3
"""ukur_dalam_frame.py — satu lintasan per video untuk analisa "dalam" (struktur, teks, komposisi, VFX).

Pakai:  nice -n 19 python3 -I ukur_dalam_frame.py <video.mp4> <id> [outdir]
Keluar: <outdir>/<id>.json  (default /root/gajelu/analisa_ref/dalam/frame)

Per frame (dipaksa CFR = avg_frame_rate lewat filter fps, karena beberapa video K VFR 22,5/30; dari 360x640):
  L   = luma rata (0-255), S = saturasi rata (0-255), D = beda abs rata vs frame sebelumnya (gray 90x160),
  H   = beda histogram HSV (L1/2, 0-1) vs frame sebelumnya  -> potongan = H>0.35 & D>12 (sama dgn ukur_konteks)
  cap = jumlah piksel teks caption (putih tipis terang, pita 45-92 % tinggi), cy/ch = pusat & tinggi baris teks (fraksi tinggi)
  col = piksel teks berwarna (sat>0.45, terang, tipis) di pita caption
Peristiwa caption: ganti/muncul/hilang bila XOR mask > 0.6 union (union > 40 px).
Tiap 0,5 s (berat, 180x320): palet k-means Lab k=5, vignette, kepadatan tepi grid 3x3, ketajaman per pita,
  saliency (spectral residual) -> pusat, headroom, area, kontras subjek-latar (dE), simetri, grain, clipping.
Batas: deteksi caption = heuristik (teks terang tipis); tembok putih bertekstur bisa ikut terbaca. Dicek di lembar contoh.
"""
import sys, os, json, subprocess
import numpy as np, cv2

W, H = 360, 640

def probe(f):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                        'stream=avg_frame_rate,nb_frames:format=duration', '-of', 'json', f],
                       capture_output=True, text=True).stdout
    j = json.loads(o); s = j['streams'][0]
    n, d = s['avg_frame_rate'].split('/'); fps = float(n) / float(d)
    return fps, float(j['format']['duration'])

def sal_mask(g):
    s = cv2.resize(g, (64, 112)).astype(np.float32)
    F = np.fft.fft2(s); A = np.log(np.abs(F) + 1e-6); P = np.angle(F)
    R = A - cv2.blur(A, (3, 3))
    m = np.abs(np.fft.ifft2(np.exp(R + 1j * P))) ** 2
    m = cv2.GaussianBlur(m, (9, 9), 2.5)
    return cv2.resize(m, (g.shape[1], g.shape[0]))

def line_of(m):
    """baris teks: >=3 komponen setinggi huruf dengan pusat-y sejajar. -> (n_huruf, cy, tinggi, x0, x1) piksel pita"""
    n, lab, stt, cen = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    if n < 4: return None
    h = stt[1:, 3]; w = stt[1:, 2]; a = stt[1:, 4]
    ok = (h >= 7) & (h <= 40) & (w >= 1) & (w <= 40) & (a >= 8) & (a <= 0.75 * h * w + 1)
    if ok.sum() < 3: return None
    cy = cen[1:, 1][ok]; hh = h[ok]; x0 = stt[1:, 0][ok]; x1 = x0 + w[ok]
    bins = np.round(cy / 6).astype(int)
    vals, cnt = np.unique(bins, return_counts=True)
    j = np.argmax(cnt)
    sel = np.abs(bins - vals[j]) <= 1
    if sel.sum() < 4: return None
    hm = np.median(hh[sel]); sel &= np.abs(hh - hm) <= 0.45 * hm + 2
    if sel.sum() < 4: return None
    xs0, xs1 = x0[sel], x1[sel]
    o = np.argsort(xs0); gaps = np.diff(xs0[o])
    if len(gaps) and np.median(gaps) > 3 * hm: return None
    return int(sel.sum()), float(np.median(cy[sel])), float(hm), int(xs0.min()), int(xs1.max())

def heavy(fr):
    sm = cv2.resize(fr, (180, 320), interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(sm, cv2.COLOR_RGB2LAB).astype(np.float32)
    g = cv2.cvtColor(sm, cv2.COLOR_RGB2GRAY)
    out = {}
    Z = lab[::2, ::2].reshape(-1, 3)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 15, 1.0)
    _, lb, C = cv2.kmeans(Z, 5, None, crit, 1, cv2.KMEANS_PP_CENTERS)
    w = np.bincount(lb.ravel(), minlength=5) / len(lb)
    o = np.argsort(-w)
    out['pal'] = [[round(float(w[i]), 3)] + [round(float(x), 1) for x in C[i]] for i in o]
    Lc = lab[..., 0]
    hh, ww = Lc.shape; ch, cw = int(hh * .15), int(ww * .2)
    corners = np.concatenate([Lc[:ch, :cw].ravel(), Lc[:ch, -cw:].ravel(), Lc[-ch:, :cw].ravel(), Lc[-ch:, -cw:].ravel()])
    center = Lc[int(hh * .3):int(hh * .7), int(ww * .3):int(ww * .7)]
    out['vig'] = round(float(corners.mean() / max(center.mean(), 1)), 3)
    e = cv2.Canny(g, 60, 150) > 0
    out['edge'] = [round(float(e[i * hh // 3:(i + 1) * hh // 3, j * ww // 3:(j + 1) * ww // 3].mean()), 4) for i in range(3) for j in range(3)]
    lap = cv2.Laplacian(g, cv2.CV_32F)
    out['sharp'] = [round(float(lap[i * hh // 4:(i + 1) * hh // 4].var()), 1) for i in range(4)]
    s = sal_mask(g); thr = np.percentile(s, 85); m = s >= thr
    ys, xs = np.nonzero(m)
    out['sal'] = [round(float(xs.mean() / ww), 3), round(float(ys.mean() / hh), 3), round(float(np.percentile(ys, 5) / hh), 3),
                  round(float(xs.std() / ww), 3), round(float(ys.std() / hh), 3)]
    a = lab[m].mean(0); b = lab[~m].mean(0)
    out['dE'] = round(float(np.linalg.norm(a - b)), 1)
    out['sharp_sal'] = [round(float(lap[m].var()), 1), round(float(lap[~m].var()), 1)]
    gl = g.astype(np.float32); fl = gl[:, ::-1]
    out['sym'] = round(float(np.corrcoef(gl.ravel(), fl.ravel())[0, 1]), 3)
    gb = cv2.cvtColor(fr, cv2.COLOR_RGB2GRAY).astype(np.float32)
    res = gb - cv2.medianBlur(gb.astype(np.uint8), 3).astype(np.float32)
    gx = cv2.Sobel(gb, cv2.CV_32F, 1, 0); gy = cv2.Sobel(gb, cv2.CV_32F, 0, 1)
    flat = np.hypot(gx, gy) < 12
    out['grain'] = round(float(res[flat].std()) if flat.mean() > 0.02 else -1, 2)
    out['clip'] = [round(float((gb > 250).mean()), 4), round(float((gb < 8).mean()), 4)]
    # cell kosong (ruang negatif): sel 6x4 dengan kepadatan tepi < 2 %
    cells = [e[i * hh // 6:(i + 1) * hh // 6, j * ww // 4:(j + 1) * ww // 4].mean() for i in range(6) for j in range(4)]
    out['neg'] = round(float(np.mean(np.array(cells) < 0.02)), 3)
    return out

def main():
    f, vid = sys.argv[1], sys.argv[2]
    od = sys.argv[3] if len(sys.argv) > 3 else '/root/gajelu/analisa_ref/dalam/frame'
    os.makedirs(od, exist_ok=True)
    fps, dur = probe(f)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '2', '-i', f, '-vf', f'fps={fps:.4f},scale={W}:{H}:flags=area', '-f', 'rawvideo',
                          '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE, bufsize=10 ** 7)
    step = max(1, int(round(fps / 2)))
    L, S, D, Hd, CAP, CY, CHh, COL = [], [], [], [], [], [], [], []
    hv, ev = [], []
    prev_g = prev_h = None; hist_state = []
    k = np.ones((11, 11), np.uint8)
    y0, y1 = int(H * .45), int(H * .92)
    i = 0
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        fr = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        t = i / fps
        hsv = cv2.cvtColor(fr, cv2.COLOR_RGB2HSV)
        g = cv2.cvtColor(fr, cv2.COLOR_RGB2GRAY)
        gs = cv2.resize(g, (90, 160), interpolation=cv2.INTER_AREA).astype(np.int16)
        hist = cv2.calcHist([hsv[::4, ::4]], [0, 1], None, [16, 8], [0, 180, 0, 256]).ravel(); hist /= hist.sum()
        L.append(round(float(g.mean()), 1)); S.append(round(float(hsv[..., 1].mean()), 1))
        D.append(round(float(np.abs(gs - prev_g).mean()), 2) if prev_g is not None else 0)
        Hd.append(round(float(np.abs(hist - prev_h).sum() / 2), 3) if prev_h is not None else 0)
        prev_g, prev_h = gs, hist
        band = fr[y0:y1]; gb = g[y0:y1]
        th = cv2.subtract(gb, cv2.morphologyEx(gb, cv2.MORPH_OPEN, k))
        hb = hsv[y0:y1]
        m = (band.min(2) > 200) & (th > 30)
        mc = (hb[..., 1] > 115) & (hb[..., 2] > 170) & (th > 30)
        st = line_of(m) ; stc = line_of(mc)
        if st is None and stc is not None: st = stc; colored = 1
        else: colored = 0
        if st is None:
            CAP.append(0); CY.append(-1); CHh.append(-1); COL.append(0); state = None
        else:
            n, cyy, chh, x0, x1 = st
            CAP.append(n); CY.append(round((y0 + cyy) / H, 3)); CHh.append(round(chh / H, 4)); COL.append(colored)
            state = (n, round(x0 / W, 2), round(x1 / W, 2), round((y0 + cyy) / H, 3), round(chh / H, 4), colored)
        hist_state.append(state)
        if len(hist_state) >= 4:
            a, b2, c2, d2 = hist_state[-4:]
            def same(u, v):
                if u is None or v is None: return u is v
                return abs(u[0] - v[0]) <= 1 and abs(u[1] - v[1]) < 0.03 and abs(u[2] - v[2]) < 0.03
            if not same(a, b2) and same(b2, c2) and same(c2, d2):
                ev.append([round((i - 2) / fps, 3)] + (list(b2) if b2 else [0]))
        if i % step == 0:
            h = heavy(fr); h['t'] = round(t, 2); hv.append(h)
        i += 1
    p.wait()
    json.dump(dict(id=vid, video=os.path.basename(f), fps=fps, dur=dur, n=i, cols='L S D H cap cy ch col',
                   L=L, S=S, D=D, H=Hd, cap=CAP, cy=CY, ch=CHh, col=COL, cap_ev=ev, heavy=hv),
              open(os.path.join(od, vid + '.json'), 'w'))
    print('ok', vid, i, 'frame', len(hv), 'heavy', len(ev), 'cap_ev')

if __name__ == '__main__':
    main()
