"""Dr. Timo - head, face, eyes, mouth interior, ears and facial-expression shape keys.

The head is ONE clean quad mesh (a tan-warped cube-sphere, ~4.5 mm quads on the face):
  * facial landmarks are sculpted procedurally (brow ridge, nose, cheekbones, lips, chin ...)
  * eye and mouth openings are real holes with pockets behind them (so lids/lips can move)
  * brows and lips are material regions that live on the same mesh -> they follow every expression
Head-local coordinates: origin = head centre, face towards -Y.
"""
import math
import bpy
import bmesh
import numpy as np
from mathutils import Vector
from common import (sm, gau, smin, nrm, new_mat, nodes, hexc, mesh_from_bm, make_obj,
                    link, add_subsurf)

# ---- head proportions (metres) ----
A, B, C = 0.0880, 0.0960, 0.1120        # ellipsoid semi-axes x, y(depth), z
EX, EZ = 0.0390, 0.002                  # eye centre (x, z)
EW, EHU, EHL = 0.0190, 0.0108, 0.0088   # eye opening half-width / upper / lower half-height
EYE_R = 0.0205                          # eyeball radius
LID_T = 0.0016                          # lid thickness over the eyeball
MZ, MW = -0.0630, 0.0280                # mouth centre height, half-width
MH = 0.0013                             # neutral half-gap of the mouth slit

HE = (EHU + EHL) / 2                    # average eye half-height
MAT = dict(skin=0, brow=1, lips=2, lash=3, mouth=4, socket=5)


# =========================================================== shape
def cube_sphere(cuts=36):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    bm.verts.ensure_lookup_table()
    for v in bm.verts:
        c = Vector([math.tan(a * math.pi / 4) for a in v.co])
        v.co = c.normalized()
    return bm


def bump(P, N, cx, cz, sx, sz, amp, d=None, fmin=0.025, fmax=0.06):
    """Gaussian bump on the front of the head, displaced along N (or a fixed direction d)."""
    w = np.exp(-0.5 * (((P[:, 0] - cx) / sx) ** 2 + ((P[:, 2] - cz) / sz) ** 2))
    w = w * sm(-P[:, 1], fmin, fmax)
    dirv = N if d is None else np.asarray(d, float)[None, :]
    P += (amp * w)[:, None] * dirv
    return w


def base_shape(D):
    x, y, z = D[:, 0], D[:, 1], D[:, 2]
    px, py, pz = A * x, B * y, C * z
    front = np.clip(-y, 0, 1)
    t = np.clip((-pz - 0.005) / (C - 0.005), 0, 1)
    px = px * (1 - 0.20 * t ** 1.35)                     # round, soft jaw (friendly)
    py = py * (1 - 0.08 * t) - 0.008 * (t ** 2) * front
    px = px * (1 + 0.03 * gau(pz + 0.050, 0.03) * (1 - 0.5 * front))
    return np.stack([px, py, pz], 1)


def brow_weight(P, side):
    """Soft 0..1 mask of the eyebrow shape (thick, slightly arched, flicked-up outer tip)."""
    path = np.array([[0.014, 0.0245], [0.030, 0.0335], [0.048, 0.0365], [0.065, 0.0325], [0.075, 0.0262]])
    half = np.array([0.0062, 0.0074, 0.0070, 0.0050, 0.0020])
    px, pz = side * P[:, 0], P[:, 2]
    best = np.full(len(P), 9.0)
    for i in range(len(path) - 1):
        a, b = path[i], path[i + 1]
        ab = b - a
        ap = np.stack([px - a[0], pz - a[1]], 1)
        tt = np.clip((ap @ ab) / (ab @ ab), 0, 1)
        proj = a[None, :] + tt[:, None] * ab[None, :]
        dist = np.hypot(px - proj[:, 0], pz - proj[:, 1])
        h = half[i] + (half[i + 1] - half[i]) * tt
        best = np.minimum(best, dist / h)
    w = 1 - sm(best, 0.78, 1.18)
    return w * (side * P[:, 0] > 0.002) * sm(-P[:, 1], 0.03, 0.06)


