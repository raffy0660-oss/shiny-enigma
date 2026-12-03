#!/usr/bin/env python3
"""Sintesis audio intro (stereo 48 kHz, tanpa ElevenLabs). Dentum dari earshot (explosion/big), sisanya sintesis."""
import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf, subprocess, sys, os

SR = 48000
DUR = 15.5
N = int(SR * DUR)
rng = np.random.default_rng(20241203)
HERE = os.path.dirname(os.path.abspath(__file__))
PARTS = os.path.join(HERE, '..', 'audio_parts')

def t_axis(n=N): return np.arange(n) / SR
def env_smooth(x): return x * x * (3 - 2 * x)
def ramp(t, a, b): return np.clip((t - a) / (b - a), 0, 1)

def lp(x, fc, order=4):
    sos = sg.butter(order, fc, 'low', fs=SR, output='sos'); return sg.sosfilt(sos, x, axis=-1)
def hp(x, fc, order=4):
    sos = sg.butter(order, fc, 'high', fs=SR, output='sos'); return sg.sosfilt(sos, x, axis=-1)
def bp(x, f1, f2, order=3):
    sos = sg.butter(order, [f1, f2], 'band', fs=SR, output='sos'); return sg.sosfilt(sos, x, axis=-1)

def stereo(x): return np.stack([x, x])

def place(buf, x, t0, gain=1.0):
    i = int(t0 * SR)
    if x.ndim == 1: x = stereo(x)
    n = min(x.shape[1], buf.shape[1] - i)
    if n > 0: buf[:, i:i + n] += x[:, :n] * gain

def reverb_ir(rt=2.6, seed=1, damp=5000):
    r = np.random.default_rng(seed)
    n = int(SR * rt)
    tt = np.arange(n) / SR
    ir = np.stack([r.standard_normal(n) for _ in range(2)]) * np.exp(-tt * 6.9 / rt)
    ir = lp(ir, damp, 2)
    ir[:, :int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    return ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True)) * 0.5

def reverb(x, wet=0.3, rt=2.6, seed=1):
    ir = reverb_ir(rt, seed)
    w = np.stack([sg.fftconvolve(x[c], ir[c])[:x.shape[1]] for c in range(2)])
    return x * (1 - wet * 0.3) + w * wet

t = t_axis()
mix = np.zeros((2, N))

# ---------- 1. drone hangat: D2 + A2 + D3 + F#3 + A3, naik perlahan ----------
def drone():
    out = np.zeros((2, N))
    freqs = [73.42, 110.0, 146.83, 185.0, 220.0]
    amps = [0.55, 0.5, 0.75, 0.5, 0.45]
    for k, (f, a) in enumerate(zip(freqs, amps)):
        for side, det in enumerate((-0.0035, 0.0035)):
            ff = f * (1 + det) * (1 + 0.0008 * np.sin(2 * np.pi * (0.07 + 0.013 * k) * t + k))
            ph = 2 * np.pi * np.cumsum(ff) / SR
            # sinus + sedikit harmonik (saw lembut)
            s = np.sin(ph) + 0.35 * np.sin(2 * ph + 0.3) + 0.14 * np.sin(3 * ph + 1.1)
            out[side] += a * s
    # swell: pelan naik 0.3..10 s, turun setelah 13.2
    swell = 0.12 + 0.88 * env_smooth(ramp(t, 0.3, 10.5))
    tail = 1 - env_smooth(ramp(t, 13.4, 15.45))
    # filter cutoff naik (lebih cerah menuju logo)
    sig = out * swell * tail
    bright = lp(sig, 700, 2)
    bright2 = lp(sig, 2400, 2)
    w = env_smooth(ramp(t, 4.5, 9.5))
    return bright * (1 - w * 0.6) + bright2 * (w * 0.6)
mix += drone() * 0.2

# ---------- 2. dentum saat ledakan (3.0 s) ----------
sr0, boom = wf.read(os.path.join(PARTS, 'boom.wav'))
if boom.dtype == np.int16: boom = boom.astype(np.float64) / 32768.0
else: boom = boom.astype(np.float64)
boom = stereo(boom) if boom.ndim == 1 else boom.T.copy()
if sr0 != SR:
    boom = sg.resample_poly(boom, SR, sr0, axis=1)
