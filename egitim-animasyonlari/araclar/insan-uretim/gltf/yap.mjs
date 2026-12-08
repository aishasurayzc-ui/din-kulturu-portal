import { build } from 'esbuild'; import path from 'path';
const kok = 'C:/Users/LENOVO THİNKPAD E14/Desktop/ayşe yazıcı/egitim-animasyonlari'; const vendor = path.join(kok, 'ortak/vendor');
const eklenti = { name: 'three-yerel', setup(b){
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(vendor, 'three.module.min.js') }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(vendor, 'addons', a.path.replace('three/addons/', '')) }));
} };
const [giris, cikis] = process.argv.slice(2);
await build({ entryPoints: [giris], bundle: true, format: 'iife', minify: true, target: 'es2020', outfile: cikis, plugins: [eklenti], legalComments: 'eof', logLevel: 'warning' });
console.log('ok', cikis);
