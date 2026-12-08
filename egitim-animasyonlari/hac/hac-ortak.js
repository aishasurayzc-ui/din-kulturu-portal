/* =====================================================================
   7. Sınıf Hac animasyonu — ortak varlıklar
   Kalabalık (iskeletli yakın kalabalık + örneklenmiş uzak kalabalık),
   Kâbe ve Mescid-i Haram, Dünya küresi, arazi, çadırlar.
   Ölçek: 1 birim = 1 metre.
===================================================================== */
import * as THREE from 'three';
import { modelYukle, Insan, TEN, SAC } from '../ortak/insan.js';
import { mermer, kisve, serit, gurultuRenk, gurultuNormal, dunyaDoku, bulutDoku, fbm } from '../ortak/dokular.js';
import { rastgele } from '../ortak/cevre.js';
import { MOBIL } from '../ortak/oynatici.js';

const R = '../ortak/modeller/gercek/';   // 2026-12-08: gerçekçi (MakeHuman CC0) insan modelleri
export const MODELLER = { erkek: ['kal_erkek_a', 'kal_erkek_b', 'kal_erkek_c'], kadin: ['kal_kadin_a', 'kal_kadin_b'] };
const TENLER = [TEN.acik, TEN.bugday, TEN.esmer, TEN.koyu, TEN.cokkoyu, TEN.sari, TEN.bugday, TEN.esmer];
const SACLAR = [SAC.siyah, SAC.kahve, SAC.kir, SAC.siyah, SAC.beyaz, SAC.kumral];
const KADIN_ELBISE = ['#f1eee8', '#e6dcc8', '#d9d9d6', '#2b2b2e', '#c8d2c4', '#efe6d6', '#3b3f4a', '#ddd0bd'];
const KADIN_ORTU = ['#f6f4ef', '#ece6da', '#e8e8e8', '#202022', '#f3efe6', '#d8d0c0'];

/* ---------------------------------------------------------------- yakın kalabalık (iskeletli) */
export class Kalabalik {
  constructor(){ this.ajanlar = []; this.hazir = false; }
  async yukle(sayi){
    const gl = {};
    for(const m of [...MODELLER.erkek, ...MODELLER.kadin]) gl[m] = await modelYukle(R + m + '.glb');
    const r = rastgele(7);
    for(let i = 0; i < sayi; i++){
      const kadin = r() < 0.38;
      const ad = kadin ? MODELLER.kadin[Math.floor(r() * 2)] : MODELLER.erkek[Math.floor(r() * 3)];
      const sac = SACLAR[Math.floor(r() * SACLAR.length)];
      const k = new Insan(gl[ad], {
        ten: TENLER[Math.floor(r() * TENLER.length)], sac, sakal: sac, olcek: (kadin ? 0.93 : 0.97) + r() * 0.09,
        renkler: { izar: '#f3f1ea', rida: ['#f6f4ee', '#f2f0ea', '#f8f6f1'][i % 3], dress: KADIN_ELBISE[Math.floor(r() * KADIN_ELBISE.length)], ortu: KADIN_ORTU[Math.floor(r() * KADIN_ORTU.length)], sandal: ['#4b3a2a', '#2c2c2c', '#6b5640'][i % 3] }
      });
      k.kok.traverse(o => { if(o.isMesh){ o.castShadow = !MOBIL && i < 40; o.receiveShadow = false; } });
      k.kadin = kadin; k.faz = r(); k.hiz = 0.85 + r() * 0.3; k.r = r; k.tohum = r();
      this.ajanlar.push(k);
    }
    this.hazir = true;
  }
  /** ajanları sahneye taşı; kullanılmayanları gizle */
  bagla(sahne, adet = this.ajanlar.length){
    this.ajanlar.forEach((a, i) => { if(a.kok.parent !== sahne) sahne.add(a.kok); a.kok.visible = i < adet; });
  }
}

