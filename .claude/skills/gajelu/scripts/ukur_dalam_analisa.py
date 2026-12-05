#!/usr/bin/env python3
"""ukur_dalam_analisa.py — dari frame/<id>.json + transkrip kata: 4 lapis angka per video + ringkasan K vs ep4.

Pakai:  python3 -I ukur_dalam_analisa.py
Keluar: analisa_ref/dalam/{struktur,teks,komposisi,vfx}/<id>.json  dan  analisa_ref/dalam/_ringkasan.json
K = 22 video Kacaurus unik (16 lama + 6 v2). v4cbca7ef & vda72808e = KOMPILASI (awal/akhir sama dengan video lain),
diukur tetapi TIDAK masuk statistik per video. ep4 = Part 1-3 (_hp).
"""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from ukur_dalam_common import *

KOMPILASI = {'v4cbca7ef', 'vda72808e'}
STOP = set('yang dan di ke dari itu ini gue lo aku kamu dia kita kami mereka udah sudah nggak gak enggak tidak ada aja juga lagi terus jadi tapi kalau kalo buat sama untuk dengan pas mau bisa banget cuma kayak kaya soalnya karena terus langsung masih lebih paling tuh deh dong sih kok lah kan ya yah nya pak bu kak bang'.split())
TWIST = re.compile(r'^(ternyata|tapi|padahal|malah|tiba-tiba|eh|rupanya|anehnya|masalahnya|sayangnya|justru)$')

def clean(w): return re.sub(r'[^\w-]', '', w.lower())

def lab_of(h):
    p = np.array(h['pal']); w = p[:, 0:1]
    return (p[:, 1:] * w).sum(0) / w.sum()

