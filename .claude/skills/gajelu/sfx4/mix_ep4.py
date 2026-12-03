#!/usr/bin/env python3
# v2 (3 Des): scene WhatsApp (38.96-77.6 indoors, no door / no steps), SFX per message, hook cork+map, selfie 77.6-80.2, gags; footfalls follow the distance-based walk (walkPhase) of web/_ep4_b.js.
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
ROOT = '/root/gajelu'; HERE = os.path.dirname(os.path.abspath(__file__)); G = [HERE + '/gen', HERE + '/gen_wa', ROOT + '/sfx3/gen']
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
        'bottle_grab': 0.57, 'bottle_table': 11.88, 'cork_pop': 0.07, 'metal_hit1': 0.89, 'pipe_hits': 0.04,
        'wa_in_c': 0.0, 'wa_out_a': 0.03, 'shutter': 0.07, 'creak0': 0.60}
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
# v2: the scene code now sets the stride phase from the DISTANCE walked (web/_ep4_b.js walkPhase/walkTab), not from time. One walk-clip cycle (2.333 s, 4 foot contacts) is spread over len = LEN0 * root scale metres
# (LEN0 = planted-foot travel of the 'walk' clip per cycle measured with the same lower-sole rule as walkTab: 0.8706 skeleton units; checked by forward kinematics of mawar_motions.glb: the hip travels 1.008 per cycle).
# The four heel strikes fall at these fractions of that distance (clip time 0.2708 / 0.7208 / 1.4375 / 1.9667 s of the clip, taken through the same table).
LEN0 = 0.8706; CF = (0.1051, 0.3076, 0.6176, 0.8483)
SCALE = {'sat': 1.75, 'adit': 1.75, 'rey': 1.75, 'budi': 1.75, 'mawar': 1.65, 'ucup': 1.38}              # loadChar scale of each character in web/_ep4_a.js
_ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
_ease = lambda lin: lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7
def walkS(surface, who, a, b, Sfn, g, pan=0.0, wfn=None, minw=0.4):
    """footfalls while the character walks in window (a, b): Sfn(t) = root distance walked (the scene's walkPhase argument, monotonic); wfn(t) = how much of the walk clip is still blended in (1 = full)."""
    tt = np.arange(a, b, 0.002); S = np.asarray([Sfn(x) for x in tt]); ln = LEN0 * SCALE[who]; n0 = int(np.floor(S[0] / ln)) - 1; n1 = int(np.ceil(S[-1] / ln)) + 1; k = 0
    for n in range(n0, n1 + 1):
        for f in CF:
            thr = (n + f) * ln
            if thr <= S[0] or thr > S[-1]: continue
            t = float(np.interp(thr, S, tt)); w = 1.0 if wfn is None else float(wfn(t))
            if w < minw: continue
            s = surface if isinstance(surface, str) else [nm for tf, nm in surface if t >= tf][-1]
            step(s, t, g + 20 * np.log10(w), pan); k += 1
    return k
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
# ===== S1 living room (0-14.04), v3 hook: Satria studies the bottle (0-2.55), sets it on the table (2.6-3.45), the right palm closes round the cork (3.45-4.0), twists and pulls it (cu 0.5*ss(4.0,5.3)),
#       the cork leaves the neck (ss(5.5,6.0), pop ~5.78 in the 0.3 s gap between two VO phrases) and lies on the table (~5.95), the scroll slides out (ss(5.95,6.9)), is put on the table (ss(7.0,7.7)) and unrolls (7.7-10.0); the camera backs away =====
fx('bottle_grab', 0.35, -26, off=0.25)                                    # bottle in hand at the start (he is turning it over)
fx('cloth_swipe0', 0.9, -33)                                              # (arm adjusts while he is puzzled: pulse 0.3-2.4)
fx('bottle_table', 3.42, -21, off=11.78, dur=0.9, fo=0.25, rate=1.0)      # bottle set on the table, contact at the end of ss(2.6,3.45)
fx('bottle_grab', 3.62, -34, off=0.25, dur=0.5, fo=0.2, pan=0.1)          # the palm comes down and closes round the cork (hand() n = down, curl 0.95 from 3.45)
fx('cork_squeak', 4.00, -22, off=0.45, dur=1.95, fo=0.25)                 # cork twisted/pulled slowly: cu = 0.5*ss(4.0,5.3), five squeaks over 1.4 s
fx('cork_pop', 5.78, -17)                                                 # cork leaves the neck: cu 0.5 -> 1.0 over ss(5.5,6.0)
fx('es_knock%d' % 3, 5.95, -33, rj=0.06)                                  # the cork settles on the table beside the bottle (setCork(1): y = 0.03 by t = 6.0)
fx('parchment', 5.98, -24, off=0.35, dur=1.2, fo=0.3)                     # scroll slides out of the neck: setScrollOut ss(5.95,6.9)
fx('paper_slide', 7.62, -26)                                              # the roll is put down on the table (mapPose: ss(7.0,7.7), touches ~7.6)
fx('parchment', 7.70, -23, off=3.0, dur=2.9, fo=0.5)                      # the map unrolls on the table: setUnroll ss(7.7,10.0)
fx('paper_slide', 10.45, -27)                                             # both hands flatten the map (10.0-10.8)
fx('creak0', 10.82, -34, off=0.45, dur=0.6, fo=0.2, pan=-0.3)             # Ucup gets up from the stool (sitOn until 10.8)
cloth(10.85, -28)                                                         # ... and walks to Satria
walkS('tile', 'ucup', 10.8, 13.9, lambda t: _ease((t - 10.8) / 3.1) * 5.957 + 0.4, -27, pan=-0.2, wfn=lambda t: 1 - max(_ss(13.6, 13.9, t), 1 - _ss(10.8, 11.05, t)))   # pathWalk(ucup, LIV.walk 5.957 m, 10.8-13.9): stride phase = distance + 0.4
cloth(15.88, -26)                                                         # Satria startles (15.86-16.5), small lean back
cloth(18.05, -32, 'cloth_rustle2', pan=0.2)                               # Ucup leans in and points at the map (17.9-19.7)
for k in range(5): knock(20.30 + 0.5712 * k, -29 if k in (0, 4) else -26) # Satria taps the map: |sin((t-20.3)*5.5)| contacts every 0.571 s (pulse 20.3-22.8)
cloth(24.75, -33); step('tile', 24.0, -27, pan=0.2); step('tile', 24.5, -27, pan=0.2)   # Satria points (24.7); Ucup's hop lands at 24.0 and 24.5 (hop 23.5-24.5)
cloth(26.65, -30); cloth(29.8, -30, pan=-0.2)                             # sweep (26.6-28.2) and "ask" (29.75) gestures
step('tile', 28.9, -27, pan=0.2); step('tile', 29.5, -27, pan=0.2)        # Ucup's second hop (28.3-29.5)
cloth(32.25, -30, pan=0.2); cloth(35.1, -34, pan=0.2); cloth(38.2, -32, pan=0.2)   # Ucup hands on hips (32.2), lets go (35.0), hand to head (38.15)
# ===== S4-S5 WhatsApp (38.96-77.6, v2): Satria sits on the stool INSIDE the house with the phone; no door, no steps, no friends on screen (they only answer in the chat). Indoor bed only. =====
cloth(40.55, -31, pan=0.1)                                                # the phone comes out of the pocket (out = ss(40.4,41.3))
fx('creak0', 41.1, -36, off=0.45, dur=0.6, fo=0.2, pan=-0.2)              # he shifts on the stool while the left hand comes up to the phone (41.0)
WA_TXT = ['Oi, temen-temen! Gue punya sesuatu. Besok ikut gue nyari harta karun. Mau nggak?', 'Pokoknya besok kumpul, jangan ada yang telat.']
def typing(a, b, text, g):                                                # drawWA4: characters n = floor(len*(u*u*(3-2u)*0.35+u*0.65)) appear in the input box; every 3rd one gets a soft tap (about 13 a second)
    L = len(text); seen = 0; ts = np.arange(a, b, 0.004)
    for t in ts:
        u = (t - a) / (b - a); n = int(np.floor(L * (u * u * (3 - 2 * u) * 0.35 + u * 0.65)))
        if n > seen:
            if n % 3 == 0 or n == L: fx('tap%d' % int(RNG.integers(3)), t, g + RNG.uniform(-3, 0), rj=0.08, pan=0.05)
            seen = n
