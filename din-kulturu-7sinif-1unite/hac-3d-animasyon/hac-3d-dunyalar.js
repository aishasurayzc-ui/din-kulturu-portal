/* Hac Yolculuğu – 3D Animasyon · 3B dünyalar, modeller ve karakterler
   (Three.js r158, klasik betik: file:// ile de çalışır)
   Din hassasiyeti: karakterler yüz ayrıntısı olmayan sade figürlerdir;
   hiçbir peygamber/şahsiyet tasvir edilmez; kurban sahnesinde kesim yoktur. */
(function(){
'use strict';
var T = window.THREE;
var D = window.HAC3D_DUNYA = {};
var PI = Math.PI;

/* ---------- küçük yardımcılar ---------- */
function rnd(seed){ var s = seed || 1; return function(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
D.rnd = rnd;
var matCache = {};
function M(hex, o){
  var k = hex + JSON.stringify(o || {});
  if(!matCache[k]) matCache[k] = new T.MeshStandardMaterial(Object.assign({color: hex, roughness: .85, metalness: 0}, o || {}));
  return matCache[k];
}
D.M = M;
function mesh(g, m){ var x = new T.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; return x; }
function tuval(w, h, ciz){ var c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); return c; }
function doku(c, rx, ry){
  var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  if(rx){ t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry || rx); }
  t.anisotropy = 4; return t;
}
D.tuval = tuval; D.doku = doku;

function gurultuDoku(r1, r2, n, rx, boy){
  var r = rnd(7);
  return doku(tuval(boy || 256, boy || 256, function(x, w, h){
    x.fillStyle = r1; x.fillRect(0, 0, w, h);
    for(var i = 0; i < n; i++){
      x.fillStyle = r2; x.globalAlpha = .08 + r() * .25;
      var s = 1 + r() * 3; x.fillRect(r() * w, r() * h, s, s);
    }
    x.globalAlpha = 1;
  }), rx);
}
function mermerDoku(){
  var r = rnd(11);
  return doku(tuval(512, 512, function(x, w, h){
    x.fillStyle = '#f3f1ec'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(160,160,170,.18)'; x.lineWidth = 1.2;
    for(var i = 0; i < 26; i++){
      x.beginPath(); var px = r() * w, py = r() * h; x.moveTo(px, py);
      for(var j = 0; j < 6; j++){ px += (r() - .5) * 90; py += (r() - .3) * 60; x.lineTo(px, py); }
      x.stroke();
    }
    x.strokeStyle = 'rgba(120,120,120,.10)'; x.lineWidth = 2;
    for(var k = 0; k <= w; k += 128){ x.beginPath(); x.moveTo(k, 0); x.lineTo(k, h); x.stroke(); x.beginPath(); x.moveTo(0, k); x.lineTo(w, k); x.stroke(); }
  }), 10);
}

/* Gökyüzü: yükseklikle renk değiştiren dev küre (kamerayı izler) */
function gok(s, ust, ufuk, alt){
  var m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { ust: {value: new T.Color(ust)}, ufuk: {value: new T.Color(ufuk)}, alt: {value: new T.Color(alt)} },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 ust; uniform vec3 ufuk; uniform vec3 alt; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(ufuk, ust, pow(clamp(h*1.4,0.0,1.0),0.55)) : mix(ufuk, alt, clamp(-h*6.0,0.0,1.0)); gl_FragColor = vec4(c,1.0);\n#include <colorspace_fragment>\n}'
  });
  var k = new T.Mesh(new T.SphereGeometry(1500, 32, 16), m);
  k.renderOrder = -10; k.frustumCulled = false;
  s.add(k); s.userData.gok = k;
  return m.uniforms;
}
function gokRenk(u, a, b, k){ u.ust.value.copy(new T.Color(a[0])).lerp(new T.Color(b[0]), k); u.ufuk.value.copy(new T.Color(a[1])).lerp(new T.Color(b[1]), k); u.alt.value.copy(new T.Color(a[2])).lerp(new T.Color(b[2]), k); }
D.gokRenk = gokRenk;

