#!/usr/bin/env python3
# BAYANGAN v2: bayangan tanah di bawah karakter, deteksi OTOMATIS (pengganti titik kaki manual ukur_bayangan.py kontak).
#   nice -n 19 python3 -I scripts/ukur_bayangan2.py ambil <daftar.txt> <n_per_video> [outdir]   -> frames/<id>_<t>.jpg (540x960)
#   nice -n 19 python3 -I scripts/ukur_bayangan2.py ukur [outdir]                                -> kaki.json, tepi.json
#   python3 -I scripts/ukur_bayangan2.py ringkas [outdir]                                        -> _agregat.json
#   python3 -I scripts/ukur_bayangan2.py lembar [outdir] out.jpg [set] [n]                       -> lembar bukti (masker + kotak bayangan)
# Metode kaki: u2netp (saliency) -> komponen karakter (tinggi >= 12 % frame, alas tidak menyentuh tepi bawah: y1 < 0,96).
#   Sol = baris terbawah komponen. Pita kontak = y1-1 %..y1+2,5 % H, x = 15..85 % lebar alas komponen, DI LUAR masker.
#   Acuan tanah = median Y pada pita y1+0..+4 % di samping (1,0..1,8 x lebar alas, kiri+kanan) di luar masker semua karakter
#   dan di luar piksel yang ternyata gelap (< 0,6 median lokal) -> tanah terang.
#   darkness = Y_acuan / Y_p10(pita kontak) (linear). Daerah bayangan = piksel jendela sekitar kaki (3 x lebar alas, y1-4 %..y1+10 %)
#   di luar masker dengan Y < 0,7 Y_acuan, terhubung ke pita kontak. Panjang/ lebar daerah -> 'jatuh' (memanjang > 1,5 x lebar alas) vs 'kontak'.
#   Kelembutan = jarak 10->90 % dari tengah bayangan ke tanah terang pada profil horizontal di baris sol (px @1080).
#   Warna: rata-rata linear bayangan / tanah per kanal (tint), hue & saturasi bayangan.
#   Malam/siang: luma rata frame < 0,18 linear atau B > 1,15 R -> 'malam/biru' (dipisah di ringkasan).
import sys, os, json, glob, subprocess
import numpy as np, cv2
cv2.setNumThreads(1)
OUT = '/root/gajelu/analisa_ref/bayangan2'
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
enc = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.clip(c, 0, None), 1 / 2.4) - 0.055)
_s = None
def u2(rgb):
    global _s
    if _s is None:
        import onnxruntime as ort
        so = ort.SessionOptions(); so.intra_op_num_threads = 1; _s = ort.InferenceSession('/root/gajelu/tools/models/u2netp.onnx', so)
    x = cv2.resize(rgb, (320, 320), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
    o = _s.run(None, {_s.get_inputs()[0].name: x})[0][0, 0]; o = (o - o.min()) / (o.max() - o.min() + 1e-6)
    return cv2.resize(o, (rgb.shape[1], rgb.shape[0]))
def hue_sat(rgb):
    p = np.uint8([[np.clip(np.asarray(rgb)[::-1] * 255, 0, 255)]]); h, s, v = cv2.cvtColor(p, cv2.COLOR_BGR2HSV)[0, 0]; return float(h) * 2, float(s) / 255
def ambil(lst, n, out):
    os.makedirs(os.path.join(out, 'frames'), exist_ok=True)
    for ln in open(lst):
        ln = ln.strip()
        if not ln: continue
        vid, path = ln.split('\t')
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout)
        for k in range(n):
            t = dur * (0.06 + 0.88 * (k + 0.5) / n); dst = os.path.join(out, 'frames', f'{vid}_{t:07.2f}.jpg')
            if os.path.exists(dst): continue
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', path, '-frames:v', '1', '-vf', 'scale=540:960:flags=area', '-q:v', '2', dst])
        print('ok', vid, flush=True)
