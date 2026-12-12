#!/usr/bin/env python3
"""Mix EP2 'Cara Pulang': VO (BAYI dinaikkan nadanya) + SFX earshot + bed + raungan sintetis. Tulis audio2/mix.wav (stereo 48 kHz)."""
import json, subprocess, pathlib, wave, numpy as np
from scipy.signal import lfilter, resample_poly, butter, sosfilt

here = pathlib.Path(__file__).resolve().parent.parent
A = here / 'audio2'; SFX = A / 'sfx'; SFX.mkdir(parents=True, exist_ok=True)
SR = 48000; DUR = 127.4; N = int(SR * DUR)
rng = np.random.default_rng(7)

def ff(args): subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)
def load(path):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()
_c = {}
def snd(name, rev=False, rate=1.0):
    k = (name, rev, rate)
    if k in _c: return _c[k]
    f = SFX / (name.replace('/', '_') + '.wav')
    if not f.exists(): subprocess.run(['earshot', 'make', '--sound', name, '-o', str(f)], check=True, capture_output=True)
    x = load(f)
    if rev: x = x[::-1].copy()
    if rate != 1.0:   # rate<1 = lebih dalam & lebih panjang
        from fractions import Fraction
        fr = Fraction(rate).limit_denominator(100); x = resample_poly(x, fr.denominator, fr.numerator).astype(np.float32)
    _c[k] = x; return x
def db(x): return 10 ** (x / 20)
def put(buf, t, x, g=0, fi=0.0, fo=0.0, until=None, loop=False, pan=0.0):
    x = x.copy()
    if loop and until is not None:
        need = int((until - t) * SR); x = np.tile(x, int(np.ceil(need / len(x))) + 1)[:need]
    elif until is not None: x = x[:int((until - t) * SR)]
    n = len(x)
    if fi > 0: k = min(n, int(fi * SR)); x[:k] *= np.linspace(0, 1, k)
    if fo > 0: k = min(n, int(fo * SR)); x[-k:] *= np.linspace(1, 0, k)
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x)); x = x[:j - i] * db(g)
    buf[0, i:j] += x * (1 - max(0, pan)); buf[1, i:j] += x * (1 + min(0, pan))

# ---------- raungan / suara kreatur sintetis ----------
def voice(dur, f0, glide=0.0, vib=(0, 0), formants=((500, 1.0), (1400, .6)), noise=.15, drive=2.5, att=.05, rel=.3, harm=14):
    t = np.arange(int(dur * SR)) / SR
    f = f0 * (1 + glide * t / dur) * (1 + vib[0] * np.sin(2 * np.pi * vib[1] * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** .9 for k in range(1, harm + 1))
    x = x + noise * rng.standard_normal(len(t)) * 3
    y = np.zeros_like(x)
    for fc, w in formants:
        sos = butter(2, [max(60, fc * .8), min(SR / 2 - 100, fc * 1.25)], 'band', fs=SR, output='sos'); y += sosfilt(sos, x) * w
    env = np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel) * (1 - .25 * np.sin(2 * np.pi * 7 * t) ** 2)
    y = np.tanh(drive * y / (np.max(np.abs(y)) + 1e-9) * 1.2) * env
    return (y / np.max(np.abs(y)) * .9).astype(np.float32)
ROAR = voice(2.4, 62, glide=.9, vib=(.03, 6), formants=((180, 1.0), (520, .8), (1100, .35)), noise=.05, drive=3.5, att=.12, rel=.9)
ROAR2 = voice(1.5, 80, glide=-.35, vib=(.04, 9), formants=((220, 1.0), (640, .7), (1300, .3)), noise=.08, drive=3.2, att=.05, rel=.6)
SQUAWK = voice(.26, 900, glide=.9, vib=(.04, 22), formants=((1000, 1.0), (2400, .6)), noise=.12, drive=2.2, att=.01, rel=.12, harm=10)
SQUAWK2 = voice(.2, 1250, glide=-.5, vib=(.05, 28), formants=((1500, 1.0), (3000, .5)), noise=.1, drive=2.2, att=.01, rel=.1, harm=8)
SCREECH = voice(.85, 1700, glide=-.45, vib=(.06, 18), formants=((1800, 1.0), (3500, .5)), noise=.1, drive=2.0, att=.03, rel=.35, harm=10)
SNIFF = voice(.5, 130, vib=(.02, 5), formants=((300, 1.0), (900, .4)), noise=.9, drive=1.2, att=.05, rel=.2, harm=3)
GRUNT = voice(.5, 110, glide=-.3, vib=(.02, 8), formants=((250, 1.0), (700, .4)), noise=.2, drive=2.5, att=.04, rel=.2)
CHIRP = voice(.18, 2600, glide=.5, vib=(.04, 30), formants=((2800, 1.0),), noise=.02, drive=1.2, att=.01, rel=.08, harm=4)

