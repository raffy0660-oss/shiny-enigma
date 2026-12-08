#!/usr/bin/env python3
# Audio Ep2 "Viral Banget" (Kampung GajeLu - Misi Jadi Terkenal 2). Dibuat 8 Des 2026.
#   python3 -I sfxtk/mix_tk_ep2.py   -> terkenal/audio2/ep2_mix.wav (stereo 48 kHz) + ep2_mix.m4a + ep2_mix_report.json
# VO: ElevenLabs Irav (terkenal/audio2/vo_ep2_raw.mp3, 150.674 s) TIDAK dipercepat/dipotong; waktu video = waktu VO. Volume VO diratakan (leveler 0.3 s, koreksi k) lalu dikunci -16 LUFS-ish.
# SFX = rekaman CC0 yang sudah ada (sfxtk/gen, sfx4/gen, sfximan/gen, sfx3/gen) + sintesis numpy (helikopter, petir, hujan lebat, kilau, detak jantung, drone). Tanpa gumam/kerumunan/woosh.
import os, sys, json, glob, subprocess, math
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = ROOT + '/out/ep2_audio_work'; os.makedirs(W, exist_ok=True)
SR = 48000; END = 155.674; NS = int(END * SR); rng = np.random.default_rng(7)
DIRS = [ROOT + '/sfxtk/gen', ROOT + '/sfxtk/gen_es', ROOT + '/sfx3/gen', ROOT + '/sfx4/gen', ROOT + '/sfximan/gen']
def asset(n):
    for d in DIRS:
        for e in ('.wav', '.mp3', '.flac'):
            if os.path.exists(f'{d}/{n}{e}'): return f'{d}/{n}{e}'
    raise SystemExit('aset tidak ada: ' + n)
_C = {}
def LOAD(n):                                    # stereo float32 @48k
    if n not in _C:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', asset(n), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True)
        _C[n] = np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).copy()
    return _C[n]
def db2a(d): return 10 ** (d / 20)
def sos(kind, f, order=2): return butter(order, f, btype=kind, fs=SR, output='sos')
def lp(x, f): return sosfilt(sos('low', f), x, axis=0)
def hp(x, f): return sosfilt(sos('high', f), x, axis=0)
def bp(x, f0, f1): return sosfilt(sos('band', [f0, f1]), x, axis=0)
def env(n, pts):                                # gain (linear) from [(t, dB), ...] over n samples starting at pts[0][0]
    t = np.arange(n) / SR + pts[0][0]; return db2a(np.interp(t, [p[0] for p in pts], [p[1] for p in pts]))
def mono2st(m, pan=0.0): m = np.asarray(m, np.float32); return np.stack([m * (1 - max(0, pan)), m * (1 + min(0, pan))], 1)
TRK = {k: np.zeros((NS, 2), np.float32) for k in ('vo', 'music', 'amb', 'sfx')}
def _peakdb(x): return 20 * np.log10(np.abs(x).max() + 1e-9)
def _maxrms(x, win=1.0):                                         # RMS (dBFS) jendela 1 s TERKERAS
    m = x.mean(1) if x.ndim == 2 else x; w = min(len(m), int(win * SR)); c = np.cumsum(np.concatenate([[0], m.astype(np.float64) ** 2])); r = (c[w:] - c[:-w]) / w
    return 10 * np.log10(r.max() + 1e-12)
def put(trk, t, x, peak=None, rms=None, pan=0.0):
    """peak = dBFS puncak absolut (efek singkat); rms = dBFS RMS jendela 1 s terkeras (bed/ambience/panjang). Tanpa keduanya: apa adanya."""
    x = x if x.ndim == 2 else mono2st(x, pan)
    if peak is not None: x = x * db2a(peak - _peakdb(x))
    elif rms is not None: x = x * db2a(rms + {'music': 3.0, 'amb': 2.0}.get(trk, 0.0) - _maxrms(x))
    i = int(round(t * SR)); j = min(NS, i + len(x))
    if i < 0 or i >= NS: return
    TRK[trk][i:j] += x[:j - i]
