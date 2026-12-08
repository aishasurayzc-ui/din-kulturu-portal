import os
# MakeHuman (CC0) karakteri -> filmin iskelet düzenine uygun GLB
import bpy, sys, os, json, math, mathutils
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
U = r"C:/Users/LENOVO THİNKPAD E14/AppData/Roaming/Blender Foundation/Blender/5.1/extensions/.user/user_default/mpfb/data"
a = json.loads(sys.argv[sys.argv.index('--') + 1])
bpy.ops.wm.read_factory_settings(use_empty=True)
makro = TargetService.get_default_macro_info_dict(); makro.update(a.get('makro', {}))
bm = HumanService.create_human(macro_detail_dict=makro)
def bul(kl, ad, uz):
    for r, d, f in os.walk(os.path.join(U, kl, ad)):
        for x in f:
            if x.endswith(uz): return os.path.join(r, x)
    raise Exception('yok ' + kl + ad)
T = 'GAMEENGINE'
HumanService.set_character_skin(bul('skins', a['ten'], '.mhmat'), bm, skin_type=T)
HumanService.add_mhclo_asset(bul('eyes', 'low-poly', '.mhclo'), bm, asset_type='Eyes', subdiv_levels=0, material_type=T)
HumanService.add_mhclo_asset(bul('eyebrows', a.get('kas', 'eyebrow001'), '.mhclo'), bm, asset_type='Eyebrows', subdiv_levels=0, material_type=T)
HumanService.add_mhclo_asset(bul('eyelashes', 'eyelashes02', '.mhclo'), bm, asset_type='Eyelashes', subdiv_levels=0, material_type=T)
if a.get('sac'): HumanService.add_mhclo_asset(bul('hair', a['sac'], '.mhclo'), bm, asset_type='Hair', subdiv_levels=0, material_type=T)
rig = HumanService.add_builtin_rig(bm, 'game_engine')
# --- dinlenme pozunu eski iskelete uydur: kollar 42°, düz; bacaklar dik
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='POSE')
def hizala(ad, hedef):
    pb = rig.pose.bones[ad]; bpy.context.view_layer.update()
    m = rig.matrix_world @ pb.matrix; simdi = (m.to_3x3() @ mathutils.Vector((0, 1, 0))).normalized()
    q = simdi.rotation_difference(mathutils.Vector(hedef).normalized())
    yeni = mathutils.Matrix.Translation(m.translation) @ q.to_matrix().to_4x4() @ mathutils.Matrix.Translation(-m.translation) @ m
    pb.matrix = rig.matrix_world.inverted() @ yeni; bpy.context.view_layer.update()
A = math.radians(42)
for s, y in ((1, 'l'), (-1, 'r')):
    kol = (s * math.sin(A), 0, -math.cos(A))
    hizala('upperarm_' + y, kol); hizala('lowerarm_' + y, kol); hizala('hand_' + y, kol)
    hizala('thigh_' + y, (s * 0.014, 0.028, -1)); hizala('calf_' + y, (s * 0.01, -0.058, -1))
# poz -> yeni dinlenme (meshlere uygula)
bpy.ops.object.mode_set(mode='OBJECT')
for o in [x for x in bpy.data.objects if x.type == 'MESH']:
    for md in o.modifiers:
        if md.type == 'ARMATURE':
            bpy.context.view_layer.objects.active = o
            if o.data.shape_keys: 
                TargetService.bake_targets(o) if o == bm else None
            if o.data.shape_keys: bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
            bpy.ops.object.modifier_apply_as_shapekey(keep_modifier=True, modifier=md.name) if False else None
            ad = md.name; bpy.ops.object.modifier_copy(modifier=ad)
            bpy.ops.object.modifier_apply(modifier=ad)
            break
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
# --- kemik adları
AD = {'pelvis': 'Hips', 'spine_01': 'Spine', 'spine_03': 'Chest', 'neck_01': 'Neck', 'head': 'Head'}
for s, y in (('L', 'l'), ('R', 'r')):
    AD.update({'clavicle_' + y: 'Shoulder' + s, 'upperarm_' + y: 'UpperArm' + s, 'lowerarm_' + y: 'ForeArm' + s, 'hand_' + y: 'Hand' + s,
               'thigh_' + y: 'UpLeg' + s, 'calf_' + y: 'Leg' + s, 'foot_' + y: 'Foot' + s, 'ball_' + y: 'Toe' + s})
    for p, P in (('thumb', 'Thumb'), ('index', 'Index'), ('middle', 'Middle'), ('ring', 'Ring'), ('pinky', 'Pinky')):
        for k in (1, 2, 3): AD['%s_0%d_%s' % (p, k, y)] = '%s%d%s' % (P, k, s)
