#!/usr/bin/env python3
# Footfall times of the Mawar 'walk' clip (web/motions/mawar_motions.glb), computed by forward kinematics on the skeleton
# (foot joint height, Hip bob included). Writes sfx3/walk_contacts.json = {clip_duration, contacts:[{foot, t}]} (clip seconds, looped).
# mix_ep3.py maps scene time -> clip time with the same formula the scene code uses (clipPose(C,'walk',(t - t0)*rate + off)).
import json, struct, numpy as np, os
GLB = '/root/gajelu/web/motions/mawar_motions.glb'; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'walk_contacts.json')
f = open(GLB, 'rb').read(); jl, _ = struct.unpack('<II', f[12:20]); J = json.loads(f[20:20 + jl]); BIN = f[20 + jl + 8:]
def acc(i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    dt = {5126: np.float32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]
    return np.frombuffer(BIN, dtype=dt, count=a['count'] * n, offset=bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], n)
nodes = J['nodes']; names = [n.get('name') for n in nodes]; parent = {}
for i, n in enumerate(nodes):
    for c in n.get('children', []): parent[c] = i
walk = [a for a in J['animations'] if a.get('name') == 'walk'][0]; chan = {}; dur = 0
for c in walk['channels']:
    s = walk['samplers'][c['sampler']]; tin = acc(s['input'])[:, 0]; chan[(c['target']['node'], c['target']['path'])] = (tin, acc(s['output'])); dur = max(dur, float(tin.max()))
def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return np.array([w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2, w1*z2+x1*y2-y1*x2+z1*w2, w1*w2-x1*x2-y1*y2-z1*z2])
def qrot(q, v): return qmul(qmul(q, np.array([*v, 0.0])), np.array([-q[0], -q[1], -q[2], q[3]]))[:3]
def slerp(a, b, u):
    d = np.dot(a, b)
    if d < 0: b = -b; d = -d
    if d > 0.9995: r = a + (b - a) * u; return r / np.linalg.norm(r)
    th = np.arccos(d); return (np.sin((1-u)*th)*a + np.sin(u*th)*b) / np.sin(th)
def smp(key, t, kind):
    tin, v = chan[key]; i = max(0, min(int(np.searchsorted(tin, t, side='right')) - 1, len(tin) - 2)); u = min(max((t - tin[i]) / (tin[i+1] - tin[i]), 0), 1)
    return slerp(v[i], v[i+1], u) if kind == 'q' else v[i] * (1 - u) + v[i+1] * u
def world(node, t, cache):
    if node in cache: return cache[node]
    n = nodes[node]; tr = np.array(n.get('translation', [0, 0, 0]), float); q = np.array(n.get('rotation', [0, 0, 0, 1]), float)
    if (node, 'translation') in chan: tr = smp((node, 'translation'), t, 't')
    if (node, 'rotation') in chan: q = smp((node, 'rotation'), t, 'q')
    if node in parent: pq, pp = world(parent[node], t, cache); r = (qmul(pq, q), pp + qrot(pq, tr))
    else: r = (q, tr)
    cache[node] = r; return r
def main():
    ts = np.arange(0, dur, 1 / 240); res = []
    for foot in ('L_Foot', 'R_Foot'):
        y = np.array([world(names.index(foot), t, {})[1][1] for t in ts]); lo, hi = y.min(), y.max(); thr = lo + 0.12 * (hi - lo); n = len(y)
        for i in range(n):                              # landing = height falls through the threshold after having been well above it
            a, b = y[i - 1], y[i]
            if a > thr >= b and max(y[(i - k) % n] for k in range(6, 96, 6)) > lo + 0.4 * (hi - lo): res.append({'foot': foot, 't': round(float(ts[i]), 4)})
    res.sort(key=lambda r: r['t']); json.dump({'duration': round(dur, 4), 'contacts': res}, open(OUT, 'w'), indent=1); print(dur, res)
main()
