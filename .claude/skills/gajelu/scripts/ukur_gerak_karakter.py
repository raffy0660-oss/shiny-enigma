#!/usr/bin/env python3
# Gerak KARAKTER di video referensi (bukan kamera). Resumable, per video; satu proses, cv2 1 thread, jalankan dengan nice.
#   nice -n 19 python3 -I scripts/ukur_gerak_karakter.py <video.mp4|dir> [--out analisa_ref/gerak] [--force]
#   python3 -I scripts/ukur_gerak_karakter.py agregat [--out analisa_ref/gerak]
#   python3 -I scripts/ukur_gerak_karakter.py strip <video> <t0> <n> <out.jpg> [x0,y0,x1,y1 crop 0..1] [scale]   (frame ASLI berurutan)
# Metode per pasangan frame ASLI (-fps_mode passthrough, gray 180x320):
#   kamera  = affine penuh dari LK (goodFeatures -> estimateAffine2D RANSAC); flow Farneback dikurangi flow kamera = gerak residu (tokoh + parallax)
#   masker  = |residu| > 0.35 px (180 lebar = 1.4 px di 720)
#   sel 4x8 (45x40 px): median vektor residu bila >= 20 % sel bergerak -> deret kecepatan per sel -> akselerasi, jerk, spektrum, stroke (ease)
#   step/hold = frame di segmen bergerak yang residunya < 15 % median 0,5 s sekitarnya (pose ditahan 1 frame = 'on 2s')
#   blur arah = di 360x640, energi gradien SEARAH gerak / TEGAK LURUS gerak pada sel bergerak, dikelompokkan per kecepatan;
#              blur gerak sungguhan menurunkan rasio saat cepat; blur kompresi menurunkan keduanya (isotropik)
import sys, os, json, glob, hashlib, subprocess
import numpy as np, cv2
cv2.setNumThreads(1)
W, H, GX, GY = 180, 320, 4, 8
OUT = '/root/gajelu/analisa_ref/gerak'
VER = 2
def read_frames(f, w, h):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-fps_mode', 'passthrough', '-vf', f'scale={w}:{h}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
    n = w * h
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(h, w)
def pts(f):
    r = [x.strip(',') for x in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=pts_time', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.split()]
    return np.array([float(x) for x in r if x.replace('.', '').isdigit()])
def cam_affine(a, b):
    p0 = cv2.goodFeaturesToTrack(a, 200, 0.01, 6)
    if p0 is None or len(p0) < 12: return None, 0
    p1, st, _ = cv2.calcOpticalFlowPyrLK(a, b, p0, None, winSize=(15, 15), maxLevel=3)
    ok = st.ravel() == 1
    if ok.sum() < 12: return None, 0
    M, inl = cv2.estimateAffine2D(p0[ok], p1[ok], method=cv2.RANSAC, ransacReprojThreshold=1.0)
    return M, (float(inl.mean()) if inl is not None else 0)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
def analyze(f, out, force=False):
    vid = os.path.basename(f)[:8]; dst = os.path.join(out, vid + '.json')
    if os.path.exists(dst) and not force:
        try:
            if json.load(open(dst)).get('ver') == VER: return
        except Exception: pass
    T = pts(f)
    big = read_frames(f, 2 * W, 2 * H)
    prev = prevb = None; rows = []; cells = []; blur = []
    for i, g2 in enumerate(big):
        g = cv2.resize(g2, (W, H), interpolation=cv2.INTER_AREA)
        if prev is None: prev, prevb = g, g2; rows.append(None); cells.append(np.zeros((GY, GX, 3), np.float32)); continue
        d = cv2.absdiff(g, prev).astype(np.float32); md = float(d.mean())
        h1 = np.histogram(g, 32, (0, 256))[0] / g.size; h0 = np.histogram(prev, 32, (0, 256))[0] / g.size
        hd = float(np.abs(h1 - h0).sum())
        cut = hd > 0.30 and md > 10
        M, inl = cam_affine(prev, g)
        fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 13, 3, 5, 1.1, 0)
        if M is None: M = np.array([[1, 0, 0], [0, 1, 0]], np.float32)
        cx = M[0, 0] * XX + M[0, 1] * YY + M[0, 2] - XX; cy = M[1, 0] * XX + M[1, 1] * YY + M[1, 2] - YY
        rx = fl[..., 0] - cx; ry = fl[..., 1] - cy; rm = np.hypot(rx, ry)
        mask = rm > 0.35
        area = float(mask.mean()); en = float(rm[mask].mean()) if mask.any() else 0.0
        camspd = float(np.hypot(cx, cy).mean())
        C = np.zeros((GY, GX, 3), np.float32)
        for gy in range(GY):
            for gx in range(GX):
                sl = np.s_[gy * 40:(gy + 1) * 40, gx * 45:(gx + 1) * 45]; m = mask[sl]
                fr = m.mean()
                if fr >= 0.2: C[gy, gx] = (np.median(rx[sl][m]), np.median(ry[sl][m]), fr)
        cells.append(C)
        # blur arah di 360x640 (frame sekarang), sel bergerak vs sel diam
        if not cut and area > 0.01:
            gx2 = cv2.Sobel(g2, cv2.CV_32F, 1, 0, ksize=3); gy2 = cv2.Sobel(g2, cv2.CV_32F, 0, 1, ksize=3)
            lap = cv2.Laplacian(g2, cv2.CV_32F)
            for gy in range(GY):
                for gx in range(GX):
                    vx, vy, fr = C[gy, gx]
                    sl2 = np.s_[gy * 80:(gy + 1) * 80, gx * 90:(gx + 1) * 90]
                    ge = float((gx2[sl2] ** 2 + gy2[sl2] ** 2).mean())
                    if ge < 400: continue  # sel datar (langit/dinding polos)
                    sp = float(np.hypot(vx, vy)) * 4  # px per frame di skala 720
                    if fr >= 0.5 and sp > 0.5:
                        ux, uy = vx / (sp / 4), vy / (sp / 4)
                        par = float(((gx2[sl2] * ux + gy2[sl2] * uy) ** 2).mean()); per = float(((-gx2[sl2] * uy + gy2[sl2] * ux) ** 2).mean())
                        blur.append([round(sp, 2), round(par / (per + 1e-6), 3), round(float(lap[sl2].var()), 1), 1])
                    elif fr < 0.05:
                        # sel diam: rasio terhadap arah acak tetap (horisontal) sebagai kontrol
                        par = float((gx2[sl2] ** 2).mean()); per = float((gy2[sl2] ** 2).mean())
                        blur.append([0.0, round(par / (per + 1e-6), 3), round(float(lap[sl2].var()), 1), 0])
        rows.append([round(md, 2), round(hd, 3), int(cut), round(float(M[0, 2]), 3), round(float(M[1, 2]), 3), round(float(np.log(max(1e-6, abs(np.linalg.det(M[:, :2])))) / 2), 5), round(inl, 2), round(area, 4), round(en, 3), round(camspd, 3)])
        prev, prevb = g, g2
    n = len(rows); T = T[:n] if len(T) >= n else np.arange(n) / 30.0
    np.savez_compressed(os.path.join(out, 'raw', vid + '.npz'), cells=np.array(cells, np.float32), t=T, blur=np.array(blur, np.float32) if blur else np.zeros((0, 4), np.float32))
    json.dump(dict(ver=VER, video=os.path.basename(f), n=n, t=[round(x, 4) for x in T.tolist()], cols=['md', 'hd', 'cut', 'tx', 'ty', 'lz', 'inl', 'area', 'energy', 'camspd'], rows=rows), open(dst, 'w'))
    print('ok', vid, n, 'frame', flush=True)
