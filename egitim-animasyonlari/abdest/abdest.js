/* =====================================================================
   5. Sınıf — ABDEST NASIL ALINIR? (3B eğitim animasyonu)
   İçerik esası: portaldaki 5. sınıf 2. ünite (abdestin farzları: yüzü,
   kolları dirseklerle birlikte yıkamak, başın dörtte birini meshetmek,
   ayakları topuklarla birlikte yıkamak) ve ünite metnindeki alınış sırası.
===================================================================== */
import * as THREE from 'three';
import { Film, temelSahne, golgeliIsik, kameraYol, kameraUygula } from '../ortak/oynatici.js';
import { modelYukle, Insan, TEN, SAC } from '../ortak/insan.js';
import { uygula, KN, KY, ara, topla } from '../ortak/poz.js';
import { karo, karoNormal, mermer, gurultuNormal } from '../ortak/dokular.js';
import { suAkisi, damlalar, musluk } from '../ortak/cevre.js';

const MUSLUK_Z = 0.70, AGIZ = [0, 0.605, 0.555], AKIS_X = 0, EL_Y = 0.47, EL_Z = 0.545;
const yum = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const dongu = (t, per) => (t % per) / per;

/* ---------------------------------------------------------------- pozlar */
const OTUR_FK = { kalca: [0, -0.545, 0.02], govde: [20, 0, 0], bas: [10, 0, 0] };
const bacaklar = (sagP = [-0.17, 0.085, 0.37], solP = [0.17, 0.085, 0.37]) => ({
  ayakSag: { p: sagP, k: [-0.6, 1.2, 1.6], a: { x: 0, y: -6, z: 0 } },
  ayakSol: { p: solP, k: [0.6, 1.2, 1.6], a: { x: 0, y: 6, z: 0 } }
});
const dizdeEl = (k, yan) => {
  const s = yan === 'L' ? 1 : -1;
  const d = KN(k, 'Leg' + yan, [0, 0.05, 0.02]);
  return { p: topla(d, [-0.02 * s, 0.035, -0.04]), k: [0.7 * s, 0.4, -0.6], f: [0.1 * s, -0.35, 1], n: [0, -1, 0.1], parmak: 0.25 };
};
const OTUR = { fk: OTUR_FK, ik: k => ({ ...bacaklar(), sag: dizdeEl(k, 'R'), sol: dizdeEl(k, 'L') }) };

/* avuç: musluk altında çanak gibi */
const canak = (yan, dx = 0) => ({ p: [AKIS_X + dx, EL_Y, EL_Z], k: [yan === 'L' ? 0.5 : -0.5, 0.2, -0.3], f: [yan === 'L' ? -0.15 : 0.15, -0.1, 1], n: [yan === 'L' ? -0.25 : 0.25, 1, 0], parmak: [0.15, 0.32, 0.36, 0.38, 0.4] });