/* FK pozlar (kalabalık için ucuz) */
export function duaPoz(k, t, s = 1){
  k.sifirla();
  const n = Math.sin(t * 0.8 + k.tohum * 6) * 2;
  k.bas(18 + n, 0, 0);
  for(const [yan, i] of [['L', 1], ['R', -1]]){
    k.dondur('UpperArm' + yan, -28 * s, -i * 18 * s, i * -38 * (1 - s * 0.55));
    k.dondur('ForeArm' + yan, -78 * s, 0, 0);
    k.dondur('Hand' + yan, 0, i * 70 * s, 0);
    k.parmak(yan, 0.2);
  }
  k.guncelle();
}
export function oturPoz(k, t){
  k.sifirla();
  k.kalca(0, -0.80, -0.04);
  k.govde(10 + Math.sin(t * 0.6 + k.tohum * 5) * 2, 0, 0); k.bas(14, 0, 0);
  for(const [yan, i] of [['L', 1], ['R', -1]]){
    k.dondur('UpLeg' + yan, -84, i * 38, 0);
    k.dondur('Leg' + yan, 128, 0, 0);
    k.dondur('Foot' + yan, 0, -i * 30, 0);
    k.dondur('UpperArm' + yan, -30, 0, i * -28);
    k.dondur('ForeArm' + yan, -50, i * 10, 0);
    k.parmak(yan, 0.3);
  }
  k.guncelle();
}
export function egilPoz(k, t){   // taş toplama
  k.sifirla();
  const u = (Math.sin(t * 1.2 + k.tohum * 9) + 1) / 2;
  k.kalca(0, -0.45 - u * 0.05, -0.05);
  k.dondur('Hips', 25, 0, 0); k.govde(30, 0, 0); k.bas(10, 0, 0);
  for(const [yan, i] of [['L', 1], ['R', -1]]){
    k.dondur('UpLeg' + yan, -95, i * 15, 0); k.dondur('Leg' + yan, 120, 0, 0); k.dondur('Foot' + yan, -25, 0, 0);
  }
  k.dondur('UpperArmR', -40 - u * 20, 0, 30); k.dondur('ForeArmR', -20, 0, 0); k.parmak('R', 0.3 + u * 0.4);
  k.dondur('UpperArmL', -10, 0, -30); k.dondur('ForeArmL', -60, 0, 0);
  k.guncelle();
}
export function atisPoz(k, t){   // cemreye taş atma (sağ el)
  k.sifirla();
  const per = 2.2, u = ((t + k.tohum * per) % per) / per;
  const kalk = u < 0.45 ? u / 0.45 : u < 0.6 ? 1 - (u - 0.45) / 0.15 : 0;
  k.bas(-4, 0, 0); k.govde(-4 + (u > 0.45 && u < 0.62 ? 10 : 0), -10, 0);
  k.rahat();
  k.dondur('UpperArmR', -150 * kalk + (u > 0.45 && u < 0.62 ? 30 : 0), 0, 20 * kalk);
  k.dondur('ForeArmR', -40 * kalk, 0, 0);
  k.parmak('R', u < 0.5 ? 0.7 : 0.1);
  k.guncelle();
  return u;
}

