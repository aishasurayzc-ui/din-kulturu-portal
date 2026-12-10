# Hac demosu — ORTAM: Mescid-i Haram mataf alanı, Kâbe, Hicr-i İsmail, Makam-ı İbrahim, revaklar, minareler, gök.
# Birimler metre; Z yukarı. Kâbe merkezi (0,0). Kâbe kenarları yaklaşık: 12,86 m (KD–GB yönü) × 11,03 m, yükseklik 13,1 m.
import bpy, bmesh, math, mathutils, numpy as np
V = mathutils.Vector

def temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def koleksiyon(ad):
    c = bpy.data.collections.get(ad) or bpy.data.collections.new(ad)
    if c.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(c)
    return c

def obj(ad, me, kol):
    o = bpy.data.objects.new(ad, me); kol.objects.link(o); return o

def resim(ad, arr):
    """arr: (H, W, 4) float 0..1 -> paketlenmiş Blender görüntüsü"""
    h, w = arr.shape[:2]
    im = bpy.data.images.new(ad, w, h, alpha=True, float_buffer=False)
    im.pixels.foreach_set(arr[::-1].astype(np.float32).ravel()); im.pack(); return im

# ------------------------------------------------------------------ malzemeler
def pbsdf(ad, renk=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, spec=0.5):
    m = bpy.data.materials.new(ad); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m, b, m.node_tree

def mermer_mat(ad, taban=(0.86, 0.86, 0.85), damar=(0.62, 0.63, 0.64), olcek=1.2, rough=0.22, kontrast=0.5):
    m, b, nt = pbsdf(ad, taban, rough)
    N = nt.nodes; L = nt.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (olcek, olcek, olcek)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 12; no.inputs['Distortion'].default_value = 3.5
    L.new(mp.outputs['Vector'], no.inputs['Vector'])
    wv = N.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 0.6; wv.inputs['Distortion'].default_value = 9; wv.inputs['Detail'].default_value = 8
    L.new(mp.outputs['Vector'], wv.inputs['Vector'])
    mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'; L.new(no.outputs['Fac'], mx.inputs[0]); L.new(wv.outputs['Fac'], mx.inputs[1])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.0; cr.color_ramp.elements[1].position = kontrast
    cr.color_ramp.elements[0].color = (*damar, 1); cr.color_ramp.elements[1].color = (*taban, 1)
    L.new(mx.outputs[0], cr.inputs['Fac']); L.new(cr.outputs['Color'], b.inputs['Base Color'])
    bm_ = N.new('ShaderNodeBump'); bm_.inputs['Strength'].default_value = 0.04; L.new(no.outputs['Fac'], bm_.inputs['Height']); L.new(bm_.outputs['Normal'], b.inputs['Normal'])
    return m

def kumas_mat(ad, renk, rough=0.75, sheen=0.6, bump_img=None):
    m, b, nt = pbsdf(ad, renk, rough)
    if 'Sheen Weight' in b.inputs: b.inputs['Sheen Weight'].default_value = sheen
    return m, b, nt

# ------------------------------------------------------------------ dokular (numpy)
def kisve_dokusu(N=1024):
    """Kisve: siyah ipek üzerine ince, aynı renkte jakar desen (ogee kafes + küçük rozetler). RGB = renk, A = desen maskesi"""
    y, x = np.mgrid[0:N, 0:N] / N
    u, v = x * 8, y * 8
    fu, fv = u % 1 - 0.5, v % 1 - 0.5
    ogee = np.abs(np.abs(fu) - 0.25 * np.cos(fv * 2 * np.pi) - 0.22) < 0.018
    roz = (np.hypot(fu, fv) < 0.08) & (np.hypot(fu, fv) > 0.05)
    k = (ogee | roz).astype(np.float32)
    a = np.zeros((N, N, 4), np.float32)
    base = 0.012 + 0.006 * k
    a[..., 0] = base; a[..., 1] = base; a[..., 2] = base * 1.05; a[..., 3] = 1
    return a, k