def ambil_lebar(n, out, g2='/root/gajelu/analisa_ref/gerak2', ids=None):
    # pilih frame yang kemungkinan menampilkan SELURUH tubuh (kotak masker gerak2: atas > 3 %, bawah < 93 %, tinggi 15-70 %)
    os.makedirs(os.path.join(out, 'frames'), exist_ok=True)
    lst = dict(ln.strip().split('\t') for ln in open(g2 + '/_daftar_semua.txt') if ln.strip())
    lst.update(dict(ln.strip().split('\t') for ln in open(g2 + '/_daftar_ep4.txt') if ln.strip()))
    for vid, path in lst.items():
        if ids and vid not in ids: continue
        js = os.path.join(g2, vid + '.json')
        if not os.path.exists(js) or vid.endswith('_tt'): continue
        d = json.load(open(js)); t = d['t']; c = []
        for i, sh, fr, boxes in d['masks']:
            if not boxes: continue
            x, y, w, h = boxes[0]
            if y > 0.03 and y + h < 0.93 and 0.15 < h < 0.7 and x > 0.01 and x + w < 0.99: c.append(t[min(i, len(t) - 1)])
        sel = []
        for tt in c:
            if not sel or tt - sel[-1] > 2.0: sel.append(tt)
        if len(sel) > n: sel = [sel[int(k)] for k in np.linspace(0, len(sel) - 1, n)]
        for tt in sel:
            dst = os.path.join(out, 'frames', f'{vid}_L{tt:07.2f}.jpg')
            if not os.path.exists(dst):
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{tt:.2f}', '-i', path, '-frames:v', '1', '-vf', 'scale=540:960:flags=area', '-q:v', '2', dst])
        print('ok', vid, len(c), len(sel), flush=True)