typing(43.15, 45.2, WA_TXT[0], -26)                                       # full-frame chat 42.9-45.2: the invitation is typed
fx('wa_out_a', 45.26, -21, pan=0.0)                                       # message SENT (Satria): the green bubble pops up with the line (45.26): a soft pop
for t_in in (49.66, 54.82, 60.76, 69.34):                                 # messages RECEIVED (Reyhan, Adit, Budi, Mawar): a gentle two-note ting at the moment each bubble appears
    fx('wa_in_c', t_in, -20, dur=1.1, fo=0.5, pan=0.0)
cloth(63.9, -33, pan=-0.2); fx('creak0', 64.05, -36, off=0.45, dur=0.6, fo=0.2, pan=-0.2)   # Satria's sigh / shrug (pulse 63.6-66.0)
typing(65.1, 66.7, WA_TXT[1], -26)                                        # the reply is typed (65.1-66.7)
fx('wa_out_a', 66.78, -21, pan=0.0)                                       # message SENT (66.78)
cloth(75.8, -34, pan=-0.2)                                                # smile + small shrug at the long message (pulse 75.6-79.8)
# ===== S5c SELFIE (77.6-80.2): next morning in the yard, the six squeeze together facing the lens =====
cloth(77.75, -31, 'cloth_rustle0', pan=-0.3); cloth(77.9, -32, 'cloth_rustle1', pan=0.3); cloth(78.05, -33, 'cloth_swipe0', pan=0.0)   # bodies press together, arms round shoulders (k = ss(77.6,78.1)), Reyhan's arms go up
for t_ in (78.42, 78.94): step('grass', t_ + RNG.uniform(-0.01, 0.01), -34, pan=0.35)   # Ucup's little hops land every 0.5236 s (|sin((t-77.9)*6)|, 5 cm, strongest 78.5-79.0)
fx('shutter', 78.9, -27, pan=0.0)                                         # the photo is taken (suggested by the animator for 78.9; the scene code shows no flash)
fx('parchment', 80.25, -26, off=0.35, dur=1.1, fo=0.3)                    # S5b yard: Satria holds the opened map upright in both hands (holdMap 80.2)
cloth(81.2, -31, pan=0.3)                                                 # Reyhan's cheer clip starts (81.1-82.2), arms up
fx('parchment', 83.1, -29, off=1.5, dur=0.9, fo=0.3)                      # "lokasi pertama yang ada di peta": the map is held up and his hand points at it (pt = pulse 83.0-84.3)
# ===== S6 walk east (84.42-109.62): six characters on the road; stride phase = root distance S = 0.92*(t-84.42) + 0.12*sin(0.7 t + 9 PH) + 2 PH (walkPhase argument in web/ep4/p1_s06.js) =====
for nm, ph, pn in (('adit', 0.0, 0.3), ('rey', 0.4, 0.5), ('sat', 0.9, -0.3), ('budi', 0.2, 0.1), ('ucup', 0.65, -0.2), ('mawar', 0.1, 0.4)):
    walkS('gravel', nm, 84.42, 109.62, lambda t, ph=ph: 0.92 * (t - 84.42) + 0.12 * np.sin(t * 0.7 + ph * 9) + ph * 2.0, -34.5, pan=pn)
