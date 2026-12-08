#!/usr/bin/env python3
# KONTEKS KATA v2: semua video Kacaurus unik, > 400 frasa. Memakai ulang transkrip yang sudah ada dan cut/gerak dari gerak2.
#   nice -n 19 python3 -I scripts/ukur_konteks2.py transkrip analisa_ref/gerak2/_daftar_semua.txt   (faster-whisper small, 1 thread; lewati yang ada)
#   python3 -I scripts/ukur_konteks2.py frasa                       -> konteks2/<id>_frasa.json  (frasa + cut + gerak karakter per frasa)
#   python3 -I scripts/ukur_konteks2.py lembar <n_per_video> <seed> -> konteks2/lembar_XX.jpg + konteks2/sampel_anotasi.json (untuk anotasi semantik)
#   python3 -I scripts/ukur_konteks2.py agregat                     -> konteks2/_agregat.json
# Frasa = kata berurutan yang dipisah jeda >= 0,25 s atau tanda baca (. , ? !), maks 3,5 s.
# Statistik otomatis per frasa: cut terdekat terhadap awal frasa, apakah ada cut di [-0,5, +0,8] s, onset gerak karakter (gerak2: mv_in naik
# dari < 2 % ke > 6 % setelah >= 0,2 s tenang) terhadap awal kata, rata-rata gerak karakter tersinkron kata (event-triggered average).
import sys, os, json, glob, re, subprocess
import numpy as np
G2 = '/root/gajelu/analisa_ref/gerak2'; OUT = '/root/gajelu/analisa_ref/konteks2'
SRC = ['/root/gajelu/analisa_ref/konteks/{}_words.json', '/root/gajelu/analisa_ref/audio_dalam/stt/{}_words.json', OUT + '/{}_words.json']
def daftar(p): return [ln.strip().split('\t') for ln in open(p) if ln.strip()]
def words(vid):
    for s in SRC:
        f = s.format(vid)
        if os.path.exists(f): return json.load(open(f))['words'], f
    return None, None
def transkrip(lst):
    from faster_whisper import WhisperModel
    m = None
    for vid, path in daftar(lst):
        if words(vid)[0] is not None: continue
        if m is None: m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=1)
        au = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
        segs, info = m.transcribe(au, language='id', word_timestamps=True, vad_filter=True, beam_size=1)
        W, S = [], []
        for s in segs:
            S.append([round(s.start, 2), round(s.end, 2), s.text.strip()])
            for w in s.words: W.append([round(w.start, 2), round(w.end, 2), w.word.strip(), round(w.probability, 2)])
        json.dump(dict(video=os.path.basename(path), lang=info.language, dur=info.duration, segments=S, words=W), open(OUT + f'/{vid}_words.json', 'w'), ensure_ascii=False)
        print('ok', vid, len(W), flush=True)
def phrases(W):
    P = []; cur = []
    for w in W:
        if cur and (w[0] - cur[-1][1] >= 0.25 or re.search(r'[.,?!]$', cur[-1][2]) or w[1] - cur[0][0] > 3.5):
            P.append(cur); cur = []
        cur.append(w)
    if cur: P.append(cur)
    return [dict(t0=p[0][0], t1=p[-1][1], n=len(p), teks=' '.join(x[2] for x in p)) for p in P]
def g2(vid):
    f = os.path.join(G2, vid + '.json')
    if not os.path.exists(f): return None
    d = json.load(open(f)); R = d['rows']; t = np.array(d['t']); fps = d['fps']
    i = np.array([r['i'] for r in R]); tt = t[np.clip(i, 0, len(t) - 1)]
    cut = np.array([r['cut'] for r in R], bool)
    mvin = np.array([r.get('mv_in', np.nan) if r.get('mask') else np.nan for r in R], float)
    cam = np.array([r['cam'] for r in R], float) / 180     # W/s
    Z = np.array([r.get('zone', [np.nan] * 15) if r.get('mask') else [np.nan] * 15 for r in R], float).reshape(len(R), 3, 5)
    c = tt[cut]; c = np.array([x for k, x in enumerate(c) if k == 0 or x - c[k - 1] > 0.25])   # gabung cut beruntun (flash/transisi multi-frame)
    return dict(t=tt, cut=cut, mvin=mvin, cam=cam, fps=fps, cuts=c, zh=Z[:, 0, 0], zb=Z[:, 1, 0])
