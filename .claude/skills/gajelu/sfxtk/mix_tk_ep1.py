#!/usr/bin/env python3
# Audio final Ep1 "Dua Penonton" (Kampung GajeLu - Misi Jadi Terkenal). Sound designer, 6 Des 2026.
#   python3 sfxtk/mix_tk_ep1.py [--k=0.2] [--bed=16.0] [--duck=3.0] [--music-end=155.552]   -> terkenal/audio/ep1_mix.wav (stereo 48 kHz 24 bit) + ep1_mix.m4a (AAC 192k) + terkenal/audio/ep1_mix_report.json
#   Kerja: out/terkenal_work/*.wav (float32, jam video yang sama); stem flac di out/terkenal_work/stems_*.flac
# Resep (docs/BRIEF_ANALIS/resep-audio-kacaurus.md + brief sound-designer): VO leveler (jendela 1.5 s, koreksi k, +12/-9 dB, attack 0.15 s, release 0.5 s), bed (musik+ambience) ~16 dB di bawah VO,
#   duck ringan 3 dB (release 0.5 s) + duck dalam di jeda A (audio klip TakTok = latar depan), ambience lowpass 4.5 kHz, -14 LUFS terpadu, true peak <= -3 dBTP sebelum AAC, tanpa woosh,
#   tanpa gumam/kerumunan, bed tidak pernah hening di tengah, musik putus mendadak di akhir lalu potong keras tanpa fade tanpa ekor.
# VO Irav (terkenal/bahan/3be2a9ac-*.mp3, 141.64 s) TIDAK dipercepat/dipotong; hanya disisipi jeda sesuai terkenal/audio/peta_waktu.json (waktu video = waktu VO + jeda).
# Semua waktu cue = detik VIDEO (jam yang sama dengan web/tk/s01..s11.js; tiap cue dibaca dari kode scene atau dari frame yang dilihat, komentar menyebut barisnya).
import os, sys, json, glob, math, subprocess
import numpy as np
from scipy.signal import find_peaks, butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HERE = ROOT + '/sfxtk'; WORK = ROOT + '/out/terkenal_work'; os.makedirs(WORK, exist_ok=True)
SR = 48000; FPS = 24
def arg(n, d): return float(next((a.split('=')[1] for a in sys.argv if a.startswith('--' + n + '=')), d))
KLEV = arg('k', 0.2); BED_BELOW = arg('bed', 16.0); DUCK_DB = arg('duck', 3.0); DUCK_REL = 0.5; A_DUCK = arg('aduck', 14.0)
TARGET_LUFS, TP_PRE, TP_AAC = -14.0, -3.0, -2.0
MUSIC_END = arg('music-end', 155.552)        # musik putus mendadak di awal kata terakhir "berhenti." (VO 141.094 + 14.458); seluruh mix berhenti keras di END tanpa fade
PM = json.load(open(ROOT + '/terkenal/audio/peta_waktu.json'))
END = 155.938; NS = int(round(END * SR))
DIRS = [HERE + '/gen', HERE + '/gen_es', ROOT + '/sfx3/gen', ROOT + '/sfx4/gen', ROOT + '/sfx4/gen_wa', ROOT + '/sfx4/gen_p3', ROOT + '/sfximan/gen', ROOT + '/terkenal/clips']
VO_FILE = glob.glob(ROOT + '/terkenal/bahan/3be2a9ac-*.mp3')[0]
def asset(n):
    for d in DIRS:
        for e in ('.wav', '.mp3', '.flac'):
            if os.path.exists(f'{d}/{n}{e}'): return f'{d}/{n}{e}'
    raise SystemExit('aset tidak ada: ' + n)
_C = {}
def ST(n):                                                    # stereo float32 @48k
    if n not in _C:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', asset(n), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True)
        _C[n] = np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).copy()
    return _C[n]
def db(x): return 20 * np.log10(max(float(x), 1e-9))
def rms_db(x): return db(np.sqrt((np.asarray(x, np.float64) ** 2).mean() + 1e-12))
def hit50(x):
    m = x.mean(1) if x.ndim == 2 else x; w = 2400
    if len(m) < w: return db(np.sqrt((m ** 2).mean() + 1e-12))
    c = np.cumsum(np.concatenate([[0], m.astype(np.float64) ** 2])); return db(np.sqrt(((c[w:] - c[:-w]) / w).max()))
def run(cmd): subprocess.run(cmd, check=True)
def wr(path, a, subtype='FLOAT'):
    import soundfile as sf; sf.write(path, np.asarray(a, np.float32), SR, subtype=subtype)
def ebu(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    return dict(I=float(t.split('I:')[1].split()[0]), LRA=float(t.split('LRA:')[1].split()[0]), TP=float(t.split('Peak:')[1].split()[0]))
def lufs_arr(a, tag='_t'): wr(f'{WORK}/{tag}.wav', a); return ebu(f'{WORK}/{tag}.wav')['I']
def momentary(path, kind='S'):                                # LUFS jangka pendek (3 s, 'S') atau sesaat (400 ms, 'M') tiap 0.1 s
    import re
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return [(float(a), float(b)) for a, b in re.findall(r't:\s*([\d.]+)\s+TARGET:\S+ LUFS\s+M:\s*(?:-?[\d.]+|-inf)\s+S:\s*(-?[\d.]+|-inf)', r) if b != '-inf'] if kind == 'S' else \
           [(float(a), float(b)) for a, b in re.findall(r't:\s*([\d.]+)\s+TARGET:\S+ LUFS\s+M:\s*(-?[\d.]+|-inf)', r) if b != '-inf']

# ------------------------------------------------------------ VO: leveler + jeda sesuai peta_waktu.json ------------------------------------------------------------
_r = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO_FILE, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True); VOM0 = np.frombuffer(_r.stdout, dtype=np.float32).copy()
def frames_db(x, h=480):
    n = len(x) // h; return 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h).astype(np.float64) ** 2).mean(1)) + 1e-9)
def vo_level(x, win=1.5, k=KLEV, up=12.0, down=-9.0, att=0.15, rel=0.5, hop=0.01):
    """gain riding lambat: tingkat lokal = rata-rata daya frame bicara dalam jendela `win`; target = median tingkat bicara seluruh file; koreksi k*selisih, batas down..up dB; hanya gain yang berubah."""
    h = int(hop * SR); r = frames_db(x, h); n = len(r); ref = np.percentile(r, 90); act = (r > ref - 24).astype(float); pw = 10 ** (r / 10) * act
    ker = np.ones(int(win / hop)); num = np.convolve(pw, ker, 'same'); den = np.convolve(act, ker, 'same')
    loc = np.where(den > 0.1 / hop, 10 * np.log10(num / np.maximum(den, 1e-9) + 1e-12), np.nan); tgt = float(np.median(r[act > 0]))
    idx = np.arange(n); ok = ~np.isnan(loc); loc = np.interp(idx, idx[ok], loc[ok])
    g = np.clip(k * (tgt - loc), down, up); out = np.empty(n); cur = g[0]; ca, cr = math.exp(-hop / att), math.exp(-hop / rel)
    for i in range(n):
        c = ca if g[i] < cur else cr; cur = c * cur + (1 - c) * g[i]; out[i] = cur
    gs = np.interp(np.arange(len(x)) / SR, (np.arange(n) + 0.5) * hop, out); return (x * 10 ** (gs / 20)).astype(np.float32), out, tgt
