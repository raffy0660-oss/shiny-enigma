import bpy, sys, os
argv = sys.argv[sys.argv.index('--') + 1:]; src, dst, ratio = argv[0], argv[1], float(argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
for o in [o for o in bpy.data.objects if o.type == 'MESH']:
    n0 = len(o.data.polygons)
    if n0 > 30000:
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ratio
        bpy.context.view_layer.objects.active = o
        # decimate must sit before the armature modifier to apply
        while o.modifiers.find('d') > 0: bpy.ops.object.modifier_move_up(modifier='d')
        bpy.ops.object.modifier_apply(modifier='d')
    print('MESH', o.name, n0, '->', len(o.data.polygons))
for img in bpy.data.images:
    if img.size[0] > 1024: img.scale(1024, 1024)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE']
if arm: print('BONES', [b.name for b in arm[0].data.bones])
bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88, export_animations=True)
