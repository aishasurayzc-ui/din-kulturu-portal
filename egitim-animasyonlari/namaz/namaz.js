/* =====================================================================
   5. Sınıf — NAMAZ NASIL KILINIR? (3B eğitim animasyonu)
   İçerik esası: portaldaki 5. sınıf 2. ünite (hazırlık şartları, namazın
   farzları: iftitah tekbiri, kıyam, kıraat, rükû, secde, son oturuş;
   rükû/secde tesbihleri, Tahiyyat, rekât sayıları, farz-vacip-nafile).
   Sure ve duaların metinleri burada yazılmaz; yalnızca adları anılır.
===================================================================== */
import * as THREE from 'three';
import { Film, temelSahne, golgeliIsik, kameraYol, kameraUygula } from '../ortak/oynatici.js';
import { modelYukle, Insan, TEN, SAC } from '../ortak/insan.js';
import { uygula, KN, KY, ara, topla } from '../ortak/poz.js';
import { hali, karo, mermer, serit, gurultuRenk } from '../ortak/dokular.js';

const yum = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const D = Math.PI / 180;

/* ---------------------------------------------------------------- pozlar */
const AYAK_DUZ = { ayakSol: { p: [0.104, 0.085, -0.01], k: [0.15, 0.5, 2], a: { y: 4 } }, ayakSag: { p: [-0.104, 0.085, -0.01], k: [-0.15, 0.5, 2], a: { y: -4 } } };
const yanEl = yan => { const s = yan === 'L' ? 1 : -1; return { p: [0.215 * s, 0.80, 0.03], k: [0.5 * s, 1, -1.2], f: [0.05 * s, -1, 0.08], n: [-1 * s, 0, 0.15], parmak: 0.25 }; };
const AYAKTA = { fk: { bas: [6, 0, 0] }, ik: () => ({ ...AYAK_DUZ, sag: yanEl('R'), sol: yanEl('L') }) };

const TEKBIR = { fk: { bas: [4, 0, 0] }, ik: k => {
  const r = { ...AYAK_DUZ };
  for(const [yan, s] of [['R', -1], ['L', 1]]){
    r[yan === 'R' ? 'sag' : 'sol'] = { p: KN(k, 'Head', [0.112 * s, 0.075, 0.045]), k: [0.9 * s, -1.2, 0.1], f: [0.08 * s, 1, 0.05], n: [-0.12 * s, 0, 1], parmak: [0.0, 0.06, 0.06, 0.06, 0.06] };
  }
  return r;
} };
const KIYAM = { fk: { bas: [14, 0, 0] }, ik: () => ({ ...AYAK_DUZ,
  sol: { p: [0.035, 0.925, 0.152], k: [1.0, 0.2, -0.5], f: [-1, 0.12, 0.05], n: [0, 0, -1], parmak: 0.12 },
  sag: { p: [0.07, 0.932, 0.176], k: [-1.0, 0.2, -0.3], f: [-1, 0.08, 0.05], n: [0, 0, -1], parmak: [0.35, 0.15, 0.15, 0.2, 0.35] } }) };
const RUKU = { fk: { kalca: [0, -0.015, -0.11], kalcaRot: [70, 0, 0], govde: [20, 0, 0], bas: [-8, 0, 0] }, ik: k => {
  const r = { ...AYAK_DUZ };
  for(const [yan, s] of [['R', -1], ['L', 1]]){
    const diz = KN(k, 'Leg' + yan, [0, 0.0, 0.0]);
    r[yan === 'R' ? 'sag' : 'sol'] = { p: topla(diz, [0.012 * s, 0.035, 0.06]), k: [1.2 * s, 0.6, -0.6], f: [0.12 * s, -1, 0.05], n: [-0.15 * s, 0.05, -1], parmak: 0.3, acilim: 1.2 };
  }
  return r;
} };
const SECDE_AYAK = { ayakSol: { p: [0.09, 0.105, -0.17], k: [0.1, -1, 2.0], a: { x: 62, parmak: -62 } }, ayakSag: { p: [-0.09, 0.105, -0.17], k: [-0.1, -1, 2.0], a: { x: 62, parmak: -62 } } };
const SECDE = { fk: { kalca: [0, -0.48, 0.11], kalcaRot: [88, 0, 0], govde: [34, 0, 0], bas: [-22, 0, 0] }, ik: () => ({ ...SECDE_AYAK,
  sol: { p: [0.14, 0.012, 0.70], k: [1.4, 1.6, -0.2], f: [-0.08, 0, 1], n: [0, -1, 0], parmak: 0.05 },
  sag: { p: [-0.14, 0.012, 0.70], k: [-1.4, 1.6, -0.2], f: [0.08, 0, 1], n: [0, -1, 0], parmak: 0.05 } }) };