/* ---------------------------------------------------------------- uzak kalabalık (örneklenmiş, durağan poz) */
export async function uzakKalabalikGeometrisi(poz = 'ayakta'){
  const out = [];
  for(const m0 of [...MODELLER.erkek, ...MODELLER.kadin]){
    const m = m0.replace('kal_', 'uzak_');
    const g = await modelYukle(R + m + '.glb');
    const k = new Insan(g, {});
    if(poz === 'ayakta'){ k.sifirla(); k.rahat(); k.guncelle(); }
    else if(poz === 'dua') duaPoz(k, 0);
    else if(poz === 'otur') oturPoz(k, 0);
    k.kok.updateMatrixWorld(true);
    const deri = [], kumas = [];
    k.kok.traverse(o => {
      if(!o.isSkinnedMesh) return;
      const pos = o.geometry.attributes.position, idx = o.geometry.index;
      const v = new THREE.Vector3(), arr = new Float32Array(pos.count * 3);
      o.skeleton.update();
      for(let i = 0; i < pos.count; i++){ o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3)); geo.setIndex(idx.clone());
      geo.computeVertexNormals();
      const ad = o.material.name;
      (/^(deri|goz|mh_ten|mh_goz)$/.test(ad) ? deri : (/^(sac|sakal|mh_sac|mh_kas|mh_kirpik)$/.test(ad) ? null : kumas))?.push(geo);
    });
    out.push({ ad: m, deri: birles(deri), kumas: birles(kumas), kadin: m.includes('kadin') });
  }
  return out;
}
function birles(liste){
  let n = 0, m = 0; for(const g of liste){ n += g.attributes.position.count; m += g.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ind = new Uint32Array(m);
  let o = 0, oi = 0;
  for(const g of liste){
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    const ix = g.index.array; for(let i = 0; i < ix.length; i++) ind[oi + i] = ix[i] + o;
    o += g.attributes.position.count; oi += ix.length;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(ind, 1));
  return geo;
}
/** her model için iki InstancedMesh (deri + kumaş) ve örnek renkleri */
export function uzakKalabalik(geos, adet, tohum = 3){
  const r = rastgele(tohum);
  const grup = new THREE.Group(); grup.userData.ornekler = [];
  const deriMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const kumasMat = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  const pay = Math.ceil(adet / geos.length);
  for(const g of geos){
    const d = new THREE.InstancedMesh(g.deri, deriMat, pay), k = new THREE.InstancedMesh(g.kumas, kumasMat, pay);
    d.frustumCulled = k.frustumCulled = false;
    const c = new THREE.Color();
    for(let i = 0; i < pay; i++){
      d.setColorAt(i, c.set(TENLER[Math.floor(r() * TENLER.length)]));
      k.setColorAt(i, c.set(g.kadin ? KADIN_ELBISE[Math.floor(r() * KADIN_ELBISE.length)] : '#f1efe9'));
    }
    grup.add(d, k); grup.userData.ornekler.push({ d, k, n: pay });
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3();
  /** fn(i) => [x, y, z, yonAci, olcek] */
  grup.userData.yerlestir = (fn) => {
    let i = 0;
    for(const o of grup.userData.ornekler){
      for(let j = 0; j < o.n; j++, i++){
        const v = fn(i);
        if(!v){ M.makeScale(0, 0, 0); } else { P.set(v[0], v[1], v[2]); Q.setFromAxisAngle(Y, v[3]); S.setScalar(v[4] || 1); M.compose(P, Q, S); }
        o.d.setMatrixAt(j, M); o.k.setMatrixAt(j, M);
      }
      o.d.instanceMatrix.needsUpdate = true; o.k.instanceMatrix.needsUpdate = true;
    }
  };
  grup.userData.adet = pay * geos.length;
  return grup;
}

/* ---------------------------------------------------------------- Kâbe ve Mescid-i Haram */
export const KABE = { gen: 11.6, der: 10.4, yuk: 13.1 };   // yaklaşık ölçüler (m)
export const HACERULESVED = new THREE.Vector3(-KABE.gen / 2, 1.5, KABE.der / 2);   // doğu köşesi (kapıya bakınca solda)
const altin0 = () => new THREE.MeshStandardMaterial({ color: '#caa24a', metalness: 0.95, roughness: 0.3 });
export function kabe(){
  const g = new THREE.Group(); g.name = 'Kabe';
  const { gen, der, yuk } = KABE;
  const kisveT = kisve(); kisveT.repeat.set(4, 4);
  const siyah = new THREE.MeshPhysicalMaterial({ map: kisveT, color: '#ffffff', roughness: 0.78, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#3a3a3a') });
  const govde = new THREE.Mesh(new THREE.BoxGeometry(gen, yuk, der), siyah); govde.position.y = yuk / 2 + 0.3; govde.castShadow = govde.receiveShadow = true; g.add(govde);
  // altın kuşak (hizam)
  const seritT = serit({ zemin: '#0c0c0c', altin: '#d4ae55' });
  const kusakMat = new THREE.MeshStandardMaterial({ map: seritT, roughness: 0.45, metalness: 0.45 });
  for(const [w, rx, x, z] of [[gen, 0, 0, der / 2 + 0.012], [gen, Math.PI, 0, -der / 2 - 0.012], [der, Math.PI / 2, gen / 2 + 0.012, 0], [der, -Math.PI / 2, -gen / 2 - 0.012, 0]]){
    const k = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.95), kusakMat); seritT.repeat.set(w / 4, 1);
    k.position.set(x, yuk * 0.72 + 0.3, z); k.rotation.y = rx; g.add(k);
  }
  // hac döneminde örtünün alt kısmı yukarı kaldırılır: beyaz bez şeridi
  const beyaz = new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: 0.9 });
  const alt = new THREE.Mesh(new THREE.BoxGeometry(gen + 0.04, 3.0, der + 0.04), beyaz); alt.position.y = 1.8; g.add(alt);
  // mermer kaide (şazervan)
  const mer = new THREE.MeshStandardMaterial({ map: mermer({ taban: '#f3f1ec', damar: '#a8a296', olcek: 2, tohum: 31 }), roughness: 0.25 });
  // şazervan: Kâbe'nin dibini çeviren eğimli mermer kaide (örtü halkaları için pirinç halkalarla)
  const sz = new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2 * 1.0, 1, 4, 1); sz.rotateY(Math.PI / 4);
  const kaide = new THREE.Mesh(sz, mer); kaide.scale.set(gen + 0.25, 0.3, der + 0.25); kaide.position.y = 0.15; kaide.receiveShadow = true; g.add(kaide);
  const ust = new THREE.Mesh(new THREE.CylinderGeometry(Math.SQRT1_2 * 0.985, Math.SQRT1_2 * 1.06, 1, 4, 1).rotateY(Math.PI / 4), mer);
  ust.scale.set(gen + 0.25, 0.32, der + 0.25); ust.position.y = 0.46; ust.receiveShadow = true; g.add(ust);
  const pirinc = new THREE.MeshStandardMaterial({ color: '#b8923f', metalness: 0.9, roughness: 0.35 });
  const halka = new THREE.InstancedMesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), pirinc, 64); let hi = 0; const HM = new THREE.Matrix4();
  for(const [ux, uz, L, ry] of [[0, 1, gen, 0], [0, -1, gen, Math.PI], [1, 0, der, Math.PI / 2], [-1, 0, der, -Math.PI / 2]]){
    const n = Math.round(L / 0.75);
    for(let i = 1; i < n && hi < 64; i++){ const t = -L / 2 + i * L / n; HM.makeRotationY(ry).setPosition(ux ? ux * (gen / 2 + 0.2) : t, 0.58, uz ? uz * (der / 2 + 0.2) : t); halka.setMatrixAt(hi++, HM); }
  }
  halka.count = hi; g.add(halka);
  // çatı kenarı (alçak korkuluk) ve Mizâb-ı Rahme (altın oluk, Hatîm tarafında)
  const catiKenar = new THREE.Mesh(new THREE.BoxGeometry(gen + 0.06, 0.35, der + 0.06), siyah); catiKenar.position.y = yuk + 0.3 + 0.17; g.add(catiKenar);
  const mizab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 0.32), altin0()); mizab.position.set(gen / 2 + 1.0, yuk + 0.15, 0); mizab.rotation.z = -0.08; mizab.castShadow = true; g.add(mizab);
  // kapı (kuzeydoğu yüzü, yerden ~2.2 m)
  const altin = altin0();
  // kapı: iki kanatlı altın kapı, kabartmalı çerçeve (yerden ~2,2 m yukarıda; merdiven yalnız açılışta getirilir)
  const kapiG = new THREE.Group(); kapiG.position.set(-gen * 0.26, 2.2 + 1.55 + 0.3, der / 2 + 0.02);
  const cerceve = new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.45, 0.14), altin); kapiG.add(cerceve);
  const koyuAltin = new THREE.MeshStandardMaterial({ color: '#8f6d2a', metalness: 0.9, roughness: 0.45 });
  for(const x of [-0.5, 0.5]){
    const kanat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 3.05, 0.06), koyuAltin); kanat.position.set(x, 0, 0.08); kapiG.add(kanat);
    for(const y of [-1.0, 0, 1.0]){ const pano = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.75, 0.04), altin); pano.position.set(x, y, 0.12); kapiG.add(pano); }
  }
  g.add(kapiG);
  const perde = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.0), new THREE.MeshStandardMaterial({ map: serit({ zemin: '#0d0d0d', altin: '#caa24a', N: 512, H: 512 }), roughness: 0.5, metalness: 0.3 }));
  perde.position.set(-gen * 0.26, 4.1, der / 2 + 0.13); perde.visible = false; g.add(perde);
  // Hacerülesved çerçevesi (gümüş)
  const gumus = new THREE.MeshStandardMaterial({ color: '#d8dbe0', metalness: 1, roughness: 0.25 });
  const hc = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 12, 24), gumus); hc.position.set(-gen / 2 - 0.02, 1.5, der / 2 + 0.02); hc.rotation.y = -Math.PI / 4; g.add(hc);
  const tas = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: '#1a1412', roughness: 0.35 })); tas.position.copy(hc.position); tas.scale.set(1, 1, 0.5); tas.rotation.y = -Math.PI / 4; g.add(tas);
  // Hatîm (Hicr-i İsmail) yarım daire duvarı — kuzeybatı yüzü önünde
  // yarım daire duvar: ~1,3 m yüksek, ~1,5 m kalın, iki ucunda geçiş açıklığı
  const hs = new THREE.Shape(), R0 = 1, R1 = 1.22;   // birim yarım halka, sonra elips ölçeği
  const a0 = 0.16, a1 = Math.PI - 0.16;
  hs.absarc(0, 0, R1, a0, a1, false); hs.absarc(0, 0, R0, a1, a0, true);
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 1.3, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.02, bevelSegments: 2, curveSegments: 40 });
  hg.rotateX(-Math.PI / 2); hg.rotateY(-Math.PI / 2);
  const hat = new THREE.Mesh(hg, mer); hat.scale.set(7.0, 1, (der / 2 - 0.4)); hat.position.set(gen / 2 + 0.4, 0, 0); hat.castShadow = hat.receiveShadow = true; g.add(hat);
  // Makam-ı İbrahim (altın kafes)
  const mak = new THREE.Group(); mak.position.set(-gen * 0.26, 0, der / 2 + 11);
  const cam = new THREE.MeshPhysicalMaterial({ color: '#e9f1f2', roughness: 0.05, metalness: 0, transmission: 0.0, transparent: true, opacity: 0.28, depthWrite: false });
  const kafes = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 1.9, 8, 1, true), cam); kafes.position.y = 1.25; mak.add(kafes);
  const tepe = new THREE.Mesh(new THREE.SphereGeometry(0.64, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cam); tepe.position.y = 2.2; mak.add(tepe);
  const cubuk = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1.9, 0.05), altin, 8); const CM = new THREE.Matrix4();
  for(let i = 0; i < 8; i++){ const a = (i + 0.5) / 8 * Math.PI * 2; CM.makeTranslation(Math.cos(a) * 0.64, 1.25, Math.sin(a) * 0.64); cubuk.setMatrixAt(i, CM); } mak.add(cubuk);
  for(const y of [0.3, 2.2]){ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 8), altin); b.position.y = y; mak.add(b); }
  const alem = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5, 8), altin); alem.position.y = 3.05; mak.add(alem);
  const izler = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.35), new THREE.MeshStandardMaterial({ color: '#7a6a55', roughness: 0.8 })); izler.position.y = 0.48; mak.add(izler);
  const mk = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 0.3, 8), mer); mk.position.y = 0.15; mak.add(mk);
  g.add(mak);
  return g;
}