const POZ = {
  giris: OTUR,
  niyet: { fk: { ...OTUR_FK, govde: [8, 0, 0], bas: [14, 0, 0] }, ik: k => ({ ...bacaklar(), sag: dizdeEl(k, 'R'), sol: dizdeEl(k, 'L') }) },
  eller: { fk: OTUR_FK, ik: (k, t) => {
    const o = Math.sin(t * 7) * 0.022;
    return { ...bacaklar(),
      sag: { p: [AKIS_X - 0.018, EL_Y + 0.005, EL_Z + o], k: [-0.5, 0.1, -0.3], f: [0.2, -0.25, 1], n: [1, 0.25, 0], parmak: 0.12 },
      sol: { p: [AKIS_X + 0.018, EL_Y + 0.005, EL_Z - o], k: [0.5, 0.1, -0.3], f: [-0.2, -0.25, 1], n: [-1, 0.25, 0], parmak: 0.12 } };
  } },
  agiz: { fk: OTUR_FK, ik: (k, t) => yuzeDongu(k, t, 'agiz') },
  burun: { fk: OTUR_FK, ik: (k, t) => yuzeDongu(k, t, 'burun') },
  yuz: { fk: { ...OTUR_FK, bas: [16, 0, 0] }, ik: (k, t) => {
    const u = dongu(t, 3.2);
    const al = yum(u / 0.25), git = yum((u - 0.3) / 0.15), yik = yum((u - 0.45) / 0.4);
    const r = {};
    for(const [yan, s] of [['R', -1], ['L', 1]]){
      const c = canak(yan, 0.02 * s);
      const alin = KN(k, 'Head', [0.042 * s, 0.13, 0.112]), cene = KN(k, 'Head', [0.06 * s, -0.012, 0.09]);
      const yuzN = KY(k, 'Head', [-0.35 * s, 0, -1]), yuzF = KY(k, 'Head', [0.3 * s, 1, 0.15]);
      const yuzP = ara(alin, cene, yik);
      const p = u < 0.3 ? c.p : ara(c.p, yuzP, git);
      r[yan === 'R' ? 'sag' : 'sol'] = { p, k: [0.6 * s, -0.2, -0.3], f: u < 0.3 ? c.f : ara(c.f, yuzF, git), n: u < 0.3 ? c.n : ara(c.n, yuzN, git), parmak: u < 0.3 ? c.parmak : 0.08 };
      if(u < 0.3) r[yan === 'R' ? 'sag' : 'sol'].p = ara(dizdeEl(k, yan).p, c.p, al);
    }
    return { ...bacaklar(), ...r };
  } },
  kolSag: { fk: { ...OTUR_FK, govde: [22, -6, 0] }, ik: (k, t) => kolYika(k, t, 'R') },
  kolSol: { fk: { ...OTUR_FK, govde: [22, 6, 0] }, ik: (k, t) => kolYika(k, t, 'L') },
  bas: { fk: { ...OTUR_FK, bas: [14, 0, 0] }, ik: (k, t) => {
    const u = THREE.MathUtils.clamp(t / 5.5, 0, 1);
    const isla = yum(u / 0.12), ust = yum((u - 0.18) / 0.12);
    const ileriGeri = u < 0.3 ? 0 : u < 0.62 ? yum((u - 0.3) / 0.32) : 1 - yum((u - 0.68) / 0.3);
    const r = {};
    for(const [yan, s] of [['R', -1], ['L', 1]]){
      const c = canak(yan, 0.025 * s);
      const on = KN(k, 'Head', [0.035 * s, 0.215, 0.07]), arka = KN(k, 'Head', [0.035 * s, 0.17, -0.09]);
      const hp = ara(on, arka, ileriGeri);
      const f = KY(k, 'Head', [0.25 * s, -0.1, -1]), n = KY(k, 'Head', [-0.25 * s, -1, 0]);
      let p = ara(dizdeEl(k, yan).p, c.p, isla);
      p = ara(p, hp, ust);
      r[yan === 'R' ? 'sag' : 'sol'] = { p, k: [0.8 * s, 0.1, -0.2], f: ara(c.f, f, ust), n: ara(c.n, n, ust), parmak: 0.05 };
    }
    return { ...bacaklar(), ...r };
  } },
  kulak: { fk: { ...OTUR_FK, bas: [8, 0, 0] }, ik: (k, t) => {
    const u = THREE.MathUtils.clamp(t / 7, 0, 1), git = yum(u / 0.18), ov = Math.sin(t * 6) * 0.004 * (u > 0.18 && u < 0.55 ? 1 : 0);
    const boyun = yum((u - 0.58) / 0.12), don = yum((u - 0.9) / 0.1);
    const r = {};
    for(const [yan, s] of [['R', -1], ['L', 1]]){
      const kulak = KN(k, 'Head', [0.092 * s, 0.075 + ov, -0.025]);
      const ense = KN(k, 'Head', [0.035 * s, -0.045 + Math.sin(t * 4) * 0.008 * (u > 0.7 ? 1 : 0), -0.095]);
      const f = KY(k, 'Head', [0.15 * s, 1, 0.25]), n = KY(k, 'Head', [-1 * s, 0, 0.1]);
      const fb = KY(k, 'Head', [-1 * s, -0.2, 0]), nb = KY(k, 'Head', [0, 0.1, -1]);
      const d = dizdeEl(k, yan);
      let e = { p: ara(d.p, kulak, git), k: [1.0 * s, 0.0, -0.4], f: ara(d.f, f, git), n: ara(d.n, n, git), parmak: [0.1, 0.25, 0.55, 0.6, 0.6] };
      if(boyun > 0) e = karisE(e, { p: ense, k: [1.0 * s, 0.4, -0.1], f: fb, n: nb, parmak: 0.15 }, boyun);
      if(don > 0) e = karisE(e, d, don);
      r[yan === 'R' ? 'sag' : 'sol'] = e;
    }
    return { ...bacaklar(), ...r };
  } },
  ayakSag: { fk: { ...OTUR_FK, govde: [36, -8, 0], bas: [22, 0, 0] }, ik: (k, t) => ayakYika(k, t, 'R') },
  ayakSol: { fk: { ...OTUR_FK, govde: [36, 8, 0], bas: [22, 0, 0] }, ik: (k, t) => ayakYika(k, t, 'L') },
  bitis: { fk: { ...OTUR_FK, govde: [6, 0, 0], bas: [4, 0, 0] }, ik: k => ({ ...bacaklar(), sag: dizdeEl(k, 'R'), sol: dizdeEl(k, 'L') }) }
};