def fade(x, fi=0.005, fo=0.02):
    x = x.copy(); a = int(fi * SR); b = int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x
def sample(name, t, peak, off=0.0, dur=None, fi=0.005, fo=0.03, pan=0.0, rate=1.0, trk='sfx', filt=None):
    x = LOAD(name)[int(off * SR):]
    if dur: x = x[:int(dur * SR)]
    if rate != 1.0: idx = np.arange(0, len(x) - 1, rate); x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1).astype(np.float32)
    if filt: x = filt(x)
    if pan: x = x * np.array([1 - max(0, pan), 1 + min(0, pan)])[None]
    put(trk, t, fade(x, fi, fo), peak=peak)
def bed(name, t0, t1, pts, rms, off=0.0, fi=0.4, fo=0.5, trk='music', filt=None, rate=1.0):     # loop aset sbg bed; pts = bentuk kurva RELATIF (dB, 0 = terkeras); rms = dBFS RMS terkeras
    x = LOAD(name); out = []; need = int((t1 - t0 + 1) * SR / rate) + 10; pos = int(off * SR) % len(x)
    while sum(len(o) for o in out) < need: out.append(np.roll(x, -pos, axis=0)[:min(len(x), need)])
    y = np.concatenate(out)[:need]
    if rate != 1.0: idx = np.arange(0, len(y) - 1, rate); y = np.stack([np.interp(idx, np.arange(len(y)), y[:, c]) for c in (0, 1)], 1).astype(np.float32)
    y = y[:int((t1 - t0) * SR)]
    if filt: y = filt(y)
    P = pts if pts[-1][0] >= t1 else pts + [(t1, pts[-1][1])]
    y = fade(y, fi, fo) * env(len(y), P)[:, None]; put(trk, t0, y, rms=rms)
# ------------------------------------------------------------------- sintesis
def synth_heli(dur, rpm0, rpm1, g=1.0, dist=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = np.linspace(rpm0, rpm1, n); ph = np.cumsum(f) / SR * 2 * np.pi * 4        # 4 bilah
    blade = np.clip(np.sin(ph), 0, None) ** 3 + 0.5 * np.clip(np.sin(ph * 0.5 + 1), 0, None) ** 4; thump = lp(mono2st(blade), 140)[:, 0]
    nz = lp(mono2st(rng.standard_normal(n)), 1800)[:, 0] * (0.3 + 0.7 * np.clip(np.sin(ph * 0.25) , 0, None) ** 2); eng = (np.sin(2 * np.pi * 95 * t + 3 * np.sin(2 * np.pi * 0.7 * t)) + 0.5 * np.sin(2 * np.pi * 190 * t)) * 0.25
    x = (thump * 1.2 + nz * 0.35 + eng * 0.3) * g; x = lp(mono2st(x), 6000 / dist ** 0.5); return x.astype(np.float32)
def synth_thunder(dur=4.0, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); x = lp(mono2st(x), 260)[:, 0] * np.exp(-t / 1.4) * (1 + 0.8 * np.sin(2 * np.pi * 7 * t) * np.exp(-t / 0.9)); crack = hp(mono2st(rng.standard_normal(n)), 900)[:, 0] * np.exp(-t / 0.05) * 0.9
    r = np.concatenate([x * 2.2 + crack, ]); y = mono2st(r) ; y[:, 1] = np.roll(y[:, 1], 90); return (y * g).astype(np.float32)
def synth_chime(freqs, dur=1.6, g=1.0, decay=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (decay * (1 + 0.3 * i))) * (0.7 ** i) for i, f in enumerate(freqs)); return mono2st(x * g)
def synth_glint(g=1.0, f0=3200):
    n = int(0.5 * SR); t = np.arange(n) / SR; x = (np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 1.5 * t)) * np.exp(-t / 0.09); return mono2st(x * g)
