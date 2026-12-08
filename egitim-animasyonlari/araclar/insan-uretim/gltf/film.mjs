import puppeteer from 'puppeteer-core';
const [,, url, cikis, ...zamanlar] = process.argv;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--window-size=1280,720'] });
const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 });
const hatalar = []; p.on('pageerror', e => hatalar.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') hatalar.push(m.type() + ' ' + m.text().slice(0, 200)); });
for (const t of zamanlar) {
  const t0 = Date.now();
  await p.goto(url + '?t=' + t, { waitUntil: 'load' });
  try { await p.waitForFunction(() => { const a = document.querySelector('.fo-acilis'); const y = document.querySelector('.fo-yukleme'); return a && a.hidden && (!y || y.hidden); }, { timeout: 240000, polling: 1000 }); } catch (e) { hatalar.push('zaman aşımı t=' + t); }
  await new Promise(r => setTimeout(r, 2500));
  await p.screenshot({ path: cikis + '_' + t + '.png' });
  console.log('t=' + t, 'süre', ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
console.log([...new Set(hatalar)].slice(0, 15).join('\n'));
await b.close();