def struktur(i, F, W, C):
    dur = F['dur']; S = sentences(W)
    out = dict(dur=round(dur, 1), kata=len(W), kata_per_s=round(len(W) / max(W[-1][1] - W[0][0], 1), 2), kalimat=len(S))
    out['t_kata_pertama'] = round(W[0][0], 2)
    out['t_kalimat1_selesai'] = round(S[0][1], 2) if S else None
    out['kata_0_5s'] = sum(1 for w in W if w[0] < 5)
    out['potong_0_5s'] = sum(1 for c in C if c < 5)
    out['t_potong_pertama'] = round(C[0], 2) if C else None
    cap = np.array(F['cap']); fps = F['fps']
    on = np.nonzero(cap > 0)[0]
    out['t_caption_pertama'] = round(on[0] / fps, 2) if len(on) else None
    out['kalimat1'] = S[0][2] if S else ''
    out['kalimat_akhir'] = S[-1][2] if S else ''
    # kurva potong per menit per desil durasi + per 10 s absolut (60 s pertama)
    Ca = np.array(C)
    dec = [round(float(((Ca >= dur * k / 10) & (Ca < dur * (k + 1) / 10)).sum() / (dur / 10) * 60), 1) for k in range(10)]
    out['potong_per_menit_desil'] = dec
    out['potong_per_menit_10s_awal'] = [round(float(((Ca >= a) & (Ca < a + 10)).sum() * 6), 1) for a in range(0, 60, 10)]
    out['potong_per_menit_total'] = round(len(C) / dur * 60, 1)
    sl = np.diff([0] + C + [dur])
    out['shot_p10_50_90'] = pct(sl)
    out['shot_terakhir_s'] = round(float(sl[-1]), 2)
    # informasi baru per 10 s: kata isi baru (belum pernah muncul) per 10 s
    seen = set(); newt = []
    for w in W:
        c = clean(w[2])
        if len(c) >= 4 and c not in STOP and c not in seen:
            seen.add(c); newt.append(w[0])
    nb = np.histogram(newt, bins=np.arange(0, dur + 10, 10))[0]
    out['kata_isi_baru_per_10s_p10_50_90'] = pct(nb[:-1] if len(nb) > 2 else nb)
    out['kata_isi_baru_per_10s_awal_vs_akhir'] = [round(float(np.mean(nb[:3])), 1), round(float(np.mean(nb[-4:-1])) if len(nb) > 4 else None, 1)]
    # jeda VO
    gaps = [(W[k][1], W[k + 1][0]) for k in range(len(W) - 1) if W[k + 1][0] - W[k][1] >= 0.5]
    out['jeda_05_per_menit'] = round(len(gaps) / dur * 60, 2)
    out['jeda_s_p50_90'] = pct([b - a for a, b in gaps], (50, 90))
    # potong dekat jeda: cut dalam jeda atau <=0.3 s sesudah akhir jeda
    if gaps:
        inpause = sum(1 for a, b in gaps if any(a - 0.1 <= c <= b + 0.3 for c in C))
        out['jeda_dengan_potong'] = round(inpause / len(gaps), 2)
    # jeda sebelum kalimat terakhir (punchline)
    if len(S) > 1:
        out['jeda_sebelum_kalimat_akhir'] = round(S[-1][0] - S[-2][1], 2)
    out['ekor_setelah_kata_terakhir'] = round(dur - W[-1][1], 2)
    allg = [(W[k + 1][0] - W[k][1], W[k][1], W[k + 1][2]) for k in range(len(W) - 1)]
    g, t0, nx = max(allg)
    out['jeda_terpanjang'] = [round(g, 2), round(t0 / dur, 3), nx]
    out['jeda_ge1s_per_menit'] = round(sum(1 for x in allg if x[0] >= 1.0) / dur * 60, 2)
    # potong & perubahan kamera/gambar di sekitar akhir jeda >= 0,7 s (reaksi sesudah punchline)
    lg = [(a, a + d) for d, a, _ in allg if d >= 0.7]
    if lg:
        out['jeda07_potong_di_akhir_jeda'] = round(sum(1 for a, b in lg if any(b - 0.4 <= c <= b + 0.4 for c in C)) / len(lg), 2)
        out['jeda07_potong_di_awal_jeda'] = round(sum(1 for a, b in lg if any(a - 0.2 <= c <= a + 0.5 for c in C)) / len(lg), 2)
    # penanda twist: posisi relatif
    tw = [w[0] / dur for w in W if TWIST.match(clean(w[2]))]
    out['twist_per_menit'] = round(len(tw) / dur * 60, 2)
    out['twist_posisi_relatif'] = [round(x, 2) for x in tw]
    # pergantian pembicara
    spk = [w[3] for w in W if w[3]]
    if spk:
        out['ganti_pembicara_per_menit'] = round(sum(1 for a, b in zip(spk, spk[1:]) if a != b) / dur * 60, 2)
    # reset visual: warna rata per shot (Lab), dE antar shot berturut
    Hh = F['heavy']; T = np.array([h['t'] for h in Hh]); LAB = np.array([lab_of(h) for h in Hh])
    edges = [0] + C + [dur]; shots = []
    for a, b in zip(edges, edges[1:]):
        m = (T > a + 0.1) & (T < b - 0.1)
        if m.sum(): shots.append((a, b, LAB[m].mean(0)))
    dE = [float(np.linalg.norm(shots[k + 1][2] - shots[k][2])) for k in range(len(shots) - 1)]
    rs = [shots[k + 1][0] for k in range(len(dE)) if dE[k] > 15]
    out['dE_antar_shot_p50_90'] = pct(dE, (50, 90))
    out['reset_warna_per_menit'] = round(len(rs) / dur * 60, 2)
    out['jarak_reset_s_p50'] = pct(np.diff([0] + rs), (50,))[0] if rs else None
    # flashback/desaturasi: S < 0.55 x median selama >= 1.5 s
    Sv = np.array(F['S']); med = np.median(Sv); low = Sv < 0.55 * med
    segs = runs(low, fps, 1.5)
    out['desaturasi_segmen'] = [[round(a, 1), round(b, 1)] for a, b in segs]
    return out

def runs(mask, fps, minlen):
    segs = []; st = None
    for k, v in enumerate(list(mask) + [False]):
        if v and st is None: st = k
        if not v and st is not None:
            if (k - st) / fps >= minlen: segs.append((st / fps, k / fps))
            st = None
    return segs