function yuzeDongu(k, t, hedef){
  const per = 3.0, u = dongu(t, per);
  const c = canak('R');
  const nokta = hedef === 'agiz' ? KN(k, 'Head', [0.012, 0.012, 0.128]) : KN(k, 'Head', [0.012, 0.04, 0.14]);
  const yuzN = KY(k, 'Head', [0.0, 0.55, -1]), yuzF = KY(k, 'Head', [1, 0.2, 0.15]);
  const git = yum((u - 0.32) / 0.2), don = yum((u - 0.78) / 0.2), al = yum(u / 0.2);
  let p = ara(dizdeEl(k, 'R').p, c.p, al);
  if(u > 0.32) p = ara(c.p, nokta, git);
  if(u > 0.78) p = ara(nokta, c.p, don);
  const yuzde = u > 0.32 && u < 0.98 ? (u > 0.78 ? 1 - don : git) : 0;
  const sol = dizdeEl(k, 'L');
  let solE = sol;
  if(hedef === 'burun' && u > 0.82){            // sol el ile burnu temizleme işareti
    const b = KN(k, 'Head', [0.0, 0.05, 0.16]);
    const w = yum((u - 0.82) / 0.1) * (1 - yum((u - 0.95) / 0.05));
    solE = { p: ara(sol.p, b, w), k: [0.7, 0, -0.4], f: ara(sol.f, KY(k, 'Head', [-0.2, 1, 0.4]), w), n: ara(sol.n, KY(k, 'Head', [-0.4, 0, -1]), w), parmak: [0.2, 0.3, 0.7, 0.75, 0.8] };
  }
  return { ...bacaklar(), sol: solE,
    sag: { p, k: [-0.7, -0.6, -0.1], f: ara(c.f, yuzF, yuzde), n: ara(c.n, yuzN, yuzde), parmak: ara(c.parmak, [0.1, 0.3, 0.32, 0.34, 0.36], yuzde), uzak: 0.062 } };
}

function kolYika(k, t, yan){
  // yıkanan kol musluk altında; diğer el bilekten dirseğe (dirsek dahil) üç kez sıvazlar
  const s = yan === 'L' ? 1 : -1, ob = yan === 'L' ? 'R' : 'L';
  const yikanan = { p: [AKIS_X + 0.01 * s, EL_Y + 0.02, EL_Z + 0.02], k: [0.15 * s, -1, -0.35], f: [-0.25 * s, -0.12, 1], n: [0, -1, 0], parmak: 0.1 };
  const per = 3.2, u = dongu(t, per), gir = yum(t / 0.8);
  const bilek = KN(k, 'Hand' + yan), dirsek = KN(k, 'ForeArm' + yan);
  const dirsekOte = ara(bilek, dirsek, 1.12);
  const sv = u < 0.15 ? 0 : u < 0.8 ? yum((u - 0.15) / 0.65) : 1 - yum((u - 0.8) / 0.2);
  const yuk = u < 0.8 ? 0.035 : 0.035 + Math.sin((u - 0.8) / 0.2 * Math.PI) * 0.04;
  const p = topla(ara(topla(bilek, [0, 0, 0.03]), dirsekOte, sv), [0, yuk, 0]);
  const ov = { p, k: [-0.6 * s, 0.2, -0.5], f: [-1 * s, -0.15, 0.25], n: [0, -1, 0], parmak: 0.18 };
  const dinlen = dizdeEl(k, ob);
  const res = { ...bacaklar() };
  res[yan === 'R' ? 'sag' : 'sol'] = gir < 1 ? karisE(dizdeEl(k, yan), yikanan, gir) : yikanan;
  res[ob === 'R' ? 'sag' : 'sol'] = gir < 1 ? karisE(dinlen, ov, gir) : ov;
  return res;
}
function ayakYika(k, t, yan){
  const s = yan === 'L' ? 1 : -1;
  const kalk = yum(t / 1.2);
  const ayak = [AKIS_X + 0.03 * s, 0.2, EL_Z - 0.04];
  const dinlenAyak = [0.17 * s, 0.085, 0.37];
  const b = bacaklar();
  const key = yan === 'R' ? 'ayakSag' : 'ayakSol';
  b[key] = { p: ara(dinlenAyak, ayak, kalk), k: [0.9 * s, 1.4, 0.8], a: { x: -12 * kalk, y: -4 * s, z: 0 } };
  const per = 3.0, u = dongu(Math.max(0, t - 1.2), per);
  const parmakUcu = KN(k, 'Toe' + yan, [0.004 * s, 0.0, 0.07]), bilek = KN(k, 'Foot' + yan);
  const topuk = topla(bilek, [0, -0.03, -0.065]);
  const sv = u < 0.12 ? 0 : u < 0.8 ? yum((u - 0.12) / 0.68) : 1 - yum((u - 0.8) / 0.2);
  const p = topla(ara(parmakUcu, topuk, sv), [0, 0.045 + (u > 0.8 ? 0.03 : 0), 0]);
  const yikayan = { p, k: [0.5, 0.6, -0.6], f: [-0.9 * 1, -0.35, 0.35], n: [0.1, -1, 0], parmak: 0.15 };
  const sol = t < 1.2 ? karisE(dizdeEl(k, 'L'), yikayan, yum((t - 0.6) / 0.6)) : yikayan;
  const sag = dizdeEl(k, 'R');
  if(yan === 'R') sag.p = topla(KN(k, 'UpLegR', [0, 0, 0]), [-0.02, 0.1, 0.28]);
  return { ...b, sol, sag };
}
const karisE = (a, b, w) => {
  const o = {};
  for(const k of ['p', 'k', 'f', 'n']) o[k] = ara(a[k], b[k], w);
  const pa = Array.isArray(a.parmak) ? a.parmak : [a.parmak * 0.6, a.parmak, a.parmak, a.parmak, a.parmak];
  const pb = Array.isArray(b.parmak) ? b.parmak : [b.parmak * 0.6, b.parmak, b.parmak, b.parmak, b.parmak];
  o.parmak = ara(pa, pb, w); return o;
};

