#!/usr/bin/env python3
# python3 -I tools/ep4/camstats.py /tmp/.../camtrack.json   -> shot statistics from the camera path (same definitions as the analyst's recipe: static = zoom < 2.5 % and pan/tilt < 3 % per shot)
import json, math, sys, statistics as st
d = json.load(open(sys.argv[1])); shots = d['shots']
# full-frame WhatsApp windows are 2D inserts: they take over the time of the 3D shot underneath
wa = d['win']
ev = []
for s in shots:
    a, b = s['t0'], s['t1']
    cuts = [a] + [x for w in wa for x in w if a < x < b] + [b]
    for i in range(len(cuts) - 1):
        t0, t1 = cuts[i], cuts[i + 1]; mid = (t0 + t1) / 2
        inwa = any(w[0] <= mid < w[1] for w in wa)
        ev.append((t0, t1, s, inwa))
def feat(s, t0, t1):
    tr = [p for p in s['tr'] if t0 - 0.01 <= p['t'] <= t1 + 0.01] or s['tr']
    a, b = tr[0], tr[-1]
    sc = lambda p: 1 / (p['d'] * math.tan(math.radians(p['fov']) / 2))
    zoom = sc(b) / sc(a)
    def dirv(p): return p['dir']
    da, db = dirv(a), dirv(b)
    # pan: angle between view directions (camera rotation), as % of horizontal fov
    dot = max(-1, min(1, sum(x * y for x, y in zip(da, db)))); ang = math.degrees(math.acos(dot))
    hfov = 2 * math.degrees(math.atan(math.tan(math.radians(b['fov']) / 2) * 0.5625))
    # camera translation perpendicular to the view axis, as % of the frame width at the subject
    dd = [b['pos'][i] - a['pos'][i] for i in range(3)]; along = sum(x * y for x, y in zip(dd, da)); perp = math.sqrt(max(0, sum(x * x for x in dd) - along * along))
    w = 2 * b['d'] * math.tan(math.radians(b['fov']) / 2) * 0.5625
    pan = ang / hfov * 100; truck = perp / w * 100
    hf = 2 * b['d'] * math.tan(math.radians(b['fov']) / 2)
    return zoom, pan, hf, truck
rows = []
for t0, t1, s, inwa in ev:
    z, p, hf, tk = feat(s, t0, t1)
    kind = 'ins' if (inwa or s['kind'] == 'ins') else ('cu' if s['kind'] == 'cu' else ('med' if hf < 3.2 else 'wide'))
    static = abs(math.log(z)) < 0.025 and p < 3 and tk < 4
    rows.append(dict(t0=t0, t1=t1, dur=t1 - t0, zoom=z, pan=p, truck=tk, hf=hf, kind=kind, static=static, id=s['id']))
T = sum(r['dur'] for r in rows)
print('shots', len(rows), 'total', round(T, 1), 's; shots/min', round(len(rows) / T * 60, 1))
ds = sorted(r['dur'] for r in rows); q = lambda p: ds[int(p * (len(ds) - 1))]
print('shot median %.2f s (p10 %.2f, p90 %.2f)' % (st.median(ds), q(0.1), q(0.9)))
for k in ('cu', 'med', 'wide', 'ins'): print(k, '%.0f %% of time' % (100 * sum(r['dur'] for r in rows if r['kind'] == k) / T), sum(1 for r in rows if r['kind'] == k), 'shots')
print('static %.0f %% of time' % (100 * sum(r['dur'] for r in rows if r['static']) / T))
print('pan >= 4 %% per shot: %.0f %% of time' % (100 * sum(r['dur'] for r in rows if r['pan'] >= 4) / T))
pz = [r for r in rows if r['dur'] > 1.5 and r['zoom'] > 1.025]; print('truck/track >= 8 %% per shot: %.0f %% of time' % (100 * sum(r['dur'] for r in rows if r['truck'] >= 8) / T))
print('push-in shots', len(pz), 'median total %.3f' % st.median([r['zoom'] for r in pz]), 'median rate %.1f %%/s' % st.median([(math.log(r['zoom']) / r['dur']) * 100 for r in pz]))
json.dump(rows, open(sys.argv[1].replace('.json', '_rows.json'), 'w'))
