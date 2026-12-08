#!/usr/bin/env python3
# Katalog SEMUA jenis gerak kamera dari analisa_ref/kamera/<video>.json (hasil ukur_kamera.py).
#   nice -n 19 python3 -I scripts/katalog_kamera.py [--strips VIDEODIR]
# Menulis analisa_ref/kamera/_agregat.json (statistik shot) dan _katalog.json (per jenis gerak: definisi kriteria,
# jumlah video K/E, kejadian/menit, contoh terbaik + fit kurva easing + amplitudo, spektrum handheld).
# --strips: buat strip 8 frame bukti per contoh di analisa_ref/kamera/contoh/<gerak>_<n>.jpg (ffmpeg, 1 proses).
import sys, os, json, glob, math, subprocess
import numpy as np

D = 'analisa_ref/kamera'
VDIR = None
if '--strips' in sys.argv: VDIR = sys.argv[sys.argv.index('--strips') + 1]
files = sorted(f for f in glob.glob(D + '/*.json') if not os.path.basename(f).startswith('_'))
# Kompilasi/duplikat (dicek dengan urutan durasi shot): 86e02a8a = 77b2d48a; 562d1202 berisi faf6bea0 + 77b2d48a;
# d625afb7 berisi 431f05b1 + c373d940 + 219418f5; abf8fb0e berisi e1c80cfa + a3bf889d + 6f162fc1. Dikeluarkan supaya tidak dihitung dua kali.
EXCL = ('86e02a8a', '562d1202', 'd625afb7', 'abf8fb0e')
V = [json.load(open(f)) for f in files]
V = [v for v in V if not any(x in v['name'] for x in EXCL)]
isK = lambda v: v['name'].startswith('AhaTik')


