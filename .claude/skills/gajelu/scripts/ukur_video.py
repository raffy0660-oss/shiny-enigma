#!/usr/bin/env python3
# Ukur satu video GajeLu dan bandingkan dengan target BUKU_PEGANGAN_STAF.md (angka referensi Kacaurus).
#   nice -n 19 python3 -I ukur_video.py <video.mp4> [--json out.json] [--fps 10]
# Satu proses ffmpeg pada satu waktu (video dulu, lalu audio). Ringan: frame diperkecil ke lebar 180 px.
# Keluaran: kecerahan (rata-rata luma 0-255), kontras (p95-p5 luma), saturasi (rata-rata S HSV 0-255), suhu (R-B),
# titik tergelap (p1 luma per frame, 0-1, median), highlight (p98 luma 0-1), panjang shot rata-rata (deteksi potongan
# histogram+selisih piksel), kamera bergerak % (perkiraan kasar: translasi/skala global antar frame), LUFS, LRA, puncak.
# Catatan: definisi warna sama dengan yang dipakai tabel buku (luma BT.601, HSV OpenCV); kamera% hanya perkiraan,
# angka resmi gerak kamera tetap dari tools/camanalyze.py (berat, jangan jalan saat render).
import sys, os, json, re, subprocess
import numpy as np, cv2
ZOOM_T, PAN_T = 0.04, 0.03   # zoom >4 %/s atau geser >3 % lebar/s; dikalibrasi pada Kacaurus 431f05b1: 39,5 % vs camanalyze 42 %

TARGET = [  # (kunci, label, target teks, fungsi lolos, nilai Kacaurus, nilai Inggris)
    ('brightness', 'Kecerahan (0-255)', 'sekitar 130 (±12)', lambda v: 118 <= v <= 142, 130, 113),
    ('contrast', 'Kontras p95-p5', 'sekitar 119 (±15)', lambda v: 104 <= v <= 134, 119, 164),
    ('saturation', 'Saturasi', '80-105', lambda v: 80 <= v <= 105, 80, 119),
    ('temp_rb', 'Suhu warna R-B', 'sekitar +28 (+18…+38)', lambda v: 18 <= v <= 38, 28.6, -4.3),
    ('dark_p1', 'Titik tergelap (luma 0-1)', '0,11-0,25, tidak hitam', lambda v: 0.11 <= v <= 0.25, '0,11-0,25', None),
    ('high_p98', 'Highlight p98 (0-1)', '0,66-0,82 (jarang mentok)', lambda v: 0.66 <= v <= 0.86, '0,66-0,82', None),
    ('shot_mean_s', 'Panjang shot rata-rata (s)', '1,5-3 (Kacaurus 3,2)', lambda v: 1.5 <= v <= 3.5, 3.2, 28),
    ('cam_moving_pct', 'Kamera bergerak % (kasar)', 'pelan, tidak beku (Kacaurus 22-43)', lambda v: 20 <= v <= 70, 22, 77),
    ('I_lufs', 'Loudness LUFS', '-14 (ref median -14,0)', lambda v: -15 <= v <= -13, -14.0, -14.1),
    ('true_peak_dbfs', 'Puncak sejati dBTP', '≤ -1,5 (ref -1,9)', lambda v: -3.5 <= v <= -1.0, -1.9, -2.1),
    ('LRA_lu', 'Rentang loudness LU', '3-4,5 (ref 3,7)', lambda v: 2.5 <= v <= 5, 3.7, 2.15),
]


def probe(src):
    p = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration',
                                   '-of', 'json', src], capture_output=True, text=True).stdout)
    v = next(s for s in p['streams'] if s['codec_type'] == 'video')
    return int(v['width']), int(v['height']), float(p['format']['duration']), any(s['codec_type'] == 'audio' for s in p['streams'])