function yildizlar(s, n, r){
  var g = new T.BufferGeometry(), p = new Float32Array(n * 3), rr = rnd(5);
  for(var i = 0; i < n; i++){
    var th = rr() * PI * 2, ph = Math.acos(rr() * 2 - 1);
    p[i*3] = r * Math.sin(ph) * Math.cos(th); p[i*3+1] = Math.abs(r * Math.cos(ph)) * .9 + 20; p[i*3+2] = r * Math.sin(ph) * Math.sin(th);
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  var m = new T.PointsMaterial({color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: .9, fog: false, depthWrite: false});
  var pt = new T.Points(g, m); pt.frustumCulled = false; s.add(pt); return pt;
}

function dag(s, n, r1, r2, renk, seed, hmin, hmax){
  var r = rnd(seed), g = new T.ConeGeometry(1, 1, 7, 1);
  var m = new T.MeshStandardMaterial({color: renk, roughness: 1, flatShading: true});
  var im = new T.InstancedMesh(g, m, n), d = new T.Object3D();
  for(var i = 0; i < n; i++){
    var a = r() * PI * 2, rad = r1 + r() * (r2 - r1), h = hmin + r() * (hmax - hmin);
    d.position.set(Math.cos(a) * rad, h / 2 - 1, Math.sin(a) * rad);
    var gen = Math.min(h * (.9 + .5 * r()), (rad - r1 * .55));
    d.scale.set(gen, h, gen * (.8 + .4 * r())); d.rotation.y = r() * PI;
    d.updateMatrix(); im.setMatrixAt(i, d.matrix);
  }
  im.receiveShadow = true; s.add(im); return im;
}
function kaya(r, h, renk, seed){
  var g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position, rr = rnd(seed || 3), v = new T.Vector3();
  var tohum = []; for(var k = 0; k < 6; k++) tohum.push([rr()*2-1, rr()*2-1, rr()*2-1, rr()*.25]);
  for(var i = 0; i < p.count; i++){
    v.fromBufferAttribute(p, i);
    var d = 1; tohum.forEach(function(t){ d += t[3] * Math.sin(v.x*3*t[0] + v.y*3*t[1] + v.z*3*t[2]); });
    v.multiplyScalar(d); v.x *= r; v.z *= r; v.y = Math.max(v.y, -.05) * h;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return mesh(g, new T.MeshStandardMaterial({color: renk, roughness: 1, flatShading: true}));
}

/* ---------- İNSAN KARAKTERİ ---------- */
var G = null;
function geo(){
  if(G) return G;
  G = {
    bas: new T.SphereGeometry(.115, 18, 14),
    boyun: new T.CylinderGeometry(.045, .055, .12, 8),
    govde: new T.CapsuleGeometry(.165, .36, 4, 14),
    ustKol: new T.CapsuleGeometry(.055, .2, 3, 8),
    altKol: new T.CapsuleGeometry(.047, .19, 3, 8),
    el: new T.SphereGeometry(.05, 8, 6),
    uyluk: new T.CapsuleGeometry(.078, .27, 3, 8),
    baldir: new T.CapsuleGeometry(.063, .27, 3, 8),
    ayak: new T.BoxGeometry(.1, .06, .23),
    izar: new T.CylinderGeometry(.2, .25, .58, 16, 1, true),
    rida: new T.CylinderGeometry(.2, .215, .42, 16, 1, true),
    etek: new T.CylinderGeometry(.19, .34, .95, 18, 1, false),
    ortu: new T.SphereGeometry(.14, 18, 14),
    ortuEtek: new T.CylinderGeometry(.12, .27, .3, 18, 1, true),
    sac: new T.SphereGeometry(.122, 16, 10, 0, PI * 2, 0, PI * .52)
  };
  G.uyluk.translate(0, -.2, 0); G.baldir.translate(0, -.2, 0);
  G.ustKol.translate(0, -.15, 0); G.altKol.translate(0, -.13, 0);
  return G;
}
var TENLER = ['#8d5a3b', '#c68d63', '#e0b48f', '#a8724c', '#f0c9a6', '#6b4329', '#d9a77d'];
var KADIN_RENK = ['#f2efe8', '#e9e2d3', '#d8d4cc', '#2f3b4c', '#5b6b5a', '#8a7b6a', '#f6f4ef', '#c9c3b7'];
var GUNLUK = ['#3a6ea5', '#a5493a', '#4f7d4a', '#7a5aa0', '#c08a2e', '#2e7f86'];
D.TENLER = TENLER; D.KADIN_RENK = KADIN_RENK;

function insan(o){
  o = o || {}; var g0 = geo();
  var kadin = !!o.kadin, ihram = !kadin && o.ihram !== false;
  var mTen = new T.MeshStandardMaterial({color: o.ten || TENLER[0], roughness: .75});
  var beyaz = '#f6f4ee';
  var mUst = new T.MeshStandardMaterial({color: kadin ? (o.renk || KADIN_RENK[0]) : (ihram ? beyaz : (o.renk || GUNLUK[0])), roughness: .95, side: T.DoubleSide});
  var mPant = new T.MeshStandardMaterial({color: kadin ? mUst.color.getHex() : (ihram ? beyaz : (o.alt || '#3b3b40')), roughness: .95, side: T.DoubleSide});
  var mBaldir = new T.MeshStandardMaterial({color: kadin ? mUst.color.getHex() : (ihram ? (o.ten || TENLER[0]) : (o.alt || '#3b3b40')), roughness: .9});
  var mKolAlt = new T.MeshStandardMaterial({color: kadin ? mUst.color.getHex() : (ihram ? (o.ten || TENLER[0]) : mUst.color.getHex()), roughness: .9});
  var mAyak = M('#5a4634');
  var g = new T.Group();
  var kalca = new T.Group(); kalca.position.y = .86; g.add(kalca);
  function bacak(s){
    var p = new T.Group(); p.position.set(s * .095, 0, 0); kalca.add(p);
    p.add(mesh(g0.uyluk, mPant));
    var diz = new T.Group(); diz.position.y = -.41; p.add(diz);
    diz.add(mesh(g0.baldir, mBaldir));
    var ay = mesh(g0.ayak, mAyak); ay.position.set(0, -.42, .05); diz.add(ay);
    return {p: p, diz: diz};
  }
  var bL = bacak(1), bR = bacak(-1);
  var izar = null;
  if(!kadin){ izar = mesh(g0.izar, mPant); izar.position.y = -.17; kalca.add(izar); izar.visible = ihram; }
  var etek = null;
  if(kadin){ etek = mesh(g0.etek, mUst); etek.position.y = -.37; kalca.add(etek); }
  var govde = new T.Group(); kalca.add(govde);
  var gv = mesh(g0.govde, mUst); gv.position.y = .33; govde.add(gv);
  var rida = null;
  if(!kadin){ rida = mesh(g0.rida, mUst); rida.position.y = .36; govde.add(rida); }
  var boyun = mesh(g0.boyun, mTen); boyun.position.y = .69; govde.add(boyun);
  var bas = new T.Group(); bas.position.y = .82; govde.add(bas);
  bas.add(mesh(g0.bas, mTen));
  var sac = null;
  if(kadin){
    var ortu = mesh(g0.ortu, mUst); ortu.position.set(0, .012, -.033); bas.add(ortu);
    var oe = mesh(g0.ortuEtek, mUst); oe.position.y = -.2; bas.add(oe);
  } else {
    sac = mesh(g0.sac, M(o.sac || '#2b211b')); sac.position.set(0, .012, -.008); sac.rotation.x = -.15; bas.add(sac);
  }
  function kol(s){
    var p = new T.Group(); p.position.set(s * .225, .56, 0); govde.add(p);
    p.add(mesh(g0.ustKol, kadin ? mUst : mUst));
    var dz = new T.Group(); dz.position.y = -.3; p.add(dz);
    dz.add(mesh(g0.altKol, mKolAlt));
    var el = mesh(g0.el, mTen); el.position.y = -.28; dz.add(el);
    return {p: p, dz: dz, el: el};
  }
  var kL = kol(1), kR = kol(-1);
  var k = {g: g, kalca: kalca, govde: govde, bas: bas, bL: bL, bR: bR, kL: kL, kR: kR, sac: sac, izar: izar, kadin: kadin,
           mat: {ust: mUst, pant: mPant, baldir: mBaldir, kolAlt: mKolAlt, ten: mTen}, boy: o.boy || 1};
  g.scale.setScalar(k.boy);
  return k;
}
D.insan = insan;

/* Pozlar: f = faz/zaman, w = karışım */
function sifirla(k){
  k.kalca.position.y = .86; k.kalca.rotation.set(0, 0, 0); k.govde.rotation.set(0, 0, 0); k.bas.rotation.set(0, 0, 0);
  [k.bL, k.bR].forEach(function(b){ b.p.rotation.set(0, 0, 0); b.diz.rotation.set(0, 0, 0); });
  [k.kL, k.kR].forEach(function(a){ a.p.rotation.set(0, 0, 0); a.dz.rotation.set(0, 0, 0); });
  k.kL.p.rotation.z = .08; k.kR.p.rotation.z = -.08;
}
function poz(k, ad, f, w){
  sifirla(k); if(w === undefined) w = 1;
  var s;
  if(ad === 'yuru' || ad === 'kos'){
    var gen = ad === 'kos' ? .75 : .5; s = Math.sin(f);
    k.bL.p.rotation.x = s * gen; k.bR.p.rotation.x = -s * gen;
    k.bL.diz.rotation.x = Math.max(0, Math.sin(f - 1.3)) * (gen + .3);
    k.bR.diz.rotation.x = Math.max(0, Math.sin(f + PI - 1.3)) * (gen + .3);
    k.kL.p.rotation.x = -s * gen * .8; k.kR.p.rotation.x = s * gen * .8;
    k.kL.dz.rotation.x = -.35 - (ad === 'kos' ? .7 : 0); k.kR.dz.rotation.x = -.35 - (ad === 'kos' ? .7 : 0);
    k.kalca.position.y = .86 + Math.abs(Math.cos(f)) * .025;
    k.govde.rotation.x = ad === 'kos' ? .12 : .03;
  } else if(ad === 'dua'){
    var sal = Math.sin(f * 1.3) * .03;
    k.kL.p.rotation.x = -.42 * w; k.kR.p.rotation.x = -.42 * w;
    k.kL.p.rotation.z = .28 * w; k.kR.p.rotation.z = -.28 * w;
    k.kL.dz.rotation.x = -1.45 * w; k.kR.dz.rotation.x = -1.45 * w;
    k.kL.dz.rotation.y = -.25 * w; k.kR.dz.rotation.y = .25 * w;
    k.bas.rotation.x = .18 * w; k.govde.rotation.x = .04 + sal;
  } else if(ad === 'telbiye'){
    var y = .5 + .5 * Math.sin(f * 2);
    k.kL.p.rotation.x = -(.3 + .3 * y) * w; k.kR.p.rotation.x = -(.3 + .3 * y) * w;
    k.kL.p.rotation.z = .5 * w; k.kR.p.rotation.z = -.5 * w;
    k.kL.dz.rotation.x = -1.2 * w; k.kR.dz.rotation.x = -1.2 * w;
    k.bas.rotation.x = -.12 * w;
  } else if(ad === 'at'){
    var p = ((f % 1) + 1) % 1, a, e;
    if(p < .45){ var q = p / .45; a = -2.9 * q; e = -.9 * q; }
    else if(p < .62){ var q2 = (p - .45) / .17; a = -2.9 + 1.7 * q2; e = -.9 + .9 * q2; }
    else { var q3 = (p - .62) / .38; a = -1.2 * (1 - q3); e = 0; }
    k.kR.p.rotation.x = a; k.kR.dz.rotation.x = e; k.kR.p.rotation.z = -.15;
    k.kL.p.rotation.x = -.5; k.kL.dz.rotation.x = -.9;
    k.govde.rotation.y = .25 * Math.sin(p * PI);
    k.bL.p.rotation.x = -.25; k.bR.p.rotation.x = .2;
  } else if(ad === 'egil'){
    var al = Math.sin(f * 2.2);
    k.govde.rotation.x = 1.05 * w; k.kalca.position.y = .86 - .14 * w;
    k.bL.p.rotation.x = -.55 * w; k.bR.p.rotation.x = -.35 * w;
    k.bL.diz.rotation.x = .95 * w; k.bR.diz.rotation.x = .75 * w;
    k.kR.p.rotation.x = (-.35 + al * .35) * w; k.kL.p.rotation.x = -.25 * w;
    k.kL.dz.rotation.x = -.6 * w; k.bas.rotation.x = -.35 * w;
  } else if(ad === 'otur'){
    k.kalca.position.y = .16;
    k.bL.p.rotation.x = -1.5; k.bR.p.rotation.x = -1.5;
    k.bL.p.rotation.z = .35; k.bR.p.rotation.z = -.35;
    k.bL.diz.rotation.x = 1.2; k.bR.diz.rotation.x = 1.2;
    k.kL.p.rotation.x = -.35; k.kR.p.rotation.x = -.35; k.kL.dz.rotation.x = -.8; k.kR.dz.rotation.x = -.8;
  } else if(ad === 'otur-dua'){
    poz(k, 'otur', f);
    k.kL.p.rotation.x = -.35; k.kR.p.rotation.x = -.35; k.kL.p.rotation.z = .3; k.kR.p.rotation.z = -.3;
    k.kL.dz.rotation.x = -1.5; k.kR.dz.rotation.x = -1.5; k.bas.rotation.x = .2;
  } else if(ad === 'tasi'){ /* kucakta paket taşıyarak yürü */
    poz(k, 'yuru', f);
    k.kL.p.rotation.x = -.55; k.kR.p.rotation.x = -.55; k.kL.dz.rotation.x = -1.1; k.kR.dz.rotation.x = -1.1;
    k.kL.p.rotation.z = -.1; k.kR.p.rotation.z = .1;
  } else if(ad === 'okşa'){
    k.govde.rotation.x = .35; k.kR.p.rotation.x = -.7 + Math.sin(f * 2) * .12; k.kR.dz.rotation.x = -.3;
  } else { /* dur */
    k.govde.rotation.x = Math.sin(f * .8) * .015; k.bas.rotation.y = Math.sin(f * .37) * .2;
  }
}
D.poz = poz;

/* ---------- KALABALIK (instanced) ---------- */
function kalabalik(s, n, seed, oranKadin, renkler){
  var r = rnd(seed || 9);
  var gB = new T.CapsuleGeometry(.2, .95, 3, 8); gB.translate(0, .68, 0);
  var gH = new T.SphereGeometry(.13, 10, 8); gH.translate(0, 1.6, 0);
  var B = new T.InstancedMesh(gB, new T.MeshStandardMaterial({roughness: .92}), n);
  var H = new T.InstancedMesh(gH, new T.MeshStandardMaterial({roughness: .85}), n);
  var c = new T.Color(), d = new T.Object3D();
  var kd = oranKadin === undefined ? .4 : oranKadin;
  for(var i = 0; i < n; i++){
    var kadin = r() < kd;
    var giy = renkler ? renkler[Math.floor(r() * renkler.length)] : (kadin ? KADIN_RENK[Math.floor(r() * KADIN_RENK.length)] : '#f4f2ec');
    c.set(giy); c.offsetHSL(0, 0, (r() - .5) * .06); B.setColorAt(i, c);
    c.set(kadin ? giy : TENLER[Math.floor(r() * TENLER.length)]); H.setColorAt(i, c);
    d.position.set(0, -100, 0); d.updateMatrix(); B.setMatrixAt(i, d.matrix); H.setMatrixAt(i, d.matrix);
  }
  B.frustumCulled = H.frustumCulled = false;
  B.castShadow = true;
  s.add(B); s.add(H);
  return {
    n: n, B: B, H: H, r: r,
    koy: function(i, x, y, z, ry, sx, sy){
      d.position.set(x, y, z); d.rotation.set(0, ry || 0, 0); d.scale.set(sx || 1, sy || 1, sx || 1); d.updateMatrix();
      B.setMatrixAt(i, d.matrix); H.setMatrixAt(i, d.matrix);
    },
    bitir: function(){ B.instanceMatrix.needsUpdate = true; H.instanceMatrix.needsUpdate = true; }
  };
}
D.kalabalik = kalabalik;

/* ---------- KUZU (sade, sevimli) ---------- */
function kuzu(renk){
  var g = new T.Group();
  var yun = new T.MeshStandardMaterial({color: renk || '#f3efe6', roughness: 1, flatShading: true});
  var koyu = M('#3b3029');
  var gv = mesh(new T.IcosahedronGeometry(.5, 1), yun); gv.scale.set(1.25, .85, .85); gv.position.y = .72; g.add(gv);
  var bas = new T.Group(); bas.position.set(0, .95, .62); g.add(bas);
  var bb = mesh(new T.SphereGeometry(.2, 12, 10), M('#e8dcc8')); bb.scale.set(.8, .9, 1.25); bas.add(bb);
  var tep = mesh(new T.IcosahedronGeometry(.17, 1), yun); tep.position.set(0, .12, -.05); bas.add(tep);
  [-1, 1].forEach(function(s){
    var ku = mesh(new T.SphereGeometry(.07, 8, 6), M('#e8dcc8')); ku.scale.set(1.8, .5, .8); ku.position.set(s * .19, .04, -.05); bas.add(ku);
    var go = mesh(new T.SphereGeometry(.025, 8, 6), koyu); go.position.set(s * .1, .05, .17); bas.add(go);
  });
  var bacaklar = [];
  [[.28, .3], [-.28, .3], [.28, -.3], [-.28, -.3]].forEach(function(p){
    var b = mesh(new T.CylinderGeometry(.05, .045, .5, 8), koyu); b.position.set(p[0] * .8, .25, p[1]); g.add(b); bacaklar.push(b);
  });
  return {g: g, bas: bas, govde: gv};
}
D.kuzu = kuzu;

/* ===================== DÜNYA 1: YERKÜRE ===================== */
var KITA = {
  afrika: [[-17,21],[-16,12],[-8,4.5],[5,5],[9,4],[10,-3],[13,-12],[12,-17],[15,-27],[18,-34.5],[25,-34],[33,-27],[35,-23],[40,-15],[40,-10],[39,-5],[42,0],[51,11],[43.5,11.5],[38,18],[35.5,23],[33,28],[32.5,30.5],[25,31.5],[20,31],[10,33.5],[10,37],[0,36],[-6,35.8],[-10,30],[-17,21]],
  arabistan: [[32.5,30.5],[35,28],[39,21.5],[42.8,14.5],[43.5,12.7],[45,13],[52,16],[55.5,17.5],[59.5,22.5],[56.3,26.2],[52,24],[51.2,26],[48,29.8],[48,31],[46,33],[42,37],[36,37],[35.6,34.5],[34.5,31.5]],
  avrasya: [[-9.5,36.5],[-9.5,43.5],[-2,43.5],[-4.5,48],[2,50.5],[8,54],[10,57.5],[5.5,58],[5,62],[15,69],[25,71],[40,68],[60,70],[80,73],[100,77],[140,72],[170,70],[180,66],[180,62],[160,60],[156,51],[142,47],[135,43],[129,35],[122,30],[121,24],[110,20.5],[108,12],[104.5,9],[100,13.5],[98.5,8],[103.5,1.5],[100,4],[97.5,17],[92,22],[87,21.5],[80,15],[77,8],[73,17],[70,22],[66,25],[61,25.2],[57,27],[54.5,27],[50.5,30],[48,31],[45,37],[36,37],[27,37],[26,40],[29,41],[23,40],[20,40],[15,40],[12,44],[8,44],[3,43],[0,38.6],[-5.5,36]],
  kmerika: [[-168,66],[-156,71.5],[-125,70],[-95,72],[-80,73],[-62,66],[-56,52],[-66,45],[-70,41.5],[-76,35],[-81,31],[-80,25.5],[-82.5,29],[-90,30],[-97,27.5],[-97,21],[-94,18.3],[-88,15.8],[-83.5,10],[-79,8.5],[-80,7],[-86,12],[-92,15],[-105,20],[-110,24],[-115,31],[-118,34],[-124,40],[-124.5,48],[-133,56],[-150,60],[-165,60]],
  gamerika: [[-80,7],[-77,9],[-62,10.5],[-50,0],[-35,-5],[-39,-15],[-48,-26],[-58,-35],[-65,-41],[-68,-52],[-74,-52],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0]],
  avustralya: [[114,-22],[114,-34],[118,-35],[129,-31.5],[138,-35],[146,-39],[150,-37],[153,-28],[146,-19],[142,-11],[136,-12],[131,-12],[122,-17]],
  gronland: [[-55,60],[-44,60],[-20,70],[-18,80],[-60,83],[-70,77],[-55,70]],
  madagaskar: [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
  ingiltere: [[-5.5,50],[1.5,51],[1.5,53],[-3,58.5],[-6,57],[-3,54]],
  japonya: [[130,31],[135,34],[140,35],[142,40],[141.5,45],[139,40],[133,35]],
  endonezya: [[95,5],[105,-6],[115,-8.5],[120,-9],[116,-4],[118,4],[110,2],[104,1]],
  skandinavya: [[5,58],[12,56],[18,59],[22,64],[28,70],[18,70],[10,64]]
};
var DENIZ = {
  kizil: [[32.4,30],[35,28],[39,21],[42.6,14.5],[43.4,12.7],[41.8,15.5],[38,20.5],[34.5,26.5],[32.6,29.4]],
  basra: [[48,30],[50.2,29.6],[51.5,27.8],[56,26.6],[56.4,26.1],[54,24.2],[51.5,24.4],[50.2,26],[48.5,28.3]],
  akdeniz: [[-5.5,36],[0,38.6],[3,43],[8,44],[12,44],[15,40],[18,40],[19.5,41.8],[13,45.5],[16,42.5],[20,40],[23,37.5],[26,40],[29,41],[36,36.8],[35.7,34],[34.3,31.3],[32,31.2],[25,31.8],[20,31],[11,33.5],[10.2,37.2],[0,36]],
  karadeniz: [[28,41.5],[28,46],[33,46],[39,47],[41.6,41.5],[36,41.5]],
  hazar: [[47,45],[53,46.5],[54,41],[54,37],[50,37],[49,40],[47,43]]
};
D.llv = function(lat, lon, r){
  var la = lat * PI / 180, lo = lon * PI / 180;
  return new T.Vector3(r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo));
};
function haritaTuval(){
  return tuval(2048, 1024, function(x, w, h){
    function nk(p){ return [(p[0] + 180) / 360 * w, (90 - p[1]) / 180 * h]; }
    function poly(ps){ x.beginPath(); ps.forEach(function(p, i){ var q = nk(p); if(i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); }
    var gr = x.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0d3e70'); gr.addColorStop(.5, '#1a5a93'); gr.addColorStop(1, '#0d3e70');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    var r = rnd(4);
    for(var i = 0; i < 3000; i++){ x.fillStyle = 'rgba(255,255,255,' + (r() * .035) + ')'; x.fillRect(r() * w, r() * h, 3, 2); }
    x.shadowColor = 'rgba(140,200,255,.6)'; x.shadowBlur = 10;
    Object.keys(KITA).forEach(function(k){ x.fillStyle = '#4f7f39'; poly(KITA[k]); x.fill(); });
    x.shadowBlur = 0;
    x.save(); x.filter = 'blur(14px)';
    x.fillStyle = 'rgba(214,180,112,.95)';
    poly([[-16,28],[-5,33],[10,32],[25,31],[33,29],[36,20],[33,15],[15,14],[0,15],[-15,17]]); x.fill();
    poly(KITA.arabistan); x.fill();
    poly([[48,31],[60,30],[66,28],[68,40],[55,42],[50,36]]); x.fill();
    poly([[125,-22],[140,-22],[142,-30],[125,-30]]); x.fill();
    x.fillStyle = 'rgba(46,100,40,.8)';
    poly([[-10,8],[30,5],[30,-10],[10,-8]]); x.fill();
    poly([[-75,0],[-50,0],[-50,-12],[-72,-12]]); x.fill();
    x.restore();
    x.shadowBlur = 0;
    Object.keys(DENIZ).forEach(function(k){ x.fillStyle = '#1b5c95'; poly(DENIZ[k]); x.fill(); });
    x.fillStyle = '#f4f7fb'; x.fillRect(0, h - 70, w, 70); x.fillRect(0, 0, w, 26);
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1;
    for(var lo = -180; lo <= 180; lo += 30){ var a = nk([lo, 0]); x.beginPath(); x.moveTo(a[0], 0); x.lineTo(a[0], h); x.stroke(); }
    for(var la = -60; la <= 60; la += 30){ var b = nk([0, la]); x.beginPath(); x.moveTo(0, b[1]); x.lineTo(w, b[1]); x.stroke(); }
  });
}
function bulutTuval(){
  var r = rnd(21);
  return tuval(1024, 512, function(x, w, h){
    x.clearRect(0, 0, w, h);
    for(var i = 0; i < 140; i++){
      var cx = r() * w, cy = h * .12 + r() * h * .76, rr = 8 + r() * 30;
      var g = x.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rr * 2.2, rr, 0, 0, PI * 2); x.fill();
    }
  });
}
D.dunyaKur = function(){
  var s = new T.Scene(); s.background = new T.Color('#01030a');
  yildizlar(s, 2600, 600);
  var dunya = new T.Group(); s.add(dunya);
  var kure = new T.Mesh(new T.SphereGeometry(10, 128, 64), new T.MeshStandardMaterial({map: doku(haritaTuval()), roughness: .78, metalness: 0}));
  dunya.add(kure);
  var bt = doku(bulutTuval());
  var bulut = new T.Mesh(new T.SphereGeometry(10.12, 96, 48), new T.MeshStandardMaterial({map: bt, transparent: true, depthWrite: false, roughness: 1}));
  dunya.add(bulut);
  var atm = new T.Mesh(new T.SphereGeometry(10.45, 64, 32), new T.ShaderMaterial({
    transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.BackSide,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.2); gl_FragColor = vec4(0.35,0.65,1.0,1.0) * f * 1.3; }'
  }));
  s.add(atm);
  s.add(new T.AmbientLight('#7894b8', .55));
  var gunes = new T.DirectionalLight('#fff6e8', 3.0); gunes.position.set(30, 18, 26); s.add(gunes);
  /* Mekke işareti */
  var mk = D.llv(21.42, 39.83, 10);
  var pin = new T.Group(); pin.position.copy(mk); pin.lookAt(mk.clone().multiplyScalar(2)); dunya.add(pin);
  var cub = new T.Mesh(new T.CylinderGeometry(.025, .025, .55, 8), new T.MeshBasicMaterial({color: '#ffd66b'})); cub.rotation.x = PI / 2; cub.position.z = .27; pin.add(cub);
  var top = new T.Mesh(new T.SphereGeometry(.09, 16, 12), new T.MeshBasicMaterial({color: '#ffcf4d'})); top.position.z = .56; pin.add(top);
  var halka = new T.Mesh(new T.RingGeometry(.12, .17, 48), new T.MeshBasicMaterial({color: '#ffd66b', transparent: true, side: T.DoubleSide, depthWrite: false})); halka.position.z = .02; pin.add(halka);
  pin.scale.setScalar(.001);
  return {s: s, dunya: dunya, bulut: bulut, pin: pin, halka: halka, mekke: mk};
};

