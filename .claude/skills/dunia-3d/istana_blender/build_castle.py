"""AAA throne room + cartoon Pion Raja that takes the scene's light and shadows.

Background: a realistic (PBR, Cycles) version of the engine's castle.js throne room:
stone walls and pillars, red velvet curtains, stained-glass windows with volumetric
light shafts, chandelier, wall torches, marble chessboard floor, red carpet, gold
throne on a dais, treasure chests with coin piles, banners.

Pion keeps the cartoon look (ink outline, flat face, two-tone cel shading) but every
light in the room shades it: toon diffuse per light (hard terminator, real cast
shadows, light colour), a little true diffuse for bounce colour from the room, and a
low flat floor so shadows never go black.

Run:
    /opt/bpyenv/bin/python build_castle.py -- --out castle.blend --render out.png
        [--samples 96] [--res 1080x1920] [--expr senang] [--novolume]
"""
import argparse
import math
import os
import random
import time
import sys

import bpy  # must come before bmesh/mathutils with the pip module
import bmesh
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_pion as BP        # noqa: E402  geometry + PBR helpers
import build_pion_toon as TT   # noqa: E402  ink outline + toon helpers

lin = BP.srgb
R = random.Random(11)

# room extents (Blender units; Pion is 4.65 tall and stands at the origin)
ROOM_X = 15.0
BACK_Y = 28.0
FRONT_Y = -22.0
CEIL_Z = 26.0
SPRING_Z = 17.0            # where the barrel vault springs from the side walls (pillar tops)
PION_SCALE = 1.6            # Pion relative to the hall (1.0 = engine proportions vs this room)
HEAD_Z = 2.95 * PION_SCALE


# ----------------------------------------------------------------- materials

def node_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    return m, nt.nodes, nt.links, nt.nodes.get("Principled BSDF")