for b in rig.data.bones:
    if b.name in AD: b.name = AD[b.name]
rig.name = 'Karakter'
# =================== KIYAFETLER (MakeHuman yardımcı geometrisinden türetilir; kemik ağırlıkları korunur)
import bmesh, random
random.seed(a.get('tohum', 1))
DOKU = os.path.join(os.path.dirname(os.path.abspath(__file__)), "doku") + "/"
H = max((bm.matrix_world @ v.co).z for v in bm.data.vertices if any(bm.vertex_groups[g.group].name == 'body' for g in v.groups))
def malzeme(ad, renk, doku, ndoku, olcek=1.0):
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(DOKU + doku, check_existing=True)
    nt.links.new(t.outputs[0], b.inputs['Base Color']); m['renk'] = list(renk)   # renk: filmde malzeme rengi olarak çarpılır (glTF extras)
    n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(DOKU + ndoku, check_existing=True); n.image.colorspace_settings.name = 'Non-Color'
    nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(n.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.85
    return m
def gw(o, v, adlar):
    s = 0.0
    for g in v.groups:
        if o.vertex_groups[g.group].name in adlar: s += g.weight
    return s
def parca(ad, grup, sec, ofset, kat, mal, uv=6.0, kes=None, duz=0, bol=None):
    o = bm.copy(); o.data = bm.data.copy(); o.name = 'giysi_' + ad; bpy.context.collection.objects.link(o)
    for md in list(o.modifiers):
        if md.type != 'ARMATURE': o.modifiers.remove(md)
    gi = o.vertex_groups[grup].index if grup else None
    yard = {g.index for g in o.vertex_groups if g.name.startswith('helper') or g.name in ('JointCubes', 'HelperGeometry')}
    bmm = bmesh.new(); bmm.from_mesh(o.data); dl = bmm.verts.layers.deform.active
    def uy(v):
        if gi is not None: return v[dl].get(gi, 0) >= 0.5
        return not any(v[dl].get(i, 0) > 0.5 for i in yard)
    sil = [v for v in bmm.verts if not uy(v) or not sec(o.matrix_world @ v.co, v, dl)]
    bmesh.ops.delete(bmm, geom=sil, context='VERTS')
    bmm.to_mesh(o.data); bmm.free()
    bpy.context.view_layer.objects.active = o
    if a.get('sd', 2) > 0:
        sd = o.modifiers.new('sd', 'SUBSURF'); sd.levels = a.get('sd', 2); sd.render_levels = a.get('sd', 2)
        with bpy.context.temp_override(object=o): bpy.ops.object.modifier_move_to_index(modifier='sd', index=0); bpy.ops.object.modifier_apply(modifier='sd')
    bmm = bmesh.new(); bmm.from_mesh(o.data)
    if kes:
        bmesh.ops.delete(bmm, geom=[f for f in bmm.faces if all(kes(o.matrix_world @ v.co) for v in f.verts)], context='FACES')
        bmesh.ops.delete(bmm, geom=[v for v in bmm.verts if not v.link_faces], context='VERTS')
        kenar = [v for v in bmm.verts if v.is_boundary]
        for _ in range(12): bmesh.ops.smooth_vert(bmm, verts=kenar, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    kenar = [v for v in bmm.verts if v.is_boundary]
    for _ in range(8): bmesh.ops.smooth_vert(bmm, verts=kenar, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    if duz:
        sinir = [v for v in bmm.verts if not v.is_boundary]
        for _ in range(duz): bmesh.ops.smooth_vert(bmm, verts=sinir, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    if bol:
        for v in bmm.verts: bol(v)
    bmm.normal_update()
    for v in bmm.verts:
        v.co = v.co + v.normal * ofset
        c = v.co; th = math.atan2(c.x, c.y)
        kiv = kat * (math.sin(th * 9 + c.z * 3) * 0.6 + math.sin(th * 23 + 1.7) * 0.25 + random.uniform(-0.15, 0.15))
        v.co = c + v.normal * kiv
    uvl = bmm.loops.layers.uv.verify()
    for f in bmm.faces:
        for l in f.loops:
            c = l.vert.co; l[uvl].uv = ((math.atan2(c.x, c.y) / (2 * math.pi) + 0.5) * uv * 1.3, c.z * uv)
    bmm.to_mesh(o.data); bmm.free()
    o.data.materials.clear(); o.data.materials.append(mal)
    for pl in o.data.polygons: pl.use_smooth = True
    return o
def govde_gizle(sec):
    me = bm.data; bmm = bmesh.new(); bmm.from_mesh(me); dl = bmm.verts.layers.deform.active
    bi = bm.vertex_groups['body'].index
    gizli = set(v for v in bmm.verts if v[dl].get(bi, 0) > 0.5 and sec(bm.matrix_world @ v.co, v, dl))
    bmesh.ops.delete(bmm, geom=[f for f in bmm.faces if all(v in gizli for v in f.verts)], context='FACES_ONLY')
    bmm.to_mesh(me); bmm.free()
    YUKLU.append(True)
grp = {g.index: g.name for g in bm.vertex_groups}
YUKLU = []
def W(v, dl, adlar): return sum(w for i, w in v[dl].items() if grp.get(i) in adlar)
BAS = {'Head', 'Neck'}; ELLER = {n for n in grp.values() if n.startswith(('Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky'))}
ONKOL = {'ForeArmL', 'ForeArmR'}; AYAK = {'FootL', 'FootR', 'ToeL', 'ToeR'}
bel = H * 0.585; omuz = H * 0.815; boyun = H * 0.84
giysi = a.get('giysi')
if giysi == 'ihram':
    beyaz = malzeme('mh_ihram', (0.97, 0.965, 0.95), 'havlu.png', 'havlu_n.png')
    # rida: omuzlara alınan örtü; önde sarma (çapraz) açıklık, dirseğe kadar
    def rida_sec(c, v, dl):
        if W(v, dl, BAS) > 0.35 or W(v, dl, ELLER | ONKOL | AYAK) > 0.2: return False
        return c.z > bel + 0.005 * H
    yaka = lambda c: c.y < 0.01 and c.z > omuz - 0.07 * H + (2.6 if c.x > 0 else 3.4) * abs(c.x)
    parca('rida', 'helper-tights', rida_sec, 0.02, 0.005, beyaz, kes=yaka, duz=4)
    parca('izar', 'helper-skirt', lambda c, v, dl: c.z > H * 0.2 and c.z < bel + 0.04 * H, 0.014, 0.007, beyaz, duz=3)
    govde_gizle(lambda c, v, dl: H * 0.24 < c.z < omuz - 0.02 * H and W(v, dl, BAS | ELLER | ONKOL) < 0.1 and not (c.y < 0 and c.z > omuz - 0.055 * H + (2.6 if c.x > 0 else 3.4) * abs(c.x)))
elif giysi == 'tesettur':
    renk = tuple(a.get('renk', (0.95, 0.94, 0.92))); ortu_renk = tuple(a.get('ortu_renk', renk))
    elbise = malzeme('mh_elbise', renk, 'dokuma.png', 'dokuma_n.png'); ortu = malzeme('mh_ortu', ortu_renk, 'dokuma.png', 'dokuma_n.png')
    go = [o for o in bpy.data.objects if 'low-poly' in o.name][0]; gc = [go.matrix_world @ v.co for v in go.data.vertices]
    gz = sum(c.z for c in gc) / len(gc); gy = min(c.y for c in gc)
    yuz = lambda c, k=1.0: c.y < gy + 0.045 * k and ((c.x / (0.066 * k)) ** 2 + ((c.z - (gz - 0.035)) / (0.1 * k)) ** 2) < 1
    # göğüs önü düzlemi: kumaş göğüsten aşağı düz dökülür (vücut hattı belli olmaz)
    bc = [bm.matrix_world @ v.co for v in bm.data.vertices if omuz - 0.25 * H < (bm.matrix_world @ v.co).z < omuz - 0.04 * H and abs((bm.matrix_world @ v.co).x) < 0.16]
    on_y = min(c.y for c in bc); gogus_z = [c.z for c in bc if c.y < on_y + 0.004][0]
    def dus(v, pay=0.035):
        if v.co.y > 0.03: return
        wx = max(0.0, min(1.0, (0.125 - abs(v.co.x)) / 0.06))
        wz = max(0.0, min(1.0, (gogus_z + 0.02 - v.co.z) / 0.05)) * max(0.0, min(1.0, (v.co.z - (bel - 0.2 * H)) / 0.08))
        w = wx * wz
        if w > 0: v.co.y = v.co.y + (min(v.co.y, on_y - pay) - v.co.y) * w
    # üst: bilekten boyna, bol ve vücut hatlarını göstermeyen
    parca('ust', 'helper-tights', lambda c, v, dl: W(v, dl, BAS) < 0.5 and W(v, dl, ELLER) < 0.3 and c.z > bel - 0.08 * H, 0.036, 0.004, elbise, duz=16, bol=lambda v: dus(v, 0.0))
    def genis(v):   # etek: aşağı doğru genişler, topuğa iner
        t = max(0.0, (bel - v.co.z) / bel); v.co.x *= 1 + 0.4 * t; v.co.y *= 1 + 0.3 * t
        if v.co.z < H * 0.15: v.co.z = max(0.012, v.co.z - (H * 0.15 - v.co.z) * 0.6 - 0.02)
    parca('etek', 'helper-skirt', lambda c, v, dl: c.z < bel, 0.025, 0.01, elbise, duz=4, bol=genis)
    # başörtüsü: baş (yüz açık) + omuz ve göğse inen örtü
    parca('ortu_bas', None, lambda c, v, dl: W(v, dl, BAS) > 0.4 and c.z > boyun - 0.03 * H and not yuz(c), 0.024, 0.002, ortu, duz=8)
    def dokul(v):   # göğüs ve sırtta aşağı doğru açılarak dökülür
        t = max(0.0, (omuz - v.co.z) / (0.25 * H)); r = math.hypot(v.co.x, v.co.y) or 1
        v.co.x *= 1 + 0.08 * t; v.co.y *= 1 + 0.14 * t; dus(v, 0.015)
    parca('ortu', 'helper-tights', lambda c, v, dl: (c.z > omuz - 0.31 * H and abs(c.x) < 0.24 and W(v, dl, ELLER | ONKOL) < 0.1) or (W(v, dl, BAS) > 0.3 and not yuz(c, 1.1)), 0.05, 0.005, ortu, duz=14, bol=dokul)
    govde_gizle(lambda c, v, dl: W(v, dl, ELLER | AYAK) < 0.1 and not yuz(c, 1.15) and c.z > 0.06)
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and a.get('sac') and a['sac'] in o.name.lower(): bpy.data.objects.remove(o)

# --- malzeme adları: filmde dokulu malzeme korunur (mh_ öneki)
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    on = o.name.lower()
    tur = 'goz' if 'poly' in on else 'kas' if 'eyebrow' in on else 'kirpik' if 'eyelash' in on else 'sac' if (a.get('sac') and a['sac'] in on) else 'ten' if on == 'human' else on.split('.')[-1]
    for i, m in enumerate(o.data.materials):
        if m and not m.name.startswith('mh_'): m.name = 'mh_' + tur
    print('OBJ', o.name, [m.name for m in o.data.materials], len(o.data.vertices))
# gövde: maske (yardımcı geometri) uygula ve yüzsüz noktaları sil
bpy.context.view_layer.objects.active = bm
for md in list(bm.modifiers):
    if md.type == 'MASK':
        with bpy.context.temp_override(object=bm): bpy.ops.object.modifier_move_to_index(modifier=md.name, index=0); bpy.ops.object.modifier_apply(modifier=md.name)
_b = bmesh.new(); _b.from_mesh(bm.data); bmesh.ops.delete(_b, geom=[v for v in _b.verts if not v.link_faces], context='VERTS'); _b.to_mesh(bm.data); _b.free()
if a.get('yalin'):
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and any(k in o.name.lower() for k in ('eyebrow', 'eyelash')): bpy.data.objects.remove(o)
if a.get('azalt'):
    for o in [x for x in bpy.data.objects if x.type == 'MESH']:
        if len(o.data.vertices) < 400: continue
        bpy.context.view_layer.objects.active = o
        if o.data.shape_keys: 
            with bpy.context.temp_override(object=o): bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
        for md in list(o.modifiers):
            if md.type == 'MASK':
                with bpy.context.temp_override(object=o): bpy.ops.object.modifier_move_to_index(modifier=md.name, index=0); bpy.ops.object.modifier_apply(modifier=md.name)
        dm = o.modifiers.new('az', 'DECIMATE'); dm.ratio = a['azalt']
        with bpy.context.temp_override(object=o): bpy.ops.object.modifier_move_to_index(modifier='az', index=0); bpy.ops.object.modifier_apply(modifier='az')
bpy.ops.wm.save_as_mainfile(filepath=a['cikis'].replace('.glb', '.blend'))
bpy.ops.export_scene.gltf(filepath=a['cikis'], export_format='GLB', export_apply=True, export_skins=True, export_animations=False,
    export_morph=False, export_extras=True, export_image_format='JPEG', export_jpeg_quality=85, export_yup=True)
print('TAMAM', a['cikis'])