def sculpt(D):
    P = base_shape(D)
    # normals of the ellipsoid, used for "along the surface" bumps
    N = nrm(np.stack([P[:, 0] / A ** 2, P[:, 1] / B ** 2, P[:, 2] / C ** 2], 1))
    FWD = (0, -1, 0)
    for s in (-1, 1):
        bump(P, N, s * 0.044, 0.027, 0.028, 0.010, 0.0035)            # brow ridge
        bump(P, N, s * EX, EZ, 0.024, 0.020, -0.0030)                 # eye socket
        bump(P, N, s * EX, EZ - 0.025, 0.016, 0.007, -0.0010)         # under-eye hollow
        bump(P, N, s * 0.060, -0.020, 0.024, 0.022, 0.0075)           # cheekbone
        bump(P, N, s * 0.054, -0.040, 0.027, 0.022, 0.0080)           # cheek (full, friendly)
        bump(P, N, s * 0.016, -0.030, 0.009, 0.009, 0.0045, FWD)      # nose wing
        bump(P, N, s * 0.0085, -0.0375, 0.005, 0.0045, -0.0025)        # nostril
        bump(P, N, s * 0.034, -0.046, 0.0050, 0.012, -0.0015)         # nasolabial fold
        bump(P, N, s * 0.0365, MZ + 0.001, 0.0055, 0.0055, -0.0025)       # smile dimple
        bump(P, N, s * 0.076, 0.012, 0.012, 0.020, -0.0020)           # temple
        bump(P, N, s * 0.0085, MZ + 0.0125, 0.0050, 0.0050, 0.0012)         # philtrum ridge
    # nose: long straight bridge, rounded distinctive tip
    for z, amp, sx, sz in [(0.016, 0.0012, 0.011, 0.010), (0.002, 0.0030, 0.0105, 0.010),
                            (-0.010, 0.0058, 0.0100, 0.010), (-0.020, 0.0078, 0.0105, 0.009),
                            (-0.028, 0.0085, 0.0115, 0.0085)]:
        bump(P, N, 0, z, sx, sz, amp, FWD)
    bump(P, N, 0, -0.0275, 0.0085, 0.0070, 0.0035, FWD)               # soft round tip
    bump(P, N, 0, 0.0, 0.0075, 0.018, 0.0012, FWD)                    # bridge definition
    bump(P, N, 0, MZ + 0.0075, 0.022, 0.0075, 0.0045)                     # upper lip pad
    bump(P, N, 0, MZ - 0.0090, 0.021, 0.0075, 0.0058)                     # lower lip pad
    bump(P, N, 0, MZ - 0.0215, 0.019, 0.0040, -0.0020)                    # mentolabial groove
    bump(P, N, 0, -0.0950, 0.026, 0.016, 0.0070)                      # soft chin
    bump(P, N, 0, MZ - 0.0275, 0.0045, 0.0045, -0.0015)                   # tiny chin dimple
    bump(P, N, 0, 0.060, 0.046, 0.030, 0.0050)                        # forehead
    # eyebrows: raised thick pads
    wb = {}
    for s in (-1, 1):
        wb[s] = brow_weight(P, s)
        P += (0.0022 * wb[s])[:, None] * N
    return P, N


# =========================================================== eye shells
def eye_centres(P):
    """3D eyeball centres, derived from the sculpted surface (ball sits Ey = surface + 12 mm)."""
    out = {}
    for s in (-1, 1):
        d = np.hypot(P[:, 0] - s * EX, P[:, 2] - EZ)
        d[P[:, 1] > 0] = 9
        i = int(np.argmin(d))
        out[s] = np.array([s * EX, P[i, 1] + 0.0135, EZ])
    return out


def shell_y(Ec, x, z):
    d2 = (x - Ec[0]) ** 2 + (z - Ec[2]) ** 2
    R = EYE_R + LID_T
    inside = d2 < R * R
    y = np.where(inside, Ec[1] - np.sqrt(np.maximum(R * R - d2, 0)), 9.0)
    return y


def conform(P, E, mask=None):
    """Push skin around each eye forward so it wraps the eyeball (soft-min with the shell)."""
    Q = P.copy()
    for s in (-1, 1):
        ys = shell_y(E[s], Q[:, 0], Q[:, 2])
        ysafe = np.where(ys > 8, Q[:, 1] + 1.0, ys)
        ny = smin(Q[:, 1], ysafe, 0.0014)
        use = (ys < 8) & (Q[:, 1] < -0.040)      # front of the head only (never the back of the skull)
        if mask is not None:
            use &= mask
        Q[:, 1] = np.where(use, ny, Q[:, 1])
    return Q


def eye_shape(s, theta):
    """Almond opening in head space (x,z), s = side. Outer corner slightly raised."""
    c, sn = np.cos(theta), np.sin(theta)
    h = np.where(sn >= 0, EHU, EHL)
    xo, zo = EW * c, h * sn
    x = s * (EX + xo)
    z = EZ + zo + 0.07 * xo
    return x, z


def mouth_shape(theta, hu=MH, hl=MH):
    c, sn = np.cos(theta), np.sin(theta)
    h = np.where(sn >= 0, hu, hl)
    x = MW * c
    z = MZ + h * sn + 0.0030 * c * c      # corners lifted: a permanent, friendly half-smile
    return x, z


