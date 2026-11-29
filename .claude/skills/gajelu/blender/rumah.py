# Rumah kampung (stylized, Kacaurus-like clean forms) -> GLB + EEVEE review render
# blender -b --factory-startup --python-exit-code 1 -P rumah.py -- out.glb review.png [wall_hex] [roof_hex]
import bpy, bmesh, math, sys, random
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
OUT, REV = argv[0], argv[1]
WALL = argv[2] if len(argv) > 2 else '#EFD9B4'
ROOF = argv[3] if len(argv) > 3 else '#B0532F'
random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [a]
MATS = {}
def mat(name, hexcol, rough=0.8, metal=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hexc(hexcol); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    MATS[name] = m; return m
def shade(h, d):
    h = h.lstrip('#'); c = [max(0, min(255, int(h[i:i + 2], 16) + d)) for i in (0, 2, 4)]; return '#%02X%02X%02X' % tuple(c)

def box(name, size, loc, m, bevel=0.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel > 0:
        b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
    o.data.materials.append(m); return o
def cyl(name, r, h, loc, m, rot=(0, 0, 0), v=16):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=v)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

# palette
mWall = mat('wall', WALL, 0.92); mWallD = mat('wall_trim', shade(WALL, -28), 0.9); mBase = mat('plinth', '#8F8A80', 0.95)
mRoof = mat('roof', ROOF, 0.75); mRoofD = mat('roof_dark', shade(ROOF, -40), 0.8); mWood = mat('wood', '#7B5233', 0.7); mWoodL = mat('wood_light', '#A87A4E', 0.7)
mGlass = mat('glass', '#A9C8D6', 0.08, 0.0); mFloor = mat('floor_tile', '#E2D7C2', 0.45); mFloorL = mat('floor_tile_alt', '#CDBFA6', 0.45)
mIron = mat('iron', '#2F3A33', 0.45, 0.6); mVent = mat('roster', '#E9E2D2', 0.9); mFascia = mat('fascia', '#F2EADA', 0.8); mGutter = mat('gutter', '#9AA3AB', 0.4, 0.5)

W, D, H = 6.4, 5.6, 2.9      # body width (x), depth (y, front = -y), wall height
TD = 1.6                     # teras depth
# plinth + body
box('plinth', (W + 0.2, D + 0.2, 0.32), (0, 0, 0.16), mBase, 0.02)
box('walls', (W, D, H), (0, 0, 0.32 + H / 2), mWall, 0.03)
box('wall_base_band', (W + 0.04, D + 0.04, 0.35), (0, 0, 0.32 + 0.175), mWallD, 0.01)
# teras floor with checker tiles
box('teras_slab', (W + 0.2, TD, 0.3), (0, -D / 2 - TD / 2, 0.15), mBase, 0.02)
for i in range(int(W / 0.4)):
    for j in range(int(TD / 0.4)):
        box(f'tile_{i}_{j}', (0.39, 0.39, 0.02), (-W / 2 + 0.2 + i * 0.4, -D / 2 - 0.2 - j * 0.4, 0.31), mFloor if (i + j) % 2 else mFloorL, 0.004)
box('step', (1.4, 0.4, 0.15), (-W * 0.18, -D / 2 - TD - 0.2, 0.075), mBase, 0.015)
# teras columns
for s in (-1, 1):
    box(f'col_{s}', (0.22, 0.22, 2.55), (s * (W / 2 - 0.2), -D / 2 - TD + 0.18, 0.3 + 1.275), mWallD, 0.025)
    box(f'col_cap_{s}', (0.3, 0.3, 0.1), (s * (W / 2 - 0.2), -D / 2 - TD + 0.18, 2.83), mFascia, 0.02)
# door: frame + panels
DX = -W * 0.18; fy = -D / 2 - 0.01
box('door_frame', (1.05, 0.12, 2.15), (DX, fy, 0.32 + 1.075), mWood, 0.015)
box('door', (0.88, 0.06, 2.0), (DX, fy - 0.04, 0.32 + 1.0), mWoodL, 0.01)
for k in range(3): box(f'door_panel_{k}', (0.62, 0.02, 0.48), (DX, fy - 0.075, 0.6 + k * 0.62), mWood, 0.01)
cyl('door_knob', 0.035, 0.05, (DX + 0.33, fy - 0.1, 1.3), mat('brass', '#C9A64A', 0.3, 0.9), rot=(math.pi / 2, 0, 0))
# windows with frames, mullions, sill, and a roster vent above
for k, wx in enumerate((W * 0.12, W * 0.32)):
    box(f'win_frame_{k}', (0.95, 0.12, 1.25), (wx, fy, 1.5), mWood, 0.015)
    box(f'win_recess_{k}', (0.8, 0.02, 1.1), (wx, fy - 0.065, 1.5), mat('dark', '#3A3028', 0.9), 0.0)
    box(f'win_glass_{k}', (0.8, 0.04, 1.1), (wx, fy - 0.075, 1.5), mGlass, 0.0)
    box(f'win_curtain_{k}', (0.34, 0.02, 1.0), (wx - 0.2, fy - 0.05, 1.5), mat('curtain', '#C9604F', 0.9), 0.0)
    box(f'win_mull_{k}', (0.05, 0.06, 1.1), (wx, fy - 0.1, 1.5), mWood, 0.005)
    box(f'win_trans_{k}', (0.8, 0.06, 0.05), (wx, fy - 0.1, 1.75), mWood, 0.005)
    box(f'win_sill_{k}', (1.1, 0.2, 0.07), (wx, fy - 0.08, 0.86), mFascia, 0.015)
    for b in range(5): box(f'win_bar_{k}_{b}', (0.02, 0.02, 1.1), (wx - 0.32 + b * 0.16, fy - 0.15, 1.5), mIron, 0.0)
for k, vx in enumerate((DX, W * 0.12, W * 0.32)):
    box(f'roster_{k}', (0.8, 0.08, 0.22), (vx, fy, 2.75), mVent, 0.01)
    for b in range(4): box(f'roster_hole_{k}_{b}', (0.12, 0.1, 0.12), (vx - 0.27 + b * 0.18, fy - 0.01, 2.75), mWallD, 0.01)
# ---- roof: gable along x, ridge along x; clay tiles as rows of curved strips ----
RISE, OV = 1.55, 0.45
L = math.hypot(D / 2 + OV, RISE); ang = math.atan2(RISE, D / 2 + OV)
top = 0.32 + H
for s in (-1, 1):                         # front (-y) and back (+y) slopes
    # deck
    o = box(f'roof_deck_{s}', (W + 2 * OV, L, 0.06), (0, s * (D / 2 + OV) / 2, top + RISE / 2), mRoofD, 0.0, rot=(-s * ang, 0, 0))
    # tile rows (curved strips made of half-cylinders)
    rows = int(L / 0.32)
    for r in range(rows):
        t = (r + 0.5) / rows; yy = s * (D / 2 + OV) * (1 - t); zz = top + RISE * t + 0.06
        bpy.ops.mesh.primitive_cylinder_add(radius=0.09, depth=W + 2 * OV, vertices=10, location=(0, yy, zz), rotation=(0, math.pi / 2, 0))
        c = bpy.context.active_object; c.name = f'tile_row_{s}_{r}'; c.scale = (1, 1, 1)
        # stack 2 strips per row so it reads as overlapping tiles; tilt with the slope
        c.rotation_euler = (0, math.pi / 2, 0); c.data.materials.append(mRoof if r % 2 else mat('roof_alt', shade(ROOF, -12), 0.75))
        bpy.ops.object.shade_smooth()
    # fascia board along the eave
    box(f'fascia_{s}', (W + 2 * OV + 0.1, 0.06, 0.22), (0, s * (D / 2 + OV), top - 0.06), mFascia, 0.01)
    box(f'gutter_{s}', (W + 2 * OV + 0.1, 0.14, 0.1), (0, s * (D / 2 + OV + 0.07), top - 0.17), mGutter, 0.02)
# gable walls (triangles) + ridge
for s in (-1, 1):
    bm = bmesh.new(); v = [bm.verts.new(p) for p in [(0, -D / 2, 0), (0, D / 2, 0), (0, 0, RISE)]]; bm.faces.new(v)
    me = bpy.data.meshes.new(f'gable_{s}'); bm.to_mesh(me); bm.free()
    g = bpy.data.objects.new(f'gable_{s}', me); sc.collection.objects.link(g); g.location = (s * W / 2, 0, top); me.materials.append(mWall)
    sol = g.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.12
    box(f'gable_vent_{s}', (0.06, 0.5, 0.3), (s * (W / 2 + 0.03), 0, top + RISE * 0.45), mVent, 0.01)
cyl('ridge', 0.14, W + 2 * OV + 0.2, (0, 0, top + RISE + 0.08), mRoofD, rot=(0, math.pi / 2, 0), v=12)
for s in (-1, 1): box(f'ridge_cap_{s}', (0.12, 0.36, 0.3), (s * (W / 2 + OV + 0.1), 0, top + RISE + 0.02), mRoofD, 0.02)
# teras awning (lean-to with tiles), supported by the columns
AW = TD + 0.35; aang = 0.22
box('awning_deck', (W + 0.5, AW, 0.06), (0, -D / 2 - AW / 2 + 0.05, 2.95 - math.sin(aang) * AW / 2), mRoofD, 0.0, rot=(aang, 0, 0))
for r in range(int(AW / 0.3)):
    t = (r + 0.5) / int(AW / 0.3)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.08, depth=W + 0.5, vertices=10, location=(0, -D / 2 - t * AW + 0.05, 2.99 - math.sin(aang) * t * AW), rotation=(0, math.pi / 2, 0))
    c = bpy.context.active_object; c.data.materials.append(mRoof if r % 2 else MATS['roof_alt']); bpy.ops.object.shade_smooth()
