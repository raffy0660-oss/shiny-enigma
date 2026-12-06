#!/usr/bin/env python3
"""Sintesis audio klip HP (tanpa lagu berhak cipta, murni sintesis deterministik): joget.wav (musik ceria) dan kucing.wav (mesin mainan + musik lucu + meong)."""
import numpy as np, wave, sys, os
SR = 44100; DUR = 4.0; N = int(SR * DUR); T = np.arange(N) / SR
rng = np.random.default_rng(7)
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def env_adsr(L, a=0.005, d=0.1, s=0.5, r=0.08):
    n = int(L * SR); e = np.ones(n) * s; na = max(1, int(a * SR)); nd = int(d * SR); e[:na] = np.linspace(0, 1, na); e[na:na + nd] = np.linspace(1, s, min(nd, max(0, n - na))) if nd > 0 else s
    nr = int(r * SR); e[-nr:] *= np.linspace(1, 0, min(nr, n)); return e
def add(buf, t0, sig, gain=1.0, pan=0.0):
    i = int(t0 * SR); n = min(len(sig), N - i)
    if n <= 0: return
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); buf[0, i:i + n] += sig[:n] * gain * l; buf[1, i:i + n] += sig[:n] * gain * r
def tone(f, L, kind='sq', a=0.004, d=0.08, s=0.5, r=0.06, vib=0.0):
    t = np.arange(int(L * SR)) / SR; ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5.5 * t) if vib else 0)
    if kind == 'sq': w = np.sign(np.sin(ph)) * 0.5 + 0.5 * np.sin(ph) * 0.3
    elif kind == 'saw': w = 2 * ((ph / (2 * np.pi)) % 1) - 1
    elif kind == 'tri': w = 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    elif kind == 'mar': w = np.sin(ph) + 0.35 * np.sin(4 * ph) * np.exp(-t * 25) + 0.2 * np.sin(2.76 * ph) * np.exp(-t * 18)
    else: w = np.sin(ph)
    return w * env_adsr(L, a, d, s, r)
def kick(L=0.22):
    t = np.arange(int(L * SR)) / SR; f = 45 + 110 * np.exp(-t * 28); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * 1.2
def hat(L=0.05, open_=False):
    n = int(L * SR * (3 if open_ else 1)); t = np.arange(n) / SR; x = rng.standard_normal(n); x = np.diff(x, prepend=0); return x * np.exp(-t * (30 if open_ else 90)) * 0.35
def clap(L=0.16):
    n = int(L * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); b = np.convolve(x, np.ones(6) / 6, 'same'); e = np.exp(-t * 28) * (1 + 0.6 * np.sin(2 * np.pi * 90 * t) ** 2); return b * e * 0.9
