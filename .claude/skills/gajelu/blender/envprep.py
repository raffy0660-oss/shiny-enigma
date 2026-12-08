# Prepare Tripo environment assets: decimate, ground, center; split asset sheets into separate objects by footprint islands.
# blender -b --factory-startup --python-exit-code 1 -P envprep.py -- in.glb out_dir name target_tris [split]
import bpy, bmesh, sys, os, math
import numpy as np
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUTD, NAME, TARGET = argv[0], argv[1], argv[2], int(argv[3]); SPLIT = len(argv) > 4 and argv[4] == 'split'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1: bpy.ops.object.join()
ob = bpy.context.active_object
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in bpy.data.objects if o.type != 'MESH']: bpy.data.objects.remove(o, do_unlink=True)

def tris_of(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)
def finish_obj(o, name):
    n0 = tris_of(o)
    if n0 > TARGET:
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = max(0.01, TARGET / n0)
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d')
    vs = np.array([v.co[:] for v in o.data.vertices]); mn, mx = vs.min(0), vs.max(0)
    off = np.array([-(mn[0] + mx[0]) / 2, -(mn[1] + mx[1]) / 2, -mn[2]])
    for v in o.data.vertices: v.co.x += off[0]; v.co.y += off[1]; v.co.z += off[2]
    o.location = (0, 0, 0)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for img in bpy.data.images:
        if img.size[0] > 1024: img.scale(1024, 1024)
    path = os.path.join(OUTD, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_image_format='JPEG', export_jpeg_quality=88)
    print('RESULT', name, 'tris', n0, '->', tris_of(o), 'size', [round(float(x), 3) for x in (mx - mn)])

if not SPLIT:
    finish_obj(ob, NAME)
else:
    # true mesh islands (linked faces), then union islands whose bounding boxes overlap -> one object each
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table(); bm.verts.ensure_lookup_table()
    NF = len(bm.faces); comp = np.full(NF, -1); cid = 0
    for f0 in bm.faces:
        if comp[f0.index] >= 0: continue
        st = [f0]; comp[f0.index] = cid
        while st:
            f = st.pop()
            for e in f.edges:
                for g in e.link_faces:
                    if comp[g.index] < 0: comp[g.index] = cid; st.append(g)
        cid += 1
    cents = np.array([f.calc_center_median()[:] for f in bm.faces]); bm.free()
    mn0, mx0 = cents.min(0), cents.max(0); span = float((mx0 - mn0).max())
    bmin = np.full((cid, 3), 1e9); bmax = np.full((cid, 3), -1e9); cnt = np.bincount(comp, minlength=cid)
    np.minimum.at(bmin, comp, cents); np.maximum.at(bmax, comp, cents)
    big = [i for i in range(cid) if cnt[i] > NF * 0.002]
    parent = list(range(cid))
    def find(i):
        while parent[i] != i: parent[i] = parent[parent[i]]; i = parent[i]
        return i
    mg = span * float(os.environ.get('MARGIN', 0.004))
    order_big = sorted(big, key=lambda i: -cnt[i])
    for ii, i in enumerate(order_big):
        for j in order_big[ii + 1:]:
            if np.all(bmin[i] - mg <= bmax[j]) and np.all(bmin[j] - mg <= bmax[i]): parent[find(j)] = find(i)
    # small islands go to the big cluster whose box contains / is nearest to them
    for i in range(cid):
        if i in big: continue
        c = (bmin[i] + bmax[i]) / 2
        best = min(big, key=lambda j: np.linalg.norm(np.maximum(0, np.maximum(bmin[j] - c, c - bmax[j]))))
        parent[i] = find(best)
    roots = np.array([find(i) for i in range(cid)]); flab = roots[comp] + 1
    keep = sorted(set(flab.tolist()), key=lambda l: -int((flab == l).sum()))
    keep = [l for l in keep if (flab == l).sum() > NF * 0.01]
    AX = [0, 1]; cur = cid
    print('ISLANDS', cid, 'kept', len(keep))
    # order islands left->right, back->front for stable names
    order = sorted(keep, key=lambda l: (-round(float(cents[flab == l][:, AX[1]].mean() / (span / 4))), float(cents[flab == l][:, 0].mean())))
    for idx, l in enumerate(order):
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        dup = ob.copy(); dup.data = ob.data.copy(); bpy.context.scene.collection.objects.link(dup)
        bm = bmesh.new(); bm.from_mesh(dup.data); bm.faces.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[f for f, fl in zip(bm.faces, flab) if fl != l], context='FACES'); bm.to_mesh(dup.data); bm.free()
        finish_obj(dup, f'{NAME}_{idx + 1:02d}')
        bpy.data.objects.remove(dup, do_unlink=True)
