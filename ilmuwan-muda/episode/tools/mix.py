#!/usr/bin/env python3
"""Mix EP1 audio: VO + SFX (Earshot) + bed. Writes audio/mix.wav (stereo 48 kHz).
Waktu cue diambil dari words.json supaya sinkron dengan kata."""
import json, subprocess, pathlib, re, numpy as np
from scipy.signal import lfilter

here = pathlib.Path(__file__).resolve().parent.parent
A = here / 'audio'; SFX = A / 'sfx'; SFX.mkdir(exist_ok=True)
SR = 48000; DUR = 70.5; N = int(SR * DUR)
words = json.load(open(A / 'words.json'))['words']


def T(s, frm=0):
    for w in words:
        if w['t0'] >= frm and re.sub('[^a-z]', '', w['w'].lower()) == s:
            return w['t0']
    raise KeyError(s)


def ff(args):
    return subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


def load(path):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


_cache = {}


def snd(name, rev=False):
    key = (name, rev)
    if key in _cache:
        return _cache[key]
    f = SFX / (name.replace('/', '_') + '.wav')
    if not f.exists():
        subprocess.run(['earshot', 'make', '--sound', name, '-o', str(f)], check=True, capture_output=True)
    x = load(f)
    if rev:
        x = x[::-1].copy()
    _cache[key] = x
    return x


def db(x):
    return 10 ** (x / 20)


def put(buf, t, x, gain_db=0, fi=0.0, fo=0.0, until=None, loop=False, pan=0.0):
    x = x.copy()
    if loop and until is not None:
        need = int((until - t) * SR)
        reps = int(np.ceil(need / len(x))) + 1
        x = np.tile(x, reps)[:need]
    elif until is not None:
        x = x[:int((until - t) * SR)]
    n = len(x)
    if fi > 0:
        k = min(n, int(fi * SR)); x[:k] *= np.linspace(0, 1, k)
    if fo > 0:
        k = min(n, int(fo * SR)); x[-k:] *= np.linspace(1, 0, k)
    i = int(t * SR)
    if i < 0:
        x = x[-i:]; i = 0
    j = min(N, i + len(x))
    x = x[:j - i] * db(gain_db)
    buf[0, i:j] += x * (1 - max(0, pan)); buf[1, i:j] += x * (1 + min(0, pan))


# ---------- VO ----------
vo = load(A / 'vo.mp3')
vo = vo / np.max(np.abs(vo)) * db(-3)
# light high-pass 70 Hz + gentle presence
b = [1, -1]; a = [1, -0.99]
vo = lfilter(b, a, vo).astype(np.float32)
VO = np.zeros((2, N), np.float32)
VO[0, :len(vo)] = vo[:N]; VO[1, :len(vo)] = vo[:N]

# ducking envelope from VO
rms = np.sqrt(np.convolve(vo ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), 'same'))
env = np.zeros(N, np.float32); env[:len(rms)] = np.clip(rms[:N] / .12, 0, 1)
k_att, k_rel = 1 - np.exp(-1 / (.03 * SR)), 1 - np.exp(-1 / (.35 * SR))
duck = np.zeros(N, np.float32); y = 0.0
step = 48
for i in range(0, N, step):
    e = env[i]
    y += (e - y) * (k_att if e > y else k_rel) * step
    duck[i:i + step] = y
duck = 1 - .55 * duck            # bed drops ~7 dB under speech

BED = np.zeros((2, N), np.float32)   # ducked under VO
FX = np.zeros((2, N), np.float32)    # not ducked (hits, risers)

# ---------- beds ----------
put(BED, 0, snd('fire/large'), -12, fi=.3, fo=.12, until=5.9, loop=True)
put(BED, 0, snd('drone/dark'), -18, fi=1.0, fo=.15, until=5.9, loop=True)
put(BED, 0, snd('room_tone/quiet'), -27, until=5.9, loop=True)
put(FX, 0.0, snd('explosion/far'), -7)
put(FX, 1.25, snd('glass/break'), -10)
put(FX, 2.7, snd('metal/drop'), -13)
put(FX, 3.4, snd('rumble/quake'), -22, until=4.9, fi=.3, fo=.6)
put(BED, 0.2, snd('heartbeat/pulse'), -24, until=3.9, loop=True, fi=.5)
put(BED, 5.9, snd('room_tone/quiet'), -26, until=29.0, loop=True, fi=.3)
put(BED, 6.0, snd('pad/warm'), -26, fi=.6, fo=.9, until=8.3)
put(BED, 20.5, snd('pad/glass'), -24, fi=1.2, fo=.8, until=24.0, loop=True)
put(BED, 23.7, snd('heartbeat/pulse'), -17, until=29.0, loop=True, fi=1.2)
put(BED, 29.1, snd('drone/dark'), -17, until=41.5, loop=True, fi=1.5, fo=1.0)
put(BED, 29.2, snd('fire/small'), -17, until=38.0, loop=True, fi=.4, fo=3.0)
put(BED, 34.2, snd('heartbeat/pulse'), -23, until=40.0, loop=True, fi=1.5)
put(BED, 41.4, snd('drone/dark'), -19, until=44.0, loop=True, fi=.5, fo=.1)
put(BED, 44.84, snd('pad/warm'), -22, fi=.6, fo=1.0, until=50.0, loop=True)
put(BED, 44.84, snd('room_tone/quiet'), -27, until=55.5, loop=True)
put(BED, 55.5, snd('pad/strings'), -17, fi=.8, fo=1.0, until=62.7, loop=True)
put(BED, 56.0, snd('sparkle/magic'), -26, fi=1.0, fo=1.0, until=62.9, loop=True)
put(BED, 62.7, snd('heartbeat/pulse'), -14, until=67.17, loop=True, fi=.3)
put(BED, 68.5, snd('pad/warm'), -18, fi=.3, fo=1.6, until=71)

