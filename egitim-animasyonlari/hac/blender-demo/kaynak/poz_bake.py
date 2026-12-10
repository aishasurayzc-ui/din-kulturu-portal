# CMU mocap (BVH) -> MakeHuman karakteri: yürüme döngüsünü bul, hedef iskelete aktar, her döngü karesini ayrı mesh olarak pişir.
# Kullanım: blender -b <karakter.blend> --python poz_bake.py -- <bvh> <cikis.blend> <cikis.json>
import bpy, sys, json, math, mathutils
from mathutils import Quaternion as Q, Vector as V, Matrix as M
args = sys.argv[sys.argv.index('--') + 1:]
BVH, CIKIS, CJSON = args[0], args[1], args[2]
AD = bpy.path.basename(bpy.data.filepath).rsplit('.', 1)[0]
FPS = 25

rig = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
rig.animation_data_clear()
govde = [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]
serbest = [o for o in bpy.data.objects if o.type == 'MESH' and o not in govde]
# saç/kaş/kirpik/göz iskeletsiz: tamamen Head'e bağla
for o in serbest:
    mw = o.matrix_world.copy(); o.parent = rig; o.matrix_world = mw
    for vg in list(o.vertex_groups): o.vertex_groups.remove(vg)
    g = o.vertex_groups.new(name='Head'); g.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    md = o.modifiers.new('Armature', 'ARMATURE'); md.object = rig

# --- BVH içe aktar
bpy.ops.import_anim.bvh(filepath=BVH, global_scale=1.0, frame_start=1, use_fps_scale=False, update_scene_fps=False, update_scene_duration=False, rotate_mode='NATIVE', axis_forward='-Z', axis_up='Y')
bvh = [o for o in bpy.context.scene.objects if o.type == 'ARMATURE' and o != rig][0]
act = bvh.animation_data.action
f0, f1 = [int(x) for x in act.frame_range]
sc = bpy.context.scene

ESLE = {'Hips': 'Hips', 'LowerBack': 'Spine', 'Spine': 'spine_02', 'Spine1': 'Chest', 'Neck': 'Neck', 'Head': 'Head',
        'LeftShoulder': 'ShoulderL', 'LeftArm': 'UpperArmL', 'LeftForeArm': 'ForeArmL', 'LeftHand': 'HandL',
        'RightShoulder': 'ShoulderR', 'RightArm': 'UpperArmR', 'RightForeArm': 'ForeArmR', 'RightHand': 'HandR',
        'LeftUpLeg': 'UpLegL', 'LeftLeg': 'LegL', 'LeftFoot': 'FootL', 'LeftToeBase': 'ToeL',
        'RightUpLeg': 'UpLegR', 'RightLeg': 'LegR', 'RightFoot': 'FootR', 'RightToeBase': 'ToeR'}
ESLE = {k: v for k, v in ESLE.items() if k in bvh.pose.bones and v in rig.pose.bones}
TERS = {v: k for k, v in ESLE.items()}

def bvh_durum(f):
    sc.frame_set(f)
    mw = bvh.matrix_world
    rot = {k: (mw @ bvh.pose.bones[k].matrix).to_quaternion() for k in ESLE}
    hip = mw @ bvh.pose.bones['Hips'].head
    return rot, hip.copy()

# kare 1: T-poz başvuru
R0, H0 = bvh_durum(f0)
mw = bvh.matrix_world
def yatay(v): return V((v.x, v.y, 0)).normalized()
sol = mw @ bvh.pose.bones['LeftUpLeg'].head - mw @ bvh.pose.bones['RightUpLeg'].head
yuz0 = yatay(sol.cross(V((0, 0, 1))))
# 25 fps örnekleme
ornek = []
t = 0.0
while True:
    f = f0 + int(round(t * 120))
    if f > f1: break
    ornek.append(bvh_durum(f)); t += 1.0 / FPS
yuru = yatay(ornek[-1][1] - ornek[min(len(ornek) - 1, 12)][1])
HEDEF_ON = V((0, -1, 0))
G = yuru.rotation_difference(HEDEF_ON)            # yürüme yönü -> -Y
H = HEDEF_ON.rotation_difference(G @ yuz0)        # hedef yüzü -> BVH T-poz yüzü
Gi = G.inverted()

# hedef dinlenme
RW = rig.matrix_world.to_quaternion()
D = {b.name: RW @ b.matrix_local.to_quaternion() for b in rig.data.bones}
A = {}
for k, h in ESLE.items():
    dh = H @ (D[h] @ V((0, 1, 0)))
    db = (G @ R0[k]) @ V((0, 1, 0))
    A[h] = dh.rotation_difference(db) @ H
# BVH'de birden çok çocuğu olan kemiklerin yönü belirsiz (ör. LeftHand ucu yukarı bakar): düzeltmeyi üst kemikten al
for k, h in ESLE.items():
    bb = bvh.data.bones[k]
    if len(bb.children) > 1 or k == 'Hips':
        kaynak = {'Hips': 'LowerBack'}.get(k) or (bb.parent.name if bb.parent else None)
        while kaynak and (kaynak not in ESLE or len(bvh.data.bones[kaynak].children) > 1): kaynak = bvh.data.bones[kaynak].parent.name if bvh.data.bones[kaynak].parent else None
        A[h] = A[ESLE[kaynak]] if kaynak else H
        print('BELIRSIZ', k, '->', kaynak)

