#!/usr/bin/env python3
# Audio untuk SAMPLE 10.54 s "pembenaran" ep4 (cuplikan Part 3: VO 48.38-58.12 s + jeda beat 0.8 s di 54.46 s). Sound designer, 5 Des 2026.
#   python3 scripts/mix_sample.py [--no-leveler]       -> out/ep4_sample_audio.wav  (stereo 48 kHz, 24 bit, tepat SAMPLE.DUR detik)
#   Kerja: out/ep4_work/sample_{vo,music,ambience,sfx,pre,master}.wav  + sample_report.json (angka sebelum/sesudah leveler)
# Waktu lokal L (0..DUR) = web/ep4/sample_wrap.js: L < Lp (= P - V0): v = V0 + L | jeda 0.8 s | v = V0 + L - PAUSE.
# Aturan: VO TIDAK dipercepat/dipotong, hanya ditunda 0.8 s (ekor gema kata "akhirnya" ikut kata itu, jeda disisipkan di keheningan 54.80 s); ambience + musik + SFX jalan terus di dalam jeda.
# Resep (docs/BRIEF_ANALIS/resep-audio-kacaurus.md): VO LEVELER (jendela 1.5 s, target median bicara, koreksi 70 %, +12/-9 dB, attack 0.15 s, release 0.5 s), BED_BELOW 16.5 dB,
#   ayunan bed <= 4 dB, ambience lowpass 4.5 kHz, DUCK 3 dB (release 0.5 s), -14 LUFS, true peak <= -3 dBTP sebelum AAC, tanpa woosh, tanpa gumam/kerumunan, tanpa fade di ujung akhir.
# Aset, helper foley (place/fx/cloth/step/walkS), render_layer dan cue langkah dipakai ulang dari sfx4/mix_ep4.py + sfx4/cues_ep4_p3.py (di-exec per potongan, supaya satu sumber kebenaran).
import os, re, sys, json, glob, math, subprocess
import numpy as np
from scipy.signal import find_peaks, butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S4 = ROOT + '/sfx4'; WORK = ROOT + '/out/ep4_work'; os.makedirs(WORK, exist_ok=True)
SR = 48000; LEVEL = '--no-leveler' not in sys.argv
KLEV = float(next((a[4:] for a in sys.argv if a.startswith('--k=')), 1.0))                  # koreksi leveler: resep 0.7 memberi LRA 5.2 pada cuplikan 10 s, 1.0 memberi 4.2 (target 3-4.5); --k=0.7 = resep persis
BED_BELOW, DUCK_DB, DUCK_REL, TARGET_LUFS, TP_PRE = 16.5, 3.0, 0.5, -14.0, -3.0
MU_OVER_AMB = 4.5          # resep #3: ambience -3 dB, musik +3 dB dibanding mix Part 3 (musik ~1.5 dB di bawah ambience) -> musik 4.5 dB di atas ambience
AMB_LP = 4500
# ---- konstanta sample dibaca dari kode animator (satu sumber kebenaran) ----
js = open(ROOT + '/web/ep4/sample_scene.js').read()
m = re.search(r'SAMPLE = \{ V0: ([\d.]+), V1: ([\d.]+), P: ([\d.]+), PAUSE: ([\d.]+)', js); V0, V1, P, PAUSE = map(float, m.groups()); DUR = V1 - V0 + PAUSE
ARRV = float(re.search(r'ARRV = ([\d.]+)', js).group(1))                      # rombongan berhenti di gerbang (video detik)
for a in sys.argv:                                                           # opsi: --v1 58.36 (bila video diperpanjang supaya kata terakhir tidak terpotong)
    if a.startswith('--v1='): V1 = float(a[5:]); DUR = V1 - V0 + PAUSE
