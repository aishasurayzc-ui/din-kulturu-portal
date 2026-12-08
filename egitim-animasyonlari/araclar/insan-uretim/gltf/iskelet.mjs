// glTF iskeletini filmin düzenine çevirir: kemik dönüşleri birim (yalnız öteleme), bağlama matrisleri yeniden.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptEncoder } from 'meshoptimizer';
import { quantize, meshopt, reorder, textureCompress, prune, dedup } from '@gltf-transform/functions';
import sharp from 'sharp';
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const [,, inp, out, boyut = '1024'] = process.argv;
const doc = await io.read(inp);
const root = doc.getRoot();
const skin = root.listSkins()[0], J = skin.listJoints();
const dunya = new Map(J.map(j => [j, j.getWorldMatrix().slice(12, 15)]));
for (const j of J){
  const w = dunya.get(j), p = j.getParentNode(), pw = p && dunya.has(p) ? dunya.get(p) : (p ? p.getWorldMatrix().slice(12, 15) : [0, 0, 0]);
  j.setRotation([0, 0, 0, 1]).setScale([1, 1, 1]).setTranslation([w[0] - pw[0], w[1] - pw[1], w[2] - pw[2]]);
}
// köke kadar ebeveynler de birim olmalı
for (const n of root.listNodes()) if (!J.includes(n) && n.listChildren().some(c => J.includes(c))) n.setRotation([0, 0, 0, 1]).setScale([1, 1, 1]).setTranslation([0, 0, 0]);
const ibm = new Float32Array(J.length * 16);
J.forEach((j, i) => { const w = dunya.get(j); ibm.set([1,0,0,0, 0,1,0,0, 0,0,1,0, -w[0],-w[1],-w[2],1], i * 16); });
skin.getInverseBindMatrices().setArray(ibm);
// mesh düğümleri de birim (deri bağlama sahne kökünde)
for (const n of root.listNodes()) if (n.getMesh()) n.setRotation([0,0,0,1]).setScale([1,1,1]).setTranslation([0,0,0]);
const B = +boyut;
await doc.transform(dedup(), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [B, B], quality: 80, pattern: /skinned|skin/i }),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [B / 2, B / 2], quality: 80, pattern: /^(?!.*(skinned|skin)).*$/i }),
  reorder({ encoder: MeshoptEncoder }), quantize(), meshopt({ encoder: MeshoptEncoder }));
await io.write(out, doc);
console.log('ok', out, J.map(j => j.getName()).slice(0, 6).join(','));