def vids(p):
    fs = sorted(glob.glob(os.path.join(p, '*.mp4'))) if os.path.isdir(p) else [p]; seen = set(); res = []
    for f in fs:
        h = hashlib.md5(open(f, 'rb').read()).hexdigest()
        if h in seen: print('duplikat dilewati', os.path.basename(f)); continue
        seen.add(h); res.append(f)
    return res
def strip(f, t0, n, outp, crop=None, sc=1.0):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-i', f, '-fps_mode', 'passthrough', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    fr = np.frombuffer(r, np.uint8).reshape(-1, 1280, 720, 3)
    ims = []
    for k, im in enumerate(fr):
        if crop: x0, y0, x1, y1 = crop; im = im[int(y0 * 1280):int(y1 * 1280), int(x0 * 720):int(x1 * 720)]
        im = cv2.resize(im, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA).copy()
        cv2.putText(im, '%d' % k, (4, 18), 0, 0.6, (0, 255, 255), 2); ims.append(im)
    cv2.imwrite(outp, np.hstack(ims), [cv2.IMWRITE_JPEG_QUALITY, 88])
if __name__ == '__main__':
    a = sys.argv[1:]; out = OUT
    if '--out' in a: out = a[a.index('--out') + 1]
    if a[0] == 'strip':
        crop = [float(x) for x in a[5].split(',')] if len(a) > 5 and ',' in a[5] else None
        strip(a[1], float(a[2]), int(a[3]), a[4], crop, float(a[6]) if len(a) > 6 else 1.0); sys.exit()
    if a[0] == 'agregat':
        import importlib.util
        spec = importlib.util.spec_from_file_location('ag', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ringkas_gerak.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); m.main(out); sys.exit()
    os.makedirs(os.path.join(out, 'raw'), exist_ok=True)
    for f in vids(a[0]): analyze(f, out, '--force' in a)
