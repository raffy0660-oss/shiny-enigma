#!/usr/bin/env python3
# Ep3 "Bakso Tergantung": VO + music/ambience beds + foley. No sound while a character speaks (no gibberish, no mumbling voices): only action SFX and ambience.
#   python3 mix_ep3.py            -> /root/gajelu/out/ep3_mix.m4a      (VO + beds + foley, mastered to -14 LUFS, true peak <= -2 dBTP)
#   python3 mix_ep3.py --stems    -> /root/gajelu/out/stems/*.wav       (sample-aligned stems that sum back to the master: gain = -14 - input_i)
#   Work files (intermediate, float32): /root/gajelu/out/ep3_work/{vo,music,ambience,sfx}.wav + fx_log.json (read by measure_ep3.py)
# Cue times = video seconds (same clock as web/ep3/*.js). Every cue below was checked against the scene code (frame of the action), see docs/CATATAN_PERBAIKAN.md.
# Levels: foley is set in dB relative to the VO speech level (VO_REF = p90 of the VO's 100 ms RMS) and the "hit" of each asset (max 50 ms RMS) is normalised first,
#   so a number like -22 means the same thing for every asset (old mix used raw asset levels: beds and steps were 30-50 dB under the VO, i.e. inaudible).
# Beds (music + ambience) are mixed at relative levels, ducked a little by the VO (ratio 3, 3-6 dB, slow release: no pumping) and then scaled as ONE block so that
#   VO is BED_BELOW dB above the ducked bed (Kacaurus reference: 18.5 dB; brief analis 1 Des).
# Ending: the music is cut dead at 92.4 s, room tone carries on, and the whole mix is cut at 96.5 s with no fade and no extra sound.
import os, subprocess, json, sys
import numpy as np
from scipy.signal import find_peaks
STEMS = '--stems' in sys.argv
SR = 48000
VIDEO_LEN = 2319 / 24                                      # video duration (2319 frames at 24 fps); stems are padded to exactly this
END = 96.5                                                 # hard cut (the picture goes black at 96.5)
TARGET_LUFS, TARGET_TP = -14.0, -2.0                       # all 34 reference videos sit at -14 LUFS / -2 dBTP
BED_BELOW = 19.0                                           # VO this many dB above the (ducked) bed, integrated
HERE = os.path.dirname(os.path.abspath(__file__)); G = HERE + '/gen'; VO = '/root/gajelu/audio3/vo_ep3.mp3'
OUT = '/root/gajelu/out/ep3_mix.m4a'; WORK = '/root/gajelu/out/ep3_work'; os.makedirs(WORK, exist_ok=True)
FOLEY_LIFT = 6.0                                          # dB added to every foley level below (first pass was 27 dB under the VO = hardly audible)
DUCK = 'sidechaincompress=threshold=0.28:ratio=3:attack=60:release=900:makeup=1'     # ~3-6 dB under the VO, slow (no pumping)

def asset(n):
    for e in ('.wav', '.mp3'):
        if os.path.exists(f'{G}/{n}{e}'): return f'{G}/{n}{e}'
    raise SystemExit('missing asset ' + n)
_C = {}
def ST(n):                                                  # stereo float32 @48k
    if n not in _C:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', asset(n), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True)
        _C[n] = np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).copy()
    return _C[n]
def db(x): return 20 * np.log10(max(float(x), 1e-9))
def hit50(x):                                               # loudest 50 ms RMS (dB) of a stereo/mono array
    m = x.mean(1) if x.ndim == 2 else x; w = 2400
    if len(m) < w: return db(np.sqrt((m ** 2).mean() + 1e-12))
    c = np.cumsum(np.concatenate([[0], m.astype(np.float64) ** 2])); return db(np.sqrt(((c[w:] - c[:-w]) / w).max()))
