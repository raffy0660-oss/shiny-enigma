#!/usr/bin/env python3
# Analisis audio MENDALAM video referensi Kacaurus (27 unik: 19 di ref_video/v + 8 di ref_video/v2) vs ep4 kita (out/ep4_pN_final_hp.mp4).
# Resumable, maksimal 2 proses paralel, CPU saja (nice 19). Tahap:
#   stt    : transkrip kata (faster-whisper small) hanya untuk video yang belum punya transkrip (3 video panjang)
#   cuts   : deteksi potongan gambar (frame diff 64x112) -> analisa_ref/audio_dalam/cuts/<id>.json
#   ukur   : semua ukuran audio -> analisa_ref/audio_dalam/v/<id>.json   (lewati bila ada; --force untuk ulang)
#   agregat: ringkas -> analisa_ref/audio_dalam/_agregat.json
#   contoh : spektrogram contoh -> analisa_ref/audio_dalam/contoh/
#   python3 scripts/ukur_audio_dalam.py all [--jobs 2] [--only id8,id8] [--force]
# Semua angka sumber-campuran adalah PERKIRAAN (tanpa pemisahan stem). Kalibrasi dilakukan pada ep4 yang punya stem (`kalibrasi`).
import os, sys, json, glob, re, subprocess, tempfile, time, math
os.environ.setdefault('OMP_NUM_THREADS', '1'); os.environ.setdefault('OPENBLAS_NUM_THREADS', '1'); os.environ.setdefault('MKL_NUM_THREADS', '1')
import numpy as np

ROOT = '/root/gajelu'; OUT = ROOT + '/analisa_ref/audio_dalam'
SR = 32000; HOP = 320; NFFT = 1024          # frame 10 ms
BANDS = {'sub': (30, 90), 'bass': (90, 250), 'mid': (250, 2000), 'pres': (2000, 5000), 'sib': (5000, 9000), 'air': (9000, 15500)}


def catalog():
    """daftar video: (id8, path, grup, file kata, tipe kata)"""
    L = []
    seen = set()
    for p in sorted(glob.glob(ROOT + '/ref_video/v/Referensi Detektif/AhaTik_kacaurus_*.mp4')):
        i8 = os.path.basename(p)[16:24]
        if i8 == '86e02a8a': continue                                # salinan 77b2d48a
        stt = glob.glob(ROOT + f'/analisa_ref/kamera/stt_kata/AhaTik_kacaurus_{i8}*.json')
        L.append(dict(id=i8, path=p, grup='K', words=(stt[0] if stt else OUT + f'/stt/{i8}_words.json'), wtype='scribe' if stt else 'whisper2'))
    for p in sorted(glob.glob(ROOT + '/ref_video/v2/*.mp4')):
        i8 = os.path.basename(p)[:8]
        if i8 == 'ba7e4601': continue                                # = 61c4cbe9 (berkas identik)
        L.append(dict(id=i8, path=p, grup='K2', words=ROOT + f'/analisa_ref/konteks/{i8}_words.json', wtype='whisper'))
    for n in (1, 2, 3):
        L.append(dict(id=f'ep4_p{n}', path=ROOT + f'/out/ep4_p{n}_final_hp.mp4', grup='EP4', words=ROOT + f'/audio4/part{n}_words.json', wtype='ep4'))
    return L


def load_words(v):
    """-> list [(start, end, text)] terurut"""
    if v['wtype'] == 'scribe':
        d = json.load(open(v['words'])); return [(float(a), float(b), str(t)) for a, b, t, *_ in d if str(t).strip()]
    if v['wtype'] == 'ep4':
        d = json.load(open(v['words'])); return [(float(w['start']), float(w['end']), w['text']) for w in d]
    d = json.load(open(v['words'])); return [(float(w[0]), float(w[1]), str(w[2])) for w in d['words']]


def _js(o):
    if isinstance(o, (np.floating,)): return float(o)
    if isinstance(o, (np.integer,)): return int(o)
    if isinstance(o, (np.bool_,)): return bool(o)
    if isinstance(o, np.ndarray): return o.tolist()
    if isinstance(o, set): return sorted(o)
    raise TypeError(type(o))


def sh(cmd, **kw): return subprocess.run(['nice', '-n', '19'] + cmd, **kw)


