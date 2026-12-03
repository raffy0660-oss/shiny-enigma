#!/usr/bin/env python3
# Film "Tiga Unsur dalam Satu Cahaya" (141.94 s): VO (Irav's own, never cut/sped up; 5 silences inserted at the JEDA positions) + music bed + rain/room/bird ambience + foley tied to on-screen actions.
#   python3 sfximan/mix_iman.py      -> out/iman_audio.wav (stereo 48 kHz 24-bit, -14 LUFS integrated, true peak <= -2 dBTP also after the AAC encode that scripts/mux_iman.sh does)
#   work files (float32, same clock as the video): out/iman_work/{vo,music,ambience,sfx,pre}.wav + fx_log.json
# Rules (Irav / brief analis): -14 LUFS, TP <= -2 dBTP, bed ~19-20 dB under the VO (integrated) with a fixed 4.5 dB duck, NO woosh, NO murmur/crowd while a character speaks, no musical "magic",
# no silence in the middle (music + room tone + rain never stop; the JEDA gaps carry the bed), music fades out before the fade to black at the end.
# Cue times are in VO seconds (same clock as web/iman/common.js and docs/IMAN_ANALISA.md) and go through V() = t_vo + sum of the JEDA lengths with at <= t_vo (the page's own map, web/_iman_b.js).
import os, subprocess, json, glob, sys
import numpy as np
from scipy.signal import butter, sosfilt, find_peaks
SR = 48000
ROOT = '/root/gajelu'; HERE = ROOT + '/sfximan'; WORK = ROOT + '/out/iman_work'; OUT = ROOT + '/out/iman_audio.wav'
os.makedirs(WORK, exist_ok=True)
JEDA = [(26.49, 1.0), (59.47, 1.2), (94.62, 1.0), (108.60, 0.8), (128.43, 1.0)]       # = JEDA in web/_iman_b.js (at, len)
VO_FILE = glob.glob(ROOT + '/iman/bahan/1082a1db-*.mp3')[0]
VO_DUR = 132.44; TAIL = 4.5
V = lambda x: x + sum(l for a, l in JEDA if a <= x + 1e-6)
END = V(VO_DUR) + TAIL                                                                 # 141.94
NS = int(round(END * SR))
TARGET_LUFS, TARGET_TP = -14.0, -2.0
BED_BELOW = 19.5                                                                       # VO this many dB above the DUCKED bed (integrated)
DUCK_DB = 4.5
FOLEY_LIFT = 8.0                                                                       # every foley level below is relative to the VO's p90 speech level; +8 dB puts the hits ~3-10 dB over the bed (ep4 used +10)
G = [HERE + '/gen', HERE + '/gen_es', ROOT + '/sfx4/gen', ROOT + '/sfx3/gen']

def asset(n):
    for d in G:
        for e in ('.wav', '.mp3', '.flac'):
            if os.path.exists(f'{d}/{n}{e}'): return f'{d}/{n}{e}'
    raise SystemExit('missing asset ' + n)
_C = {}
def ST(n):
    if n not in _C:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', asset(n), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True)
        _C[n] = np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    return _C[n]
db = lambda x: 20 * np.log10(max(float(x), 1e-9))
def rms_db(x): return db(np.sqrt((x.astype(np.float64) ** 2).mean() + 1e-12))
def hit50(x):
    m = x.mean(1) if x.ndim == 2 else x; w = 2400
    if len(m) < w: return db(np.sqrt((m ** 2).mean() + 1e-12))
    c = np.cumsum(np.concatenate([[0], m.astype(np.float64) ** 2])); return db(np.sqrt(((c[w:] - c[:-w]) / w).max()))
def sos_f(x, kind, fc, order=2): return sosfilt(butter(order, fc, kind, fs=SR, output='sos'), x, axis=0)
def smooth_step(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)

