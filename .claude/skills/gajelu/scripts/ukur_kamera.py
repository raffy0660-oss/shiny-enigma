#!/usr/bin/env python3
# Ukur gerak kamera per frame ASLI (tanpa resample) untuk video referensi.
#   nice -n 19 python3 -I scripts/ukur_kamera.py <video.mp4> [<video2> ...] [--out analisa_ref/kamera] [--stt DIR] [--force]
# Resumable: video yang JSON-nya sudah ada (versi sama) dilewati. Tulis satu JSON per video.
# Per pasangan frame (gray 180x320): goodFeaturesToTrack + LK -> estimateAffinePartial2D (RANSAC)
#   tx  = geser pusat frame, % lebar per frame   (positif = isi gambar bergeser ke kanan = kamera pan ke kiri)
#   ty  = geser pusat frame, % tinggi per frame  (positif = isi turun = kamera tilt ke atas)
#   lz  = ln(skala) per frame (positif = isi membesar = push-in / zoom-in)
#   rot = derajat per frame, res = residu median fit (px di 180 lebar; tinggi = parallax / gerak tokoh)
#   inl = rasio inlier, md = beda piksel rata-rata, hc = korelasi histogram, sh = ketajaman (var Laplacian)
# Potongan: korelasi histogram anjlok / beda piksel melonjak relatif median lokal / fit gagal saat beda besar.
# Transisi lunak (dissolve/fade): rangkaian 4-30 frame dengan beda sedang + fit buruk + histogram bergeser bertahap.
import sys, os, json, math, subprocess
import numpy as np, cv2

VERSION = 4  # v4: fps = avg_frame_rate (r_frame_rate 45/2 menyesatkan; rata-rata nyata ~30 fps)
W, H = 180, 320
args = [a for a in sys.argv[1:]]
out = 'analisa_ref/kamera'; stt_dir = None; force = False; vids = []
i = 0
while i < len(args):
    a = args[i]
    if a == '--out': out = args[i + 1]; i += 2; continue
    if a == '--stt': stt_dir = args[i + 1]; i += 2; continue
    if a == '--force': force = True; i += 1; continue
    vids.append(a); i += 1
os.makedirs(out, exist_ok=True)
cv2.setNumThreads(1)


def probe(src):
    pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                    'stream=width,height,r_frame_rate,avg_frame_rate,nb_frames:format=duration', '-of', 'json', src],
                                   capture_output=True, text=True).stdout)
    st = pr['streams'][0]
    n, d = map(int, st['avg_frame_rate'].split('/'))
    rn, rd = map(int, st['r_frame_rate'].split('/'))
    return dict(w=int(st['width']), h=int(st['height']), fps=n / d, r_fps=rn / rd, nb=int(st.get('nb_frames') or 0), dur=float(pr['format']['duration']))


def measure(src):
    P = probe(src)
    fps = P['fps']
    proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '1', '-i', src, '-fps_mode', 'passthrough', '-vf', f'scale={W}:{H}:flags=area',
                             '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
    fsz = W * H
    cols = {k: [] for k in ['tx', 'ty', 'lz', 'rot', 'res', 'inl', 'md', 'hc', 'sh', 'dup']}
    prev = None; prevh = None; k = 0
    c = np.array([W / 2, H / 2])
    while True:
        buf = proc.stdout.read(fsz)
        if len(buf) < fsz: break
        g = np.frombuffer(buf, np.uint8).reshape(H, W)
        hist = cv2.calcHist([g], [0], None, [32], [0, 256]); cv2.normalize(hist, hist)
        sh = float(cv2.Laplacian(g, cv2.CV_32F).var())
        tx = ty = lz = rot = res = 0.0; inl = 0.0; md = 0.0; hc = 1.0; dup = 0
        if prev is not None:
            hc = float(cv2.compareHist(prevh, hist, cv2.HISTCMP_CORREL))
            md = float(np.mean(cv2.absdiff(prev, g)))
            if md < 0.12:
                dup = 1; inl = 1.0
            else:
                p0 = cv2.goodFeaturesToTrack(prev, maxCorners=250, qualityLevel=0.005, minDistance=5, blockSize=5)
                if p0 is not None and len(p0) >= 10:
                    p1, stt, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(15, 15), maxLevel=3)
                    m = stt.reshape(-1) == 1
                    a, b = p0[m].reshape(-1, 2), p1[m].reshape(-1, 2)
                    if len(a) >= 8:
                        M, iv = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=1.0, maxIters=1000)
                        if M is not None:
                            s = math.hypot(M[0, 0], M[1, 0]); lz = math.log(max(1e-6, s))
                            rot = math.degrees(math.atan2(M[1, 0], M[0, 0]))
                            cc = M[:, :2] @ c + M[:, 2]
                            tx = float((cc[0] - c[0]) / W * 100); ty = float((cc[1] - c[1]) / H * 100)
                            pred = a @ M[:, :2].T + M[:, 2]
                            res = float(np.median(np.linalg.norm(pred - b, axis=1)))
                            inl = float(iv.sum()) / len(a) if iv is not None else 0.0
        for kk, vv in zip(['tx', 'ty', 'lz', 'rot', 'res', 'inl', 'md', 'hc', 'sh', 'dup'], [tx, ty, lz, rot, res, inl, md, hc, sh, dup]):
            cols[kk].append(vv)
        prev = g; prevh = hist; k += 1
    proc.wait()
    return P, {k: np.array(v, float) for k, v in cols.items()}