def kaki(f):
    bgr = cv2.imread(f); rgb = bgr[..., ::-1].astype(np.float32) / 255; L = lin(rgb); Y = L @ np.array([.2126, .7152, .0722], np.float32)
    Hh, Ww = Y.shape
    night = bool(Y.mean() < 0.06 or L[..., 2].mean() > 1.15 * L[..., 0].mean())
    pr = u2(bgr[..., ::-1]); m = (pr > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    allm = cv2.dilate(m, np.ones((5, 5), np.uint8)) > 0
    res = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if h < 0.12 * Hh or h > 0.75 * Hh or a < 0.004 * Hh * Ww: continue
        y1 = y + h
        if y1 >= 0.93 * Hh or y1 < 0.3 * Hh or y < 0.02 * Hh: continue   # seluruh tubuh di dalam frame
        if x <= 1 or x + w >= Ww - 1: continue
        hsv = cv2.cvtColor(bgr[max(0, y1 - 20):min(Hh, y1 + 30), max(0, x - 10):min(Ww, x + w + 10)], cv2.COLOR_BGR2HSV)
        if ((hsv[..., 1] < 50) & (hsv[..., 2] > 215)).mean() > 0.03: continue                  # caption/teks putih di pita kaki
        comp = lab == i
        # alas: lebar komponen di 4 % terbawah
        rows = comp[max(0, y1 - int(0.04 * Hh)):y1]; cols = np.where(rows.any(0))[0]
        if len(cols) < 4: continue
        bx0, bx1 = cols.min(), cols.max(); bw = max(8, bx1 - bx0)
        ya, yb = max(0, y1 - int(0.01 * Hh)), min(Hh, y1 + int(0.025 * Hh))
        xa, xb = int(bx0 + 0.15 * bw), int(bx0 + 0.85 * bw) + 1
        band = Y[ya:yb, xa:xb][~allm[ya:yb, xa:xb]]
        if band.size < 20: continue
        refs = []
        for s in (-1, 1):
            a0 = bx0 - 1.8 * bw if s < 0 else bx1 + 1.0 * bw; a1 = bx0 - 1.0 * bw if s < 0 else bx1 + 1.8 * bw
            a0, a1 = int(max(0, a0)), int(min(Ww, a1))
            if a1 - a0 < 5: continue
            r = Y[y1:min(Hh, y1 + int(0.04 * Hh)), a0:a1]; mm = allm[y1:min(Hh, y1 + int(0.04 * Hh)), a0:a1]
            refs.append(r[~mm])
        refs = [r for r in refs if r.size > 20]
        if not refs: continue
        rr = np.concatenate(refs); yr = float(np.median(rr)); rr = rr[rr > 0.6 * yr]
        if rr.size < 20: continue
        yr = float(np.median(rr)); yc = float(np.percentile(band, 10))
        if yr < 0.01: continue
        # daerah bayangan
        wx0, wx1 = int(max(0, bx0 - 1.0 * bw)), int(min(Ww, bx1 + 1.0 * bw)); wy0, wy1 = int(max(0, y1 - 0.04 * Hh)), int(min(Hh, y1 + 0.10 * Hh))
        win = Y[wy0:wy1, wx0:wx1]; dm = (win < 0.7 * yr) & ~allm[wy0:wy1, wx0:wx1]
        nn, lb, st2, _ = cv2.connectedComponentsWithStats(dm.astype(np.uint8))
        # komponen yang menyentuh pita kontak
        seed = np.zeros_like(dm); seed[ya - wy0:yb - wy0, xa - wx0:xb - wx0] = True
        ids = set(np.unique(lb[seed & dm])) - {0}
        sh = np.isin(lb, list(ids)) if ids else np.zeros_like(dm)
        if sh.sum() > 0:
            ys, xs = np.where(sh); ext_x = (xs.max() - xs.min() + 1) / bw; ext_y = (ys.max() - ys.min() + 1) / bw
            cs = L[wy0:wy1, wx0:wx1][sh].mean(0)
        else:
            ext_x = ext_y = 0; cs = L[ya:yb, xa:xb][~allm[ya:yb, xa:xb]].mean(0)
        cg = np.concatenate([L[y1:min(Hh, y1 + int(0.04 * Hh)), max(0, int(bx0 - 1.8 * bw)):max(0, int(bx0 - bw))].reshape(-1, 3), L[y1:min(Hh, y1 + int(0.04 * Hh)), min(Ww, int(bx1 + bw)):min(Ww, int(bx1 + 1.8 * bw))].reshape(-1, 3)])
        cg = cg[(cg @ np.array([.2126, .7152, .0722])) > 0.6 * yr] if len(cg) else cg
        cgm = cg.mean(0) if len(cg) > 10 else np.array([np.nan] * 3)
        # kelembutan: profil horizontal pada baris tergelap pita kontak, dari tengah ke luar
        rowi = ya + int(np.argmin([np.percentile(Y[q, xa:xb], 10) for q in range(ya, yb)]))
        prof = cv2.GaussianBlur(Y[rowi:rowi + 1].astype(np.float32), (0, 0), 0.8)[0]
        cxp = int((xa + xb) / 2); wid = []
        for s in (-1, 1):
            seg = prof[cxp::s][:int(2.0 * bw)]
            if len(seg) < 6: continue
            lo = seg.min(); hi = yr
            if hi - lo < 0.02: continue
            p = (seg - lo) / (hi - lo)
            k0 = int(np.argmin(seg)); q = p[k0:]
            try:
                a10 = np.where(q >= 0.1)[0][0]; a90 = np.where(q >= 0.9)[0][0]; wid.append(float(a90 - a10) * 2)   # px @1080
            except IndexError: pass
        hs = hue_sat(enc(cs))
        res.append(dict(f=os.path.basename(f), night=night, comp_h=round(h / Hh, 3), y1=round(y1 / Hh, 3), bw_px1080=int(bw * 2), Y_ground=round(yr, 4), Y_contact=round(yc, 4),
                        darkness=round(yr / max(yc, 1e-4), 2), shadow_px=int(sh.sum()), ext_x=round(float(ext_x), 2), ext_y=round(float(ext_y), 2),
                        jenis='jatuh' if max(ext_x, ext_y) > 1.5 else ('kontak' if sh.sum() > 0 else 'tidak ada'),
                        soft_px1080=round(float(np.median(wid)), 1) if wid else None, shadow_rgb_lin=[round(float(v), 4) for v in cs], ground_rgb_lin=[round(float(v), 4) for v in cgm],
                        hue=round(hs[0], 1), sat=round(hs[1], 3), box=[int(xa), int(ya), int(xb), int(yb)]))
    return res, night
def ukur(out):
    dst = os.path.join(out, 'kaki.json'); done = json.load(open(dst)) if os.path.exists(dst) else {}
    sys.path.insert(0, '/root/gajelu/scripts'); import ukur_bayangan as ub
    dt = os.path.join(out, 'tepi.json'); tp = json.load(open(dt)) if os.path.exists(dt) else {}
    for f in sorted(glob.glob(os.path.join(out, 'frames', '*.jpg'))):
        b = os.path.basename(f)
        if b in done and b in tp: continue
        r, night = kaki(f); done[b] = dict(night=night, feet=r)
        tp[b] = [[round(v, 4) for v in x] for x in ub.tepi(f)]
        json.dump(done, open(dst, 'w')); json.dump(tp, open(dt, 'w'))
    print('ok', len(done), flush=True)
def stat(a, p=(25, 50, 75)): a = np.asarray([x for x in a if x is not None and np.isfinite(x)], float); return np.percentile(a, p).round(3).tolist() if len(a) else None
def ringkas(out):
    K = json.load(open(os.path.join(out, 'kaki.json'))); TP = json.load(open(os.path.join(out, 'tepi.json')))
    res = {}
    for grp, sel in (('K_siang', lambda b, d: not b.startswith('ep4') and not d['night']), ('K_malam', lambda b, d: not b.startswith('ep4') and d['night']),
                     ('K_semua', lambda b, d: not b.startswith('ep4')), ('ep4', lambda b, d: b.startswith('ep4'))):
        frames = [b for b, d in K.items() if sel(b, d)]; feet = [x for b in frames for x in K[b]['feet']]
        vids = sorted(set(b.split('_')[0] for b in frames))
        valid = [x for x in feet if x['darkness'] >= 1.0]
        tint = []
        for x in valid:
            s, g = np.array(x['shadow_rgb_lin']), np.array(x['ground_rgb_lin'])
            if np.all(np.isfinite(g)) and g.min() > 1e-3 and x['shadow_px'] > 0: t = (s / g); tint.append(t / t.max())
        tint = np.array(tint)
        # tepi (penumbra) sama dengan v1 tetapi pada sampel ini
        W, R, dk, br = [], [], [], []
        for b in frames:
            rows = TP.get(b, [])
            if len(rows) < 20: continue
            a = np.array(rows); W += a[:, 0].tolist(); R += a[:, 1].tolist(); dk += a[:, 3:6].tolist(); br += a[:, 6:9].tolist()
        dk, br = np.array(dk), np.array(br)
        et = None
        if len(dk):
            md, mb = np.median(dk, 0), np.median(br, 0); t = (md / mb); et = (t / t.max()).round(3).tolist()
        res[grp] = dict(frame=len(frames), video=len(vids), kaki_terdeteksi=len(feet), kaki_valid=len(valid),
                        frame_dengan_kaki=sum(1 for b in frames if K[b]['feet']),
                        darkness_p25_50_75=stat([x['darkness'] for x in valid]), soft_px1080_p25_50_75=stat([x['soft_px1080'] for x in valid]),
                        jenis={j: sum(1 for x in valid if x['jenis'] == j) for j in ('kontak', 'jatuh', 'tidak ada')},
                        ext_maks_per_lebar_alas_p50=stat([max(x['ext_x'], x['ext_y']) for x in valid if x['shadow_px'] > 0], (50,)),
                        tint_bayangan_per_tanah_p50=np.median(tint, 0).round(3).tolist() if len(tint) else None, n_tint=int(len(tint)),
                        sat_bayangan_p50=stat([x['sat'] for x in valid], (50,)), hue_bayangan_p50=stat([x['hue'] for x in valid], (50,)),
                        darkness_per_video_p50={v: round(float(np.median([x['darkness'] for x in valid if x['f'].startswith(v)])), 2) for v in vids if any(x['f'].startswith(v) for x in valid)},
                        tepi_penumbra_px1080_p25_50_75=(np.percentile(W, [25, 50, 75]) * 2).round(2).tolist() if W else None,
                        tepi_rasio_lit_shadow_p50=round(float(np.median(R)), 2) if R else None, tepi_tint_shadow_per_lit=et, tepi_n=len(W))
    json.dump(res, open(os.path.join(out, '_agregat.json'), 'w'), indent=1, ensure_ascii=False); print(json.dumps(res, indent=1, ensure_ascii=False))
def periksa(out, prefix):
    # semua deteksi kaki (darkness >= 1) dengan nomor, untuk verifikasi visual -> isi periksa.json {"no": 1/0}
    import math
    K = json.load(open(os.path.join(out, 'kaki.json'))); items = []
    for b, d in sorted(K.items()):
        for j, x in enumerate(d['feet']):
            if x['darkness'] >= 1: items.append((b, j, x))
    json.dump([[b, j] for b, j, x in items], open(os.path.join(out, 'periksa_index.json'), 'w'))
    tiles = []
    for q, (b, j, x) in enumerate(items):
        im = cv2.imread(os.path.join(out, 'frames', b)); xa, ya, xb, yb = x['box']; cx = (xa + xb) // 2
        x0, y0 = max(0, cx - 75), max(0, ya - 130); cr = np.zeros((180, 150, 3), np.uint8); sub = im[y0:y0 + 180, x0:x0 + 150]; cr[:sub.shape[0], :sub.shape[1]] = sub
        cv2.rectangle(cr, (xa - x0, ya - y0), (xb - x0, yb - y0), (0, 255, 255), 1)
        cv2.rectangle(cr, (0, 0), (40, 16), (0, 0, 0), -1); cv2.putText(cr, str(q), (2, 13), 0, 0.5, (0, 255, 255), 1); tiles.append(cr)
    for s in range(0, len(tiles), 48):
        T = tiles[s:s + 48]
        while len(T) % 8: T.append(np.zeros((180, 150, 3), np.uint8))
        cv2.imwrite(os.path.join(out, f'{prefix}_{s // 48:02d}.jpg'), np.vstack([np.hstack(T[i:i + 8]) for i in range(0, len(T), 8)]), [cv2.IMWRITE_JPEG_QUALITY, 82])
    print(len(items), 'deteksi')
def ringkas_valid(out):
    # hanya deteksi yang lolos verifikasi visual (periksa.json)
    K = json.load(open(os.path.join(out, 'kaki.json'))); idx = json.load(open(os.path.join(out, 'periksa_index.json'))); ok = set(json.load(open(os.path.join(out, 'periksa.json')))['valid'])
    sel = [K[b]['feet'][j] | dict(night=K[b]['night'], frame=b) for q, (b, j) in enumerate(idx) if q in ok]
    res = dict(deteksi_total=len(idx), valid=len(sel), presisi=round(len(sel) / max(1, len(idx)), 3))
    for grp, f in (('K', lambda x: not x['frame'].startswith('ep4')), ('ep4', lambda x: x['frame'].startswith('ep4'))):
        A = [x for x in sel if f(x)]; tint = []
        for x in A:
            s_, g_ = np.array(x['shadow_rgb_lin']), np.array(x['ground_rgb_lin'])
            if np.all(np.isfinite(g_)) and g_.min() > 1e-3 and x['shadow_px'] > 0: t = s_ / g_; tint.append(t / t.max())
        tint = np.array(tint)
        res[grp] = dict(n=len(A), video=len(set(x['frame'].split('_')[0] for x in A)), malam=sum(x['night'] for x in A),
                        darkness_p25_50_75=stat([x['darkness'] for x in A]), soft_px1080_p25_50_75=stat([x['soft_px1080'] for x in A]),
                        jenis={j: sum(1 for x in A if x['jenis'] == j) for j in ('kontak', 'jatuh', 'tidak ada')},
                        luas_bayangan_per_lebar_alas_p50=stat([max(x['ext_x'], x['ext_y']) for x in A if x['shadow_px'] > 0], (25, 50, 75)),
                        tint_rgb_p50=np.median(tint, 0).round(3).tolist() if len(tint) else None, n_tint=int(len(tint)),
                        sat_p50=stat([x['sat'] for x in A], (25, 50, 75)), hue_p50=stat([x['hue'] for x in A], (25, 50, 75)),
                        hex_contoh=['#%02x%02x%02x' % tuple(int(v * 255) for v in enc(np.array(x['shadow_rgb_lin']))) for x in A[:6]])
    json.dump(res, open(os.path.join(out, '_agregat_terverifikasi.json'), 'w'), indent=1, ensure_ascii=False); print(json.dumps(res, indent=1, ensure_ascii=False))
def lembar(out, dst, sel='', n=24):
    K = json.load(open(os.path.join(out, 'kaki.json')))
    items = [(b, x) for b, d in sorted(K.items()) if b.startswith(sel) or (sel == 'K' and not b.startswith('ep4')) for x in d['feet'] if x['darkness'] >= 1][:: max(1, 1)]
    rng = np.random.default_rng(1); idx = rng.choice(len(items), min(n, len(items)), replace=False) if items else []
    tiles = []
    for k in sorted(idx):
        b, x = items[k]; im = cv2.imread(os.path.join(out, 'frames', b)); xa, ya, xb, yb = x['box']
        cx, cy = (xa + xb) // 2, ya; cr = im[max(0, cy - 160):cy + 80, max(0, cx - 100):cx + 100].copy()
        ox, oy = max(0, cx - 100), max(0, cy - 160); cv2.rectangle(cr, (xa - ox, ya - oy), (xb - ox, yb - oy), (0, 255, 255), 1)
        cr = cv2.resize(cr, (200, 240)); cv2.putText(cr, '%.1f %s' % (x['darkness'], x['jenis'][:3]), (3, 14), 0, 0.45, (0, 255, 255), 1)
        cv2.putText(cr, b[:14], (3, 234), 0, 0.35, (255, 255, 255), 1); tiles.append(cr)
    while len(tiles) % 6: tiles.append(np.zeros((240, 200, 3), np.uint8))
    rows = [np.hstack(tiles[i:i + 6]) for i in range(0, len(tiles), 6)]
    cv2.imwrite(dst, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85])
if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'ambil': ambil(sys.argv[2], int(sys.argv[3]), sys.argv[4] if len(sys.argv) > 4 else OUT)
    elif c == 'ambil_lebar': ambil_lebar(int(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else OUT, ids=sys.argv[4].split(',') if len(sys.argv) > 4 else None)
    elif c == 'periksa': periksa(sys.argv[2], sys.argv[3])
    elif c == 'ringkas_valid': ringkas_valid(sys.argv[2])
    elif c == 'ukur': ukur(sys.argv[2] if len(sys.argv) > 2 else OUT)
    elif c == 'ringkas': ringkas(sys.argv[2] if len(sys.argv) > 2 else OUT)
    elif c == 'lembar': lembar(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else '', int(sys.argv[5]) if len(sys.argv) > 5 else 24)
