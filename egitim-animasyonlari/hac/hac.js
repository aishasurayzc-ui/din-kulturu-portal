/* =====================================================================
   7. Sınıf — HAC İBADETİ NASIL YAPILIR? (3B eğitim animasyonu)
   İçerik esası: portaldaki 7. sınıf 2. ünite (Hac ve Kurban) ve
   hac-deneyim kavram verisi: ihram, mîkat, telbiye, vakfe (Arafat farz,
   Müzdelife vacip), şeytan taşlama (sembolik), kurban, tıraş, tavaf
   (Hacerülesved hizasından, Kâbe solda, 7 şavt), sa'y (Safâ'dan Merve'ye,
   7 şavt; Hz. Hacer'in hatırası), hac-umre farkı, kardeşlik ve eşitlik.
===================================================================== */
import * as THREE from 'three';
import { Film, temelSahne, golgeliIsik, kameraYol, kameraUygula, MOBIL } from '../ortak/oynatici.js';
import { dogalYuru, bekle, dua as duaEt, sinemaYol, kameraTemizle } from '../ortak/hareket.js';   // 2. aşama: doğal hareket + sinematik kamera
import { modelYukle, Insan, TEN, SAC } from '../ortak/insan.js';
import { uygula, KN } from '../ortak/poz.js';
import { mermer, gurultuRenk, gokGecis } from '../ortak/dokular.js';
import { etiket3B, rastgele } from '../ortak/cevre.js';
import { Kalabalik, duaPoz, oturPoz, egilPoz, atisPoz, uzakKalabalikGeometrisi, uzakKalabalik,
         kabe, mescidiHaram, mekkeCevresi, dunyaKuresi, enlemBoylam, colArazi, cadirlar, KABE, HACERULESVED } from './hac-ortak.js';

const yum = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const KALABALIK_N = MOBIL ? 42 : 96;
const UZAK_N = MOBIL ? 500 : 1800;

/* ---------------------------------------------------------------- paylaşılan varlıklar (bir kez yüklenir) */
let _ortak = null, _kal = null;
function ortak(){
  if(_ortak) return _ortak;
  _ortak = (async () => {
    const kal = new Kalabalik(); await kal.yukle(KALABALIK_N);
    const [ayakta, dua, otur] = [await uzakKalabalikGeometrisi('ayakta'), await uzakKalabalikGeometrisi('dua'), await uzakKalabalikGeometrisi('otur')];
    const erkek = await modelYukle('../ortak/modeller/gercek/hac_erkek.glb');
    const kadin = await modelYukle('../ortak/modeller/gercek/hac_kadin.glb');
    const hacE = new Insan(erkek, { ten: TEN.bugday, sac: SAC.siyah, iris: '#3b2616', renkler: { izar: '#f4f2ec', rida: '#f7f5f0', sandal: '#4a3826' } });
    const hacK = new Insan(kadin, { ten: TEN.acik, iris: '#4a3320', renkler: { dress: '#ece6da', ortu: '#f7f5f1', shoes: '#3a3530' } });
    _kal = kal;
    return { kal, geo: { ayakta, dua, otur }, hacE, hacK };
  })();
  return _ortak;
}

/* ---------------------------------------------------------------- Harem sahnesi (giriş, tavaf, umre farkı, sonuç) */
let _harem = null;
function haremSahnesi(ctx){
  if(_harem) return _harem;
  _harem = (async () => {
    const O = await ortak();
    const sahne = temelSahne(ctx, { gok: '#9cc3e6', ortamGuc: 0.55 });
    sahne.background = gokGecis('#4f86c6', '#a9cdec', '#efe4cf');
    sahne.fog = new THREE.Fog('#d9dfe2', 400, 2600);
    const gunes = golgeliIsik('#fff1d8', 3.0, [60, 90, 40], 55, 4096); gunes.target.position.set(0, 0, 0); sahne.add(gunes, gunes.target);
    sahne.add(new THREE.HemisphereLight('#eaf2ff', '#b59a74', 0.7));
    sahne.add(kabe(), mescidiHaram(), mekkeCevresi());
    // uzak tavaf kalabalığı
    const uzak = uzakKalabalik(O.geo.ayakta, UZAK_N, 11); sahne.add(uzak);
    const r = rastgele(23), serit = [];
    for(let i = 0; i < uzak.userData.adet; i++){
      const yaricap = 10 + Math.floor(r() * 36) * 0.75 + r() * 0.2;
      serit.push({ yaricap, a0: r() * Math.PI * 2, hiz: (0.75 + r() * 0.35) / yaricap, olcek: 0.92 + r() * 0.14 });
    }
    // Kâbe merkezli halkalar: yakın kalabalık şeritleri
    const yakin = O.kal.ajanlar.map((a, i) => ({ yaricap: 9 + (i % 12) * 0.8 + r() * 0.15, a0: (i / O.kal.ajanlar.length) * Math.PI * 2 * 5 + r() * 0.3, hiz: (0.8 + r() * 0.3) }));
    return { sahne, uzak, serit, yakin, O };
  })();
  return _harem;
}
/** tavaf hareketi: Kâbe solda kalacak biçimde (yukarıdan bakınca saat yönünün tersine) */
function tavafKonum(s, t, carpan = 1){
  const a = s.a0 - (s.hiz / (s.yaricap || 1)) * t * carpan;
  return a;
}
function haremGuncelle(H, t, gercek, { carpan = 1, yakinAdet = KALABALIK_N, kahraman = null } = {}){
  const { uzak, serit, yakin, O } = H;
  uzak.userData.yerlestir(i => {
    const s = serit[i]; const a = s.a0 - s.hiz * t * carpan;
    // Kâbe gövdesi ve Hatîm içinde kimse olmasın
    const x = Math.cos(a) * s.yaricap, z = Math.sin(a) * s.yaricap;
    return [x, 0, z, Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI, s.olcek];
  });
  O.kal.bagla(H.sahne, yakinAdet);
  O.kal.ajanlar.forEach((k, i) => {
    if(i >= yakinAdet) return;
    const s = yakin[i]; const a = s.a0 - (s.hiz / s.yaricap) * t * carpan;
    const x = Math.cos(a) * s.yaricap, z = Math.sin(a) * s.yaricap;
    k.kok.position.set(x, 0, z);
    // yürüme yönü teğet: (sin a, 0, -cos a)
    k.kok.rotation.y = Math.atan2(Math.sin(a), -Math.cos(a));
    k.sifirla(); dogalYuru(k, (t * carpan * 0.95 * s.hiz) + k.faz, Math.min(1.2, 0.9 * carpan)); k.guncelle();
  });
}

/** tıraş: 0 = saç tam, 1 = kazınmış (saç kartları seyrelir, sonra gizlenir) */
function sacKisalt(k, u){
  k.kok.traverse(o => { if(o.isMesh && /^(mh_)?sac/.test(o.material.name)){ o.visible = u < 0.97; o.material.alphaTest = 0.35 + u * 0.6; } });
}