const OTUR_AYAK = { ayakSol: { p: [0.085, 0.06, -0.16], k: [0.2, -1, 2.0], a: { x: 175, y: 0, z: 0 } }, ayakSag: { p: [-0.12, 0.13, -0.18], k: [-0.2, -1, 2.0], a: { x: 78, parmak: -78 } } };
const OTURUS = { fk: { kalca: [0.005, -0.655, -0.07], govde: [6, 0, 0], bas: [10, 0, 0] }, ik: k => {
  const r = { ...OTUR_AYAK };
  for(const [yan, s] of [['R', -1], ['L', 1]]){
    const uyluk = ara(KN(k, 'UpLeg' + yan), KN(k, 'Leg' + yan), 0.78);
    r[yan === 'R' ? 'sag' : 'sol'] = { p: topla(uyluk, [0, 0.07, 0]), k: [0.9 * s, 0.8, -1], f: [0.05 * s, -0.25, 1], n: [0, -1, 0.1], parmak: 0.18 };
  }
  return r;
} };
const SELAM = (yon) => ({ ...OTURUS, fk: { ...OTURUS.fk, bas: [8, yon, 0] } });

/* ---------------------------------------------------------------- bölümler */
const F = 'FARZ';
const BOLUMLER = [
  { ad: 'Namaza hazırlık ve kıbleye yönelme', no: 1, rozet: 'HAZIRLIK ŞARTLARI', rozetTur: 'farz', sure: 15, poz: 'yuru',
    metin: 'Namaza başlamadan önce hazırlık yaparız. Abdestimizi alırız. Bedenimiz, elbisemiz ve namaz kılacağımız yer temiz olur. Vücudumuzu uygun şekilde örteriz ve namaz vaktinin girdiğini biliriz. Sonra Kâbe\'nin bulunduğu yön olan kıbleye döneriz.',
    kam: [{ t: 0, p: [-0.6, 1.5, -3.2], h: [-1, 1.0, 0], fov: 42 }, { t: 7, p: [1.6, 1.5, -2.4], h: [0, 1.0, 0.2], fov: 40 }, { t: 15, p: [2.2, 1.35, 1.6], h: [0, 1.0, 0.2], fov: 38 }] },
  { ad: 'Niyet', no: 2, rozet: F, sure: 10, poz: 'ayakta',
    metin: 'Hangi namazı kılacağımızı kalbimizden geçirerek niyet ederiz. Örneğin "Bugünkü öğle namazının farzını kılmaya" diye niyet ederiz.',
    kam: [{ t: 0, p: [1.1, 1.65, 1.9], h: ['bas', 0, -0.05, 0], fov: 30 }, { t: 10, p: [0.8, 1.6, 1.6], h: ['bas', 0, -0.05, 0], fov: 28 }] },
  { ad: 'İftitah tekbiri', no: 3, rozet: F, sure: 11, poz: 'tekbir',
    metin: 'Ellerimizi kulaklarımızın hizasına kaldırırız. Avuçlarımız kıbleye bakar, başparmaklarımız kulak yumuşaklarına yaklaşır. "Allâhu ekber" diyerek namaza başlarız. Buna iftitah tekbiri denir.',
    kam: [{ t: 0, p: [0.7, 1.6, 1.8], h: ['bas', 0, -0.05, 0], fov: 32 }, { t: 11, p: [-0.6, 1.55, 1.75], h: ['bas', 0, -0.08, 0], fov: 32 }] },
  { ad: 'Kıyam', no: 4, rozet: F, sure: 13, poz: 'kiyam',
    metin: 'Ellerimizi göbeğimizin altında, sağ elimiz sol elimizin üzerinde olacak şekilde bağlarız. Ayaklarımız kıbleye dönüktür ve aralarında dört parmak kadar açıklık bulunur. Gözlerimiz secde edeceğimiz yere bakar. Ayakta durmaya kıyam denir.',
    kam: [{ t: 0, p: [0.55, 1.15, 1.2], h: [0.03, 0.93, 0.15], fov: 32 }, { t: 5, p: [0.5, 1.1, 1.1], h: [0.03, 0.93, 0.15], fov: 32 }, { t: 8, p: [0.4, 0.5, 1.1], h: [0, 0.1, 0.0], fov: 34 }, { t: 13, p: [1.9, 1.3, 1.5], h: [0, 0.95, 0.1], fov: 36 }] },
  { ad: 'Kıraat', no: 5, rozet: F, sure: 12, poz: 'kiyam',
    metin: 'Kıyamda önce Sübhaneke duasını, sonra Eûzü Besmele\'yi ve Fâtiha suresini okuruz. Ardından Kur\'an\'dan kısa bir sure ya da birkaç ayet okuruz. Ayakta Kur\'an okumaya kıraat denir.',
    kam: [{ t: 0, p: [1.4, 1.6, 2.0], h: ['bas', 0, -0.1, 0], fov: 30 }, { t: 12, p: [0.9, 1.55, 2.2], h: ['bas', 0, -0.15, 0], fov: 30 }] },
  { ad: 'Rükû', no: 6, rozet: F, sure: 13, poz: 'ruku',
    metin: '"Allâhu ekber" diyerek eğiliriz. Ellerimizle dizlerimizi kavrarız. Sırtımız ve başımız düz bir çizgi oluşturur. Rükûda üç kez "Sübhâne Rabbiye\'l-azîm" deriz.',
    kam: [{ t: 0, p: [2.4, 1.05, 0.15], h: [0, 0.85, 0.15], fov: 34 }, { t: 13, p: [2.2, 1.25, 0.9], h: [0, 0.8, 0.2], fov: 34 }] },
  { ad: 'Rükûdan doğrulma', no: 7, sure: 8, poz: 'ayakta',
    metin: 'Rükûdan doğrulur, ellerimizi yanlara salar ve kısa bir süre ayakta dururuz.',
    kam: [{ t: 0, p: [2.2, 1.25, 0.9], h: [0, 0.95, 0.15], fov: 34 }, { t: 8, p: [1.8, 1.35, 1.6], h: [0, 0.95, 0.15], fov: 34 }] },
  { ad: 'Secde', no: 8, rozet: F, sure: 15, poz: 'secde',
    metin: '"Allâhu ekber" diyerek secdeye gideriz. Önce dizlerimizi, sonra ellerimizi, sonra burnumuzu ve alnımızı yere koyarız. Ellerimiz başımızın iki yanındadır; ayak parmaklarımız kıbleye dönüktür. Secdede üç kez "Sübhâne Rabbiye\'l-a\'lâ" deriz.',
    kam: [{ t: 0, p: [2.3, 0.75, 0.3], h: [0, 0.35, 0.3], fov: 36 }, { t: 8, p: [0.9, 0.35, 1.5], h: [0, 0.12, 0.6], fov: 34 }, { t: 15, p: [-1.4, 0.55, -0.6], h: [0, 0.15, -0.1], fov: 34 }] },
  { ad: 'İki secde arasındaki oturuş', no: 9, sure: 10, poz: 'oturus',
    metin: '"Allâhu ekber" diyerek secdeden kalkarız. Sol ayağımızın üzerine oturur, sağ ayağımızı dik tutarız. Ellerimizi dizlerimizin üzerine koyar, kısa bir süre otururuz.',
    kam: [{ t: 0, p: [2.0, 0.85, 0.6], h: [0, 0.45, 0.05], fov: 36 }, { t: 10, p: [1.3, 0.75, 1.5], h: [0, 0.45, 0.05], fov: 36 }] },
  { ad: 'İkinci secde', no: 10, rozet: F, sure: 12, poz: 'secde',
    metin: 'Tekrar "Allâhu ekber" diyerek ikinci kez secdeye gideriz. Kıyam, kıraat, rükû ve iki secde ile bir rekât tamamlanır. İkinci rekât da aynı şekilde kılınır.',
    kam: [{ t: 0, p: [-2.2, 0.8, 0.2], h: [0, 0.35, 0.3], fov: 36 }, { t: 12, p: [-1.6, 1.3, 1.6], h: [0, 0.3, 0.3], fov: 38 }] },
  { ad: 'Oturuş ve Tahiyyat', no: 11, rozet: F, sure: 13, poz: 'oturus',
    metin: 'İkinci rekâtın secdelerinden sonra otururuz ve Tahiyyat duasını okuruz. Namazın sonundaki bu oturuşa son oturuş denir ve farzdır. Tahiyyat duası kelime-i şehadetle biter.',
    kam: [{ t: 0, p: [1.1, 1.0, 1.6], h: ['bas', 0, -0.2, 0], fov: 32 }, { t: 13, p: [0.4, 0.95, 1.8], h: ['bas', 0, -0.25, 0], fov: 32 }] },
  { ad: 'Selam verme', no: 12, sure: 12, poz: 'selam',
    metin: 'Önce başımızı sağa çevirerek, sonra sola çevirerek selam veririz. Namaz tekbirle başlar, selamla biter.',
    kam: [{ t: 0, p: [0.0, 1.05, 1.6], h: ['bas', 0, -0.1, 0], fov: 32 }, { t: 12, p: [0.0, 1.05, 1.45], h: ['bas', 0, -0.1, 0], fov: 30 }] },
  { ad: 'Beş vakit namazın rekâtları', sure: 22, poz: 'oturus', panelGenis: true,
    panel: `<h4>Beş vakit namazın rekât sayıları</h4>
      <table><thead><tr><th>Vakit</th><th>İlk sünnet</th><th>Farz</th><th>Son sünnet</th><th>Vitir <small>(vacip)</small></th></tr></thead><tbody>
      <tr><td>Sabah</td><td>2</td><td><b>2</b></td><td>–</td><td>–</td></tr>
      <tr><td>Öğle</td><td>4</td><td><b>4</b></td><td>2</td><td>–</td></tr>
      <tr><td>İkindi</td><td>4</td><td><b>4</b></td><td>–</td><td>–</td></tr>
      <tr><td>Akşam</td><td>–</td><td><b>3</b></td><td>2</td><td>–</td></tr>
      <tr><td>Yatsı</td><td>4</td><td><b>4</b></td><td>2</td><td>3</td></tr></tbody></table>
      <p style="margin:8px 0 0"><b>Farz:</b> Allah'ın kesin olarak emrettiği namazlar. <b>Vacip:</b> Farz kadar kesin olmamakla birlikte kılınması gereken namazlar (vitir, bayram namazları). <b>Sünnet (nafile):</b> Peygamberimizin farzların öncesinde ve sonrasında kıldığı namazlar.</p>`,
    metin: 'Bir günde beş vakit namaz kılınır. Sabah namazının farzı iki, öğle namazının farzı dört, ikindi namazının farzı dört, akşam namazının farzı üç, yatsı namazının farzı dört rekâttır. Farzların öncesinde ve sonrasında sünnet namazlar kılınır. Yatsıdan sonra kılınan üç rekâtlık vitir namazı ise vaciptir.',
    kam: [{ t: 0, p: [3.2, 2.4, -2.2], h: [0, 0.9, 1.2], fov: 42 }, { t: 22, p: [-3.0, 2.6, -2.6], h: [0, 0.9, 1.2], fov: 44 }] }
];
const POZLAR = { ayakta: AYAKTA, tekbir: TEKBIR, kiyam: KIYAM, ruku: RUKU, secde: SECDE, oturus: OTURUS, selam: null, yuru: AYAKTA };

