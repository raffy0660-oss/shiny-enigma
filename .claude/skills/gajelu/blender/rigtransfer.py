# Give an unrigged Tripo character Satria's skeleton + skin weights (both T-pose, same height) -> rigged GLB
import bpy, sys, math
argv = sys.argv[sys.argv.index('--') + 1:]; donor, target, out, rotz = argv[0], argv[1], argv[2], float(argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=donor)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
dmesh = [o for o in bpy.data.objects if o.type == 'MESH' and o.find_armature() == arm][0]
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=target)
new = [o for o in bpy.data.objects if o not in before]
tmesh = [o for o in new if o.type == 'MESH'][0]
# bake the target's own transforms, face it like the donor, put the feet on the floor
for o in new: o.select_set(False)
bpy.context.view_layer.objects.active = tmesh; tmesh.select_set(True)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
tmesh.rotation_euler[2] += math.radians(rotz)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
zs = [v.co.z for v in tmesh.data.vertices]; dz = -min(zs)
dzs = [(dmesh.matrix_world @ v.co).z for v in dmesh.data.vertices]
k = (max(dzs) - min(dzs)) / (max(zs) - min(zs))
for v in tmesh.data.vertices: v.co.z += dz
tmesh.scale = (k, k, k); bpy.ops.object.transform_apply(scale=True)
print('TARGET height ratio', k)
# vertex groups from the donor (nearest surface), then armature modifier
for g in dmesh.vertex_groups: tmesh.vertex_groups.new(name=g.name)
dt = tmesh.modifiers.new('dt', 'DATA_TRANSFER'); dt.object = dmesh; dt.use_vert_data = True
dt.data_types_verts = {'VGROUP_WEIGHTS'}; dt.vert_mapping = 'POLYINTERP_NEAREST'; dt.layers_vgroup_select_src = 'ALL'; dt.layers_vgroup_select_dst = 'NAME'
bpy.ops.object.datalayout_transfer(modifier='dt')
bpy.ops.object.modifier_apply(modifier='dt')
tmesh.parent = arm
am = tmesh.modifiers.new('Armature', 'ARMATURE'); am.object = arm
# drop the donor mesh and its animations
bpy.data.objects.remove(dmesh, do_unlink=True)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
for o in [o for o in bpy.data.objects if o not in (arm, tmesh) and o.type == 'MESH']: bpy.data.objects.remove(o, do_unlink=True)
print('GROUPS', len(tmesh.vertex_groups), 'VERTS', len(tmesh.data.vertices))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88, export_animations=False)