/* ---------------------------------------------------------------- sahne 1: giriş (uzaydan Mekke'ye) */
async function kurGiris(ctx){
  const H = await haremSahnesi(ctx);
  const uzay = new THREE.Scene(); uzay.background = new THREE.Color('#02040a');
  const dunya = dunyaKuresi(); uzay.add(dunya);
  const gunes = new THREE.DirectionalLight('#ffffff', 3.2); gunes.position.set(20, 8, 30); uzay.add(gunes); uzay.add(new THREE.AmbientLight('#334466', 0.6));
  const mekke = enlemBoylam(21.42, 39.83);
  const etiket = etiket3B('MEKKE', { gen: 1.6, yuk: 0.42, yazi: 150 }); etiket.scale.setScalar(0.5); uzay.add(etiket);
  const isaret = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd35a', toneMapped: false })); uzay.add(isaret);
  // küreyi döndür: Mekke kameraya dönsün
  const nes = { sahne: uzay };
  nes.guncelle = (t, gercek, bilgi) => {
    if(t < 9.5){
      nes.sahne = uzay;
      const u = yum(t / 9.5);
      dunya.rotation.y = -0.9 + u * 0.9 + gercek * 0.004;
      dunya.userData.bulut.rotation.y = gercek * 0.01;
      const m = mekke.clone().applyEuler(dunya.rotation);
      isaret.position.copy(m); etiket.position.copy(m.clone().multiplyScalar(1.06)).add(new THREE.Vector3(0, 0.35, 0));
      isaret.visible = etiket.visible = t > 4;
      const uzak = new THREE.Vector3(0, 6, 34), yakin = m.clone().normalize().multiplyScalar(8.4).add(new THREE.Vector3(0, 0.5, 0));
      const p = uzak.clone().lerp(yakin, u);
      kameraUygula(ctx.kamera, { p: p.toArray(), h: m.clone().multiplyScalar(u).toArray(), fov: 40 - u * 10 });
      bilgi.film.gecis(yum((t - 8.3) / 1.2));
    } else {
      nes.sahne = H.sahne;
      const tt = t - 9.5;
      haremGuncelle(H, t, gercek, { carpan: 1 });
      const yol = sinemaYol([
        { t: 0, p: [180, 420, 380], h: [0, 0, 0], fov: 42 },
        { t: 10, p: [70, 95, 120], h: [0, 6, 0], fov: 40 },
        { t: 22, p: [34, 22, 48], h: [0, 6, 0], fov: 40 },
        { t: 34, p: [-30, 14, 40], h: [0, 5, 0], fov: 40 }], tt);
      kameraUygula(ctx.kamera, yol);
      bilgi.film.gecis(1 - yum(tt / 1.4));
    }
  };
  nes.ortamSes = t => ({ ruzgar: t < 9.5 ? 0.05 : 0.1, ugultu: t < 9.5 ? 0 : 0.18 });
  return nes;
}

/* ---------------------------------------------------------------- sahne 2: ihram (mîkat) */
async function kurIhram(ctx){
  const O = await ortak();
  const sahne = temelSahne(ctx, { ortamGuc: 0.6 });
  sahne.background = gokGecis('#5b93d0', '#b5d4ef', '#efe3cc'); sahne.fog = new THREE.Fog('#e6dccb', 80, 420);
  const gunes = golgeliIsik('#fff0d4', 3.0, [20, 30, 14], 14); sahne.add(gunes, gunes.target);
  sahne.add(new THREE.HemisphereLight('#eef4ff', '#b8a07a', 0.6));
  const zemin = colArazi({ boyut: 600, tohum: 5 }); sahne.add(zemin);
  // mîkat mescidi: avlu, bina, kubbe, minare
  const avluT = mermer({ taban: '#efe9de', damar: '#bdb19c', olcek: 3, tohum: 71 }); avluT.repeat.set(8, 8);
  const avlu = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: avluT, roughness: 0.4 })); avlu.rotation.x = -Math.PI / 2; avlu.position.set(0, 0.05, -6); avlu.receiveShadow = true; sahne.add(avlu);
  const beyaz = new THREE.MeshStandardMaterial({ color: '#f2eee4', roughness: 0.7 });
  const bina = new THREE.Mesh(new THREE.BoxGeometry(30, 9, 14), beyaz); bina.position.set(0, 4.5, -22); bina.castShadow = bina.receiveShadow = true; sahne.add(bina);
  const kubbe = new THREE.Mesh(new THREE.SphereGeometry(5.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), beyaz); kubbe.position.set(0, 9, -22); sahne.add(kubbe);
  const minare = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 30, 10), beyaz); minare.position.set(17, 15, -20); minare.castShadow = true; sahne.add(minare);
  const kulah = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5, 10), beyaz); kulah.position.set(17, 32.5, -20); sahne.add(kulah);
  for(let i = -3; i <= 3; i++){ const k = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 0.3), new THREE.MeshStandardMaterial({ color: '#5a4a35', roughness: 0.8 })); k.position.set(i * 4, 2.1, -14.9); sahne.add(k); }
  // hurma ağaçları
  const govdeMat = new THREE.MeshStandardMaterial({ color: '#7a5f43', roughness: 1 }), yaprakMat = new THREE.MeshStandardMaterial({ color: '#4f7a3a', roughness: 0.9, side: THREE.DoubleSide });
  for(const [x, z] of [[-20, -4], [-24, 6], [22, 2], [26, -8], [-14, 14], [16, 16]]){
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const gv = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 8, 8), govdeMat); gv.position.y = 4; gv.castShadow = true; g.add(gv);
    for(let i = 0; i < 9; i++){ const y = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.2), yaprakMat); y.position.y = 8; y.rotation.set(-1.0, i / 9 * Math.PI * 2, 0); y.geometry.translate(0, 2.1, 0); y.castShadow = true; g.add(y); }
    sahne.add(g);
  }
  const { hacE, hacK, kal } = O;
  const r = rastgele(41);
  const yollar = kal.ajanlar.map((a, i) => ({ x0: -30 + r() * 60, z0: -12 + r() * 30, yon: r() < 0.5 ? 1 : -1, hiz: 0.6 + r() * 0.5, dur: r() < 0.35 }));
  return {
    sahne,
    ortamSes: () => ({ ruzgar: 0.18, ugultu: 0.08 }),
    guncelle(t, gercek, bilgi){
      if(hacE.kok.parent !== sahne){ sahne.add(hacE.kok, hacK.kok); sacKisalt(hacE, 0); }
      hacE.kok.position.set(0.0, 0.05, 2.0); hacE.kok.rotation.y = 0.25;
      hacK.kok.position.set(1.6, 0.05, 1.2); hacK.kok.rotation.y = -0.35;
      // niyet ve telbiye bölümünde: eller dua için açılır
      const b = bilgi.bolum, bt = bilgi.bolumT;
      const w = b === 1 ? yum((bt - 1) / 1.5) * (1 - yum((bt - 9) / 1.5)) : 0;
      hacE.sifirla(); duaEt(hacE, gercek, w); hacK.sifirla(); duaEt(hacK, gercek + 2.3, w);
      kal.bagla(sahne, Math.min(KALABALIK_N, 40));
      kal.ajanlar.forEach((k, i) => {
        if(i >= 40) return;
        const y = yollar[i];
        if(y.dur){ k.kok.position.set(y.x0, 0.05, y.z0 - 6); k.kok.rotation.y = Math.PI + (i % 5) * 0.4; k.sifirla(); bekle(k, gercek + i * 1.7, { basit: true }); k.guncelle(); return; }
        const x = ((y.x0 + y.yon * y.hiz * t + 30) % 60 + 60) % 60 - 30;
        k.kok.position.set(x, 0.05, y.z0 - 4); k.kok.rotation.y = y.yon > 0 ? Math.PI / 2 : -Math.PI / 2;
        k.sifirla(); dogalYuru(k, t * 0.9 * y.hiz + k.faz, 1); k.guncelle();
      });
      const H = hacE.kemikDunya('Head');
      const keys = [
        [{ t: 0, p: [8, 4, 16], h: [0, 1.4, 0], fov: 40 }, { t: 16, p: [3.6, 1.8, 6.5], h: [0.6, 1.3, 1.6], fov: 36 }],
        [{ t: 0, p: [1.6, 1.75, 4.6], h: [H.x + 0.4, H.y - 0.15, H.z], fov: 32 }, { t: 14, p: [-1.4, 1.7, 4.6], h: [H.x + 0.4, H.y - 0.2, H.z], fov: 32 }],
        [{ t: 0, p: [-3.5, 2.2, 7], h: [0.5, 1.2, 1.5], fov: 38 }, { t: 14, p: [-7, 3.5, 12], h: [0.5, 1.4, 0], fov: 40 }]][b] || [{ t: 0, p: [5, 2, 8], h: [0, 1.2, 0], fov: 38 }];
      kameraUygula(ctx.kamera, sinemaYol(keys, bt)); kameraTemizle(ctx.kamera, _kal?.ajanlar);
    }
  };
}

