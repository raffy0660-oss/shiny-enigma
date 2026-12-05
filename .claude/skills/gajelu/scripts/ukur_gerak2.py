#!/usr/bin/env python3
# GERAK KARAKTER v2 (perbaikan ukur_gerak_karakter.py). Resumable, per video, 1 proses, cv2/onnx 1 thread. Jalankan dengan nice -n 19.
#   nice -n 19 python3 -I scripts/ukur_gerak2.py run <video|daftar.txt> [--out analisa_ref/gerak2] [--id ID]
#   python3 -I scripts/ukur_gerak2.py agregat [--out analisa_ref/gerak2]       (lihat ringkas_gerak2.py)
# Perbaikan terhadap v1 (lihat docs/BRIEF_ANALIS/resep-gerak-karakter.md, bagian AUDIT):
#   1. Semua ambang dalam SATUAN PER DETIK dan pecahan lebar layar (W/s), bukan px per frame -> 24 vs 30 fps adil.
#   2. Segmentasi karakter u2netp (saliency, 1 sampel/detik, hanya dipakai dalam shot yang sama, dilatasi 6 px@180):
#      gerak di DALAM karakter dipisah dari gerak LATAR (daun, air, paralaks kamera). v1 menghitung semuanya sebagai "luas bergerak".
#   3. Kamera = affine dari titik LATAR saja (di luar masker karakter), jadi tangan besar yang bergerak tidak ikut dianggap kamera.
#   4. Zona karakter (kotak masker terbesar): kepala 0-35 %, badan/tangan 35-70 %, kaki 70-100 % -> energi per zona, kecepatan
#      relatif tinggi karakter, perubahan NON-flow di kepala (galat fotometrik setelah warp flow = ganti tekstur wajah/kedip).
#   5. Blur arah: kontrol memakai ARAH YANG SAMA (arah sel bergerak lain di frame itu) pada sel diam, bukan sumbu x/y.
#   6. Kolom shot: tinggi karakter / tinggi frame -> CU / medium / wide.
import sys, os, json, subprocess
import numpy as np, cv2
cv2.setNumThreads(1)
W, H = 180, 320
OUT = '/root/gajelu/analisa_ref/gerak2'
VER = 1
T_RES = 10.5          # px/s @180 = 0.058 W/s : ambang "bergerak" (= v1 0,35 px/frame pada 30 fps)
MODEL = '/root/gajelu/tools/models/u2netp.onnx'
_sess = None
def u2(rgb):
    global _sess
    if _sess is None:
        import onnxruntime as ort
        so = ort.SessionOptions(); so.intra_op_num_threads = 1; so.inter_op_num_threads = 1
        _sess = ort.InferenceSession(MODEL, so)
    x = cv2.resize(rgb, (320, 320), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
    o = _sess.run(None, {_sess.get_inputs()[0].name: x})[0][0, 0]
    o = (o - o.min()) / (o.max() - o.min() + 1e-6)
    m = (cv2.resize(o, (W, H)) > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m); boxes = []
    for i in range(1, n):
        if st[i, 4] >= 0.01 * W * H:
            keep[lab == i] = 1; boxes.append(st[i, :5].tolist())
    boxes.sort(key=lambda b: -b[4])
    return keep, boxes
def pts(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=pts_time', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.split()
    out = []
    for x in r:
        try: out.append(float(x.strip(',')))
        except ValueError: pass
    return np.array(out)
def frames(f):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-fps_mode', 'passthrough', '-vf', f'scale={2*W}:{2*H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    n = 4 * W * H * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(2 * H, 2 * W, 3)
def cam_affine(a, b, bgmask):
    p0 = cv2.goodFeaturesToTrack(a, 200, 0.01, 6, mask=bgmask)
    if p0 is None or len(p0) < 12:
        p0 = cv2.goodFeaturesToTrack(a, 200, 0.01, 6)
    if p0 is None or len(p0) < 12: return None, 0
    p1, st, _ = cv2.calcOpticalFlowPyrLK(a, b, p0, None, winSize=(15, 15), maxLevel=3)
    ok = st.ravel() == 1
    if ok.sum() < 12: return None, 0
    M, inl = cv2.estimateAffine2D(p0[ok], p1[ok], method=cv2.RANSAC, ransacReprojThreshold=1.0)
    return M, (float(inl.mean()) if inl is not None else 0)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
K6 = np.ones((13, 13), np.uint8)
def analyze(f, vid, out):
    dst = os.path.join(out, vid + '.json')
    if os.path.exists(dst):
        try:
            if json.load(open(dst)).get('ver') == VER: return
        except Exception: pass
    T = pts(f)
    # pass 1: semua frame kecil (gray 180, rgb 360) disimpan sementara? terlalu besar untuk video 9 menit -> satu pass, masker dari sampel terdekat SEBELUMNYA atau
    # sampel berikut dalam shot yang sama (lookahead 30 frame dengan buffer).
    buf = []; rows = []; cells = []; blur = []; masks_t = []
    it = frames(f); fps_guess = 30.0
    if len(T) > 10: fps_guess = 1 / np.median(np.diff(T[:200]))
    step = max(1, int(round(fps_guess)))
    allf = []
    # Buffer berjalan: kumpulkan frame + hasil masker tiap 'step' frame, proses frame i setelah masker i+step tersedia
    shot_id = 0; prev = None; prev_rgb = None
    pend = []   # (i, g, g2, rgb_small, cut, shot)
    mask_by_shot = {}  # shot -> list of (i, keep, box)
    def proc(i, g, g2, prevg, prevg2, cut, shot):
        ms = mask_by_shot.get(shot, [])
        cand = [m for m in ms if abs(m[0] - i) <= step]
        if cand:
            mi = min(cand, key=lambda m: abs(m[0] - i)); keep = cv2.dilate(mi[1], K6); box = mi[2]
        else:
            keep = None; box = None
        bg = (1 - keep).astype(np.uint8) * 255 if keep is not None else None
        M, inl = cam_affine(prevg, g, bg)
        fl = cv2.calcOpticalFlowFarneback(prevg, g, None, 0.5, 3, 13, 3, 5, 1.1, 0)
        if M is None: M = np.array([[1, 0, 0], [0, 1, 0]], np.float32)
        cx = M[0, 0] * XX + M[0, 1] * YY + M[0, 2] - XX; cy = M[1, 0] * XX + M[1, 1] * YY + M[1, 2] - YY
        rx = fl[..., 0] - cx; ry = fl[..., 1] - cy; rm = np.hypot(rx, ry) * fps   # px/s @180
        mv = rm > T_RES; mv2 = rm > 2 * T_RES
        camspd = float(np.hypot(cx, cy).mean()) * fps
        # galat fotometrik setelah warp flow penuh (perubahan yang bukan gerak: ganti tekstur, kedip, flash)
        wp = cv2.remap(prevg, XX + fl[..., 0], YY + fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        pe = cv2.absdiff(g, wp).astype(np.float32)
        md = float(cv2.absdiff(g, prevg).mean())
        r = dict(i=i, cut=int(cut), shot=shot, md=round(md, 2), tx=round(float(M[0, 2]) * fps, 2), ty=round(float(M[1, 2]) * fps, 2),
                 lz=round(float(np.log(max(1e-6, abs(np.linalg.det(M[:, :2])))) / 2) * fps, 4), inl=round(inl, 2), cam=round(camspd, 2),
                 mv_all=round(float(mv.mean()), 4), mv2_all=round(float(mv2.mean()), 4))
        C = np.zeros((8, 4, 3), np.float32)
        if keep is not None:
            k = keep > 0; nk = ~k
            x, y, bw, bh, area = box
            r.update(mask=1, cfrac=round(float(k.mean()), 4), ch=round(bh / H, 3), cw=round(bw / W, 3), cy0=round(y / H, 3),
                     mv_in=round(float(mv[k].mean()), 4) if k.any() else 0, mv_out=round(float(mv[nk].mean()), 4) if nk.any() else 0,
                     mv2_in=round(float(mv2[k].mean()), 4) if k.any() else 0, mv2_out=round(float(mv2[nk].mean()), 4) if nk.any() else 0,
                     sp_in50=round(float(np.median(rm[k & mv])), 1) if (k & mv).sum() > 5 else 0, sp_in90=round(float(np.percentile(rm[k & mv], 90)), 1) if (k & mv).sum() > 5 else 0)
            zs = []
            for z0, z1 in ((0, .35), (.35, .70), (.70, 1.0)):
                ya, yb = int(y + z0 * bh), int(y + z1 * bh)
                zm = np.zeros_like(k); zm[ya:yb, x:x + bw] = True; zm &= k
                if zm.sum() < 10: zs += [0, 0, 0, 0, 0]; continue
                zs += [round(float(mv[zm].mean()), 4), round(float(rm[zm].mean()), 1), round(float(np.median(rx[zm])) * fps, 2), round(float(np.median(ry[zm])) * fps, 2), round(float(pe[zm].mean()), 2)]
            r['zone'] = zs   # per zona kepala/badan/kaki: [frac bergerak, kecepatan rata px/s@180, vx med, vy med, galat fotometrik]
            # sel 8x4 di dalam karakter saja
            for gy in range(8):
                for gx in range(4):
                    sl = np.s_[gy * 40:(gy + 1) * 40, gx * 45:(gx + 1) * 45]; m = mv[sl] & k[sl]
                    fr = m.mean()
                    if fr >= 0.2: C[gy, gx] = (np.median(rx[sl][m]) * fps, np.median(ry[sl][m]) * fps, fr)
        else:
            r.update(mask=0)
        # blur arah (setiap frame genap, tanpa cut), di 360x640
        if not cut and i % 4 == 0 and keep is not None:
            gx2 = cv2.Sobel(g2, cv2.CV_32F, 1, 0, ksize=3); gy2 = cv2.Sobel(g2, cv2.CV_32F, 0, 1, ksize=3)
            dirs = []; still = []
            for gy in range(8):
                for gx in range(4):
                    sl2 = np.s_[gy * 80:(gy + 1) * 80, gx * 90:(gx + 1) * 90]
                    ge = float((gx2[sl2] ** 2 + gy2[sl2] ** 2).mean())
                    if ge < 400: continue
                    vx, vy, fr = C[gy, gx]; sp = float(np.hypot(vx, vy)) / fps * 4   # px/frame @720
                    if fr >= 0.5 and sp > 0.5:
                        ux, uy = vx / (sp * fps / 4), vy / (sp * fps / 4)
                        par = float(((gx2[sl2] * ux + gy2[sl2] * uy) ** 2).mean()); per = float(((-gx2[sl2] * uy + gy2[sl2] * ux) ** 2).mean())
                        blur.append([round(sp, 2), round(par / (per + 1e-6), 3), round(ge, 0), 1]); dirs.append((ux, uy))
                    else:
                        sm = mv[gy * 40:(gy + 1) * 40, gx * 45:(gx + 1) * 45].mean()
                        if sm < 0.05: still.append(sl2)
            for q, sl2 in enumerate(still[:6]):
                if not dirs: break
                ux, uy = dirs[q % len(dirs)]
                par = float(((gx2[sl2] * ux + gy2[sl2] * uy) ** 2).mean()); per = float(((-gx2[sl2] * uy + gy2[sl2] * ux) ** 2).mean())
                blur.append([0.0, round(par / (per + 1e-6), 3), 0, 0])
        return r, C
    i = 0
    for rgb2 in it:
        g2 = cv2.cvtColor(rgb2, cv2.COLOR_RGB2GRAY); g = cv2.resize(g2, (W, H), interpolation=cv2.INTER_AREA)
        cut = 0
        if prev is not None:
            d = float(cv2.absdiff(g, prev[0]).mean())
            h1 = np.histogram(g, 32, (0, 256))[0] / g.size; h0 = np.histogram(prev[0], 32, (0, 256))[0] / g.size
            cut = int(float(np.abs(h1 - h0).sum()) > 0.30 and d > 10)
            if cut: shot_id += 1
        sh = shot_id
        # masker: tiap 'step' frame, dan frame pertama tiap shot
        lastm = mask_by_shot.get(sh, [])
        if not lastm or i - lastm[-1][0] >= step:
            keep, boxes = u2(cv2.resize(rgb2, (W, H), interpolation=cv2.INTER_AREA))
            if boxes:
                bx = boxes[0][:]; xs = [b[0] for b in boxes]; ys = [b[1] for b in boxes]
                mask_by_shot.setdefault(sh, []).append((i, keep, boxes[0]))
            else:
                mask_by_shot.setdefault(sh, []).append((i, np.zeros((H, W), np.uint8), [0, 0, W, H, 0]))
            masks_t.append([i, sh, round(float(keep.mean()), 4), [[round(v / (W if k % 2 == 0 else H), 3) for k, v in enumerate(b[:4])] for b in boxes[:4]]])
        if prev is not None:
            pend.append((i, g, g2, prev[0], prev[1], cut, sh))
        # proses frame tertunda yang sudah punya masker lookahead (atau shot sudah lewat)
        while pend and (pend[0][0] + step <= i or pend[0][6] < sh):
            a = pend.pop(0); r, C = proc(*a); rows.append(r); cells.append(C)
        # bersihkan masker shot lama
        for s in [s for s in mask_by_shot if s < sh - 1]: del mask_by_shot[s]
        prev = (g, g2); i += 1
    while pend:
        a = pend.pop(0); r, C = proc(*a); rows.append(r); cells.append(C)
    n = i; T = T[:n] if len(T) >= n else np.arange(n) / fps_guess
    os.makedirs(os.path.join(out, 'raw'), exist_ok=True)
    np.savez_compressed(os.path.join(out, 'raw', vid + '.npz'), cells=np.array(cells, np.float32), t=T, blur=np.array(blur, np.float32) if blur else np.zeros((0, 4), np.float32))
    json.dump(dict(ver=VER, video=f, n=n, fps=round(float(fps_guess), 3), t=[round(x, 4) for x in T.tolist()], rows=rows, masks=masks_t), open(dst, 'w'))
    print('ok', vid, n, 'frame', flush=True)
fps = 30.0
if __name__ == '__main__':
    a = sys.argv[1:]; out = OUT
    if '--out' in a: out = a[a.index('--out') + 1]
    os.makedirs(out, exist_ok=True)
    if a[0] == 'run':
        src = a[1]
        items = []
        if src.endswith('.txt'):
            for ln in open(src):
                ln = ln.strip()
                if ln: vid, path = ln.split('\t'); items.append((vid, path))
        else:
            items.append((a[a.index('--id') + 1] if '--id' in a else os.path.basename(src)[:8], src))
        for vid, path in items:
            r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=pts_time', '-read_intervals', '%+5', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.split()
            tt = np.array([float(x.strip(',')) for x in r if x.strip(',')])
            fps = 1 / np.median(np.diff(tt)) if len(tt) > 5 else 30.0
            try: analyze(path, vid, out)
            except Exception as e: print('GAGAL', vid, e, flush=True)
