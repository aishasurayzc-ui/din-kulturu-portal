/* Hac Yolculuğu – 3D Animasyon · oynatıcı
   Zaman çizelgesi seslendirme sürelerinden hesaplanır; görüntü, altyazı ve ses
   aynı saatten (AudioContext) beslenir. Kayıt: canvas.captureStream + MediaRecorder. */
(function(){
'use strict';
var T = window.THREE, VERI = window.HAC3D_VERI, S = window.HAC3D_SAHNE;
var $ = function(s){ return document.querySelector(s); };
var kok = $('#h3-oynatici'), cikti = $('#h3-tuval'), cx = cikti.getContext('2d');
var durumYazi = $('#h3-durum');
var ARAMA = new URLSearchParams(location.search);

var LEAD = 1.5, GAP = .5, TAIL = 1.9;
var MIN = [28, 36, 30, 40, 36, 44, 36, 40, 30];
var KAVRAM_AN = {baslangic: 0, ihram: 0, arafat: 1, muzdelife: 1, mina: 1, kurban: 1, tavaf: 1, say: 1};

/* ---------------- WebGL ---------------- */
var renderer;
try {
  renderer = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
} catch(e){
  durumYazi.textContent = 'Bu cihazda 3D (WebGL) desteklenmiyor. Lütfen güncel bir tarayıcı kullanın.';
  $('#h3-baslat').disabled = true; return;
}
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
var kam = new T.PerspectiveCamera(45, 16 / 9, .1, 4000);
var W = S.kur();

/* ---------------- Zaman çizelgesi ---------------- */
var SAH = [], TOPLAM = 0;
function cizelge(sureler){
  var bas = 0;
  SAH = VERI.sahneler.map(function(sh, i){
    var t = LEAD, c = [], ce = [];
    sh.cumleler.forEach(function(x, j){ c.push(t); var d = sureler ? sureler[i][j] : Math.max(1.6, (x.s || x.y).length / 13); ce.push(t + d); t += d + GAP; });
    var sure = Math.max(t - GAP + TAIL, MIN[i]);
    var o = {bas: bas, sure: sure, c: c, ce: ce, sh: sh};
    bas += sure; return o;
  });
  TOPLAM = bas;
  bolumIsaretleri();
}
function sahneBul(t){ for(var i = SAH.length - 1; i >= 0; i--) if(t >= SAH[i].bas) return i; return 0; }

/* ---------------- Ses ---------------- */
var AC = window.AudioContext || window.webkitAudioContext;
var ac = null, cikisGain = null, kayitHedef = null, kayitGain = null;
var tampon = {}, sesAdi = ARAMA.get('ses') === 'ahmet' ? 'ahmet' : 'emel', kaynaklar = [], yedekSes = false;
var sesDuzey = .9, sessiz = false;
function acKur(){
  if(ac || !AC) return;
  ac = new AC();
  cikisGain = ac.createGain(); cikisGain.connect(ac.destination);
  kayitGain = ac.createGain(); kayitGain.gain.value = 1;
  if(ac.createMediaStreamDestination){ kayitHedef = ac.createMediaStreamDestination(); kayitGain.connect(kayitHedef); }
  sesUygula();
}
function sesUygula(){ if(cikisGain) cikisGain.gain.value = sessiz ? 0 : sesDuzey; }
function b64(s){ var b = atob(s), u = new Uint8Array(b.length); for(var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
function cozumle(buf){
  return new Promise(function(ok, hata){ var p = ac.decodeAudioData(buf, ok, hata); if(p && p.then) p.then(ok, hata); });
}
function sesYukle(ad){
  if(tampon[ad]) return Promise.resolve(tampon[ad]);
  return new Promise(function(ok, hata){
    if(window.HAC3D_SES && window.HAC3D_SES[ad]) return ok();
    var sc = document.createElement('script'); sc.src = 'ses/hac-3d-ses-' + ad + '.js';
    sc.onload = function(){ ok(); }; sc.onerror = function(){ hata(new Error('ses dosyası yüklenemedi')); };
    document.head.appendChild(sc);
  }).then(function(){
    acKur();
    if(!ac) throw new Error('WebAudio yok');
    var veri = window.HAC3D_SES[ad];
    return Promise.all(veri.map(function(liste){ return Promise.all(liste.map(function(s){ return cozumle(b64(s)); })); }));
  }).then(function(t){ tampon[ad] = t; return t; });
}
function kaynaklariDurdur(){ kaynaklar.forEach(function(k){ try { k.stop(); } catch(e){} }); kaynaklar = []; }
function sesPlanla(t){
  kaynaklariDurdur();
  if(!ac || !tampon[sesAdi] || yedekSes) return;
  var tp = tampon[sesAdi], simdi = ac.currentTime;
  SAH.forEach(function(sh, i){
    sh.c.forEach(function(cs, j){
      var gs = sh.bas + cs, b = tp[i][j], ge = gs + b.duration;
      if(ge <= t) return;
      var k = ac.createBufferSource(); k.buffer = b;
      k.connect(cikisGain); k.connect(kayitGain);
      var off = Math.max(0, t - gs);
      k.start(simdi + Math.max(0, gs - t) + .03, off);
      kaynaklar.push(k);
    });
  });
}
/* Yedek: tarayıcının Türkçe sesi */
var yedekSon = -1;
function yedekKonus(i, j){
  if(!window.speechSynthesis) return;
  var id = i * 100 + j; if(id === yedekSon) return; yedekSon = id;
  speechSynthesis.cancel();
  var x = SAH[i].sh.cumleler[j]; var u = new SpeechSynthesisUtterance(x.s || x.y); u.lang = 'tr-TR'; u.rate = .95; u.volume = sessiz ? 0 : sesDuzey;
  var tr = speechSynthesis.getVoices().filter(function(v){ return /^tr/i.test(v.lang); });
  var dog = tr.filter(function(v){ return /natural|online/i.test(v.name); });
  if(dog[0] || tr[0]) u.voice = dog[0] || tr[0];
  speechSynthesis.speak(u);
}

/* ---------------- Saat ---------------- */
var oynuyor = false, zaman = 0, bazAc = 0, bazPerf = 0;
function simdi(){
  if(!oynuyor) return zaman;
  if(ac && ac.state === 'running' && !yedekSes) return ac.currentTime - bazAc;
  return (performance.now() - bazPerf) / 1000;
}
function oynat(){
  if(!hazir) return;
  acKur();
  if(ac && ac.state !== 'running') ac.resume();
  if(zaman >= TOPLAM - .05) zaman = 0;
  oynuyor = true;
  bazAc = (ac ? ac.currentTime : 0) - zaman; bazPerf = performance.now() - zaman * 1000;
  sesPlanla(zaman); yedekSon = -1;
  arayuz();
}
function durdur(){
  zaman = simdi(); oynuyor = false; kaynaklariDurdur();
  if(window.speechSynthesis) speechSynthesis.cancel();
  arayuz();
}
function git(t){
  t = Math.max(0, Math.min(TOPLAM - .01, t));
  zaman = t; yedekSon = -1;
  if(window.speechSynthesis) speechSynthesis.cancel();
  if(oynuyor){ bazAc = (ac ? ac.currentTime : 0) - t; bazPerf = performance.now() - t * 1000; sesPlanla(t); }
  ciz(t); arayuz();
}

/* ---------------- Boyut ve kalite ---------------- */
var GW = 1280, GH = 720, kalite = 1, kayitModu = false;
function boyutla(){
  var kutu = $('.h3-sahne'), bw = kutu.clientWidth, bh = kutu.clientHeight || bw * 9 / 16;
  var cw = bw, ch = bw * 9 / 16; if(ch > bh && bh > 50){ ch = bh; cw = ch * 16 / 9; }
  cikti.style.width = Math.round(cw) + 'px'; cikti.style.height = Math.round(ch) + 'px';
  var w, h;
  if(kayitModu){ w = 1920; h = 1080; }
  else { var dpr = Math.min(window.devicePixelRatio || 1, 2); w = Math.min(1920, Math.round(cw * dpr * kalite)); w = Math.max(480, w); h = Math.round(w * 9 / 16); }
  if(w !== GW || h !== GH || cikti.width !== w){
    GW = w; GH = h; cikti.width = w; cikti.height = h; renderer.setSize(w, h, false); vinyet = null;
  }
}
window.addEventListener('resize', function(){ boyutla(); if(!oynuyor) ciz(zaman); });
document.addEventListener('fullscreenchange', function(){ setTimeout(function(){ boyutla(); ciz(zaman); }, 60); });

/* ---------------- Çizim ---------------- */
var vinyet = null, altyaziAcik = true, sonKare = {sahne: -1};
function ciz(t){
  var i = sahneBul(t), sh = SAH[i], lt = t - sh.bas;
  var z = {t: lt, sure: sh.sure, u: lt / sh.sure, c: sh.c, ce: sh.ce};
  var r = S.liste[i](z, kam) || {};
  if(r.s.userData.gok) r.s.userData.gok.position.copy(kam.position);
  renderer.render(r.s, kam);
  var k = GH / 1080 * (kayitModu ? 1 : Math.max(1, Math.min(1.45, 900 / (parseFloat(cikti.style.width) || 900))));
  cx.globalAlpha = 1; cx.drawImage(renderer.domElement, 0, 0, GW, GH);
  if(!vinyet){ vinyet = cx.createRadialGradient(GW / 2, GH / 2, GH * .35, GW / 2, GH / 2, GH * .95); vinyet.addColorStop(0, 'rgba(0,0,0,0)'); vinyet.addColorStop(1, 'rgba(0,0,0,.42)'); }
  cx.fillStyle = vinyet; cx.fillRect(0, 0, GW, GH);
  if(r.etiket) r.etiket.forEach(function(e){ etiketCiz(e, k); });
  if(r.flas){ cx.globalAlpha = r.flas.a; cx.fillStyle = r.flas.renk; cx.fillRect(0, 0, GW, GH); cx.globalAlpha = 1; }
  var sol = Math.min(cl(lt / .7), cl((sh.sure - lt) / .7));
  if(i === 0) sol = Math.max(sol, lt < .7 ? cl(lt / .7) : 1);
  if(i === SAH.length - 1) sol = Math.max(sol, lt > 1 ? 1 : cl(lt / .7));
  if(sol < 1){ cx.globalAlpha = 1 - sol; cx.fillStyle = '#000'; cx.fillRect(0, 0, GW, GH); cx.globalAlpha = 1; }
  if(r.degerler) degerCiz(r.degerler.map(function(d){ return {y: d.y, a: d.a * (1 - (r.bitis || 0))}; }), k);
  if(r.bitis) bitisCiz(r.bitis, k);
  baslikCiz(i, lt, k);
  kavramCiz(sh, lt, k);
  if(r.sayac) sayacCiz(r.sayac, k); else damgaCiz(k);
  var j = -1; sh.c.forEach(function(cs, q){ if(lt >= cs - .05 && lt < sh.ce[q] + GAP * .8) j = q; });
  if(j >= 0){
    if(altyaziAcik) altyaziCiz(sh.sh.cumleler[j].y, k);
    if(oynuyor && yedekSes) yedekKonus(i, j);
  }
  var canli = j >= 0 ? sh.sh.cumleler[j].y : '';
  if(canliYazi.textContent !== canli) canliYazi.textContent = canli;
  sonKare = {sahne: i, cumle: j};
}
function cl(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
function yuvarlak(x, y, w, h, r){ cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function satirla(metin, maks){
  var k = metin.split(' '), sat = [], s = '';
  k.forEach(function(w){ var d = s ? s + ' ' + w : w; if(cx.measureText(d).width > maks && s){ sat.push(s); s = w; } else s = d; });
  if(s) sat.push(s); return sat;
}
var FONT = '"Nunito","Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif';
function altyaziCiz(m, k){
  cx.font = '700 ' + Math.round(40 * k) + 'px ' + FONT;
  var sat = satirla(m, 1500 * k), lh = 52 * k, h = sat.length * lh + 28 * k;
  var w = 0; sat.forEach(function(s){ w = Math.max(w, cx.measureText(s).width); }); w += 56 * k;
  var x = (GW - w) / 2, y = GH - h - 46 * k;
  cx.fillStyle = 'rgba(8,12,24,.72)'; yuvarlak(x, y, w, h, 16 * k); cx.fill();
  cx.fillStyle = '#ffffff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  sat.forEach(function(s, q){ cx.fillText(s, GW / 2, y + 14 * k + lh * (q + .5)); });
  cx.textAlign = 'left';
}
function baslikCiz(i, lt, k){
  var a = cl((lt - .2) / .5) * cl((4.6 - lt) / .6); if(a <= 0) return;
  cx.globalAlpha = a;
  var y = 70 * k + (1 - a) * 14 * k;
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.font = '900 ' + Math.round(58 * k) + 'px ' + FONT;
  var bw = cx.measureText(SAH[i].sh.ad.toLocaleUpperCase('tr-TR')).width + 90 * k;
  cx.fillStyle = 'rgba(8,14,32,.62)'; yuvarlak(GW / 2 - bw / 2, y - 30 * k, bw, 128 * k, 22 * k); cx.fill();
  cx.font = '800 ' + Math.round(24 * k) + 'px ' + FONT; cx.fillStyle = '#ffd36b';
  cx.fillText('SAHNE ' + (i + 1) + ' / ' + SAH.length, GW / 2, y);
  cx.font = '900 ' + Math.round(58 * k) + 'px ' + FONT;
  cx.shadowColor = 'rgba(0,0,0,.6)'; cx.shadowBlur = 18 * k; cx.fillStyle = '#ffffff';
  cx.fillText(SAH[i].sh.ad.toLocaleUpperCase('tr-TR'), GW / 2, y + 56 * k);
  cx.shadowBlur = 0; cx.textAlign = 'left'; cx.globalAlpha = 1;
}
function kavramKutu(kv, a, k){
  if(a <= 0) return;
  cx.globalAlpha = a;
  var x = 48 * k - (1 - a) * 40 * k, y = 48 * k, w = 620 * k;
  cx.font = '600 ' + Math.round(28 * k) + 'px ' + FONT;
  var sat = satirla(kv.t, w - 48 * k), h = 86 * k + sat.length * 38 * k + 18 * k;
  cx.fillStyle = 'rgba(10,18,40,.80)'; yuvarlak(x, y, w, h, 18 * k); cx.fill();
  cx.fillStyle = '#e9b949'; yuvarlak(x, y, 10 * k, h, 5 * k); cx.fill();
  cx.textBaseline = 'middle';
  cx.font = '900 ' + Math.round(38 * k) + 'px ' + FONT; cx.fillStyle = '#ffd36b';
  cx.fillText(kv.b, x + 30 * k, y + 44 * k);
  cx.font = '600 ' + Math.round(28 * k) + 'px ' + FONT; cx.fillStyle = '#f2f5ff';
  sat.forEach(function(s, q){ cx.fillText(s, x + 30 * k, y + 96 * k + q * 38 * k); });
  cx.globalAlpha = 1;
}
function kavramCiz(sh, lt, k){
  var id = sh.sh.id; if(KAVRAM_AN[id] === undefined || !sh.sh.kavram) return;
  var bas = Math.max(4.4, sh.c[KAVRAM_AN[id]] || 4.4), son = sh.sure - 1;
  var ikinci = sh.sh.kavram2 ? sh.c[4] : null;
  if(ikinci){
    kavramKutu(sh.sh.kavram, cl((lt - bas) / .5) * cl((ikinci - .3 - lt) / .5), k);
    kavramKutu(sh.sh.kavram2, cl((lt - ikinci - .3) / .5) * cl((son - lt) / .6), k);
  } else kavramKutu(sh.sh.kavram, cl((lt - bas) / .5) * cl((son - lt) / .6), k);
}
function etiketCiz(e, k){
  if(e.a <= 0) return;
  var v = e.p.clone().project(kam); if(v.z > 1 || v.z < -1) return;
  var x = (v.x + 1) / 2 * GW, y = (1 - v.y) / 2 * GH;
  if(x < -200 || x > GW + 200 || y < -100 || y > GH + 100) return;
  cx.globalAlpha = e.a;
  var fs = (e.kucuk ? 28 : 40) * k;
  cx.font = '800 ' + Math.round(fs) + 'px ' + FONT;
  var w = cx.measureText(e.y).width + 36 * k, h = fs + 22 * k, yy = y - h - 22 * k;
  cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 2.5 * k; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x, yy + h); cx.stroke();
  cx.fillStyle = '#ffd36b'; cx.beginPath(); cx.arc(x, y, 6 * k, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = 'rgba(10,18,40,.78)'; yuvarlak(x - w / 2, yy, w, h, h / 2); cx.fill();
  cx.fillStyle = '#ffffff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(e.y, x, yy + h / 2 + 1);
  cx.textAlign = 'left'; cx.globalAlpha = 1;
}
function sayacCiz(s, k){
  var w = 380 * k, x = GW - w - 48 * k, y = 48 * k, h = (s.nokta ? 200 : 170) * k;
  cx.fillStyle = 'rgba(10,18,40,.80)'; yuvarlak(x, y, w, h, 18 * k); cx.fill();
  cx.textBaseline = 'middle'; cx.textAlign = 'left';
  cx.font = '800 ' + Math.round(24 * k) + 'px ' + FONT; cx.fillStyle = '#ffd36b'; cx.fillText(s.b.toLocaleUpperCase('tr-TR'), x + 26 * k, y + 32 * k);
  cx.font = '900 ' + Math.round(62 * k) + 'px ' + FONT; cx.fillStyle = '#ffffff'; cx.fillText(s.d, x + 26 * k, y + 88 * k);
  if(s.nokta){ for(var i = 0; i < s.nokta[1]; i++){ cx.fillStyle = i < s.nokta[0] ? '#34d399' : 'rgba(255,255,255,.22)'; cx.beginPath(); cx.arc(x + 38 * k + i * 44 * k, y + 136 * k, 13 * k, 0, Math.PI * 2); cx.fill(); } }
  if(s.ek){ cx.font = '600 ' + Math.round(22 * k) + 'px ' + FONT; cx.fillStyle = '#cfd8ff'; cx.fillText(s.ek, x + 26 * k, y + (s.nokta ? 176 : 140) * k); }
}
function damgaCiz(k){
  cx.globalAlpha = .75; cx.font = '800 ' + Math.round(20 * k) + 'px ' + FONT; cx.fillStyle = '#ffffff'; cx.textAlign = 'right'; cx.textBaseline = 'top';
  cx.fillText('HAC YOLCULUĞU · 3D', GW - 36 * k, 30 * k); cx.textAlign = 'left'; cx.globalAlpha = 1;
}
function degerCiz(d, k){
  cx.font = '900 ' + Math.round(40 * k) + 'px ' + FONT;
  var ws = d.map(function(x){ return cx.measureText(x.y).width + 56 * k; }), top = ws.reduce(function(a, b){ return a + b; }, 0) + 24 * k * (d.length - 1);
  var x = (GW - top) / 2, y = GH * .40;
  d.forEach(function(v, i){
    if(v.a > 0){
      cx.globalAlpha = v.a; var yy = y + (1 - v.a) * 30 * k, h = 76 * k;
      cx.fillStyle = 'rgba(10,18,40,.78)'; yuvarlak(x, yy, ws[i], h, h / 2); cx.fill();
      cx.strokeStyle = '#ffd36b'; cx.lineWidth = 3 * k; cx.stroke();
      cx.fillStyle = '#ffffff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(v.y, x + ws[i] / 2, yy + h / 2 + 2);
    }
    x += ws[i] + 24 * k;
  });
  cx.textAlign = 'left'; cx.globalAlpha = 1;
}
function bitisCiz(a, k){
  cx.globalAlpha = a; cx.fillStyle = 'rgba(5,10,25,.55)'; cx.fillRect(0, 0, GW, GH);
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#ffd36b';
  cx.font = '900 ' + Math.round(76 * k) + 'px ' + FONT; cx.fillText('Hac Yolculuğu Tamamlandı', GW / 2, GH * .42);
  cx.fillStyle = '#ffffff'; cx.font = '700 ' + Math.round(34 * k) + 'px ' + FONT;
  cx.fillText('7. Sınıf · 2. Ünite: Hac ve Kurban', GW / 2, GH * .52);
  cx.textAlign = 'left'; cx.globalAlpha = 1;
}

/* ---------------- Döngü ---------------- */
var hazir = false, sonPerf = 0, kareSure = [], dusuk = false;
function dongu(p){
  requestAnimationFrame(dongu);
  if(!hazir) return;
  if(oynuyor){
    zaman = simdi();
    if(zaman >= TOPLAM){ zaman = TOPLAM - .01; ciz(zaman); bitti(); return; }
    ciz(zaman); ilerlemeGuncelle();
    if(sonPerf && !kayitModu){
      kareSure.push(p - sonPerf); if(kareSure.length > 90) kareSure.shift();
      if(kareSure.length === 90){
        var ort = kareSure.reduce(function(a, b){ return a + b; }, 0) / 90;
        if(ort > 42 && kalite > .55){ kalite = Math.max(.55, kalite * .8); boyutla(); kareSure = []; }
        if(ort > 42 && kalite <= .56 && !dusuk){ dusuk = true; renderer.shadowMap.enabled = false; kareSure = []; }
      }
    }
    sonPerf = p;
  } else sonPerf = 0;
}
function bitti(){
  oynuyor = false; kaynaklariDurdur(); arayuz();
  if(kayit && kayit.state === 'recording') kayit.stop();
}

/* ---------------- Arayüz ---------------- */
var canliYazi = $('#h3-canli');
var bOyn = $('#h3-oynat'), bBas = $('#h3-bastan'), bGeri = $('#h3-geri'), bIleri = $('#h3-ileri');
var bSes = $('#h3-sesac'), rSes = $('#h3-sesduzey'), bAlt = $('#h3-altyazi'), bTam = $('#h3-tam');
var selSahne = $('#h3-sahnesec'), selSes = $('#h3-sessec'), ilerleme = $('#h3-ilerleme'), sure = $('#h3-sure'), isaret = $('#h3-isaretler');
function ss2(t){ t = Math.max(0, t); var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
function ilerlemeGuncelle(){
  if(!suruklenen) ilerleme.value = String(Math.round(zaman / TOPLAM * 1000));
  ilerleme.style.setProperty('--dolu', (zaman / TOPLAM * 100).toFixed(2) + '%');
  sure.textContent = ss2(zaman) + ' / ' + ss2(TOPLAM);
  var i = sahneBul(zaman); if(selSahne.selectedIndex !== i) selSahne.selectedIndex = i;
  Array.prototype.forEach.call(document.querySelectorAll('.h3-bolum'), function(b, q){ b.classList.toggle('etkin', q === i); });
}
function arayuz(){
  bOyn.innerHTML = oynuyor ? '❚❚' : '▶'; bOyn.setAttribute('aria-label', oynuyor ? 'Duraklat' : 'Oynat'); bOyn.title = oynuyor ? 'Duraklat (Boşluk)' : 'Oynat (Boşluk)';
  bSes.innerHTML = sessiz || sesDuzey === 0 ? '🔇' : '🔊'; bSes.setAttribute('aria-pressed', String(!sessiz));
  bAlt.classList.toggle('kapali', !altyaziAcik); bAlt.setAttribute('aria-pressed', String(altyaziAcik));
  $('#h3-baslat-kat').hidden = hazir && (oynuyor || zaman > 0);
  kok.classList.toggle('oynuyor', oynuyor);
  ilerlemeGuncelle();
}
function bolumIsaretleri(){
  isaret.innerHTML = SAH.map(function(s){ return '<i style="left:' + (s.bas / TOPLAM * 100).toFixed(2) + '%"></i>'; }).join('');
  selSahne.innerHTML = SAH.map(function(s, i){ return '<option value="' + i + '">' + (i + 1) + '. ' + s.sh.ad + '</option>'; }).join('');
  var bl = $('#h3-bolumler');
  if(bl) bl.innerHTML = SAH.map(function(s, i){ return '<li><button type="button" class="h3-bolum" data-i="' + i + '"><b>' + (i + 1) + '</b><span>' + s.sh.ad + '</span><small>' + ss2(s.bas) + '</small></button></li>'; }).join('');
}
bOyn.onclick = function(){ oynuyor ? durdur() : oynat(); };
bBas.onclick = function(){ git(0); if(!oynuyor) oynat(); };
bGeri.onclick = function(){ git(simdi() - 10); };
bIleri.onclick = function(){ git(simdi() + 10); };
bSes.onclick = function(){ sessiz = !sessiz; if(!sessiz && sesDuzey === 0){ sesDuzey = .8; rSes.value = '80'; } sesUygula(); arayuz(); };
rSes.oninput = function(){ sesDuzey = rSes.value / 100; sessiz = sesDuzey === 0; sesUygula(); arayuz(); };
bAlt.onclick = function(){ altyaziAcik = !altyaziAcik; if(!oynuyor) ciz(zaman); arayuz(); };
selSahne.onchange = function(){ git(SAH[+selSahne.value].bas); };
var suruklenen = false;
ilerleme.addEventListener('input', function(){ suruklenen = true; git(ilerleme.value / 1000 * TOPLAM); });
ilerleme.addEventListener('change', function(){ suruklenen = false; });
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('.h3-bolum'); if(!b) return;
  git(SAH[+b.dataset.i].bas); if(!oynuyor) oynat();
  kok.scrollIntoView({behavior: 'smooth', block: 'center'});
});
selSes.value = sesAdi;
selSes.onchange = function(){
  var yeni = selSes.value, cal = oynuyor, i = sahneBul(zaman), oran = (zaman - SAH[i].bas) / SAH[i].sure;
  if(cal) durdur();
  durumYazi.textContent = 'Ses hazırlanıyor…';
  sesYukle(yeni).then(function(t){
    sesAdi = yeni; yedekSes = false; cizelge(t.map(function(l){ return l.map(function(b){ return b.duration; }); }));
    zaman = SAH[i].bas + oran * SAH[i].sure; durumYazi.textContent = '';
    ciz(zaman); arayuz(); if(cal) oynat();
  }).catch(function(){ durumYazi.textContent = 'Bu ses yüklenemedi; önceki ses kullanılıyor.'; selSes.value = sesAdi; if(cal) oynat(); });
};
function tamEkran(){
  var tam = document.fullscreenElement || document.webkitFullscreenElement;
  if(tam){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  if(kok.classList.contains('h3-tamsahte')){ kok.classList.remove('h3-tamsahte'); document.body.classList.remove('h3-kilit'); boyutla(); ciz(zaman); return; }
  var f = kok.requestFullscreen || kok.webkitRequestFullscreen;
  if(f){
    var p = f.call(kok);
    var kilit = function(){ try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(function(){}); } catch(e){} };
    if(p && p.then) p.then(kilit).catch(sahteTam); else kilit();
  } else sahteTam();
}
function sahteTam(){ kok.classList.add('h3-tamsahte'); document.body.classList.add('h3-kilit'); boyutla(); ciz(zaman); }
bTam.onclick = tamEkran;
kok.addEventListener('keydown', function(e){
  if(e.target.tagName === 'SELECT' || (e.target.tagName === 'INPUT' && e.target.type !== 'range')) return;
  var k = e.key;
  if(k === ' ' || k === 'k' || k === 'K'){ e.preventDefault(); bOyn.click(); }
  else if(k === 'ArrowRight' && e.target !== ilerleme){ e.preventDefault(); bIleri.click(); }
  else if(k === 'ArrowLeft' && e.target !== ilerleme){ e.preventDefault(); bGeri.click(); }
  else if(k === 'f' || k === 'F'){ tamEkran(); }
  else if(k === 'm' || k === 'M'){ bSes.click(); }
  else if(k === 'c' || k === 'C'){ bAlt.click(); }
});
cikti.addEventListener('click', function(){ bOyn.click(); });
cikti.addEventListener('dblclick', tamEkran);
$('#h3-baslat').onclick = function(){ oynat(); kok.focus({preventScroll: true}); };

/* ---------------- Dışa aktarma (MediaRecorder) ---------------- */
var kayit = null, parcalar = [], kayitBicim = null;
var BICIMLER = [
  {ad: 'MP4 (H.264 + AAC)', mime: 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', uz: 'mp4'},
  {ad: 'MP4', mime: 'video/mp4', uz: 'mp4'},
  {ad: 'WebM (VP9 + Opus)', mime: 'video/webm;codecs=vp9,opus', uz: 'webm'},
  {ad: 'WebM (VP8 + Opus)', mime: 'video/webm;codecs=vp8,opus', uz: 'webm'},
  {ad: 'WebM', mime: 'video/webm', uz: 'webm'}
];
var kayitPanel = $('#h3-kayit-panel'), kayitListe = $('#h3-kayit-bicimler'), kayitBilgi = $('#h3-kayit-bilgi');
function kayitDestek(){ return !!(window.MediaRecorder && cikti.captureStream); }
function bicimleriGoster(){
  if(!kayitDestek()){ kayitListe.innerHTML = '<p class="h3-uyari">Bu tarayıcı video kaydını (MediaRecorder) desteklemiyor. Bilgisayarda güncel Chrome veya Edge ile deneyin.</p>'; return; }
  var gorulen = {};
  kayitListe.innerHTML = BICIMLER.map(function(b, i){
    var ok = MediaRecorder.isTypeSupported(b.mime);
    var tekrar = ok && gorulen[b.uz]; if(ok) gorulen[b.uz] = true;
    if(tekrar) return '';
    return '<button type="button" class="h3-bicim" data-b="' + i + '"' + (ok ? '' : ' disabled') + '>' + b.ad + (ok ? '' : ' <small>— bu tarayıcıda desteklenmiyor</small>') + '</button>';
  }).join('');
}
$('#h3-kayit').onclick = function(){
  if(kayit && kayit.state === 'recording'){ return; }
  kayitPanel.hidden = !kayitPanel.hidden; if(!kayitPanel.hidden) bicimleriGoster();
};
$('#h3-kayit-kapat').onclick = function(){ kayitPanel.hidden = true; };
kayitListe.addEventListener('click', function(e){
  var b = e.target.closest('.h3-bicim'); if(!b || b.disabled) return;
  kayitBaslat(BICIMLER[+b.dataset.b]);
});
function kayitBaslat(b){
  if(!hazir) return;
  acKur();
  kayitModu = true; boyutla(); vinyet = null;
  var akis = cikti.captureStream(30);
  if(kayitHedef && !yedekSes) kayitHedef.stream.getAudioTracks().forEach(function(t){ akis.addTrack(t); });
  try { kayit = new MediaRecorder(akis, {mimeType: b.mime, videoBitsPerSecond: 8000000, audioBitsPerSecond: 128000}); }
  catch(e){ kayitModu = false; boyutla(); kayitBilgi.textContent = 'Kayıt başlatılamadı: ' + e.message; return; }
  kayitBicim = b; parcalar = [];
  kayit.ondataavailable = function(e){ if(e.data && e.data.size) parcalar.push(e.data); };
  kayit.onstop = function(){
    kayitModu = false; boyutla(); kok.classList.remove('kayitta');
    var blob = new Blob(parcalar, {type: b.mime.split(';')[0]});
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'hac-yolculugu-3d-animasyon.' + b.uz; document.body.appendChild(a); a.click(); a.remove();
    kayitBilgi.innerHTML = '✅ Video hazır (' + (blob.size / 1048576).toFixed(1) + ' MB, ' + b.ad + '). İndirme başlamadıysa <a href="' + url + '" download="hac-yolculugu-3d-animasyon.' + b.uz + '">buraya tıklayın</a>.';
    $('#h3-kayit').textContent = '🎬 Videoyu Dışa Aktar';
  };
  kok.classList.add('kayitta');
  kayitBilgi.textContent = '● Kayıt sürüyor (1920×1080). Video baştan sona oynatılıyor; bu sekmeyi kapatmayın ve öne açık tutun.' + (yedekSes ? ' Not: tarayıcı sesi kayda alınamaz.' : '');
  $('#h3-kayit').textContent = '● Kaydediliyor…';
  git(0); kayit.start(1000); oynat();
}
$('#h3-kayit-iptal').onclick = function(){
  if(kayit && kayit.state === 'recording'){ kayit.onstop = function(){ kayitModu = false; boyutla(); kok.classList.remove('kayitta'); $('#h3-kayit').textContent = '🎬 Videoyu Dışa Aktar'; kayitBilgi.textContent = 'Kayıt iptal edildi.'; }; kayit.stop(); durdur(); }
};

/* ---------------- Başlat ---------------- */
cizelge(null);
boyutla();
durumYazi.textContent = 'Seslendirme hazırlanıyor…';
var baslatBtn = $('#h3-baslat'); baslatBtn.disabled = true;
function hazirOl(){
  hazir = true; baslatBtn.disabled = false; baslatBtn.focus({preventScroll: true});
  var an = parseFloat(ARAMA.get('an'));
  if(!isNaN(an)){ zaman = Math.min(TOPLAM - .01, an); }
  ciz(zaman); arayuz();
  window.HAC3D = {
    toplam: function(){ return TOPLAM; }, sahneler: function(){ return SAH.map(function(s){ return {ad: s.sh.ad, bas: s.bas, sure: s.sure, c: s.c, ce: s.ce}; }); },
    git: git, oynat: oynat, durdur: durdur, zaman: function(){ return simdi(); }, oynuyor: function(){ return oynuyor; },
    sonKare: function(){ return sonKare; }, yedek: function(){ return yedekSes; }, sesAdi: function(){ return sesAdi; },
    kaynakSayisi: function(){ return kaynaklar.length; }, ac: function(){ return ac; }, boyut: function(){ return [GW, GH]; },
    bicimler: function(){ return BICIMLER.map(function(b){ return {ad: b.ad, destek: !!(window.MediaRecorder && MediaRecorder.isTypeSupported(b.mime))}; }); },
    kayitBaslat: function(i){ kayitBaslat(BICIMLER[i]); }, kayit: function(){ return kayit; }
  };
  document.documentElement.setAttribute('data-h3-hazir', '1');
}
sesYukle(sesAdi).then(function(t){
  cizelge(t.map(function(l){ return l.map(function(b){ return b.duration; }); }));
  durumYazi.textContent = '';
  hazirOl();
}).catch(function(e){
  yedekSes = true; cizelge(null);
  durumYazi.textContent = 'Kayıtlı seslendirme açılamadı; tarayıcının Türkçe sesi kullanılacak.';
  hazirOl();
});
requestAnimationFrame(dongu);
})();