Lp = P - V0                                                                  # awal jeda (lokal)
vL = lambda v: v - V0 if v < P else v - V0 + PAUSE                          # video detik -> lokal
SPLIT = 54.80                                                                # keheningan antara "akhirnya" (ekor gema habis 54.78) dan "Wow" (mulai 54.86): jeda disisipkan di sini
NS = int(round(DUR * SR)); END = DUR
# ---- ambil helper dari sfx4/mix_ep4.py tanpa menjalankannya ----
src = open(S4 + '/mix_ep4.py').read()
seg1 = src[src.index('def asset(n):'):src.index('# digging: whole shovel')]
seg2 = src[src.index('def sos_f(x, kind'):src.index('MUS = np.zeros')]
PART = 3; HERE = S4; G = [HERE + '/gen', HERE + '/gen_wa', HERE + '/gen_p2', HERE + '/gen_p3', ROOT + '/sfx3/gen']
VO = glob.glob(ROOT + '/ep4_bahan/8ae5a81d-*.mp3')[0]; FOLEY_LIFT = 10.0
M = dict(os=os, subprocess=subprocess, json=json, sys=sys, glob=glob, np=np, find_peaks=find_peaks, butter=butter, sosfilt=sosfilt, SR=SR, END=END, NS=NS, ROOT=ROOT, HERE=HERE, G=G, VO=VO, PART=PART, FOLEY_LIFT=FOLEY_LIFT, math=math)
exec(seg1, M); exec(seg2, M)
cues = open(S4 + '/cues_ep4_p3.py').read(); exec(cues[:cues.index('GRID3 =')], M)       # AF/GF/LEG3/posOf3 (jalur langkah Part 3)
# jadwal jalan khusus sample (sama dengan sample_scene.js): etape ke-2 berakhir di ARRV, kecepatan 1.12 (Ucup 1.15) m/s
for n, legs in M['LEG3'].items():
    for i, (t0, t1, pts) in enumerate(legs):
        if 54.0 < t1 < 54.6:
            ln = M['_cum'](pts)[-1]; legs[i] = (ARRV - ln / (1.15 if n == 'ucup' else 1.12), ARRV, pts)
GRID3 = np.arange(0, int(np.ceil(60 * 10)) + 3) * 0.1; DT = {}
for n in M['LEG3']:
    a = np.zeros(len(GRID3)); prev = M['posOf3'](n, 0.0)
    for i in range(1, len(GRID3)):
        q = M['posOf3'](n, GRID3[i]); d = math.hypot(q[0] - prev[0], q[1] - prev[1]); a[i] = a[i - 1] + (0.0 if d > 2.5 else d); prev = q
    DT[n] = a
IX3 = {'adit': 0, 'sat': 1, 'ucup': 2, 'rey': 3, 'budi': 4, 'mawar': 5}; PAN3 = {'adit': -0.5, 'sat': -0.2, 'ucup': 0.3, 'rey': 0.5, 'budi': -0.7, 'mawar': 0.7}
Dd = lambda n, t: float(np.interp(t, GRID3, DT[n])); Vd = lambda n, t: abs(Dd(n, t + 0.1) - Dd(n, t - 0.1)) / 0.2
ST, db, rms_db, hit50 = M['ST'], M['db'], M['rms_db'], M['hit50']
def run(cmd): subprocess.run(cmd, check=True)
def wr(path, a):
    import soundfile as sf; sf.write(path, a.astype(np.float32), SR, subtype='FLOAT')