cloth(85.9, -30, pan=0.1); cloth(98.55, -32, pan=0.1)                     # Adit points east (85.8-88.6, 98.5)
cloth(89.0, -30, pan=0.4); cloth(92.1, -34, pan=0.1); cloth(95.5, -33, pan=0.1); cloth(99.7, -35, pan=-0.2)   # Reyhan's praise gesture, Adit leans back, Budi scratches, Satria nods
cloth(93.15, -34, 'cloth_swipe1', pan=0.3)                                # GAG 93.0-94.3: Adit pushes his glasses up (hand to the head and back)
cloth(103.45, -35, 'cloth_swipe2', pan=0.5); cloth(104.7, -36, 'cloth_rustle2', pan=0.5)   # GAG 103.2-105.2: Mawar straightens her hat while walking (hand up, hand down)
# ===== S7 the wrong house (109.62-134.24): group arrives and stops (~111.5), the owner scolds, door closes =====
for nm, ph, pn in (('sat', 0.9, -0.1), ('adit', 0.0, 0.1), ('rey', 0.4, -0.4), ('budi', 0.2, -0.6), ('mawar', 0.1, -0.7), ('ucup', 0.65, 0.4)):      # arrival: lin = (t - (T0 - 1.2 - 0.4 PH))/3.2, S = ease(lin) * hypot(4 + 1.2 PH, 0.2) + 1.5 PH, walk clip blended out over lin 0.86-1
    lin = lambda t, ph=ph: np.clip((t - (109.62 - 1.2 - ph * 0.4)) / 3.2, 0, 1)
    walkS('dirt', nm, 109.62, 109.62 - 1.2 - ph * 0.4 + 3.2, lambda t, ph=ph, lin=lin: _ease(lin(t)) * np.hypot(4.0 + ph * 1.2, 0.2) + ph * 1.5, -30, pan=pn, wfn=lambda t, lin=lin: 1 - _ss(0.86, 1.0, lin(t)))
