/* ======================================================================
   HAC VE KURBAN — ÖĞRENME DENEYİMİ MOTORU (7. sınıf 2. ünite)
   Veri: hac-deneyim-veri.js (window.HAC_DENEYIM) · Stil: hac-deneyim.css
   Sayfadaki boş yer tutucuları doldurur:
     <div class="hd-yer ka-kavram" data-hd="kart:hac,kabe"></div>
     <div class="hd-yer ka-oyun"   data-hd="dedektif:g1,g2|sim|anlam:ihram|atolye|cikis"></div>
   • ka-kavram / ka-oyun sınıfları, ortak/ders-akisi.js'in bu blokları
     konunun "Kavramları Tanı" ve "Etkinlik Yap" adımlarına koymasını sağlar.
   • Sayfadaki hiçbir metne, id'ye ve işleve dokunmaz. Önek: hd-
   • İlerleme yalnız bu cihazda: localStorage "hac7u2_deneyim".
====================================================================== */
(function(){
'use strict';
if(window.__hacDeneyim) return;
window.__hacDeneyim = true;
var V = window.HAC_DENEYIM;
if(!V) return;

/* ---------------- yardımcılar ---------------- */
var LS = 'hac7u2_deneyim';
var D = (function(){ try{ return JSON.parse(localStorage.getItem(LS)) || {}; }catch(e){ return {}; } })();
D.kart = D.kart || {}; D.ded = D.ded || {}; D.anlam = D.anlam || {}; D.sim = D.sim || {};
function kaydet(){ try{ localStorage.setItem(LS, JSON.stringify(D)); }catch(e){} }

var KART = {};
V.kartlar.forEach(function(k){ KART[k.id] = k; });

function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function karistir(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function $(kok, s){ return kok.querySelector(s); }
function $$(kok, s){ return Array.prototype.slice.call(kok.querySelectorAll(s)); }
function harf(i){ return 'ABCDEFGH'.charAt(i); }
function odakla(el){
  if(!el) return;
  try{ el.focus({ preventScroll:true }); }catch(e){ try{ el.focus(); }catch(e2){} }
  try{ var r = el.getBoundingClientRect(); if(r.top < 70 || r.top > innerHeight - 80) el.scrollIntoView({ block:'center', behavior:'smooth' }); }catch(e){}
}

/* Öğrenme yolu: her modül, öğrencinin 6 adımlı yolun neresinde olduğunu gösterir */
var ADIMLAR = [
  ['kesfet', '🔍', 'Keşfet'], ['kart', '🃏', 'Öğren'], ['dedektif', '🕵️', 'Çözümle'],
  ['sim', '🧳', 'Uygula'], ['anlam', '💭', 'Yorumla'], ['kontrol', '✅', 'Kontrol et']
];
function yolHtml(akt){
  return '<ol class="hd-yol" aria-label="Öğrenme yolu">' + ADIMLAR.map(function(a, i){
    var on = a[0] === akt;
    return '<li class="' + (on ? 'hd-yol-akt' : '') + '"' + (on ? ' aria-current="step"' : '') + '><span aria-hidden="true">' + a[1] + '</span>' + (i + 1) + '. ' + a[2] + '</li>';
  }).join('') + '</ol>';
}
function basHtml(ikon, baslik, rozet, alt, adim){
  return yolHtml(adim) +
    '<h4 class="hd-bas"><span class="hd-bas-ikon" aria-hidden="true">' + ikon + '</span><span>' + esc(baslik) + '</span><span class="hd-rozet">' + esc(rozet) + '</span></h4>' +
    (alt ? '<p class="hd-alt">' + alt + '</p>' : '');
}

/* ======================================================================
   1) KAVRAM HAFIZA KARTLARI
====================================================================== */
function kartHtml(id){
  var k = KART[id]; if(!k) return '';
  var dur = D.kart[id] || '';
  return '<div class="hd-kart" data-kart="' + id + '" data-durum="' + dur + '">' +
    '<div class="hd-kart-ic">' +
      '<button type="button" class="hd-on" aria-expanded="false" aria-label="' + esc(k.ad) + ' kartını çevir">' +
        '<span class="hd-simge" aria-hidden="true">' + k.simge + '</span>' +
        '<b>' + esc(k.ad) + '</b>' +
        '<small>Dokun, çevir</small>' +
        '<span class="hd-durum-rozet" aria-hidden="true"></span>' +
      '</button>' +
      '<div class="hd-arka" aria-hidden="true" inert>' +
        '<b class="hd-arka-ad" tabindex="-1"><span aria-hidden="true">' + k.simge + '</span> ' + esc(k.ad) + '</b>' +
        '<p class="hd-tanim">' + esc(k.tanim) + '</p>' +
        '<p class="hd-ornek"><span>Örnek</span>' + esc(k.ornek) + '</p>' +
        '<p class="hd-fark"><span>' + (k.fark.ad === 'Dikkat' ? 'Dikkat' : 'Karıştırma: ' + esc(k.fark.ad)) + '</span>' + esc(k.fark.metin) + '</p>' +
        '<div class="hd-kart-btn">' +
          '<button type="button" class="hd-btn hd-btn-ok" data-durum-sec="ok" aria-pressed="' + (dur === 'ok') + '">✅ Öğrendim</button>' +
          '<button type="button" class="hd-btn hd-btn-tekrar" data-durum-sec="tekrar" aria-pressed="' + (dur === 'tekrar') + '">🔁 Tekrar bakacağım</button>' +
          '<button type="button" class="hd-btn hd-btn-cevir">↺ Ön yüz</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}
function kartCevir(kart, ac){
  kart.classList.toggle('hd-acik', ac);
  var on = $(kart, '.hd-on'), arka = $(kart, '.hd-arka');
  on.setAttribute('aria-expanded', String(ac));
  if(ac){ arka.removeAttribute('inert'); arka.setAttribute('aria-hidden', 'false'); on.setAttribute('tabindex', '-1'); odakla($(kart, '.hd-arka-ad')); }
  else { arka.setAttribute('inert', ''); arka.setAttribute('aria-hidden', 'true'); on.removeAttribute('tabindex'); odakla(on); }
}
function durumYaz(id, dur){
  if(dur) D.kart[id] = dur; else delete D.kart[id];
  kaydet();
  $$(document, '.hd-kart[data-kart="' + id + '"]').forEach(function(k){
    k.setAttribute('data-durum', D.kart[id] || '');
    $$(k, '[data-durum-sec]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-durum-sec') === D.kart[id])); });
  });
  ozetleriGuncelle();
}
function kartOzet(ids){
  var ok = 0, tk = 0;
  ids.forEach(function(id){ if(D.kart[id] === 'ok') ok++; else if(D.kart[id] === 'tekrar') tk++; });
  return '✅ Öğrendim: <b>' + ok + '</b> · 🔁 Tekrar bakacağım: <b>' + tk + '</b> · Henüz bakmadın: <b>' + (ids.length - ok - tk) + '</b>';
}
var OZETLER = [];   /* {el, ids} */
function ozetleriGuncelle(){
  OZETLER.forEach(function(o){ o.el.innerHTML = kartOzet(o.ids); });
  $$(document, '.hd-canta').forEach(cantaCiz);
}
/* kart tıklamaları (sayfanın tamamı için tek dinleyici) */
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('.hd-on, .hd-btn-cevir, [data-durum-sec]');
  if(!t) return;
  var kart = t.closest('.hd-kart'); if(!kart) return;
  if(t.classList.contains('hd-on')) kartCevir(kart, true);
  else if(t.classList.contains('hd-btn-cevir')) kartCevir(kart, false);
  else {
    var sec = t.getAttribute('data-durum-sec'), id = kart.getAttribute('data-kart');
    durumYaz(id, D.kart[id] === sec ? '' : sec);
  }
});