/* ---------------------------------------------------------------- sahne 3: Arafat */
async function kurArafat(ctx){
  const O = await ortak();
  const sahne = temelSahne(ctx, { ortamGuc: 0.5 });
  sahne.background = gokGecis('#6b9bd1', '#e9d6b2', '#f4d6a6'); sahne.fog = new THREE.Fog('#efd9b6', 120, 900);
  const gunes = golgeliIsik('#ffd9a0', 3.2, [-60, 40, 30], 40, 4096); sahne.add(gunes, gunes.target);
  sahne.add(new THREE.HemisphereLight('#ffe8c8', '#a88a62', 0.6));
  const tepe = [70, -110, 55, 55];
  const ar = colArazi({ boyut: 1000, tohum: 9, tepe, renkA: '#c7a476', renkB: '#9e7b53' }); sahne.add(ar);
  // Cebel-i Rahme üzerinde beyaz sütun
  const s = new THREE.Mesh(new THREE.BoxGeometry(1.6, 8, 1.6), new THREE.MeshStandardMaterial({ color: '#f5f3ee', roughness: 0.6 })); s.position.set(tepe[0], ar.userData.yukseklik(tepe[0], tepe[1]) + 4, tepe[1]); s.castShadow = true; sahne.add(s);
  sahne.add(cadirlar(MOBIL ? 140 : 360, [-160, -40, 0, 0], { tohum: 3, boyut: 8, yukseklik: ar.userData.yukseklik }));
  sahne.add(cadirlar(MOBIL ? 80 : 200, [40, 30, 0, 0], { tohum: 5, boyut: 8, yukseklik: ar.userData.yukseklik }));
  // serinletme direkleri
  const dm = new THREE.MeshStandardMaterial({ color: '#9aa3a8', metalness: 0.7, roughness: 0.4 });
  for(let i = 0; i < 16; i++){ const d = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 9, 8), dm); d.position.set(-30 + (i % 8) * 9, 4.5, -8 + Math.floor(i / 8) * 22); sahne.add(d); }
  const uzak = uzakKalabalik(O.geo.dua, UZAK_N, 17); sahne.add(uzak);
  const r = rastgele(29), yer = [];
  for(let i = 0; i < uzak.userData.adet; i++){ const x = -60 + r() * 120, z = -60 + r() * 50; yer.push([x, ar.userData.yukseklik(x, z), z, Math.PI * 0.85 + (r() - 0.5) * 0.6, 0.92 + r() * 0.14]); }
  uzak.userData.yerlestir(i => yer[i]);
  const yakin = O.kal.ajanlar.map((a, i) => { const x = -10 + (i % 12) * 1.6 + r() * 0.5, z = -2 + Math.floor(i / 12) * 1.7 + r() * 0.4; return [x, z, Math.PI * 0.85 + (r() - 0.5) * 0.5]; });
  return {
    sahne,
    ortamSes: () => ({ ruzgar: 0.25, ugultu: 0.12 }),
    guncelle(t, gercek, bilgi){
      O.kal.bagla(sahne);
      O.kal.ajanlar.forEach((k, i) => {
        const [x, z, ry] = yakin[i];
        k.kok.position.set(x, ar.userData.yukseklik(x, z), z); k.kok.rotation.y = ry;
        k.sifirla(); duaEt(k, gercek + i * 1.3, 1, { basit: true });
      });
      const keys = [
        [{ t: 0, p: [-120, 70, 120], h: [40, 10, -60], fov: 42 }, { t: 15, p: [-30, 18, 40], h: [30, 12, -80], fov: 40 }],
        [{ t: 0, p: [4, 2.2, 18], h: [0, 1.4, 4], fov: 38 }, { t: 14, p: [-6, 1.8, 14], h: [0, 1.5, 3], fov: 36 }],
        [{ t: 0, p: [-14, 6, 26], h: [40, 18, -100], fov: 40 }, { t: 14, p: [-24, 14, 40], h: [60, 24, -110], fov: 40 }]][bilgi.bolum] || [{ t: 0, p: [0, 5, 30], h: [0, 1, 0] }];
      kameraUygula(ctx.kamera, sinemaYol(keys, bilgi.bolumT)); kameraTemizle(ctx.kamera, _kal?.ajanlar);
    }
  };
}

/* ---------------------------------------------------------------- sahne 4: Müzdelife (gece) */
async function kurMuzdelife(ctx){
  const O = await ortak();
  const sahne = temelSahne(ctx, { gok: '#0b1530', ortamGuc: 0.18, sis: ['#0b1530', 60, 380] });
  const ay = new THREE.DirectionalLight('#9fb8ff', 1.1); ay.position.set(-30, 50, 20); ay.castShadow = !MOBIL; ay.shadow.mapSize.set(2048, 2048);
  Object.assign(ay.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); sahne.add(ay);
  sahne.add(new THREE.HemisphereLight('#334a7a', '#1d1810', 0.5));
  const ayk = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 16), new THREE.MeshBasicMaterial({ color: '#f4f1e0', toneMapped: false })); ayk.position.set(-160, 120, -260); sahne.add(ayk);
  const r = rastgele(8), yn = 900, yp = new Float32Array(yn * 3);
  for(let i = 0; i < yn; i++){ const a = r() * Math.PI * 2, e = r() * 1.2 + 0.15, d = 600; yp.set([Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d], i * 3); }
  const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.BufferAttribute(yp, 3)); sahne.add(new THREE.Points(yg, new THREE.PointsMaterial({ color: '#fff', size: 1.6, sizeAttenuation: false, fog: false })));
  const ar = colArazi({ boyut: 700, tohum: 13, renkA: '#8f7556', renkB: '#6d5739' }); sahne.add(ar);
  // sokak lambaları
  const direk = new THREE.MeshStandardMaterial({ color: '#555', metalness: 0.6, roughness: 0.5 }), isik = new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false });
  for(let i = 0; i < 10; i++){
    const x = -40 + i * 9, z = -10;
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 8, 8), direk); d.position.set(x, 4, z); sahne.add(d);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), isik); l.position.set(x, 8.2, z); sahne.add(l);
    if(i % 2 === 0){ const p = new THREE.PointLight('#ffcf8a', 30, 26, 1.6); p.position.set(x, 7.8, z); sahne.add(p); }
  }
  // seccade/hasırlar
  const hasir = new THREE.MeshStandardMaterial({ color: '#7d3b2b', roughness: 1 });
  const uzak = uzakKalabalik(O.geo.otur, UZAK_N, 31); sahne.add(uzak);
  const yer = []; for(let i = 0; i < uzak.userData.adet; i++){ const x = -70 + r() * 140, z = -50 + r() * 45; yer.push([x, ar.userData.yukseklik(x, z), z, r() * Math.PI * 2, 0.92 + r() * 0.14]); }
  uzak.userData.yerlestir(i => yer[i]);
  const yakin = O.kal.ajanlar.map((a, i) => { const x = -9 + (i % 10) * 1.9 + r() * 0.6, z = -1 + Math.floor(i / 10) * 2.1 + r() * 0.6; return { x, z, ry: r() * Math.PI * 2, tur: i % 4 === 0 ? 'egil' : 'otur' }; });
  yakin.forEach(y => { if(y.tur === 'otur'){ const h = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.6), hasir); h.rotation.x = -Math.PI / 2; h.rotation.z = y.ry; h.position.set(y.x, ar.userData.yukseklik(y.x, y.z) + 0.03, y.z); sahne.add(h); } });
  // taşçıklar
  const tasG = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.012), new THREE.MeshStandardMaterial({ color: '#8a8178', roughness: 0.9 }), 600);
  const M = new THREE.Matrix4(); for(let i = 0; i < 600; i++){ const x = -14 + r() * 28, z = -4 + r() * 22; M.makeTranslation(x, ar.userData.yukseklik(x, z) + 0.01, z); tasG.setMatrixAt(i, M); } sahne.add(tasG);
  return {
    sahne,
    ortamSes: () => ({ ruzgar: 0.12, ugultu: 0.05 }),
    guncelle(t, gercek, bilgi){
      O.kal.bagla(sahne);
      const gecisYurur = bilgi.bolum === 0 && bilgi.bolumT < 9;
      O.kal.ajanlar.forEach((k, i) => {
        const y = yakin[i];
        if(gecisYurur && i % 3 === 0){
          const x = -30 + ((i * 3.1 + t * 1.0) % 60);
          k.kok.position.set(x, ar.userData.yukseklik(x, 8), 8 + (i % 5)); k.kok.rotation.y = Math.PI / 2;
          k.sifirla(); dogalYuru(k, t * 0.9 + k.faz, 1); k.guncelle(); return;
        }
        k.kok.position.set(y.x, ar.userData.yukseklik(y.x, y.z), y.z); k.kok.rotation.y = y.ry;
        if(y.tur === 'egil') egilPoz(k, gercek); else oturPoz(k, gercek);
      });
      const keys = [
        [{ t: 0, p: [-40, 12, 40], h: [0, 1, 0], fov: 42 }, { t: 14, p: [-14, 5, 22], h: [0, 0.8, 6], fov: 40 }],
        [{ t: 0, p: [3, 1.6, 14], h: [0, 0.5, 6], fov: 36 }, { t: 14, p: [-5, 2.4, 16], h: [0, 0.4, 6], fov: 38 }]][bilgi.bolum] || [{ t: 0, p: [0, 3, 20], h: [0, 0, 0] }];
      kameraUygula(ctx.kamera, sinemaYol(keys, bilgi.bolumT)); kameraTemizle(ctx.kamera, _kal?.ajanlar);
    }
  };
}

