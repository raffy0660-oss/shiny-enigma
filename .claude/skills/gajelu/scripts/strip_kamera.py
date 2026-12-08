#!/usr/bin/env python3
# Strip frame bukti: N frame berurutan (berjarak sama) dari t0..t1 sebuah video, dengan label detik.
#   nice -n 19 python3 -I scripts/strip_kamera.py <video> <t0> <t1> <out.jpg> [n=8] [lebar_tile=180] [judul]
import sys, subprocess, numpy as np, cv2, json
src, t0, t1, dst = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
n = int(sys.argv[5]) if len(sys.argv) > 5 else 8
tw = int(sys.argv[6]) if len(sys.argv) > 6 else 180
title = sys.argv[7] if len(sys.argv) > 7 else ''
th = int(round(tw * 16 / 9 / 2) * 2)
ts = np.linspace(t0, t1, n)
tiles = []
span = max(0.05, t1 - t0)
r = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '1', '-ss', f'{t0:.3f}', '-i', src, '-t', f'{span + 0.2:.3f}', '-vf',
                    f'fps={n / span:.4f}:start_time=0,scale={tw}:{th}', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True)
fsz = tw * th * 3
for k, t in enumerate(ts):
    b = r.stdout[k * fsz:(k + 1) * fsz]
    im = np.frombuffer(b, np.uint8).reshape(th, tw, 3).copy() if len(b) == fsz else np.zeros((th, tw, 3), np.uint8)
    cv2.rectangle(im, (0, th - 18), (tw, th), (0, 0, 0), -1)
    cv2.putText(im, f'{t0 + k * span / n:.2f}s', (4, th - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (255, 255, 255), 1, cv2.LINE_AA)
    cv2.line(im, (tw // 2, 0), (tw // 2, 6), (0, 255, 255), 1); cv2.line(im, (0, th // 2), (6, th // 2), (0, 255, 255), 1)
    tiles.append(im)
row = np.hstack([np.pad(t, ((0, 0), (0, 2), (0, 0)), constant_values=255) for t in tiles])
if title:
    bar = np.full((22, row.shape[1], 3), 255, np.uint8)
    cv2.putText(bar, title[:140], (4, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1, cv2.LINE_AA)
    row = np.vstack([bar, row])
cv2.imwrite(dst, row, [cv2.IMWRITE_JPEG_QUALITY, 82])
print(dst)
