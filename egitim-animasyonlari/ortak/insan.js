/* =====================================================================
   DKAB Eğitim Animasyonları — İnsan karakteri, malzemeler, poz ve IK
   Modeller: ortak/modeller/*.glb (iskeletli, A-poz bağlama, kemik
   dönüşleri bağlamada birim). Karakter +Z yönüne bakar, birim metre.
===================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { dokular } from './dokular.js';

const yukleyici = new GLTFLoader();
yukleyici.setMeshoptDecoder(MeshoptDecoder);
const onbellek = new Map();
function gomuluModel(url){
  const ad = url.split('/').pop().replace('.glb', '');
  const b64 = window.DKAB_MODEL && window.DKAB_MODEL[ad];
  if(!b64) return null;
  const ikili = atob(b64), dizi = new Uint8Array(ikili.length);
  for(let i = 0; i < ikili.length; i++) dizi[i] = ikili.charCodeAt(i);
  return yukleyici.parseAsync(dizi.buffer, '');
}
export function modelYukle(url){
  if(!onbellek.has(url)) onbellek.set(url, (gomuluModel(url) || yukleyici.loadAsync(url)).then(g => {
    g.scene.traverse(o => {
      if(!o.isMesh) return;
      if(/^mh_/.test(o.material.name)) return;   // gerçekçi (MakeHuman) modellerin kendi normalleri ve dokuları korunur
      o.geometry.computeVertexNormals();
      if(o.material.name === 'goz') gozUV(o.geometry);
    });
    return g;
  }));
  return onbellek.get(url);
}

/* göz küresi UV'si: ön kutup (iris) dokunun merkezine gelir (sıkıştırmadan bağımsız) */
function gozUV(geo){
  const p = geo.attributes.position, n = p.count;
  let mx = 0; for(let i = 0; i < n; i++) mx += p.getX(i); mx /= n;
  const grup = [[], []];
  for(let i = 0; i < n; i++) grup[p.getX(i) > mx ? 0 : 1].push(i);
  const uv = new Float32Array(n * 2);
  for(const g of grup){
    if(!g.length) continue;
    const mn = [1e9, 1e9, 1e9], mk = [-1e9, -1e9, -1e9];
    for(const i of g){ const v = [p.getX(i), p.getY(i), p.getZ(i)]; for(let k = 0; k < 3; k++){ mn[k] = Math.min(mn[k], v[k]); mk[k] = Math.max(mk[k], v[k]); } }
    const c = mn.map((v, k) => (v + mk[k]) / 2);
    for(const i of g){
      const d = new THREE.Vector3(p.getX(i) - c[0], p.getY(i) - c[1], p.getZ(i) - c[2]).normalize();
      const th = Math.acos(THREE.MathUtils.clamp(d.z, -1, 1)), ph = Math.atan2(d.y, d.x);
      uv[i * 2] = 0.5 + 0.5 * (th / Math.PI) * Math.cos(ph); uv[i * 2 + 1] = 0.5 + 0.5 * (th / Math.PI) * Math.sin(ph);
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/* ------------------------------------------------------------ ten / saç paletleri */
export const TEN = {
  acik: '#e9c2a6', bugday: '#d9a57f', esmer: '#b97f58', koyu: '#8a5638', cokkoyu: '#5e3a26', sari: '#e5bd94'
};
export const SAC = { siyah: '#1b1512', kahve: '#3b2618', kumral: '#5c4030', kir: '#8d8a86', beyaz: '#cfcac4' };

const malzemeOnbellek = new Map();
function malzeme(ad, renk, ek = {}){
  const anahtar = ad + '|' + renk + '|' + JSON.stringify(ek);
  if(malzemeOnbellek.has(anahtar)) return malzemeOnbellek.get(anahtar);
  const D = dokular();
  let m;
  const c = new THREE.Color(renk);
  switch(ad){
    case 'deri':
      // 2026-12-07 gerçekçilik: turuncu-plastik parlaklık yerine doğal ten (hafif kanlanma, yumuşak yağ parlaması)
      m = new THREE.MeshPhysicalMaterial({ color: c, vertexColors: true, roughness: 0.6, metalness: 0,
        sheen: 0.18, sheenColor: new THREE.Color('#c8604a'), sheenRoughness: 0.7, specularIntensity: 0.55,
        normalMap: D.gozenek, normalScale: new THREE.Vector2(0.12, 0.12), clearcoat: 0.08, clearcoatRoughness: 0.6 });
      break;
    case 'goz':
      m = new THREE.MeshPhysicalMaterial({ map: D.goz(ek.iris || '#4a2e1a'), roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
      break;
    case 'sac': case 'sakal':
      { // 2026-12-07 gerçekçilik: kalın şeritli "kask" yerine ince telli, mat saç
        const ince = D.sac.clone(); ince.repeat.set(ad === 'sac' ? 11 : 8, ad === 'sac' ? 11 : 8); ince.needsUpdate = true;
        m = new THREE.MeshStandardMaterial({ color: c.clone().lerp(new THREE.Color('#6b5444'), 0.08), roughness: 0.78,
          normalMap: ince, normalScale: new THREE.Vector2(0.55, 0.55), envMapIntensity: 0.6 }); }
      break;
    case 'takke':
      m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, normalMap: D.orgu, normalScale: new THREE.Vector2(1.2, 1.2) });
      break;
    case 'corap': case 'ayakkabi': case 'sandal':
      m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
      break;
    default:   // kumaşlar
      m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.82, sheen: 0.6, sheenRoughness: 0.8,
        sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.4), normalMap: D.dokuma,
        normalScale: new THREE.Vector2(0.3, 0.3) });
  }
  m.name = ad;
  malzemeOnbellek.set(anahtar, m);
  return m;
}