def finish(buf, name, fade=0.04):
    f = int(SR * fade); buf[:, :int(SR * 0.004)] *= np.linspace(0, 1, int(SR * 0.004)); buf[:, -f:] *= np.linspace(1, 0, f)
    pk = np.max(np.abs(buf)) + 1e-9; buf = buf / pk * 0.89
    d = (np.clip(buf, -1, 1) * 32767).astype('<i2').T.copy()
    with wave.open(name, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
    print(name, 'peak', round(float(pk), 3), 'rms dB', round(20 * np.log10(np.sqrt(np.mean(buf ** 2)) + 1e-9), 1))

def joget(path):
    buf = np.zeros((2, N)); bpm = 120; b = 60 / bpm
    for k in range(int(DUR / b) + 1):
        add(buf, k * b, kick(), 0.9)
        add(buf, k * b + b / 2, hat(), 0.5, 0.3)
        add(buf, k * b + b * 0.25, hat(0.03), 0.22, -0.3); add(buf, k * b + b * 0.75, hat(0.03), 0.22, 0.3)
        if k % 2 == 1: add(buf, k * b, clap(), 0.55)
    bass = [48, 48, 55, 55, 57, 57, 53, 53]
    for k in range(8):
        for h in range(2): add(buf, k * b + h * b / 2, tone(midi(bass[k] + (12 if h else 0)), b / 2 * 0.9, 'tri', 0.004, 0.1, 0.6, 0.04), 0.55, 0)
    mel = [76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 81, 84, 81, 79, 76, 72]
    for i, n in enumerate(mel):
        add(buf, i * b / 2, tone(midi(n), b / 2 * 0.88, 'sq', 0.004, 0.06, 0.45, 0.05, vib=0.4), 0.30, 0.2 * np.sin(i))
        if i % 2 == 0: add(buf, i * b / 2, tone(midi(n - 12), b * 0.9, 'saw', 0.01, 0.2, 0.2, 0.1), 0.12, -0.3)
    chords = [[60, 64, 67], [67, 71, 74], [69, 72, 76], [65, 69, 72]]
    for k in range(4):
        for n in chords[k]: add(buf, k * 2 * b, tone(midi(n), b * 1.9, 'tri', 0.01, 0.3, 0.25, 0.2), 0.12, -0.2)
    finish(buf, path)

def kucing(path):
    buf = np.zeros((2, N)); bpm = 124; b = 60 / bpm
    # mesin mainan: gigi gergaji ~ 82 Hz dimodulasi putaran (put-put 24 Hz) + derau; pan menyapu satu lap per 4 dtk (kamera di tengah)
    rpm = 82 + 6 * np.sin(2 * np.pi * T / 2.0) + 3 * np.sin(2 * np.pi * T * 7.3); ph = np.cumsum(rpm) / SR
    saw = 2 * (ph % 1) - 1; put = 0.55 + 0.45 * np.maximum(0, np.sin(2 * np.pi * 24 * T)) ** 2; eng = saw * put
    x = rng.standard_normal(N); lp = np.convolve(x, np.ones(18) / 18, 'same'); eng = eng * 0.5 + lp * 0.35 * put
    k = int(SR * 0.006); eng = np.convolve(eng, np.ones(k) / k, 'same') * 0.85
    th = 2 * np.pi * T / DUR; pan = np.sin(th); l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    buf[0] += eng * l * 0.55; buf[1] += eng * r * 0.55
    # musik lucu: marimba D pentatonik, staccato + pizzicato bass + woodblock
    sc = [62, 64, 66, 69, 71, 74, 78]; mel = [74, 71, 69, 71, 74, 78, 74, 71, 69, 66, 69, 71, 74, 71, 69, 66, 62, 66, 69, 74, 78, 74, 71, 74, 81, 78, 74, 71, 69, 71, 74, 74]
    for i, n in enumerate(mel):
        if i * b / 2 > DUR: break
        add(buf, i * b / 2, tone(midi(n), 0.3, 'mar', 0.002, 0.2, 0.0, 0.1), 0.34, 0.5 * np.sin(i * 1.3))
    bass = [50, 57, 55, 57, 50, 57, 55, 62]
    for kk in range(8):
        add(buf, kk * b, tone(midi(bass[kk] - 12 + 12), 0.22, 'sin', 0.003, 0.12, 0.0, 0.08), 0.5, -0.1)
        add(buf, kk * b + b / 2, hat(0.03), 0.18, 0.4)
    for kk in range(0, 16, 1):
        if kk % 4 in (1, 3): n = int(0.05 * SR); t = np.arange(n) / SR; add(buf, kk * b / 2, np.sin(2 * np.pi * 900 * t) * np.exp(-t * 90) * 0.5, 0.25, -0.5)
    # dua meong kecil
    for t0, f0 in [(1.15, 720), (2.95, 860)]:
        L = 0.42; t = np.arange(int(L * SR)) / SR; f = f0 * (1 + 0.25 * np.sin(np.pi * np.clip(t / L, 0, 1))) * (1 - 0.18 * t / L); ph2 = 2 * np.pi * np.cumsum(f) / SR
        w = np.sin(ph2) + 0.5 * np.sin(2 * ph2) + 0.3 * np.sin(3 * ph2); w *= np.sin(np.pi * np.clip(t / L, 0, 1)) ** 0.7; add(buf, t0, w * 0.3, 1.0, 0.0)
    finish(buf, path)
def kotak(path):
    """Pengganti audio klip kotak-kotak (keputusan Irav 6 Des: hanya musik/efek, bukan suara narator): hujan + langkah basah + pad lembut + bass petik komedi. 4,05 dtk."""
    n2 = int(SR * 4.05); global N, T
    N0, T0 = N, T; N = n2; T = np.arange(N) / SR; buf = np.zeros((2, N))
    x = rng.standard_normal(N); rain = np.convolve(x, np.ones(5) / 5, 'same'); rain = np.diff(rain, prepend=0); rain *= 0.10 * (0.8 + 0.2 * np.sin(2 * np.pi * T * 0.7)); buf[0] += rain; buf[1] += np.roll(rain, 37)
    for k in range(10):   # langkah lari mendekat tiap ~0,41 dtk, makin keras
        t0 = 0.12 + k * 0.41; g = 0.25 + 0.07 * k; n = int(0.12 * SR); t = np.arange(n) / SR; th = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 38); sp = np.convolve(rng.standard_normal(n), np.ones(4) / 4, 'same') * np.exp(-t * 55) * 0.6; add(buf, t0, th + sp, g, -0.1 + 0.2 * (k % 2))
    b = 0.5
    for kk in range(9):
        add(buf, kk * b, tone(midi([45, 52, 50, 52][kk % 4]), 0.2, 'sin', 0.003, 0.1, 0.0, 0.08), 0.35, 0.0)
        add(buf, kk * b + b / 2, tone(midi([69, 72, 76, 72][kk % 4]), 0.16, 'mar', 0.002, 0.15, 0.0, 0.08), 0.18, 0.3)
    for ch in ([57, 60, 64], [55, 59, 62]):
        for nn in ch: add(buf, 0 if ch[0] == 57 else 2.0, tone(midi(nn), 2.0, 'tri', 0.2, 0.5, 0.3, 0.5), 0.07, -0.2)
    f = int(SR * 0.04); buf[:, :int(SR * 0.004)] *= np.linspace(0, 1, int(SR * 0.004)); buf[:, -f:] *= np.linspace(1, 0, f); pk = np.max(np.abs(buf)) + 1e-9; buf = buf / pk * 0.8
    d = (np.clip(buf, -1, 1) * 32767).astype('<i2').T.copy()
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
    N, T = N0, T0; print(path, 'ok')
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'terkenal/clips'
    joget(os.path.join(out, 'joget.wav')); kucing(os.path.join(out, 'kucing.wav')); kotak(os.path.join(out, 'kotak.wav'))
