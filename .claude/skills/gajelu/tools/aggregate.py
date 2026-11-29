# Aggregate camera stats over all analysed videos (Kacaurus vs English), with transcript alignment.
#   python3 -I aggregate.py <ana_dir> <stt_dir>
import sys, os, json, glob, math
import numpy as np
ana_dir, stt_dir = sys.argv[1:3]
FPS = 60
def grp(n): return 'K' if n.startswith('AhaTik') else 'E'
G = {'K': [], 'E': []}
for f in sorted(glob.glob(os.path.join(ana_dir, '*.json'))):
    A = json.load(open(f)); n = A['name']; st = os.path.join(stt_dir, n + '.json')
    S = json.load(open(st)) if os.path.exists(st) else {'words': []}
    W = [w for w in S.get('words', []) if w.get('type') == 'word']
    PF = A['per_frame']
    tx = np.array([p['tx'] for p in PF]); ty = np.array([p['ty'] for p in PF]); ls = np.log(np.maximum(1e-6, [p['sc'] for p in PF])); ro = np.array([p['rot'] for p in PF])
    k = 15; ker = np.ones(k) / k
    sm = lambda x: np.convolve(np.pad(x, (k // 2, k // 2), mode='edge'), ker, mode='valid')
    txs, tys, zs = sm(tx) * FPS, sm(ty) * FPS, sm(ls) * FPS      # per second
    # drop frames inside transitions/cuts from the "camera state" census
    bad = np.zeros(len(PF), bool)
    for tr in A.get('transitions', []):
        a = int(tr['t'] * FPS) - 3; b = int((tr['t'] + tr['dur']) * FPS) + 3; bad[max(0, a):b] = True
    for s in A['shots'][1:]:
        a = int(s['t0'] * FPS); bad[max(0, a - 3):a + 3] = True
    ok = ~bad
    pan = np.abs(txs) > 0.04; tilt = np.abs(tys) > 0.04; pin = zs > 0.025; pout = zs < -0.025
    moving = pan | tilt | pin | pout
    sentence_end = [w['end'] for i, w in enumerate(W) if w['text'].strip()[-1:] in '.!?,' ]
    starts = [w['start'] for w in W]
    cuts = [s['t0'] for s in A['shots'][1:]] + [tr['t'] for tr in A.get('transitions', [])]
    near_end = np.mean([any(abs(c - e) < 0.35 for e in sentence_end) for c in cuts]) if cuts and sentence_end else float('nan')
    near_word = np.mean([any(abs(c - s0) < 0.2 for s0 in starts) for c in cuts]) if cuts and starts else float('nan')
    shots = [s for s in A['shots'] if s['dur'] >= 0.25]
    G[grp(n)].append({'name': n, 'dur': A['dur'], 'nshots': len(shots), 'nshot_per_min': len(shots) / A['dur'] * 60, 'trans_per_min': len(A.get('transitions', [])) / A['dur'] * 60,
        'trans_types': [t['type'] for t in A.get('transitions', [])], 'shot_len': [s['dur'] for s in shots],
        'still': float(np.mean(~moving[ok])), 'pan': float(np.mean(pan[ok])), 'tilt': float(np.mean(tilt[ok])), 'push_in': float(np.mean(pin[ok])), 'pull_out': float(np.mean(pout[ok])),
        'push_rate_med': float(np.median(zs[ok & pin]) * 100) if (ok & pin).any() else 0, 'pull_rate_med': float(np.median(zs[ok & pout]) * 100) if (ok & pout).any() else 0,
        'pan_speed_med': float(np.median(np.abs(txs[ok & pan]))) if (ok & pan).any() else 0, 'roll_frac': float(np.mean(np.abs(sm(ro) * FPS)[ok] > 2)),
        'ease': [s['ease'] for s in shots if s['dur'] > 1.5], 'cut_on_sentence_end': near_end, 'cut_on_word_start': near_word,
        'words_per_s': len(W) / max(1, A['dur'])})
def summ(L, name):
    if not L: return
    sl = np.concatenate([x['shot_len'] for x in L])
    print(f'\n=== {name}: {len(L)} video, durasi rata {np.mean([x["dur"] for x in L]):.0f}s, kata/detik {np.mean([x["words_per_s"] for x in L]):.2f}')
    print(f'shot (tanpa transisi): median {np.median(sl):.2f}s  p25 {np.percentile(sl,25):.2f}  p75 {np.percentile(sl,75):.2f}  p90 {np.percentile(sl,90):.2f}  | shot/menit {np.mean([x["nshot_per_min"] for x in L]):.1f}  transisi/menit {np.mean([x["trans_per_min"] for x in L]):.1f}')
    tt = {}
    for x in L:
        for t in x['trans_types']: tt[t] = tt.get(t, 0) + 1
    print('jenis transisi:', dict(sorted(tt.items(), key=lambda a: -a[1])))
    for kk in ['still', 'pan', 'tilt', 'push_in', 'pull_out', 'roll_frac']:
        v = [x[kk] for x in L]; print(f'  {kk:9s} waktu: {np.mean(v)*100:5.1f}%  (min {np.min(v)*100:.0f}% max {np.max(v)*100:.0f}%)')
    print(f'  laju push-in median {np.mean([x["push_rate_med"] for x in L]):.1f}%/s   pull-out {np.mean([x["pull_rate_med"] for x in L]):.1f}%/s   kecepatan pan median {np.mean([x["pan_speed_med"] for x in L]):.3f} lebar-frame/s')
    E = [e for x in L for e in x['ease']]
    if E:
        inout = np.mean([(e['start'] < e['mid'] * 0.8) and (e['end'] < e['mid'] * 0.8) for e in E]); acc = np.mean([e['start'] < e['end'] * 0.7 for e in E]); dec = np.mean([e['end'] < e['start'] * 0.7 for e in E])
        print(f'  easing shot >1.5s: ease-in-out {inout*100:.0f}%  makin cepat {acc*100:.0f}%  makin pelan {dec*100:.0f}%')
    print(f'  potongan dekat akhir kalimat/koma (<0.35s): {np.nanmean([x["cut_on_sentence_end"] for x in L])*100:.0f}%   dekat awal kata (<0.2s): {np.nanmean([x["cut_on_word_start"] for x in L])*100:.0f}%')
summ(G['K'], 'KACAURUS (Indonesia)'); summ(G['E'], 'VIDEO INGGRIS')
json.dump(G, open(os.path.join(ana_dir, '_aggregate.json'), 'w'))