/* 2026-12-08: gerçekçi insan modelleri (MakeHuman CC0 dokuları). Dokulu malzeme korunur, yalnızca
   ten/saç/kaş/kirpik için fiziksel ayarlar yapılır. Kopyalar aynı malzemeyi paylaşır. */
const gercekciOnbellek = new Map();
function gercekciMalzeme(m0){
  if(gercekciOnbellek.has(m0)) return gercekciOnbellek.get(m0);
  const ad = m0.name, map = m0.map, nmap = m0.normalMap;
  let m;
  if(/^mh_ten|^mh_govde/.test(ad)){
    m = new THREE.MeshPhysicalMaterial({ map, normalMap: nmap || null, color: m0.color, roughness: 0.55, metalness: 0,
      sheen: 0.12, sheenColor: new THREE.Color('#b85a44'), sheenRoughness: 0.75, specularIntensity: 0.5, clearcoat: 0.05, clearcoatRoughness: 0.55 });
  } else if(/^mh_(sac|kas|kirpik|sakal)/.test(ad)){
    m = new THREE.MeshStandardMaterial({ map, normalMap: nmap || null, color: m0.color, roughness: 0.7, metalness: 0,
      alphaTest: 0.35, transparent: false, side: THREE.DoubleSide, envMapIntensity: 0.6 });
  } else if(/^mh_goz/.test(ad)){
    m = new THREE.MeshPhysicalMaterial({ map, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 });
  } else {   // kumaşlar
    m = new THREE.MeshPhysicalMaterial({ map, normalMap: nmap || null, color: m0.color, roughness: 0.85, metalness: 0,
      sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide });
    if(m0.normalScale) m.normalScale.copy(m0.normalScale);
  }
  const r = m0.userData && m0.userData.renk;   // kumaş rengi (glTF extras)
  if(r){ m.color.setRGB(r[0], r[1], r[2], THREE.SRGBColorSpace); if(m.sheenColor) m.sheenColor.copy(m.color).lerp(new THREE.Color('#ffffff'), 0.25); }
  if(map) map.colorSpace = THREE.SRGBColorSpace;
  m.name = ad; gercekciOnbellek.set(m0, m); return m;
}