/* ===================== DÜNYA 2: MESCİD-İ HARAM ===================== */
function kisveTuval(kapi){
  return tuval(512, 512, function(x, w, h){
    x.fillStyle = '#0b0b0c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.035)'; x.lineWidth = 2;
    for(var i = -h; i < w; i += 26){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); }
    var by = h * .25, bh = h * .075;
    var gr = x.createLinearGradient(0, by, 0, by + bh);
    gr.addColorStop(0, '#9c7424'); gr.addColorStop(.5, '#f1cf72'); gr.addColorStop(1, '#9c7424');
    x.fillStyle = gr; x.fillRect(0, by, w, bh);
    x.fillStyle = '#0b0b0c';
    for(var k = 0; k < w; k += 32){ x.beginPath(); x.ellipse(k + 16, by + bh / 2, 11, bh * .3, 0, 0, PI * 2); x.fill(); }
    x.fillStyle = '#d9b45a';
    for(var m = 0; m < w; m += 32){ x.beginPath(); x.arc(m + 16, by + bh / 2, 4, 0, PI * 2); x.fill(); }
    x.fillStyle = '#c9a14a';
    for(var q = 40; q < w; q += 150){ x.fillRect(q, by + bh + 14, 46, 46); x.fillStyle = '#0b0b0c'; x.fillRect(q + 6, by + bh + 20, 34, 34); x.fillStyle = '#c9a14a'; x.beginPath(); x.arc(q + 23, by + bh + 37, 9, 0, PI * 2); x.fill(); }
    if(kapi){
      var kx = w * .14, kw = w * .26, ky = h * .52, kh = h * .44;
      x.fillStyle = '#121012'; x.fillRect(kx - 10, ky - 14, kw + 20, kh + 14);
      var g2 = x.createLinearGradient(kx, 0, kx + kw, 0); g2.addColorStop(0, '#a77a20'); g2.addColorStop(.5, '#f6d77d'); g2.addColorStop(1, '#a77a20');
      x.fillStyle = g2; x.fillRect(kx, ky, kw, kh);
      x.strokeStyle = '#7a5512'; x.lineWidth = 3;
      x.strokeRect(kx + 8, ky + 8, kw - 16, kh - 16);
      x.beginPath(); x.moveTo(kx + kw / 2, ky + 8); x.lineTo(kx + kw / 2, ky + kh - 8); x.stroke();
      for(var z = 0; z < 4; z++){ x.beginPath(); x.arc(kx + kw * .25, ky + 30 + z * (kh - 60) / 3, 6, 0, PI * 2); x.stroke(); x.beginPath(); x.arc(kx + kw * .75, ky + 30 + z * (kh - 60) / 3, 6, 0, PI * 2); x.stroke(); }
    }
  });
}
function pencereTuval(gece){
  return tuval(512, 256, function(x, w, h){
    x.fillStyle = gece ? '#000000' : '#d8c9ad'; x.fillRect(0, 0, w, h);
    for(var row = 0; row < 3; row++){
      for(var c = 0; c < 8; c++){
        var px = c * 64 + 14, py = row * 85 + 18, pw = 36, ph = 52;
        x.fillStyle = gece ? '#ffd28a' : '#3a342b';
        x.beginPath(); x.moveTo(px, py + ph); x.lineTo(px, py + 16); x.arc(px + pw / 2, py + 16, pw / 2, PI, 0); x.lineTo(px + pw, py + ph); x.closePath(); x.fill();
        if(!gece){ x.strokeStyle = '#bfa77a'; x.lineWidth = 3; x.stroke(); }
      }
      if(!gece){ x.fillStyle = '#c2b08e'; x.fillRect(0, row * 85 + 78, w, 5); }
    }
  });
}
function minare(h){
  var g = new T.Group(), tas = M('#e7dcc6'), koyu = M('#cdbf9f'), altin = M('#e0b24b', {metalness: .8, roughness: .3});
  var b = mesh(new T.BoxGeometry(4, h * .35, 4), tas); b.position.y = h * .175; g.add(b);
  var c1 = mesh(new T.CylinderGeometry(1.4, 1.7, h * .35, 12), tas); c1.position.y = h * .525; g.add(c1);
  var s1 = mesh(new T.CylinderGeometry(2.2, 1.7, .8, 12), koyu); s1.position.y = h * .7; g.add(s1);
  var c2 = mesh(new T.CylinderGeometry(1.1, 1.3, h * .2, 12), tas); c2.position.y = h * .8; g.add(c2);
  var s2 = mesh(new T.CylinderGeometry(1.8, 1.3, .7, 12), koyu); s2.position.y = h * .9; g.add(s2);
  var kb = mesh(new T.SphereGeometry(1.1, 14, 10, 0, PI * 2, 0, PI / 2), M('#2f7d6a')); kb.position.y = h * .91; kb.scale.y = 1.5; g.add(kb);
  var al = mesh(new T.ConeGeometry(.3, 3.6, 10), altin); al.position.y = h * .91 + 3.3; g.add(al);
  return g;
}
D.mekkeKur = function(){
  var s = new T.Scene();
  var gu = gok(s, '#4b8fd0', '#dbe8ef', '#cbb894');
  s.fog = new T.Fog('#dfe6ea', 260, 900);
  var hemi = new T.HemisphereLight('#eaf4ff', '#b39a72', 1.15); s.add(hemi);
  var gun = new T.DirectionalLight('#fff1d6', 2.6); gun.position.set(70, 120, 45); gun.castShadow = true;
  gun.shadow.mapSize.set(2048, 2048); var sc = gun.shadow.camera; sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.far = 400; gun.shadow.bias = -.0005;
  s.add(gun); s.add(gun.target);
  var zemin = new T.Mesh(new T.CircleGeometry(700, 64), new T.MeshStandardMaterial({color: '#c9b591', map: gurultuDoku('#cdb994', '#8d7656', 2500, 30)})); zemin.rotation.x = -PI / 2; zemin.receiveShadow = true; s.add(zemin);
  var mermer = new T.MeshStandardMaterial({map: mermerDoku(), roughness: .32, metalness: .05});
  var mataf = new T.Mesh(new T.CircleGeometry(46, 128), mermer); mataf.rotation.x = -PI / 2; mataf.position.y = .03; mataf.receiveShadow = true; s.add(mataf);
  var avlu = new T.Mesh(new T.RingGeometry(46, 74, 128), new T.MeshStandardMaterial({color: '#e4e0d8', roughness: .5})); avlu.rotation.x = -PI / 2; avlu.position.y = .02; avlu.receiveShadow = true; s.add(avlu);
  /* Kâbe */
  var kabe = new T.Group(); s.add(kabe);
  var yan = new T.MeshStandardMaterial({map: doku(kisveTuval(false)), roughness: .7});
  var on = new T.MeshStandardMaterial({map: doku(kisveTuval(true)), roughness: .7});
  var cati = M('#151416', {roughness: .8});
  var kg = mesh(new T.BoxGeometry(11, 13, 12), [yan, yan, cati, cati, on, yan]); kg.position.y = 7.1; kabe.add(kg);
  var taban = mesh(new T.BoxGeometry(11.9, .6, 12.9), M('#d9d4c8', {roughness: .4})); taban.position.y = .3; kabe.add(taban);
  var es = new T.Group(); es.position.set(-5.62, 1.65, 6.12); es.rotation.y = -PI / 4; kabe.add(es);
  var ct = mesh(new T.TorusGeometry(.38, .11, 12, 28), M('#d8d8de', {metalness: .9, roughness: .25})); es.add(ct);
  var tas = mesh(new T.SphereGeometry(.3, 16, 12), M('#1d1513', {roughness: .3})); tas.scale.z = .5; es.add(tas);
  var hicrMat = new T.MeshStandardMaterial({color: '#f1efe9', roughness: .35, side: T.DoubleSide});
  var h1 = mesh(new T.CylinderGeometry(7.6, 7.6, 1.3, 48, 1, true, 0, PI), hicrMat); h1.position.set(5.5, .65, 0); kabe.add(h1);
  var h2 = mesh(new T.CylinderGeometry(7.0, 7.0, 1.3, 48, 1, true, 0, PI), hicrMat); h2.position.set(5.5, .65, 0); kabe.add(h2);
  var h3 = mesh(new T.RingGeometry(7.0, 7.6, 48, 1, -PI / 2, PI), hicrMat); h3.rotation.x = -PI / 2; h3.position.set(5.5, 1.3, 0); kabe.add(h3);
  var mak = new T.Group(); mak.position.set(-2.5, 0, 15); kabe.add(mak);
  var altin = M('#d9aa45', {metalness: .85, roughness: .28});
  var mb = mesh(new T.CylinderGeometry(.75, .85, .8, 8), M('#e9e6df')); mb.position.y = .4; mak.add(mb);
  var mc = mesh(new T.CylinderGeometry(.6, .6, 1.3, 8), new T.MeshStandardMaterial({color: '#cfe6f0', transparent: true, opacity: .45, metalness: .2, roughness: .05})); mc.position.y = 1.45; mak.add(mc);
  var mk = mesh(new T.SphereGeometry(.65, 16, 10, 0, PI * 2, 0, PI / 2), altin); mk.position.y = 2.1; mak.add(mk);
  var mt = mesh(new T.ConeGeometry(.12, .6, 8), altin); mt.position.y = 2.95; mak.add(mt);
  /* Revaklar */
  var revak = new T.Group(); s.add(revak);
  var nS = 64, sutun = new T.InstancedMesh(new T.CylinderGeometry(.45, .55, 7, 10), M('#efe7d6'), nS * 2), d = new T.Object3D();
  for(var i = 0; i < nS * 2; i++){
    var r = i < nS ? 50 : 56, a = (i % nS) / nS * PI * 2 + (i < nS ? 0 : PI / nS);
    d.position.set(Math.cos(a) * r, 3.5, Math.sin(a) * r); d.updateMatrix(); sutun.setMatrixAt(i, d.matrix);
  }
  sutun.castShadow = true; sutun.receiveShadow = true; revak.add(sutun);
  var catiR = mesh(new T.CylinderGeometry(59, 59, 1.2, 96, 1, true), M('#e7dcc6', {side: T.DoubleSide})); catiR.position.y = 7.6; revak.add(catiR);
  var catiU = new T.Mesh(new T.RingGeometry(48.5, 59, 96), M('#ddd0b4', {side: T.DoubleSide})); catiU.rotation.x = -PI / 2; catiU.position.y = 8.2; catiU.castShadow = true; revak.add(catiU);
  var kemer = mesh(new T.CylinderGeometry(48.6, 48.6, 1.6, 96, 1, true), M('#e3d6bb', {side: T.DoubleSide})); kemer.position.y = 7.6; revak.add(kemer);
  var nK = 48, kubbe = new T.InstancedMesh(new T.SphereGeometry(2.6, 14, 8, 0, PI * 2, 0, PI / 2), M('#cdbf9f'), nK);
  for(var j = 0; j < nK; j++){ var b = j / nK * PI * 2; d.position.set(Math.cos(b) * 53.5, 8.2, Math.sin(b) * 53.5); d.updateMatrix(); kubbe.setMatrixAt(j, d.matrix); }
  kubbe.castShadow = true; revak.add(kubbe);
  /* Çevre bina */
  var pg = doku(pencereTuval(false), 14, 1), pn = doku(pencereTuval(true), 14, 1);
  var binaMat = new T.MeshStandardMaterial({map: pg, emissiveMap: pn, emissive: '#000000', roughness: .8, side: T.DoubleSide});
  var bina = mesh(new T.CylinderGeometry(80, 80, 30, 128, 1, true), binaMat); bina.position.y = 15; s.add(bina);
  var binaUst = new T.Mesh(new T.RingGeometry(80, 96, 128), M('#d3c3a3', {side: T.DoubleSide})); binaUst.rotation.x = -PI / 2; binaUst.position.y = 30; s.add(binaUst);
  var binaDis = mesh(new T.CylinderGeometry(96, 96, 30, 96, 1, true), binaMat); binaDis.position.y = 15; s.add(binaDis);
  var minareler = [];
  for(var m = 0; m < 9; m++){ var am = m / 9 * PI * 2 + .2; var mn = minare(70); mn.position.set(Math.cos(am) * 88, 0, Math.sin(am) * 88); s.add(mn); minareler.push(mn); }
  dag(s, 46, 260, 520, '#9c8466', 31, 40, 110);
  /* Kalabalık: mataf halkaları */
  var K = kalabalik(s, 1500, 77);
  var veri = [];
  for(var q = 0; q < K.n; q++){
    var rr = 10.5 + Math.pow(K.r(), .8) * 33;
    veri.push({r: rr, a: K.r() * PI * 2, h: .75 + K.r() * .5, f: K.r() * 10});
  }
  /* Tavaf yön okları (zeminde) */
  var okG = new T.Group(); s.add(okG);
  var okMat = new T.MeshBasicMaterial({color: '#2fd08a', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide});
  var okSekil = new T.Shape(); okSekil.moveTo(0, .9); okSekil.lineTo(.7, 0); okSekil.lineTo(.3, 0); okSekil.lineTo(.3, -.8); okSekil.lineTo(-.3, -.8); okSekil.lineTo(-.3, 0); okSekil.lineTo(-.7, 0); okSekil.closePath();
  var okGeo = new T.ShapeGeometry(okSekil);
  for(var o = 0; o < 12; o++){ var ok = new T.Mesh(okGeo, okMat); ok.rotation.x = -PI / 2; okG.add(ok); }
  var cizgi = new T.Mesh(new T.PlaneGeometry(.35, 36), new T.MeshBasicMaterial({color: '#3ee08f', transparent: true, opacity: 0, depthWrite: false}));
  cizgi.rotation.x = -PI / 2; cizgi.rotation.z = -PI / 4; cizgi.position.set(-5.6 - 12.7, .06, 6.1 + 12.7); s.add(cizgi);
  return {s: s, gu: gu, gun: gun, hemi: hemi, kabe: kabe, K: K, veri: veri, okG: okG, okMat: okMat, cizgi: cizgi, binaMat: binaMat, esved: es};
};
D.mekkeKalabalik = function(W, t, hiz, ust){
  var K = W.K, v = W.veri;
  for(var i = 0; i < K.n; i++){
    var o = v[i], a = o.a + t * hiz * (6 / (o.r + 4));
    var x = Math.cos(a) * o.r, z = -Math.sin(a) * o.r, bob = Math.abs(Math.sin(t * 3.2 + o.f)) * .04;
    K.koy(i, x, bob, z, a + PI, 1, o.h * (ust || 1) > 1.1 ? 1.08 : 1);
  }
  K.bitir();
};
D.mekkeGece = function(W, k){
  D.gokRenk(W.gu, ['#4b8fd0', '#dbe8ef', '#cbb894'], ['#1a2350', '#f0a66a', '#3a2c26'], k);
  W.gun.color.set('#fff1d6').lerp(new T.Color('#ffb070'), k); W.gun.intensity = 2.6 - 1.8 * k;
  W.gun.position.set(70, 120 - 95 * k, 45);
  W.hemi.intensity = 1.15 - .55 * k;
  W.binaMat.emissive.set('#000000').lerp(new T.Color('#ffffff'), k * .9);
  W.s.fog.color.set('#dfe6ea').lerp(new T.Color('#6c5a6a'), k);
};