def ebu(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    return dict(I=float(t.split('I:')[1].split()[0]), LRA=float(t.split('LRA:')[1].split()[0]), TP=float(t.split('Peak:')[1].split()[0]))
def momentary(path):                                                        # LUFS momentary (400 ms) tiap 0.1 s dari ebur128 ffmpeg
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return [(float(a), float(b)) for a, b in re.findall(r't:\s*([\d.]+)\s+TARGET:\S+ LUFS\s+M:\s*(-?[\d.]+|-inf)', r) if b != '-inf']
def lufs_arr(a): wr(f'{WORK}/_s.wav', a); return ebu(f'{WORK}/_s.wav')['I']

# ---------------------------------------------------------------- VO leveler (resep #1) ----------------------------------------------------------------
def frames_db(x, h=480):
    n = len(x) // h; return 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h).astype(np.float64) ** 2).mean(1)) + 1e-9)
def vo_level(x, win=1.5, k=KLEV, up=12.0, down=-9.0, att=0.15, rel=0.5, hop=0.01):
    """gain riding lambat: tingkat lokal = rata-rata daya frame bicara dalam jendela `win`; target = median tingkat bicara seluruh file; koreksi k*selisih, batas down..up dB;
    gain turun (kata keras) dengan attack `att`, naik (kata pelan) dengan release `rel`. Hanya gain yang diubah: isi dan waktu VO sama persis."""
    h = int(hop * SR); r = frames_db(x, h); n = len(r); ref = np.percentile(r, 90); act = (r > ref - 24).astype(float); pw = 10 ** (r / 10) * act
    ker = np.ones(int(win / hop)); num = np.convolve(pw, ker, 'same'); den = np.convolve(act, ker, 'same')
    loc = np.where(den > 0.1 / hop, 10 * np.log10(num / np.maximum(den, 1e-9) + 1e-12), np.nan); tgt = float(np.median(r[act > 0]))
    idx = np.arange(n); ok = ~np.isnan(loc); loc = np.interp(idx, idx[ok], loc[ok])
    g = np.clip(k * (tgt - loc), down, up); out = np.empty(n); cur = g[0]; ca, cr = math.exp(-hop / att), math.exp(-hop / rel)
    for i in range(n):
        c = ca if g[i] < cur else cr; cur = c * cur + (1 - c) * g[i]; out[i] = cur
    gs = np.interp(np.arange(len(x)) / SR, (np.arange(n) + 0.5) * hop, out); return (x * 10 ** (gs / 20)).astype(np.float32), out, tgt
VOM0 = M['VOM'].copy(); VOL, GCURVE, TGT = vo_level(VOM0)

def phrase_levels(vo):                                                      # tingkat bicara per jendela 1.5 s (dB, rata-rata daya frame bicara), hop 0.25 s
    r = frames_db(vo, 480); act = r > np.percentile(r, 90) - 24; out = []
    for t in np.arange(0, DUR - 1.5 + 1e-6, 0.25):
        a, b = int(t * 100), int((t + 1.5) * 100); w = act[a:b]
        if w.sum() >= 30: out.append(10 * np.log10((10 ** (r[a:b][w] / 10)).mean()))
    return np.array(out)
def flat(x, win=1.0, lim=10.0):                                             # ratakan naik-turun cepat lapisan bed (loop ElevenLabs berdenyut 10 dB); bentuk besar tetap dari kurva niat (curve)
    n = len(x); p = (x ** 2).mean(1); k = int(win * SR); c = np.cumsum(np.concatenate([[0.0], p])); e = np.empty(n); e[:] = np.nan; e[k // 2:k // 2 + n - k + 1] = (c[k:] - c[:n - k + 1 + (len(c) - 1 - n)][:n - k + 1] if False else (c[k:k + n - k + 1] - c[:n - k + 1])) / k
    e = 10 * np.log10(np.maximum(np.nan_to_num(e, nan=np.nanmedian(e)), 1e-14)); e[:k // 2] = e[k // 2]; e[n - k // 2:] = e[n - k // 2 - 1]; g = np.clip(np.median(e) - e, -lim, lim)
    g = sosfilt(butter(1, 1.0, 'low', fs=SR, output='sos'), g); return x * (10 ** (g / 20))[:, None]
def curve(n, t0, pts):                                                      # dB (lokal) -> gain linear per sample, lapisan mulai di t0
    tt = t0 + np.arange(n) / SR; return 10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20)

def build(level, tag):
    vom = VOL if level else VOM0; M['VO_REF'] = float(np.percentile(frames_db(vom, 4800), 90))
    # ---- VO jendela: bagian A (v V0..SPLIT) di L0.., bagian B (v SPLIT..V1) di L = v - V0 + PAUSE; jeda senyap di antaranya (VO ditunda, tidak dipotong) ----
    vo = np.zeros(NS); a = vom[int(round(V0 * SR)):int(round(SPLIT * SR))]; vo[:len(a)] = a
    b = vom[int(round(SPLIT * SR)):int(round(V1 * SR))]; s0 = int(round((SPLIT - V0 + PAUSE) * SR)); n = min(len(b), NS - s0); vo[s0:s0 + n] = b[:n]
    # ---- SFX (cue = detik lokal) ----
    M['BUF'][:] = 0; M['LOG'].clear(); M['RNG'] = np.random.default_rng(4); fx, cloth, step, walkS = M['fx'], M['cloth'], M['step'], M['walkS']
    M['POOL']['leaf'] = [(ST('p3_leaf%d' % i)[:int(0.5 * SR)].copy(), 0.05) for i in range(6)] + M['POOL']['dirt']
    OFF = 2.33                                                               # L2.33-L4.5: insert POV (rombongan di belakang kamera, tak terlihat) -> langkah 4 dB lebih pelan
    for w in IX3:                                                            # langkah rombongan mengikuti jarak tempuh jalur Part 3, berhenti di gerbang ARRV (L4.52); sinkron walkPhase kode scene
        walkS('leaf', w, 0.0, ARRV - V0 + 0.4, lambda t, w=w: Dd(w, V0 + t) + 0.3 + 0.37 * IX3[w], -31, pan=PAN3[w],
              wfn=lambda t, w=w: float(M['_ss'](0.1, 0.35, Vd(w, V0 + t))) * (1.0 if t < OFF else 0.63))
    cloth(ARRV - V0 + 0.12, -35, 'cloth_rustle1', pan=-0.2)                  # berhenti: bahu/lengan turun (L4.64)
    TK = Lp + 0.38                                                           # CU Ucup di dalam jeda (L6.46)
    cloth(TK, -29, 'cloth_swipe0', pan=0.3); step('leaf', TK + 0.07, -33, pan=0.3)   # KAGET kecil (CU Ucup L6.46, sebelum reveal): kain tersentak + satu langkah mundur. TANPA suara mulut, tanpa woosh
    for v, g, pn in ((55.05, -29, -0.3), (55.55, -32, 0.4), (56.2, -31, 0.0), (56.9, -33, -0.5), (57.5, -32, 0.5)):    # reveal 54.87: air jatuh ke kolam, percikan (di bawah VO)
        fx('p3_splash', vL(v), g, rate=M['RNG'].uniform(0.8, 1.0), pan=pn, fo=0.15)
    cloth(vL(56.8), -32, 'cloth_swipe2', pan=0.3)                            # Ucup menunjuk air terjun pada "bagus" (stroke 56.80, L9.22)
    sfx = M['BUF'][:NS].copy()
    # ---- bed: ambience (lowpass 4.5 kHz di semua lapisan) + musik; kurva dalam detik lokal ----
    AMB = np.zeros((NS, 2)); MUS = np.zeros((NS, 2)); add = M['add']; RL = M['render_layer']; Rv = vL(54.86)       # Rv = 7.28 = reveal
    def A(name, pts, off, t0=0.0, fi=0.01, **kw):
        x = flat(RL(name, DUR - t0, 0.0, off=off, **kw)); x = x * curve(len(x), t0, pts)[:, None]; add(AMB, x, t0, fi, 0.0)
    A('birds_morning', [(0, -6), (5, -9), (Rv - 0.1, -16), (DUR, -16)], 5.0, hp=500, lp=AMB_LP)
    A('amb_forest', [(0, -2), (5.5, -3), (Rv, -9), (DUR, -9)], 3.0, lp=AMB_LP)
    A('amb_wind', [(0, -4), (Rv, -9), (DUR, -9)], 2.0, hp=300, lp=AMB_LP)
    A('water_stream', [(0, -10), (5.5, -13), (Rv, -22), (DUR, -24)], 8.0, hp=200, lp=AMB_LP)
    A('amb_crickets', [(0, -20), (DUR, -16)], 2.0, hp=1500, lp=AMB_LP)
    A('wf_a', [(0, -17), (2.0, -14), (4.0, -10), (vL(54.3), -6.5), (Rv, -4), (DUR, -4)], 3.0, hp=60, lp=450)                           # gemuruh jauh: hanya bagian rendah, membesar sepanjang jalan
    A('wf_a', [(0, -34), (vL(49.0), -30), (vL(52.0), -16), (vL(54.3), -8), (Lp + PAUSE, -5.5), (Rv, -2.5), (vL(57.2), 0), (DUR, 0)], 0.0, hp=60, lp=AMB_LP)   # gemuruh penuh: naik terus lewat jeda, terbuka di reveal
    A('wf_b', [(0, -30), (Rv, -11), (DUR, -9)], 2.0, t0=Rv - 0.4, fi=0.4, hp=150, lp=AMB_LP)                                          # percikan terang dari reveal
    def Mu(name, t0, t1, pts, fi, fo, **kw):
        x = flat(RL(name, t1 - t0, 0.0, **kw)); x = x * curve(len(x), t0, pts)[:, None]; add(MUS, x, t0, fi, fo)
    MYST = [(0.0, 14.0), (17.6, 22.0)]
    Mu('mus_mystery', 0.0, Rv + 1.2, [(0, -3), (6.0, -3), (Rv, -5), (Rv + 1.2, -12)], 0.01, 1.2, good=MYST, lev=True, off=9.0)           # penasaran, makin dekat
    Mu('mus_light', Rv - 0.6, DUR, [(Rv - 0.6, -8), (Rv, -4.5), (9.5, -3), (DUR, -3)], 0.6, 0.0, lev=True, off=5.0)                      # hangat membengkak pelan di reveal; putus mendadak di ujung (tanpa fade)
    # ---- ducking dari VO (3 dB, attack 70 ms, release 0.5 s) ----
    h = int(0.01 * SR); nn = len(vo) // h; r = frames_db(vo, h); act = (r > M['VO_REF'] - 24.0).astype(float); k_ = 15; act = np.convolve(act, np.ones(2 * k_ + 1), 'same') > 0
    tg = np.where(act, 10 ** (-DUCK_DB / 20), 1.0); dg = np.empty(nn); cur = 1.0; ac, rc = math.exp(-0.01 / 0.07), math.exp(-0.01 / DUCK_REL)
    for i in range(nn):
        c = ac if tg[i] < cur else rc; cur = c * cur + (1 - c) * tg[i]; dg[i] = cur
    dgs = np.interp(np.arange(NS) / SR, (np.arange(nn) + 0.5) * 0.01, dg)
    # musik 4.5 dB di atas ambience (resep #3), lalu blok bed dikalibrasi: VO - bed (berduck) = BED_BELOW (terpadu)
    pa, pm = (AMB ** 2).mean(), (MUS ** 2).mean(); MUS *= 10 ** ((10 * np.log10(pa / pm) + MU_OVER_AMB) / 20)
    vo2 = np.stack([vo, vo], 1); md, ad = MUS * dgs[:, None], AMB * dgs[:, None]; lv, lb = lufs_arr(vo2), lufs_arr(md + ad); sc = lv - BED_BELOW - lb; kk = 10 ** (sc / 20)
    MUS, AMB, md, ad = MUS * kk, AMB * kk, md * kk, ad * kk; lb = lufs_arr(md + ad)
    # SFX dikalibrasi terhadap VO_REF memakai VO yang sama (place() sudah memakai M['VO_REF'])
    pre = vo2 + md + ad + sfx
    for nm, a_ in (('vo', vo2), ('music', md), ('ambience', ad), ('sfx', sfx), ('pre', pre)): wr(f'{WORK}/sample_{tag}_{nm}.wav', a_)
    gg = TARGET_LUFS - lufs_arr(pre); res = None
    for lim in (0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4):                       # gain tetap + limiter puncak; turunkan langit-langit sampai true peak <= -3 dBTP (WAV) dan LUFS tepat -14
        for it in range(5):
            run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/sample_{tag}_pre.wav', '-af', f'volume={gg:.3f}dB,alimiter=limit={lim}:attack=3:release=40:level=0', '-t', f'{DUR:.4f}', '-c:a', 'pcm_f32le', f'{WORK}/sample_{tag}_master.wav'])
            res = ebu(f'{WORK}/sample_{tag}_master.wav')
            if abs(TARGET_LUFS - res['I']) < 0.05: break
            gg += TARGET_LUFS - res['I']
        if res['TP'] <= TP_PRE: break
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/sample_{tag}_master.wav', '-c:a', 'aac', '-b:a', '192k', f'{WORK}/_enc_{tag}.m4a']); enc = ebu(f'{WORK}/_enc_{tag}.m4a')
    return dict(raw=MUS + AMB, vo=vo2, md=md, ad=ad, sfx=sfx, pre=pre, gg=gg, master=res, aac=enc, vo_lufs=lv, bed_lufs=lb, log=[dict(e) for e in M['LOG']], VO_REF=M['VO_REF'], lim=lim)

def stats(R, tag):
    vo, md, ad, sfx = R['vo'][:, 0], R['md'], R['ad'], R['sfx']; k = 10 ** (R['gg'] / 20); bed = md + ad
    pl = phrase_levels(vo); out = dict(master=R['master'], aac=R['aac'], vo_minus_bed=round(R['vo_lufs'] - R['bed_lufs'], 2), vo_stem=ebu(f'{WORK}/sample_{tag}_vo.wav'),
        phrase_level_p10_p90=[round(float(np.percentile(pl, 10)), 1), round(float(np.percentile(pl, 90)), 1)], phrase_level_range_db=round(float(np.percentile(pl, 90) - np.percentile(pl, 10)), 1), phrase_level_std=round(float(pl.std()), 2))
    def sw(x, w=1.0):                                                       # ayunan level bed: RMS 1 s tiap 0.25 s (dB)
        v = [10 * np.log10((x[int(t * SR):int((t + w) * SR)] ** 2).mean() + 1e-12) for t in np.arange(0, DUR - w + 1e-6, 0.25)]; return float(np.max(v) - np.min(v)), float(np.std(v))
    out['bed_swing_ducked_p2p_std'] = [round(x, 2) for x in sw(bed)]; out['bed_swing_raw_p2p_std'] = [round(x, 2) for x in sw(R['raw'])]
    mono = bed.mean(1); X = np.abs(np.fft.rfft(mono)) ** 2; f = np.fft.rfftfreq(len(mono), 1 / SR)
    out['bed_lt250_pct'] = round(100 * X[f < 250].sum() / X.sum(), 1); out['bed_gt4k_pct'] = round(100 * X[f > 4000].sum() / X.sum(), 2); out['bed_centroid_hz'] = round(float((f * X).sum() / X.sum()))
    # komponen: ambience vs musik, dan gemuruh air terjun naik menuju reveal (rata-rata RMS 0.5 s dari pita 60-450 Hz bed ambience)
    sosL = butter(4, [60, 450], 'bandpass', fs=SR, output='sos'); lo = sosfilt(sosL, ad.mean(1)); out['ambience_60_450Hz_dB_per_s'] = [round(10 * np.log10((lo[int(t * SR):int((t + 0.5) * SR)] ** 2).mean() * k * k + 1e-12), 1) for t in np.arange(0, DUR - 0.5, 1.0)]
    # SFX di atas VO: puncak SFX vs tingkat bicara lokal
    mg = []; vlev = frames_db(vo, 4800)
    for e in R['log']:
        t = e['t']; w = vlev[max(0, int((t - 0.3) * 10)):int((t + 0.3) * 10) + 1]
        if len(w) and w.max() > R['VO_REF'] - 24: mg.append((round(t, 2), e['name'], round(float(R['VO_REF'] + 0 - e['peak_db']), 1)))
    out['sfx_events'] = len(R['log']); out['sfx_over_speech'] = mg
    return out

def main():
    R0 = build(False, 'nolev'); S0 = stats(R0, 'nolev'); R1 = build(True, 'lev'); S1 = stats(R1, 'lev')
    SUF = ''.join('_' + a[2:].replace('=', '') for a in sys.argv[1:] if a.startswith('--v1='))
    OUT = ROOT + ('/out/ep4_sample_audio_noleveler%s.wav' if not LEVEL else '/out/ep4_sample_audio%s.wav') % SUF; src_m = f'{WORK}/sample_{"lev" if LEVEL else "nolev"}_master.wav'
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src_m, '-t', f'{DUR:.4f}', '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s24le', OUT])
    import soundfile as sf; info = sf.info(OUT)
    # per-detik momentary LUFS dari file akhir
    mom = momentary(OUT); per = {}
    for t, v in mom: per.setdefault(int(t), []).append(v)
    S1['momentary_lufs_per_s'] = {k: round(float(np.mean(v)), 1) for k, v in per.items()}
    rep = dict(dur=DUR, samples=info.frames, expected=NS, sr=info.samplerate, ch=info.channels, V0=V0, V1=V1, P=P, PAUSE=PAUSE, split=SPLIT, before=S0, after=S1, leveler_target_db=round(TGT, 2), leveler_gain_range_db=[round(float(GCURVE.min()), 1), round(float(GCURVE.max()), 1)])
    json.dump(rep, open(f'{WORK}/sample_report.json', 'w'), indent=1); print(json.dumps(rep, indent=1)); print('->', OUT)
main()