def hedef_dunya(rot):
    return {h: G @ rot[k] @ R0[k].inverted() @ Gi @ A[h] @ D[h] for k, h in ESLE.items()}

W = [hedef_dunya(r) for r, _ in ornek]
hip_hedef = rig.data.bones['Hips'].head_local.z
k = hip_hedef / H0.z if abs(H0.z) > 1e-6 else 1.0
P_ = [G @ ((h - V((H0.x, H0.y, 0))) * k) for _, h in ornek]
# hip yüksekliği: BVH zemin ofsetine göre (T-pozdaki kalça yüksekliği = hedef kalça yüksekliği)

# --- döngü bul: bacak/omurga dönüşlerinin benzerliği
anah = [h for h in ('UpLegL', 'LegL', 'UpLegR', 'LegR', 'FootL', 'FootR', 'UpperArmL', 'UpperArmR', 'Spine') if h in TERS]
def fark(i, j): return sum(1 - abs(W[i][h].dot(W[j][h])) for h in anah)
n = len(W); bas_min = int(0.6 * FPS)
en = (1e9, 0, 0)
for P in range(20, 42):
    for s in range(bas_min, n - P):
        d = fark(s, s + P) + 0.02 * abs(P_[s].z - P_[s + P].z)
        # ileri hareket şart (yerinde duran kısımları seçme)
        if (P_[s + P] - P_[s]).y > -0.6: continue
        if d < en[0]: en = (d, P, s)
d, P, s = en
print('DONGU', AD, 'P', P, 's', s, 'fark', round(d, 4), 'n', n)
ileri = (P_[s + P] - P_[s])
v_kare = -ileri.y / P                       # kare başına ilerleme (m)
yan_ort = sum(P_[s + i].x for i in range(P)) / P
# döngü kapatma
dongu = []
for i in range(P):
    w = {}
    for h in W[s + i]:
        hata = W[s][h] @ W[s + P][h].inverted()
        if hata.w < 0: hata.negate()
        w[h] = Q().slerp(hata, i / P) @ W[s + i][h]
    p = P_[s + i] - P_[s] - ileri * (i / P)
    zfark = (P_[s + P].z - P_[s].z) * (i / P)
    dongu.append((w, V((P_[s + i].x - yan_ort, p.y, P_[s + i].z - zfark))))

# --- hedefe uygula ve pişir
sira = []
def gez(b):
    sira.append(b)
    for c in b.children: gez(c)
for b in rig.data.bones:
    if b.parent is None: gez(b)
REL = {b.name: (b.parent.matrix_local.to_quaternion().inverted() @ b.matrix_local.to_quaternion()) if b.parent else b.matrix_local.to_quaternion() for b in rig.data.bones}
for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'

dg = bpy.context.evaluated_depsgraph_get()
kol = bpy.data.collections.new('POZ_' + AD); sc.collection.children.link(kol)
min_z = 1e9
meshler = []
for i, (w, hp) in enumerate(dongu):
    WA = {}
    for b in sira:
        Wp = WA[b.parent.name] if b.parent else Q()
        Wb = (RW.inverted() @ w[b.name]) if b.name in w else Wp @ REL[b.name]
        WA[b.name] = Wb
        rig.pose.bones[b.name].rotation_quaternion = REL[b.name].inverted() @ Wp.inverted() @ Wb
    hb = rig.data.bones['Hips']
    ofs = V((hp.x, hp.y, hp.z - hb.head_local.z))
    rig.pose.bones['Hips'].location = hb.matrix_local.to_quaternion().inverted() @ (RW.inverted() @ ofs)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    import bmesh
    bm = bmesh.new(); mats = []
    for o in govde + serbest:
        oe = o.evaluated_get(dg)
        me = oe.to_mesh()
        me.transform(o.matrix_world)
        base = len(mats)
        for m in o.data.materials: mats.append(m)
        for p in me.polygons: p.material_index += base
        bm.from_mesh(me)
        oe.to_mesh_clear()
    yeni = bpy.data.meshes.new('%s_%02d' % (AD, i)); bm.to_mesh(yeni); bm.free()
    for m in mats: yeni.materials.append(m)
    min_z = min(min_z, min(v.co.z for v in yeni.vertices))
    meshler.append(yeni)
    print('POZ', i, len(yeni.vertices))
# zemine oturt
for me in meshler:
    me.transform(M.Translation((0, 0, -min_z)))
    for p in me.polygons: p.use_smooth = True
# LOD (uzak): decimate
lodlar = []
for me in meshler:
    o = bpy.data.objects.new(me.name + '_tmp', me.copy()); kol.objects.link(o)
    md = o.modifiers.new('d', 'DECIMATE'); md.ratio = 0.12
    dg = bpy.context.evaluated_depsgraph_get()
    lm = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); lm.name = me.name + '_lod'
    lodlar.append(lm); bpy.data.objects.remove(o)
# yalnız pozları kaydet
for me in meshler + lodlar:
    o = bpy.data.objects.new(me.name, me); kol.objects.link(o)
    me.use_fake_user = True
bpy.data.libraries.write(CIKIS, set(meshler + lodlar), fake_user=True, compress=True)
json.dump({'ad': AD, 'P': P, 'v': v_kare, 'bvh': bpy.path.basename(BVH), 'min_z': min_z, 'fark': d}, open(CJSON, 'w'))
print('TAMAM', AD, 'P', P, 'v(m/s)', round(v_kare * FPS, 3))