/* ---------------------------------------------------------------- bölümler (anlatım + poz + kamera) */
const F = 'FARZ', S = 'SÜNNET';
const BOLUMLER = [
  { ad: 'Abdest alma yerine geldik', poz: 'giris', sure: 9, akis: 0,
    metin: 'Abdest, namaz kılmak ve Kur\'an-ı Kerim\'e dokunmak gibi ibadetlerden önce alınan bir temizliktir. Şimdi bir abdest alma yerinde, abdestin nasıl alındığını adım adım izleyelim.',
    kam: [{ t: 0, p: [2.2, 1.5, -0.9], h: [0, 0.65, 0.35], fov: 40 }, { t: 9, p: [1.35, 1.15, 0.15], h: [0, 0.7, 0.3], fov: 38 }] },
  { ad: 'Niyet etmek', no: 1, rozet: S, poz: 'niyet', sure: 9, akis: 0,
    metin: 'Önce kalbimizden abdest almaya niyet ederiz. Ardından "Bismillâhirrahmânirrahîm" diyerek abdeste başlarız.',
    kam: [{ t: 0, p: [0.75, 1.15, 1.05], h: ['bas', 0, -0.02, 0], fov: 30 }, { t: 9, p: [0.55, 1.1, 0.95], h: ['bas', 0, -0.03, 0], fov: 26 }] },
  { ad: 'Elleri bileklere kadar yıkamak', no: 2, rozet: S, poz: 'eller', sure: 10, akis: 1,
    metin: 'Musluğu açarız. Ellerimizi bileklerimize kadar üç kez yıkarız. Parmak aralarını da iyice ovarak yıkarız.',
    kam: [{ t: 0, p: [0.6, 0.82, 0.95], h: [0, 0.47, 0.52], fov: 30 }, { t: 10, p: [-0.45, 0.78, 1.0], h: [0, 0.47, 0.52], fov: 28 }] },
  { ad: 'Ağza su vermek', no: 3, rozet: S, poz: 'agiz', sure: 10, akis: 1,
    metin: 'Sağ avucumuza aldığımız suyla ağzımızı üç kez çalkalarız.',
    kam: [{ t: 0, p: [0.7, 1.0, 0.95], h: ['bas', 0, -0.05, 0.08], fov: 32 }, { t: 10, p: [0.55, 0.95, 1.0], h: ['bas', 0, -0.07, 0.1], fov: 30 }] },
  { ad: 'Burna su vermek', no: 4, rozet: S, poz: 'burun', sure: 10, akis: 1,
    metin: 'Yine sağ elimizle burnumuza üç kez su verir, sol elimizle burnumuzu temizleriz.',
    kam: [{ t: 0, p: [-0.65, 1.0, 1.0], h: ['bas', 0, -0.04, 0.08], fov: 32 }, { t: 10, p: [-0.5, 0.98, 1.05], h: ['bas', 0, -0.05, 0.1], fov: 30 }] },
  { ad: 'Yüzü yıkamak', no: 5, rozet: F, poz: 'yuz', sure: 11, akis: 1,
    metin: 'Yüzümüzü üç kez yıkarız. Alnımızın üstünden çenemizin altına kadar, bir kulak yumuşağından diğerine kadar yüzün tamamı ıslanmalıdır. Yüzü yıkamak abdestin farzıdır.',
    kam: [{ t: 0, p: [0.45, 1.05, 1.0], h: ['bas', 0, 0, 0.1], fov: 30 }, { t: 11, p: [0.2, 1.02, 1.1], h: ['bas', 0, -0.02, 0.1], fov: 27 }] },
  { ad: 'Sağ kolu dirsekle birlikte yıkamak', no: 6, rozet: F, poz: 'kolSag', sure: 11, akis: 1,
    metin: 'Sonra önce sağ kolumuzu, dirseğimizle birlikte üç kez yıkarız. Dirsekler de yıkanacak yerin içindedir.',
    kam: [{ t: 0, p: [-0.75, 0.95, 0.85], h: [-0.08, 0.5, 0.42], fov: 32 }, { t: 11, p: [-0.6, 0.85, 0.95], h: [-0.08, 0.5, 0.42], fov: 30 }] },
  { ad: 'Sol kolu dirsekle birlikte yıkamak', no: 6, rozet: F, poz: 'kolSol', sure: 10, akis: 1,
    metin: 'Ardından sol kolumuzu da dirseğimizle birlikte üç kez yıkarız. Kolları dirseklerle birlikte yıkamak abdestin farzıdır.',
    kam: [{ t: 0, p: [0.75, 0.95, 0.85], h: [0.08, 0.5, 0.42], fov: 32 }, { t: 10, p: [0.6, 0.85, 0.95], h: [0.08, 0.5, 0.42], fov: 30 }] },
  { ad: 'Başı meshetmek', no: 7, rozet: F, poz: 'bas', sure: 10, akis: 1,
    metin: 'Ellerimizi ıslatır, ıslak elimizi başımızın üzerinde gezdiririz. Buna mesh denir. Başın en az dörtte birini meshetmek abdestin farzıdır.',
    kam: [{ t: 0, p: [0.85, 1.35, 0.55], h: ['bas', 0, 0.08, 0], fov: 32 }, { t: 10, p: [0.7, 1.4, 0.2], h: ['bas', 0, 0.08, 0], fov: 30 }] },
  { ad: 'Kulakları meshetmek', no: 8, rozet: S, poz: 'kulak', sure: 11, akis: 0,
    metin: 'Islak işaret parmaklarımızla kulaklarımızın içini, başparmaklarımızla da arkasını meshederiz. Ardından ellerimizin dış yüzüyle boynumuzu meshederiz.',
    kam: [{ t: 0, p: [0.55, 1.1, 0.75], h: ['bas', 0.03, 0.02, 0], fov: 30 }, { t: 6, p: [0.7, 1.08, 0.3], h: ['bas', 0.03, 0.0, 0], fov: 30 }, { t: 11, p: [0.75, 1.15, -0.2], h: ['bas', 0, -0.03, 0], fov: 30 }] },
  { ad: 'Sağ ayağı topukla birlikte yıkamak', no: 9, rozet: F, poz: 'ayakSag', sure: 11, akis: 1,
    metin: 'Son olarak önce sağ ayağımızı topuklarımızla birlikte üç kez yıkarız. Parmak aralarını da sol elimizin serçe parmağıyla temizleriz.',
    kam: [{ t: 0, p: [-0.7, 0.6, 1.05], h: [0, 0.22, 0.45], fov: 32 }, { t: 11, p: [-0.55, 0.5, 1.15], h: [0, 0.22, 0.45], fov: 30 }] },
  { ad: 'Sol ayağı topukla birlikte yıkamak', no: 9, rozet: F, poz: 'ayakSol', sure: 10, akis: 1,
    metin: 'Sonra sol ayağımızı da topukla birlikte üç kez yıkarız. Ayakları topuklarla birlikte yıkamak abdestin farzıdır.',
    kam: [{ t: 0, p: [0.7, 0.6, 1.05], h: [0, 0.22, 0.45], fov: 32 }, { t: 10, p: [0.55, 0.5, 1.15], h: [0, 0.22, 0.45], fov: 30 }] },
  { ad: 'Abdestin farzları', poz: 'bitis', sure: 14, akis: 0, panelGenis: true,
    panel: `<h4>Abdestin farzları dörttür</h4><div class="k"><div>1️⃣ <b>Yüzü</b> bir kez yıkamak</div><div>2️⃣ <b>Kolları dirseklerle birlikte</b> bir kez yıkamak</div><div>3️⃣ <b>Başın dörtte birini</b> meshetmek</div><div>4️⃣ <b>Ayakları topuklarla birlikte</b> bir kez yıkamak</div></div><p style="margin:8px 0 0">Elleri yıkamak, ağza ve burna su vermek, kulakları meshetmek ve her yeri üçer kez yıkamak <b>sünnettir</b>; Peygamberimizin abdest alışına uyarak yaparız.</p>`,
    metin: 'Abdestin farzları dörttür: yüzü yıkamak, kolları dirseklerle birlikte yıkamak, başın dörtte birini meshetmek ve ayakları topuklarla birlikte yıkamak. Bunlardan biri eksik kalırsa abdest geçerli olmaz. Diğer adımları ise Peygamberimiz gibi yapmak için uygularız.',
    kam: [{ t: 0, p: [1.6, 1.3, -0.4], h: [0, 0.7, 0.3], fov: 38 }, { t: 14, p: [2.1, 1.5, -1.2], h: [0, 0.7, 0.3], fov: 40 }] }
];