# ------------------------------------------------------------------ VO on the video clock ------------------------------------------------------------------
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO_FILE, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
VO0 = np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
assert abs(len(VO0) / SR - VO_DUR) < 0.02, len(VO0) / SR
VOM = np.zeros(NS)
cuts = [0.0] + [a for a, l in JEDA] + [len(VO0) / SR]
for a, b in zip(cuts[:-1], cuts[1:]):                       # each piece lands at V(a) (after the silence that precedes it); not one sample of the VO is altered
    s0 = int(round(a * SR)); s1 = int(round(b * SR)) if b < cuts[-1] else len(VO0); d0 = int(round(V(a) * SR))
    VOM[d0:d0 + (s1 - s0)] = VO0[s0:s1]
_f = VOM[:len(VOM) // 4800 * 4800].reshape(-1, 4800); VO_FR = 20 * np.log10(np.sqrt((_f ** 2).mean(1)) + 1e-9); VO_REF = float(np.percentile(VO_FR[VO_FR > -60], 90))

# ------------------------------------------------------------------ foley ------------------------------------------------------------------
RNG = np.random.default_rng(7)
BUF = np.zeros((NS + SR, 2)); LOG = []
ANCH = {'paper_slide': 0.24, 'paper_slide1': 0.24, 'bottle_grab': 0.57, 'scratch': 0.03, 'cloth_rustle0': 0.15, 'cloth_rustle1': 0.12, 'cloth_rustle2': 0.08,
        'cloth_swipe0': 0.17, 'cloth_swipe1': 0.14, 'cloth_swipe2': 0.17, 'cloth': 0.12, 'sweep_1': 0.24, 'sweep_2': 0.23, 'sweep_3': 0.22, 'crumple_1': 0.5, 'crumple_2': 0.5, 'crumple_3': 0.12,
        'scis_snip_1': 0.07, 'scis_snip_2': 0.05, 'scis_snip_3': 0.06, 'scis_snip_4': 0.07, 'paper': 0.05, 'paper_open': 0.03}
def place(x, t, g, anchor=0.0, rate=1.0, fo=0.04, pan=0.0, name='?', jit=True, lp=None):
    """x stereo; its loudest 50 ms is set to VO_REF + g dB; the sample `anchor` s into x lands on video time t."""
    if jit: g = g + RNG.uniform(-1.2, 1.2)
    x = x.copy()
    if rate != 1.0:
        n2 = int(len(x) / rate); idx = np.arange(n2) * rate; i0 = np.minimum(idx.astype(int), len(x) - 2); fr = (idx - i0)[:, None]; x = x[i0] * (1 - fr) + x[i0 + 1] * fr; anchor = anchor / rate
    if lp: x = sos_f(x, 'low', lp, 2)
    g = g + FOLEY_LIFT; x = x * 10 ** ((VO_REF + g - hit50(x)) / 20)
    n = len(x); fi = min(int(0.003 * SR), n // 2); fob = min(int(fo * SR), n // 2)
    if fi: x[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fob: x[-fob:] *= np.linspace(1, 0, fob)[:, None]
    x = x * np.array([np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))])
    s0 = int(round((t - anchor) * SR)); a0 = max(0, -s0); b0 = min(n, len(BUF) - s0)
    if b0 > a0: BUF[s0 + a0:s0 + b0] += x[a0:b0]
    LOG.append({'name': name, 't': round(t, 3), 'g': round(g, 1), 'peak_db': round(hit50(x), 1)})
def fx(name, tvo, g, rate=1.0, off=0.0, dur=None, fo=0.04, pan=0.0, rj=0.03, lp=None, video=False):
    x = ST(name); a = ANCH.get(name, 0.0)
    x = x[int(off * SR): int((off + dur) * SR)] if dur else x[int(off * SR):]
    t = tvo if video else V(tvo)
    place(x, t, g, anchor=max(0.0, a - off), rate=rate * (1 + RNG.uniform(-rj, rj)), fo=fo, pan=pan, name=name, lp=lp)
def pick(prefix, n): return '%s_%d' % (prefix, int(RNG.integers(1, n + 1)))
CLOTH = ['cloth_rustle0', 'cloth_rustle1', 'cloth_rustle2', 'cloth_swipe0', 'cloth_swipe1', 'cloth_swipe2', 'cloth']
def cloth(t, g=-27, pan=0.0): fx(CLOTH[int(RNG.integers(len(CLOTH)))], t, g, dur=0.8, fo=0.2, pan=pan)
def knock(t, g=-20, pan=0.0): fx('es_knock%d' % int(RNG.integers(4)), t, g, rj=0.06, pan=pan)               # fingertip / part on cardboard-wood (real recordings earshot learned from)
def tik(t, g=-25, pan=0.0): fx(pick('tap_soft', 6), t, g, pan=pan, rj=0.06)                                    # small light tap
def thump(t, g=-21, pan=0.0): fx(pick('thump', 4), t, g, pan=pan, rj=0.05)                                     # a part / the maket set down on wood
def paper(t, g=-26, kind=None, pan=0.0): fx(kind or ['paper_slide', 'paper_slide1', 'paper'][int(RNG.integers(3))], t, g, dur=1.0, fo=0.25, pan=pan)
def snip(t, g=-17, pan=0.0): fx(pick('scis_snip', 4), t, g, pan=pan, rj=0.04)
def sweep(t, g=-27, pan=0.0): fx(pick('sweep', 3), t, g, pan=pan, rj=0.05)
def rub(t, g=-27, pan=0.0, dur=0.5): fx('es_rub%d' % int(RNG.integers(2)), t, g, dur=dur, fo=0.15, pan=pan, rj=0.05)       # glue being spread: soft wet-ish rub (stand-in, no glue recording)
def squeeze(t, g=-27, pan=0.0): fx(pick('crumple', 3), t, g, rate=0.85, dur=0.7, fo=0.2, pan=pan, lp=2800)       # plastic bottle squeezed (paper/crumple low-passed: stand-in)

# footsteps on the classroom tile (CC0 recording of tile steps sliced into single steps; same slicing as ep4)
def slices(name, thr=0.18, iso_db=-1, floor_db=-99, pre=0.03, post=0.30):
    x = ST(name); m = x.mean(1); w = int(0.004 * SR); e = np.sqrt(np.convolve(m * m, np.ones(w) / w, 'same') + 1e-12)
    pk, _ = find_peaks(e, height=e.max() * thr, distance=int(0.2 * SR)); out = []
    for i in pk:
        a = max(0, i - int(0.13 * SR)); b = i - int(0.02 * SR); iso = db(e[a:b].max() / e[i]) if b > a + 10 else -99
        if iso <= iso_db and db(e[i]) >= floor_db and i + int(post * SR) < len(x):
            s = max(0, i - int(pre * SR)); out.append((x[s:i + int(post * SR)].copy(), (i - s) / SR))
    return out
TILE = slices('fs_tile')
def step(t, g, pan=0.0):
    sl, an = TILE[int(RNG.integers(len(TILE)))]; place(sl, t, g, anchor=an, rate=1 + RNG.uniform(-0.05, 0.05), fo=0.08, pan=pan, name='step_tile')
LEN0 = 0.8706; CF = (0.1051, 0.3076, 0.6176, 0.8483)                      # walk clip: 4 foot contacts per cycle, cycle = LEN0 * scale metres (web/_ep4_b.js walkPhase; web/iman/common.js applyWalk uses S + 0.4)
SCALE = {'asadun': 1.76, 'rafi': 1.72, 'arip': 1.64, 'erlangga': 1.74, 'aqifu': 1.69}
POS = {'asadun': (-1.2, 0.2), 'rafi': (-0.55, -0.72), 'arip': (0.2, -0.76), 'erlangga': (0.85, -0.72), 'aqifu': (1.65, 0.2)}
ROW = {'asadun': (1.75, -2.2), 'rafi': (0.9, -1.5), 'arip': (1.35, -1.0), 'erlangga': (2.0, -1.45), 'aqifu': (2.7, -1.15)}
WSTAG = {'asadun': 0.0, 'rafi': 0.55, 'arip': 0.8, 'erlangga': 1.0, 'aqifu': 1.2}
def walk_steps(n, g):                                                   # replicates walkPath(): path length, eased distance u(t), steps at the clip's foot contacts
    pts = [POS[n], ROW[n]] if n != 'asadun' else [POS['asadun'], (-0.5, -1.75), ROW['asadun']]
    tot = sum(np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts[:-1], pts[1:]))
    t0 = V(97.25) + WSTAG[n]; t1 = V(99.8) + WSTAG[n] * 0.85
    tt = np.arange(t0, t1, 0.002); lin = np.clip((tt - t0) / (t1 - t0), 0, 1); S = (lin * lin * (3 - 2 * lin) * 0.45 + lin * 0.55) * tot + 0.4
    w = smooth_step(t0, t0 + 0.3, tt) * (1 - smooth_step(t1 - 0.3, t1, tt)); ln = LEN0 * SCALE[n]; k = 0
    for c in range(int(np.floor(S[0] / ln)) - 1, int(np.ceil(S[-1] / ln)) + 1):
        for f in CF:
            thr = (c + f) * ln
            if thr <= S[0] or thr > S[-1]: continue
            i = int(np.searchsorted(S, thr));
            if w[i] < 0.4: continue
            step(float(tt[i]), g + 20 * np.log10(w[i]), pan=float(np.clip((POS[n][0] + (ROW[n][0] - POS[n][0]) * lin[i] - 1.0) / 5, -0.4, 0.4))); k += 1
    return k

