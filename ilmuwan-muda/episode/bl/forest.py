"""Lokasi 1: hutan pakis Cretaceous. Dipanggil: python forest.py OUT cam_json [w h samples]"""
import sys, json, math, random
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from envlib import *

def build(seed=3, ferns=70):
    rnd = random.Random(seed)
    sky(sun_el=9, sun_rot=215, strength=.35, air=1.3, dust=2.2)
    sun(el=9, rot=215, energy=2.2, color=(1, .78, .52), angle=.9)
    terrain(size=110, res=300, flat_r=8)
    bark = mat_bark('#52412f')
    for i in range(16):
        a = rnd.uniform(0, 6.283); d = rnd.uniform(9, 34)
        x, z = math.cos(a) * d, -abs(math.sin(a)) * d - 4
        if abs(x) < 3.2 and z > -12: x += 6 * (1 if x >= 0 else -1)
        r0 = rnd.uniform(.9, 1.7)
        trunk(v3(x, 0, z), 55, r0, r0 * .55, 'tree%d' % i, seed=i, mat=bark)
    vars_ = [frond_mesh(L=rnd.uniform(1.7, 2.6), pairs=30, droop=rnd.uniform(.6, 1.0), width=.085, seed=s) for s in range(6)]
    lm = mat_leaf('#25561a', '#6d9b2c')
    for me in vars_:
        me.materials.append(lm)
    for i in range(ferns):
        a = rnd.uniform(0, 6.283); d = rnd.uniform(2.2, 28)
        x, z = math.cos(a) * d, math.sin(a) * d - 6
        if abs(x) < 2.4 and -3.5 < z < 3.5: continue
        fern_clump(v3(x, 0, z), scale=rnd.uniform(.55, 1.35), n=rnd.randint(8, 13), variants=vars_, seed=i)
    rm = mat_rock()
    for i in range(18):
        a = rnd.uniform(0, 6.283); d = rnd.uniform(3, 28)
        rock(v3(math.cos(a) * d, 0, math.sin(a) * d - 8) + Vector((0, 0, .05)), rnd.uniform(.25, 1.1), seed=i, mat=rm)
    ground_fog(density=.007, height=6, size=120)

if __name__ == '__main__':
    out = sys.argv[1]; cam = json.loads(sys.argv[2]); w, h, smp = (int(x) for x in sys.argv[3:6]) if len(sys.argv) > 5 else (540, 960, 24)
    reset(); build()
    camera(cam['pos'], cam['target'], cam.get('fov', 30), cam.get('roll', 0))
    k = cam.get('key')
    if k:
        spot(v3(*k['from']), v3(*k['at']), energy=k.get('energy', 4500), size=k.get('size', 24), blend=.6)
    setup_render(w, h, smp)
    render_plate(out, depth=cam.get('depth', True))
