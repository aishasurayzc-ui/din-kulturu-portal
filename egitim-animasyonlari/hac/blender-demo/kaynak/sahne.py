# Hac demosu v2 — ortam + tavaf kalabalığı (pişirilmiş mocap pozları) + 4 sinematik plan (yalnız uzak/orta). 1920x1080, 25 fps, 38 sn.
# blender -b --python sahne.py -- onizleme <kare,kare,...> [genislik]
# blender -b --python sahne.py -- render <bas> <son>            (var olan kareleri atlar: kesintiye dayanıklı)
import bpy, sys, os, json, math, random, glob, time, bisect
from mathutils import Vector as V
import mathutils
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import ortam
FPS = 25; SURE = 40.0; NKARE = int(SURE * FPS)
args = sys.argv[sys.argv.index('--') + 1:]
MOD = args[0]
TAMSIZ = MOD == 'render_hafif'   # yakın plan (tam) modelleri yükleme; onlara ihtiyaç duyan kareleri atla

ortam.temizle()
kabe = ortam.kur()
sc = bpy.context.scene
KROT = kabe.rotation_euler.z
for o in list(bpy.data.objects):          # Makam-ı İbrahim Kâbe ile birlikte dönsün
    if o.name.startswith('Makam') and o.parent is None: o.parent = kabe
def kdunya(x, y, z=0.0):
    c, s = math.cos(KROT), math.sin(KROT); return V((c * x - s * y, s * x + c * y, z))

# ------------------------------------------------------------------ karakter pozları
KAR = {}
for js in sorted(glob.glob(os.path.join(D, 'poz', '*.json'))):
    j = json.load(open(js)); ad = j['ad']
    with bpy.data.libraries.load(os.path.join(D, 'poz', ad + '.blend')) as (src, dst):
        dst.meshes = [n for n in src.meshes if n.endswith('_lod')] if TAMSIZ else list(src.meshes)
    lod = [bpy.data.meshes['%s_%02d_lod' % (ad, i)] for i in range(j['P'])]
    KAR[ad] = dict(P=j['P'], v=j['v'], lod=lod, tam=lod if TAMSIZ else [bpy.data.meshes['%s_%02d' % (ad, i)] for i in range(j['P'])])