/* ---------------------------------------------------------------- sahne */
async function kur(ctx){
  const sahne = temelSahne(ctx, { gok: '#d9d4ca', ortamGuc: 0.55 });
  // zemin, duvarlar
  const zeminMat = new THREE.MeshStandardMaterial({ map: karo({ renk: '#d8d2c6', derz: '#a69f93', adet: 4, tekrar: 1 }), normalMap: karoNormal({ adet: 4 }), roughness: 0.35 });
  zeminMat.map.repeat.set(6, 6); zeminMat.normalMap.repeat.set(6, 6);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), zeminMat); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sahne.add(zemin);
  const duvarMat = new THREE.MeshStandardMaterial({ map: mermer({ taban: '#f1ede4', damar: '#a9a092', olcek: 2, tohum: 4 }), roughness: 0.18, metalness: 0 });
  duvarMat.map.repeat.set(3, 1.5);
  const duvar = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), duvarMat); duvar.position.set(0, 1.5, MUSLUK_Z + 0.005); duvar.rotation.y = Math.PI; duvar.receiveShadow = true; sahne.add(duvar);
  const yan1 = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshStandardMaterial({ color: '#e8e2d6', roughness: 0.8 })); yan1.position.set(-2.4, 1.5, -1); yan1.rotation.y = Math.PI / 2; sahne.add(yan1);
  const yan2 = yan1.clone(); yan2.position.x = 2.4; yan2.rotation.y = -Math.PI / 2; sahne.add(yan2);
  // çini şerit
  const serit = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.16), new THREE.MeshStandardMaterial({ map: karo({ renk: '#2b6f8f', derz: '#e7e1d4', adet: 12 }), roughness: 0.25 }));
  serit.material.map.repeat.set(4, 0.33); serit.position.set(0, 1.05, MUSLUK_Z); serit.rotation.y = Math.PI; sahne.add(serit);
  // su oluğu (taş) ve ızgara
  const tas = new THREE.MeshStandardMaterial({ map: mermer({ taban: '#c9c3b8', damar: '#7d766c', olcek: 3, tohum: 9 }), roughness: 0.4 });
  const olukAlt = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.04, 0.32), tas); olukAlt.position.set(0, -0.01, MUSLUK_Z - 0.16); olukAlt.receiveShadow = true; sahne.add(olukAlt);
  const izgaraMat = new THREE.MeshStandardMaterial({ color: '#8f9498', metalness: 0.9, roughness: 0.35 });
  for(let i = -27; i <= 27; i++){ const c = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.26), izgaraMat); c.position.set(i * 0.1, 0.012, MUSLUK_Z - 0.16); sahne.add(c); }
  const kenar = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.05, 0.04), tas); kenar.position.set(0, 0.025, MUSLUK_Z - 0.33); kenar.castShadow = kenar.receiveShadow = true; sahne.add(kenar);
  // musluklar ve tabureler
  const krom = new THREE.MeshStandardMaterial({ color: '#e8ecef', metalness: 1, roughness: 0.12 });
  const tabureMat = new THREE.MeshStandardMaterial({ map: mermer({ taban: '#d9d2c4', damar: '#8b8172', olcek: 2, tohum: 12 }), roughness: 0.3 });
  const musluklar = [];
  for(const x of [-0.95, 0, 0.95]){
    const m = musluk(krom); m.position.set(x, 0.64, MUSLUK_Z - 0.02); m.traverse(o => { if(o.isMesh) o.castShadow = true; }); sahne.add(m); musluklar.push(m);
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.34, 32), tabureMat); tb.position.set(x, 0.17, 0.0); tb.castShadow = tb.receiveShadow = true; sahne.add(tb);
  }
  // havlu askısı ve havlu
  const ask = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 12), krom); ask.rotation.z = Math.PI / 2; ask.position.set(1.55, 1.25, MUSLUK_Z - 0.05); sahne.add(ask);
  const havlu = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.02), new THREE.MeshPhysicalMaterial({ color: '#f4f1ea', roughness: 0.95, sheen: 1, sheenRoughness: 0.9, sheenColor: new THREE.Color('#ffffff'), normalMap: gurultuNormal({ olcek: 40, guc: 4 }) }));
  havlu.position.set(1.55, 0.98, MUSLUK_Z - 0.06); havlu.castShadow = true; sahne.add(havlu);
  // ışıklar
  const ana = golgeliIsik('#fff1dc', 2.4, [1.2, 3.0, -1.6], 2.2); ana.target.position.set(0, 0.5, 0.3); sahne.add(ana, ana.target);
  sahne.add(new THREE.HemisphereLight('#f5f1ea', '#8c7f6c', 0.55));
  for(const x of [-0.95, 0, 0.95]){ const sp = new THREE.SpotLight('#ffe6c4', 6, 4, 0.6, 0.6, 1.5); sp.position.set(x, 2.6, 0.2); sp.target.position.set(x, 0.4, 0.45); sahne.add(sp, sp.target); }
  // su
  const agizD = new THREE.Vector3(...AGIZ);
  const akis = suAkisi({ ust: AGIZ, alt: [AGIZ[0], 0.0, AGIZ[2]], r: 0.0065 }); sahne.add(akis);
  const dam = damlalar(200); sahne.add(dam);
  // karakter
  const g = await modelYukle('../ortak/modeller/erkek_abdest.glb');
  const kisi = new Insan(g, { ten: TEN.bugday, sac: SAC.siyah, iris: '#4b2f1b', renkler: { gomlek: '#dfe6ea', pantolon: '#3d4650' } });
  kisi.kok.traverse(o => { if(o.isMesh && o.material.name === 'takke') o.visible = false; });   // takke abdestten önce çıkarılmış
  sahne.add(kisi.kok);
  const elHizasi = new THREE.Vector3();
  const bas = new THREE.Vector3();

  let toplam = 0; const zaman = BOLUMLER.map(b => { const s = toplam; toplam += b.sure; return s; });
  const pozBul = t => { let i = 0; while(i < BOLUMLER.length - 1 && t >= zaman[i + 1]) i++; return i; };
  let akisSeviye = 0;
  return {
    sahne,
    ortamSes: t => ({ su: 0.35 * akisSeviye }),
    guncelle(t, gercek, bilgi){
      const i = pozBul(t), b = BOLUMLER[i], bt = t - zaman[i];
      const onceki = i > 0 ? BOLUMLER[i - 1] : b;
      const gecis = Math.min(1, bt / 0.9);
      const A = POZ[onceki.poz], B = POZ[b.poz];
      if(gecis < 1 && A !== B) uygula(kisi, B, A, 1 - yum(gecis), bt, (zaman[i] - zaman[i - 1] || 0) + bt);
      else uygula(kisi, B, null, 0, bt);
      kisi.nefes(gercek, 0.6);
      kisi.guncelle();
      // su akışı: bölüm geçişinde yumuşak aç/kapat
      const hedefAkis = b.akis, eskiAkis = onceki.akis;
      akisSeviye = eskiAkis + (hedefAkis - eskiAkis) * yum(bt / 0.8);
      akis.userData.guncelle(gercek, akisSeviye);
      musluklar[1].userData.kol.rotation.y = akisSeviye * 0.7;
      // sıçramalar: eller/ayak akışın altındaysa orada, değilse oluk tabanında
      const kaynak = [];
      for(const ad of ['HandR', 'HandL', 'FootR', 'FootL']){
        kisi.kemik[ad].getWorldPosition(elHizasi);
        const d = Math.hypot(elHizasi.x - AGIZ[0], elHizasi.z - AGIZ[2]);
        if(d < 0.13 && elHizasi.y < AGIZ[1]) kaynak.push({ p: [AGIZ[0], elHizasi.y + 0.04, AGIZ[2]], guc: akisSeviye, yay: 0.35, yukari: 0.45 });
      }
      if(!kaynak.length) kaynak.push({ p: [AGIZ[0], 0.015, AGIZ[2]], guc: akisSeviye, yay: 0.3, yukari: 0.7 });
      dam.userData.guncelle(gercek, kaynak);
      // kamera
      kisi.kemik.Head.getWorldPosition(bas);
      const ky = b.kam.map(x => ({ ...x, h: x.h[0] === 'bas' ? [bas.x + x.h[1], bas.y + x.h[2], bas.z + x.h[3]] : x.h }));
      const yol = kameraYol(ky, bt);
      // hafif el kamerası salınımı
      yol.p = yol.p.map((v, j) => v + Math.sin(gercek * (0.4 + j * 0.17) + j) * 0.004);
      kameraUygula(ctx.kamera, yol);
    }
  };
}

