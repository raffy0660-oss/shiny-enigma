import sys, glob, re, json, numpy as np
from PIL import Image
G = sys.argv[1]
fs = sorted(glob.glob(G + '/out/ep1f/f_*.jpg'))
A = []
for f in fs:
    im = Image.open(f).convert('L').resize((90, 160))
    a = np.asarray(im, dtype=np.float32)
    a[:16, :40] = 0     # ignore watermark corner
    a[100:125, :] = 0   # ignore caption band (captions change on purpose)
    A.append(a)
A = np.stack(A); N = len(A)
d1 = np.array([np.abs(A[i] - A[i-1]).mean() for i in range(1, N)])           # d1[i-1] = diff(i-1, i)
src = open(G + '/web/_mainFull_b.js').read()
cuts = sorted(set(round(float(m) * 24) for m in re.findall(r'(?:^|\s)(?:hp|fo|kf|fn|face)\(([\d.]+),', src, re.M) + re.findall(r't0: ([\d.]+), t1', src)))
def near_cut(i, w=1): return any(abs(i - c) <= w for c in cuts)
med = np.median(d1)
print('frames', N, 'median diff %.2f' % med, 'cuts', len(cuts))
# 1) single-frame pops: frame i differs from both neighbours, neighbours similar to each other
pops = []
for i in range(1, N - 1):
    a, b = d1[i-1], d1[i]
    c = np.abs(A[i+1] - A[i-1]).mean()
    if min(a, b) > 3 * max(c, 0.8) and min(a, b) > 2.5: pops.append((i, round(a, 1), round(b, 1), round(c, 1)))
print('single-frame pops:', len(pops))
for p in pops[:60]: print('  frame %d (t=%.2f) in %.1f out %.1f skip %.1f%s' % (p[0], p[0] / 24, p[1], p[2], p[3], ' CUT' if near_cut(p[0]) else ''))
# 2) jumps not at a cut
jumps = [(i, d1[i-1]) for i in range(1, N) if d1[i-1] > max(6 * med, 6) and not near_cut(i)]
print('jumps away from cuts:', len(jumps))
for i, v in jumps[:60]: print('  frame %d (t=%.2f) diff %.1f' % (i, i / 24, v))
# process boundaries
for b in (651, 1302):
    print('boundary', b, 'diff %.1f' % d1[b - 1], 'neighbors %.1f %.1f' % (d1[b - 2], d1[b]))
np.save(G + '/out/d1.npy', d1)