function modulKart(ids){
  var m = document.createElement('div');
  m.className = 'hd-modul hd-m-kart';
  m.innerHTML = basHtml('🃏', 'Kavram Hafıza Kartları', ids.length + ' kavram',
      'Kartın ön yüzünde kavram var. <b>Dokun, çevir:</b> arkasında kısa tanım, bir örnek ve en çok karıştırıldığı kavramla <b>farkı</b> var. Sonra kendini değerlendir: <b>Öğrendim</b> mi, <b>tekrar</b> mı bakacaksın?', 'kart') +
    '<div class="hd-kart-izgara">' + ids.map(kartHtml).join('') + '</div>' +
    '<p class="hd-kart-ozet" aria-live="polite"></p>';
  var oz = $(m, '.hd-kart-ozet');
  OZETLER.push({ el:oz, ids:ids });
  oz.innerHTML = kartOzet(ids);
  return m;
}

/* ======================================================================
   ORTAK: SORU SIRASI (yanlışta ipucu + yeniden dene; ilk denemede doğrular sayılır)
   soru: { s:html, o:[html], d:index, a:açıklama, ipucu:function(j)->html, k:kartId, ust:html }
====================================================================== */
function soruSirasi(kap, sorular, ayar){
  ayar = ayar || {};
  var i = 0, ilkDogru = 0, zor = {};
  function ciz(){
    var q = sorular[i], denendi = false;
    kap.innerHTML =
      '<div class="hd-soru">' +
        '<p class="hd-soru-no">' + (ayar.etiket || 'Soru') + ' ' + (i + 1) + ' / ' + sorular.length + '</p>' +
        (q.ust || '') +
        '<p class="hd-soru-metin" tabindex="-1">' + q.s + '</p>' +
        '<div class="hd-secenekler' + (ayar.tekSutun ? ' hd-tek' : '') + '">' + q.o.map(function(o, j){
          return '<button type="button" class="hd-sec" data-j="' + j + '"><span class="hd-harf" aria-hidden="true">' + harf(j) + '</span><span>' + o + '</span></button>';
        }).join('') + '</div>' +
        '<div class="hd-geri" aria-live="polite"></div>' +
      '</div>';
    var geri = $(kap, '.hd-geri');
    $$(kap, '.hd-sec').forEach(function(b){
      b.addEventListener('click', function(){
        var j = +b.getAttribute('data-j');
        if(j === q.d){
          if(!denendi) ilkDogru++;
          $$(kap, '.hd-sec').forEach(function(x){ x.disabled = true; });
          b.classList.add('hd-dogru');
          geri.className = 'hd-geri hd-geri-ok';
          geri.innerHTML = '<b>✓ Doğru!</b> ' + q.a + (q.k && KART[q.k] ? ' <button type="button" class="hd-kart-cip" data-kart-ac="' + q.k + '">' + KART[q.k].simge + ' ' + esc(KART[q.k].ad) + ' kartı</button>' : '') +
            '<div class="hd-ileri"><button type="button" class="hd-btn hd-btn-ana">' + (i < sorular.length - 1 ? 'Sonraki →' : (ayar.bitisDugme || 'Sonucu gör →')) + '</button></div>';
          $(geri, '.hd-btn-ana').addEventListener('click', function(){
            i++;
            if(i < sorular.length){ ciz(); odakla($(kap, '.hd-soru-metin')); }
            else bitir();
          });
        } else {
          if(!denendi && q.k) zor[q.k] = 1;
          denendi = true;
          b.disabled = true;
          b.classList.add('hd-yanlis');
          geri.className = 'hd-geri hd-geri-ipucu';
          geri.innerHTML = '<b>Henüz değil.</b> ' + (q.ipucu ? q.ipucu(j) : 'Bir daha düşün.') + ' <i>Tekrar dene.</i>';
        }
      });
    });
  }
  function bitir(){
    var zorlar = Object.keys(zor);
    zorlar.forEach(function(id){ if(!D.kart[id]) durumYaz(id, 'tekrar'); });
    if(ayar.bitti) ayar.bitti(ilkDogru, sorular.length);
    kap.innerHTML = '<div class="hd-sonuc" tabindex="-1">' +
      '<p class="hd-sonuc-puan">İlk denemede doğru: <b>' + ilkDogru + ' / ' + sorular.length + '</b></p>' +
      (zorlar.length ? '<p>Zorlandığın kavramlar “tekrar bakacağım” listene eklendi: ' + zorlar.map(function(id){
        return '<button type="button" class="hd-kart-cip" data-kart-ac="' + id + '">' + KART[id].simge + ' ' + esc(KART[id].ad) + '</button>'; }).join(' ') + '</p>'
        : '<p>Harika! Hiç zorlanmadın. 🌟</p>') +
      (ayar.son || '') +
      '<p><button type="button" class="hd-btn hd-btn-ikincil hd-yeniden">↻ Yeniden başla</button></p></div>';
    $(kap, '.hd-yeniden').addEventListener('click', function(){
      i = 0; ilkDogru = 0; zor = {};
      if(ayar.yenile) sorular = ayar.yenile();
      ciz(); odakla($(kap, '.hd-soru-metin'));
    });
    odakla($(kap, '.hd-sonuc'));
  }
  ciz();
}

/* "kart aç" çipleri: kartı bir pencerede (iletişim kutusu) gösterir */
var pencere;
function kartPenceresi(id, donus){
  if(!KART[id]) return;
  if(!pencere){
    pencere = document.createElement('div');
    pencere.className = 'hd-pencere';
    pencere.setAttribute('role', 'dialog');
    pencere.setAttribute('aria-modal', 'true');
    pencere.setAttribute('aria-label', 'Kavram kartı');
    pencere.hidden = true;
    pencere.innerHTML = '<div class="hd-pencere-ic"><button type="button" class="hd-pencere-kapat" aria-label="Kapat">✕</button><div class="hd-pencere-kart"></div></div>';
    document.body.appendChild(pencere);
    pencere.addEventListener('click', function(e){ if(e.target === pencere || e.target.closest('.hd-pencere-kapat')) kapat(); });
    pencere.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ e.stopPropagation(); kapat(); } });
  }
  function kapat(){ pencere.hidden = true; document.documentElement.classList.remove('hd-pencere-acik'); if(pencere._donus) odakla(pencere._donus); }
  pencere._donus = donus;
  $(pencere, '.hd-pencere-kart').innerHTML = kartHtml(id);
  pencere.hidden = false;
  document.documentElement.classList.add('hd-pencere-acik');
  kartCevir($(pencere, '.hd-kart'), true);
}
document.addEventListener('click', function(e){
  var c = e.target.closest && e.target.closest('[data-kart-ac]');
  if(c) kartPenceresi(c.getAttribute('data-kart-ac'), c);
});