/* ===================== DÜNYA 3: MİKAT (İHRAM) ===================== */
D.mikatKur = function(){
  var s = new T.Scene();
  gok(s, '#5a9ad6', '#e8eef0', '#d2bf98');
  s.fog = new T.Fog('#e6e2d6', 80, 420);
  s.add(new T.HemisphereLight('#eef6ff', '#bba27a', 1.2));
  var gun = new T.DirectionalLight('#fff0d4', 2.6); gun.position.set(-30, 50, 30); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048);
  var sc = gun.shadow.camera; sc.left = -25; sc.right = 25; sc.top = 25; sc.bottom = -25; gun.shadow.bias = -.0004; s.add(gun);
  var z = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshStandardMaterial({map: gurultuDoku('#d6c39c', '#9b8560', 3000, 60)})); z.rotation.x = -PI / 2; z.receiveShadow = true; s.add(z);
  var avlu = new T.Mesh(new T.PlaneGeometry(40, 26), new T.MeshStandardMaterial({map: mermerDoku(), roughness: .4})); avlu.rotation.x = -PI / 2; avlu.position.set(0, .02, 0); avlu.receiveShadow = true; s.add(avlu);
  /* Mikat mescidi */
  var cm = new T.Group(); cm.position.set(0, 0, -22); s.add(cm);
  var beyaz = M('#f1ece0'), kahve = M('#b9a075');
  var gv = mesh(new T.BoxGeometry(26, 9, 14), beyaz); gv.position.y = 4.5; cm.add(gv);
  var kb = mesh(new T.SphereGeometry(5.2, 24, 12, 0, PI * 2, 0, PI / 2), M('#e8dfcc')); kb.position.y = 9; cm.add(kb);
  var tk = mesh(new T.CylinderGeometry(5.3, 5.3, 1.2, 24), kahve); tk.position.y = 9.4; cm.add(tk); kb.position.y = 10;
  for(var i = -2; i <= 2; i++){
    var kap = mesh(new T.BoxGeometry(2.6, 5.4, .3), M('#5d4a33')); kap.position.set(i * 5, 2.8, 7.05); cm.add(kap);
    var kem = mesh(new T.CylinderGeometry(1.3, 1.3, .3, 16, 1, false, 0, PI), M('#5d4a33')); kem.rotation.x = PI / 2; kem.rotation.y = PI / 2; kem.rotation.z = PI / 2; kem.position.set(i * 5, 5.5, 7.05); cm.add(kem);
  }
  var mn = minare(30); mn.position.set(16, 0, -2); cm.add(mn);
  /* Palmiyeler */
  function palmiye(x, z, h){
    var p = new T.Group(); p.position.set(x, 0, z);
    var gov = mesh(new T.CylinderGeometry(.25, .4, h, 8), M('#8b6b45')); gov.position.y = h / 2; gov.rotation.z = .06; p.add(gov);
    for(var j = 0; j < 8; j++){
      var y = mesh(new T.ConeGeometry(.5, 4.2, 4), M('#3f7a3a', {flatShading: true}));
      y.position.set(Math.cos(j / 8 * PI * 2) * 1.6, h, Math.sin(j / 8 * PI * 2) * 1.6);
      y.rotation.z = -Math.cos(j / 8 * PI * 2) * 1.2; y.rotation.x = Math.sin(j / 8 * PI * 2) * 1.2; y.scale.z = .3; p.add(y);
    }
    s.add(p);
  }
  [[-24, -8, 9], [-28, 4, 11], [25, 5, 10], [30, -10, 8], [-20, 18, 9], [22, 20, 10]].forEach(function(p){ palmiye(p[0], p[1], p[2]); });
  dag(s, 30, 160, 380, '#a58b68', 13, 30, 80);
  /* Hacı adayları */
  var kisiler = [], r = rnd(17);
  var erk = [[-6, 2], [-3.5, 3.6], [-1, 2.2], [1.5, 3.8], [4, 2.4], [6.5, 3.4]];
  erk.forEach(function(p, i){
    var k = insan({ihram: false, ten: TENLER[i % TENLER.length], renk: GUNLUK[i % GUNLUK.length], alt: ['#3b3b40', '#4a3b2e', '#2d3a4a'][i % 3], boy: .96 + r() * .1});
    k.g.position.set(p[0], 0, p[1]); k.g.rotation.y = (r() - .5) * .5; s.add(k.g);
    k.erkek = true; k.donus = i; kisiler.push(k);
  });
  var kad = [[-5, 6.6], [-2, 7.4], [1, 6.8], [4.5, 7.2]];
  kad.forEach(function(p, i){
    var k = insan({kadin: true, ten: TENLER[(i + 3) % TENLER.length], renk: ['#f2efe8', '#e2dccd', '#3e4b5e', '#6b7a68'][i], boy: .92 + r() * .06});
    k.g.position.set(p[0], 0, p[1]); k.g.rotation.y = (r() - .5) * .4; s.add(k.g); kisiler.push(k);
  });
  /* Işıltı parçacıkları */
  var pg = new T.BufferGeometry(), np = 240, pp = new Float32Array(np * 3);
  pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  var parc = new T.Points(pg, new T.PointsMaterial({color: '#fff3b0', size: .12, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending}));
  parc.frustumCulled = false; s.add(parc);
  return {s: s, kisiler: kisiler, parc: parc, pp: pp, np: np};
};

