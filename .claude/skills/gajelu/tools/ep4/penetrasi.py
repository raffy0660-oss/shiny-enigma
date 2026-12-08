#!/usr/bin/env python3
# python3 -I tools/ep4/penetrasi.py out.json -> frame bermasalah (kedalaman > 1 cm), kedalaman maks (cm) tangan-badan sendiri / tangan-karakter lain / akar-akar
import json, sys
R = json.load(open(sys.argv[1])); frames = sorted({r['t'] for r in R if r['P'] == 'frame'}); N = len(frames)
def stat(f):
    v = [f(r) for r in R if r['P'] != 'frame']; v = [x for x in v if x > 0]; return v
own = [r for r in R if r['P'] in ('L_', 'R_') and r['own'] > 0.01]; oth = [r for r in R if r['P'] in ('L_', 'R_') and r['oth'] > 0.01]; rt = [r for r in R if r['P'] == 'root' and r['oth'] > 0.01]
bad = {r['t'] for r in own + oth + rt}
mx = lambda a, k: max([r[k] for r in a], default=0) * 100
print('frames %d | bermasalah %d (%.1f%%)' % (N, len(bad), 100 * len(bad) / max(1, N)))
print('tangan-badan sendiri : %d frame, maks %.1f cm' % (len({r['t'] for r in own}), mx(own, 'own')))
print('tangan-karakter lain : %d frame, maks %.1f cm' % (len({r['t'] for r in oth}), mx(oth, 'oth')))
print('akar-akar tumpang    : %d frame, maks %.1f cm' % (len({r['t'] for r in rt}), mx(rt, 'oth')))
for r in sorted(own + oth + rt, key=lambda r: -max(r['own'], r['oth']))[:6]: print('worst', r['id'], r['t'], r['n'], r['P'], 'own %.1f oth %.1f (%s)' % (r['own'] * 100, r['oth'] * 100, r['who']))
