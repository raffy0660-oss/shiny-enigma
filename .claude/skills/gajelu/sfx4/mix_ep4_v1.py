#!/usr/bin/env python3
# Ep4 Part 1 "Berburu Harta Karun" (189.2 s): VO + music bed + ambience bed + foley tied to what is on screen.
#   python3 sfx4/mix_ep4.py [--stems]     -> out/ep4_p1_audio.wav   (stereo 48 kHz, 24-bit, mastered to -14 LUFS, true peak <= -2 dBTP also AFTER the AAC encode used by mux)
#   Work files (float32, same clock as the video): out/ep4_work/p1_{vo,music,ambience,sfx,pre}.wav + p1_fx_log.json (read by sfx4/measure_ep4.py)
#   --stems writes sfx4/stems/ep4_p1_{vo,music,ambience,sfx}.flac (sample aligned, one common gain: they sum back to the master before the limiter).
# Rules (Irav / brief analis, 2 Des): -14 LUFS integrated, peak <= -2 dBTP, NO woosh, NO murmur/babble/crowd voices (only action SFX + ambience while anybody speaks),
#   no silence in the middle (a bed is always there), bed ~19 dB under the VO (integrated), sidechain duck 3-6 dB only, ending: music cut dead after the last word, the
#   ambience carries on and the whole mix stops at 189.2 s without fade and without any extra sound (the picture holds "BERSAMBUNG..." for 3 s).
# Cue times = video seconds (the same clock as web/ep4/p1_*.js; every cue was read off the scene code, comments say which line / pulse).
# VO file is Irav's own (ep4_bahan/c022893a-*.mp3, 186.2 s) and is never shifted.
import os, subprocess, json, sys, glob
import numpy as np
from scipy.signal import find_peaks, butter, sosfilt
STEMS = '--stems' in sys.argv
SR = 48000
END = 189.2                                                  # video length (3 s tail after the last word); the audio ends here with a hard cut
MUSIC_END = 186.3                                            # music is cut dead right after the last word ("pipa", VO ends 186.20)
TARGET_LUFS, TARGET_TP = -14.0, -2.0
BED_BELOW = 19.0                                             # VO this many dB above the ducked bed (integrated)
DUCK_DB = 4.5                                                # bed drops this much while the VO speaks (brief: 3-6 dB)
FOLEY_LIFT = 10.0                                           # dB added to every foley level below (hits ~ 15-24 dB under the VO speech peaks, i.e. a few dB over the bed)
ROOT = '/root/gajelu'; HERE = os.path.dirname(os.path.abspath(__file__)); G = [HERE + '/gen', ROOT + '/sfx3/gen']
VO = glob.glob(ROOT + '/ep4_bahan/c022893a-*.mp3')[0]
OUT = ROOT + '/out/ep4_p1_audio.wav'; WORK = ROOT + '/out/ep4_work'; os.makedirs(WORK, exist_ok=True); os.makedirs(HERE + '/stems', exist_ok=True)
NS = int(round(END * SR))

def asset(n):
    for d in G:
        for e in ('.wav', '.mp3', '.flac'):
            if os.path.exists(f'{d}/{n}{e}'): return f'{d}/{n}{e}'
    raise SystemExit('missing asset ' + n)
_C = {}
def ST(n):                                                    # stereo float32 @48k
    if n not in _C:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', asset(n), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True)
        _C[n] = np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).copy()
    return _C[n]
def db(x): return 20 * np.log10(max(float(x), 1e-9))
def hit50(x):
    m = x.mean(1) if x.ndim == 2 else x; w = 2400
    if len(m) < w: return db(np.sqrt((m ** 2).mean() + 1e-12))
    c = np.cumsum(np.concatenate([[0], m.astype(np.float64) ** 2])); return db(np.sqrt(((c[w:] - c[:-w]) / w).max()))
