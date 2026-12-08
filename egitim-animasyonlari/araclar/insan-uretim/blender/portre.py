import bpy, sys, mathutils, json
a = json.loads(sys.argv[sys.argv.index('--') + 1])
bpy.ops.wm.open_mainfile(filepath=a['blend'])
sc = bpy.context.scene
bm = [o for o in bpy.data.objects if o.type == 'MESH' and 'body' in o.name.lower() or o.name.lower().startswith('human')][0]
top = max((bm.matrix_world @ v.co).z for v in bm.data.vertices)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = a.get('lens', 85); h = top - a.get('asagi', 0.11)
tgt = mathutils.Vector((0, 0, h)); cam.location = tgt + mathutils.Vector(a.get('kam', (0.25, -0.85, 0.02)))
cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
for i, (r, e, c) in enumerate([((55, 0, 35), 3.5, (1, .95, .88)), ((70, 0, -130), 1.2, (.8, .88, 1))]):
    l = bpy.data.objects.new('l%d' % i, bpy.data.lights.new('l%d' % i, 'SUN')); l.data.energy = e; l.data.color = c; l.data.angle = 0.1
    l.rotation_euler = [x * 3.14159 / 180 for x in r]; sc.collection.objects.link(l)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.45, .5, .58, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.8
sc.render.engine = 'BLENDER_EEVEE'; sc.render.resolution_x = a.get('w', 700); sc.render.resolution_y = a.get('h', 700); sc.render.filepath = a['png']
sc.view_settings.view_transform = 'AgX'
bpy.ops.render.render(write_still=True)
