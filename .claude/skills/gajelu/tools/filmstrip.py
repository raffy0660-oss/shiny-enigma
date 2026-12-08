# Filmstrip with camera labels + spoken words, 1 tile per `step` seconds.
#   python3 -I filmstrip.py <video> <ana.json> <stt.json|-> <out.jpg> [step=1.0]
import sys, json, subprocess, math, os
import numpy as np, cv2
src, ana, stt, out = sys.argv[1:5]; step = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
A = json.load(open(ana)); PF = A['per_frame']; FPS = 60
words = []
if stt != '-' and os.path.exists(stt):
    S = json.load(open(stt)); words = [w for w in S.get('words', []) if w.get('type') in ('word', 'audio_event')]
W0, H0 = A['size']; TW = 150; TH = int(TW * H0 / W0); LH = 74; cols = 8
cuts = set(round(s['t0'], 1) for s in A['shots'][1:]); trans = A.get('transitions', [])
n = int(A['dur'] / step)
tiles = []
for k in range(n):
    t0, t1 = k * step, (k + 1) * step
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0 + step / 2:.3f}', '-i', src, '-frames:v', '1', '-vf', f'scale={TW}:{TH}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    im = np.frombuffer(b, np.uint8).reshape(TH, TW, 3).copy() if len(b) == TW * TH * 3 else np.zeros((TH, TW, 3), np.uint8)
    seg = [p for p in PF if t0 <= p['t'] < t1]
    tx = sum(p['tx'] for p in seg); ty = sum(p['ty'] for p in seg); z = math.exp(sum(math.log(max(1e-6, p['sc'])) for p in seg)); ro = sum(p['rot'] for p in seg)
    # arrow = camera direction (opposite of image motion)
    cx, cy = TW // 2, TH // 2; ax, ay = int(-tx * TW * 1.5), int(-ty * TW * 1.5)
    if abs(ax) + abs(ay) > 3: cv2.arrowedLine(im, (cx, cy), (cx + max(-70, min(70, ax)), cy + max(-120, min(120, ay))), (0, 255, 255), 3, tipLength=0.3)
    if abs(z - 1) > 0.03:
        r = 18; col = (60, 220, 60) if z > 1 else (60, 60, 230)
        cv2.circle(im, (cx, cy), r, col, 2); cv2.putText(im, 'IN' if z > 1 else 'OUT', (cx - 14, cy + 5), cv2.FONT_HERSHEY_SIMPLEX, 0.45, col, 2)
    cut = any(t0 <= s['t0'] < t1 for s in A['shots'][1:]); tr = [x for x in trans if t0 <= x['t'] < t1]
    if cut: cv2.rectangle(im, (0, 0), (TW - 1, TH - 1), (0, 0, 255), 4)
    if tr: cv2.rectangle(im, (0, 0), (TW - 1, TH - 1), (255, 0, 255), 4)
    lab = np.full((LH, TW, 3), 248, np.uint8)
    mv = []
    if abs(tx) > 0.02: mv.append(('pan L' if tx > 0 else 'pan R'))
    if abs(ty) > 0.02: mv.append(('tilt U' if ty > 0 else 'tilt D'))
    if abs(z - 1) > 0.03: mv.append(f'{"in" if z > 1 else "out"} {abs(z - 1) * 100:.0f}%')
    if abs(ro) > 1: mv.append(f'roll {ro:.0f}')
    head = f'{t0:.0f}s ' + (' '.join(mv) if mv else 'diam') + (' CUT' if cut else '') + (' ' + tr[0]['type'][:9] if tr else '')
    cv2.putText(lab, head[:30], (3, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.36, (10, 10, 10), 1, cv2.LINE_AA)
    txt = ' '.join(w['text'].strip() for w in words if t0 <= w['start'] < t1)
    for j in range(3):
        line = txt[j * 26:(j + 1) * 26]
        if line: cv2.putText(lab, line, (3, 32 + j * 15), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (90, 30, 30), 1, cv2.LINE_AA)
    tiles.append(np.vstack([im, lab]))
rows = []
for r in range(0, len(tiles), cols):
    row = tiles[r:r + cols]
    while len(row) < cols: row.append(np.full_like(tiles[0], 255))
    rows.append(np.hstack(row))
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 80])
print('ok', out, len(tiles))