cloth(115.25, -26, pan=0.0); cloth(115.4, -30, 'cloth_swipe1', pan=-0.3)  # everybody flinches at the owner's scolding (angry_02 115.1-117.6)
for pn in (-0.6, -0.3, 0.0, 0.3, 0.6): step('dirt', 115.83 + RNG.uniform(-0.02, 0.02), -31, pan=pn)   # their startled hop lands at 115.83 (|sin((t-115.2)*5)|)
for pn in (-0.4, 0.2): step('dirt', 116.42, -36, pan=pn)
cloth(117.85, -30, pan=-0.2); cloth(120.35, -30, pan=-0.5); cloth(122.45, -33, pan=-0.2); cloth(126.85, -33, pan=0.1); cloth(131.45, -34, pan=-0.5); cloth(133.45, -35, pan=0.1)   # Satria bows (117.8), Reyhan covers his mouth (120.3), scratch/shrug (122.4), Adit shrugs (126.8), Reyhan (131.4), Adit (133.4)
fx('door_open', 129.45, -31, rate=1.7, dur=0.95, fo=0.3)                  # the owner has gone in; the door starts swinging shut (setDoor(0.8*(1-ss(129.4,130.6))))
fx('door_close', 130.46, -20)                                             # latch / thud when the door reaches the frame
# ===== S8-S10 banyan clearing (134.24-186.2) =====
CLRP = {'sat': (-0.95, 1.0), 'ucup': (0.95, 1.0), 'adit': (-2.1, -0.1), 'rey': (2.1, -0.1), 'budi': (-0.7, -1.1), 'mawar': (3.5, 1.9)}
for nm, a0, a1, i, pn in (('sat', 136.1, 141.0, 0, -0.3), ('ucup', 136.5, 141.2, 1, 0.3), ('adit', 135.9, 140.7, 2, -0.6), ('rey', 136.3, 141.1, 3, 0.6), ('budi', 137.0, 141.7, 4, -0.1), ('mawar', 137.3, 142.1, 5, 0.7)):
    cx, cz = CLRP[nm]; dist = np.hypot(5.3 - 0.8 * cx, 4.5 - 0.5 * cz + (1.0 if nm == 'mawar' else 0.0))          # clearing(): start - target; S = ease((t - a0)/(a1 - a0)) * dist + 0.5 * index
    lin = lambda t, a0=a0, a1=a1: np.clip((t - a0) / (a1 - a0), 0, 1)
    walkS('earth', nm, a0, a1, lambda t, lin=lin, dist=dist, i=i: _ease(lin(t)) * dist + 0.5 * i, -31.5, pan=pn, wfn=lambda t, lin=lin: 1 - _ss(0.86, 1.0, lin(t)))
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
fx('es_rub1', 177.0, -31, off=0.8, dur=1.8, fo=0.4, pan=-0.1)                # GAG 176.8-179.4: Budi counts the share on his fingers (rubHands, hands rubbing)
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
amb('amb_room', 0.0, 78.8, -4.0, fi=0.5, fo=1.8)                                                    # S1-S5 inside Satria's house (the WhatsApp scene is indoors too, 38.96-77.6): room tone
amb('birds_tree', 0.0, 78.8, 1.0, fi=0.6, fo=1.8, off=3.0, lp=2800, hp=500)                           # ... and birds outside the window (low-passed: through the wall)
amb('amb_forest', 0.0, 78.8, -4.0, fi=0.6, fo=1.8, off=6.0, lp=2600)
amb('birds_tree', 77.2, 85.6, 1.0, fi=1.6, fo=1.8, off=14.0, hp=500)                                # selfie (77.6) and S5b: the yard in front of the house, next morning: open air
amb('amb_forest', 77.2, 85.6, -3.0, fi=1.6, fo=1.8, off=2.0)
amb('amb_street', 77.2, 85.6, -9.0, fi=1.6, fo=1.8, off=3.0, hp=90)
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
