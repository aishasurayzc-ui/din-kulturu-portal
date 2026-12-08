/* =====================================================================
   Doğal hareket ve sinematik kamera yardımcıları (2026-12-08, hac 2. aşama)
   - dogalYuru: biyomekanik yürüyüş döngüsü (topuk basışı, taban, parmak
     ucuyla itiş; leğen dönüşü/eğimi, gövde karşı dönüşü, gecikmeli kol
     salınımı) + ayakları zemine oturtma
   - bekle: ayakta bekleme (ağırlık aktarma, nefes, etrafa bakınma; ayaklar IK ile sabit)
   - dua: avuçlar açık, yüze dönük dua duruşu (IK), 0..1 geçişli
   - sinemaYol: anahtar karelerde durmadan akan (Hermite) kamera yolu + hafif el kamerası
   - kameraTemizle: kameraya çok yakın kalabalık bireylerini gizler
   Yalnızca hac filmi kullanır; ortak/insan.js'teki Insan sınıfının kemik adlarına dayanır.
===================================================================== */
import * as THREE from 'three';

const _v = new THREE.Vector3();
const sinir = (x, a, b) => x < a ? a : x > b ? b : x;
const kar = (a, b, u) => a + (b - a) * u;

/* periyodik Catmull-Rom: eşit aralıklı örnekler, p (döngü) → değer */
function dongu(d, p){
  const n = d.length, x = (((p % 1) + 1) % 1) * n, i = Math.floor(x), u = x - i;
  const a = d[(i - 1 + n) % n], b = d[i % n], c = d[(i + 1) % n], e = d[(i + 2) % n];
  return 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (-a + 3 * b - 3 * c + e) * u * u * u);
}
/* eklem açıları (derece), döngünün %0, %10 … %90'ı; 0 = bu bacağın topuk basışı.
   Klinik yürüyüş eğrilerinden sadeleştirildi. */
const YURU = {
  kalca: [28, 24, 14, 4, -4, -10, -2, 14, 26, 30],      // + bükülme (öne)
  diz:   [4, 17, 12, 6, 8, 25, 50, 60, 35, 10],         // + bükülme
  bilek: [0, -5, 4, 8, 10, 2, -15, -5, 2, 2],           // + dorsifleksiyon (parmak yukarı)
  parmak:[0, 0, 0, 0, 12, 28, 12, 0, 0, 0]
};
const SEKIRT = {   // hervele / koşar adım
  kalca: [32, 24, 12, 0, -10, -8, 10, 30, 40, 38],
  diz:   [18, 32, 24, 16, 22, 55, 85, 85, 55, 26],
  bilek: [2, 6, 10, 6, -12, -14, -4, 4, 6, 4],
  parmak:[0, 0, 0, 10, 26, 18, 4, 0, 0, 0]
};

/* modele özgü ölçüler (karakter uzayı), bir kez hesaplanır */
function olcu(k){
  if(k._olcu) return k._olcu;
  const L = ad => k.model.worldToLocal(k.kemikDunya(ad, new THREE.Vector3()));
  k.sifirla();
  const o = { kalca: L('Hips') };
  for(const y of ['L', 'R']){ o['ayak' + y] = L('Foot' + y); o['parmak' + y] = L('Toe' + y); o['omuz' + y] = L('UpperArm' + y); }
  k.rahat(); k.guncelle();
  for(const y of ['L', 'R']) o['el' + y] = L('Hand' + y);
  k.sifirla();
  return (k._olcu = o);
}

/* en alttaki ayak noktası zemine değsin (kalça yüksekliğini düzelt) */
function zemineBas(k, o){
  k.guncelle();
  let m = Infinity;
  for(const y of ['L', 'R']){
    m = Math.min(m, k.model.worldToLocal(k.kemikDunya('Foot' + y, _v)).y - o['ayak' + y].y);
    m = Math.min(m, k.model.worldToLocal(k.kemikDunya('Toe' + y, _v)).y - o['parmak' + y].y);
  }
  k.kemik.Hips.position.y -= m;
}

