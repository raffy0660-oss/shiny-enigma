import sys, os, math, time
sys.path.insert(0, os.path.dirname(__file__))
import bpy, numpy as np
from common import *
import head as H, studio as S

reset_scene()
coll = collection('Timo')
mats = H.make_materials()
t = time.time()
head, E, F = H.build_head(coll, mats)
eyes = H.build_eyes(coll, mats, E)
parts = H.build_mouth_parts(coll, mats, 0)
ears = H.build_ears(coll, mats)
print('built head in', round(time.time() - t, 1), 's; verts', len(head.data.vertices))
expr = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'Neutral'
view = sys.argv[sys.argv.index('--') + 2] if '--' in sys.argv and len(sys.argv) > sys.argv.index('--') + 2 else 'front'
if expr != 'Neutral':
    head.data.shape_keys.key_blocks[expr].value = 1.0
S.world('#b9b2a6', 0.9)
S.three_point(coll, center=(0, 0, 0), scale=0.45, key_e=300, fill_e=230, rim_e=160)
cam = {'front': ((0, -0.95, 0.0), (0, 0, -0.005)), '34': ((-0.55, -0.80, 0.03), (0, 0, -0.005)), 'side': ((-0.95, 0, 0.0), (0, 0, 0))}[view]
S.camera(coll, cam[0], cam[1], lens=85)
S.setup_render(720, 810, samples=20)
out = f'/tmp/claude-0/s/853990638365/scratchpad/head_{expr}_{view}.png'
t = time.time(); S.render(out); print('rendered', round(time.time() - t, 1), 's ->', out)