boom = lp(boom, 3500, 2)
boom /= np.abs(boom).max()
place(mix, boom, 3.0, 0.55)
# sub: sinus turun 55 -> 34 Hz
ts = np.arange(int(SR * 2.4)) / SR
fsub = 34 + 22 * np.exp(-ts * 5)
sub = np.sin(2 * np.pi * np.cumsum(fsub) / SR) * np.exp(-ts * 1.7) * (1 - np.exp(-ts * 220))
place(mix, sub, 3.0, 0.4)
# bunyi "tarikan napas" sebelum ledakan: noise rendah naik 1.7 -> 3.0
tb = np.arange(int(SR * 1.3)) / SR
pre = bp(rng.standard_normal((2, tb.size)), 120, 900, 2) * (tb / 1.3) ** 3 * 0.35
place(mix, pre, 1.7, 0.5)

# ---------- 3. desis asap: 3.05 - 6.2 s (bandpass lembut) ----------
def hiss(dur, f1, f2, peak, a=0.08, d=2.2, seed=3):
    r = np.random.default_rng(seed)
    n = int(dur * SR); tt = np.arange(n) / SR
    x = r.standard_normal((2, n))
    x = bp(x, f1, f2, 2)
    e = (1 - np.exp(-tt / a)) * np.exp(-tt / d)
    return x * e * peak
place(mix, hiss(3.6, 1800, 7000, 0.22, 0.05, 1.1, 5), 3.04, 1.0)
place(mix, hiss(3.2, 400, 2400, 0.28, 0.2, 1.4, 6), 3.1, 1.0)

# ---------- 4. shimmer lembut saat logo muncul (5.1 - 7 s) ----------
def bell(f, dur=3.2, a=0.012):
    n = int(SR * dur); tt = np.arange(n) / SR
    parts = [(1.0, 1.0, 1.6), (2.76, 0.35, 2.6), (5.4, 0.12, 4.5), (0.5, 0.25, 1.2)]
    s = np.zeros(n)
    for m, g, d in parts:
        s += g * np.sin(2 * np.pi * f * m * tt + rng.uniform(0, 6.28)) * np.exp(-tt * d)
    s *= np.minimum(1, tt / a)
    return s
shim = np.zeros((2, N))
notes = [(5.18, 1174.7, 0.55), (5.30, 1568.0, 0.5), (5.43, 1864.7, 0.4), (5.58, 2349.3, 0.45), (5.78, 1760.0, 0.32), (5.98, 2793.0, 0.28), (6.25, 2349.3, 0.2)]
for t0, f, g in notes:
    b = bell(f)
    pan = rng.uniform(0.3, 0.7)
    x = np.stack([b * (1 - pan), b * pan]) * 2 * g
    place(shim, x, t0, 1.0)
# nap udara naik (riser lembut) 4.6 -> 5.4
tr = np.arange(int(SR * 1.0)) / SR
rs = bp(rng.standard_normal((2, tr.size)), 1200, 6500, 2) * (tr / 1.0) ** 2.2 * 0.25
place(shim, rs, 4.5, 1.0)
shim = reverb(shim, 0.55, 3.0, 4)
mix += shim * 0.30

# ---------- 5. sapuan asap putih & garis cahaya (8.7 - 11.8 s) ----------
def sweep_noise(dur, f_start, f_end, peak, seed, bw=0.7):
    r = np.random.default_rng(seed)
    n = int(dur * SR); tt = np.arange(n) / SR
    x = r.standard_normal((2, n))
    # filter bandpass bergerak: blok per 2048 sampel
    out = np.zeros_like(x)
    blk = 2048
    zi = None
    for i in range(0, n, blk):
        fc = f_start * (f_end / f_start) ** (i / n)
        lo, hi = fc * (1 - bw * 0.45), fc * (1 + bw * 0.6)
        sos = sg.butter(2, [lo, min(hi, SR * 0.45)], 'band', fs=SR, output='sos')
        seg, _ = sg.sosfilt(sos, x[:, i:i + blk], axis=-1, zi=np.zeros((sos.shape[0], 2, 2))) if False else (sg.sosfilt(sos, x[:, i:i + blk], axis=-1), None)
        out[:, i:i + blk] = seg
    e = np.sin(np.pi * tt / dur) ** 2
    return out * e * peak