/* ---------------------------------------------------------------- film tanımı */
const bolumler = BOLUMLER.map(b => ({ ad: b.ad, metin: b.metin, sure: b.sure, rozet: b.rozet, panel: b.panel, panelGenis: b.panelGenis,
  no_etiket: b.no ? `Abdest · ${b.no}. adım` : 'Abdest' }));

const DEGERLENDIRME = [
  { tur: 'sirala', baslik: 'Abdestin aşamalarını sırala', yonerge: 'Kartları sürükle ya da ▲▼ ile doğru sıraya koy.',
    ogeler: ['Niyet etmek', 'Elleri bileklere kadar yıkamak', 'Ağza su vermek', 'Burna su vermek', 'Yüzü yıkamak', 'Kolları dirseklerle birlikte yıkamak', 'Başı meshetmek', 'Kulakları meshetmek', 'Ayakları topuklarla birlikte yıkamak'] },
  { tur: 'coklu', baslik: 'Abdestin farzlarını bul', soru: 'Aşağıdakilerden abdestin FARZI olanların hepsini seç.',
    ogeler: [
      { m: 'Yüzü yıkamak', d: true, a: 'Yüzü yıkamak abdestin farzıdır.' },
      { m: 'Kolları dirseklerle birlikte yıkamak', d: true, a: 'Kolları dirseklerle birlikte yıkamak farzdır.' },
      { m: 'Başın dörtte birini meshetmek', d: true, a: 'Başın en az dörtte birini meshetmek farzdır.' },
      { m: 'Ayakları topuklarla birlikte yıkamak', d: true, a: 'Ayakları topuklarla birlikte yıkamak farzdır.' },
      { m: 'Ağza su vermek', d: false, a: 'Ağza su vermek sünnettir; farz değildir.' },
      { m: 'Burna su vermek', d: false, a: 'Burna su vermek sünnettir; farz değildir.' },
      { m: 'Kulakları meshetmek', d: false, a: 'Kulakları meshetmek sünnettir.' },
      { m: 'Elleri bileklere kadar yıkamak', d: false, a: 'Abdeste elleri yıkayarak başlamak sünnettir.' }] },
  { tur: 'dy', baslik: 'Yanlış uygulamayı tespit et', yonerge: 'Her uygulama için Doğru ya da Yanlış seç.',
    ifadeler: [
      { i: 'Ayşe kollarını yıkarken dirseklerini yıkamadı.', d: false, a: 'Dirsekler de yıkanmalıdır; kolları dirseklerle birlikte yıkamak farzdır.' },
      { i: 'Emre başını meshederken ıslak elini başının üzerinde gezdirdi.', d: true, a: 'Mesh, ıslak eli baş üzerinde gezdirmektir.' },
      { i: 'Zeynep yüzünü yıkarken çenesinin altını kuru bıraktı.', d: false, a: 'Yüz, alından çene altına kadar yıkanmalıdır.' },
      { i: 'Ali ayaklarını yıkarken topuklarını da yıkadı.', d: true, a: 'Ayaklar topuklarla birlikte yıkanır.' },
      { i: 'Elif ayaklarını yıkadıktan sonra yüzünü yıkadı.', d: false, a: 'Abdestte sıra gözetilir: yüz, kollar, baş, en son ayaklar.' }] },
  { tur: 'coktan', baslik: 'Kavramı bul', soru: 'Islak eli baş üzerinde gezdirmeye ne ad verilir?', secenekler: ['Mesh', 'Gusül', 'Teyemmüm', 'Niyet'], dogru: 0,
    yanlisAciklama: { 1: 'Gusül, bütün bedeni yıkayarak yapılan temizliktir.', 2: 'Teyemmüm, su bulunmadığında temiz toprakla yapılır.', 3: 'Niyet, yapılacak ibadeti kalben istemektir.' },
    aciklama: 'Abdestte başa ve kulaklara mesh yapılır.' },
  { tur: 'coktan', baslik: 'Abdestin önemi', soru: 'Peygamberimiz "Cennetin anahtarı namaz, namazın anahtarı ise …" buyurmuştur. Boşluğa ne gelmelidir?', secenekler: ['abdesttir', 'oruçtur', 'zekâttır', 'ezandır'], dogru: 0,
    aciklama: 'Hadis: "Cennetin anahtarı namaz, namazın anahtarı ise abdesttir." (Tirmizî)' }
];

const film = new Film({
  kap: document.getElementById('film'),
  baslik: 'Abdest Nasıl Alınır?', altBaslik: '5. Sınıf · Namaz ünitesi · 3B eğitim animasyonu',
  simge: '💧', aciklama: 'Abdestin alınışını gerçekçi bir abdest alma yerinde, adım adım ve yakın çekimlerle izle. Farzlar ayrıca işaretlenir.',
  geri: '../../din-kulturu-tum-siniflar.html', sesKlasoru: 'ses/',
  sahneler: [{ id: 'abdest', ad: 'Abdest', bolumler, kur }],
  degerlendirme: DEGERLENDIRME
});
// zaman çizelgesindeki sahne işaretleri bölüm başlarında görünsün
film.sahneler[0].bolumler.forEach(() => {});
film.yukle();