/* ---------------------------------------------------------------- sahne */
async function kur(ctx){
  const sahne = temelSahne(ctx, { gok: '#cdbf9f', ortamGuc: 0.45 });
  const KIBLE_Z = 3.4;
  // halı
  const haliT = hali({ saf: 4 }); haliT.repeat.set(3, 3);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: haliT, roughness: 0.95 }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.z = 0.6; zemin.receiveShadow = true; sahne.add(zemin);
  // seccade
  const secT = hali({ N: 512, saf: 1, zemin: '#1f5f4a', motif: '#e2c37a', koyu: '#123b2e' });
  const seccade = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.25), new THREE.MeshStandardMaterial({ map: secT, roughness: 0.9 }));
  seccade.rotation.x = -Math.PI / 2; seccade.rotation.z = Math.PI; seccade.position.set(0, 0.004, 0.36); seccade.receiveShadow = true; sahne.add(seccade);
  // duvarlar
  const sivaMat = new THREE.MeshStandardMaterial({ color: '#efe7d6', roughness: 0.92 });
  const kible = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), sivaMat); kible.position.set(0, 3, KIBLE_Z); kible.rotation.y = Math.PI; kible.receiveShadow = true; sahne.add(kible);
  const arka = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), sivaMat); arka.position.set(0, 3, -3.6); sahne.add(arka);
  // çini kuşak
  const cini = karo({ renk: '#2f6f8f', derz: '#e9dfc8', adet: 8 });
  const kusakMat = new THREE.MeshStandardMaterial({ map: cini, roughness: 0.3 }); cini.repeat.set(10, 0.25);
  for(const [x, z, ry, w] of [[0, KIBLE_Z - 0.01, Math.PI, 10], [0, -3.59, 0, 10], [-4.0, 0, Math.PI / 2, 8], [4.0, 0, -Math.PI / 2, 8]]){
    const k = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.1), kusakMat); k.position.set(x, 0.55, z); k.rotation.y = ry; sahne.add(k);
  }
  // mihrap
  const mihrap = new THREE.Group(); mihrap.position.set(0, 0, KIBLE_Z - 0.02);
  const mermerT = mermer({ taban: '#efe9dd', damar: '#b2a691', olcek: 2, tohum: 6 });
  const cerceve = new THREE.Shape(); cerceve.moveTo(-0.9, 0); cerceve.lineTo(-0.9, 2.3); cerceve.absarc(0, 2.3, 0.9, Math.PI, 0, true); cerceve.lineTo(0.9, 0); cerceve.lineTo(0.6, 0); cerceve.lineTo(0.6, 2.25); cerceve.absarc(0, 2.25, 0.6, 0, Math.PI, false); cerceve.lineTo(-0.6, 0); cerceve.closePath();
  const cg = new THREE.ExtrudeGeometry(cerceve, { depth: 0.12, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
  const cm = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ map: mermerT, roughness: 0.25 })); cm.rotation.y = Math.PI; cm.castShadow = cm.receiveShadow = true; mihrap.add(cm);
  const nis = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2.25, 32, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ map: karo({ renk: '#3d7fa0', derz: '#f0e6cf', adet: 10 }), roughness: 0.3, side: THREE.BackSide }));
  nis.rotation.y = Math.PI / 2; nis.position.set(0, 1.125, 0.0); nis.scale.z = 0.55; mihrap.add(nis);
  const kubbe = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 16, 0, Math.PI, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.4, metalness: 0.6, side: THREE.BackSide }));
  kubbe.rotation.y = Math.PI / 2; kubbe.position.y = 2.25; kubbe.scale.z = 0.55; mihrap.add(kubbe);
  const kuşak = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.22), new THREE.MeshStandardMaterial({ map: serit({ zemin: '#123b2e', altin: '#d6b25c' }), roughness: 0.4, metalness: 0.2 }));
  kuşak.position.set(0, 3.45, -0.01); kuşak.rotation.y = Math.PI; mihrap.add(kuşak);
  sahne.add(mihrap);
  // yan duvarlar ve pencereler (ışık süzmesi)
  const yanMat = sivaMat;
  for(const s of [-1, 1]){
    const w = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), yanMat); w.position.set(4.0 * s, 3, 0); w.rotation.y = -s * Math.PI / 2; sahne.add(w);
    for(const z of [-2, 0, 2]){
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), new THREE.MeshBasicMaterial({ color: '#fff6df', toneMapped: false }));
      p.position.set(3.99 * s, 2.3, z); p.rotation.y = -s * Math.PI / 2; sahne.add(p);
      const k = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24, 0, Math.PI), p.material); k.position.set(3.99 * s, 3.1, z); k.rotation.y = -s * Math.PI / 2; sahne.add(k);
    }
  }
  // sütunlar
  const sutunMat = new THREE.MeshStandardMaterial({ map: mermer({ taban: '#e9e3d6', damar: '#9d917c', olcek: 1.5, tohum: 13 }), roughness: 0.3 });
  for(const [x, z] of [[-2.6, -1.6], [2.6, -1.6], [-2.6, 1.9], [2.6, 1.9]]){
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 6, 24), sutunMat); c.position.set(x, 3, z); c.castShadow = c.receiveShadow = true; sahne.add(c);
  }
  // avize halkası
  const avize = new THREE.Group(); avize.position.set(0, 3.3, 0.8);
  avize.add(new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.025, 8, 64), new THREE.MeshStandardMaterial({ color: '#8a6a2f', metalness: 0.9, roughness: 0.35 })));
  avize.children[0].rotation.x = Math.PI / 2;
  const lamba = new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false });
  for(let i = 0; i < 24; i++){ const a = i / 24 * Math.PI * 2; const l = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), lamba); l.position.set(Math.cos(a) * 1.4, -0.05, Math.sin(a) * 1.4); avize.add(l); }
  sahne.add(avize);
  // ışıklar
  const gunes = golgeliIsik('#ffe7c2', 2.6, [-3.6, 4.2, 1.2], 2.5); gunes.target.position.set(0, 0.5, 0.4); sahne.add(gunes, gunes.target);
  sahne.add(new THREE.HemisphereLight('#fff3dd', '#7a5a3c', 0.55));
  const dolgu = new THREE.PointLight('#ffd9a0', 6, 7, 1.6); dolgu.position.set(0, 3.1, 0.8); sahne.add(dolgu);
  // karakter
  const g = await modelYukle('../ortak/modeller/erkek_namaz.glb');
  const kisi = new Insan(g, { ten: TEN.bugday, sac: SAC.kahve, iris: '#3d2a1a', renkler: { gomlek: '#eef1f4', pantolon: '#2f3a46', takke: '#f6f3ec', corap: '#2e2e30' } });
  sahne.add(kisi.kok);
  const bas = new THREE.Vector3();
  let toplam = 0; const zaman = BOLUMLER.map(b => { const s = toplam; toplam += b.sure; return s; });
  const bul = t => { let i = 0; while(i < BOLUMLER.length - 1 && t >= zaman[i + 1]) i++; return i; };
  const pozAl = (b, bt) => b.poz === 'selam' ? SELAM(bt < 4 ? 0 : bt < 7 ? -62 : bt < 9.5 ? 62 : 0) : POZLAR[b.poz];

  function yuruyus(bt){
    // giriş: yandan yürüyerek seccadeye gelir ve kıbleye döner
    const yurumeBitis = 6.2, donus = 1.4;
    const bas = new THREE.Vector3(-2.6, 0, -0.9), son = new THREE.Vector3(0, 0, 0);
    const u = THREE.MathUtils.clamp(bt / yurumeBitis, 0, 1);
    const yol = bas.clone().lerp(son, u * u * (3 - 2 * u) * 0.15 + u * 0.85);
    kisi.kok.position.copy(yol);
    const yonAci = Math.atan2(son.x - bas.x, son.z - bas.z);
    const d = THREE.MathUtils.clamp((bt - yurumeBitis) / donus, 0, 1);
    kisi.kok.rotation.y = yonAci * (1 - yum(d));
    kisi.sifirla();
    if(bt < yurumeBitis + donus){
      const hiz = bt < yurumeBitis ? Math.min(1, bt / 0.6) * (1 - yum((bt - (yurumeBitis - 0.7)) / 0.7)) : 0.25 * (1 - d);
      kisi.yuru(bt * 0.9, Math.max(hiz, 0));
      kisi.guncelle();
    } else {
      kisi.kok.position.set(0, 0, 0); kisi.kok.rotation.y = 0;
      uygula(kisi, AYAKTA, null, 0, bt);
    }
  }

  return {
    sahne,
    ortamSes: () => ({ ugultu: 0.05 }),
    guncelle(t, gercek){
      const i = bul(t), b = BOLUMLER[i], bt = t - zaman[i];
      if(b.poz === 'yuru') yuruyus(bt);
      else {
        kisi.kok.position.set(0, 0, 0); kisi.kok.rotation.y = 0;
        const onceki = i > 0 ? BOLUMLER[i - 1] : b;
        const A = pozAl(b, bt), P = onceki.poz === 'yuru' ? AYAKTA : pozAl(onceki, zaman[i] - zaman[i - 1]);
        const gecisSure = 1.6;
        const w = yum(bt / gecisSure);
        if(w < 1 && P !== A) uygula(kisi, A, P, 1 - w, bt, 0);
        else uygula(kisi, A, null, 0, bt);
        // selamda baş dönüşü yumuşak
        if(b.poz === 'selam'){
          const yaw = bt < 3 ? 0 : bt < 5 ? -62 * yum((bt - 3) / 1.2) : bt < 7.5 ? -62 + 124 * yum((bt - 5) / 1.6) : 62 * (1 - yum((bt - 8) / 1.4));
          kisi.bas(10, yaw, 0); kisi.guncelle();
        }
      }
      kisi.nefes(gercek, 0.5); kisi.guncelle();
      kisi.kemik.Head.getWorldPosition(bas);
      const ky = b.kam.map(x => ({ ...x, h: x.h[0] === 'bas' ? [bas.x + x.h[1], bas.y + x.h[2], bas.z + x.h[3]] : x.h }));
      const yol = kameraYol(ky, bt);
      yol.p = yol.p.map((v, j) => v + Math.sin(gercek * (0.35 + j * 0.13) + j) * 0.005);
      kameraUygula(ctx.kamera, yol);
    }
  };
}

