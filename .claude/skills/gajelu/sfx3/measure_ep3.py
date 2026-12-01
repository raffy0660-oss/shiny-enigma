#!/usr/bin/env python3
# Numbers for ep3_mix.m4a and its work stems (out/ep3_work, written by mix_ep3.py). Usage: python3 measure_ep3.py [path-to-m4a-to-compare-holes]
import json, subprocess, sys, numpy as np
SR = 48000; W = '/root/gajelu/out/ep3_work'; M = '/root/gajelu/out/ep3_mix.m4a'
def rd(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
def fr(x, w):  # dB of RMS per window
    n = len(x) // w; return 20 * np.log10(np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1)) + 1e-9)
def ebu(p):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    g = lambda k: float(t.split(k)[1].split()[0]); return g('I:'), g('LRA:'), g('Peak:')
def holes(x, label):
    f = fr(x, 4800); med = np.median(f[f > -80]); bad = f < med - 30; runs = []; s = None
    for i, b in enumerate(bad):
        if b and s is None: s = i
        if not b and s is not None: runs.append((s * 0.1, (i - s) * 0.1)); s = None
    if s is not None: runs.append((s * 0.1, (len(bad) - s) * 0.1))
    print(f'{label}: windows >30 dB under the median level (total-silence holes): {len(runs)}', [f'{a:.1f}+{d:.1f}s' for a, d in runs])
m = rd(M); print('duration', round(len(m) / SR, 3), 's')
I, LRA, TP = ebu(M); print(f'master: {I} LUFS, LRA {LRA}, true peak {TP} dBTP')
vo, mu, am, fx = (rd(f'{W}/{n}.wav') for n in ('vo', 'music', 'ambience', 'sfx')); bed = mu + am; n = min(len(vo), len(bed), len(fx))
vo, mu, am, fx, bed = vo[:n], mu[:n], am[:n], fx[:n], bed[:n]
def lu(x):
    wav = '/tmp/claude-0/sb/_t.wav'; import soundfile as sf; sf.write(wav, x.astype(np.float32), SR, subtype='FLOAT'); return ebu(wav)[0]
lv, lb, lm, la, lf = lu(vo), lu(bed), lu(mu), lu(am), lu(fx); print(f'integrated LUFS (pre-master, same scale): VO {lv:.1f} | bed {lb:.1f} (music {lm:.1f}, ambience {la:.1f}) | foley {lf:.1f}  => VO - bed = {lv - lb:.1f} dB, VO - foley = {lv - lf:.1f} dB')
# duck depth: raw bed vs ducked bed (same compressor gain for every bus)
raw = rd(f'{W}/music_raw.wav')[:n]; dk = rd(f'{W}/music_duck.wav')[:n]; fv = fr(vo, 4800); k = min(len(fv), len(raw) // 4800, len(dk) // 4800)
d = fr(raw, 4800)[:k] - fr(dk, 4800)[:k]; sp = (fv[:k] > -30) & (fr(raw, 4800)[:k] > -70)
print(f'duck depth while the VO speaks: median {np.median(d[sp]):.1f} dB, p10 {np.percentile(d[sp], 10):.1f}, p90 {np.percentile(d[sp], 90):.1f}, max {d[sp].max():.1f}; in pauses median {np.median(d[~sp & (fr(raw, 4800)[:k] > -70)]):.1f}')
b2 = fr(bed, 2 * SR); mid = b2[(b2 > -90)]; jumps = int(np.sum(np.abs(np.diff(b2[:-1])) >= 12)); print(f'bed level between 2 s windows: std {mid[:-1].std():.1f} dB, jumps >= 12 dB: {jumps} (whole video; last window = ending)')
holes(m, 'NEW'); 
if len(sys.argv) > 1: holes(rd(sys.argv[1]), 'OLD')
# per 8 s block levels (dBFS RMS, pre-master)
print('block   VO    music  amb    foley   (dB RMS, pre-master)'); 
for a in range(0, 96, 8): s = slice(a * SR, min(n, (a + 8) * SR)); print(f'{a:3d}-{a + 8:<3d} ' + '  '.join(f'{20 * np.log10(np.sqrt((x[s] ** 2).mean()) + 1e-9):6.1f}' for x in (vo, mu, am, fx)))
# ending
print('ending: music rms 92.5-96.5 s', round(20 * np.log10(np.sqrt((mu[int(92.5 * SR):] ** 2).mean()) + 1e-9), 1), 'dB | ambience', round(20 * np.log10(np.sqrt((am[int(92.5 * SR):] ** 2).mean()) + 1e-9), 1), 'dB | foley after 92.4:', round(20 * np.log10(np.abs(fx[int(92.4 * SR):]).max() + 1e-9), 1), 'dB peak | last 20 ms of master peak', round(20 * np.log10(np.abs(m[-960:]).max() + 1e-9), 1), 'dBFS')
# foley vs VO words
W_ = json.load(open('/root/gajelu/web/audio3/ep3_words.json')); LOG = json.load(open(f'{W}/fx_log.json')); rows = []
for e in LOG:
    a, b = e['start'], e['start'] + min(e['dur'], 0.5) if not e['name'].startswith('step') else e['start'] + 0.3
    ws = [w for w in W_ if w[0] < b and w[1] > a]
    if not ws: continue
    lo = max(fv[int(w[0] * 10):int(w[1] * 10) + 1].max() for w in ws if int(w[0] * 10) < len(fv)); rows.append((lo - e['peak_db'], e['t'], e['name'], ws[0][2]))
rows.sort(); print(f'foley events that overlap a VO word: {len(rows)} of {len(LOG)}; margin (VO word loudness - foley hit, dB): min {rows[0][0]:.1f}, p10 {np.percentile([r[0] for r in rows], 10):.1f}, median {np.median([r[0] for r in rows]):.1f}')
for r in rows[:14]: print(f'   {r[0]:5.1f} dB  t={r[1]:7.2f}  {r[2]:16s} over "{r[3]}"')