VOL, GCURVE, TGT = vo_level(VOM0)
JEDA = sorted(PM['jeda'], key=lambda j: j['pos'])
for j in JEDA: j['n'] = int(round(j['len'] * FPS)) * (SR // FPS)                       # panjang jeda = kelipatan 1/24 s (72 f untuk A, 15-28 f untuk J)
VO_CUT = PM['durasi_vo']                                                              # 141.48 s: kata terakhir "berhenti." selesai (file 141.636, sisa 0.156 s hening dibuang)
def with_jeda(x):
    parts = []; prev = 0
    for j in JEDA:
        s = int(round(j['pos'] * SR)); parts.append(x[prev:s]); parts.append(np.zeros(j['n'], np.float32)); prev = s
    parts.append(x[prev:int(round(VO_CUT * SR))]); y = np.concatenate(parts); out = np.zeros(NS, np.float32); n = min(NS, len(y)); out[:n] = y[:n]; return out
VO = with_jeda(VOL); VO_RAW = with_jeda(VOM0)
def tv(t_vo): return t_vo + sum(j['len'] for j in JEDA if j['pos'] <= t_vo)            # waktu VO -> waktu video (rumus peta)
VO_REF = float(np.percentile(frames_db(VO, 4800), 90))                                # puncak bicara (p90 frame 100 ms) = acuan semua SFX
_act = frames_db(VO, 480) > np.percentile(frames_db(VO, 480), 90) - 24                 # jendela 10 ms saat VO aktif
VO_ACT_SAMPLES = np.repeat(_act, 480)[:NS]; VO_ACT_SAMPLES = np.pad(VO_ACT_SAMPLES, (0, NS - len(VO_ACT_SAMPLES)))
VO_ACT_RMS = rms_db(VO[VO_ACT_SAMPLES])
A_WIN = [(j['pos'] + sum(k['len'] for k in JEDA if k['pos'] < j['pos']), j['len']) for j in JEDA if j['tipe'] == 'A']              # (mulai video, 3.0 s)
J_WIN = [(j['pos'] + sum(k['len'] for k in JEDA if k['pos'] < j['pos']), j['len']) for j in JEDA if j['tipe'] == 'J']
print('VO: leveler gain', round(float(GCURVE.min()), 1), '..', round(float(GCURVE.max()), 1), 'dB | VO_REF', round(VO_REF, 1), 'dBFS | jeda A', [round(a, 3) for a, _ in A_WIN], 'J', [round(a, 3) for a, _ in J_WIN])

# ------------------------------------------------------------ SFX (numpy) ------------------------------------------------------------
RNG = np.random.default_rng(6); BUF = np.zeros((NS + 4 * SR, 2), np.float64); LOG = []
LIC = {}                                                                                  # nama aset -> (sumber, lisensi)
def lic(n, src, lc): LIC[n] = (src, lc)
ANCH = {'cloth_rustle0': 0.15, 'cloth_rustle1': 0.12, 'cloth_rustle2': 0.08, 'cloth_swipe0': 0.17, 'cloth_swipe1': 0.14, 'cloth_swipe2': 0.17, 'cloth': 0.12, 'paper_slide': 0.24, 'paper': 0.05}
def envpeak(x, upto=0.4):
    m = np.abs(x.mean(1)); n = int(upto * SR); return float(np.argmax(m[:n])) / SR
FOLEY_LIFT = arg('lift', 4.0)                                                          # semua SFX +4 dB (hasil ukur pertama: SFX hanya +0.9 dB di atas bed, terlalu samar); pahlawan (lift=False) tidak dinaikkan
def place(x, t, g, anchor=0.0, rate=1.0, fi=0.003, fo=0.04, pan=0.0, name='?', src='', jit=True, tag='', lift=True):
    """x stereo; bagian terkeras (50 ms) dinormalisasi ke VO_REF + g (dB); sampel `anchor` detik di dalam x jatuh tepat di waktu video t."""
    if jit: g = g + RNG.uniform(-0.8, 0.8)
    if lift: g = g + FOLEY_LIFT
    if rate != 1.0:
        n2 = int(len(x) / rate); idx = np.arange(n2) * rate; i0 = np.minimum(idx.astype(int), len(x) - 2); fr = (idx - i0)[:, None]; x = x[i0] * (1 - fr) + x[i0 + 1] * fr; anchor = anchor / rate
    x = x * 10 ** ((VO_REF + g - hit50(x)) / 20)
    n = len(x); a_ = min(int(fi * SR), n // 2); b_ = min(int(fo * SR), n // 2)
    if a_: x[:a_] *= np.linspace(0, 1, a_)[:, None]
    if b_: x[-b_:] *= np.linspace(1, 0, b_)[:, None]
    x = x * np.array([math.sqrt(0.5 * (1 - pan)), math.sqrt(0.5 * (1 + pan))]); s0 = int(round((t - anchor) * SR)); a0 = max(0, -s0); b0 = min(n, len(BUF) - s0)
    if b0 > a0: BUF[s0 + a0:s0 + b0] += x[a0:b0]
    LOG.append({'t': round(t, 3), 'cue': tag, 'file': name, 'g_dB_vs_VO_ref': round(g, 1), 'start': round(s0 / SR, 3), 'dur': round(n / SR, 3), 'src': LIC.get(name.split('#')[0], ('earshot/ep1-3 aset', ''))[0], 'lic': LIC.get(name.split('#')[0], ('', ''))[1]})
def fx(name, t, g, rate=1.0, off=0.0, dur=None, fo=0.04, pan=0.0, jit=True, rj=0.03, anchor=None, tag='', lift=True):
    x = ST(name); xs = x[int(off * SR): int((off + dur) * SR)] if dur else x[int(off * SR):]
    a = (ANCH.get(name, envpeak(xs) if anchor == 'peak' else 0.0) if anchor in (None, 'peak') else anchor)
    rate = rate * (1 + RNG.uniform(-rj, rj) if jit else 1.0); place(xs, t, g, anchor=a, rate=rate, fo=fo, pan=pan, name=name, jit=jit, tag=tag, lift=lift)
CLOTH = ['cloth_rustle0', 'cloth_rustle1', 'cloth_rustle2', 'cloth_swipe0', 'cloth_swipe1', 'cloth_swipe2']
def cloth(t, g, kind=None, pan=0.0, dur=0.8, tag='kain'):
    n = kind or CLOTH[int(RNG.integers(len(CLOTH)))]; fx(n, t, g, dur=dur, fo=0.2, pan=pan, tag=tag)
def slices(name, thr=0.12, iso_db=0, floor_db=-99, pre=0.03, post=0.30):
    x = ST(name); m = x.mean(1); w = int(0.006 * SR); e = np.sqrt(np.convolve(m * m, np.ones(w) / w, 'same') + 1e-12)
    pk, _ = find_peaks(e, height=e.max() * thr, distance=int(0.30 * SR)); out = []
    for i in pk:
        a = max(0, i - int(0.13 * SR)); b = i - int(0.02 * SR); iso = db(e[a:b].max() / e[i]) if b > a + 10 else -99
        if iso <= iso_db and db(e[i]) >= floor_db and i + int(post * SR) < len(x):
            s = max(0, i - int(pre * SR)); out.append((x[s:i + int(post * SR)].copy(), (i - s) / SR))
    return out
def single(names, post=0.3): return [(ST(n)[:int(post * SR) + 1].copy(), 0.0) for n in names]
POOL = {'tile': slices('fs_tile', 0.18, -1), 'earth': slices('fs_ext', 0.12, -3, -33) + single(['es_grass%d' % i for i in range(4)] + ['es_lawn%d' % i for i in range(4)], 0.45)}
def step(surface, t, g, pan=0.0):
    sl, an = POOL[surface][int(RNG.integers(len(POOL[surface])))]; place(sl, t, g, anchor=an, rate=1 + RNG.uniform(-0.05, 0.05), fo=0.08, pan=pan, name='fs_tile' if surface == 'tile' else 'fs_ext/es_grass', tag='langkah ' + surface)
# langkah dari JARAK tempuh (walkPhase di web/_tk_b.js, sama dengan ep4): satu siklus klip 'walk' = LEN0 * skala tokoh (m), empat kontak kaki di fraksi CF
LEN0 = 0.8706; CF = (0.1051, 0.3076, 0.6176, 0.8483); SCALE = {'sat': 1.75, 'adit': 1.75, 'ucup': 1.38, 'mawar': 1.65}
_ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
def walk_steps(surface, who, a, b, Sfn, g, pan=0.0):
    tt = np.arange(a, b, 0.002); S = np.asarray([Sfn(x) for x in tt]); ln = LEN0 * SCALE[who]; n0 = int(np.floor(S[0] / ln)) - 1; n1 = int(np.ceil(S[-1] / ln)) + 1; k = 0; ts = []
    for n in range(n0, n1 + 1):
        for f in CF:
            thr = (n + f) * ln
            if thr <= S[0] or thr > S[-1]: continue
            t = float(np.interp(thr, S, tt)); step(surface, t, g(t) if callable(g) else g, pan(t) if callable(pan) else pan); k += 1; ts.append(round(t, 3))
    return ts
def path_len(pts): return [math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
def path_S(pts, t0, t1, off=0.4):                                                      # pathWalk() di _tk_b.js: u = tot*(0.3*smoothstep(lin)+0.7*lin); phase = u + 0.4
    tot = sum(path_len(pts)); return lambda t: tot * ((lambda l: l * l * (3 - 2 * l) * 0.3 + l * 0.7)(min(1, max(0, (t - t0) / (t1 - t0))))) + off

# ------------------------------------------------------------ cue SFX (waktu = detik video) ------------------------------------------------------------
lic('light_switch', 'Freesound 423512 "Light Switch Click On and Off" SomeoneCool15 (via Openverse)', 'CC0 1.0'); lic('stove_ignite', 'Freesound 525273 "Turning on Gas Stove.wav" TheSupremeMuffinPooter', 'CC0 1.0')
lic('water_pour', 'Freesound 585516 "Pouring Water Into Metal Pot or Kettle" ahriik', 'CC0 1.0'); lic('sizzle', 'Freesound 353124 "Frying Pan Sizzle" BenjaminNelan', 'CC0 1.0')
lic('fire_crackle', 'Freesound 181563 "Fire Crackling 01.wav" kingsrow', 'CC0 1.0'); lic('bucket_a', 'Freesound 415668 "Water splash, emptying a bucket 1" wormer2', 'CC0 1.0'); lic('bucket_b', 'Freesound 416496 "Water splash, emptying a bucket 4" wormer2', 'CC0 1.0')
lic('bucket_c', 'Freesound 417752 "Water splash, emptying a bucket 6" wormer2', 'CC0 1.0'); lic('phone_vib', 'Freesound 537738 "iPhone Vibrate on Wood Table" steeltowngaming', 'CC0 1.0'); lic('pen_write', 'Freesound 337086 "writing - pen 01.wav" Anthousai', 'CC0 1.0')
lic('fs_tile', 'Freesound (CC0, ep3/ep4; sfx3/credits.txt)', 'CC0'); lic('fs_ext', 'Freesound "Footsteps - Exterior" PITCHEDsenses (ep4)', 'CC0 1.0')
for n in ('tap_icon0', 'tap_icon1', 'swipe_g0', 'swipe_g1', 'swipe_g2', 'swipe_f0', 'swipe_f1', 'swipe_f2', 'swipe_f3', 'swipe_f4', 'thump_s0', 'thump_s1', 'thud_h0', 'bedcreak0', 'drip0', 'drip1', 'drip2', 'drip3', 'firewhoosh', 'paper_slide'):
    lic(n, 'earshot 1.0.0 make (take baru dari rekaman domain publik, bukan rekaman langsung)', 'bebas, tanpa kredit')
for n in CLOTH + ['cloth', 'scratch', 'paper', 'sit_chair', 'msg_recv']: lic(n, 'aset ep1-ep3 (sfx3/gen: earshot take / ElevenLabs sound-generation; tanpa rekaman langsung)', 'bebas, tanpa kredit')
def cues():
    # ---- S01-S02 hook + TakTok (web/tk/s01.js: CFG_A openAt 2.85, swipes 10.35 & 18.35 (0.55 s), CFG_B swipes 26.10 26.50 26.85 27.90 28.25 30.40 31.90 (0.3 s)) ----
    fx('tap_icon0', 2.85, -9, anchor='peak', tag='ketuk ikon TakTok (CFG_A.openAt 2.85)')
    fx('swipe_g0', 10.50, -11, anchor='peak', pan=0.05, tag='swipe TakTok kotak->joget (s0 10.35, +0.55 s; di bawah ujung VO, jeda A2 mulai 10.555)')
    fx('swipe_g1', 18.50, -11, anchor='peak', pan=-0.05, tag='swipe TakTok joget->kucing (s0 18.35; A3 mulai 18.52)')
    for t, nm in ((26.12, 'swipe_f0'), (26.52, 'swipe_f1'), (26.87, 'swipe_f2'), (27.92, 'swipe_f3'), (28.27, 'swipe_f4')): fx(nm, t, -13, anchor='peak', rate=1.12, dur=0.45, tag='scroll cepat "Gw heran" (CFG_B swipe)')
    for t, nm in ((30.42, 'swipe_g2'), (31.92, 'swipe_g0')): fx(nm, t, -14, anchor='peak', tag='scroll sesekali S07 (CFG_B swipe)')
    # ---- S08 HP diturunkan ke kasur lalu diangkat (s01.js dn = E3(33.0,33.8) * (1-E3(35.5,36.2))) ----
    cloth(33.45, -17, 'cloth_rustle1', tag='HP diturunkan ke kasur (33.0-33.8)'); fx('thump_s0', 33.78, -20, anchor='peak', tag='HP menyentuh kasur'); cloth(35.75, -17, 'cloth_swipe1', tag='HP diangkat lagi (35.5-36.2)')
    # ---- S09: bangun (s02.js sit0 36.5-37.0, berdiri 37.15-37.55, jalan 37.55-38.45, sakelar 38.6, ke meja 38.8-40.5, duduk 40.5) -- J2 = jeda VO 36.30-37.09 (sunyi: boleh lebih jelas) ----
    cloth(36.62, -9, 'cloth_rustle0', dur=0.9, tag='duduk di tepi kasur (J2, VO diam)'); fx('bedcreak0', 36.92, -14, off=3.0, dur=1.0, anchor=0.6, fo=0.3, tag='kasur berderit (J2)')
    cloth(37.22, -14, 'cloth_rustle2', tag='berdiri dari kasur (37.15-37.55)')
    P1 = [(-0.75, 0.3), (-0.75, 1.0), (-1.9, 0.7)]; ts = walk_steps('tile', 'sat', 37.55, 38.45, path_S(P1, 37.55, 38.45), -14, pan=-0.1)
    fx('light_switch', 38.60, -8, off=0.0, dur=0.42, anchor=0.06, fo=0.12, jit=False, rj=0.0, lift=False, tag='KLIK sakelar lampu (s02.js LAMP_T 38.6; frame 38.55 gelap, 38.65 terang dilihat)')
    P2 = [(-1.9, 0.7), (0.0, 0.6), (0.8, -0.62), (1.4, -0.62)]; ts2 = walk_steps('tile', 'sat', 38.80, 40.50, path_S(P2, 38.80, 40.50), lambda t: -15 - 6 * float(_ss(39.85, 40.0, t)), pan=0.1)       # setelah 39.9 kamera INS ke layar laptop: langkah di luar bingkai -6 dB
    fx('sit_chair', 40.60, -17, anchor=0.5, dur=1.4, fo=0.25, pan=0.15, tag='duduk di kursi laptop (c1 40.5)')
    # ---- S12-S21 teras: Adit (s04.js GN 61.0-67.8 catatan, wr 64.8-67.8 menulis, hp 66.6-70.6 HP muncul), Mawar masuk jalan 78.4-80.2 ----
    fx('paper_slide', 61.15, -14, anchor=0.24, tag='Adit mengeluarkan catatan (GN 61.0)')
    fx('pen_write', 64.95, -12, off=3.0, dur=2.9, anchor=0.0, fo=0.25, rj=0.0, tag='Adit menulis (wr 64.8-67.8)')
    cloth(66.75, -18, 'cloth_swipe2', tag='Adit mengeluarkan HP (hp 66.6)')
    dm = math.dist((-3.9, -15.3), (-6.55, -14.95)); mS = lambda t: dm * (lambda l: l * l * (3 - 2 * l) * 0.3 + l * 0.7)(min(1, max(0, (t - 78.4) / 1.8))) + 0.4
    ts3 = walk_steps('tile', 'mawar', 78.4, 80.2, mS, lambda t: -20 + 6 * float(_ss(79.2, 80.0, t)), pan=lambda t: 0.8 - 0.45 * float(_ss(79.4, 80.1, t))); cloth(80.3, -17, 'cloth_rustle1', tag='Mawar berhenti (80.2)')      # Mawar masuk dari tepi kanan: baru terlihat ~79.9 (frame dilihat): langkah datang dari luar bingkai, makin keras
    # ---- S24-S27 dapur (s06.js fireK: gas 102.7-103.2, boil 102.8-103.6, gosong 104.9-105.7, hampir ikut 106.2-107.6; panik pan 104.95-105.35; Budi menabrak Reyhan 105.5-106.2) ----
    fx('stove_ignite', 102.80, -10, off=1.45, dur=1.6, anchor=0.13, fo=0.3, jit=False, rj=0.0, pan=0.1, lift=False, tag='klik kompor + api menyala (fireK 102.7)')
    fx('water_pour', 103.25, -14, off=0.7, dur=1.7, anchor=0.23, fo=0.3, pan=-0.1, tag='air/mi ke panci (boil 102.8-103.6)')
    if os.environ.get('FIRE_WHOOSH', '1') == '1': fx('firewhoosh', 104.97, -13, anchor='peak', dur=1.3, fo=0.4, pan=0.15, rj=0.0, tag='api membesar saat mi gosong (burn 104.9-105.7; efek api, bukan transisi)')
    cloth(105.05, -17, 'cloth_swipe0', pan=-0.3, tag='semua mundur kaget (pan 104.95-105.35)'); cloth(105.2, -19, 'cloth_rustle2', pan=0.3, tag='semua mundur kaget')
    fx('thud_h0', 105.88, -16, anchor='peak', pan=-0.2, tag='Budi menabrak Reyhan (s06.js 105.5-106.2)'); cloth(105.9, -18, 'cloth_rustle0', pan=0.3, tag='Reyhan terdorong (105.8-106.4)')
    # ---- S28-S31 kerupuk (s07.js gK 113.7-118.7, angkat 117.4-118.6) ----
    fx('paper', 113.85, -15, anchor=0.05, dur=0.9, fo=0.2, tag='Adit menjepit kerupuk (gK 113.7)'); cloth(117.5, -18, 'cloth_swipe1', tag='kerupuk diangkat (117.4-118.6)')
    cloth(121.9, -18, 'cloth_rustle1', tag='Ucup terkulai tidur (asleep 121.3-122.4)')
    # ---- S32 scroll malas (s08.js: CFG t0 125.65, f0 -0.3, swipes 0.4 1.4 2.4 -> 125.75 126.75 127.75) ----
    for t, nm in ((125.77, 'swipe_g1'), (126.77, 'swipe_g2'), (127.77, 'swipe_g0')): fx(nm, t, -15, anchor='peak', tag='scroll malas (s08.js)')
    # ---- S35-S36 halaman malam (s10.js: sentak 138.15-138.4; kabel A 139.7-140.2, B 143.3-143.75; byur A 140.85, B 144.74) ----
    cloth(138.2, -14, 'cloth_swipe2', tag='Satria tersentak (138.15-138.4)')
    fx('scratch', 139.95, -15, anchor=0.03, dur=0.6, rate=0.8, fo=0.2, pan=0.2, tag='kabel menegang (setCableTaut 139.7-140.0)'); fx('thump_s1', 140.0, -16, anchor='peak', pan=0.2, tag='kaki tersangkut kabel')
    fx('bucket_b', 140.85, -9, off=0.0, anchor=0.31, dur=3.5, fo=0.6, jit=False, rj=0.0, pan=0.1, lift=False, tag='BYUR 1 (splash A 140.85; frame 140.85 Ucup di ember, 141.0 caption BYUR!)')
    ts4 = walk_steps('earth', 'ucup', 141.95, 143.55, lambda t: 3.442 * (lambda l: l * 0.75 + (l * l * (3 - 2 * l)) * 0.25)(min(1, max(0, (t - 141.95) / 1.6))) + 0.3, -17, pan=0.1)
    fx('scratch', 143.42, -15, anchor=0.03, dur=0.6, rate=0.8, fo=0.2, pan=0.2, tag='kabel menegang (setCableTaut 143.3-143.55)'); fx('thump_s1', 143.55, -15, anchor='peak', pan=0.2, tag='kaki tersangkut kabel (trip 143.55)')
    fx('bucket_a', 144.74, -8, off=0.0, anchor=0.59, dur=3.5, fo=0.8, jit=False, rj=0.0, pan=0.1, lift=False, tag='BYUR 2 besar (splash B 144.74; frame 144.74 Ucup masuk ember)')
    fx('bucket_c', 144.78, -14, off=0.0, anchor=0.25, dur=2.5, fo=0.8, jit=False, rj=0.0, pan=-0.1, lift=False, tag='cipratan/tumpah (spill 144.84-146.3)')
    # ---- S37-S38: HP/kamera REC di tripod (LED REC menyala, 145.62-152.79), tetes ember (EMB spill) ----
    for t, nm, g in ((146.15, 'drip0', -22), (146.95, 'drip2', -23), (147.75, 'drip1', -14), (148.35, 'drip3', -15), (149.6, 'drip0', -19), (150.7, 'drip2', -20), (151.8, 'drip1', -20)): fx(nm, t, g, anchor='peak', pan=RNG.uniform(-0.2, 0.2), tag='tetes air dari ember (jeda J6 147.40-148.57 lebih jelas)')
    # ---- S39 pagi: HP bergetar (s11.js vib 4.3 Hz sejak 152.79), pesan masuk menumpuk (VO: "bunyi nggak berhenti"), Satria terbangun 154.4-155.2 ----
    PINGS = [153.00, 153.62, 154.12, 154.50, 154.82, 155.08, 155.30, 155.48, 155.64, 155.78, 155.90]
    for i, t in enumerate(PINGS): fx('msg_recv', t, -20 + 7 * i / (len(PINGS) - 1), rate=[1.0, 1.12, 0.94, 1.26, 1.06, 0.89, 1.19, 1.0, 1.33, 0.97, 1.12][i], dur=0.9, fo=0.3, anchor=0.0, jit=False, rj=0.0, pan=RNG.uniform(-0.3, 0.3), tag='notifikasi HP menumpuk makin rapat (S39)')
    cloth(154.55, -17, 'cloth_swipe1', tag='Satria terbangun/menoleh (154.4-155.2)')
    return ts, ts2, ts3, ts4
STEPS = cues()
# getar HP: satu loop dari rekaman (0.9-4.2 s, pola buzz-buzz) dari 152.79 sampai ujung; level naik pelan; dilowpass (HP di atas kasur, bukan meja keras)
def vibrate():
    x = ST('phone_vib')[int(0.90 * SR):int(4.20 * SR)].copy(); x = sosfilt(butter(2, 2500, 'low', fs=SR, output='sos'), x, axis=0); out = np.zeros((int((END - 152.79) * SR) + SR, 2)); xf = int(0.05 * SR); pos = 0
    while pos < len(out):
        seg = x.copy(); seg[:xf] *= np.linspace(0, 1, xf)[:, None]; seg[-xf:] *= np.linspace(1, 0, xf)[:, None]; n = min(len(seg), len(out) - pos); out[pos:pos + n] += seg[:n]; pos += len(seg) - xf
    out = out[:int((END - 152.79) * SR)]; out = out * 10 ** ((VO_REF - 17 - hit50(out)) / 20); tt = np.arange(len(out)) / SR; out *= (10 ** (np.interp(tt, [0, 1.2, END - 152.79], [-3, 0, 5]) / 20))[:, None]
    s0 = int(round(152.79 * SR)); BUF[s0:s0 + len(out)] += out * np.array([0.8, 0.8]); LOG.append({'t': 152.79, 'cue': 'HP bergetar tanpa henti (s11.js vib 4.3 Hz) sampai ujung (potong keras)', 'file': 'phone_vib', 'g_dB_vs_VO_ref': -17, 'start': 152.79, 'dur': round(len(out) / SR, 3), 'src': LIC['phone_vib'][0], 'lic': 'CC0 1.0'})
vibrate()
# lampu REC: satu bip elektronik sangat pelan saat cut ke HP/kamera REC (145.62). Opsional; REC_BEEP=0 mematikan
if os.environ.get('REC_BEEP', '1') == '1':
    t_ = np.arange(int(0.09 * SR)) / SR; bip = (np.sin(2 * np.pi * 1760 * t_) * np.hanning(len(t_)))[:, None] * np.ones((1, 2)); place(bip, 145.70, -26, anchor=0.045, name='rec_beep', tag='bip REC halus (opsional) saat cut ke kamera REC', jit=False, fo=0.0, fi=0.0, lift=False)
    LIC['rec_beep'] = ('sinus 1760 Hz 90 ms buatan kode (satu-satunya bunyi sintetis nada; bisa dimatikan REC_BEEP=0)', '-')
SFX = BUF[:NS].copy()

# ------------------------------------------------------------ klip TakTok: audio sintetis (kotak/joget/kucing) PENUH selama jeda A, lalu diredam -24 dB dan dipadamkan ------------------------------------------------------------
CLIPS = np.zeros((NS, 2)); CLIP_LOG = []
def clip(name, t_start, a0, a1, tail=0.9):
    """klip diputar dari t_start; level penuh di jeda A (a0..a1), lalu turun ke -24 dB dalam 0.35 s, lalu padam dalam `tail` s sampai klip habis; level penuh = VO_ACT_RMS - 2 dB (rms bagian jeda)."""
    x = ST(name).astype(np.float64); n0 = int((a0 - t_start) * SR); n1 = int((a1 - t_start) * SR); seg = x[max(0, n0):min(len(x), n1)]; x = x * 10 ** ((VO_ACT_RMS - 2.0 - rms_db(seg)) / 20)
    tt = t_start + np.arange(len(x)) / SR; g = np.interp(tt, [t_start, t_start + 0.02, a1 - 0.05, a1 + 0.12], [-80, 0, 0, -80]); x = x * (10 ** (g / 20))[:, None]       # penuh selama jeda A; padam cepat (0.17 s) saat narasi masuk: meong kedua klip kucing (21.47) ikut terpotong, tidak ada suara klip di bawah VO
    s0 = int(round(t_start * SR)); CLIPS[s0:s0 + len(x)] += x[:NS - s0]; CLIP_LOG.append({'clip': name, 't_start': t_start, 'jeda_A': [round(a0, 3), round(a1, 3)], 'level_A_rms_dB': round(rms_db(seg * 10 ** ((VO_ACT_RMS - 2.0 - rms_db(seg)) / 20)), 1), 'turun_ke': 'padam 0.12 s setelah jeda berakhir (tidak ada suara klip di bawah VO)', 'sumber': 'terkenal/clips/%s.wav (sintesis: tools/terkenal/synth_clips.py)' % name})
clip('kotak', A_WIN[0][0], A_WIN[0][0], A_WIN[0][0] + 3.0); clip('joget', A_WIN[1][0], A_WIN[1][0], A_WIN[1][0] + 3.0); clip('kucing', A_WIN[2][0], A_WIN[2][0], A_WIN[2][0] + 3.0)

# ------------------------------------------------------------ bed: ambience (lowpass 4.5 kHz) + musik ------------------------------------------------------------
def sos_f(x, kind, fc, order=2): return sosfilt(butter(order, fc, kind, fs=SR, output='sos'), x, axis=0)
def loopfill(x, n, xf=int(1.0 * SR)):
    if len(x) >= n: return x[:n].copy()
    out = x.copy(); t = np.linspace(0, np.pi / 2, xf)[:, None]; fo_, fi_ = np.cos(t), np.sin(t)
    while len(out) < n + xf:
        nxt = x.copy(); out[-xf:] = out[-xf:] * fo_ + nxt[:xf] * fi_; out = np.concatenate([out, nxt[xf:]])
    return out[:n]
def good_cat(x, ranges, xf=int(0.6 * SR)):
    parts = [x[int(a * SR):int(b * SR)] for a, b in ranges]; out = parts[0]; t = np.linspace(0, np.pi / 2, xf)[:, None]
    for p in parts[1:]: out = np.concatenate([out[:-xf], out[-xf:] * np.cos(t) + p[:xf] * np.sin(t), p[xf:]])
    return out
def leveler_loop(x, win=1.5, maxup=12.0, maxdown=-6.0):
    m = (x ** 2).mean(1); k = int(win * SR); c = np.cumsum(np.concatenate([[0], m.astype(np.float64)])); env = np.sqrt((c[k:] - c[:-k]) / k + 1e-14); env = np.concatenate([np.full(k // 2, env[0]), env, np.full(len(x) - len(env) - k // 2, env[-1])])
    e_db = 20 * np.log10(env + 1e-9); g = np.clip(np.median(e_db) - e_db, maxdown, maxup); g = sosfilt(butter(1, 0.4, 'low', fs=SR, output='sos'), g); return x * (10 ** (g / 20))[:, None]
def flat(x, win=1.0, lim=10.0):                                                      # ratakan denyut cepat (loop ElevenLabs berdenyut ±10 dB); bentuk besar dari kurva niat
    n = len(x); p = (x.astype(np.float64) ** 2).mean(1); k = int(win * SR); c = np.cumsum(np.concatenate([[0.0], p])); e = np.empty(n)
    m = n - k + 1; e[k // 2:k // 2 + m] = (c[k:k + m] - c[:m]) / k; e[:k // 2] = e[k // 2]; e[k // 2 + m:] = e[k // 2 + m - 1]; ed = 10 * np.log10(np.maximum(e, 1e-14)); g = np.clip(np.median(ed) - ed, -lim, lim)
    g = sosfilt(butter(1, 1.0, 'low', fs=SR, output='sos'), g); return x * (10 ** (g / 20))[:, None]
def render_layer(name, dur, off=0.0, good=None, lev=False, lp=None, hp=None, rate=1.0):
    x = ST(name).astype(np.float64)
    if good: x = good_cat(x, good)
    if lev: x = leveler_loop(x)
    if hp: x = sos_f(x, 'high', hp)
    if lp: x = sos_f(x, 'low', lp, 4)
    if rate != 1.0: idx = np.arange(int(len(x) / rate)) * rate; i0 = np.minimum(idx.astype(int), len(x) - 2); fr = (idx - i0)[:, None]; x = x[i0] * (1 - fr) + x[i0 + 1] * fr
    x = np.roll(x, -int(off * SR) % len(x), axis=0); x = loopfill(x, int(dur * SR)); return x / (np.sqrt((x ** 2).mean()) + 1e-12)       # rms 1.0
def curve(n, t0, pts): tt = t0 + np.arange(n) / SR; return 10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20)
def add(bus, x, t0, fi, fo):
    n = len(x); x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None]
    if b: x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b))[:, None]
    s = int(round(t0 * SR)); e = min(len(bus), s + n); bus[s:e] += x[:e - s]
MUS = np.zeros((NS, 2)); AMB = np.zeros((NS, 2)); BEDLOG = []
def L(bus, kind, name, t0, t1, pts, off=0.0, fi=1.0, fo=1.0, lp=None, hp=None, good=None, lev=False, rate=1.0, flt=True):
    t1 = min(t1, END); x = render_layer(name, t1 - t0, off=off, good=good, lev=lev, lp=lp, hp=hp, rate=rate)
    if flt: x = flat(x)
    x = x * curve(len(x), t0, pts)[:, None]; add(bus, x, t0, fi, fo); BEDLOG.append({'jenis': kind, 'aset': name, 't0': t0, 't1': t1, 'kurva_dB': [list(p) for p in pts]})
MYST = [(0.0, 14.0), (17.6, 22.0)]; LP = 4500
def amb(name, t0, t1, pts, **kw): kw.setdefault('lp', LP); L(AMB, 'ambience', name, t0, t1, pts, **kw)
def mus(name, t0, t1, pts, **kw): L(MUS, 'musik', name, t0, t1, pts, **kw)
for n, s, l in (('mus_light', 'ElevenLabs sound-generation loop 22 s (ep3; musik berbayar tidak tersedia)', 'ElevenLabs (sintetis)'), ('mus_active', 'ElevenLabs loop 22 s (ep3)', 'ElevenLabs (sintetis)'), ('mus_mystery', 'ElevenLabs loop 22 s (ep3)', 'ElevenLabs (sintetis)'),
                ('mus_uke_interm', 'Freesound "Ukulele Intermezzo" tripjazz (via Openverse)', 'CC0 1.0'), ('mus_parallel', 'Freesound "Parallel Universe" Andrewkn (ep Iman; sfximan/credits.txt)', 'CC0 1.0'),
                ('amb_room', 'ambience kamar ep3 (sfx3/gen)', 'generatif ep3'), ('amb_crickets', 'jangkrik ep4 (sfx4/gen)', 'ep4'), ('amb_forest', 'hutan ep4', 'ep4'), ('amb_wind', 'angin ep4', 'ep4'), ('birds_tree', 'Freesound "Tree Bird Ambience" EminYILDIRIM (ep4)', 'CC0 1.0'), ('simmer', 'ep3 (sfx3/gen)', 'ep3')): lic(n, s, l)
# --- ambience: kamar malam -> kamar terang (lampu 38.6) -> portal -> teras pagi -> pisang -> dapur -> ruang gelap kerupuk -> kamar -> teras lesu -> malam/halaman -> pagi ---
amb('amb_room', 0.0, 48.0, [(0, -5), (38.5, -5), (39.3, -4), (46.9, -4), (48.6, -40)], off=1.0, fi=0.2, fo=1.0)                                       # kamar (malam lalu terang; dengung halus naik sedikit di lampu)
amb('amb_crickets', 0.0, 39.6, [(0, -17), (38.4, -17), (39.4, -60)], hp=1500, off=2.0, fi=0.2, fo=0.8)                                                   # jangkrik jauh di malam kamar, padam saat lampu
amb('amb_forest', 47.3, 100.6, [(47.3, -40), (49.1, -8), (69.8, -8), (70.8, -4), (77.8, -4), (78.8, -8), (91.0, -8), (91.7, -5), (99.2, -5), (100.5, -40)], off=3.0, fi=1.0, fo=0.2)                          # teras pagi (49.09) -> kebun pisang (91.66)
amb('amb_wind', 47.3, 100.6, [(47.3, -40), (49.1, -11), (69.8, -11), (70.8, -7), (77.8, -7), (78.8, -11), (91.0, -11), (91.7, -8), (99.2, -8), (100.5, -40)], hp=300, off=2.0, fi=1.0, fo=0.2)
amb('birds_tree', 48.8, 91.0, [(48.8, -40), (50.5, -19), (90.0, -19), (91.0, -40)], hp=800, off=1.0, fi=1.0, fo=1.0)                                       # burung tipis (bukan panggilan diskret keras)
amb('amb_room', 98.8, 125.4, [(98.8, -40), (99.9, -6), (111.0, -6), (111.9, -9), (120.0, -9), (121.0, -5), (124.5, -5), (125.4, -40)], off=6.0, fi=0.3, fo=0.8)                    # dapur lalu ruang gelap kerupuk (lebih redup)
amb('amb_room', 124.6, 128.4, [(124.6, -40), (125.4, -6), (127.6, -6), (128.4, -40)], off=11.0, fi=0.5, fo=0.6)                                           # kamar (seminggu)
amb('amb_forest', 127.6, 131.4, [(127.6, -40), (128.4, -10), (130.4, -10), (131.4, -40)], off=9.0, fi=0.4, fo=0.8)                                       # teras lesu
amb('amb_wind', 127.6, 131.4, [(127.6, -40), (128.4, -13), (130.4, -13), (131.4, -40)], hp=300, off=7.0, fi=0.4, fo=0.8)
amb('amb_room', 130.4, 153.4, [(130.4, -40), (131.4, -4), (138.0, -4), (138.4, -11), (152.5, -11), (153.4, -40)], off=2.0, fi=0.6, fo=0.8)             # kamar malam (130.68-138.15) lalu halaman (turun saat cut ke luar)
amb('amb_crickets', 130.4, 153.4, [(130.4, -40), (131.4, -14), (138.0, -14), (138.4, -7), (152.5, -7), (153.4, -40)], hp=1500, off=14.0, fi=0.6, fo=0.8)   # jangkrik halaman malam
amb('amb_wind', 138.2, 153.0, [(138.2, -40), (139.0, -12), (152.5, -12), (153.0, -40)], hp=300, off=20.0, fi=0.5, fo=0.8)
amb('amb_room', 152.5, END, [(152.5, -40), (153.2, -6), (END, -6)], off=8.0, fi=0.7, fo=0.0)                                                              # kamar pagi sampai potong keras
amb('amb_forest', 152.5, END, [(152.5, -40), (153.2, -14), (END, -14)], off=25.0, fi=0.7, fo=0.0)                                                         # pagi di luar jendela
amb('simmer', 103.0, 106.0, [(103.0, -40), (103.6, -17), (104.8, -17), (105.6, -40)], hp=200, lp=9000, fi=0.4, fo=0.6, flt=False)                                    # air mendidih sebelum gosong
amb('fire_crackle', 102.7, 111.8, [(102.7, -40), (103.2, -22), (104.7, -22), (105.2, -9), (106.2, -6), (107.6, -6), (108.5, -9), (111.0, -14), (111.8, -40)], off=1.0, lp=9000, fi=0.3, fo=0.5, flt=False)  # api mengikuti fireK
amb('sizzle', 104.9, 111.8, [(104.9, -40), (105.6, -14), (107.6, -14), (109.5, -21), (111.5, -26), (111.8, -40)], off=2.0, lp=9000, fi=0.4, fo=0.4, flt=False)      # mi gosong berdesis
# --- musik: tiap bagian dari cue peta_waktu.json (S01-S39) ---
mus('mus_uke_interm', 0.0, 31.0, [(0, -3.5), (28.55, -3.5), (29.0, -11), (30.0, -11), (31.0, -40)], off=10.0, lev=True, fi=0.02, fo=0.8, flt=True)                    # S01-S06 pembuka deadpan, menipis setelah "viral?" (28.6), tipis selama J1
mus('mus_light', 35.3, 70.8, [(35.3, -30), (36.4, -14), (37.1, -11), (43.0, -11), (43.3, -3), (66.3, -3), (66.7, -7), (69.8, -7), (70.1, -4), (70.8, -40)], off=2.0, lev=True, fi=0.5, fo=0.35)   # dorongan S08 (35.32), tipis di S09, optimis dari S10 (43.18), putus di S17 (70.55)
mus('mus_mystery', 66.7, 70.2, [(66.7, -30), (67.4, -11), (69.3, -11), (70.2, -40)], good=MYST, lev=True, off=0.0, fi=0.3, fo=0.5)                              # aksen misteri-komedi tipis 3 s (S16, 66.72)
mus('mus_light', 78.0, 88.4, [(78.0, -30), (78.9, -9), (87.6, -9), (88.4, -40)], off=9.0, lev=True, fi=0.8, fo=0.5)                                         # S19 Mawar masuk (78.36): bed kembali tipis
mus('mus_active', 87.9, 92.3, [(87.9, -30), (88.5, -4.5), (91.4, -4.5), (92.3, -40)], off=3.0, lev=True, fi=0.5, fo=0.6)                                          # "Ya udah. Tim lengkap." (87.94) mengantar ke montase produksi
mus('mus_parallel', 91.7, 95.5, [(91.7, -30), (92.1, -2), (95.30, -2), (95.42, -60)], off=100.0, lev=True, fi=0.3, fo=0.1)                                     # S22 puitis berlebihan; berhenti canggung pada "Tiga menit." (95.3); hening selama J4
mus('mus_active', 99.7, 112.2, [(99.7, -30), (100.5, -4), (104.9, -4), (105.6, -9), (110.5, -9), (111.9, -40)], off=12.0, lev=True, fi=0.5, fo=0.5)             # S24-S27 tutorial memasak ringan (99.73), turun saat gosong
mus('mus_mystery', 111.6, 120.9, [(111.6, -30), (112.4, -3), (117.28, -3), (117.31, -50), (117.65, -50), (117.70, -8), (120.2, -8), (120.73, -40)], good=MYST, lev=True, off=3.0, fi=0.4, fo=0.25)   # S28-S29 investigasi; berhenti 0.34 s sebelum "pesan" (117.32); berhenti pada "menit." (120.73)
mus('mus_light', 125.0, 131.0, [(125.0, -30), (125.9, -9), (130.0, -9), (131.0, -40)], off=12.0, lev=True, rate=0.88, fi=0.6, fo=0.8)                          # S32 montase perlahan lesu (diturunkan 0.88x)
mus('mus_parallel', 130.7, 139.2, [(130.7, -30), (131.8, -8), (135.6, -10), (135.8, -16), (137.5, -22), (139.2, -40)], off=2.0, lev=True, fi=0.8, fo=0.8)         # S33 minimal emosional, hampir hilang di S34 (135.79)
mus('mus_parallel', 148.6, MUSIC_END, [(148.6, -40), (149.4, -12), (MUSIC_END, -4)], off=60.0, lev=True, fi=0.6, fo=0.002)                                  # S38 naik perlahan (148.74); PUTUS MENDADAK di awal "berhenti." (anti-klik 2 ms)

# ------------------------------------------------------------ duck: VO (3 dB, attack 70 ms, release 0.5 s) + jeda A (-14 dB: audio klip jadi latar depan) ------------------------------------------------------------
def vo_duck(depth_db=DUCK_DB, bridge=0.15, att=0.07, rel=DUCK_REL):
    h = int(0.01 * SR); n = len(VO) // h; r = frames_db(VO, h)[:n]; act = (r > VO_REF - 24.0).astype(float); k = int(bridge / 0.01); act = np.convolve(act, np.ones(2 * k + 1), 'same') > 0
    tgt = np.where(act, 10 ** (-depth_db / 20), 1.0); g = np.empty(n); cur = 1.0; a_c, r_c = np.exp(-0.01 / att), np.exp(-0.01 / rel)
    for i in range(n):
        c = a_c if tgt[i] < cur else r_c; cur = c * cur + (1 - c) * tgt[i]; g[i] = cur
    return np.interp(np.arange(NS) / SR, (np.arange(n) + 0.5) * 0.01, g)
def a_duck():
    pts = [(0, 0)]
    for a0, ln in A_WIN: pts += [(a0 - 0.2, 0), (a0 + 0.05, -A_DUCK), (a0 + ln + 0.1, -A_DUCK), (a0 + ln + 0.8, 0)]
    pts.append((END, 0)); return 10 ** (np.interp(np.arange(NS) / SR, [p[0] for p in pts], [p[1] for p in pts]) / 20)
DG = vo_duck() * a_duck()

def build_and_master():
    vo2 = np.stack([VO, VO], 1).astype(np.float64); md, ad = MUS * DG[:, None], AMB * DG[:, None]
    act = VO_ACT_SAMPLES; bed_act = rms_db((md + ad)[act]); sc = VO_ACT_RMS - BED_BELOW - bed_act; k = 10 ** (sc / 20); md *= k; ad *= k; MUSn, AMBn = MUS * k, AMB * k
    print(f'VO aktif {VO_ACT_RMS:.1f} dBFS rms; bed berduck saat VO bicara {bed_act + sc:.1f} -> bed digeser {sc:+.1f} dB (VO - bed = {BED_BELOW} dB)')
    pre = vo2 + md + ad + SFX + CLIPS; wr(f'{WORK}/ep1_pre.wav', pre)
    m_i = lufs_arr(pre); gg = TARGET_LUFS - m_i; print('pre', round(m_i, 2), 'LUFS -> gain', round(gg, 2), 'dB'); res = None
    for lim in (0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4):                                 # gain tetap + limiter puncak; langit-langit diturunkan sampai true peak <= -3 dBTP (WAV) dan hasil AAC <= -2 dBTP
        for it in range(6):
            run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/ep1_pre.wav', '-af', f'volume={gg:.3f}dB,alimiter=limit={lim}:attack=3:release=40:level=0', '-t', f'{END:.4f}', '-c:a', 'pcm_f32le', f'{WORK}/ep1_master.wav'])
            res = ebu(f'{WORK}/ep1_master.wav')
            if abs(TARGET_LUFS - res['I']) < 0.05: break
            gg += TARGET_LUFS - res['I']
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/ep1_master.wav', '-t', f'{END:.4f}', '-c:a', 'aac', '-b:a', '192k', f'{WORK}/_enc.m4a']); enc = ebu(f'{WORK}/_enc.m4a')
        print(f'limiter {lim}: master {res["I"]:.2f} LUFS / LRA {res["LRA"]:.1f} / {res["TP"]:.2f} dBTP | AAC {enc["I"]:.2f} LUFS / {enc["TP"]:.2f} dBTP')
        if res['TP'] <= TP_PRE and enc['TP'] <= TP_AAC: break
    return dict(vo2=vo2, md=md, ad=ad, pre=pre, gg=gg, master=res, aac=enc, lim=lim, bed_shift=sc, bed_act_dB=bed_act + sc)
R = build_and_master()
OUT_WAV = ROOT + '/terkenal/audio/ep1_mix.wav'; OUT_M4A = ROOT + '/terkenal/audio/ep1_mix.m4a'
run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/ep1_master.wav', '-t', f'{END:.4f}', '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s24le', OUT_WAV])
run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/ep1_master.wav', '-t', f'{END:.4f}', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT_M4A])      # dari master float32 (dari WAV 24-bit encoder AAC mengukur +1.7 dB lebih tinggi pada true peak: diukur 6 Des)
# stem (gain master sama) untuk pengukuran
import soundfile as sf
g_lin = 10 ** (R['gg'] / 20)
for nm, a in (('vo', R['vo2']), ('music', R['md']), ('ambience', R['ad']), ('sfx', SFX), ('klip', CLIPS)): sf.write(f'{WORK}/stems_{nm}.flac', np.clip(a * g_lin, -1, 1), SR, subtype='PCM_16')
json.dump(dict(params=dict(k=KLEV, bed_below=BED_BELOW, duck=DUCK_DB, a_duck=A_DUCK, music_end=MUSIC_END, vo_ref_dBFS=VO_REF, vo_act_rms=VO_ACT_RMS, gain_master=R['gg'], limiter=R['lim']), master=R['master'], aac=R['aac'], jeda_A=A_WIN, jeda_J=J_WIN, steps={'kamar1': STEPS[0], 'kamar2': STEPS[1], 'mawar': STEPS[2], 'ucup': STEPS[3]},
               sfx=sorted(LOG, key=lambda e: e['t']), klip=CLIP_LOG, bed=BEDLOG, vo_gain_range=[float(GCURVE.min()), float(GCURVE.max())]), open(ROOT + '/terkenal/audio/ep1_mix_cues.json', 'w'), ensure_ascii=False, indent=1)
print('SFX', len(LOG), '| bed', len(BEDLOG), '->', OUT_WAV, OUT_M4A)