def _azalt(me, oran):
    o = bpy.data.objects.new('_tmp', me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = oran
    oe = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    yeni = bpy.data.meshes.new_from_object(oe); yeni.name = me.name + '_uzak'
    bpy.data.objects.remove(o); return yeni
for K in KAR.values(): K['uzak'] = [_azalt(m, 0.25) for m in K['lod']]
print('UZAK', sum(len(m.vertices) for m in KAR[sorted(KAR)[0]]['uzak']) // KAR[sorted(KAR)[0]]['P'], 've', sum(len(m.vertices) for m in KAR[sorted(KAR)[0]]['lod']) // KAR[sorted(KAR)[0]]['P'])
print('KARAKTER', {k: (v['P'], round(v['v'] * FPS, 2)) for k, v in KAR.items()})

# ------------------------------------------------------------------ tavaf şeritleri: Kâbe + Hicr dış bükey zarfının ofset eğrileri
KX, KY = 11.03, 12.86
zarf = [(sx * (KX / 2 + 0.45), sy * (KY / 2 + 0.45)) for sx in (-1, 1) for sy in (-1, 1)]
Ro = 8.9 + 0.3; cx = -KX / 2
for i in range(41):
    t = -math.pi / 2 + math.pi * i / 40
    zarf.append((cx - Ro * math.cos(t), (KY / 2 * 0.82 + 1.5 + 0.3) * math.sin(t)))
zarf = [V((kdunya(x, y).x, kdunya(x, y).y)) for x, y in zarf]
hi = mathutils.geometry.convex_hull_2d(zarf); zarf = [zarf[i] for i in hi]
MAKAM = kdunya(5.515 + 11.0, -1.6); MK = V((MAKAM.x, MAKAM.y))

def serit_yolu(d, n=1440):
    pts = []
    for i in range(n):
        f = 2 * math.pi * i / n; nr = V((math.cos(f), math.sin(f)))
        dest = max(zarf, key=lambda q: q.dot(nr))
        p = dest + nr * d
        # Makam-ı İbrahim çevresinde yumuşak açılma (sıra korunur)
        rel = p - MK; x = rel.dot(nr); tg = rel.dot(V((-nr.y, nr.x)))
        p = p + nr * ((1 if x >= 0 else -1) * 1.7 * math.exp(-(tg / 3.6) ** 2) * math.exp(-(x / 3.6) ** 2))
        pts.append(p)
    L = [0.0]
    for i in range(1, n + 1): L.append(L[-1] + (pts[i % n] - pts[i - 1]).length)
    return pts, L

rnd = random.Random(7)
SERIT = []
d = 0.55
while d < 42.0:
    pts, L = serit_yolu(d)
    SERIT.append(dict(d=d, pts=pts, L=L, top=L[-1], v=(0.9 + 0.14 * rnd.random()) / FPS))
    d += 0.8 + 0.01 * d
adlar = sorted(k for k in KAR if not k.startswith('c'))
cocuk = sorted(k for k in KAR if k.startswith('c'))
KISI = []
for li, S in enumerate(SERIT):
    s = rnd.random() * 2
    yog = 0.95 + max(0.0, S["d"] - 3) * 0.012
    while s < S['top'] - 1.0:
        KISI.append(dict(serit=li, s0=s, kar=rnd.choice(adlar), faz=rnd.random() * 40))
        r_ = rnd.random()
        for _ in range(2 if r_ < 0.1 else 1 if r_ < 0.38 else 0):   # ailesinin arkasında yürüyen 1-2 çocuk
            s -= 0.55; KISI.append(dict(serit=li, s0=s, kar=rnd.choice(cocuk), faz=rnd.random() * 40)); s += 0.55 + 0.45
        s += 1.3 * yog * (0.85 + 0.8 * rnd.random())
print('KISI', len(KISI), 'SERIT', len(SERIT))

kol = ortam.koleksiyon('Kalabalik')
for i, k in enumerate(KISI):
    o = bpy.data.objects.new('kisi_%04d' % i, KAR[k['kar']]['lod'][0]); kol.objects.link(o); k['o'] = o

def yol_nokta(S, s):
    s %= S['top']; L = S['L']; pts = S['pts']; n = len(pts)
    i = max(1, bisect.bisect_right(L, s)); a = (s - L[i - 1]) / max(1e-9, L[i] - L[i - 1])
    p0, p1 = pts[i - 1], pts[i % n]
    return p0.lerp(p1, a), (p1 - p0).normalized()

def kisi_durum(k, f):
    S = SERIT[k['serit']]; s = k['s0'] + S['v'] * f
    p, t = yol_nokta(S, s)
    p2, t2 = yol_nokta(S, s + 0.6)            # yönü biraz ileriden al (keskin köşede yumuşak dönüş)
    yon = (t + t2).normalized()
    rotz = math.atan2(yon.y, yon.x) + math.pi / 2          # yerel -Y ileri
    K = KAR[k['kar']]
    faz = k['faz'] + f * S['v'] / K['v']
    return V((p.x, p.y, 0)), rotz, int(faz) % K['P']

# ------------------------------------------------------------------ kamera
cam = bpy.data.cameras.new('Kamera'); co = bpy.data.objects.new('Kamera', cam); sc.collection.objects.link(co); sc.camera = co
cam.sensor_width = 36; cam.clip_start = 0.1; cam.clip_end = 2000
def yumusak(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def kutupsal(az, r, z): return V((math.cos(math.radians(az)) * r, math.sin(math.radians(az)) * r, z))
def lerp(a, b, t): return a + (b - a) * t

PLAN = [(0.0, 10.0, 'havadan'), (10.0, 20.0, 'yaklasma'), (20.0, 27.0, 'orta'), (27.0, 33.0, 'takip'), (33.0, 40.0, 'kapanis')]
def kamera(f):
    t = f / FPS
    for b, e, ad in PLAN:
        if b <= t < e: break
    u = (t - b) / (e - b); w = yumusak(u)
    if ad == 'havadan':
        p = lerp(kutupsal(-5, 125, 62), kutupsal(15, 70, 36), w); hedef = V((0, 0, 4)); lens = 30
    elif ad == 'yaklasma':
        p = lerp(kutupsal(20, 55, 24), kutupsal(38, 24, 4.5), w); hedef = lerp(V((0, 0, 5)), V((0, 0, 8)), w); lens = 26
    elif ad == 'orta':   # kalabalığın önünde, onlarla aynı hızda geri geri giden kamera: yüzler karşıdan
        S = SERIT[5]; sc_ = 40.0 + 0.97 / FPS * f
        pk, tk = yol_nokta(S, sc_)
        ph, _ = yol_nokta(S, sc_ - 4.8)
        ic = V((-tk.y, tk.x))                      # yolun soluna (Kâbe'ye) doğru
        p = V((pk.x, pk.y, 2.25)) + V((ic.x, ic.y, 0)) * 0.3
        hedef = V((ph.x, ph.y, 1.45)) + V((ic.x, ic.y, 0)) * 1.2; lens = lerp(62, 70, w)
    elif ad == 'takip':   # kalabalıkla aynı yönde (saat yönü tersi) yavaş dönüş
        az = lerp(60, 100, u); p = kutupsal(az, lerp(31, 27, w), lerp(8.5, 6.5, w)); hedef = V((0, 0, 6)); lens = 32
    else:                 # vinç: yükselip geri çekilme
        p = lerp(kutupsal(100, 27, 6.5), kutupsal(135, 88, 50), w); hedef = V((0, 0, lerp(6, 3, w))); lens = lerp(32, 28, w)
    co.location = p; co.rotation_euler = (hedef - p).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens
    return ad

def kare(f):
    ad = kamera(f); kp = co.location
    nt = 0
    for k in KISI:
        p, rz, pi = kisi_durum(k, f)
        o = k['o']; o.location = p; o.rotation_euler = (0, 0, rz)
        K = KAR[k['kar']]
        uz = (p - kp).length; yak = uz < 9; nt += yak
        o.data = (K['tam'] if yak else K['lod'] if uz < 28 else K['uzak'])[pi]
    print('TAM', nt)
    sc.frame_current = f
    KARE_TAM[0] = nt
    return ad
KARE_TAM = [0]

# ------------------------------------------------------------------ render ayarları
eng = [e.identifier for e in sc.render.bl_rna.properties['engine'].enum_items]
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in eng else 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080; sc.render.resolution_percentage = 100
sc.render.fps = FPS
ee = sc.eevee
ee.taa_render_samples = 16
for at, val in (('use_shadows', True), ('use_raytracing', False), ('shadow_ray_count', 1), ('shadow_step_count', 6), ('use_gtao', True)):
    try: setattr(ee, at, val)
    except Exception: pass
looks = [e.identifier for e in sc.view_settings.bl_rna.properties['look'].enum_items]
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in looks else 'None'
sc.view_settings.exposure = 0.0
sc.render.image_settings.file_format = 'PNG'
CIK = os.path.join(D, 'kare'); os.makedirs(CIK, exist_ok=True)

if MOD == 'onizleme':
    gen = int(args[2]) if len(args) > 2 else 960
    sc.render.resolution_percentage = int(100 * gen / 1920)
    for f in [int(x) for x in args[1].split(',')]:
        ad = kare(f); t0 = time.time()
        sc.render.filepath = os.path.join(D, 'onizleme_%04d.png' % f); bpy.ops.render.render(write_still=True)
        print('ONIZLEME', f, ad, round(time.time() - t0, 1), 's', flush=True)
elif MOD in ('render', 'render_hafif'):
    bas, son = int(args[1]), int(args[2])
    for f in range(bas, son + 1):
        yol = os.path.join(CIK, '%04d.png' % f)
        if os.path.exists(yol): continue
        ad = kare(f); t0 = time.time()
        if TAMSIZ and KARE_TAM[0] > 0: print('ATLA', f, ad, KARE_TAM[0], flush=True); continue
        sc.render.filepath = yol; bpy.ops.render.render(write_still=True)
        print('KARE', f, ad, round(time.time() - t0, 1), 's', flush=True)
elif MOD == 'taslak':   # hızlı kaba önizleme: her 'adim' karede bir, düşük çözünürlük, az örnek
    adim, gen = int(args[1]), int(args[2])
    sc.render.resolution_percentage = int(100 * gen / 1920); ee.taa_render_samples = 4
    TC = os.path.join(D, 'taslak'); os.makedirs(TC, exist_ok=True)
    for f in range(0, int(SURE * FPS), adim):
        yol = os.path.join(TC, '%04d.png' % f)
        if os.path.exists(yol): continue
        ad = kare(f); t0 = time.time()
        sc.render.filepath = yol; bpy.ops.render.render(write_still=True)
        print('TASLAK', f, ad, round(time.time() - t0, 1), 's', flush=True)