def find_cuts(C, fps):
    N = len(C['md']); md = C['md']; hc = C['hc']; inl = C['inl']
    cuts = []
    for i in range(1, N):
        lo, hi = max(1, i - 8), min(N, i + 9)
        loc = np.concatenate([md[lo:i], md[i + 1:hi]])
        med = float(np.median(loc)) if len(loc) else 0
        big = md[i] > max(9.0, 3.5 * med + 3)
        if (hc[i] < 0.55 and md[i] > 5) or (big and (inl[i] < 0.5 or hc[i] < 0.9)) or (md[i] > 30 and inl[i] < 0.6):
            if cuts and i - cuts[-1] < max(3, int(0.15 * fps)):
                if md[i] > md[cuts[-1]]: cuts[-1] = i
                continue
            cuts.append(i)
    return cuts


def soft_transitions(C, fps, cuts):
    # dissolve/fade: >=4 frame berturut beda sedang (2..12) + inlier rendah, total pergeseran histogram besar, tanpa potongan keras di dalamnya
    md, inl, hc = C['md'], C['inl'], C['hc']
    N = len(md); out = []; i = 1
    cutset = set(cuts)
    while i < N:
        if 1.5 < md[i] < 14 and inl[i] < 0.55 and i not in cutset:
            j = i
            while j + 1 < N and 1.5 < md[j + 1] < 14 and inl[j + 1] < 0.55 and (j + 1) not in cutset: j += 1
            L = j - i + 1
            if 4 <= L <= int(1.2 * fps):
                drift = float(np.sum(1 - hc[i:j + 1]))
                if drift > 0.04:
                    out.append(dict(t0=round(i / fps, 3), t1=round((j + 1) / fps, 3), frames=L, hist_drift=round(drift, 3)))
            i = j + 1
        else:
            i += 1
    return out


