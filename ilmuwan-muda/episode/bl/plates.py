"""python plates.py LOC [q] [only_ids...] — render plate untuk setiap kamera di shots2.json yang memakai lokasi LOC. q: draft | final"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from locs import *
loc = sys.argv[1]; q = sys.argv[2] if len(sys.argv) > 2 else 'draft'; only = [a for a in sys.argv[3:] if not a.startswith('--')]
CAMS = json.load(open(os.path.join(HERE, '../s3d2/cams2.json')))
mine = {k: c for k, c in CAMS.items() if c['loc'] == loc and (not only or k in only)}
res = dict(draft=(360, 640, 10), mid=(540, 960, 24), final=(720, 1280, 56))[q]
os.makedirs(os.path.join(HERE, 'plates'), exist_ok=True)
for name, c in mine.items():
    out = os.path.join(HERE, 'plates', name)
    if os.path.exists(out + '.depth.png') and '--force' not in sys.argv and q == 'draft' and False: continue
    reset()
    if loc == 'lab': build_lab(eras=c.get('eras', False), lcd=c.get('lcd', '-66.000.000'))
    else: build_outdoor(loc if loc != 'lakeb' else 'lake')
    camera(c['pos'], c['tgt'], c.get('fov', 30), c.get('roll', 0))
    k = c.get('key') if loc == 'lab' else None
    if k: spot(v3(*k['from']), v3(*k['at']), energy=k.get('energy', 6000), size=k.get('size', 24), blend=.6)
    setup_render(*res); render_plate(out, depth=True)
    print('PLATE', name, flush=True)