def teks(i, F, W):
    fps = F['fps']; cap = np.array(F['cap']); cy = np.array(F['cy']); ch = np.array(F['ch']); col = np.array(F['col'])
    on = cap > 0
    out = dict(frac_caption_tampil=round(float(on.mean()), 3))
    out['cy_p10_50_90'] = pct(cy[on]); out['tinggi_huruf_frac_p50'] = pct(ch[on], (50,))[0]
    out['tinggi_huruf_px_1920'] = round(out['tinggi_huruf_frac_p50'] * 1920, 1) if out['tinggi_huruf_frac_p50'] else None
    out['frac_teks_berwarna'] = round(float(col[on].mean()), 3) if on.any() else None
    # tampilan caption: gabungkan peristiwa; tampilan baru bila muncul atau lebar berubah > 0,06
    ev = F['cap_ev']; disp = []; cur = None
    for e in ev:
        if len(e) < 3 or e[1] == 0:
            if cur: disp.append(cur); cur = None
            continue
        t, n, x0, x1 = e[0], e[1], e[2], e[3]
        if cur and abs(x0 - cur[2]) < 0.06 and abs(x1 - cur[3]) < 0.06 and t - cur[1] < 0.5:
            cur[1] = t; continue
        if cur: disp.append(cur)
        cur = [t, t, x0, x1, n, e[6] if len(e) > 6 else 0]
    if cur: disp.append(cur)
    starts = [d[0] for d in disp]
    out['tampilan_per_menit'] = round(len(disp) / F['dur'] * 60, 1)
    durs = np.diff(starts) if len(starts) > 1 else []
    out['durasi_tampilan_s_p10_50_90'] = pct([d for d in durs if d < 4])
    # kata per tampilan: kata yang mulai dalam [start_k, start_k+1)
    wt = np.array([w[0] for w in W]); kp = []
    for a, b in zip(starts, starts[1:]):
        if b - a < 4: kp.append(int(((wt >= a - 0.25) & (wt < b - 0.25)).sum()))
    out['kata_per_tampilan_p10_50_90'] = pct(kp)
    out['lebar_teks_frac_p50'] = pct([d[3] - d[2] for d in disp], (50,))[0]
    # caption mendahului kata? selisih awal tampilan vs awal kata terdekat
    lead = []
    for s in starts:
        k = np.argmin(np.abs(wt - s)); lead.append(s - wt[k])
    out['awal_tampilan_minus_kata_s_p50'] = pct(lead, (25, 50, 75))
    return out

def komposisi(i, F):
    Hh = F['heavy']
    A = lambda k: [h[k] for h in Hh]
    out = {}
    out['vignette_sudut_per_tengah_p50'] = pct(A('vig'), (10, 50, 90))
    E = np.array(A('edge'))
    out['kepadatan_tepi_rata_p50'] = pct(E.mean(1), (10, 50, 90))
    out['tepi_atas_tengah_bawah'] = [round(float(np.median(E[:, 0:3].mean(1))), 4), round(float(np.median(E[:, 3:6].mean(1))), 4), round(float(np.median(E[:, 6:9].mean(1))), 4)]
    out['tepi_tengah_per_pinggir'] = round(float(np.median(E[:, 4] / np.maximum(E[:, [0, 2, 6, 8]].mean(1), 1e-4))), 2)
    sal = np.array(A('sal'))
    out['subjek_x_p10_50_90'] = pct(sal[:, 0]); out['subjek_y_p10_50_90'] = pct(sal[:, 1]); out['headroom_atas_subjek_p50'] = pct(sal[:, 2], (10, 50, 90))
    out['jarak_ke_garis_sepertiga_x_p50'] = round(float(np.median(np.minimum(abs(sal[:, 0] - 1 / 3), abs(sal[:, 0] - 2 / 3)))), 3)
    out['subjek_di_tengah_frac'] = round(float(np.mean(abs(sal[:, 0] - 0.5) < 0.08)), 3)
    out['kontras_subjek_latar_dE_p50'] = pct(A('dE'), (10, 50, 90))
    ss = np.array(A('sharp_sal'))
    out['tajam_subjek_per_latar_p50'] = round(float(np.median(ss[:, 0] / np.maximum(ss[:, 1], 1))), 2)
    sh = np.array(A('sharp'))
    out['tajam_pita_atas_per_tengah_p50'] = round(float(np.median(sh[:, 0] / np.maximum(sh[:, 1:3].mean(1), 1))), 2)
    out['simetri_p50'] = pct(A('sym'), (50,))[0]
    g = [x for x in A('grain') if x >= 0]
    out['grain_p50'] = pct(g, (50,))[0]
    cl = np.array(A('clip')); out['clip_putih_hitam_p50'] = [round(float(np.median(cl[:, 0])), 4), round(float(np.median(cl[:, 1])), 4)]
    out['ruang_negatif_frac_p50'] = pct(A('neg'), (10, 50, 90))
    P = [np.array(h['pal']) for h in Hh]
    chroma = [float((p[:, 0] * np.hypot(p[:, 2] - 128, p[:, 3] - 128)).sum()) for p in P]
    out['chroma_rata_p50'] = pct(chroma, (10, 50, 90))
    spread = [float(np.ptp(p[:, 1])) for p in P]
    out['rentang_L_palet_p50'] = pct(spread, (50,))[0]
    dom = [p[0] for p in P]
    out['warna_dominan_Lab_p50'] = [round(float(np.median([d[k] for d in dom])), 1) for k in (1, 2, 3)]
    out['bobot_warna_dominan_p50'] = round(float(np.median([d[0] for d in dom])), 3)
    hues = [float(np.degrees(np.arctan2(d[3] - 128, d[2] - 128))) % 360 for d in dom]
    out['hue_dominan_hist_30deg'] = np.histogram(hues, bins=np.arange(0, 361, 30))[0].tolist()
    return out