export function mescidiHaram(){
  const g = new THREE.Group(); g.name = 'MescidiHaram';
  // metaf zemini (beyaz mermer, daireler)
  const metafT = mermer({ taban: '#f6f4ef', damar: '#c9c3b8', olcek: 5, tohum: 41 }); metafT.repeat.set(14, 14);
  const metaf = new THREE.Mesh(new THREE.CircleGeometry(60, 96), new THREE.MeshStandardMaterial({ map: metafT, roughness: 0.22, metalness: 0.0, envMapIntensity: 0.9 }));
  metaf.rotation.x = -Math.PI / 2; metaf.receiveShadow = true; g.add(metaf);
  // Hacerülesved hizası işareti (eğitim amaçlı ince çizgi)
  const cizgi = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 40), new THREE.MeshBasicMaterial({ color: '#5f8f6a', transparent: true, opacity: 0.6 }));
  cizgi.rotation.x = -Math.PI / 2;
  const cg = new THREE.Group(); cg.add(cizgi); cizgi.position.z = 0; cg.rotation.y = Math.atan2(-1, 1);
  cg.position.copy(HACERULESVED.clone().setY(0.02).add(new THREE.Vector3(-1, 0, 1).normalize().multiplyScalar(21))); g.add(cg);
  // revak duvarında hiza lambası (yeşil)
  const lamba = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), new THREE.MeshBasicMaterial({ color: '#46ff8a', toneMapped: false }));
  lamba.position.copy(new THREE.Vector3(-1, 0, 1).normalize().multiplyScalar(47.5)).setY(4); g.add(lamba);
  // revaklar: iki katlı kemer halkası
  const tas = new THREE.MeshStandardMaterial({ map: mermer({ taban: '#e9e2d3', damar: '#a99c84', olcek: 2, tohum: 51 }), roughness: 0.45 });
  const koyu = new THREE.MeshStandardMaterial({ color: '#6b5b45', roughness: 0.8 });
  const sutun = new THREE.CylinderGeometry(0.45, 0.5, 6, 12);
  const N = MOBIL ? 72 : 120, r1 = 48;
  const su = new THREE.InstancedMesh(sutun, tas, N * 2);
  const M = new THREE.Matrix4();
  for(let i = 0; i < N; i++){
    const a = i / N * Math.PI * 2;
    M.makeTranslation(Math.cos(a) * r1, 3, Math.sin(a) * r1); su.setMatrixAt(i, M);
    M.makeTranslation(Math.cos(a) * r1, 9.5, Math.sin(a) * r1); su.setMatrixAt(N + i, M);
  }
  su.castShadow = true; g.add(su);
  // kemerli revak duvarları (iki kat): her açıklık sütunlar arasında
  const w = 2 * r1 * Math.sin(Math.PI / N) + 0.04;
  const kemer = (h, a, hy) => { const sh = new THREE.Shape();
    sh.moveTo(-w / 2, 0); sh.lineTo(-a / 2, 0); sh.lineTo(-a / 2, hy); sh.absarc(0, hy, a / 2, Math.PI, 0, true); sh.lineTo(a / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(-w / 2, h); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false, curveSegments: 10 }); eg.translate(0, 0, -0.6); return eg; };
  for(const [y, h, hy] of [[0, 6.0, 3.6], [7.2, 5.9, 3.4]]){
    const km = new THREE.InstancedMesh(kemer(h, w * 0.66, hy), tas, N);
    const KQ = new THREE.Matrix4();
    for(let i = 0; i < N; i++){ const a = (i + 0.5) / N * Math.PI * 2; KQ.makeRotationY(-a - Math.PI / 2).setPosition(Math.cos(a) * r1, y, Math.sin(a) * r1); km.setMatrixAt(i, KQ); }
    km.castShadow = true; km.receiveShadow = true; g.add(km);
  }
  // kemer duvarları: halka bantlar (korniş)
  for(const [y, h] of [[6.6, 1.2], [13.1, 1.2]]){
    const bant = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.6, r1 + 0.6, h, N, 1, true), tas); bant.position.y = y; bant.material.side = THREE.DoubleSide; g.add(bant);
  }
  // iç gölge (revak içi)
  const ic = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 6, r1 + 6, 13.7, 64, 1, true), new THREE.MeshStandardMaterial({ color: '#8d7c64', roughness: 0.9, side: THREE.BackSide })); ic.position.y = 6.85; g.add(ic);
  // çatı ve küçük kubbeler
  const cati = new THREE.Mesh(new THREE.RingGeometry(r1 + 0.5, r1 + 26, 96, 1), tas); cati.rotation.x = -Math.PI / 2; cati.position.y = 13.7; g.add(cati);
  const kubbe = new THREE.InstancedMesh(new THREE.SphereGeometry(1.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), tas, 64);
  for(let i = 0; i < 64; i++){ const a = i / 64 * Math.PI * 2; M.makeTranslation(Math.cos(a) * (r1 + 3), 13.7, Math.sin(a) * (r1 + 3)); kubbe.setMatrixAt(i, M); }
  g.add(kubbe);
  // dış duvar ve genişleme binaları
  const dis = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 26, r1 + 30, 30, 64, 1, true), new THREE.MeshStandardMaterial({ map: mermer({ taban: '#efe8da', damar: '#b8a98f', olcek: 3, tohum: 55 }), roughness: 0.6, side: THREE.DoubleSide }));
  dis.position.y = 15; g.add(dis);
  const disCatiT = mermer({ taban: '#e2d8c4', damar: '#c4b597', olcek: 6, tohum: 57 }); disCatiT.repeat.set(10, 10);
  const disCati = new THREE.Mesh(new THREE.RingGeometry(r1 + 26, r1 + 95, 64, 1), new THREE.MeshStandardMaterial({ map: disCatiT, roughness: 0.85 })); disCati.rotation.x = -Math.PI / 2; disCati.position.y = 30; g.add(disCati);
  // minareler
  const minMat = new THREE.MeshStandardMaterial({ map: mermer({ taban: '#f1ebdd', damar: '#b1a387', olcek: 2, tohum: 61 }), roughness: 0.4 });
  const hilal = new THREE.MeshStandardMaterial({ color: '#d8b25a', metalness: 1, roughness: 0.25 });
  for(let i = 0; i < 9; i++){
    const a = i / 9 * Math.PI * 2 + 0.3, r = r1 + (i % 2 ? 28 : 24);
    const m = new THREE.Group(); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 92, 8), minMat); govde.position.y = 46; m.add(govde);
    for(const y of [50, 72]){ const s = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 2.6, 2.2, 8), minMat); s.position.y = y; m.add(s); }
    const kulah = new THREE.Mesh(new THREE.ConeGeometry(1.8, 12, 8), minMat); kulah.position.y = 98; m.add(kulah);
    const h = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.18, 8, 24, Math.PI * 1.5), hilal); h.position.y = 106; m.add(h);
    g.add(m);
  }
  return g;
}

