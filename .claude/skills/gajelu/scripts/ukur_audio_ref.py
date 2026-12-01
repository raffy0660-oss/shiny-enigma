#!/usr/bin/env python3
# Ukur audio satu video/berkas audio (ringan, CPU tunggal): loudness EBU R128 + perkiraan VO vs bed per jendela,
# hening, musik masuk/putus, transien SFX, tempo suku kata. Hasil JSON.
#   nice -n 19 python3 -I ukur_audio_ref.py <video_atau_audio> <out.json> [--words words.json]
# Semua angka selain LUFS/LRA/puncak adalah PERKIRAAN dari campuran (tanpa pemisahan stem). Lihat kunci "_catatan".
import sys, os, json, re, subprocess, tempfile
import numpy as np

SR = 32000; HOP = 320; NFFT = 1024; WIN_S = 2.0   # 10 ms frame, jendela ringkasan 2 s


def ebur128(path):
    r = subprocess.run(['nice', '-n', '19', 'ffmpeg', '-nostats', '-hide_banner', '-v', 'verbose', '-i', path, '-vn',
                        '-af', 'ebur128=peak=true:framelog=verbose', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    st = []   # short-term (3 s) per 100 ms
    for m in re.finditer(r't:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.inf]+)\s+S:\s*(-?[\d.inf]+)', r):
        st.append((float(m.group(1)), float(m.group(2)), float(m.group(3))))
    summ = r[r.rfind('Summary:'):]
    g = lambda k: float(re.search(k + r':\s*(-?[\d.]+)', summ).group(1))
    return {'I_lufs': g(r'I'), 'LRA_lu': g(r'LRA'), 'true_peak_dbfs': g(r'Peak')}, st


def decode(path):
    fd, tmp = tempfile.mkstemp(suffix='.f32'); os.close(fd)
    subprocess.run(['nice', '-n', '19', 'ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-vn', '-ac', '1',
                    '-ar', str(SR), '-f', 'f32le', tmp], check=True)
    x = np.fromfile(tmp, dtype=np.float32); os.remove(tmp); return x


def db(v): return 10 * np.log10(np.maximum(v, 1e-12))


def analyse(path, words=None):
    loud, st = ebur128(path)
    x = decode(path); dur = len(x) / SR
    nfr = 1 + (len(x) - NFFT) // HOP
    idx = np.arange(NFFT)[None, :] + HOP * np.arange(nfr)[:, None]
    win = np.hanning(NFFT).astype(np.float32)
    S = np.empty((nfr, NFFT // 2 + 1), np.float32)
    for a in range(0, nfr, 4000):                      # in potongan supaya hemat memori
        S[a:a + 4000] = np.abs(np.fft.rfft(x[idx[a:a + 4000]] * win, axis=1)) ** 2
    f = np.fft.rfftfreq(NFFT, 1 / SR)
    band = lambda lo, hi: S[:, (f >= lo) & (f < hi)].sum(1)
    tot = db(S.sum(1) / NFFT ** 2 * 4); spe = db(band(250, 4000) / NFFT ** 2 * 4)
    low = db(band(40, 200)); hi = db(band(2500, 8000))
    t = np.arange(nfr) * HOP / SR

    # tempo suku kata: amplop pita bicara, band-pass 2-9 Hz (frame rate 100 Hz), hitung puncak
    env = np.convolve(spe, np.ones(5) / 5, 'same')
    F = np.fft.rfft(env - env.mean()); fq = np.fft.rfftfreq(len(env), HOP / SR)
    F[(fq < 2) | (fq > 9)] = 0; bp = np.fft.irfft(F, len(env))
    pk = (bp[1:-1] > bp[:-2]) & (bp[1:-1] >= bp[2:]) & (bp[1:-1] > 0.6 * np.std(bp))
    peaks = np.where(pk)[0] + 1

    n = int(WIN_S * 100); W = []
    for w0 in range(0, nfr - n + 1, n):
        seg = spe[w0:w0 + n]; segt = tot[w0:w0 + n]
        p90, p10 = np.percentile(seg, 90), np.percentile(seg, 10)
        mod = bp[w0:w0 + n].std() / (np.abs(seg - seg.mean()).mean() + 1e-6)   # porsi fluktuasi 2-9 Hz
        sy = int(((peaks >= w0) & (peaks < w0 + n)).sum())
        floor_fr = np.argsort(segt)[: max(3, n // 7)] + w0                    # 15 % frame tersunyi = bed di sela kata
        spec = S[floor_fr].mean(0)[(f > 80) & (f < 4000)]
        flat = float(np.exp(np.mean(np.log(spec + 1e-12))) / (spec.mean() + 1e-12))  # 0=tonal (musik), 1=bising (ambience)
        speech = (p90 - p10 > 14) and sy >= 4 and p90 > -45
        W.append({'t': round(w0 / 100, 1), 'fg_db': round(float(p90), 1), 'bed_db': round(float(np.percentile(segt, 10)), 1),
                  'spread_db': round(float(p90 - p10), 1), 'syl': sy, 'mod': round(float(mod), 2),
                  'bed_flat': round(flat, 3), 'speech': bool(speech)})

    sp = [w for w in W if w['speech']]; ns = [w for w in W if not w['speech']]
    # hening: frame total < max(-55, median_bicara-30) selama >= 0.25 s
    ref = np.median([w['fg_db'] for w in sp]) if sp else np.median(tot)
    thr = max(-60.0, ref - 30); quiet = tot < thr
    sil = []; i = 0
    while i < nfr:
        if quiet[i]:
            j = i
            while j < nfr and quiet[j]: j += 1
            if (j - i) >= 25: sil.append([round(i / 100, 2), round((j - i) / 100, 2)])
            i = j
        else: i += 1
    # jeda VO (bed masih jalan): frame pita-bicara turun >18 dB dari median bicara, total tidak hening, >=0.3 s
    vq = (spe < ref - 18) & ~quiet; gaps = []; i = 0
    while i < nfr:
        if vq[i]:
            j = i
            while j < nfr and vq[j]: j += 1
            if (j - i) >= 30: gaps.append([round(i / 100, 2), round((j - i) / 100, 2)])
            i = j
        else: i += 1
    # isi jeda VO: level, kerataan spektrum, centroid, dan transien di dalam jeda (kandidat SFX/ambience terdengar jelas)
    gstat = []
    for g0, gd in gaps:
        a, b = int(g0 * 100), int((g0 + gd) * 100)
        sp_ = S[a:b].mean(0); m = (f > 60) & (f < 8000); spm = sp_[m]
        flat_ = float(np.exp(np.mean(np.log(spm + 1e-12))) / (spm.mean() + 1e-12))
        cen = float((f[m] * spm).sum() / (spm.sum() + 1e-12))
        lvl = float(db(sp_.sum() / NFFT ** 2 * 4))
        seg = tot[a:b]; base = np.median(seg)
        jumps = int(np.sum((np.diff(seg) > 6) & (seg[1:] > base + 8)))
        lowfrac = float(sp_[(f > 30) & (f < 150)].sum() / (sp_[m].sum() + 1e-12))
        gstat.append({'t': g0, 'dur': gd, 'lvl_rel_I': round(lvl - loud['I_lufs'], 1), 'flat': round(flat_, 3),
                      'centroid_hz': int(cen), 'lowfrac': round(lowfrac, 3), 'transien': jumps})
    # bed: lantai per jendela; musik "putus" = lantai turun >=12 dB antar jendela berurutan, "masuk" = naik >=12 dB
    beds = np.array([w['bed_db'] for w in W]); ev = []
    for k in range(1, len(beds)):
        d = beds[k] - beds[k - 1]
        if d <= -12: ev.append({'t': W[k]['t'], 'jenis': 'bed putus', 'dB': round(float(d), 1)})
        if d >= 12: ev.append({'t': W[k]['t'], 'jenis': 'bed masuk', 'dB': round(float(d), 1)})
    # transien SFX: lonjakan serentak pita rendah (40-200 Hz) dan tinggi (2.5-8 kHz) >=10 dB di atas median lokal 0.5 s
    def jump(b):
        med = np.array([np.median(b[max(0, k - 50):k]) if k > 5 else b[k] for k in range(len(b))]); return b - med
    jl, jh = jump(low), jump(hi)
    cand = np.where((jl > 10) & (jh > 10) & (tot > thr + 10))[0]
    tr = []
    for c in cand:
        if not tr or c - tr[-1] > 15: tr.append(int(c))
    tr_t = [round(c / 100, 2) for c in tr]
    spw = lambda c: W[min(len(W) - 1, int(c / 100 // WIN_S))]['speech'] if W else False
    in_speech = sum(1 for c in tr if spw(c))
    tr_ns = [round(c / 100, 2) for c in tr if not spw(c)]

    out = {'file': os.path.basename(path), 'dur_s': round(dur, 2), **loud,
           'speech_frac': round(len(sp) / max(1, len(W)), 3),
           'vo_over_bed_db_med': round(float(np.median([w['fg_db'] - w['bed_db'] for w in sp])), 1) if sp else None,
           'bed_db_med_speech': round(float(np.median([w['bed_db'] for w in sp])), 1) if sp else None,
           'bed_db_med_nonspeech': round(float(np.median([w['bed_db'] for w in ns])), 1) if ns else None,
           'bed_present_frac': round(float(np.mean(beds > -55)), 3),
           'bed_flat_med': round(float(np.median([w['bed_flat'] for w in W])), 3),
           'syl_per_s_speech': round(float(np.mean([w['syl'] / WIN_S for w in sp])), 2) if sp else None,
           'silences': sil, 'silence_count': len(sil), 'vo_gaps': gaps,
           'vo_gaps_ge_0_5': len([g for g in gaps if g[1] >= 0.5]),
           'bed_events': ev, 'gap_stats': gstat,
           'gaps_with_transient_frac': round(np.mean([g['transien'] > 0 for g in gstat]), 2) if gstat else None,
           'gap_lvl_rel_I_med': round(float(np.median([g['lvl_rel_I'] for g in gstat])), 1) if gstat else None,
           'gap_flat_med': round(float(np.median([g['flat'] for g in gstat])), 3) if gstat else None, 'transients_t': tr_t, 'transients_per_min': round(len(tr) / dur * 60, 1),
           'transients_in_speech_frac': round(in_speech / max(1, len(tr)), 2),
           'transients_nonspeech_t': tr_ns, 'transients_nonspeech_per_min': round(len(tr_ns) / dur * 60, 1),
           'bed_rel_I_lu': round(float(np.median(beds)) - loud['I_lufs'], 1),
           'short_term_lufs': [[a, s] for a, m, s in st[::10]],     # tiap 1 s
           'windows': W,
           '_catatan': 'fg_db=p90 energi pita bicara (dBFS, 10 ms), bed_db=p10 energi total = lantai di sela kata. '
                       'vo_over_bed = fg-bed pada jendela bicara (perkiraan rasio VO:bed, bukan stem). bed_flat: '
                       'rendah=tonal/musik, tinggi=bising/ambience. transien = lonjakan serentak 40-200 Hz dan 2.5-8 kHz '
                       '(kandidat SFX benturan/langkah/pintu, perlu dicek telinga).'}
    if words:
        w = json.load(open(words)); ws = [a for a in w if a.get('type', 'word') == 'word']
        span = sum(a['end'] - a['start'] for a in ws)
        out['words_per_s_spoken'] = round(len(ws) / max(1e-6, (ws[-1]['end'] - ws[0]['start'])), 2)
        out['words_n'] = len(ws)
    return out


if __name__ == '__main__':
    a = sys.argv[1:]
    words = a[a.index('--words') + 1] if '--words' in a else None
    r = analyse(a[0], words)
    json.dump(r, open(a[1], 'w'), ensure_ascii=False)
    print(json.dumps({k: v for k, v in r.items() if k not in ('gap_stats', 'transients_nonspeech_t', 'windows', 'short_term_lufs', 'silences', 'vo_gaps', 'transients_t', 'bed_events', '_catatan')}, ensure_ascii=False))
