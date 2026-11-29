# Kampung GajeLu prop kit (stylized clean forms, beveled, Kacaurus-like palette) -> one GLB per prop + review renders
# blender -b --factory-startup --python-exit-code 1 -P props.py -- OUT_DIR
import bpy, bmesh, math, sys, random, os
from mathutils import Vector
OUTD = sys.argv[sys.argv.index('--') + 1]
random.seed(5)
MATS = {}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
MATS = {}
def mat(name, hexcol, rough=0.8, metal=0.0, emit=0.0):
    key = name
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hexc(hexcol); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = hexc(hexcol); b.inputs['Emission Strength'].default_value = emit
    MATS[key] = m; return m
def text_mat(name, text, sub, bg, fg, w=1024, h=256):
    img = bpy.data.images.new(name, w, h)
    # draw text with a tiny rasterizer: use Blender's font object instead (geometry text), so here just a flat sign color
    return mat(name, bg, 0.6)
def box(name, size, loc, m, bevel=0.02, rot=(0, 0, 0), seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel > 0: b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    o.data.materials.append(m); return o
def cyl(name, r, h, loc, m, rot=(0, 0, 0), v=20, r2=None, bevel=0.0):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=v)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(m)
    if bevel: b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth(); return o
def torus(name, R, r, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=28, minor_segments=10)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def ico(name, r, loc, m, sub=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc); o = bpy.context.active_object; o.name = name; o.data.materials.append(m); return o
def label(name, txt, loc, size, m, rot=(math.pi / 2, 0, 0), extrude=0.01, align='CENTER'):
    bpy.ops.object.text_add(location=loc, rotation=rot); t = bpy.context.active_object; t.name = name
    t.data.body = txt; t.data.size = size; t.data.extrude = extrude; t.data.align_x = align; t.data.align_y = 'CENTER'
    t.data.materials.append(m); bpy.ops.object.convert(target='MESH'); return t
def tiles_row(name, width, y, z, m1, m2, n, slope_dy, slope_dz, r=0.085):
    for k in range(n):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=width, vertices=10, location=(0, y + k * slope_dy, z + k * slope_dz), rotation=(0, math.pi / 2, 0))
        c = bpy.context.active_object; c.name = f'{name}_{k}'; c.data.materials.append(m1 if k % 2 else m2); bpy.ops.object.shade_smooth()

P = {   # palette
    'wood': ('#7B5233', 0.7), 'woodL': ('#A87A4E', 0.7), 'woodD': ('#4A3020', 0.8), 'bamboo': ('#C9A15E', 0.65), 'bambooD': ('#9C7840', 0.7),
    'roof': ('#B0532F', 0.75), 'roofA': ('#9E4628', 0.75), 'roofD': ('#6E2E1C', 0.8), 'concrete': ('#9B958A', 0.95), 'concreteL': ('#BDB6AA', 0.9),
    'iron': ('#2F3A33', 0.45), 'zinc': ('#8D969C', 0.45), 'white': ('#F2EADA', 0.8), 'yellow': ('#F2C230', 0.55), 'black': ('#232323', 0.7),
    'red': ('#C73A32', 0.5), 'blue': ('#2C6DB5', 0.45), 'silver': ('#CFD6D8', 0.25), 'green': ('#2E7D4F', 0.6), 'leaf': ('#4C8A2E', 0.85),
}
def M(k, metal=0.0, emit=0.0): c, r = P[k]; return mat(k, c, r, metal, emit)