/* ---------------------------------------------------------------- sahne 5: Mina ve cemreler */
async function kurMina(ctx){
  const O = await ortak();
  const sahne = temelSahne(ctx, { ortamGuc: 0.55 });
  sahne.background = gokGecis('#5b93d0', '#bcd8f0', '#efe5d1'); sahne.fog = new THREE.Fog('#e5dccb', 120, 800);
  const gunes = golgeliIsik('#fff1d6', 3.0, [40, 60, 30], 40, 4096); sahne.add(gunes, gunes.target);
  sahne.add(new THREE.HemisphereLight('#eef4ff', '#b9a47e', 0.6));
  const ar = colArazi({ boyut: 900, tohum: 17 }); sahne.add(ar);
  sahne.add(cadirlar(MOBIL ? 160 : 420, [60, -160, 0, 0], { tohum: 9, boyut: 7 }));
  sahne.add(cadirlar(MOBIL ? 100 : 260, [-220, -160, 0, 0], { tohum: 10, boyut: 7 }));
  // Cemerât yapısı: çok katlı köprü + uzun cemre duvarı ve havuz
  const beton = new THREE.MeshStandardMaterial({ color: '#e7e2d8', roughness: 0.7 });
  const kat = new THREE.Mesh(new THREE.BoxGeometry(80, 1.2, 34), beton); kat.position.set(0, 12, -6); kat.castShadow = kat.receiveShadow = true; sahne.add(kat);
  for(let i = -3; i <= 3; i++) for(const z of [-20, 8]){ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 12, 12), beton); c.position.set(i * 12, 6, z); c.castShadow = true; sahne.add(c); }
  const havuz = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.2, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#d8d0c2', roughness: 0.6, side: THREE.DoubleSide })); havuz.scale.set(16, 1, 4.2); havuz.position.set(0, 0.6, -6); sahne.add(havuz);
  const havuzTaban = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: '#9c9487', roughness: 1 })); havuzTaban.rotation.x = -Math.PI / 2; havuzTaban.scale.set(16, 4.2, 1); havuzTaban.position.set(0, 0.05, -6); sahne.add(havuzTaban);
  const duvar = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 24, 8, 16), new THREE.MeshStandardMaterial({ map: mermer({ taban: '#cfc8bb', damar: '#8f877a', olcek: 3, tohum: 91 }), roughness: 0.5 }));
  duvar.rotation.z = Math.PI / 2; duvar.scale.set(1, 1, 1); duvar.position.set(0, 4, -6);
  const cemreMat = new THREE.MeshStandardMaterial({ map: gurultuRenk({ a: '#b9b2a5', b: '#9d968a', olcek: 12, tohum: 33 }), roughness: 0.85 });
  const duvarG = new THREE.Group(); const dv = new THREE.Mesh(new THREE.BoxGeometry(26, 8, 1.6), cemreMat); dv.position.set(0, 4, -6); dv.castShadow = true; duvarG.add(dv);
  for(const x of [-13, 13]){ const u = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 8, 16), cemreMat); u.position.set(x, 4, -6); duvarG.add(u); }
  sahne.add(duvarG);
  const plaka = etiket3B('CEMRE-İ AKABE', { gen: 3.2, yuk: 0.6, yazi: 120 }); plaka.position.set(0, 10, -6); sahne.add(plaka);
  // taşlar (uçuş yayları)
  const tas = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.02), new THREE.MeshStandardMaterial({ color: '#7f776c', roughness: 0.9 }), KALABALIK_N);
  tas.frustumCulled = false; sahne.add(tas);
  const r = rastgele(55);
  const yakin = O.kal.ajanlar.map((a, i) => { const a0 = (i / O.kal.ajanlar.length) * Math.PI * 2; return { a0, sira: i % 3 }; });
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), H = new THREE.Vector3();
  return {
    sahne,
    ortamSes: () => ({ ruzgar: 0.1, ugultu: 0.25 }),
    guncelle(t, gercek, bilgi){
      O.kal.bagla(sahne);
      O.kal.ajanlar.forEach((k, i) => {
        const y = yakin[i];
        if(bilgi.bolum === 0){   // Mina çadırlarından cemreye düzenli yürüyüş
          const s = (i % 8) - 4, ileri = ((i * 2.3 + t * 1.1) % 60);
          k.kok.position.set(s * 1.0, 0, 50 - ileri); k.kok.rotation.y = Math.PI;
          k.sifirla(); dogalYuru(k, t * 0.95 + k.faz, 1); k.guncelle();
          M.makeScale(0, 0, 0); tas.setMatrixAt(i, M); return;
        }
        // havuz kenarında; yüz cemreye dönük
        const a = y.a0, ex = Math.cos(a) * (16 + 1.2 + y.sira * 0.9), ez = Math.sin(a) * (4.2 + 1.2 + y.sira * 0.9);
        k.kok.position.set(ex, 0, -6 + ez); k.kok.rotation.y = Math.atan2(-ex, -ez);
        const u = atisPoz(k, gercek);
        // taş uçuşu
        if(u > 0.5 && u < 0.85 && y.sira === 0){
          k.kemik.HandR.getWorldPosition(H);
          const f = (u - 0.5) / 0.35;
          P.set(H.x * (1 - f) + 0, H.y + f * 2.5 - f * f * 3.2, H.z * (1 - f) + (-6) * f);
          M.makeTranslation(P.x, P.y, P.z);
        } else M.makeScale(0, 0, 0);
        tas.setMatrixAt(i, M);
      });
      tas.instanceMatrix.needsUpdate = true;
      const keys = [
        [{ t: 0, p: [60, 40, 120], h: [0, 2, 0], fov: 42 }, { t: 14, p: [10, 4, 38], h: [0, 2, 10], fov: 40 }],
        [{ t: 0, p: [10, 3.5, 12], h: [0, 3, -6], fov: 40 }, { t: 15, p: [-12, 4.5, 9], h: [0, 3, -6], fov: 40 }],
        [{ t: 0, p: [0, 16, 22], h: [0, 3, -6], fov: 42 }, { t: 14, p: [18, 9, 14], h: [0, 3, -6], fov: 42 }]][bilgi.bolum] || [{ t: 0, p: [0, 5, 20], h: [0, 2, -6] }];
      kameraUygula(ctx.kamera, sinemaYol(keys, bilgi.bolumT)); kameraTemizle(ctx.kamera, _kal?.ajanlar);
    }
  };
}