# =========================================================== build mesh
def order_loop(edges):
    adj = {}
    for e in edges:
        for v in e.verts:
            adj.setdefault(v, []).append(e)
    start = edges[0].verts[0]
    loop, prev, cur = [start], None, start
    while True:
        nxt = None
        for e in adj[cur]:
            o = e.other_vert(cur)
            if o is not prev and (o not in loop or o is start):
                nxt = o
                break
        if nxt is None or nxt is start:
            break
        loop.append(nxt)
        prev, cur = cur, nxt
    return loop


def split_loops(edges):
    edges = list(edges)
    loops = []
    while edges:
        comp = [edges.pop()]
        grew = True
        while grew:
            grew = False
            vs = {v for e in comp for v in e.verts}
            for e in edges[:]:
                if e.verts[0] in vs or e.verts[1] in vs:
                    comp.append(e)
                    edges.remove(e)
                    grew = True
        loops.append(order_loop(comp))
    return loops


def build_head_mesh(cuts=36):
    bm = cube_sphere(cuts)
    D = np.array([v.co[:] for v in bm.verts])
    P, N = sculpt(D)
    E = eye_centres(P)
    P = conform(P, E)
    for v, p in zip(bm.verts, P):
        v.co = Vector(p)
    bm.faces.ensure_lookup_table()

    # --- cut holes: faces whose centre falls in the eye / mouth regions
    def centre(f):
        return np.array(f.calc_center_median()[:])
    kill = []
    for f in bm.faces:
        c = centre(f)
        if c[1] > -0.03:
            continue
        for s in (-1, 1):
            if ((c[0] - s * EX) / (EW - 0.0015)) ** 2 + ((c[2] - (EZ + 0.07 * (c[0] - s * EX) * s)) / (HE - 0.0012)) ** 2 < 1.0:
                kill.append(f)
        if (c[0] / (MW - 0.0010)) ** 2 + ((c[2] - MZ) / 0.0050) ** 2 < 1.0:
            kill.append(f)
    bmesh.ops.delete(bm, geom=list(set(kill)), context='FACES')
    bm.verts.ensure_lookup_table()
    loops = split_loops([e for e in bm.edges if len(e.link_faces) == 1])
    pockets = {}

    for L in loops:
        cen = np.mean([v.co[:] for v in L], axis=0)
        kind = ('mouth' if abs(cen[0]) < 0.01 else ('eyeL' if cen[0] > 0 else 'eyeR'))
        n = len(L)
        # direction of travel and start angle -> evenly re-spaced ring
        if kind == 'mouth':
            cx, cz = 0.0, MZ
            th = [math.atan2((v.co.z - cz) / 0.003, (v.co.x - cx) / MW) for v in L]
        else:
            s = 1 if kind == 'eyeL' else -1
            cx, cz = s * EX, EZ
            th = [math.atan2((v.co.z - cz) / HE, (v.co.x - cx) * s / EW) for v in L]
        th = np.unwrap(th)
        direction = 1 if th[-1] > th[0] else -1
        t0 = th[0]
        for i, v in enumerate(L):
            t = t0 + direction * 2 * math.pi * i / n
            if kind == 'mouth':
                x, z = mouth_shape(t)
                v.co.x, v.co.z = float(x), float(z)
            else:
                x, z = eye_shape(s, t)
                v.co.x, v.co.z = float(x), float(z)
                Ec = E[s]
                v.co.y = float(shell_y(Ec, v.co.x, v.co.z))
        pockets[kind] = L

    # --- relax the skin around the holes a little (removes stair-stepping)
    hole_verts = {v for L in loops for v in L}
    ring = set()
    for v in hole_verts:
        for e in v.link_edges:
            ring.add(e.other_vert(v))
    ring -= hole_verts
    ring2 = set()
    for v in ring:
        for e in v.link_edges:
            ring2.add(e.other_vert(v))
    ring2 -= hole_verts | ring
    for it in range(2):
        for grp, f in ((ring, 0.55), (ring2, 0.3)):
            new = {}
            for v in grp:
                nb = [e.other_vert(v).co for e in v.link_edges]
                avg = sum(nb, Vector()) / len(nb)
                new[v] = v.co.lerp(avg, f)
            for v, c in new.items():
                if abs(v.co.x) < 0.001 and False:
                    continue
                v.co = c

    # --- pockets behind the holes
    rim_faces, pocket_faces = [], {'eye': [], 'mouth': []}
    spec = {
        'eye': [(0.0045, 0.96), (0.0120, 0.80), (0.0220, 0.45)],
        'mouth': [(0.0030, 0.97), (0.0100, 0.90), (0.0260, 0.75), (0.0420, 0.55)],
    }
    for kind, L in pockets.items():
        key = 'mouth' if kind == 'mouth' else 'eye'
        c = Vector(np.mean([v.co[:] for v in L], axis=0))
        prev = L
        for ri, (dy, sc) in enumerate(spec[key]):
            ring_v = [bm.verts.new(Vector((c.x + (L[i].co.x - c.x) * sc, L[i].co.y + dy, c.z + (L[i].co.z - c.z) * sc)))
                      for i in range(len(L))]
            for i in range(len(L)):
                f = bm.faces.new((prev[i], prev[(i + 1) % len(L)], ring_v[(i + 1) % len(L)], ring_v[i]))
                (rim_faces if ri == 0 else pocket_faces[key]).append(f)
            prev = ring_v
        pocket_faces[key].append(bm.faces.new(prev))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # --- material regions
    bm.faces.ensure_lookup_table()
    Pn = np.array([v.co[:] for v in bm.verts])
    wbs = {s: brow_weight(Pn, s) for s in (-1, 1)}
    idx = {v: i for i, v in enumerate(bm.verts)}
    rimset, pset = set(rim_faces), {f for k in pocket_faces for f in pocket_faces[k]}
    mouth_set = set(pocket_faces['mouth'])
    for f in bm.faces:
        c = centre(f)
        m = MAT['skin']
        if f in rimset:
            m = MAT['lash']
        elif f in mouth_set:
            m = MAT['mouth']
        elif f in pset:
            m = MAT['socket']
        f.material_index = m
    return bm, E