def mat_stone():
    m, N, L, b = node_mat("Stone")
    geo = N.new("ShaderNodeNewGeometry")   # world position: boxes are scaled, object coords would stretch
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.6, 0.6, 0.6)
    L.new(geo.outputs["Position"], mp.inputs["Vector"])
    # blocks on the wall plane: use x+y for horizontal, z vertical
    sep = N.new("ShaderNodeSeparateXYZ"); L.new(mp.outputs[0], sep.inputs[0])
    addxy = N.new("ShaderNodeMath"); addxy.operation = "ADD"
    L.new(sep.outputs["X"], addxy.inputs[0]); L.new(sep.outputs["Y"], addxy.inputs[1])
    comb = N.new("ShaderNodeCombineXYZ")
    L.new(addxy.outputs[0], comb.inputs["X"]); L.new(sep.outputs["Z"], comb.inputs["Y"])
    brick = N.new("ShaderNodeTexBrick")
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Mortar Size"].default_value = 0.025
    brick.inputs["Mortar Smooth"].default_value = 0.3
    brick.inputs["Brick Width"].default_value = 1.1
    brick.inputs["Row Height"].default_value = 0.42
    brick.inputs["Color1"].default_value = (*lin((.62, .5, .38)), 1)
    brick.inputs["Color2"].default_value = (*lin((.48, .37, .27)), 1)
    brick.inputs["Mortar"].default_value = (*lin((.22, .17, .13)), 1)
    L.new(comb.outputs[0], brick.inputs["Vector"])
    noise = N.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 6.0; noise.inputs["Detail"].default_value = 10
    L.new(mp.outputs[0], noise.inputs["Vector"])
    ov = N.new("ShaderNodeMix"); ov.data_type = "RGBA"; ov.blend_type = "OVERLAY"; ov.inputs["Factor"].default_value = 0.35
    L.new(brick.outputs["Color"], ov.inputs[6]); L.new(noise.outputs["Fac"], ov.inputs[7])
    L.new(ov.outputs[2], b.inputs["Base Color"])
    rough = N.new("ShaderNodeMapRange"); rough.inputs["To Min"].default_value = 0.65; rough.inputs["To Max"].default_value = 0.9
    L.new(noise.outputs["Fac"], rough.inputs["Value"]); L.new(rough.outputs[0], b.inputs["Roughness"])
    hgt = N.new("ShaderNodeMath"); hgt.operation = "ADD"
    L.new(brick.outputs["Fac"], hgt.inputs[0])
    nm = N.new("ShaderNodeMath"); nm.operation = "MULTIPLY"; nm.inputs[1].default_value = 0.3
    L.new(noise.outputs["Fac"], nm.inputs[0]); L.new(nm.outputs[0], hgt.inputs[1])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.45; bump.invert = True
    L.new(hgt.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def mat_stained_glass(seed):
    m, N, L, b = node_mat(f"StainedGlass_{seed}")
    for n in list(N):
        if n.type == "BSDF_PRINCIPLED":
            N.remove(n)
    out = [n for n in N if n.type == "OUTPUT_MATERIAL"][0]
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (seed * 3.1, 0, 0)
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    vor = N.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 1.6
    L.new(mp.outputs[0], vor.inputs["Vector"])
    edge = N.new("ShaderNodeTexVoronoi"); edge.feature = "DISTANCE_TO_EDGE"; edge.inputs["Scale"].default_value = 1.6
    L.new(mp.outputs[0], edge.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")   # cell colour palette: royal blue, ruby, gold, emerald, amber
    pal = [(0.0, (.08, .2, .85)), (.25, (.85, .08, .1)), (.5, (1.0, .75, .15)), (.72, (.1, .6, .25)), (.9, (.95, .45, .1))]
    ramp.color_ramp.interpolation = "CONSTANT"
    el = ramp.color_ramp.elements
    el[0].position, el[0].color = pal[0][0], (*lin(pal[0][1]), 1)
    el[1].position, el[1].color = pal[-1][0], (*lin(pal[-1][1]), 1)
    for p, c in pal[1:-1]:
        e = el.new(p); e.color = (*lin(c), 1)
    sepc = N.new("ShaderNodeSeparateColor"); L.new(vor.outputs["Color"], sepc.inputs[0])
    L.new(sepc.outputs[0], ramp.inputs[0])
    lead = N.new("ShaderNodeMapRange"); lead.inputs["From Min"].default_value = 0.02; lead.inputs["From Max"].default_value = 0.05
    L.new(edge.outputs["Distance"], lead.inputs["Value"])
    em = N.new("ShaderNodeEmission")
    L.new(ramp.outputs["Color"], em.inputs["Color"])
    st = N.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = 7.0
    L.new(lead.outputs[0], st.inputs[0]); L.new(st.outputs[0], em.inputs["Strength"])
    L.new(em.outputs[0], out.inputs["Surface"])
    return m


def mat_emit(name, col, strength):
    m, N, L, b = node_mat(name)
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    b.inputs["Emission Color"].default_value = (*col, 1)
    b.inputs["Emission Strength"].default_value = strength
    return m


def mat_wood():
    m, N, L, b = node_mat("Wood")
    tc = N.new("ShaderNodeTexCoord")
    wave = N.new("ShaderNodeTexWave"); wave.wave_type = "RINGS"; wave.inputs["Scale"].default_value = 2.0
    wave.inputs["Distortion"].default_value = 6.0; wave.inputs["Detail"].default_value = 6
    L.new(tc.outputs["Object"], wave.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*lin((.22, .11, .05)), 1)
    ramp.color_ramp.elements[1].color = (*lin((.42, .24, .11)), 1)
    L.new(wave.outputs["Fac"], ramp.inputs[0]); L.new(ramp.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.5
    b.inputs["Coat Weight"].default_value = 0.3
    return m


# ----------------------------------------------------------------- set pieces

def box(name, size, loc, mat, bevel=0.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    if bevel:
        bm_ = o.modifiers.new("Bevel", "BEVEL"); bm_.width = bevel; bm_.segments = 3
    BP.assign(o, mat)
    return o


def cylinder(name, r, h, loc, mat, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=(loc[0], loc[1], loc[2] + h / 2))
    o = bpy.context.active_object
    o.name = name
    BP.smooth(o)
    BP.assign(o, mat)
    return o


def arch_window_mesh(name, w, h):
    """Flat arched pane in the XZ plane (rectangle + half circle), facing -y."""
    bm_ = bmesh.new()
    pts = [(-w / 2, 0), (w / 2, 0), (w / 2, h - w / 2)]
    for i in range(1, 24):
        a = i / 24 * math.pi
        pts.append((w / 2 * math.cos(a), h - w / 2 + w / 2 * math.sin(a)))
    pts.append((-w / 2, h - w / 2))
    vs = [bm_.verts.new((x, 0, z)) for x, z in pts]
    bm_.faces.new(vs)
    bmesh.ops.triangulate(bm_, faces=bm_.faces)
    me = bpy.data.meshes.new(name)
    bm_.to_mesh(me)
    bm_.free()
    return BP.new_obj(name, me)


def curtain(name, width, height, loc, folds, mat, gather=0.55, flip=1):
    """Velvet drape: grid with sine folds, gathered toward a tie-back."""
    nx, nz = 90, 60
    bm_ = bmesh.new()
    grid = []
    for j in range(nz + 1):
        v = j / nz
        z = v * height
        # gathered at the tie-back height: width shrinks there, flares below
        tb = math.exp(-((v - 0.36) / 0.12) ** 2)
        wscale = 1 - gather * tb
        row = []
        for i in range(nx + 1):
            u = i / nx
            x = (u - (0.0 if flip > 0 else 1.0)) * width * wscale * flip
            depth = (0.35 + 0.25 * tb) * math.sin(u * folds * 2 * math.pi) + 0.08 * math.sin(u * folds * 5.3 * math.pi + v * 3)
            row.append(bm_.verts.new((x, depth, z)))
        grid.append(row)
    for j in range(nz):
        for i in range(nx):
            bm_.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces)
    me = bpy.data.meshes.new(name)
    bm_.to_mesh(me)
    bm_.free()
    o = BP.new_obj(name, me)
    o.location = loc
    BP.smooth(o)
    sol = o.modifiers.new("Solid", "SOLIDIFY"); sol.thickness = 0.06
    BP.assign(o, mat)
    return o


def build_room(volume=True):
    M = {
        "stone": mat_stone(),
        "gold": BP.mat_gold(),
        "velvet": BP.mat_velvet(),
        "marbleL": BP.mat_marble("CastleMarbleL", (.93, .9, .84), (.6, .55, .5), 0.08),
        "marbleD": BP.mat_marble("CastleMarbleD", (.05, .04, .04), (.32, .26, .2), 0.06),
        "carpet": BP.mat_simple("Carpet", (.72, .05, .1), rough=0.7, sheen=0.15),
        "wood": mat_wood(),
        "iron": BP.mat_simple("Iron", (.08, .08, .085), rough=0.45, metal=1.0),
        "flame": mat_emit("Flame", (1.0, 0.45, 0.12), 40.0),
        "candle": mat_emit("LampBulb", (1.0, 0.62, 0.28), 30.0),
        "brass": BP.mat_simple("Brass", (.78, .55, .22), rough=0.3, metal=1.0),
        "wax": BP.mat_simple("Wax", (.95, .9, .78), rough=0.4, sss=0.5),
        "blue": BP.mat_simple("BannerBlue", (.06, .14, .5), rough=0.7, sheen=0.6),
        "ruby": BP.mat_simple("ThroneRuby", (.85, .04, .1), rough=0.05, coat=1.0),
    }

    # floor: marble chessboard (big tiles), slightly polished
    tile = 3.4
    for i in range(-5, 5):
        for j in range(-6, 9):
            box(f"Floor_{i}_{j}", (tile - 0.02, tile - 0.02, 0.2), ((i + 0.5) * tile, (j - 0.5) * tile, -0.1),
                M["marbleL"] if (i + j) % 2 == 0 else M["marbleD"], bevel=0.02)
    # red carpet runner with gold border, from the throne toward the camera (Pion stands on it)
    box("Carpet", (4.4, BACK_Y - 3 - FRONT_Y, 0.06), (0, (BACK_Y - 3 + FRONT_Y) / 2, 0.03), M["carpet"], bevel=0.02)
    for sx in (-1, 1):
        box(f"CarpetTrim_{sx}", (0.18, BACK_Y - 3 - FRONT_Y, 0.07), (sx * 2.2, (BACK_Y - 3 + FRONT_Y) / 2, 0.04), M["gold"], bevel=0.01)

    # walls
    box("BackWall", (ROOM_X * 2 + 2, 1.0, CEIL_Z), (0, BACK_Y + 0.5, CEIL_Z / 2), M["stone"], bevel=0)
    for sx in (-1, 1):
        box(f"SideWall_{sx}", (1.0, BACK_Y - FRONT_Y, CEIL_Z), (sx * (ROOM_X + 0.5), (BACK_Y + FRONT_Y) / 2, CEIL_Z / 2), M["stone"], bevel=0)
    box("Ceiling", (ROOM_X * 2 + 2, BACK_Y - FRONT_Y, 0.6), (0, (BACK_Y + FRONT_Y) / 2, CEIL_Z), M["wood"], bevel=0)

    # pillars along the side walls, with torches
    for sx in (-1, 1):
        for k, y in enumerate((-2.0, 9.0, 20.0)):
            x = sx * (ROOM_X - 1.6)
            fluted_column(f"Pillar_{sx}_{k}", 0.9, SPRING_Z - 2.0, (x, y, 0.9), M["marbleL"])
            column_base(f"PillarBase_{sx}_{k}", 0.9, (x, y, 0.0), M["stone"])
            column_capital(f"PillarCap_{sx}_{k}", 0.9 * 0.94, (x, y, SPRING_Z - 1.15), M["stone"])
            # torch sconce facing the room
            tx = x - sx * 1.05
            cylinder(f"TorchStick_{sx}_{k}", 0.09, 1.2, (tx, y, 6.2), M["iron"], 16)
            cylinder(f"TorchCup_{sx}_{k}", 0.28, 0.35, (tx, y, 7.35), M["iron"], 24)
            fl = BP.uv_sphere(f"TorchFlame_{sx}_{k}", 0.24, 16, 10, loc=(tx, y, 7.95), scale=(1, 1, 1.8))
            BP.assign(fl, M["flame"])
            pl = bpy.data.lights.new(f"TorchLight_{sx}_{k}", "POINT")
            pl.energy = 1400
            pl.color = (1.0, 0.55, 0.25)
            pl.shadow_soft_size = 0.35
            plo = bpy.data.objects.new(f"TorchLight_{sx}_{k}", pl); BP.link(plo)
            plo.location = (tx - sx * 0.25, y, 8.0)

    for sx in (-1, 1):   # skirting along the side walls and the back wall
        box(f"Skirting_{sx}", (0.35, BACK_Y - FRONT_Y, 0.9), (sx * (ROOM_X - 0.1), (BACK_Y + FRONT_Y) / 2, 0.45), M["stone"], bevel=0.05)
        box(f"SkirtingGold_{sx}", (0.4, BACK_Y - FRONT_Y, 0.1), (sx * (ROOM_X - 0.12), (BACK_Y + FRONT_Y) / 2, 0.92), M["gold"], bevel=0.02)
    box("SkirtingBack", (ROOM_X * 2, 0.35, 0.9), (0, BACK_Y - 0.1, 0.45), M["stone"], bevel=0.05)
    build_throne(M)

    # stained-glass windows on the back wall, with lead frame + light shafts
    win_w, win_h = 3.6, 10.0
    for k, x in enumerate((-8.0, 8.0)):
        pane = arch_window_mesh(f"Window_{k}", win_w, win_h)
        pane.location = (x, BACK_Y - 0.02, 5.0)
        BP.assign(pane, mat_stained_glass(k))
        frame = box(f"WindowSill_{k}", (win_w + 0.9, 0.8, 0.4), (x, BACK_Y - 0.3, 4.85), M["stone"], bevel=0.06)
        arch_frame(f"WindowFrame_{k}", x, BACK_Y - 0.12, 5.0, win_w, win_h, M["stone"])
        sp = bpy.data.lights.new(f"WindowSun_{k}", "SPOT")
        sp.energy = 60000
        sp.color = (1.0, 0.86, 0.66)
        sp.spot_size = math.radians(38)
        sp.spot_blend = 0.6
        sp.shadow_soft_size = 1.2
        spo = bpy.data.objects.new(f"WindowSun_{k}", sp); BP.link(spo)
        spo.location = (x, BACK_Y - 0.4, 12.0)
        tgt = Vector((x * 0.25, 2.0, 0.0))
        spo.rotation_euler = (tgt - spo.location).to_track_quat("-Z", "Y").to_euler()
    # red damask panel behind the throne + curtains framing it
    box("DamaskPanel", (7.6, 0.15, 14.0), (0, BACK_Y - 0.1, 7.0), M["velvet"], bevel=0.02)
    box("DamaskFrameTop", (8.0, 0.25, 0.3), (0, BACK_Y - 0.15, 14.1), M["gold"], bevel=0.04)
    for sx in (-1, 1):
        box(f"DamaskFrame_{sx}", (0.3, 0.25, 14.0), (sx * 3.95, BACK_Y - 0.15, 7.0), M["gold"], bevel=0.04)
        curtain(f"Curtain_{sx}", 4.6, 17.0, (sx * 3.6, BACK_Y - 1.2, 0.0), 5, M["velvet"], flip=-sx)
        rope = BP.torus(f"TieBack_{sx}", 0.6, 0.09, 48, 12, loc=(sx * 4.8, BACK_Y - 1.0, 6.1))
        BP.assign(rope, M["gold"])
    box("CurtainRod", (13.0, 0.25, 0.25), (0, BACK_Y - 1.2, 17.1), M["gold"], bevel=0.05)
    # banners on the side walls
    for sx in (-1, 1):
        for k, y in enumerate((3.5, 14.5)):
            ban = box(f"Banner_{sx}_{k}", (0.08, 2.6, 7.0), (sx * (ROOM_X - 0.05), y, 13.0), M["blue"], bevel=0.0)
            box(f"BannerRod_{sx}_{k}", (0.2, 3.2, 0.2), (sx * (ROOM_X - 0.2), y, 16.6), M["gold"], bevel=0.03)
            em = BP.uv_sphere(f"BannerCrest_{sx}_{k}", 0.6, 24, 12, loc=(sx * (ROOM_X - 0.12), y, 13.6), scale=(0.15, 1, 1.15))
            BP.assign(em, M["gold"])

    # chandelier: gold ring with 8 brass lamp shades hanging under it, opening DOWNWARD,
    # a glowing bulb in each and a spot light pointing at the floor
    cz, cy = 17.0, 8.0
    ring = BP.torus("ChandelierRing", 2.6, 0.12, 96, 16, loc=(0, cy, cz))
    BP.assign(ring, M["gold"])
    chain = cylinder("ChandelierChain", 0.07, CEIL_Z - cz, (0, cy, cz), M["gold"], 12)
    shade_prof = [(0.06, 0.0), (0.14, -0.08), (0.3, -0.32), (0.5, -0.62), (0.53, -0.66)]
    for k in range(8):
        a = k / 8 * 2 * math.pi
        x, y = 2.6 * math.cos(a), cy + 2.6 * math.sin(a)
        rod = cylinder(f"LampRod_{k}", 0.035, 0.55, (x, y, cz - 0.55), M["gold"], 10)
        sh = BP.lathe(f"LampShade_{k}", shade_prof, 48)
        sh.location = (x, y, cz - 0.55)
        so_ = sh.modifiers.new("Solid", "SOLIDIFY"); so_.thickness = 0.03; so_.offset = 1.0
        BP.subsurf(sh, 1)
        BP.assign(sh, M["brass"])
        bulb = BP.uv_sphere(f"LampBulb_{k}", 0.13, 16, 10, loc=(x, y, cz - 1.0))
        BP.assign(bulb, M["candle"])
        sp = bpy.data.lights.new(f"ChandLight_{k}", "SPOT")
        sp.energy = 350; sp.color = (1.0, 0.68, 0.38); sp.shadow_soft_size = 0.15
        sp.spot_size = math.radians(85); sp.spot_blend = 0.6
        plo = bpy.data.objects.new(f"ChandLight_{k}", sp); BP.link(plo)
        plo.location = (x, y, cz - 1.05)        # default spot direction is -Z: straight down

    # treasure chests + coin piles near the dais
    for k, (x, y, rz) in enumerate(((-6.2, 19.0, 0.35), (6.0, 18.0, -0.4))):
        chest = box(f"Chest_{k}", (2.2, 1.4, 1.3), (x, y, 0.65), M["wood"], bevel=0.06, rot=(0, 0, rz))
        for b_ in (-0.7, 0.0, 0.7):
            off = Vector((math.cos(rz), math.sin(rz), 0)) * b_
            box(f"ChestBand_{k}_{b_}", (0.14, 1.46, 1.36), (x + off.x, y + off.y, 0.66), M["gold"], bevel=0.02, rot=(0, 0, rz))
        lid = box(f"ChestLid_{k}", (2.2, 1.4, 0.35), (x, y, 1.45), M["wood"], bevel=0.08, rot=(-0.9, 0, rz))
        lid.location = (x - math.sin(rz) * 0.55, y + math.cos(rz) * 0.55, 1.75)
        glow = BP.uv_sphere(f"ChestGold_{k}", 0.9, 32, 16, loc=(x, y, 1.25), scale=(1.0, 0.6, 0.35))
        BP.assign(glow, M["gold"])
        # coin pile spilling forward
        for c in range(170):
            ang = R.uniform(0, 2 * math.pi)
            rr = abs(R.gauss(0, 1.2))
            cxp = x + math.cos(ang) * rr - math.sin(rz) * 0.0
            cyp = y - 1.1 + math.sin(ang) * rr * 0.7
            hz = max(0.0, 0.5 - rr * 0.35) + R.uniform(0, 0.04)
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.16, depth=0.035, location=(cxp, cyp, hz + 0.02),
                                                rotation=(R.uniform(-0.6, 0.6), R.uniform(-0.6, 0.6), R.uniform(0, 3)))
            coin = bpy.context.active_object
            coin.name = f"Coin_{k}_{c}"
            BP.assign(coin, M["gold"])

    build_statues(M["stone"], mat_statue(), M["gold"])
    build_vault(M["gold"])

    # god-ray haze
    if volume:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, (BACK_Y + FRONT_Y) / 2, CEIL_Z / 2))
        vol = bpy.context.active_object
        vol.name = "Haze"
        vol.scale = (ROOM_X * 2, BACK_Y - FRONT_Y, CEIL_Z)
        vm = bpy.data.materials.new("Haze")
        vm.use_nodes = True
        N, L = vm.node_tree.nodes, vm.node_tree.links
        N.remove(N.get("Principled BSDF"))
        out = [n for n in N if n.type == "OUTPUT_MATERIAL"][0]
        pv = N.new("ShaderNodeVolumePrincipled")
        pv.inputs["Density"].default_value = 0.0045
        pv.inputs["Anisotropy"].default_value = 0.55
        pv.inputs["Color"].default_value = (1.0, 0.9, 0.8, 1)
        L.new(pv.outputs[0], out.inputs["Volume"])
        vol.data.materials.append(vm)
    return M




