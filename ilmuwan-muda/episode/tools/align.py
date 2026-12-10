"""Word timing for the VO without an ASR model: known script + syllable energy peaks.
1) big silences split the audio into segments that land on sentence ends,
2) in each segment the script's syllables are aligned (DP) to the energy peaks of the voice,
3) a word starts at the deepest dip between its first syllable and the previous word's last.
usage: align.py vo.wav vo_script.txt out.json [env.json]"""
import sys, re, json, wave, numpy as np
from scipy.signal import find_peaks, butter, sosfiltfilt
wav, scr, out = sys.argv[1:4]; envout = sys.argv[4] if len(sys.argv) > 4 else None
w = wave.open(wav); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
hop = int(sr * .005); n = len(x) // hop; T = lambda i: i * hop / sr
def edb(sig):
    e = np.array([np.sqrt(np.mean(sig[i*hop:(i+1)*hop] ** 2)) for i in range(n)]); return 20 * np.log10(e + 1e-6)
db = edb(x); y = sosfiltfilt(butter(4, [300, 3000], btype='band', fs=sr, output='sos'), x); dby = edb(y)
sm = np.convolve(dby, np.ones(5) / 5, mode='same')
floor = np.percentile(db, 5)
pk, _ = find_peaks(sm, distance=int(.08 / .005), prominence=2, height=floor + 15); pt = np.array([T(i) for i in pk])
smv = np.convolve(db, np.ones(6) / 6, mode='same'); voiced = smv > floor + 8
def gaps(minlen):
    g = []; s = None
    for i, v in enumerate(voiced):
        if not v and s is None: s = i
        if v and s is not None:
            if T(i) - T(s) >= minlen and s > 0: g.append((T(s), T(i)))
            s = None
    return g
big = gaps(.30)
lines = [l.strip() for l in open(scr) if l.strip()]
def syl(t):
    t = re.sub(r'[^a-z]', '', t.lower()); return 2 if t == 'gw' else max(1, len(re.findall(r'[aeiou]+', t)))
W = []
for li, l in enumerate(lines):
    for tok in l.split():
        W.append(dict(w=tok, s=syl(tok), line=li + 1, brk=('…' if tok.endswith('…') else '.' if re.search(r'[.?:]$', tok) else ',' if tok.endswith(',') else '')))
first = next(i for i, v in enumerate(voiced) if v); last = len(voiced) - 1 - next(i for i, v in enumerate(voiced[::-1]) if v)
t_start, t_end = T(first), T(last + 1)
bounds = [t_start] + [m for g in big for m in g] + [t_end]
segs = [(bounds[i], bounds[i + 1]) for i in range(0, len(bounds) - 1, 2)]
cum = np.cumsum([q['s'] for q in W]); tot = cum[-1]
ends = [i for i, q in enumerate(W) if q['brk'] in ('.', '…') or q['w'].endswith(':')]
cuts = [min(ends, key=lambda i: abs(cum[i] / tot - (b - t_start) / (t_end - t_start))) for (a, b) in segs[:-1]]
spans = []; p = 0
for c in cuts + [len(W) - 1]: spans.append((p, c)); p = c + 1
PAUSE = {'.': 1.6, '…': 2.2, ',': 1.0, '': 0}
res = []; stats = dict(matched=0, total=0)
for (wa, wb), (ta, tb) in zip(spans, segs):
    ws = W[wa:wb + 1]
    # expected time of every syllable
    sy = []; acc = 0.0
    for wi, q in enumerate(ws):
        for k in range(q['s']): sy.append((wi, k, acc)); acc += 1
        acc += PAUSE[q['brk']]
    texp = np.array([ta + (tb - ta) * (a_ + .5) / acc for (_, _, a_) in sy])
    P = pt[(pt >= ta - .05) & (pt <= tb + .05)]
    ns, npk = len(sy), len(P); INF = 1e9
    D = np.full((ns + 1, npk + 1), INF); D[0, 0] = 0; B = {}
    for i in range(ns + 1):
        for j in range(npk + 1):
            if i == 0 and j == 0: continue
            best = INF; arg = None
            if i > 0 and D[i-1, j] + 1.2 < best: best = D[i-1, j] + 1.2; arg = 's'           # syllable without a peak
            if j > 0 and D[i, j-1] + .6 < best: best = D[i, j-1] + .6; arg = 'p'             # peak without a syllable
            if i > 0 and j > 0:
                c = D[i-1, j-1] + min(2.0, abs(texp[i-1] - P[j-1]) * 2.5)
                if c < best: best = c; arg = 'm'
            D[i, j] = best; B[(i, j)] = arg
    i, j = ns, npk; st = [None] * ns
    while i > 0 or j > 0:
        a = B[(i, j)]
        if a == 'm': st[i-1] = P[j-1]; i -= 1; j -= 1
        elif a == 's': i -= 1
        else: j -= 1
    stats['matched'] += sum(v is not None for v in st); stats['total'] += ns
    # fill gaps by interpolation, keep monotone
    ts = np.array([v if v is not None else np.nan for v in st], dtype=float)
    idx = np.arange(ns); ok = ~np.isnan(ts)
    ts = np.interp(idx, idx[ok], ts[ok]) if ok.sum() >= 2 else texp
    ts = np.maximum.accumulate(ts)
    # per word: first and last syllable peak
    by = {}
    for (wi, k, _), t in zip(sy, ts): by.setdefault(wi, []).append(t)
    starts = []; ends_ = []
    for wi, q in enumerate(ws):
        fs, ls = by[wi][0], by[wi][-1]
        if wi == 0: s0 = max(ta, fs - .09)
        else:
            pl = by[wi - 1][-1]; i0, i1 = int(pl / (hop / sr)), int(fs / (hop / sr))
            s0 = T(i0 + int(np.argmin(sm[i0:i1 + 1]))) if i1 > i0 + 1 else (pl + fs) / 2
            s0 = min(max(s0, pl + .03), fs - .02)
        starts.append(s0); ends_.append(min(tb, ls + .16))
    for wi, q in enumerate(ws):
        e = starts[wi + 1] if wi + 1 < len(ws) and starts[wi + 1] - ends_[wi] < .25 else ends_[wi]
        res.append(dict(w=q['w'], t0=round(float(starts[wi]), 3), t1=round(float(max(e, starts[wi] + .06)), 3), line=q['line'], brk=q['brk']))
json.dump(dict(words=res, segments=[list(map(float, s)) for s in segs], dur=len(x) / sr), open(out, 'w'), ensure_ascii=False)
dur = [q['t1'] - q['t0'] for q in res]
print(f"{len(res)} words; syllables matched to a peak {stats['matched']}/{stats['total']}; word dur min {min(dur):.2f} med {np.median(dur):.2f} max {max(dur):.2f}; peaks {len(pk)}")
if envout:   # 100 Hz mouth-opening envelope 0..1 (from the voice band, smoothed, noise-gated)
    e = np.convolve(dby, np.ones(3) / 3, mode='same'); lo = floor + 12; hi = np.percentile(dby, 97)
    v = np.clip((e - lo) / (hi - lo), 0, 1); v = v[::2]
    json.dump([int(round(q * 100)) for q in v], open(envout, 'w'))