/* ---------------------------------------------------------------- sahne 6: kurban ve tıraş */
async function kurKurban(ctx){
  const O = await ortak();
  const sahne = temelSahne(ctx, { ortamGuc: 0.6 });
  sahne.background = gokGecis('#5b93d0', '#c4ddf1', '#f1e8d6'); sahne.fog = new THREE.Fog('#e9e1d0', 60, 500);
  const gunes = golgeliIsik('#fff1d6', 2.8, [12, 18, 10], 10); sahne.add(gunes, gunes.target);
  sahne.add(new THREE.HemisphereLight('#eef4ff', '#b9a47e', 0.65));
  const ar = colArazi({ boyut: 500, tohum: 21 }); sahne.add(ar);
  sahne.add(cadirlar(MOBIL ? 80 : 200, [-60, -90, 0, 0], { tohum: 12, boyut: 7 }));
  // paylaşım masası ve et paketleri (kesim görüntüsü yok)
  const masa = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.0), new THREE.MeshStandardMaterial({ color: '#8b6a4a', roughness: 0.7 })); masa.position.set(-3, 0.85, -1); masa.castShadow = true; sahne.add(masa);
  for(const x of [-1.4, 1.4]) for(const z of [-0.4, 0.4]){ const a = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), masa.material); a.position.set(-3 + x, 0.42, -1 + z); sahne.add(a); }
  const paketMat = new THREE.MeshStandardMaterial({ color: '#e8dcc4', roughness: 0.85 });
  const paketler = [];
  for(let i = 0; i < 12; i++){ const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.22), paketMat); p.position.set(-4.3 + (i % 6) * 0.5, 0.98, -1.25 + Math.floor(i / 6) * 0.42); p.castShadow = true; sahne.add(p); paketler.push(p); }
  const tasinan = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.22), paketMat); sahne.add(tasinan);
  // makas (tıraş)
  const makas = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#cfd3d8', metalness: 1, roughness: 0.25 });
  for(const s of [1, -1]){ const b = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.09), metal); b.position.z = 0.045; b.rotation.y = s * 0.12; makas.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 12), new THREE.MeshStandardMaterial({ color: '#222' })); h.position.set(s * 0.016, 0, -0.02); h.rotation.x = Math.PI / 2; makas.add(h); }
  sahne.add(makas);
  const { hacE, kal } = O;
  return {
    sahne,
    ortamSes: () => ({ ruzgar: 0.12, ugultu: 0.12 }),
    guncelle(t, gercek, bilgi){
      if(hacE.kok.parent !== sahne) sahne.add(hacE.kok);
      kal.bagla(sahne, 14);
      const b = bilgi.bolum, bt = bilgi.bolumT;
      // paylaşım: iki kişi paket alıp verir
      kal.ajanlar.forEach((k, i) => {
        if(i >= 14) return;
        if(i < 2){
          k.kok.position.set(-3 + (i ? 0 : 0), 0, i ? 0.1 : -2.1); k.kok.rotation.y = i ? Math.PI : 0;
          k.sifirla(); k.rahat();
          const u = ((gercek * 0.35) % 1);
          for(const yan of ['L', 'R']){ k.dondur('UpperArm' + yan, -45, 0, (yan === 'L' ? -1 : 1) * 10); k.dondur('ForeArm' + yan, -35, 0, 0); k.parmak(yan, 0.35); }
          k.guncelle(); return;
        }
        const x = -12 + (i % 7) * 3.5, z = 4 + Math.floor(i / 7) * 4;
        k.kok.position.set(x + Math.sin(t * 0.2 + i) * 0.2, 0, z); k.kok.rotation.y = Math.PI + (i % 3) * 0.3;
        k.sifirla(); bekle(k, gercek + i * 1.7, { basit: true }); k.guncelle();
      });
      const el = new THREE.Vector3(); kal.ajanlar[0].kemik.HandR.getWorldPosition(el);
      tasinan.position.set(-3, el.y + 0.02, -1.05 + Math.sin(gercek * 0.9) * 0.45);
      // kahraman: tıraş bölümü
      hacE.kok.position.set(2.5, 0, 0.5); hacE.kok.rotation.y = -0.6;
      hacE.sifirla(); bekle(hacE, gercek, { bakis: 0.2 }); hacE.bas(10, 0, 0); hacE.guncelle();
      const kisalt = b === 2 ? yum((bt - 3) / 7) : b > 2 ? 1 : 0;
      sacKisalt(hacE, kisalt);
      makas.visible = b === 2 && bt > 2 && bt < 11;
      if(makas.visible){
        const hb = hacE.kemikDunya('Head');
        makas.position.set(hb.x + Math.sin(gercek * 1.5) * 0.08, hb.y + 0.17, hb.z - 0.02 + Math.cos(gercek * 1.5) * 0.05);
        makas.rotation.set(0.4, gercek * 0.5, Math.sin(gercek * 12) * 0.1);
      }
      const H = hacE.kemikDunya('Head');
      const keys = [
        [{ t: 0, p: [-8, 4, 10], h: [-3, 1, -1], fov: 40 }, { t: 14, p: [-1, 2.2, 4.5], h: [-3, 1.0, -1], fov: 36 }],
        [{ t: 0, p: [-1.2, 1.6, 2.5], h: [-3, 1.0, -1], fov: 32 }, { t: 14, p: [-5.2, 1.7, 2.6], h: [-3, 1.0, -1], fov: 32 }],
        [{ t: 0, p: [H.x + 1.2, H.y + 0.2, H.z + 1.6], h: [H.x, H.y + 0.05, H.z], fov: 30 }, { t: 14, p: [H.x - 0.6, H.y + 0.35, H.z + 1.4], h: [H.x, H.y + 0.08, H.z], fov: 28 }]][b] || [{ t: 0, p: [0, 3, 8], h: [0, 1, 0] }];
      kameraUygula(ctx.kamera, sinemaYol(keys, bt)); kameraTemizle(ctx.kamera, _kal?.ajanlar);
    }
  };
}

/* ---------------------------------------------------------------- sahne 7: tavaf */
async function kurTavaf(ctx){
  const H = await haremSahnesi(ctx);
  const { hacE } = H.O;
  const kahramanYaricap = 8.2, kahramanHiz = 0.95;
  return {
    sahne: H.sahne,
    ortamSes: () => ({ ugultu: 0.3, ruzgar: 0.06 }),
    guncelle(t, gercek, bilgi){
      const b = bilgi.bolum, bt = bilgi.bolumT;
      // 2. bölümde (yedi şavt) zaman hızlandırılır; şavt sayacı
      const carpan = b === 1 ? 8 : 1;
      const tt = b === 1 ? bilgi.bolumT * 8 + 200 : t;
      haremGuncelle(H, tt, gercek, { carpan: 1 });
      if(hacE.kok.parent !== H.sahne) H.sahne.add(hacE.kok);
      // kahraman: Hacerülesved hizasından başlar
      const a0 = Math.atan2(HACERULESVED.z, HACERULESVED.x);
      const ak = b === 0 ? a0 - (kahramanHiz / kahramanYaricap) * Math.max(0, bt - 4) : b === 1 ? a0 - (Math.PI * 2) * Math.min(7, bt / 2.0) : a0 - 0.5;
      const kx = Math.cos(ak) * kahramanYaricap, kz = Math.sin(ak) * kahramanYaricap;
      hacE.kok.position.set(kx, 0, kz); hacE.kok.rotation.y = Math.atan2(Math.sin(ak), -Math.cos(ak));
      hacE.sifirla();
      if(b === 0 && bt < 4){ // başlangıçta Hacerülesved'e doğru el ile işaret (istilâm)
        hacE.kok.rotation.y = Math.atan2(-kx, -kz);
        hacE.rahat(); const w = yum((bt - 1) / 1) * (1 - yum((bt - 3) / 0.8));
        hacE.dondur('UpperArmR', -80 * w, 0, 30 * (1 - w)); hacE.dondur('ForeArmR', -10 * w, 0, 0); hacE.dondur('HandR', 0, -60 * w, 0); hacE.parmak('R', 0.05);
        hacE.guncelle();
      } else { dogalYuru(hacE, gercek * 0.95, 1); hacE.guncelle(); }
      if(b === 1){
        const s = Math.min(7, Math.floor(bt / 2.0) + 1);
        bilgi.film.sayac(`<b>${s}. şavt</b><small>${s < 7 ? 'Hacerülesved hizasından yeniden geçince bir şavt tamamlanır' : 'Yedi şavt = bir tavaf'}</small>`);
      }
      const hp = hacE.kemikDunya('Head');
      const yon = new THREE.Vector3(Math.sin(ak), 0, -Math.cos(ak));
      const keys = [
        [{ t: 0, p: [HACERULESVED.x - 14, 4, HACERULESVED.z + 14], h: [HACERULESVED.x, 2, HACERULESVED.z], fov: 38 }, { t: 5, p: [kx - yon.x * 4 + 2, 2.0, kz - yon.z * 4 + 2], h: [hp.x, 1.5, hp.z], fov: 40 }, { t: 14, p: [kx - yon.x * 3.5 - kx * 0.25, 1.9, kz - yon.z * 3.5 - kz * 0.25], h: [hp.x + yon.x * 3, 1.6, hp.z + yon.z * 3], fov: 44 }],
        [{ t: 0, p: [0, 95, 40], h: [0, 0, 0], fov: 42 }, { t: 16, p: [40, 70, -35], h: [0, 0, 0], fov: 42 }],
        [{ t: 0, p: [-22, 2.2, 26], h: [0, 7, 0], fov: 42 }, { t: 14, p: [26, 1.9, 22], h: [0, 7, 0], fov: 42 }]][b];
      kameraUygula(ctx.kamera, sinemaYol(keys, bt)); kameraTemizle(ctx.kamera, _kal?.ajanlar);
    }
  };
}