# ----------------------------------------------------------------------------------------------- stt
def do_stt(v):
    if os.path.exists(v['words']): return
    from faster_whisper import WhisperModel
    m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
    r = sh(['ffmpeg', '-loglevel', 'error', '-i', v['path'], '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True)
    audio = np.frombuffer(r.stdout, dtype=np.float32)
    seg, info = m.transcribe(audio, language='id', word_timestamps=True, vad_filter=False, beam_size=1)
    W = []
    for s in seg:
        for w in (s.words or []): W.append([round(w.start, 2), round(w.end, 2), w.word.strip(), round(w.probability, 2)])
    json.dump({'video': os.path.basename(v['path']), 'lang': 'id', 'dur': len(audio) / 16000, 'words': W}, open(v['words'], 'w'), ensure_ascii=False)
    print('stt ok', v['id'], len(W), flush=True)


# ----------------------------------------------------------------------------------------------- cuts
def do_cuts(v):
    f = f"{OUT}/cuts/{v['id']}.json"
    if os.path.exists(f): return
    W, H = 64, 112
    p = subprocess.Popen(['nice', '-n', '19', 'ffmpeg', '-loglevel', 'error', '-i', v['path'], '-an', '-vf', f'fps=30,scale={W}:{H},format=gray', '-f', 'rawvideo', '-'],
                         stdout=subprocess.PIPE, bufsize=W * H * 64)
    prev = None; d = []
    while True:
        b = p.stdout.read(W * H)
        if len(b) < W * H: break
        fr = np.frombuffer(b, np.uint8).astype(np.float32)
        d.append(0.0 if prev is None else float(np.abs(fr - prev).mean())); prev = fr
    p.wait(); d = np.array(d)
    # sumber 22,5 fps diduplikasi ke 30 fps: perubahan nyata hanya pada sebagian frame. Potongan = lonjakan besar yang unik.
    cuts = []
    n = len(d)
    for i in range(2, n - 2):
        loc = np.r_[d[max(0, i - 8):i], d[i + 1:i + 9]]
        ref = np.percentile(loc, 90) if len(loc) else 0
        if d[i] > 14 and d[i] > 3.0 * ref + 4 and d[i] >= d[i - 1] and d[i] >= d[i + 1]:
            if not cuts or (i / 30 - cuts[-1]) > 0.25: cuts.append(round(i / 30, 3))
    json.dump({'id': v['id'], 'fps': 30, 'n': n, 'dur': n / 30, 'cuts': cuts, 'diff_p50': float(np.median(d)), 'diff_p99': float(np.percentile(d, 99))}, open(f, 'w'))
    print('cuts ok', v['id'], len(cuts), flush=True)


# ----------------------------------------------------------------------------------------------- util ukur
def decode(path, ac=2, sr=SR, ss=None, t=None):
    cmd = ['ffmpeg', '-loglevel', 'error'] + (['-ss', str(ss)] if ss else []) + ['-i', path] + (['-t', str(t)] if t else []) + ['-vn', '-ac', str(ac), '-ar', str(sr), '-f', 'f32le', '-']
    r = sh(cmd, capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32)
    return x.reshape(-1, ac) if ac > 1 else x


def ebur128(path):
    r = sh(['ffmpeg', '-nostats', '-hide_banner', '-v', 'verbose', '-i', path, '-vn', '-af', 'ebur128=peak=true:framelog=verbose', '-f', 'null', '-'],
           capture_output=True, text=True).stderr
    st = []
    for m in re.finditer(r't:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.inf]+)\s+S:\s*(-?[\d.inf]+)', r):
        try: st.append((float(m.group(1)), float(m.group(2)), float(m.group(3))))
        except ValueError: pass
    summ = r[r.rfind('Summary:'):]
    g = lambda k: float(re.search(k + r':\s*(-?[\d.]+)', summ).group(1))
    return {'I_lufs': g(r'I'), 'LRA_lu': g(r'LRA'), 'true_peak_dbfs': g(r'Peak')}, st


def probe(path):
    r = sh(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,sample_rate,channels,bit_rate:format=duration', '-of', 'json', path], capture_output=True, text=True)
    j = json.loads(r.stdout); s = j['streams'][0]
    return dict(codec=s['codec_name'], sr=int(s['sample_rate']), ch=int(s['channels']), kbps=round(int(s.get('bit_rate', 0)) / 1000, 1), dur=float(j['format']['duration']))


def dB(p): return 10 * np.log10(np.maximum(p, 1e-12))


def pct(a, ps=(10, 50, 90)):
    a = np.asarray(a, float)
    return {f'p{p}': (round(float(np.percentile(a, p)), 3) if len(a) else None) for p in ps}


def spectro(x):
    """-> L (dBFS RMS 32 ms), S power (nfr, 513), tt (s)"""
    nfr = 1 + (len(x) - NFFT) // HOP
    win = np.hanning(NFFT).astype(np.float32)
    S = np.empty((nfr, NFFT // 2 + 1), np.float32); L = np.empty(nfr, np.float32)
    for a in range(0, nfr, 3000):
        b = min(nfr, a + 3000)
        seg = x[np.arange(NFFT)[None, :] + HOP * np.arange(a, b)[:, None]]
        L[a:b] = 10 * np.log10((seg ** 2).mean(1) + 1e-12)
        S[a:b] = np.abs(np.fft.rfft(seg * win, axis=1)) ** 2
    return L, S, np.arange(nfr) * (HOP / SR) + NFFT / 2 / SR


def rng_idx(tt, a, b):
    return int(np.searchsorted(tt, a)), int(np.searchsorted(tt, b))


def f0_words(x, words):
    """f0 median (Hz) per word via autokorelasi (16 kHz); None bila tak bersuara"""
    from scipy.signal import decimate
    y = decimate(x, 2, ftype='fir', zero_phase=True).astype(np.float32); sr = SR // 2
    fl = 512; lo, hi = int(sr / 400), int(sr / 70); out = []
    for (s, e, _t) in words:
        a = int(s * sr); b = int(e * sr)
        if b - a < fl: out.append(None); continue
        pos = np.arange(a, b - fl, 160)
        if len(pos) == 0: out.append(None); continue
        fr = y[pos[:, None] + np.arange(fl)[None, :]]; fr = fr - fr.mean(1, keepdims=True)
        F = np.fft.rfft(fr * np.hanning(fl), 1024, axis=1); ac = np.fft.irfft(np.abs(F) ** 2, 1024, axis=1)[:, :hi + 1]
        ac = ac / (ac[:, :1] + 1e-9)
        seg = ac[:, lo:hi + 1]; k = seg.argmax(1); r = seg.max(1)
        ok = (r > 0.55) & (fr.std(1) > 0.01)
        f = sr / (k[ok] + lo)
        out.append(float(np.median(f)) if ok.sum() >= 2 else None)
    return out


def phrases_of(words, gap=0.35):
    P = []; cur = [words[0]]
    for w in words[1:]:
        if w[0] - cur[-1][1] >= gap: P.append(cur); cur = [w]
        else: cur.append(w)
    P.append(cur); return P


def detect_events(L, S, tt, f, gapm, speechm):
    """-> daftar kejadian non-VO (kandidat SFX): dict t, kinds, in_speech, D (dB), fitur & kelas"""
    from scipy.signal import find_peaks
    def band(lo, hi): return dB(S[:, (f >= lo) & (f < hi)].sum(1))
    X = {'brd': band(100, 15500), 'low': band(30, 90), 'hf': band(9000, 15500)}
    thr = {'brd': 7.0, 'low': 9.0, 'hf': 10.0}
    n = len(L); ev = {}
    cs = {k: np.cumsum(np.r_[0, v]) for k, v in X.items()}
    for k, v in X.items():
        base = np.full(n, np.nan); i = np.arange(15, n - 8)
        base[i] = (cs[k][i - 2] - cs[k][i - 15]) / 13.0
        w5 = np.lib.stride_tricks.sliding_window_view(v, 5).max(1)         # w5[r] = max v[r:r+5]; maks v[i+1:i+6] = w5[i+1]
        mx = np.full(n, np.nan); mx[:n - 5] = w5[1:]
        D = mx - base; D = np.nan_to_num(D, nan=0.0); base_ok = np.nan_to_num(base, nan=-99) > -75
        pk, _ = find_peaks(D, height=thr[k], distance=12)
        for i0 in pk:
            ts = tt[i0]
            sp = bool(speechm[i0:i0 + 5].any() or speechm[max(0, i0 - 2)])
            ing = bool(gapm[max(0, i0 - 3):i0 + 10].all()) and base_ok[i0]
            if k == 'brd' and not ing: continue            # lonjakan sebarang pita di dalam bicara = suku kata, bukan SFX
            if k == 'hf' and not ing: continue             # desis (s, sy) bicara
            if k == 'low' and not base_ok[i0]: continue
            if ts < 0.25: continue
            if k == 'low' and not ing and D[i0] < 12.0: continue          # sub-bass di dalam bicara: harus kuat (plosif/suara berat VO menipu)
            ev.setdefault(round(ts, 2), {'t': round(float(ts), 3), 'kinds': set(), 'in_speech': sp, 'in_gap': ing, 'D': 0.0, 'i0': int(i0)})
            e = ev[round(ts, 2)]; e['kinds'].add(k); e['D'] = max(e['D'], float(D[i0]))
    E = sorted(ev.values(), key=lambda e: e['t'])
    M = []
    for e in E:                                              # gabung yang berdekatan < 0.12 s
        if M and e['t'] - M[-1]['t'] < 0.12: M[-1]['kinds'] |= e['kinds']; M[-1]['D'] = max(M[-1]['D'], e['D']); M[-1]['in_speech'] |= e['in_speech']; M[-1]['in_gap'] |= e['in_gap']
        else: M.append(e)
    # fitur & kelas
    Lb = X['brd']
    for e in M:
        i0 = e['i0']; a = max(0, i0 - 30); pre = np.median(S[a:max(a + 1, i0 - 4)], 0) if i0 > 6 else S[0]
        post = S[i0:i0 + 15].mean(0); Ed = np.maximum(post - pre, 0)
        m = (f >= 60) & (f < 15500); tot = Ed[m].sum() + 1e-12
        e['centroid'] = float((Ed[m] * f[m]).sum() / tot); e['lowfrac'] = float(Ed[(f >= 30) & (f < 150)].sum() / tot); e['hifrac'] = float(Ed[f >= 5000].sum() / tot)
        sm = np.convolve(Ed, np.ones(5) / 5, 'same'); mm = (f >= 300) & (f < 8000)
        e['peaky'] = float(10 * np.log10((sm[mm].max() + 1e-12) / (np.median(Ed[mm]) + 1e-12)))
        seg = Lb[i0:i0 + 150]; base = float(np.mean(Lb[max(0, i0 - 15):max(1, i0 - 2)])); pkv = float(seg[:12].max()) if len(seg) else base; D = max(pkv - base, 1e-3)
        j = int(np.argmax(seg[:12])) if len(seg) else 0
        below = np.where(seg[j:] <= base + 0.3 * D)[0]; e['decay_s'] = round(float(below[0] * 0.01) if len(below) else 1.5, 2)
        e['peak_db'] = round(float(pkv), 1); e['over_bed_db'] = round(float(D), 1)
        c, lf, hf, pk_, dc = e['centroid'], e['lowfrac'], e['hifrac'], e['peaky'], e['decay_s']
        if lf > 0.5 and dc >= 0.8: kl = 'boom/dengung'
        elif lf > 0.45: kl = 'benturan/dug'
        elif pk_ > 17 and dc > 0.2 and c > 700: kl = 'ding/denting tonal'
        elif dc < 0.12 and c > 800: kl = 'pop/klik'
        elif hf > 0.45 and dc < 0.3: kl = 'tik/desis tinggi'
        elif dc < 0.6: kl = 'foley/kebisingan pendek'
        else: kl = 'sapuan/swell panjang'
        e['kelas'] = kl; e['kinds'] = sorted(e['kinds']); del e['i0']
    # periodik (ketukan musik) untuk kejadian low
    lows = [e for e in M if 'low' in e['kinds']]
    for k in range(len(lows)):
        win = lows[max(0, k - 3):k + 4]
        if len(win) >= 5:
            ts = np.array([w['t'] for w in win]); d = np.diff(ts)
            if d.std() / d.mean() < 0.12: lows[k]['periodik'] = True
    return M


def gliss_scan(S, f, tt, speechm):
    """cari nada meluncur (slide/boing/riser tonal) dan nada tahan di luar bicara: punggung spektral kontinu 250-7000 Hz"""
    lo, hi = np.searchsorted(f, 250), np.searchsorted(f, 7000)
    sm = np.apply_along_axis(lambda r: np.convolve(r, np.ones(3) / 3, 'same'), 1, S[:, lo:hi]) if False else (S[:, lo:hi] + np.roll(S[:, lo:hi], 1, 1) + np.roll(S[:, lo:hi], -1, 1)) / 3
    k = sm.argmax(1); pv = sm[np.arange(len(sm)), k]; med = np.median(sm, 1) + 1e-12
    prom = 10 * np.log10(pv / med + 1e-12)
    fr = f[lo + k]
    sp = np.convolve(speechm.astype(float), np.ones(21) / 21, 'same') > 0.05             # bicara +-0.1 s
    ok = (prom > 18) & ~sp
    out = []; n = len(ok); i = 0
    while i < n:
        if ok[i]:
            j = i
            while j + 1 < n and ok[j + 1] and abs(np.log2(fr[j + 1] / fr[j])) <= 0.12: j += 1
            if j - i + 1 >= 25:
                d = float(np.log2(fr[j - 2:j + 1].mean() / fr[i:i + 3].mean()))
                kind = 'nada meluncur naik' if d >= 0.5 else 'nada meluncur turun' if d <= -0.5 else ('nada tahan' if abs(d) < 0.2 else 'nada bergerak sedikit')
                out.append({'t0': round(float(tt[i]), 2), 't1': round(float(tt[j]), 2), 'dur_s': round((j - i + 1) * 0.01, 2), 'f0_hz': round(float(fr[i:i + 3].mean())), 'f1_hz': round(float(fr[j - 2:j + 1].mean())), 'oktaf': round(d, 2), 'kelas': kind, 'prom_db': round(float(prom[i:j + 1].mean()), 1)})
            i = j + 1
        else: i += 1
    return out


def vad_active(Eb):
    """VAD dari energi pita bicara (dB, 10 ms): ambang adaptif antara lantai bed (p5) dan level bicara (p90) dalam jendela 6 s; isi celah < 0.12 s"""
    n = len(Eb); act = np.zeros(n, bool); step = 50
    sm = np.convolve(Eb, np.ones(3) / 3, 'same')
    for c in range(0, n, step):
        a, b = max(0, c - 300), min(n, c + 300 + step); seg = sm[a:b]
        hi, lo = np.percentile(seg, 90), np.percentile(seg, 5)
        thr = hi - 25.0 if hi - lo > 45 else lo + 0.45 * (hi - lo)
        act[c:c + step] = sm[c:c + step] > thr
    # isi celah < 12 frame, buang aktif < 6 frame
    i = 0
    while i < n:
        if not act[i]:
            j = i
            while j < n and not act[j]: j += 1
            if i > 0 and j < n and j - i < 12: act[i:j] = True
            i = j
        else: i += 1
    i = 0
    while i < n:
        if act[i]:
            j = i
            while j < n and act[j]: j += 1
            if j - i < 6: act[i:j] = False
            i = j
        else: i += 1
    return act


def vad_stats(act, tt, dur):
    n = len(act); runs = []; i = 0
    while i < n:
        j = i
        while j < n and act[j] == act[i]: j += 1
        runs.append((bool(act[i]), float(tt[i]) - 0.016, (j - i) * 0.01)); i = j
    gaps = [(t0, d) for a, t0, d in runs if not a and t0 > 0.05 and t0 + d < dur - 0.3]
    gd = np.array([d for t0, d in gaps]) if gaps else np.array([0.0])
    per = lambda th: round(float((gd >= th).sum() / (dur / 60)), 2)
    ph_start = np.array([t0 + d for t0, d in gaps if d >= 0.2]); ph_end = np.array([t0 for t0, d in gaps if d >= 0.2])
    return {'aktif_frac': round(float(act.mean()), 3), 'n_jeda_>=0.15': int((gd >= 0.15).sum()), 'per_menit_>=0.2': per(0.2), 'per_menit_>=0.35': per(0.35), 'per_menit_>=0.5': per(0.5), 'per_menit_>=0.8': per(0.8), 'per_menit_>=1.2': per(1.2),
            'jeda_s': pct(gd[gd >= 0.15], (10, 25, 50, 75, 90)), 'jeda_terpanjang_s': round(float(gd.max()), 2)}, ph_start, ph_end, gaps


def riser_scan(L, tt, speechm, dur):
    """cari riser/whoosh/swell di jendela tanpa kata (0.7-3 s)"""
    out = []
    step = 20  # 0.2 s
    Ls = np.convolve(L, np.ones(10) / 10, 'same')[::step]; ts = tt[::step]; sp = np.array([speechm[i:i + step].mean() for i in range(0, len(L), step)])[:len(Ls)]
    n = len(Ls); i = 0
    while i < n - 4:
        j = i
        while j < n and sp[j] < 0.2: j += 1
        if j - i >= 4:
            seg = Ls[i:j]; tm = ts[i:j]
            k = int(np.argmax(seg)); up = seg[k] - seg[:k + 1].min(); dn = seg[k] - seg[k:].min()
            if 0 < k < len(seg) - 1 and up >= 8 and dn >= 8 and 0.4 <= (j - i) * 0.2 <= 2.5: out.append({'t0': round(float(tm[0]), 2), 't1': round(float(tm[-1]), 2), 'kelas': 'whoosh/swell naik-turun', 'naik_db': round(float(up), 1)})
            elif k >= len(seg) - 2 and up >= 8 and (j - i) * 0.2 >= 0.6: out.append({'t0': round(float(tm[0]), 2), 't1': round(float(tm[-1]), 2), 'kelas': 'riser', 'naik_db': round(float(up), 1)})
        i = j + 1
    return out

# ----------------------------------------------------------------------------------------------- ukur utama
def do_ukur(v):
    pr = probe(v['path']); dur = pr['dur']
    loud, st = ebur128(v['path'])
    X2 = decode(v['path'], 2); x = X2.mean(1).astype(np.float32); N = len(x); dur_a = N / SR
    words = [w for w in load_words(v) if w[0] < dur_a + 1]
    words = sorted(words)
    L, S, tt = spectro(x); nfr = len(L); f = np.fft.rfftfreq(NFFT, 1 / SR)
    def band(lo, hi): return dB(S[:, (f >= lo) & (f < hi)].sum(1))
    # ---- stereo & kodek
    mid = (X2[:, 0] + X2[:, 1]) / 2; side = (X2[:, 0] - X2[:, 1]) / 2
    stereo = {'side_vs_mid_db': round(float(10 * np.log10((side ** 2).mean() + 1e-12) - 10 * np.log10((mid ** 2).mean() + 1e-12)), 1),
              'corr_lr': round(float(np.corrcoef(X2[::7, 0], X2[::7, 1])[0, 1]), 3) if X2[:, 0].std() > 0 else None}
    ltas = dB(S.mean(0)); pk = ltas[(f > 100)].max()
    # frekuensi tertinggi dengan LTAS > puncak-65 dB (potongan lowpass kodek)
    hi_idx = np.where(ltas > pk - 65)[0]; cutoff = float(f[hi_idx.max()]) if len(hi_idx) else None
    # ---- topeng bicara & jeda
    speech = np.zeros(nfr, bool)
    for (s, e, _t) in words:
        a, b = rng_idx(tt, s - 0.02, e + 0.03); speech[a:b] = True
    gaps = []; wl = len(words)
    for i in range(wl - 1):
        g0, g1 = words[i][1], words[i + 1][0]
        if g1 - g0 >= 0.30: gaps.append((g0 + 0.15, g1 - 0.10, g1 - g0))
    if wl:
        if words[0][0] >= 0.5: gaps.append((0.05, words[0][0] - 0.06, words[0][0]))
        if dur_a - words[-1][1] >= 0.5: gaps.append((words[-1][1] + 0.12, dur_a - 0.02, dur_a - words[-1][1]))
    gapm = np.zeros(nfr, bool)
    for (a, b, _g) in gaps:
        ia, ib = rng_idx(tt, a, b); gapm[ia:ib] = True
    spf = speech & ~gapm
    r = {'id': v['id'], 'grup': v['grup'], 'file': os.path.basename(v['path']), 'dur_s': round(dur, 2), 'audio_s': round(dur_a, 3), 'codec': pr, 'hf_cutoff_hz': cutoff, 'stereo': stereo, **{k: round(vv, 2) for k, vv in loud.items()}}
    r['n_words'] = wl; r['kata_per_s'] = round(wl / dur_a, 2)
    # ---- kurva loudness: 100 ms ebur128 -> sampel tiap 1 s, dan 5 s per segmen
    stS = np.array([(a, c) for a, b, c in st]); stM = np.array([(a, b) for a, b, c in st])
    r['kurva_short_term_1s'] = [[round(float(a), 1), round(float(c), 1)] for a, c in stS[::10]] if len(stS) else []
    import pyloudnorm as pyln
    meter = pyln.Meter(SR); seg5 = []
    for t0 in np.arange(0, dur_a - 0.5, 5.0):
        a, b = int(t0 * SR), int(min(dur_a, t0 + 5.0) * SR)
        try: lu = float(meter.integrated_loudness(X2[a:b]))
        except Exception: lu = -70.0
        if not np.isfinite(lu): lu = -70.0
        ia, ib = rng_idx(tt, t0, t0 + 5.0)
        nw = sum(1 for w in words if t0 <= w[0] < t0 + 5.0)
        gl = L[ia:ib][gapm[ia:ib]]
        seg5.append({'t0': round(float(t0), 1), 'lufs': round(max(lu, -70.0), 1), 'speech_frac': round(float(speech[ia:ib].mean()), 2), 'words': nw,
                     'gap_level_dbfs': (round(float(np.median(gl)), 1) if len(gl) > 5 else None), 'sample_peak_dbfs': round(float(20 * np.log10(np.abs(X2[a:b]).max() + 1e-9)), 1)})
    r['seg5'] = seg5
    lu_s = np.array([s_['lufs'] for s_ in seg5]); r['lufs_5s'] = {**pct(lu_s, (5, 25, 50, 75, 95)), 'std': round(float(lu_s.std()), 2), 'range_p95_p5': round(float(np.percentile(lu_s, 95) - np.percentile(lu_s, 5)), 2)}
    if not len(words): return r
    # ---- VO vs bed
    Lw = L[spf]; Lg = L[gapm]
    sp_lvl = float(np.median(Lw[Lw > np.percentile(Lw, 40)])) if len(Lw) > 20 else None
    gp_lvl = float(np.median(Lg)) if len(Lg) > 20 else None
    r['vo_bed'] = {'speech_level_dbfs_med': round(sp_lvl, 1) if sp_lvl is not None else None, 'gap_level_dbfs_med': round(gp_lvl, 1) if gp_lvl is not None else None,
                   'vo_over_gap_db': round(sp_lvl - gp_lvl, 1) if (sp_lvl is not None and gp_lvl is not None) else None, 'gap_frames_s': round(float(gapm.sum() * 0.01), 1),
                   'gap_level_vs_lufs_lu': round(gp_lvl - loud['I_lufs'], 1) if gp_lvl is not None else None, 'speech_level_vs_lufs_lu': round(sp_lvl - loud['I_lufs'], 1) if sp_lvl is not None else None}
    low = band(30, 100); lowd = {}
    if gapm.sum() > 100 and spf.sum() > 100:
        lowd['sub_gap_minus_speech_db'] = round(float(np.median(low[gapm]) - np.median(low[spf])), 2)
    # lintasan sub-bass di sekitar tepi jeda (gap >= 0.8 s)
    tr_st, tr_en = [], []
    for i in range(wl - 1):
        g0, g1 = words[i][1], words[i + 1][0]
        if g1 - g0 >= 0.8:
            a, b = rng_idx(tt, g0 - 0.4, g0 + 0.8)
            if b - a == 120: tr_st.append(L[a:b])
            a, b = rng_idx(tt, g1 - 0.8, g1 + 0.4)
            if b - a == 120: tr_en.append(L[a:b])
    if len(tr_st) >= 5:
        A = np.median(np.array(tr_st), 0); B = np.median(np.array(tr_en), 0)
        ref = np.median(A[70:100]); sp0 = np.median(A[10:35])                                 # level di dalam jeda (steady) vs sebelum jeda (kata)
        lowd.update({'n_gap_trace': len(tr_st), 'trace_depth_db': round(float(ref - sp0), 2),
                     'rise_90_s': round(float(next((i * 0.01 - 0.4 for i in range(40, 120) if A[i] >= sp0 + 0.9 * (ref - sp0)), np.nan)), 2) if ref - sp0 > 0.8 else None,
                     'trace_start': [round(float(q), 1) for q in A[::10]], 'trace_end': [round(float(q), 1) for q in B[::10]]})
    # kenaikan bed di dalam jeda: rata-rata L(0.5-0.7 s setelah kata) - L(0.15-0.3 s). Ducker dengan release panjang menaikkan bed pelan di jeda.
    Lt_ = L; rise = []; riseb = []
    for i in range(wl - 1):
        g0, g1 = words[i][1], words[i + 1][0]
        if g1 - g0 >= 0.8:
            a1 = rng_idx(tt, g0 + 0.15, g0 + 0.30); a2 = rng_idx(tt, g0 + 0.50, g0 + 0.70)
            rise.append(float(np.mean(Lt_[a2[0]:a2[1]]) - np.mean(Lt_[a1[0]:a1[1]]))); riseb.append(float(np.mean(low[a2[0]:a2[1]]) - np.mean(low[a1[0]:a1[1]])))
    r2 = []
    for i in range(wl - 1):
        g0, g1 = words[i][1], words[i + 1][0]
        if g1 - g0 >= 0.6:
            a1 = rng_idx(tt, g0 + 0.12, g0 + 0.27); a2 = rng_idx(tt, g0 + 0.38, g0 + 0.50); r2.append(float(np.mean(Lt_[a2[0]:a2[1]]) - np.mean(Lt_[a1[0]:a1[1]])))
    lowd['rise2_n'] = len(r2); lowd['rise2_all_db'] = [round(q, 2) for q in r2]
    lowd['gap>=0.8s_n'] = len(rise); lowd['rise_all_db'] = [round(q, 2) for q in rise]
    if len(rise) >= 3: lowd['bed_naik_di_jeda_0.5-0.7_vs_0.15-0.3_s_db'] = pct(rise, (25, 50, 75)); lowd['sub_naik_di_jeda_db'] = pct(riseb, (25, 50, 75))
    r['ducking_proxy'] = lowd
    # ---- spektrum VO (LTAS di frame kata yang aktif)
    act = spf & (L > np.percentile(L[spf], 40)) if spf.sum() > 50 else spf
    lt = S[act].mean(0) if act.sum() > 20 else None
    edges = [(30, 80), (80, 150), (150, 300), (300, 600), (600, 1200), (1200, 2400), (2400, 4800), (4800, 9600), (9600, 15500)]
    if lt is not None:
        bp = [dB(lt[(f >= a) & (f < b)].sum()) for a, b in edges]; ref = bp[4]
        rel = {f'{a}-{b}': round(float(q - ref), 1) for (a, b), q in zip(edges, bp)}
        cen = float((lt[(f > 300) & (f < 8000)] * f[(f > 300) & (f < 8000)]).sum() / lt[(f > 300) & (f < 8000)].sum())
        r['vo_spektrum'] = {'rel_600_1200_db': rel, 'lowcut_db(30-80 vs 300-600)': round(bp[0] - bp[3], 1), 'warmth_db(150-300 vs 600-1200)': round(bp[2] - bp[4], 1),
                            'presence_db(2.4-4.8k vs 600-1200)': round(bp[6] - bp[4], 1), 'sibilance_db(4.8-9.6k vs 2.4-4.8k)': round(bp[7] - bp[6], 1), 'air_db(9.6-15.5k vs 600-1200)': round(bp[8] - bp[4], 1),
                            'centroid_300_8k_hz': round(cen, 0), 'n_frames': int(act.sum())}
        # sibilance puncak per kata
        sib = band(4800, 9600) - band(600, 2400); r['vo_spektrum']['sib_minus_mid_p95_db'] = round(float(np.percentile(sib[spf], 95)), 1)
    # ---- crest & dinamika kata
    cr = []
    for (s, e, _t) in words:
        if e - s < 0.15: continue
        seg = x[int(s * SR):int(e * SR)]
        if len(seg) < 100: continue
        rm = np.sqrt((seg.astype(np.float64) ** 2).mean() + 1e-12)
        if rm > 1e-3: cr.append(20 * np.log10(np.abs(seg).max() / rm))
    L5 = np.convolve(10 ** (L / 10), np.ones(5) / 5, 'same'); L5 = dB(L5)
    wd = L5[spf]
    r['vo_dinamika'] = {'crest_kata_db': pct(cr, (10, 50, 90)), 'rentang_50ms_p95_p10_db': round(float(np.percentile(wd, 95) - np.percentile(wd, 10)), 1) if len(wd) > 30 else None,
                        'rentang_50ms_p95_p50_db': round(float(np.percentile(wd, 95) - np.percentile(wd, 50)), 1) if len(wd) > 30 else None,
                        'plr_db(sample_peak - speech_level)': round(float(20 * np.log10(np.abs(x).max() + 1e-9) - sp_lvl), 1) if sp_lvl is not None else None}
    # ---- reverb/ruang (pita 300-4k): dari frame terakhir yang masih dalam 3 dB puncak akhir kata, waktu jatuh 9 dB dan 15 dB (batas bawah = lantai bed)
    Em = band(300, 4000); ta, tb, rej = [], [], 0
    for i in range(wl - 1):
        e0 = words[i][1]; g1 = words[i + 1][0]
        if g1 - e0 < 0.45: continue
        a, b = rng_idx(tt, e0 - 0.25, e0 + 0.05); pk_ = float(Em[a:b].max())
        a2, b2 = rng_idx(tt, e0 - 0.25, e0 + 0.30); k = a2 + int(np.where(Em[a2:b2] >= pk_ - 3)[0].max())
        fa, fb = rng_idx(tt, e0 + 0.30, g1 - 0.05); fl = float(np.median(Em[fa:fb])) if fb - fa > 4 else None
        if fl is None or fl > pk_ - 16: rej += 1; continue
        def fall(d):
            j = np.where(Em[k:k + 80] <= pk_ - 3 - d)[0]
            return float(j[0] * 0.01) if len(j) else 0.8
        ta.append(fall(9))
        if fl < pk_ - 24: tb.append(fall(15))
    r['vo_ruang'] = {'n': len(ta), 'n_15dB': len(tb), 'ditolak_lantai_terlalu_tinggi': rej, 't_jatuh_9dB_s': pct(ta, (25, 50, 75)), 't_jatuh_15dB_s': pct(tb, (25, 50, 75))}
    # ---- VAD audio (tanpa transkrip): jeda antar frasa dari energi 250-4000 Hz
    Eb_ = band(250, 4000); act = vad_active(Eb_); vs, ps_a, pe_a, vgaps = vad_stats(act, tt, dur_a); r['vad'] = vs
    r['_vad_ps'] = [round(float(q), 3) for q in ps_a]; r['_vad_pe'] = [round(float(q), 3) for q in pe_a]
    gl_ = {}
    for nm, (lo_, hi_) in {'A_0.25-0.4s': (0.25, 0.4), 'B_0.4-0.7s': (0.4, 0.7), 'C_>=0.7s': (0.7, 99)}.items():
        vv = []
        for t0_, d_ in vgaps:
            if lo_ <= d_ < hi_:
                a_, b_ = rng_idx(tt, t0_ + 0.12, t0_ + d_ - 0.04)
                if b_ - a_ >= 3: vv.append(float(np.mean(L[a_:b_])))
        gl_[nm] = {'n': len(vv), 'median_dbfs': round(float(np.median(vv)), 2) if vv else None}
    gl_['B_minus_A_db'] = round(gl_['B_0.4-0.7s']['median_dbfs'] - gl_['A_0.25-0.4s']['median_dbfs'], 2) if gl_['B_0.4-0.7s']['n'] >= 8 and gl_['A_0.25-0.4s']['n'] >= 8 else None
    gl_['C_minus_A_db'] = round(gl_['C_>=0.7s']['median_dbfs'] - gl_['A_0.25-0.4s']['median_dbfs'], 2) if gl_['C_>=0.7s']['n'] >= 8 and gl_['A_0.25-0.4s']['n'] >= 8 else None
    r['gap_nivo_vs_durasi'] = gl_
    # ---- jeda/napas
    gp = np.array([max(0.0, words[i + 1][0] - words[i][1]) for i in range(wl - 1)]); tspan = max(words[-1][1] - words[0][0], 1)
    gpp = gp[gp >= 0.12]
    kind = {'akhir_kalimat': [], 'koma': [], 'tanpa_tanda': []}
    for i in range(wl - 1):
        t = words[i][2].strip(); g = gp[i]
        if g < 0.12: continue
        (kind['akhir_kalimat'] if t[-1:] in '.?!' else kind['koma'] if t[-1:] in ',;:' else kind['tanpa_tanda']).append(g)
    per_min = lambda th: round(float((gp >= th).sum() / tspan * 60), 2)
    ph = phrases_of(words, 0.35)
    r['jeda'] = {'jeda>=0.12_per_menit': per_min(0.12), '>=0.2': per_min(0.2), '>=0.35': per_min(0.35), '>=0.5': per_min(0.5), '>=0.8': per_min(0.8), '>=1.2': per_min(1.2), '>=2.0': per_min(2.0),
                 'gap_persen': pct(gpp, (10, 25, 50, 75, 90, 99)), 'median_akhir_kalimat_s': round(float(np.median(kind['akhir_kalimat'])), 2) if kind['akhir_kalimat'] else None,
                 'median_koma_s': round(float(np.median(kind['koma'])), 2) if kind['koma'] else None, 'median_tanpa_tanda_s': round(float(np.median(kind['tanpa_tanda'])), 2) if kind['tanpa_tanda'] else None,
                 'n_akhir_kalimat': len(kind['akhir_kalimat']), 'frasa_durasi_s': pct([p[-1][1] - p[0][0] for p in ph], (10, 50, 90)), 'kata_per_frasa_med': float(np.median([len(p) for p in ph])),
                 'bicara_frac': round(float(sum(w[1] - w[0] for w in words) / dur_a), 3), 'kata_per_detik_bicara': round(wl / max(1e-6, sum(w[1] - w[0] for w in words)), 2),
                 'awal_kata_pertama_s': round(words[0][0], 2), 'akhir_kata_terakhir_s': round(words[-1][1], 2), 'ekor_setelah_kata_terakhir_s': round(dur_a - words[-1][1], 2)}
    # napas: dengusan noise 1.5-6 kHz di dalam jeda
    mb = band(1500, 6000); fl_ = np.exp(np.mean(np.log(S[:, (f >= 1000) & (f < 8000)] + 1e-12), 1)) / (S[:, (f >= 1000) & (f < 8000)].mean(1) + 1e-12)
    nb = 0; ngap = 0
    for (a, b, g) in gaps:
        if g < 0.3: continue
        ia, ib = rng_idx(tt, a, b)
        if ib - ia < 12: continue
        ngap += 1; seg = mb[ia:ib]; base = np.percentile(seg, 20); on = (seg > base + 8) & (fl_[ia:ib] > 0.25)
        run = 0
        for q in on:
            run = run + 1 if q else 0
            if run == 8: nb += 1
    r['napas'] = {'gap_diperiksa': ngap, 'kandidat_napas': nb, 'per_menit': round(nb / tspan * 60, 2), '_catatan': 'noise 1.5-6 kHz >=8 dB di atas lantai gap, >=80 ms; bed noisy bisa menipu'}
    # ---- kejadian non-VO (kandidat SFX)
    ev = detect_events(L, S, tt, f, gapm, speech)
    gt = float(gapm.sum() * 0.01)
    evg = [e for e in ev if e['in_gap']]; evb = [e for e in ev if not e['in_gap']]                 # evg = kejadian di jeda VO (valid); evb = dentum sub-bass di bawah/ dekat bicara (CAMPURAN VO/musik/SFX, tidak dihitung SFX)
    r['sfx'] = {'n_gap': len(evg), 'per_menit_gap': round(len(evg) / (dur_a / 60), 2), 'per_menit_per_menit_jeda': round(len(evg) / max(gt / 60, 1e-6), 2) if gt > 3 else None, 'detik_jeda_dianalisa': round(gt, 1),
                'kelas': {}, 'kelas_per_menit': {}, 'n_bass_dentum_di_luar_jeda': len(evb), 'bass_dentum_per_menit': round(len(evb) / (dur_a / 60), 2),
                'bass_dentum_periodik_frac': round(float(np.mean([bool(e.get('periodik')) for e in evb])), 3) if evb else None, 'daftar': ev,
                '_catatan': 'SFX hanya dapat dihitung di jeda VO; di bawah bicara tidak terpisahkan dari campuran (kalibrasi ep4: lihat _kalibrasi.json)'}
    for e in evg: r['sfx']['kelas'][e['kelas']] = r['sfx']['kelas'].get(e['kelas'], 0) + 1
    r['sfx']['kelas_per_menit'] = {k: round(c / (dur_a / 60), 2) for k, c in r['sfx']['kelas'].items()}
    r['sfx']['kuat_>=12dB_per_menit_jeda'] = round(sum(1 for e in evg if e['over_bed_db'] >= 12) / (dur_a / 60), 2)
    iso = evg
    ris = riser_scan(L, tt, speech, dur_a); r['riser_whoosh'] = ris
    gl = gliss_scan(S, f, tt, speech); r['nada'] = {'n': len(gl), 'per_menit': round(len(gl) / (dur_a / 60), 2), 'meluncur_per_menit': round(sum(1 for g in gl if 'meluncur' in g['kelas']) / (dur_a / 60), 2),
                                                    'tahan_per_menit': round(sum(1 for g in gl if g['kelas'] == 'nada tahan') / (dur_a / 60), 2),
                                                    'di_6s_terakhir': [g for g in gl if g['t1'] >= dur_a - 6], 'di_5s_pertama': [g for g in gl if g['t0'] < 5], 'daftar': gl[:60]}
    # ---- hening
    sil = []; q = L < -62; i = 0
    while i < nfr:
        if q[i]:
            j = i
            while j < nfr and q[j]: j += 1
            if (j - i) * 0.01 >= 0.1: sil.append([round(float(tt[i]), 2), round((j - i) * 0.01, 2)])
            i = j
        else: i += 1
    low_lvl = L < (np.percentile(L, 50) - 30)
    r['hening'] = {'frame_di_bawah_-62dBFS_(>=0.1s)': sil[:40], 'n': len(sil), 'total_s': round(sum(s_[1] for s_ in sil), 2), 'tengah_(>=2s dari tepi)': [s_ for s_ in sil if s_[0] > 2 and s_[0] + s_[1] < dur_a - 2][:20]}
    # ---- hook 0-5 s dan akhir
    def seg_stats(t0, t1):
        ia, ib = rng_idx(tt, t0, t1)
        a, b = int(t0 * SR), int(min(t1, dur_a) * SR)
        try: lu = float(meter.integrated_loudness(X2[a:b]))
        except Exception: lu = None
        return {'lufs': round(lu, 1) if lu is not None and np.isfinite(lu) else None, 'speech_frac': round(float(speech[ia:ib].mean()), 2), 'rms_dbfs': round(float(np.mean(L[ia:ib])), 1)}
    hook = seg_stats(0, 5)
    hook.update({'kata_pertama_s': round(words[0][0], 2), 'n_kata_0_5': sum(1 for w in words if w[0] < 5), 'lufs_vs_total_lu': round(hook['lufs'] - loud['I_lufs'], 1) if hook['lufs'] is not None else None,
                 'kejadian_0_5s': [{k: e[k] for k in ('t', 'kelas', 'over_bed_db', 'in_gap')} for e in ev if e['t'] < 5 and (e['in_gap'] or e['D'] >= 15)][:12], 'naik_0_1s_vs_1_5s_db': None})
    ia, ib = rng_idx(tt, 0, 1.0); ja, jb = rng_idx(tt, 1.0, 5.0); hook['naik_0_1s_vs_1_5s_db'] = round(float(np.mean(L[ia:ib]) - np.mean(L[ja:jb])), 1)
    r['hook'] = hook
    # akhir
    last_snd = float(tt[np.where(L > -55)[0].max()]) if (L > -55).any() else 0.0
    tail = {'last_sound_dbfs>-55_s': round(last_snd, 2), 'hening_ekor_s': round(dur_a - last_snd, 2), 'kata_terakhir_s': round(words[-1][1], 2),
            'lufs_3s_terakhir': seg_stats(max(0, dur_a - 3), dur_a)['lufs'], 'lufs_3_6s_sebelum_akhir': seg_stats(max(0, dur_a - 6), max(0.5, dur_a - 3))['lufs']}
    # kurva level 0.1 s pada 4 s terakhir
    ia, ib = rng_idx(tt, dur_a - 4, dur_a); tail['level_4s_terakhir_dbfs_per0.25s'] = [round(float(np.mean(L[k:k + 25])), 1) for k in range(ia, ib - 24, 25)]
    # putusan mendadak: penurunan terbesar 60 ms di 8 s terakhir
    ia, ib = rng_idx(tt, dur_a - 8, dur_a); Ls = L[ia:ib]
    if len(Ls) > 20:
        dd = Ls[6:] - Ls[:-6]; k = int(np.argmin(dd)); tail['putus_terbesar_6frame_db'] = round(float(dd[k]), 1); tail['putus_terbesar_t'] = round(float(tt[ia + k + 6]), 2)
    gap_last = (words[-1][1], dur_a)
    tail['bed_setelah_kata_terakhir_dbfs'] = round(float(np.median(L[rng_idx(tt, words[-1][1] + 0.15, min(dur_a, words[-1][1] + 1.0))[0]:rng_idx(tt, words[-1][1] + 0.15, min(dur_a, words[-1][1] + 1.0))[1]])), 1) if dur_a - words[-1][1] > 0.4 else None
    # jeda VO sebelum kalimat penutup (12 s terakhir)
    tail['jeda_vo_>=0.8s_12s_terakhir'] = [[round(words[i][1], 2), round(float(gp[i]), 2)] for i in range(wl - 1) if words[i][1] > words[-1][1] - 12 and gp[i] >= 0.8]
    ia, ib = rng_idx(tt, words[-1][1] + 0.4, dur_a - 0.3)
    if ib - ia > 100:
        Ls2 = np.convolve(L[ia:ib], np.ones(10) / 10, 'same'); k = int(np.argmax(Ls2[5:-5])) + 5; med = float(np.median(Ls2))
        tail['puncak_ekor_setelah_kata_terakhir_s'] = round(float(tt[ia + k] - words[-1][1]), 2); tail['puncak_ekor_atas_median_ekor_db'] = round(float(Ls2[k] - med), 1)
        tail['puncak_ekor_dbfs'] = round(float(Ls2[k]), 1); tail['ekor_median_dbfs'] = round(med, 1)
        tail['ekor_bump_tipe_sting(>=3dB,0.8-3.2s)'] = bool(Ls2[k] - med >= 3 and 0.8 <= tt[ia + k] - words[-1][1] <= 3.2)
        tail['ekor_durasi_di_atas_-45dBFS_s'] = round(float((L[ia:ib] > -45).sum() * 0.01), 2)
    r['akhir'] = tail
    # ---- musik: bed, tempo, kunci, mood, perubahan
    r['musik'] = analisa_musik(v, x, L, S, tt, f, gapm, gaps, speech, words, dur_a, ev)
    # ---- sinkron dengan potongan gambar & J/L-cut
    cf = f"{OUT}/cuts/{v['id']}.json"
    if os.path.exists(cf):
        r['sinkron'] = sinkron(json.load(open(cf))['cuts'], words, ev, x, dur_a, v, band(300, 4000), tt)
        cc = np.array(json.load(open(cf))['cuts']); psa = np.array(r['_vad_ps']); pea = np.array(r['_vad_pe'])
        if len(cc) and len(psa):
            dsv = np.array([psa[np.abs(psa - c).argmin()] - c for c in cc]); dev = np.array([c - pea[np.abs(pea - c).argmin()] for c in cc]); inact = np.array([bool(act[min(len(act) - 1, int(max(0, (c - 0.016)) / 0.01))]) for c in cc])
            r['sinkron']['VAD'] = {'potongan_saat_bicara_aktif_frac': round(float(inact.mean()), 3), 'awal_frasa_VAD_minus_potongan_s': pct(dsv, (10, 25, 50, 75, 90)), 'frac_potongan_dlm_0.15s_dari_awal_frasa': round(float(np.mean(np.abs(dsv) <= 0.15)), 3),
                                   'potongan_minus_akhir_frasa_VAD_s': pct(dev, (10, 25, 50, 75, 90)), 'frac_potongan_dlm_0.15s_dari_akhir_frasa': round(float(np.mean(np.abs(dev) <= 0.15)), 3), 'n_awal_frasa': int(len(psa))}
    r['stt_tipe'] = v['wtype']
    return r

# ----------------------------------------------------------------------------------------------- musik
KS_MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]); KS_MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def key_of(chroma):
    best = []
    for k in range(12):
        for nm, pf in (('mayor', KS_MAJ), ('minor', KS_MIN)):
            best.append((float(np.corrcoef(chroma, np.roll(pf, k))[0, 1]), NOTE[k] + ' ' + nm))
    best.sort(reverse=True); return best[0], best[1]


def tempo_of(S, f, tt, mask=None):
    """BPM dari ODF sub-bass (30-110 Hz) + HF (9-15.5 kHz). mask: frame yang dipakai (bool); None = semua."""
    lo = S[:, (f >= 30) & (f < 110)].sum(1); hi = S[:, (f >= 9000) & (f < 15500)].sum(1)
    odf = np.zeros(len(lo))
    for p in (lo, hi):
        lg = np.log(p + 1e-9); d = np.maximum(np.diff(lg, prepend=lg[0]), 0); d = d - np.convolve(d, np.ones(25) / 25, 'same'); odf += np.maximum(d, 0) / (d.std() + 1e-9)
    n = len(odf); F = np.fft.rfft(odf - odf.mean(), 2 * n); ac = np.fft.irfft(np.abs(F) ** 2)[:n]; ac /= ac[0] + 1e-9
    lags = np.arange(n) * 0.01; sel = (lags >= 60 / 190) & (lags <= 60 / 55)
    bpm = 60 / lags[sel]; a = ac[sel]
    # tekan oktaf: skor lag dan kelipatannya
    sc = a + 0.5 * np.interp(2 * lags[sel], lags, ac) * (2 * lags[sel] < lags[-1])
    k = int(np.argmax(sc)); k2 = int(np.argsort(sc)[-6:][0])
    order = np.argsort(-sc); cand = []
    for i in order:
        b = float(bpm[i])
        if all(abs(b - c[0]) > 4 for c in cand): cand.append((b, float(a[i])))
        if len(cand) == 3: break
    clarity = float(a[k] / (np.mean(np.abs(a)) + 1e-9))
    return {'bpm_terbaik': round(cand[0][0], 1), 'ac_terbaik': round(cand[0][1], 3), 'kandidat': [[round(b, 1), round(c, 3)] for b, c in cand], 'kejelasan': round(clarity, 2)}


def analisa_musik(v, x, L, S, tt, f, gapm, gaps, speech, words, dur_a, ev):
    out = {}
    nfr = len(L)
    # level bed per 10 s (frame jeda)
    ser = []
    for t0 in np.arange(0, dur_a, 10.0):
        ia, ib = rng_idx(tt, t0, t0 + 10)
        g = L[ia:ib][gapm[ia:ib]]
        ser.append(round(float(np.median(g)), 1) if len(g) >= 25 else None)
    out['bed_gap_per10s_dbfs'] = ser
    sv = [q for q in ser if q is not None]
    if len(sv) >= 3:
        out['bed_gap_std_db'] = round(float(np.std(sv)), 2); out['bed_gap_median_dbfs'] = round(float(np.median(sv)), 1)
        ia, ib = rng_idx(tt, max(0, dur_a - 12), dur_a); g = L[ia:ib][gapm[ia:ib]]
        out['bed_12s_terakhir_vs_median_db'] = round(float(np.median(g) - np.median(sv)), 1) if len(g) >= 25 else None
        ia, ib = rng_idx(tt, 0, 12); g = L[ia:ib][gapm[ia:ib]]
        out['bed_12s_pertama_vs_median_db'] = round(float(np.median(g) - np.median(sv)), 1) if len(g) >= 25 else None
    # sifat spektrum bed (frame jeda)
    if gapm.sum() > 100:
        ff = (f >= 250) & (f < 8000); Sg = S[gapm][:, ff]
        flat = np.exp(np.mean(np.log(Sg + 1e-12), 1)) / (Sg.mean(1) + 1e-12)
        cen = (Sg * f[ff]).sum(1) / (Sg.sum(1) + 1e-12)
        out['bed_flatness_med'] = round(float(np.median(flat)), 3); out['bed_centroid_hz_med'] = round(float(np.median(cen)), 0)
        tot = S[gapm].sum(1) + 1e-12
        out['bed_energi_<250Hz_frac'] = round(float(np.median(S[gapm][:, f < 250].sum(1) / tot)), 2); out['bed_energi_>4k_frac'] = round(float(np.median(S[gapm][:, f >= 4000].sum(1) / tot)), 3)
    # tempo
    out['tempo'] = tempo_of(S, f, tt)
    # kunci dari audio jeda
    import librosa
    segs = [x[int(a * SR):int(b * SR)] for (a, b, g) in gaps if g >= 0.45 and b - a >= 0.3]
    tot = sum(len(s) for s in segs) / SR
    out['kunci_audio_jeda_s'] = round(tot, 1)
    if tot >= 6:
        ch = np.zeros(12); wsum = 0
        for s in segs[:80]:
            if len(s) < 4096 * 2: continue
            c = librosa.feature.chroma_stft(y=s.astype(np.float32), sr=SR, n_fft=4096, hop_length=2048, tuning=0.0)
            ch += c.sum(1); wsum += c.shape[1]
        if wsum:
            ch /= wsum; (cb, kb), (cs2, ks2) = key_of(ch)
            out['kunci'] = {'terbaik': kb, 'korelasi': round(cb, 2), 'kedua': ks2, 'korelasi_kedua': round(cs2, 2), 'margin': round(cb - cs2, 2), 'chroma': [round(float(q), 3) for q in ch / ch.sum()],
                            'puncak_chroma_vs_rata': round(float(ch.max() / ch.mean()), 2)}
    # perubahan musik: kemiripan chroma antar jendela 10 s dari audio jeda
    prev = None; nov = []
    for t0 in np.arange(0, dur_a, 10.0):
        ss = [x[int(max(a, t0) * SR):int(min(b, t0 + 10) * SR)] for (a, b, g) in gaps if b > t0 and a < t0 + 10 and min(b, t0 + 10) - max(a, t0) >= 0.3]
        if sum(len(s) for s in ss) / SR < 1.2: nov.append(None); continue
        c = np.zeros(12)
        for s in ss:
            if len(s) >= 8192: c += librosa.feature.chroma_stft(y=s.astype(np.float32), sr=SR, n_fft=4096, hop_length=2048, tuning=0.0).sum(1)
        if c.sum() == 0: nov.append(None); continue
        c /= np.linalg.norm(c)
        if prev is not None: nov.append(round(float(1 - c @ prev), 3))
        else: nov.append(0.0)
        prev = c
    out['kebaruan_chroma_per10s'] = nov
    nv = [q for q in nov if q is not None]
    out['perubahan_musik_per_menit(>0.25)'] = round(sum(1 for q in nv if q > 0.25) / (dur_a / 60), 2) if nv else None
    # stinger/punchline: kejadian besar di jeda/ non-VO
    st = [e for e in ev if e['in_gap'] and e['over_bed_db'] >= 12 and e['kelas'] in ('ding/denting tonal', 'benturan/dug', 'boom/dengung', 'sapuan/swell panjang') and not e.get('periodik')]
    out['stinger_kandidat'] = [{'t': e['t'], 'dari_akhir_s': round(dur_a - e['t'], 1), 'kelas': e['kelas'], 'atas_bed_db': e['over_bed_db'], 'decay_s': e['decay_s']} for e in st][:15]
    out['stinger_per_menit'] = round(len(st) / (dur_a / 60), 2)
    # mood kasar (inferensi spektral/tempo/mode)
    bits = []
    kk = out.get('kunci')
    if kk and kk['margin'] >= 0.03: bits.append('mayor (cerah)' if 'mayor' in kk['terbaik'] else 'minor (murung/misteri)')
    bpm = out['tempo']['bpm_terbaik']; bits.append('lambat' if bpm < 85 else 'sedang' if bpm < 115 else 'cepat')
    if 'bed_centroid_hz_med' in out: bits.append('terang' if out['bed_centroid_hz_med'] > 2600 else 'hangat/gelap')
    if 'bed_flatness_med' in out: bits.append('tonal (musik)' if out['bed_flatness_med'] < 0.2 else 'bising (ambience/ruang)')
    out['mood_tafsiran'] = ', '.join(bits)
    return out


# ----------------------------------------------------------------------------------------------- sinkron gambar-suara, J/L-cut
def load_speakers(v):
    if v['wtype'] != 'scribe': return None
    d = json.load(open(v['words'])); return [w[3] for w in d if str(w[2]).strip()]


def sinkron(cuts, words, ev, x, dur_a, v, Em=None, tt=None):
    cuts = np.array(cuts, float); n = len(cuts); out = {'n_potongan': int(n), 'potongan_per_menit': round(n / (dur_a / 60), 2)}
    if n == 0: return out
    ws = np.array([w[0] for w in words]); we = np.array([w[1] for w in words])
    inside = [bool(((ws <= c) & (we >= c)).any()) for c in cuts]
    out['potongan_di_dalam_kata_frac'] = round(float(np.mean(inside)), 3)
    # fase terhadap batas frasa (gap>=0.2): awal frasa & akhir frasa
    ps = np.array([words[0][0]] + [words[i + 1][0] for i in range(len(words) - 1) if words[i + 1][0] - words[i][1] >= 0.2])
    pe = np.array([words[i][1] for i in range(len(words) - 1) if words[i + 1][0] - words[i][1] >= 0.2] + [words[-1][1]])
    ds = np.array([ps[np.abs(ps - c).argmin()] - c for c in cuts])
    if Em is not None:                                              # awal frasa menurut AUDIO (energi 300-4k naik >= 9 dB di atas lantai jeda), bukan cap waktu transkrip
        pa = []
        for p0 in ps:
            a0, b0 = rng_idx(tt, p0 - 0.30, p0 - 0.12); a1, b1 = rng_idx(tt, p0 - 0.15, p0 + 0.20)
            if b0 - a0 < 5 or b1 - a1 < 5: pa.append(np.nan); continue
            fl = float(np.median(Em[a0:b0])); up = np.where(Em[a1:b1] >= fl + 9)[0]
            pa.append(tt[a1 + up[0]] if len(up) and fl < Em[a1:b1].max() - 12 else np.nan)
        pa = np.array(pa); ok = ~np.isnan(pa)
        if ok.sum() > 5:
            dsa = np.array([pa[ok][np.abs(pa[ok] - c).argmin()] - c for c in cuts]); out['awal_frasa_AUDIO_minus_potongan_s'] = pct(dsa, (10, 25, 50, 75, 90)); out['awal_frasa_AUDIO_vs_transkrip_s_median'] = round(float(np.nanmedian(pa[ok] - ps[ok])), 3)
            out['potongan_dalam_0.15s_dari_awal_frasa_AUDIO_frac'] = round(float(np.mean(np.abs(dsa) <= 0.15)), 3)
    de = np.array([c - pe[np.abs(pe - c).argmin()] for c in cuts])
    out['awal_frasa_terdekat_minus_potongan_s'] = pct(ds, (10, 25, 50, 75, 90)); out['potongan_minus_akhir_frasa_terdekat_s'] = pct(de, (10, 25, 50, 75, 90))
    out['potongan_dalam_0.15s_dari_awal_frasa_frac'] = round(float(np.mean(np.abs(ds) <= 0.15)), 3); out['potongan_dalam_0.15s_dari_akhir_frasa_frac'] = round(float(np.mean(np.abs(de) <= 0.15)), 3)
    # potongan di jeda VO: jarak ke kata berikutnya
    dn = []; dp = []
    for c in cuts:
        k = np.searchsorted(ws, c)
        if k < len(ws) and not ((ws <= c) & (we >= c)).any():
            dn.append(ws[k] - c); dp.append(c - we[k - 1] if k > 0 else np.nan)
    out['potongan_di_jeda_n'] = len(dn); out['potongan_di_jeda_ke_kata_berikut_s'] = pct(dn, (10, 50, 90)) if dn else None
    # kejadian audio (SFX/dentum) vs potongan
    et = np.array([e['t'] for e in ev]) if ev else np.array([])
    off = []
    for c in cuts:
        if len(et):
            j = np.abs(et - c).argmin()
            if abs(et[j] - c) <= 0.5: off.append(float(et[j] - c))
    rs = np.random.default_rng(0); chance = []
    for _ in range(20):
        sh_ = rs.uniform(1.3, 7.0, n) * rs.choice([-1, 1], n); cc = np.clip(cuts + sh_, 0, dur_a)
        chance.append(np.mean([len(et) > 0 and np.abs(et - c).min() <= 0.1 for c in cc]))
    out['kejadian_audio_dekat_potongan'] = {'n_dgn_kejadian_<=0.5s': len(off), 'frac_potongan_dgn_kejadian_<=0.1s': round(float(np.mean([len(et) > 0 and np.abs(et - c).min() <= 0.1 for c in cuts])), 3),
                                              'chance_frac': round(float(np.mean(chance)), 3), 'offset_s_audio_minus_gambar': pct(off, (10, 50, 90)) if off else None, 'offsets_all': [round(q, 3) for q in off]}
    # J/L-cut lewat pergantian suara (f0)
    try:
        f0 = f0_words(x, words)
    except Exception as e:
        f0 = None; out['jl_error'] = str(e)[:80]
    if f0:
        vc = []
        vi = [i for i, q in enumerate(f0) if q]
        for i in range(1, len(words)):
            a = [f0[j] for j in range(max(0, i - 4), i) if f0[j]]; b = [f0[j] for j in range(i, min(len(words), i + 4)) if f0[j]]
            if len(a) >= 2 and len(b) >= 2:
                st = abs(12 * np.log2(np.median(b) / np.median(a)))
                if st >= 4.0 and f0[i] and abs(12 * np.log2(f0[i] / np.median(a))) >= 3.0 and (not vc or i - vc[-1] >= 4): vc.append(i)
        spk = load_speakers(v)
        vc_f0 = list(vc)
        vc = [i for i in vc if i > 0 and words[i][0] - words[i - 1][1] >= 0.15]              # pergantian suara hanya di batas frasa
        out['pergantian_suara_f0_n'] = len(vc)
        if spk and len(spk) == len(words):
            vc_lab = [i for i in range(1, len(spk)) if spk[i] != spk[i - 1]]
            out['sumber_pergantian'] = 'label speaker Scribe'; vc_use = vc_lab
        else:
            out['sumber_pergantian'] = 'f0 (kurang andal)'; vc_use = vc
        out['pergantian_suara_n'] = len(vc_use); out['pergantian_suara_per_menit'] = round(len(vc_use) / (dur_a / 60), 2)
        if spk and len(spk) == len(words):
            tr = [i for i in range(1, len(spk)) if spk[i] != spk[i - 1]]; vc = vc
            hit = sum(1 for i in vc if any(abs(i - j) <= 1 for j in tr)); rec = sum(1 for j in tr if any(abs(i - j) <= 1 for i in vc))
            out['validasi_f0_vs_label_speaker'] = {'n_label': len(tr), 'n_f0': len(vc), 'presisi': round(hit / max(1, len(vc)), 2), 'recall': round(rec / max(1, len(tr)), 2)}
        jl = {'J(suara baru mendahului gambar)': [], 'L(suara lama melewati potongan)': [], 'potong keras di jeda': [], 'tanpa potongan dekat': 0}
        for i in vc_use:
            sI = words[i][0]; ePrev = words[i - 1][1]
            cand = cuts[(cuts >= ePrev - 1.2) & (cuts <= sI + 1.2)]
            if len(cand) == 0: jl['tanpa potongan dekat'] += 1; continue
            c = float(cand[np.abs(cand - (ePrev + sI) / 2).argmin()])
            if ePrev > c + 0.03: jl['L(suara lama melewati potongan)'].append(round(ePrev - c, 2))
            elif sI < c - 0.03: jl['J(suara baru mendahului gambar)'].append(round(c - sI, 2))
            else: jl['potong keras di jeda'].append(round(sI - c, 2))
        out['jl_cut'] = {k: (len(vv) if isinstance(vv, list) else vv) for k, vv in jl.items()}
        out['jl_cut_detail_s'] = {k: pct(vv, (10, 50, 90)) for k, vv in jl.items() if isinstance(vv, list) and vv}
    return out


# ----------------------------------------------------------------------------------------------- kalibrasi (stem ep4) & agregat & contoh
def kalibrasi(jobs_dummy=None):
    """jalankan ukuran yang sama pada stem ep4 (vo, music) dan bandingkan dengan nilai yang DIKETAHUI (duck 4,5 dB att 70 ms rel 0,9 s, VO-bed 20 dB, jumlah SFX di fx_log)"""
    os.makedirs(OUT + '/cal', exist_ok=True); res = {}
    for n in (1, 2, 3):
        base = dict(grup='CAL', words=ROOT + f'/audio4/part{n}_words.json', wtype='ep4')
        for stem in ('vo', 'music', 'ambience'):
            vid = f'cal_p{n}_{stem}'; fo = f'{OUT}/cal/{vid}.json'
            if not os.path.exists(fo):
                r = do_ukur(dict(base, id=vid, path=f'{ROOT}/out/ep4_work/p{n}_{stem}.wav'))
                json.dump(r, open(fo, 'w'), ensure_ascii=False, default=_js)
        # nilai yang diketahui
        import soundfile as sf, pyloudnorm as pyln
        ld = lambda p: sf.read(p, dtype='float32')[0]
        vo = ld(f'{ROOT}/out/ep4_work/p{n}_vo.wav'); mu = ld(f'{ROOT}/out/ep4_work/p{n}_music.wav'); am = ld(f'{ROOT}/out/ep4_work/p{n}_ambience.wav')
        m = pyln.Meter(48000); lv = m.integrated_loudness(vo); lb = m.integrated_loudness(mu[:len(vo)] + am[:len(vo)])
        dk = np.load(f'{ROOT}/out/ep4_work/p{n}_duck.npy'); fxl = json.load(open(f'{ROOT}/out/ep4_work/p{n}_fx_log.json'))
        mix = json.load(open(f'{OUT}/v/ep4_p{n}.json')) if os.path.exists(f'{OUT}/v/ep4_p{n}.json') else None
        res[f'p{n}'] = {'vo_minus_bed_ducked_lu_BENAR': round(float(lv - lb), 1), 'duck_depth_db_BENAR': round(float(-20 * np.log10(dk.min() + 1e-9)), 2),
                        'n_foley_log_BENAR': len(fxl), 'tempo_music_stem': json.load(open(f'{OUT}/cal/cal_p{n}_music.json'))['musik']['tempo'] if os.path.exists(f'{OUT}/cal/cal_p{n}_music.json') else None}
        if mix:
            tf = np.array([e['t'] for e in fxl]); pk = np.array([e['peak_db'] for e in fxl])
            ev = mix['sfx']['daftar']; et = np.array([e['t'] for e in ev])
            rec = {}
            for lbl, msk in (('semua', np.ones(len(tf), bool)), ('keras(top50%)', pk >= np.median(pk))):
                hit = [bool(len(et) and np.abs(et - t).min() <= 0.10) for t in tf[msk]]; rec[lbl] = round(float(np.mean(hit)), 3)
            prec = {}
            for lbl, sel in (('semua', ev), ('di_jeda', [e for e in ev if e['in_gap']])):
                hit = [bool(np.abs(tf - e['t']).min() <= 0.12) for e in sel] if len(sel) else []
                prec[lbl] = round(float(np.mean(hit)), 3) if hit else None
            res[f'p{n}']['deteksi_sfx'] = {'recall_vs_fx_log_pm0.10s': rec, 'presisi_terdeteksi_cocok_fx_log_pm0.12s': prec, 'n_terdeteksi': len(ev), 'n_per_menit_terdeteksi_gap': round(sum(1 for e in ev if e['in_gap']) / (mix['audio_s'] / 60), 1), 'n_per_menit_benar': round(len(fxl) / (mix['audio_s'] / 60), 1)}
            res[f'p{n}']['vo_over_gap_db_campuran'] = mix['vo_bed']['vo_over_gap_db']; res[f'p{n}']['ducking_proxy_campuran'] = {k: vv for k, vv in mix['ducking_proxy'].items() if not k.startswith('trace_')}
            vs = json.load(open(f'{OUT}/cal/cal_p{n}_vo.json'))
            res[f'p{n}']['vo_ruang_stem_vs_campuran'] = {'stem': vs['vo_ruang'], 'campuran': mix['vo_ruang']}
            res[f'p{n}']['vo_spektrum_stem_vs_campuran'] = {'stem': vs['vo_spektrum'], 'campuran': mix['vo_spektrum']}
            res[f'p{n}']['vo_dinamika_stem_vs_campuran'] = {'stem': vs['vo_dinamika'], 'campuran': mix['vo_dinamika']}
            res[f'p{n}']['tempo_campuran'] = mix['musik']['tempo']
    json.dump(res, open(OUT + '/_kalibrasi.json', 'w'), ensure_ascii=False, indent=1, default=_js)
    return res


def getp(d, path):
    for k in path.split('/'):
        if d is None: return None
        d = d.get(k) if isinstance(d, dict) else None
    return d


METRIK = [  # (label, path, satuan)
    ('LUFS terintegrasi', 'I_lufs', 'LUFS'), ('LRA', 'LRA_lu', 'LU'), ('True peak', 'true_peak_dbfs', 'dBTP'), ('LUFS 5 s: std', 'lufs_5s/std', 'LU'), ('LUFS 5 s: p95-p5', 'lufs_5s/range_p95_p5', 'LU'),
    ('Level bicara (median) vs LUFS', 'vo_bed/speech_level_vs_lufs_lu', 'LU'), ('Level bed di jeda vs LUFS', 'vo_bed/gap_level_vs_lufs_lu', 'LU'), ('VO di atas bed (di jeda)', 'vo_bed/vo_over_gap_db', 'dB'),
    ('Bed naik di jeda 0,5-0,7 vs 0,15-0,3 s (median)', 'ducking_proxy/bed_naik_di_jeda_0.5-0.7_vs_0.15-0.3_s_db/p50', 'dB'),
    ('Level isi jeda: jeda 0,4-0,7 s minus 0,25-0,4 s', 'gap_nivo_vs_durasi/B_minus_A_db', 'dB'), ('Level isi jeda: jeda >=0,7 s minus 0,25-0,4 s', 'gap_nivo_vs_durasi/C_minus_A_db', 'dB'),
    ('Bed antar-10 s: std', 'musik/bed_gap_std_db', 'dB'),
    ('VO spektrum: low-cut (30-80 vs 300-600)', 'vo_spektrum/lowcut_db(30-80 vs 300-600)', 'dB'), ('VO: hangat (150-300 vs 600-1200)', 'vo_spektrum/warmth_db(150-300 vs 600-1200)', 'dB'),
    ('VO: presence (2,4-4,8k vs 600-1200)', 'vo_spektrum/presence_db(2.4-4.8k vs 600-1200)', 'dB'), ('VO: sibilance (4,8-9,6k vs 2,4-4,8k)', 'vo_spektrum/sibilance_db(4.8-9.6k vs 2.4-4.8k)', 'dB'),
    ('VO: udara (9,6-15,5k vs 600-1200)', 'vo_spektrum/air_db(9.6-15.5k vs 600-1200)', 'dB'), ('VO: centroid 300-8k', 'vo_spektrum/centroid_300_8k_hz', 'Hz'),
    ('VO sibilance p95 (4,8-9,6k minus 600-2400, per frame)', 'vo_spektrum/sib_minus_mid_p95_db', 'dB'), ('VO crest per kata (median)', 'vo_dinamika/crest_kata_db/p50', 'dB'), ('VO rentang 50 ms p95-p10', 'vo_dinamika/rentang_50ms_p95_p10_db', 'dB'), ('PLR (peak - level bicara)', 'vo_dinamika/plr_db(sample_peak - speech_level)', 'dB'),
    ('Ruang VO: waktu jatuh 9 dB (median)', 'vo_ruang/t_jatuh_9dB_s/p50', 's'), ('Ruang VO: waktu jatuh 15 dB (median)', 'vo_ruang/t_jatuh_15dB_s/p50', 's'),
    ('VAD audio: jeda >=0,35 s /menit', 'vad/per_menit_>=0.35', '/mnt'), ('VAD audio: jeda >=0,5 s /menit', 'vad/per_menit_>=0.5', '/mnt'), ('VAD audio: jeda >=0,8 s /menit', 'vad/per_menit_>=0.8', '/mnt'), ('VAD audio: jeda >=1,2 s /menit', 'vad/per_menit_>=1.2', '/mnt'),
    ('VAD audio: jeda median (>=0,15)', 'vad/jeda_s/p50', 's'), ('VAD audio: jeda p90', 'vad/jeda_s/p90', 's'), ('VAD audio: jeda terpanjang', 'vad/jeda_terpanjang_s', 's'), ('VAD audio: porsi aktif', 'vad/aktif_frac', ''),
    ('VAD: potongan saat bicara aktif', 'sinkron/VAD/potongan_saat_bicara_aktif_frac', ''), ('VAD: awal frasa - potongan (median)', 'sinkron/VAD/awal_frasa_VAD_minus_potongan_s/p50', 's'), ('VAD: potongan dlm 0,15 s dari awal frasa', 'sinkron/VAD/frac_potongan_dlm_0.15s_dari_awal_frasa', ''), ('VAD: potongan dlm 0,15 s dari akhir frasa', 'sinkron/VAD/frac_potongan_dlm_0.15s_dari_akhir_frasa', ''),
    ('Kata/s (total)', 'kata_per_s', 'kata/s'), ('Kata/s saat bicara', 'jeda/kata_per_detik_bicara', 'kata/s'), ('Porsi waktu bicara', 'jeda/bicara_frac', ''),
    ('Jeda >=0,35 s /menit', 'jeda/>=0.35', '/mnt'), ('Jeda >=0,5 s /menit', 'jeda/>=0.5', '/mnt'), ('Jeda >=0,8 s /menit', 'jeda/>=0.8', '/mnt'), ('Jeda >=1,2 s /menit', 'jeda/>=1.2', '/mnt'),
    ('Jeda median (gap>=0,12)', 'jeda/gap_persen/p50', 's'), ('Jeda p90', 'jeda/gap_persen/p90', 's'), ('Jeda akhir kalimat (median)', 'jeda/median_akhir_kalimat_s', 's'), ('Jeda koma (median)', 'jeda/median_koma_s', 's'),
    ('Durasi frasa median', 'jeda/frasa_durasi_s/p50', 's'), ('Kata per frasa', 'jeda/kata_per_frasa_med', 'kata'), ('Napas terdeteksi /menit', 'napas/per_menit', '/mnt'),
    ('Kejadian non-VO di jeda /menit', 'sfx/per_menit_gap', '/mnt'), ('  per menit WAKTU jeda', 'sfx/per_menit_per_menit_jeda', '/mnt'), ('  yang kuat >=12 dB di atas bed /menit', 'sfx/kuat_>=12dB_per_menit_jeda', '/mnt'), ('Dentum bass di luar jeda /menit (campuran)', 'sfx/bass_dentum_per_menit', '/mnt'),
    ('Stinger kandidat /menit', 'musik/stinger_per_menit', '/mnt'), ('Nada meluncur /menit (slide/boing, di luar bicara)', 'nada/meluncur_per_menit', '/mnt'), ('Nada tahan /menit', 'nada/tahan_per_menit', '/mnt'), ('Hening <-62 dBFS di tengah (jumlah)', 'hening/tengah_(>=2s dari tepi)', 'n'),
    ('Hook: kata pertama', 'hook/kata_pertama_s', 's'), ('Hook: LUFS 0-5 s vs total', 'hook/lufs_vs_total_lu', 'LU'), ('Hook: porsi bicara 0-5 s', 'hook/speech_frac', ''),
    ('Akhir: ekor setelah kata terakhir', 'jeda/ekor_setelah_kata_terakhir_s', 's'), ('Akhir: hening ekor (<-55 dBFS)', 'akhir/hening_ekor_s', 's'), ('Akhir: LUFS 3 s terakhir', 'akhir/lufs_3s_terakhir', 'LUFS'),
    ('Akhir: puncak ekor setelah kata terakhir', 'akhir/puncak_ekor_setelah_kata_terakhir_s', 's'), ('Akhir: puncak ekor di atas median ekor', 'akhir/puncak_ekor_atas_median_ekor_db', 'dB'), ('Akhir: level ekor median', 'akhir/ekor_median_dbfs', 'dBFS'), ('Akhir: penurunan terbesar 60 ms', 'akhir/putus_terbesar_6frame_db', 'dB'),
    ('Potongan gambar /menit', 'sinkron/potongan_per_menit', '/mnt'), ('Potongan di tengah kata', 'sinkron/potongan_di_dalam_kata_frac', ''),
    ('Potongan dekat awal frasa (<=0,15 s)', 'sinkron/potongan_dalam_0.15s_dari_awal_frasa_frac', ''), ('Awal frasa terdekat (transkrip) - potongan (median)', 'sinkron/awal_frasa_terdekat_minus_potongan_s/p50', 's'), ('Awal frasa (AUDIO) - potongan (median)', 'sinkron/awal_frasa_AUDIO_minus_potongan_s/p50', 's'),
    ('Potongan - akhir frasa terdekat (median)', 'sinkron/potongan_minus_akhir_frasa_terdekat_s/p50', 's'),
    ('Potongan dgn kejadian audio <=0,1 s', 'sinkron/kejadian_audio_dekat_potongan/frac_potongan_dgn_kejadian_<=0.1s', ''), ('  (peluang acak)', 'sinkron/kejadian_audio_dekat_potongan/chance_frac', ''),
    ('Pergantian suara /menit', 'sinkron/pergantian_suara_per_menit', '/mnt'),
    ('Tempo musik (BPM)', 'musik/tempo/bpm_terbaik', 'BPM'), ('Kejelasan tempo', 'musik/tempo/kejelasan', ''), ('Bed flatness (0 tonal..1 bising)', 'musik/bed_flatness_med', ''), ('Bed centroid', 'musik/bed_centroid_hz_med', 'Hz'),
    ('Stereo side-vs-mid', 'stereo/side_vs_mid_db', 'dB'), ('Cutoff HF kodek', 'hf_cutoff_hz', 'Hz'), ('Bitrate audio', 'codec/kbps', 'kbps'),
]


def agregat():
    R = {}
    for fn in sorted(glob.glob(OUT + '/v/*.json')):
        d = json.load(open(fn)); R[d['id']] = d
    K = {k: d for k, d in R.items() if d['grup'] in ('K', 'K2')}; E = {k: d for k, d in R.items() if d['grup'] == 'EP4'}
    tab = {}
    TRANS = ('jeda/', 'sinkron/', 'napas/', 'hook/kata_pertama')              # bergantung pada cap waktu kata: hanya transkrip Scribe (akurat); whisper menutup jeda
    Ks = {k: d for k, d in K.items() if d.get('stt_tipe') == 'scribe'}
    for lbl, path, unit in METRIK:
        use = Ks if (path.startswith(TRANS) and not path.startswith('sinkron/VAD')) else K
        kv = [getp(d, path) for d in use.values()]; kv = [q if not isinstance(q, list) else len(q) for q in kv if q is not None]
        ev = {k: (getp(d, path) if not isinstance(getp(d, path), list) else len(getp(d, path))) for k, d in E.items()}
        row = {'unit': unit, 'n_K': len(kv)}
        if kv: row.update({'K_median': round(float(np.median(kv)), 3), 'K_p10': round(float(np.percentile(kv, 10)), 3), 'K_p90': round(float(np.percentile(kv, 90)), 3), 'K_min': round(float(np.min(kv)), 3), 'K_max': round(float(np.max(kv)), 3)})
        row['ep4'] = ev
        evv = [q for q in ev.values() if q is not None]
        if evv and kv: row['ep4_mean'] = round(float(np.mean(evv)), 3); row['selisih_ep4_minus_Kmedian'] = round(float(np.mean(evv) - np.median(kv)), 3)
        tab[lbl] = row
    # kelas SFX per menit
    kls = {}
    for grp, D in (('K', K), ('ep4', E)):
        acc = {}
        for d in D.values():
            for c, q in d['sfx']['kelas_per_menit'].items(): acc.setdefault(c, []).append(q)
        kls[grp] = {c: round(float(np.mean(q + [0] * (len(D) - len(q)))), 2) for c, q in acc.items()}
    # lintasan loudness (short-term 1 s) dinormalkan
    out = {'tabel': tab, 'kelas_sfx_per_menit_rata2': kls, 'n_K': len(K), 'n_K_scribe': len(Ks), 'n_ep4': len(E), 'video_K': sorted(K)}
    # jeda sebelum penutup, J/L-cut
    jl = {}
    for grp, D in (('K', K), ('ep4', E)):
        a = {'J': 0, 'L': 0, 'keras': 0, 'tanpa': 0, 'detail_J_s': [], 'detail_L_s': [], 'detail_keras_s': []}
        for d in (D.values() if grp == 'ep4' else Ks.values()):             # K: hanya video dengan label speaker Scribe
            c = (d.get('sinkron') or {}).get('jl_cut')
            if c:
                a['J'] += c['J(suara baru mendahului gambar)']; a['L'] += c['L(suara lama melewati potongan)']; a['keras'] += c['potong keras di jeda']; a['tanpa'] += c['tanpa potongan dekat']
                dd = d['sinkron'].get('jl_cut_detail_s', {})
                for kk, lab in (('J(suara baru mendahului gambar)', 'detail_J_s'), ('L(suara lama melewati potongan)', 'detail_L_s'), ('potong keras di jeda', 'detail_keras_s')):
                    if kk in dd: a[lab].append(dd[kk]['p50'])
        jl[grp] = a
    out['jl_cut_total'] = jl
    akh = {}
    for grp, D in (('K', K), ('ep4', E)):
        akh[grp] = {k: [round(d['akhir'].get('hening_ekor_s', 0), 2) for d in D.values()] for k in ['hening_ekor_s']}
        akh[grp]['n_dgn_jeda_vo_>=0.8s_di_12s_terakhir'] = sum(1 for d in D.values() if d['akhir'].get('jeda_vo_>=0.8s_12s_terakhir'))
        akh[grp]['n'] = len(D)
    out['akhir_ringkas'] = akh
    lg = {}
    for n in (1, 2, 3):
        d = json.load(open(ROOT + f'/audio4/part{n}_lines.json'))['lines']; g = [max(0.0, d[i + 1]['start'] - d[i]['end']) for i in range(len(d) - 1)]
        dur = R[f'ep4_p{n}']['audio_s']; lg[f'p{n}'] = {'n_baris': len(d), 'jeda_antar_baris_s': pct(g, (10, 25, 50, 75, 90)), 'per_menit_>=0.5': round(sum(1 for q in g if q >= 0.5) / (dur / 60), 2), 'per_menit_>=0.8': round(sum(1 for q in g if q >= 0.8) / (dur / 60), 2)}
    out['ep4_jeda_antar_baris_naskah'] = lg
    ok = []
    for d in K.values():
        q = (d.get('sinkron') or {}).get('kejadian_audio_dekat_potongan', {}).get('offsets_all')
        if q: ok += q
    out['K_offset_kejadian_audio_minus_potongan_pooled_s'] = {'n': len(ok), **pct(ok, (10, 25, 50, 75, 90))} if ok else None
    ok4 = []
    for d in E.values():
        q = (d.get('sinkron') or {}).get('kejadian_audio_dekat_potongan', {}).get('offsets_all')
        if q: ok4 += q
    out['ep4_offset_kejadian_audio_minus_potongan_pooled_s'] = {'n': len(ok4), **pct(ok4, (10, 25, 50, 75, 90))} if ok4 else None
    rs = []
    for d in K.values(): rs += (d.get('ducking_proxy') or {}).get('rise2_all_db', [])
    re_ = []
    for d in E.values(): re_ += (d.get('ducking_proxy') or {}).get('rise2_all_db', [])
    out['bed_naik_di_jeda_0.38-0.5_vs_0.12-0.27s_pooled_db'] = {'K': {'n': len(rs), **pct(rs, (25, 50, 75))} if rs else None, 'ep4': {'n': len(re_), **pct(re_, (25, 50, 75))} if re_ else None}
    json.dump(out, open(OUT + '/_agregat.json', 'w'), ensure_ascii=False, indent=1, default=_js)
    # tabel teks
    L_ = ['| Dimensi | Satuan | K median (p10-p90, n) | ep4 p1 / p2 / p3 | ep4 - K |', '|---|---|---|---|---|']
    for lbl, row in tab.items():
        if 'K_median' not in row and not any(row['ep4'].values()): continue
        ev = ' / '.join('-' if q is None else (f'{q:g}' if isinstance(q, (int, float)) else str(q)) for q in row['ep4'].values())
        kk = f"{row['K_median']:g} ({row['K_p10']:g} … {row['K_p90']:g}, n={row['n_K']})" if 'K_median' in row else '-'
        L_.append(f"| {lbl} | {row['unit']} | {kk} | {ev} | {row.get('selisih_ep4_minus_Kmedian', '-')} |")
    open(OUT + '/_tabel.md', 'w').write('\n'.join(L_) + '\n')
    return out

# ----------------------------------------------------------------------------------------------- contoh (spektrogram, grafik)
def _spec_ax(ax, path, t0, t1, words=None, cuts=None, title='', events=None, fmax=16000):
    import librosa
    y = decode(path, 1, SR, ss=max(0, t0), t=t1 - t0)
    S = np.abs(librosa.stft(y, n_fft=1024, hop_length=160)) ** 2
    D = 10 * np.log10(S + 1e-12); D = D - D.max()
    fr = librosa.fft_frequencies(sr=SR, n_fft=1024); m = fr <= fmax
    ax.imshow(D[m][::-1], aspect='auto', extent=[t0, t0 + len(y) / SR, 0, fr[m].max() / 1000], vmin=-85, vmax=0, cmap='magma')
    for w in (words or []):
        if t0 <= w[0] <= t1: ax.axvspan(w[0], min(w[1], t1), ymin=0.0, ymax=0.045, color='#00e5ff', alpha=0.9, lw=0)
    for c in (cuts or []):
        if t0 <= c <= t1: ax.axvline(c, color='#7CFC00', lw=1.0, alpha=0.9)
    for e in (events or []):
        if t0 <= e['t'] <= t1: ax.axvline(e['t'], color='white', lw=0.8, ls=':', alpha=0.9)
    ax.set_title(title, fontsize=8, loc='left'); ax.tick_params(labelsize=7); ax.set_ylabel('kHz', fontsize=7)


def contoh():
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    V = {v['id']: v for v in catalog()}; R = {}
    for fn in sorted(glob.glob(OUT + '/v/*.json')): d = json.load(open(fn)); R[d['id']] = d
    def cutsof(i):
        f = f'{OUT}/cuts/{i}.json'; return json.load(open(f))['cuts'] if os.path.exists(f) else []
    D = OUT + '/contoh'; os.makedirs(D, exist_ok=True)
    ks = [i for i in ('431f05b1', 'faf6bea0', '61c4cbe9', 'b87be9c7', '8e754a24') if i in R]; es = [i for i in ('ep4_p1', 'ep4_p3') if i in R]
    # 1. hook & 2. akhir
    for nm, which in (('hook_0-6s', 'hook'), ('akhir_6s', 'akhir')):
        sel = ks + es; fig, axs = plt.subplots(len(sel), 1, figsize=(11, 2.0 * len(sel)), sharex=False)
        for ax, i in zip(axs, sel):
            d = R[i]; dur = d['audio_s']; W = load_words(V[i])
            t0, t1 = (0, 6) if which == 'hook' else (max(0, dur - 6), dur)
            _spec_ax(ax, V[i]['path'], t0, t1, W, cutsof(i), f"{'KACAURUS' if V[i]['grup']!='EP4' else 'EP4 KITA'} {i}  (biru=kata, hijau=potongan gambar, putus-putus putih=kejadian non-VO)", [e for e in d['sfx']['daftar'] if e['in_gap']])
        plt.tight_layout(); plt.savefig(f'{D}/{nm}.png', dpi=80); plt.close()
    # 2b. montase semua video K: awal 0-6 s (kiri) dan akhir 6 s (kanan), 9 video per gambar
    allk = [i for i in R if R[i]['grup'] != 'EP4']
    for g in range(0, len(allk), 9):
        grp = allk[g:g + 9]; fig, axs = plt.subplots(len(grp), 2, figsize=(14, 1.9 * len(grp))); axs = np.atleast_2d(axs)
        for r_, i in enumerate(grp):
            d = R[i]; W = load_words(V[i]); dur = d['audio_s']
            _spec_ax(axs[r_, 0], V[i]['path'], 0, 6, W, cutsof(i), f'{i} awal'); _spec_ax(axs[r_, 1], V[i]['path'], dur - 6, dur, W, cutsof(i), f'{i} akhir ({dur:.0f} s)')
        plt.tight_layout(); plt.savefig(f'{D}/montase_awal_akhir_K_{g // 9 + 1}.png', dpi=60); plt.close()
    # 3. kelas SFX contoh (K): 2 per kelas, jendela 1.6 s
    cls = ['benturan/dug', 'ding/denting tonal', 'pop/klik', 'sapuan/swell panjang', 'boom/dengung', 'foley/kebisingan pendek']; pick = []
    for c in cls:
        cand = []
        for i, d in R.items():
            if d['grup'] == 'EP4': continue
            for e in d['sfx']['daftar']:
                if e['kelas'] == c and e['in_gap'] and not e.get('periodik') and e['over_bed_db'] < 60: cand.append((e['over_bed_db'], i, e))
        cand.sort(key=lambda z: -z[0]); seen = set()
        for sc, i, e in cand:
            if i in seen: continue
            seen.add(i); pick.append((c, i, e))
            if len(seen) == 2: break
    fig, axs = plt.subplots(len(pick) // 2 + len(pick) % 2, 2, figsize=(12, 2.2 * (len(pick) // 2 + 1))); axs = np.atleast_2d(axs)
    for ax, (c, i, e) in zip(axs.flat, pick):
        W = load_words(V[i]); _spec_ax(ax, V[i]['path'], max(0, e['t'] - 0.6), e['t'] + 1.2, W, [], f"{c} | {i} t={e['t']:.2f}s | +{e['over_bed_db']}dB peak {e['peak_db']} dBFS decay {e['decay_s']}s", [e])
    plt.tight_layout(); plt.savefig(f'{D}/sfx_kelas_K.png', dpi=80); plt.close()
    # 3a. nada tahan K (ding ~800 Hz)
    nt = []
    for i, d in R.items():
        if d['grup'] == 'EP4': continue
        for g in d.get('nada', {}).get('daftar', []):
            if g['kelas'] == 'nada tahan': nt.append((g['prom_db'], i, g))
    nt.sort(key=lambda z: -z[0]); pick2 = []; seen = {}
    for sc, i, g in nt:
        if seen.get(i, 0) >= 1: continue
        seen[i] = seen.get(i, 0) + 1; pick2.append((i, g))
        if len(pick2) == 6: break
    if pick2:
        fig, axs = plt.subplots(3, 2, figsize=(12, 6.6)); axs = np.atleast_2d(axs)
        for ax, (i, g) in zip(axs.flat, pick2):
            _spec_ax(ax, V[i]['path'], max(0, g['t0'] - 0.5), g['t1'] + 1.2, load_words(V[i]), [], f"nada tahan | {i} t={g['t0']:.2f}-{g['t1']:.2f}s f={g['f0_hz']} Hz prom {g['prom_db']} dB")
        plt.tight_layout(); plt.savefig(f'{D}/nada_tahan_K.png', dpi=75); plt.close()
    # 3b. contoh sama dari ep4 (SFX nyata dari fx_log) - gap events
    pe = []
    for i in ('ep4_p1', 'ep4_p3'):
        if i not in R: continue
        ev = [e for e in R[i]['sfx']['daftar'] if e['in_gap'] and e['over_bed_db'] >= 10][:3]; pe += [(i, e) for e in ev[:3]]
    if pe:
        fig, axs = plt.subplots((len(pe) + 1) // 2, 2, figsize=(12, 2.2 * ((len(pe) + 1) // 2))); axs = np.atleast_2d(axs)
        for ax, (i, e) in zip(axs.flat, pe):
            _spec_ax(ax, V[i]['path'], max(0, e['t'] - 0.6), e['t'] + 1.2, load_words(V[i]), [], f"EP4 {i} t={e['t']:.2f}s {e['kelas']} +{e['over_bed_db']}dB", [e])
        plt.tight_layout(); plt.savefig(f'{D}/sfx_ep4.png', dpi=80); plt.close()
    # 4. kurva loudness
    fig, ax = plt.subplots(figsize=(11, 3.6))
    for i, d in R.items():
        c = d.get('kurva_short_term_1s') or []
        if not c: continue
        a = np.array(c); col = '#c0392b' if d['grup'] == 'EP4' else '#7f8fa6'
        ax.plot(a[:, 0], a[:, 1], color=col, lw=1.2 if d['grup'] == 'EP4' else 0.5, alpha=0.95 if d['grup'] == 'EP4' else 0.45, label=i if d['grup'] == 'EP4' else None)
    ax.set_ylim(-30, -8); ax.set_xlim(0, 200); ax.legend(fontsize=7); ax.set_title('Loudness short-term (3 s), abu = 27 video Kacaurus, merah = ep4', fontsize=9); ax.set_xlabel('detik'); ax.set_ylabel('LUFS'); ax.grid(alpha=.3)
    plt.tight_layout(); plt.savefig(f'{D}/kurva_loudness.png', dpi=80); plt.close()
    # 5. lintasan level di sekitar jeda (L total) & spektrum VO
    fig, axs = plt.subplots(1, 2, figsize=(12, 3.8))
    for i, d in R.items():
        t = (d.get('ducking_proxy') or {}).get('trace_start')
        if t:
            col = '#c0392b' if d['grup'] == 'EP4' else '#7f8fa6'; a = np.array(t); axs[0].plot(np.linspace(-0.4, 0.8, len(a)), a - np.median(a[-4:]), color=col, lw=1.2 if d['grup'] == 'EP4' else 0.5, alpha=0.9 if d['grup'] == 'EP4' else 0.5)
        sp = (d.get('vo_spektrum') or {}).get('rel_600_1200_db')
        if sp:
            col = '#c0392b' if d['grup'] == 'EP4' else '#7f8fa6'; axs[1].plot(range(len(sp)), list(sp.values()), color=col, lw=1.4 if d['grup'] == 'EP4' else 0.6, alpha=0.9 if d['grup'] == 'EP4' else 0.5)
    axs[0].set_title('Level total di sekitar awal jeda >=0,8 s (0 = akhir kata), relatif ke isi jeda', fontsize=8); axs[0].set_xlabel('detik'); axs[0].set_ylabel('dB'); axs[0].grid(alpha=.3)
    names = ['30-80', '80-150', '150-300', '300-600', '600-1.2k', '1.2-2.4k', '2.4-4.8k', '4.8-9.6k', '9.6-15.5k']; axs[1].set_xticks(range(9)); axs[1].set_xticklabels(names, fontsize=7, rotation=30); axs[1].grid(alpha=.3)
    axs[1].set_title('Spektrum rata-rata saat bicara (campuran), relatif 600-1200 Hz; abu K, merah ep4', fontsize=8)
    plt.tight_layout(); plt.savefig(f'{D}/jeda_trace_dan_spektrum_vo.png', dpi=80); plt.close()
    # 6. histogram jeda
    fig, ax = plt.subplots(figsize=(7, 3.4)); bins = np.arange(0.1, 1.6, 0.1)
    for grp, col in (('K', '#7f8fa6'), ('EP4', '#c0392b')):
        g = []
        for i, d in R.items():
            if (d['grup'] == 'EP4') == (grp == 'EP4'):
                W = load_words(V[i]); gp = [W[k + 1][0] - W[k][1] for k in range(len(W) - 1)]; g += [q for q in gp if q >= 0.1]; 
        ax.hist(np.clip(g, 0, 1.55), bins=bins, density=True, histtype='step', color=col, lw=1.6, label=f'{grp} (n={len(g)})')
    ax.set_title('Distribusi jeda antar kata >= 0,1 s (kepadatan)', fontsize=9); ax.set_xlabel('detik'); ax.legend(); plt.tight_layout(); plt.savefig(f'{D}/jeda_hist.png', dpi=80); plt.close()
    print('contoh ok ->', D)

# ##### MARKER_FUNGSI_BARU (fungsi ukur disisipkan di atas baris ini) #####

def main():
    import argparse
    from concurrent.futures import ProcessPoolExecutor
    ap = argparse.ArgumentParser(); ap.add_argument('stage', choices=['stt', 'cuts', 'ukur', 'kalibrasi', 'agregat', 'contoh', 'all'])
    ap.add_argument('--jobs', type=int, default=2); ap.add_argument('--only', default=''); ap.add_argument('--force', action='store_true')
    a = ap.parse_args(); jobs = min(2, max(1, a.jobs))
    V = catalog()
    if a.only: V = [v for v in V if v['id'] in a.only.split(',')]
    stages = ['stt', 'cuts', 'ukur', 'kalibrasi', 'agregat', 'contoh'] if a.stage == 'all' else [a.stage]
    for st in stages:
        if st in ('stt', 'cuts', 'ukur'):
            fn = {'stt': _w_stt, 'cuts': _w_cuts, 'ukur': _w_ukur}[st]
            todo = [dict(v, force=a.force) for v in V]
            if st == 'stt': todo = [v for v in todo if not os.path.exists(v['words'])]
            with ProcessPoolExecutor(jobs if st != 'stt' else 1) as ex: list(ex.map(fn, todo))
        elif st == 'kalibrasi': kalibrasi()
        elif st == 'agregat': agregat()
        elif st == 'contoh': contoh()

def _w_stt(v): do_stt(v)
def _w_cuts(v): do_cuts(v)
def _w_ukur(v):
    f = f"{OUT}/v/{v['id']}.json"
    if os.path.exists(f) and not v.get('force'): return
    t0 = time.time(); r = do_ukur(v); json.dump(r, open(f, 'w'), ensure_ascii=False, default=_js); print('ukur ok', v['id'], f'{time.time()-t0:.0f}s', flush=True)

if __name__ == '__main__': main()
