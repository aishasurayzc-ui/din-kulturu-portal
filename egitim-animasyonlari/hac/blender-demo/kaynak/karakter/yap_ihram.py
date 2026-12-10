# yap.py'yi DEĞİŞTİRMEDEN çalıştırır; yalnız 'ihram' kıyafet bloğunu gerçekçi tavaf ihramıyla değiştirir:
#   rida: ıztıba — sağ omuz ve sağ kol açık; örtü sağ koltuk altından geçer, göğüs/sırtta çapraz çıkıp sol omzu örter
#   izar: belden baldır ortasına, belde kıvrılmış üst kenar
# Kullanım: blender -b --python yap_ihram.py -- '<json>'
import os
K = r"C:\Users\LENOVO THİNKPAD E14\Desktop\ayşe yazıcı\egitim-animasyonlari\araclar\insan-uretim\blender"
kaynak = open(os.path.join(K, 'yap.py'), encoding='utf-8').read()
BAS_ = "if giysi == 'ihram':\n"
SON_ = "elif giysi == 'tesettur':\n"
i, j = kaynak.index(BAS_), kaynak.index(SON_)
YENI = '''if giysi == 'ihram':
    beyaz = malzeme('mh_ihram', (0.97, 0.965, 0.95), 'havlu.png', 'havlu_n.png')
    SAG_KOL = {'UpperArmR', 'ShoulderR'}; SOL_UST = {'UpperArmL'}
    # omuz eklemi yüksekliği (sol)
    kol_z = [bm.matrix_world @ v.co for v in bm.data.vertices]
    koltuk = omuz - 0.075 * H
    def cizgi(x):   # rida üst kenarı: sağ koltuk altından (x<0) sol omuz/boyun dibine (x>0) çapraz
        return koltuk + (x + 0.16) * 0.95
    def rida_sec(c, v, dl):
        if W(v, dl, BAS) > 0.3 or W(v, dl, ELLER | ONKOL | AYAK) > 0.05: return False
        if W(v, dl, SAG_KOL) > 0.35: return False
        if c.z < bel - 0.1 * H: return False
        if W(v, dl, SOL_UST) > 0.45: return False                # kol sarılmaz: örtü omuz başında biter
        return c.z < cizgi(c.x) + 0.06 or c.x > 0.0
    rida_kes = None
    def kivrim(v):   # çapraz kumaş kıvrımları + gövde hatlarını saklayan bolluk
        c = v.co; r = math.hypot(c.x, c.y) or 1.0
        a_ = 0.006 * math.sin(26 * (c.z * 0.85 - c.x)) + 0.003 * math.sin(61 * (c.z * 0.6 - c.x) + 1.3)
        bol = 0.022 + 0.02 * max(0.0, min(1.0, (omuz - c.z) / (0.2 * H)))
        if c.x > 0.17: a_ *= 0.4; bol = 0.012
        c.x += c.x / r * (a_ + bol); c.y += c.y / r * (a_ + bol)
    V3 = mathutils.Vector
    ro = parca('rida', None, rida_sec, 0.014, 0.0, beyaz, kes=rida_kes, duz=70, bol=kivrim)
    bmr = bmesh.new(); bmr.from_mesh(ro.data)
    # 1) çapraz kenar: düzlemle kes (z - 0.95x = sabit) -> kusursuz düz kenar
    nrm = V3((-0.95, 0, 1)).normalized(); P0 = V3((-0.16, 0, koltuk))
    g = bmesh.ops.bisect_plane(bmr, geom=bmr.verts[:] + bmr.edges[:] + bmr.faces[:], plane_co=P0, plane_no=nrm, clear_outer=True)
    # 2) sol kol: omuz başından ~13 cm sonra kola dik düzlemle kes (yalnız kol bölgesi)
    ub = rig.data.bones['UpperArmL']; kh = rig.matrix_world @ ub.head_local; kt = rig.matrix_world @ ub.tail_local
    kd = (kt - kh).normalized(); KP = kh + kd * 0.035
    bmesh.ops.bisect_plane(bmr, geom=bmr.verts[:] + bmr.edges[:] + bmr.faces[:], plane_co=KP, plane_no=kd)
    sil = [f for f in bmr.faces if (f.calc_center_median() - KP).dot(kd) > 0.0005 and f.calc_center_median().x > 0.17 and f.calc_center_median().z > koltuk - 0.03]
    bmesh.ops.delete(bmr, geom=list(set(sil)), context='FACES')
    # boyun: sol omuz üstünde dikey düzlemle düz kenar (boyun açık)
    ust = [f for f in bmr.faces if f.calc_center_median().z > boyun - 0.05 * H]
    gb = bmesh.ops.bisect_plane(bmr, geom=list({v for f in ust for v in f.verts}) + list({e for f in ust for e in f.edges}) + ust, plane_co=V3((0.075, 0, 0)), plane_no=V3((1, 0, 0)))
    bmesh.ops.delete(bmr, geom=[f for f in bmr.faces if f.calc_center_median().z > boyun - 0.035 * H and f.calc_center_median().x < 0.074], context='FACES')
    bmesh.ops.delete(bmr, geom=[v for v in bmr.verts if not v.link_faces], context='VERTS')
    # eğik alt kenar (sağ kalçaya doğru iner): izarın üstüne sarkar
    HP = V3((0, 0, bel - 0.055 * H)); HN = V3((-0.18, 0, -1)).normalized()
    bmesh.ops.bisect_plane(bmr, geom=bmr.verts[:] + bmr.edges[:] + bmr.faces[:], plane_co=HP, plane_no=HN, clear_outer=True)
    bmesh.ops.delete(bmr, geom=[v for v in bmr.verts if not v.link_faces], context='VERTS')
    for _ in range(12):   # omuz kenarını yumuşat
        kb_ = [v for v in bmr.verts if v.is_boundary and v.co.x > 0.06 and v.co.z > koltuk - 0.05]
        bmesh.ops.smooth_vert(bmr, verts=kb_, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    # kol ucundaki kenarı hafif dışa aç (dökülen kumaş)
    for v in bmr.verts:
        if v.is_boundary and v.co.x > 0.2:
            d_ = v.co - kh; dik = d_ - kd * d_.dot(kd)
            if dik.length > 0: v.co += dik.normalized() * 0.007
    bmr.to_mesh(ro.data); bmr.free()
    sol = ro.modifiers.new('kalinlik', 'SOLIDIFY'); sol.thickness = 0.004; sol.offset = -1
    def izar_bol(v):
        c = v.co; t = max(0.0, (bel - c.z) / (bel - H * 0.2))
        c.x *= 1 + 0.06 * t; c.y *= 1 + 0.08 * t
        if c.z > bel - 0.01 * H:            # belde kıvrılmış kenar (rulo)
            r = math.hypot(c.x, c.y) or 1.0; c.x += c.x / r * 0.008; c.y += c.y / r * 0.008
    parca('izar', 'helper-skirt', lambda c, v, dl: c.z > H * 0.2 and c.z < bel + 0.035 * H, 0.016, 0.006, beyaz, duz=3, bol=izar_bol)
    # örtülen gövdeyi gizle (sağ omuz/kol/göğüs üstü açık kalır)
    govde_gizle(lambda c, v, dl: W(v, dl, BAS | ELLER | ONKOL | AYAK) < 0.1 and W(v, dl, SAG_KOL) < 0.2 and (
        (H * 0.24 < c.z < bel) or (bel <= c.z < min(cizgi(c.x) - 0.035, boyun - 0.07 * H) and W(v, dl, SOL_UST) < 0.15)
        or (c.x > 0.11 and bel <= c.z < omuz - 0.07 * H and W(v, dl, SOL_UST) < 0.15)))
'''
kaynak = kaynak[:i] + YENI + kaynak[j:]
# 2026-12-08: BAŞÖRTÜSÜ — kafaya yapışık bone yerine: kulakları örten pürüzsüz kubbe + çeneden omuzlara dökülen tek parça örtü + düzgün oval yüz açıklığı
_O1 = "    parca('ortu_bas', None, lambda c, v, dl: W(v, dl, BAS) > 0.4 and c.z > boyun - 0.03 * H and not yuz(c), 0.024, 0.002, ortu, duz=8)\n"
_O2 = "    parca('ortu', 'helper-tights', lambda c, v, dl: (c.z > omuz - 0.31 * H and abs(c.x) < 0.24 and W(v, dl, ELLER | ONKOL) < 0.1) or (W(v, dl, BAS) > 0.3 and not yuz(c, 1.1)), 0.05, 0.005, ortu, duz=14, bol=dokul)\n"
assert kaynak.count(_O1) == 1 and kaynak.count(_O2) == 1
kaynak = kaynak.replace(_O1, "").replace(_O2, """    import numpy as _np, bmesh as _bm2
    from mathutils.kdtree import KDTree as _KD
    _V = mathutils.Vector
    _bw = [(bm.matrix_world @ v.co, v) for v in bm.data.vertices]
    _hi = bm.vertex_groups['Head'].index
    _hv = [c for c, v in _bw if any(g.group == _hi and g.weight > 0.6 for g in v.groups)]
    _cy = sum(c.y for c in _hv) / len(_hv)
    _C = _V((0.0, _cy + 0.005, gz - 0.005))                     # başın merkezi (göz hizası)
    _yz = gz - 0.047; _fy = gy + 0.01; _OX, _OZ = 0.063, 0.092
    def _acik(p): return p.y < gy + 0.03 and ((p.x / _OX) ** 2 + ((p.z - _yz) / (_OZ if p.z > _yz else 0.084)) ** 2) < 1.0
    _AD = {bm.vertex_groups[k].index for k in ('UpperArmL', 'UpperArmR', 'ForeArmL', 'ForeArmR') if k in bm.vertex_groups}
    NT, NP, PMAX = 144, 90, math.radians(152)
    R = _np.zeros((NP, NT))
    for c, v in _bw:
        if c.z < omuz - 0.3 * H or abs(c.x) > 0.23: continue
        if sum(g.weight for g in v.groups if g.group in _AD) > 0.3: continue
        d = c - _C; r = d.length
        if r < 1e-6 or r > 0.5: continue
        ph = math.acos(max(-1, min(1, d.z / r))); th = math.atan2(d.y, d.x) % (2 * math.pi)
        if ph > PMAX: continue
        ip = min(NP - 1, int(ph / PMAX * NP)); it = int(th / (2 * math.pi) * NT) % NT
        R[ip, it] = max(R[ip, it], r)
    # boş hücreleri ve vadileri doldur: genişlet + yumuşat (zarf hiçbir zaman gövdenin içine girmez)
    for _ in range(3):
        R = _np.maximum(R, _np.maximum.reduce([_np.roll(R, k, 1) for k in (-1, 0, 1)]))
        R = _np.maximum(R, _np.vstack([R[:1], _np.maximum(R[:-1], R[1:])]))
    TABAN = R.copy()
    for _ in range(60):
        S = (_np.roll(R, 1, 1) + _np.roll(R, -1, 1) + _np.vstack([R[:1], R[:-1]]) + _np.vstack([R[1:], R[-1:]])) / 4
        R = _np.maximum(TABAN, S)
    R = R + 0.014
    # dökülme: çeneden aşağı yarıçap azalmasın (kumaş boyuna yapışmaz)
    for ip in range(1, NP):
        if ip / NP * PMAX > math.radians(95): R[ip] = _np.maximum(R[ip], R[ip - 1] * 0.995)
    for _ in range(15):
        S = (_np.roll(R, 1, 1) + _np.roll(R, -1, 1) + _np.vstack([R[:1], R[:-1]]) + _np.vstack([R[1:], R[-1:]])) / 4
        R = _np.maximum(R, S)
    def _yon(ip, it):
        ph = (ip + 0.5) / NP * PMAX; th = (it + 0.5) / NT * 2 * math.pi
        return _V((math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph)))
    def _yuzde(p):   # ışın yüz ovalinden mi geçiyor
        return p.y < _fy + 0.06 and ((p.x / 0.066) ** 2 + ((p.z - _yz) / 0.102) ** 2) < 1.0
    b2 = _bm2.new(); uvl = b2.loops.layers.uv.new()
    VS = [[None] * NT for _ in range(NP)]; ICERI = [[False] * NT for _ in range(NP)]
    for ip in range(NP):
        for it in range(NT):
            u = _yon(ip, it); p = _C + u * R[ip, it]
            VS[ip][it] = b2.verts.new(p)
            ICERI[ip][it] = _acik(p)
    tepe = b2.verts.new(_C + _V((0, 0, 1)) * float(R[0].mean()))
    for it in range(NT):
        f = b2.faces.new((tepe, VS[0][it], VS[0][(it + 1) % NT]))
    for ip in range(NP - 1):
        for it in range(NT):
            j2 = (it + 1) % NT
            q4 = (VS[ip][it], VS[ip + 1][it], VS[ip + 1][j2], VS[ip][j2])
            if any(ICERI[a_][b_] for a_, b_ in ((ip, it), (ip + 1, it), (ip + 1, j2), (ip, j2))): continue
            f = b2.faces.new(q4)
            for l, (a_, b_) in zip(f.loops, ((ip, it), (ip + 1, it), (ip + 1, it + 1), (ip, it + 1))): l[uvl].uv = (b_ / NT * 6, a_ / NP * 3)
    _bm2.ops.delete(b2, geom=[v for v in b2.verts if not v.link_faces], context='VERTS')
    # yüz açıklığı kenarını ovale oturt (ışını oval üzerine kaydır, yarıçapı koru)
    for v in b2.verts:
        if not v.is_boundary: continue
        q = v.co; r = (q - _C).length
        if q.y > _C.y - 0.02: continue
        _oz = _OZ if q.z > _yz else 0.084
        e = math.sqrt((q.x / _OX) ** 2 + ((q.z - _yz) / _oz) ** 2)
        if 0.7 < e < 1.6 and q.y < gy + 0.05:
            q2 = _V((q.x / e, q.y, _yz + (q.z - _yz) / e)); v.co = _C + (q2 - _C).normalized() * r
    for _ in range(3):
        kb_ = [v for v in b2.verts if v.is_boundary and (v.co - _C).normalized().y < -0.05 and v.co.z > _C.z - 0.2]
        _bm2.ops.smooth_vert(b2, verts=kb_, factor=0.4, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    # kumaş kıvrımları (yalnız dökülen kısımda)
    for v in b2.verts:
        d = v.co - _C; ph = math.acos(max(-1, min(1, d.z / d.length))); th = math.atan2(d.y, d.x)
        k_ = max(0.0, min(1.0, (ph - math.radians(100)) / math.radians(40)))
        v.co += d.normalized() * (0.007 * k_ * math.sin(th * 14 + ph * 3) + 0.003 * k_ * math.sin(th * 31))
    me2 = bpy.data.meshes.new('giysi_ortu'); b2.to_mesh(me2); b2.free()
    for pl in me2.polygons: pl.use_smooth = True
    _oo = bpy.data.objects.new('giysi_ortu', me2); bpy.context.collection.objects.link(_oo)
    me2.materials.append(ortu)
    # deri ağırlıkları: en yakın gövde köşesinden kopyala
    kd = _KD(len(_bw))
    for i_, (c, v) in enumerate(_bw): kd.insert(c, i_)
    kd.balance()
    gad = {g.index: g.name for g in bm.vertex_groups}
    for v in me2.vertices:
        _, i_, _ = kd.find(v.co); src = _bw[i_][1]
        for g in src.groups:
            nm = gad[g.group]
            if nm in rig.data.bones and g.weight > 0.01:
                vg = _oo.vertex_groups.get(nm) or _oo.vertex_groups.new(name=nm); vg.add([v.index], g.weight, 'REPLACE')
    _oo.parent = rig; md = _oo.modifiers.new('Armature', 'ARMATURE'); md.object = rig
    _so2 = _oo.modifiers.new('kalinlik', 'SOLIDIFY'); _so2.thickness = 0.005; _so2.offset = -1
""")
# 2026-12-08: gerçekçi cilt (deri altı saçılım) ve prosedürel gözler
for _e, _y in (("HumanService.set_character_skin(bul('skins', a['ten'], '.mhmat'), bm, skin_type=T)", "HumanService.set_character_skin(bul('skins', a['ten'], '.mhmat'), bm, skin_type=a.get('cilt', 'ENHANCED_SSS'))"),
               ("HumanService.add_mhclo_asset(bul('eyes', 'low-poly', '.mhclo'), bm, asset_type='Eyes', subdiv_levels=0, material_type=T)", "HumanService.add_mhclo_asset(bul('eyes', 'low-poly', '.mhclo'), bm, asset_type='Eyes', subdiv_levels=0, material_type=a.get('goz', 'PROCEDURAL_EYES'))")):
    assert kaynak.count(_e) == 1, _e
    kaynak = kaynak.replace(_e, _y)