/* ---------------------------------------------------------------- sahne 8: sa'y */
async function kurSay(ctx){
  const O = await ortak();
  const sahne = temelSahne(ctx, { gok: '#e8e2d6', ortamGuc: 0.75 });
  const L = 46;   // Safâ–Merve arası (sahnede kısaltılmış)
  const zeminT = mermer({ taban: '#f4f2ed', damar: '#c4bdb0', olcek: 4, tohum: 101 }); zeminT.repeat.set(12, 3);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(L * 2 + 30, 26), new THREE.MeshStandardMaterial({ map: zeminT, roughness: 0.18 })); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sahne.add(zemin);
  const tas = new THREE.MeshStandardMaterial({ map: mermer({ taban: '#ebe5d8', damar: '#a99d86', olcek: 2, tohum: 103 }), roughness: 0.4 });
  const tavan = new THREE.Mesh(new THREE.PlaneGeometry(L * 2 + 30, 26), new THREE.MeshStandardMaterial({ color: '#efe9dd', roughness: 0.7 })); tavan.rotation.x = Math.PI / 2; tavan.position.y = 9; sahne.add(tavan);
  for(const z of [-13, 13]){ const d = new THREE.Mesh(new THREE.PlaneGeometry(L * 2 + 30, 9), tas); d.position.set(0, 4.5, z); d.rotation.y = z > 0 ? Math.PI : 0; sahne.add(d); }
  // sütunlar ve orta ayırıcı
  const su = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 9, 0.8), tas, 48); const M = new THREE.Matrix4(); let i = 0;
  for(let x = -L - 10; x <= L + 10 && i < 48; x += 5){ for(const z of [-6, 6]){ if(i < 48){ M.makeTranslation(x, 4.5, z); su.setMatrixAt(i++, M); } } }
  su.count = i; su.castShadow = true; sahne.add(su);
  const ayirici = new THREE.Mesh(new THREE.BoxGeometry(L * 2, 0.9, 0.4), tas); ayirici.position.set(0, 0.45, 0); sahne.add(ayirici);
  // tavan ışıkları ve yeşil ışıklı bölüm (erkeklerin hızlı yürüdüğü yer)
  const lamba = new THREE.MeshBasicMaterial({ color: '#fff4dc', toneMapped: false }), yesil = new THREE.MeshBasicMaterial({ color: '#4dff9a', toneMapped: false });
  for(let x = -L; x <= L; x += 4){ const yz = Math.abs(x) < 6; const l = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.4), yz ? yesil : lamba); l.position.set(x, 8.9, -3); sahne.add(l); const l2 = l.clone(); l2.position.z = 3; sahne.add(l2); }
  const yesilIsik = new THREE.PointLight('#5dff9e', 20, 18, 1.5); yesilIsik.position.set(0, 7, 0); sahne.add(yesilIsik);
  sahne.add(new THREE.HemisphereLight('#fff8ea', '#9d917c', 1.0));
  const ana = golgeliIsik('#fff3dc', 1.6, [10, 30, 6], 30); sahne.add(ana, ana.target);
  // Safâ ve Merve tepeleri (kaya)
  const kaya = new THREE.MeshStandardMaterial({ map: gurultuRenk({ a: '#8d7b66', b: '#5f5143', olcek: 6, tohum: 4 }), roughness: 0.95, flatShading: true });
  const tepeler = {};
  for(const [ad, x] of [['SAFÂ', -L - 4], ['MERVE', L + 4]]){
    const g = new THREE.IcosahedronGeometry(5, 3); const p = g.attributes.position;
    for(let k = 0; k < p.count; k++){ const v = new THREE.Vector3().fromBufferAttribute(p, k); const n = 1 + Math.sin(v.x * 2.1) * 0.12 + Math.cos(v.z * 1.7 + v.y) * 0.1; v.multiplyScalar(n); v.y = Math.max(0, v.y) * 0.55; p.setXYZ(k, v.x, v.y, v.z); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, kaya); m.position.set(x, 0, 0); m.castShadow = m.receiveShadow = true; sahne.add(m);
    const lv = etiket3B(ad, { gen: 2.4, yuk: 0.6, yazi: 160 }); lv.position.set(x, 5.6, 0); sahne.add(lv);
    tepeler[ad] = x;
  }
  const r = rastgele(66);
  const yakin = O.kal.ajanlar.map((a, i) => ({ seritZ: (i % 2 ? 1 : -1) * (1.5 + (i % 5) * 0.95), x0: r() * L * 2 - L, hiz: 0.9 + r() * 0.35 }));
  const { hacE } = O;
  const kosu = x => Math.abs(x) < 6;
  // yeşil ışıklı bölümde (|x| < 6) erkekler 1,45 kat hızlı ilerler: yol-zaman eşlemesi
  const ZON = 6, KH = 1.45, G = 2 * L - 2 * ZON + 2 * ZON / KH;
  const sayX = s => { s = ((s % G) + G) % G; const a = L - ZON; if(s < a) return -L + s; s -= a; if(s < 2 * ZON / KH) return -ZON + s * KH; return ZON + (s - 2 * ZON / KH); };
  return {
    sahne,
    ortamSes: () => ({ ugultu: 0.28 }),
    guncelle(t, gercek, bilgi){
      O.kal.bagla(sahne);
      O.kal.ajanlar.forEach((k, i) => {
        const y = yakin[i], yon = y.seritZ < 0 ? 1 : -1;   // gidiş ve dönüş şeritleri
        let x, yol;
        if(k.kadin){ yol = y.x0 + L + y.hiz * t; x = ((yol % (2 * L)) + 2 * L) % (2 * L) - L; }
        else { const s = y.x0 + L + y.hiz * t, u = sayX(s); yol = Math.floor(s / G) * 2 * L + u + L; x = u; }
        if(yon < 0) x = -x;
        const kos = kosu(x) && !k.kadin;
        k.kok.position.set(x, 0, y.seritZ); k.kok.rotation.y = yon > 0 ? Math.PI / 2 : -Math.PI / 2;
        k.sifirla(); dogalYuru(k, yol / 1.1 + k.faz, 1, kos); k.guncelle();
      });
      if(hacE.kok.parent !== sahne) sahne.add(hacE.kok);
      const b = bilgi.bolum, bt = bilgi.bolumT;
      // kahraman Safâ'dan Merve'ye (1. şavt) yürür; 2. bölümde şavtlar sayılır (hızlandırılmış)
      let hx, yon;
      if(b === 1){
        const s = Math.min(7, bt / 2.2), tur = Math.floor(s), f = s - tur;
        yon = tur % 2 === 0 ? 1 : -1;
        hx = yon > 0 ? -L + f * 2 * L : L - f * 2 * L;
        bilgi.film.sayac(`<b>${Math.min(7, tur + 1)}. şavt</b><small>${yon > 0 ? 'Safâ → Merve' : 'Merve → Safâ'}${tur + 1 >= 7 ? ' · Sa\'y Merve\'de biter' : ''}</small>`);
      } else { yon = 1; hx = -L + 2 + Math.max(0, bt - 1) * 1.1; }
      hacE.kok.position.set(hx, 0, -2.2); hacE.kok.rotation.y = yon > 0 ? Math.PI / 2 : -Math.PI / 2;
      hacE.sifirla(); dogalYuru(hacE, gercek * (kosu(hx) ? 1.45 : 0.95), 1, kosu(hx)); hacE.guncelle();
      const keys = [
        [{ t: 0, p: [-L - 4, 6, 12], h: [-L - 4, 1.5, 0], fov: 40 }, { t: 14, p: [-L + 12, 2.8, 0.3], h: [-L + 2, 1.2, -1.4], fov: 40 }],
        [{ t: 0, p: [0, 7.5, 11], h: [0, 1, 0], fov: 50 }, { t: 16, p: [0, 7.5, 11], h: [0, 1, 0], fov: 50 }],
        [{ t: 0, p: [-7, 2.7, 0.3], h: [3, 1.4, -2.2], fov: 40 }, { t: 14, p: [9, 2.9, 0.3], h: [-3, 1.4, -2.2], fov: 40 }]][b];
      kameraUygula(ctx.kamera, sinemaYol(keys, bt)); kameraTemizle(ctx.kamera, _kal?.ajanlar);
    }
  };
}