def rms_db(x): return db(np.sqrt((x.astype(np.float64) ** 2).mean() + 1e-12))
_r = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True); VOM = np.frombuffer(_r.stdout, dtype=np.float32)
_f = VOM[:len(VOM) // 4800 * 4800].reshape(-1, 4800); VO_FR = 20 * np.log10(np.sqrt((_f ** 2).mean(1)) + 1e-9); VO_REF = float(np.percentile(VO_FR, 90))
VO_END = len(VOM) / SR

# ---------------------------------------------------------------- foley (numpy) ----------------------------------------------------------------
# seconds into the file where the visible contact is (only for files whose contact is not at 0)
ANCH = {'cup_pick': 0.10, 'scratch': 0.03, 'paper': 0.05, 'paper_open': 0.03, 'paper_slide': 0.24, 'paper_slide1': 0.24, 'door_open': 0.0, 'door_close': 0.02,
        'cloth_rustle0': 0.15, 'cloth_rustle1': 0.12, 'cloth_rustle2': 0.08, 'cloth_swipe0': 0.17, 'cloth_swipe1': 0.14, 'cloth_swipe2': 0.17, 'cloth': 0.12,
        'bottle_grab': 0.57, 'bottle_table': 11.88, 'cork_pop': 0.07, 'metal_hit1': 0.89, 'pipe_hits': 0.04}
RNG = np.random.default_rng(4)
BUF = np.zeros((NS + SR, 2), np.float64); LOG = []
def place(x, t, g, anchor=0.0, rate=1.0, fo=0.04, pan=0.0, name='?', jit=True):
    """x stereo; hit normalised to VO_REF + g (dB); the sample `anchor` s into x lands on video time t."""
    if jit: g = g + RNG.uniform(-1.2, 1.2)
    if rate != 1.0:
        n2 = int(len(x) / rate); idx = np.arange(n2) * rate; i0 = np.minimum(idx.astype(int), len(x) - 2); fr = (idx - i0)[:, None]; x = x[i0] * (1 - fr) + x[i0 + 1] * fr; anchor = anchor / rate
    g = g + FOLEY_LIFT; x = x * 10 ** ((VO_REF + g - hit50(x)) / 20)
    n = len(x); fi = min(int(0.003 * SR), n // 2); fob = min(int(fo * SR), n // 2)
    if fi: x[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fob: x[-fob:] *= np.linspace(1, 0, fob)[:, None]
    a = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan)); x = x * np.array(a)
    s0 = int(round((t - anchor) * SR)); a0 = max(0, -s0); b0 = min(n, len(BUF) - s0)
    if b0 > a0: BUF[s0 + a0:s0 + b0] += x[a0:b0]
    LOG.append({'name': name, 't': round(t, 3), 'g': round(g, 1), 'start': round(s0 / SR, 3), 'dur': round(n / SR, 3), 'peak_db': round(hit50(x), 1)})
def fx(name, t, g, rate=1.0, off=0.0, dur=None, fo=0.04, pan=0.0, jit=True, rj=0.03):
    x = ST(name); a = ANCH.get(name, 0.0)
    x = x[int(off * SR): int((off + dur) * SR)] if dur else x[int(off * SR):]
    rate = rate * (1 + RNG.uniform(-rj, rj) if jit else 1.0)
    place(x, t, g, anchor=max(0.0, a - off), rate=rate, fo=fo, pan=pan, name=name, jit=jit)
CLOTH = ['cloth_rustle0', 'cloth_rustle1', 'cloth_rustle2', 'cloth_swipe0', 'cloth_swipe1', 'cloth_swipe2', 'cloth']
def cloth(t, g, kind=None, pan=0.0):                          # sleeve / arm / shirt movement, a different take each time
    n = kind or CLOTH[int(RNG.integers(len(CLOTH)))]; fx(n, t, g, dur=0.8, fo=0.2, pan=pan)
def knock(t, g):                                              # a fingertip tapping the paper on the table
    fx('es_knock%d' % int(RNG.integers(4)), t, g, rj=0.06)

# single steps / landings sliced out of walking recordings (real CC0 gravel / dirt path, earshot lawn + grass takes, generated tile loop)
def slices(name, thr=0.12, iso_db=0, floor_db=-99, pre=0.03, post=0.30):
    x = ST(name); m = x.mean(1); w = int(0.006 * SR); e = np.sqrt(np.convolve(m * m, np.ones(w) / w, 'same') + 1e-12)
    pk, _ = find_peaks(e, height=e.max() * thr, distance=int(0.30 * SR)); out = []
    for i in pk:
        a = max(0, i - int(0.13 * SR)); b = i - int(0.02 * SR)
        iso = db(e[a:b].max() / e[i]) if b > a + 10 else -99
        if iso <= iso_db and db(e[i]) >= floor_db and i + int(post * SR) < len(x):
            s = max(0, i - int(pre * SR)); out.append((x[s:i + int(post * SR)].copy(), (i - s) / SR))
    return out
def single(names, post=0.3):                                  # one-shot takes (whole file = one step)
    return [(ST(n)[:int(post * SR) + 1].copy(), 0.0) for n in names]
POOL = {'gravel': slices('fs_gravel', floor_db=-31.5), 'dirt': slices('fs_ext', 0.12, -3, -33),
        'tile': slices('fs_tile', 0.18, -1), 'grass': single(['es_grass%d' % i for i in range(4)] + ['es_lawn%d' % i for i in range(4)], 0.45)}
POOL['earth'] = POOL['dirt'] + POOL['grass']
CONT = json.load(open(ROOT + '/sfx3/walk_contacts.json')); CD = CONT['duration']; CT = sorted(c['t'] for c in CONT['contacts'])
def step(surface, t, g, pan=0.0):
    sl, an = POOL[surface][int(RNG.integers(len(POOL[surface])))]; place(sl, t, g, anchor=an, rate=1 + RNG.uniform(-0.05, 0.05), fo=0.08, pan=pan, name='step_' + surface)
def walk(surface, tref, rate, off, a, b, g, pan=0.0):
    """footfalls of the 'walk' clip: clip time = (t - tref) * rate + off (the scene code's formula), window (a, b) = while the character moves. surface: name or [(t_from, name), ...]"""
    k0 = int(np.floor((a - tref) * rate + off) // CD) - 1
    for k in range(k0, k0 + int(((b - a) * rate) // CD) + 4):
        for tc in CT:
            t = tref + (tc + k * CD - off) / rate
            if t < max(a, 0.0) or t >= b: continue
            s = surface if isinstance(surface, str) else [nm for tf, nm in surface if t >= tf][-1]
            step(s, t, g, pan)
# digging: whole shovel strokes cut out of two CC0 recordings of a shovel in soil; the stroke's first transient (blade enters the soil) lands on the plunge frame
def stroke_slices(name, thr, gap, pre, tail_cut=0.15, fixed=None):
    x = ST(name); m = x.mean(1); w = int(0.006 * SR); e = np.sqrt(np.convolve(m * m, np.ones(w) / w, 'same') + 1e-12)
    pk, _ = find_peaks(e, height=e.max() * thr, distance=int(gap * SR)); out = []
    for j, i in enumerate(pk):
        end = (pk[j + 1] - int(tail_cut * SR)) if (fixed is None and j + 1 < len(pk)) else i + int((fixed or 1.2) * SR)
        if end - i > int(0.5 * SR): out.append((x[max(0, i - int(pre * SR)):end].copy(), pre))
    return out
STROKES = stroke_slices('dig_a', 0.25, 0.8, 0.10) + stroke_slices('dig_b', 0.2, 2.0, 0.10, fixed=1.5)
def dig_stroke(t, g, pan=0.0):
    sl, an = STROKES[int(RNG.integers(len(STROKES)))]; place(sl, t, g, anchor=an, rate=1 + RNG.uniform(-0.06, 0.06), fo=0.12, pan=pan, name='dig')
def dig_cycle(ph, a, b, g, pan):                              # web/ep4/p1_common.js dig(): period 1.5 s, p = (t/1.5 + ph) mod 1, the blade plunges at p ~ 0.25-0.5 (contact ~ 0.45)
    n = int(np.ceil(a / 1.5)) - 2
    while True:
        t = 1.5 * (n + 0.45 - ph); n += 1
        if t < a: continue
        if t >= b: break
        dig_stroke(t, g, pan)

# ---------------------------------------------------------------- the cue list (video seconds) ----------------------------------------------------------------
# ===== S1 living room (0-13.84): Satria already holds the bottle; sets it on the table (2.6-3.45), pulls the cork (4.0-5.3), pop (~5.75), scroll out (5.95-6.9), map unrolls (7.7-10.0) =====
fx('bottle_grab', 0.35, -26, off=0.25)                                    # bottle in hand at the start (he is turning it over)
fx('cloth_swipe0', 0.9, -33)                                              # (arm adjusts while he is puzzled: pulse 0.3-2.4)
fx('bottle_table', 3.40, -21, off=11.78, dur=0.9, fo=0.25, rate=1.0)      # bottle set on the table, contact at ss(2.6,3.45) end
fx('cork_squeak', 4.00, -22, off=0.45, dur=1.95, fo=0.25)                 # cork twisted/pulled slowly: cu = 0.5*ss(4.0,5.3), five squeaks over 1.4 s
fx('cork_pop', 5.78, -17)                                                 # cork leaves the neck: cu 0.5 -> 1.0 over ss(5.5,6.0)
fx('parchment', 5.98, -24, off=0.35, dur=1.2, fo=0.3)                     # scroll slides out of the neck: setScrollOut ss(5.95,6.9)
fx('parchment', 7.70, -23, off=3.0, dur=2.9, fo=0.5)                      # the map unrolls on the table: setUnroll ss(7.7,10.0)
fx('paper_slide', 10.45, -27)                                             # both hands flatten the map (10.0-10.8)
cloth(10.85, -28)                                                         # Ucup gets off the stool (10.8)
walk('tile', 10.8, 1.15, 0.3, 11.0, 13.9, -27, pan=-0.2)                  # Ucup walks to Satria (pathWalk 10.8-13.9, rate 1.15)
cloth(15.88, -26)                                                         # Satria startles (15.86-16.5), small lean back
cloth(18.05, -32, 'cloth_rustle2', pan=0.2)                               # Ucup leans in and points at the map (17.9-19.7)
for k in range(5): knock(20.30 + 0.5712 * k, -29 if k in (0, 4) else -26) # Satria taps the map: |sin((t-20.3)*5.5)| contacts every 0.571 s (pulse 20.3-22.8)
cloth(24.75, -33); step('tile', 24.0, -27, pan=0.2); step('tile', 24.5, -27, pan=0.2)   # Satria points (24.7); Ucup's hop lands at 24.0 and 24.5 (hop 23.5-24.5)
cloth(26.65, -30); cloth(29.8, -30, pan=-0.2)                             # sweep (26.6-28.2) and "ask" (29.75) gestures
step('tile', 28.9, -27, pan=0.2); step('tile', 29.5, -27, pan=0.2)        # Ucup's second hop (28.3-29.5)
cloth(32.25, -30, pan=0.2); cloth(35.1, -34, pan=0.2); cloth(38.2, -32, pan=0.2)   # Ucup hands on hips (32.2), lets go (35.0), hand to head (38.15)
# ===== S4-S5 yard (38.96-84.42): door opens, they step out, friends do their own thing =====
fx('door_open', 38.75, -22, rate=1.4, dur=1.7, fo=0.3)                    # HERO.satria.setDoor(ss(38.7,39.5)); the cut to the yard lands mid-creak
walk([(39.1, 'tile'), (40.9, 'dirt')], 39.1, 1.15, 0.3, 39.1, 43.7, -26, pan=-0.2)    # Satria (pathWalk 39.1-43.7: porch, then the yard)
walk([(39.8, 'tile'), (41.4, 'dirt')], 39.8, 1.15, 0.3, 39.8, 44.0, -27, pan=0.3)      # Ucup follows (39.8-44.0)
cloth(40.5, -34, pan=0.4); cloth(41.7, -34, pan=0.1); cloth(43.5, -34, pan=0.4)  # Mawar (40.2) / Adit (41.5) hand-to-head gestures, Mawar again (43.3)
cloth(45.55, -30, pan=-0.2)                                               # Satria's open hand beckons (45.5-48.9)
cloth(49.70, -26, pan=0.3); cloth(50.7, -33, pan=0.3)                     # Reyhan's cheer clip starts (49.66): arms up
cloth(54.95, -30, pan=0.1); cloth(57.75, -35, pan=0.1)                    # Adit crosses his arms (54.9) / pushes his glasses (57.6-58.8)
fx('es_rub1', 61.10, -27, off=0.8, dur=1.9, fo=0.3, pan=0.0)              # Budi rubs his hands (rubHands 61.0-63.0)
cloth(63.9, -30, pan=-0.2); cloth(65.1, -32, pan=-0.2); cloth(66.95, -33, pan=-0.2)   # Satria's sigh / shrug (63.6-66.2), points a finger (66.9)
cloth(70.2, -33, 'cloth_swipe1', pan=0.5); cloth(72.6, -33, 'cloth_swipe2', pan=0.5); cloth(73.4, -34, 'cloth_swipe0', pan=0.5); cloth(74.1, -34, 'cloth_swipe1', pan=0.5)   # Mawar fixes her hair (69.6-72) and brushes her skirt (72.2-74.4)
cloth(75.3, -30, pan=-0.2); cloth(75.7, -30, pan=-0.5)                    # Satria crosses his arms (75.2), Reyhan strikes a pose (75.6)
for k in range(1, 7): step('grass', 75.2 + 0.7854 * k, -28 - (0 if 1 < k < 6 else 3), pan=0.3)   # Ucup bounces, |sin((t-75.2)*4)| lands every 0.785 s (pulse 75.4-79.8)
fx('scratch', 76.4, -32, rate=1.0, dur=1.0, fo=0.25, pan=-0.1); fx('scratch', 77.3, -34, rate=0.93, dur=0.7, fo=0.2, pan=-0.1)   # Budi scratches his head (76-78)
cloth(76.6, -36, pan=0.2); cloth(78.0, -36, pan=0.5)                      # Adit glasses (76.4-77.8), Mawar hair (77.6-79.4)
fx('parchment', 80.25, -26, off=0.35, dur=1.1, fo=0.3)                    # Satria takes the opened map in both hands (holdMap 80.2)
# ===== S6 walk east (84.42-109.62): six characters on the road, clip time = (t-84.42)*1.08 + 3.1*PH =====
for nm, ph, pn in (('adit', 0.0, 0.3), ('rey', 0.4, 0.5), ('sat', 0.9, -0.3), ('budi', 0.2, 0.1), ('ucup', 0.65, -0.2), ('mawar', 0.1, 0.4)):
    walk('gravel', 84.42, 1.08, ph * 3.1, 84.42, 109.62, -32, pan=pn)
cloth(85.9, -30, pan=0.1); cloth(98.55, -32, pan=0.1)                     # Adit points east (85.8-88.6, 98.5)
cloth(89.0, -30, pan=0.4); cloth(92.1, -34, pan=0.1); cloth(95.5, -33, pan=0.1); cloth(99.7, -35, pan=-0.2)   # Reyhan's praise gesture, Adit leans back, Budi scratches, Satria nods
# ===== S7 the wrong house (109.62-134.24): group arrives and stops (~111.5), the owner scolds, door closes =====
for nm, ph, pn in (('sat', 0.9, -0.1), ('adit', 0.0, 0.1), ('rey', 0.4, -0.4), ('budi', 0.2, -0.6), ('mawar', 0.1, -0.7), ('ucup', 0.65, 0.4)):
    walk('dirt', 109.62, 1.1, ph * 3.0, 109.62, 109.62 + 2.0 - 0.4 * ph, -30, pan=pn)     # clip time (t-T0)*1.1 + 3*PH; the walk-in ends at T0 - 1.2 - 0.4*PH + 3.2
cloth(115.25, -26, pan=0.0); cloth(115.4, -30, 'cloth_swipe1', pan=-0.3)  # everybody flinches at the owner's scolding (angry_02 115.1-117.6)
for pn in (-0.6, -0.3, 0.0, 0.3, 0.6): step('dirt', 115.83 + RNG.uniform(-0.02, 0.02), -31, pan=pn)   # their startled hop lands at 115.83 (|sin((t-115.2)*5)|)
for pn in (-0.4, 0.2): step('dirt', 116.42, -36, pan=pn)
cloth(117.85, -30, pan=-0.2); cloth(120.35, -30, pan=-0.5); cloth(122.45, -33, pan=-0.2); cloth(126.85, -33, pan=0.1); cloth(131.45, -34, pan=-0.5); cloth(133.45, -35, pan=0.1)   # Satria bows (117.8), Reyhan covers his mouth (120.3), scratch/shrug (122.4), Adit shrugs (126.8), Reyhan (131.4), Adit (133.4)
fx('door_open', 129.45, -31, rate=1.7, dur=0.95, fo=0.3)                  # the owner has gone in; the door starts swinging shut (setDoor(0.8*(1-ss(129.4,130.6))))
fx('door_close', 130.46, -20)                                             # latch / thud when the door reaches the frame
# ===== S8-S10 banyan clearing (134.24-186.2) =====
for nm, a0, a1, i, pn in (('sat', 136.1, 141.0, 0, -0.3), ('ucup', 136.5, 141.2, 1, 0.3), ('adit', 135.9, 140.7, 2, -0.6), ('rey', 136.3, 141.1, 3, 0.6), ('budi', 137.0, 141.7, 4, -0.1), ('mawar', 137.3, 142.1, 5, 0.7)):
    walk('earth', a0, 1.1, i * 0.7, a0, a1, -30, pan=pn)                  # ARR windows (clearing(): walk clip time = (t-a0)*1.1 + 0.7*index)
fx('parchment', 142.30, -26, off=0.35, dur=1.1, fo=0.3)                   # Satria holds the map against the tree (holdMap 142.3)
fx('paper_slide1', 142.42, -28)                                           # the 2D map card pops in (insertCard 142.4-144.5); nothing whoosh-like
fx('parchment', 145.25, -29, off=0.35, dur=1.0, fo=0.3, pan=-0.4)         # Adit takes the map (holdMap 145.2)
cloth(146.1, -33, pan=-0.4); cloth(149.4, -34, pan=0.6); cloth(150.5, -34, pan=0.6)   # Adit points at the X (146.0-148.2), Reyhan dreams of gold (148.9-151.6)
fx('es_rub1', 152.30, -28, off=0.8, dur=1.6, fo=0.3, pan=0.6)             # Reyhan rubs his hands for money (rubHands 152.2-154.0)
cloth(154.7, -32, pan=0.7); cloth(159.9, -30, pan=-0.3)                   # Mawar keeps away (154.6), Satria shrugs (159.8)
fx('es_thump%d' % 0, 162.9, -29, pan=0.3); cloth(162.85, -27, pan=0.3)    # Ucup picks the shovel up (162.8)
step('grass', 163.52, -29, pan=0.3); step('grass', 164.05, -33, pan=0.3)  # Ucup's little jump with the shovel (163.0-164.1)
fx('es_thump%d' % 1, 164.5, -30, pan=-0.3); cloth(164.45, -27, pan=-0.3)  # Satria takes his shovel (164.4)
cloth(166.35, -29, pan=0.6); fx('es_thump%d' % 2, 166.6, -33, pan=0.6)    # Reyhan lays the cangkul on his shoulder (166.3)
dig_cycle(0.0, 164.5, 181.6, -26, 0.3)                                    # Ucup digs (ph 0)
dig_cycle(0.45, 164.4, 181.6, -26, -0.3)                                  # Satria digs (ph 0.45)
dig_cycle(0.2, 176.4, 181.6, -27, 0.6)                                    # Reyhan joins at 176.4 (ph 0.2)
cloth(170.4, -33, pan=-0.6); cloth(171.7, -33, pan=-0.6); cloth(173.5, -30, pan=0.6); cloth(174.3, -35, pan=-0.6)   # Adit's lecture (169.9-173.2), Reyhan crosses his arms (173.4), Adit's glasses (174.2)
fx('pipe_hits', 181.50, -16, dur=1.7, fo=0.6)                             # the shovel rings on the buried pipe: digging stops at 181.6, "ada besi" 182.2
cloth(181.85, -30, pan=-0.1)                                              # Budi's arm shoots out toward the pit (181.7-182.9)
cloth(183.5, -29, pan=0.6)                                                # Reyhan slumps (shrug from 183.1)

# ---------------------------------------------------------------- beds (numpy) ----------------------------------------------------------------
def sos_f(x, kind, fc, order=2):
    return sosfilt(butter(order, fc, kind, fs=SR, output='sos'), x, axis=0)
def loopfill(x, n, xf=int(1.0 * SR)):                          # repeat with an equal-power crossfade at every seam (no click, no gap)
    if len(x) >= n: return x[:n].copy()
    out = x.copy(); t = np.linspace(0, np.pi / 2, xf)[:, None]; fo_, fi_ = np.cos(t), np.sin(t)
    while len(out) < n + xf:
        nxt = x.copy(); out[-xf:] = out[-xf:] * fo_ + nxt[:xf] * fi_; out = np.concatenate([out, nxt[xf:]])
    return out[:n]
def leveler(x, win=1.5, maxup=12.0, maxdown=-6.0):             # slow gain riding for loops with a huge dynamic arc (the generated mystery loop spans 45 dB)
    m = (x ** 2).mean(1); k = int(win * SR); c = np.cumsum(np.concatenate([[0], m.astype(np.float64)])); env = np.sqrt((c[k:] - c[:-k]) / k + 1e-14); env = np.concatenate([np.full(k // 2, env[0]), env, np.full(len(x) - len(env) - k // 2, env[-1])])
    e_db = 20 * np.log10(env + 1e-9); tgt = np.median(e_db); g = np.clip(tgt - e_db, maxdown, maxup); g = sosfilt(butter(1, 0.4, 'low', fs=SR, output='sos'), g)
    return x * (10 ** (g / 20))[:, None]
def good_cat(x, ranges, xf=int(0.6 * SR)):
    parts = [x[int(a * SR):int(b * SR)] for a, b in ranges]; out = parts[0]; t = np.linspace(0, np.pi / 2, xf)[:, None]
    for p in parts[1:]: out = np.concatenate([out[:-xf], out[-xf:] * np.cos(t) + p[:xf] * np.sin(t), p[xf:]])
    return out
def render_layer(name, dur, g, off=0.0, good=None, lev=False, lp=None, hp=None, ramp=None, rate=1.0):
    x = ST(name)
    if good: x = good_cat(x, good)
    if lev: x = leveler(x)
    if hp: x = sos_f(x, 'high', hp)
    if lp: x = sos_f(x, 'low', lp, 4)
    if rate != 1.0: idx = np.arange(int(len(x) / rate)) * rate; i0 = np.minimum(idx.astype(int), len(x) - 2); fr = (idx - i0)[:, None]; x = x[i0] * (1 - fr) + x[i0 + 1] * fr
    x = np.roll(x, -int(off * SR) % len(x), axis=0); x = loopfill(x, int(dur * SR))
    x = x * 10 ** ((VO_REF + g - rms_db(x)) / 20)
    if ramp: x = x * (10 ** (np.linspace(0, ramp, len(x)) / 20))[:, None]
    return x
def add(bus, x, t0, fi, fo):
    n = len(x); x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None]
    if b: x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b))[:, None]
    s = int(round(t0 * SR)); e = min(len(bus), s + n); bus[s:e] += x[:e - s]
MUS = np.zeros((NS, 2)); AMB = np.zeros((NS, 2)); BEDS = []
def mus(name, t0, t1, g=0.0, fi=1.5, fo=1.5, **kw):
    BEDS.append(('music', name, t0, t1, g)); add(MUS, render_layer(name, t1 - t0, g, **kw), t0, fi, fo)
def amb(name, t0, t1, g, fi=1.5, fo=1.5, **kw):
    t1 = min(t1, END); BEDS.append(('amb', name, t0, t1, g)); add(AMB, render_layer(name, t1 - t0, g, **kw), t0, fi, fo)
# music follows the storyboard: S1-S3 mysterious (the map) -> S4-S5 light and friendly (the invitation) -> S6 upbeat (Adit leads) -> S7 awkward comedy (wrong house) -> beringin: mystery,
# playful while they dig, building suspense into the pipe -> dead stop right after the last word. Overlaps are crossfades, so there is never a gap. The mystery loop has a near-silent hole
# at 14-17 s of the loop (-81 dB): it is never played ('good' ranges) and its 45 dB arc is levelled.
MYST = [(0.0, 14.0), (17.6, 22.0)]
mus('mus_mystery', 0.0, 40.0, good=MYST, lev=True, fi=0.4, fo=1.6)
mus('mus_light', 38.4, 85.2, off=0.0, lev=True, fi=1.6, fo=1.6)
mus('mus_active', 83.6, 110.6, off=2.0, lev=True, fi=1.6, fo=1.6)
mus('mus_comedy', 109.0, 135.0, off=4.0, lev=True, fi=1.6, fo=1.6)
mus('mus_mystery', 133.4, 146.8, good=MYST, off=9.0, lev=True, fi=1.8, fo=1.6)
mus('mus_comedy', 145.2, 177.2, off=9.0, lev=True, fi=1.6, fo=1.6)
mus('mus_mystery', 175.8, MUSIC_END, good=MYST, off=3.0, lev=True, fi=1.8, fo=0.02, ramp=3.0)      # suspense swells toward the pipe, then the cut
# ambience, by place (morning-noon kampung): birds are real CC0 recordings (Freesound) + an earshot forest bed; room tone is generated; leaves/crickets from earshot
amb('amb_room', 0.0, 40.4, -4.0, fi=0.5, fo=1.8)                                                    # S1-S3 inside: room tone
amb('birds_tree', 0.0, 40.4, 1.0, fi=0.6, fo=1.8, off=3.0, lp=2800, hp=500)                           # ... and birds outside the window (low-passed: through the wall)
amb('amb_forest', 0.0, 40.4, -4.0, fi=0.6, fo=1.8, off=6.0, lp=2600)
amb('birds_tree', 38.8, 85.6, 1.0, fi=1.8, fo=1.8, off=14.0, hp=500)                                # yard in front of the house: open air
amb('amb_forest', 38.8, 85.6, -3.0, fi=1.8, fo=1.8, off=2.0)
amb('amb_street', 38.8, 85.6, -9.0, fi=1.8, fo=1.8, off=3.0, hp=90)
amb('amb_street', 83.4, 111.0, -4.0, fi=1.8, fo=1.8, off=7.0, hp=90)                                # S6 the road
amb('birds_tree', 83.4, 111.0, 0.0, fi=1.8, fo=1.8, off=22.0, hp=500)
amb('amb_kampung', 83.4, 111.0, -8.0, fi=1.8, fo=1.8, off=1.0)
amb('amb_street', 108.8, 135.2, -7.0, fi=1.8, fo=1.8, off=11.0, hp=90)                              # S7 in front of the owner's house
amb('birds_tree', 108.8, 135.2, -1.0, fi=1.8, fo=1.8, off=30.0, hp=500)
amb('amb_wind', 133.2, END, -3.0, fi=2.0, fo=0.0, off=4.0, hp=300)                                   # banyan: leaves and wind, forest birds, a little cricket; runs on to the hard cut at 189.2
amb('amb_forest', 133.2, END, -2.0, fi=2.0, fo=0.0, off=9.0)
amb('birds_tree', 133.2, END, 0.0, fi=2.0, fo=0.0, off=1.0, hp=500)
amb('amb_crickets', 133.2, END, -10.0, fi=2.5, fo=0.0, off=5.0, hp=1500)

def run(cmd): subprocess.run(cmd, check=True)
def ebu(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    return float(t.split('I:')[1].split()[0]), float(t.split('Peak:')[1].split()[0])
def lufs_arr(a):
    wr(f'{WORK}/_t.wav', a); return ebu(f'{WORK}/_t.wav')[0]
def wr(path, a):
    import soundfile as sf; sf.write(path, a.astype(np.float32), SR, subtype='FLOAT')
def rd(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)

def duck_gain(depth_db=DUCK_DB, bridge=0.15, att=0.07, rel=0.9):
    """fixed-depth sidechain from the VO: while a word is being spoken the bed drops by depth_db (attack 70 ms, release 0.9 s, no pumping)."""
    h = int(0.01 * SR); n = len(VOM) // h; r = 20 * np.log10(np.sqrt((VOM[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
    act = (r > VO_REF - 24.0).astype(float); k = int(bridge / 0.01); act = np.convolve(act, np.ones(2 * k + 1), 'same') > 0
    tgt = np.where(act, 10 ** (-depth_db / 20), 1.0); g = np.empty(n); cur = 1.0; a_c, r_c = np.exp(-0.01 / att), np.exp(-0.01 / rel)
    for i in range(n):
        c = a_c if tgt[i] < cur else r_c; cur = c * cur + (1 - c) * tgt[i]; g[i] = cur
    full = np.interp(np.arange(NS) / SR, (np.arange(n) + 0.5) * 0.01, g); return full

def main():
    fxb = BUF[:NS].copy(); wr(f'{WORK}/p1_sfx.wav', fxb); json.dump(LOG, open(f'{WORK}/p1_fx_log.json', 'w'))
    vo = np.zeros((NS, 2)); v = np.stack([VOM, VOM], 1)[:NS].astype(np.float64); vo[:len(v)] = v; wr(f'{WORK}/p1_vo.wav', vo)
    dg = duck_gain(); np.save(f'{WORK}/p1_duck.npy', dg.astype(np.float32))
    md_raw, ad_raw = MUS.copy(), AMB.copy(); md, ad = md_raw * dg[:, None], ad_raw * dg[:, None]
    # calibrate the bed block: integrated LUFS(VO) - LUFS(ducked bed) = BED_BELOW
    lv, lb = lufs_arr(vo), lufs_arr(md + ad); sc = lv - BED_BELOW - lb; k = 10 ** (sc / 20); md *= k; ad *= k; md_raw *= k; ad_raw *= k
    print(f'VO {lv:.1f} LUFS, ducked bed {lb:.1f} -> bed scaled {sc:+.1f} dB (VO - bed = {BED_BELOW} dB)')
    wr(f'{WORK}/p1_music.wav', md); wr(f'{WORK}/p1_ambience.wav', ad); wr(f'{WORK}/p1_music_raw.wav', md_raw)
    pre = vo + md + ad + fxb; wr(f'{WORK}/p1_pre.wav', pre)                 # no fade anywhere at the end: the cut is the ending
    m_i = lufs_arr(pre); gg = TARGET_LUFS - m_i; print('pre', round(m_i, 2), 'LUFS -> gain', round(gg, 2), 'dB')
    # master = constant gain + peak limiter; the ceiling is lowered until the AAC-ENCODED file (the one scripts/mux_ep4.sh makes) measures <= -2 dBTP
    for lim in (0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4):
        for it in range(5):
            run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/p1_pre.wav', '-af', f'volume={gg:.3f}dB,alimiter=limit={lim}:attack=3:release=40:level=0', '-t', str(END), '-c:a', 'pcm_f32le', f'{WORK}/p1_master.wav'])
            I, TP = ebu(f'{WORK}/p1_master.wav')
            if abs(TARGET_LUFS - I) < 0.05: break
            gg += TARGET_LUFS - I
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/p1_master.wav', '-t', str(END), '-c:a', 'aac', '-b:a', '192k', f'{WORK}/_enc.m4a']); I2, TP2 = ebu(f'{WORK}/_enc.m4a')
        print(f'limiter {lim}: master {I:.2f} LUFS / {TP:.2f} dBTP (wav) | encoded {I2:.2f} LUFS / {TP2:.2f} dBTP')
        if TP2 <= TARGET_TP and TP <= TARGET_TP: break
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/p1_master.wav', '-t', str(END), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s24le', OUT])
    print('foley events', len(LOG), '| beds', len(BEDS), '->', OUT)
    if STEMS: export_stems(gg)

def export_stems(g):
    import soundfile as sf; k = 10 ** (g / 20)
    for nm, src in (('vo', 'p1_vo'), ('music', 'p1_music'), ('ambience', 'p1_ambience'), ('sfx', 'p1_sfx')):
        a = rd(f'{WORK}/{src}.wav') * k; b = np.zeros((NS, 2)); m = min(NS, len(a)); b[:m] = a[:m]; sf.write(f'{HERE}/stems/ep4_p1_{nm}.flac', np.clip(b, -1, 1), SR, subtype='PCM_16')
    print('stems -> sfx4/stems (gain dB', round(g, 2), ')')
main()
