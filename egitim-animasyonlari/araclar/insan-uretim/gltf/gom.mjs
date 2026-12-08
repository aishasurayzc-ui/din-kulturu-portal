import fs from 'fs';
const [out, ...files] = process.argv.slice(2);
fs.writeFileSync(out, 'window.DKAB_MODEL=Object.assign(window.DKAB_MODEL||{},{' + files.map(f => JSON.stringify(f.split('/').pop().replace('.glb','')) + ':"' + fs.readFileSync(f).toString('base64') + '"').join(',') + '});');