def smooth(x, n):
    if n <= 1 or len(x) < n: return x.copy()
    k = np.ones(n) / n
    return np.convolve(np.pad(x, (n // 2, n - 1 - n // 2), mode='edge'), k, mode='valid')


def ease_shape(sp):
    # sp = kecepatan absolut tersmooth dalam shot; bandingkan sepertiga awal/tengah/akhir
    n = len(sp)
    if n < 9 or sp.max() <= 0: return 'statis', None
    a, b, c = sp[:n // 3].mean(), sp[n // 3:2 * n // 3].mean(), sp[2 * n // 3:].mean()
    pk = int(np.argmax(sp)) / max(1, n - 1)
    m = max(a, b, c)
    if m <= 0: return 'statis', None
    r = dict(awal=round(a / m, 2), tengah=round(b / m, 2), akhir=round(c / m, 2), puncak_pos=round(pk, 2))
    if b >= 1.25 * a and b >= 1.25 * c: return 'ease-in-out', r
    if c >= 1.3 * a and c >= 0.9 * b: return 'ease-in (makin cepat)', r
    if a >= 1.3 * c and a >= 0.9 * b: return 'ease-out (melambat)', r
    return 'linear', r


def classify(S, fps):
    # S: arrays in shot; returns dict
    n = len(S['tx'])
    dur = n / fps
    valid = (S['inl'] > 0.35) | (S['dup'] > 0)
    tx = np.where(valid, S['tx'], 0); ty = np.where(valid, S['ty'], 0); lz = np.where(valid, S['lz'], 0); rot = np.where(valid, S['rot'], 0)
    sm = max(3, int(round(fps / 5)) | 1)
    vx, vy, vz, vr = smooth(tx, sm) * fps, smooth(ty, sm) * fps, smooth(lz, sm) * fps * 100, smooth(rot, sm) * fps
    zoom_total = float(math.exp(lz.sum()))
    pan_total, tilt_total, roll_total = float(tx.sum()), float(ty.sum()), float(rot.sum())
    spd = np.sqrt(vx ** 2 + vy ** 2 + (vz * 0.5) ** 2)  # %/s gabungan (zoom 1%/s ~ 0.5 % layar/s di tepi)
    moving = (np.abs(vz) > 1.0) | (np.abs(vx) > 1.5) | (np.abs(vy) > 1.5) | (np.abs(vr) > 0.5)
    # shake: komponen frekuensi tinggi (gerak dikurangi rata-rata bergerak 0,4 s)
    w = max(3, int(0.4 * fps) | 1)
    hfx = tx - smooth(tx, w); hfy = ty - smooth(ty, w)
    shake = float(np.sqrt(np.mean(hfx ** 2 + hfy ** 2)) * fps)  # %/s rms
    # posisi kumulatif utk sway: banyaknya balik arah dalam pan
    cx = np.cumsum(tx); cy = np.cumsum(ty)
    sway_amp = float(max(np.ptp(cx - smooth(cx, max(3, int(1.0 * fps) | 1))), np.ptp(cy - smooth(cy, max(3, int(1.0 * fps) | 1))))) if n > 5 else 0.0
    rr = float(np.median(S['res'][S['dup'] == 0])) if np.any(S['dup'] == 0) else 0.0
    zc = (zoom_total - 1) * 100
    cls = []
    if abs(zc) >= 2.5 and abs(zc) / max(dur, 0.2) >= 1.0:
        cls.append('push-in' if zc > 0 else 'pull-out')
    if abs(pan_total) >= 4: cls.append('pan-kiri' if pan_total > 0 else 'pan-kanan')
    if abs(tilt_total) >= 4: cls.append('tilt-atas' if tilt_total > 0 else 'tilt-bawah')
    if abs(roll_total) >= 2: cls.append('roll')
    pkv = float(np.max(np.abs(np.c_[vx, vy]))) if n else 0
    if pkv > 60 and dur < 1.2: cls.append('whip?')
    if np.max(np.abs(vz)) > 60: cls.append('snap-zoom?')
    if (cls and rr > 0.6 and (abs(pan_total) >= 4 or abs(tilt_total) >= 4)): cls.append('parallax(dolly/orbit/truck)')
    if shake > 4 and sway_amp < 3: cls.append('micro-shake')
    elif sway_amp >= 1.0 and not cls: cls.append('handheld-sway')
    if not cls:
        cls.append('statis' if moving.mean() < 0.2 else 'drift')
    # easing pada komponen dominan
    comp = {'zoom': np.abs(vz) * 0.5, 'pan': np.abs(vx), 'tilt': np.abs(vy)}
    dom = max(comp, key=lambda k: comp[k].sum())
    ease, er = ease_shape(comp[dom])
    # kapan mulai bergerak (detik dari awal shot) dan kapan diam di akhir
    mv = np.where(moving)[0]
    onset = round(mv[0] / fps, 2) if len(mv) else None
    tail_hold = round((n - 1 - mv[-1]) / fps, 2) if len(mv) else None
    return dict(dur=round(dur, 3), kelas=cls, zoom_total=round(zoom_total, 4), zoom_pct_s=round(zc / max(dur, 1e-3), 2),
                zoom_pct_s_puncak=round(float(np.max(np.abs(vz))), 2), pan_pct=round(pan_total, 2), tilt_pct=round(tilt_total, 2),
                roll_deg=round(roll_total, 2), pan_pct_s_puncak=round(float(np.max(np.abs(vx))), 2), tilt_pct_s_puncak=round(float(np.max(np.abs(vy))), 2),
                laju_rata=round(float(spd.mean()), 2), laju_puncak=round(float(spd.max()), 2), frac_bergerak=round(float(moving.mean()), 3),
                shake_rms_pct_s=round(shake, 2), sway_amp_pct=round(sway_amp, 2), residu_med=round(rr, 3), dominan=dom, easing=ease, easing_detail=er,
                mulai_gerak_s=onset, diam_akhir_s=tail_hold, tajam_med=round(float(np.median(S['sh'])), 1), valid_frac=round(float(valid.mean()), 3))


def dialog(stt_path, shots, cuts_t):
    if not stt_path or not os.path.exists(stt_path): return None
    d = json.load(open(stt_path))
    ws = [w for w in d.get('words', []) if w.get('type') == 'word']
    if not ws: return None
    # kalimat = berakhir tanda baca . ? ! atau jeda >= 0,45 s
    sent_end = []; spk_change = []; word_start = [w['start'] for w in ws]
    for i, w in enumerate(ws):
        nxt = ws[i + 1] if i + 1 < len(ws) else None
        if w['text'].strip()[-1:] in '.?!' or (nxt and nxt['start'] - w['end'] >= 0.45):
            sent_end.append(w['end'])
        if nxt and nxt.get('speaker_id') != w.get('speaker_id'):
            spk_change.append(nxt['start'])
    gaps = [(ws[i]['end'], ws[i + 1]['start']) for i in range(len(ws) - 1)]
    def near(t, arr, tol):
        if not arr: return False
        a = np.asarray(arr); return bool(np.min(np.abs(a - t)) <= tol)
    def in_gap(t, tol=0.12):
        return any(g0 - tol <= t <= g1 + tol for g0, g1 in gaps)
    def mid_word(t):
        return any(w['start'] + 0.08 < t < w['end'] - 0.08 for w in ws)
    res = dict(n_kata=len(ws), n_kalimat=len(sent_end), kata_per_s=round(len(ws) / max(1e-3, ws[-1]['end'] - ws[0]['start']), 2),
               n_ganti_speaker=len(spk_change))
    if cuts_t:
        res['potong_dekat_akhir_kalimat_0.3s'] = round(np.mean([near(t, sent_end, 0.3) for t in cuts_t]), 3)
        res['potong_di_jeda_kata'] = round(np.mean([in_gap(t) for t in cuts_t]), 3)
        res['potong_tengah_kata'] = round(np.mean([mid_word(t) for t in cuts_t]), 3)
        res['potong_dekat_ganti_speaker_0.4s'] = round(np.mean([near(t, spk_change, 0.4) for t in cuts_t]), 3) if spk_change else None
        # acak sebagai pembanding peluang
        rng = np.random.default_rng(1); T = ws[-1]['end']
        rt = rng.uniform(0.5, T, 400)
        res['peluang_acak_akhir_kalimat_0.3s'] = round(np.mean([near(t, sent_end, 0.3) for t in rt]), 3)
        res['peluang_acak_tengah_kata'] = round(np.mean([mid_word(t) for t in rt]), 3)
    if sent_end:
        res['kalimat_per_shot'] = round(len(sent_end) / max(1, len(shots)), 2)
    # per shot: kata yang diucapkan selama shot
    for s in shots:
        ww = [w['text'] for w in ws if s['t0'] <= w['start'] < s['t1']]
        s['kata'] = ' '.join(ww)[:200]
        s['n_kata'] = len(ww)
        s['speaker'] = sorted({w.get('speaker_id') for w in ws if s['t0'] <= w['start'] < s['t1']} - {None})
    return res


def run(src):
    name = os.path.splitext(os.path.basename(src))[0]
    dst = os.path.join(out, name + '.json')
    if not force and os.path.exists(dst):
        try:
            if json.load(open(dst)).get('version') == VERSION:
                print('lewati', name); return
        except Exception: pass
    old = None
    if os.path.exists(dst):
        try: old = json.load(open(dst))
        except Exception: old = None
    if old and old.get('per_frame') and not force:
        # turunkan ulang dari per_frame yang sudah diukur (tanpa decode ulang): hanya fps/potongan/shot berubah
        P = probe(src); C = {k: np.array(v, float) for k, v in old['per_frame'].items()}
    else:
        P, C = measure(src)
    fps = P['fps']; N = len(C['md'])
    cuts = find_cuts(C, fps)
    soft = soft_transitions(C, fps, cuts)
    bounds = [0] + cuts + [N]
    shots = []
    for a, b in zip(bounds[:-1], bounds[1:]):
        if b - a < 2: continue
        S = {k: v[a:b].copy() for k, v in C.items()}
        S['tx'][0] = S['ty'][0] = S['lz'][0] = S['rot'][0] = 0  # frame potong
        d = classify(S, fps)
        d.update(i0=a, i1=b, t0=round(a / fps, 3), t1=round(b / fps, 3))
        shots.append(d)
    cuts_t = [round(c / fps, 3) for c in cuts]
    stt = None
    if stt_dir:
        stt = os.path.join(stt_dir, name + '.json')
    dl = dialog(stt, shots, cuts_t)
    pf = {k: [round(float(x), 5 if k in ('lz',) else 4) for x in v] for k, v in C.items() if k != 'dup'}
    pf['dup'] = [int(x) for x in C['dup']]
    J = dict(version=VERSION, name=name, src_fps=round(fps, 4), r_frame_rate=round(P['r_fps'], 3), size=[P['w'], P['h']], frames=N, dur=round(N / fps, 3),
             catatan='Diukur di fps sumber (tanpa resample). tx %lebar/frame, ty %tinggi/frame, lz ln(skala)/frame, rot deg/frame.',
             dup_frac=round(float(C['dup'].mean()), 4), cuts_t=cuts_t, transisi_lunak=soft, dialog=dl, shots=shots, per_frame=pf)
    tmp = dst + '.tmp'
    json.dump(J, open(tmp, 'w'), separators=(',', ':'), ensure_ascii=False)
    os.replace(tmp, dst)
    print('ok', name, N, 'frame', len(shots), 'shot', flush=True)


for v in vids:
    run(v)