place(mix, sweep_noise(2.2, 500, 3500, 0.5, 11), 8.7, 0.5)
place(mix, sweep_noise(2.4, 700, 5500, 0.6, 12), 9.7, 0.55)
place(mix, sweep_noise(2.0, 3500, 900, 0.5, 13), 10.7, 0.5)
# desing tipis garis cahaya (sinus meluncur naik) 9.7 - 11.4
tl = np.arange(int(SR * 1.7)) / SR
fl = 900 * (5.5 ** (tl / 1.7))
sine = np.sin(2 * np.pi * np.cumsum(fl) / SR) * np.sin(np.pi * tl / 1.7) ** 2.5
lt = reverb(stereo(sine * 0.1), 0.5, 2.2, 6)
place(mix, lt, 9.75, 1.0)
# kilau spekular (8.0 s) - satu denting kaca halus
b = bell(3136.0, 2.4) * 0.35
place(mix, reverb(stereo(b), 0.5, 2.5, 7), 8.0, 0.25)
place(mix, reverb(stereo(bell(2349.3, 2.0) * 0.35), 0.5, 2.5, 8), 11.0, 0.2)

# ---------- 6. judul (12.5 s): akor lembut naik + denting ----------
tt_n = int(SR * 3.0)
chord = np.zeros((2, N))
for f, g, tt0 in [(587.33, 0.5, 12.55), (880.0, 0.4, 12.75), (1174.66, 0.35, 12.95), (1479.98, 0.25, 13.2)]:
    b = bell(f, 3.0, 0.05)
    place(chord, reverb(stereo(b), 0.6, 3.0, int(f)), tt0, g)
mix += chord * 0.3
# pad tinggi lembut untuk judul
pad = np.zeros((2, N))
for f in [293.66, 440.0, 587.33, 739.99]:
    ph = 2 * np.pi * f * t
    pad += (np.sin(ph + rng.uniform(0, 6)) + 0.2 * np.sin(2 * ph))[None, :] * np.array([[0.7], [0.7]])
pad *= (env_smooth(ramp(t, 12.2, 13.6)) * (1 - env_smooth(ramp(t, 14.2, 15.3))))[None, :]
mix += lp(pad, 1800, 2) * 0.05

# ---------- bus: reverb ringan, high-pass, limiter, loudness ----------
mix = hp(mix, 28, 2)
mix = reverb(mix, 0.25, 2.0, 21)
# fade bersih di ujung
mix *= (1 - env_smooth(ramp(t, 14.7, 15.48)))[None, :]
mix *= env_smooth(ramp(t, 0.0, 0.8))[None, :] * 0.15 + 0.85 * np.ones(N)[None, :]

def lufs(x):
    tmp = '/tmp/_a_meas.wav'
    wf.write(tmp, SR, (np.clip(x, -1, 1).T * 32767).astype(np.int16))
    r = subprocess.run(['ffmpeg', '-nostats', '-i', tmp, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    il = float(r.split('I:')[-1].split('LUFS')[0])
    return il

def limiter(x, ceil_db=-3.5, look=0.004, rel=0.12):
    ceil = 10 ** (ceil_db / 20)
    a = np.abs(x).max(axis=0)
    need = np.minimum(1.0, ceil / np.maximum(a, 1e-9))
    w = int(look * SR)
    g = -sg.fftconvolve(-need, np.ones(w) / w, mode='same') if False else need
    # minimum filter lookahead + suavizar
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = minimum_filter1d(need, size=w * 2 + 1)
    g = uniform_filter1d(g, size=w * 2 + 1)
    # release
    out = g.copy()
    c = np.exp(-1 / (rel * SR))
    for i in range(1, len(out)):
        out[i] = min(g[i], out[i - 1] * c + g[i] * (1 - c)) if g[i] > out[i - 1] else g[i]
    return x * out[None, :]

gain = 1.0
for it in range(6):
    y = limiter(mix * gain)
    L = lufs(y)
    print('iter', it, 'gain', round(gain, 3), 'LUFS', L)
    if abs(L + 14) < 0.25: break
    gain *= 10 ** ((-14 - L) / 20)
y = np.clip(y, -1, 1)
wf.write(sys.argv[1] if len(sys.argv) > 1 else 'intro_audio.wav', SR, (y.T * 32767).astype(np.int16))
print('ok')