# ---------- VO: BAYI dinaikkan nadanya ----------
LINE_B = [[58.0, 61.2], [63.2, 65.5], [67.6, 71.3], [83.55, 83.95], [94.7, 95.5], [118.1, 119.1], [123.6, 124.5]]
vo = load(here / 'ep2/vo.wav'); vo = vo / np.max(np.abs(vo)) * db(-3)
voN = np.zeros(N, np.float32); voN[:min(N, len(vo))] = vo[:N]
for a, b in LINE_B:
    a0, b0 = a - .12, b + .12; i, j = int(a0 * SR), int(b0 * SR); seg = voN[i:j].copy()
    tmp = A / 'bayi_seg.wav'; out = A / 'bayi_seg2.wav'
    with wave.open(str(tmp), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(seg, -1, 1) * 32767).astype('<i2').tobytes())
    ff(['-i', str(tmp), '-af', 'rubberband=pitch=1.55:formant=shifted:transients=crisp', str(out)])
    s2 = load(out); s2 = s2[:len(seg)] if len(s2) >= len(seg) else np.pad(s2, (0, len(seg) - len(s2)))
    fade = np.ones(len(seg), np.float32); k = int(.03 * SR); fade[:k] = np.linspace(0, 1, k); fade[-k:] = np.linspace(1, 0, k)
    voN[i:j] = seg * (1 - fade) + s2 * 1.1 * fade
vo = lfilter([1, -1], [1, -.99], voN).astype(np.float32)
VO = np.stack([vo, vo])
rms = np.sqrt(np.convolve(vo ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), 'same'))
env = np.clip(rms / .12, 0, 1); k_att, k_rel = 1 - np.exp(-1 / (.03 * SR)), 1 - np.exp(-1 / (.35 * SR))
duck = np.zeros(N, np.float32); y = 0.0; step = 48
for i in range(0, N, step):
    e = env[i]; y += (e - y) * (k_att if e > y else k_rel) * step; duck[i:i + step] = y
duck = 1 - .55 * duck
BED = np.zeros((2, N), np.float32); FX = np.zeros((2, N), np.float32)

def steps(buf, t0, t1, every, name, g, jit=.03, pan=0):
    t = t0
    while t < t1: put(buf, t + rng.uniform(-jit, jit), snd(name), g + rng.uniform(-2, 1), pan=pan); t += every
# ============ beds ============
put(BED, 0, snd('room_tone/quiet'), -26, until=14.2, loop=True)
put(BED, 0.1, snd('heartbeat/pulse'), -26, until=4.3, loop=True, fi=.4)
put(FX, 0, snd('clock/mechanical'), -22, until=2.3, loop=True)
put(BED, 4.2, snd('drone/dark'), -19, fi=1.5, until=14.3, loop=True, fo=.1)
put(BED, 9.0, snd('sparkle/magic'), -25, fi=1.2, until=14.2, loop=True, fo=.2)
put(BED, 14.5, snd('drone/dark'), -17, fi=.3, fo=1.2, until=16.6, loop=True)
put(BED, 14.5, snd('pad/air'), -24, fi=.4, fo=1.0, until=16.6, loop=True)
put(BED, 16.3, snd('wind/open'), -23, fi=1.0, until=44.2, loop=True)
put(BED, 16.3, snd('pad/warm'), -27, fi=1.0, until=24.0, fo=1.0, loop=True)
put(BED, 44.2, snd('wind/open'), -28, until=71.5, loop=True, fi=1.0)
put(BED, 71.5, snd('wind/open'), -26, until=86.5, loop=True, fi=1.0)
put(BED, 86.5, snd('wind/open'), -22, until=107.8, loop=True, fi=1.0)
put(BED, 86.5, snd('drone/dark'), -22, until=106.3, loop=True, fi=2.0)
put(BED, 107.8, snd('pad/air'), -22, until=117.9, loop=True, fi=1.0, fo=.3)
put(BED, 107.8, snd('rain/water'), -30, until=116, loop=True, fi=1.0)
put(BED, 121.0, snd('room_tone/quiet'), -26, until=DUR, loop=True, fi=.5)
put(BED, 121.0, snd('pad/warm'), -26, until=DUR, loop=True, fi=.8)
for t in (19.5, 27.3, 36.0, 47.0, 53.5, 56.5, 62.0, 66.0, 75.5, 100.0):   # satwa jauh
    put(BED, t, CHIRP, -26 + rng.uniform(-2, 0), pan=rng.uniform(-.7, .7)); put(BED, t + .21, CHIRP, -28, pan=rng.uniform(-.7, .7))
