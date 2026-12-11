"""Susun SFX EP1 "10 Detik" jadi satu file sepanjang video (70.5 s), tinggal tempel di timeline dari detik 0.
Pakai:  earshot make --spec spec.json -o raw   lalu   python3 mix_sfx.py
Cue: (nama, detik tujuan, dB, opsi). align='peak' = bagian paling keras jatuh di detik itu; align='start' = file mulai di detik itu."""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; TOTAL = 70.5
def load(n):
    x, sr = sf.read(f'raw/{n}.wav', always_2d=True); x = x.mean(1)
    if sr != SR:
        import soxr; x = soxr.resample(x, sr, SR)
    return x.astype(np.float64)
def peak_idx(x):
    e = np.convolve(np.abs(x), np.ones(240) / 240, 'same'); return int(np.argmax(e))
# (nama, detik, gain dB, opsi)
C = [
 ('fire_bed', 0.0, 4, dict(align='start', cut=(0, 6.6), fi=.3, fo=1.2)),
 ('whoosh_in', 1.82, 1, {}),
 ('thump', 3.96, 3, {}),
 ('title_hit', 5.88, 0, {}),
 ('whip', 7.52, -4, {}),
 ('pop', 7.63, -7, {}),
 ('footsteps', 7.65, -6, dict(align='start', cut=(0, 1.6), fo=.15)),
 ('glass_tap', 9.05, -5, {}),
 ('whip', 11.93, -10, {}),
 ('bubbling', 11.95, -13, dict(align='start', cut=(0, 2.6), fi=.35, fo=.5)),
 ('pop', 15.81, -3, {}), ('shine', 15.81, -9, {}),
 ('pop', 16.31, -9, {}),
 ('pop', 16.60, -3, {}), ('pop', 17.39, -3, {}),
 ('pop', 18.01, -3, {}), ('shine', 18.01, -9, {}),
 ('whip', 19.04, -10, {}),
 ('pour', 21.0, -4, dict(align='start', cut=(0, 2.65), fo=.35)),
 ('whip', 22.9, 0, {}),
 ('underwater', 22.95, -6, dict(align='start')),
 ('whip', 23.67, -8, {}),
 ('tick', 24.0, -8, dict(align='start', cut=(0, 1.25), fo=.05)),
 ('whip', 26.2, 0, {}),
 ('gears', 26.25, -8, dict(align='start', cut=(0, 1.05), fi=.1, fo=.2)),
 ('clk_ticks', 26.35, -9, dict(align='start', cut=(0, 0.95), fo=.1)),
 ('riser', 29.0, -6, dict(align='peak')),
 ('boom', 29.03, 2, {}),
 ('body_fall', 29.45, -6, {}),
 ('hiss', 29.1, -8, dict(align='start', cut=(0, 3.6), fo=1.5)),
 ('fire_bed', 29.6, -2, dict(align='start', cut=(0, 4.8), fi=1.0, fo=1.6)),
 ('paper', 30.85, -8, {}),
 ('paper', 34.3, -10, {}),
 ('pen_click', 41.8, -4, {}),
 ('swish', 42.5, -9, {}),
 ('splash', 43.6, -7, {}),
 ('underwater', 43.65, -6, dict(align='start')),
 ('whip', 44.84, -6, {}),
 ('pen_table', 46.75, -6, {}),
 ('lcd_beep', 50.28, -8, {}),
 ('lcd_beep', 52.38, -4, {}),
 ('counter', 52.45, -10, dict(align='start')),
 ('whip', 54.34, -10, {}),
 ('whip', 55.5, 0, {}),
 ('hum', 55.6, -12, dict(align='start', cut=(0, 7.0), fi=1.6, fo=.5)),
 ('thump', 56.36, -6, {}),
 ('scribble', 57.3, -8, dict(align='start')),
 ('swish', 60.4, -4, {}),
 ('splash', 61.45, -10, {}),
 ('riser', 63.64, -4, dict(align='peak')),
 ('whip', 63.7, -1, {}),
 ('hum', 63.7, -12, dict(align='start', cut=(0, 3.5), fi=.25, fo=.25)),
 ('whip', 64.36, -3, {}), ('whip', 65.19, -3, {}), ('whip', 66.36, -2, {}),
 ('impact', 67.2, 0, {}),
 ('logo', 68.5, 0, {}),
]
out = np.zeros((int(TOTAL * SR), 2)); rows = []
for n, t, g, o in C:
    x = load(n)
    if 'cut' in o: x = x[int(o['cut'][0] * SR):int(o['cut'][1] * SR)]
    if o.get('fi'): k = int(o['fi'] * SR); x[:k] *= np.linspace(0, 1, k)
    if o.get('fo'): k = min(int(o['fo'] * SR), len(x)); x[-k:] *= np.linspace(1, 0, k)
    off = t - (peak_idx(x) / SR if o.get('align', 'peak') == 'peak' else 0)
    i = int(round(off * SR)); a = max(0, -i); i = max(0, i)
    seg = x[a:a + (len(out) - i)] * 10 ** (g / 20)
    if len(seg) <= 0: continue
    out[i:i + len(seg)] += seg[:, None]; rows.append((round(off, 3), n, g))
pk = np.abs(out).max(); out *= 10 ** (-1.5 / 20) / pk
sf.write('sfx_ep01.wav', out, SR, subtype='PCM_16')
with open('sfx_cues.csv', 'w') as f:
    f.write('mulai_detik,nama,gain_db\n'); [f.write(f'{a},{b},{c}\n') for a, b, c in sorted(rows)]
print('ok', len(rows), 'cue,', round(len(out) / SR, 2), 's, peak', round(20 * np.log10(np.abs(out).max()), 1), 'dBFS')