/** Doğal yürüyüş. faz: döngü (1 = iki adım), hiz: 0..1.2, kosu: hervele (koşar adım) */
export function dogalYuru(k, faz, hiz = 1, kosu = false){
  const o = olcu(k), ts = k.tohum || 0;
  const A = Math.min(1.2, hiz) * (0.92 + 0.16 * ((ts * 7.31) % 1));
  const ks = kosu ? 1 : 0, T = kosu ? SEKIRT : YURU;
  const P = faz * Math.PI * 2;
  // leğen: yana kayma (basan bacağa), dönme ve salınan tarafa düşme
  k.kalca(Math.sin(P) * 0.02 * A * (1 - ks * 0.4), 0, 0);
  const legY = -Math.cos(P) * 5 * A, legZ = Math.sin(P) * 3 * A;
  k.dondur('Hips', 0, legY, legZ);
  // gövde: öne eğim + karşı dönüş (omuzlar leğenin tersine)
  const egim = 2 + ks * 8 + ((ts * 3.7) % 1) * 2;
  k.dondur('Spine', egim * 0.5, -legY * 0.7, -legZ * 0.6);
  k.dondur('Chest', egim * 0.5 + Math.sin(P * 2) * 0.6, -legY * 0.9, -legZ * 0.5);
  // bacaklar
  for(const [y, f] of [['L', 0], ['R', 0.5]]){
    const q = faz + f;
    k.dondur('UpLeg' + y, -dongu(T.kalca, q) * A, 0, 0);
    k.dondur('Leg' + y, dongu(T.diz, q) * (0.55 + 0.45 * A), 0, 0);
    k.dondur('Foot' + y, -dongu(T.bilek, q) * A, 0, 0);
    k.dondur('Toe' + y, -dongu(T.parmak, q) * A, 0, 0);
  }
  // kollar: karşı bacakla birlikte, hafif gecikmeli salınım
  const kolGenlik = (12 + ((ts * 5.13) % 1) * 7) * A * (1 + ks * 0.6);
  for(const [y, s] of [['L', 1], ['R', -1]]){
    const sw = -Math.cos(P - 0.35) * s;                       // + öne
    k.dondur('Shoulder' + y, 0, 0, 0);
    k.dondur('UpperArm' + y, -sw * kolGenlik + 3, s * 4, -s * (37 - ks * 4));
    k.dondur('ForeArm' + y, -(12 + Math.max(0, sw) * 16 * A + ks * 55), 0, 0);
    k.dondur('Hand' + y, -sw * 6 * A, s * 8, 0);
    k.parmak(y, 0.28 + ks * 0.3, 0.2);
  }
  // baş: dengeli, ara sıra etrafa bakar
  const bak = Math.sin(faz * 0.23 + ts * 40) * 9 + Math.sin(faz * 0.071 + ts * 9) * 6;
  k.bas(-2 - ks * 4 + Math.sin(P * 2) * 1.2, bak - legY * 0.2, 0);
  zemineBas(k, o);
}

/** Ayakta bekleme: ağırlık aktarma, nefes, bakınma. Ayaklar yerinde kalır. */
export function bekle(k, t, { bakis = 1, basit = false } = {}){
  const o = olcu(k), ts = k.tohum || 0;
  const per = 7 + ts * 5;
  const w0 = Math.sin(t * Math.PI * 2 / per + ts * 30), w = Math.sign(w0) * Math.pow(Math.abs(w0), 0.6);
  if(basit){   // kalabalık: IK'sız ucuz sürüm (ağırlık aktarma yalnız gövdede)
    k.kalca(0, -0.004, 0); k.dondur('Hips', 0, w * 2, 0);
  } else {
    k.kalca(w * 0.028, -0.006 - Math.abs(w) * 0.01, Math.sin(t * 0.31 + ts * 7) * 0.006);
    k.dondur('Hips', 0, w * 3, w * 3.5);
  }
  const nf = Math.sin(t * Math.PI * 2 / (3.8 + ts)) ;   // nefes
  k.dondur('Spine', 1.5, -w * 1.5, -w * 2.6);
  k.dondur('Chest', -nf * 1.1, -w * 1.0, -w * 1.2);
  if(!basit) for(const y of ['L', 'R']){
    const s = y === 'L' ? 1 : -1, a = o['ayak' + y];
    k.bacak(y, [a.x, a.y, a.z], [a.x + s * 0.06, a.y + 0.45, a.z + 1.0], { x: 0, y: 0, z: 0 });
  }
  const dirsek = 10 + ((ts * 4.7) % 1) * 14;
  for(const [y, s] of [['L', 1], ['R', -1]]){
    const sal = Math.sin(t * 0.5 + ts * 11 + s) * 1.5;
    k.dondur('Shoulder' + y, 0, 0, s * nf * 0.6);
    k.dondur('UpperArm' + y, 3 + sal, s * 5, -s * (37.5 - w * s * 1.5));
    k.dondur('ForeArm' + y, -dirsek - sal, 0, 0);
    k.dondur('Hand' + y, 0, s * 8, 0);
    k.parmak(y, 0.24, 0.15);
  }
  // bakınma: yavaş, düzensiz; ara sıra kısa bakışlar
  const yaw = (Math.sin(t * 0.17 + ts * 50) * 14 + Math.sin(t * 0.43 + ts * 13) * 6) * bakis;
  const pit = 2 + Math.sin(t * 0.23 + ts * 21) * 4 * bakis;
  k.bas(pit, yaw, Math.sin(t * 0.11 + ts * 5) * 2 * bakis);
}