/* ======================================================================
   2) HAC DEDEKTİFLİĞİ
====================================================================== */
function modulDedektif(ids){
  ids = ids.filter(function(g){ return V.dedektif[g]; });
  var m = document.createElement('div');
  m.className = 'hd-modul hd-m-dedektif';
  m.innerHTML = basHtml('🕵️', 'Hac Dedektifliği — Gizemi Çöz', ids.length + ' dosya',
      'Cevap sana hazır verilmeyecek; <b>sen bulacaksın.</b> İpuçlarını tek tek aç, her ipucundaki soruyu düşün. Ne kadar az ipucuyla çözersen o kadar çok 🔎 kazanırsın.', 'dedektif') +
    (ids.length > 1 ? '<div class="hd-sekmeler" role="tablist" aria-label="Gizem dosyaları">' + ids.map(function(g, i){
      return '<button type="button" role="tab" class="hd-sekme" data-g="' + g + '" aria-selected="' + (i === 0) + '">📁 Dosya ' + (i + 1) + '<span class="hd-sekme-yildiz"></span></button>';
    }).join('') + '</div>' : '') +
    '<div class="hd-dosya-alan" role="tabpanel"></div>';
  var alan = $(m, '.hd-dosya-alan');
  function sekmeYildiz(){
    $$(m, '.hd-sekme').forEach(function(b){
      var y = D.ded[b.getAttribute('data-g')];
      $(b, '.hd-sekme-yildiz').textContent = y ? ' ✓' : '';
    });
  }
  function ac(g, odak){
    $$(m, '.hd-sekme').forEach(function(b){ b.setAttribute('aria-selected', String(b.getAttribute('data-g') === g)); });
    dosyaCiz(alan, g, ids, function(sonraki){ sekmeYildiz(); if(sonraki) ac(sonraki, true); });
    if(odak) odakla($(alan, '.hd-dosya-bas'));
  }
  $$(m, '.hd-sekme').forEach(function(b){ b.addEventListener('click', function(){ ac(b.getAttribute('data-g'), true); }); });
  sekmeYildiz();
  ac(ids[0]);
  return m;
}
function dosyaCiz(alan, g, ids, bitti){
  var v = V.dedektif[g], no = Object.keys(V.dedektif).indexOf(g) + 1;
  var acik = 1, cozuldu = false;
  var sira = v.secenekler.map(function(s, j){ return j; });
  alan.innerHTML =
    '<div class="hd-dosya">' +
      '<p class="hd-dosya-no">GİZEM DOSYASI #' + no + '</p>' +
      '<h5 class="hd-dosya-bas" tabindex="-1">' + esc(v.baslik) + '</h5>' +
      '<p class="hd-olay">' + esc(v.olay) + '</p>' +
      '<ol class="hd-ipuclari"></ol>' +
      '<button type="button" class="hd-btn hd-btn-ikincil hd-ipucu-ac"></button>' +
      '<p class="hd-soru-metin">🧩 ' + esc(v.soru) + '</p>' +
      '<div class="hd-secenekler hd-tek">' + sira.map(function(j){
        return '<button type="button" class="hd-sec" data-j="' + j + '"><span class="hd-harf" aria-hidden="true">' + harf(j) + '</span><span>' + esc(v.secenekler[j].m) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="hd-geri" aria-live="polite"></div>' +
    '</div>';
  var liste = $(alan, '.hd-ipuclari'), ipBtn = $(alan, '.hd-ipucu-ac'), geri = $(alan, '.hd-geri');
  function ipuclari(){
    liste.innerHTML = v.ipuclari.slice(0, acik).map(function(p, i){
      return '<li><b>İpucu ' + (i + 1) + '</b> ' + esc(p[0]) + '<span class="hd-dusun">🤔 ' + esc(p[1]) + '</span></li>';
    }).join('');
    ipBtn.hidden = cozuldu || acik >= v.ipuclari.length;
    ipBtn.textContent = '🔎 Sonraki ipucunu aç (' + (acik + 1) + ' / ' + v.ipuclari.length + ')';
  }
  ipBtn.addEventListener('click', function(){
    acik++; ipuclari();
    var son = liste.lastElementChild; if(son){ son.setAttribute('tabindex', '-1'); odakla(son); }
  });
  $$(alan, '.hd-sec').forEach(function(b){
    b.addEventListener('click', function(){
      var s = v.secenekler[+b.getAttribute('data-j')];
      if(s.d){
        cozuldu = true;
        var yildiz = Math.max(1, 4 - acik);
        D.ded[g] = Math.max(D.ded[g] || 0, yildiz); kaydet();
        $$(alan, '.hd-sec').forEach(function(x){ x.disabled = true; });
        b.classList.add('hd-dogru');
        acik = v.ipuclari.length; ipuclari();
        var sonraki = ids[ids.indexOf(g) + 1];
        geri.className = 'hd-geri hd-geri-ok';
        geri.innerHTML = '<p class="hd-cozuldu"><b>🎉 Gizem çözüldü!</b> <span class="hd-yildiz" aria-label="' + yildiz + ' büyüteç">' + new Array(yildiz + 1).join('🔎') + '</span></p>' +
          '<p>' + esc(v.cozum) + '</p>' +
          (v.kart && KART[v.kart] ? '<p>Bu dosyanın anahtar kavramı: <button type="button" class="hd-kart-cip" data-kart-ac="' + v.kart + '">' + KART[v.kart].simge + ' ' + esc(KART[v.kart].ad) + ' kartı</button></p>' : '') +
          '<div class="hd-ileri">' + (sonraki ? '<button type="button" class="hd-btn hd-btn-ana hd-sonraki-dosya">Sonraki dosya →</button>' : '') +
          '<button type="button" class="hd-btn hd-btn-ikincil hd-dosya-yeniden">↻ Dosyayı yeniden çöz</button></div>';
        var sb = $(geri, '.hd-sonraki-dosya');
        if(sb) sb.addEventListener('click', function(){ bitti(sonraki); });
        $(geri, '.hd-dosya-yeniden').addEventListener('click', function(){ dosyaCiz(alan, g, ids, bitti); odakla($(alan, '.hd-dosya-bas')); });
        bitti(null);
      } else {
        b.disabled = true;
        b.classList.add('hd-yanlis');
        geri.className = 'hd-geri hd-geri-ipucu';
        geri.innerHTML = '<b>🔍 Bu yol çıkmaz sokak.</b> ' + esc(s.i) +
          (acik < v.ipuclari.length ? ' <i>İstersen bir ipucu daha açabilirsin.</i>' : '');
      }
    });
  });
  ipuclari();
}

/* ---------------- SESLENDİRME (Web Speech API, tr-TR) ----------------
   Ses yalnız düğmeye basılınca başlar (tarayıcılar kendiliğinden ses çalmaya izin vermez).
   Tercih bu cihazda saklanır: D.ses (varsayılan açık). */
var SES = (function(){
  var var_ = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  var ses = null, yerel = null;
  /* Önce doğal (Natural) Türkçe ses; internet yoksa ya da hata verirse bilgisayardaki Türkçe ses */
  function sesSec(){
    if(!var_) return null;
    var tr = (speechSynthesis.getVoices() || []).filter(function(v){ return /^tr/i.test(v.lang); });
    yerel = tr.filter(function(v){ return v.localService; })[0] || null;
    ses = (navigator.onLine !== false && tr.filter(function(v){ return /natural/i.test(v.name); })[0]) || yerel || tr[0] || null;
    return ses;
  }
  if(var_){ sesSec(); try{ speechSynthesis.addEventListener('voiceschanged', sesSec); }catch(e){} }
  function okunus(t){
    return String(t)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\(([^(),]+), (\d+)\)/g, '($1 suresi, $2. ayet)')       /* (Hac, 37) → Hac suresi 37. ayet */
      .replace(/\([^()]*\d[^()]*,[^()]*,[^()]*\)/g, '')                 /* (Tirmizî, Hac, 57) gibi künyeler okunmaz */
      .replace(/Sa’y|Sa'y/g, 'Say').replace(/sa’y/g, 'say')
      .replace(/[←-⇿⌀-⏿①-➿⬀-⯿️]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, '')
      .replace(/[→×·]/g, ', ').replace(/\s+/g, ' ').trim();
  }
  function sus(){ if(var_) try{ speechSynthesis.cancel(); }catch(e){} }
  function oku(parcalar){
    if(!var_ || D.ses === false) return;
    sus();
    [].concat(parcalar).filter(Boolean).forEach(function(p){
      var u = new SpeechSynthesisUtterance(okunus(p));
      u.lang = 'tr-TR'; u.rate = 0.95;
      if(ses || sesSec()) u.voice = ses;
      u.onerror = function(e){
        /* çevrim içi ses çalışmazsa aynı cümleyi yerel sesle yeniden oku ve bundan sonra yereli kullan */
        if(e && (e.error === 'canceled' || e.error === 'interrupted')) return;
        if(yerel && u.voice && u.voice !== yerel){
          ses = yerel;
          var y = new SpeechSynthesisUtterance(u.text); y.lang = 'tr-TR'; y.rate = u.rate; y.voice = yerel;
          speechSynthesis.speak(y);
        }
      };
      speechSynthesis.speak(u);
    });
  }
  return { var_:var_, oku:oku, sus:sus, turkceVar:function(){ return !!(ses || sesSec()); } };
})();

/* ======================================================================
   3) HAC ve UMRE YOLCULUĞU SİMÜLASYONU (seslendirmeli)
====================================================================== */
function modulSim(){
  var ROTALAR = {
    hac:  { ad:'Hac yolculuğu',  simge:'🕋', duraklar:V.simulasyon,
            giris:'Bavulun hazır: ihramın, bir şişe su ve bol sabır. Mîkattan başlayıp veda tavafına kadar haccın bütün aşamalarından doğru sırayla geçeceksin.',
            ozet:'<p><b>Yolculuğunun özeti:</b> İhram → Tavaf → Sa’y → Arafat vakfesi → Müzdelife → Şeytan taşlama → Kurban ve tıraş → Ziyaret tavafı → Veda tavafı</p>' +
                 '<p class="hd-not">Haccın üç farzı: <b>ihram</b>, <b>Arafat vakfesi</b>, <b>ziyaret tavafı</b>. Müzdelife vakfesi, sa’y, şeytan taşlama, tıraş ve veda tavafı haccın vaciplerindendir.</p>' },
    umre: { ad:'Umre yolculuğu', simge:'🌙', duraklar:V.umreSimulasyon || [],
            giris:'Umre, yılın her döneminde yapılabilen, sünnet olan bir ziyarettir. Ne zaman gidileceğinden başlayıp tıraşla ihramdan çıkana kadar umrenin bütün adımlarını yaşayacaksın.',
            ozet:'<p><b>Yolculuğunun özeti:</b> İhram → Tavaf → Sa’y → Tıraş</p>' +
                 '<p class="hd-not">Umrenin farzları: <b>ihram</b> ve <b>tavaf</b>. Sa’y ve tıraş umrenin vaciplerindendir. Umrede Arafat vakfesi, Müzdelife, şeytan taşlama ve kurban <b>yoktur</b>.</p>' }
  };
  var m = document.createElement('div');
  m.className = 'hd-modul hd-m-sim';
  m.innerHTML = basHtml('🧳', 'Hac ve Umre Yolculuğu Simülasyonu — Karar Ver, Deneyimle', 'Seslendirmeli',
      'Sanal bir yolculuğa çıkıyorsun: <b>hac</b> ya da <b>umre</b>. Her durakta bir durumla karşılaşacak ve <b>karar vereceksin</b>. Kararının doğru olup olmadığını, nedenini ve o ibadetin anlamını göreceksin — istersen sesli dinleyerek.', 'sim') +
    '<div class="hd-ses-cubuk">' +
      (SES.var_ ? '<button type="button" class="hd-btn hd-btn-ikincil hd-ses-ac" aria-pressed="' + (D.ses !== false) + '"></button>' +
                  '<span class="hd-ses-not"></span>'
                : '<span class="hd-ses-not">🔇 Bu tarayıcı sesli okumayı desteklemiyor; metinler ekranda.</span>') +
    '</div>' +
    '<ol class="hd-rota" aria-label="Yolculuk durakları"></ol>' +
    '<div class="hd-sim-alan"></div>';
  var alan = $(m, '.hd-sim-alan'), rotaEl = $(m, '.hd-rota');
  var R = null, rotaKey = '', rota = [], i = 0, ilk = 0, degerler = [];
  D.sim = D.sim || {};

  /* ses düğmesi */
  var sesBtn = $(m, '.hd-ses-ac');
  function sesYaz(){
    if(!sesBtn) return;
    var acik = D.ses !== false;
    sesBtn.setAttribute('aria-pressed', String(acik));
    sesBtn.textContent = acik ? '🔊 Sesli anlatım: Açık' : '🔇 Sesli anlatım: Kapalı';
    $(m, '.hd-ses-not').textContent = acik && !SES.turkceVar() ? 'Türkçe ses bulunamadı; tarayıcının varsayılan sesi kullanılacak.' : '';
  }
  if(sesBtn) sesBtn.addEventListener('click', function(){
    D.ses = D.ses === false; kaydet(); sesYaz();
    if(D.ses === false) SES.sus();
  });
  sesYaz();
  setTimeout(sesYaz, 1200);   /* sesler tarayıcıda geç yüklenebilir */

  function dinleBtn(){ return SES.var_ ? '<button type="button" class="hd-btn hd-btn-ikincil hd-dinle">🔁 Tekrar dinle</button>' : ''; }
  function rotaCiz(){
    rotaEl.innerHTML = rota.map(function(d, j){
      return '<li data-i="' + j + '"><span class="hd-rota-simge" aria-hidden="true">' + d.simge + '</span><span class="hd-rota-ad">' + esc(d.yer) + '</span></li>';
    }).join('');
    rotaEl.style.setProperty('--hd-rota-n', rota.length || 1);
    rotaEl.hidden = !rota.length;
  }
  function rotaGuncelle(){
    $$(rotaEl, 'li').forEach(function(li, j){
      li.classList.toggle('hd-rota-tamam', j < i);
      li.classList.toggle('hd-rota-simdi', j === i);
      if(j === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }
  function giris(){
    SES.sus();
    R = null; rota = []; rotaCiz();
    alan.innerHTML = '<div class="hd-sim-giris"><p class="hd-soru-metin">Hangi yolculuğa çıkmak istersin?</p>' +
      '<div class="hd-rota-secim">' + Object.keys(ROTALAR).map(function(k){
        var r = ROTALAR[k];
        return '<button type="button" class="hd-rota-kart" data-rota="' + k + '"><span class="hd-rota-kart-simge" aria-hidden="true">' + r.simge + '</span>' +
          '<b>' + r.ad + '</b><small>' + r.duraklar.length + ' durak' + (D.sim[k] != null ? ' · en iyi: ' + D.sim[k] + '/' + r.duraklar.length : '') + '</small></button>';
      }).join('') + '</div></div>';
    $$(alan, '[data-rota]').forEach(function(b){
      b.addEventListener('click', function(){ basla(b.getAttribute('data-rota')); });
    });
  }
  function basla(k){
    rotaKey = k; R = ROTALAR[k]; rota = R.duraklar; i = 0; ilk = 0; degerler = [];
    rotaCiz(); rotaGuncelle();
    alan.innerHTML = '<div class="hd-sim-giris"><p class="hd-sim-rota-ad">' + R.simge + ' <b>' + R.ad + '</b></p><p>🎒 ' + esc(R.giris) + '</p>' +
      '<div class="hd-ileri"><button type="button" class="hd-btn hd-btn-ana hd-sim-basla">🧳 Yolculuğa başla</button>' +
      '<button type="button" class="hd-btn hd-btn-ikincil hd-sim-geri">↩ Rota seçimine dön</button></div></div>';
    SES.oku([R.ad + '.', R.giris]);
    $(alan, '.hd-sim-basla').addEventListener('click', function(){ durak(); odakla($(alan, '.hd-durak-bas')); });
    $(alan, '.hd-sim-geri').addEventListener('click', function(){ giris(); odakla($(alan, '[data-rota]')); });
  }
  function durakSesi(d){
    return ['Durak ' + (i + 1) + '. ' + d.yer + '. ' + d.gun + '.', d.sahne, d.soru,
      d.secenekler.map(function(s, j){ return harf(j) + ' seçeneği: ' + s.m; }).join(' ')];
  }
  function durak(){
    var d = rota[i], denendi = false;
    rotaGuncelle();
    alan.innerHTML =
      '<div class="hd-durak">' +
        '<p class="hd-durak-ust"><span class="hd-durak-no">' + R.simge + ' Durak ' + (i + 1) + ' / ' + rota.length + '</span><span class="hd-durak-gun">📅 ' + esc(d.gun) + '</span>' + dinleBtn() + '</p>' +
        '<h5 class="hd-durak-bas" tabindex="-1"><span aria-hidden="true">' + d.simge + '</span> ' + esc(d.yer) + '</h5>' +
        '<p class="hd-sahne">' + esc(d.sahne) + '</p>' +
        '<p class="hd-soru-metin">🤔 ' + esc(d.soru) + '</p>' +
        '<div class="hd-secenekler hd-tek">' + d.secenekler.map(function(s, j){
          return '<button type="button" class="hd-sec" data-j="' + j + '"><span class="hd-harf" aria-hidden="true">' + harf(j) + '</span><span>' + esc(s.m) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="hd-geri" aria-live="polite"></div>' +
      '</div>';
    var geri = $(alan, '.hd-geri'), sonSes = durakSesi(d);
    SES.oku(sonSes);
    var db = $(alan, '.hd-dinle');
    if(db) db.addEventListener('click', function(){ var once = D.ses; D.ses = true; SES.oku(sonSes); D.ses = once; });
    $$(alan, '.hd-sec').forEach(function(b){
      b.addEventListener('click', function(){
        var s = d.secenekler[+b.getAttribute('data-j')];
        if(s.d){
          if(!denendi) ilk++;
          degerler.push(d.deger);
          $$(alan, '.hd-sec').forEach(function(x){ x.disabled = true; });
          b.classList.add('hd-dogru');
          geri.className = 'hd-geri hd-geri-ok';
          geri.innerHTML = '<b>✓ ' + esc(s.a) + '</b>' +
            '<div class="hd-anlam-kutu"><p class="hd-anlam-bas">💡 Bu durağın anlamı</p><p>' + esc(d.anlam) + '</p>' +
            '<p class="hd-deger-satir">Bu durakta öne çıkan değer: <span class="hd-deger">' + esc(d.deger) + '</span></p></div>' +
            '<div class="hd-ileri"><button type="button" class="hd-btn hd-btn-ana">' + (i < rota.length - 1 ? 'Sonraki durak: ' + esc(rota[i + 1].yer) + ' →' : 'Yolculuğu tamamla 🎉') + '</button></div>';
          sonSes = [s.a, 'Bu durağın anlamı.', d.anlam, 'Bu durakta öne çıkan değer: ' + d.deger + '.'];
          SES.oku(sonSes);
          $(geri, '.hd-btn-ana').addEventListener('click', function(){
            i++;
            if(i < rota.length){ durak(); odakla($(alan, '.hd-durak-bas')); }
            else son();
          });
        } else {
          denendi = true;
          b.disabled = true;
          b.classList.add('hd-yanlis');
          geri.className = 'hd-geri hd-geri-ipucu';
          geri.innerHTML = '<b>✗ Bu karar doğru değil.</b> ' + esc(s.a) + ' <i>Başka bir karar dene.</i>';
          sonSes = ['Bu karar doğru değil.', s.a, 'Başka bir karar dene.'];
          SES.oku(sonSes);
        }
      });
    });
  }
  function son(){
    D.sim[rotaKey] = Math.max(D.sim[rotaKey] || 0, ilk); kaydet();
    rotaGuncelle();
    var say = {};
    degerler.forEach(function(x){ say[x] = (say[x] || 0) + 1; });
    var diger = rotaKey === 'hac' ? 'umre' : 'hac';
    alan.innerHTML = '<div class="hd-sonuc" tabindex="-1">' +
      '<p class="hd-sonuc-puan">🎉 ' + R.ad + 'nu tamamladın! İlk denemede doğru karar: <b>' + ilk + ' / ' + rota.length + '</b></p>' +
      R.ozet +
      '<p>Yolculukta öne çıkan değerler: ' + Object.keys(say).map(function(x){ return '<span class="hd-deger">' + esc(x) + (say[x] > 1 ? ' ×' + say[x] : '') + '</span>'; }).join(' ') + '</p>' +
      '<p class="hd-sor">💭 Sence bu değerlerden hangisini günlük hayatına en kolay taşıyabilirsin?</p>' +
      '<div class="hd-ileri"><button type="button" class="hd-btn hd-btn-ana hd-sim-diger">' + ROTALAR[diger].simge + ' Şimdi ' + ROTALAR[diger].ad.toLowerCase() + 'na çık</button>' +
      '<button type="button" class="hd-btn hd-btn-ikincil hd-sim-yeniden">↻ Rota seçimine dön</button></div></div>';
    SES.oku([R.ad + ' tamamlandı. İlk denemede ' + ilk + ' doğru karar verdin, toplam ' + rota.length + ' durak.', R.ozet]);
    $(alan, '.hd-sim-diger').addEventListener('click', function(){ basla(diger); odakla($(alan, '.hd-sim-basla')); });
    $(alan, '.hd-sim-yeniden').addEventListener('click', function(){ giris(); odakla($(alan, '[data-rota]')); });
    odakla($(alan, '.hd-sonuc'));
  }
  giris();
  return m;
}

/* ======================================================================
   4) HACIN GÖRÜNMEYEN ANLAMLARI
====================================================================== */
function modulAnlam(ids){
  ids = ids.filter(function(a){ return V.anlamlar[a]; });
  var m = document.createElement('div');
  m.className = 'hd-modul hd-m-anlam';
  m.innerHTML = basHtml('💭', 'Hacın Görünmeyen Anlamları — Düşün ve Yorumla', ids.length + ' soru',
      'Burada tek bir doğru cevap yok. Sana yakın gelen yorumları seç (birden fazla seçebilirsin), sonra <b>kendi cümleni</b> yaz. Bazı yorumlar ibadetin anlamını daraltır; onları seçersen sana nazikçe nedenini söyleyeceğiz.', 'anlam') +
    (ids.length > 1 ? '<div class="hd-sekmeler" role="tablist" aria-label="Düşünme soruları">' + ids.map(function(a, i){
      var v = V.anlamlar[a];
      return '<button type="button" role="tab" class="hd-sekme" data-a="' + a + '" aria-selected="' + (i === 0) + '"><span aria-hidden="true">' + v.simge + '</span> ' + esc(v.baslik) + '<span class="hd-sekme-yildiz"></span></button>';
    }).join('') + '</div>' : '') +
    '<div class="hd-anlam-alan" role="tabpanel"></div>' +
    '<p class="hd-deger-canta" aria-live="polite"></p>';
  var alan = $(m, '.hd-anlam-alan');
  function canta(){
    var hepsi = {};
    Object.keys(D.anlam).forEach(function(a){ if(D.anlam[a].tamam && V.anlamlar[a]) V.anlamlar[a].degerler.forEach(function(x){ hepsi[x] = 1; }); });
    var l = Object.keys(hepsi);
    $$(document, '.hd-deger-canta').forEach(function(p){
      p.innerHTML = l.length ? '🎒 Değer çantan: ' + l.map(function(x){ return '<span class="hd-deger">' + esc(x) + '</span>'; }).join(' ') : '';
    });
    $$(m, '.hd-sekme').forEach(function(b){ var a = b.getAttribute('data-a'); $(b, '.hd-sekme-yildiz').textContent = D.anlam[a] && D.anlam[a].tamam ? ' ✓' : ''; });
  }
  function ac(a, odak){
    $$(m, '.hd-sekme').forEach(function(b){ b.setAttribute('aria-selected', String(b.getAttribute('data-a') === a)); });
    var v = V.anlamlar[a], kayit = D.anlam[a] = D.anlam[a] || { sec:[], not:'' };
    alan.innerHTML =
      '<div class="hd-anlam">' +
        '<p class="hd-soru-metin" tabindex="-1"><span aria-hidden="true">' + v.simge + '</span> ' + esc(v.soru) + '</p>' +
        '<div class="hd-secenekler hd-tek" role="group" aria-label="Yorumlar">' + v.secenekler.map(function(s, j){
          return '<button type="button" class="hd-sec hd-sec-coklu" data-j="' + j + '" aria-pressed="' + (kayit.sec.indexOf(j) > -1) + '"><span class="hd-kutucuk" aria-hidden="true"></span><span>' + esc(s.m) + '</span></button>';
        }).join('') + '</div>' +
        '<button type="button" class="hd-btn hd-btn-ana hd-yorum-tamam">💬 Yorumumu tamamla</button>' +
        '<div class="hd-anlam-geri" aria-live="polite"></div>' +
      '</div>';
    var geri = $(alan, '.hd-anlam-geri'), tamamBtn = $(alan, '.hd-yorum-tamam');
    function dugme(){ tamamBtn.disabled = !kayit.sec.length; }
    $$(alan, '.hd-sec-coklu').forEach(function(b){
      b.addEventListener('click', function(){
        var j = +b.getAttribute('data-j'), k = kayit.sec.indexOf(j);
        if(k > -1) kayit.sec.splice(k, 1); else kayit.sec.push(j);
        b.setAttribute('aria-pressed', String(k < 0));
        kaydet(); dugme();
        if(kayit.tamam) goster();
      });
    });
    function goster(){
      var uyarilar = kayit.sec.filter(function(j){ return v.secenekler[j].u; }).map(function(j){ return v.secenekler[j].u; });
      geri.innerHTML =
        (uyarilar.length ? '<div class="hd-geri hd-geri-ipucu"><b>🤔 Bir daha düşünelim:</b> ' + uyarilar.map(esc).join(' ') + '</div>' : '') +
        '<div class="hd-anlam-kutu"><p class="hd-anlam-bas">🌱 Düşünce notu</p><p>' + esc(v.not) + '</p>' +
        '<p class="hd-deger-satir">Bu soruda öne çıkan değerler: ' + v.degerler.map(function(x){ return '<span class="hd-deger">' + esc(x) + '</span>'; }).join(' ') + '</p></div>' +
        '<label class="hd-yaz"><span>✍️ ' + esc(v.yaz) + '</span>' +
        '<textarea rows="3" maxlength="600" placeholder="Kendi cümlelerinle yaz…">' + esc(kayit.not) + '</textarea></label>' +
        '<p class="hd-kaydedildi" aria-live="polite"></p>';
      var ta = $(geri, 'textarea'), bilgi = $(geri, '.hd-kaydedildi'), zaman;
      ta.addEventListener('input', function(){
        kayit.not = ta.value;
        clearTimeout(zaman);
        zaman = setTimeout(function(){ kaydet(); bilgi.textContent = ta.value.trim() ? '✓ Bu cihaza kaydedildi.' : ''; }, 400);
      });
    }
    tamamBtn.addEventListener('click', function(){
      kayit.tamam = true; kaydet(); goster(); canta();
      odakla($(geri, '.hd-anlam-kutu'));
    });
    dugme();
    if(kayit.tamam) goster();
    if(odak) odakla($(alan, '.hd-soru-metin'));
  }
  $$(m, '.hd-sekme').forEach(function(b){ b.addEventListener('click', function(){ ac(b.getAttribute('data-a'), true); }); });
  ac(ids[0]);
  setTimeout(canta, 0);
  return m;
}

/* ======================================================================
   5) KAVRAM ATÖLYESİ (kartların ardından kısa etkinlikler)
====================================================================== */
function cantaCiz(el){
  var gr = { ok:[], tekrar:[], yok:[] };
  V.kartlar.forEach(function(k){ gr[D.kart[k.id] === 'ok' ? 'ok' : D.kart[k.id] === 'tekrar' ? 'tekrar' : 'yok'].push(k.id); });
  function cipler(l){ return l.length ? l.map(function(id){ return '<button type="button" class="hd-kart-cip" data-kart-ac="' + id + '">' + KART[id].simge + ' ' + esc(KART[id].ad) + '</button>'; }).join(' ') : '<i>—</i>'; }
  el.innerHTML =
    '<div class="hd-canta-grup hd-canta-tekrar"><b>🔁 Tekrar bakacakların (' + gr.tekrar.length + ')</b><div>' + cipler(gr.tekrar) + '</div></div>' +
    '<div class="hd-canta-grup hd-canta-ok"><b>✅ Öğrendiklerin (' + gr.ok.length + ')</b><div>' + cipler(gr.ok) + '</div></div>' +
    (gr.yok.length ? '<div class="hd-canta-grup"><b>🃏 Henüz değerlendirmediklerin (' + gr.yok.length + ')</b><div>' + cipler(gr.yok) + '</div></div>' : '');
}
function modulAtolye(){
  var A = V.atolye;
  var m = document.createElement('div');
  m.className = 'hd-modul hd-m-atolye';
  var ETK = [
    ['esle', '🔗', 'Eşleştir'], ['ornek', '🔍', 'Örnek hangi kavram?'], ['sec', '🎯', 'Doğruyu seç'],
    ['yanlis', '🚩', 'Yanlışı bul'], ['aciklayan', '💡', 'Açıklayan örnek'], ['hafiza', '🧠', 'Eşini bul']
  ];
  m.innerHTML = basHtml('🧪', 'Kavram Atölyesi — Hatırla ve Ayırt Et', V.kartlar.length + ' kavram',
      'Ünitedeki kartları okudun. Şimdi kavramların <b>anlamını ve birbirinden farkını</b> ne kadar iyi bildiğini dene. Bir kavrama dokunursan kartı açılır.', 'kart') +
    '<div class="hd-canta" aria-live="polite"></div>' +
    '<div class="hd-sekmeler" role="tablist" aria-label="Kavram etkinlikleri">' + ETK.map(function(e, i){
      return '<button type="button" role="tab" class="hd-sekme" data-e="' + e[0] + '" aria-selected="' + (i === 0) + '"><span aria-hidden="true">' + e[1] + '</span> ' + (i + 1) + '. ' + e[2] + '</button>';
    }).join('') + '</div>' +
    '<div class="hd-atolye-alan" role="tabpanel"></div>';
  cantaCiz($(m, '.hd-canta'));
  var alan = $(m, '.hd-atolye-alan');
  function kAd(id){ return KART[id].simge + ' ' + esc(KART[id].ad); }

  var KUR = {
    esle: function(){
      /* öncelik: tekrar bakılacaklar, sonra bakılmamışlar, sonra rastgele */
      var tk = [], yok = [], ok = [];
      karistir(V.kartlar).forEach(function(k){ (D.kart[k.id] === 'tekrar' ? tk : D.kart[k.id] === 'ok' ? ok : yok).push(k.id); });
      var ids = tk.concat(yok, ok).slice(0, 5), secili = null, kalan = ids.length, hata = {};
      alan.innerHTML = '<p class="hd-alt">Önce bir <b>kavrama</b>, sonra onun <b>tanımına</b> dokun.' + (tk.length ? ' (Tekrar bakacağın kavramlar önce geliyor.)' : '') + '</p>' +
        '<div class="hd-esle"><div class="hd-esle-sutun" aria-label="Kavramlar">' + ids.map(function(id){
          return '<button type="button" class="hd-esle-k" data-id="' + id + '" aria-pressed="false">' + kAd(id) + '</button>'; }).join('') +
        '</div><div class="hd-esle-sutun" aria-label="Tanımlar">' + karistir(ids).map(function(id){
          return '<button type="button" class="hd-esle-t" data-id="' + id + '">' + esc(KART[id].kisa) + '</button>'; }).join('') +
        '</div></div><div class="hd-geri" aria-live="polite"></div>';
      var geri = $(alan, '.hd-geri');
      $$(alan, '.hd-esle-k').forEach(function(b){
        b.addEventListener('click', function(){
          $$(alan, '.hd-esle-k').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true'); secili = b;
        });
      });
      $$(alan, '.hd-esle-t').forEach(function(b){
        b.addEventListener('click', function(){
          if(!secili){ geri.className = 'hd-geri hd-geri-ipucu'; geri.innerHTML = 'Önce soldan bir <b>kavram</b> seç.'; return; }
          var id = secili.getAttribute('data-id');
          if(b.getAttribute('data-id') === id){
            secili.disabled = b.disabled = true;
            secili.classList.add('hd-dogru'); b.classList.add('hd-dogru');
            secili.setAttribute('aria-pressed', 'false'); secili = null; kalan--;
            geri.className = 'hd-geri hd-geri-ok';
            geri.innerHTML = kalan ? '<b>✓ Doğru eşleştirme!</b> ' + kAd(id) + ': ' + esc(KART[id].kisa) + '.'
              : '<b>🎉 Hepsini eşleştirdin!</b> <button type="button" class="hd-btn hd-btn-ikincil hd-yeni-set">↻ Yeni kavramlarla oyna</button>';
            if(!kalan){
              Object.keys(hata).forEach(function(h){ if(!D.kart[h]) durumYaz(h, 'tekrar'); });
              $(geri, '.hd-yeni-set').addEventListener('click', function(){ KUR.esle(); odakla($(alan, '.hd-esle-k')); });
            }
          } else {
            hata[id] = 1;
            b.classList.add('hd-titre');
            setTimeout(function(){ b.classList.remove('hd-titre'); }, 400);
            geri.className = 'hd-geri hd-geri-ipucu';
            geri.innerHTML = '<b>Olmadı.</b> Bu tanım ' + kAd(id) + ' kavramına ait değil. İpucu: <i>' + esc(KART[id].fark.metin) + '</i>';
          }
        });
      });
    },
    ornek: function(){
      function hazirla(){
        return karistir(A.ornekler).slice(0, 4).map(function(q){
          var o = karistir(q.o);
          return { s:esc(q.s), o:o.map(kAd), d:o.indexOf(q.d), a:esc(q.a), k:q.d,
            ipucu:function(j){ var id = o[j]; return kAd(id) + ': ' + esc(KART[id].kisa) + '. Örnekte tam olarak ne yapılıyor?'; } };
        });
      }
      soruSirasi(alan, hazirla(), { etiket:'Örnek', yenile:hazirla });
    },
    sec: function(){
      soruSirasi(alan, A.sec.map(function(q){
        return { s:esc(q.s), o:q.o.map(esc), d:q.d, a:esc(q.a),
          ipucu:function(){ return 'Sorudaki büyük harfle yazılmış kelimeye dikkat et.'; } };
      }), { etiket:'Soru' });
    },
    yanlis: function(){
      soruSirasi(alan, A.yanlis.map(function(q){
        return { s:'Bu eşleştirmelerden hangisi <b>yanlış</b>?', o:q.satirlar.map(function(r){ return '<b>' + esc(r[0]) + '</b> → ' + esc(r[1]); }),
          d:q.y, a:esc(q.dogru), ipucu:function(){ return 'Bu eşleştirme doğru. Her satırdaki kavramın kartını hatırla; hangisi başka bir kavramı anlatıyor?'; } };
      }), { etiket:'Tur', tekSutun:true });
    },
    aciklayan: function(){
      soruSirasi(alan, A.aciklayan.map(function(q){
        return { ust:'<p class="hd-aciklayan-kavram">' + kAd(q.k) + '</p>', s:'Bu kavramı en iyi açıklayan örnek hangisi?', o:q.o.map(esc), d:q.d, a:esc(q.a), k:q.k,
          ipucu:function(){ return 'Bu örnek kavramın anlamıyla örtüşmüyor. Kartın tanımını hatırla: <i>' + esc(KART[q.k].kisa) + '</i>'; } };
      }), { etiket:'Kavram', tekSutun:true });
    },
    hafiza: function(){ hafizaOyunu(alan); }
  };
  function ac(e, odak){
    $$(m, '.hd-sekme').forEach(function(b){ b.setAttribute('aria-selected', String(b.getAttribute('data-e') === e)); });
    KUR[e]();
    if(odak) odakla(alan.querySelector('.hd-soru-metin, .hd-alt'));
  }
  $$(m, '.hd-sekme').forEach(function(b){ b.addEventListener('click', function(){ ac(b.getAttribute('data-e'), true); }); });
  ac('esle');
  return m;
}

/* ======================================================================
   5b) EŞİNİ BUL — HAFIZA KARTI OYUNU (her turda farklı kavramlar + değişen tür; 6/8/10 çift)
====================================================================== */
function hafizaOyunu(alan){
  var TURLER = [
    { k:'tanim', ad:'kavram ↔ tanım', metin:function(id){ return KART[id].kisa; } },
    { k:'ornek', ad:'kavram ↔ örnek', metin:function(id){ return KART[id].ornek; } }
  ];
  var H = D.hafiza = D.hafiza || { tur:0, son:[], en:{} };
  var CIFTLER = [6, 8, 10];
  var cift = CIFTLER.indexOf(H.cift) > -1 ? H.cift : 8;
  var mod = TURLER[H.tur % TURLER.length];
  /* önceki turda çıkmayan kavramlar önce; yetmezse diğerleri */
  var yeni = karistir(V.kartlar.filter(function(k){ return H.son.indexOf(k.id) < 0; }).map(function(k){ return k.id; }));
  var eski = karistir(H.son.filter(function(id){ return KART[id]; }));
  var ids = yeni.concat(eski).slice(0, cift);
  H.son = ids; H.tur++; kaydet();
  var deste = karistir([].concat(
    ids.map(function(id){ return { id:id, tip:'k', html:'<span class="hd-hf-simge" aria-hidden="true">' + KART[id].simge + '</span><b>' + esc(KART[id].ad) + '</b>' }; }),
    ids.map(function(id){ return { id:id, tip:'m', html:'<span class="hd-hf-metin">' + esc(mod.metin(id)) + '</span>' }; })
  ));
  var acik = [], kilit = false, hamle = 0, bulunan = 0;
  alan.innerHTML =
    '<p class="hd-alt">Kartları ikişer ikişer çevir; her <b>kavramı</b> kendi <b>' + (mod.k === 'tanim' ? 'tanımıyla' : 'örneğiyle') + '</b> eşleştir. ' +
      'Bu turun türü: <span class="hd-deger">' + mod.ad + '</span> · Her yeni turda kartlar ve eşleştirme türü değişir.</p>' +
    '<div class="hd-hf-boyut" role="group" aria-label="Kart sayısı"><span>Kart sayısı:</span>' + CIFTLER.map(function(n){
      return '<button type="button" class="hd-sekme" data-cift="' + n + '" aria-pressed="' + (n === cift) + '">' + (n * 2) + ' kart</button>';
    }).join('') + '</div>' +
    '<p class="hd-hf-sayac" aria-live="polite"></p>' +
    '<div class="hd-hf-izgara hd-hf-c' + cift + '">' + deste.map(function(c, i){
      return '<button type="button" class="hd-hf-kart" data-i="' + i + '" aria-label="Kapalı kart ' + (i + 1) + '">' +
        '<span class="hd-hf-on" aria-hidden="true">🕋</span><span class="hd-hf-arka">' + c.html + '</span></button>';
    }).join('') + '</div>' +
    '<div class="hd-geri" aria-live="polite"></div>';
  $$(alan, '[data-cift]').forEach(function(b){
    b.addEventListener('click', function(){ H.cift = +b.getAttribute('data-cift'); kaydet(); hafizaOyunu(alan); odakla($(alan, '[data-cift="' + H.cift + '"]')); });
  });
  var sayac = $(alan, '.hd-hf-sayac'), geri = $(alan, '.hd-geri'), kartlar = $$(alan, '.hd-hf-kart');
  function sayacYaz(){ sayac.innerHTML = 'Bulunan çift: <b>' + bulunan + ' / ' + ids.length + '</b> · Hamle: <b>' + hamle + '</b>'; }
  function etiket(b, ac){
    var c = deste[+b.getAttribute('data-i')];
    b.setAttribute('aria-label', ac ? (c.tip === 'k' ? KART[c.id].ad : mod.metin(c.id)) : 'Kapalı kart ' + (+b.getAttribute('data-i') + 1));
  }
  kartlar.forEach(function(b){
    b.addEventListener('click', function(){
      if(kilit || b.classList.contains('hd-hf-acik')) return;
      b.classList.add('hd-hf-acik'); etiket(b, true);
      acik.push(b);
      if(acik.length < 2) return;
      hamle++;
      var a1 = deste[+acik[0].getAttribute('data-i')], a2 = deste[+acik[1].getAttribute('data-i')];
      if(a1.id === a2.id && a1.tip !== a2.tip){
        acik.forEach(function(x){ x.classList.add('hd-hf-bulundu'); x.disabled = true; });
        acik = []; bulunan++;
        geri.className = 'hd-geri hd-geri-ok';
        geri.innerHTML = '<b>✓ Eşini buldun!</b> ' + KART[a1.id].simge + ' <b>' + esc(KART[a1.id].ad) + '</b>: ' + esc(KART[a1.id].kisa) + '.';
        if(bulunan === ids.length){
          var rk = mod.k + '-' + cift, en = H.en[rk];
          var rekor = !en || hamle < en;
          if(rekor){ H.en[rk] = hamle; kaydet(); }
          geri.innerHTML = '<b>🎉 Bütün çiftleri ' + hamle + ' hamlede buldun!</b> ' +
            (rekor ? 'Bu tür ve kart sayısı için yeni rekorun! 🏆' : 'Bu tür ve kart sayısındaki rekorun: ' + en + ' hamle.') +
            '<div class="hd-ileri"><button type="button" class="hd-btn hd-btn-ana hd-hf-yeni">🔀 Yeni tur: farklı kartlar</button></div>';
          $(geri, '.hd-hf-yeni').addEventListener('click', function(){ hafizaOyunu(alan); odakla($(alan, '.hd-hf-kart')); });
        }
      } else {
        kilit = true;
        var ikili = acik; acik = [];
        ikili.forEach(function(x){ x.classList.add('hd-hf-yanlis'); });
        geri.className = 'hd-geri hd-geri-ipucu';
        geri.innerHTML = 'Bu ikisi eş değil. Yerlerini aklında tut!';
        setTimeout(function(){
          ikili.forEach(function(x){ x.classList.remove('hd-hf-acik', 'hd-hf-yanlis'); etiket(x, false); });
          kilit = false;
        }, 1100);
      }
      sayacYaz();
    });
  });
  sayacYaz();
}
function modulHafiza(){
  var m = document.createElement('div');
  m.className = 'hd-modul hd-m-hafiza';
  m.innerHTML = basHtml('🧠', 'Hafıza Kartı Oyunu — Eşini Bul', V.kartlar.length + ' kavram',
      'Hac ve kurban kavramlarını oynayarak hatırla.', 'kart') +
    '<div class="hd-hafiza-alan"></div>';
  hafizaOyunu($(m, '.hd-hafiza-alan'));
  return m;
}

/* ======================================================================
   6) KISA DEĞERLENDİRME — ÇIKIŞ KARTI
====================================================================== */
function modulCikis(){
  var m = document.createElement('div');
  m.className = 'hd-modul hd-m-cikis';
  m.innerHTML = basHtml('✅', 'Çıkış Kartı — Öğrendiklerini Kontrol Et', V.cikis.length + ' soru',
      'Ünitenin anahtar fikirlerini 5 kısa soruyla kontrol et. Yanlış yaparsan ipucu alır, yeniden denersin; zorlandığın kavramlar tekrar listene eklenir.', 'kontrol') +
    '<div class="hd-cikis-alan"></div>';
  var testVar = document.getElementById('ktb1');
  soruSirasi($(m, '.hd-cikis-alan'), V.cikis.map(function(q){
    return { s:esc(q.s), o:q.o.map(esc), d:q.d, a:esc(q.a), k:q.k,
      ipucu:function(){ return KART[q.k] ? 'İpucu kartı: <button type="button" class="hd-kart-cip" data-kart-ac="' + q.k + '">' + KART[q.k].simge + ' ' + esc(KART[q.k].ad) + '</button>' : 'Bir daha düşün.'; } };
  }), {
    etiket:'Soru', tekSutun:true,
    bitti:function(p){ D.cikis = Math.max(D.cikis || 0, p); kaydet(); },
    son:'<p class="hd-not">Daha fazla pratik için: ' +
      (testVar ? '<a href="#ktb1">📝 Konu Testleri</a> · ' : '') +
      '<a href="unite2-degerlendirme.html">📊 Ünite Değerlendirmesi</a></p>'
  });
  return m;
}

/* ======================================================================
   KURULUM — yer tutucuları doldur
====================================================================== */
function kur(){
  $$(document, '.hd-yer[data-hd]').forEach(function(yer){
    if(yer.getAttribute('data-hd-kuruldu')) return;
    yer.setAttribute('data-hd-kuruldu', '1');
    yer.getAttribute('data-hd').split('|').forEach(function(parca){
      var p = parca.split(':'), tur = p[0].trim(), ids = (p[1] || '').split(',').map(function(s){ return s.trim(); }).filter(Boolean), el = null;
      if(tur === 'kart') el = modulKart(ids.filter(function(id){ return KART[id]; }));
      else if(tur === 'dedektif') el = modulDedektif(ids);
      else if(tur === 'sim') el = modulSim();
      else if(tur === 'anlam') el = modulAnlam(ids);
      else if(tur === 'atolye') el = modulAtolye();
      else if(tur === 'cikis') el = modulCikis();
      else if(tur === 'hafiza') el = modulHafiza();
      if(el) yer.appendChild(el);
    });
  });
}
/* data-hd-sonra="ka-konu-2": blok, o konunun Öğrenme Yolu modülünün (ve ders akışı adımlarının)
   dışında, hemen arkasında durur. Sayfanın kendi betikleri konuları sonradan sardığı için birkaç kez denenir. */
function yerlestir(){
  $$(document, '.hd-yer[data-hd-sonra]').forEach(function(y){
    var k = document.getElementById(y.getAttribute('data-hd-sonra'));
    var modul = k && k.closest('.ogr-modul');
    if(modul && modul.nextSibling !== y) modul.parentNode.insertBefore(y, modul.nextSibling);
  });
}
function basla(){
  kur();
  [0, 300, 1000, 2500].forEach(function(t){ setTimeout(yerlestir, t); });
  window.addEventListener('load', function(){ yerlestir(); setTimeout(yerlestir, 800); });
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla);
else basla();
window.HAC_DENEYIM_MOTOR = { kur:kur, durum:function(){ return JSON.parse(JSON.stringify(D)); } };
})();
