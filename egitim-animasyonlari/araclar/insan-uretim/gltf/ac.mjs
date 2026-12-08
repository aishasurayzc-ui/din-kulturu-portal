import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const [,, inp, out] = process.argv;
const doc = await io.read(inp);
for (const n of doc.getRoot().listNodes()) {
  const m = n.getMesh(); if (!m) continue;
  const t = n.getTranslation(), s = n.getScale();
  for (const p of m.listPrimitives()) for (const sem of p.listSemantics()) {
    const a = p.getAttribute(sem); const arr = a.getArray(); const k = a.getElementSize();
    const f = new Float32Array(arr.length);
    const norm = a.getNormalized();
    const div = !norm ? 1 : arr instanceof Uint8Array ? 255 : arr instanceof Uint16Array ? 65535 : arr instanceof Int16Array ? 32767 : arr instanceof Int8Array ? 127 : 1;
    for (let i = 0; i < arr.length; i++) f[i] = arr[i] / div;
    if (sem === 'POSITION') for (let i = 0; i < f.length; i += 3) for (let j = 0; j < 3; j++) f[i+j] = f[i+j] * s[j] + t[j];
    if (sem.startsWith('JOINTS')) continue;
    if (sem === 'COLOR_0' || sem.startsWith('TEXCOORD') || sem === 'POSITION' || sem === 'NORMAL' || sem.startsWith('WEIGHTS')) { a.setArray(f); a.setNormalized(false); }
  }
  const sk = n.getSkin();
  if (sk) { const acc = sk.getInverseBindMatrices(); const A = acc.getArray().slice();
    // IBM_yeni = IBM_eski * M^-1 ;  M = T*S  ->  M^-1 = S^-1 * T^-1
    const Mi = [1/s[0],0,0,0, 0,1/s[1],0,0, 0,0,1/s[2],0, -t[0]/s[0],-t[1]/s[1],-t[2]/s[2],1];
    for (let o = 0; o < A.length; o += 16) { const B = A.slice(o, o+16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let v = 0; for (let k = 0; k < 4; k++) v += B[k*4+r] * Mi[c*4+k]; A[o+c*4+r] = v; } }
    acc.setArray(new Float32Array(A)); console.log('ibm fixed'); }
  n.setTranslation([0,0,0]); n.setScale([1,1,1]);
}
for (const e of doc.getRoot().listExtensionsUsed()) if (['EXT_meshopt_compression','KHR_mesh_quantization'].includes(e.extensionName)) e.dispose();
await io.write(out, doc);