/* ===================== DÜNYA 4: ARAFAT ===================== */
function cadirGeo(){
  var g = new T.ConeGeometry(2.4, 2.2, 4, 1); g.rotateY(PI / 4); g.translate(0, 2.6, 0);
  var b = new T.BoxGeometry(3.4, 1.6, 3.4); b.translate(0, .8, 0);
  return [g, b];
}
D.arafatKur = function(){
  var s = new T.Scene();
  var gu = gok(s, '#5294d2', '#eaeef0', '#d2bd92');
  s.fog = new T.Fog('#e9e1cf', 160, 1100);
  var hemi = new T.HemisphereLight('#f0f6ff', '#c2a77c', 1.1); s.add(hemi);
  var gun = new T.DirectionalLight('#fff2d8', 2.7); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048);
  var sc = gun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.far = 500; gun.shadow.bias = -.0006;
  s.add(gun); s.add(gun.target);
  var gd = new T.Mesh(new T.CircleGeometry(30, 32), new T.MeshBasicMaterial({color: '#fff6d8', fog: false, transparent: true, opacity: .95}));
  s.add(gd);
  var z = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.MeshStandardMaterial({map: gurultuDoku('#d4bf95', '#a08757', 4000, 120)})); z.rotation.x = -PI / 2; z.receiveShadow = true; s.add(z);
  /* Cebel-i Rahme */
  var tepe = kaya(26, 22, '#8f7a63', 8); tepe.position.set(0, 0, -95); s.add(tepe);
  tepe.geometry.computeBoundingBox(); var tepeY = tepe.geometry.boundingBox.max.y - 1.2;
  var sut = mesh(new T.BoxGeometry(1.6, 9, 1.6), M('#f7f5ef')); sut.position.set(0, tepeY + 4.5, -95); s.add(sut);
  var sutT = mesh(new T.ConeGeometry(1.2, 1.6, 4), M('#f7f5ef')); sutT.rotation.y = PI / 4; sutT.position.set(0, tepeY + 9.8, -95); s.add(sutT);
  dag(s, 60, 300, 700, '#9d8467', 41, 50, 150);
  /* Çadırlar */
  var cg = cadirGeo(), nC = 900, r = rnd(23);
  var cA = new T.InstancedMesh(cg[0], M('#fbfaf6', {roughness: .9}), nC), cB = new T.InstancedMesh(cg[1], M('#f1eee6'), nC), d = new T.Object3D();
  var say = 0;
  for(var gx = -24; gx <= 24 && say < nC; gx++){
    for(var gz = -6; gz <= 30 && say < nC; gz++){
      var x = gx * 5.2, zz = gz * 5.2 + 20;
      if(Math.abs(x) < 40 && zz < 60 && zz > -70) continue;
      if(r() < .12) continue;
      d.position.set(x + (r() - .5), 0, zz + (r() - .5)); d.rotation.y = 0; d.scale.set(1, .9 + r() * .2, 1); d.updateMatrix();
      cA.setMatrixAt(say, d.matrix); cB.setMatrixAt(say, d.matrix); say++;
    }
  }
  cA.count = cB.count = say; cA.castShadow = cB.castShadow = true; cA.receiveShadow = cB.receiveShadow = true;
  s.add(cA); s.add(cB);
  /* Ağaçlar */
  var nA = 140, ag = new T.InstancedMesh(new T.IcosahedronGeometry(2.2, 0), new T.MeshStandardMaterial({color: '#4c7a3d', flatShading: true}), nA);
  var ag2 = new T.InstancedMesh(new T.CylinderGeometry(.25, .35, 3, 6), M('#7a5c3c'), nA);
  for(var a = 0; a < nA; a++){
    var ax = (r() - .5) * 360, az = -60 + r() * 240;
    if(Math.abs(ax) < 45 && az < 70) ax += 90 * Math.sign(ax || 1);
    d.position.set(ax, 3.6, az); d.scale.set(1, .8, 1); d.updateMatrix(); ag.setMatrixAt(a, d.matrix);
    d.position.set(ax, 1.5, az); d.scale.set(1, 1, 1); d.updateMatrix(); ag2.setMatrixAt(a, d.matrix);
  }
  ag.castShadow = true; s.add(ag); s.add(ag2);
  /* Yol */
  var yol = new T.Mesh(new T.PlaneGeometry(26, 900), M('#7d7a74', {roughness: .95})); yol.rotation.x = -PI / 2; yol.rotation.z = PI / 2.6; yol.position.set(140, .04, 40); yol.receiveShadow = true; s.add(yol);
  /* Kalabalık */
  var K = kalabalik(s, 1800, 55);
  var veri = [];
  for(var i = 0; i < K.n; i++){ veri.push({x: (K.r() - .5) * 76, z: -64 + K.r() * 120, f: K.r() * 10, ry: (K.r() - .5) * .6}); }
  var on = [], rr = rnd(91);
  for(var k = 0; k < 14; k++){
    var kadin = k % 3 === 2;
    var ki = insan({kadin: kadin, ten: TENLER[k % TENLER.length], renk: kadin ? KADIN_RENK[k % KADIN_RENK.length] : null});
    ki.g.position.set(-9 + (k % 7) * 3 + (rr() - .5), 0, 40 + Math.floor(k / 7) * 3.2 + rr());
    ki.g.rotation.y = PI + (rr() - .5) * .3; ki.f = rr() * 10; s.add(ki.g); on.push(ki);
  }
  return {s: s, gu: gu, gun: gun, gd: gd, hemi: hemi, K: K, veri: veri, on: on, tepe: tepe, tepeY: tepeY};
};
D.arafatGunes = function(W, k){ /* k: 0 öğle → 1 gün batımı */
  var a = .25 + k * 1.2;
  var dir = new T.Vector3(Math.cos(a) * .6, Math.cos(k * PI / 2.05) * .95 + .05, -.6).normalize();
  W.gun.position.copy(dir.clone().multiplyScalar(300)); W.gun.target.position.set(0, 0, 0);
  W.gd.position.copy(dir.clone().multiplyScalar(1300)); W.gd.lookAt(0, 0, 0);
  W.gun.color.set('#fff2d8').lerp(new T.Color('#ff9a4a'), Math.pow(k, 1.6));
  W.gun.intensity = 2.7 - 1.3 * Math.pow(k, 2);
  W.hemi.intensity = 1.1 - .45 * Math.pow(k, 2);
  D.gokRenk(W.gu, ['#5294d2', '#eaeef0', '#d2bd92'], ['#3b4a86', '#ff9e5e', '#7a5a3e'], Math.pow(k, 1.8));
  W.gd.material.color.set('#fff6d8').lerp(new T.Color('#ff8a3a'), k);
  W.s.fog.color.set('#e9e1cf').lerp(new T.Color('#d9906a'), Math.pow(k, 2));
};

