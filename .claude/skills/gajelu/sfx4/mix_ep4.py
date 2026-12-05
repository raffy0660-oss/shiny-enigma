#!/usr/bin/env python3
# v2 (3 Des): scene WhatsApp (38.96-77.6 indoors, no door / no steps), SFX per message, hook cork+map, selfie 77.6-80.2, gags; footfalls follow the distance-based walk (walkPhase) of web/_ep4_b.js.
# Ep4 Part 1 "Berburu Harta Karun" (189.2 s): VO + music bed + ambience bed + foley tied to what is on screen.
#   python3 sfx4/mix_ep4.py [--part 1|2|3] [--stems]   (cues: sfx4/cues_ep4_pN.py, beds: sfx4/beds_ep4_pN.py)  -> out/ep4_pN_audio.wav   (stereo 48 kHz, 24-bit, mastered to -14 LUFS, true peak <= -2 dBTP also AFTER the AAC encode used by mux)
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
PART = int(sys.argv[sys.argv.index('--part') + 1]) if '--part' in sys.argv else 1     # 1 = Part 1 (189.2 s), 2 = Part 2 (196.49 s), 3 = Part 3 (196.21 s)
SR = 48000
END = {1: 189.2, 2: 196.49, 3: 196.21}[PART]                                                  # video length (3 s tail after the last word); the audio ends here with a hard cut
MUSIC_END = {1: 186.3, 2: 193.5, 3: 192.25}[PART]                                            # music is cut dead right after the last word ("pipa", VO ends 186.20)
TARGET_LUFS, TARGET_TP = -14.0, -2.0
PRE_AAC_TP = -3.0                                            # margin before the AAC encode (Part 1 came back at -1.7 dBTP after AAC): the master must be <= -3 dBTP, the encoded file <= -2 dBTP
BED_BELOW = 19.0                                             # VO this many dB above the ducked bed (integrated)
DUCK_DB = 4.5                                                # bed drops this much while the VO speaks (brief: 3-6 dB)
FOLEY_LIFT = 10.0                                           # dB added to every foley level below (hits ~ 15-24 dB under the VO speech peaks, i.e. a few dB over the bed)
ROOT = '/root/gajelu'; HERE = os.path.dirname(os.path.abspath(__file__)); G = [HERE + '/gen', HERE + '/gen_wa', HERE + '/gen_p2', HERE + '/gen_p3', ROOT + '/sfx3/gen']
VO = glob.glob(ROOT + {1: '/ep4_bahan/c022893a-*.mp3', 2: '/ep4_bahan/5234fa7e-*.mp3', 3: '/ep4_bahan/8ae5a81d-*.mp3'}[PART])[0]
OUT = ROOT + f'/out/ep4_p{PART}_audio.wav'; WORK = ROOT + '/out/ep4_work'; os.makedirs(WORK, exist_ok=True); os.makedirs(HERE + '/stems', exist_ok=True)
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
        'p3_dslr': 0.04, 'wa_in_c': 0.0, 'wa_out_a': 0.03, 'shutter': 0.07, 'creak0': 0.60}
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

def _exec(f): exec(compile(open(f'{HERE}/{f}').read(), f, 'exec'), globals())
_exec(f'cues_ep4_p{PART}.py')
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
_exec(f'beds_ep4_p{PART}.py')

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
    fxb = BUF[:NS].copy(); wr(f'{WORK}/p{PART}_sfx.wav', fxb); json.dump(LOG, open(f'{WORK}/p{PART}_fx_log.json', 'w'))
    vo = np.zeros((NS, 2)); v = np.stack([VOM, VOM], 1)[:NS].astype(np.float64); vo[:len(v)] = v; wr(f'{WORK}/p{PART}_vo.wav', vo)
    dg = duck_gain(); np.save(f'{WORK}/p{PART}_duck.npy', dg.astype(np.float32))
    md_raw, ad_raw = MUS.copy(), AMB.copy(); md, ad = md_raw * dg[:, None], ad_raw * dg[:, None]
    # calibrate the bed block: integrated LUFS(VO) - LUFS(ducked bed) = BED_BELOW
    lv, lb = lufs_arr(vo), lufs_arr(md + ad); sc = lv - BED_BELOW - lb; k = 10 ** (sc / 20); md *= k; ad *= k; md_raw *= k; ad_raw *= k
    print(f'VO {lv:.1f} LUFS, ducked bed {lb:.1f} -> bed scaled {sc:+.1f} dB (VO - bed = {BED_BELOW} dB)')
    wr(f'{WORK}/p{PART}_music.wav', md); wr(f'{WORK}/p{PART}_ambience.wav', ad); wr(f'{WORK}/p{PART}_music_raw.wav', md_raw)
    pre = vo + md + ad + fxb; wr(f'{WORK}/p{PART}_pre.wav', pre)                 # no fade anywhere at the end: the cut is the ending
    m_i = lufs_arr(pre); gg = TARGET_LUFS - m_i; print('pre', round(m_i, 2), 'LUFS -> gain', round(gg, 2), 'dB')
    # master = constant gain + peak limiter; the ceiling is lowered until the AAC-ENCODED file (the one scripts/mux_ep4.sh makes) measures <= -2 dBTP
    for lim in (0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4):
        for it in range(5):
            run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/p{PART}_pre.wav', '-af', f'volume={gg:.3f}dB,alimiter=limit={lim}:attack=3:release=40:level=0', '-t', str(END), '-c:a', 'pcm_f32le', f'{WORK}/p{PART}_master.wav'])
            I, TP = ebu(f'{WORK}/p{PART}_master.wav')
            if abs(TARGET_LUFS - I) < 0.05: break
            gg += TARGET_LUFS - I
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/p{PART}_master.wav', '-t', str(END), '-c:a', 'aac', '-b:a', '192k', f'{WORK}/_enc.m4a']); I2, TP2 = ebu(f'{WORK}/_enc.m4a')
        print(f'limiter {lim}: master {I:.2f} LUFS / {TP:.2f} dBTP (wav) | encoded {I2:.2f} LUFS / {TP2:.2f} dBTP')
        if TP2 <= TARGET_TP and TP <= PRE_AAC_TP: break
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/p{PART}_master.wav', '-t', str(END), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s24le', OUT])
    print('foley events', len(LOG), '| beds', len(BEDS), '->', OUT)
    if STEMS: export_stems(gg)

def export_stems(g):
    import soundfile as sf; k = 10 ** (g / 20)
    for nm, src in (('vo', f'p{PART}_vo'), ('music', f'p{PART}_music'), ('ambience', f'p{PART}_ambience'), ('sfx', f'p{PART}_sfx')):
        a = rd(f'{WORK}/{src}.wav') * k; b = np.zeros((NS, 2)); m = min(NS, len(a)); b[:m] = a[:m]; sf.write(f'{HERE}/stems/ep4_p{PART}_{nm}.flac', np.clip(b, -1, 1), SR, subtype='PCM_16')
    print('stems -> sfx4/stems (gain dB', round(g, 2), ')')
main()