def synth_thud(f=70, dur=0.35, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * (f + 90 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.09) + 0.3 * lp(mono2st(rng.standard_normal(n)), 600)[:, 0] * np.exp(-t / 0.05); return mono2st(x * g)
def synth_bonk(g=1.0):
    n = int(0.5 * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.06) + 0.6 * np.sin(2 * np.pi * 460 * t) * np.exp(-t / 0.04) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.012); return mono2st(x * g)
def synth_pad(dur, f0, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f0 * k * t + k) / k for k in (1, 2, 3)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.2 * t)); return lp(mono2st(x * g * 0.3), 1200)
def synth_rain(dur, g=1.0, heavy=1.0):
    n = int(dur * SR); x = rng.standard_normal((n, 2)).astype(np.float32); y = bp(x, 1500, 9000) * 0.5 + lp(x, 500) * 0.35 * heavy; return (y * g).astype(np.float32)
def synth_harp(notes, g=1.0):
    out = np.zeros((int(notes[-1][0] * SR) + SR * 3, 2), np.float32)
    for t, f in notes:
        n = int(2.2 * SR); tt = np.arange(n) / SR; x = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt / 0.7) * 0.5; i = int(t * SR); out[i:i + n] += mono2st(x, pan=rng.uniform(-0.4, 0.4)) * g
    return out
def synth_hbeat(dur, bpm=72, g=1.0):
    out = np.zeros((int(dur * SR), 2), np.float32); T = 60 / bpm; k = 0
    while k * T < dur: 
        for o, a in ((0, 1.0), (0.22, 0.7)):
            i = int((k * T + o) * SR)
            if i >= len(out) - 10: continue
            th = synth_thud(55, 0.28, a * g); j = min(len(out), i + len(th)); out[i:j] += th[:j - i]
        k += 1
    return out
