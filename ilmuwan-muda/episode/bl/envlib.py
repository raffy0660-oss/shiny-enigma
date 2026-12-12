"""Pustaka lingkungan Cretaceous untuk Blender/Cycles (EP2 'Cara Pulang').
Koordinat dunia = koordinat three.js (x kanan, y atas, z ke penonton); v3() mengubah ke Z-up Blender.
Dipakai: bpy.ops.wm.read_factory_settings -> reset(); lalu build_*() -> render_plate()."""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, noise

D = math.pi / 180


def v3(x, y, z):
    return Vector((x, -z, y))


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


# ---------------------------------------------------------------- material helpers
class Mat:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True
        s.n = s.m.node_tree.nodes; s.l = s.m.node_tree.links
        s.b = s.n['Principled BSDF']; s.out = s.n['Material Output']

    def node(s, t, **kw):
        n = s.n.new(t)
        for k, v in kw.items():
            if k == 'loc':
                n.location = v
            else:
                setattr(n, k, v)
        return n

    def link(s, a, ao, b, bi):
        s.l.new(ao if not isinstance(ao, (str, int)) else a.outputs[ao], bi if not isinstance(bi, (str, int)) else b.inputs[bi])

    def L(s, a, ao, b, bi):
        s.l.new(a.outputs[ao], b.inputs[bi])


def ramp(m, stops):
    r = m.node('ShaderNodeValToRGB')
    el = r.color_ramp.elements
    while len(el) > len(stops):
        el.remove(el[-1])
    while len(el) < len(stops):
        el.new(.5)
    for e, (p, c) in zip(el, stops):
        e.position = p; e.color = c
    return r


def rgb(h, a=1):
    h = h.lstrip('#'); r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c ** 2.2
    return (f(r), f(g), f(b), a)


