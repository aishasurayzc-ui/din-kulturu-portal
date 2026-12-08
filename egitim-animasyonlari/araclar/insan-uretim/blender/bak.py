import bpy, sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[-1])
for o in bpy.data.objects:
    if o.type == 'MESH':
        zs = [ (o.matrix_world @ v.co) for v in o.data.vertices]
        if not zs: print('BOS', o.name); continue
        print('O', o.name, len(zs), 'z', round(min(c.z for c in zs),3), round(max(c.z for c in zs),3), 'x', round(min(c.x for c in zs),3), round(max(c.x for c in zs),3), 'mods', [m.type for m in o.modifiers])
