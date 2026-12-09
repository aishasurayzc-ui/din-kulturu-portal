// Abdest karakteri (2026-12-08): basa-bagla.mjs ile aynı, ama göz ve kirpik BAĞLANMAZ (göz/kapak kemikleriyle hareket ederler).
// Kullanım: node basa-bagla.mjs giris.glb cikis.glb
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { dequantize, quantize, meshopt, transformMesh } from '@gltf-transform/functions';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [g, c] = process.argv.slice(2); const d = await io.read(g); const kok = d.getRoot();
await d.transform(dequantize());
let n = 0;
const govde = kok.listNodes().find(x => x.getSkin() && x.getMesh());
const deri = govde.getSkin(), bas = deri.listJoints().findIndex(j => j.getName() === 'Head');
if(bas < 0) throw new Error('Head yok');
const tampon = kok.listBuffers()[0];
// gövde derisinin ters bağlama matrisleri nicemleme (quantize) ölçeğini içerir; baş parçaları için gerçek matrislerle yeni deri
const ters = (m) => { const [a,b,c,,e,f,g,,i,j,k,,x,y,z] = m; if(Math.abs(a-1)+Math.abs(f-1)+Math.abs(k-1)+Math.abs(b)+Math.abs(c)+Math.abs(e)+Math.abs(g)+Math.abs(i)+Math.abs(j) > 1e-4) throw new Error('eklem dönüşlü'); return [1,0,0,0, 0,1,0,0, 0,0,1,0, -x,-y,-z,1]; };
const ibm = new Float32Array(deri.listJoints().length * 16); deri.listJoints().forEach((j, i) => ibm.set(ters(j.getWorldMatrix()), i * 16));
const basDeri = d.createSkin('bas').setSkeleton(deri.getSkeleton()).setInverseBindMatrices(d.createAccessor().setType('MAT4').setArray(ibm).setBuffer(tampon));
deri.listJoints().forEach(j => basDeri.addJoint(j));
for(const dug of kok.listNodes()){
  const m = dug.getMesh(); if(!m || dug.getSkin()) continue;
  if(!m.listPrimitives().some(p => /^mh_(sac|kas|sakal)/.test(p.getMaterial()?.getName() || ''))) continue;
  for(const p of m.listPrimitives()){
    const say = p.getAttribute('POSITION').getCount();
    const J = new Uint8Array(say * 4), W = new Float32Array(say * 4);
    for(let i = 0; i < say; i++){ J[i * 4] = bas; W[i * 4] = 1; }
    p.setAttribute('JOINTS_0', d.createAccessor().setType('VEC4').setArray(J).setBuffer(tampon));
    p.setAttribute('WEIGHTS_0', d.createAccessor().setType('VEC4').setArray(W).setBuffer(tampon));
  }
  transformMesh(m, dug.getWorldMatrix()); dug.setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]).setScale([1, 1, 1]);
  dug.setSkin(basDeri); n++;
}
await d.transform(quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(c, d); console.log(c, 'düzeltilen parça', n);