# ----------------------------------------------------------------- architectural detail (blender-modeling recipes)

def fluted_column(name, r, h, loc, mat, flutes=20, depth=0.07, seg=120, rows=48):
    """Classical shaft: concave flutes that fade out near both ends (apophyge), smooth shaded."""
    bm_ = bmesh.new(); ringsv = []
    for j in range(rows + 1):
        v = j / rows; z = v * h
        fade = min(1.0, v / 0.06, (1 - v) / 0.06)
        ent = 1.0 - 0.06 * v                     # slight entasis taper
        row = []
        for i in range(seg):
            a = i / seg * 2 * math.pi
            rr = r * ent * (1 - depth * fade * (0.5 + 0.5 * math.cos(flutes * a)) ** 2)
            row.append(bm_.verts.new((loc[0] + rr * math.cos(a), loc[1] + rr * math.sin(a), loc[2] + z)))
        ringsv.append(row)
    for j in range(rows):
        for i in range(seg):
            bm_.faces.new((ringsv[j][i], ringsv[j][(i + 1) % seg], ringsv[j + 1][(i + 1) % seg], ringsv[j + 1][i]))
    me = bpy.data.meshes.new(name); bm_.to_mesh(me); bm_.free()
    o = BP.new_obj(name, me); BP.smooth(o); BP.assign(o, mat)
    return o


def column_base(name, r, loc, mat):
    """Attic base: square plinth + torus + scotia + torus, overlapping the shaft foot (no seam)."""
    box(name + "_plinth", (r * 2.6, r * 2.6, 0.45), (loc[0], loc[1], loc[2] + 0.225), mat, bevel=0.06)
    prof = [(r * 1.22, 0.42), (r * 1.25, 0.55), (r * 1.18, 0.68), (r * 1.06, 0.72), (r * 1.02, 0.82),
            (r * 1.1, 0.9), (r * 1.12, 0.98), (r * 1.04, 1.06), (r * 0.98, 1.12)]
    o = BP.lathe(name + "_mould", BP.catmull(prof, 40), 96); o.location = loc; BP.assign(o, mat)
    return o


def column_capital(name, r, loc, mat):
    """Doric-ish capital: necking ring, echinus, square abacus with a bevel, sitting on the shaft top."""
    prof = [(r * 0.96, -0.1), (r * 1.0, 0.0), (r * 1.06, 0.06), (r * 1.0, 0.12), (r * 1.02, 0.3),
            (r * 1.2, 0.48), (r * 1.38, 0.62), (r * 1.42, 0.7)]
    o = BP.lathe(name + "_echinus", BP.catmull(prof, 40), 96); o.location = loc; BP.assign(o, mat)
    box(name + "_abacus", (r * 3.0, r * 3.0, 0.42), (loc[0], loc[1], loc[2] + 0.88), mat, bevel=0.08)
    return o


def arch_frame(name, x, y, z, w, h, mat, t=0.22):
    """Stone moulding around an arched window, with a keystone."""
    pts = [Vector((x - w / 2 - t, y, z - 0.1)), Vector((x - w / 2 - t, y, z + h - w / 2))]
    for i in range(1, 32):
        a = math.pi - i / 32 * math.pi
        pts.append(Vector((x + (w / 2 + t) * math.cos(a), y, z + h - w / 2 + (w / 2 + t) * math.sin(a))))
    pts += [Vector((x + w / 2 + t, y, z + h - w / 2)), Vector((x + w / 2 + t, y, z - 0.1))]
    o = BP.tube(name, pts, t, 12); BP.assign(o, mat)
    box(name + "_key", (0.55, 0.45, 0.85), (x, y - 0.05, z + h + t * 0.6), mat, bevel=0.06)
    return o


# ----------------------------------------------------------------- stone chess statues

def mat_statue():
    m, N, L, b = node_mat("StatueStone")
    geo = N.new("ShaderNodeNewGeometry")
    noise = N.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 2.5; noise.inputs["Detail"].default_value = 12
    L.new(geo.outputs["Position"], noise.inputs["Vector"])
    fine = N.new("ShaderNodeTexNoise"); fine.inputs["Scale"].default_value = 40.0; fine.inputs["Detail"].default_value = 6
    L.new(geo.outputs["Position"], fine.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*lin((.42, .4, .37)), 1)
    ramp.color_ramp.elements[1].color = (*lin((.7, .67, .62)), 1)
    L.new(noise.outputs["Fac"], ramp.inputs[0]); L.new(ramp.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.85
    mix = N.new("ShaderNodeMath"); mix.operation = "ADD"
    L.new(noise.outputs["Fac"], mix.inputs[0]); L.new(fine.outputs["Fac"], mix.inputs[1])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.25
    L.new(mix.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def _piece_base(name, mat, top=1.4):
    prof = BP.catmull([[0, 0], [1.25, 0], [1.25, .18], [1.05, .3], [1.05, .42], [.8, .6], [.62, top]], 40)
    o = BP.lathe(name, prof + [(0.0, top)], 64)
    BP.subsurf(o, 1)
    BP.assign(o, mat)
    return o


def _knight_head(name, mat, h=3.0, thick=1.05):
    """Classic Staunton knight: side silhouette extruded, bevelled and smoothed. Faces +x."""
    sil = [(-0.36, 0.0), (0.34, 0.0), (0.3, 0.14), (0.2, 0.26), (0.26, 0.38), (0.44, 0.5), (0.56, 0.58),
           (0.58, 0.65), (0.52, 0.71), (0.36, 0.71), (0.28, 0.76), (0.24, 0.86), (0.17, 0.97), (0.1, 1.0),
           (0.06, 0.93), (0.0, 0.99), (-0.06, 0.92), (-0.14, 0.86), (-0.3, 0.74), (-0.4, 0.55), (-0.4, 0.3)]
    bm_ = bmesh.new()
    vs = [bm_.verts.new((x * h, 0.0, z * h)) for x, z in sil]
    f = bm_.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm_, geom=[f])
    moved = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm_, verts=moved, vec=(0, thick, 0))
    bmesh.ops.translate(bm_, verts=bm_.verts, vec=(0, -thick / 2, 0))
    bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces)
    me = bpy.data.meshes.new(name); bm_.to_mesh(me); bm_.free()
    o = BP.new_obj(name, me)
    bev = o.modifiers.new("Bevel", "BEVEL"); bev.width = 0.09; bev.segments = 3; bev.limit_method = "ANGLE"
    BP.subsurf(o, 1)
    BP.smooth(o)
    BP.assign(o, mat)
    # eye + nostril carved as small dark-ish dents read through the bump; mane ridge
    for sy in (-1, 1):
        eye = BP.uv_sphere(f"{name}_eye{sy}", 0.11 * h / 3, 16, 8, loc=(0.24 * h, sy * thick * 0.5, 0.8 * h), scale=(1, 0.5, 1))
        BP.assign(eye, mat); eye.parent = o
    mane = BP.tube(f"{name}_mane", [Vector((x * h, 0, z * h)) for x, z in
                                    [(-0.06, 0.95), (-0.2, 0.84), (-0.33, 0.7), (-0.42, 0.5), (-0.43, 0.28)]],
                   lambda t: 0.16 * h / 3 * (1 - 0.4 * t), 12)
    BP.assign(mane, mat); mane.parent = o
    return o


def _crown_spikes(parent, mat, z, r, n, h, ball):
    for k in range(n):
        a = k / n * 2 * math.pi
        c = BP.cone(f"{parent.name}_spike{k}", 0.16, h, 16)
        c.location = (r * math.cos(a), r * math.sin(a), z)
        BP.assign(c, mat); c.parent = parent
        b = BP.uv_sphere(f"{parent.name}_ball{k}", ball, 16, 8, loc=(r * math.cos(a), r * math.sin(a), z + h))
        BP.assign(b, mat); b.parent = parent


def _collar(root, name, r, z, t, mat):
    """Crisp ring (overlaps the body a little so there is no seam)."""
    c = BP.torus(name, r, t, 96, 16, loc=(0, 0, z)); BP.assign(c, mat); c.parent = root
    return c


def chess_statue(kind, name, mat):
    """Returns the root object of a stone chess piece (about 6 units tall at scale 1)."""
    root = bpy.data.objects.new(name, None); BP.link(root)
    _collar(root, name + "_footring", 1.18, 0.22, 0.09, mat)          # every piece: a beaded foot ring
    if kind == "knight":
        base = _piece_base(name + "_base", mat, top=1.2); base.parent = root
        head = _knight_head(name + "_head", mat); head.parent = root; head.location = (0, 0, 1.05)
    elif kind == "rook":
        prof = BP.catmull([[0, 0], [1.3, 0], [1.3, .2], [1.1, .35], [1.0, .6], [0.85, 2.8], [1.05, 3.1], [1.1, 3.9]], 50)
        body = BP.lathe(name + "_body", prof + [(0.0, 3.9)], 96); BP.subsurf(body, 1, 2); BP.assign(body, mat); body.parent = root
        _collar(root, name + "_band", 1.02, 2.95, 0.08, mat); _collar(root, name + "_band2", 0.92, 0.62, 0.07, mat)
        for k in range(6):
            a = k / 6 * 2 * math.pi
            mer = box(f"{name}_merlon{k}", (0.55, 0.45, 0.55), (0.82 * math.cos(a), 0.82 * math.sin(a), 4.15), mat, bevel=0.06, rot=(0, 0, a))
            mer.parent = root
    elif kind == "bishop":
        prof = BP.catmull([[0, 0], [1.2, 0], [1.2, .2], [1.0, .35], [.75, .7], [.5, 2.4], [.85, 2.6], [.5, 2.75],
                           [.75, 3.4], [.7, 4.0], [.35, 4.5], [0.0, 4.65]], 60)
        body = BP.lathe(name + "_body", prof, 96); BP.subsurf(body, 1, 2); BP.assign(body, mat); body.parent = root
        _collar(root, name + "_neck", 0.62, 2.6, 0.09, mat)
        ball = BP.uv_sphere(name + "_ball", 0.22, 24, 12, loc=(0, 0, 4.8)); BP.assign(ball, mat); ball.parent = root
        # the mitre's slit: a thin dark wedge cut look via a slim box set into the head
        sl = box(name + "_slit", (0.08, 0.9, 0.7), (0.36, 0, 3.95), mat, bevel=0.0, rot=(0, -0.55, 0)); sl.parent = root
    elif kind in ("king", "queen"):
        prof = BP.catmull([[0, 0], [1.35, 0], [1.35, .22], [1.1, .4], [.8, .8], [.55, 3.0], [.95, 3.2], [.6, 3.4],
                           [.85, 4.2], [.95, 4.45], [0.0, 4.5]], 60)
        body = BP.lathe(name + "_body", prof, 96); BP.subsurf(body, 1, 2); BP.assign(body, mat); body.parent = root
        _collar(root, name + "_neck", 0.8, 3.2, 0.1, mat); _collar(root, name + "_crownring", 0.92, 4.38, 0.07, mat)
        if kind == "king":
            cv = box(name + "_crossV", (0.28, 0.28, 1.1), (0, 0, 5.05), mat, bevel=0.05); cv.parent = root
            ch = box(name + "_crossH", (0.8, 0.28, 0.28), (0, 0, 5.2), mat, bevel=0.05); ch.parent = root
        else:
            _crown_spikes(root, mat, 4.35, 0.75, 8, 0.45, 0.13)
            top = BP.uv_sphere(name + "_top", 0.3, 24, 12, loc=(0, 0, 4.7)); BP.assign(top, mat); top.parent = root
    return root