/* ===================== DÜNYA 5: MÜZDELİFE (gece) ===================== */
D.muzdelifeKur = function(){
  var s = new T.Scene();
  var gu = gok(s, '#060b22', '#1b2850', '#0d0f16');
  s.fog = new T.Fog('#0e1630', 60, 520);
  var hemi = new T.HemisphereLight('#7f97d8', '#20180f', .55); s.add(hemi);
  var ay = new T.DirectionalLight('#b9c9ff', .9); ay.position.set(-80, 120, -60); ay.castShadow = true; ay.shadow.mapSize.set(1024, 1024);
  var sc = ay.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; s.add(ay);
  var yd = yildizlar(s, 1800, 900);
  var ayD = new T.Mesh(new T.SphereGeometry(16, 24, 16), new T.MeshBasicMaterial({color: '#f4f1dc', fog: false})); ayD.position.set(-600, 520, -900); s.add(ayD);
  var z = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.MeshStandardMaterial({map: gurultuDoku('#8d7a5e', '#3f3427', 5000, 140), roughness: 1})); z.rotation.x = -PI / 2; z.receiveShadow = true; s.add(z);
  dag(s, 50, 220, 600, '#3d3a44', 61, 40, 120);
  /* Çakıl taşları */
  var nT = 900, r = rnd(31), tg = new T.InstancedMesh(new T.DodecahedronGeometry(.07, 0), new T.MeshStandardMaterial({color: '#9a8f80', flatShading: true}), nT), d = new T.Object3D();
  for(var i = 0; i < nT; i++){ d.position.set((r() - .5) * 30, .03, (r() - .5) * 30); d.rotation.set(r() * 3, r() * 3, 0); d.scale.setScalar(.6 + r() * 1.2); d.updateMatrix(); tg.setMatrixAt(i, d.matrix); }
  tg.receiveShadow = true; s.add(tg);
  /* Aydınlatma direkleri */
  var lambalar = [];
  for(var l = 0; l < 10; l++){
    var lx = (l % 5 - 2) * 26, lz = (Math.floor(l / 5) - .5) * 44 - 10;
    var dr = mesh(new T.CylinderGeometry(.18, .25, 14, 8), M('#55585e')); dr.position.set(lx, 7, lz); s.add(dr);
    var bas = new T.Mesh(new T.SphereGeometry(.6, 12, 8), new T.MeshBasicMaterial({color: '#ffe2a8'})); bas.position.set(lx, 14.2, lz); s.add(bas);
    if(l < 6){ var pl = new T.PointLight('#ffcf8a', 260, 60, 2); pl.position.set(lx, 13.5, lz); s.add(pl); lambalar.push(pl); }
  }
  /* Uzak kalabalık (oturan) */
  var K = kalabalik(s, 1400, 63);
  for(var k = 0; k < K.n; k++){
    var a = K.r() * PI * 2, rad = 14 + Math.pow(K.r(), .7) * 120;
    K.koy(k, Math.cos(a) * rad, 0, Math.sin(a) * rad - 20, K.r() * PI * 2, 1, .58);
  }
  K.bitir();
  /* Ön plan */
  var on = [], rr = rnd(5);
  var yer = [[-3, 2, 'otur-dua'], [-1.6, 3.4, 'otur'], [0, 1.6, 'otur-dua'], [2.2, 2.8, 'otur'], [3.4, 1.4, 'otur-dua'], [-4.6, -1, 'otur'], [4.8, -1.2, 'otur-dua'], [1, -2.5, 'egil'], [-1.8, -3, 'egil'], [3.2, -3.6, 'egil'], [-5.5, 4.5, 'otur']];
  yer.forEach(function(p, i){
    var kadin = i % 4 === 1;
    var ki = insan({kadin: kadin, ten: TENLER[(i + 2) % TENLER.length], renk: kadin ? KADIN_RENK[(i + 1) % KADIN_RENK.length] : null});
    ki.g.position.set(p[0], 0, p[1]); ki.g.rotation.y = rr() * PI * 2; ki.pz = p[2]; ki.f = rr() * 10; s.add(ki.g); on.push(ki);
  });
  var fener = new T.PointLight('#ffb766', 30, 12, 2); fener.position.set(0, 1.2, 0); s.add(fener);
  var fm = new T.Mesh(new T.CylinderGeometry(.12, .15, .35, 8), new T.MeshBasicMaterial({color: '#ffcf7a'})); fm.position.set(0, .18, 0); s.add(fm);
  /* Toplanan taş (yakın plan) ve kese */
  var kese = mesh(new T.SphereGeometry(.16, 14, 10), M('#6f8a5a')); kese.scale.set(1, 1.15, 1); kese.position.set(.55, .16, -2.9); s.add(kese);
  var ucan = [];
  for(var u = 0; u < 7; u++){ var tt = mesh(new T.DodecahedronGeometry(.045, 0), M('#b0a594', {flatShading: true})); s.add(tt); ucan.push(tt); }
  return {s: s, gu: gu, ay: ay, hemi: hemi, yd: yd, on: on, kese: kese, ucan: ucan, lambalar: lambalar, ayD: ayD};
};