box('awning_fascia', (W + 0.55, 0.06, 0.18), (0, -D / 2 - AW + 0.05, 2.95 - math.sin(aang) * AW - 0.05), mFascia, 0.01)
# low fence + gate in front of the teras
FY = -D / 2 - TD - 0.9
for s in (-1, 1): box(f'fence_post_{s}', (0.22, 0.22, 1.0), (s * (W / 2 + 0.1), FY, 0.5), mWallD, 0.02)
for i in range(46):
    x = -W / 2 + 0.05 + i * (W / 45)
    if abs(x - DX) < 0.6: continue
    box(f'fence_bar_{i}', (0.025, 0.025, 0.8), (x, FY, 0.45), mIron, 0.0)
for zz in (0.18, 0.84): box(f'fence_rail_{zz}', (W, 0.04, 0.04), (0, FY, zz), mIron, 0.0)
# potted plants + plastic chairs on the teras
for k in range(3):
    px = W / 2 - 0.4 - k * 0.35
    cyl(f'pot_{k}', 0.13, 0.24, (px, -D / 2 - TD + 0.45, 0.42), mat('pot', '#9A5232', 0.8))
    for q in range(5):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=random.uniform(0.07, 0.12), location=(px + random.uniform(-0.08, 0.08), -D / 2 - TD + 0.45 + random.uniform(-0.08, 0.08), 0.62 + random.uniform(0, 0.15)))
        bpy.context.active_object.data.materials.append(mat('leaf', '#4C8A2E', 0.85))
