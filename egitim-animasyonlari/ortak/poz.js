/* Poz tarifleri: FK (kalça/gövde/baş) + IK (eller, ayaklar) karışımı.
   Tarif = { fk:{kalca:[dx,dy,dz], kalcaRot:[x,y,z], govde:[x,y,z], bas:[x,y,z]}, ik:(k)=>({sag,sol,ayakSag,ayakSol}) }
   El hedefi: { p:[avuç merkezi], k:[dirsek kutbu], f:[parmak yönü], n:[avuç yönü], parmak }
   Ayak hedefi: { p:[ayak bileği], k:[diz kutbu], a:{x,y,z,parmak} } — hepsi karakter uzayında. */
import * as THREE from 'three';
import { karis } from './insan.js';

const V = (a) => new THREE.Vector3(...a);
/** kemiğe göre nokta (kemik yerel ofseti) -> karakter uzayı dizi */
export function KN(k, kemik, off = [0, 0, 0]){
  const w = k.kemik[kemik].localToWorld(V(off));
  return k.model.worldToLocal(w).toArray();
}
/** kemiğe göre yön -> karakter uzayı */
export function KY(k, kemik, yon){
  const q = k.kemik[kemik].getWorldQuaternion(new THREE.Quaternion());
  const mq = k.model.getWorldQuaternion(new THREE.Quaternion()).invert();
  return V(yon).applyQuaternion(q).applyQuaternion(mq).normalize().toArray();
}
export const ara = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const topla = (a, b) => a.map((v, i) => v + b[i]);

function elUygula(k, yan, e){
  if(!e) return;
  const f = V(e.f || [0, -1, 0.2]).normalize(), n = V(e.n || [0, 0, 1]).normalize();
  // avuç merkezinden bilek noktasına
  const bilek = V(e.p).sub(f.clone().multiplyScalar(e.uzak ?? 0.072)).sub(n.clone().multiplyScalar(0.018));
  k.kol(yan, bilek.toArray(), e.k || [yan === 'L' ? 0.6 : -0.6, 0.3, -0.4], { f: f.toArray(), n: n.toArray() });
  if(e.parmak != null) k.parmak(yan, e.parmak, e.acilim || 0);
}
function ayakUygula(k, yan, a){ if(a) k.bacak(yan, a.p, a.k, a.a); }

/** iki tarifi w oranında karıştırıp uygula (t: tarif içi zaman) */
export function uygula(k, A, B = null, w = 0, t = 0, tB = 0){
  k.sifirla();
  const fa = A.fk || {}, fb = B ? (B.fk || {}) : fa;
  const fk = B ? karis(Object.assign({ kalca: [0, 0, 0], kalcaRot: [0, 0, 0], govde: [0, 0, 0], bas: [0, 0, 0] }, fa),
    Object.assign({ kalca: [0, 0, 0], kalcaRot: [0, 0, 0], govde: [0, 0, 0], bas: [0, 0, 0] }, fb), w) : fa;
  if(fk.kalca) k.kalca(...fk.kalca);
  if(fk.kalcaRot) k.dondur('Hips', ...fk.kalcaRot);
  if(fk.govde) k.govde(...fk.govde);
  if(fk.bas) k.bas(...fk.bas);
  if(fk.omuz){ k.dondur('ShoulderL', ...fk.omuz); k.dondur('ShoulderR', fk.omuz[0], -fk.omuz[1], -fk.omuz[2]); }
  k.guncelle();
  const hesapla = () => {
    let ia = A.ik ? A.ik(k, t) : {};
    if(B){ const ib = B.ik ? B.ik(k, tB) : {}; ia = karis(ia, ib, w); for(const kk in ib) if(!(kk in ia)) ia[kk] = ib[kk]; }
    return ia;
  };
  // önce bacaklar (eller dizlere/uyluklara göre konumlanabilsin), sonra eller
  let ia = hesapla();
  ayakUygula(k, 'L', ia.ayakSol); ayakUygula(k, 'R', ia.ayakSag);
  k.guncelle();
  ia = hesapla();
  elUygula(k, 'L', ia.sol); elUygula(k, 'R', ia.sag);
  if(A.son) A.son(k, t);
  k.guncelle();
}