/* ===================== DÜNYA 6: MİNA ve CEMRELER ===================== */
D.minaKur = function(){
  var s = new T.Scene();
  gok(s, '#4e8fcf', '#e6edf0', '#cfbb93');
  s.fog = new T.Fog('#e3ddd0', 160, 900);
  s.add(new T.HemisphereLight('#eef5ff', '#bda57d', 1.15));
  var gun = new T.DirectionalLight('#fff1d4', 2.6); gun.position.set(80, 140, 60); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048);
  var sc = gun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.far = 500; gun.shadow.bias = -.0006;
  s.add(gun); s.add(gun.target);
  var z = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.MeshStandardMaterial({map: gurultuDoku('#cdb994', '#94795a', 3500, 120)})); z.rotation.x = -PI / 2; z.receiveShadow = true; s.add(z);
  dag(s, 70, 220, 600, '#9a7f62', 71, 60, 160);
  /* Çadır şehri */
  var cg = cadirGeo(), nC = 2600, r = rnd(29), d = new T.Object3D();
  var cA = new T.InstancedMesh(cg[0], M('#fbfaf6', {roughness: .9}), nC), cB = new T.InstancedMesh(cg[1], M('#efece4'), nC);
  var say = 0;
  for(var gx = -40; gx <= 40; gx++){
    for(var gz = -40; gz <= -8; gz++){
      if(say >= nC) break;
      if(gx % 6 === 0 || gz % 7 === 0) continue;
      d.position.set(gx * 4.4, 0, gz * 4.4 - 30); d.updateMatrix(); cA.setMatrixAt(say, d.matrix); cB.setMatrixAt(say, d.matrix); say++;
    }
  }
  cA.count = cB.count = say; cA.castShadow = cB.castShadow = true; s.add(cA); s.add(cB);
  /* Cemerat köprüsü */
  var tas = M('#e6dcc8', {roughness: .7}), gri = M('#bdb5a6'), duvarM = M('#cfc3ab', {roughness: .9});
  var kat1 = mesh(new T.BoxGeometry(200, .4, 34), M('#d8d2c6', {roughness: .5})); kat1.position.set(0, .2, 0); s.add(kat1);
  var ust = mesh(new T.BoxGeometry(200, 1.2, 34), tas); ust.position.set(0, 11, 0); s.add(ust);
  for(var c = -9; c <= 9; c++){ for(var e = -1; e <= 1; e += 2){ var cl = mesh(new T.BoxGeometry(1.4, 10.4, 1.4), gri); cl.position.set(c * 11, 5.4, e * 15.5); s.add(cl); } }
  var cemre = [], adlar = [['Küçük Cemre', -65], ['Orta Cemre', -5], ['Büyük Cemre (Akabe)', 60]];
  adlar.forEach(function(a){
    var g = new T.Group(); g.position.set(a[1], 0, 0); s.add(g);
    var dv = mesh(new T.BoxGeometry(2.2, 22, 18), duvarM); dv.position.y = 11; g.add(dv);
    var hv = mesh(new T.TorusGeometry(7, .45, 10, 48), M('#a99e8c')); hv.rotation.x = PI / 2; hv.scale.set(.75, 1.45, 1); hv.position.y = .9; g.add(hv);
    var ic = new T.Mesh(new T.CircleGeometry(7, 40), M('#8d8575')); ic.rotation.x = -PI / 2; ic.scale.set(.75, 1.45, 1); ic.position.y = .45; g.add(ic);
    var hv2 = hv.clone(); hv2.position.y = 12.2; g.add(hv2);
    cemre.push({g: g, ad: a[0], x: a[1]});
  });
  /* Kalabalık köprüde */
  var K = kalabalik(s, 900, 101);
  var veri = [];
  for(var i = 0; i < K.n; i++){
    var hedef = cemre[Math.floor(K.r() * 3)].x, a = K.r() * PI * 2, rad = 7.2 + K.r() * 7;
    veri.push({x: hedef + Math.cos(a) * rad * .75, z: Math.sin(a) * rad * 1.45, f: K.r() * 10, ust: K.r() < .45});
  }
  for(var j = 0; j < K.n; j++){
    var v = veri[j], cz = Math.max(-16, Math.min(16, v.z));
    K.koy(j, v.x, v.ust ? 11.6 : .4, cz, Math.atan2(-(v.x - Math.round(v.x / 60) * 60), -cz) + PI, 1, 1);
  }
  K.bitir();
  /* Ön plan atıcılar (Akabe) */
  var on = [], rr = rnd(13);
  for(var k = 0; k < 8; k++){
    var kadin = k === 2 || k === 6;
    var ki = insan({kadin: kadin, ten: TENLER[k % TENLER.length], renk: kadin ? KADIN_RENK[(k + 2) % KADIN_RENK.length] : null});
    var aci = -1.1 + k * .32, rad2 = 11 + rr() * .8;
    ki.g.position.set(60 + Math.sin(aci) * rad2 * .75, .4, Math.cos(aci) * rad2 * 1.0 + 2);
    ki.g.lookAt(60, .4, 0); ki.f = rr(); s.add(ki.g); on.push(ki);
  }
  var taslar = [];
  for(var t = 0; t < 24; t++){ var tm = mesh(new T.DodecahedronGeometry(.06, 0), M('#8d8270', {flatShading: true})); tm.visible = false; s.add(tm); taslar.push(tm); }
  return {s: s, cemre: cemre, on: on, taslar: taslar, K: K};
};