PLAQUE_MAT = [None]


def build_statues(stone, statue, gold=None):
    """Stone chess pieces on plinths down both sides of the hall (faces toward the carpet)."""
    spots = [("knight", -7.6, 2.5, -0.6), ("knight", 7.6, 2.5, math.pi + 0.6),   # turned toward camera
             ("rook", -8.6, 11.0, 0.0), ("bishop", 8.6, 11.0, 0.0),
             ("queen", -9.6, 19.5, 0.0), ("king", 9.6, 19.5, 0.0)]
    PLAQUE_MAT[0] = gold or stone
    for k, (kind, x, y, rz) in enumerate(spots):
        box(f"PlinthFoot_{k}", (3.6, 3.6, 0.3), (x, y, 0.15), stone, bevel=0.06)          # stepped mouldings
        box(f"Plinth_{k}", (3.1, 3.1, 1.1), (x, y, 0.82), stone, bevel=0.1)
        box(f"PlinthNeck_{k}", (3.3, 3.3, 0.14), (x, y, 1.42), stone, bevel=0.04)
        box(f"PlinthCap_{k}", (3.6, 3.6, 0.22), (x, y, 1.56), stone, bevel=0.07)
        fy = y - 1.56 if abs(rz) < 1.0 or abs(rz - math.pi) > 2.0 else y - 1.56
        box(f"PlinthPlaque_{k}", (1.6, 0.06, 0.55), (x, y - 1.57, 0.85), PLAQUE_MAT[0], bevel=0.015)   # gold plaque toward camera
        root = chess_statue(kind, f"Statue_{kind}_{k}", statue)
        root.location = (x, y, 1.65)
        root.rotation_euler = (0, 0, rz)
        root.scale = (1.15, 1.15, 1.15)




# ----------------------------------------------------------------- throne

THRONE_Y = 12.0   # brought forward and enlarged so it reads above and around Pion's head


def build_throne(M):
    """Grand gold throne on a three-step dais: tall red-velvet back with an arched crest, a gold
    crown on top, tall corner posts with finials, scrolled arms."""
    gold, velvet, ty = M["gold"], M["velvet"], THRONE_Y
    for s_, (w, d, h) in enumerate(((15.0, 9.0, 0.45), (12.5, 7.6, 0.9), (10.0, 6.2, 1.35))):
        box(f"Dais_{s_}", (w, d, 0.45), (0, ty, h - 0.225), M["marbleL"] if s_ % 2 == 0 else M["stone"], bevel=0.06)
    for s_, w in enumerate((15.0, 12.5, 10.0)):   # gold nosing on each step
        box(f"DaisTrim_{s_}", (w + 0.05, 0.12, 0.12), (0, ty - (9.0, 7.6, 6.2)[s_] / 2, (0.45, 0.9, 1.35)[s_] - 0.04), gold, bevel=0.02)
    z0, W, D = 1.35, 11.0, 4.4
    box("ThroneSeat", (W * 0.82, D, 2.2), (0, ty, z0 + 1.1), gold, bevel=0.18)
    box("ThroneCushion", (W * 0.7, D * 0.85, 0.7), (0, ty - 0.2, z0 + 2.45), velvet, bevel=0.25)
    back_y, back_h = ty + D / 2 - 0.4, 4.8   # crest + crown just clear Pion's head, like the creator's frames
    box("ThroneBack", (W * 0.82, 0.9, back_h), (0, back_y, z0 + 2.2 + back_h / 2), gold, bevel=0.18)
    box("ThroneBackPad", (W * 0.62, 0.3, back_h * 0.82), (0, back_y - 0.5, z0 + 2.4 + back_h * 0.45), velvet, bevel=0.2)
    top = z0 + 2.2 + back_h
    # arched crest: gold half-disc with a velvet inner half-disc (semicircles, flat side down on the back)
    def half_disc(nm, r, depth, y, mat):
        bm_ = bmesh.new()
        ring = [bm_.verts.new((r * math.cos(math.pi * i / 48), 0.0, r * math.sin(math.pi * i / 48))) for i in range(49)]
        f = bm_.faces.new(ring)
        ext = bmesh.ops.extrude_face_region(bm_, geom=[f])
        bmesh.ops.translate(bm_, verts=[e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)], vec=(0, depth, 0))
        bmesh.ops.translate(bm_, verts=bm_.verts, vec=(0, -depth / 2, 0))
        bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces)
        me = bpy.data.meshes.new(nm); bm_.to_mesh(me); bm_.free()
        o = BP.new_obj(nm, me); o.location = (0, y, top - 0.05)
        bv = o.modifiers.new("Bevel", "BEVEL"); bv.width = 0.1; bv.segments = 3; bv.limit_method = "ANGLE"
        BP.assign(o, mat)
        return o
    half_disc("ThroneCrest", W * 0.41, 0.9, back_y, gold)
    half_disc("ThroneCrestPad", W * 0.31, 0.3, back_y - 0.5, velvet)
    # gold piping round the crest and the velvet back, gold studs along the pad border
    rc = W * 0.36
    pipe = [Vector((rc * math.cos(math.pi * i / 40), back_y - 0.66, top - 0.05 + rc * math.sin(math.pi * i / 40))) for i in range(41)]
    pp = BP.tube("ThronePiping", pipe, 0.09, 10); BP.assign(pp, gold)
    pw, ph = W * 0.62 / 2, back_h * 0.82
    zb = z0 + 2.4 + back_h * 0.45 - ph / 2
    rect = [Vector((-pw, back_y - 0.66, zb)), Vector((pw, back_y - 0.66, zb)), Vector((pw, back_y - 0.66, zb + ph)), Vector((-pw, back_y - 0.66, zb + ph)), Vector((-pw, back_y - 0.66, zb))]
    dense = []
    for i in range(len(rect) - 1):
        for k in range(12):
            dense.append(rect[i].lerp(rect[i + 1], k / 12))
    pr = BP.tube("ThronePadPiping", dense + [rect[-1]], 0.08, 10); BP.assign(pr, gold)
    for k, pt in enumerate(dense[::3]):
        st = BP.uv_sphere(f"ThroneStud_{k}", 0.11, 12, 8, loc=(pt.x, pt.y - 0.06, pt.z)); BP.assign(st, gold)
    # gold crown on the crest
    cz = top - 0.2 + W * 0.41
    band = BP.lathe("ThroneCrownBand", [(1.3, -0.45), (1.42, 0.0), (1.55, 0.45)], 64)
    band.location = (0, back_y, cz + 0.4); sol = band.modifiers.new("Solid", "SOLIDIFY"); sol.thickness = 0.12
    BP.assign(band, gold)
    for k in range(5):
        a = math.pi * (0.15 + 0.7 * k / 4)          # spikes across the front half, facing the camera
        x, yy = 1.5 * math.cos(a), -1.5 * math.sin(a)
        h = 1.5 if k % 2 == 0 else 1.05
        sp = BP.cone(f"ThroneCrownSpike_{k}", 0.24, h, 24); sp.location = (x, back_y + yy * 0.35, cz + 0.8); BP.assign(sp, gold)
        bl = BP.uv_sphere(f"ThroneCrownBall_{k}", 0.24, 24, 12, loc=(x, back_y + yy * 0.35, cz + 0.8 + h)); BP.assign(bl, gold)
        gem = BP.uv_sphere(f"ThroneCrownGem_{k}", 0.16, 16, 8, loc=(x * 1.02, back_y + yy * 0.38 - 0.05, cz + 0.45)); BP.assign(gem, M.get("ruby") or gold)
    # tall corner posts with finials
    for sx in (-1, 1):
        x = sx * (W * 0.41 + 0.35)
        cylinder(f"ThronePost_{sx}", 0.42, back_h, (x, back_y, z0 + 1.6), gold, 32)
        fin = BP.uv_sphere(f"ThroneFinial_{sx}", 0.58, 32, 16, loc=(x, back_y, z0 + 1.6 + back_h + 0.45)); BP.assign(fin, gold)
        tip = BP.cone(f"ThroneFinialTip_{sx}", 0.22, 0.7, 20); tip.location = (x, back_y, z0 + 1.6 + back_h + 0.9); BP.assign(tip, gold)
        box(f"ThroneArm_{sx}", (0.8, D * 0.95, 1.6), (sx * (W * 0.41 + 0.1), ty - 0.1, z0 + 3.0), gold, bevel=0.2)
        scroll = BP.torus(f"ThroneScroll_{sx}", 0.55, 0.22, 48, 12, loc=(sx * (W * 0.41 + 0.1), ty - D / 2 + 0.1, z0 + 3.4))
        scroll.rotation_euler = (0, math.pi / 2, 0); BP.assign(scroll, gold)

# ----------------------------------------------------------------- vaulted ceiling