def video_stats(src, fps):
    W0, H0, dur, has_a = probe(src)
    w = 180; h = int(round(H0 * w / W0 / 2) * 2)
    pr = subprocess.Popen(['nice', '-n', '19', 'ffmpeg', '-v', 'error', '-i', src, '-vf', f'fps={fps},scale={w}:{h}:flags=area',
                           '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    fsz = w * h * 3; rows = []; cuts = [0.0]; prev = prevh = None; i = 0; mov = []
    while True:
        b = pr.stdout.read(fsz)
        if len(b) < fsz: break
        f = np.frombuffer(b, np.uint8).reshape(h, w, 3)
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
        y = g.astype(np.float32); p1, p5, p95, p98 = np.percentile(y, [1, 5, 95, 98])
        bgr = f.reshape(-1, 3).astype(np.float32).mean(0)
        rows.append((y.mean(), p95 - p5, hsv[..., 1].mean(), bgr[2] - bgr[0], p1 / 255, p98 / 255))
        hist = cv2.calcHist([g], [0], None, [32], [0, 256]); cv2.normalize(hist, hist)
        if prev is not None:
            hc = cv2.compareHist(prevh, hist, cv2.HISTCMP_CORREL); md = float(np.mean(cv2.absdiff(prev, g)))
            if (hc < 0.55 and md > 18) or md > 40:
                if i / fps - cuts[-1] > 0.4: cuts.append(i / fps)
                mov.append(None)
            else:   # gerak global kasar: fase-korelasi untuk translasi + rasio skala dari log-polar dilewati (biaya); pakai fitting fitur
                p0 = cv2.goodFeaturesToTrack(prev, 60, 0.01, 6)
                m = 0
                if p0 is not None and len(p0) >= 8:
                    p1_, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(15, 15), maxLevel=2)
                    ok = st.ravel() == 1
                    if ok.sum() >= 8:
                        A, _ = cv2.estimateAffinePartial2D(p0[ok], p1_[ok])
                        if A is not None:
                            sc = float(np.hypot(A[0, 0], A[1, 0])); tx, ty = A[0, 2] / w, A[1, 2] / w
                            m = (abs(sc - 1) * fps, float(np.hypot(tx, ty)) * fps)   # zoom per detik, translasi (lebar/s)
                mov.append(m)
        prev, prevh = g, hist; i += 1
    pr.wait()
    a = np.array(rows); n = len(a)
    shots = np.diff(cuts + [n / fps])
    mv = [int(isinstance(m, tuple) and (m[0] > ZOOM_T or m[1] > PAN_T)) for m in mov if m is not None]
    raw = np.array([m for m in mov if isinstance(m, tuple)]) if any(isinstance(m, tuple) for m in mov) else np.zeros((0, 2))
    return {'dur_s': round(dur, 2), 'frames': n, 'brightness': round(float(a[:, 0].mean()), 1), 'contrast': round(float(a[:, 1].mean()), 1),
            'saturation': round(float(a[:, 2].mean()), 1), 'temp_rb': round(float(a[:, 3].mean()), 1),
            'dark_p1': round(float(np.median(a[:, 4])), 3), 'dark_p1_min': round(float(a[:, 4].min()), 3),
            'black_frames_pct': round(float((a[:, 0] < 8).mean() * 100), 1),
            'high_p98': round(float(np.median(a[:, 5])), 3), 'shots': len(shots),
            'shot_mean_s': round(float(shots.mean()), 2), 'shot_median_s': round(float(np.median(shots)), 2),
            'cam_moving_pct': round(100 * float(np.mean(mv)), 1) if mv else None, 'cuts_t': [round(c, 2) for c in cuts],
            'motion_pct_by_thr': {f'{z}/{t}': round(100 * float(np.mean((raw[:, 0] > z) | (raw[:, 1] > t))), 1) for z, t in ((0.02, 0.01), (0.03, 0.02), (0.04, 0.03), (0.06, 0.04)) } if len(raw) else {}}, has_a


def audio_stats(src):
    r = subprocess.run(['nice', '-n', '19', 'ffmpeg', '-nostats', '-hide_banner', '-i', src, '-vn', '-af', 'ebur128=peak=true',
                        '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = r[r.rfind('Summary:'):]
    g = lambda k: float(re.search(k + r':\s*(-?[\d.]+)', s).group(1))
    return {'I_lufs': g('I'), 'LRA_lu': g('LRA'), 'true_peak_dbfs': g('Peak')}


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): print(__doc__ or open(__file__).read().split('\nimport')[0]); return
    src = a[0]; fps = float(a[a.index('--fps') + 1]) if '--fps' in a else 10.0
    res, has_a = video_stats(src, fps)
    if has_a: res.update(audio_stats(src))
    print(f"\n{os.path.basename(src)}  ({res['dur_s']} s, {res['frames']} frame @ {fps:g} fps, {res['shots']} shot)\n")
    print(f"{'Ukuran':30} {'Hasil':>9}  {'Target GajeLu':34} {'Kacaurus':>10} {'Inggris':>8}  Status")
    print('-' * 108)
    for k, lab, tgt, ok, kv, ev in TARGET:
        v = res.get(k)
        st = '-' if v is None else ('OK' if ok(v) else 'MELESET')
        print(f"{lab:30} {str(v):>9}  {tgt:34} {str(kv):>10} {str(ev if ev is not None else ''):>8}  {st}")
    print(f"\nTambahan: titik tergelap terendah {res['dark_p1_min']}, frame hitam {res['black_frames_pct']} %, shot median {res['shot_median_s']} s.")
    print('Catatan: kamera% kasar (fitting fitur 180 px); target LUFS dari ukuran audio 34 referensi (analisa_ref/audio).')
    if '--json' in a: json.dump(res, open(a[a.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