# ---------- clock ----------
stop = T('berhenti') + .25
put(FX, T('jam', 17.9), snd('clock/ticktock'), -21, until=stop, loop=True, fi=.2)
put(FX, T('mulai', stop), snd('clock/ticktock', rev=True), -17, until=28.9, loop=True, fi=.1)
put(FX, stop, snd('power_down/fall'), -11)
put(FX, stop + .2, snd('tick/metal'), -9)

# ---------- cues ----------
put(FX, 5.55, snd('whoosh/heavy'), -4)
put(FX, 5.84, snd('boom/short'), -5)
put(FX, T('tetes'), snd('drip/plink'), -9)
put(FX, 11.95, snd('rise/air'), -13, until=14.5, fo=.1)
put(FX, T('bikin') + .05, snd('pop/pluck'), -7)
put(FX, T('bikin') + .1, snd('tick/metal'), -10)
put(FX, T('wadah', 14.5) + .05, snd('glass/set'), -6)
put(FX, T('tembaga') + .05, snd('tick/metal'), -9)
put(FX, T('tembaga') + .2, snd('sparkle/burst'), -16)
put(FX, T('magnet') + .03, snd('click/thock'), -7)
put(FX, T('magnet') + .2, snd('click/thock'), -9)
put(FX, T('jam', 17.9) + .05, snd('pop/soft'), -8)
put(FX, T('tuang'), snd('water/pour'), -9)
put(FX, T('tuang') + 1.4, snd('bubble/rise'), -14)
put(FX, T('pelan', 21), snd('drip/bloop'), -12)
put(FX, stop + .5, snd('rise/reverse'), -9)
put(FX, T('mulai', stop) - .2, snd('riser/tension'), -12, until=29.0, fo=.1)
# blast
put(FX, 29.0, snd('impact/blast'), -2)
put(FX, 29.0, snd('boom/heavy'), -6)
put(FX, 29.05, snd('explosion/near'), -12)
put(FX, 29.6, snd('paper/card'), -11)
put(FX, T('selembar') - .35, snd('paper/page'), -11)
put(FX, T('masukin', 35), snd('pencil/write'), -22, until=T('masukin', 35) + 1.6, fo=.3)
put(FX, T('kuping') - .4, snd('pen/click'), -6)
put(FX, T('kuping') - .35, snd('rise/air'), -14, until=43.9, fo=.1)
put(FX, T('kuping') + .05, snd('swipe/hand'), -9)
put(FX, 43.94, snd('sparkle/burst'), -6)
put(FX, 43.94, snd('power_up/synth'), -8)
put(FX, 43.94, snd('boom/short'), -7)
put(FX, 44.9, snd('tick/wood'), -7)
put(FX, 44.9, snd('pop/soft'), -10)
put(FX, T('layar'), snd('toggle/up'), -9)
put(FX, T('minus'), snd('notify/single'), -17)
put(FX, T('minus') + .5, snd('click/soft'), -14)
put(FX, 55.0, snd('rise/breath'), -10)
put(FX, 55.52, snd('impact/classic'), -3)
put(FX, 55.52, snd('power_up/rise'), -9)
put(FX, 55.52, snd('sparkle/burst'), -10)
# counting
put(FX, 62.69 - .3, snd('riser/shepard'), -9, until=67.2, fo=.05)
put(FX, T('sepuluh', 63) - .02, snd('glitch/hit'), -8)
put(FX, T('sepuluh', 65) - .02, snd('glitch/burst'), -8)
put(FX, T('seribu') - .02, snd('glitch/crush'), -6)
put(FX, T('seribu') - .1, snd('whoosh/heavy'), -8)
put(FX, 67.17, snd('impact/deep'), -2)
put(FX, 67.17, snd('boom/wide'), -6)
put(FX, 68.5, snd('sting/soft'), -9)

mix = BED * duck + FX + VO
# final: soft limiter + loudness
mix = np.tanh(mix * .9) / np.tanh(.9)
pk = np.max(np.abs(mix)); print('peak', pk)
raw = A / 'mix_raw.wav'
import wave
with wave.open(str(raw), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix.T, -1, 1) * 32767).astype('<i2').tobytes())
ff(['-i', str(raw), '-af', 'loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', str(A / 'mix.wav')])
print('mix.wav ok')
