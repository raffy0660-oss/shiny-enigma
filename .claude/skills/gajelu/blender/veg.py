# Vegetation kit for Kampung GajeLu (stylized, lush) -> one GLB per plant + review renders
# blender -b --factory-startup --python-exit-code 1 -P veg.py -- OUT_DIR
import bpy, bmesh, math, sys, random, os
from mathutils import Vector, noise
OUTD = sys.argv[sys.argv.index('--') + 1]
MATS = {}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
def mat(name, hexcol, rough=0.85):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(hexcol); b.inputs['Roughness'].default_value = rough; MATS[name] = m; return m
def blob(name, r, loc, m, seed, squash=0.85, sub=2, rough=0.22):
    """organic leaf clump: subdivided ico sphere displaced by noise, flat-ish bottom"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc); o = bpy.context.active_object; o.name = name
    for v in o.data.vertices:
        p = v.co.normalized(); n = noise.noise(p * 2.2 + Vector((seed, seed * 0.7, seed * 1.3)))
        v.co = v.co * (1 + rough * n); v.co.z *= squash
        if v.co.z < -r * 0.45: v.co.z = -r * 0.45 + (v.co.z + r * 0.45) * 0.3
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def branch(name, a, b, r1, r2, m, v=8):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=d.length, location=(a + b) / 2, vertices=v)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def leaf_frond(name, base, yaw, length, width, droop, m, segs=8):
    """palm / banana leaf: a strip bent downward"""
    bm = bmesh.new(); prev = None
    for i in range(segs + 1):
        t = i / segs; x = t * length; z = -droop * t * t; w = width * math.sin(math.pi * min(1, t * 1.1)) * (0.35 if t > 0.98 else 1)
        l = bm.verts.new((x, -w / 2, z)); r = bm.verts.new((x, w / 2, z))
        if prev: bm.faces.new((prev[0], prev[1], r, l))
        prev = (l, r)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = base; o.rotation_euler = (0, -0.35, yaw); me.materials.append(m)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 0.015; return o
def finish(name, cam_dist=1.0):
    objs = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); ob = bpy.context.active_object; ob.name = name
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUTD, name + '.glb'), export_format='GLB', use_selection=True)
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]; mn = Vector([min(v[i] for v in bb) for i in range(3)]); mx = Vector([max(v[i] for v in bb) for i in range(3)])
    ctr = (mn + mx) / 2; size = (mx - mn).length
    bpy.ops.mesh.primitive_plane_add(size=size * 6, location=(ctr.x, ctr.y, 0)); bpy.context.active_object.data.materials.append(mat('ground', '#7A8A4E', 1))
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.5; sun.color = (1, 0.84, 0.66); so = bpy.data.objects.new('sun', sun); bpy.context.scene.collection.objects.link(so); so.rotation_euler = (math.radians(55), 0, math.radians(-35))
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.62, 0.8, 1)
    cam = bpy.data.cameras.new('cam'); cam.lens = 35; co = bpy.data.objects.new('cam', cam); bpy.context.scene.collection.objects.link(co)
    co.location = ctr + Vector((size * 0.8, -size * 1.3, size * 0.35)) * cam_dist; co.rotation_euler = (ctr - co.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = co
    sc = bpy.context.scene; sc.render.engine = 'BLENDER_EEVEE'; sc.render.resolution_x = 480; sc.render.resolution_y = 480; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -0.3
    sc.render.filepath = os.path.join(OUTD, name + '_review.png'); bpy.ops.render.render(write_still=True)
    print('RESULT', name, 'tris', tris)

LEAF = ['#3F7A2A', '#4F8E32', '#5FA03A', '#6BAF42', '#3A6E28']
def pohon_mangga(seed):
    reset(); random.seed(seed); bark = mat('bark', '#5A3F2A', 0.9)
    branch('trunk', (0, 0, 0), (0.1, 0, 2.0), 0.24, 0.16, bark)
    tips = []
    for k in range(5):
        a = k / 5 * math.tau + random.uniform(-0.3, 0.3); L = random.uniform(1.0, 1.5)
        tip = (0.1 + math.cos(a) * L, math.sin(a) * L, 2.0 + random.uniform(0.6, 1.2)); branch(f'br{k}', (0.1, 0, 1.8), tip, 0.12, 0.05, bark); tips.append(tip)
    blob('core', 1.6, (0.1, 0, 3.4), mat('leaf0', LEAF[seed % 5]), seed * 1.1, 0.75, 3, 0.25)
    for k, tp in enumerate(tips):
        blob(f'clump{k}', random.uniform(0.9, 1.2), (tp[0], tp[1], tp[2] + 0.4), mat(f'leaf{k % 3 + 1}', LEAF[(seed + k) % 5]), seed + k * 3.3, 0.8, 2, 0.28)
    for k in range(6):
        a = random.uniform(0, math.tau); r = random.uniform(0.6, 1.4)
        blob(f'top{k}', random.uniform(0.6, 0.9), (0.1 + math.cos(a) * r, math.sin(a) * r, 4.2 + random.uniform(0, 0.5)), mat(f'leafT{k % 2}', LEAF[(seed + k + 2) % 5]), seed + k * 7.7, 0.85, 2, 0.25)
    finish(f'pohon_mangga_{seed}')
def pohon_pisang():
    reset(); random.seed(11); trunkm = mat('pisang_trunk', '#7D8A45', 0.8); leafm = mat('pisang_leaf', '#5E9E33', 0.7); dry = mat('pisang_dry', '#A08A4A', 0.9)
    for k, (x, y, h) in enumerate(((0, 0, 2.2), (0.35, 0.2, 1.6), (-0.3, 0.25, 1.2))):
        branch(f'pseudo{k}', (x, y, 0), (x, y, h), 0.14 - k * 0.03, 0.1 - k * 0.02, trunkm, 10)
        for j in range(6 - k): leaf_frond(f'leaf{k}{j}', (x, y, h - 0.05), j / (6 - k) * math.tau + k, 2.1 - k * 0.3, 0.7 - k * 0.08, 1.1, leafm if j else dry)
    finish('pohon_pisang', 1.1)
def pohon_kelapa(seed):
    reset(); random.seed(seed); trunkm = mat('kelapa_trunk', '#8A7350', 0.9); leafm = mat('kelapa_leaf', '#4F8A30', 0.75)
    pts = [Vector((0, 0, 0))]; lean = random.uniform(0.3, 0.7)
    for i in range(1, 9): t = i / 8; pts.append(Vector((lean * t * t * 1.8, 0, t * 7.0)))
    for i in range(8): branch(f'seg{i}', pts[i], pts[i + 1], 0.2 - i * 0.012, 0.19 - i * 0.012, trunkm, 10)
    top = pts[-1]
    for j in range(14): leaf_frond(f'frond{j}', top, j / 14 * math.tau + random.uniform(-0.1, 0.1), 3.6, 0.85, 2.0, leafm, 10)
    for j in range(5): bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14, location=top + Vector((math.cos(j) * 0.2, math.sin(j) * 0.2, -0.25))); bpy.context.active_object.data.materials.append(mat('kelapa', '#6B8A2E', 0.6))
    finish(f'pohon_kelapa_{seed}', 0.9)
def semak(seed, flowers=None):
    reset(); random.seed(seed)
    for k in range(5):
        blob(f'b{k}', random.uniform(0.35, 0.55), (random.uniform(-0.5, 0.5), random.uniform(-0.3, 0.3), 0.32 + random.uniform(0, 0.15)), mat(f'sl{k%3}', LEAF[(seed + k) % 5]), seed + k, 0.8, 2, 0.3)
    if flowers:
        for k in range(26):
            a = random.uniform(0, math.tau); r = random.uniform(0.3, 0.7)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.06, location=(math.cos(a) * r * 0.9, math.sin(a) * r * 0.6, random.uniform(0.35, 0.8)))
            bpy.context.active_object.data.materials.append(mat('flower', flowers, 0.6))
    finish(f'semak_{seed}' + ('_bunga' if flowers else ''), 1.4)
def pagar_tanaman():
    reset(); random.seed(21)
    for k in range(7): blob(f'h{k}', 0.42, (-1.5 + k * 0.5, 0, 0.45), mat(f'hl{k%2}', LEAF[(k + 1) % 5]), k * 2.1, 1.1, 2, 0.18)
    finish('pagar_tanaman', 1.2)
def rumput():
    reset(); random.seed(31); g1 = mat('grass1', '#6FA83E', 0.9); g2 = mat('grass2', '#8DBE4E', 0.9)
    for k in range(14):
        a = random.uniform(0, math.tau); r = random.uniform(0, 0.12); h = random.uniform(0.18, 0.38)
        bpy.ops.mesh.primitive_cone_add(radius1=0.03, radius2=0.0, depth=h, vertices=3, location=(math.cos(a) * r, math.sin(a) * r, h / 2))
        o = bpy.context.active_object; o.rotation_euler = (random.uniform(-0.35, 0.35), random.uniform(-0.35, 0.35), random.uniform(0, 3)); o.data.materials.append(g1 if k % 2 else g2)
    finish('rumput', 3.0)
def pot_bunga():
    reset(); random.seed(41)
    bpy.ops.mesh.primitive_cone_add(radius1=0.13, radius2=0.18, depth=0.3, vertices=16, location=(0, 0, 0.15)); bpy.context.active_object.data.materials.append(mat('pot', '#9A5232', 0.8))
    for k in range(4): blob(f'p{k}', 0.15, (random.uniform(-0.08, 0.08), random.uniform(-0.08, 0.08), 0.42 + k * 0.05), mat('pl', LEAF[k % 5]), k, 0.9, 1, 0.3)
    for k in range(7): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.04, location=(random.uniform(-0.15, 0.15), random.uniform(-0.15, 0.15), random.uniform(0.45, 0.62))); bpy.context.active_object.data.materials.append(mat('fl', ['#E8458B', '#F2C230', '#F2F2EA'][k % 3], 0.6))
    finish('pot_bunga', 2.0)

import os as _o
ONLY = _o.environ.get('ONLY')
for fn in ((lambda: pohon_kelapa(1), lambda: pohon_kelapa(2), pohon_pisang) if ONLY else None) or (lambda: pohon_mangga(1), lambda: pohon_mangga(2), lambda: pohon_mangga(3), pohon_pisang, lambda: pohon_kelapa(1), lambda: pohon_kelapa(2),
           lambda: semak(1), lambda: semak(2, '#E8458B'), lambda: semak(3, '#F2C230'), pagar_tanaman, rumput, pot_bunga):
    try: fn()
    except Exception as e: print('FAIL', e)
