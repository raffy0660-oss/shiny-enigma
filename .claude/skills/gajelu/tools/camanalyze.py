# Camera-movement analysis of one video at 60 fps.
#   python3 -I camanalyze.py <video> <outdir>
# Per frame: cut score + global 2D motion (similarity fit on tracked features): pan (tx), tilt (ty), zoom (scale), roll, fit residual (parallax).
# Per shot: duration, motion class, speeds, easing, shake. Writes <outdir>/<name>.json and a contact sheet <name>_sheet.jpg.
import sys, os, json, subprocess, math
import numpy as np, cv2

src, outdir = sys.argv[1], sys.argv[2]
os.makedirs(outdir, exist_ok=True)
name = os.path.splitext(os.path.basename(src))[0]
FPS = 60
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,duration:format=duration', '-of', 'json', src], capture_output=True, text=True).stdout)
st = pr['streams'][0]; W0, H0 = int(st['width']), int(st['height'])
num, den = map(int, st['r_frame_rate'].split('/')); src_fps = num / den
dur = float(pr['format'].get('duration') or st.get('duration') or 0)
w = 320; h = int(round(H0 * w / W0 / 2) * 2)
proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'fps={FPS},scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
fsz = w * h
prev = None; prevh = None; rows = []; i = 0
while True:
    buf = proc.stdout.read(fsz)
    if len(buf) < fsz: break
    g = np.frombuffer(buf, np.uint8).reshape(h, w)
    hist = cv2.calcHist([g], [0], None, [32], [0, 256]); cv2.normalize(hist, hist)
    r = {'i': i, 't': i / FPS}
    if prev is not None:
        r['hc'] = float(cv2.compareHist(prevh, hist, cv2.HISTCMP_CORREL))
        r['md'] = float(np.mean(cv2.absdiff(prev, g)))
        if r['md'] < 0.15:            # duplicate of the previous frame (source fps < 60): no new information
            r.update(tx=0.0, ty=0.0, sc=1.0, rot=0.0, res=0.0, n=0, dup=1); rows.append(r); i += 1; continue
        p0 = cv2.goodFeaturesToTrack(prev, maxCorners=300, qualityLevel=0.01, minDistance=7)
        tx = ty = rot = 0.0; sc = 1.0; res = 0.0; ok = 0
        if p0 is not None and len(p0) >= 12:
            p1, stt, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(21, 21), maxLevel=3)
            m = stt.reshape(-1) == 1
            a, b = p0[m].reshape(-1, 2), p1[m].reshape(-1, 2)
            if len(a) >= 10:
                M, inl = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=1.5)
                if M is not None:
                    sc = float(math.hypot(M[0, 0], M[1, 0])); rot = float(math.degrees(math.atan2(M[1, 0], M[0, 0])))
                    # translation of the frame centre (so zoom about a corner is not read as a pan)
                    c = np.array([w / 2, h / 2]); cc = M[:, :2] @ c + M[:, 2]
                    tx, ty = float((cc[0] - c[0]) / w), float((cc[1] - c[1]) / w)
                    pred = (a @ M[:, :2].T) + M[:, 2]; res = float(np.median(np.linalg.norm(pred - b, axis=1))); ok = int(inl.sum()) if inl is not None else 0
        r.update(tx=tx, ty=ty, sc=sc, rot=rot, res=res, n=ok)
    rows.append(r); prev = g; prevh = hist; i += 1
proc.wait()
N = len(rows)
k = 1
while k < N:
    if not rows[k].get('dup'):
        j = k - 1; run = 0
        while j > 0 and rows[j].get('dup'): run += 1; j -= 1
        if run and 'tx' in rows[k]:
            n = run + 1; ls = math.log(max(1e-6, rows[k]['sc'])) / n
            for q in range(k - run, k + 1):
                rows[q]['tx'] = rows[k]['tx'] / n if q == k else rows[k]['tx'] / n; rows[q]['ty'] = rows[k]['ty'] / n; rows[q]['sc'] = math.exp(ls); rows[q]['rot'] = rows[k]['rot'] / n
            rows[k]['md'] = rows[k]['md']
    k += 1
# ---- cuts: big histogram change or big pixel change relative to the local median ----
md = np.array([r.get('md', 0) for r in rows]); hc = np.array([r.get('hc', 1) for r in rows])
cuts = [0]
for k in range(1, N):
    lo, hi = max(1, k - 30), min(N, k + 30)
    base = np.median(md[lo:hi]) + 1e-3
    if (hc[k] < 0.55 and md[k] > 12) or (md[k] > 28 and md[k] > 4.5 * base) or (md[k] > 45):
        if k - cuts[-1] >= 6: cuts.append(k)
