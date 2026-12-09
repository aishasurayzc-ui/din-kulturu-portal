// Derleme: her film için tek dosyalık (file:// ile de çalışan) paket + gömülü modeller.
// Kullanım (Node 18+ ve esbuild gerekir):  node egitim-animasyonlari/derle.mjs
import { build } from 'esbuild';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const kok = path.dirname(fileURLToPath(import.meta.url));
const vendor = path.join(kok, 'ortak/vendor');
const threeEklenti = { name: 'three-yerel', setup(b){
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(vendor, 'three.module.min.js') }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(vendor, 'addons', a.path.replace('three/addons/', '')) }));
} };
const FILMLER = {
  abdest: ['erkek_abdest'],
  namaz: ['erkek_namaz'],
  hac: ['hac_erkek', 'hac_kadin', 'kal_erkek_a', 'kal_erkek_b', 'kal_erkek_c', 'kal_kadin_a', 'kal_kadin_b', 'uzak_erkek_a', 'uzak_erkek_b', 'uzak_erkek_c', 'uzak_kadin_a', 'uzak_kadin_b']
};
for(const [film, modeller] of Object.entries(FILMLER)){
  await build({ entryPoints: [path.join(kok, film, film + '.js')], bundle: true, format: 'iife', minify: true, target: 'es2020',
    outfile: path.join(kok, film, film + '.paket.js'), plugins: [threeEklenti], legalComments: 'eof', logLevel: 'warning' });
  const klasor = (film === 'hac' || film === 'abdest') ? 'ortak/modeller/gercek' : 'ortak/modeller';   // hac + abdest: gerçekçi modeller (2026-12-08)
  const govde = modeller.map(m => JSON.stringify(m) + ':"' + fs.readFileSync(path.join(kok, klasor, m + '.glb')).toString('base64') + '"').join(',\n');
  fs.writeFileSync(path.join(kok, film, 'modeller.js'), '/* gömülü 3B modeller (file:// ile çevrimdışı açılış için) — derle.mjs üretir */\nwindow.DKAB_MODEL=Object.assign(window.DKAB_MODEL||{},{\n' + govde + '\n});\n');
  console.log(film, 'tamam');
}