/* ---------------------------------------------------------------- etkinlikler */
const DEGERLENDIRME = [
  { tur: 'sirala', baslik: 'Namazın hareketlerini sırala', yonerge: 'İki rekâtlı bir namazın ilk rekâtını ve sonunu düşün.',
    ogeler: ['Niyet', 'İftitah tekbiri', 'Kıyam ve kıraat', 'Rükû', 'Rükûdan doğrulma', 'Secde', 'İki secde arasındaki oturuş', 'İkinci secde', 'Oturuş ve Tahiyyat', 'Selam verme'] },
  { tur: 'coktan', baslik: 'Rükû mu, secde mi?', soru: 'Elleri dizlere koyup sırt ve baş düz olacak şekilde eğilmeye ne denir?', secenekler: ['Rükû', 'Secde', 'Kıyam', 'Kıraat'], dogru: 0,
    yanlisAciklama: { 1: 'Secde, alın ve burnu yere koyarak kapanmaktır.', 2: 'Kıyam ayakta durmaktır.', 3: 'Kıraat ayakta Kur\'an okumaktır.' }, aciklama: 'Rükûda üç kez "Sübhâne Rabbiye\'l-azîm" denir.' },
  { tur: 'coktan', baslik: 'Rükû mu, secde mi?', soru: 'Alın, burun, eller, dizler ve ayak parmakları yere değecek şekilde kapanmaya ne denir?', secenekler: ['Rükû', 'Secde', 'Selam', 'Tekbir'], dogru: 1,
    yanlisAciklama: { 0: 'Rükûda eller dizlerdedir ve ayakta eğilinir; alın yere konmaz.', 2: 'Selam namazın sonunda başı sağa ve sola çevirmektir.', 3: 'Tekbir "Allâhu ekber" demektir.' }, aciklama: 'Her rekâtta iki secde vardır; secdede üç kez "Sübhâne Rabbiye\'l-a\'lâ" denir.' },
  { tur: 'eslestir', baslik: 'Hareket ve okunanları eşleştir', yonerge: 'Her hareketin karşısına o hareket sırasında söyleneni seç.',
    ciftler: [['İftitah tekbiri', '"Allâhu ekber"'], ['Kıyam', 'Sübhaneke, Fâtiha ve bir sure'], ['Rükû', '"Sübhâne Rabbiye\'l-azîm"'], ['Secde', '"Sübhâne Rabbiye\'l-a\'lâ"'], ['Son oturuş', 'Tahiyyat duası']] },
  { tur: 'coktan', baslik: 'Rekât sorusu', soru: 'Akşam namazının farzı kaç rekâttır?', secenekler: ['2', '3', '4', '5'], dogru: 1, aciklama: 'Sabah 2, öğle 4, ikindi 4, akşam 3, yatsı 4 rekât farz kılınır.' },
  { tur: 'coktan', baslik: 'Rekât sorusu', soru: 'Öğle namazının farzı 4 rekâttır. Bu farzda toplam kaç secde yapılır?', secenekler: ['4', '6', '8', '12'], dogru: 2, aciklama: 'Her rekâtta iki secde vardır: 4 × 2 = 8 secde.' },
  { tur: 'dy', baslik: 'Farz, vacip, sünnet', yonerge: 'İfadeler doğru mu, yanlış mı?',
    ifadeler: [
      { i: 'Vitir namazı yatsıdan sonra kılınan üç rekâtlık vacip bir namazdır.', d: true, a: 'Vitir yatsıdan sonra kılınır ve vaciptir.' },
      { i: 'Sabah namazının farzı dört rekâttır.', d: false, a: 'Sabah namazının farzı iki rekâttır.' },
      { i: 'Farzların öncesinde ve sonrasında kılınan namazlara sünnet (nafile) namaz denir.', d: true, a: 'Peygamberimizin kıldığı bu namazlar sünnettir.' },
      { i: 'Yatsı namazının son sünneti dört rekâttır.', d: false, a: 'Yatsının ilk sünneti 4, farzı 4, son sünneti 2 rekâttır.' }] }
];

const film = new Film({
  kap: document.getElementById('film'),
  baslik: 'Namaz Nasıl Kılınır?', altBaslik: '5. Sınıf · Namaz ünitesi · 3B eğitim animasyonu',
  simge: '🕌', aciklama: 'Hazırlıktan selama kadar namazın kılınışını gerçekçi bir cami ortamında izle; rükû, secde ve oturuşu farklı açılardan gör.',
  geri: '../../din-kulturu-tum-siniflar.html', sesKlasoru: 'ses/',
  sahneler: [{ id: 'namaz', ad: 'Namaz', bolumler: BOLUMLER.map(b => ({ ad: b.ad, metin: b.metin, sure: b.sure, rozet: b.rozet, rozetTur: b.rozetTur, panel: b.panel, panelGenis: b.panelGenis, no_etiket: b.no ? `Namaz · ${b.no}. aşama` : 'Namaz' })), kur }],
  degerlendirme: DEGERLENDIRME
});
film.yukle();
