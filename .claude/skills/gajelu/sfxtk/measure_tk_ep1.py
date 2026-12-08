#!/usr/bin/env python3
# Ukuran audio Ep1 "Dua Penonton": python3 sfxtk/measure_tk_ep1.py  -> cetak ringkasan + terkenal/audio/ep1_mix_measure.json + out/terkenal_work/ep1_overview.png
import json, re, subprocess, sys, os
import numpy as np, soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = ROOT + '/out/terkenal_work'; SR = 48000
def db(x): return 20 * np.log10(max(float(x), 1e-9))
def rms(a): return db(np.sqrt((np.asarray(a, np.float64) ** 2).mean() + 1e-14))
def ebu(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    return dict(I=float(t.split('I:')[1].split()[0]), LRA=float(t.split('LRA:')[1].split()[0]), LRA_low=float(t.split('LRA low:')[1].split()[0]), LRA_high=float(t.split('LRA high:')[1].split()[0]), TP=float(t.split('Peak:')[1].split()[0]))
def series(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    out = []
    for m in re.finditer(r't:\s*([\d.]+)\s+TARGET:\S+ LUFS\s+M:\s*(-?[\d.]+|-inf)\s+S:\s*(-?[\d.]+|-inf)', r): out.append((float(m.group(1)), float(m.group(2)) if m.group(2) != '-inf' else -99, float(m.group(3)) if m.group(3) != '-inf' else -99))
    return out
M, sr = sf.read(ROOT + '/terkenal/audio/ep1_mix.wav'); assert sr == SR
st = {n: sf.read(f'{W}/stems_{n}.flac')[0] for n in ('vo', 'music', 'ambience', 'sfx', 'klip')}
pm = json.load(open(ROOT + '/terkenal/audio/peta_waktu.json')); NS = len(M); out = {}
out['durasi_s'] = NS / SR; out['sampel'] = NS; out['durasi_target'] = 155.938
out['wav'] = ebu(ROOT + '/terkenal/audio/ep1_mix.wav'); out['m4a'] = ebu(ROOT + '/terkenal/audio/ep1_mix.m4a')
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,sample_rate,channels,bit_rate', '-of', 'json', ROOT + '/terkenal/audio/ep1_mix.m4a'], capture_output=True, text=True).stdout); out['m4a_ffprobe'] = pr
S = series(ROOT + '/terkenal/audio/ep1_mix.wav'); sv = np.array([s[2] for s in S if s[2] > -70 and s[0] > 3]); out['LUFS_3s_p5_p50_p95'] = [round(float(np.percentile(sv, q)), 1) for q in (5, 50, 95)]; out['LUFS_3s_min_max'] = [round(float(sv.min()), 1), round(float(sv.max()), 1)]
# --- VO sendiri: LRA / LUFS di stem ---
sf.write(f'{W}/_vo_only.wav', st['vo'], SR, subtype='FLOAT'); out['vo_stem'] = ebu(f'{W}/_vo_only.wav')
# --- VO aktif vs bed per jendela 10 s ---
vo = st['vo'][:, 0]; bed = st['music'] + st['ambience']; h = 480; n = len(vo) // h; r = 20 * np.log10(np.sqrt((vo[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9); act = r > np.percentile(r, 90) - 24
act_s = np.repeat(act, h); act_s = np.pad(act_s, (0, NS - len(act_s)))[:NS]
win = []
for a in range(0, NS - 10 * SR + 1, 10 * SR):
    m = act_s[a:a + 10 * SR]
    if m.sum() > 2 * SR: win.append((a / SR, round(rms(vo[a:a + 10 * SR][m]) - rms(bed[a:a + 10 * SR][m]), 1), round(rms(st['music'][a:a + 10 * SR][m]), 1), round(rms(st['ambience'][a:a + 10 * SR][m]), 1)))
out['VO_minus_bed_per_10s'] = [[w[0], w[1]] for w in win]; out['VO_minus_bed_median'] = float(np.median([w[1] for w in win])); out['VO_minus_bed_min_max'] = [min(w[1] for w in win), max(w[1] for w in win)]
out['VO_minus_bed_integrated_active'] = round(rms(vo[act_s]) - rms(bed[act_s]), 1); out['VO_minus_music_active'] = round(rms(vo[act_s]) - rms(st['music'][act_s]), 1); out['VO_minus_ambience_active'] = round(rms(vo[act_s]) - rms(st['ambience'][act_s]), 1)
# --- ayunan bed (std level per 10 s dan per 1 s) ---
b10 = [rms(bed[a:a + 10 * SR]) for a in range(0, NS - 10 * SR + 1, 10 * SR)]; b1 = [rms(bed[a:a + SR]) for a in range(0, NS - SR + 1, SR)]
out['bed_std_10s_dB'] = round(float(np.std(b10)), 2); out['bed_std_1s_dB'] = round(float(np.std([x for x in b1 if x > -80])), 2)
b1a = np.array(b1); jump = np.abs(np.diff(b1a)); out['bed_loncatan_ge12dB_per_1s'] = int((jump >= 12).sum()); out['bed_loncatan_ge8dB_per_1s'] = [(i + 1, round(float(jump[i]), 1)) for i in np.where(jump >= 8)[0]]
# --- jeda A: klip vs VO aktif; bed turun; jeda J: level master (tidak boleh hening digital) ---
A = []; J = []
for j in pm['jeda']:
    t0 = j['pos'] + sum(k['len'] for k in pm['jeda'] if k['pos'] < j['pos']); t1 = t0 + j['len']; a, b = int(t0 * SR), int(t1 * SR)
    e = dict(id=j['id'], t0=round(t0, 3), t1=round(t1, 3), master=round(rms(M[a:b]), 1), vo=round(rms(st['vo'][a:b]), 1), klip=round(rms(st['klip'][a:b]), 1), bed=round(rms(bed[a:b]), 1), sfx=round(rms(st['sfx'][a:b]), 1), master_min_100ms=round(min(rms(M[x:x + 4800]) for x in range(a, b - 4800, 2400)), 1))
    (A if j['tipe'] == 'A' else J).append(e)
out['jeda_A'] = A; out['jeda_J'] = J; out['VO_aktif_rms_dBFS'] = round(rms(vo[act_s]), 1)
# --- hening di tengah: jendela 50 ms master < -55 dBFS ---
w = 2400; e = np.array([rms(M[a:a + w]) for a in range(0, NS - w, w)]); low = np.where(e < -55)[0]; runs = []
for i in low:
    if runs and i - runs[-1][1] <= 1: runs[-1][1] = i
    else: runs.append([i, i])
out['hening_<-55dBFS_>=100ms'] = [(round(a * w / SR, 2), round((b - a + 1) * w / SR, 2)) for a, b in runs if (b - a + 1) * w / SR >= 0.1]
out['master_rms_min_100ms'] = round(float(min(rms(M[a:a + 4800]) for a in range(SR, NS - SR, 2400))), 1)
# --- akhir: musik putus, mix berhenti keras ---
mu = st['music'].mean(1); nz = np.where(np.abs(mu) > 1e-5)[0]; out['musik_terakhir_s'] = round(float(nz[-1] / SR), 3); tail = M[-int(0.05 * SR):]
out['akhir'] = dict(rms_50ms_terakhir=round(rms(tail), 1), sampel_terakhir=[float(M[-1, 0]), float(M[-1, 1])], rms_sebelum_musik_putus=round(rms(M[int(155.0 * SR):int(155.55 * SR)]), 1), rms_sesudah_musik_putus=round(rms(M[int(155.56 * SR):]), 1), vo_terakhir_s=round(float(np.where(np.abs(vo) > 1e-4)[0][-1] / SR), 3), ambience_masih_ada=round(rms(st['ambience'][-int(0.1 * SR):]), 1))
# --- VO utuh: korelasi silang VO di timeline vs VO mentah (mp3) pada beberapa detik; lag harus 0 ---
import glob
r_ = subprocess.run(['ffmpeg', '-v', 'error', '-i', glob.glob(ROOT + '/terkenal/bahan/3be2a9ac-*.mp3')[0], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; raw = np.frombuffer(r_, np.float32).astype(np.float64)
tv = lambda t: t + sum(k['len'] for k in pm['jeda'] if k['pos'] <= t); chk = []
for t0 in (1.0, 5.0, 9.0, 15.0, 30.0, 70.0, 100.0, 125.0, 138.0, 139.5):
    a_ = int(t0 * SR); n_ = int(1.2 * SR); x = raw[a_:a_ + n_]; b_ = int(tv(t0) * SR); best = (0, -1)
    for lag in range(-2400, 2401, 24):
        y = vo[b_ + lag:b_ + lag + n_]
        if len(y) == n_ and x.std() > 1e-6 and y.std() > 1e-8: c = float(np.corrcoef(x, y)[0, 1]); best = max(best, (c, lag / SR))
    chk.append((t0, round(tv(t0), 3), round(best[0], 3), round(best[1] * 1000, 1)))
out['korelasi_VO(t_vo,t_video,corr,lag_ms)'] = chk
# --- sinkron SFX: puncak envelope di stem sfx dalam [t-0.05, t+0.2] vs t cue (hanya transien) ---
cj = json.load(open(ROOT + '/terkenal/audio/ep1_mix_cues.json')); sfxm = np.abs(st['sfx']).mean(1); sync = []
for e_ in cj['sfx']:
    if any(k in e_['cue'] for k in ('KLIK', 'BYUR', 'ketuk', 'tersangkut', 'menabrak', 'ember')) and e_['file'] != 'phone_vib':
        a = int((e_['t'] - 0.05) * SR); b = int((e_['t'] + 0.25) * SR); sync.append((e_['t'], e_['file'], round(float((np.argmax(sfxm[a:b]) / SR) - 0.05), 3)))
out['sync_sfx(t,file,puncak-t_s)'] = sync
# --- level tiap cue SFX: 50 ms terkeras di stem sfx pada [t-0.1, t+0.5] vs VO (rms 100 ms di jendela itu) dan bed ---
def h50(x):
    m = np.abs(x).mean(1) if x.ndim == 2 else np.abs(x); w = 2400
    if len(m) < w: return db(np.sqrt((m ** 2).mean() + 1e-12))
    c = np.cumsum(np.concatenate([[0], m.astype(np.float64) ** 2])); return db(np.sqrt(((c[w:] - c[:-w]) / w).max()))
lv = []
for e_ in cj['sfx']:
    if e_['file'] in ('phone_vib',): continue
    a = max(0, int((e_['t'] - 0.1) * SR)); b = min(NS, int((e_['t'] + 0.5) * SR)); sx = st['sfx'][a:b].mean(1); hs = h50(sx); vv = rms(vo[a:b]); bb = rms(bed[a:b]); e_['sfx_dBFS'] = round(hs, 1); e_['vo_rms_window'] = round(vv, 1); e_['bed_rms_window'] = round(bb, 1); e_['sfx_minus_bed'] = round(hs - bb, 1); e_['sfx_minus_voActive'] = round(hs - out['VO_aktif_rms_dBFS'], 1)
    lv.append(e_)
out['sfx_vs_bed_min_median_max'] = [round(min(e['sfx_minus_bed'] for e in lv), 1), round(float(np.median([e['sfx_minus_bed'] for e in lv])), 1), round(max(e['sfx_minus_bed'] for e in lv), 1)]
out['sfx_vs_VOaktif_min_median_max'] = [round(min(e['sfx_minus_voActive'] for e in lv), 1), round(float(np.median([e['sfx_minus_voActive'] for e in lv])), 1), round(max(e['sfx_minus_voActive'] for e in lv), 1)]
out['sfx_di_bawah_bed+3dB'] = [(e['t'], e['file'], e['sfx_minus_bed']) for e in lv if e['sfx_minus_bed'] < 3]; out['sfx_lebih_keras_dari_VOaktif-4dB'] = [(e['t'], e['file'], e['sfx_minus_voActive']) for e in lv if e['sfx_minus_voActive'] > -4]
json.dump(cj, open(ROOT + '/terkenal/audio/ep1_mix_cues.json', 'w'), ensure_ascii=False, indent=1, default=float)
print('sfx - bed (min/med/max):', out['sfx_vs_bed_min_median_max'], '| sfx - VO aktif:', out['sfx_vs_VOaktif_min_median_max']); print('sfx < bed+3 dB:', out['sfx_di_bawah_bed+3dB']); print('sfx > VO aktif-4 dB:', out['sfx_lebih_keras_dari_VOaktif-4dB'])
# --- puncak per stem ---
out['peak_dBFS'] = {k: round(db(np.abs(v).max()), 1) for k, v in st.items()}; out['peak_master_dBFS'] = round(db(np.abs(M).max()), 1)
json.dump(out, open(ROOT + '/terkenal/audio/ep1_mix_measure.json', 'w'), indent=1, ensure_ascii=False, default=float)
# --- ringkasan ---
for k in ('durasi_s', 'sampel', 'wav', 'm4a', 'vo_stem', 'LUFS_3s_p5_p50_p95', 'LUFS_3s_min_max', 'VO_aktif_rms_dBFS', 'VO_minus_bed_integrated_active', 'VO_minus_bed_median', 'VO_minus_bed_min_max', 'VO_minus_music_active', 'VO_minus_ambience_active', 'bed_std_10s_dB', 'bed_std_1s_dB', 'bed_loncatan_ge12dB_per_1s', 'bed_loncatan_ge8dB_per_1s', 'hening_<-55dBFS_>=100ms', 'master_rms_min_100ms', 'musik_terakhir_s', 'akhir', 'peak_dBFS', 'peak_master_dBFS'): print(k, ':', out[k])
print('m4a ffprobe:', pr['format']['duration'], pr['streams'][0])
print('jeda A:'); [print(' ', e) for e in A]; print('jeda J:'); [print(' ', e) for e in J]
print('VO-bed per 10 s:', out['VO_minus_bed_per_10s']); print('korelasi VO:', chk); print('sync sfx:', sync)
# --- gambar ringkas (dilihat): LUFS 3 s, bed per 1 s, VO per 1 s, cue ---
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig, ax = plt.subplots(3, 1, figsize=(16, 9), sharex=True); t = np.arange(NS // SR) + 0.5
ax[0].plot([s[0] for s in S], [s[2] for s in S], lw=1); ax[0].axhline(-14, c='g', lw=.5); ax[0].set_ylabel('LUFS 3 s'); ax[0].set_ylim(-35, -8)
for nm, c in (('vo', 'k'), ('music', 'b'), ('ambience', 'g'), ('sfx', 'r'), ('klip', 'm')): ax[1].plot(t, [rms(st[nm][i * SR:(i + 1) * SR]) for i in range(NS // SR)], c=c, lw=.8, label=nm)
ax[1].legend(ncol=5); ax[1].set_ylabel('rms 1 s (dBFS)'); ax[1].set_ylim(-80, -10)
ax[2].plot(np.arange(NS) / SR, np.abs(M).max(1), lw=.2, c='k'); ax[2].set_ylabel('master |x|')
for j in pm['jeda']:
    t0 = j['pos'] + sum(k['len'] for k in pm['jeda'] if k['pos'] < j['pos'])
    for a_ in ax: a_.axvspan(t0, t0 + j['len'], color='y' if j['tipe'] == 'A' else 'c', alpha=.25)
for e_ in cj['sfx']: ax[2].axvline(e_['t'], c='r', lw=.3)
plt.tight_layout(); plt.savefig(W + '/ep1_overview.png', dpi=70)