chairC = mat('chair', '#C73A32', 0.45)
for k in range(2):
    cx = W * 0.22 + k * 0.5; cy = -D / 2 - 0.55
    box(f'chair_seat_{k}', (0.38, 0.38, 0.04), (cx, cy, 0.75), chairC, 0.015)
    box(f'chair_back_{k}', (0.38, 0.04, 0.34), (cx, cy + 0.18, 0.95), chairC, 0.015, rot=(-0.12, 0, 0))
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): cyl(f'chair_leg_{k}{a}{b}', 0.016, 0.44, (cx + a * 0.16, cy + b * 0.16, 0.52), chairC)
# electric meter box + small house number
box('meter_box', (0.25, 0.1, 0.35), (W / 2 - 0.35, fy - 0.03, 1.9), mat('meter', '#DADAD4', 0.5), 0.02)
box('house_number', (0.3, 0.02, 0.2), (DX + 0.75, fy - 0.03, 2.3), mat('plate', '#2E7D4F', 0.6), 0.01)

# ---- apply modifiers, join per material for a light GLB ----
bpy.ops.object.select_all(action='SELECT')
for o in bpy.context.selected_objects:
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
bpy.ops.object.join(); house = bpy.context.active_object; house.name = 'rumah_kampung'
tris = sum(len(p.vertices) - 2 for p in house.data.polygons)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True)

# ---- review render: warm sore light, EEVEE ----
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); g = bpy.context.active_object; g.data.materials.append(mat('ground', '#8A7A5E', 1))
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.5; sun.color = (1, 0.82, 0.62); sun.angle = math.radians(3)
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(55), 0, math.radians(-35))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.55, 0.62, 0.8, 1); bg.inputs['Strength'].default_value = 1.1
cam = bpy.data.cameras.new('cam'); cam.lens = 32; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co)
co.location = (6.5, -11.5, 3.2); d = Vector((0, -1.5, 1.8)) - co.location; co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); sc.camera = co
sc.render.engine = 'BLENDER_EEVEE'; sc.render.resolution_x = 900; sc.render.resolution_y = 700; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -0.3
sc.render.filepath = REV; bpy.ops.render.render(write_still=True)
print('RESULT', OUT, 'tris', tris)