def sm(x, n):
    n = max(1, int(n))
    if n <= 1 or len(x) < n: return np.asarray(x, float)
    k = np.ones(n) / n
    return np.convolve(np.pad(x, (n // 2, n - 1 - n // 2), mode='edge'), k, mode='valid')


def pct(a, q):
    return round(float(np.percentile(a, q)), 3) if len(a) else None


# ---------- kurva & fit ----------
def fam():
    F = {}
    F['linear'] = lambda u: u
    F['sineInOut'] = lambda u: 0.5 - 0.5 * np.cos(np.pi * u)
    F['cubicInOut'] = lambda u: np.where(u < .5, 4 * u ** 3, 1 - (-2 * u + 2) ** 3 / 2)
    F['quintInOut'] = lambda u: np.where(u < .5, 16 * u ** 5, 1 - (-2 * u + 2) ** 5 / 2)
    F['cubicOut'] = lambda u: 1 - (1 - u) ** 3
    F['expoOut'] = lambda u: np.where(u >= 1, 1, 1 - 2 ** (-10 * u))
    F['quadIn'] = lambda u: u ** 2
    F['sineIn'] = lambda u: 1 - np.cos(np.pi * u / 2)
    F['quadOut'] = lambda u: 1 - (1 - u) ** 2
    return F
FAM = fam()


def asym(u, a, b):
    k = a / (a + b)
    return np.where(u < k, k * (u / k) ** a, 1 - (1 - k) * ((1 - u) / (1 - k)) ** b)


def fit_curve(y):
    """y: posisi kumulatif (n titik) dari awal ke akhir gerak. Normalisasi 0..1, cocokkan keluarga + asym(a,b)."""
    y = np.asarray(y, float)
    if len(y) < 5 or abs(y[-1] - y[0]) < 1e-9: return None
    yn = (y - y[0]) / (y[-1] - y[0]); u = np.linspace(0, 1, len(y))
    res = {k: float(np.sqrt(np.mean((f(u) - yn) ** 2))) for k, f in FAM.items()}
    best = min(res, key=res.get)
    ba = None
    for a in np.arange(1.0, 4.01, 0.25):
        for b in np.arange(1.0, 4.01, 0.25):
            e = float(np.sqrt(np.mean((asym(u, a, b) - yn) ** 2)))
            if ba is None or e < ba[2]: ba = (float(a), float(b), e)
    return dict(terbaik=best, rmse=round(res[best], 4), semua={k: round(v, 4) for k, v in sorted(res.items(), key=lambda kv: kv[1])[:4]},
                asym_a=ba[0], asym_b=ba[1], asym_rmse=round(ba[2], 4))


def damped_fit(y, fps):
    """y(t) = c + A e^{-k t} sin(2 pi f t + phi), cari f,k,phi dengan grid, A,c linear. t dari awal jendela."""
    y = np.asarray(y, float); n = len(y)
    if n < 8: return None
    t = np.arange(n) / fps; best = None
    for f in np.arange(1.0, 8.01, 0.25):
        for k in (1, 2, 3, 4, 6, 8, 11, 15):
            for ph in np.linspace(0, np.pi, 8, endpoint=False):
                for t0 in np.arange(0, min(0.5, t[-1] / 2), 1 / fps * 2):
                    tt = np.clip(t - t0, 0, None); b = np.exp(-k * tt) * np.sin(2 * np.pi * f * tt + ph) * (t >= t0)
                    X = np.c_[b, np.ones(n)]; coef, *_ = np.linalg.lstsq(X, y, rcond=None); r = float(np.sqrt(np.mean((X @ coef - y) ** 2)))
                    if best is None or r < best[0]: best = (r, f, k, ph, t0, coef[0])
    r, f, k, ph, t0, A = best
    return dict(A=round(abs(float(A)), 3), f=round(float(f), 2), k=float(k), phi=round(float(ph), 2), t_mulai=round(float(t0), 3), rmse=round(r, 4),
                rentang=round(float(np.ptp(y)), 3))


def trim_motion(rate, fps, thr):
    """potong awal/akhir yang diam (|rate| < thr) -> (i0, i1)"""
    idx = np.where(np.abs(rate) >= thr)[0]
    if len(idx) == 0: return None
    return int(idx[0]), int(idx[-1]) + 1


def series(v, s):
    p = v['per_frame']; a, b = s['i0'], s['i1']
    g = lambda k: np.array(p[k][a:b], float)
    tx, ty, lz, rot, inl, res, sh, md = g('tx'), g('ty'), g('lz'), g('rot'), g('inl'), g('res'), g('sh'), g('md')
    dup = np.array(p['dup'][a:b])
    ok = (inl > 0.3) | (dup > 0)
    for arr in (tx, ty, lz, rot): arr[~ok] = 0; arr[0] = 0
    return dict(tx=tx, ty=ty, lz=lz, rot=rot, inl=inl, res=res, sh=sh, md=md, dup=dup, ok=ok)


# ---------- agregat shot ----------
def agg(group):
    shots = [s for v in group for s in v['shots']]
    dur = np.array([s['dur'] for s in shots]); T = dur.sum()
    tw = lambda pred: round(float(sum(s['dur'] for s in shots if pred(s)) / T), 3)
    statis = lambda s: abs(s['zoom_total'] - 1) < 0.025 and abs(s['pan_pct']) < 3 and abs(s['tilt_pct']) < 3 and abs(s['roll_deg']) < 1.5
    pushes = [s for s in shots if s['zoom_total'] >= 1.025 and s['dur'] >= 0.8]
    pulls = [s for s in shots if s['zoom_total'] <= 0.975 and s['dur'] >= 0.8]
    pans = [s for s in shots if abs(s['pan_pct']) >= 4 and s['dur'] >= 0.8]
    tilts = [s for s in shots if abs(s['tilt_pct']) >= 4 and s['dur'] >= 0.8]
    mins = sum(v['dur'] for v in group) / 60
    eas = {}
    for s in shots:
        if s['dur'] >= 1.5 and not statis(s): eas[s['easing']] = eas.get(s['easing'], 0) + 1
    return dict(
        n_video=len(group), menit=round(mins, 1), n_shot=len(shots), shot_per_menit=round(len(shots) / mins, 1),
        durasi_shot=dict(median=pct(dur, 50), p10=pct(dur, 10), p25=pct(dur, 25), p75=pct(dur, 75), p90=pct(dur, 90), rata=round(float(dur.mean()), 2)),
        porsi_waktu=dict(statis=tw(statis), push_in=tw(lambda s: s['zoom_total'] >= 1.025), pull_out=tw(lambda s: s['zoom_total'] <= 0.975),
                         pan=tw(lambda s: abs(s['pan_pct']) >= 4), tilt=tw(lambda s: abs(s['tilt_pct']) >= 4), roll=tw(lambda s: abs(s['roll_deg']) >= 2)),
        frac_frame_bergerak=round(float(sum(s['frac_bergerak'] * s['dur'] for s in shots) / T), 3),
        push=dict(n=len(pushes), total_median=pct([s['zoom_total'] for s in pushes], 50), total_p90=pct([s['zoom_total'] for s in pushes], 90),
                  laju_pct_s_median=pct([s['zoom_pct_s'] for s in pushes], 50), laju_p10=pct([s['zoom_pct_s'] for s in pushes], 10),
                  laju_p90=pct([s['zoom_pct_s'] for s in pushes], 90), puncak_median=pct([s['zoom_pct_s_puncak'] for s in pushes], 50)),
        pull=dict(n=len(pulls), total_median=pct([s['zoom_total'] for s in pulls], 50), laju_pct_s_median=pct([s['zoom_pct_s'] for s in pulls], 50),
                  puncak_median=pct([s['zoom_pct_s_puncak'] for s in pulls], 50)),
        pan=dict(n=len(pans), total_abs_median=pct([abs(s['pan_pct']) for s in pans], 50), laju_rata_median=pct([abs(s['pan_pct']) / s['dur'] for s in pans], 50),
                 puncak_median=pct([s['pan_pct_s_puncak'] for s in pans], 50), puncak_p90=pct([s['pan_pct_s_puncak'] for s in pans], 90)),
        tilt=dict(n=len(tilts), total_abs_median=pct([abs(s['tilt_pct']) for s in tilts], 50), laju_rata_median=pct([abs(s['tilt_pct']) / s['dur'] for s in tilts], 50),
                  puncak_median=pct([s['tilt_pct_s_puncak'] for s in tilts], 50)),
        mulai_gerak_s_median=pct([s['mulai_gerak_s'] for s in shots if s['mulai_gerak_s'] is not None and not statis(s) and s['dur'] > 1.5], 50),
        easing_shot_gt1_5s=eas,
        transisi_lunak_per_menit=round(sum(len(v['transisi_lunak']) for v in group) / mins, 2),
        dialog={k: round(float(np.mean([v['dialog'][k] for v in group if v.get('dialog') and v['dialog'].get(k) is not None])), 3)
                for k in ['kata_per_s', 'kalimat_per_shot', 'potong_dekat_akhir_kalimat_0.3s', 'peluang_acak_akhir_kalimat_0.3s', 'potong_di_jeda_kata',
                          'potong_tengah_kata', 'peluang_acak_tengah_kata', 'potong_dekat_ganti_speaker_0.4s']},
    )


# ---------- detektor jenis gerak ----------
EV = {}
def add(kind, v, t0, t1, score, **kw):
    EV.setdefault(kind, []).append(dict(video=v['name'], K=isK(v), t0=round(t0, 2), t1=round(t1, 2), skor=round(float(score), 3), **kw))


for v in V:
    fps = v['src_fps']; P = v['per_frame']
    N = len(P['tx'])
    # residu "diam" video (baseline parallax=0): median residu pada shot statis
    stat_res = [s['residu_med'] for s in v['shots'] if abs(s['zoom_total'] - 1) < 0.01 and abs(s['pan_pct']) < 1 and s['dur'] > 1]
    base_res = float(np.median(stat_res)) if stat_res else 0.1
    # whip: >=2 frame berturut |tx| atau |ty| > 4 %/frame (~>100 %/s), tanpa potongan (hc tinggi)
    tx = np.array(P['tx']); ty = np.array(P['ty']); hc = np.array(P['hc']); md = np.array(P['md'])
    fast = (np.maximum(np.abs(tx), np.abs(ty)) * fps > 100) & (hc > 0.75)
    cutset = set(int(round(c * fps)) for c in v['cuts_t'])
    i = 0
    while i < N:
        if fast[i]:
            j = i
            while j + 1 < N and fast[j + 1]: j += 1
            if j - i + 1 >= 2 and not any(k in cutset for k in range(i, j + 1)):
                tot_x, tot_y = float(tx[i:j + 1].sum()), float(ty[i:j + 1].sum())
                if max(abs(tot_x), abs(tot_y)) > 15:
                    add('whip', v, i / fps, (j + 1) / fps, max(abs(tot_x), abs(tot_y)), arah='horizontal' if abs(tot_x) > abs(tot_y) else 'vertikal',
                        total_pct=round(tot_x if abs(tot_x) > abs(tot_y) else tot_y, 1), puncak_pct_s=round(float(np.max(np.maximum(np.abs(tx[i:j + 1]), np.abs(ty[i:j + 1]))) * fps), 0),
                        frame=j - i + 1)
            i = j + 1
        else: i += 1
    for s in v['shots']:
        if s['dur'] < 0.5: continue
        S = series(v, s); n = len(S['tx']); dur = s['dur']
        lzc = np.cumsum(S['lz']); xc = np.cumsum(S['tx']); yc = np.cumsum(S['ty']); rc = np.cumsum(S['rot'])
        w = max(3, int(fps / 5) | 1)
        vz = sm(S['lz'], w) * fps * 100; vx = sm(S['tx'], w) * fps; vy = sm(S['ty'], w) * fps; vr = sm(S['rot'], w) * fps
        zt = (math.exp(lzc[-1]) - 1) * 100
        shres = float(np.median(S['res'][S['dup'] == 0])) if np.any(S['dup'] == 0) else 0
        par = shres / max(0.05, base_res)
        common = dict(dur_shot=round(dur, 2), residu_rel=round(par, 2))
        # --- zoom: pelan / snap / kick
        if abs(zt) >= 2.5:
            pkz = float(np.max(np.abs(vz)))
            tm = trim_motion(vz, fps, max(0.6, 0.15 * pkz))
            if tm:
                a, b = tm; seg = lzc[max(0, a - 1):b]
                ft = fit_curve(seg) if len(seg) >= 5 else None
                mdur = (b - a) / fps
                kind = None
                if pkz >= 40 and mdur <= 0.8: kind = 'snap-zoom-in' if zt > 0 else 'snap-zoom-out'
                elif pkz < 40: kind = 'push-in-pelan' if zt > 0 else 'pull-out-pelan'
                else: kind = 'push-in-cepat' if zt > 0 else 'pull-out-cepat'
                # dolly vs zoom lensa: parallax (residu relatif) & keyakinan
                lens = 'dolly (parallax)' if par > 1.6 else ('zoom lensa / dolly jauh' if par < 1.15 else 'tidak pasti')
                conf = round(min(1.0, abs(par - 1.35) / 0.8), 2)
                add(kind, v, s['t0'] + a / fps, s['t0'] + b / fps, abs(zt), total_pct=round(zt, 1), laju_rata_pct_s=round(zt / max(mdur, 1e-3), 2),
                    puncak_pct_s=round(pkz, 1), durasi_gerak=round(mdur, 2), mulai_setelah_s=round(a / fps, 2), diam_akhir_s=round((n - b) / fps, 2),
                    fit=ft, lensa=lens, keyakinan_lensa=conf, **common)
                # kick: diam >= 60% shot awal lalu lonjakan zoom cepat
                if a / n >= 0.55 and pkz >= 12 and dur >= 1.5:
                    add('diam-lalu-kick', v, s['t0'] + a / fps, s['t0'] + b / fps, pkz, total_pct=round(zt, 1), diam_dulu_s=round(a / fps, 2), puncak_pct_s=round(pkz, 1), fit=ft, **common)
        # --- pan / tilt / truck / crane / tracking
        for comp, cum, vv, lbl in (('x', xc, vx, 'pan'), ('y', yc, vy, 'tilt')):
            tot = float(cum[-1])
            if abs(tot) >= 4:
                pk = float(np.max(np.abs(vv)))
                if pk > 100: continue  # whip ditangani terpisah
                tm = trim_motion(vv, fps, max(0.8, 0.15 * pk))
                if not tm: continue
                a, b = tm; ft = fit_curve(cum[max(0, a - 1):b]); mdur = (b - a) / fps
                if par > 1.8:
                    kind = ('truck/tracking (parallax)' if lbl == 'pan' else 'crane/boom (parallax)')
                else:
                    kind = lbl
                add(kind, v, s['t0'] + a / fps, s['t0'] + b / fps, abs(tot), total_pct=round(tot, 1), laju_rata_pct_s=round(abs(tot) / max(mdur, 1e-3), 2),
                    puncak_pct_s=round(pk, 1), durasi_gerak=round(mdur, 2), fit=ft, **common)
        # --- roll / dutch
        if abs(rc[-1]) >= 2 or (np.ptp(rc) >= 3):
            add('roll/dutch', v, s['t0'], s['t1'], max(abs(rc[-1]), np.ptp(rc)), total_deg=round(float(rc[-1]), 2), rentang_deg=round(float(np.ptp(rc)), 2),
                puncak_deg_s=round(float(np.max(np.abs(vr))), 1), fit=fit_curve(rc) if abs(rc[-1]) >= 2 else None, **common)
        # --- orbit/arc: pan + zoom sedikit + parallax tinggi, arah pan konsisten
        if par > 2.0 and abs(xc[-1]) >= 6 and dur >= 1.0:
            add('orbit/arc? (parallax+pan)', v, s['t0'], s['t1'], par * abs(xc[-1]), pan_pct=round(float(xc[-1]), 1), zoom_pct=round(zt, 1), **common)
        # --- handheld sway & micro-shake (spektrum posisi setelah dibuang tren 1 s)
        if dur >= 2.0:
            wl = max(3, int(fps * 1.0) | 1)
            dx = xc - sm(xc, wl); dy = yc - sm(yc, wl)
            amp_rms = float(np.sqrt(np.mean(dx ** 2 + dy ** 2)))
            hfx = S['tx'] - sm(S['tx'], max(3, int(0.4 * fps) | 1)); hf = float(np.sqrt(np.mean(hfx ** 2)) * fps)
            if amp_rms >= 0.3 and abs(zt) < 15 and par < 1.6:  # dasar estimator ~0,006 %; K umum 0,05-0,11 % (lihat ukuran/_ukuran.json)
                sig = dx + 1j * dy
                F = np.abs(np.fft.rfft(dx * np.hanning(n))) + np.abs(np.fft.rfft(dy * np.hanning(n)))
                fr = np.fft.rfftfreq(n, 1 / fps)
                m = (fr >= 0.2)
                fpk = float(fr[m][np.argmax(F[m])]) if m.any() else 0
                cen = float(np.sum(fr[m] * F[m]) / max(1e-9, F[m].sum())) if m.any() else 0
                kind = 'handheld-sway' if fpk < 2.5 else 'micro-shake'
                add(kind, v, s['t0'], s['t1'], amp_rms, amp_rms_pct=round(amp_rms, 3), puncak_ptp_pct=round(float(max(np.ptp(dx), np.ptp(dy))), 2),
                    frek_puncak_hz=round(fpk, 2), frek_sentroid_hz=round(cen, 2), roll_rms_deg=round(float(np.std(rc - sm(rc, wl))), 3), **common)
            # burst getar benturan: jendela 0,5 s dengan energi HF > 4x median shot
            e = sm((S['tx'] * fps) ** 2 + (S['ty'] * fps) ** 2, max(3, int(0.15 * fps)))
            med = float(np.median(e)) + 1e-6
            k = int(np.argmax(e))
            if e[k] > 25 * med and e[k] > 30 and np.max(np.abs(vx)) < 100 and 0.2 * n < k < n - 2:
                j0 = max(0, k - int(0.3 * fps)); j1 = min(n, k + int(0.7 * fps))
                fx = damped_fit(np.cumsum(S['tx'][j0:j1]), fps); fz = damped_fit(np.cumsum(S['lz'][j0:j1]) * 100, fps)
                add('shake-benturan', v, s['t0'] + j0 / fps, s['t0'] + j1 / fps, math.sqrt(e[k]), puncak_pct_s=round(math.sqrt(e[k]), 1),
                    fit_x=fx, fit_zoom=fz, amp_pct=fx['A'] if fx else None, frek_hz=fx['f'] if fx else None, redam_per_s=fx['k'] if fx else None, **common)
        # --- drift: gerak sangat pelan terus-menerus
        if dur >= 1.5 and 0.25 <= abs(zt) / dur < 1.5 and abs(xc[-1]) < 4 and abs(yc[-1]) < 4:
            add('drift-pelan', v, s['t0'], s['t1'], dur, zoom_pct_s=round(zt / dur, 2), pan_pct_s=round(float(xc[-1]) / dur, 2), **common)
        # --- settle setelah potongan: 0-0,6 s pertama bergerak lalu melambat ke diam
        k6 = min(n, int(0.6 * fps))
        if dur >= 1.2 and k6 > 4:
            sp = np.sqrt(vx ** 2 + vy ** 2 + (vz * 0.5) ** 2)
            first = float(sp[1:k6].mean()); rest = float(sp[k6:].mean()) if n > k6 else 0
            if first > 6 and rest < 0.35 * first:
                add('settle-setelah-potong', v, s['t0'], s['t0'] + k6 / fps, first, laju_awal_pct_s=round(first, 1), laju_sesudah=round(rest, 1),
                    geser_pct=round(float(math.hypot(xc[k6 - 1], yc[k6 - 1])), 2), fit=fit_curve(np.hypot(xc[:k6], yc[:k6])), **common)
        # --- rack focus kandidat: ketajaman berubah >= 50 % monoton, gerak kecil
        shs = sm(S['sh'], max(3, int(fps / 3)))
        if dur >= 1.0 and abs(zt) < 6 and abs(xc[-1]) < 6 and shs.min() > 1:
            r = float(shs.max() / shs.min())
            ia, ib = int(np.argmin(shs)), int(np.argmax(shs))
            if r >= 1.6 and abs(ia - ib) >= int(0.25 * fps):
                add('rack-focus?', v, s['t0'] + min(ia, ib) / fps, s['t0'] + max(ia, ib) / fps, r, rasio_tajam=round(r, 2),
                    arah='tajam->blur' if ia > ib else 'blur->tajam', **common)
        # --- reveal/wipe dari benda depan: lonjakan residu + beda piksel berkelanjutan tanpa potongan
        rr = sm(S['res'], max(3, int(fps / 5)))
        if dur >= 1.0:
            k = int(np.argmax(rr))
            if rr[k] > max(1.5, 6 * max(0.05, base_res)) and S['inl'][k] > 0.15 and 2 < k < n - 2:
                add('reveal/foreground-lewat?', v, s['t0'] + max(0, k - fps * 0.4) / fps if False else s['t0'] + max(0, k - int(0.4 * fps)) / fps,
                    s['t0'] + min(n, k + int(0.6 * fps)) / fps, float(rr[k]), residu_puncak=round(float(rr[k]), 2), **common)
    for tr in v['transisi_lunak']:
        add('dissolve/fade?', v, tr['t0'], tr['t1'], tr['hist_drift'], frame=tr['frames'])

K = [v for v in V if isK(v)]; E = [v for v in V if not isK(v)]
mK = sum(v['dur'] for v in K) / 60; mE = sum(v['dur'] for v in E) / 60
kat = {}
for kind, evs in sorted(EV.items()):
    ek = [e for e in evs if e['K']]; ee = [e for e in evs if not e['K']]
    vk = len({e['video'] for e in ek}); ve = len({e['video'] for e in ee})
    def summ(es):
        out = {}
        for key in ['total_pct', 'laju_rata_pct_s', 'puncak_pct_s', 'durasi_gerak', 'mulai_setelah_s', 'diam_akhir_s', 'amp_rms_pct', 'frek_puncak_hz',
                    'frek_sentroid_hz', 'total_deg', 'rentang_deg', 'puncak_ptp_pct', 'residu_rel', 'laju_awal_pct_s', 'geser_pct', 'diam_dulu_s', 'rasio_tajam', 'frame']:
            xs = [abs(e[key]) for e in es if e.get(key) is not None]
            if xs: out[key] = dict(p10=pct(xs, 10), median=pct(xs, 50), p90=pct(xs, 90))
        fits = [e['fit'] for e in es if e.get('fit')]
        if fits:
            cnt = {}
            for f in fits: cnt[f['terbaik']] = cnt.get(f['terbaik'], 0) + 1
            out['easing_terbaik_hitung'] = dict(sorted(cnt.items(), key=lambda kv: -kv[1]))
            out['asym_a_median'] = pct([f['asym_a'] for f in fits], 50); out['asym_b_median'] = pct([f['asym_b'] for f in fits], 50)
            out['rmse_median'] = pct([f['rmse'] for f in fits], 50); out['asym_rmse_median'] = pct([f['asym_rmse'] for f in fits], 50)
        lens = {}
        for e in es:
            if e.get('lensa'): lens[e['lensa']] = lens.get(e['lensa'], 0) + 1
        if lens: out['lensa_vs_dolly'] = lens
        return out
    top = sorted(evs, key=lambda e: -e['skor'])
    # contoh: utamakan keragaman video, ambil yang kuat tapi bukan pencilan ekstrem (persentil 50-95)
    # contoh: 3 Kacaurus + 2 Inggris, beda video, kuat tapi bukan pencilan ekstrem (persentil 50-95 dalam grup)
    ex = []
    for grp, want in ((ek, 3), (ee, 2)):
        srt = sorted(grp, key=lambda e: e['skor']); cand = srt[int(len(srt) * 0.4):int(len(srt) * 0.8) + 1][::-1] or srt[::-1]  # contoh TIPIKAL (persentil 40-80)
        seen = set(); got = 0
        for e in cand:
            if e['video'] in seen: continue
            ex.append(e); seen.add(e['video']); got += 1
            if got >= want: break
    kat[kind] = dict(n_K=len(ek), n_E=len(ee), video_K=f'{vk}/{len(K)}', video_E=f'{ve}/{len(E)}', per_menit_K=round(len(ek) / mK, 2), per_menit_E=round(len(ee) / mE, 2),
                     aturan_K=vk >= len(K) / 2, aturan_E=ve >= len(E) / 2, ringkas_K=summ(ek), ringkas_E=summ(ee), contoh=ex, terkuat=top[:3])

A = dict(catatan='Diukur di fps sumber (22,5 atau 30 fps; tidak ada video 60 fps). Shot = antar potongan keras. porsi_waktu = bobot durasi shot.',
         kacaurus=agg(K), inggris=agg(E), semua=agg(V),
         fps=dict((v['name'][:40], v['src_fps']) for v in V))
json.dump(A, open(D + '/_agregat.json', 'w'), indent=1, ensure_ascii=False)
json.dump(dict(catatan='Kejadian per jenis gerak. Kriteria di scripts/katalog_kamera.py. Tanda ? = kandidat otomatis, wajib dicek strip.', jenis=kat),
          open(D + '/_katalog.json', 'w'), indent=1, ensure_ascii=False)
json.dump(EV, open(D + '/_kejadian.json', 'w'), ensure_ascii=False)
for k, x in kat.items():
    print(f"{k:32s} K {x['n_K']:4d} ({x['video_K']}, {x['per_menit_K']}/mnt)  E {x['n_E']:4d} ({x['video_E']}, {x['per_menit_E']}/mnt)")

if VDIR:
    os.makedirs(D + '/contoh', exist_ok=True)
    for kind, x in kat.items():
        slug = kind.split(' ')[0].replace('/', '-').replace('?', '')
        for n, e in enumerate(x['contoh'][:5]):
            src = os.path.join(VDIR, e['video'] + '.mp4')
            pad = 0.15
            t0 = max(0, e['t0'] - pad); t1 = e['t1'] + pad
            if t1 - t0 > 6: t1 = t0 + 6
            dst = f"{D}/contoh/{slug}_{n + 1}.jpg"
            title = f"{kind} | {e['video'][:28]} {e['t0']}-{e['t1']}s"
            subprocess.run(['nice', '-n', '19', 'python3', '-I', 'scripts/strip_kamera.py', src, str(t0), str(t1), dst, '8', '150', title], capture_output=True)
            e['strip'] = dst
    json.dump(dict(catatan='Kejadian per jenis gerak. Tanda ? = kandidat otomatis, wajib dicek strip.', jenis=kat), open(D + '/_katalog.json', 'w'), indent=1, ensure_ascii=False)