def onsets(G):
    m = np.nan_to_num(G['mvin'], nan=0.0); k = int(round(G['fps'] * 0.2)); on = []
    still = G['cam'] < 0.021
    for j in range(k, len(m)):
        if m[j] > 0.06 and m[j - 1] <= 0.06 and np.all(m[j - k:j - 1] < 0.02) and still[j] and not G['cut'][max(0, j - k):j + 1].any():
            on.append(G['t'][j])
    return np.array(on)
def frasa():
    os.makedirs(OUT, exist_ok=True)
    for vid, path in daftar(G2 + '/_daftar_semua.txt'):
        W, src = words(vid); G = g2(vid)
        if W is None or G is None: print('lewat', vid, W is None, G is None); continue
        P = phrases(W); cuts = G['cuts']; ons = onsets(G)
        for p in P:
            dc = cuts - p['t0']; near = dc[(dc > -2) & (dc < 2)]
            p['cut_rel'] = round(float(near[np.argmin(np.abs(near))]), 3) if len(near) else None
            p['cut_dekat'] = bool(len(dc[(dc >= -0.5) & (dc <= 0.8)]))
            do = ons - p['t0']; nn = do[(do > -1) & (do < 1.5)]
            p['onset_gerak_rel'] = round(float(nn[np.argmin(np.abs(nn))]), 3) if len(nn) else None
        # event-triggered average gerak karakter (mv_in) di sekitar awal kata, kamera diam, tanpa cut +-0.6 s
        lags = np.arange(-0.6, 0.81, 1 / 30); eta = []; eta_awal = []
        m = G['mvin']; t = G['t']
        for w in W:
            j0 = np.searchsorted(t, w[0] - 0.6); j1 = np.searchsorted(t, w[0] + 0.8)
            if j1 - j0 < 30 or G['cut'][j0:j1].any() or (G['cam'][j0:j1] > 0.021).any() or np.isnan(m[j0:j1]).any(): continue
            seg = np.interp(w[0] + lags, t[j0:j1], m[j0:j1]); eta.append(seg - seg[:6].mean())
        for p in P:
            j0 = np.searchsorted(t, p['t0'] - 0.6); j1 = np.searchsorted(t, p['t0'] + 0.8)
            if j1 - j0 < 30 or G['cut'][j0:j1].any() or (G['cam'][j0:j1] > 0.021).any() or np.isnan(m[j0:j1]).any(): continue
            seg = np.interp(p['t0'] + lags, t[j0:j1], m[j0:j1]); eta_awal.append(seg - seg[:6].mean())
        ez = {}
        for zk in ('zh', 'zb'):
            E = []; mz = G[zk]
            for w in W:
                j0 = np.searchsorted(t, w[0] - 0.6); j1 = np.searchsorted(t, w[0] + 0.8)
                if j1 - j0 < 30 or G['cut'][j0:j1].any() or (G['cam'][j0:j1] > 0.021).any() or np.isnan(mz[j0:j1]).any(): continue
                seg = np.interp(w[0] + lags, t[j0:j1], mz[j0:j1]); E.append(seg - seg[:6].mean())
            ez[zk] = (np.mean(E, 0).round(4).tolist() if E else None, len(E))
        dur = float(t[-1])
        json.dump(dict(video=vid, sumber_transkrip=src, dur=dur, n_kata=len(W), kata_per_detik=round(len(W) / dur, 2), n_frasa=len(P), n_cut=int(len(cuts)), frasa=P,
                       eta_lags=lags.round(3).tolist(), eta_kata=np.mean(eta, 0).round(4).tolist() if eta else None, n_eta_kata=len(eta),
                       eta_frasa=np.mean(eta_awal, 0).round(4).tolist() if eta_awal else None, n_eta_frasa=len(eta_awal), n_onset=int(len(ons)), eta_kepala=ez['zh'][0], n_eta_kepala=ez['zh'][1], eta_badan=ez['zb'][0], n_eta_badan=ez['zb'][1]),
                  open(os.path.join(OUT, vid + '_frasa.json'), 'w'), ensure_ascii=False)
        print('ok', vid, len(P), 'frasa', flush=True)
