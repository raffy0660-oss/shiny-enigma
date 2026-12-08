#!/usr/bin/env python3
# Numbers for out/ep4_p1_audio.wav and its work stems (out/ep4_work/p1_*.wav, written by sfx4/mix_ep4.py). Usage: python3 sfx4/measure_ep4.py [file-to-measure]
import json, os, subprocess, sys, numpy as np
PT = os.environ.get('PART', '1'); END_ = {'1': 189.2, '2': 196.49, '3': 196.21}[PT]; MEND = {'1': 186.3, '2': 193.5, '3': 192.25}[PT]      # PART=2 python3 sfx4/measure_ep4.py
SR = 48000; W = '/root/gajelu/out/ep4_work'; M = sys.argv[1] if len(sys.argv) > 1 else f'/root/gajelu/out/ep4_p{PT}_audio.wav'
def rd(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
def fr(x, w):
    n = len(x) // w; return 20 * np.log10(np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1)) + 1e-9)
def ebu(p):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    g = lambda k: float(t.split(k)[1].split()[0]); return g('I:'), g('LRA:'), g('Peak:')
m = rd(M); print('duration', round(len(m) / SR, 3), 's'); I, LRA, TP = ebu(M); print(f'master: {I} LUFS, LRA {LRA}, true peak {TP} dBTP')
vo, mu, am, fx, mr = (rd(f'{W}/p{PT}_{n}.wav') for n in ('vo', 'music', 'ambience', 'sfx', 'music_raw')); n = min(len(vo), len(mu), len(fx)); vo, mu, am, fx, mr = (a[:n] for a in (vo, mu, am, fx, mr)); bed = mu + am
def lu(x):
    import soundfile as sf; sf.write(f'{W}/_t.wav', x.astype(np.float32), SR, subtype='FLOAT'); return ebu(f'{W}/_t.wav')[0]
lv, lb, lm, la, lf = lu(vo), lu(bed), lu(mu), lu(am), lu(fx); print(f'integrated LUFS (pre-master): VO {lv:.1f} | bed {lb:.1f} (music {lm:.1f}, ambience {la:.1f}) | foley {lf:.1f}  => VO - bed = {lv - lb:.1f} dB, VO - foley = {lv - lf:.1f} dB')
fv = fr(vo, 4800); sp = fv > np.percentile(fv, 90) - 24; k = min(len(fv), len(mr) // 4800); rr = fr(mr, 4800)[:k]; dd = fr(mu, 4800)[:k]; d = rr - dd; ok = sp[:k] & (rr > -70)
print(f'duck depth while the VO speaks (music, raw vs ducked, 100 ms windows): median {np.median(d[ok]):.1f} dB, p10 {np.percentile(d[ok], 10):.1f}, p90 {np.percentile(d[ok], 90):.1f}, max {d[ok].max():.1f}; in pauses median {np.median(d[~sp[:k] & (rr > -70)]):.1f}')
b2 = fr(bed, 2 * SR); jumps = int(np.sum(np.abs(np.diff(b2[:-1])) >= 12)); print(f'bed level between 2 s windows: std {b2[:-1].std():.1f} dB, jumps >= 12 dB: {jumps}')
# holes: any 0.5 s window of the master quieter than -50 dBFS RMS (or > 30 dB under the median)
f5 = fr(m, SR // 2); med = np.median(f5); lowv = [(i * 0.5, round(float(v), 1)) for i, v in enumerate(f5) if v < -50 or v < med - 30]
print(f'0.5 s windows of the master below -50 dBFS or 30 dB under the median ({med:.1f}): {len(lowv)}', lowv[:12]); print(f'quietest bed-only (VO silent) 0.5 s window: {fr(bed, SR // 2).min():.1f} dBFS pre-master (VO median window {np.median(fv):.1f})')
print('block   VO    music  amb    foley   (dB RMS, pre-master)')
for a in range(0, int(END_), 10): s = slice(a * SR, min(n, (a + 10) * SR)); print(f'{a:3d}-{a + 10:<3d} ' + '  '.join(f'{20 * np.log10(np.sqrt((x[s] ** 2).mean()) + 1e-9):6.1f}' for x in (vo, mu, am, fx)))
e0 = int(MEND * SR); print('ending: music rms 186.4-189.2 s', round(20 * np.log10(np.sqrt((mu[e0 + int(0.1 * SR):] ** 2).mean()) + 1e-9), 1), 'dB | ambience', round(20 * np.log10(np.sqrt((am[e0:] ** 2).mean()) + 1e-9), 1), 'dB | foley after 186.3:', round(20 * np.log10(np.sqrt((fx[e0:] ** 2).mean()) + 1e-9), 1), 'dB | last sample', float(m[-1]), '| first 10 ms of last 100 ms rms', round(20 * np.log10(np.sqrt((m[-4800:] ** 2).mean()) + 1e-9), 1))
W_ = json.load(open(f'/root/gajelu/audio4/part{PT}_words.json')); LOG = json.load(open(f'{W}/p{PT}_fx_log.json')); rows = []
for e in LOG:
    a = e['start']; b = a + (0.3 if e['name'].startswith('step') else min(e['dur'], 0.5)); ws = [w for w in W_ if w['start'] < b and w['end'] > a]
    if not ws: continue
    lo = max(fv[int(w['start'] * 10):int(w['end'] * 10) + 1].max() for w in ws if int(w['start'] * 10) < len(fv)); rows.append((lo - e['peak_db'], e['t'], e['name'], ws[0]['text']))
rows.sort(); print(f'foley events overlapping a VO word: {len(rows)} of {len(LOG)}; margin (VO word loudness - foley hit, dB): min {rows[0][0]:.1f}, p10 {np.percentile([r[0] for r in rows], 10):.1f}, median {np.median([r[0] for r in rows]):.1f}')
for r in rows[:8]: print(f'   {r[0]:5.1f} dB  t={r[1]:7.2f}  {r[2]:16s} over "{r[3]}"')
from collections import Counter; print('events by name:', dict(Counter(e['name'] for e in LOG).most_common()))