def rms_db(x): return db(np.sqrt((x.astype(np.float64) ** 2).mean() + 1e-12))
# VO speech reference level
_r = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True); VOM = np.frombuffer(_r.stdout, dtype=np.float32)
_f = VOM[:len(VOM) // 4800 * 4800].reshape(-1, 4800); VO_FR = 20 * np.log10(np.sqrt((_f ** 2).mean(1)) + 1e-9); VO_REF = float(np.percentile(VO_FR, 90))
WORDS = json.load(open('/root/gajelu/web/audio3/ep3_words.json'))

# ---------------------------------------------------------------- foley (numpy) ----------------------------------------------------------------
ANCH = {'sip': 0.40, 'cup_pick': 0.10, 'pocket': 0.10, 'scratch': 0.03, 'paper': 0.05, 'paper_open': 0.03, 'cloth': 0.12, 'bubble_pop': 0.03, 'comic_pull': 0.0, 'gate_open': 0.0, 'door_open': 0.0,
        'cloth_rustle0': 0.15, 'cloth_rustle1': 0.12, 'cloth_rustle2': 0.08, 'cloth_swipe0': 0.17, 'cloth_swipe1': 0.14, 'cloth_swipe2': 0.17, 'paper_slide': 0.24, 'paper_slide1': 0.24,
        'cup_set0': 0.0, 'cup_set1': 0.0, 'cup_set2': 0.01, 'cup_saucer_real': 0.08, 'teacup_clank_real': 0.0, 'unlock': 0.0, 'msg_send': 0.02, 'msg_recv': 0.02}   # seconds into the file where the visible contact is
RNG = np.random.default_rng(3)
BUF = np.zeros((int(END * SR) + SR, 2), np.float64); LOG = []
def place(x, t, g, anchor=0.0, rate=1.0, fo=0.04, pan=0.0, name='?', jit=True):
    """x: stereo array; hit normalised to VO_REF + g (dB); the sample `anchor` seconds into x lands on video time t."""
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
def cloth(t, g, kind=None):                                                       # arm / shoulder / sleeve movement: a different take each time
    n = kind or CLOTH[int(RNG.integers(len(CLOTH)))]; fx(n, t, g, dur=0.8, fo=0.2)
TAPS = ['tap_g0', 'tap_g1', 'tap_g2', 'tap_g3']; _ti = [0]
def tap(t, g):
    fx(TAPS[_ti[0] % 4], t, g, rate=1.0, rj=0.06); _ti[0] += 1

# footsteps: single steps sliced out of the generated walk loops, placed on the foot contacts of the real 'walk' clip
def slices(name, iso_db, pre=0.03, post=0.30):
    x = ST(name); m = x.mean(1); w = int(0.006 * SR); e = np.sqrt(np.convolve(m * m, np.ones(w) / w, 'same') + 1e-12)
    pk, _ = find_peaks(e, height=e.max() * 0.18, distance=int(0.22 * SR)); out = []
    for i in pk:
        a = max(0, i - int(0.13 * SR)); b = i - int(0.02 * SR)
        iso = db(e[a:b].max() / e[i]) if b > a + 10 else -99
        if iso <= iso_db: s = max(0, i - int(pre * SR)); out.append((x[s:i + int(post * SR)].copy(), (i - s) / SR))
    return out
POOL = {'road': slices('fs_road', -5), 'fast': slices('fs_fast', 0), 'tile': slices('fs_tile', -5), 'grass': slices('fs_grass', -10), 'hall': slices('fs_hall', 0)}
CONT = json.load(open(HERE + '/walk_contacts.json')); CD = CONT['duration']; CT = sorted(c['t'] for c in CONT['contacts'])
def step(surface, t, g, pan=0.0):
    sl, an = POOL[surface][int(RNG.integers(len(POOL[surface])))]; place(sl, t, g, anchor=an, rate=1 + RNG.uniform(-0.05, 0.05), fo=0.08, pan=pan, name='step_' + surface)
def walk(surface, tref, rate, off, a, b, g, pan=0.0, who=0):
    """footfalls of one character: clip time = (t - tref) * rate + off (the scene code's formula), window (a, b) = while it is moving.
    surface: name or [(t_from, name), ...]"""
    k0 = int(np.floor((a - tref) * rate + off) // CD) - 1
    for k in range(k0, k0 + int(((b - a) * rate) // CD) + 4):
        for tc in CT:
            t = tref + (tc + k * CD - off) / rate
            if t < max(a, 0.0) or t >= b: continue
            s = surface if isinstance(surface, str) else [nm for tf, nm in surface if t >= tf][-1]
            step(s, t, g, pan)

# ---------------------------------------------------------------- the cue list (video seconds) ----------------------------------------------------------------
# ===== scene 01 (0-14.1): Satria on the stool, Adit comes in through the gate, coffee, "ngebakso", Adit sits =====
cloth(0.22, -28); cloth(1.40, -32)                                          # Satria raises / lowers his hand to wave Adit over (web/ep3/s01.js satriaAt: pulse 0.2-1.5)
walk('road', -1.0, 1.2, 0.3, 0.0, 1.6, -24, pan=0.15)                        # Adit walking along Gang Mawar (walkTo -1.0..1.6, rate 1.2)
step('road', 1.78, -28, pan=0.1)                                           # Adit stops and pivots toward Satria (1.6-2.0)
# (gerbang rumah Satria dihapus dari video, 1 Des: tidak ada suara gerbang di 2,0 s)
# fx('gate_open', 2.0, -21, dur=1.0, fo=0.25)                                 # HERO.satria.setGate(ss(2.0, 2.7))
walk([(2.5, 'road'), (3.6, 'tile')], 2.5, 1.15, 0.3, 2.5, 4.7, -24, pan=0.1)   # pathWalk toGate 2.5-4.7: road, through the gate, onto the porch
fx('cup_pick', 4.05, -18)                                                  # Satria lifts the cup from the table (pick = ss(4.0, 4.4))
cloth(4.75, -30)                                                           # cup offered to Adit (4.7-5.25), nothing sliding on a table any more
cloth(5.50, -27)                                                           # Adit lunges for the cup (5.3-5.95)
fx('comic_pull', 6.0, -19, dur=1.0, fo=0.3); cloth(6.05, -27)               # cup snatched back (6.02-6.22) + storyboard "subtle comedic accent"
fx('sip', 7.45, -22); cloth(7.05, -32)                                      # cup reaches his mouth at 7.4
cloth(7.38, -26, 'cloth_rustle1')                                           # Adit puts his hands on his hips (7.3-7.7)
fx('sip', 8.22, -26, rate=0.94)                                             # second sip while the cup is still up (until 8.3)
cloth(9.0, -30, 'cloth_rustle0')                                            # Adit's hands leave his hips (8.9-9.2)
fx('cup_saucer_real', 9.0, -19); fx('cup_set1', 9.0, -23)                   # cup is back on the little table at the cut to 9.0
fx('bubble_pop', 10.55, -19)                                               # thought bubble with the bowl (outBack 10.55)
cloth(11.25, -28); cloth(12.62, -30)                                        # Satria's open-hand gesture "ajak temen-temen" (pulse 11.25-12.7)
fx('bubble_pop', 12.75, -26, rate=1.3)                                      # bubble closes (12.6-12.85)
for t in (13.02, 13.20, 13.38): step('tile', t, -28)                          # Adit's three small steps to the chair (12.9-13.5)
fx('sit_chair', 13.6, -20, off=1.1, dur=1.3, fo=0.4)                        # Adit sits in the red chair (sitOn k 13.0-13.7): cushion + thump on contact
# ===== scene 02 (14.1-30.55): phone out, WhatsApp =====
fx('pocket', 14.5, -22)                                                    # Satria pulls the phone out of his pocket (out = ss(14.45, 15.2))
cloth(15.3, -30, 'cloth_rustle2'); fx('cup_pick', 15.3, -27, rate=1.1); fx('sip', 15.56, -27, rate=1.05)   # Adit sips his coffee (pulse 15.3-16.6), visible until 15.7
tap(15.88, -29); fx('unlock', 16.2, -25); tap(16.58, -29); tap(17.28, -29) # thumb contacts (sin(9t) minima) and the home screen turning into WhatsApp (16.2)
fx('cloth_swipe2', 17.5, -33, rate=1.1)                                     # soft screen swipe when the phone turns into the full-screen chat (replaces the old 'whoosh' at 17.45)
tap(17.95, -22); tap(18.15, -22); tap(22.0, -22); tap(28.3, -22)           # WA_TAPS: text field, send, send, send (the ripple on screen)
for t in (18.40, 22.25, 28.55): fx('msg_send', t, -23, dur=0.3, fo=0.08)    # Satria's messages appear (WA_MSGS mine)
for t in (20.38, 21.48, 24.52): fx('msg_recv', t, -23, dur=1.0, fo=0.4)     # incoming messages + the notification banner (20.38)
# ===== scene 03 (30.55-52.5): meeting on the road, Pak RT =====
for who, pn in enumerate((-0.3, -0.1, 0.1, 0.3)): walk('road', 30.6, 1.15, 0.3 + who, 30.6, 33.6, -27, pan=pn)     # crowd4: the four gather from different sides
cloth(36.15, -24); cloth(36.95, -24)                                        # Satria and Budi shrug up (pulse 36.2 / 37.0, 0.12 s attack)
cloth(37.5, -30); cloth(38.25, -30)                                         # ... and let go (37.48 / 38.18)
walk('road', 0.0, 0.9, 0.0, 38.6, 39.5, -24, pan=-0.1)                       # Satria steps over to Pak RT (stepK 38.6-39.5, clip time = 0.9 t)
cloth(39.2, -30)                                                           # Pak RT folds his arms (armsCrossed at 39.2)
for t, r in ((45.45, 1.0), (46.45, 0.93)): fx('scratch', t, -26, rate=r, dur=1.0, fo=0.25)     # Adit scratches his head (scratchHead 45.4-47.6, 2 Hz)
fx('scratch', 47.0, -28, rate=1.07, dur=0.6, fo=0.2)
for who, pn in enumerate((-0.3, -0.1, 0.1, 0.3)): walk('road', 47.9, 1.2, float(who), 48.15, 52.25, -27, pan=pn)  # the four walk east (go(): 47.9-52.5, ss-eased start/stop)
# ===== scene 04 (52.5-67.3): the bakso cart =====
for who, pn in enumerate((-0.3, -0.1, 0.1, 0.3)): walk('fast', 52.5, 1.7, 0.3 + who, 52.5, 54.45, -26, pan=pn)  # they hurry to the cart (walkIn 52.5-54.45, rate 1.7)
cloth(52.85, -28); cloth(54.25, -32)                                        # Satria points at the cart (52.8-54.3)
k = 88
while 0.6283 * k < 62.0:                                                    # Mas wipes the counter: left hand z = 13.35 + 0.08 sin(5t), one stroke per half cycle (peak speed at 0.6283 k), stops at 62.0
    t = 0.6283 * k; k += 1
    if t < 54.6: continue
    fx(['cloth_swipe0', 'cloth_swipe1', 'cloth_swipe2'][k % 3], t, -28 if t < 57.9 else -33, rate=0.95 + 0.1 * (k % 2), fo=0.15)
fx('paper', 62.05, -23, dur=1.0, fo=0.3)                                   # Mas holds the note out (give = ss(62.0, 62.9))
fx('paper_open', 63.1, -24, rate=1.2, dur=0.6, fo=0.2)                      # Satria takes it (rc = ss(62.5, 63.2))
fx('paper_open', 64.45, -21)                                               # he lifts it to read (rd = ss(64.4, 65.0))
fx('paper_slide1', 65.85, -24)                                             # address card slides onto the screen (65.7-66.05), replaces 'card_whoosh'
# ===== scene 05 (67.3-87.86): Pak Amba's house =====
def cross(who, frac):                                                       # time at which a character reaches the end of the first leg of its arr() path (ease: 0.3 smooth + 0.7 linear)
    lo, hi = 0.0, 1.0
    for _ in range(40):
        m = (lo + hi) / 2; u = 0.3 * m * m * (3 - 2 * m) + 0.7 * m
        if u < frac: lo = m
        else: hi = m
    return 67.4 + lo * 3.3
for who, fr, pn in ((0, 0.437, -0.3), (1, 0.598, -0.1), (2, 0.60, 0.1), (3, 0.66, 0.3)): walk([(67.4, 'road'), (cross(who, fr), 'grass')], 67.4, 1.05, 0.3 + who, 67.4, 70.7, -27, pan=pn)
cloth(74.95, -28)                                                          # Reyhan's arms come up (reyAct 74.9-77.3)
fx('door_open', 82.0, -22, dur=1.3, fo=0.3)                                 # AMBA.setDoor(ss(82.0, 83.0))
fx('gate_open', 83.0, -24, dur=1.1, fo=0.3)                                 # AMBA.setGate(ss(83.0, 84.0))
for who, t0, pn in ((1, 82.9, -0.3), (0, 83.2, -0.1), (2, 83.5, 0.1), (3, 83.4, 0.3)): walk([(t0, 'grass'), (85.2, 'tile')], t0, 0.95, 0.3 + who, t0, 87.7, -27, pan=pn)
# ===== scene 06 (87.86-96.5): the hall. Nothing after the music is cut at 92.4: no stings, no drone, no cloth. =====
for who, pn in enumerate((-0.3, -0.1, 0.1, 0.3)): walk('hall', 87.95, 0.85, 0.3 + who * 0.4, 87.95, 91.85, -25, pan=pn)

# ---------------------------------------------------------------- beds (ffmpeg) ----------------------------------------------------------------
# (bus, asset, t0, t1, relative level dB (music = 0 ref), fade-in, fade-out, rate, src-offset)
BEDS = []
def bed(bus, name, t0, t1, g, fi=0.8, fo=0.8, rate=1.0, off=0.0): BEDS.append((bus, name, t0, t1, g, fi, fo, rate, off))
# music (storyboard: light -> light comedy -> more active for WhatsApp -> comedy -> slightly odd at the cart -> mysterious -> dead stop at the reveal). Overlaps = crossfades, so there is never a gap.
bed('music', 'mus_light', 0.0, 3.6, 0, 0.4, 1.2)
bed('music', 'mus_comedy', 3.0, 14.6, 0, 1.2, 1.0, off=2.0)
bed('music', 'mus_active', 14.0, 31.0, 0, 1.0, 1.0)
bed('music', 'mus_comedy', 30.4, 53.0, 0, 1.0, 1.2, off=6.0)
bed('music', 'mus_comedy', 52.4, 68.0, 0, 1.2, 1.5, rate=0.93, off=3.0)                  # same tune, a little flat = "mulai janggal"
# the generated mystery loop has a near-silent hole at 14-16 s (-71 dB): bed A plays its first 12.8 s, bed B starts at 16.5 s of the loop so the loudest swell (8-10 s of the loop) lands at 91.7-92.4, then cut dead after "terdiam" (VO ends 92.40)
bed('music', 'mus_mystery', 67.2, 80.0, 0, 4.0, 1.8)
bed('music', 'mus_mystery', 78.2, 92.4, -1, 1.8, 0.06, off=16.5)
# ambience (always something under the picture; the old mix had 8 total-silence holes)
bed('amb', 'amb_kampung', 0.0, 31.5, -5, 0.6, 1.5)
bed('amb', 'amb_street', 30.5, 68.0, -5, 1.5, 1.5)
bed('amb', 'amb_crowd', 67.0, 88.4, -8, 3.0, 1.0)
bed('amb', 'amb_street', 67.0, 88.4, -11, 3.0, 1.0, off=5.0)                              # a little wind under the crowd
bed('amb', 'amb_room', 87.4, END, -4, 1.0, 0.0)                                          # room tone carries the last seconds after the music stops
bed('amb', 'clock', 91.5, END, -12, 0.6, 0.0)
bed('amb', 'simmer', 53.8, 64.8, -9, 1.0, 1.2)                                           # the pot at the cart
MUSIC_DIP = "volume='1-0.55*clip((t-5.95)/0.08,0,1)*(1-clip((t-6.75)/0.35,0,1))':eval=frame"   # "jeda komedi" after Adit fails to get the coffee (5.95-6.9)

def run(cmd): subprocess.run(cmd, check=True)
def render_beds():
    for bus in ('music', 'amb'):
        ins = []; fc = []; labs = []; n = 0
        for (b, name, t0, t1, g, fi, fo, rate, off) in BEDS:
            if b != bus: continue
            x = ST(name); gain = g - rms_db(x) + VO_REF              # relative level, referenced to the VO so numbers stay in a sane range before calibration
            dur = min(t1, END) - t0
            ins += ['-stream_loop', '-1', '-i', asset(name)]
            ch = f'[{n}:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo'
            if rate != 1.0: ch += f',asetrate={int(SR * rate)},aresample={SR}'
            if off > 0: ch += f',atrim=start={off:.3f},asetpts=PTS-STARTPTS'
            ch += f',atrim=end={dur:.3f},asetpts=PTS-STARTPTS'
            if fi > 0: ch += f',afade=t=in:st=0:d={fi}'
            if fo > 0: ch += f',afade=t=out:st={max(0, dur - fo):.3f}:d={fo}'
            ch += f',volume={gain:.2f}dB,adelay={int(t0 * 1000)}|{int(t0 * 1000)}[x{n}]'
            fc.append(ch); labs.append(f'[x{n}]'); n += 1
        fc.append(''.join(labs) + f'amix=inputs={n}:normalize=0:duration=longest,atrim=0:{END}' + (',' + MUSIC_DIP if bus == 'music' else '') + '[o]')
        run(['ffmpeg', '-y', '-loglevel', 'error'] + ins + ['-filter_complex', ';'.join(fc), '-map', '[o]', '-t', str(END), '-ar', str(SR), '-c:a', 'pcm_f32le', f'{WORK}/{bus}_raw.wav'])
def lufs(path, extra=''):
    r = subprocess.run(['ffmpeg', '-i', path, '-af', extra + 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return json.loads(r[r.rfind('{'):r.rfind('}') + 1])
def ebu(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    return float(t.split('I:')[1].split()[0]), float(t.split('Peak:')[1].split()[0])
def rd(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)
def wr(path, a):
    import soundfile as sf; sf.write(path, a.astype(np.float32), SR, subtype='FLOAT')

def main():
    # 1) foley bus
    n = int(END * SR); fxb = BUF[:n].copy(); wr(f'{WORK}/sfx.wav', fxb); json.dump(LOG, open(f'{WORK}/fx_log.json', 'w'))
    # 2) VO (stereo, trimmed) and beds, ducked by the VO
    vo = np.zeros((n, 2)); v = np.stack([VOM, VOM], 1)[:n].astype(np.float64); vo[:len(v)] = v; wr(f'{WORK}/vo.wav', vo)
    render_beds()
    for bus in ('music', 'amb'):
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/{bus}_raw.wav', '-i', f'{WORK}/vo.wav', '-filter_complex', f'[0][1]{DUCK}[o]', '-map', '[o]', '-ar', str(SR), '-c:a', 'pcm_f32le', f'{WORK}/{bus}_duck.wav'])
    def fit(a): b = np.zeros((n, 2)); b[:min(n, len(a))] = a[:n]; return b
    md, ad = fit(rd(f'{WORK}/music_duck.wav')), fit(rd(f'{WORK}/amb_duck.wav'))
    # 3) calibrate the bed block: integrated LUFS(VO) - LUFS(ducked bed) = BED_BELOW
    wr(f'{WORK}/_bed.wav', md + ad); lv, lb = float(lufs(f'{WORK}/vo.wav')['input_i']), float(lufs(f'{WORK}/_bed.wav')['input_i'])
    sc = lv - BED_BELOW - lb; k = 10 ** (sc / 20); md *= k; ad *= k; print(f'VO {lv:.1f} LUFS, ducked bed {lb:.1f} -> bed scaled {sc:+.1f} dB (VO - bed = {BED_BELOW} dB)')
    wr(f'{WORK}/music.wav', md); wr(f'{WORK}/ambience.wav', ad)
    pre = vo + md + ad + fxb; wr(f'{WORK}/pre.wav', pre)                       # no fade at the end: the cut is the ending
    # 4) master: constant gain to -14 LUFS + a peak limiter. The TTS VO has very hot peaks (+3 dBFS decoded) and AAC adds ~2.3 dB of true-peak overshoot, so the limiter ceiling
    #    is lowered until the ENCODED file measures <= -2 dBTP (a plain loudnorm pass came out at -1.3 dBTP).
    m = lufs(f'{WORK}/pre.wav'); gg = TARGET_LUFS - float(m['input_i']); print('pre', m['input_i'], 'LUFS, true peak', m['input_tp'], '-> gain', round(gg, 2), 'dB')
    for lim in (0.7, 0.65, 0.6, 0.55, 0.5, 0.45):
        for it in range(2):
            run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/pre.wav', '-af', f'volume={gg:.3f}dB,alimiter=limit={lim}:attack=3:release=40:level=0', '-t', str(END), '-c:a', 'pcm_f32le', f'{WORK}/master.wav'])
            I, TP = ebu(f'{WORK}/master.wav'); gg += TARGET_LUFS - I
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/master.wav', '-t', str(END), '-c:a', 'aac', '-b:a', '192k', OUT]); I2, TP2 = ebu(OUT)
        print(f'limiter {lim}: master {I2} LUFS, encoded true peak {TP2} dBTP'); 
        if TP2 <= TARGET_TP: break
    if STEMS: return export_stems(gg)
    print('foley events', len(LOG), '| beds', len(BEDS), '->', OUT)

def export_stems(g):
    """Separate stems, sample-aligned (48 kHz stereo 16-bit WAV, all exactly VIDEO_LEN long); one common gain g (the master's loudnorm gain) so vo_sfx + musik + ambience sums back to the -14 LUFS master."""
    d = '/root/gajelu/out/stems'; os.makedirs(d, exist_ok=True); k = 10 ** (g / 20); L = int(round(VIDEO_LEN * SR)); import soundfile as sf
    def out(name, a):
        a = a * k; b = np.zeros((L, 2)); m = min(L, len(a)); b[:m] = a[:m]; sf.write(f'{d}/{name}.wav', b, SR, subtype='PCM_16')
    r = lambda p: rd(f'{WORK}/{p}.wav')
    out('ep3_1_VO_SFX', r('vo') + r('sfx')); out('ep3_2_MUSIK', r('music')); out('ep3_3_AMBIENCE', r('ambience')); out('ep3_x_VO_saja', r('vo')); out('ep3_x_SFX_saja', r('sfx'))
    print('stems ->', d, 'gain dB', round(g, 2))
main()