# =========================================================== materials
def make_materials():
    mats = {}
    # --- skin (subsurface, painted blush through the 'Col' colour attribute)
    skin = new_mat('Timo_Skin', hexc('#c48a62'), rough=0.78)
    n, l = nodes(skin)
    b = n['Principled BSDF']
    b.inputs['Subsurface Weight'].default_value = 0.0
    b.inputs['Subsurface Radius'].default_value = (0.9, 0.35, 0.18)
    b.inputs['Subsurface Scale'].default_value = 0.012
    b.inputs['Specular IOR Level'].default_value = 0.12
    col = n.new('ShaderNodeAttribute'); col.attribute_name = 'Col'
    l.new(col.outputs['Color'], b.inputs['Base Color'])
    noise = n.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 900; noise.inputs['Detail'].default_value = 6
    bump_n = n.new('ShaderNodeBump'); bump_n.inputs['Strength'].default_value = 0.0
    bump_n.inputs['Distance'].default_value = 0.0004
    tc = n.new('ShaderNodeTexCoord')
    l.new(tc.outputs['Object'], noise.inputs['Vector'])
    l.new(noise.outputs['Fac'], bump_n.inputs['Height'])
    l.new(bump_n.outputs['Normal'], b.inputs['Normal'])
    mats['skin'] = skin

    # --- brows
    brow = new_mat('Timo_Brow', hexc('#2a1a12'), rough=0.85)
    n, l = nodes(brow)
    b = n['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = 0.1
    noise = n.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 1400; noise.inputs['Detail'].default_value = 3
    mapn = n.new('ShaderNodeMapping'); mapn.inputs['Scale'].default_value = (1.0, 0.25, 2.5)   # streaks
    tc = n.new('ShaderNodeTexCoord')
    l.new(tc.outputs['Object'], mapn.inputs['Vector']); l.new(mapn.outputs['Vector'], noise.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = hexc('#1b100b'); ramp.color_ramp.elements[1].color = hexc('#4a2c1c')
    ramp.color_ramp.elements[0].position = 0.35; ramp.color_ramp.elements[1].position = 0.65
    l.new(noise.outputs['Fac'], ramp.inputs['Fac']); l.new(ramp.outputs['Color'], b.inputs['Base Color'])
    bn = n.new('ShaderNodeBump'); bn.inputs['Strength'].default_value = 0.5; bn.inputs['Distance'].default_value = 0.0006
    l.new(noise.outputs['Fac'], bn.inputs['Height']); l.new(bn.outputs['Normal'], b.inputs['Normal'])
    mats['brow'] = brow

    lips = new_mat('Timo_Lips', hexc('#b0584a'), rough=0.7)
    n, l = nodes(lips)
    n['Principled BSDF'].inputs['Subsurface Weight'].default_value = 0.0
    n['Principled BSDF'].inputs['Subsurface Radius'].default_value = (1.0, 0.25, 0.15)
    n['Principled BSDF'].inputs['Subsurface Scale'].default_value = 0.008
    n['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.15
    mats['lips'] = lips
    mats['lash'] = new_mat('Timo_LashLine', hexc('#1d1210'), rough=0.9)
    mats['mouth'] = new_mat('Timo_MouthInner', hexc('#5a1f22'), rough=0.8)
    mats['socket'] = new_mat('Timo_Socket', hexc('#3a1f18'), rough=0.9)

    # --- eyeball: procedural iris (amber core, teal-green outer, dark limbal ring), glossy coat
    eye = new_mat('Timo_Eye', hexc('#f2efe8'), rough=0.45)
    n, l = nodes(eye)
    b = n['Principled BSDF']
    b.inputs['Coat Weight'].default_value = 0.35
    b.inputs['Coat Roughness'].default_value = 0.12
    b.inputs['Specular IOR Level'].default_value = 0.2
    tc = n.new('ShaderNodeTexCoord')
    nm = n.new('ShaderNodeVectorMath'); nm.operation = 'NORMALIZE'
    l.new(tc.outputs['Object'], nm.inputs[0])
    dot = n.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = (0, -1, 0)
    l.new(nm.outputs['Vector'], dot.inputs[0])
    ac = n.new('ShaderNodeMath'); ac.operation = 'ARCCOSINE'
    l.new(dot.outputs['Value'], ac.inputs[0])
    sc = n.new('ShaderNodeMath'); sc.operation = 'DIVIDE'; sc.inputs[1].default_value = 0.66  # iris angular radius (rad)
    l.new(ac.outputs['Value'], sc.inputs[0])          # sc = 0 at pole, 1 at iris edge
    # fibres: noise in polar-ish coordinates
    sep = n.new('ShaderNodeSeparateXYZ'); l.new(nm.outputs['Vector'], sep.inputs[0])
    ang = n.new('ShaderNodeMath'); ang.operation = 'ARCTAN2'
    l.new(sep.outputs['X'], ang.inputs[0]); l.new(sep.outputs['Z'], ang.inputs[1])
    comb = n.new('ShaderNodeCombineXYZ')
    mulA = n.new('ShaderNodeMath'); mulA.operation = 'MULTIPLY'; mulA.inputs[1].default_value = 9.0
    l.new(ang.outputs['Value'], mulA.inputs[0])
    l.new(mulA.outputs['Value'], comb.inputs['X']); l.new(sc.outputs['Value'], comb.inputs['Y'])
    fib = n.new('ShaderNodeTexNoise'); fib.inputs['Scale'].default_value = 5; fib.inputs['Detail'].default_value = 4
    l.new(comb.outputs['Vector'], fib.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB')
    el = ramp.color_ramp.elements
    el[0].position, el[0].color = 0.0, hexc('#050403')
    el[1].position, el[1].color = 1.0, hexc('#f2efe8')
    e1 = el.new(0.17); e1.color = hexc('#050403')
    e2 = el.new(0.23); e2.color = hexc('#d28a2a')
    e3 = el.new(0.52); e3.color = hexc('#9a6a22')
    e4 = el.new(0.75); e4.color = hexc('#3f8d78')
    e5 = el.new(0.93); e5.color = hexc('#14302a')
    e6 = el.new(0.995); e6.color = hexc('#14302a')
    l.new(sc.outputs['Value'], ramp.inputs['Fac'])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[0].default_value = 0.35
    l.new(fib.outputs['Fac'], mix.inputs[0])
    l.new(ramp.outputs['Color'], mix.inputs[6]); mix.inputs[7].default_value = hexc('#c8a050')
    l.new(mix.outputs[2], b.inputs['Base Color'])
    mats['eye'] = eye

    mats['tooth'] = new_mat('Timo_Teeth', hexc('#ece3cf'), rough=0.6)
    mats['tongue'] = new_mat('Timo_Tongue', hexc('#a64a50'), rough=0.75)
    return mats


def paint_skin(me, P):
    """Per-vertex skin tint: cheeks, nose, ears, eye bags, chin warm; forehead slightly lighter."""
    base = np.array(hexc('#c28a62')[:3])
    red = np.array(hexc('#d9735a')[:3])
    dark = np.array(hexc('#8a5646')[:3])
    cols = np.tile(base, (len(P), 1))
    def blend(w, c, k=1.0):
        w = np.clip(w * k, 0, 1)[:, None]
        cols[:] = cols * (1 - w) + c[None, :] * w
    fr = sm(-P[:, 1], 0.03, 0.07)
    for s in (-1, 1):
        blend(gau(np.hypot(P[:, 0] - s * 0.056, P[:, 2] + 0.032), 0.022) * fr, red, 0.6)      # cheeks
        blend(gau(np.hypot(P[:, 0] - s * EX, P[:, 2] - (EZ - 0.021)), 0.011) * fr, dark, 0.22)  # eye bags
    blend(gau(np.hypot(P[:, 0], P[:, 2] + 0.027), 0.014) * fr, red, 0.5)                      # nose tip
    blend(gau(np.hypot(P[:, 0], P[:, 2] + 0.095), 0.02) * fr, red, 0.18)                       # chin
    # eyebrows (thick, dark) and lips: soft-edged colour masks -> smooth after subdivision
    browc = np.array(hexc('#2b1b13')[:3]); lipc = np.array(hexc('#b8604f')[:3])
    for s_ in (-1, 1):
        wbm = sm(brow_weight(P, s_), 0.18, 0.80)
        blend(wbm, browc, 1.0)
    u = P[:, 0] / (MW + 0.0035); v = (P[:, 2] - MZ) / 0.0105
    lipw = (1 - sm(np.hypot(u, v), 0.78, 1.0)) * sm(-P[:, 1], 0.03, 0.07)
    blend(lipw, lipc, 1.0)
    cols = np.clip(cols, 0, 1)
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    rgba = np.concatenate([cols, np.ones((len(P), 1))], 1)
    ca.data.foreach_set('color', rgba.ravel())


# =========================================================== expressions
class Face:
    """Pre-computed masks so every expression is a few vectorised lines."""
    def __init__(self, P, E):
        self.P = P
        self.E = E
        x, y, z = P[:, 0], P[:, 1], P[:, 2]
        self.front = sm(-y, -0.005, 0.05)
        self.side = np.sign(x)
        # eyes: normalised radius from each eye
        self.eye = {}
        for s in (-1, 1):
            u = (x - s * EX) * s / EW
            v = (z - EZ) / HE
            r = np.hypot(u, v)
            near = (1 - sm(r, 1.15, 2.1)) * (self.side == s)
            self.eye[s] = dict(r=r, near=near, v=v, u=u)
        # brows
        self.brow = {s: brow_weight(P, s) for s in (-1, 1)}
        self.browzone = {s: np.exp(-0.5 * (((x - s * 0.042) / 0.032) ** 2 + ((z - 0.033) / 0.024) ** 2)) * (self.side == s) * self.front
                         for s in (-1, 1)}
        self.tx = np.clip((np.abs(x) - 0.012) / 0.052, 0, 1)   # 0 inner -> 1 outer brow
        # mouth
        dist = (MZ - z) - 0.015 * sm(np.abs(x), MW + 0.001, 0.064)
        self.below = sm(dist, -0.0005, 0.0013) * (1 - sm(np.abs(x), 0.040, 0.088)) * sm(-y, -0.03, 0.04)
        self.corner = {s: gau(np.hypot(x - s * MW, z - MZ), 0.0105) * self.front for s in (-1, 1)}
        self.cornerwide = {s: gau(np.hypot(x - s * MW, z - MZ), 0.020) * self.front for s in (-1, 1)}
        self.cheek = {s: gau(np.hypot(x - s * 0.054, z + 0.030), 0.024) * self.front for s in (-1, 1)}
        self.upper = sm(z - MZ, 0.0, 0.0013) * (1 - sm(z - MZ, 0.0013, 0.016)) * gau(x, 0.032) * self.front
        self.lowerlip = sm(MZ - z, 0.0, 0.0013) * (1 - sm(MZ - z, 0.0013, 0.016)) * gau(x, 0.030) * self.front
        self.mouthzone = gau(np.hypot(x, z - MZ), 0.034) * self.front
        self.nosewing = {s: gau(np.hypot(x - s * 0.017, z + 0.030), 0.011) * self.front for s in (-1, 1)}

    def zero(self):
        return np.zeros_like(self.P)

    # ---- atomic operations: return displacement arrays
    def brow_move(self, s, inner=0.0, outer=0.0, pinch=0.0):
        d = self.zero()
        w = self.browzone[s] * (0.55 + 0.45 * self.brow[s])
        d[:, 2] = w * (inner * (1 - self.tx) + outer * self.tx)
        d[:, 0] = -s * w * pinch * (1 - self.tx)
        d[:, 1] = -0.2 * np.abs(d[:, 2])
        return d

    def lids(self, s, up=0.0, lo=0.0):
        """up/lo > 0 closes the upper/lower lid towards the eye line; < 0 opens it."""
        d = self.zero()
        e = self.eye[s]
        dz = self.P[:, 2] - EZ
        f = e['near']
        upper = (dz > 0)
        d[:, 2] = np.where(upper, -dz * up * f, -dz * lo * f)
        return d

    def jaw(self, amt, swing=0.0):
        d = self.zero()
        w = self.below
        d[:, 2] = -amt * w
        d[:, 1] = 0.22 * amt * w
        d[:, 0] = swing * w
        return d

    def corners(self, s, up=0.0, out=0.0, back=0.0):
        d = self.zero()
        w = self.corner[s]; wc = self.cornerwide[s]
        d[:, 2] = up * w + 0.45 * up * (wc - w)
        d[:, 0] = s * (out * w + 0.4 * out * (wc - w))
        d[:, 1] = back * w
        return d

    def cheeks(self, s, up=0.0):
        d = self.zero()
        w = self.cheek[s]
        d[:, 2] = up * w
        d[:, 1] = -0.25 * up * w
        return d

    def lips(self, upper=0.0, lower=0.0, narrow=0.0):
        d = self.zero()
        d[:, 2] = upper * self.upper + lower * self.lowerlip
        d[:, 0] = -narrow * np.sign(self.P[:, 0]) * np.minimum(np.abs(self.P[:, 0]), MW) / MW * self.mouthzone
        return d

    def nose(self, s, up=0.0):
        d = self.zero()
        d[:, 2] = up * self.nosewing[s]
        return d


def expression_defs(F):
    """name -> displacement array. Values in metres; hand-tuned for readable, slightly exaggerated acting."""
    def S(*ds):
        return sum(ds)
    L, R = 1, -1   # character's left (+x) and right (-x)
    X = {}
    X['Blink'] = S(F.lids(L, 1.0, 0.45), F.lids(R, 1.0, 0.45))
    X['Curious'] = S(F.brow_move(R, 0.0125, 0.0100), F.brow_move(L, -0.0040, -0.0010, pinch=0.003),
                     F.lids(R, -0.12, 0.0), F.lids(L, 0.14, 0.08),
                     F.corners(L, 0.0042, 0.0016), F.corners(R, 0.0008), F.jaw(0.0016, 0.0))
    X['Surprised'] = S(F.brow_move(L, 0.0105, 0.0120), F.brow_move(R, 0.0105, 0.0120),
                       F.lids(L, -0.20, -0.04), F.lids(R, -0.20, -0.04),
                       F.jaw(0.0150), F.corners(L, -0.0006, -0.0032), F.corners(R, -0.0006, -0.0032),
                       F.lips(upper=0.0016, lower=-0.0008, narrow=0.0030))
    X['Shocked'] = S(F.brow_move(L, 0.0170, 0.0150, pinch=-0.0025), F.brow_move(R, 0.0170, 0.0150, pinch=-0.0025),
                     F.lids(L, -0.34, -0.10), F.lids(R, -0.34, -0.10),
                     F.jaw(0.0330), F.corners(L, -0.0030, -0.0058), F.corners(R, -0.0030, -0.0058),
                     F.lips(upper=0.0030, lower=-0.0020, narrow=0.0050),
                     F.nose(L, 0.0030), F.nose(R, 0.0030))
    X['Confused'] = S(F.brow_move(L, 0.0125, 0.0060, pinch=0.0), F.brow_move(R, -0.0060, 0.0020, pinch=0.0035),
                      F.lids(R, 0.20, 0.12), F.lids(L, -0.05),
                      F.corners(L, 0.0058, 0.0010), F.corners(R, -0.0062, -0.0012),
                      F.jaw(0.0040, swing=-0.0030), F.nose(R, 0.0030))
    X['Excited'] = S(F.brow_move(L, 0.0080, 0.0100), F.brow_move(R, 0.0080, 0.0100),
                     F.lids(L, -0.10, 0.18), F.lids(R, -0.10, 0.18),
                     F.jaw(0.0160), F.corners(L, 0.0110, 0.0070), F.corners(R, 0.0110, 0.0070),
                     F.cheeks(L, 0.0075), F.cheeks(R, 0.0075), F.lips(upper=0.0022))
    X['Worried'] = S(F.brow_move(L, 0.0110, -0.0045, pinch=0.0060), F.brow_move(R, 0.0110, -0.0045, pinch=0.0060),
                     F.lids(L, 0.16, -0.05), F.lids(R, 0.16, -0.05),
                     F.corners(L, -0.0050, -0.0008), F.corners(R, -0.0050, -0.0008),
                     F.lips(lower=0.0020, narrow=-0.0010), F.jaw(0.0014))
    X['Laughing'] = S(F.brow_move(L, 0.0050, 0.0070), F.brow_move(R, 0.0050, 0.0070),
                      F.lids(L, 0.50, 0.42), F.lids(R, 0.50, 0.42),
                      F.jaw(0.0310), F.corners(L, 0.0140, 0.0085), F.corners(R, 0.0140, 0.0085),
                      F.cheeks(L, 0.0110), F.cheeks(R, 0.0110), F.lips(upper=0.0028),
                      F.nose(L, 0.0040), F.nose(R, 0.0040))
    return X


# =========================================================== top-level builder
def build_head(coll, mats):
    bm, E = build_head_mesh()
    me = mesh_from_bm(bm, 'Timo_Head_mesh')
    bm.free()
    for k in ('skin', 'brow', 'lips', 'lash', 'mouth', 'socket'):
        me.materials.append(mats[k])
    P = np.array([v.co[:] for v in me.vertices])
    paint_skin(me, P)
    for p in me.polygons:
        p.use_smooth = True
    head = make_obj('Timo_Head', me, coll)
    add_subsurf(head, 1, 1)

    # --- shape keys
    F = Face(P, E)
    surf = np.ones(len(P), bool)
    head.shape_key_add(name='Neutral', from_mix=False)
    X = expression_defs(F)
    # pocket verts must not be pulled forward onto the eye shell: only conform skin-level verts
    deep = P[:, 1] > np.array([E[1][1], E[-1][1]]).max() - 0.0100
    surf = ~deep
    for name, dP in X.items():
        Q = conform(P + dP, E, mask=surf)
        key = head.shape_key_add(name=name, from_mix=False)
        key.data.foreach_set('co', Q.ravel())
        key.slider_max = 1.3
        key.value = 0.0
    head['expression_keys'] = list(X.keys())
    return head, E, F


def build_eyes(coll, mats, E):
    eyes = {}
    for s, nm in ((1, 'L'), (-1, 'R')):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=EYE_R)
        # rotate so the pole faces forward (-Y)
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=__import__('mathutils').Matrix.Rotation(math.pi / 2, 3, 'X'))
        me = mesh_from_bm(bm, f'Timo_Eye{nm}_mesh'); bm.free()
        me.materials.append(mats['eye'])
        for p in me.polygons:
            p.use_smooth = True
        o = make_obj(f'Timo_Eye{nm}', me, coll, loc=tuple(E[s]))
        eyes[nm] = o
    return eyes


def build_mouth_parts(coll, mats, head_z):
    """Upper/lower teeth and tongue, set back from the lips so the closed mouth reads as a clean line."""
    out = {}
    def teeth(name, zc, hgt, up):
        bm = bmesh.new()
        n = 12
        for i in range(n):
            ph = -1.18 + 2.36 * i / (n - 1)
            x = 0.0262 * (MW / 0.0255) * math.sin(ph)
            y = -0.0745 + (1 - math.cos(ph)) * 0.0245 + 0.0055
            w = 0.0046 if 2 < i < n - 3 else 0.0040
            h = hgt * (1.12 if 3 < i < n - 4 else 0.92)
            r = bmesh.ops.create_cube(bm, size=1.0)
            vs = r['verts']
            bmesh.ops.scale(bm, verts=vs, vec=(w, 0.0034, h), space=__import__('mathutils').Matrix.Translation((0, 0, 0)))
            bmesh.ops.rotate(bm, verts=vs, cent=(0, 0, 0), matrix=__import__('mathutils').Matrix.Rotation(-ph, 3, 'Z'))
            bmesh.ops.translate(bm, verts=vs, vec=(x, y, zc + (-h / 2 if up else h / 2)))
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.0007, segments=2, affect='EDGES')
        me = mesh_from_bm(bm, name + '_mesh'); bm.free()
        me.materials.append(mats['tooth'])
        for p in me.polygons:
            p.use_smooth = True
        return make_obj(name, me, coll)
    out['up'] = teeth('Timo_TeethUpper', MZ + 0.0008, 0.0078, True)
    out['lo'] = teeth('Timo_TeethLower', MZ - 0.0008, 0.0062, False)
    # tongue
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * 0.0165, v.co.y * 0.0200, v.co.z * 0.0058))
    me = mesh_from_bm(bm, 'Timo_Tongue_mesh'); bm.free()
    me.materials.append(mats['tongue'])
    for p in me.polygons:
        p.use_smooth = True
    out['tongue'] = make_obj('Timo_Tongue', me, coll, loc=(0, -0.049, MZ - 0.0105))
    return out