/* ---------------------------------------------------------------- Mekke çevresi (havadan görünüm için) */
export function mekkeCevresi(){
  const g = new THREE.Group();
  const kumT = gurultuRenk({ a: '#b79a72', b: '#8d6f4e', olcek: 8, tohum: 7 }); kumT.repeat.set(30, 30);
  const geo = new THREE.PlaneGeometry(3000, 3000, 160, 160); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for(let i = 0; i < p.count; i++){
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    const tepe = fbm(x / 400 + 3, z / 400 + 7, 5, 4) * 320 - 90;
    p.setY(i, d < 260 ? -0.5 : Math.max(-0.5, tepe * Math.min(1, (d - 260) / 500)));
  }
  geo.computeVertexNormals();
  const ar = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: kumT, roughness: 1 })); ar.receiveShadow = true; g.add(ar);
  // şehir blokları
  const r = rastgele(19); const blok = new THREE.BoxGeometry(1, 1, 1);
  const N = MOBIL ? 160 : 420;
  const mat = new THREE.MeshStandardMaterial({ color: '#e4dccb', roughness: 0.9 });
  const im = new THREE.InstancedMesh(blok, mat, N); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const c = new THREE.Color();
  for(let i = 0; i < N; i++){
    const a = r() * Math.PI * 2, d = 175 + Math.pow(r(), 0.8) * 560;
    P.set(Math.cos(a) * d, 0, Math.sin(a) * d); const h = 8 + r() * (d < 260 ? 55 : 30);
    S.set(10 + r() * 22, h, 10 + r() * 22); P.y = h / 2; Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI);
    M.compose(P, Q, S); im.setMatrixAt(i, M); im.setColorAt(i, c.set('#e9e1d0').offsetHSL(0, 0, (r() - 0.5) * 0.12));
  }
  g.add(im);
  // saat kulesi (genel yüksek kule)
  const kule = new THREE.Group(); kule.position.set(30, 0, -210);
  const km = new THREE.MeshStandardMaterial({ color: '#d9d2c2', roughness: 0.6 });
  const k1 = new THREE.Mesh(new THREE.BoxGeometry(70, 240, 70), km); k1.position.y = 120; kule.add(k1);
  const k2 = new THREE.Mesh(new THREE.BoxGeometry(44, 150, 44), km); k2.position.y = 315; kule.add(k2);
  const saat = new THREE.Mesh(new THREE.CircleGeometry(19, 48), new THREE.MeshBasicMaterial({ color: '#f3f0e6', toneMapped: false })); saat.position.set(0, 330, 22.1); kule.add(saat);
  const ust = new THREE.Mesh(new THREE.ConeGeometry(14, 90, 8), km); ust.position.y = 435; kule.add(ust);
  g.add(kule);
  return g;
}

