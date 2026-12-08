/* Hac Yolculuğu – 3D Animasyon · sahne yönetimi (kamera, hareket, ekran yazıları)
   Her sahne: guncelle(z, kam) → {s: THREE.Scene, flas, etiket[], sayac}
   z = {t: sahne içi saniye, sure, u: t/sure, c: cümle başlangıçları, ce: bitişleri} */
(function(){
'use strict';
var T = window.THREE, D = window.HAC3D_DUNYA, PI = Math.PI;
function cl(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
function ss(x){ x = cl(x); return x * x * (3 - 2 * x); }
function ar(t, a, b){ return ss((t - a) / (b - a)); }
function lerp(a, b, k){ return a + (b - a) * k; }
function V(x, y, z){ return new T.Vector3(x, y, z); }
function egri(ps){ return new T.CatmullRomCurve3(ps.map(function(p){ return V(p[0], p[1], p[2]); }), false, 'centripetal'); }
function kamYol(kam, pc, lc, u){ kam.position.copy(pc.getPoint(cl(u))); kam.lookAt(lc.getPoint(cl(u))); }
/* sahne içinde dünya değişimi: ts anında beyaz/siyah geçiş */
function gecis(t, ts, renk, gen){ gen = gen || .55; var d = Math.abs(t - ts); return d > gen ? null : {renk: renk || '#ffffff', a: 1 - d / gen}; }
function c(z, i, yedek){ return z.c[i] !== undefined ? z.c[i] : yedek; }

var W = {};
var S = window.HAC3D_SAHNE = {};
S.kur = function(){
  W.dunya = D.dunyaKur(); W.mekke = D.mekkeKur(); W.mikat = D.mikatKur(); W.arafat = D.arafatKur();
  W.muz = D.muzdelifeKur(); W.mina = D.minaKur(); W.kurban = D.kurbanKur(); W.say = D.sayKur();
  return W;
};

/* ---------- 1. HAC YOLCULUĞU BAŞLIYOR ---------- */
var mkP = egri([[0, 230, 260], [120, 170, 120], [110, 95, -40], [-20, 60, -95], [-70, 34, -40], [-58, 18, 30]]);
var mkL = egri([[0, 0, 0], [0, 0, 0], [0, 5, 0], [0, 6, 0], [0, 6, 0], [0, 7, 0]]);
function s1(z, kam){
  var gec = c(z, 4, z.sure * .55) - .4;
  var dW = W.dunya;
  if(z.t < gec){
    var k = z.t / gec;
    var lat = lerp(28, 21.4, ss(k * 1.2)), lon = lerp(-8, 39.8, ss(k * 1.15));
    var uz = lerp(42, 16, ss(k / .78)); if(k > .78) uz = lerp(16, 10.9, Math.pow(cl((k - .78) / .22), 2));
    kam.position.copy(D.llv(lat + 6 * (1 - k), lon, uz));
    var bak = D.llv(21.4, 39.8, 10).multiplyScalar(ss((k - .55) / .45));
    kam.up.set(0, 1, 0); kam.lookAt(bak);
    dW.bulut.rotation.y = z.t * .01;
    var pk = ar(z.t, c(z, 3, gec * .6) - .2, c(z, 3, gec * .6) + .8);
    dW.pin.scale.setScalar(Math.max(.001, pk));
    var nab = (z.t * .8) % 1; dW.halka.scale.setScalar(1 + nab * 3); dW.halka.material.opacity = (1 - nab) * pk;
    var et = [];
    if(pk > .1) et.push({p: dW.mekke.clone().multiplyScalar(1.065), y: 'Mekke', a: pk});
    var ay = ar(z.t, c(z, 3, gec * .6), c(z, 3, gec * .6) + 1) * (1 - ar(z.t, gec - 1.6, gec - .8));
    if(ay > 0) et.push({p: D.llv(24, 45, 10.2), y: 'Arabistan Yarımadası', a: ay, kucuk: true});
    return {s: dW.s, flas: gecis(z.t, gec, '#ffffff', .6), etiket: et};
  }
  var m = (z.t - gec) / (z.sure - gec);
  kamYol(kam, mkP, mkL, ss(m));
  if(tavafci) tavafci.forEach(function(k){ k.g.visible = false; });
  D.mekkeGece(W.mekke, 0); W.mekke.okMat.opacity = 0; W.mekke.cizgi.material.opacity = 0;
  D.mekkeKalabalik(W.mekke, z.t, .9);
  var e2 = [];
  var a1 = ar(z.t, gec + 1, gec + 2.2);
  if(a1 > 0) e2.push({p: V(0, 15.5, 0), y: 'Kâbe', a: a1});
  if(a1 > 0) e2.push({p: V(-60, 34, 60), y: 'Mescid-i Haram', a: a1 * (1 - ar(m, .7, .85)), kucuk: true});
  return {s: W.mekke.s, flas: gecis(z.t, gec, '#ffffff', .6), etiket: e2};
}

/* ---------- 2. İHRAMA GİRME ---------- */
var ihP = egri([[0, 14, 46], [10, 7, 26], [9, 3.2, 14], [0, 2.4, 11.5], [-8, 2.6, 12], [-11, 2.4, 6]]);
var ihL = egri([[0, 4, -10], [0, 2.5, 0], [0, 1.6, 3], [0, 1.4, 4.5], [0, 1.4, 4.5], [0, 1.4, 4]]);
function s2(z, kam){
  var w = W.mikat; kamYol(kam, ihP, ihL, ss(z.u * 1.03));
  var bas = c(z, 2, z.sure * .3) - .4, aralik = 1.1;
  var npar = 0;
  w.kisiler.forEach(function(k, i){
    var f = z.t + i;
    if(k.z0 === undefined){ k.z0 = k.g.position.z; k.ry0 = k.g.rotation.y; }
    k.g.position.z = k.z0; k.g.rotation.y = k.ry0;
    if(k.erkek){
      var tk = ar(z.t, bas + k.donus * aralik, bas + k.donus * aralik + 1);
      var beyaz = new T.Color('#f6f4ee');
      if(!k._ilk){ k._ilk = {u: k.mat.ust.color.clone(), p: k.mat.pant.color.clone(), b: k.mat.baldir.color.clone(), ka: k.mat.kolAlt.color.clone()}; }
      k.mat.ust.color.copy(k._ilk.u).lerp(beyaz, tk);
      k.mat.pant.color.copy(k._ilk.p).lerp(beyaz, tk);
      k.mat.baldir.color.copy(k._ilk.b).lerp(k.mat.ten.color, tk);
      k.mat.kolAlt.color.copy(k._ilk.ka).lerp(k.mat.ten.color, tk);
      k.izar.visible = tk > .5;
      if(tk > 0 && tk < 1){
        for(var j = 0; j < 30 && npar < w.np; j++, npar++){
          var a = j / 30 * PI * 2 + z.t * 3, rr = .5 + Math.sin(j * 7.3) * .1, hy = ((j * .37 + z.t * 1.4) % 1) * 1.9;
          w.pp[npar*3] = k.g.position.x + Math.cos(a) * rr; w.pp[npar*3+1] = hy; w.pp[npar*3+2] = k.g.position.z + Math.sin(a) * rr;
        }
      }
    }
    var tel = ar(z.t, c(z, 4, z.sure * .55), c(z, 4, z.sure * .55) + 1) * (1 - ar(z.t, c(z, 6, z.sure * .75), c(z, 6, z.sure * .75) + 1));
    if(tel > .02) D.poz(k, 'telbiye', f, tel);
    else D.poz(k, 'dur', f);
    var yur = ar(z.t, z.sure - 7, z.sure - 5);
    if(yur > 0){ D.poz(k, 'yuru', f * 6); k.g.rotation.y = PI; k.g.position.z = k.z0 - (z.t - (z.sure - 7)) * 1.1 * yur; }
  });
  for(var q = npar; q < w.np; q++){ w.pp[q*3+1] = -50; }
  w.parc.geometry.attributes.position.needsUpdate = true;
  return {s: w.s};
}

/* ---------- 3. ARAFAT VAKFESİ ---------- */
var afP = egri([[-150, 70, 190], [-60, 40, 150], [10, 18, 110], [12, 6, 62], [0, 3.2, 52], [-14, 4, 48]]);
var afL = egri([[0, 10, -40], [0, 8, -60], [0, 8, -80], [0, 6, 20], [0, 2, 40], [0, 2.4, 40]]);
function s3(z, kam){
  var w = W.arafat; kamYol(kam, afP, afL, ss(z.u));
  D.arafatGunes(w, z.u * .55);
  var K = w.K, v = w.veri;
  for(var i = 0; i < K.n; i++){ var o = v[i]; K.koy(i, o.x, 0, o.z, PI + o.ry + Math.sin(z.t * .4 + o.f) * .05, 1, 1 + Math.sin(z.t * 1.1 + o.f) * .01); }
  K.bitir();
  w.on.forEach(function(k){ D.poz(k, 'dua', z.t + k.f, ar(z.t, 1 + k.f * .1, 2.5 + k.f * .1)); });
  var et = [];
  var a = ar(z.u, .12, .2) * (1 - ar(z.u, .5, .6));
  if(a > 0) et.push({p: V(0, w.tepeY + 11, -95), y: 'Cebel-i Rahme', a: a, kucuk: true});
  var b = ar(z.u, .05, .12) * (1 - ar(z.u, .3, .4));
  if(b > 0) et.push({p: V(0, 6, 0), y: 'Arafat', a: b});
  return {s: w.s, etiket: et};
}

/* ---------- 4. MÜZDELİFE ---------- */
var yolP = egri([[60, 26, 140], [95, 14, 90], [120, 9, 60]]);
var yolL = egri([[150, 0, 20], [170, 2, 10], [200, 2, 0]]);
var mzP = egri([[0, 40, 70], [12, 12, 26], [8, 4, 11], [3, 1.9, 3.2], [1.5, 1.2, -.6], [0, 2.4, 8]]);
var mzL = egri([[0, 0, -20], [0, 1, 0], [0, 1, 0], [.8, .3, -2.6], [.6, .2, -2.9], [0, 1.4, 0]]);
var mzGun = [['#060b22', '#1b2850', '#0d0f16'], ['#2f5a9a', '#f3b27a', '#3b3026']];
function s4(z, kam){
  var gec = c(z, 1, z.sure * .25) - .5;
  if(z.t < gec){
    var w = W.arafat, k = z.t / gec;
    kamYol(kam, yolP, yolL, ss(k));
    D.arafatGunes(w, .9 + .1 * k);
    var K = w.K, n = K.n, dir = V(Math.cos(-PI / 2.6 + PI / 2), 0, 0);
    for(var i = 0; i < n; i++){
      var o = w.veri[i], p = ((i / n) + z.t * .012) % 1;
      var along = -200 + p * 520, lat = (o.x / 76) * 22;
      var x = 140 + along * Math.cos(PI / 2.6) + lat * Math.sin(PI / 2.6), zz = 40 - along * Math.sin(PI / 2.6) + lat * Math.cos(PI / 2.6);
      K.koy(i, x, Math.abs(Math.sin(z.t * 3 + o.f)) * .05, zz, -PI / 2.6 + PI / 2 + PI, 1, 1);
    }
    K.bitir();
    w.on.forEach(function(kk){ D.poz(kk, 'dua', z.t + kk.f, .3); });
    return {s: w.s, flas: gecis(z.t, gec, '#000000', .7), etiket: z.t > 1 && z.t < gec - 1 ? [{p: V(260, 10, -60), y: 'Müzdelife yönü →', a: ar(z.t, 1, 2), kucuk: true}] : []};
  }
  var m = W.muz, u = (z.t - gec) / (z.sure - gec);
  kamYol(kam, mzP, mzL, ss(u));
  var sabah = ar(z.t, c(z, 5, z.sure * .85) - .5, z.sure - .5);
  D.gokRenk(m.gu, mzGun[0], mzGun[1], sabah);
  m.yd.material.opacity = .9 * (1 - sabah);
  m.hemi.intensity = .55 + sabah * .7; m.ay.intensity = .9 + sabah * .9;
  m.s.fog.color.set('#0e1630').lerp(new T.Color('#c49a7c'), sabah);
  m.on.forEach(function(kk){ D.poz(kk, kk.pz, z.t + kk.f); });
  /* taş toplama yakın planı */
  var tb = c(z, 4, z.sure * .6), say = 0;
  m.ucan.forEach(function(tt, i){
    var b0 = tb + i * .55, q = cl((z.t - b0) / .5);
    var bas = V(.9 + i * .05, .03, -2.4 - (i % 3) * .1), son = V(.55, .3, -2.9);
    if(z.t < b0){ tt.position.copy(bas); tt.visible = true; }
    else if(q < 1){ tt.position.copy(bas).lerp(son, q); tt.position.y += Math.sin(q * PI) * .35; tt.visible = true; }
    else { tt.visible = false; say++; }
  });
  var et = [];
  var a = ar(z.t, gec + .8, gec + 2) * (1 - ar(u, .45, .55));
  if(a > 0) et.push({p: V(0, 5, -20), y: 'Müzdelife', a: a});
  var sayac = z.t > tb - .5 ? {b: 'Toplanan taş', d: String(say * 7), ek: say >= 7 ? 'Şeytan taşlama için taşlar hazır' : 'Nohut büyüklüğünde taşlar'} : null;
  return {s: m.s, flas: gecis(z.t, gec, '#000000', .7), etiket: et, sayac: sayac};
}

/* ---------- 5. MİNA ve ŞEYTAN TAŞLAMA ---------- */
var mnP = egri([[-160, 120, -160], [-120, 60, 60], [-20, 30, 70], [40, 12, 40], [62, 3.4, 22], [56, 2.6, 17]]);
var mnL = egri([[0, 0, -80], [0, 10, 0], [10, 8, 0], [55, 8, 0], [60, 6, 0], [60, 5, 0]]);
function s5(z, kam){
  var w = W.mina; kamYol(kam, mnP, mnL, ss(z.u));
  var atBas = c(z, 1, z.sure * .2);
  var atan = 0;
  w.taslar.forEach(function(t){ t.visible = false; });
  var hedef = V(60, 6, 0);
  w.on.forEach(function(k, i){
    if(z.t < atBas){ D.poz(k, 'dur', z.t + i); return; }
    var per = 2.2 + (i % 3) * .3, f = (z.t - atBas) / per + k.f;
    D.poz(k, 'at', f);
    var p = ((f % 1) + 1) % 1;
    if(p > .62 && p < .95){
      var q = (p - .62) / .33, tt = w.taslar[i % w.taslar.length];
      var el = V(0, 2.1, .3).applyMatrix4(k.g.matrixWorld);
      tt.visible = true;
      var son = hedef.clone().add(V(Math.sin(i * 3.1) * .6, -4.5 + Math.cos(i) * 1.5, Math.sin(i * 1.7) * 3));
      tt.position.copy(el).lerp(son, q); tt.position.y += Math.sin(q * PI) * 1.6;
    }
    if(i === 0) atan = Math.min(7, Math.floor(f + .38));
  });
  var et = [];
  var lab = ar(z.u, .3, .38) * (1 - ar(z.u, .62, .7));
  if(lab > 0) w.cemre.forEach(function(cm){ et.push({p: V(cm.x, 24, 0), y: cm.ad, a: lab, kucuk: true}); });
  var mn = ar(z.u, .03, .1) * (1 - ar(z.u, .2, .28));
  if(mn > 0) et.push({p: V(0, 4, -120), y: 'Mina çadırları', a: mn});
  var sayac = z.t > atBas ? {b: 'Akabe cemresi', d: Math.max(0, atan) + ' / 7', ek: 'Her taşta: “Allâhu ekber”', nokta: [Math.max(0, atan), 7]} : null;
  return {s: w.s, etiket: et, sayac: sayac};
}

/* ---------- 6. KURBAN ve TIRAŞ ---------- */
var kbP = egri([[0, 16, 30], [10, 6, 16], [7, 3, 10], [-2, 2.4, 9], [-8, 3, 6]]);
var kbL = egri([[0, 1, 0], [0, 1, 0], [0, .9, 0], [0, .9, 0], [0, 1, 0]]);
var pyP = egri([[120, 20, 40], [128, 7, 18], [118, 4, 12], [110, 3.5, 6]]);
var pyL = egri([[120, 2, -8], [120, 2, -6], [120, 2, -6], [116, 2, -7]]);
function s6(z, kam){
  var w = W.kurban;
  var g1 = c(z, 3, z.sure * .45) - .3, g2 = c(z, 4, z.sure * .62) - .3;
  if(z.t < g1){
    kamYol(kam, kbP, kbL, ss(z.t / g1));
    w.kuzular.forEach(function(k){ k.bas.rotation.x = .25 + Math.max(0, Math.sin(z.t * .9 + k.f)) * .5; k.g.rotation.y += .0015 * Math.sin(k.f); });
    w.hacilar.forEach(function(h, i){ D.poz(h, i ? 'okşa' : 'dua', z.t + i, .6); });
    return {s: w.s, flas: gecis(z.t, g1, '#fff7e0', .6), etiket: z.t > 1 && z.t < g1 - 3 ? [{p: V(0, 3, 0), y: 'Kurbanlık', a: ar(z.t, 1, 2), kucuk: true}] : []};
  }
  if(z.t < g2){
    var k2 = (z.t - g1) / (g2 - g1);
    kamYol(kam, pyP, pyL, ss(k2));
    w.tasiyicilar.forEach(function(ts, i){
      var ev = w.evler[i], q = cl(k2 * 1.25 - i * .06);
      var bx = ev.x + (i % 2 ? 6 : -6), bz = 14;
      var ex = ev.x - .1, ez = ev.z + 5.2;
      ts.g.position.set(lerp(bx, ex, ss(q)), 0, lerp(bz, ez, ss(q)));
      ts.g.rotation.y = Math.atan2(ex - bx, ez - bz);
      if(q < 1){ D.poz(ts, 'tasi', z.t * 6 + i); ts.paket.visible = true; }
      else { D.poz(ts, 'dur', z.t); ts.paket.visible = false; }
    });
    w.aileler.forEach(function(a, i){ D.poz(a, 'dur', z.t + i); if(i % 2 === 0) a.kL.p.rotation.x = -.6 * ar(k2, .7, .9); });
    w.kalpler.forEach(function(sp, i){
      var ev = w.evler[i % 5], p = ((z.t * .35 + i * .37) % 1);
      sp.position.set(ev.x + Math.sin(i * 2.3) * 1.5, 3 + p * 5, ev.z + 4.5);
      sp.material.opacity = Math.sin(p * PI) * ar(k2, .55, .75);
    });
    var et = [{p: V(120, 9, -9), y: 'Kurban eti paylaşılır', a: ar(k2, .2, .35) * (1 - ar(k2, .9, 1))}];
    return {s: w.s, flas: gecis(z.t, g1, '#fff7e0', .6) || gecis(z.t, g2, '#fff7e0', .6), etiket: et};
  }
  /* tıraş */
  var k3 = (z.t - g2) / (z.sure - g2);
  var tx = -120;
  kam.position.set(tx + lerp(2.4, 1.5, ss(k3)), lerp(2.1, 1.9, ss(k3)), lerp(3.6, 2.5, ss(k3)));
  kam.lookAt(tx, 1.62, 0);
  var b = w.berber, tk = ar(k3, .1, .45);
  D.poz(b, 'dur', z.t); b.bas.rotation.y = .3 * Math.sin(z.t * .5);
  b.sac.scale.setScalar(1 - tk * .99); b.sac.visible = tk < .98;
  D.poz(w.arkadas, 'dur', z.t + 2);
  var np = 0;
  if(tk > 0 && tk < 1){
    for(var j = 0; j < w.np; j++, np++){
      var a = j * 2.4 + z.t * 2, r = .15 + (j % 7) * .02, hy = 1.8 + ((j * .13 + z.t * .6) % 1) * .5;
      w.pp[j*3] = Math.cos(a) * r; w.pp[j*3+1] = hy; w.pp[j*3+2] = Math.sin(a) * r;
    }
  }
  for(var q2 = np; q2 < w.np; q2++) w.pp[q2*3+1] = -50;
  w.parc.geometry.attributes.position.needsUpdate = true;
  return {s: w.s, flas: gecis(z.t, g2, '#fff7e0', .6), etiket: []};
}

/* ---------- 7. TAVAF ---------- */
var tvP = egri([[110, 140, 150], [40, 60, 70], [-14, 22, 34], [-24, 6, 22]]);
var tvL = egri([[0, 0, 0], [0, 4, 0], [0, 6, 0], [0, 5, 0]]);
var tavafci = null;
function s7(z, kam){
  var w = W.mekke;
  if(!tavafci){
    tavafci = []; for(var i = 0; i < 7; i++){ var k = D.insan({kadin: i % 3 === 2, ten: D.TENLER[i], renk: i % 3 === 2 ? D.KADIN_RENK[i] : null}); k.r = 10.4 + (i % 3) * .9; k.of = i * .22; w.s.add(k.g); k.g.visible = false; tavafci.push(k); }
  }
  D.mekkeGece(w, 0);
  var tb = c(z, 1, z.sure * .2), te = Math.max(tb + 12, c(z, 5, z.sure * .85));
  var donus = 7 * cl((z.t - tb) / (te - tb));
  var bas = 225 * PI / 180;
  var a0 = bas + donus * PI * 2;
  var yakin = ar(z.u, .18, .3);
  if(yakin < 1){ kamYol(kam, tvP, tvL, ss(z.u / .3)); }
  if(yakin > 0){
    var ka = a0 - .42, kr = 25;
    var p = V(Math.cos(ka) * kr, 10.5, -Math.sin(ka) * kr);
    if(yakin < 1){ kam.position.lerp(p, yakin); } else kam.position.copy(p);
    kam.lookAt(Math.cos(a0 + .3) * 8.5, 3.5, -Math.sin(a0 + .3) * 8.5);
  }
  var son = ar(z.t, te + .2, z.sure - 1);
  if(son > 0){ var pp = V(34, 52, 46); kam.position.lerp(pp, ss(son)); kam.lookAt(0, 6, 0); }
  D.mekkeKalabalik(w, z.t, 1.4);
  tavafci.forEach(function(k, i){
    k.g.visible = true;
    var a = a0 - k.of;
    k.g.position.set(Math.cos(a) * k.r, 0, -Math.sin(a) * k.r);
    k.g.rotation.y = a + PI;
    D.poz(k, 'yuru', z.t * 7 + i);
  });
  /* yön okları */
  var okA = ar(z.u, .2, .3) * (1 - ar(z.u, .55, .65));
  w.okMat.opacity = okA * .85;
  w.okG.children.forEach(function(o, i){ var a = i / 12 * PI * 2 + z.t * .4; o.position.set(Math.cos(a) * 46.5 * .2 + Math.cos(a) * 0, .07, -Math.sin(a) * 9.3); o.position.x = Math.cos(a) * 9.3; o.rotation.z = a; });
  w.cizgi.material.opacity = ar(z.t, tb - 1, tb) * .7;
  var et = [];
  var ea = ar(z.t, c(z, 2, tb + 4) - .3, c(z, 2, tb + 4) + .6) * (1 - ar(z.t, c(z, 3, tb + 8), c(z, 3, tb + 8) + 1));
  if(ea > 0) et.push({p: w.esved.getWorldPosition(V(0, 0, 0)).add(V(0, 1, 0)), y: 'Hacerü’l-esved', a: ea, kucuk: true});
  var sayac = z.t > tb - .5 ? {b: 'Tavaf turu', d: Math.min(7, Math.floor(donus) + 1) + ' / 7', ek: donus >= 7 ? 'Tavaf tamamlandı' : 'Kâbe solda · saat yönünün tersine', nokta: [Math.min(7, Math.floor(donus)), 7]} : null;
  return {s: w.s, etiket: et, sayac: sayac};
}

/* ---------- 8. SA'Y ---------- */
function s8(z, kam){
  var w = W.say, L = w.L;
  var zg = c(z, 4, z.sure * .7) - .3;
  if(z.t < zg){
    var tb = c(z, 1, z.sure * .15), te = zg - 1;
    var ilerleme = 7 * cl((z.t - tb) / (te - tb));
    var tur = Math.min(6, Math.floor(ilerleme)), q = ilerleme - tur;
    if(ilerleme >= 7){ tur = 6; q = 1; }
    var gid = tur % 2 === 0, zz = gid ? lerp(-L + 2, L - 2, q) : lerp(L - 2, -L + 2, q);
    var x = gid ? 3.4 : -3.4, h = w.kahraman;
    h.g.position.set(x, 0, zz); h.g.rotation.y = gid ? 0 : PI;
    var yesil = Math.abs(zz) < 8 && ilerleme < 7 && z.t > tb;
    D.poz(h, z.t < tb || ilerleme >= 7 ? 'dur' : (yesil ? 'kos' : 'yuru'), z.t * (yesil ? 9 : 6.5));
    var K = w.K;
    for(var i = 0; i < K.n; i++){
      var o = w.veri[i], p = ((o.z0 + z.t * .03 * o.hiz) % 1);
      var pz = o.yon > 0 ? lerp(-L, L, p) : lerp(L, -L, p);
      K.koy(i, o.x, Math.abs(Math.sin(z.t * 3 + o.f)) * .04, pz, o.yon > 0 ? 0 : PI, 1, 1);
    }
    K.bitir();
    var u = z.t / zg;
    if(u < .16){ var a = ss(u / .16); kam.position.set(lerp(0, 8, a), lerp(26, 6, a), lerp(-L - 40, -L + 4, a)); kam.lookAt(0, 3, lerp(-L - 8, 0, a)); }
    else { kam.position.set(x + (gid ? 4.5 : -4.5), 3.4, zz + (gid ? -7 : 7)); kam.lookAt(x, 1.3, zz + (gid ? 6 : -6)); }
    var et = [{p: V(0, 13, -L - 8), y: 'SAFÂ', a: 1}, {p: V(0, 13, L + 8), y: 'MERVE', a: 1}];
    if(yesil) et.push({p: V(0, 9.5, 0), y: 'Yeşil ışıklı bölüm', a: .9, kucuk: true});
    var yonY = gid ? 'Safâ → Merve' : 'Merve → Safâ';
    var sayac = z.t > tb - .3 ? {b: "Sa'y", d: Math.min(7, tur + 1) + ' / 7', ek: ilerleme >= 7 ? "Sa'y Merve'de tamamlandı" : yonY, nokta: [Math.min(7, Math.floor(ilerleme)), 7]} : null;
    return {s: w.s, etiket: et, sayac: sayac, flas: gecis(z.t, zg, '#ffffff', .6)};
  }
  /* zemzem */
  var k = (z.t - zg) / (z.sure - zg);
  kam.position.set(200 + lerp(6, 3.2, ss(k)), lerp(3.6, 2.4, ss(k)), lerp(6, 3.2, ss(k)));
  kam.lookAt(200, 1.4, 0);
  for(var j = 0; j < w.zn; j++){
    var pr = ((j * .0137 + z.t * .35) % 1), an = j * 2.399;
    var rr = .2 + pr * 1.3;
    w.zpp[j*3] = Math.cos(an) * rr; w.zpp[j*3+1] = 1.1 + Math.sin(pr * PI) * 1.8; w.zpp[j*3+2] = Math.sin(an) * rr;
  }
  w.zpar.geometry.attributes.position.needsUpdate = true;
  return {s: w.s, etiket: [{p: V(200, 3.6, 0), y: 'Zemzem', a: ar(k, .1, .25)}], flas: gecis(z.t, zg, '#ffffff', .6)};
}

/* ---------- 9. HAC YOLCULUĞU TAMAMLANIYOR ---------- */
var snP = egri([[-30, 9, 40], [-60, 30, 70], [-40, 70, 130], [60, 110, 170], [170, 150, 120]]);
var snL = egri([[0, 7, 0], [0, 7, 0], [0, 6, 0], [0, 4, 0], [0, 0, 0]]);
function s9(z, kam){
  var w = W.mekke;
  if(tavafci) tavafci.forEach(function(k){ k.g.visible = false; });
  kamYol(kam, snP, snL, ss(z.u));
  D.mekkeGece(w, .35 + .65 * ss(z.u));
  w.okMat.opacity = 0; w.cizgi.material.opacity = 0;
  D.mekkeKalabalik(w, z.t, 1);
  var degerler = ['Birlik', 'Kardeşlik', 'Eşitlik', 'Sabır', 'Teslimiyet'];
  var db = c(z, 3, z.sure * .55);
  return {s: w.s, degerler: degerler.map(function(d, i){ return {y: d, a: ar(z.t, db + i * .55, db + i * .55 + .6)}; }),
          bitis: ar(z.t, z.sure - 4.2, z.sure - 3)};
}

S.liste = [s1, s2, s3, s4, s5, s6, s7, s8, s9];
S.sifirla = function(){ /* ihram sahnesinde yürüme başlangıç noktalarını koru */ };
})();