/* ---------------------------------------------------------------- sahne 9-10: hac/umre farkı ve sonuç */
async function kurFark(ctx){
  const H = await haremSahnesi(ctx);
  return {
    sahne: H.sahne, ortamSes: () => ({ ugultu: 0.2 }),
    guncelle(t, gercek, bilgi){
      haremGuncelle(H, t + 600, gercek);
      const a = t * 0.025;
      kameraUygula(ctx.kamera, { p: [Math.cos(a) * 70, 48, Math.sin(a) * 70], h: [0, 4, 0], fov: 40 });
    }
  };
}
async function kurSonuc(ctx){
  const H = await haremSahnesi(ctx);
  return {
    sahne: H.sahne, ortamSes: () => ({ ugultu: 0.22, ruzgar: 0.1 }),
    guncelle(t, gercek, bilgi){
      haremGuncelle(H, t + 900, gercek);
      const tt = t;
      const keys = [{ t: 0, p: [10.5, 1.7, 9.5], h: [7, 1.6, 4], fov: 40 }, { t: 10, p: [16, 3, 18], h: [0, 5, 0], fov: 40 }, { t: 22, p: [45, 30, 60], h: [0, 6, 0], fov: 40 }, { t: 34, p: [120, 150, 220], h: [0, 0, 0], fov: 42 }];
      kameraUygula(ctx.kamera, sinemaYol(keys, tt)); kameraTemizle(ctx.kamera, _kal?.ajanlar);
      bilgi.film.gecis(yum((tt - 33) / 3) * 0.0);
    }
  };
}

/* ---------------------------------------------------------------- film: sahneler ve anlatım */
const F = 'FARZ', V = 'VACİP';
const SAHNELER = [
  { id: 'giris', ad: 'Hac ibadetine giriş', kur: kurGiris, bolumler: [
    { ad: 'Uzaydan Dünya\'ya', sure: 9.5, metin: 'Dünyanın dört bir yanından milyonlarca Müslüman, her yıl aynı günlerde aynı yere yönelir.' },
    { ad: 'Mekke ve Mescid-i Haram', sure: 12, metin: 'Bu yer, Mekke şehrindeki Mescid-i Haram\'dır. Ortasında, Allah\'a ibadet için kurulan ilk mabet olan Kâbe bulunur.' },
    { ad: 'Haccın anlamı ve önemi', sure: 22, rozet: F, metin: 'Hac; gücü yeten, ergenlik çağına gelmiş ve akıl sağlığı yerinde olan her Müslümanın ömründe bir kez yapması farz olan bir ibadettir. Zilhicce ayının belirli günlerinde, belirli yerlerde yapılır. Kur\'an-ı Kerim\'de "Yolculuğuna gücü yetenlerin haccetmesi, Allah\'ın insanlar üzerinde bir hakkıdır." buyrulur.' }] },
  { id: 'ihram', ad: 'İhram', kur: kurIhram, bolumler: [
    { ad: 'İhram kıyafeti', sure: 16, rozet: F, panel: '<h4>İhram kıyafeti</h4><ul><li><b>Erkekler:</b> dikişsiz, iki parça beyaz örtü giyer. Biri bele sarılır, diğeri omuzlara alınır.</li><li><b>Kadınlar:</b> sade ve tesettüre uygun kendi kıyafetlerini giyer; yüzleri ve elleri açıktır.</li></ul>',
      metin: 'Hacı adayları Mekke\'ye varmadan önce mîkat denilen sınır yerlerinde ihrama girer. Erkekler dikişsiz iki parça beyaz örtüye bürünür. Kadınlar ise sade ve tesettüre uygun kendi kıyafetlerini giyer.' },
    { ad: 'Niyet ve telbiye', sure: 14, metin: 'Hacı adayı hacca niyet eder ve telbiye okur: "Lebbeyk Allâhümme lebbeyk." Yani "Buyur Allah\'ım, buyur! Davetine uydum, geldim."' },
    { ad: 'İhramın anlamı', sure: 15, panel: '<h4>İhramlı kişi…</h4><ul><li>Koku sürmez.</li><li>Saçını ve tırnağını kesmez.</li><li>Kimseyle kavga etmez, kimseyi incitmez.</li><li>Avlanmaz, bitkilere zarar vermez.</li></ul>',
      metin: 'İhram, bazı davranışları kişinin kendisine yasaklamasıdır. İhramlı kişi koku sürmez, saçını ve tırnağını kesmez, kimseyle kavga etmez. Herkesin aynı sade kıyafeti giymesi, Allah katında insanların eşit olduğunu hatırlatır.' }] },
  { id: 'arafat', ad: 'Arafat vakfesi', kur: kurArafat, bolumler: [
    { ad: 'Arafat', sure: 15, rozet: F, metin: 'Hacılar arefe günü, yani Zilhicce ayının dokuzuncu günü, Arafat\'a gelir. Arafat, Mekke\'nin dışında geniş bir ovadır.' },
    { ad: 'Dua ve vakfe', sure: 14, rozet: F, metin: 'Vakfe, belirli bir yerde belirli bir zamanda durup Allah\'ı anarak beklemektir. Hacılar ellerini açarak dua eder, bağışlanma diler.' },
    { ad: 'Arafat vakfesinin önemi', sure: 14, rozet: F, metin: 'Arafat vakfesi haccın en önemli farzıdır. Peygamberimiz "Hac Arafat\'tır." buyurmuştur. Arafat\'ta vakfe yapmayan kişinin haccı olmaz.' }] },
  { id: 'muzdelife', ad: 'Müzdelife', kur: kurMuzdelife, bolumler: [
    { ad: 'Müzdelife\'ye geçiş', sure: 14, metin: 'Güneş batınca hacılar Arafat\'tan ayrılarak Müzdelife\'ye geçer. Müzdelife, Arafat ile Mina arasındaki yerdir.' },
    { ad: 'Gece, vakfe ve taş toplama', sure: 15, rozet: V, metin: 'Hacılar bayram gecesini burada geçirir, dinlenir ve dua eder. Bayram sabahı Müzdelife\'de vakfe yapılır; bu vakfe vaciptir. Şeytan taşlamak için küçük taşlar da burada toplanır.' }] },
  { id: 'mina', ad: 'Mina ve şeytan taşlama', kur: kurMina, bolumler: [
    { ad: 'Mina', sure: 14, metin: 'Bayramın ilk günü hacılar Mina\'ya gelir. Mina, binlerce çadırın kurulduğu ve bayram günlerinin geçirildiği yerdir.' },
    { ad: 'Cemrelere taş atma', sure: 15, rozet: V, metin: 'Bayramın ilk günü yalnızca Akabe cemresine yedi taş atılır. Sonraki günlerde üç cemreye yedişer taş atılır. Hacılar sırayla, düzen içinde ve birbirini incitmeden taşlarını atar.' },
    { ad: 'Taşlamanın sembolik anlamı', sure: 14, metin: 'Şeytan taşlama sembolik bir ibadettir. Hz. İbrahim\'in şeytanın vesveselerine karşı direnişini hatırlatır. Kötülüğe ve nefsin yanlış isteklerine karşı kararlı olmayı simgeler.' }] },
  { id: 'kurban', ad: 'Kurban ve tıraş', kur: kurKurban, bolumler: [
    { ad: 'Kurban ibadeti', sure: 14, metin: 'Taşlamadan sonra hacılar kurbanlarını keser. Kurban, Allah\'a yakınlaşmak amacıyla, şartlarını taşıyan hayvanı ibadet niyetiyle kesmektir.' },
    { ad: 'Paylaşma ve yardımlaşma', sure: 14, metin: 'Kurbanın eti ihtiyaç sahipleriyle, komşularla ve misafirlerle paylaşılır. Kurban; paylaşmayı, yardımlaşmayı ve Allah\'a yakınlaşmayı öğretir.' },
    { ad: 'Tıraş olma', sure: 14, rozet: V, metin: 'Ardından erkekler saçlarını kazıtır ya da kısaltır, kadınlar ise saçlarının ucundan biraz keser. Buna tıraş denir. Tıraşla ihramdan çıkılır.' }] },
  { id: 'tavaf', ad: 'Tavaf', kur: kurTavaf, bolumler: [
    { ad: 'Hacerülesved hizasından başlangıç', sure: 14, rozet: F, metin: 'Hacılar Mekke\'ye dönerek Kâbe\'yi tavaf eder. Tavaf, Hacerülesved hizasından başlayarak, Kâbe sol tarafta kalacak şekilde Kâbe\'nin etrafında dönmektir.' },
    { ad: 'Yedi şavt', sure: 16, rozet: F, metin: 'Kâbe\'nin etrafında bir kez dönmeye şavt denir. Yedi şavt bir tavaf eder. Bayram günlerinde yapılan bu ziyaret tavafı haccın farzıdır. Görüntü bu bölümde hızlandırılmıştır.' },
    { ad: 'Tavafın anlamı', sure: 14, metin: 'Farklı ülkelerden, farklı renklerden insanlar aynı merkezin etrafında, aynı yöne doğru birlikte döner. Tavaf, bütün Müslümanların aynı kıbleye yöneldiğini hatırlatır.' }] },
  { id: 'say', ad: 'Sa\'y', kur: kurSay, bolumler: [
    { ad: 'Safâ ve Merve tepeleri', sure: 14, rozet: V, metin: 'Sa\'y, Safâ ile Merve tepeleri arasında, Safâ\'dan başlayıp Merve\'de bitirerek yedi kez gidip gelmektir.' },
    { ad: 'Yedi şavt', sure: 16, rozet: V, metin: 'Safâ\'dan Merve\'ye gidiş bir şavt, Merve\'den Safâ\'ya dönüş bir şavt sayılır. Yeşil ışıklı bölümde erkekler hafifçe koşar. Görüntü bu bölümde hızlandırılmıştır.' },
    { ad: 'Sa\'yın hatırlattıkları', sure: 14, metin: 'Sa\'y, Hz. Hacer\'in oğlu Hz. İsmail için su ararken bu iki tepe arasında koşmasını hatırlatır. Allah\'a güvenmeyi ve umudunu kaybetmeden çalışmayı öğretir.' }] },
  { id: 'fark', ad: 'Hac ve umre farkı', kur: kurFark, bolumler: [
    { ad: 'Hac ile umre karşılaştırması', sure: 26, panelGenis: true,
      panel: `<h4>Hac ile umre arasındaki farklar</h4><div class="k"><div><b>🕋 HAC</b><ul><li>Zilhicce ayının <b>belirli günlerinde</b> yapılır.</li><li>Gücü yetene ömürde bir kez <b>farzdır</b>.</li><li><b>Arafat vakfesi</b> vardır.</li><li>Müzdelife, şeytan taşlama ve kurban gibi kendine özgü aşamaları vardır.</li></ul></div><div><b>🌙 UMRE</b><ul><li>Yılın <b>büyük bölümünde</b> yapılabilir.</li><li><b>Sünnettir</b>.</li><li>Arafat vakfesi <b>yoktur</b>.</li><li>İhram, tavaf, sa'y ve tıraştan oluşur.</li></ul></div></div>`,
      metin: 'Hac ve umre birbirine benzer ama farklıdır. Hac, belirli günlerde yapılır ve gücü yetene farzdır; Arafat vakfesi, Müzdelife, şeytan taşlama ve kurban gibi kendine özgü aşamaları vardır. Umre ise yılın büyük bölümünde yapılabilir ve sünnettir. Umrede Arafat vakfesi yoktur; ihram, tavaf, sa\'y ve tıraştan oluşur.' }] },
  { id: 'sonuc', ad: 'Sonuç', kur: kurSonuc, bolumler: [
    { ad: 'Kardeşlik, eşitlik ve birlik', sure: 18, metin: 'Hacda farklı ülkelerden, farklı dillerden ve renklerden Müslümanlar bir araya gelir. Herkes aynı sade kıyafeti giyer; zengin ile fakir, kimin kim olduğu anlaşılmaz. Hac, kardeşliği ve eşitliği yaşatır.' },
    { ad: 'Haccın bireysel ve toplumsal faydaları', sure: 18, metin: 'Hac; sabrı, yardımlaşmayı ve Allah\'a teslimiyeti öğretir. İnsanı kötülüklerden arındırır, Müslümanlar arasında birlik ve dayanışmayı güçlendirir.' }] }
];