/* ---------------------------------------------------------------- dünya küresi */
export function dunyaKuresi(){
  const g = new THREE.Group();
  const yer = new THREE.Mesh(new THREE.SphereGeometry(6.371, 128, 96), new THREE.MeshStandardMaterial({ map: dunyaDoku(), roughness: 0.85, metalness: 0 })); g.add(yer);
  const bulut = new THREE.Mesh(new THREE.SphereGeometry(6.44, 96, 64), new THREE.MeshStandardMaterial({ map: bulutDoku(), transparent: true, depthWrite: false, roughness: 1 })); g.add(bulut);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(6.75, 64, 48), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(0.35,0.6,1.0,1.0)*f*1.4; }'
  })); g.add(atm);
  // yıldızlar
  const r = rastgele(5), n = 2500, p = new Float32Array(n * 3);
  for(let i = 0; i < n; i++){ const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(300 + r() * 200); p.set([v.x, v.y, v.z], i * 3); }
  const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.add(new THREE.Points(yg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.2, sizeAttenuation: false })));
  g.userData.bulut = bulut;
  return g;
}
/** enlem/boylamdan küre yüzeyi noktası (SphereGeometry UV eşlemesiyle uyumlu) */
export function enlemBoylam(lat, lon, r = 6.371){
  const fi = (lon + 180) * Math.PI / 180, te = (90 - lat) * Math.PI / 180;
  return new THREE.Vector3(-Math.cos(fi) * Math.sin(te) * r, Math.cos(te) * r, Math.sin(fi) * Math.sin(te) * r);
}