for t in (21.5, 33.0, 52.0, 60.5, 79.0): put(BED, t, snd('frog/croak'), -31, pan=rng.uniform(-.6, .6))
# ============ cue ============
put(FX, 2.3, snd('rise/air'), -20, until=4.3, fo=.1)
put(FX, 4.3, snd('swipe/hand'), -14); put(FX, 4.35, snd('cloth/rustle'), -18)
put(FX, 6.9, snd('sparkle/burst'), -9); put(FX, 7.4, snd('sparkle/burst'), -13)
put(FX, 9.1, snd('power_up/rise'), -11, until=14.2, fo=.1)
put(FX, 13.2, snd('rise/air'), -9, until=14.15, fo=.05)
put(FX, 14.15, snd('impact/suck'), -5); put(FX, 14.45, snd('boom/wide'), -9)
put(FX, 16.3, snd('rise/reverse'), -12); put(FX, 18.3, snd('sparkle/magic'), -14)
put(FX, 19.9, snd('water/drop'), -8)       # tetes 1
put(FX, 20.5, snd('water/drop'), -9); put(FX, 21.1, snd('water/drop'), -10)
t = 24.4; b = 1.4
while t < 29.3: put(FX, t, snd('tick/glass'), -15); put(FX, t, snd('pop/soft'), -20); t += b; b = max(.45, b * .86)
steps(FX, 25.2, 29.2, .52, 'step/leaves', -17, .04)
# --- Brachiosaurus
put(FX, 29.4, snd('rumble/quake'), -22, until=34.3, fo=.6, loop=True, fi=.3)
for ts in (31.8, 32.7, 33.6):
    put(FX, ts - .35, snd('whoosh/low'), -14); put(FX, ts, snd('boom/heavy', rate=.8), -3); put(FX, ts, snd('hit/drop', rate=.6), -6); put(FX, ts + .05, snd('rumble/quake'), -18, until=ts + 1.0, fo=.5)
