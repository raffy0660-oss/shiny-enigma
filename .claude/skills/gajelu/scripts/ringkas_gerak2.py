#!/usr/bin/env python3
# Ringkasan ukur_gerak2.py -> analisa_ref/gerak2/_agregat.json (+ per video <id>_ringkas.json)
#   python3 -I scripts/ringkas_gerak2.py [dir]
# Semua kecepatan dalam W/s (pecahan lebar layar per detik; x720 = px/s pada 720) atau tinggi-karakter/s. Ambang per detik, jadi 24 dan 30 fps adil.
import os, sys, json, glob
import numpy as np
D = sys.argv[1] if len(sys.argv) > 1 else '/root/gajelu/analisa_ref/gerak2'
CAM_STILL = 0.021      # W/s (= 15 px/s @720 = 0,5 px/frame @720 pada 30 fps)
def pc(a, p=(50,)):
    a = np.asarray(a, float); a = a[np.isfinite(a)]
    return [round(float(x), 4) for x in np.percentile(a, p)] if len(a) else None
def runs(b):
    b = np.r_[False, b, False]; d = np.diff(b.astype(int)); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))
def one(js):
    d = json.load(open(js)); R = d['rows']; fps = d['fps']; vid = os.path.basename(js)[:-5]
    n = len(R); g = lambda k, df=np.nan: np.array([r.get(k, df) for r in R], float)
    cut = g('cut', 0) > 0; near = np.convolve(cut, np.ones(5), 'same') > 0; shot = g('shot', 0)
    cam = g('cam') / 180; still = (cam < CAM_STILL) & ~near; ok = ~near
    has = g('mask', 0) > 0
    mv_all, mv_in, mv_out = g('mv_all'), g('mv_in'), g('mv_out'); mv2_in, mv2_out = g('mv2_in'), g('mv2_out')
    ch = g('ch'); cfrac = g('cfrac'); sp50 = g('sp_in50'); sp90 = g('sp_in90'); md = g('md')
    Z = np.array([r.get('zone', [np.nan] * 15) for r in R], float).reshape(n, 3, 5)
    typ = np.where(ch >= 0.8, 2, np.where(ch >= 0.4, 1, 0)); typ[~has] = -1
    S = ok & still & has
    ci = np.where(cut)[0]; ci = np.array([x for k, x in enumerate(ci) if k == 0 or x - ci[k - 1] > 0.25 * fps], int)   # gabung cut beruntun
    shots = np.diff(np.r_[0, ci, n]) / fps
    res = dict(video=vid, fps=fps, dur=round(n / fps, 1), cut_per_menit=round(len(ci) / (n / fps) * 60, 1), shot_p50=round(float(np.median(shots)), 2),
               masker=round(float(has.mean()), 3),
               kamera_diam=round(float(still[ok].mean()), 3), kamera_diam_ambang_x2=round(float(((cam < 2 * CAM_STILL) & ok)[ok].mean()), 3),
               kamera_Wps_p50_p90=pc(cam[ok], (50, 90)), kamera_px_per_frame720_p90=round(float(np.percentile(cam[ok], 90) * 720 / fps), 2),
               luas_bergerak_semua_p50=pc(mv_all[ok])[0], luas_bergerak_semua_saat_kamera_diam_p50=pc(mv_all[ok & still])[0] if (ok & still).any() else None,
               luas_bergerak_saat_kamera_gerak_p50=pc(mv_all[ok & ~still])[0] if (ok & ~still).any() else None,
               karakter_bergerak_frac_p50_p90=pc(mv_in[S], (50, 90)), latar_bergerak_frac_p50_p90=pc(mv_out[S], (50, 90)),
               karakter_bergerak_frac_ambang2x_p50=pc(mv2_in[S])[0] if S.any() else None, latar_bergerak_ambang2x_p50=pc(mv2_out[S])[0] if S.any() else None,
               karakter_diam_total=round(float((mv_in[S] < 0.01).mean()), 3) if S.any() else None)
    # kecepatan gerak karakter relatif tinggi karakter (saat bergerak)
    mvg = S & (mv_in > 0.03) & (sp50 > 0) & (ch > 0.05)
    res['kec_karakter_tinggi_per_s_p50_p90'] = pc(sp50[mvg] / (ch[mvg] * 320), (50, 90))
    res['kec_karakter_Wps_p50_p90'] = pc(sp50[mvg] / 180, (50, 90))
    res['kec_karakter_p90_Wps_p90'] = pc(sp90[mvg] / 180, (90,))
    res['langkah_per_frame_pct_tinggi_karakter_p90'] = round(float(np.percentile(sp90[mvg] / (ch[mvg] * 320) / fps * 100, 90)), 2) if mvg.any() else None
    # jenis shot
    js_ = {}
    for k, nm in ((0, 'wide'), (1, 'medium'), (2, 'closeup')):
        m = ok & (typ == k)
        if m.sum() < fps: continue
        mm = m & still
        js_[nm] = dict(porsi=round(float(m.sum() / max(1, (ok & has).sum())), 3), kamera_diam=round(float(still[m].mean()), 3),
                       karakter_bergerak_p50=pc(mv_in[mm])[0] if mm.any() else None, karakter_bergerak_p90=pc(mv_in[mm], (90,))[0] if mm.any() else None,
                       kec_tinggi_per_s_p50=pc(sp50[mm & (mv_in > 0.03)] / (ch[mm & (mv_in > 0.03)] * 320))[0] if (mm & (mv_in > 0.03)).sum() > 5 else None)
    res['per_jenis_shot'] = js_
    # hold (pose ditahan): run karakter diam (< 1 %) dalam shot, kamera diam, diapit gerak (> 6 %)
    holds = []; held = 0
    act = mv_in > 0.06; quiet = mv_in < 0.01
    for a, b in runs(S & quiet):
        if a > 0 and b < n and act[max(0, a - 3):a].any() and act[b:b + 3].any() and len(set(shot[a:b])) == 1: holds.append((b - a) / fps)
    res['hold_n_per_menit'] = round(len(holds) / (n / fps) * 60, 1); res['hold_durasi_p25_50_75'] = pc(holds, (25, 50, 75))
    res['hold_pendek_le_0_2s'] = round(float(np.mean(np.array(holds) <= 0.2)), 3) if holds else None
    # frame duplikat / on-2s di segmen bergerak
    mvseg = S & (np.convolve(mv_in > 0.06, np.ones(int(fps // 2) | 1), 'same') >= 0.6 * (int(fps // 2) | 1))
    # frame 'beku' di tengah gerak: karakter tidak bergerak (< 0,5 %) padahal frame sebelum DAN sesudah bergerak (> 5 %) = pose ditahan 1 frame (on-2s/ duplikat)
    prv = np.r_[False, mv_in[:-1] > 0.05]; nxt = np.r_[mv_in[1:] > 0.05, False]
    frz = S & (mv_in < 0.005) & prv & nxt
    res['frame_duplikat_saat_bergerak'] = round(float(frz.sum() / max(1, (S & prv & nxt).sum())), 4)
    res['frame_beku_md_lama'] = round(float((mvseg & (md < 0.25)).sum() / max(1, mvseg.sum())), 4)
    dp = np.where(mvseg & (md < 0.25))[0]
    res['duplikat_fase_mod5_konsentrasi'] = round(float(np.bincount(dp % 5, minlength=5).max() / len(dp)), 3) if len(dp) >= 10 else None
    # duplikat di SEMUA frame bergerak (tanpa syarat kamera): pola 24->30 (pulldown) = 1 dari 5 frame kembar pada fase tetap
    anym = ok & (np.convolve(mv_all > 0.05, np.ones(5), 'same') >= 4)
    da = np.where(anym & (md < 0.25))[0]
    res['duplikat_semua_gerak'] = round(float(len(da) / max(1, anym.sum())), 4)
    res['duplikat_semua_fase_mod5'] = np.bincount(da % 5, minlength=5).tolist() if len(da) else None
    idx = np.where(mvseg[1:] & mvseg[:-1])[0]
    res['lag1_corr_luas'] = round(float(np.corrcoef(mv_in[idx], mv_in[idx + 1])[0, 1]), 3) if len(idx) > 30 else None
    # stroke per zona (kepala 0, badan/tangan 1, kaki 2): run frac > 0.10 diapit < 0.03
    st = {0: [], 1: [], 2: []}
    for z in range(3):
        fr = Z[:, z, 0]; sp = Z[:, z, 1]
        for a, b in runs(S & (fr > 0.10)):
            if b - a < 3 or b - a > 60 or a < 2 or b >= n - 2: continue
            if not (fr[a - 2:a] < 0.03).all() and not (fr[b:b + 2] < 0.03).all(): continue
            v = sp[a:b]; pk = int(np.argmax(v))
            st[z].append([(b - a) / fps, pk / max(1, b - a - 1), float(v.max() / max(v.mean(), 1e-3))])
    for z, nm in ((0, 'kepala'), (1, 'badan_tangan'), (2, 'kaki')):
        a = np.array(st[z]) if st[z] else np.zeros((0, 3))
        res[f'stroke_{nm}'] = dict(n=len(a), durasi_p25_50_75=pc(a[:, 0], (25, 50, 75)) if len(a) else None, puncak_pos_p50=pc(a[:, 1])[0] if len(a) else None,
                                   puncak_per_rata_p50=pc(a[:, 2])[0] if len(a) else None)
    # overlap kepala vs badan/tangan: korelasi silang kecepatan zona dalam segmen kamera diam >= 2 s
    lagbest = []
    for a, b in runs(S):
        if b - a < 2 * fps: continue
        h = Z[a:b, 0, 1]; t_ = Z[a:b, 1, 1]
        if np.isnan(h).any() or np.isnan(t_).any() or h.std() < 1e-3 or t_.std() < 1e-3: continue
        h = (h - h.mean()) / h.std(); t_ = (t_ - t_.mean()) / t_.std(); L = int(0.4 * fps)
        cc = [np.mean(h[max(0, k):len(h) + min(0, k)] * t_[max(0, -k):len(t_) - max(0, k)]) for k in range(-L, L + 1)]
        if max(cc) > 0.3: lagbest.append((int(np.argmax(cc)) - L) / fps)
    res['kepala_terhadap_badan_lag_s_p25_50_75'] = pc(lagbest, (25, 50, 75)); res['kepala_badan_n_segmen'] = len(lagbest)
    res['kepala_badan_serempak_le_1frame'] = round(float(np.mean(np.abs(lagbest) <= 1.01 / fps)), 3) if lagbest else None
    # perubahan non-flow di kepala (ganti tekstur wajah/ekspresi/kedip): galat fotometrik kepala melonjak, badan tidak
    pe_h = Z[:, 0, 4]; pe_b = Z[:, 1, 4]; ev = []
    base = np.array([np.nanmedian(pe_h[max(0, i - 15):i + 16]) for i in range(n)])
    spike = S & (pe_h > np.maximum(3 * base, base + 2.0)) & (pe_h > 1.6 * pe_b)
    for a, b in runs(spike): ev.append((b - a))
    st_ = [a for a, b in runs(spike)]; blinks = []; swaps = 0; k = 0
    while k < len(st_):
        if k + 1 < len(st_) and 2 <= st_[k + 1] - st_[k] <= 8 and len(set(shot[st_[k]:st_[k + 1] + 1])) == 1:
            blinks.append(st_[k + 1] - st_[k]); k += 2
        else: swaps += 1; k += 1
    mins = max(1e-6, S.sum() / fps / 60)
    res['kedip_per_menit'] = round(len(blinks) / mins, 1); res['kedip_lama_frame_p50'] = pc(blinks)[0] if blinks else None; res['kedip_lama_s_p50'] = round(pc(blinks)[0] / fps, 3) if blinks else None
    res['ekspresi_ganti_per_menit'] = round(swaps / mins, 1)
    res['wajah_ganti_per_menit'] = round(len(ev) / max(1e-6, S.sum() / fps) * 60, 1)
    res['wajah_ganti_lama_frame_p50'] = pc(ev)[0] if ev else None
    res['wajah_ganti_1frame_frac'] = round(float(np.mean(np.array(ev) == 1)), 3) if ev else None
    # jalan/lari: segmen >= 1,5 s dengan kaki bergerak > 20 %; frekuensi puncak vy kaki & kepala (1-4 Hz), bobbing kepala (% tinggi karakter)
    walk = []
    for a, b in runs(ok & has & (Z[:, 2, 0] > 0.2)):
        if b - a < 1.5 * fps or len(set(shot[a:b])) != 1: continue
        vy = Z[a:b, 2, 3]; hv = Z[a:b, 0, 3]
        if np.isnan(vy).any(): continue
        L = b - a; f = np.fft.rfftfreq(L, 1 / fps); P = np.abs(np.fft.rfft((vy - vy.mean()) * np.hanning(L))) ** 2; band = (f >= 1) & (f <= 4)
        if not band.any() or P.sum() == 0: continue
        fk = f[band][np.argmax(P[band])]; prom = P[band].max() / P[1:].mean() if len(P) > 1 else 0
        Ph = np.abs(np.fft.rfft((hv - hv.mean()) * np.hanning(L)))
        amp = 2 * Ph[np.argmin(np.abs(f - fk))] / np.hanning(L).sum() / (2 * np.pi * fk) / (np.nanmedian(ch[a:b]) * 320) * 100   # % tinggi
        walk.append([L / fps, fk, prom, amp])
    w = np.array(walk) if walk else np.zeros((0, 4))
    good = w[w[:, 2] > 3] if len(w) else w
    res['jalan'] = dict(segmen=len(w), segmen_periodik=len(good), frek_kaki_hz_p50=pc(good[:, 1])[0] if len(good) else None,
                        bobbing_kepala_pct_tinggi_p50=pc(good[:, 3])[0] if len(good) else None, durasi_segmen_p50=pc(good[:, 0])[0] if len(good) else None)
    # blur arah: sel bergerak vs kontrol sel diam dengan arah sama
    z = np.load(os.path.join(D, 'raw', vid + '.npz')); B = z['blur']
    mv = B[B[:, 3] == 1]; sb = B[B[:, 3] == 0]
    res['blur_kontrol_arah_sama'] = round(float(np.median(sb[:, 1])), 3) if len(sb) else None
    res['blur_par_perp'] = {f'{lo}-{hi}px720': [round(float(np.median(mv[(mv[:, 0] >= lo) & (mv[:, 0] < hi), 1])), 3), int(((mv[:, 0] >= lo) & (mv[:, 0] < hi)).sum())]
                            for lo, hi in [(0.5, 2), (2, 4), (4, 8), (8, 16), (16, 64)] if ((mv[:, 0] >= lo) & (mv[:, 0] < hi)).sum() > 20}
    return res
def main():
    out = []
    for js in sorted(glob.glob(os.path.join(D, '*.json'))):
        b = os.path.basename(js)
        if b.startswith('_') or b.endswith('_ringkas.json'): continue
        try:
            r = one(js); out.append(r); json.dump(r, open(js[:-5] + '_ringkas.json', 'w'), indent=1, ensure_ascii=False)
        except Exception as e: print('gagal', b, e)
    K = [r for r in out if not r['video'].startswith('ep4')]
    keys = ['kamera_diam', 'kamera_diam_ambang_x2', 'kamera_px_per_frame720_p90', 'luas_bergerak_semua_p50', 'luas_bergerak_semua_saat_kamera_diam_p50', 'luas_bergerak_saat_kamera_gerak_p50',
            'karakter_diam_total', 'karakter_bergerak_frac_ambang2x_p50', 'latar_bergerak_ambang2x_p50', 'hold_n_per_menit', 'hold_pendek_le_0_2s', 'frame_duplikat_saat_bergerak', 'duplikat_semua_gerak', 'lag1_corr_luas',
            'wajah_ganti_per_menit', 'kedip_per_menit', 'kedip_lama_s_p50', 'ekspresi_ganti_per_menit', 'wajah_ganti_1frame_frac', 'wajah_ganti_lama_frame_p50', 'langkah_per_frame_pct_tinggi_karakter_p90', 'kepala_badan_serempak_le_1frame', 'blur_kontrol_arah_sama', 'cut_per_menit', 'shot_p50']
    med = {}
    for k in keys:
        v = [r[k] for r in K if r.get(k) is not None]
        if v: med[k] = dict(p50=round(float(np.median(v)), 4), min=round(float(np.min(v)), 4), max=round(float(np.max(v)), 4), n=len(v))
    for k in ['kamera_Wps_p50_p90', 'karakter_bergerak_frac_p50_p90', 'latar_bergerak_frac_p50_p90', 'kec_karakter_tinggi_per_s_p50_p90', 'kec_karakter_Wps_p50_p90', 'hold_durasi_p25_50_75', 'kepala_terhadap_badan_lag_s_p25_50_75']:
        v = np.array([r[k] for r in K if r.get(k)]);
        if len(v): med[k] = dict(p50_per_kolom=np.median(v, 0).round(4).tolist(), n=len(v))
    for z in ('kepala', 'badan_tangan', 'kaki'):
        v = [r[f'stroke_{z}'] for r in K if r[f'stroke_{z}']['n'] > 5]
        if v: med[f'stroke_{z}'] = dict(video=len(v), n_total=sum(x['n'] for x in v), durasi_p50=round(float(np.median([x['durasi_p25_50_75'][1] for x in v])), 3),
                                        puncak_pos=round(float(np.median([x['puncak_pos_p50'] for x in v])), 3), puncak_per_rata=round(float(np.median([x['puncak_per_rata_p50'] for x in v])), 3))
    jl = [r['jalan'] for r in K if r['jalan']['segmen_periodik']]
    med['jalan'] = dict(video=len(jl), segmen=sum(x['segmen_periodik'] for x in jl), frek_hz_p50=round(float(np.median([x['frek_kaki_hz_p50'] for x in jl])), 2) if jl else None,
                        bobbing_pct_p50=round(float(np.median([x['bobbing_kepala_pct_tinggi_p50'] for x in jl])), 2) if jl else None)
    for t in ('wide', 'medium', 'closeup'):
        v = [r['per_jenis_shot'][t] for r in K if t in r['per_jenis_shot']]
        if v: med[f'shot_{t}'] = {k: round(float(np.median([x[k] for x in v if x[k] is not None])), 4) for k in v[0] if any(x[k] is not None for x in v)} | dict(video=len(v))
    bl = {}
    for r in K:
        for k, (v, c) in r['blur_par_perp'].items(): bl.setdefault(k, []).append(v)
    med['blur_par_perp'] = {k: round(float(np.median(v)), 3) for k, v in sorted(bl.items())}
    json.dump(dict(n_video=len(K), median_kacaurus=med, kita={r['video']: r for r in out if r['video'].startswith('ep4')}, per_video=out), open(os.path.join(D, '_agregat.json'), 'w'), indent=1, ensure_ascii=False)
    print(json.dumps(dict(n=len(K), med=med), indent=1, ensure_ascii=False)[:6000])
    for r in out:
        if r['video'].startswith('ep4'): print(json.dumps({k: r[k] for k in keys + ['kec_karakter_tinggi_per_s_p50_p90', 'kamera_Wps_p50_p90', 'blur_par_perp', 'stroke_badan_tangan', 'per_jenis_shot', 'jalan'] if k in r}, ensure_ascii=False))
main()