# ---- cue list (VO seconds). Source: web/iman/common.js arm()/maketAt() times + docs/IMAN_ANALISA.md section 8; shot-level times were read from the code, comments say which. ----
# S02 narration: each student lifts the face at their name (gaze cam, common.js gz()): faint cloth
for tn, who, pan in ((4.07, 'asadun', -0.45), (4.90, 'rafi', -0.25), (5.66, 'arip', 0.0), (6.22, 'erlangga', 0.25), (6.90, 'aqifu', 0.45)): cloth(tn - 0.05, -29, pan)
# 7.0-9.0 hands busy at the maket (arm() R_ of arip/rafi/asadun/aqifu): card shuffled, small taps, decoration touched
paper(7.3, -27, 'paper_slide', -0.2); tik(7.9, -26, 0.3); knock(8.35, -24, 0.0); paper(8.7, -28, 'paper', 0.2)
# 14.80 "tersenggol": a card piece slides a little and stops (scene S02 shot 6)
paper(14.72, -23, 'paper_slide'); knock(14.98, -22)
# S03: Arip touches the broken roof (15.9-17.2 arm), Erlangga shoulder rises (18.95-21.3 arm), Aqifu hand lifts (23.2-24.8 arm)
cloth(15.85, -28, -0.2); tik(17.25, -23, -0.2); cloth(19.05, -28, 0.1); cloth(19.65, -29, 0.1); cloth(23.2, -28, 0.4)
# S04 Asadun presses hand to chest (arm 29.6-31.5, pulses 30.18 / 30.78: cloth only, no impact), 32.2 hand opens
cloth(29.7, -28, -0.4); cloth(30.18, -26, -0.4); cloth(30.78, -26, -0.4); cloth(32.3, -29, -0.4)
# S05 Rafi's finger on the foundation (arm 37.8-39.9, touch ~38.2), shakes it (42.2-43.4, sin 14 rad/s = 2.2 Hz)
cloth(37.85, -29, -0.2); knock(38.2, -22, -0.1); cloth(42.2, -29, -0.2); knock(42.55, -25); knock(43.0, -25); paper(42.9, -32, 'paper', 0.0)
# S06 Aqifu: hand rises 47.8 (cloth), taps the table 3x (arm 52.3-55.4, pulses at 52.92 / 53.60 / 54.98), finger on the pillar (analisa 56.1)
cloth(47.85, -28, 0.4); knock(52.92, -20, 0.35); knock(53.60, -20, 0.35); knock(54.98, -19, 0.35); tik(56.1, -25, 0.1)
# S08 repair (arm g0 = 61.6 Erlangga lifts the glue; 62.55-63.3 he drags the card; 63.5 cap; 66.8-69.0 spreads glue; card back 68.7-69.5)
fx('bottle_grab', 61.95, -22, dur=1.0, fo=0.15, pan=0.2); paper(62.6, -24, 'paper_slide1', 0.2); tik(63.5, -24, 0.2); tik(63.85, -27, 0.2)
for tg in (66.95, 67.45, 67.95, 68.45): rub(tg, -26, 0.15, 0.45)
squeeze(66.8, -27, 0.15); paper(68.95, -27, 'paper_slide', 0.2)
# 69.55-70.55 Arip picks up the scissors (a0..a1), 71.0-72.35 four cuts (c0..c1), scissors laid down 73.2 (d1); Rafi takes the glue 70.3
tik(69.8, -26, -0.1); fx('bottle_grab', 70.45, -24, dur=0.9, fo=0.15, pan=-0.2)
for tc in (71.12, 71.46, 71.80, 72.14): snip(tc, -16, -0.05)
tik(72.4, -27, 0.1); paper(72.28, -30, 'paper', 0.0); tik(73.15, -26, -0.1)
# Rafi door (71.0-72.5), glue squeeze (72.4-73.8, setSqueeze 0.8), pillar (72.0-74.2), baseFix (Aqifu 72.2-74.0), wallChip (73.4-74.7), roofB (Asadun 73.0-75.0)
squeeze(72.4, -27, -0.2)
for tg in (72.55, 73.05, 73.55): rub(tg, -27, -0.1, 0.4)
thump(72.45, -22, -0.2); thump(73.6, -21, 0.2); knock(73.95, -22, -0.1); thump(74.45, -22, 0.1); tik(74.75, -24, 0.3)
# tree 74.5-75.9 (Aqifu R: planted at the end), deco 75.2-76.5 (pot, tik tik), roofF 76.6-78.3 (Asadun both hands: touch, hold, settle)
tik(75.15, -24, 0.4); tik(75.6, -23, 0.4); thump(75.85, -23, 0.35); tik(76.0, -25, 0.4); tik(76.35, -26, 0.4)
paper(76.7, -28, 'paper', 0.0); knock(77.05, -21, -0.2); knock(77.65, -21, -0.2); thump(78.25, -22, -0.2)
# 78.4-80.15 Erlangga collects the scraps (sin 9 rad/s wiggle), sweeps by hand, drops them in the bin at ~80.15
for tg, g in ((78.55, -28), (78.85, -27), (79.2, -27), (79.55, -28)): fx(pick('crumple', 3), tg, g, dur=0.8, fo=0.2, pan=0.4, rate=1.0, lp=6000)
sweep(78.95, -27, 0.3); sweep(79.35, -27, 0.3)
fx('paper', 80.1, -24, dur=0.8, fo=0.2, pan=0.5); tik(80.2, -26, 0.5)
# 81.95 Rafi sets the glue down; 82-85 narration (no action in the code)
tik(81.85, -24, -0.2); cloth(82.0, -29, -0.2)
# S09 ihsan: Asadun touches the fence (arm 85.8-87.5, fence part 86.0-87.3), Aqifu moves a flower (87.3-89.1)
cloth(85.85, -29, -0.4); tik(86.55, -25, -0.3); tik(87.0, -25, -0.3); tik(87.9, -24, 0.4); tik(88.45, -25, 0.4)
# 88.8-90.9 Erlangga wipes the table (cloth drag, sin 8 rad/s): strokes
cloth(88.85, -28, 0.4)
for tg in (89.25, 89.65, 90.05, 90.45): sweep(tg, -26, 0.4)
cloth(90.85, -29, 0.4)
# S10-S11 Asadun carries the maket to the teacher (arm 96.9-99.85): lift 97.35, 11 steps, set down 99.7; the other four walk (WSTAG), Bu Tuha is at her desk
cloth(96.95, -28, -0.3); thump(97.4, -23, -0.3); knock(97.5, -27, -0.3)
for n, g in (('asadun', -22), ('rafi', -24), ('arip', -24), ('erlangga', -24), ('aqifu', -24)): walk_steps(n, g)
thump(99.78, -19, 0.2); knock(99.84, -28, 0.2)
# S12 Bu Tuha touches the maket (102.95-104.0 and 108.65-110.5): light taps
cloth(102.95, -29, 0.5); tik(103.45, -26, 0.4); cloth(108.65, -29, 0.5); tik(109.15, -27, 0.4)
# S13: gutter drips as the rain fades (analisa 122.2-128.4 and 128.4-132.4): irregular, spaced wider and wider, fainter
t = 120.5
while t < 132.44 + 4.2:
    gap = 0.55 + 1.15 * np.clip((t - 120.5) / 12.0, 0, 1) + RNG.uniform(0, 0.8)
    t += gap; tv = V(t) if t <= 132.44 else t - 132.44 + V(132.44)
    if tv > END - 0.8: break
    place(ST('drop_a_%d' % int(RNG.integers(1, 7))), tv, -33 - 7 * np.clip((t - 124) / 14, 0, 1), name='drip', fo=0.1, pan=float(RNG.uniform(-0.4, 0.4)))