def finish(name):
    bpy.ops.object.select_all(action='SELECT')
    for o in list(bpy.context.selected_objects):
        if o.type != 'MESH': continue
        bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    objs = [o for o in bpy.data.objects if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); ob = bpy.context.active_object; ob.name = name
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUTD, name + '.glb'), export_format='GLB', use_selection=True)
    # review render, warm afternoon
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]; mn = Vector([min(v[i] for v in bb) for i in range(3)]); mx = Vector([max(v[i] for v in bb) for i in range(3)])
    ctr = (mn + mx) / 2; size = (mx - mn).length
    bpy.ops.mesh.primitive_plane_add(size=size * 6, location=(ctr.x, ctr.y, 0)); g = bpy.context.active_object; g.data.materials.append(mat('ground', '#8A7A5E', 1))
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.5; sun.color = (1, 0.82, 0.62); sun.angle = math.radians(3)
    so = bpy.data.objects.new('sun', sun); bpy.context.scene.collection.objects.link(so); so.rotation_euler = (math.radians(55), 0, math.radians(-35))
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; bgn = w.node_tree.nodes['Background']; bgn.inputs['Color'].default_value = (0.55, 0.62, 0.8, 1); bgn.inputs['Strength'].default_value = 1.1
    cam = bpy.data.cameras.new('cam'); cam.lens = 35; co = bpy.data.objects.new('cam', cam); bpy.context.scene.collection.objects.link(co)
    co.location = ctr + Vector((size * 0.75, -size * 1.25, size * 0.45)); co.rotation_euler = (ctr - co.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = co
    sc = bpy.context.scene; sc.render.engine = 'BLENDER_EEVEE'; sc.render.resolution_x = 640; sc.render.resolution_y = 560; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -0.3
    sc.render.filepath = os.path.join(OUTD, name + '_review.png'); bpy.ops.render.render(write_still=True)
    print('RESULT', name, 'tris', tris)

# ===================================================== POS RONDA (bamboo + wood, tiled roof, kentongan, radio, sign)
def pos_ronda():
    reset()
    for x, y in ((-0.85, -0.55), (0.85, -0.55), (-0.85, 0.55), (0.85, 0.55)):
        cyl(f'post{x}{y}', 0.07, 2.8, (x, y, 1.4), M('woodD'), v=12, bevel=0.01)
        box(f'foot{x}{y}', (0.22, 0.22, 0.18), (x, y, 0.09), M('concrete'), 0.02)
    # bale-bale: frame + bamboo slats
    for y in (-0.5, 0.5): box(f'beam_y{y}', (1.9, 0.09, 0.09), (0, y, 0.45), M('wood'), 0.01)
    for x in (-0.82, 0.82): box(f'beam_x{x}', (0.09, 1.1, 0.09), (x, 0, 0.45), M('wood'), 0.01)
    for k in range(13): cyl(f'slat{k}', 0.038, 1.78, (0, -0.48 + k * 0.08, 0.51), M('bamboo') if k % 2 else M('bambooD'), rot=(0, math.pi / 2, 0), v=8)
    # back wall half-height woven panel + side rails
    box('back_panel', (1.8, 0.04, 0.7), (0, 0.55, 0.9), M('bamboo'), 0.01)
    for k in range(9): box(f'weave{k}', (1.8, 0.05, 0.03), (0, 0.555, 0.6 + k * 0.075), M('bambooD'), 0.0)
    for x in (-0.85, 0.85): box(f'rail{x}', (0.06, 1.1, 0.06), (x, 0, 0.95), M('wood'), 0.01)
    # roof: gable along x
    ang = 0.5; L = 0.8
    for s in (-1, 1):
        box(f'deck{s}', (2.3, L, 0.04), (0, s * 0.33, 2.9), M('roofD'), 0.0, rot=(-s * ang, 0, 0))
        n = 6
        for k in range(n):
            t = (k + 0.5) / n; yy = s * (0.68 - 0.62 * t); zz = 2.72 + 0.32 * t + 0.05
            cyl(f'tile{s}_{k}', 0.07, 2.3, (0, yy, zz), M('roof') if k % 2 else M('roofA'), rot=(0, math.pi / 2, 0), v=10)
        box(f'fascia{s}', (2.35, 0.05, 0.16), (0, s * 0.7, 2.68), M('white'), 0.01)
    cyl('ridge', 0.1, 2.45, (0, 0, 3.1), M('roofD'), rot=(0, math.pi / 2, 0), v=12)
    # kentongan hanging at a front post
    cyl('kentongan', 0.11, 0.7, (0.98, -0.62, 1.55), M('wood'), v=14); box('kentongan_slit', (0.03, 0.06, 0.5), (0.98, -0.73, 1.55), M('black'), 0.005)
    cyl('kentongan_rope', 0.008, 0.3, (0.98, -0.62, 2.05), M('black'), v=6)
    cyl('pemukul', 0.02, 0.4, (0.98, -0.75, 1.15), M('woodL'), rot=(0.3, 0, 0.2), v=8)
    # sign board
    box('sign', (0.9, 0.04, 0.26), (0, -0.72, 2.45), M('white'), 0.01)
    label('sign_txt', 'POS RONDA', (0, -0.75, 2.45), 0.14, M('woodD'))
    box('sign_sub', (0.9, 0.04, 0.12), (0, -0.72, 2.25), M('green'), 0.01)
    label('sign_sub_txt', 'RT 03 / RW 05', (0, -0.745, 2.25), 0.07, M('white'))
    # props: radio, thermos, chess board, glasses of coffee, sarong
    box('radio', (0.28, 0.12, 0.17), (-0.5, 0.2, 0.62), M('black'), 0.02); cyl('radio_knob', 0.025, 0.03, (-0.44, 0.13, 0.64), M('silver', 0.8), rot=(math.pi / 2, 0, 0))
    cyl('termos', 0.06, 0.28, (-0.15, 0.3, 0.68), M('red'), v=14); cyl('termos_cap', 0.05, 0.05, (-0.15, 0.3, 0.84), M('white'), v=14)
    box('catur', (0.36, 0.36, 0.03), (0.35, -0.05, 0.56), M('woodL'), 0.005)
    for i in range(4):
        for j in range(4):
            if (i + j) % 2: box(f'cb{i}{j}', (0.085, 0.085, 0.004), (0.35 - 0.13 + i * 0.087, -0.05 - 0.13 + j * 0.087, 0.578), M('woodD'), 0.0)
    for k in range(2): cyl(f'gelas{k}', 0.035, 0.09, (0.05 + k * 0.1, -0.3, 0.6), mat('kopi', '#5A3A24', 0.3), v=12)
    box('sarung', (0.5, 0.35, 0.05), (-0.45, -0.25, 0.57), mat('sarung', '#5B3E7A', 0.9), 0.02)
    finish('pos_ronda')

# ===================================================== WARUNG MAK WATI
def warung():
    reset()
    box('base', (3.2, 2.6, 0.25), (0, 0, 0.125), M('concrete'), 0.02)
    box('body', (3.0, 2.2, 2.6), (0, 0.2, 1.55), mat('wall_w', '#CFE0C3', 0.9), 0.03)
    box('band', (3.04, 2.24, 0.3), (0, 0.2, 0.4), mat('wall_wd', '#9BB28E', 0.9), 0.01)
    # serving window + shutter rolled up
    box('opening', (2.4, 0.06, 1.1), (0, -0.92, 1.55), mat('inside', '#3A3028', 0.9), 0.0)
    box('shutter', (2.5, 0.12, 0.22), (0, -0.95, 2.18), M('zinc', 0.5), 0.02)
    for k in range(6): box(f'sh_l{k}', (2.5, 0.13, 0.015), (0, -0.95, 2.1 + k * 0.03), mat('zincd', '#6E767C', 0.5, 0.5), 0.0)
    # etalase (glass display) on the counter
    box('counter', (2.6, 0.55, 0.95), (0, -1.15, 0.72), M('blue'), 0.03)
    box('etalase_frame', (1.6, 0.45, 0.5), (-0.3, -1.15, 1.45), M('silver', 0.6), 0.01)
    box('etalase_glass', (1.55, 0.43, 0.46), (-0.3, -1.15, 1.45), mat('glass', '#BFE0EA', 0.05), 0.0)
    for k in range(6): cyl(f'toples{k}', 0.07, 0.2, (-0.95 + k * 0.26, -1.15, 1.32), mat(f'toples{k%3}', ['#F2C94C', '#E04B4B', '#F2F2EA'][k % 3], 0.3), v=14)
    cyl('termos_es', 0.16, 0.45, (0.9, -1.15, 1.42), mat('es', '#E04B4B', 0.4), v=18); cyl('termos_es_tutup', 0.17, 0.06, (0.9, -1.15, 1.67), M('white'), v=18)
    # hanging snack sachets (renceng)
    for k in range(14):
        c = mat(f'sachet{k%5}', ['#F2C94C', '#E04B4B', '#3B77C8', '#2E9A55', '#E8A33A'][k % 5], 0.35)
        box(f'sachet{k}', (0.09, 0.015, 0.16), (-1.1 + k * 0.17, -0.98, 1.85 - (k % 2) * 0.05), c, 0.005)
    # awning: zinc sheet with corrugation strips + brackets
    box('awning', (3.4, 1.5, 0.03), (0, -1.45, 2.5), M('zinc', 0.5), 0.0, rot=(0.25, 0, 0))
    for k in range(17): box(f'corr{k}', (0.04, 1.5, 0.035), (-1.6 + k * 0.2, -1.45, 2.52), mat('zincd', '#6E767C', 0.5, 0.5), 0.0, rot=(0.25, 0, 0))
    for x in (-1.5, 1.5): cyl(f'awn_post{x}', 0.035, 2.2, (x, -2.1, 1.1), M('iron'), v=10)
    # signboard
    box('sign', (2.8, 0.06, 0.5), (0, -0.95, 2.95), M('yellow'), 0.02)
    label('sign_txt', 'WARUNG MAK WATI', (0, -0.99, 3.0), 0.22, mat('signred', '#B2271F', 0.6))
    label('sign_sub', 'KOPI • GORENGAN • ES TEH', (0, -0.99, 2.8), 0.1, mat('signred', '#B2271F', 0.6))
    # roof
    box('roof', (3.4, 2.6, 0.08), (0, 0.2, 2.95), M('roofD'), 0.02, rot=(-0.12, 0, 0))
    # stool + plastic crate of bottles
    cyl('bangku', 0.18, 0.04, (1.2, -1.75, 0.45), M('red'), v=16)
    for k in range(4): cyl(f'bangku_leg{k}', 0.015, 0.45, (1.2 + 0.12 * math.cos(k * 1.57), -1.75 + 0.12 * math.sin(k * 1.57), 0.22), M('red'), v=6)
    box('krat', (0.45, 0.32, 0.28), (-1.1, -1.75, 0.14), mat('krat', '#2E7D4F', 0.5), 0.02)
    for i in range(3):
        for j in range(2): cyl(f'botol{i}{j}', 0.035, 0.26, (-1.25 + i * 0.15, -1.82 + j * 0.14, 0.38), mat('botol', '#6A3A1A', 0.15), v=10)
    finish('warung_mak_wati')

# ===================================================== PATUNG PELUIT PAK RT (3 m, plinth + plaque)
def patung():
    reset()
    box('plinth1', (1.8, 1.8, 0.35), (0, 0, 0.175), M('concrete'), 0.03)
    box('plinth2', (1.4, 1.4, 0.9), (0, 0, 0.8), M('concreteL'), 0.03)
    box('plinth_cap', (1.55, 1.55, 0.12), (0, 0, 1.31), M('concrete'), 0.02)
    sil = M('silver', 0.9)
    cyl('body', 0.75, 0.9, (0, 0, 2.15), sil, rot=(0, math.pi / 2, 0), v=36, bevel=0.04)
    box('mouth', (1.1, 0.5, 0.32), (0.95, 0, 2.38), sil, 0.12)
    box('mouth_slot', (0.3, 0.52, 0.06), (0.7, 0, 2.55), M('black'), 0.01)
    torus('ring', 0.22, 0.06, (-0.7, 0, 2.85), sil, rot=(math.pi / 2, 0, 0))
    ico('pea', 0.18, (0, 0, 2.15), M('yellow'), 2)
    # lanyard
    pts = [(-0.7, 0, 2.6), (-0.9, 0.1, 2.2), (-0.95, 0.15, 1.6)]
    for k in range(len(pts) - 1):
        a, b = Vector(pts[k]), Vector(pts[k + 1]); mid = (a + b) / 2; d = b - a
        bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=d.length, location=mid, vertices=8); c = bpy.context.active_object
        c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); c.data.materials.append(M('red'))
    box('plaque', (1.0, 0.05, 0.45), (0, -0.72, 0.85), mat('bronze', '#8A6A3A', 0.35, 0.7), 0.015)
    label('plaque_t1', 'PELOPOR HIHUU', (0, -0.75, 0.93), 0.11, M('yellow'))
    label('plaque_t2', 'BERDIRI SEJAK 2010', (0, -0.75, 0.77), 0.065, M('yellow'))
    for x in (-0.8, 0.8):
        for y in (-0.8, 0.8): ico(f'shrub{x}{y}', 0.22, (x, y, 0.45), M('leaf'), 1)
    finish('patung_peluit')