def jaw_follow_keys(parts, dz_map):
    """Lower teeth + tongue get shape keys that mirror the head's jaw opening."""
    for o in (parts['lo'], parts['tongue']):
        o.shape_key_add(name='Neutral', from_mix=False)
        base = np.array([v.co[:] for v in o.data.vertices])
        for name, jaw in dz_map.items():
            Q = base.copy()
            Q[:, 2] -= jaw
            Q[:, 1] += 0.22 * jaw
            k = o.shape_key_add(name=name, from_mix=False)
            k.data.foreach_set('co', Q.ravel())
            k.slider_max = 1.3
            k.value = 0.0


def build_ears(coll, mats):
    ears = {}
    for s, nm in ((1, 'L'), (-1, 'R')):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=1.0)
        for v in bm.verts:
            x, y, z = v.co
            ear = Vector((x * 0.0075, y * 0.0225, z * 0.0340))
            # concha dent on the face side + soft helix rim
            r = math.hypot(y, z)
            if x * s > 0:
                ear.x -= s * 0.0045 * max(0.0, 1 - r * 1.35)
            ear.x += s * 0.002 * (x * s)
            v.co = ear
        me = mesh_from_bm(bm, f'Timo_Ear{nm}_mesh'); bm.free()
        me.materials.append(mats['skin'])
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        ear_col = np.array(list(hexc('#cf8268')[:3]) + [1.0])
        ca.data.foreach_set('color', np.tile(ear_col, (len(me.vertices), 1)).ravel())
        for p in me.polygons:
            p.use_smooth = True
        o = make_obj(f'Timo_Ear{nm}', me, coll, loc=(s * (A - 0.0035), 0.010, -0.008))
        o.rotation_euler = (math.radians(-6), 0, s * math.radians(-14))
        ears[nm] = o
    return ears
