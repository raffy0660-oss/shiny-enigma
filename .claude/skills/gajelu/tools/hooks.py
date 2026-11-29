# One row per video: the first 5 s (10 frames, every 0.5 s) with camera arrows + spoken words.
#   python3 -I hooks.py <video_dir> <ana_dir> <stt_dir> <out_prefix> <K|E>
import sys, os, json, glob, subprocess, math
import numpy as np, cv2
vd, ad, sd, outp, which = sys.argv[1:6]
TW, TH, LH = 96, 170, 30
rows = []
for f in sorted(glob.glob(os.path.join(ad, '*.json'))):
    A = json.load(open(f)); n = A.get('name')
    if not n or ('K' if n.startswith('AhaTik') else 'E') != which: continue
    src = os.path.join(vd, n + '.mp4'); st = os.path.join(sd, n + '.json')
    W = [w for w in json.load(open(st)).get('words', []) if w.get('type') == 'word'] if os.path.exists(st) else []
    PF = A['per_frame']; tiles = []
    for k in range(10):
        t0, t1 = k * 0.5, (k + 1) * 0.5
        b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0 + 0.25:.2f}', '-i', src, '-frames:v', '1', '-vf', f'scale={TW}:{TH}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
        im = np.frombuffer(b, np.uint8).reshape(TH, TW, 3).copy() if len(b) == TW * TH * 3 else np.zeros((TH, TW, 3), np.uint8)
        seg = [p for p in PF if t0 <= p['t'] < t1]; tx = sum(p['tx'] for p in seg); ty = sum(p['ty'] for p in seg); z = math.exp(sum(math.log(max(1e-6, p['sc'])) for p in seg))
        cx, cy = TW // 2, TH // 2; ax, ay = int(-tx * TW * 3), int(-ty * TW * 3)
        if abs(ax) + abs(ay) > 3: cv2.arrowedLine(im, (cx, cy), (cx + max(-45, min(45, ax)), cy + max(-80, min(80, ay))), (0, 255, 255), 2, tipLength=0.3)
        if abs(z - 1) > 0.015: cv2.circle(im, (cx, cy), 12, (60, 220, 60) if z > 1 else (60, 60, 230), 2)
        if any(t0 <= s['t0'] < t1 for s in A['shots'][1:]) or any(t0 <= x['t'] < t1 for x in A.get('transitions', [])): cv2.rectangle(im, (0, 0), (TW - 1, TH - 1), (0, 0, 255), 3)
        lab = np.full((LH, TW, 3), 250, np.uint8); txt = ' '.join(w['text'] for w in W if t0 <= w['start'] < t1)
        cv2.putText(lab, txt[:16], (2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.32, (80, 20, 20), 1, cv2.LINE_AA); cv2.putText(lab, txt[16:32], (2, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.32, (80, 20, 20), 1, cv2.LINE_AA)
        tiles.append(np.vstack([im, lab]))
    rows.append(np.hstack(tiles))
for i in range(0, len(rows), 7):
    cv2.imwrite(f'{outp}_{which}{i // 7}.jpg', np.vstack(rows[i:i + 7]), [cv2.IMWRITE_JPEG_QUALITY, 82])
print('rows', len(rows))