# ------------------------------------------------------------------- VO (leveler)
def vo_level(k=0.55, target=-19.0):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', ROOT + '/terkenal/audio2/vo_ep2_raw.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64); x = sosfilt(sos('high', 70), x)
    w = int(0.35 * SR); c = np.cumsum(np.concatenate([[0], x ** 2])); r2 = np.sqrt(np.maximum((c[w:] - c[:-w]) / w, 1e-12)); r2 = np.concatenate([np.full(w // 2, r2[0]), r2, np.full(len(x) - len(r2) - w // 2, r2[-1])])
    d = 20 * np.log10(r2 + 1e-9); gdb = np.clip((target - d) * k, -6.0, 8.0); gdb[d < -46] = 0.0                      # diam: tidak mengangkat noise
    # perhalus: attack 40 ms, release 300 ms
    a_att, a_rel = math.exp(-1 / (0.04 * SR)), math.exp(-1 / (0.30 * SR)); g = np.zeros_like(gdb); cur = 0.0
    step = 16; gg = gdb[::step]; out = np.zeros_like(gg); 
    for i, v in enumerate(gg): a = a_att if v < cur else a_rel; cur = a * cur + (1 - a) * v; out[i] = cur
    g = np.interp(np.arange(len(x)), np.arange(len(out)) * step, out); y = x * 10 ** (g / 20)
    y = np.tanh(y * 1.1) / np.tanh(1.1) if np.abs(y).max() > 0.9 else y
    y = np.pad(y, (0, NS - len(y)))[:NS]; return np.stack([y, y], 1).astype(np.float32)
VO = vo_level(); TRK['vo'] = VO
def vo_gate(t0, t1, thr=-48):                                    # selubung VO (dB) per 20 ms untuk ducking
    return None
# ------------------------------------------------------------------- AMBIENCE + MUSIK + SFX (waktu = detik video; level = dBFS absolut: VO terkeras ~ -16 RMS / -2 puncak)
# ambience luar ruang (burung) kecuali di dalam ruangan (kamar 0-6.3, ruang TV 19.6-26.7)
bed('birds_morning', 6.3, 19.6, [(6.3, -3), (19.0, -3), (19.6, -40)], -37, off=5.0, fi=0.5, fo=0.2, trk='amb', filt=lambda y: lp(y, 6500))
bed('birds_morning', 26.7, 139.6, [(26.7, -4), (35, 0), (66, 0), (90, 0), (121, 0), (139.4, 0), (139.6, -40)], -38, off=20.0, fi=0.5, fo=0.3, trk='amb', filt=lambda y: lp(y, 6000))
put('amb', 0.0, lp(mono2st(rng.standard_normal(int(6.3 * SR))), 400), rms=-47); put('amb', 19.6, lp(mono2st(rng.standard_normal(int(7.1 * SR))), 500), rms=-47)
# --- musik: ukulele jenaka (jalan ke warung, masak, rebutan), docu (heli), pad gelap/emosional (patah hati, meja, badai)
bed('mus_uke_interm', 6.3, 19.5, [(6.3, -4), (7.0, 0), (18.8, 0), (19.5, -40)], -33, off=3.0, fi=0.6, fo=0.6)
bed('mus_uke_interm', 19.6, 25.0, [(19.6, -30), (20.0, 0), (24.9, 0), (25.0, -40)], -34, off=14.0, fi=0.3, fo=0.05)
bed('mus_docu', 26.8, 34.6, [(26.8, -20), (28.5, -2), (31.0, 0), (34.0, -2), (34.7, -30)], -35, off=30.0, fi=0.8, fo=0.5)
bed('mus_uke_interm', 52.7, 66.2, [(52.7, -30), (53.5, 0), (65.5, 0), (66.2, -30)], -33, off=6.0, fi=0.5, fo=0.5)
bed('mus_uke_interm', 66.3, 78.3, [(66.3, -30), (67.0, 0), (77.5, -2), (78.4, -30)], -32, off=18.0, fi=0.4, fo=0.4)
bed('mus_parallel', 92.8, 99.5, [(92.8, -40), (93.5, 0), (98.5, 0), (99.4, -40)], -34, off=40.0, fi=1.0, fo=0.6)
bed('mus_uke_interm', 99.7, 111.7, [(99.7, -30), (100.5, 0), (111.0, 0), (111.7, -30)], -36, off=22.0, fi=0.6, fo=0.4)
bed('mus_parallel', 117.5, 122.3, [(117.5, -30), (118.5, 0), (121.8, 0), (122.3, -30)], -33, off=80.0, fi=0.8, fo=0.3)
bed('mus_parallel', 122.4, 139.2, [(122.4, -30), (124, -8), (131.5, -3), (133.3, 0), (138.6, 0), (139.2, -40)], -33, off=120.0, fi=0.8, fo=0.1)
put('music', 125.0, synth_pad(14.2, 55.0, 1.0), rms=-38)
# --- 0-6.3 kamar + HP
put('sfx', 2.06, synth_chime([1318.5, 1976, 2637], 1.8, 1.0), peak=-15)                                        # angka melewati 10.000.000
for tt in np.arange(0.2, 5.9, 0.37): put('sfx', tt, synth_glint(0.25, 2400 + 300 * (tt % 3)), peak=-36)
sample('bucket_b', 2.88, -17, off=0.1, dur=1.5, filt=lambda y: bp(y, 300, 4200))                                  # splash ember di video HP
sample('phone_vib', 4.2, -24, off=0.0, dur=1.9, fi=0.3, fo=0.4)
sample('sizzle', 4.4, -33, off=2.0, dur=1.8, fi=0.4, fo=0.2, filt=lambda y: hp(y, 800))
# --- 6.3-19.2 jalan ke warung
for k, tt in enumerate(np.arange(6.5, 9.0, 0.53)): sample('fs_gravel', tt, -30, off=(k * 0.8) % 9, dur=0.35, fo=0.1, pan=-0.15)
for k, tt in enumerate(np.arange(6.7, 9.3, 0.5)): sample('fs_gravel', tt, -34, off=(k * 0.7 + 3) % 9, dur=0.3, fo=0.1, pan=0.25)
for tt in (7.4, 8.1, 8.8, 16.2, 16.9, 17.6, 18.3): sample('metal_hit1', tt, -40, off=0.0, dur=0.5, rate=1.6, filt=lambda y: hp(y, 1200))
# --- 19.6-26.7 ruang TV
sample('light_switch', 21.55, -22, off=0.05, dur=0.2, rate=1.3)
for tt in (23.45, 23.8, 24.15, 24.5, 24.85): sample('es_thump0', tt, -32, dur=0.18, fo=0.05)
put('sfx', 25.06, synth_bonk(1.0), peak=-11); sample('es_knock1', 25.06, -17, dur=0.5); sample('metal_hit1', 25.1, -26, dur=0.9, rate=1.2, filt=lambda y: lp(y, 4500))
# --- helikopter 26.7-34.8 (+ sisa mesin)
h1 = synth_heli(8.2, 11.0, 17.0, 1.0, 2.5) * env(int(8.2 * SR), [(26.7, -30), (28.5, -20), (30.5, -8), (31.9, 0), (34.9, 0)])[:, None]; put('sfx', 26.7, h1, rms=-27)
h2 = synth_heli(11.0, 17.0, 14.0, 1.0, 1.0) * env(int(11.0 * SR), [(34.9, 0), (40.5, -10), (45.9, -40)])[:, None]; put('sfx', 34.9, h2, rms=-27)
put('sfx', 30.2, lp(mono2st(rng.standard_normal(int(3.2 * SR))), 1800) * env(int(3.2 * SR), [(30.2, -40), (31.4, 0), (33.4, -40)])[:, None], rms=-34)
sample('metal_hit1', 32.6, -26, dur=0.7, rate=0.8, filt=lambda y: lp(y, 3500))
for k, tt in enumerate(np.arange(33.35, 34.8, 0.42)): sample('fs_ext', tt, -27, off=(k * 1.3) % 8, dur=0.3, fo=0.1)
# --- 35-49 Tuan Buas + koper + uang
sample('light_switch', 42.55, -22, off=0.0, dur=0.25, rate=0.8); sample('light_switch', 43.0, -24, off=0.05, dur=0.25, rate=0.7)
sample('parchment', 43.3, -26, off=0.5, dur=1.2, fo=0.3, filt=lambda y: hp(y, 500))
put('sfx', 44.37, synth_thud(60, 0.5, 1.0), peak=-12); put('sfx', 44.38, synth_chime([1568, 2349], 1.3, 0.8), peak=-21)
put('sfx', 47.0, synth_hbeat(1.9, 70, 1.0), peak=-18)
# --- 49-66 masak 1000 kg
bed('sizzle', 49.0, 66.4, [(49.0, -40), (52.5, -12), (53.5, 0), (65.8, 0), (66.4, -30)], -33, off=1.0, fi=1.0, fo=0.5, trk='amb')
bed('fire_crackle', 51.8, 66.4, [(51.8, -40), (53.0, 0), (65.8, 0), (66.4, -30)], -40, off=2.0, fi=0.8, fo=0.5, trk='amb')
put('sfx', 55.38, synth_thud(48, 0.9, 1.0), peak=-13); sample('es_thump1', 55.4, -24, dur=0.4)
for tt in np.arange(53.3, 66.0, 1.9): sample('metal_hit1', tt, -37, off=0.2, dur=0.5, rate=0.7, filt=lambda y: lp(y, 2500))
put('sfx', 56.65, synth_glint(0.5, 1800), peak=-27); put('sfx', 56.75, synth_glint(0.5, 2200), peak=-27)
# --- 66.3-78.3 rebutan + makan
for k, tt in enumerate(np.arange(66.6, 71.4, 0.38)): sample('es_rub%d' % (k % 2), tt, -33, dur=0.3, fo=0.1, pan=(-1) ** k * 0.4)
for tt in np.arange(72.2, 78.0, 0.55): sample('es_knock%d' % (int(tt * 3) % 4), tt, -38, dur=0.12, fo=0.05, rate=1.5)
# --- 78.7-88.9 pintu warung + Diamond Play Button
for k, tt in enumerate(np.arange(78.9, 81.1, 0.5)): sample('es_knock%d' % (k % 4), tt, -33, dur=0.14, fo=0.05, rate=0.8)
sample('cork_squeak', 81.4, -24, dur=0.8, rate=0.7); sample('es_thump0', 82.06, -20, dur=0.4); sample('metal_hit1', 82.08, -30, dur=0.6, rate=0.8, filt=lambda y: lp(y, 3000))
for tt, f in ((83.55, 2600), (83.9, 3400), (84.4, 3000), (85.0, 3900), (85.8, 3200)): put('sfx', tt, synth_glint(0.7, f), peak=-26)
put('sfx', 83.5, synth_chime([987.8, 1480, 1975], 2.4, 0.7), peak=-25)
# --- 112.9-122.2 ngitung + mimpi
for tt in (113.15, 113.5, 113.85, 114.2): sample('es_knock2', tt, -30, dur=0.12, fo=0.05, rate=1.6)
for k, tt in enumerate((114.92, 115.05, 115.19)): put('sfx', tt, synth_chime([620 + 180 * k, 1240 + 360 * k], 0.35, 0.8, 0.15), peak=-26)
put('music', 117.7, synth_harp([(0.0, 523), (0.35, 659), (0.7, 784), (1.05, 1046), (1.4, 784), (1.75, 1318), (2.4, 1046), (2.8, 1568), (3.3, 1318), (3.8, 2093)], 1.0), peak=-27)
for tt in (118.2, 119.0, 119.9, 120.8, 121.5): put('sfx', tt, synth_glint(0.5, 3000 + 400 * (tt % 2)), peak=-32)
# --- 122-139 meja + pengumuman
sample('es_thump2', 123.38, -19, dur=0.45); sample('cork_squeak', 123.45, -32, dur=0.5, rate=0.8)
put('sfx', 133.1, lp(mono2st(rng.standard_normal(int(0.5 * SR))), 900) * env(int(0.5 * SR), [(133.1, -20), (133.3, 0), (133.6, -30)])[:, None], peak=-36)
# --- 139.0-149.6 badai
put('music', 139.0, synth_pad(0.9, 46, 1.0) * env(int(0.9 * SR), [(139.0, -20), (139.7, 0), (139.9, -40)])[:, None], rms=-32)
put('sfx', 139.76, synth_thud(40, 0.9, 1.0), peak=-18); put('sfx', 139.76, synth_thunder(4.5, 1.0), peak=-13); put('sfx', 140.98, synth_thunder(3.5, 0.8), peak=-17); put('sfx', 143.55, synth_thunder(4.0, 0.9), peak=-15)
rain = synth_rain(9.4, 1.0, 1.0) * env(int(9.4 * SR), [(141.5, -40), (142.6, -14), (144.9, -4), (149.5, 0), (149.6, -60)])[:, None]; put('amb', 141.5, rain, rms=-30)
bed('rain_win_open', 141.5, 149.6, [(141.5, -40), (143.0, -14), (144.9, -4), (149.5, 0), (149.6, -60)], -33, off=3.0, fi=0.3, fo=0.02, trk='amb')
hr = synth_heli(5.0, 4.0, 10.0, 1.0, 3.0) * env(int(5.0 * SR), [(145.8, -30), (148.0, 0), (150.0, -20)])[:, None]; put('sfx', 145.8, hr, rms=-36)
for k, tt in enumerate(np.arange(145.0, 148.3, 0.26)): sample('es_grass%d' % (k % 4), tt, -34 - (tt - 145.0) * 1.5, dur=0.22, fo=0.08, pan=(-1) ** k * 0.5)
# --- BYUR + ekor
sample('bucket_a', 149.6, -12, off=0.15, dur=2.4, fo=0.8, filt=lambda y: lp(y, 9000)); put('sfx', 149.6, synth_thud(45, 1.2, 1.0), peak=-15)
put('music', 150.9, synth_pad(4.7, 41, 1.0) * env(int(4.7 * SR), [(150.9, -30), (152.0, 0), (155.67, -30)])[:, None], rms=-38)
# ------------------------------------------------------------------- mix: duck musik/ambience di bawah VO, normalisasi
voenv = np.sqrt(np.convolve(VO[:, 0] ** 2, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode='same')); act = np.clip((voenv - 0.008) / 0.04, 0, 1)
def smooth(a, rel=0.35, att=0.06):
    out = np.zeros_like(a); cur = 0.0; ka = math.exp(-1 / (att * SR)); kr = math.exp(-1 / (rel * SR)); step = 24
    for i in range(0, len(a), step): v = a[i]; k = ka if v > cur else kr; cur = k * cur + (1 - k) * v; out[i:i + step] = cur
    return out
duck = smooth(act); gm = 1 - duck * (1 - db2a(-4.0)); ga = 1 - duck * (1 - db2a(-3.0)); gs = 1 - duck * (1 - db2a(-3.0))
mix = TRK['vo'] * db2a(0.0) + TRK['music'] * gm[:, None] * db2a(0.0) + TRK['amb'] * ga[:, None] + TRK['sfx'] * gs[:, None]
mix = mix[:NS]
def ebu(x, tag):
    import soundfile as sf; p = f'{W}/{tag}.wav'; sf.write(p, np.clip(x, -1, 1), SR, subtype='FLOAT')
    r = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    return dict(I=float(t.split('I:')[1].split()[0]), LRA=float(t.split('LRA:')[1].split()[0]), TP=float(t.split('Peak:')[1].split()[0]))
m0 = ebu(mix, 'pre')
import re
LIM = 'alimiter=limit=0.66:attack=4:release=70:level=0'
r = subprocess.run(['ffmpeg', '-nostats', '-i', f'{W}/pre.wav', '-af', LIM + ',loudnorm=I=-14:TP=-3.0:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
J = json.loads(r[r.rfind('{'):r.rfind('}') + 1])
fl = LIM + f",loudnorm=I=-14:TP=-3.0:LRA=9:measured_I={J['input_i']}:measured_LRA={J['input_lra']}:measured_TP={J['input_tp']}:measured_thresh={J['input_thresh']}:offset={J['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/pre.wav', '-af', fl, '-ar', str(SR), '-c:a', 'pcm_s24le', ROOT + '/terkenal/audio2/ep2_mix.wav'], check=True)
m1 = ebu(__import__('soundfile').read(ROOT + '/terkenal/audio2/ep2_mix.wav')[0].astype(np.float32), 'post_chk')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ROOT + '/terkenal/audio2/ep2_mix.wav', '-c:a', 'aac', '-b:a', '192k', ROOT + '/terkenal/audio2/ep2_mix.m4a'], check=True)
gain = 1.0
voI = ebu(TRK['vo'], 'vo_only')
json.dump(dict(pre=m0, post=m1, vo_only_before_master=voI, loudnorm=J), open(ROOT + '/terkenal/audio2/ep2_mix_report.json', 'w'), indent=1)
print('pre', m0, 'post', m1, 'vo', voI)

stems = {'vo': TRK['vo'], 'musik': TRK['music'] * gm[:, None], 'amb': TRK['amb'] * ga[:, None], 'sfx': TRK['sfx'] * gs[:, None]}
rows = []
for t0 in range(0, 155, 10):
    seg = lambda a: 20 * np.log10(np.sqrt((a[t0 * SR:(t0 + 10) * SR, 0] ** 2).mean() + 1e-12)) if True else 0
    rows.append((t0, *(round(float(seg(v)), 1) for v in stems.values())))
print('detik   vo  musik  amb  sfx (dBFS rms sebelum master)'); [print(r) for r in rows]