def lembar(n, seed):
    import cv2
    rng = np.random.default_rng(seed); vids = dict(daftar(G2 + '/_daftar_semua.txt')); samp = []
    for f in sorted(glob.glob(OUT + '/*_frasa.json')):
        d = json.load(open(f)); P = [p for p in d['frasa'] if p['n'] >= 2 and p['t0'] > 1.0 and p['t1'] < d['dur'] - 3]
        for k in sorted(rng.choice(len(P), min(n, len(P)), replace=False)): samp.append((d['video'], P[k]))
    rows = []; meta = []
    for q, (vid, p) in enumerate(samp):
        tiles = []
        for tq in (p['t0'] - 0.3, p['t0'] + 0.3, (p['t0'] + p['t1']) / 2, p['t1']):
            b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, tq):.2f}', '-i', vids[vid], '-frames:v', '1', '-vf', 'scale=108:192', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
            im = np.frombuffer(b, np.uint8).reshape(192, 108, 3).copy() if len(b) == 108 * 192 * 3 else np.zeros((192, 108, 3), np.uint8); tiles.append(im)
        txt = np.full((192, 330, 3), 255, np.uint8); cv2.putText(txt, '#%d %s %.1f' % (q, vid, p['t0']), (4, 18), 0, 0.5, (0, 0, 200), 1)
        words_ = p['teks'].split(); line = ''; y = 42
        for w in words_:
            if len(line) + len(w) > 26: cv2.putText(txt, line, (4, y), 0, 0.55, (0, 0, 0), 1); y += 22; line = ''
            line += w + ' '
        cv2.putText(txt, line, (4, y), 0, 0.55, (0, 0, 0), 1)
        rows.append(np.hstack([txt] + tiles)); meta.append(dict(no=q, video=vid, t0=p['t0'], t1=p['t1'], teks=p['teks']))
    for s in range(0, len(rows), 10):
        cv2.imwrite(OUT + '/lembar_%02d.jpg' % (s // 10), np.vstack(rows[s:s + 10]), [cv2.IMWRITE_JPEG_QUALITY, 80])
    json.dump(meta, open(OUT + '/sampel_anotasi.json', 'w'), indent=0, ensure_ascii=False); print(len(meta), 'frasa sampel')
def agregat():
    D = [json.load(open(f)) for f in sorted(glob.glob(OUT + '/*_frasa.json'))]
    P = [p for d in D for p in d['frasa']]
    cr = np.array([p['cut_rel'] for p in P if p['cut_rel'] is not None]); og = np.array([p['onset_gerak_rel'] for p in P if p['onset_gerak_rel'] is not None])
    # KONTROL: waktu acak (seragam) dengan cut yang sama -> apakah cut benar-benar terkunci ke awal frasa?
    rng = np.random.default_rng(0); ctrl = []; ctrl_dekat = []
    for d in D:
        G = g2(d['video']); cuts = G['cuts']
        for t0 in rng.uniform(1, d['dur'] - 3, d['n_frasa']):
            dc = cuts - t0; near = dc[(dc > -2) & (dc < 2)]
            if len(near): ctrl.append(float(near[np.argmin(np.abs(near))]))
            ctrl_dekat.append(bool(len(dc[(dc >= -0.5) & (dc <= 0.8)])))
    ctrl = np.array(ctrl)
    lags = np.array(D[0]['eta_lags'])
    def eta(key, nkey):
        E = [np.array(d[key]) * d[nkey] for d in D if d[key]]; N = sum(d[nkey] for d in D if d[key]); e = np.sum(E, 0) / N
        return dict(n=N, puncak_lag_s=round(float(lags[np.argmax(e)]), 3), naik_50pct_lag_s=round(float(lags[np.argmax(e >= 0.5 * e.max())]), 3), kurva=e.round(4).tolist())
    per = {d['video']: dict(dur=round(d['dur'], 1), kata_per_detik=d['kata_per_detik'], frasa=d['n_frasa'], cut_per_menit=round(d['n_cut'] / d['dur'] * 60, 1),
                            frasa_dengan_cut=round(float(np.mean([p['cut_dekat'] for p in d['frasa']])), 3)) for d in D}
    res = dict(n_video=len(D), n_frasa=len(P), n_kata=sum(d['n_kata'] for d in D),
               kata_per_detik_p25_50_75=np.percentile([d['kata_per_detik'] for d in D], [25, 50, 75]).round(2).tolist(),
               cut_per_menit_p25_50_75=np.percentile([v['cut_per_menit'] for v in per.values()], [25, 50, 75]).round(1).tolist(),
               frasa_dengan_cut_m05_p08=round(float(np.mean([p['cut_dekat'] for p in P])), 3),
               cut_rel_awal_frasa_p25_50_75=np.percentile(cr, [25, 50, 75]).round(2).tolist(), cut_dalam_05s=round(float((np.abs(cr) <= 0.5).mean()), 3), n_cut_rel=len(cr),
               KONTROL_acak_cut_rel_p25_50_75=np.percentile(ctrl, [25, 50, 75]).round(2).tolist(), KONTROL_acak_cut_dalam_05s=round(float((np.abs(ctrl) <= 0.5).mean()), 3),
               KONTROL_acak_dengan_cut_m05_p08=round(float(np.mean(ctrl_dekat)), 3),
               onset_gerak_rel_awal_frasa_p25_50_75=np.percentile(og, [25, 50, 75]).round(2).tolist() if len(og) else None, n_onset=len(og),
               durasi_frasa_p25_50_75=np.percentile([p['t1'] - p['t0'] for p in P], [25, 50, 75]).round(2).tolist(),
               kata_per_frasa_p50=float(np.median([p['n'] for p in P])),
               eta_kata=eta('eta_kata', 'n_eta_kata'), eta_frasa=eta('eta_frasa', 'n_eta_frasa'), eta_kepala=eta('eta_kepala', 'n_eta_kepala'), eta_badan_tangan=eta('eta_badan', 'n_eta_badan'), lags=lags.round(3).tolist(), per_video=per)
    ann = OUT + '/anotasi_semantik.json'
    if os.path.exists(ann):
        A = json.load(open(ann)); v = [a for a in A if a.get('cocok') in (0, 1, 2)]
        if v:
            k = np.array([a['cocok'] for a in v]); n = len(k); p1 = float((k >= 1).mean()); p2 = float((k == 2).mean())
            res['semantik'] = dict(n=n, video=len(set(a['video'] for a in v)), tervisual_langsung=round(p2, 3), tervisual_langsung_atau_umum=round(p1, 3),
                                   ci95_langsung=[round(p2 - 1.96 * (p2 * (1 - p2) / n) ** .5, 3), round(p2 + 1.96 * (p2 * (1 - p2) / n) ** .5, 3)],
                                   jenis={j: sum(1 for a in v if a.get('jenis') == j) for j in sorted(set(a.get('jenis', '') for a in v))})
    json.dump(res, open(OUT + '/_agregat.json', 'w'), indent=1, ensure_ascii=False)
    print(json.dumps({k: v for k, v in res.items() if k not in ('per_video', 'lags', 'eta_kepala', 'eta_badan_tangan')} | {'eta_kata': {k: v for k, v in res['eta_kata'].items() if k != 'kurva'}, 'eta_frasa': {k: v for k, v in res['eta_frasa'].items() if k != 'kurva'}, 'eta_kepala': {k: v for k, v in res['eta_kepala'].items() if k != 'kurva'}, 'eta_badan_tangan': {k: v for k, v in res['eta_badan_tangan'].items() if k != 'kurva'}}, indent=1, ensure_ascii=False))
if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'transkrip': transkrip(sys.argv[2])
    elif c == 'frasa': frasa()
    elif c == 'lembar': lembar(int(sys.argv[2]), int(sys.argv[3]))
    elif c == 'agregat': agregat()
