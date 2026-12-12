"""Lokasi-lokasi EP2 untuk Cycles. build_<loc>() membangun adegan; plate dirender oleh plates.py"""
import sys, math, random, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from envlib import *
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=v3(*loc)); o = bpy.context.object; o.name = name
    o.scale = (size[0], size[2], size[1]); o.rotation_euler = (rot[0], rot[2], rot[1])
    if bevel:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 3
    o.data.materials.append(mat); return o


def cyl(name, r, h, loc, mat, seg=48, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=seg, location=v3(*loc)); o = bpy.context.object; o.name = name; o.rotation_euler = rot
    o.data.materials.append(mat); smooth(o.data); return o


def pm(name, col='#cccccc', rough=.5, metal=0, emit=None, emit_str=0, **kw):
    m = Mat(name); b = m.b; b.inputs['Base Color'].default_value = rgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = rgb(emit); b.inputs['Emission Strength'].default_value = emit_str
    for k, v in kw.items():
        b.inputs[k.replace('_', ' ')].default_value = v
    return m.m


def img_mat(path, rough=.5, emit=0):
    m = Mat('img'); t = m.node('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); t.image.colorspace_settings.name = 'sRGB'
    tc = m.node('ShaderNodeTexCoord'); m.L(tc, 'UV', t, 'Vector'); m.L(t, 'Color', m.b, 'Base Color'); m.b.inputs['Roughness'].default_value = rough
    if emit:
        m.L(t, 'Color', m.b, 'Emission Color'); m.b.inputs['Emission Strength'].default_value = emit
    return m.m


def make_dial(path, eras=False):
    im = Image.new('RGB', (1024, 1024), (233, 222, 190)); d = ImageDraw.Draw(im); c = 512
    d.ellipse((20, 20, 1004, 1004), outline=(40, 28, 20), width=14)
    for i in range(60):
        a = i / 60 * math.tau; r0 = 440 if i % 5 else 410; d.line((c + math.sin(a) * r0, c - math.cos(a) * r0, c + math.sin(a) * 470, c - math.cos(a) * 470), fill=(40, 28, 20), width=6 if i % 5 else 12)
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 60)
    if eras:
        labs = ['66 JT', '10 JT', '1 JT', '10 RB', '3 RB', '0', '+100', '+1 RB']; cols = [(200, 60, 40), (190, 120, 40), (150, 140, 50), (70, 140, 70), (50, 130, 150), (60, 90, 190), (120, 70, 190), (190, 60, 150)]
        for i, (l, cl) in enumerate(zip(labs, cols)):
            a = i / 8 * math.tau; x, y = c + math.sin(a) * 330, c - math.cos(a) * 330; d.ellipse((x - 70, y - 70, x + 70, y + 70), fill=cl); w = d.textlength(l, font=f); d.text((x - w / 2, y - 36), l, font=f, fill=(255, 250, 235))
        hand = math.radians(-60)
    else:
        for n, a in ((12, 0), (3, 90), (6, 180), (9, 270)):
            x, y = c + math.sin(math.radians(a)) * 350, c - math.cos(math.radians(a)) * 350; w = d.textlength(str(n), font=f); d.text((x - w / 2, y - 36), str(n), font=f, fill=(40, 28, 20))
        hand = math.radians(200)
    for ang, ln, wd in ((hand, 330, 18), (hand + 1.3, 220, 28)):
        d.line((c, c, c + math.sin(ang) * ln, c - math.cos(ang) * ln), fill=(150, 30, 30), width=wd)
    d.ellipse((c - 28, c - 28, c + 28, c + 28), fill=(150, 30, 30)); im.save(path)


def lcd_text(txt, loc, size=.07, col='#7ff5e0', strength=6):
    bpy.ops.object.text_add(location=v3(*loc)); o = bpy.context.object; o.data.body = txt; o.data.size = size; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.extrude = .002
    o.rotation_euler = (math.pi / 2, 0, 0)
    o.data.materials.append(pm('lcdtxt', '#000000', emit=col, emit_str=strength)); return o