const SAG = 'R', SOL = 'L';
const ARM_ANG = 42 * Math.PI / 180;
/* bağlama pozundaki el ekseni (parmak yönü) ve avuç normali (karakter uzayında) */
function dinlenmeEl(yan){
  const s = yan === SOL ? 1 : -1;
  const f = new THREE.Vector3(Math.sin(ARM_ANG) * s, -Math.cos(ARM_ANG), 0);
  const n = new THREE.Vector3(-Math.cos(ARM_ANG) * s, -Math.sin(ARM_ANG), 0);
  return { f, n };
}
function bazdanQuat(f, n){
  const fx = f.clone().normalize();
  const nx = n.clone().sub(fx.clone().multiplyScalar(n.dot(fx))).normalize();
  const bx = new THREE.Vector3().crossVectors(fx, nx);
  const m = new THREE.Matrix4().makeBasis(fx, nx, bx);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const D2R = Math.PI / 180;

export class Insan {
  /**
   * @param gltf  modelYukle sonucu
   * @param o     { ten, sac, sakal, iris, renkler:{gomlek:'#..', pantolon:'#..', ...}, olcek }
   */
  constructor(gltf, o = {}){
    this.kok = new THREE.Group();
    this.model = SkeletonUtils.clone(gltf.scene);
    this.kok.add(this.model);
    const olcek = o.olcek || 1;
    this.model.scale.setScalar(olcek);
    this.olcek = olcek;
    this.kemik = {};
    this.dinlen = {};
    const renkler = Object.assign({ gomlek: '#cfd8dc', pantolon: '#37474f', takke: '#f3efe6', corap: '#3c3c3c',
      izar: '#f4f2ec', rida: '#f7f5f0', ortu: '#f2efe9', dress: '#e7dccb', sandal: '#5b4636', shoes: '#2c2621' }, o.renkler || {});
    this.model.traverse(n => {
      if(n.isBone){ this.kemik[n.name] = n; this.dinlen[n.name] = n.position.clone(); }
      if(n.isMesh){
        n.castShadow = true; n.receiveShadow = true; n.frustumCulled = false;
        const ad = n.material.name;
        if(/^mh_/.test(ad)){ n.material = gercekciMalzeme(n.material); if(/goz|kas|kirpik/.test(ad)) n.castShadow = false; return; }
        let m;
        if(ad === 'deri') m = malzeme('deri', o.ten || TEN.bugday);
        else if(ad === 'goz') m = malzeme('goz', '#ffffff', { iris: o.iris });
        else if(ad === 'sac') m = malzeme('sac', o.sac || SAC.siyah);
        else if(ad === 'sakal') m = malzeme('sakal', o.sakal || o.sac || SAC.siyah);
        else if(ad === 'takke') m = malzeme('takke', renkler.takke);
        else m = malzeme(ad === 'corap' ? 'corap' : ad === 'sandal' ? 'sandal' : ad, renkler[ad] || '#bbbbbb');
        n.material = m;
        if(ad === 'goz') n.castShadow = false;
      }
    });
    this.parmaklar = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
    this.tohum = 0; this.faz = 0;
    this.sifirla();
  }

  /* -------- temel */
  sifirla(){
    for(const k in this.kemik){ const b = this.kemik[k]; b.quaternion.identity(); b.position.copy(this.dinlen[k]); }
    this.kok.updateMatrixWorld(true);
  }
  guncelle(){ this.kok.updateMatrixWorld(true); }
  /** yerel Euler (derece), YXZ */
  dondur(ad, x = 0, y = 0, z = 0){
    const b = this.kemik[ad]; if(!b) return;
    b.quaternion.setFromEuler(new THREE.Euler(x * D2R, y * D2R, z * D2R, 'YXZ'));
  }
  dondurEkle(ad, x = 0, y = 0, z = 0){
    const b = this.kemik[ad]; if(!b) return;
    _q1.setFromEuler(new THREE.Euler(x * D2R, y * D2R, z * D2R, 'YXZ'));
    b.quaternion.multiply(_q1);
  }
  /** kalça konumu (karakter uzayında, metre; dinlenme konumuna göre fark) */
  kalca(dx = 0, dy = 0, dz = 0){
    const h = this.kemik.Hips; h.position.copy(this.dinlen.Hips).add(_v1.set(dx, dy, dz).divideScalar(1));
  }
  /** karakter uzayındaki noktayı dünya uzayına çevir */
  dunya(v){ return this.model.localToWorld(v.clone()); }
  kemikDunya(ad, hedef = new THREE.Vector3()){ return this.kemik[ad].getWorldPosition(hedef); }

  /* -------- iki kemikli IK */
  _yonelt(kemik, cocukYerel, hedefDunya){
    kemik.updateWorldMatrix(true, false);
    const Qw = kemik.getWorldQuaternion(_q1);
    const P = kemik.getWorldPosition(_v1);
    const simdi = _v2.copy(cocukYerel).normalize().applyQuaternion(Qw);
    const istek = _v3.copy(hedefDunya).sub(P).normalize();
    const dq = new THREE.Quaternion().setFromUnitVectors(simdi, istek);
    const yeniW = dq.multiply(Qw.clone());
    const ebeveynQ = kemik.parent.getWorldQuaternion(_q2);
    kemik.quaternion.copy(ebeveynQ.invert().multiply(yeniW));
    kemik.updateWorldMatrix(false, true);
  }
  _ik(ust, alt, uc, hedef, kutup){
    const a = this.kemik[ust], b = this.kemik[alt], c = this.kemik[uc];
    this.kok.updateMatrixWorld(true);
    const A = a.getWorldPosition(new THREE.Vector3());
    const B = b.getWorldPosition(new THREE.Vector3());
    const C = c.getWorldPosition(new THREE.Vector3());
    const la = A.distanceTo(B), lb = B.distanceTo(C);
    const yon = hedef.clone().sub(A);
    const d = THREE.MathUtils.clamp(yon.length(), Math.abs(la - lb) + 1e-3, la + lb - 1e-4);
    const n = yon.normalize();
    const cosA = THREE.MathUtils.clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1);
    const sinA = Math.sqrt(1 - cosA * cosA);
    const k = kutup.clone().sub(A); k.sub(n.clone().multiplyScalar(k.dot(n)));
    if(k.lengthSq() < 1e-8) k.set(0, 0, 1); k.normalize();
    const Bd = A.clone().add(n.clone().multiplyScalar(la * cosA)).add(k.multiplyScalar(la * sinA));
    this._yonelt(a, b.position, Bd);
    const T = A.clone().add(n.multiplyScalar(d));
    this._yonelt(b, c.position, T);
  }
  /** karakter-yerel koordinatlarla dünya noktası */
  yerel(x, y, z){ return this.model.localToWorld(new THREE.Vector3(x, y, z)); }

  /**
   * Kol IK. hedef/kutup: karakter uzayında [x,y,z] (metre, kalça konumundan bağımsız, zemin y=0).
   * el: { f:[x,y,z] parmak yönü, n:[x,y,z] avuç içi yönü } karakter uzayında
   */
  kol(yan, hedef, kutup, el){
    const T = this.yerel(...hedef), K = this.yerel(...kutup);
    this._ik('UpperArm' + yan, 'ForeArm' + yan, 'Hand' + yan, T, K);
    if(el) this.elYonu(yan, el.f, el.n);
  }
  elYonu(yan, f, n){
    const r = dinlenmeEl(yan);
    const q0 = bazdanQuat(r.f, r.n);
    const q1 = bazdanQuat(new THREE.Vector3(...f), new THREE.Vector3(...n));
    const rel = q1.multiply(q0.invert());                  // dinlenmeden hedefe (karakter uzayı)
    const kokQ = this.model.getWorldQuaternion(new THREE.Quaternion());
    const hedefW = kokQ.multiply(rel);
    const h = this.kemik['Hand' + yan];
    const ebeveyn = h.parent.getWorldQuaternion(new THREE.Quaternion());
    h.quaternion.copy(ebeveyn.invert().multiply(hedefW));
    h.updateWorldMatrix(false, true);
  }
  bacak(yan, hedef, kutup, ayak){
    const T = this.yerel(...hedef), K = this.yerel(...kutup);
    this._ik('UpLeg' + yan, 'Leg' + yan, 'Foot' + yan, T, K);
    const kokQ = this.model.getWorldQuaternion(new THREE.Quaternion());
    const rel = new THREE.Quaternion().setFromEuler(new THREE.Euler((ayak?.x || 0) * D2R, (ayak?.y || 0) * D2R, (ayak?.z || 0) * D2R, 'YXZ'));
    const f = this.kemik['Foot' + yan];
    const eb = f.parent.getWorldQuaternion(new THREE.Quaternion());
    f.quaternion.copy(eb.invert().multiply(kokQ.multiply(rel)));
    if(ayak?.parmak) this.dondur('Toe' + yan, ayak.parmak, 0, 0);
    f.updateWorldMatrix(false, true);
  }
  /** parmak kıvrımı: deger 0 (açık) .. 1 (yumruk); tek sayı ya da [başparmak, işaret, orta, yüzük, serçe] */
  parmak(yan, deger = 0.15, acilim = 0){
    const r = dinlenmeEl(yan);
    const eksen = new THREE.Vector3().crossVectors(r.f, r.n).normalize();
    const yay = new THREE.Vector3().copy(r.n);
    const dizi = Array.isArray(deger) ? deger : [deger * 0.6, deger, deger, deger, deger];
    this.parmaklar.forEach((ad, i) => {
      const v = dizi[i] ?? 0;
      for(let k = 1; k <= 3; k++){
        const b = this.kemik[ad + k + yan]; if(!b) continue;
        const aci = v * (k === 1 ? 70 : k === 2 ? 95 : 60) * D2R;
        if(ad === 'Thumb'){
          const te = new THREE.Vector3().copy(r.f).multiplyScalar(0.6).add(yay.clone().multiplyScalar(0.8)).normalize();
          b.quaternion.setFromAxisAngle(te, -aci * 0.55 * (yan === SOL ? 1 : -1));
        } else {
          b.quaternion.setFromAxisAngle(eksen, aci);
          if(k === 1 && acilim){
            const yanEksen = r.n.clone();
            b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(yanEksen, acilim * (i - 2) * 6 * D2R * (yan === SOL ? 1 : -1)));
          }
        }
      }
    });
  }
  /** göz kapağı / bakış yok; baş-boyun FK yardımcı */
  bas(x = 0, y = 0, z = 0){ this.dondur('Neck', x * 0.4, y * 0.4, z * 0.4); this.dondur('Head', x * 0.6, y * 0.6, z * 0.6); }
  govde(x = 0, y = 0, z = 0){ this.dondur('Spine', x * 0.45, y * 0.4, z * 0.4); this.dondur('Chest', x * 0.55, y * 0.6, z * 0.6); }
  nefes(t, siddet = 1){
    const s = Math.sin(t * 1.6) * 0.012 * siddet;
    this.dondurEkle('Chest', -s * 40, 0, 0);
  }

  /** yürüyüş döngüsü (FK). faz: 0..1, hiz: 0 dur .. 1 normal, kosu: true ise hafif koşu */
  yuru(faz, hiz = 1, kosu = false){
    const p = faz * Math.PI * 2, A = (kosu ? 1.35 : 1) * hiz;
    const kal = Math.sin(p * 2) * 0.012 * A;
    this.kalca(Math.sin(p) * 0.012 * A, -Math.abs(Math.cos(p)) * 0.02 * A + (kosu ? -0.03 : 0), 0);
    this.dondur('Hips', 0, Math.sin(p) * 6 * A, Math.sin(p) * 2.5 * A);
    this.dondur('Spine', (kosu ? 8 : 2) * hiz, -Math.sin(p) * 4 * A, 0);
    this.dondur('Chest', 0, -Math.sin(p) * 5 * A, -Math.sin(p) * 2 * A);
    for(const [yan, s] of [[SOL, 1], [SAG, -1]]){
      const q = p + (yan === SOL ? 0 : Math.PI);
      const ileri = Math.sin(q);
      this.dondur('UpLeg' + yan, -ileri * 24 * A - (kosu ? 8 : 0), 0, 0);
      const diz = Math.max(0, Math.sin(q + 1.9)) * 46 * A + 4;
      this.dondur('Leg' + yan, diz, 0, 0);
      this.dondur('Foot' + yan, -Math.max(0, Math.sin(q - 0.6)) * 18 * A + ileri * 6 * A, 0, 0);
      this.dondur('Shoulder' + yan, 0, 0, 0);
      this.dondur('UpperArm' + yan, ileri * 22 * A, 0, s * (-38 + (kosu ? 4 : 0)));
      this.dondur('ForeArm' + yan, -(14 + Math.max(0, ileri) * 18 * A + (kosu ? 40 : 0)), 0, 0);
      this.parmak(yan, 0.25);
    }
    this.bas(-3, Math.sin(p) * 2 * A, 0);
    return kal;
  }
  /** kolları rahat yana indir (A-pozdan doğal duruşa) */
  rahat(){
    for(const [yan, s] of [[SOL, 1], [SAG, -1]]){
      this.dondur('UpperArm' + yan, 4, 0, -s * 38);
      this.dondur('ForeArm' + yan, -10, 0, 0);
      this.dondur('Hand' + yan, 0, s * 8, 0);
      this.parmak(yan, 0.22);
    }
  }
}

/* ------------------------------------------------------------ yardımcılar */
export const yumusak = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
export const yumusak2 = t => { t = THREE.MathUtils.clamp(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
export function karis(a, b, t){
  if(Array.isArray(a)) return a.map((v, i) => typeof v === 'number' ? v + (b[i] - v) * t : karis(v, b[i], t));
  if(typeof a === 'number') return a + (b - a) * t;
  const o = {}; for(const k in a) o[k] = (k in b) ? karis(a[k], b[k], t) : a[k]; return o;
}
/** anahtar kareler: [{t, ...poz}] -> t anındaki karışık poz */
export function kareler(dizi, t, egri = yumusak2){
  if(t <= dizi[0].t) return dizi[0];
  for(let i = 0; i < dizi.length - 1; i++){
    const a = dizi[i], b = dizi[i + 1];
    if(t <= b.t){ const u = egri((t - a.t) / Math.max(1e-6, b.t - a.t)); return karis(a, b, u); }
  }
  return dizi[dizi.length - 1];
}