# S01: puddle plinks while the opening shot is on the water (0.1-1.65)
for tg, g, p in ((0.55, -33, -0.3), (1.0, -32, 0.3), (1.45, -34, 0.1), (2.1, -35, -0.2)): place(ST('drop_a_%d' % int(RNG.integers(1, 7))), tg, g, name='puddle', fo=0.1, pan=p)

# ------------------------------------------------------------------ beds ------------------------------------------------------------------
def loopfill(x, n, xf=int(2.0 * SR)):
    if len(x) >= n: return x[:n].copy()
    out = x.copy(); t = np.linspace(0, np.pi / 2, xf)[:, None]
    while len(out) < n + xf:
        out[-xf:] = out[-xf:] * np.cos(t) + x[:xf] * np.sin(t); out = np.concatenate([out, x[xf:]])
    return out[:n]
def leveler(x, win=3.0, maxup=10.0, maxdown=-8.0):
    m = (x ** 2).mean(1); k = int(win * SR); c = np.cumsum(np.concatenate([[0], m])); env = np.sqrt((c[k:] - c[:-k]) / k + 1e-14); env = np.concatenate([np.full(k // 2, env[0]), env, np.full(len(x) - len(env) - k // 2, env[-1])])
    e_db = 20 * np.log10(env + 1e-9); tgt = np.median(e_db); g = np.clip(tgt - e_db, maxdown, maxup); g = sosfilt(butter(1, 0.3, 'low', fs=SR, output='sos'), g); return x * (10 ** (g / 20))[:, None]
def curve(pts, t0, t1):                                             # dB curve through (VO sec, dB) points, evaluated on the video clock over [t0, t1)
    ts = np.arange(int(round(t0 * SR)), int(round(t1 * SR))) / SR; xs = [V(p) for p, _ in pts]; ys = [d for _, d in pts]; return np.interp(ts, xs, ys)
def layer(name, t0, t1, g, off=0.0, lev=False, lp=None, hp=None, crv=None, fi=1.0, fo=1.0, bus=None, rate=1.0):
    x = ST(name)
    if lev: x = leveler(x)
    if hp: x = sos_f(x, 'high', hp)
    if lp: x = sos_f(x, 'low', lp, 4)
    x = np.roll(x, -int(off * SR) % len(x), axis=0); n = int(round((t1 - t0) * SR)); x = loopfill(x, n)
    x = x * 10 ** ((VO_REF + g - rms_db(x)) / 20)
    if crv is not None: x = x * (10 ** (crv[:n] / 20))[:, None]
    a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None]
    if b: x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b))[:, None]
    s = int(round(t0 * SR)); e = min(len(bus), s + n); bus[s:e] += x[:e - s]; BEDS.append((name, round(t0, 2), round(t1, 2), g))