/* ---------------------------------------------------------------- çöl arazi ve çadırlar */
export function colArazi({ boyut = 800, tohum = 3, tepe = null, renkA = '#c9a87b', renkB = '#a7845a' } = {}){
  const kumT = gurultuRenk({ a: renkA, b: renkB, olcek: 10, tohum }); kumT.repeat.set(boyut / 20, boyut / 20);
  const geo = new THREE.PlaneGeometry(boyut, boyut, 140, 140); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for(let i = 0; i < p.count; i++){
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    let y = (fbm(x / 120 + tohum, z / 120, tohum, 4) - 0.5) * 3;
    y += Math.max(0, (d - boyut * 0.3) / (boyut * 0.2)) * fbm(x / 60, z / 60 + 4, tohum + 2, 4) * 60;
    if(tepe){ const dd = Math.hypot(x - tepe[0], z - tepe[1]); y += Math.max(0, 1 - dd / tepe[2]) ** 1.6 * tepe[3] * (0.8 + fbm(x / 6, z / 6, 9, 3) * 0.4); }
    p.setY(i, y);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: kumT, normalMap: gurultuNormal({ olcek: 16, guc: 3, tekrar: boyut / 10 }), roughness: 1 }));
  m.receiveShadow = true;
  m.userData.yukseklik = (x, z) => {
    // yaklaşık yükseklik (ızgara örneklemesi)
    const n = 140, h = boyut / n, ix = Math.round((x + boyut / 2) / h), iz = Math.round((z + boyut / 2) / h);
    const i = THREE.MathUtils.clamp(iz, 0, n) * (n + 1) + THREE.MathUtils.clamp(ix, 0, n);
    return p.getY(i);
  };
  return m;
}
export function cadirlar(adet, alan, { renk = '#f4f2ec', tohum = 4, sira = true, boyut = 7, yukseklik } = {}){
  const r = rastgele(tohum);
  const geo = new THREE.ConeGeometry(boyut * 0.72, boyut * 0.5, 4, 1); geo.rotateY(Math.PI / 4); geo.translate(0, boyut * 0.5, 0);
  const govde = new THREE.BoxGeometry(boyut, boyut * 0.5, boyut); govde.translate(0, boyut * 0.25, 0);
  const mat = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.85 });
  const tavan = new THREE.InstancedMesh(geo, mat, adet), dv = new THREE.InstancedMesh(govde, mat, adet);
  const M = new THREE.Matrix4(); let i = 0;
  const kenar = Math.ceil(Math.sqrt(adet));
  for(let a = 0; a < kenar && i < adet; a++) for(let b = 0; b < kenar && i < adet; b++, i++){
    const x = alan[0] + (sira ? a * (boyut + 2.5) : r() * alan[2]), z = alan[1] + (sira ? b * (boyut + 2.5) : r() * alan[3]);
    const y = yukseklik ? yukseklik(x, z) : 0;
    M.makeTranslation(x, y, z); tavan.setMatrixAt(i, M); dv.setMatrixAt(i, M);
  }
  tavan.castShadow = dv.castShadow = !MOBIL; tavan.receiveShadow = dv.receiveShadow = true;
  const g = new THREE.Group(); g.add(tavan, dv); return g;
}