def mat_ground():
    m = Mat('ground')
    tc = m.node('ShaderNodeTexCoord'); mp = m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, .35, .35)
    m.L(tc, 'Object', mp, 'Vector')
    n1 = m.node('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.1; n1.inputs['Detail'].default_value = 10; n1.inputs['Roughness'].default_value = .6
    m.L(mp, 0, n1, 'Vector')
    n2 = m.node('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 5; n2.inputs['Detail'].default_value = 8; n2.inputs['Roughness'].default_value = .7
    m.L(mp, 0, n2, 'Vector')
    n3 = m.node('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = 60; n3.inputs['Detail'].default_value = 4
    m.L(mp, 0, n3, 'Vector')
    r1 = ramp(m, [(.32, rgb('#1d140c')), (.45, rgb('#2e2113')), (.56, rgb('#2b3d17')), (.7, rgb('#41561d')), (.88, rgb('#587027'))])
    m.L(n1, 'Fac', r1, 'Fac')
    r2 = ramp(m, [(.35, rgb('#3a2a18')), (.6, rgb('#6a4b2a')), (.78, rgb('#8d6a3a'))]); m.L(n2, 'Fac', r2, 'Fac')
    mixc = m.node('ShaderNodeMix'); mixc.data_type = 'RGBA'
    th = m.node('ShaderNodeMath'); th.operation = 'GREATER_THAN'; th.inputs[1].default_value = .56; m.L(n2, 'Fac', th, 0)
    m.L(th, 0, mixc, 'Factor'); m.L(r1, 0, mixc, 'A'); m.L(r2, 0, mixc, 'B')
    gr = m.node('ShaderNodeMix'); gr.data_type = 'RGBA'; gr.blend_type = 'MULTIPLY'; gr.inputs['Factor'].default_value = .5
    r3 = ramp(m, [(.3, rgb('#a09a8c')), (.7, rgb('#ffffff'))]); m.L(n3, 'Fac', r3, 'Fac'); m.L(mixc, 'Result', gr, 'A'); m.L(r3, 0, gr, 'B')
    m.L(gr, 'Result', m.b, 'Base Color')
    ad = m.node('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .5; m.L(n3, 'Fac', ad, 0); m.L(n2, 'Fac', ad, 2)
    bm = m.node('ShaderNodeBump'); bm.inputs['Strength'].default_value = .8; bm.inputs['Distance'].default_value = .06
    m.L(ad, 0, bm, 'Height'); m.L(bm, 'Normal', m.b, 'Normal')
    m.b.inputs['Roughness'].default_value = .9
    return m.m


def mat_bark(tint='#4a3b2d'):
    m = Mat('bark')
    tc = m.node('ShaderNodeTexCoord'); mp = m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (7, 7, 1.1)
    m.L(tc, 'Object', mp, 'Vector')
    nz = m.node('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.0; nz.inputs['Detail'].default_value = 12; nz.inputs['Roughness'].default_value = .7
    m.L(mp, 0, nz, 'Vector')
    vo = m.node('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 1.6; vo.feature = 'DISTANCE_TO_EDGE'; m.L(mp, 0, vo, 'Vector')
    r1 = ramp(m, [(.0, rgb('#1d1812')), (.5, rgb(tint)), (1, rgb('#7a6a56'))]); m.L(nz, 'Fac', r1, 'Fac')
    m.L(r1, 0, m.b, 'Base Color')
    add = m.node('ShaderNodeMath'); add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = .6; m.L(nz, 'Fac', add, 0); m.L(vo, 'Distance', add, 2)
    bm = m.node('ShaderNodeBump'); bm.inputs['Strength'].default_value = 1.4; bm.inputs['Distance'].default_value = .08
    m.L(add, 0, bm, 'Height'); m.L(bm, 'Normal', m.b, 'Normal'); m.b.inputs['Roughness'].default_value = .92
    # lumut di dasar batang: berdasarkan tinggi objek
    sp = m.node('ShaderNodeSeparateXYZ'); m.L(tc, 'Object', sp, 'Vector')
    mr = m.node('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = 1.4; mr.inputs['To Min'].default_value = 1; mr.inputs['To Max'].default_value = 0
    m.L(sp, 'Z', mr, 'Value')
    mm = m.node('ShaderNodeMath'); mm.operation = 'MULTIPLY'; m.L(mr, 0, mm, 0); m.L(nz, 'Fac', mm, 1)
    ms = m.node('ShaderNodeMix'); ms.data_type = 'RGBA'; ms.inputs['B'].default_value = rgb('#3d5a22')
    th = m.node('ShaderNodeMath'); th.operation = 'GREATER_THAN'; th.inputs[1].default_value = .22; m.L(mm, 0, th, 0)
    m.L(th, 0, ms, 'Factor'); m.L(r1, 0, ms, 'A'); m.L(ms, 'Result', m.b, 'Base Color')
    return m.m


def mat_leaf(base='#2f6a1f', tip='#6f9a2a', trans=.35):
    m = Mat('leaf')
    tc = m.node('ShaderNodeTexCoord'); sp = m.node('ShaderNodeSeparateXYZ'); m.L(tc, 'UV', sp, 'Vector')
    r = ramp(m, [(0, rgb(base)), (1, rgb(tip))]); m.L(sp, 'X', r, 'Fac')
    m.L(r, 0, m.b, 'Base Color'); m.b.inputs['Roughness'].default_value = .45
    m.b.inputs['Subsurface Weight'].default_value = .3
    tr = m.node('ShaderNodeBsdfTranslucent'); mx = m.node('ShaderNodeMixShader'); mx.inputs['Fac'].default_value = trans
    m.l.new(m.b.outputs['BSDF'], mx.inputs[1]); m.L(r, 0, tr, 'Color'); m.l.new(tr.outputs[0], mx.inputs[2]); m.l.new(mx.outputs[0], m.out.inputs['Surface'])
    return m.m


def mat_rock(tint='#6f6a60'):
    m = Mat('rock')
    tc = m.node('ShaderNodeTexCoord'); mp = m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1.2, 1.2)
    m.L(tc, 'Object', mp, 'Vector')
    nz = m.node('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 4; nz.inputs['Detail'].default_value = 12; m.L(mp, 0, nz, 'Vector')
    vo = m.node('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 5; vo.feature = 'DISTANCE_TO_EDGE'; m.L(mp, 0, vo, 'Vector')
    r = ramp(m, [(.3, rgb('#3a362f')), (.6, rgb(tint)), (.9, rgb('#a29a88'))]); m.L(nz, 'Fac', r, 'Fac')
    m.L(r, 0, m.b, 'Base Color')
    ad = m.node('ShaderNodeMath'); ad.operation = 'ADD'; m.L(nz, 'Fac', ad, 0); m.L(vo, 'Distance', ad, 1)
    bm = m.node('ShaderNodeBump'); bm.inputs['Strength'].default_value = 1.2; bm.inputs['Distance'].default_value = .1; m.L(ad, 0, bm, 'Height'); m.L(bm, 'Normal', m.b, 'Normal')
    m.b.inputs['Roughness'].default_value = .85
    return m.m


def mat_water(depth_col='#0a2a2c', rough=.03):
    m = Mat('water')
    m.b.inputs['Base Color'].default_value = rgb('#d8f0ee'); m.b.inputs['Roughness'].default_value = rough
    m.b.inputs['Transmission Weight'].default_value = 1; m.b.inputs['IOR'].default_value = 1.33
    tc = m.node('ShaderNodeTexCoord'); mp = m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.7, .7, .7); m.L(tc, 'Object', mp, 'Vector')
    nz = m.node('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6; nz.inputs['Detail'].default_value = 5; m.L(mp, 0, nz, 'Vector')
    bm = m.node('ShaderNodeBump'); bm.inputs['Strength'].default_value = .12; bm.inputs['Distance'].default_value = .02; m.L(nz, 'Fac', bm, 'Height'); m.L(bm, 'Normal', m.b, 'Normal')
    ab = m.node('ShaderNodeVolumeAbsorption'); ab.inputs['Color'].default_value = rgb(depth_col); ab.inputs['Density'].default_value = 2.2
    m.l.new(ab.outputs[0], m.out.inputs['Volume'])
    return m.m


# ---------------------------------------------------------------- geometry
def new_obj(name, me, mat=None, col=None):
    o = bpy.data.objects.new(name, me)
    (col or bpy.context.scene.collection).objects.link(o)
    if mat:
        me.materials.append(mat)
    return o


def smooth(me):
    for p in me.polygons:
        p.use_smooth = True


def fbm(p, o=5):
    return noise.fractal(p, 1.0, 2.0, o, noise.types.STDPERLIN) if hasattr(noise, 'types') else noise.fractal(p, 1.0, 2.0, o)


def terrain(size=80, res=260, flat_r=7.0, hill=1.0, center=(0, 0), height_fn=None, name='ground', mat=None):
    """Tanah di bidang XZ three (Z-up Blender: XY). Tinggi = height_fn(x,z) jika ada, selain itu noise yang rata di dekat pusat aksi."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=res, y_segments=res, size=size / 2)
    for v in bm.verts:
        x, y = v.co.x, v.co.y
        tx, tz = x, -y
        if height_fn:
            h = height_fn(tx, tz)
        else:
            d = math.hypot(tx - center[0], tz - center[1]); k = min(1, max(0, (d - flat_r) / 14)); k = k * k * (3 - 2 * k)
            h = (fbm(Vector((x * .06, y * .06, 3.7)), 5) * 4.0 * hill + noise.noise(Vector((x * .5, y * .5, 1.3))) * .12) * k + noise.noise(Vector((x * 1.7, y * 1.7, 9))) * .035
        v.co.z = h
    bm.to_mesh(me); bm.free(); smooth(me)
    o = new_obj(name, me, mat or mat_ground())
    return o


def trunk(base, h, r0, r1, name='trunk', bend=.5, flare=2.2, seed=0, rings=70, seg=36, mat=None):
    """Batang pohon bertaper dengan pangkal melebar (akar) dan sedikit melengkung. base = Vector (Blender coords)."""
    rnd = random.Random(seed); me = bpy.data.meshes.new(name); bm = bmesh.new()
    ph = rnd.uniform(0, 6.28); bx = rnd.uniform(-1, 1) * bend; by = rnd.uniform(-1, 1) * bend
    rows = []
    for i in range(rings + 1):
        t = i / rings; z = t * h
        r = r0 + (r1 - r0) * t; r *= 1 + (flare - 1) * math.exp(-t * 14)
        cx = base.x + bx * t * t * h * .2; cy = base.y + by * t * t * h * .2
        ring = []
        for j in range(seg):
            a = j / seg * 6.2832
            n = noise.noise(Vector((math.cos(a) * 1.5 + seed, math.sin(a) * 1.5, t * 6)))
            root = (math.cos(a * 6 + ph) * .5 + .5) ** 3 * math.exp(-t * 18) * .55
            rr = r * (1 + .09 * n + root)
            ring.append(bm.verts.new((cx + math.cos(a) * rr, cy + math.sin(a) * rr, base.z + z - .4 * (1 - t) * 0)))
        rows.append(ring)
    for i in range(rings):
        for j in range(seg):
            bm.faces.new((rows[i][j], rows[i][(j + 1) % seg], rows[i + 1][(j + 1) % seg], rows[i + 1][j]))
    bm.to_mesh(me); bm.free(); smooth(me)
    return new_obj(name, me, mat or mat_bark())


def frond_mesh(L=2.2, pairs=30, droop=.6, width=.1, seed=0, name='frond'):
    """Satu daun pakis: rachis melengkung + anak daun lanset berpasangan dengan lipatan V. Lokal: tumbuh ke +Y, melengkung ke +Z lalu turun."""
    rnd = random.Random(seed); me = bpy.data.meshes.new(name); bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    def P(u):
        return Vector((0, u * L, L * (u * .62 - droop * u * u * .95)))
    def Tn(u):
        e = 1e-3; return (P(min(1, u + e)) - P(max(0, u - e))).normalized()
    def quad(vs, uvs):
        try:
            f = bm.faces.new(vs)
            for l, (uu, vv) in zip(f.loops, uvs):
                l[uv].uv = (uu, vv)
        except ValueError:
            pass
    for k in range(1, pairs + 1):
        u = k / pairs * .985; p = P(u); t = Tn(u); side = Vector((1, 0, 0)); up = side.cross(t).normalized()
        wlen = L * .27 * (math.sin(math.pi * (.1 + .9 * u)) ** .75) * (1 - .35 * u) + .015
        for sgn in (-1, 1):
            dd = (side * sgn + t * (.42 + rnd.uniform(-.06, .06))).normalized()
            w = width * (.55 + .45 * math.sin(math.pi * min(1, u * 1.1)))
            base0 = p - t * w * .5; base1 = p + t * w * .5
            m1 = p + dd * wlen * .36 + up * wlen * .07; m2 = p + dd * wlen * .72 + up * wlen * .02 - Vector((0, 0, wlen * .05))
            tip = p + dd * wlen + up * (-wlen * .06) - Vector((0, 0, wlen * .16))
            a0 = bm.verts.new(base0); a1 = bm.verts.new(base1)
            b0 = bm.verts.new(m1 - t * w * .62); b1 = bm.verts.new(m1 + t * w * .62)
            c0 = bm.verts.new(m2 - t * w * .38); c1 = bm.verts.new(m2 + t * w * .38)
            e = bm.verts.new(tip)
            quad((a0, a1, b1, b0), ((0, 0), (0, 0), (.4, 1), (.4, 0)))
            quad((b0, b1, c1, c0), ((.4, 0), (.4, 1), (.75, 1), (.75, 0)))
            quad((c0, c1, e), ((.75, 0), (.75, 1), (1, .5)))
    for k in range(pairs):
        u0, u1 = k / pairs, (k + 1) / pairs
        w0, w1 = .014 * (1 - u0) + .003, .014 * (1 - u1) + .003
        a = bm.verts.new(P(u0) + Vector((-w0, 0, 0))); b = bm.verts.new(P(u0) + Vector((w0, 0, 0))); c = bm.verts.new(P(u1) + Vector((w1, 0, 0))); d = bm.verts.new(P(u1) + Vector((-w1, 0, 0)))
        quad((a, b, c, d), ((0, 0), (0, 0), (0, 0), (0, 0)))
    bm.to_mesh(me); bm.free(); smooth(me)
    return me


def fern_clump(loc, scale=1.0, n=9, variants=None, mat=None, seed=0, col=None, spread=70, tilt=(40, 78)):
    rnd = random.Random(seed); out = []
    for i in range(n):
        me = variants[rnd.randrange(len(variants))]
        o = bpy.data.objects.new('fern', me); (col or bpy.context.scene.collection).objects.link(o)
        a = i / n * 6.2832 + rnd.uniform(-.3, .3); s = scale * rnd.uniform(.75, 1.2)
        o.location = loc
        # tegak (+Z) lalu miring keluar: rotasi X mengangkat sumbu Y ke Z
        o.rotation_euler = (math.radians(rnd.uniform(*tilt)), 0, a)
        o.scale = (s, s, s); out.append(o)
    return out


def rock(loc, r, seed=0, squash=.7, mat=None):
    me = bpy.data.meshes.new('rock'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
    rnd = random.Random(seed)
    for v in bm.verts:
        p = v.co.copy(); n = fbm(p * 1.4 + Vector((seed, 0, 0)), 5)
        v.co = p * (1 + .38 * n + .1 * noise.noise(p * 5))
        v.co.z *= squash
    bm.to_mesh(me); bm.free(); smooth(me)
    o = new_obj('rock', me, mat or mat_rock()); o.location = loc; o.scale = (r, r * rnd.uniform(.8, 1.2), r); o.rotation_euler = (0, 0, rnd.uniform(0, 6.28))
    return o


# ---------------------------------------------------------------- cahaya, langit, kabut
def sky(sun_el=14, sun_rot=40, strength=.55, air=1.4, dust=2.0, sun_size=.9):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    for k in list(n.keys()):
        if k not in ('World Output',):
            n.remove(n[k])
    st = n.new('ShaderNodeTexSky'); st.sky_type = 'MULTIPLE_SCATTERING'
    st.sun_elevation = sun_el * D; st.sun_rotation = sun_rot * D; st.air_density = air; st.aerosol_density = dust; st.sun_size = sun_size * D; st.sun_intensity = 1.0; st.altitude = 0
    bg = n.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = strength
    l.new(st.outputs['Color'], bg.inputs['Color']); l.new(bg.outputs[0], n['World Output'].inputs['Surface'])
    return w


def ground_fog(density=.012, height=6, size=90, name='fog'):
    """Kabut volumetrik yang makin pekat ke bawah (kubus Principled Volume + gradien tinggi)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, height / 2 - .2)); o = bpy.context.object; o.name = name; o.scale = (size, size, height)
    m = Mat('fogm'); n = m.n
    n.remove(m.b)
    pv = m.node('ShaderNodeVolumePrincipled'); pv.inputs['Color'].default_value = (.82, .88, .9, 1); pv.inputs['Anisotropy'].default_value = .45
    tc = m.node('ShaderNodeTexCoord'); sp = m.node('ShaderNodeSeparateXYZ'); m.L(tc, 'Generated', sp, 'Vector')
    mr = m.node('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = 1; mr.inputs['To Min'].default_value = 1; mr.inputs['To Max'].default_value = .08
    m.L(sp, 'Z', mr, 'Value')
    nz = m.node('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.2; nz.inputs['Detail'].default_value = 3; m.L(tc, 'Object', nz, 'Vector')
    mm = m.node('ShaderNodeMath'); mm.operation = 'MULTIPLY'; m.L(mr, 0, mm, 0)
    mm2 = m.node('ShaderNodeMapRange'); mm2.inputs['To Min'].default_value = .4; mm2.inputs['To Max'].default_value = 1.4; m.L(nz, 'Fac', mm2, 'Value'); m.L(mm2, 0, mm, 1)
    dd = m.node('ShaderNodeMath'); dd.operation = 'MULTIPLY'; dd.inputs[1].default_value = density; m.L(mm, 0, dd, 0); m.L(dd, 0, pv.inputs['Density'], 0) if False else m.L(dd, 0, pv, 'Density')
    m.l.new(pv.outputs[0], m.out.inputs['Volume'])
    o.data.materials.append(m.m); o.visible_shadow = False
    return o


def spot(loc, target, energy=5000, size=26, blend=.55, color=(1, .92, .78), radius=.15, name='key'):
    d = bpy.data.lights.new(name, 'SPOT'); d.energy = energy; d.spot_size = size * D; d.spot_blend = blend; d.color = color; d.shadow_soft_size = radius
    d.use_shadow = True
    o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o)
    o.location = loc
    dir = target - loc
    o.rotation_euler = dir.to_track_quat('-Z', 'Y').to_euler()
    return o


def sun(el=20, rot=40, energy=2.5, color=(1, .86, .65), angle=.6):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = energy; d.color = color; d.angle = angle * D
    o = bpy.data.objects.new('sun', d); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = (math.radians(90 - el), 0, math.radians(rot))
    return o


# ---------------------------------------------------------------- kamera + render
def camera(pos, target, fov=30, roll=0):
    cd = bpy.data.cameras.new('cam'); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24
    cd.lens = 12 / math.tan(fov * D / 2); cd.clip_start = .05; cd.clip_end = 400
    o = bpy.data.objects.new('cam', cd); bpy.context.scene.collection.objects.link(o)
    p, t = v3(*pos), v3(*target)
    o.location = p
    q = (t - p).to_track_quat('-Z', 'Y'); o.rotation_euler = q.to_euler()
    if roll:
        o.rotation_euler.rotate_axis('Z', -roll * D)
    bpy.context.scene.camera = o
    return o


def setup_render(w=720, h=1280, samples=48, denoise=True, noise_thr=.02):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles
    cy.device = 'CPU'; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = noise_thr
    cy.use_denoising = denoise; cy.denoiser = 'OPENIMAGEDENOISE'
    cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 6; cy.volume_bounces = 2; cy.transparent_max_bounces = 6
    cy.sample_clamp_indirect = 4; cy.volume_step_rate = 1.5; cy.volume_max_steps = 128
    cy.use_light_tree = True
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100; sc.render.threads = 4
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
    sc.view_settings.look = 'None'
    return sc


def render_plate(path, depth=True, far=120.0):
    """Render beauty -> path.png, lalu depth z (jarak sepanjang sumbu kamera) -> path.depth.png (16-bit dipaket R=byte tinggi, G=byte rendah, jarak/far)."""
    sc = bpy.context.scene
    sc.render.image_settings.file_format = 'HDR'; sc.render.image_settings.color_depth = '32'; sc.render.image_settings.color_mode = 'RGB'
    sc.render.filepath = path + '.hdr'; bpy.ops.render.render(write_still=True)
    try:
        rr = bpy.data.images['Render Result']; rs = rr.render_slots.active_index; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '8'; sc.render.image_settings.color_mode = 'RGB'; rr.save_render(path + '.prev.png', scene=sc)
    except Exception as e:
        print('prev fail', e)
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'BW'
    if not depth:
        return
    # pass depth: material override emisi dengan Z-depth, tanpa volume, 1 sampel/pixel filtering kecil
    saved = (sc.cycles.samples, sc.cycles.use_denoising, sc.view_settings.view_transform, sc.cycles.use_adaptive_sampling, sc.render.filter_size)
    hidden = [o for o in bpy.data.objects if o.type == 'MESH' and any(m and m.node_tree and any(n.type == 'PRINCIPLED_VOLUME' for n in m.node_tree.nodes) for m in o.data.materials)]
    for o in hidden:
        o.hide_render = True
    em = bpy.data.materials.new('depthm'); em.use_nodes = True; nt = em.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    cd = nt.nodes.new('ShaderNodeCameraData'); mt = nt.nodes.new('ShaderNodeMath'); mt.operation = 'DIVIDE'; mt.inputs[1].default_value = far
    ee = nt.nodes.new('ShaderNodeEmission'); oo = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(cd.outputs['View Z Depth'], mt.inputs[0]); mt.use_clamp = True
    cmb = nt.nodes.new('ShaderNodeCombineColor'); nt.links.new(mt.outputs[0], cmb.inputs[0]); nt.links.new(mt.outputs[0], cmb.inputs[1]); nt.links.new(mt.outputs[0], cmb.inputs[2])
    nt.links.new(cmb.outputs[0], ee.inputs['Color']); nt.links.new(ee.outputs[0], oo.inputs['Surface'])
    sc.view_layers[0].material_override = em
    sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False; sc.view_settings.view_transform = 'Raw'; sc.render.filter_size = .5
    w = bpy.data.worlds.new('dw'); w.use_nodes = True; bgn = w.node_tree.nodes['Background']; bgn.inputs[0].default_value = (1, 1, 1, 1); bgn.inputs[1].default_value = 1
    ow = sc.world; sc.world = w
    sc.render.image_settings.color_depth = '16'; sc.render.image_settings.color_mode = 'BW'; sc.render.filepath = path + '.z16.png'; bpy.ops.render.render(write_still=True)
    sc.view_layers[0].material_override = None; sc.world = ow
    for o in hidden:
        o.hide_render = False
    sc.cycles.samples, sc.cycles.use_denoising, sc.view_settings.view_transform, sc.cycles.use_adaptive_sampling, sc.render.filter_size = saved
    sc.render.image_settings.color_depth = '8'
    # paket 16-bit -> RGB8 (R tinggi, G rendah)
    from PIL import Image
    import numpy as np
    im = Image.open(path + '.z16.png'); a = np.array(im)
    a = a[..., 0] if a.ndim == 3 else a
    assert a.dtype == np.uint16, a.dtype
    a = a.astype(np.uint32)
    rgb8 = np.zeros(a.shape + (3,), np.uint8); rgb8[..., 0] = (a >> 8) & 255; rgb8[..., 1] = a & 255
    Image.fromarray(rgb8).save(path + '.depth.png'); os.remove(path + '.z16.png')