def mat_vault(nu=14, nv=18):
    """Coffered ceiling: deep crimson panels in raised gold frames, a gold rosette in every coffer."""
    m, N, L, b = node_mat("VaultCoffers")
    uv = N.new("ShaderNodeUVMap")
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (nu, nv, 1)
    L.new(uv.outputs["UV"], mp.inputs["Vector"])
    brick = N.new("ShaderNodeTexBrick"); brick.offset = 0.0; brick.offset_frequency = 1
    brick.inputs["Scale"].default_value = 1.0; brick.inputs["Brick Width"].default_value = 1.0
    brick.inputs["Row Height"].default_value = 1.0; brick.inputs["Mortar Size"].default_value = 0.13
    brick.inputs["Mortar Smooth"].default_value = 0.35
    L.new(mp.outputs[0], brick.inputs["Vector"])
    vor = N.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 1.0; vor.inputs["Randomness"].default_value = 0.0
    L.new(mp.outputs[0], vor.inputs["Vector"])
    ros = N.new("ShaderNodeMapRange"); ros.inputs["From Min"].default_value = 0.13; ros.inputs["From Max"].default_value = 0.16
    ros.inputs["To Min"].default_value = 1.0; ros.inputs["To Max"].default_value = 0.0
    L.new(vor.outputs["Distance"], ros.inputs["Value"])
    ring = N.new("ShaderNodeMapRange"); ring.inputs["From Min"].default_value = 0.0; ring.inputs["From Max"].default_value = 0.025
    ring.inputs["To Min"].default_value = 1.0; ring.inputs["To Max"].default_value = 0.0
    dist = N.new("ShaderNodeMath"); dist.operation = "ABSOLUTE"
    sub = N.new("ShaderNodeMath"); sub.operation = "SUBTRACT"; sub.inputs[1].default_value = 0.27
    L.new(vor.outputs["Distance"], sub.inputs[0]); L.new(sub.outputs[0], dist.inputs[0]); L.new(dist.outputs[0], ring.inputs["Value"])
    goldmask = N.new("ShaderNodeMath"); goldmask.operation = "MAXIMUM"
    g2 = N.new("ShaderNodeMath"); g2.operation = "MAXIMUM"
    L.new(brick.outputs["Fac"], goldmask.inputs[0]); L.new(ros.outputs[0], goldmask.inputs[1])
    L.new(goldmask.outputs[0], g2.inputs[0]); L.new(ring.outputs[0], g2.inputs[1])
    # panel: crimson with a darker vignette toward the frame
    shade = N.new("ShaderNodeMapRange"); shade.inputs["From Min"].default_value = 0.1; shade.inputs["From Max"].default_value = 0.5
    shade.inputs["To Min"].default_value = 1.0; shade.inputs["To Max"].default_value = 0.55
    L.new(vor.outputs["Distance"], shade.inputs["Value"])
    pan = N.new("ShaderNodeMix"); pan.data_type = "RGBA"; pan.blend_type = "MULTIPLY"; pan.inputs["Factor"].default_value = 1.0
    pan.inputs[6].default_value = (*lin((.5, .05, .08)), 1)
    L.new(shade.outputs[0], pan.inputs[7])
    col = N.new("ShaderNodeMix"); col.data_type = "RGBA"
    L.new(pan.outputs[2], col.inputs[6]); col.inputs[7].default_value = (1.0, 0.72, 0.28, 1)
    L.new(g2.outputs[0], col.inputs["Factor"]); L.new(col.outputs[2], b.inputs["Base Color"])
    L.new(g2.outputs[0], b.inputs["Metallic"])
    rough = N.new("ShaderNodeMapRange"); rough.inputs["To Min"].default_value = 0.6; rough.inputs["To Max"].default_value = 0.25
    L.new(g2.outputs[0], rough.inputs["Value"]); L.new(rough.outputs[0], b.inputs["Roughness"])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.6; bump.inputs["Distance"].default_value = 0.15
    L.new(g2.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def build_vault(gold):
    """Barrel vault over the hall, coffered (gold frames, crimson panels, rosettes), big gold
    transverse ribs springing from the pillars, and a gold cornice along the wall tops."""
    R, K, seg_t, y0, y1 = ROOM_X, 0.55, 64, FRONT_Y, BACK_Y
    arc = lambda th: (R * math.cos(th), SPRING_Z + R * K * math.sin(th))
    ny = 48
    bm_ = bmesh.new(); grid = []
    for j in range(ny + 1):
        y = y0 + (y1 - y0) * j / ny
        grid.append([bm_.verts.new((arc(math.pi * i / seg_t)[0], y, arc(math.pi * i / seg_t)[1])) for i in range(seg_t + 1)])
    uvl = bm_.loops.layers.uv.new("UVMap")
    for j in range(ny):
        for i in range(seg_t):
            f = bm_.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            for loop, (ii, jj) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                loop[uvl].uv = (ii / seg_t, jj / ny)
    me = bpy.data.meshes.new("Vault"); bm_.to_mesh(me); bm_.free()
    v = BP.new_obj("Vault", me); BP.smooth(v)
    BP.assign(v, mat_vault())
    inset = 0.15
    def arc_pts(y, n=72):
        return [Vector((arc(math.pi * i / n)[0] * (1 - inset / R), y, arc(math.pi * i / n)[1] - inset)) for i in range(n + 1)]
    for k, y in enumerate((-2.0, 9.0, 20.0)):          # over every pillar pair
        rib = BP.tube(f"VaultRib_{k}", arc_pts(y), 0.34, 16); BP.assign(rib, gold)
        boss = BP.uv_sphere(f"VaultBoss_{k}", 0.55, 32, 16, loc=(0, y, SPRING_Z + R * K - inset - 0.35)); BP.assign(boss, gold)
    for sx in (-1, 1):                                  # cornice where the vault meets the walls
        for nm, dz, r in (("CorniceA", 0.0, 0.32), ("CorniceB", -0.55, 0.18)):
            t = BP.tube(f"{nm}_{sx}", [Vector((sx * (ROOM_X - 0.25), FRONT_Y, SPRING_Z + dz)), Vector((sx * (ROOM_X - 0.25), BACK_Y, SPRING_Z + dz))], r, 16)
            BP.assign(t, gold)
    t = BP.tube("CorniceBack", [Vector((-ROOM_X, BACK_Y - 0.25, SPRING_Z)), Vector((ROOM_X, BACK_Y - 0.25, SPRING_Z))], 0.32, 16)
    BP.assign(t, gold)


# ----------------------------------------------------------------- black outlines on the set

SET_OUTLINE = [  # (name prefix, outline width in world units)
    ("Coin_", 0.015), ("LampShade_", 0.03), ("LampRod_", 0.02), ("LampBulb_", 0.02), ("ChandelierRing", 0.04),
    ("ChandelierChain", 0.025), ("TorchStick", 0.03), ("TorchCup", 0.03), ("Statue_", 0.05), ("Plinth", 0.06),
    ("Pillar", 0.07), ("Throne", 0.06), ("Chest", 0.04), ("Dais", 0.06), ("Carpet", 0.04), ("Window", 0.04),
    ("SideSill", 0.04), ("Damask", 0.04), ("CurtainRod", 0.04), ("Curtain_", 0.05), ("TieBack", 0.03),
    ("Banner", 0.04), ("VaultRib", 0.05), ("VaultBoss", 0.04), ("Cornice", 0.04), ("Mullion", 0.02),
]


def setup_freestyle(sc, exclude_objs, res):
    """Black ink lines on the whole set: silhouettes, borders, creases, contours (cartoon look).
    The hidden Pion proxy and the haze volume are excluded."""
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = "ABSOLUTE"
    sc.render.line_thickness = max(1.5, res[0] / 340.0)   # ~3 px at 1080 wide
    coll = bpy.data.collections.new("NoInk"); sc.collection.children.link(coll)
    for o in exclude_objs:
        if o.name not in coll.objects:
            coll.objects.link(o)
    vl = sc.view_layers[0]
    fs = vl.freestyle_settings
    fs.mode = "EDITOR"
    fs.crease_angle = math.radians(138)
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("Ink")
    ls.select_by_visibility = True; ls.visibility = "VISIBLE"
    ls.select_by_edge_types = True
    for et in ("silhouette", "border", "crease", "external_contour", "contour"):
        setattr(ls, "select_" + et, True)
    ls.select_by_collection = True; ls.collection = coll; ls.collection_negation = "EXCLUSIVE"
    st = ls.linestyle or bpy.data.linestyles.new("InkStyle")   # factory-empty files have no line style yet
    ls.linestyle = st
    st.color = (0.01, 0.008, 0.008)
    st.thickness = 1.0
    st.alpha = 1.0
    return ls


OUTLINE_K = 1.8   # global ink thickness multiplier (inverted-hull mode)


def add_set_outlines():
    """Inverted-hull black ink on every piece of furniture (not floor, walls or vault shell):
    the far side of a slightly grown, flipped copy shows around each silhouette."""
    ink = TT.outline_mat()
    em = [n for n in ink.node_tree.nodes if n.type == "EMISSION"][0]
    em.inputs["Color"].default_value = (0.008, 0.006, 0.006, 1)
    ink.name = "SetInk"
    from mathutils import Matrix
    n = 0
    for o in list(bpy.data.objects):
        if o.type != "MESH" or o.name.startswith(("Tile_", "Floor_")):
            continue
        w = next((wd for pre, wd in SET_OUTLINE if o.name.startswith(pre)), None)
        if w is None:
            continue
        if any(abs(c - 1.0) > 1e-4 for c in o.scale) and not o.children:
            o.data.transform(Matrix.Diagonal((*o.scale, 1.0)))   # bake scale so the hull is even
            o.scale = (1.0, 1.0, 1.0)
        world_s = o.matrix_world.to_scale()
        TT.add_outline(o, ink, OUTLINE_K * w / max(1e-4, (world_s.x + world_s.y + world_s.z) / 3))
        n += 1
    return n

# ----------------------------------------------------------------- pion

def pion_mat(name, base=None, ramp_fn=None, spec=0.0, dots=False, floor=0.06, gi=0.2):
    """Cartoon material that is lit by the scene: toon diffuse (stepped, takes every light's
    colour and shadow), a little true diffuse (room bounce), a low flat floor."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    for n in list(N):
        if n.type != "OUTPUT_MATERIAL":
            N.remove(n)
    out = [n for n in N if n.type == "OUTPUT_MATERIAL"][0]
    if ramp_fn:
        col = ramp_fn(N, L)
    else:
        rgb = N.new("ShaderNodeRGB"); rgb.outputs[0].default_value = (*lin(base), 1)
        col = rgb.outputs[0]
    if dots:
        tc = N.new("ShaderNodeTexCoord")
        vor = N.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 3.6
        L.new(tc.outputs["Object"], vor.inputs["Vector"])
        mr = N.new("ShaderNodeMapRange"); mr.interpolation_type = "STEPPED"; mr.inputs["Steps"].default_value = 1.0
        mr.inputs["From Max"].default_value = 0.13; mr.inputs["To Min"].default_value = 1.0; mr.inputs["To Max"].default_value = 0.0
        L.new(vor.outputs["Distance"], mr.inputs["Value"])
        mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"
        L.new(col, mx.inputs[6]); mx.inputs[7].default_value = (*lin((.1, .07, .06)), 1)
        L.new(mr.outputs[0], mx.inputs["Factor"])
        col = mx.outputs[2]

    def scaled(k):
        s = N.new("ShaderNodeMix"); s.data_type = "RGBA"; s.blend_type = "MULTIPLY"; s.inputs["Factor"].default_value = 1.0
        L.new(col, s.inputs[6]); s.inputs[7].default_value = (k, k, k, 1)
        return s.outputs[2]

    toon = N.new("ShaderNodeBsdfToon"); toon.component = "DIFFUSE"
    toon.inputs["Size"].default_value = 0.62; toon.inputs["Smooth"].default_value = 0.02
    L.new(scaled(1.0 - gi), toon.inputs["Color"])
    dif = N.new("ShaderNodeBsdfDiffuse")
    L.new(scaled(gi), dif.inputs["Color"])
    em = N.new("ShaderNodeEmission")
    L.new(scaled(floor), em.inputs["Color"])
    a1 = N.new("ShaderNodeAddShader"); L.new(toon.outputs[0], a1.inputs[0]); L.new(dif.outputs[0], a1.inputs[1])
    a2 = N.new("ShaderNodeAddShader"); L.new(a1.outputs[0], a2.inputs[0]); L.new(em.outputs[0], a2.inputs[1])
    last = a2
    if spec:
        g = N.new("ShaderNodeBsdfToon"); g.component = "GLOSSY"
        g.inputs["Size"].default_value = 0.14; g.inputs["Smooth"].default_value = 0.05
        g.inputs["Color"].default_value = (spec, spec, spec, 1)
        a3 = N.new("ShaderNodeAddShader"); L.new(last.outputs[0], a3.inputs[0]); L.new(g.outputs[0], a3.inputs[1])
        last = a3
    L.new(last.outputs[0], out.inputs["Surface"])
    return m


def build_pion(expr):
    rig, PM = BP.build(expr)
    cr = bpy.data.objects.get("CrownRoot")
    if cr:   # the proxy must match the engine's proportions exactly (build_pion enlarges the crown)
        cr.scale = (1.0, 1.0, 1.0)
    for o in bpy.data.objects:
        for md in list(o.modifiers):
            if md.type == "PARTICLE_SYSTEM":
                o.modifiers.remove(md)
    ink = TT.outline_mat()
    T = {
        "PionSkin": pion_mat("P_Skin", ramp_fn=TT.skin_ramp, spec=0.45),
        "RingDark": pion_mat("P_Ring", (.16, .05, .05)),
        "Gold": pion_mat("P_Gold", (1.0, .773, .192), spec=0.8, floor=0.16),
        "Velvet": pion_mat("P_Cape", (.784, .078, .227)),
        "FurBase": pion_mat("P_Ermine", (1.0, .97, .9), dots=True, floor=0.16),
        "EyeWhite": TT.flat_mat("P_EyeWhite", (1.0, .98, .95)),
        "Pupil": TT.flat_mat("P_Pupil", (.1, .04, .03)),
        "FaceBrown": TT.flat_mat("P_Brown", TT.INK),
        "Ruby": pion_mat("P_Ruby", (.9, .08, .12), spec=0.8),
    }
    pion_objs = []
    stack = [rig]
    while stack:
        o = stack.pop()
        pion_objs.append(o)
        stack += list(o.children)
    widths = {"Body": 0.065, "Head": 0.065, "Collar": 0.04, "Cape": 0.05, "ErmineCollar": 0.045,
              "Trim_L": 0.045, "Trim_R": 0.045, "Trim_Hem": 0.045, "CrownBand": 0.04}
    for o in pion_objs:
        if o.type != "MESH":
            continue
        for slot in o.material_slots:
            if slot.material and slot.material.name in T:
                slot.material = T[slot.material.name]
        if o.name.startswith(("Brow", "Mouth", "Pupil")):
            continue
        w = widths.get(o.name)
        if w is None:
            w = 0.2 if o.name.startswith("EyeWhite") else 0.03
        TT.add_outline(o, ink, w)
    return rig, pion_objs


# ----------------------------------------------------------------- camera, lights, render

def camera_and_key(res, view=None):
    sc = bpy.context.scene
    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 34
    cam_d.sensor_width = 36
    cam_d.dof.use_dof = True
    cam_d.dof.aperture_fstop = 1.8
    cam = bpy.data.objects.new("Cam", cam_d); BP.link(cam)
    # straight-on and a little above Pion's head, like the engine camera (tiltDeg 6),
    # so the composited engine Pion and its Blender shadow proxy share one perspective
    # close, like the creator's videos: Pion fills ~60 % of the frame height, base near the bottom,
    # head over the throne; a wide lens keeps the chandelier (hung behind him) in shot
    cam.location = (0.0, -10.5, 4.4)
    cam.rotation_euler = (math.radians(90 - 2.0), 0, 0)
    cam_d.lens = 26
    cam_d.shift_y = 0.08
    if res[0] / res[1] > 0.7:   # 4:5 / square feeds
        cam.location = (0.0, -9.0, 4.3)
        cam_d.lens = 23
        cam_d.shift_y = 0.06
    cam_d.dof.focus_distance = (Vector((0, -0.5 * PION_SCALE, HEAD_Z)) - cam.location).length
    if view:   # --camview: an exact camera matching the engine's reactCam (eye, target, vertical fov)
        ex, ey, ez, tx, ty, tz, vfov = view
        cam.location = (ex, ey, ez)
        cam.rotation_euler = (Vector((tx, ty, tz)) - cam.location).to_track_quat("-Z", "Y").to_euler()
        cam_d.sensor_fit = "VERTICAL"; cam_d.sensor_height = 24.0
        cam_d.lens = 12.0 / math.tan(math.radians(vfov) / 2)
        cam_d.shift_x = cam_d.shift_y = 0.0
        cam_d.dof.focus_distance = (Vector((0, 0, HEAD_Z)) - cam.location).length
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100

    # motivated key on Pion: warm torch-coloured soft light from camera-left (a torch off frame)
    k = bpy.data.lights.new("KeyTorch", "AREA"); k.shape = "DISK"; k.size = 3.0
    k.energy = 900; k.color = (1.0, 0.72, 0.48)
    ko = bpy.data.objects.new("KeyTorch", k); BP.link(ko)
    ko.location = (-8.5, -2.5, 7.0)   # side-ish key: Pion's shadow falls visibly to the right
    ko.rotation_euler = (Vector((0, 0, 3.0)) - ko.location).to_track_quat("-Z", "Y").to_euler()
    # cool fill from the room (window bounce), very soft
    f = bpy.data.lights.new("FillRoom", "AREA"); f.size = 8.0; f.energy = 250; f.color = (0.7, 0.8, 1.0)
    fo = bpy.data.objects.new("FillRoom", f); BP.link(fo)
    fo.location = (7.0, -8.0, 4.0)
    fo.rotation_euler = (Vector((0, 0, 2.5)) - fo.location).to_track_quat("-Z", "Y").to_euler()
    # rim from the windows behind (key side, per Andy Goralczyk)
    r = bpy.data.lights.new("RimWindow", "AREA"); r.shape = "RECTANGLE"; r.size = 1.5; r.size_y = 5.0
    r.energy = 1300; r.color = (1.0, 0.9, 0.75)
    ro = bpy.data.objects.new("RimWindow", r); BP.link(ro)
    ro.location = (-3.5, 6.0, 7.0)
    ro.rotation_euler = (Vector((0, 0, 3.0)) - ro.location).to_track_quat("-Z", "Y").to_euler()

    w = bpy.data.worlds.new("World"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.01, 0.008, 0.006, 1)


def add_side_window(glass_col, beam_col, energy):
    """Arched window on the left wall with lead mullions and a hard spot through it onto Pion."""
    # side window on the left wall, between the first two pillars
    wx, wy, wz = -ROOM_X + 0.03, 3.5, 4.2
    pane = arch_window_mesh("SideWindow", 3.2, 9.0)
    pane.location = (wx, wy, wz)
    pane.rotation_euler = (0, 0, -math.pi / 2)       # faces +x, into the hall
    glass = mat_emit("SideWindowGlass", glass_col, 18.0)
    BP.assign(pane, glass)
    # lead mullions so the window reads as a window, not a light panel
    lead = BP.mat_simple("Lead", (.05, .05, .05), rough=0.6, metal=0.6)
    for k in range(-1, 2):
        box(f"Mullion_V{k}", (0.08, 0.1, 9.0), (wx + 0.05, wy + k * 1.05, wz + 4.5), lead, bevel=0, rot=(0, 0, 0))
    for zz in (2.0, 4.0, 6.0):
        box(f"Mullion_H{zz}", (0.08, 3.2, 0.1), (wx + 0.05, wy, wz + zz), lead, bevel=0)
    box("SideSill", (0.8, 3.8, 0.35), (wx + 0.3, wy, wz - 0.15), BP.mat_simple("SillStone", (.5, .42, .33), rough=0.8), bevel=0.05)
    # the sun: a narrow, hard spot just inside the glass, aimed at Pion
    sp = bpy.data.lights.new("SunBeam", "SPOT")
    sp.energy = energy
    sp.color = beam_col
    sp.spot_size = math.radians(22)
    sp.spot_blend = 0.25
    sp.shadow_soft_size = 0.25
    so = bpy.data.objects.new("SunBeam", sp)
    BP.link(so)
    so.location = (wx + 0.4, wy, wz + 5.5)
    tgt = Vector((0.4, -0.3, 1.8))
    so.rotation_euler = (tgt - so.location).to_track_quat("-Z", "Y").to_euler()
    so.visible_volume_scatter = True
    return so


EMOTIONS = {
    # chandelier colour/scale, hub, extra lights, haze, comp grade, engine light cue
    "hangat": dict(chand=(1.0, 0.52, 0.2), k=1.0, hub=3500, haze=(0.005, (1.0, 0.85, 0.7)), room=(0.4, (1.0, 0.62, 0.32))),
    "marah": dict(chand=(1.0, 0.22, 0.08), k=0.45, hub=1200, haze=(0.004, (1.0, 0.7, 0.65)), room=(0.35, (1.0, 0.45, 0.25)),
                  under=((1.0, 0.32, 0.1), 900), rim=((1.0, 0.15, 0.05), 2200)),
    "sedih": dict(chand=(1.0, 0.5, 0.2), k=0.0, hub=0, haze=(0.007, (0.7, 0.8, 1.0)), room=(0.25, (0.55, 0.65, 1.0)),
                  window=((0.55, 0.7, 1.0), (0.45, 0.6, 1.0), 65000.0), rim=((0.55, 0.72, 1.0), 2600), rim_side=-1),
    "kaget": dict(chand=(1.0, 0.96, 0.9), k=1.7, hub=9000, haze=(0.004, (1.0, 1.0, 1.0)), room=(0.4, (1.0, 0.9, 0.8)),
                  rim=((0.9, 0.95, 1.0), 2500)),
    "licik": dict(chand=(1.0, 0.5, 0.2), k=0.0, hub=0, haze=(0.006, (0.75, 0.6, 1.0)), room=(0.35, (0.6, 0.5, 1.0)),
                  under=((0.25, 1.0, 0.45), 1300), rim=((0.6, 0.15, 1.0), 3200)),
    "duit": dict(chand=(1.0, 0.72, 0.28), k=1.3, hub=4500, haze=(0.005, (1.0, 0.85, 0.5)), room=(0.24, (1.0, 0.75, 0.35)),
                 chests=((1.0, 0.7, 0.2), 900), top=((1.0, 0.78, 0.35), 2500)),
    # soktahu "enlightenment": cool, dim hall; the open book in his left hand is the light (gold, from below-front)
    "pencerahan": dict(chand=(1.0, 0.5, 0.2), k=0.0, hub=0, haze=(0.006, (0.85, 0.88, 1.0)), room=(0.3, (0.45, 0.58, 0.95)),
                       book=((1.0, 0.78, 0.38), 2600), top=((1.0, 0.86, 0.55), 700)),
    "misteri": dict(chand=(0.65, 0.45, 1.0), k=0.5, hub=1500, haze=(0.007, (0.7, 0.65, 1.0)), room=(0.35, (0.6, 0.55, 1.0)),
                    rim=((0.35, 0.5, 1.0), 1800)),
}
def _load_moods():
    import json
    for cand in (os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "engine", "moods.json"),
                 os.path.expanduser("~/pion/pion_raja/moods.json")):
        if os.path.isfile(cand):
            return json.load(open(cand))["expr_to_mood"]
    return {}


EXPR_TO_EMOTION = _load_moods()   # expression -> lighting mood, shared with engine/camplan.js (engine/moods.json)


def _area(name, loc, target, color, energy, size=1.0, size_y=None):
    d = bpy.data.lights.new(name, "AREA")
    d.energy, d.color, d.size = energy, color, size
    if size_y:
        d.shape, d.size_y = "RECTANGLE", size_y
    o = bpy.data.objects.new(name, d)
    BP.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def mood_emotion(name, volume):
    """Lighting per feeling, built on the chandelier night hall (everything else off)."""
    E = EMOTIONS[name]
    mood_chandelier(volume, color=E["chand"])
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.name.startswith("ChandLight_"):
            o.data.energy *= E["k"]
        if o.name == "ChandHub":
            o.data.energy = E["hub"]
    for m in bpy.data.materials:   # candle flames follow the chandelier (off when it is off)
        if m.name == "LampBulb":
            b = m.node_tree.nodes["Principled BSDF"]
            b.inputs["Emission Color"].default_value = (*E["chand"], 1)
            b.inputs["Emission Strength"].default_value = 60.0 * min(1.0, E["k"]) if E["k"] > 0 else 0.0
    # keep the hall readable (not a horror set): torches back on at a low, tinted level,
    # a big soft bounce from the ceiling, and the stained glass glowing a little
    lvl, rc = E.get("room", (0.35, (1.0, 0.62, 0.32)))
    lvl *= 0.8   # the set a step darker than Pion (value separation); the mood colour stays
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.name.startswith("TorchLight"):
            o.data.energy = 1400.0 * lvl
            o.data.color = rc
        elif o.name.startswith("TorchFlame"):
            o.hide_render = False
    flame = bpy.data.materials.get("Flame")
    if flame:
        flame.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (*rc, 1)
    _area("RoomBounce", (0.0, 6.0, SPRING_Z - 1.0), (0.0, 8.0, 0.0), rc, 9000.0 * lvl, size=22.0)
    _area("VaultFill", (0.0, 8.0, 9.0), (0.0, 8.0, CEIL_Z), (0.85, 0.85, 1.0), 14000.0 * lvl, size=16.0)   # up onto the painted vault
    for m in bpy.data.materials:
        if m.name.startswith("StainedGlass_"):
            for n in m.node_tree.nodes:
                if n.type == "MATH" and n.operation == "MULTIPLY":
                    n.inputs[1].default_value = 7.0 * lvl
    head = (0.0, 0.0, HEAD_Z)
    pcol = bpy.data.collections.get("PionProxy")
    def subject_only(o):   # light-linked to Pion (his light pass), never brightening the set around him
        if pcol:
            o.light_linking.receiver_collection = pcol
        return o
    if "under" in E:   # uplight from the floor in front: menace
        col, en = E["under"]
        subject_only(_area("UnderLight", (0.0, -3.2, 0.25), head, col, en, size=0.9))
    if "rim" in E:     # hard edge from behind, on the key side
        col, en = E["rim"]
        side = E.get("rim_side", 1)   # rim on the key side: the side the mood's light comes from
        subject_only(_area("RimMood", (1.5 * side, 3.2 * PION_SCALE, 5.5 * PION_SCALE), head, col, en, size=1.2, size_y=4.0 * PION_SCALE))
    if "top" in E:     # narrow spot from above
        col, en = E["top"]
        sp = bpy.data.lights.new("TopSpot", "SPOT"); sp.energy = en * 10; sp.color = col
        sp.spot_size = math.radians(28); sp.spot_blend = 0.4; sp.shadow_soft_size = 0.3
        so = bpy.data.objects.new("TopSpot", sp); BP.link(so); so.location = (0.0, -1.5, 15.0); subject_only(so)
        so.rotation_euler = (Vector(head) - so.location).to_track_quat("-Z", "Y").to_euler()
    if "chests" in E:  # treasure glows
        col, en = E["chests"]
        for k in range(2):
            ch = bpy.data.objects.get(f"ChestGold_{k}")
            if ch:
                pl = bpy.data.lights.new(f"ChestGlow_{k}", "POINT"); pl.energy = en; pl.color = col
                pl.shadow_soft_size = 0.5
                po = bpy.data.objects.new(f"ChestGlow_{k}", pl); BP.link(po)
                po.location = ch.location + Vector((0, -0.6, 0.9))
    if "book" in E:    # light from the open book (engine nerd pose: left hand, in front of the chest)
        col, en = E["book"]
        bl = bpy.data.lights.new("BookGlow", "POINT"); bl.energy = en; bl.color = col; bl.shadow_soft_size = 0.35
        bo = bpy.data.objects.new("BookGlow", bl); BP.link(bo)
        bo.location = Vector((0.52, -1.45, 1.85)) * PION_SCALE
    if "window" in E:
        g, b, en = E["window"]
        add_side_window(g, b, en)
    hz = bpy.data.objects.get("Haze")
    if hz and volume:
        pv = hz.data.materials[0].node_tree.nodes["Principled Volume"]
        pv.inputs["Density"].default_value = E["haze"][0]
        pv.inputs["Color"].default_value = (*E["haze"][1], 1)


def mood_window(volume):
    """Dark hall lit by one side window: a hard sunbeam through the haze lands on Pion.
    Torches and candles stay as small glows (practicals), almost no light of their own."""
    for o in bpy.data.objects:
        if o.type != "LIGHT":
            continue
        n = o.name
        if n.startswith("TorchLight"):
            o.data.energy *= 0.06
        elif n.startswith("ChandLight"):
            o.data.energy *= 0.04
        elif n.startswith("WindowSun"):
            o.data.energy *= 0.08          # back windows: glow only
        elif n in ("KeyTorch", "RimWindow"):
            o.data.energy = 0.0
        elif n == "FillRoom":
            o.data.energy = 12.0
    for o in bpy.data.objects:            # dim the emissive flames a little too
        if o.name.startswith(("TorchFlame", "LampBulb")):
            pass
    so = add_side_window((1.0, 0.9, 0.72), (1.0, 0.88, 0.68), 240000.0)
    so.visible_volume_scatter = True
    bpy.context.scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.002, 0.002, 0.003, 1)
    hz = bpy.data.objects.get("Haze")
    if hz and volume:
        hz.data.materials[0].node_tree.nodes["Principled Volume"].inputs["Density"].default_value = 0.011
    for m in bpy.data.materials:          # back stained glass: a dim glow so the eye goes to the sunbeam
        if m.name.startswith("StainedGlass_"):
            for n in m.node_tree.nodes:
                if n.type == "MATH" and n.operation == "MULTIPLY":
                    n.inputs[1].default_value = 2.5


def mood_chandelier(volume, pos=(0.0, 7.5, 16.9), color=(1.0, 0.52, 0.2)):
    """Night hall: the orange chandelier above Pion is the only light. Everything else is off:
    torches (flames hidden), window suns, stained glass dark."""
    ring = bpy.data.objects.get("ChandelierRing")
    old = ring.location.copy() if ring else Vector((0.0, 8.0, 17.0))   # idempotent: move from where it is
    new = Vector(pos)
    d = new - old
    for o in bpy.data.objects:
        if o.name.startswith(("ChandelierRing", "LampRod_", "LampShade_", "LampBulb_", "ChandLight_")):
            o.location += d
    for o in bpy.data.objects:   # a lit fixture should not print its chain/ring shadow on Pion's face
        if o.name.startswith(("ChandelierRing", "ChandelierChain", "LampRod_", "LampShade_", "LampBulb_")):
            o.visible_shadow = False
    ch = bpy.data.objects.get("ChandelierChain")
    if ch:
        h0, h1 = CEIL_Z - old.z, CEIL_Z - new.z
        ch.scale.z = h1 / h0
        ch.location = (new.x, new.y, new.z + h1 / 2)
    for o in bpy.data.objects:
        if o.type == "LIGHT":
            if o.name.startswith(("DrapeKey", "DrapeFill")):
                continue
            if o.name.startswith("ChandLight_"):
                o.data.energy = 700.0
                o.data.color = color
                o.data.shadow_soft_size = 0.15
            else:
                o.data.energy = 0.0
        elif o.name.startswith("TorchFlame"):
            o.hide_render = True
    for m in bpy.data.materials:
        if m.name.startswith("StainedGlass_"):
            for n in m.node_tree.nodes:
                if n.type == "MATH" and n.operation == "MULTIPLY":
                    n.inputs[1].default_value = 0.0
        if m.name == "LampBulb":
            m.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1.0, 0.5, 0.16, 1)
            m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 60.0
    # value separation (Andy: darken the set before brightening the subject): the chandelier, the brightest
    # source, skips the gold throne right behind Pion; the room bounce and torches still show it
    tcol = bpy.data.collections.get("ThroneNoChandelier") or bpy.data.collections.new("ThroneNoChandelier")
    if tcol.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(tcol)
    for o in bpy.data.objects:
        if o.type == "MESH" and o.name.startswith(("Throne", "Dais")) and o.name not in tcol.objects:
            tcol.objects.link(o)
    # one stronger hub light in the ring, also aimed down: the main shadow caster on Pion
    hub = bpy.data.lights.new("ChandHub", "SPOT")
    hub.energy = 3500.0
    hub.color = color
    hub.shadow_soft_size = 0.9
    hub.spot_size = math.radians(110)
    hub.spot_blend = 0.7
    ho = bpy.data.objects.new("ChandHub", hub)
    BP.link(ho)
    ho.location = (new.x, new.y, new.z - 0.6)
    for o in bpy.data.objects:
        if o.type == "LIGHT" and (o.name.startswith("ChandLight_") or o.name == "ChandHub"):
            o.light_linking.receiver_collection = tcol
    for co in tcol.collection_objects:
        co.light_linking.link_state = "EXCLUDE"
    sc = bpy.context.scene
    sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.0, 0.0, 0.0, 1)
    hz = bpy.data.objects.get("Haze")
    if hz and volume:
        hz.data.materials[0].node_tree.nodes["Principled Volume"].inputs["Density"].default_value = 0.006
        hz.data.materials[0].node_tree.nodes["Principled Volume"].inputs["Color"].default_value = (1.0, 0.85, 0.7, 1)


def render_settings(samples, volume):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "CPU"
    cy.samples = samples
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.03
    try:   # OIDN is missing from some Linux ARM builds (e.g. Ubuntu on Android): render without denoise
        cy.denoiser = "OPENIMAGEDENOISE"
        cy.use_denoising = True
    except TypeError:
        cy.use_denoising = False
    cy.max_bounces = 5
    cy.diffuse_bounces = 3
    cy.glossy_bounces = 2
    cy.transmission_bounces = 2
    cy.volume_bounces = 0
    cy.transparent_max_bounces = 16
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    cy.sample_clamp_indirect = 6.0
    cy.volume_step_rate = 4.0 if volume else 1.0
    cy.volume_max_steps = 256
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = "AgX - Punchy"
    except TypeError:
        pass
    sc.view_settings.exposure = 0.0
    sc.render.image_settings.file_format = "PNG"


def load_character(path, height, rotz=0.0):
    """Import the user's own model as the 'Pion slot': same place, same lights and shadow passes.
    Returns (root empty, objects). With path=None returns an empty root (room only)."""
    root = bpy.data.objects.new("CharRoot", None)
    bpy.context.scene.collection.objects.link(root)
    if not path:
        return root, []
    before = set(bpy.data.objects)
    ext = os.path.splitext(path)[1].lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=path)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=path)
    elif ext == ".stl":
        bpy.ops.wm.stl_import(filepath=path)
    elif ext == ".blend":
        with bpy.data.libraries.load(path, link=False) as (src, dst):
            dst.objects = [n for n in src.objects]
        for o in dst.objects:
            if o is not None and o.type not in ("CAMERA", "LIGHT"):
                bpy.context.scene.collection.objects.link(o)
    else:
        raise SystemExit(f"unsupported model type: {ext}")
    objs = [o for o in bpy.data.objects if o not in before and o.type not in ("CAMERA", "LIGHT")]
    for o in [o for o in bpy.data.objects if o not in before and o.type in ("CAMERA", "LIGHT")]:
        bpy.data.objects.remove(o)
    for o in objs:
        if o.parent is None:
            o.parent = root
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs if o.type == "MESH" for c in o.bound_box]
    if not pts:
        raise SystemExit("model has no mesh")
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    k = height / max(hi.z - lo.z, 1e-6)
    for o in objs:
        if o.parent is root:
            o.location -= Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    root.scale = (k, k, k)
    root.rotation_euler.z = math.radians(rotz)
    bpy.context.view_layer.update()
    print("RESULT model", path, f"{len([o for o in objs if o.type == 'MESH'])} meshes, scale {k:.3f}")
    return root, objs


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="castle.blend")
    ap.add_argument("--render", default=None)
    ap.add_argument("--samples", type=int, default=96)
    ap.add_argument("--res", default="1080x1920")
    ap.add_argument("--expr", default="senang")
    ap.add_argument("--novolume", action="store_true")
    ap.add_argument("--no-outline", action="store_true", help="no black ink outlines")
    ap.add_argument("--hull-outline", action="store_true", help="inverted-hull outlines on furniture instead of Freestyle lines")
    ap.add_argument("--proxy", action="store_true",
                    help="Pion invisible to camera/reflections, still casts shadows (for the engine Pion composite)")
    ap.add_argument("--bbox", default=None, help="write the proxy's screen bbox (px) to this JSON")
    ap.add_argument("--camview", default=None, help="ex,ey,ez,tx,ty,tz,vfov: exact camera (Blender units), e.g. from the engine's frame cy,vh,cx,tilt")
    ap.add_argument("--lightpass", default=None,
                    help="also render the proxy alone in white clay, lit by the room (RGBA PNG) for relighting the engine Pion")
    ap.add_argument("--lightpass-only", action="store_true", help="skip the beauty render")
    ap.add_argument("--clean", action="store_true", help="beauty without the proxy's shadow/bounce (a clean plate for video)")
    ap.add_argument("--shadowpass", default=None,
                    help="base path: writes <base>_with.png / <base>_without.png (clay, proxy shadow on/off) at half res; "
                         "their ratio is Pion's floor shadow, which castle_video.py moves with him")
    ap.add_argument("--emotion", default=None, help="lighting per feeling: an emotion preset "
                    "(hangat marah sedih kaget licik duit misteri) or a Pion expression (marah, kecewa, licik...)")
    ap.add_argument("--mood", default="warm", choices=["warm", "window", "chandelier"],
                    help="warm = torch-lit hall; window = dark hall, one sunbeam from a side window onto Pion")
    ap.add_argument("--model", default=None,
                    help="your own character instead of Pion: .glb/.gltf/.fbx/.obj/.blend; scaled to Pion's height, feet at the origin")
    ap.add_argument("--height", type=float, default=4.65,
                    help="character height in Blender units before PION_SCALE (default = Pion's height)")
    ap.add_argument("--rotz", type=float, default=0.0, help="turn the model (degrees) so it faces the camera")
    ap.add_argument("--nochar", action="store_true", help="empty room, no character")
    a = ap.parse_args(argv)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if a.nochar or a.model:
        rig, pion_objs = load_character(a.model, a.height, a.rotz)
    else:
        rig, pion_objs = build_pion(a.expr)
    pcol = bpy.data.collections.new("PionProxy")             # target for light-linked subject lights
    bpy.context.scene.collection.children.link(pcol)
    for o in pion_objs:
        if o.type == "MESH":
            pcol.objects.link(o)
    rig.scale = tuple(v * PION_SCALE for v in rig.scale)   # Pion (or the user model) bigger relative to the hall
    bpy.context.view_layer.update()
    if a.proxy:
        for o in pion_objs:
            if o.type == "MESH":
                o.visible_camera = False
                o.visible_glossy = False
                o.visible_transmission = False
                o.visible_volume_scatter = False
                o.visible_shadow = not a.clean
                o.visible_diffuse = not a.clean
    build_room(volume=not a.novolume)
    camera_and_key(tuple(int(v) for v in a.res.split("x")), [float(v) for v in a.camview.split(",")] if a.camview else None)
    if a.mood == "window":
        mood_window(not a.novolume)
    elif a.mood == "chandelier":
        mood_chandelier(not a.novolume)
    if a.emotion:
        mood_emotion(EXPR_TO_EMOTION.get(a.emotion, a.emotion), not a.novolume)
    render_settings(a.samples, not a.novolume)
    if not a.no_outline:
        if a.hull_outline:
            print("RESULT outlines", add_set_outlines())
        else:
            excl = [o for o in pion_objs if o.type == "MESH"] + [o for o in bpy.data.objects if o.name == "Haze"]
            setup_freestyle(bpy.context.scene, excl, tuple(int(v) for v in a.res.split("x")))
            bpy.context.scene.camera.data.dof.aperture_fstop = 3.5   # crisp ink reads better with a deeper focus
    sc = bpy.context.scene
    for _cand in (os.environ.get("BX_LIGHT_SCRIPTS", ""),   # optional bloom/vignette helper (scenario-blender-lighting-rendering skill)
                  os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "scenario-blender-lighting-rendering", "scripts"),
                  os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".claude", "skills", "scenario-blender-lighting-rendering", "scripts")):
        if _cand and os.path.isdir(_cand):
            sys.path.append(_cand)
    try:
        import bx_light as BL
        BL.comp_finish(scene=sc, bloom=0.3, threshold=1.0, bloom_size=0.6, vignette=0.3, contrast=0.03)
    except Exception as ex:
        print("comp skipped:", ex)
    if a.bbox:
        import json
        from bpy_extras.object_utils import world_to_camera_view
        dg = bpy.context.evaluated_depsgraph_get()
        W, H = sc.render.resolution_x, sc.render.resolution_y
        xs, ys = [], []
        for o in pion_objs:
            if o.type != "MESH":
                continue
            ev = o.evaluated_get(dg)
            me = ev.to_mesh()
            for v in list(me.vertices)[::3]:
                p = world_to_camera_view(sc, sc.camera, ev.matrix_world @ v.co)
                xs.append(p.x * W); ys.append((1 - p.y) * H)
            ev.to_mesh_clear()
        base = world_to_camera_view(sc, sc.camera, Vector((0, 0, 0)))
        head = world_to_camera_view(sc, sc.camera, Vector((0, 0, HEAD_Z)))
        info = {"x0": min(xs), "x1": max(xs), "y0": min(ys), "y1": max(ys), "W": W, "H": H,
                "base": [base.x * W, (1 - base.y) * H], "head": [head.x * W, (1 - head.y) * H]}
        json.dump(info, open(a.bbox, "w"))
        print("RESULT bbox", info)
    # god rays only from the windows: other lights stay out of the haze
    for o in bpy.data.objects:
        if o.type == "LIGHT" and not o.name.startswith(("WindowSun", "SunBeam", "ChandLight", "ChandHub", "TopSpot", "BookGlow")):
            o.visible_volume_scatter = False
    bpy.ops.wm.save_as_mainfile(filepath=a.out)
    print("RESULT built", a.out)
    import time
    if a.render and not a.lightpass_only:
        t0 = time.time()
        sc.render.filepath = a.render
        bpy.ops.render.render(write_still=True)
        print("RESULT rendered", a.render, f"{time.time() - t0:.1f}s")
    if a.shadowpass:
        render_shadowpass(sc, pion_objs, a.shadowpass, min(a.samples, 32))
    if a.lightpass:
        render_lightpass(sc, pion_objs, a.lightpass, min(a.samples, 48))


def render_shadowpass(sc, pion_objs, base, samples):
    """Pion's floor shadow alone: the room in white clay rendered twice (proxy casting / not casting).
    with / without = how much light the proxy takes away from each pixel. Half resolution (soft shadows)."""
    clay = bpy.data.materials.new("ShadowClay"); clay.use_nodes = True
    clay.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value = 1.0
    vl = sc.view_layers[0]
    vl.material_override = clay
    hz = bpy.data.objects.get("Haze")
    if hz:
        hz.hide_render = True
    sc.render.use_freestyle = False
    sc.render.use_compositing = False
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.view_settings.exposure = 0.0
    sc.render.image_settings.color_mode = "RGB"; sc.render.image_settings.color_depth = "16"
    pct = sc.render.resolution_percentage
    sc.render.resolution_percentage = 50
    sc.cycles.samples = samples
    meshes = [o for o in pion_objs if o.type == "MESH"]
    for tag, cast in (("with", True), ("without", False)):
        for o in meshes:
            o.visible_camera = False
            o.visible_shadow = cast
            o.visible_diffuse = False
        sc.render.filepath = f"{base}_{tag}.png"
        bpy.ops.render.render(write_still=True)
    sc.render.resolution_percentage = pct
    vl.material_override = None
    if hz:
        hz.hide_render = False
    print("RESULT shadowpass", base)


def render_lightpass(sc, pion_objs, path, samples):
    """The room's light on Pion: proxy visible in white clay, every other object hidden from
    the camera but still lighting and shadowing it (bounce, torch colour, window rim)."""
    clay = bpy.data.materials.new("LightClay")
    clay.use_nodes = True
    b = clay.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (0.8, 0.8, 0.8, 1)
    b.inputs["Roughness"].default_value = 0.6
    b.inputs["Specular IOR Level"].default_value = 0.35
    names = {o.name for o in pion_objs}
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        if o.name in names and o.name.startswith(("EyeWhite", "Pupil", "Brow", "Mouth", "Ruby")):
            o.hide_render = True      # the engine draws its own face: keep only the head's form
            continue
        if o.name in names:
            for md in list(o.modifiers):
                if md.name == "Outline":
                    o.modifiers.remove(md)
            for i in range(len(o.material_slots)):
                o.material_slots[i].material = clay
            o.visible_camera = True
            o.visible_glossy = True
            o.visible_shadow = not o.name.startswith(("Spike", "SpikeBall", "CrownRim"))  # self-shadow (clean/shadowpass turned it off)
            o.visible_diffuse = True
        else:
            o.visible_camera = False
        if o.name == "Haze":
            o.hide_render = True
    sc.render.film_transparent = True
    sc.render.use_compositing = False
    sc.render.use_freestyle = False
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = -1.0      # headroom: the comp normalises it
    sc.cycles.samples = samples
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "16"
    t0 = time.time()
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("RESULT lightpass", path, f"{time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
