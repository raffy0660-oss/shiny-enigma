import sys, glob, re, numpy as np
from PIL import Image
G = sys.argv[1]
fs = sorted(glob.glob(G + '/out/ep1f/f_*.jpg'))
A = np.stack([np.asarray(Image.open(f).convert('L').resize((135, 240)), dtype=np.float32) for f in fs]); N = len(A)
A[:, :22, :60] = 0; A[:, 150:190, :] = 0          # watermark + caption band
src = open(G + '/web/_mainFull_b.js').read()
cuts = sorted(set(round(float(m) * 24) for m in re.findall(r'(?:^|\s)(?:hp|fo|kf|fn|face)\(([\d.]+),', src, re.M) + re.findall(r't0: ([\d.]+), t1', src)))
near = lambda i: any(abs(i - c) <= 1 for c in cuts)
res = []
for i in range(1, N - 1):
    if near(i): continue
    a = A[i] - A[i-1]; b = A[i+1] - A[i]; skip = np.abs(A[i+1] - A[i-1])
    # pixel jumps one way then back (opposite sign, both big), while prev->next stays small: a pop / flicker
    fl = (np.abs(a) > 25) & (np.abs(b) > 25) & (np.sign(a) != np.sign(b)) & (skip < 12)
    n = int(fl.sum())
    if n > 40:
        ys, xs = np.nonzero(fl); res.append((i, n, int(ys.mean()), int(xs.mean())))
print('flicker frames:', len(res))
for i, n, y, x in res: print('  frame %d t=%.2f pixels %d at (x%d,y%d of 135x240)' % (i, i / 24, n, x, y))