for ts in (34.5, 35.6, 36.8, 37.9): put(FX, ts, snd('boom/deep', rate=.7), -6); put(FX, ts + .08, snd('hit/drop', rate=.7), -10)
steps(FX, 34.4, 37.3, .3, 'step/grass', -15, .03)
# --- Pteranodon
put(FX, 39.3, SCREECH, -9, pan=-.3); put(FX, 40.6, SCREECH, -8, pan=.2)
put(FX, 39.6, snd('whoosh/airy'), -12); put(FX, 40.9, snd('whoosh/pass'), -9)
steps(FX, 39.4, 41.8, .42, 'wings/flap', -22, .05)
put(FX, 41.8, snd('wings/flap'), -14, until=44.0, loop=True)
put(FX, 43.3, snd('whoosh/pass'), -14)
# --- danau
put(FX, 45.3, snd('whoosh/deep'), -14); put(FX, 45.35, snd('splash/big'), -2); put(FX, 45.4, snd('bubble/rise'), -12); put(FX, 45.9, snd('water/plop'), -14)
put(FX, 47.6, snd('splash/small'), -14)
steps(FX, 49.6, 51.8, .5, 'step/puddle', -15, .05); put(FX, 51.6, SNIFF, -14); put(FX, 52.15, SNIFF, -15)
put(FX, 55.2, snd('splash/small'), -24)
put(FX, 58.0, snd('pop/soft'), -22)
# --- raptor
put(FX, 71.9, snd('rise/breath'), -22, until=75.0, fo=.3)
for tt, g in ((72.6, -10), (73.6, -11), (74.6, -9)): put(FX, tt, SQUAWK2 if g % 2 else SQUAWK, g, pan=rng.uniform(-.6, .6))
steps(FX, 72.3, 75.8, .5, 'step/leaves', -19, .08)
put(FX, 76.45, snd('whoosh/fast'), -7); put(FX, 76.5, snd('leather/grab'), -6); put(FX, 76.6, SQUAWK, -6); put(FX, 76.75, SQUAWK2, -7, pan=.4); put(FX, 76.9, SQUAWK, -8, pan=-.5)
steps(FX, 77.1, 80.3, .22, 'step/leaves', -17, .03, pan=.3)
steps(FX, 80.4, 83.0, .2, 'step/grass', -16, .02, pan=.2); put(FX, 82.3, GRUNT, -10)
put(FX, 82.9, snd('whoosh/fast'), -9); put(FX, 83.0, snd('hit/crit'), -2); put(FX, 83.05, snd('boom/short'), -6)
put(FX, 83.15, SQUAWK, -8, pan=.5); put(FX, 83.2, SQUAWK2, -8, pan=-.4); put(FX, 83.3, SQUAWK, -9)
put(FX, 83.7, snd('success/triad'), -15)
put(FX, 85.0, snd('tick/glass'), -14)
# --- lembah T. rex
put(FX, 87.4, ROAR2, -12, pan=0); put(FX, 88.8, snd('boom/deep', rate=.7), -9)
for tt in (92.5, 93.4, 102.5, 103.3): put(FX, tt, snd('boom/deep', rate=.6), -4); put(FX, tt, snd('rumble/quake'), -17, until=tt + 1.1, fo=.6)
for tt in (97.4, 98.9, 100.0): put(FX, tt, snd('rise/breath', rate=.6), -10); put(FX, tt + .2, snd('whoosh/low'), -16)
t = 100.6; b = 1.2
while t < 105.5: put(FX, t, snd('tick/glass'), -13); put(FX, t, snd('pop/soft'), -18); t += b; b = max(.22, b * .8)
put(FX, 102.1, GRUNT, -12); put(FX, 104.3, snd('rise/breath', rate=.6), -10)
put(FX, 105.6, snd('rise/air'), -12, until=106.4, fo=.05)
put(FX, 106.4, ROAR, -3); put(FX, 106.4, snd('impact/deep'), -7)
t = 106.5
while t < 107.8: put(FX, t, snd('boom/deep', rate=.65), -3); put(FX, t + .22, snd('step/grass'), -14); t += .43
steps(FX, 106.4, 107.8, .22, 'step/gravel', -14, .02)
# --- kolam / portal
for k, tt in enumerate((108.0, 109.6, 111.3, 112.5)): put(FX, tt, snd('water/drop'), -17)
put(FX, 109.5, snd('clock/mechanical', rev=True), -18, until=113.2, loop=True, fi=.5)
put(FX, 109.5, snd('pad/glass'), -25, until=114, loop=True, fi=1.0)
put(FX, 113.2, snd('rise/reverse'), -16)
put(FX, 115.3, snd('water/plop'), -12)
put(FX, 116.15, snd('water/drop'), -4); put(FX, 116.15, snd('sparkle/burst'), -9); put(FX, 116.2, snd('bubble/rise'), -14)
put(FX, 116.2, snd('rise/air'), -12, until=117.9, fo=.05)
put(FX, 117.7, snd('impact/deep'), -2); put(FX, 117.7, snd('boom/wide'), -6)
put(FX, 117.95, snd('splash/big'), -3); put(FX, 118.05, snd('magic/cast'), -4); put(FX, 118.1, snd('power_up/synth'), -8)
put(FX, 118.5, snd('splash/small'), -6)
put(FX, 119.4, snd('swell/air'), -14); put(FX, 119.4, snd('pad/strings'), -18, fi=.4, fo=1.2, until=121.5)
# --- kembali ke lab
put(FX, 121.2, snd('person/fall', rate=1.0), -8); put(FX, 121.55, snd('land/wood'), -4); put(FX, 121.6, snd('boom/short'), -8)
put(FX, 121.9, snd('clock/mechanical'), -22, until=124.5, loop=True)
put(FX, 122.3, snd('cloth/rustle'), -17)
for tt in (123.7, 123.95, 124.2, 124.4): put(FX, tt, snd('paper/rip'), -17 if tt > 123.7 else -14, until=tt + .4, fo=.1)
steps(FX, 124.1, 124.6, .16, 'pop/mouth', -22, .02)
put(FX, 124.7, snd('toggle/up'), -12); put(FX, 124.9, snd('step/floorboard'), -14)
put(FX, 125.9, snd('sting/soft'), -9); put(FX, 126.0, snd('clock/ticktock'), -18, until=127.0, loop=True)
put(FX, 126.85, snd('boom/wide'), -7); put(FX, 126.85, snd('pad/warm'), -17, fo=.5)
mix = BED * duck + FX + VO
mix = np.tanh(mix * .9) / np.tanh(.9)
print('peak', np.max(np.abs(mix)))
raw = A / 'mix_raw.wav'
with wave.open(str(raw), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix.T, -1, 1) * 32767).astype('<i2').tobytes())
ff(['-i', str(raw), '-af', 'loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', str(A / 'mix.wav')]); print('mix.wav ok')
