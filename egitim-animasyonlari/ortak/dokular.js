/* =====================================================================
   Prosedürel dokular (tuval ile üretilir; dış dosya gerektirmez)
   mermer, halı, kumaş dokuması, gözenek, saç, göz, kum, kaya, karo, desen
===================================================================== */
import * as THREE from 'three';

/* ---------- gürültü */
function hash(x, y, s){ let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function deger(x, y, s, P){
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const w = (a, b) => hash(((a % P) + P) % P, ((b % P) + P) % P, s);
  return (w(xi, yi) * (1 - u) + w(xi + 1, yi) * u) * (1 - v) + (w(xi, yi + 1) * (1 - u) + w(xi + 1, yi + 1) * u) * v;
}
export function fbm(x, y, s = 1, okt = 5, P = 1 << 20){
  let a = 0.5, f = 1, t = 0;
  for(let i = 0; i < okt; i++){ t += a * deger(x * f, y * f, s + i * 17, P * f); a *= 0.5; f *= 2; }
  return t;
}

function tuval(w, h = w){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function doku(c, tekrar = 1, srgb = true){
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tekrar, tekrar);
  t.anisotropy = 8; if(srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** yükseklik fonksiyonundan normal haritası (döşenebilir) */
function normalHarita(N, yf, guc = 2){
  const H = new Float32Array(N * N);
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++) H[y * N + x] = yf(x, y);
  const c = tuval(N), g = c.getContext('2d'), im = g.createImageData(N, N);
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
    const h = (xx, yy) => H[((yy + N) % N) * N + ((xx + N) % N)];
    const dx = (h(x + 1, y) - h(x - 1, y)) * guc, dy = (h(x, y + 1) - h(x, y - 1)) * guc;
    const l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4;
    im.data[i] = (-dx / l * 0.5 + 0.5) * 255; im.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; im.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return doku(c, 1, false);
}

let _D = null;
export function dokular(){
  if(_D) return _D;
  const D = {};
  D.gozenek = normalHarita(256, (x, y) => fbm(x / 6, y / 6, 3, 3, 256 / 6 | 0) * 0.7 + fbm(x / 2, y / 2, 9, 2, 128) * 0.3, 3);
  D.gozenek.repeat.set(6, 6);
  D.dokuma = normalHarita(256, (x, y) => {
    const a = Math.sin(x * Math.PI / 4) * 0.5 + 0.5, b = Math.sin(y * Math.PI / 4) * 0.5 + 0.5;
    const s = ((Math.floor(x / 8) + Math.floor(y / 8)) & 1) ? a : b;
    return s * 0.6 + fbm(x / 16, y / 16, 5, 3, 16) * 0.8;
  }, 1.4);
  D.dokuma.repeat.set(5, 5);
  D.sac = normalHarita(256, (x, y) => fbm(x / 1.5, y / 22, 7, 3, 170) + Math.sin(x * 0.9) * 0.15, 2.5);
  D.sac.repeat.set(3, 3);
  D.orgu = normalHarita(128, (x, y) => { const a = Math.sin(x * Math.PI / 4) * Math.sin(y * Math.PI / 4); return Math.abs(a); }, 2);
  D.orgu.repeat.set(10, 10);
  const gozler = {};
  D.goz = iris => {
    if(gozler[iris]) return gozler[iris];
    const N = 256, c = tuval(N), g = c.getContext('2d');
    g.fillStyle = '#f1ece6'; g.fillRect(0, 0, N, N);
    const r = N / 2;
    // sklera damar ve gölge
    const gr = g.createRadialGradient(r, r, N * 0.08, r, r, N * 0.5);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(230,200,190,0.25)'); gr.addColorStop(1, 'rgba(150,110,100,0.6)');
    g.fillStyle = gr; g.fillRect(0, 0, N, N);
    const ir = N * 0.108;
    const ic = new THREE.Color(iris);
    const ig = g.createRadialGradient(r, r, ir * 0.25, r, r, ir);
    ig.addColorStop(0, '#' + ic.clone().multiplyScalar(0.5).getHexString());
    ig.addColorStop(0.55, '#' + ic.getHexString());
    ig.addColorStop(0.9, '#' + ic.clone().multiplyScalar(0.7).getHexString());
    ig.addColorStop(1, '#1a120c');
    g.fillStyle = ig; g.beginPath(); g.arc(r, r, ir, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,230,190,0.18)'; g.lineWidth = 1;
    for(let i = 0; i < 90; i++){ const a = i / 90 * Math.PI * 2; g.beginPath(); g.moveTo(r + Math.cos(a) * ir * 0.35, r + Math.sin(a) * ir * 0.35); g.lineTo(r + Math.cos(a + 0.05) * ir * 0.95, r + Math.sin(a + 0.05) * ir * 0.95); g.stroke(); }
    g.fillStyle = '#050403'; g.beginPath(); g.arc(r, r, ir * 0.38, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(r - ir * 0.28, r - ir * 0.3, ir * 0.12, 0, Math.PI * 2); g.fill();
    return (gozler[iris] = doku(c));
  };
  _D = D;
  return D;
}

/* ---------- çevre dokuları (renk + isteğe bağlı normal) */
export function mermer({ taban = '#efece6', damar = '#9a948b', N = 512, olcek = 3, tohum = 1, tekrar = 1 } = {}){
  const c = tuval(N), g = c.getContext('2d'), im = g.createImageData(N, N);
  const a = new THREE.Color(taban), b = new THREE.Color(damar);
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
    const u = x / N * olcek, v = y / N * olcek, P = olcek;
    const n = fbm(u * 2, v * 2, tohum, 6, P * 2);
    const vein = Math.abs(Math.sin((u * 1.3 + v * 0.7 + n * 3.2) * Math.PI));
    const k = Math.pow(1 - vein, 9) * 0.85 + (fbm(u * 8, v * 8, tohum + 5, 3, P * 8) - 0.5) * 0.08;
    const i = (y * N + x) * 4;
    im.data[i] = (a.r + (b.r - a.r) * k) * 255; im.data[i + 1] = (a.g + (b.g - a.g) * k) * 255; im.data[i + 2] = (a.b + (b.b - a.b) * k) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return doku(c, tekrar);
}

export function gurultuRenk({ a = '#c8a77a', b = '#a7855a', N = 256, olcek = 6, tohum = 3, okt = 5, tekrar = 1, kontrast = 1.4 } = {}){
  const c = tuval(N), g = c.getContext('2d'), im = g.createImageData(N, N);
  const A = new THREE.Color(a), B = new THREE.Color(b);
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
    let k = fbm(x / N * olcek, y / N * olcek, tohum, okt, olcek); k = THREE.MathUtils.clamp((k - 0.5) * kontrast + 0.5, 0, 1);
    const i = (y * N + x) * 4;
    im.data[i] = (A.r + (B.r - A.r) * k) * 255; im.data[i + 1] = (A.g + (B.g - A.g) * k) * 255; im.data[i + 2] = (A.b + (B.b - A.b) * k) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return doku(c, tekrar);
}
export function gurultuNormal({ N = 256, olcek = 8, tohum = 4, guc = 3, tekrar = 1 } = {}){
  const t = normalHarita(N, (x, y) => fbm(x / N * olcek, y / N * olcek, tohum, 5, olcek), guc);
  t.repeat.set(tekrar, tekrar); return t;
}

/** seramik karo (abdesthane duvarı) */
export function karo({ renk = '#e9e4da', derz = '#bdb6aa', N = 512, adet = 4, tekrar = 1 } = {}){
  const c = tuval(N), g = c.getContext('2d');
  g.fillStyle = derz; g.fillRect(0, 0, N, N);
  const s = N / adet;
  for(let i = 0; i < adet; i++) for(let k = 0; k < adet; k++){
    const col = new THREE.Color(renk).offsetHSL(0, 0, (hash(i, k, 7) - 0.5) * 0.03);
    g.fillStyle = '#' + col.getHexString(); g.fillRect(i * s + 2, k * s + 2, s - 4, s - 4);
    const gr = g.createLinearGradient(i * s, k * s, i * s + s, k * s + s);
    gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.05)');
    g.fillStyle = gr; g.fillRect(i * s + 2, k * s + 2, s - 4, s - 4);
  }
  return doku(c, tekrar);
}
export function karoNormal({ N = 256, adet = 4, tekrar = 1 } = {}){
  const s = N / adet;
  const t = normalHarita(N, (x, y) => { const a = Math.min(x % s, s - (x % s), y % s, s - (y % s)); return Math.min(a, 3) / 3; }, 1.5);
  t.repeat.set(tekrar, tekrar); return t;
}

/** cami halısı: kırmızı zemin, saf saf seccade düzeni ve bordür motifi */
export function hali({ N = 1024, zemin = '#8c1c23', motif = '#c9a253', koyu = '#4a0d12', saf = 4 } = {}){
  const c = tuval(N), g = c.getContext('2d');
  g.fillStyle = zemin; g.fillRect(0, 0, N, N);
  const h = N / saf;
  for(let i = 0; i < saf; i++){
    const y = i * h;
    g.fillStyle = koyu; g.fillRect(0, y, N, h * 0.07);
    g.fillStyle = motif; g.fillRect(0, y + h * 0.07, N, h * 0.012);
    const w = N / 4;
    for(let k = 0; k < 4; k++){
      const x = k * w;
      g.strokeStyle = motif; g.lineWidth = 3;
      g.beginPath();                                    // mihrap kemeri biçimli seccade alanı
      g.moveTo(x + w * 0.12, y + h * 0.95); g.lineTo(x + w * 0.12, y + h * 0.36);
      g.quadraticCurveTo(x + w * 0.12, y + h * 0.16, x + w * 0.5, y + h * 0.12);
      g.quadraticCurveTo(x + w * 0.88, y + h * 0.16, x + w * 0.88, y + h * 0.36);
      g.lineTo(x + w * 0.88, y + h * 0.95); g.stroke();
      g.fillStyle = 'rgba(201,162,83,0.22)';
      for(let m = 0; m < 3; m++){
        const cx = x + w * 0.5, cy = y + h * (0.42 + m * 0.18);
        g.beginPath(); g.moveTo(cx, cy - 18); g.lineTo(cx + 16, cy); g.lineTo(cx, cy + 18); g.lineTo(cx - 16, cy); g.closePath(); g.fill();
      }
    }
  }
  // lif dokusu
  const im = g.getImageData(0, 0, N, N);
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
    const i = (y * N + x) * 4, n = (hash(x, y, 11) - 0.5) * 22 + (fbm(x / 40, y / 40, 2, 3, 26) - 0.5) * 18;
    im.data[i] += n; im.data[i + 1] += n * 0.7; im.data[i + 2] += n * 0.7;
  }
  g.putImageData(im, 0, 0);
  return doku(c, 1);
}

/** geometrik altın şerit deseni (yazı içermez) */
export function serit({ N = 1024, H = 128, zemin = '#0b0b0b', altin = '#c9a24a' } = {}){
  const c = tuval(N, H), g = c.getContext('2d');
  g.fillStyle = zemin; g.fillRect(0, 0, N, H);
  g.strokeStyle = altin; g.fillStyle = altin;
  g.lineWidth = 3; g.strokeRect(4, 6, N - 8, H - 12);
  g.lineWidth = 2;
  for(let x = 0; x < N; x += 64){
    const cx = x + 32, cy = H / 2;
    g.beginPath();
    for(let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2, r = k % 2 ? 14 : 30; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    g.closePath(); g.stroke();
    g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(x, cy); g.bezierCurveTo(x + 10, cy - 30, x + 54, cy + 30, x + 64, cy); g.stroke();
  }
  const t = doku(c, 1); t.repeat.set(1, 1); return t;
}
/** Kâbe örtüsü: siyah, ince jakar dokulu */
export function kisve({ N = 512 } = {}){
  const c = tuval(N), g = c.getContext('2d'), im = g.createImageData(N, N);
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
    const i = (y * N + x) * 4;
    const p = (Math.sin(x / N * Math.PI * 16) * Math.sin(y / N * Math.PI * 16));
    const v = 10 + (p > 0.55 ? 9 : 0) + (hash(x, y, 3) - 0.5) * 6;
    im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return doku(c, 1);
}
/** gökyüzü kubbesi için dikey renk geçişi */
export function gokGecis(ust = '#5d8fd0', orta = '#b7d3ee', alt = '#f2e6d2'){
  const c = tuval(4, 256), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, ust); gr.addColorStop(0.55, orta); gr.addColorStop(1, alt);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** dünya yüzeyi (yörüngeden görünüm): prosedürel kıta/okyanus, Arap Yarımadası yaklaşık konumu belirgin */
export function dunyaDoku({ W = 1024, H = 512 } = {}){
  const c = tuval(W, H), g = c.getContext('2d'), im = g.createImageData(W, H);
  const kara = (lon, lat) => {
    // kaba kıta kütleleri: Afrika, Avrasya, Arap Yarımadası, Amerika, Avustralya (enlem/boylam elips)
    const E = (l0, b0, rl, rb) => 1 - (((lon - l0) / rl) ** 2 + ((lat - b0) / rb) ** 2);
    let v = Math.max(E(20, 5, 26, 34), E(60, 52, 75, 22), E(95, 30, 38, 22), E(45, 23, 12, 11), E(-100, 45, 32, 22),
      E(-60, -15, 18, 30), E(134, -25, 19, 11), E(-40, 72, 18, 8), E(10, 48, 18, 8), E(78, 20, 9, 12));
    v += (fbm((lon + 180) / 18, (lat + 90) / 18, 4, 5, 20) - 0.5) * 0.9;
    return v;
  };
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    const lon = x / W * 360 - 180, lat = 90 - y / H * 180;
    const k = kara(lon, lat), i = (y * W + x) * 4;
    let r, gg, b;
    if(k > 0){
      const col = Math.abs(lat) > 65 ? [235, 238, 240] : (Math.abs(lat - 22) < 14 && lon > -20 && lon < 75) ? [196, 160, 110] : [86 + fbm(lon / 6, lat / 6, 8, 3) * 60, 118, 70];
      [r, gg, b] = col;
      const n = fbm(lon / 3, lat / 3, 6, 4) * 40 - 20; r += n; gg += n; b += n;
    } else { const d = Math.max(0, 1 + k) ; r = 16 + d * 18; gg = 52 + d * 40; b = 104 + d * 50; }
    im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function bulutDoku({ W = 1024, H = 512 } = {}){
  const c = tuval(W, H), g = c.getContext('2d'), im = g.createImageData(W, H);
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    const v = fbm(x / W * 12, y / H * 6, 21, 6, 12); const a = THREE.MathUtils.clamp((v - 0.52) * 4, 0, 1);
    const i = (y * W + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 230;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
