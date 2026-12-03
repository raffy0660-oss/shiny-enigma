#!/usr/bin/env python3
# python3 -I tools/ep4/footqa.py footqa.json  -> per character: penetration (cm), floating (cm), planted-foot slide (cm/s) and jumps; target: penetration < 1.5 cm, floating < 2 cm, slide < 3 cm/s
import json, sys, statistics as st
rows = [r for r in json.load(open(sys.argv[1])) if not r['air'] and not r['sit']]
names = {'sat': 'Satria', 'ucup': 'Ucup', 'rey': 'Reyhan', 'adit': 'Adit', 'budi': 'Budi', 'mawar': 'Mawar'}
def p(v, q): v = sorted(v); return v[int(q * (len(v) - 1))] if v else 0
print('%-8s %6s | pen p95 / max (cm) | float p95 / max (cm) | slide walking p95 / max (cm/s) | frames bad' % ('char', 'n'))
tot = 0
for k, nm in names.items():
    R = [r for r in rows if r['n'] == k]
    if not R: continue
    pen = [max(0, -r['low']) * 100 for r in R]; fl = [max(0, r['low']) * 100 for r in R]
    wk = [r['sl'] * 100 for r in R if r['sp'] > 0.3]
    bad = sum(1 for r in R if -r['low'] * 100 > 1.5 or r['low'] * 100 > 2 or (r['sp'] > 0.3 and r['sl'] * 100 > 3))
    tot += bad
    print('%-8s %6d | %5.1f / %5.1f | %5.1f / %5.1f | %6.1f / %6.1f | %d (%.0f%%)' % (nm, len(R), p(pen, .95), max(pen), p(fl, .95), max(fl), p(wk, .95), max(wk) if wk else 0, bad, 100 * bad / len(R)))
print('total bad frames', tot)
# worst moments
w = sorted(rows, key=lambda r: -(max(0, -r['low']) * 100 + max(0, r['low']) * 100 + (r['sl'] * 100 if r['sp'] > 0.3 else 0)))[:8]
for r in w: print('worst', r['id'], r['t'], r['n'], 'low %.1f cm slide %.1f cm/s speed %.2f m/s' % (r['low'] * 100, r['sl'] * 100, r['sp']))