MUS = np.zeros((NS, 2)); AMB = np.zeros((NS, 2)); BEDS = []
T_END = END - 0.45
# -- music: Parallel Universe (D minor ambient, soft) for the grey opening and the conflict -> Cinematic Documentary Ambient (D major, builds) for the explanation, repair and closing.
# Section dB offsets (VO sec -> dB, interpolated): quiet cloudy start, a touch more tension at the conflict, warm from the explanation, a bit brighter/louder in the montage (69.4-81.75), warm optimism 98.75, emotional 116-128, last warm swell, out before the black.
mc = curve([(0, -3), (15.0, -3), (17.5, -1.0), (26.0, -1.0), (30.0, -3.0), (45, -2.0), (59.5, -1.0), (62, -1.0), (69.4, 0.5), (72, 1.0), (81.0, 1.0), (84, -0.5), (94.6, -1.0), (98.75, 0.0), (116.0, 0.5), (122, 1.2), (128.4, 1.5), (132.44, 0.5)], 0, END)
fade_out = 1 - smooth_step(V(132.44) - 0.3, END - 0.9, np.arange(NS) / SR); mc = mc + 20 * np.log10(np.maximum(fade_out, 1e-4))
T_X0, T_X1 = V(26.5) + 1.0, V(26.5) + 5.0                             # crossfade window parallel -> docu
mus_a = np.zeros((NS, 2)); mus_b = np.zeros((NS, 2))
layer('mus_parallel', 0.0, T_X1, -22, off=0.0, lev=True, fi=0.8, fo=T_X1 - T_X0, bus=mus_a)
layer('mus_docu', T_X0, END, -22, off=0.0, lev=True, fi=T_X1 - T_X0, fo=0.01, bus=mus_b)
MUS[:] = (mus_a + mus_b) * (10 ** (mc / 20))[:, None]
# brightness for the montage: add a high-passed copy (>1.8 kHz) at -8 dB in 69.4-81.75 (a little more air / activity, no new rhythm)
br = np.interp(np.arange(NS) / SR, [V(69.0), V(70.5), V(81.0), V(83.0)], [0, 1, 1, 0]); MUS += sos_f(MUS, 'high', 1800, 2) * (0.3 * br)[:, None]
# -- ambience: rain (real CC0 window recordings; open air in the opening shot, behind glass after the cut at 2.95), room tone, wind in the trees (S01), birds (real CC0) as the sun comes out
cut_in = V(2.95)
rc = curve([(0, 0), (100, 0), (116, -3), (122.2, -3), (128.4, -14), (132.44, -23), (140, -25)], 0, END)
rain_out = np.zeros((NS, 2)); rain_in = np.zeros((NS, 2))
layer('rain_win_open', 0.0, cut_in + 0.35, -21, off=5.0, hp=120, fi=0.3, fo=0.35, bus=rain_out)
layer('rain_win_a', cut_in - 0.3, V(70), -27, off=10.0, hp=120, lp=5500, fi=0.35, fo=3.0, crv=rc[int(round((cut_in - 0.3) * SR)):], bus=rain_in)
layer('rain_win_b', V(70) - 3.0, END, -27, off=4.0, hp=120, lp=5500, fi=3.0, fo=0.4, crv=rc[int(round((V(70) - 3.0) * SR)):], bus=rain_in)
AMB += rain_out + rain_in
layer('amb_room', cut_in - 0.3, END, -33, off=2.0, hp=60, lp=3500, fi=0.5, fo=0.4, bus=AMB)                       # classroom tone (generated, no voices)
layer('amb_wind', 0.0, cut_in + 0.8, -34, off=3.0, hp=200, fi=0.3, fo=0.8, bus=AMB)                               # trees in the wind outside (S01)
bcrv = curve([(0, -60), (118.5, -60), (122.2, -6), (128.4, 0), (132.44, 2), (140, 3)], 0, END)
birds_t0 = V(118.5)
layer('birds_morning', birds_t0, END, -30, off=2.0, hp=500, lp=6000, crv=bcrv[int(round(birds_t0 * SR)):], fi=0.5, fo=0.4, bus=AMB)   # quiet birds: sun is out (grow 118.5 -> 128.4, stay softly to the end)