const DEGERLENDIRME = [
  { tur: 'sirala', baslik: 'Haccın aşamalarını sırala', yonerge: 'Animasyondaki sırayı düşün.',
    ogeler: ['Mîkatta ihrama girmek', 'Arafat\'ta vakfe', 'Müzdelife\'de vakfe ve taş toplama', 'Mina\'da şeytan taşlama', 'Kurban kesme', 'Tıraş olma', 'Ziyaret tavafı', 'Safâ ile Merve arasında sa\'y'] },
  { tur: 'eslestir', baslik: 'Mekânları ibadetlerle eşleştir',
    ciftler: [['Arafat', 'Arefe günü vakfe yapılır', 'Haccın en önemli farzı burada yapılır.'], ['Müzdelife', 'Bayram gecesi geçirilir, taşlar toplanır'], ['Mina', 'Cemrelere taş atılır'], ['Kâbe', 'Etrafında yedi şavt tavaf edilir'], ['Safâ ve Merve', 'Aralarında sa\'y yapılır'], ['Mîkat', 'İhrama girilen sınır yeri']] },
  { tur: 'coklu', baslik: 'Hac ve umre farklarını bul', soru: 'Yalnızca HACCA ait olanların hepsini seç.',
    ogeler: [
      { m: 'Arafat vakfesi', d: true, a: 'Arafat vakfesi yalnızca hacda vardır.' },
      { m: 'Şeytan taşlama', d: true, a: 'Şeytan taşlama haccın vaciplerindendir; umrede yoktur.' },
      { m: 'Müzdelife vakfesi', d: true, a: 'Müzdelife vakfesi haccın vaciplerindendir.' },
      { m: 'Belirli günlerde yapılması', d: true, a: 'Hac Zilhicce ayının belirli günlerinde yapılır.' },
      { m: 'Tavaf', d: false, a: 'Tavaf hem hacda hem umrede vardır.' },
      { m: 'Sa\'y', d: false, a: 'Sa\'y hem hacda hem umrede yapılır.' },
      { m: 'İhrama girmek', d: false, a: 'Umre için de ihrama girilir.' }] },
  { tur: 'coktan', baslik: 'Tavaf', soru: 'Tavafta Kâbe hangi tarafta kalır ve tavaf nereden başlar?', secenekler: ['Kâbe solda kalır; Hacerülesved hizasından başlanır.', 'Kâbe sağda kalır; kapının önünden başlanır.', 'Kâbe solda kalır; Makam-ı İbrahim\'den başlanır.', 'Kâbe sağda kalır; Hatîm\'den başlanır.'], dogru: 0,
    aciklama: 'Tavaf, Hacerülesved hizasından başlayarak ve Kâbe sol tarafta kalacak şekilde yedi kez dönmektir.' },
  { tur: 'dy', baslik: 'Doğru mu, yanlış mı?', ifadeler: [
    { i: 'Sa\'y Merve\'den başlar, Safâ\'da biter.', d: false, a: 'Sa\'y Safâ\'dan başlar, Merve\'de biter.' },
    { i: 'Arafat vakfesi haccın farzıdır.', d: true, a: 'Arafat vakfesi haccın en önemli farzıdır.' },
    { i: 'Şeytan taşlamada taşlar gerçekten şeytana çarpar.', d: false, a: 'Şeytan taşlama sembolik bir ibadettir; kötülüğe karşı kararlılığı simgeler.' },
    { i: 'İhramdaki erkeklerin aynı sade kıyafeti giymesi eşitliği hatırlatır.', d: true, a: 'İhram, Allah katında insanların eşit olduğunu hatırlatır.' }] }
];

const film = new Film({
  kap: document.getElementById('film'),
  baslik: 'Hac İbadeti Nasıl Yapılır?', altBaslik: '7. Sınıf · Hac ve Kurban ünitesi · 3B eğitim animasyonu',
  simge: '🕋', aciklama: 'Uzaydan Mekke\'ye; ihramdan Arafat\'a, Müzdelife\'den Mina\'ya, tavaftan sa\'ye kadar haccın aşamalarını 3B mekânlarda izle.',
  geri: '../../din-kulturu-tum-siniflar.html', sesKlasoru: 'ses/',
  sahneler: SAHNELER, degerlendirme: DEGERLENDIRME
});
film.yukle();
