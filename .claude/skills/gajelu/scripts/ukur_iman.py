#!/usr/bin/env python3
"""python3 -I scripts/ukur_iman.py frame1.jpg frame2.jpg ... -> kecerahan, kontras (p95-p5), saturasi (HSV x255), R-B, p2/p98 luma, putih mentok %, glow tidak diukur. Target: docs/BRIEF_ANALIS/resep-cahaya-ep4.md (kecerahan 118-138, kontras 105-135, sat 75-95, R-B +20..+40, p2 0.17-0.25, p98 0.70-0.82)."""
import sys, json, numpy as np, cv2
out = []
for f in sys.argv[1:]:
    im = cv2.imread(f); h = im.shape[0]; im = im[: int(h * 0.82)]; rgb = im[:, :, ::-1].astype(np.float32) / 255
    L = rgb @ np.array([0.299, 0.587, 0.114], dtype=np.float32); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    p = lambda q: float(np.percentile(L, q))
    out.append({'f': f.split('/')[-1], 'kecerahan': round(float(L.mean() * 255), 1), 'kontras': round((p(95) - p(5)) * 255, 1), 'sat': round(float(hsv[:, :, 1].mean()), 1), 'R-B': round(float((rgb[:, :, 0] - rgb[:, :, 2]).mean() * 255), 1), 'p2': round(p(2), 3), 'p98': round(p(98), 3), 'mentok%': round(float((L > 0.97).mean() * 100), 3)})
for o in out: print(json.dumps(o, ensure_ascii=False))