def kusak_dokusu(W=4096, H=320):
    """Altın kuşak: siyah zemin üzerine altın süsleme (rumi kıvrımlar + madalyonlar + bordür). Yazı DEĞİL; ölçeği okunaklı değil, desen."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    yy = y / H; xx = x / H                     # kare birimli
    m = np.zeros((H, W), np.float32)
    # üst/alt bordür çizgileri
    for c in (0.06, 0.1, 0.9, 0.94): m = np.maximum(m, (np.abs(yy - c) < 0.012).astype(np.float32))
    # bordür içindeki küçük zincir
    zin = (np.abs(np.sin(xx * np.pi * 10) * 0.018 - (yy - 0.08)) < 0.006) | (np.abs(np.sin(xx * np.pi * 10) * 0.018 - (yy - 0.92)) < 0.006)
    m = np.maximum(m, zin.astype(np.float32))
    # orta alan: dalgalı rumi kıvrımlar (iki faz) ve aralıklı madalyonlar
    for faz in (0.0, np.pi):
        dal = 0.5 + 0.22 * np.sin(xx * np.pi * 1.6 + faz)
        m = np.maximum(m, (np.abs(yy - dal) < 0.022).astype(np.float32))
        for k in range(1, 4):
            kiv = 0.5 + 0.22 * np.sin(xx * np.pi * 1.6 + faz) + 0.08 * np.sin(xx * np.pi * 6.4 * k + faz)
            m = np.maximum(m, 0.7 * (np.abs(yy - kiv) < 0.008 / k).astype(np.float32))
    per = 3.0
    cx = (np.floor(xx / per) + 0.5) * per
    r = np.hypot(xx - cx, (yy - 0.5) * 1.0)
    ang = np.arctan2(yy - 0.5, xx - cx)
    madal = (np.abs(r - 0.36) < 0.02) | (np.abs(r - 0.3) < 0.01) | ((r < 0.28) & (np.abs(np.sin(ang * 8)) * 0.18 + 0.06 > r))
    gizle = r < 0.4
    m = np.where(gizle, madal.astype(np.float32), m)
    a = np.zeros((H, W, 4), np.float32)
    a[..., 0] = m; a[..., 1] = m; a[..., 2] = m; a[..., 3] = 1
    return a

# ------------------------------------------------------------------ geometri yardımcıları
def kutu(ad, boyut, konum, mat, kol, dondur=0.0):
    bm_ = bmesh.new(); bmesh.ops.create_cube(bm_, size=1.0)
    for v in bm_.verts: v.co = V((v.co.x * boyut[0], v.co.y * boyut[1], v.co.z * boyut[2]))
    me = bpy.data.meshes.new(ad); bm_.to_mesh(me); bm_.free()
    o = obj(ad, me, kol); o.location = konum; o.rotation_euler.z = dondur
    if mat: me.materials.append(mat)
    return o

def silindir(ad, r, h, konum, mat, kol, seg=48, r2=None):
    bm_ = bmesh.new(); bmesh.ops.create_cone(bm_, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    me = bpy.data.meshes.new(ad); bm_.to_mesh(me); bm_.free()
    for p in me.polygons: p.use_smooth = True
    o = obj(ad, me, kol); o.location = (konum[0], konum[1], konum[2] + h / 2)
    if mat: me.materials.append(mat)
    return o

def kubbe(ad, r, konum, mat, kol, seg=32):
    bm_ = bmesh.new(); bmesh.ops.create_uvsphere(bm_, u_segments=seg, v_segments=seg // 2, radius=r)
    bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if v.co.z < -1e-4], context='VERTS')
    me = bpy.data.meshes.new(ad); bm_.to_mesh(me); bm_.free()
    for p in me.polygons: p.use_smooth = True
    o = obj(ad, me, kol); o.location = konum
    if mat: me.materials.append(mat)
    return o

def kemer_modulu(ad, w, h, acik_w, ayak_h, derinlik, mat, kol, n=24):
    """Ön yüzü kemerli açıklığa sahip tek revak birimi (yerel X genişlik, Z yükseklik, Y derinlik)."""
    r = acik_w / 2
    ic = [(-r, 0.0)] + [(-r, ayak_h)] + [(-r * math.cos(t), ayak_h + r * math.sin(t)) for t in np.linspace(0, math.pi, n)][1:-1] + [(r, ayak_h), (r, 0.0)]
    dis_kose = [(-w / 2, 0.0), (-w / 2, h), (w / 2, h), (w / 2, 0.0)]
    def ornekle(yol, k):
        L = [0.0]
        for i in range(1, len(yol)): L.append(L[-1] + math.dist(yol[i - 1], yol[i]))
        T = np.linspace(0, L[-1], k); out = []
        for t in T:
            j = max(1, min(len(L) - 1, int(np.searchsorted(L, t))))
            a = (t - L[j - 1]) / max(1e-9, L[j] - L[j - 1])
            out.append((yol[j - 1][0] + (yol[j][0] - yol[j - 1][0]) * a, yol[j - 1][1] + (yol[j][1] - yol[j - 1][1]) * a))
        return out
    K = 40
    A, B = ornekle(ic, K), ornekle(dis_kose, K)
    bm_ = bmesh.new()
    on = [[bm_.verts.new((p[0], 0, p[1])) for p in A], [bm_.verts.new((p[0], 0, p[1])) for p in B]]
    ar = [[bm_.verts.new((p[0], derinlik, p[1])) for p in A], [bm_.verts.new((p[0], derinlik, p[1])) for p in B]]
    for s in (on, ar):
        for i in range(K - 1): bm_.faces.new((s[0][i], s[0][i + 1], s[1][i + 1], s[1][i]))
    for i in range(K - 1): bm_.faces.new((on[0][i], ar[0][i], ar[0][i + 1], on[0][i + 1]))   # kemer içi (tonoz)
    bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces)
    me = bpy.data.meshes.new(ad); bm_.to_mesh(me); bm_.free()
    if mat: me.materials.append(mat)
    return me

def annulus(ad, r_in, r_out, z, mat, kol, seg=192):
    bm_ = bmesh.new(); ic = []; dis = []
    for i in range(seg):
        t = 2 * math.pi * i / seg; c, s_ = math.cos(t), math.sin(t)
        ic.append(bm_.verts.new((r_in * c, r_in * s_, z))); dis.append(bm_.verts.new((r_out * c, r_out * s_, z)))
    for i in range(seg):
        j = (i + 1) % seg; bm_.faces.new((ic[i], ic[j], dis[j], dis[i]))
    me = bpy.data.meshes.new(ad); bm_.to_mesh(me); bm_.free(); me.materials.append(mat)
    return obj(ad, me, kol)

# ------------------------------------------------------------------ kur
def kur():
    sc = bpy.context.scene
    K = koleksiyon('Ortam')
    # --- malzemeler
    mataf = mermer_mat('mataf_mermer', (0.9, 0.9, 0.89), (0.8, 0.8, 0.81), olcek=1.6, rough=0.2, kontrast=0.25)
    dis_zemin = mermer_mat('dis_zemin', (0.78, 0.77, 0.74), (0.6, 0.59, 0.56), olcek=0.3, rough=0.3)
    beyaz_tas = mermer_mat('beyaz_tas', (0.88, 0.86, 0.82), (0.74, 0.72, 0.68), olcek=0.25, rough=0.45, kontrast=0.7)
    gri_tas = mermer_mat('gri_tas', (0.66, 0.64, 0.6), (0.5, 0.49, 0.46), olcek=0.3, rough=0.55)
    altin, ab, _ = pbsdf('altin', (1.0, 0.74, 0.34), 0.28, 1.0)
    gumus, _, _ = pbsdf('gumus', (0.92, 0.93, 0.95), 0.22, 1.0)
    kubbe_m, _, _ = pbsdf('kubbe_kursun', (0.55, 0.57, 0.6), 0.45, 0.6)
    beyaz_kumas, _, _ = kumas_mat('beyaz_ortu', (0.93, 0.92, 0.89), 0.85, 0.4)
    # kisve (siyah ipek, jakar)
    kis_arr, kis_mask = kisve_dokusu()
    kis_img = resim('kisve_doku', kis_arr)
    mask_img = resim('kisve_maske', np.dstack([kis_mask] * 3 + [np.ones_like(kis_mask)]))
    kisve, kb, knt = kumas_mat('kisve', (0.005, 0.005, 0.005), 0.42, 0.12)
    N = knt.nodes; L = knt.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.55, 0.55, 0.55)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    ti = N.new('ShaderNodeTexImage'); ti.image = kis_img; ti.projection = 'BOX'; ti.projection_blend = 0.2; L.new(mp.outputs['Vector'], ti.inputs['Vector'])
    tm = N.new('ShaderNodeTexImage'); tm.image = mask_img; tm.image.colorspace_settings.name = 'Non-Color'; tm.projection = 'BOX'; L.new(mp.outputs['Vector'], tm.inputs['Vector'])
    L.new(ti.outputs['Color'], kb.inputs['Base Color'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.48; rr.inputs['To Max'].default_value = 0.3
    L.new(tm.outputs['Color'], rr.inputs['Value']); L.new(rr.outputs['Result'], kb.inputs['Roughness'])
    if 'Specular IOR Level' in kb.inputs: kb.inputs['Specular IOR Level'].default_value = 0.45
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.25; L.new(tm.outputs['Color'], bu.inputs['Height']); L.new(bu.outputs['Normal'], kb.inputs['Normal'])
    # kuşak (altın işleme)
    ku_img = resim('kusak_doku', kusak_dokusu())
    kusak, kub, kunt = pbsdf('kusak', (0.02, 0.02, 0.02), 0.5)
    N = kunt.nodes; L = kunt.links
    ti = N.new('ShaderNodeTexImage'); ti.image = ku_img; ti.image.colorspace_settings.name = 'Non-Color'
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = (0.015, 0.015, 0.016, 1); mix.inputs[7].default_value = (0.95, 0.6, 0.16, 1)
    L.new(ti.outputs['Color'], mix.inputs['Factor']); L.new(mix.outputs[2], kub.inputs['Base Color'])
    L.new(ti.outputs['Color'], kub.inputs['Metallic'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.6; rr.inputs['To Max'].default_value = 0.38
    L.new(ti.outputs['Color'], rr.inputs['Value']); L.new(rr.outputs['Result'], kub.inputs['Roughness'])
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.6; L.new(ti.outputs['Color'], bu.inputs['Height']); L.new(bu.outputs['Normal'], kub.inputs['Normal'])

    # --- zeminler
    bm_ = bmesh.new(); bmesh.ops.create_circle(bm_, cap_ends=True, segments=128, radius=48)
    me = bpy.data.meshes.new('mataf'); bm_.to_mesh(me); bm_.free(); me.materials.append(mataf)
    obj('Mataf', me, K)
    bm_ = bmesh.new(); bmesh.ops.create_circle(bm_, cap_ends=True, segments=128, radius=260)
    me = bpy.data.meshes.new('dis'); bm_.to_mesh(me); bm_.free(); me.materials.append(dis_zemin)
    o = obj('DisZemin', me, K); o.location.z = -0.01
    # mataf kenarında ince gri şerit
    bm_ = bmesh.new(); bmesh.ops.create_circle(bm_, cap_ends=False, segments=128, radius=48)
    me = bpy.data.meshes.new('serit'); bm_.to_mesh(me); bm_.free()
    o = obj('MatafSerit', me, K); o.data.materials.append(gri_tas)
    sk = o.modifiers.new('k', 'SKIN') if False else None

    # --- Kâbe (Z dönüşü: köşeler yaklaşık ana yönlere bakar; burada kapı yüzü +X'e bakacak şekilde)
    KX, KY, KH = 11.03, 12.86, 13.1
    kabe = bpy.data.objects.new('Kabe', None); K.objects.link(kabe)
    # şazervan (mermer kaide eteği)
    sz = kutu('Sazervan', (KX + 0.7, KY + 0.7, 0.3), (0, 0, 0.15), beyaz_tas, K); sz.parent = kabe
    bev = sz.modifiers.new('b', 'BEVEL'); bev.width = 0.25; bev.segments = 3; bev.limit_method = 'ANGLE'
    # gövde: alt beyaz örtü (hac döneminde kisve ~3 m yukarı toplanır), üstte kisve, kuşak
    ALT = 3.0
    # ---- 3B kumaş gövde: yuvarlatılmış köşeli dikdörtgen çevre boyunca halkalar (kıvrım + bolluk yer değiştirmesi)
    def cevre(w, d, rc=0.16, n_kenar=140, n_kose=8):
        """Yuvarlatılmış dikdörtgen çevresi: [(x, y, nx, ny, s)] saat yönü tersine."""
        pts = []
        hx, hy = w / 2 - rc, d / 2 - rc
        merk = [(hx, -hy), (hx, hy), (-hx, hy), (-hx, -hy)]
        for k, (cx_, cy_) in enumerate(merk):
            a0_ = -math.pi / 2 + k * math.pi / 2
            for j in range(n_kose):
                a_ = a0_ + (math.pi / 2) * j / n_kose
                pts.append((cx_ + rc * math.cos(a_), cy_ + rc * math.sin(a_), math.cos(a_), math.sin(a_)))
            a_ = a0_ + math.pi / 2
            sx_, sy_ = cx_ + rc * math.cos(a_), cy_ + rc * math.sin(a_)
            nx_, ny_ = merk[(k + 1) % 4]
            ex_, ey_ = nx_ + rc * math.cos(a_), ny_ + rc * math.sin(a_)
            for j in range(n_kenar):
                t = j / n_kenar
                pts.append((sx_ + (ex_ - sx_) * t, sy_ + (ey_ - sy_) * t, math.cos(a_), math.sin(a_)))
        out, s_ = [], 0.0
        for i, q in enumerate(pts):
            if i: s_ += math.dist(q[:2], pts[i - 1][:2])
            out.append((*q, s_))
        return out, s_ + math.dist(pts[0][:2], pts[-1][:2])
    rr_ = np.random.RandomState(3)
    fz = rr_.uniform(0, 6.28, 8)
    def kivrim_f(s_, z, amp, per):
        return amp * (math.sin(2 * math.pi * s_ / per + 1.3 * math.sin(s_ * 0.37 + fz[0]))
                      + 0.18 * math.sin(2 * math.pi * s_ / (per * 0.47) + fz[1] + z * 0.8)
                      + 0.25 * math.sin(s_ * 0.11 + z * 0.35 + fz[2]))
    def duvar(ad, w, d, z0, z1, dz, mat, kat, ust_kapak=False, uv_olcek=1.0):
        C, top = cevre(w, d)
        bm_ = bmesh.new(); uv = bm_.loops.layers.uv.new()
        nz = max(2, int(round((z1 - z0) / dz)) + 1)
        satir = []
        for iz in range(nz):
            z = z0 + (z1 - z0) * iz / (nz - 1)
            r = []
            for (x, y, nx, ny, s_) in C:
                o_ = kat(s_, z)
                r.append(bm_.verts.new((x + nx * o_, y + ny * o_, z)))
            satir.append(r)
        n = len(C)
        for iz in range(nz - 1):
            for i in range(n):
                j = (i + 1) % n
                f = bm_.faces.new((satir[iz][i], satir[iz][j], satir[iz + 1][j], satir[iz + 1][i]))
                for l, (si, zi) in zip(f.loops, ((i, iz), (j, iz), (j, iz + 1), (i, iz + 1))):
                    sv = C[si][4] if not (si == 0 and j == 0 and l.vert in (satir[iz][0], satir[iz + 1][0]) and i == n - 1) else top
                    l[uv].uv = (sv * uv_olcek, (z0 + (z1 - z0) * zi / (nz - 1)) * uv_olcek)
        if ust_kapak:
            bm_.faces.new(satir[-1])
        bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces)
        me = bpy.data.meshes.new(ad); bm_.to_mesh(me); bm_.free()
        for pl in me.polygons: pl.use_smooth = True
        me.materials.append(mat)
        o = obj(ad, me, K); o.parent = kabe
        return o
    # alt beyaz örtü (ihram örtüsü; hac döneminde): belirgin dikey kıvrımlar
    duvar('BeyazOrtu', KX, KY, 0.3, ALT + 0.05, 0.08, beyaz_kumas,
          lambda s_, z: 0.02 + kivrim_f(s_, z, 0.02, 0.8) * (0.6 + 0.4 * (ALT - z) / ALT))
    # kisve: gergin ipek; alta doğru (toplandığı yer) kıvrımlar artar, üst kenar çatıya doğru içe döner
    def kisve_kat(s_, z):
        alt_ag = max(0.0, min(1.0, (ALT + 2.2 - z) / 2.2)) ** 1.5
        o_ = 0.035 + kivrim_f(s_, z, 0.005 + 0.022 * alt_ag, 1.5 - 0.4 * alt_ag)
        if z > KH - 0.25: o_ -= (z - (KH - 0.25)) ** 2 * 3.0      # çatı kenarına yuvarlanma
        return o_
    duvar('Kisve', KX, KY, ALT, KH, 0.1, kisve, kisve_kat, ust_kapak=True)
    # toplanmış kisvenin alt kenarı: düzensiz kalın rulo
    C, top = cevre(KX + 0.12, KY + 0.12)
    bm_ = bmesh.new(); halka = []
    NS = 10
    for (x, y, nx, ny, s_) in C[::2]:
        r0 = 0.11 * (1 + 0.28 * math.sin(s_ * 6.3 + fz[3]) + 0.15 * math.sin(s_ * 17 + fz[4]))
        hl = []
        for k in range(NS):
            a_ = 2 * math.pi * k / NS
            hl.append(bm_.verts.new((x + nx * (r0 * math.cos(a_)), y + ny * (r0 * math.cos(a_)), ALT + 0.02 + r0 * 0.8 * math.sin(a_))))
        halka.append(hl)
    for i in range(len(halka)):
        A_, B_ = halka[i], halka[(i + 1) % len(halka)]
        for k in range(NS): bm_.faces.new((A_[k], A_[(k + 1) % NS], B_[(k + 1) % NS], B_[k]))
    bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces)
    me = bpy.data.meshes.new('KisveRulo'); bm_.to_mesh(me); bm_.free(); me.materials.append(kisve)
    for pl in me.polygons: pl.use_smooth = True
    obj('KisveRulo', me, K).parent = kabe
    # altın kuşak: kalınlıklı kabartma bant (gövdeyi saran), üst/alt kenarda çıkıntılı şerit
    KZ = 9.1
    TEKRAR = 0.95 * (4096 / 320)
    ku = duvar('Kusak', KX, KY, KZ - 0.475, KZ + 0.475, 0.95 / 6, kusak, lambda s_, z: 0.075, uv_olcek=1.0)
    for pl in ku.data.polygons: pl.use_smooth = True
    uvd = ku.data.uv_layers.active.data
    for l in ku.data.loops:
        u, v = uvd[l.index].uv
        uvd[l.index].uv = (u / TEKRAR, (v - (KZ - 0.475)) / 0.95)
    sol = ku.modifiers.new('kalinlik', 'SOLIDIFY'); sol.thickness = 0.03; sol.offset = 1
    for zk in (KZ - 0.49, KZ + 0.49):
        duvar('KusakKenar', KX, KY, zk - 0.025, zk + 0.025, 0.025, kusak, lambda s_, z: 0.1 + 0.012 * math.sin((z - zk) / 0.025 * math.pi / 2 + math.pi / 2))
    # kapı (+X yüzü, KD), yerden 2,13 m yukarıda; altın kapı + kapı perdesi (sitare) altın işlemeli
    kapi = kutu('Kapi', (0.34, 1.9, 3.1), (KX / 2 + 0.17, -1.6, 2.13 + 1.53), altin, K); kapi.parent = kabe
    kc = kutu('KapiCerceve', (0.28, 2.25, 3.4), (KX / 2 + 0.14, -1.6, 2.0 + 1.7), altin, K); kc.parent = kabe
    for o_ in (kapi, kc):
        bv_ = o_.modifiers.new('b', 'BEVEL'); bv_.width = 0.03; bv_.segments = 2
    for k_ in range(2):
        kn = kutu('KapiKanat%d' % k_, (0.02, 0.86, 2.9), (KX / 2 + 0.345, -1.6 + (k_ - 0.5) * 0.9, 2.13 + 1.53), altin, K); kn.parent = kabe
    # Hacerü'l-Esved köşesi (+X,-Y köşesi), 1,5 m yükseklikte gümüş çerçeve
    he = silindir('HacerulEsvedCerceve', 0.2, 0.42, (KX / 2 + 0.05, -KY / 2 - 0.05, 1.3), gumus, K, seg=32); he.parent = kabe
    he.scale = (1, 1, 1)
    tas = kubbe('HacerulEsved', 0.13, (KX / 2 + 0.16, -KY / 2 - 0.16, 1.51), None, K, 16); tas.parent = kabe
    tas.rotation_euler = (0, math.pi / 2, -math.pi / 4); tm_, _, _ = pbsdf('siyah_tas', (0.03, 0.025, 0.02), 0.25); tas.data.materials.append(tm_)
    # çatı oluğu (Altın Oluk, Mizab-ı Rahmet) — Hicr tarafı (-X yüzü, KB) üstünde
    oluk = kutu('Mizab', (1.2, 0.26, 0.22), (-KX / 2 - 0.6, 0, KH - 0.35), altin, K); oluk.parent = kabe
    # Hicr-i İsmail (Hatîm): -X tarafında yarım daire duvar, 1,3 m yükseklik, ~1,5 m kalınlık
    bm_ = bmesh.new()
    Ri, Ro, H = 7.4, 8.9, 1.3
    seg = 64; cx = -KX / 2 + 0.0
    ust = []
    for i in range(seg + 1):
        t = -math.pi / 2 + math.pi * i / seg
        ic = (cx - Ri * math.cos(t) * 1.0, KY / 2 * math.sin(t) * 0.82, 0); dis = (cx - Ro * math.cos(t) * 1.0, (KY / 2 * 0.82 + (Ro - Ri)) * math.sin(t), 0)
        ust.append((ic, dis))
    vs = []
    for ic, dis in ust:
        vs.append([bm_.verts.new((ic[0], ic[1], 0)), bm_.verts.new((dis[0], dis[1], 0)), bm_.verts.new((dis[0], dis[1], H)), bm_.verts.new((ic[0], ic[1], H))])
    for i in range(seg):
        a, b_ = vs[i], vs[i + 1]
        for k in range(4): bm_.faces.new((a[k], a[(k + 1) % 4], b_[(k + 1) % 4], b_[k]))
    bm_.faces.new(vs[0]); bm_.faces.new(list(reversed(vs[-1])))
    bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces)
    me = bpy.data.meshes.new('hicr'); bm_.to_mesh(me); bm_.free(); me.materials.append(beyaz_tas)
    hicr = obj('HicriIsmail', me, K); hicr.parent = kabe
    bv = hicr.modifiers.new('b', 'BEVEL'); bv.width = 0.12; bv.segments = 3
    # Makam-ı İbrahim: kapı tarafında ~11 m ileride; mermer kaide + altın-cam kafes + kubbe
    mx, my = KX / 2 + 11.0, -1.6
    silindir('MakamKaide', 0.9, 0.4, (mx, my, 0), beyaz_tas, K, 8)
    camm, cb, _ = pbsdf('cam', (0.9, 0.95, 0.95), 0.03); cb.inputs['Transmission Weight'].default_value = 1.0
    silindir('MakamCam', 0.62, 1.3, (mx, my, 0.4), camm, K, 8)
    for i in range(8):
        t = i / 8 * 2 * math.pi + math.pi / 8
        silindir('MakamCubuk%d' % i, 0.035, 1.3, (mx + 0.64 * math.cos(t), my + 0.64 * math.sin(t), 0.4), altin, K, 12)
    silindir('MakamUst', 0.72, 0.18, (mx, my, 1.7), altin, K, 8)
    kubbe('MakamKubbe', 0.55, (mx, my, 1.88), altin, K, 16)
    silindir('MakamAlem', 0.03, 0.5, (mx, my, 2.4), altin, K, 8)
    kabe.rotation_euler.z = math.radians(29)   # Kâbe'nin köşeleri ana yönlere yakın; sahne kadrajı için hafif döndürülmüş

    # --- revaklar: iç halka (Osmanlı revakları, kubbeli) + dış çok katlı galeriler
    Rk = koleksiyon('Revak')
    def halka(r, adet, w, h, acik, ayak, d, mat, katlar=1, kat_h=None, z0=0.0, ad='rv'):
        me = kemer_modulu(ad + '_mod', w, h, acik, ayak, d, mat, Rk)
        for k in range(katlar):
            for i in range(adet):
                t = 2 * math.pi * i / adet
                o = obj('%s_%d_%d' % (ad, k, i), me, Rk)
                o.location = (r * math.cos(t), r * math.sin(t), z0 + k * (kat_h or h))
                o.rotation_euler.z = t - math.pi / 2
                o.scale.x = (2 * math.pi * r / adet) / w * 1.002
    halka(56, 96, 3.7, 7.0, 2.6, 4.2, 4.5, beyaz_tas, ad='osmanli')
    # iç revak kubbeleri ve çatı
    for i in range(96):
        t = 2 * math.pi * (i + 0.5) / 96
        kubbe('kubbe_%d' % i, 1.75, ((56 + 2.25) * math.cos(t), (56 + 2.25) * math.sin(t), 7.0), kubbe_m, Rk, 16)
    annulus('RevakCati', 55.9, 60.6, 7.0, beyaz_tas, Rk)
    # dış galeriler (3 kat)
    halka(64, 84, 5.0, 9.5, 3.8, 5.5, 6.0, beyaz_tas, katlar=3, kat_h=9.5, ad='galeri')
    for k in range(1, 4):
        annulus('GaleriKat%d' % k, 63.9, 71, 9.5 * k, beyaz_tas, Rk)
    # korkuluk (çatı katı)
    halka(64.3, 168, 2.5, 1.1, 2.0, 0.6, 0.3, beyaz_tas, z0=28.5, ad='korkuluk')
    # minareler (6 adet, ~90 m)
    for i, t in enumerate(np.radians([20, 80, 140, 200, 260, 320])):
        x, y = 78 * math.cos(t), 78 * math.sin(t)
        silindir('min_govde%d' % i, 2.6, 30, (x, y, 0), beyaz_tas, Rk, 8)
        silindir('min_g2_%d' % i, 2.1, 28, (x, y, 31.5), beyaz_tas, Rk, 8)
        silindir('min_g3_%d' % i, 1.6, 20, (x, y, 61), beyaz_tas, Rk, 16)
        for z in (30, 59.5, 81):
            silindir('min_balkon%d_%d' % (i, z), 3.2 if z < 60 else 2.6, 1.5, (x, y, z), beyaz_tas, Rk, 16)
        silindir('min_kulah%d' % i, 1.6, 7, (x, y, 82.5), altin, Rk, 16, r2=0.15)
        silindir('min_alem%d' % i, 0.08, 3, (x, y, 89.5), altin, Rk, 8)

    # --- gök ve ışık
    w = bpy.data.worlds.new('Gok'); sc.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING' if hasattr(sky, 'sky_type') and 'MULTIPLE_SCATTERING' in [e.identifier for e in sky.bl_rna.properties['sky_type'].enum_items] else 'NISHITA'
    try:
        sky.sun_elevation = math.radians(24); sky.sun_rotation = math.radians(250); sky.altitude = 300; sky.air_density = 1.4; sky.dust_density = 2.5
    except Exception as e: print('gok', e)
    bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 0.12
    out = nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(sky.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0])
    gunes = bpy.data.lights.new('Gunes', 'SUN'); gunes.energy = 6.0; gunes.use_shadow = True; gunes.color = (1.0, 0.86, 0.68); gunes.angle = math.radians(0.8)
    go = bpy.data.objects.new('Gunes', gunes); K.objects.link(go)
    go.rotation_euler = (math.radians(90 - 24), 0, math.radians(250 + 90))
    return kabe