def build_lab(eras=False, lcd='-66.000.000'):
    sky(sun_el=9, sun_rot=100, strength=.12, air=1.3, dust=2)
    sun(el=8, rot=100, energy=3.2, color=(1, .72, .45), angle=2)
    wallm = pm('wall', '#c9b79a', .95); floorm = Mat('floor')
    br = floorm.node('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 5; br.inputs['Mortar Size'].default_value = .01; br.inputs['Brick Width'].default_value = 1.6; br.inputs['Row Height'].default_value = .18
    br.inputs['Color1'].default_value = rgb('#6a4326'); br.inputs['Color2'].default_value = rgb('#523318'); br.inputs['Mortar'].default_value = rgb('#201208')
    tc = floorm.node('ShaderNodeTexCoord'); floorm.L(tc, 'Object', br, 'Vector'); floorm.L(br, 'Color', floorm.b, 'Base Color'); floorm.b.inputs['Roughness'].default_value = .55
    nz = floorm.node('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 40; bmn = floorm.node('ShaderNodeBump'); bmn.inputs['Strength'].default_value = .15; floorm.L(nz, 'Fac', bmn, 'Height'); floorm.L(bmn, 'Normal', floorm.b, 'Normal'); floorm.L(tc, 'Object', nz, 'Vector')
    box('floor', (7.2, .1, 6.4), (0, -.05, 0), floorm.m); box('ceil', (7.2, .1, 6.4), (0, 3.25, 0), wallm)
    box('wallB', (7.2, 3.2, .1), (0, 1.6, -3.2), wallm); box('wallR', (.1, 3.2, 6.4), (3.6, 1.6, 0), wallm); box('wallF', (7.2, 3.2, .1), (0, 1.6, 3.2), wallm)
    # dinding kiri dengan jendela lebar (x=-3.6): empat balok mengelilingi lubang y 1..2.7, z -1.6..1.6
    box('wl1', (.1, 1.0, 6.4), (-3.6, .5, 0), wallm); box('wl2', (.1, .5, 6.4), (-3.6, 2.95, 0), wallm); box('wl3', (.1, 1.7, 1.6), (-3.6, 1.85, -2.4), wallm); box('wl4', (.1, 1.7, 1.6), (-3.6, 1.85, 2.4), wallm)
    wood = pm('wood', '#5b3a22', .5)
    for z in (-.8, .8):
        box('mull', (.06, 1.7, .08), (-3.58, 1.85, z), wood)
    box('mullh', (.06, .08, 3.2), (-3.58, 1.85, 0), wood)
    box('table', (3.2, .1, .9), (.4, .85, -1.9), wood, bevel=.01)
    for sx in (-1, 1):
        for sz in (-1, 1):
            box('leg', (.09, .85, .09), (.4 + sx * 1.45, .425, -1.9 + sz * .38), wood)
    # mesin waktu
    brass = pm('brass', '#b8893a', .28, 1); darkm = pm('darkm', '#2b2a2e', .4, .6); glass = pm('glass', '#dff5f0', .02, 0, Transmission_Weight=1, IOR=1.45)
    box('base', (.95, .16, .55), (.5, .98, -1.9), darkm, bevel=.02)
    cyl('jar', .17, .56, (.8, 1.34, -1.9), glass); cyl('liq', .15, .4, (.8, 1.27, -1.9), pm('liq', '#1ad9c4', .2, 0, emit='#1ad9c4', emit_str=5))
    cyl('capb', .18, .05, (.8, 1.64, -1.9), brass); cyl('capt', .18, .05, (.8, 1.07, -1.9), brass)
    for dx in (-.35, -.1):
        cyl('coil', .06, .34, (.5 + dx, 1.2, -1.95), pm('cu', '#b8602a', .3, 1))
    dp = os.path.join(HERE, 'dial.png'); make_dial(dp, eras)
    cyl('dialr', .27, .05, (.26, 1.43, -1.75), brass, rot=(math.pi / 2, 0, 0)); fd = cyl('dialf', .24, .02, (.26, 1.43, -1.715), img_mat(dp, .35), rot=(math.pi / 2, 0, 0))
    lcdm = pm('lcd', '#030a0a', .1, 0, emit='#0a3a38', emit_str=.6); box('lcd', (.5, .14, .04), (.48, 1.12, -1.65), lcdm, bevel=.005); lcd_text(lcd, (.48, 1.12, -1.627), .055)
    box('pipe', (.04, .4, .04), (.62, 1.3, -1.8), brass)
    # rak buku & dekor
    bm = [pm('b%d' % i, c, .7) for i, c in enumerate(['#7a2a2a', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a3a6a'])]
    box('shelf', (2.6, 2.2, .4), (-1.0, 1.1, -2.95), wood)
    rnd = random.Random(2)
    for r in range(4):
        x = -2.15
        while x < .1:
            w = rnd.uniform(.05, .1); h = rnd.uniform(.28, .4); box('bk', (w, h, .26), (x + w / 2, .2 + r * .52 + h / 2 + .02, -2.84), bm[rnd.randrange(5)]); x += w + .01
    box('papers', (.4, .01, .3), (-.6, .91, -1.8), pm('paper', '#efe7d2', .9), rot=(0, .3, 0))
    lamp = bpy.data.lights.new('lamp', 'POINT'); lamp.energy = 90; lamp.color = (1, .78, .5); lamp.shadow_soft_size = .1
    lo = bpy.data.objects.new('lamp', lamp); bpy.context.scene.collection.objects.link(lo); lo.location = v3(-.9, 1.6, -1.8)
    cyl('bulb', .05, .1, (-.9, 1.6, -1.8), pm('bulb', '#ffe0a0', emit='#ffd890', emit_str=15))
    ground_fog(density=.003, height=3.2, size=8, name='dust')


if __name__ == '__main__':
    reset(); build_lab(); camera([0.5, 1.45, 1.0], [0.55, 1.2, -1.85], 30); spot(v3(-1, 3, 1), v3(0.2, .9, .2), 3000, 25, .6); setup_render(540, 960, 24); render_plate(sys.argv[1], depth=False)


# ================================================================= lokasi luar ruangan
def mat_lava():
    m = Mat('lava'); tc = m.node('ShaderNodeTexCoord'); mp = m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.12, .12, .12); m.L(tc, 'Object', mp, 'Vector')
    vo = m.node('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 3; m.L(mp, 0, vo, 'Vector')
    nz = m.node('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 4; m.L(mp, 0, nz, 'Vector')
    ad = m.node('ShaderNodeMath'); ad.operation = 'ADD'; m.L(vo, 'Distance', ad, 0); m.L(nz, 'Fac', ad, 1)
    r = ramp(m, [(.28, (1, .5, .08, 1)), (.36, rgb('#2a1c18')), (.7, rgb('#1c1614'))]); m.L(ad, 0, r, 'Fac')
    m.L(r, 0, m.b, 'Base Color'); em = ramp(m, [(.28, (1, .35, .05, 1)), (.34, (0, 0, 0, 1))]); m.L(ad, 0, em, 'Fac'); m.L(em, 0, m.b, 'Emission Color'); m.b.inputs['Emission Strength'].default_value = 14; m.b.inputs['Roughness'].default_value = .9
    return m.m


def volcano(loc, h=48, r=60, glow=True):
    me = bpy.data.meshes.new('volc'); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=140, y_segments=140, size=r)
    for v in bm.verts:
        d = math.hypot(v.co.x, v.co.y); t = max(0, 1 - d / r); hh = h * (t ** 1.35) * (1 + .25 * fbm(Vector((v.co.x * .05, v.co.y * .05, 2)), 5))
        if d < r * .1: hh = max(hh - (r * .1 - d) * 1.1, h * .82)   # kawah
        v.co.z = hh
    bm.to_mesh(me); bm.free(); smooth(me); o = new_obj('volcano', me, mat_rock('#4a403a')); o.location = v3(*loc)
    if glow:
        bpy.ops.mesh.primitive_cylinder_add(radius=r * .1, depth=.4, location=v3(loc[0], loc[1] + h * .8, loc[2])); cr = bpy.context.object; cr.name = 'crater'; cr.data.materials.append(mat_lava())
    return o


def scatter_trees(rnd, n, keepout, far=40, r0=(.9, 1.7), mat=None, zmax=-5, xmin=2.4):
    k = 0
    for i in range(n * 3):
        x = rnd.uniform(-15, 15) * (1 + (i % 3) * .5); z = rnd.uniform(-7, -38) - (i % 4) * 4
        if keepout(x, z) or abs(x) < xmin: continue
        rr = rnd.uniform(*r0); trunk(v3(x, 0, z), 55, rr, rr * .55, 'tree%d' % k, seed=i, mat=mat); k += 1
        if k >= n: break


def scatter_ferns(rnd, n, keepout, vars_, area=(2.2, 28), cz=-6, sc=(.55, 1.35)):
    for i in range(n):
        a = rnd.uniform(0, 6.283); d = rnd.uniform(*area); x, z = math.cos(a) * d, math.sin(a) * d + cz
        if keepout(x, z): continue
        fern_clump(v3(x, 0, z), scale=rnd.uniform(*sc), n=rnd.randint(8, 13), variants=vars_, seed=i)


def make_ferns(rnd, kind='fern'):
    vs = [frond_mesh(L=rnd.uniform(1.7, 2.6), pairs=30, droop=rnd.uniform(.6, 1.0), width=.085, seed=s) for s in range(6)]
    lm = mat_leaf('#25561a', '#6d9b2c')
    for me in vs: me.materials.append(lm)
    return vs


def seg_dist(px, pz, a, b):
    ax, az, bx, bz = a[0], a[2], b[0], b[2]; dx, dz = bx - ax, bz - az; L = dx * dx + dz * dz or 1; k = max(0, min(1, ((px - ax) * dx + (pz - az) * dz) / L)); return math.hypot(px - ax - k * dx, pz - az - k * dz)


def build_outdoor(kind, seed=3, cam=None, tgt=None):
    rnd = random.Random(seed)
    P = dict(clearing=dict(sky=(11, 215, .35), sun=(2.2, (1, .78, .52)), fog=.007, ferns=70, trees=30),
             brachio=dict(sky=(15, 200, .4), sun=(2.6, (1, .82, .56)), fog=.005, ferns=36, trees=26),
             lake=dict(sky=(22, 190, .38), sun=(3.0, (1, .84, .6)), fog=.0022, ferns=40, trees=22),
             raptor=dict(sky=(14, 230, .3), sun=(1.8, (1, .74, .48)), fog=.01, ferns=150, trees=34),
             valley=dict(sky=(7, 205, .35), sun=(2.8, (1, .55, .3)), fog=.009, ferns=8, trees=3),
             pool=dict(sky=(4, 190, .22), sun=(1.2, (1, .42, .22)), fog=.012, ferns=6, trees=2))[kind]
    sky(sun_el=P['sky'][0], sun_rot=P['sky'][1], strength=P['sky'][2], air=1.3, dust=3.2 if kind in ('valley', 'pool') else 2.2)
    sun(el=P['sky'][0], rot=P['sky'][1], energy=P['sun'][0], color=P['sun'][1], angle=.9)
    corridor = lambda x, z: abs(x) < 3.2 and z < -6
    hf = None
    if kind == 'lake':
        def hf(x, z):
            d = math.hypot(x, z + 16); base = fbm(Vector((x * .05, z * .05, 3)), 4) * 2.2 * min(1, max(0, (math.hypot(x, z) - 5) / 12)) ** 2
            return base - 2.0 * math.exp(-(d / 9.5) ** 2.4) * 1.0 - (0.0 if d > 14 else 0)
    elif kind == 'valley':
        def hf(x, z):
            k = min(1, max(0, (abs(x) - 4.5) / 4)); return fbm(Vector((x * .08, z * .08, 5)), 5) * 1.0 * min(1, max(0, (math.hypot(x, z) - 6) / 10)) + k * k * 16 * (1 + fbm(Vector((x * .1, z * .1, 1)), 4) * .6) + noise.noise(Vector((x * 1.6, z * 1.6, 9))) * .02
    elif kind == 'pool':
        def hf(x, z):
            d = math.hypot(x, z + 3); return -.5 * math.exp(-(d / 3.3) ** 2.5) + fbm(Vector((x * .06, z * .06, 8)), 4) * 1.3 * min(1, max(0, (math.hypot(x, z) - 6) / 9))
    gm = mat_ground()
    if kind == 'valley':
        gm = pm('sand', '#a8693c', .95)
    if kind == 'pool':
        gm = pm('basalt', '#2a2623', .85)
    terrain(size=120, res=320, flat_r=8, height_fn=hf, mat=gm)
    bark = mat_bark('#2c2218' if kind == 'lake' else '#3b2e22')
    scatter_trees(rnd, P['trees'], r0=((.45, .85) if kind == 'lake' else (.9, 1.7)), keepout=(lambda x, z: math.hypot(x, z + 16) < 22) if kind == 'lake' else (corridor if kind != 'valley' else (lambda x, z: abs(x) < 12)), mat=bark, xmin=(2.4))
    vars_ = make_ferns(rnd)
    keep = (lambda x, z: abs(x) < 3.2 and -9 < z < 8) if kind not in ('raptor',) else (lambda x, z: abs(x) < 2.0 and -6 < z < 8)
    scatter_ferns(rnd, P['ferns'], lambda x, z: keep(x, z) or (kind == 'lake' and math.hypot(x, z + 16) < 12) or (cam is not None and math.hypot(x - cam[0], z - cam[2]) < 3.4) or (cam is not None and tgt is not None and seg_dist(x, z, cam, tgt) < 2.6 and not (abs(x - tgt[0]) < 0.1)), vars_)
    rm = mat_rock('#7a6a58' if kind in ('valley', 'pool') else '#6f6a60')
    for i in range(30 if kind in ('valley', 'pool') else 14):
        a = rnd.uniform(0, 6.283); d = rnd.uniform(3, 30); x, z = math.cos(a) * d, math.sin(a) * d - 8
        if kind == 'valley' and abs(x) < 3: continue
        rock(v3(x, 0, z) + Vector((0, 0, .02)), rnd.uniform(.3, 1.6) * (2.2 if kind == 'valley' and abs(x) > 10 else 1), seed=i, mat=rm)
    if kind in ('lake', 'pool'):
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=2, y_subdivisions=2, size=70, location=v3(0, -.06 if kind == 'lake' else -.12, -3 if kind == 'pool' else -16)); w = bpy.context.object; w.name = 'water'; w.data.materials.append(mat_water('#0a3a38' if kind == 'lake' else '#1a2a3a'))
    volcano((0, 0, -190), h=42, r=95, glow=True)
    ground_fog(density=P['fog'], height=6 if kind != 'valley' else 9, size=130)


if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[2] == 'out':
    pass
