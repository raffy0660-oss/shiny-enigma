"""Shared helpers for building Dr. Timo with bpy (Blender as a Python module).

Conventions (Blender): Z up, character faces -Y, character's left = +X, metres.
"""
import math
import bpy
import bmesh
import numpy as np
from mathutils import Vector

# ---------- numeric helpers (vectorised) ----------
def sm(x, a, b):
    t = np.clip((np.asarray(x) - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)

def gau(x, s):
    return np.exp(-0.5 * (np.asarray(x) / s) ** 2)

def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)

def nrm(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

# ---------- scene ----------
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = 'METRIC'
    return sc

def collection(name):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if c.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(c)
    return c

def link(obj, coll):
    coll.objects.link(obj)
    return obj

def mesh_from_bm(bm, name):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    me.update()
    return me

def smooth(obj, angle=None):
    for p in obj.data.polygons:
        p.use_smooth = True
    if angle is not None and hasattr(obj.data, 'use_auto_smooth'):
        obj.data.use_auto_smooth = True

def add_subsurf(obj, levels=1, render=2):
    m = obj.modifiers.new('Subsurf', 'SUBSURF')
    m.levels = levels
    m.render_levels = render
    return m

# ---------- materials ----------
def new_mat(name, color=(0.5, 0.5, 0.5, 1), rough=0.5, metal=0.0, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    for k, v in kw.items():
        key = k.replace('_', ' ')
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = v
    return m

def nodes(m):
    return m.node_tree.nodes, m.node_tree.links

def hexc(h, a=1.0):
    h = h.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    # sRGB -> linear
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), a)

# ---------- geometry builders ----------
def loft(name, pts, radii, n=18, cap=True, twist=None):
    """Tube through points with per-ring (rx, ry) radii. Returns a bpy mesh."""
    pts = [Vector(p) for p in pts]
    bm = bmesh.new()
    rings = []
    prev_n = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        ref = Vector((0, -1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
        side = t.cross(ref).normalized()
        up = side.cross(t).normalized()
        rx, ry = radii[i]
        ring = []
        for k in range(n):
            a = 2 * math.pi * k / n
            ring.append(bm.verts.new(p + side * (math.cos(a) * rx) + up * (math.sin(a) * ry)))
        rings.append(ring)
    for r0, r1 in zip(rings[:-1], rings[1:]):
        for k in range(n):
            bm.faces.new((r0[k], r0[(k + 1) % n], r1[(k + 1) % n], r1[k]))
    if cap:
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = mesh_from_bm(bm, name)
    bm.free()
    return me

def make_obj(name, me, coll, loc=(0, 0, 0), mats=()):
    o = bpy.data.objects.new(name, me)
    link(o, coll)
    o.location = loc
    for m in mats:
        o.data.materials.append(m)
    return o