# ===================================================== BENGKEL SPESIALIS STANDAR
def bengkel():
    reset()
    box('floor', (6.2, 3.6, 0.15), (0, 0, 0.075), M('concrete'), 0.02)
    box('back', (6.0, 0.2, 3.0), (0, 1.6, 1.5), mat('wall_b', '#C9CED2', 0.9), 0.03)
    for x in (-3.0, 3.0): box(f'side{x}', (0.2, 3.4, 3.0), (x, 0, 1.5), mat('wall_b', '#C9CED2', 0.9), 0.03)
    box('roof', (6.6, 4.4, 0.05), (0, -0.2, 3.05), M('zinc', 0.5), 0.0, rot=(0.1, 0, 0))
    for k in range(33): box(f'rc{k}', (0.05, 4.4, 0.05), (-3.2 + k * 0.2, -0.2, 3.08), mat('zincd', '#6E767C', 0.5, 0.5), 0.0, rot=(0.1, 0, 0))
    box('sign', (5.2, 0.08, 0.6), (0, -1.9, 2.7), M('yellow'), 0.02)
    label('sign_t', 'BENGKEL SPESIALIS STANDAR', (0, -1.95, 2.76), 0.24, M('black'))
    label('sign_s', 'cuma bisa benerin standar', (0, -1.95, 2.52), 0.12, M('black'))
    for x in (-2.6, 2.6): cyl(f'post{x}', 0.05, 2.6, (x, -1.9, 1.3), M('iron'), v=10)
    # tool wall, tire stack, workbench, kickstands on display (the joke)
    box('pegboard', (2.4, 0.04, 1.2), (-1.4, 1.48, 1.7), M('woodL'), 0.01)
    for k in range(8): box(f'tool{k}', (0.05, 0.03, 0.3 + (k % 3) * 0.1), (-2.4 + k * 0.28, 1.45, 1.75), M('silver', 0.9), 0.005)
    for k in range(5): torus(f'tire{k}', 0.32, 0.11, (2.3, 1.0, 0.2 + k * 0.2), M('black'))
    box('bench', (1.8, 0.7, 0.85), (0.6, 1.1, 0.5), M('wood'), 0.02); box('vise', (0.25, 0.15, 0.18), (0.2, 1.0, 1.0), M('blue', 0.4), 0.02)
    for k in range(6):   # side stands hanging as "products"
        a = cyl(f'standar{k}', 0.02, 0.45, (-2.5 + k * 0.35, 1.44, 0.9), M('silver', 0.9), rot=(0, 0.35, 0), v=8)
        box(f'standar_foot{k}', (0.08, 0.04, 0.03), (-2.42 + k * 0.35, 1.44, 0.7), M('silver', 0.9), 0.005)
    box('kompresor', (0.6, 0.35, 0.45), (-2.3, -0.8, 0.3), M('red'), 0.04); cyl('kompresor_tank', 0.16, 0.5, (-2.3, -0.8, 0.62), M('red'), rot=(0, math.pi / 2, 0))
    box('oli_rack', (0.9, 0.3, 0.9), (1.9, -1.2, 0.5), M('iron'), 0.02)
    for k in range(6): box(f'oli{k}', (0.12, 0.08, 0.2), (1.6 + (k % 3) * 0.28, -1.25, 0.5 + (k // 3) * 0.4), mat(f'oli{k%2}', ['#F2C230', '#2E7D4F'][k % 2], 0.4), 0.02)
    finish('bengkel_standar')

# ===================================================== TIANG LISTRIK (+ trafo, insulators, flyers)
def tiang():
    reset()
    cyl('pole', 0.11, 7.0, (0, 0, 3.5), M('concreteL'), v=12, r2=0.08)
    box('cross1', (1.3, 0.09, 0.09), (0, 0, 6.6), M('iron'), 0.01); box('cross2', (0.9, 0.08, 0.08), (0, 0, 6.1), M('iron'), 0.01)
    for x in (-0.55, -0.2, 0.2, 0.55): cyl(f'ins{x}', 0.04, 0.12, (x, 0, 6.72), mat('porcelain', '#E9EDEE', 0.2), v=10)
    box('trafo', (0.55, 0.45, 0.7), (0, -0.35, 5.2), M('zinc', 0.5), 0.04)
    for k in range(4): box(f'fin{k}', (0.6, 0.04, 0.55), (0, -0.6 - k * 0.0, 5.2), mat('zincd', '#6E767C', 0.5, 0.5), 0.0, rot=(0, 0, 0))
    box('meter', (0.25, 0.12, 0.3), (0, -0.12, 1.7), mat('meter', '#DADAD4', 0.5), 0.02)
    for k in range(4): box(f'flyer{k}', (0.18, 0.005, 0.24), (0.03 * k, -0.115, 1.1 + k * 0.3), mat(f'flyer{k%3}', ['#FFF3A0', '#FFFFFF', '#FFD0D0'][k % 3], 0.9), 0.0, rot=(0, 0, random.uniform(-0.3, 0.3)))
    finish('tiang_listrik')

# ===================================================== POLISI TIDUR BERTINGKAT (7 bumps)
def polisi_tidur():
    reset()
    for k in range(7):
        h = 0.08 + 0.02 * (3 - abs(3 - k))
        bpy.ops.mesh.primitive_cylinder_add(radius=0.18, depth=4.0, vertices=24, location=(0, k * 0.7, 0), rotation=(0, math.pi / 2, 0))
        c = bpy.context.active_object; c.scale = (1, 1, h / 0.18); bpy.ops.object.transform_apply(scale=True)
        bm = bmesh.new(); bm.from_mesh(c.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.001], context='VERTS'); bm.to_mesh(c.data); bm.free()
        c.data.materials.append(M('yellow') if k % 2 == 0 else M('black')); bpy.ops.object.shade_smooth()
        for s in range(5): box(f'stripe{k}{s}', (0.3, 0.37, h * 1.02), (-1.6 + s * 0.8, k * 0.7, h * 0.35), M('black') if k % 2 == 0 else M('yellow'), 0.01)
    box('sign_post', (0.06, 0.06, 2.0), (2.4, 0, 1.0), M('iron'), 0.0)
    box('sign', (0.7, 0.04, 0.5), (2.4, -0.03, 2.0), M('yellow'), 0.02)
    label('sign_t', 'POLISI TIDUR', (2.4, -0.06, 2.08), 0.09, M('black')); label('sign_s', 'BERTINGKAT 7', (2.4, -0.06, 1.93), 0.08, M('black'))
    finish('polisi_tidur')

# ===================================================== GEROBAK BAKSO MANG UDIN
def gerobak():
    reset()
    box('body', (1.3, 0.6, 0.6), (0, 0, 0.7), M('blue'), 0.04)
    box('top', (1.35, 0.65, 0.04), (0, 0, 1.02), M('silver', 0.6), 0.01)
    box('glass_case', (1.2, 0.5, 0.45), (0, 0, 1.27), mat('glass', '#BFE0EA', 0.05), 0.0)
    for k in range(5): cyl(f'mangkok{k}', 0.07, 0.06, (-0.4 + k * 0.2, -0.05, 1.08), M('white'), v=16, r2=0.045)
    cyl('panci', 0.2, 0.35, (0.45, 0.05, 1.22), M('silver', 0.9), v=24); cyl('panci_tutup', 0.21, 0.04, (0.45, 0.05, 1.41), M('silver', 0.9), v=24)
    box('roof', (1.45, 0.75, 0.04), (0, 0, 1.72), M('red'), 0.02, rot=(0.06, 0, 0))
    for x in (-0.65, 0.65): cyl(f'roof_post{x}', 0.015, 0.68, (x, 0.28, 1.38), M('iron'), v=8)
    box('sign', (1.2, 0.03, 0.22), (0, -0.32, 0.75), M('yellow'), 0.01)
    label('sign_t', 'BAKSO MANG UDIN', (0, -0.345, 0.75), 0.1, M('red'))
    for x in (-0.45, 0.45): torus(f'wheel{x}', 0.18, 0.05, (x, -0.32, 0.18), M('black'), rot=(math.pi / 2, 0, 0)); cyl(f'hub{x}', 0.05, 0.07, (x, -0.32, 0.18), M('silver', 0.8), rot=(math.pi / 2, 0, 0), v=10)
    cyl('handle', 0.025, 0.9, (-0.95, 0, 0.75), M('woodL'), rot=(0, math.pi / 2 + 0.35, 0), v=8)
    ico('bulb', 0.05, (0.1, 0, 1.58), mat('bulb', '#FFD08A', 0.3, 0, 6), 2)
    finish('gerobak_bakso')

# ===================================================== RAMBU ZONA RAWAN HIHUU
def rambu():
    reset()
    cyl('post', 0.04, 2.4, (0, 0.07, 1.2), M('iron'), v=10)
    bm = bmesh.new(); v = [bm.verts.new(p) for p in [(-0.45, 0, 1.95), (0.45, 0, 1.95), (0, 0, 2.72)]]; bm.faces.new(v)
    me = bpy.data.meshes.new('tri'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('tri', me); bpy.context.scene.collection.objects.link(o); me.materials.append(M('yellow'))
    sol = o.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.04
    label('excl', '!', (0, -0.04, 2.2), 0.4, M('black'))
    box('plate', (0.9, 0.04, 0.42), (0, 0, 1.6), M('white'), 0.02)
    label('t1', 'ZONA RAWAN', (0, -0.035, 1.68), 0.11, mat('signred', '#B2271F', 0.6)); label('t2', 'HIHUU', (0, -0.035, 1.53), 0.12, mat('signred', '#B2271F', 0.6))
    finish('rambu_zona')

import os as _o
for fn in ((rambu,) if _o.environ.get('ONLY') == 'rambu' else (pos_ronda, warung, patung, bengkel, tiang, polisi_tidur, gerobak, rambu)):
    try: fn()
    except Exception as e: print('FAIL', fn.__name__, e)
