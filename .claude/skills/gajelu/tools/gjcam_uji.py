#!/usr/bin/env python3
# Uji tertutup gjcam.js: render titik hasil tools/gjcam_sim.mjs jadi frame 180x320 (cv2, tanpa browser), lalu ukur dengan
# estimator yang SAMA dengan scripts/ukur_kamera.py (GFTT + LK + estimateAffinePartial2D). Bandingkan dengan target referensi.
#   python3 -I tools/gjcam_uji.py <sim.json> <cases.json> <out_dir>
# Keluaran: <out_dir>/gjcam_uji.json (angka ukur vs target) + strip per kasus <out_dir>/sim_<name>.jpg (8 frame, 150 px).
import sys, json, math, os
import numpy as np, cv2
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'scripts'))
sim = json.load(open(sys.argv[1])); cases = {c['name']: c for c in json.load(open(sys.argv[2]))}; od = sys.argv[3]
os.makedirs(od, exist_ok=True)
W, H = 180, 320
cv2.setNumThreads(1)
rng = np.random.default_rng(3)
NP = 4000
shade = rng.integers(60, 250, NP); rad = rng.uniform(1.2, 3.2, NP)
cls_col = {0: (200, 170, 150), 1: (120, 150, 110), 2: (60, 90, 230), 3: (40, 40, 40), 4: (150, 120, 200)}


def render(pts, color=False, scale=1):
    im = np.full((H * scale, W * scale, 3 if color else 1), 128, np.uint8)
    for x, y, d, i in sorted(pts, key=lambda p: -p[2]):
        r = max(1, int(rad[i] * 3.0 / max(0.4, d) * scale))
        c = int(shade[i])
        col = tuple(int(c * 0.5 + 0.5 * k) for k in cls_col[0 if i < 1400 else 1 if i < 2800 else 2 if i < 3300 else 3 if i < 3460 else 4]) if color else (c,)
        cv2.circle(im, (int(x * scale), int(y * scale)), r, col, -1, cv2.LINE_AA)
    return im


def est(prev, g):
    c = np.array([W / 2, H / 2])
    md = float(np.mean(cv2.absdiff(prev, g)))
    if md < 0.12: return 0, 0, 0, 0
    p0 = cv2.goodFeaturesToTrack(prev, maxCorners=250, qualityLevel=0.005, minDistance=5, blockSize=5)
    p1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(15, 15), maxLevel=3)
    m = st.reshape(-1) == 1; a, b = p0[m].reshape(-1, 2), p1[m].reshape(-1, 2)
    M, iv = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=1.0, maxIters=1000)
    if M is None: return 0, 0, 0, 0
    s = math.hypot(M[0, 0], M[1, 0]); cc = M[:, :2] @ c + M[:, 2]
    return (cc[0] - c[0]) / W * 100, (cc[1] - c[1]) / H * 100, math.log(s), math.degrees(math.atan2(M[1, 0], M[0, 0]))


R = {}
for name, d in sim.items():
    fps = d['fps']; fr = d['frames']
    gs = [cv2.cvtColor(render(p, True), cv2.COLOR_BGR2GRAY) for p in fr]
    rows = [est(gs[k - 1], gs[k]) for k in range(1, len(gs))]
    tx, ty, lz, rot = [np.array([r[j] for r in rows]) for j in range(4)]
    w = max(3, int(fps / 5) | 1); k = np.ones(w) / w
    smv = lambda x: np.convolve(np.pad(x, (w // 2, w - 1 - w // 2), mode='edge'), k, mode='valid')
    vz = smv(lz) * fps * 100; vx = smv(tx) * fps; vy = smv(ty) * fps
    zt = (math.exp(lz.sum()) - 1) * 100
    wl = max(3, int(fps) | 1); kl = np.ones(wl) / wl
    xc = np.cumsum(tx); yc = np.cumsum(ty)
    dx = xc - np.convolve(np.pad(xc, (wl // 2, wl - 1 - wl // 2), mode='edge'), kl, mode='valid')
    dy = yc - np.convolve(np.pad(yc, (wl // 2, wl - 1 - wl // 2), mode='edge'), kl, mode='valid')
    n = len(dx); F = np.abs(np.fft.rfft(dx * np.hanning(n))) + np.abs(np.fft.rfft(dy * np.hanning(n))); fq = np.fft.rfftfreq(n, 1 / fps); mm = fq >= 0.2
    R[name] = dict(target=cases[name].get('target'), ukur=dict(
        zoom_total_pct=round(zt, 2), zoom_puncak_pct_s=round(float(np.max(np.abs(vz))), 2), pan_total_pct=round(float(tx.sum()), 2),
        pan_puncak_pct_s=round(float(np.max(np.abs(vx))), 2), tilt_total_pct=round(float(ty.sum()), 2), tilt_puncak_pct_s=round(float(np.max(np.abs(vy))), 2),
        roll_total_deg=round(float(rot.sum()), 2), sway_rms_pct=round(float(np.sqrt(np.mean(dx ** 2 + dy ** 2))), 3),
        sway_frek_puncak_hz=round(float(fq[mm][np.argmax(F[mm])]), 2) if mm.any() else None))
    # strip 8 frame
    idx = np.linspace(0, len(fr) - 1, 8).astype(int)
    tiles = []
    for i in idx:
        im = cv2.resize(render(fr[i], True, 2), (150, 266), interpolation=cv2.INTER_AREA)
        cv2.rectangle(im, (0, 248), (150, 266), (0, 0, 0), -1)
        cv2.putText(im, f'{i / fps:.2f}s', (4, 261), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (255, 255, 255), 1, cv2.LINE_AA)
        tiles.append(np.pad(im, ((0, 0), (0, 2), (0, 0)), constant_values=255))
    row = np.hstack(tiles); bar = np.full((22, row.shape[1], 3), 255, np.uint8)
    cv2.putText(bar, f'gjcam sim: {name}', (4, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1, cv2.LINE_AA)
    cv2.imwrite(f'{od}/sim_{name}.jpg', np.vstack([bar, row]), [cv2.IMWRITE_JPEG_QUALITY, 82])
    print(name, R[name]['ukur'], 'target', R[name]['target'])
json.dump(R, open(f'{od}/gjcam_uji.json', 'w'), indent=1)
