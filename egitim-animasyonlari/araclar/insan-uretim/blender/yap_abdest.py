# Abdest filmi karakteri (2026-12-08): yap.py'yi DEĞİŞTİRMEDEN çalıştırır, yalnızca
# 'abdest' kıyafetini ekler: kısa kollu tişört (dirsekler açık) + paçaları dize kadar sıvanmış pantolon.
# Kullanım: blender -b --python yap_abdest.py -- '<json>'   (json: liste_abdest.json içindeki kayıt + "cikis")
import os
K = os.path.dirname(os.path.abspath(__file__))
kaynak = open(os.path.join(K, 'yap.py'), encoding='utf-8').read()
ISARET = "giysi = a.get('giysi')\n"
assert kaynak.count(ISARET) == 1, 'yap.py beklenen yerde değil'
# 2026-12-08: YÜZ KEMİKLERİ (göz kırpma, bakış, çene) — Head'e bağlı yeni kemikler:
#   EyeL/EyeR (göz küresi), LidUpL/R + LidLoL/R (göz kapakları), Jaw (alt çene/dudak).
#   Ağırlıklar geometriden hesaplanır; Head ağırlığı aynı oranda azaltılır.
YUZ = '''
if a.get('yuz'):
    V3 = mathutils.Vector
    goz = [o for o in bpy.data.objects if 'low-poly' in o.name][0]
    kirpik = [o for o in bpy.data.objects if 'eyelash' in o.name.lower()][0]
    gcs = [goz.matrix_world @ v.co for v in goz.data.vertices]
    GM = {}
    for s, sg in (('L', 1), ('R', -1)):
        p = [c for c in gcs if c.x * sg > 0]; GM[s] = sum(p, V3()) / len(p)
    hgi = bm.vertex_groups['Head'].index
    # NOT: köşe referansı tutulmaz (ağırlık eklenince dizi yeniden ayrılır) — yalnızca sayı/vektör
    bw = [(bm.matrix_world @ v.co, i, sum(g.weight for g in v.groups if g.group == hgi)) for i, v in enumerate(bm.data.vertices)]
    on = [c for c, i, h in bw if h > 0.5 and abs(c.x) < 0.008]
    burun = min(on, key=lambda c: c.y)
    dud = [c for c in on if burun.z - 0.06 < c.z < burun.z - 0.022]
    dudak = min(dud, key=lambda c: c.y)          # alt dudak/ağız önü
    agizZ = dudak.z + 0.004
    mente = V3((0, GM['L'].y + 0.075, GM['L'].z - 0.05))   # çene menteşesi (kulak önü)
    print('YUZ goz', GM['L'], 'burun', burun, 'agiz', agizZ)
    # kemikler
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    eb = rig.data.edit_bones; inv = rig.matrix_world.inverted()
    def kemik(ad, bas, uc):
        b = eb.new(ad); b.head = inv @ bas; b.tail = inv @ uc; b.parent = eb['Head']; b.use_connect = False; b.use_deform = True
    for s in ('L', 'R'):
        kemik('Eye' + s, GM[s], GM[s] + V3((0, -0.02, 0)))
        kemik('LidUp' + s, GM[s] + V3((0, 0.0005, 0)), GM[s] + V3((0, -0.02, 0.0005)))
        kemik('LidLo' + s, GM[s] + V3((0, 0.001, 0)), GM[s] + V3((0, -0.02, -0.0005)))
    kemik('Jaw', mente, mente + V3((0, -0.06, -0.03)))
    bpy.ops.object.mode_set(mode='OBJECT')
    KEMIK = {bn.name for bn in rig.data.bones}
    def ata(o, idx, ad, w):
        if w <= 0.001: return
        vg = o.vertex_groups.get(ad) or o.vertex_groups.new(name=ad)
        v = o.data.vertices[idx]
        for g in v.groups:   # yalnızca kemik grupları ölçeklenir ('body' gibi maske grupları değil!)
            if o.vertex_groups[g.group].name in KEMIK: g.weight *= (1 - w)
        vg.add([idx], w, 'REPLACE')
    sat = lambda x: max(0.0, min(1.0, x))
    yum = lambda x: (lambda t: t * t * (3 - 2 * t))(sat(x))
    nk, nl, nj = 0, 0, 0
    for c, vi, h in bw:
        if h < 0.3: continue
        for s in ('L', 'R'):
            m = GM[s]
            if c.y > m.y + 0.004: continue
            d = ((c.x - m.x) / 0.024) ** 2 + ((c.z - m.z) / 0.019) ** 2
            if d >= 1: continue
            w = yum((1 - d ** 0.5) / 0.55)
            if c.z >= m.z - 0.0015: ata(bm, vi, 'LidUp' + s, w); nk += 1
            else: ata(bm, vi, 'LidLo' + s, w * 0.8); nl += 1
        # alt çene: ağız çizgisinin altı, menteşenin önü
        if c.z < agizZ and c.y < mente.y and abs(c.x) < 0.075:
            w = yum((agizZ - c.z) / 0.004) * yum((mente.y - c.y) / 0.035) * yum((c.z - (agizZ - 0.095)) / 0.03)
            if w > 0: ata(bm, vi, 'Jaw', w); nj += 1
    # kirpikler: üst/alt kapağa tam bağlı
    for vi in range(len(kirpik.data.vertices)):
        v = kirpik.data.vertices[vi]; c = kirpik.matrix_world @ v.co; s = 'L' if c.x > 0 else 'R'
        for g in v.groups:
            if kirpik.vertex_groups[g.group].name in KEMIK: g.weight = 0.0
        ata(kirpik, vi, ('LidUp' if c.z >= GM[s].z - 0.0015 else 'LidLo') + s, 1.0)
    for vi in range(len(goz.data.vertices)):
        v = goz.data.vertices[vi]; c = goz.matrix_world @ v.co; s = 'L' if c.x > 0 else 'R'
        for g in v.groups:
            if goz.vertex_groups[g.group].name in KEMIK: g.weight = 0.0
        ata(goz, vi, 'Eye' + s, 1.0)
    # göz ve kirpik MakeHuman'dan iskeletsiz gelir: iskelete bağla (yoksa ağırlıklar dışa aktarılmaz)
    for o in (goz, kirpik):
        mw = o.matrix_world.copy(); o.parent = rig; o.matrix_world = mw
        md = o.modifiers.new('Armature', 'ARMATURE'); md.object = rig
    print('YUZ kapak', nk, nl, 'cene', nj)
'''
EK = ISARET + '''if giysi == 'abdest':
    gomlek = malzeme('mh_gomlek', tuple(a.get('renk', (0.93, 0.94, 0.95))), 'dokuma.png', 'dokuma_n.png')
    pant = malzeme('mh_pantolon', tuple(a.get('alt_renk', (0.22, 0.25, 0.29))), 'dokuma.png', 'dokuma_n.png')
    UST_KOL = {'UpperArmL', 'UpperArmR'}
    # tişört: gövde + üst kolun yarısı (kol dirsekten epey yukarıda biter), yaka boynun altında
    # yuvarlak yaka: arkada boyun dibinde, önde hafif oyuk (düzgün kenar için 'kes' ile kesilir)
    yaka = lambda c: c.z > boyun - 0.004 * H - (0.012 * H if c.y < 0 else 0.0) + 0.65 * abs(c.x)
    parca('tisort', None, lambda c, v, dl: W(v, dl, BAS) < 0.85 and W(v, dl, ELLER | ONKOL) < 0.05 and c.z > bel - 0.06 * H
          and (W(v, dl, UST_KOL) < 0.5 or abs(c.x) < 0.27), 0.014, 0.002, gomlek, kes=yaka, duz=6)
    # pantolon: belden dizin biraz altına (paçalar sıvalı)
    diz = H * 0.24
    parca('pantolon', 'helper-tights', lambda c, v, dl: c.z < bel + 0.01 * H and c.z > diz and W(v, dl, AYAK | ELLER | ONKOL | UST_KOL) < 0.05 and abs(c.x) < 0.2, 0.016, 0.004, pant, duz=6)
    govde_gizle(lambda c, v, dl: diz + 0.03 * H < c.z < omuz - 0.03 * H and W(v, dl, BAS | ELLER | ONKOL | UST_KOL) < 0.1)
'''
EK = EK + YUZ   # yüz ağırlıkları kıyafetlerden SONRA (yoksa çene köşeleri tişörte karışır)
# 2026-12-08: yüz şekli hedefleri (daha erkeksi: kare çene, elmacık, kalın boyun) — karakter oluşturulur oluşturulmaz
ISARET2 = "bm = HumanService.create_human(macro_detail_dict=makro)\n"
assert kaynak.count(ISARET2) == 1, 'yap.py create_human satırı bulunamadı'
HEDEF = ISARET2 + """for _ad, _w in a.get('hedef', {}).items():
    _yol = os.path.join(U, 'targets', _ad + '.target.gz')
    if not os.path.exists(_yol): _yol = os.path.join(os.path.dirname(U), '..', '..', '..', 'user_default', 'mpfb', 'data', 'targets', _ad + '.target.gz')
    TargetService.load_target(bm, os.path.normpath(_yol), weight=_w, name=os.path.basename(_ad))
    print('HEDEF', _ad, _w)
"""
kaynak = kaynak.replace(ISARET2, HEDEF)
kaynak = kaynak.replace(ISARET, EK)
exec(compile(kaynak, os.path.join(K, 'yap.py'), 'exec'), {'__file__': os.path.join(K, 'yap.py'), '__name__': '__main__'})
