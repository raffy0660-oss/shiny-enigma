"""Word timing for a TTS VO: speech segments (silencedetect) <-> script chunks (split at punctuation) by DP, words spread by syllables inside a segment.
usage: align2.py vo.wav script_plain.txt out.json env.json"""
import sys, re, json, subprocess, wave, numpy as np
wav, scr, out, envout = sys.argv[1:5]
w = wave.open(wav); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768; dur = len(x) / sr
o = subprocess.run(['ffmpeg', '-v', 'info', '-i', wav, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', o)]; en = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', o)]
segs = []; p = 0.0
for s, e in zip(st, en):
    if s - p > .05: segs.append((p, s))
    p = e
if dur - p > .05: segs.append((p, dur))
def syl(t): t = re.sub(r'[^a-z]', '', t.lower()); return 2 if t == 'gw' else max(1, len(re.findall(r'[aeiou]+', t)))
ch = []
for li, l in enumerate([l.strip() for l in open(scr) if l.strip()], 1):
    cur = []
    for tok in l.split():
        cur.append(tok)
        if re.search(r'[.,?!…:]$', tok): ch.append((li, cur)); cur = []
    if cur: ch.append((li, cur))
est = [sum(syl(t) for t in c) * .17 + .12 for _, c in ch]; sd = [b - a for a, b in segs]
n, m = len(ch), len(segs); INF = 1e9; D = np.full((n + 1, m + 1), INF); D[0, 0] = 0; B = {}
for i in range(n + 1):
    for j in range(m + 1):
        if i == 0 and j == 0: continue
        best, arg = INF, None
        if i and j and D[i-1, j-1] + abs(np.log(sd[j-1] / est[i-1])) < best: best = D[i-1, j-1] + abs(np.log(sd[j-1] / est[i-1])); arg = 'm'
        if i and j and D[i-1, j] + 1.0 < best: best = D[i-1, j] + 1.0; arg = 'c'          # chunk shares previous segment
        if j and D[i, j-1] + 1.6 < best: best = D[i, j-1] + 1.6; arg = 's'               # extra segment (breath / split)
        D[i, j] = best; B[(i, j)] = arg
i, j = n, m; asg = [None] * n
while i or j:
    a = B[(i, j)]
    if a == 'm': asg[i-1] = j - 1; i -= 1; j -= 1
    elif a == 'c': asg[i-1] = j - 1; i -= 1
    else: j -= 1
asg = [a if a is not None else 0 for a in asg]
res = []; i = 0
while i < n:
    k = i
    while k + 1 < n and asg[k+1] == asg[i]: k += 1
    a, b = segs[asg[i]]; toks = [(li, t) for li, c in ch[i:k+1] for t in c]; sy = [syl(t) + (0 if not re.search(r'[.,?!…:]$', t) else .4) for _, t in toks]; tot = sum(sy); acc = 0
    for (li, t), s in zip(toks, sy):
        t0 = a + (b - a) * acc / tot; acc += s; t1 = a + (b - a) * min(acc - (.4 if re.search(r'[.,?!…:]$', t) else 0), tot) / tot
        res.append(dict(w=t, t0=round(t0, 3), t1=round(max(t1, t0 + .06), 3), line=li, brk=('…' if t.endswith('…') else '.' if re.search(r'[.?!:]$', t) else ',' if t.endswith(',') else '')))
    i = k + 1
json.dump(dict(words=res, segments=[list(map(float, s)) for s in segs], dur=dur), open(out, 'w'), ensure_ascii=False)
print(len(res), 'words;', n, 'chunks ->', m, 'segments; shared', sum(1 for i in range(1, n) if asg[i] == asg[i-1]))
# mouth envelope 100 Hz
hop = int(sr * .005); e = np.array([np.sqrt(np.mean(x[q*hop:(q+1)*hop] ** 2)) for q in range(len(x) // hop)]); db = 20 * np.log10(e + 1e-6); e = np.convolve(db, np.ones(3) / 3, mode='same')
lo = np.percentile(db, 5) + 12; hi = np.percentile(db, 97); v = np.clip((e - lo) / (hi - lo), 0, 1)[::2]; json.dump([int(round(q * 100)) for q in v], open(envout, 'w'))
