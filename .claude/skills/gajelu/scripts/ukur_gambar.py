#!/usr/bin/env python3
# Ukur satu atau beberapa gambar (jpg/png) dengan definisi yang sama dengan ukur_video.py (luma BT.601, HSV OpenCV, 0-255).
#   nice -n 19 python3 -I scripts/ukur_gambar.py a.jpg b.jpg ...   -> tabel kecerahan, kontras p95-p5, saturasi, suhu R-B, p1, p98, % mentok putih (>=250)
import sys, numpy as np, cv2
print('%-34s %6s %6s %6s %7s %6s %6s %6s' % ('file', 'cerah', 'kontr', 'satur', 'R-B', 'p1', 'p98', '%putih'))
for f in sys.argv[1:]:
    im = cv2.imread(f); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    p1, p5, p95, p98 = np.percentile(g, [1, 5, 95, 98]); b = im.reshape(-1, 3).astype(np.float32).mean(0)
    print('%-34s %6.1f %6.1f %6.1f %7.1f %6.3f %6.3f %6.2f' % (f.split('/')[-1][:34], g.mean(), p95 - p5, hsv[..., 1].mean(), b[2] - b[0], p1 / 255, p98 / 255, 100 * (g >= 250).mean()))
