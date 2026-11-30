import json, re, sys, numpy as np, collections
G = sys.argv[1]; P = json.load(open(G + '/out/poses.json')); N = len(P)
src = open(G + '/web/_mainFull_b.js').read()
cuts = sorted(set(round(float(m) * 24) for m in re.findall(r'(?:^|\s)(?:hp|fo|kf|fn|face)\(([\d.]+),', src, re.M) + re.findall(r't0: ([\d.]+), t1', src)))
nearcut = lambda i: any(abs(i - c) <= 2 for c in cuts)
keys = sorted(set(k for p in P for k in p))
res = collections.defaultdict(list)
for k in keys:
    v = np.array([p.get(k, [np.nan] * (7 if k == 'cam' else 3)) for p in P], dtype=float)
    cols = [slice(0, 3), slice(3, 6)] if k == 'cam' else [slice(0, 3)]
    for ci, sl in enumerate(cols):
        x = v[:, sl]; acc = x[2:] - 2 * x[1:-1] + x[:-2]; a = np.linalg.norm(acc, axis=1)
        thr = (0.004 if ci == 0 else 0.003) if k == 'cam' else 0.006
        for j in range(1, len(acc) - 1):
            i = j + 1
            if np.isnan(a[j]) or nearcut(i): continue
            if a[j] > thr and np.dot(acc[j], acc[j - 1]) < 0 and np.dot(acc[j], acc[j + 1]) < 0:   # alternating = vibration
                res[(k, 'pos' if ci == 0 else 'dir')].append((i, a[j]))
def ranges(fr):
    out = []; 
    for i, a in fr:
        if out and i - out[-1][1] <= 3: out[-1][1] = i; out[-1][2] = max(out[-1][2], a)
        else: out.append([i, i, a])
    return out
rows = []
for key, fr in res.items():
    for r0, r1, amax in ranges(fr): rows.append((r0, r1, key, amax, len([1 for i, _ in fr if r0 <= i <= r1])))
rows.sort()
print('vibration segments:', len(rows))
for r0, r1, key, amax, n in rows:
    if n >= 3 or amax > 0.02: print('  t %.2f-%.2f  %-18s %s  frames %d  peak %.3f' % (r0 / 24, r1 / 24, key[0], key[1], n, amax))
