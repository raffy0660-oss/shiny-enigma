#!/usr/bin/env python3
# Audio Ep3 "Penonton Pertama". Dibuat 10 Des 2026.
#   python3 -I sfxtk/mix_tk_ep3.py   -> terkenal/audio3/ep3_mix.wav (stereo 48 kHz) + ep3_mix.m4a + ep3_mix_report.json
# VO: ElevenLabs Irav (terkenal/audio3/vo_ep3_raw.mp3, 166.9 s) TIDAK dipercepat/dipotong; waktu video = waktu VO. Volume VO diratakan (leveler 0.3 s, koreksi k) lalu dikunci -16 LUFS-ish.
# SFX = rekaman CC0 yang sudah ada (sfxtk/gen, sfx4/gen, sfximan/gen, sfx3/gen) + sintesis numpy (helikopter, petir, hujan lebat, kilau, detak jantung, drone). Tanpa gumam/kerumunan/woosh.
import os, sys, json, glob, subprocess, math
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = ROOT + '/out/ep3_audio_work'; os.makedirs(W, exist_ok=True)
SR = 48000; END = 168.9; NS = int(END * SR); rng = np.random.default_rng(7)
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
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', ROOT + '/terkenal/audio3/vo_ep3_raw.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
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
# ------------------------------------------------------------------- AMBIENCE + MUSIK + SFX Ep3 "Penonton Pertama" (waktu = detik video)
# ambience: kamar pagi (burung samar) 0-20.4, luar ruang 20.4-24.5, rumah sakit (dengung ruang) 24.5-143.5, tenang di ujung
bed('birds_morning', 0.0, 20.4, [(0.0, 0), (19.8, 0), (20.4, -40)], -42, off=3.0, fi=0.3, fo=0.3, trk='amb', filt=lambda y: lp(y, 5500))
bed('birds_morning', 20.3, 24.6, [(20.3, -30), (21.0, 0), (24.0, 0), (24.6, -40)], -37, off=30.0, fi=0.3, fo=0.4, trk='amb', filt=lambda y: lp(y, 6500))
put('amb', 24.5, lp(mono2st(rng.standard_normal(int(119.5 * SR))), 450) * env(int(119.5 * SR), [(24.5, -40), (26.0, 0), (141.5, 0), (143.5, -40)])[:, None], rms=-47)
# --- BYUR air ember (0.35 s) + percikan
sample('bucket_a', 0.30, -10, off=0.12, dur=2.2, fo=0.7, filt=lambda y: lp(y, 9000)); put('sfx', 0.35, synth_thud(60, 0.8, 1.0), peak=-14)
sample('water_pour', 0.25, -20, off=0.2, dur=1.3, fo=0.5, filt=lambda y: lp(y, 8000))
# --- langkah lari (denyut ringan) 20.5-23.9 : thud pendek tiap 0.25 s
for k in range(int((23.9 - 20.5) / 0.26)): put('sfx', 20.5 + k * 0.26, synth_thud(110 + (k % 2) * 20, 0.12, 1.0), peak=-24)
# --- monitor EKG: beep tiap 0.77 s selama di rumah sakit (halus)
for k in range(int((143.4 - 25.2) / 0.77)):
    tt = 25.2 + k * 0.77; n = int(0.09 * SR); tn = np.arange(n) / SR; beep = (np.sin(2 * np.pi * 1000 * tn) * np.exp(-tn * 28)).astype(np.float32); put('sfx', tt, mono2st(beep), peak=-38)
# --- notifikasi HP: ting tiap ~0.43 s pada 40.25-42.7 (cocok kata "ting"), lalu tiap 1.5 s sampai Ucup membalik HP (45.4)
for tt in [37.4, 38.9, 40.25, 40.68, 41.11, 41.7, 42.2, 43.4, 44.6, 45.0]: put('sfx', tt, synth_chime([1760, 2349], 0.7, 1.0, 0.25), peak=-22)
# --- musik: tegang-lembut di kamar, ukulele jenaka saat lari, pad hangat saat emosional, ukulele ringan saat komedi, pad tenang di akhir
put('music', 0.0, synth_pad(12.5, 98, 1.0) * env(int(12.5 * SR), [(0.0, -40), (1.5, 0), (11.5, 0), (12.5, -40)])[:, None], rms=-40)
bed('mus_uke_interm', 20.3, 24.4, [(20.3, -30), (20.8, 0), (24.0, 0), (24.4, -40)], -34, off=14.0, fi=0.2, fo=0.2)
put('music', 60.0, synth_pad(8.0, 82, 1.0) * env(int(8.0 * SR), [(60.0, -40), (62.0, 0), (66.5, 0), (68.0, -40)])[:, None], rms=-41)
put('music', 92.0, synth_pad(23.5, 110, 1.0) * env(int(23.5 * SR), [(92.0, -40), (96.0, 0), (111.0, 0), (115.4, -40)])[:, None], rms=-36)
bed('mus_uke_interm', 115.3, 143.0, [(115.3, -30), (117.0, 0), (141.5, 0), (143.0, -40)], -36, off=6.0, fi=0.4, fo=0.8)
put('music', 143.0, synth_pad(25.9, 73, 1.0) * env(int(25.9 * SR), [(143.0, -40), (146.0, -4), (160.0, -2), (166.5, -2), (168.9, -40)])[:, None], rms=-40)
# --- Silver Play Button (kilau) + klip mimpi + komentar teratas + penutup
put('sfx', 112.2, synth_chime([1319, 1760, 2093, 2637], 2.2, 1.0, 0.55), peak=-17)
sample('bucket_a', 153.7, -22, off=0.1, dur=0.6, fo=0.3, filt=lambda y: lp(y, 4000))
put('sfx', 163.4, synth_chime([1568, 2093], 1.2, 1.0, 0.4), peak=-18)
put('sfx', 166.6, synth_thud(48, 1.4, 1.0), peak=-16)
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
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/pre.wav', '-af', fl, '-ar', str(SR), '-c:a', 'pcm_s24le', ROOT + '/terkenal/audio3/ep3_mix.wav'], check=True)
m1 = ebu(__import__('soundfile').read(ROOT + '/terkenal/audio3/ep3_mix.wav')[0].astype(np.float32), 'post_chk')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ROOT + '/terkenal/audio3/ep3_mix.wav', '-c:a', 'aac', '-b:a', '192k', ROOT + '/terkenal/audio3/ep3_mix.m4a'], check=True)
gain = 1.0
voI = ebu(TRK['vo'], 'vo_only')
json.dump(dict(pre=m0, post=m1, vo_only_before_master=voI, loudnorm=J), open(ROOT + '/terkenal/audio3/ep3_mix_report.json', 'w'), indent=1)
print('pre', m0, 'post', m1, 'vo', voI)

stems = {'vo': TRK['vo'], 'musik': TRK['music'] * gm[:, None], 'amb': TRK['amb'] * ga[:, None], 'sfx': TRK['sfx'] * gs[:, None]}
rows = []
for t0 in range(0, 155, 10):
    seg = lambda a: 20 * np.log10(np.sqrt((a[t0 * SR:(t0 + 10) * SR, 0] ** 2).mean() + 1e-12)) if True else 0
    rows.append((t0, *(round(float(seg(v)), 1) for v in stems.values())))
print('detik   vo  musik  amb  sfx (dBFS rms sebelum master)'); [print(r) for r in rows]