/** Dua: avuçlar açık, yüze dönük; w = 0 (bekleme) .. 1 (tam dua) */
export function dua(k, t, w = 1, { basit = false } = {}){
  bekle(k, t, { bakis: 1 - w, basit });
  if(w <= 0.001){ k.guncelle(); return; }
  const o = olcu(k), ts = k.tohum || 0;
  k.bas(4 + 12 * w + Math.sin(t * 0.6 + ts * 6) * 1.5, 0, 0);
  if(basit && w >= 1 && k._duaQ){   // kalabalık: kol pozu bir kez IK ile çözülür, sonra yeniden kullanılır
    for(const [ad, q] of k._duaQ) k.kemik[ad].quaternion.copy(q);
    k.guncelle(); return;
  }
  k.guncelle();
  for(const [y, s] of [['L', 1], ['R', -1]]){
    const om = o['omuz' + y], el = o['el' + y];
    const sal = Math.sin(t * 0.7 + ts * 9) * 0.008;
    const hd = [s * 0.12, om.y - 0.23 + sal, om.z + 0.29];
    const hedef = [kar(el.x, hd[0], w), kar(el.y, hd[1], w), kar(el.z, hd[2], w)];
    const kutup = [s * 0.5, om.y - 0.5, om.z - 0.25];
    const fR = new THREE.Vector3(s * 0.08, -1, 0.06), nR = new THREE.Vector3(-s, 0, 0.1);
    const fD = new THREE.Vector3(s * 0.18, 0.42, 0.89), nD = new THREE.Vector3(-s * 0.3, 0.78, -0.55);
    const f = fR.lerp(fD, w).normalize(), n = nR.lerp(nD, w).normalize();
    k.kol(y, hedef, kutup, { f: f.toArray(), n: n.toArray() });
    k.parmak(y, kar(0.24, 0.1, w), 0.3);
  }
  if(basit && w >= 1){
    k._duaQ = [];
    for(const ad in k.kemik) if(/^(UpperArm|ForeArm|Hand|Thumb|Index|Middle|Ring|Pinky)/.test(ad)) k._duaQ.push([ad, k.kemik[ad].quaternion.clone()]);
  }
  k.guncelle();
}

/** Kamera yolu: anahtar karelerde durmayan Hermite eğrisi; uçlarda yumuşak giriş/çıkış.
 *  keys: [{t, p:[x,y,z], h:[x,y,z], fov}], titreme: el kamerası şiddeti (0 = kapalı) */
export function sinemaYol(keys, t, titreme = 1){
  const n = keys.length;
  if(n === 1) return { p: keys[0].p, h: keys[0].h, fov: keys[0].fov || 40 };
  let i = 0; while(i < n - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], dt = Math.max(1e-6, b.t - a.t);
  const u = sinir((t - a.t) / dt, 0, 1), u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const deger = (j, f, c) => f === 'fov' ? (keys[j].fov || 40) : keys[j][f][c];
  const egim = (j, f, c) => (j <= 0 || j >= n - 1) ? 0 : (deger(j + 1, f, c) - deger(j - 1, f, c)) / (keys[j + 1].t - keys[j - 1].t);
  const H = (f, c) => h00 * deger(i, f, c) + h10 * dt * egim(i, f, c) + h01 * deger(i + 1, f, c) + h11 * dt * egim(i + 1, f, c);
  const p = [0, 1, 2].map(c => H('p', c)), h = [0, 1, 2].map(c => H('h', c));
  if(titreme > 0){
    const d = Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]), g = Math.min(0.05, d * 0.004) * titreme;
    p[0] += (Math.sin(t * 0.53) + Math.sin(t * 1.31 + 1) * 0.4) * g;
    p[1] += (Math.sin(t * 0.71 + 2) + Math.sin(t * 1.7) * 0.3) * g * 0.7;
    h[0] += Math.sin(t * 0.37 + 4) * g * 0.8; h[1] += Math.sin(t * 0.61 + 3) * g * 0.6;
  }
  return { p, h, fov: H('fov', 0) };
}

/** Kameraya çok yakın (kadrajı kapatan) kalabalık bireylerini gizle */
export function kameraTemizle(kamera, ajanlar, yaricap = 2.0){
  if(!ajanlar) return;
  const c = kamera.position;
  for(const a of ajanlar){
    if(!a.kok.visible || !a.kok.parent) continue;
    const p = a.kok.position;
    if(c.y < p.y + 2.3 && Math.hypot(c.x - p.x, c.z - p.z) < yaricap) a.kok.visible = false;
  }
}