cuts.append(N)
def shot_stats(a, b):
    seg = rows[a + 1:b]  # motion between frames inside the shot
    if len(seg) < 3: return None
    tx = np.array([r['tx'] for r in seg]); ty = np.array([r['ty'] for r in seg]); sc = np.array([r['sc'] for r in seg]); ro = np.array([r['rot'] for r in seg]); rs = np.array([r['res'] for r in seg])
    # smooth (camera intent) vs residual jitter (shake)
    k = 9
    ker = np.ones(k) / k
    sm = lambda x: np.convolve(np.pad(x, (k // 2, k // 2), mode='edge'), ker, mode='valid')
    txs, tys, zs = sm(tx), sm(ty), sm(np.log(sc))
    shake = float(np.std(tx - txs) + np.std(ty - tys)) * FPS          # frame-widths/s of jitter
    pan = float(np.sum(txs)); tilt = float(np.sum(tys)); zoom = float(np.exp(np.sum(zs)))  # total over the shot
    T = len(seg) / FPS
    spd = np.hypot(txs, tys) * FPS + np.abs(zs) * FPS * 0.5               # combined speed (frame-widths/s)
    q = max(1, len(spd) // 4)
    ease = {'start': float(np.mean(spd[:q])), 'mid': float(np.mean(spd[q:-q])) if len(spd) > 2 * q else float(np.mean(spd)), 'end': float(np.mean(spd[-q:]))}
    moving = spd > 0.03
    cls = []
    if abs(pan) > 0.08: cls.append('pan ' + ('kiri' if pan > 0 else 'kanan'))     # image moves right -> camera pans left
    if abs(tilt) > 0.06: cls.append('tilt ' + ('atas' if tilt > 0 else 'bawah'))
    if zoom > 1.04: cls.append('push-in')
    elif zoom < 0.96: cls.append('pull-out')
    if abs(float(np.sum(ro))) > 2.5: cls.append('roll')
    if shake > 0.35: cls.append('handheld/shake')
    if not cls: cls.append('statis' if float(np.mean(moving)) < 0.25 else 'drift halus')
    par = float(np.median(rs))
    return {'t0': rows[a]['t'], 't1': rows[b - 1]['t'], 'dur': round(T, 2), 'class': cls, 'pan': round(pan, 3), 'tilt': round(tilt, 3), 'zoom': round(zoom, 3), 'push_rate_pct_s': round(float(np.mean(zs)) * FPS * 100, 1), 'roll': round(float(np.sum(ro)), 2),
            'shake': round(shake, 3), 'speed_avg': round(float(np.mean(spd)), 3), 'speed_max': round(float(np.max(spd)), 3), 'moving_frac': round(float(np.mean(moving)), 2), 'ease': {k2: round(v, 3) for k2, v in ease.items()}}
shots = []
for s in range(len(cuts) - 1):
    a, b = cuts[s], cuts[s + 1]
    ss = shot_stats(a, b)
    if ss: shots.append(ss)
real, trans = [], []
k = 0
while k < len(shots):
    if shots[k]['dur'] < 0.25:
        j = k
        while j < len(shots) and shots[j]['dur'] < 0.25: j += 1
        grp = shots[k:j]; px = sum(x['pan'] for x in grp); py = sum(x['tilt'] for x in grp); z = float(np.prod([x['zoom'] for x in grp]))
        kind = 'whip ' + ('horizontal' if abs(px) >= abs(py) else 'vertikal') if max(abs(px), abs(py)) > 0.05 else ('zoom-blur' if abs(math.log(max(z, 1e-6))) > 0.1 else 'cut cepat/flash')
        trans.append({'t': grp[0]['t0'], 'dur': round(grp[-1]['t1'] - grp[0]['t0'] + 1 / FPS, 2), 'type': kind, 'n': len(grp)}); k = j
    else: real.append(shots[k]); k += 1
shots = real
out = {'name': name, 'transitions': trans, 'src_fps': src_fps, 'size': [W0, H0], 'dur': dur, 'frames60': N, 'shots': shots,
       'per_frame': [{'t': round(r['t'], 3), 'tx': round(r.get('tx', 0), 5), 'ty': round(r.get('ty', 0), 5), 'sc': round(r.get('sc', 1), 5), 'rot': round(r.get('rot', 0), 4), 'md': round(r.get('md', 0), 2)} for r in rows]}
json.dump(out, open(os.path.join(outdir, name + '.json'), 'w'))
# ---- contact sheet: one row per shot (first / middle / last frame) ----
TW = 180; TH = int(TW * H0 / W0)
rowsimg = []
for k, s in enumerate(shots[:60]):
    ims = []
    for t in (s['t0'] + 0.05, (s['t0'] + s['t1']) / 2, max(s['t0'], s['t1'] - 0.05)):
        b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-vf', f'scale={TW}:{TH}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
        im = np.frombuffer(b, np.uint8).reshape(TH, TW, 3) if len(b) == TW * TH * 3 else np.zeros((TH, TW, 3), np.uint8)
        ims.append(im)
    lab = np.full((TH, 300, 3), 245, np.uint8)
    for j, line in enumerate([f'#{k+1}  {s["t0"]:.2f}-{s["t1"]:.2f}s  ({s["dur"]}s)', ', '.join(s['class']), f'pan {s["pan"]} tilt {s["tilt"]} zoom {s["zoom"]}', f'spd {s["speed_avg"]} shake {s["shake"]} push {s["push_rate_pct_s"]}%/s', f'ease {s["ease"]["start"]}/{s["ease"]["mid"]}/{s["ease"]["end"]}']):
        cv2.putText(lab, line, (6, 22 + j * 22), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (20, 20, 20), 1, cv2.LINE_AA)
    rowsimg.append(np.hstack(ims + [lab]))
if rowsimg:
    sheet = np.vstack(rowsimg)
    cv2.imwrite(os.path.join(outdir, name + '_sheet.jpg'), sheet, [cv2.IMWRITE_JPEG_QUALITY, 82])
print(json.dumps({'name': name, 'dur': round(dur, 1), 'fps': round(src_fps, 2), 'size': [W0, H0], 'shots': len(shots), 'transitions': len(trans)}))