# 2026-12-08: YÜZ ÇEŞİTLİLİĞİ — her karaktere adından türeyen rastgele ama tutarlı yüz şekli + gevşek göz kapakları
ISARET2 = "bm = HumanService.create_human(macro_detail_dict=makro)\n"
assert kaynak.count(ISARET2) == 1
kaynak = kaynak.replace(ISARET2, ISARET2 + """
import random as _r, zlib as _z
_rg = _r.Random(zlib_seed := _z.crc32(a['ad'].encode()))
_EKS = [('nose/nose-hump', ''), ('nose/nose-scale-horiz', ''), ('nose/nose-scale-vert', ''), ('nose/nose-point-width', ''), ('nose/nose-flaring', ''),
        ('nose/nose-volume', ''), ('chin/chin-prominent', ''), ('chin/chin-width', ''), ('chin/chin-height', ''), ('forehead/forehead-scale-vert', ''),
        ('head/head-fat', ''), ('mouth/mouth-lowerlip-volume', ''), ('mouth/mouth-scale-horiz', ''), ('cheek/l-cheek-bones', 'cheek/r-cheek-bones'),
        ('cheek/l-cheek-volume', 'cheek/r-cheek-volume')]
_hedef = dict(a.get('hedef', {}))
for _e, _e2 in _EKS:
    _v = _rg.uniform(-0.55, 0.55)
    _son = '-incr' if _v > 0 else '-decr'
    for _x in (_e, _e2):
        if _x: _hedef[_x + _son] = abs(_v)
_hedef[_rg.choice(['head/head-oval', 'head/head-square', 'head/head-rectangular', 'head/head-round', 'head/head-diamond'])] = _rg.uniform(0.2, 0.5)
for _s in 'lr':   # dik bakış yerine gevşek göz kapağı
    _hedef['eyes/%s-eye-eyefold-down' % _s] = 0.45
    if makro.get('age', 0.5) > 0.6: _hedef['eyes/%s-eye-bag-height-incr' % _s] = min(1.0, (makro['age'] - 0.5) * 2)
if makro.get('age', 0.5) > 0.7: _hedef['mouth/mouth-laugh-lines-in'] = 0.6
for _ad, _w in _hedef.items():
    _yol = os.path.join(r'""" + r"C:/Users/LENOVO THİNKPAD E14/AppData/Roaming/Blender Foundation/Blender/5.1/extensions/user_default/mpfb/data/targets" + r"""', _ad + '.target.gz')
    if os.path.exists(_yol): TargetService.load_target(bm, _yol, weight=_w, name=os.path.basename(_ad))
    else: print('HEDEF YOK', _ad)
print('YUZ HEDEF', len(_hedef))
""")
# SAKAL + İRİS — kıyafetlerden sonra, malzeme adlandırmadan önce
ISARET3 = "# --- malzeme adları"
assert kaynak.count(ISARET3) == 1
kaynak = kaynak.replace(ISARET3, """
_goz = [o for o in bpy.data.objects if 'low-poly' in o.name][0]
for _m in _goz.data.materials:
    for _n in _m.node_tree.nodes:
        if _n.type == 'GROUP' and 'IrisMajorColor' in _n.inputs:
            _ir = a.get('iris', (0.16, 0.08, 0.035))
            _n.inputs['IrisMajorColor'].default_value = (*_ir, 1); _n.inputs['IrisMinorColor'].default_value = (_ir[0] * 0.35, _ir[1] * 0.35, _ir[2] * 0.35, 1)
            _n.inputs['EyeWhiteColor'].default_value = (0.86, 0.83, 0.8, 1)
_sk = a.get('sakal')
if _sk:
    _gc = [_goz.matrix_world @ v.co for v in _goz.data.vertices]
    _gz = sum(c.z for c in _gc) / len(_gc); _gy = sum(c.y for c in _gc) / len(_gc)
    _hi = bm.vertex_groups['Head'].index
    _on = [bm.matrix_world @ v.co for v in bm.data.vertices if any(g.group == _hi and g.weight > 0.5 for g in v.groups) and abs((bm.matrix_world @ v.co).x) < 0.008]
    _burun = min(_on, key=lambda c: c.y)
    _dud = [c for c in _on if _burun.z - 0.06 < c.z < _burun.z - 0.022]; _agiz = min(_dud, key=lambda c: c.y)
    _agz = _agiz.z + 0.006; _bz = _burun.z - 0.022      # ağız çizgisi, burun altı
    _tip = _sk.get('tip', 'kisa')
    def _sakal_sec(c, v, dl):
        if W(v, dl, {'Head', 'Neck'}) < 0.4: return False
        if c.y > _gy + 0.085: return False                          # kulak arkası değil
        x = abs(c.x)
        ust = _bz - 0.004 if x < 0.026 else min(_gz - 0.03, _bz + (x - 0.026) * 1.25)
        if c.z > ust: return False
        if c.z < _agz - (0.125 if _tip == 'dolgun' else 0.105): return False   # boyun altı sınırı
        if ((c.x / 0.026) ** 2 + ((c.z - (_agz - 0.004)) / 0.0105) ** 2) < 1 and c.y < _agiz.y + 0.012: return False  # dudaklar
        return True
    _mal = bpy.data.materials.new('mh_sakal'); _mal.use_nodes = True; _nt = _mal.node_tree; _b = _nt.nodes['Principled BSDF']
    _rk = _sk.get('renk', (0.03, 0.022, 0.016))
    _b.inputs['Base Color'].default_value = (*_rk, 1); _b.inputs['Roughness'].default_value = 0.55
    _tc = _nt.nodes.new('ShaderNodeTexCoord'); _no = _nt.nodes.new('ShaderNodeTexNoise'); _no.inputs['Scale'].default_value = {'kirli': 900, 'kisa': 650, 'dolgun': 420}[_tip]; _no.inputs['Detail'].default_value = 2
    _mp = _nt.nodes.new('ShaderNodeMapping'); _mp.inputs['Scale'].default_value = (1.0, 1.0, 0.22)   # dikey kıl telleri
    _nt.links.new(_tc.outputs['Object'], _mp.inputs['Vector']); _nt.links.new(_mp.outputs['Vector'], _no.inputs['Vector'])
    _no.inputs['Scale'].default_value = {'kirli': 1400, 'kisa': 1000, 'dolgun': 700}[_tip]; _no.inputs['Detail'].default_value = 4
    _cr = _nt.nodes.new('ShaderNodeValToRGB'); _es = {'kirli': 0.46, 'kisa': 0.36, 'dolgun': 0.3}[_tip]
    _cr.color_ramp.elements[0].position = _es; _cr.color_ramp.elements[1].position = _es + 0.22
    _hsv = _nt.nodes.new('ShaderNodeMix'); _hsv.data_type = 'RGBA'
    _hsv.inputs[6].default_value = (_rk[0] * 0.55, _rk[1] * 0.55, _rk[2] * 0.55, 1); _hsv.inputs[7].default_value = (min(1, _rk[0] * 1.6 + 0.02), min(1, _rk[1] * 1.6 + 0.015), min(1, _rk[2] * 1.6 + 0.01), 1)
    _nt.links.new(_no.outputs['Fac'], _hsv.inputs['Factor']); _nt.links.new(_hsv.outputs[2], _b.inputs['Base Color'])
    _cr.color_ramp.elements[0].color = (0, 0, 0, 1); _cr.color_ramp.elements[1].color = (1, 1, 1, 1)
    _nt.links.new(_no.outputs['Fac'], _cr.inputs['Fac'])
    _at = _nt.nodes.new('ShaderNodeAttribute'); _at.attribute_name = 'sakal_kenar'
    _mx = _nt.nodes.new('ShaderNodeMath'); _mx.operation = 'MULTIPLY'
    _nt.links.new(_cr.outputs['Color'], _mx.inputs[0]); _nt.links.new(_at.outputs['Fac'], _mx.inputs[1])
    _mo = _nt.nodes.new('ShaderNodeMath'); _mo.operation = 'MULTIPLY'; _mo.inputs[1].default_value = {'kirli': 0.55, 'kisa': 0.9, 'dolgun': 1.0}[_tip]
    _nt.links.new(_mx.outputs[0], _mo.inputs[0]); _nt.links.new(_mo.outputs[0], _b.inputs['Alpha'])
    _bu = _nt.nodes.new('ShaderNodeBump'); _bu.inputs['Strength'].default_value = 0.6; _nt.links.new(_no.outputs['Fac'], _bu.inputs['Height']); _nt.links.new(_bu.outputs['Normal'], _b.inputs['Normal'])
    _ofs = {'kirli': 0.0012, 'kisa': 0.004, 'dolgun': 0.009}[_tip]
    _so = parca('sakal', None, _sakal_sec, _ofs, 0.0, _mal, duz=0)
    _so.data.materials.clear(); _so.data.materials.append(_mal)
    # kenar yumuşatma: sınırdan uzaklığa göre 0..1 (dolgun sakalda çene altı ekstra kalınlık)
    import bmesh as _bmesh
    _bb = _bmesh.new(); _bb.from_mesh(_so.data)
    _uz = {v: (0 if v.is_boundary else 99) for v in _bb.verts}
    for _ in range(6):
        for v in _bb.verts:
            for e in v.link_edges:
                o_ = e.other_vert(v); _uz[v] = min(_uz[v], _uz[o_] + 1)
    if _tip == 'dolgun':
        for v in _bb.verts:
            k = max(0.0, min(1.0, (_agz - 0.03 - v.co.z) / 0.05)) * min(1.0, _uz[v] / 4)
            v.co += v.normal * 0.012 * k
    _bb.to_mesh(_so.data)
    _vals = [min(1.0, _uz[v] / 6.0) ** 1.5 for v in _bb.verts]; _bb.free()
    _atr = _so.data.attributes.new('sakal_kenar', 'FLOAT', 'POINT'); _atr.data.foreach_set('value', _vals)
    print('SAKAL', _tip, len(_so.data.vertices))
""" + ISARET3)
exec(compile(kaynak, os.path.join(K, 'yap.py'), 'exec'), {'__file__': os.path.join(K, 'yap.py'), '__name__': '__main__'})