/* ===================== DÜNYA 7: KURBAN ve PAYLAŞMA ===================== */
D.kurbanKur = function(){
  var s = new T.Scene();
  gok(s, '#6aa6dd', '#f2efe4', '#c9b98e');
  s.fog = new T.Fog('#eee8d8', 90, 520);
  s.add(new T.HemisphereLight('#f4f8ff', '#b9a17a', 1.2));
  var gun = new T.DirectionalLight('#fff1d6', 2.5); gun.position.set(40, 70, 50); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048);
  var sc = gun.shadow.camera; sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.far = 300; s.add(gun);
  var z = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.MeshStandardMaterial({map: gurultuDoku('#cdbb8f', '#8f7f58', 3000, 90)})); z.rotation.x = -PI / 2; z.receiveShadow = true; s.add(z);
  var cim = new T.Mesh(new T.CircleGeometry(14, 40), new T.MeshStandardMaterial({map: gurultuDoku('#9bb46a', '#5d7a3e', 2500, 6)})); cim.rotation.x = -PI / 2; cim.position.y = .03; cim.receiveShadow = true; s.add(cim);
  dag(s, 40, 200, 500, '#a68c6c', 81, 40, 110);
  /* Ağıl */
  var tahta = M('#8a6a45');
  var nD = 28;
  for(var i = 0; i < nD; i++){
    var a = i / nD * PI * 2, x = Math.cos(a) * 9, zz = Math.sin(a) * 6.5;
    var dk = mesh(new T.BoxGeometry(.22, 1.4, .22), tahta); dk.position.set(x, .7, zz); s.add(dk);
    var a2 = (i + 1) / nD * PI * 2, x2 = Math.cos(a2) * 9, z2 = Math.sin(a2) * 6.5;
    var uz = Math.hypot(x2 - x, z2 - zz);
    [.55, 1.1].forEach(function(h){ var rl = mesh(new T.BoxGeometry(uz, .12, .08), tahta); rl.position.set((x + x2) / 2, h, (zz + z2) / 2); rl.rotation.y = -Math.atan2(z2 - zz, x2 - x); s.add(rl); });
  }
  var kuzular = [], r = rnd(3);
  [[-3, -1.5], [1.5, -2.5], [3.8, 1], [-1, 2.2], [-4.8, 1.8]].forEach(function(p, i){
    var kz = kuzu(i === 2 ? '#e9dfcf' : '#f4f0e6'); kz.g.position.set(p[0], 0, p[1]); kz.g.rotation.y = r() * PI * 2; kz.g.scale.setScalar(.95 + r() * .2); s.add(kz.g); kz.f = r() * 10; kuzular.push(kz);
  });
  var ag = new T.Group(); ag.position.set(-12, 0, -8); s.add(ag);
  var gv = mesh(new T.CylinderGeometry(.4, .6, 5, 8), M('#7a5a3a')); gv.position.y = 2.5; ag.add(gv);
  var tc = mesh(new T.IcosahedronGeometry(3.2, 1), new T.MeshStandardMaterial({color: '#5f8f45', flatShading: true})); tc.position.y = 6.2; ag.add(tc);
  var hacilar = [];
  [[6.5, 4.5, PI * 1.2], [-6.5, 4.8, PI * .8]].forEach(function(p, i){
    var k = insan({ten: TENLER[i + 1]}); k.g.position.set(p[0], 0, p[1]); k.g.rotation.y = p[2]; s.add(k.g); hacilar.push(k);
  });
  /* Paylaşma köyü (x≈120) */
  var koy = new T.Group(); koy.position.set(120, 0, 0); s.add(koy);
  var evRenk = ['#e8d6b3', '#d9c09a', '#efe3cc', '#d6b796', '#e3cfae'];
  var evler = [];
  for(var e = 0; e < 5; e++){
    var ev = new T.Group(); var ex = (e - 2) * 9, ez = -9 - (e % 2) * 2; ev.position.set(ex, 0, ez); koy.add(ev);
    var g1 = mesh(new T.BoxGeometry(6.5, 4.6, 6), M(evRenk[e])); g1.position.y = 2.3; ev.add(g1);
    var c1 = mesh(new T.ConeGeometry(5, 2.4, 4), M('#b4644a')); c1.rotation.y = PI / 4; c1.position.y = 5.8; c1.scale.z = .9; ev.add(c1);
    var kp = mesh(new T.BoxGeometry(1.4, 2.4, .12), M('#6a4a30')); kp.position.set(0, 1.2, 3.02); ev.add(kp);
    var pn = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshStandardMaterial({color: '#ffe7a8', emissive: '#ffcf70', emissiveIntensity: .35})); pn.position.set(1.9, 2.8, 3.02); ev.add(pn);
    evler.push({g: ev, x: ex, z: ez});
  }
  var tasiyicilar = [], aileler = [];
  for(var t = 0; t < 5; t++){
    var k2 = insan({ihram: false, ten: TENLER[(t + 2) % TENLER.length], renk: GUNLUK[t % GUNLUK.length]});
    var pk = new T.Group(); var kut = mesh(new T.BoxGeometry(.55, .4, .4), M('#e9d3a8')); pk.add(kut);
    var sr = mesh(new T.BoxGeometry(.57, .42, .08), M('#c0392b')); pk.add(sr); var sr2 = mesh(new T.BoxGeometry(.08, .42, .42), M('#c0392b')); pk.add(sr2);
    pk.position.set(0, 1.1, .38); k2.govde.add(pk); k2.paket = pk;
    koy.add(k2.g); tasiyicilar.push(k2);
    var aile = insan({kadin: t % 2 === 0, ihram: false, ten: TENLER[(t + 4) % TENLER.length], renk: t % 2 === 0 ? KADIN_RENK[(t + 3) % KADIN_RENK.length] : GUNLUK[(t + 3) % GUNLUK.length]});
    aile.g.position.set(evler[t].x, 0, evler[t].z + 3.8); koy.add(aile.g); aileler.push(aile);
    var cocuk = insan({kadin: t % 2 === 1, ihram: false, ten: TENLER[(t + 4) % TENLER.length], renk: ['#e57f5a', '#5aa0e5', '#7fc06a', '#e5c25a', '#b07ad6'][t], boy: .62});
    cocuk.g.position.set(evler[t].x + 1.1, 0, evler[t].z + 3.9); koy.add(cocuk.g); aileler.push(cocuk);
  }
  /* Kalp/ışık parçacıkları */
  var kalpTuval = tuval(64, 64, function(x){ x.fillStyle = '#ff6b8b'; x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(4, 34, 8, 8, 32, 20); x.bezierCurveTo(56, 8, 60, 34, 32, 54); x.fill(); });
  var kalpMat = new T.SpriteMaterial({map: doku(kalpTuval), transparent: true, depthWrite: false});
  var kalpler = [];
  for(var h = 0; h < 14; h++){ var sp = new T.Sprite(kalpMat); sp.scale.setScalar(.7); koy.add(sp); kalpler.push(sp); }
  /* Tıraş alanı (x≈-120) */
  var tr = new T.Group(); tr.position.set(-120, 0, 0); s.add(tr);
  var cg = cadirGeo();
  for(var cx = -3; cx <= 3; cx++){ var ca = mesh(cg[0], M('#fbfaf6')); var cb = mesh(cg[1], M('#efece4')); ca.position.set(cx * 4.6, 0, -9); cb.position.copy(ca.position); tr.add(ca); tr.add(cb); }
  var berber = insan({ten: TENLER[2], sac: '#1e1813'}); berber.g.position.set(0, 0, 0); berber.g.rotation.y = 0; tr.add(berber.g);
  var arkadas = insan({ten: TENLER[4]}); arkadas.g.position.set(2.2, 0, -1.4); arkadas.g.rotation.y = -.6; tr.add(arkadas.g);
  var pg = new T.BufferGeometry(), np = 160, pp = new Float32Array(np * 3);
  pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  var parc = new T.Points(pg, new T.PointsMaterial({color: '#fff1a6', size: .022, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
  parc.frustumCulled = false; tr.add(parc);
  return {s: s, kuzular: kuzular, hacilar: hacilar, koy: koy, evler: evler, tasiyicilar: tasiyicilar, aileler: aileler, kalpler: kalpler, tr: tr, berber: berber, arkadas: arkadas, parc: parc, pp: pp, np: np};
};

/* ===================== DÜNYA 8: SAFÂ – MERVE ===================== */
D.sayKur = function(){
  var s = new T.Scene();
  s.background = new T.Color('#d9d3c6');
  s.fog = new T.Fog('#e6e1d6', 60, 190);
  s.add(new T.HemisphereLight('#ffffff', '#cbbf9f', 1.35));
  var isik = new T.DirectionalLight('#fff4e0', 1.2); isik.position.set(10, 40, 10); isik.castShadow = true; isik.shadow.mapSize.set(2048, 2048);
  var sc = isik.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 20; sc.bottom = -20; s.add(isik);
  var L = 56;
  var zem = new T.Mesh(new T.PlaneGeometry(26, L * 2 + 40), new T.MeshStandardMaterial({map: mermerDoku(), roughness: .28, metalness: .05}));
  zem.rotation.x = -PI / 2; zem.receiveShadow = true; s.add(zem);
  var tavan = new T.Mesh(new T.PlaneGeometry(26, L * 2 + 40), new T.MeshStandardMaterial({color: '#efe8da', side: T.DoubleSide, map: tuvalTavan()}));
  tavan.rotation.x = PI / 2; tavan.position.y = 11; s.add(tavan);
  var duvarM = new T.MeshStandardMaterial({map: doku(pencereTuval(false), 12, 1), roughness: .8, side: T.DoubleSide});
  [-13, 13].forEach(function(x){ var dv = new T.Mesh(new T.PlaneGeometry(L * 2 + 40, 11), duvarM); dv.position.set(x, 5.5, 0); dv.rotation.y = PI / 2; s.add(dv); });
  var nS = 22, sut = new T.InstancedMesh(new T.CylinderGeometry(.5, .5, 11, 12), M('#f3efe6', {roughness: .35}), nS * 2), d = new T.Object3D();
  for(var i = 0; i < nS; i++){ [-6.5, 6.5].forEach(function(x, j){ d.position.set(x, 5.5, -L + i * (L * 2 / (nS - 1))); d.updateMatrix(); sut.setMatrixAt(i * 2 + j, d.matrix); }); }
  sut.castShadow = true; s.add(sut);
  var ayrac = mesh(new T.BoxGeometry(.6, 1, L * 1.6), M('#d9cfbd')); ayrac.position.set(0, .5, 0); s.add(ayrac);
  /* Yeşil ışıklı bölüm */
  var yesil = new T.MeshStandardMaterial({color: '#1f9a58', emissive: '#22c26a', emissiveIntensity: 1.6});
  [-8, 8].forEach(function(zz){ for(var x = -12; x <= 12; x += 24){ var yb = new T.Mesh(new T.BoxGeometry(.3, 10.5, 1.2), yesil); yb.position.set(x * .98, 5.4, zz); s.add(yb); } var ys = new T.Mesh(new T.BoxGeometry(25, .3, 1.2), yesil); ys.position.set(0, 10.8, zz); s.add(ys); });
  var yl = new T.PointLight('#35e07f', 60, 26, 2); yl.position.set(0, 9, 0); s.add(yl);
  /* Tepeler */
  function tepe(zz, ad, seed){
    var g = new T.Group(); g.position.set(0, 0, zz); s.add(g);
    var k = kaya(7, 3.2, '#8a7d6c', seed); g.add(k);
    var cam = new T.Mesh(new T.CylinderGeometry(8.2, 8.2, 3.6, 32, 1, true), new T.MeshStandardMaterial({color: '#cfe8f2', transparent: true, opacity: .25, roughness: .05, side: T.DoubleSide})); cam.position.y = 1.8; g.add(cam);
    var kb = mesh(new T.SphereGeometry(9.5, 28, 14, 0, PI * 2, 0, PI / 2), M('#ece4d2', {side: T.DoubleSide})); kb.position.y = 11; kb.scale.y = .55; g.add(kb);
    return g;
  }
  var safa = tepe(-L - 8, 'SAFÂ', 4), merve = tepe(L + 8, 'MERVE', 6);
  /* Kalabalık şeritleri */
  var K = kalabalik(s, 620, 141);
  var veri = [];
  for(var q = 0; q < K.n; q++){ veri.push({yon: q % 2 ? 1 : -1, x: (q % 2 ? 1.5 + K.r() * 9.5 : -1.5 - K.r() * 9.5), z0: K.r(), hiz: .75 + K.r() * .5, f: K.r() * 10}); }
  var kahraman = insan({ten: TENLER[1]}); s.add(kahraman.g);
  var yol = new T.Group(); s.add(yol);
  /* Zemzem (x≈200) */
  var zm = new T.Group(); zm.position.set(200, 0, 0); s.add(zm);
  var zz0 = new T.Mesh(new T.CircleGeometry(40, 40), new T.MeshStandardMaterial({map: mermerDoku(), roughness: .3})); zz0.rotation.x = -PI / 2; zm.add(zz0);
  var cesme = mesh(new T.CylinderGeometry(1.8, 2.1, 1.1, 32), M('#e9e5dc', {roughness: .3})); cesme.position.y = .55; zm.add(cesme);
  var su = new T.Mesh(new T.CircleGeometry(1.6, 32), new T.MeshStandardMaterial({color: '#5ec8f0', emissive: '#2aa8e0', emissiveIntensity: .8, roughness: .05, metalness: .2})); su.rotation.x = -PI / 2; su.position.y = 1.08; zm.add(su);
  var zpg = new T.BufferGeometry(), zn = 400, zpp = new Float32Array(zn * 3);
  zpg.setAttribute('position', new T.BufferAttribute(zpp, 3));
  var zpar = new T.Points(zpg, new T.PointsMaterial({color: '#a8e6ff', size: .09, transparent: true, depthWrite: false, blending: T.AdditiveBlending})); zpar.frustumCulled = false; zm.add(zpar);
  var zl = new T.PointLight('#7fd8ff', 40, 14, 2); zl.position.set(0, 2.5, 0); zm.add(zl);
  zm.add(new T.Mesh(new T.CylinderGeometry(30, 30, 20, 48, 1, true), new T.MeshStandardMaterial({color: '#d6cdb8', side: T.BackSide})));
  return {s: s, L: L, K: K, veri: veri, kahraman: kahraman, safa: safa, merve: merve, zm: zm, zpp: zpp, zn: zn, zpar: zpar};
};
function tuvalTavan(){
  return doku(tuval(256, 256, function(x, w, h){
    x.fillStyle = '#f1ebde'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d8ccb3'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#fff8e6'; x.beginPath(); x.arc(w / 2, h / 2, 40, 0, PI * 2); x.fill();
    x.strokeStyle = '#d6c7a8'; x.lineWidth = 3; x.stroke();
  }), 4, 30);
}
})();
