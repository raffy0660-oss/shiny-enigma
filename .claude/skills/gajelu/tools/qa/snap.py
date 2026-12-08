import json, re, sys, numpy as np, collections
G = sys.argv[1]; P = json.load(open(G + '/out/poses.json')); N = len(P)
src = open(G + '/web/_mainFull_b.js').read()
sh = []
for m in re.finditer(r'(?:^|\s)(?:hp|fo|kf|fn|face)\(([\d.]+),\s*([\d.]+|END)|t0: ([\d.]+), t1: ([\d.]+)', src, re.M):
    a = float(m.group(1) or m.group(3)); b = m.group(2) or m.group(4); b = 81.3 if b == 'END' else float(b); sh.append((a, b))
sh.sort()
gapframes = [i for i in range(N) if not any(a <= i / 24 < b for a, b in sh)]
print('frames that fall in NO shot (render the final shot camera for 1 frame):', len(gapframes))
print('  ', ' '.join('%d(t%.3f)' % (i, i / 24) for i in gapframes))
# snaps: one-frame displacement much bigger than neighbours
keys = sorted(set(k for p in P for k in p if k != 'cam'))
ev = collections.defaultdict(set)
for k in keys:
    v = np.array([p.get(k, [np.nan] * 3) for p in P], float); d = np.linalg.norm(np.diff(v, axis=0), axis=1)
    for j in range(1, len(d) - 1):
        if np.isnan(d[j - 1:j + 2]).any(): continue
        if d[j] > 0.12 and d[j] > 4 * max(d[j - 1], d[j + 1], 0.01): ev[j + 1].add(k.split('.')[0] + '.' + k.split('.')[1])
cut = set(round(a * 24) for a, b in sh)
print('bone snaps (frame: bones):')
for i in sorted(ev):
    names = sorted(ev[i]); chars = sorted(set(n.split('.')[0] for n in names))
    print('  %d t%.2f %s %s' % (i, i / 24, ','.join(chars), '(gap)' if i in gapframes else ''), ' '.join(n.split('.')[1] for n in names)[:90])
