"""Studio lighting + camera + render helpers (Cycles CPU, OpenImageDenoise)."""
import math
import bpy
from mathutils import Vector
from common import new_mat, nodes, hexc

def setup_render(w, h, samples=48, path=None):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    cy = sc.cycles
    cy.device = 'CPU'
    cy.samples = samples
    cy.use_denoising = True
    cy.denoiser = 'OPENIMAGEDENOISE'
    cy.max_bounces = 3
    cy.diffuse_bounces = 2
    cy.glossy_bounces = 2
    cy.transmission_bounces = 2
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    cy.sample_clamp_indirect = 4
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.03
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    # flat, low-contrast 'animated film' look instead of a filmic/photographic curve
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.0
    sc.view_settings.gamma = 1.0
    if path:
        sc.render.filepath = path

def world(color='#d9d3c8', strength=0.55):
    w = bpy.data.worlds.get('Studio') or bpy.data.worlds.new('Studio')
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = hexc(color)
    bg.inputs['Strength'].default_value = strength

def backdrop(coll, color='#cfc8bb'):
    """Seamless cyclorama floor+wall."""
    import bmesh
    bm = bmesh.new()
    prof = [(-6, 3.5), (-6, 0.0)] + [(-6 + 0.0, 0.0)]
    # simple L-curve: floor from y=+1 to y=-3, then a quarter-circle up the wall
    pts = []
    for i in range(0, 7):
        pts.append((1.0 - i * 0.0, -0.0))
    rows = []
    path = [(0.0, 3.0)]
    n = 18
    r = 1.2
    path = [(y, 0.0) for y in (-4.0, -3.0, -2.0, -1.0, 0.0, 1.0, 1.4)]
    path += [(1.4 + r * math.sin(a * math.pi / 2 / n), r * (1 - math.cos(a * math.pi / 2 / n))) for a in range(1, n + 1)]
    path += [(1.4 + r, r + 0.5 * k) for k in range(1, 8)]
    # path is in (y,z); we want floor extends toward -y (camera) and the wall at +y
    rows = []
    xs = [-5, 5]
    for (y, z) in path:
        rows.append([bm.verts.new((x, y, z)) for x in xs])
    for a, b in zip(rows[:-1], rows[1:]):
        bm.faces.new((a[0], a[1], b[1], b[0]))
    me = bpy.data.meshes.new('Backdrop')
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new('Backdrop', me)
    coll.objects.link(o)
    m = new_mat('Backdrop', hexc(color), rough=0.9)
    o.data.materials.append(m)
    return o

def area(coll, name, loc, target, size, energy, color='#ffffff', shape='RECTANGLE', sy=None):
    d = bpy.data.lights.new(name, 'AREA')
    d.shape = shape
    d.size = size
    if sy:
        d.size_y = sy
    d.energy = energy
    d.color = hexc(color)[:3]
    o = bpy.data.objects.new(name, d)
    coll.objects.link(o)
    o.location = loc
    direction = Vector(target) - Vector(loc)
    o.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    return o

def three_point(coll, center=(0, 0, 1.0), scale=1.0, key_e=900, fill_e=260, rim_e=500):
    c = Vector(center)
    k = area(coll, 'Key', c + Vector((-2.2, -3.0, 1.6)) * scale, c, 4.2 * scale, key_e * scale * scale, '#fff1e2')
    f = area(coll, 'Fill', c + Vector((2.8, -2.6, 0.2)) * scale, c, 5.0 * scale, fill_e * scale * scale, '#e8edff')
    r = area(coll, 'Rim', c + Vector((1.4, 2.4, 1.8)) * scale, c, 1.8 * scale, rim_e * scale * scale, '#cfe6ff')
    r2 = area(coll, 'Rim2', c + Vector((-2.4, 2.0, 1.2)) * scale, c, 1.6 * scale, rim_e * 0.7 * scale * scale, '#ffe2c0')
    return k, f, r, r2

def camera(coll, loc, target, lens=85, name='Cam'):
    d = bpy.data.cameras.new(name)
    d.lens = lens
    d.sensor_width = 36
    d.clip_start = 0.05
    d.clip_end = 50
    o = bpy.data.objects.new(name, d)
    coll.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    return o

def render(path=None):
    if path:
        bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