# ------------------------------------------------------------------ mix / master ------------------------------------------------------------------
def run(cmd): subprocess.run(cmd, check=True)
def ebu(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    return float(t.split('I:')[1].split()[0]), float(t.split('Peak:')[1].split()[0])
def wr(path, a):
    import soundfile as sf; sf.write(path, a.astype(np.float32), SR, subtype='FLOAT')
def lufs_arr(a): wr(f'{WORK}/_t.wav', a); return ebu(f'{WORK}/_t.wav')[0]
def duck_gain(depth_db=DUCK_DB, bridge=0.15, att=0.07, rel=0.9):
    h = int(0.01 * SR); n = len(VOM) // h; r = 20 * np.log10(np.sqrt((VOM[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
    act = (r > VO_REF - 24.0).astype(float); k = int(bridge / 0.01); act = np.convolve(act, np.ones(2 * k + 1), 'same') > 0
    tgt = np.where(act, 10 ** (-depth_db / 20), 1.0); g = np.empty(n); cur = 1.0; a_c, r_c = np.exp(-0.01 / att), np.exp(-0.01 / rel)
    for i in range(n):
        c = a_c if tgt[i] < cur else r_c; cur = c * cur + (1 - c) * tgt[i]; g[i] = cur
    return np.interp(np.arange(NS) / SR, (np.arange(n) + 0.5) * 0.01, g)
def main():
    fxb = BUF[:NS].copy(); wr(f'{WORK}/sfx.wav', fxb); json.dump(LOG, open(f'{WORK}/fx_log.json', 'w'))
    vo = np.stack([VOM, VOM], 1); wr(f'{WORK}/vo.wav', vo)
    dg = duck_gain(); md, ad = MUS * dg[:, None], AMB * dg[:, None]
    lv, lb = lufs_arr(vo), lufs_arr(md + ad); sc = lv - BED_BELOW - lb; k = 10 ** (sc / 20); md *= k; ad *= k
    print(f'VO {lv:.1f} LUFS, ducked bed {lb:.1f} -> bed scaled {sc:+.1f} dB (VO - bed = {BED_BELOW} dB)')
    wr(f'{WORK}/music.wav', md); wr(f'{WORK}/ambience.wav', ad)
    pre = vo + md + ad + fxb
    # the very last 0.15 s fade to zero (the picture is already black), so the file never ends on a click
    n_end = int(0.15 * SR); pre[-n_end:] *= np.linspace(1, 0, n_end)[:, None]; wr(f'{WORK}/pre.wav', pre)
    m_i = lufs_arr(pre); gg = TARGET_LUFS - m_i; print('pre', round(m_i, 2), 'LUFS -> gain', round(gg, 2), 'dB')
    for lim in (0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4):
        for it in range(5):
            run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/pre.wav', '-af', f'volume={gg:.3f}dB,alimiter=limit={lim}:attack=3:release=40:level=0', '-t', f'{END:.4f}', '-c:a', 'pcm_f32le', f'{WORK}/master.wav'])
            I, TP = ebu(f'{WORK}/master.wav')
            if abs(TARGET_LUFS - I) < 0.05: break
            gg += TARGET_LUFS - I
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/master.wav', '-c:a', 'aac', '-b:a', '192k', f'{WORK}/_enc.m4a']); I2, TP2 = ebu(f'{WORK}/_enc.m4a')
        print(f'limiter {lim}: master {I:.2f} LUFS / {TP:.2f} dBTP (wav) | encoded {I2:.2f} LUFS / {TP2:.2f} dBTP')
        if TP2 <= TARGET_TP and TP <= TARGET_TP: break
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/master.wav', '-t', f'{END:.4f}', '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s24le', OUT])
    print('foley events', len(LOG), '| beds', len(BEDS), '->', OUT)
main()