def vfx(i, F, C):
    fps = F['fps']; L = np.array(F['L']); D = np.array(F['D']); dur = F['dur']
    out = {}
    # flash: L naik > 25 di atas median +-8 frame, selama <= 0,3 s
    from numpy.lib.stride_tricks import sliding_window_view as sw
    pad = np.pad(L, 8, mode='edge'); med = np.median(sw(pad, 17), axis=1)
    fl = runs(L - med > 25, fps, 1 / fps)
    fl = [s for s in fl if s[1] - s[0] <= 0.3]
    out['flash_per_menit'] = round(len(fl) / dur * 60, 2); out['flash_t'] = [round(a, 2) for a, b in fl][:40]
    # freeze: D < 0.08 selama >= 0,4 s (gambar benar-benar beku)
    fz = runs(D < 0.08, fps, 0.4)
    out['beku_per_menit'] = round(len(fz) / dur * 60, 2); out['beku_s_p50'] = pct([b - a for a, b in fz], (50, 90))
    out['beku_t'] = [[round(a, 2), round(b, 2)] for a, b in fz][:40]
    # hitam/putih penuh (dip)
    out['dip_hitam_s'] = round(float((L < 16).sum() / fps), 2); out['dip_putih_s'] = round(float((L > 235).sum() / fps), 2)
    # gerak dalam shot: frac frame D > 3 (bukan potong)
    cutf = set(int(round(c * fps)) for c in C)
    Dn = np.array([d for k, d in enumerate(D) if k not in cutf and k - 1 not in cutf])
    out['frac_frame_bergerak_D3'] = round(float((Dn > 3).mean()), 3)
    out['D_p50_90'] = pct(Dn, (50, 90))
    # duplikat frame (on twos): D == 0
    out['frac_frame_duplikat'] = round(float((Dn < 0.02).mean()), 3)
    return out

def agg(rows, key, sub=None):
    vals = []
    for r in rows:
        v = r.get(key)
        if sub is not None and isinstance(v, list): v = v[sub] if len(v) > sub else None
        if isinstance(v, (int, float)) and v is not None: vals.append(v)
    return dict(p10_50_90=pct(vals), n=len(vals))

def main():
    LY = {'struktur': {}, 'teks': {}, 'komposisi': {}, 'vfx': {}}
    for i, f in ids():
        fp = f'{DAL}/frame/{i}.json'
        if not os.path.exists(fp): print('lewat', i); continue
        F = frame(i); W = words(i); C = cuts(F)
        r = dict(struktur=struktur(i, F, W, C), teks=teks(i, F, W), komposisi=komposisi(i, F), vfx=vfx(i, F, C))
        for k, v in r.items():
            os.makedirs(f'{DAL}/{k}', exist_ok=True)
            v['id'] = i; v['kompilasi'] = i in KOMPILASI
            json.dump(v, open(f'{DAL}/{k}/{i}.json', 'w'), ensure_ascii=False, indent=1)
            LY[k][i] = v
        print('ok', i)
    ring = {}
    for k, D in LY.items():
        K = [v for i, v in D.items() if is_ref(i) and i not in KOMPILASI]
        keys = [kk for kk in (K[0] if K else {}) if kk not in ('id', 'kompilasi')]
        ring[k] = {}
        for kk in keys:
            ex = K[0][kk]
            if isinstance(ex, (int, float)):
                ring[k][kk] = dict(K=agg(K, kk), **{e: D[e].get(kk) for e in D if e.startswith('ep4')})
            elif isinstance(ex, list) and ex and all(isinstance(x, (int, float)) or x is None for x in ex) and len(ex) <= 12:
                ring[k][kk] = dict(K_median_per_elemen=[agg(K, kk, j)['p10_50_90'][1] for j in range(len(ex))], n=len(K),
                                   **{e: D[e].get(kk) for e in D if e.startswith('ep4')})
    json.dump(ring, open(f'{DAL}/_ringkasan.json', 'w'), ensure_ascii=False, indent=1)
    print('ringkasan', f'{DAL}/_ringkasan.json')

if __name__ == '__main__':
    main()
