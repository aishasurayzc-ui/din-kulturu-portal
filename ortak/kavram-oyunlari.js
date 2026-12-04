/* ======================================================================
   KAVRAM OYUNLARI — 6 kavram oyunu (2026-12-04, yeni dosya)
   Hafıza Kartları · Kavram Dedektifi · Kavramı Bul · Kavramları Grupla ·
   Eksik Kavramı Tamamla · Kavram Çarkı

   ortak/kesif-oyunlari.js'in tasarım parçalarını (giriş ekranı, seviye
   seçimi, puan şeridi, öğrenme değerlendirmesi) kullanır; ondan SONRA
   yüklenmelidir. İçerik her ünitenin kendi dosyasından gelir:
     window.<VERI>.kavramOyun = { kategoriler:[{ad,ikon,renk}],
       liste:[{k, ad, kat, tanim, ipucu:[3], cumle:'… ___ …', ornek}] }
   Kullanım:
     <div class="ko-panel" data-ko-veri="NK_VERI" data-ko="cark" data-ko-tek></div>
====================================================================== */
(function () {
  'use strict';
  var KO = window.KesifOyunlari;
  if (!KO || !KO._ic || KO.oyunlar.cark) return;
  var I = KO._ic, esc = I.esc, kar = I.kar, $ = I.$;
  var ADET = { kolay: 6, orta: 8, zor: 10 };
  var ezEach = Array.prototype.forEach;

  /* ---------- yardımcılar ---------- */
  function azHareket() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function katAd(K, c) { var t = K.kategoriler[c.kat]; return t ? t.ad : ''; }
  function katRenk(K, c) { var t = K.kategoriler[c.kat]; return t ? t.renk : '#64748b'; }
  function bul(L, alan, deger) { for (var i = 0; i < L.length; i++) if (L[i][alan] === deger) return L[i]; return null; }
  /* çeldiriciler: kolay → başka gruplardan, orta → karışık, zor → aynı gruptan (benzer kavramlar) */
  function celdir(L, c, n, sev) {
    var ayni = kar(L.filter(function (x) { return x.k !== c.k && x.kat === c.kat; }));
    var diger = kar(L.filter(function (x) { return x.k !== c.k && x.kat !== c.kat; }));
    var a = sev === 'kolay' ? diger.concat(ayni) : sev === 'zor' ? ayni.concat(diger) : kar(ayni.concat(diger));
    return a.slice(0, n);
  }
  function ustCiz(o, i, n) {
    var y = n ? Math.round(i * 100 / n) : 0;
    return I.ust(o) + '<div class="ko-cubuk ko-ust-cubuk" role="progressbar" aria-label="İlerleme" aria-valuemin="0" aria-valuemax="' + n +
      '" aria-valuenow="' + i + '"><span style="width:' + y + '%"></span></div>';
  }
  function ilerlet(st, i, n, metin) {
    var c = $(st, '.ko-ust-cubuk');
    if (c) { c.setAttribute('aria-valuenow', i); c.firstChild.style.width = Math.round(i * 100 / n) + '%'; }
    var t = $(st, '.ko-ilerleme'); if (t && metin) t.textContent = metin;
  }
  /* doğru cevapta görsel başarı efekti */
  function basari(el) {
    if (!el) return;
    el.classList.remove('ko-basari'); void el.offsetWidth; el.classList.add('ko-basari');
    if (azHareket()) return;
    var r = el.getBoundingClientRect(), simge = ['⭐', '✨', '🌟'];
    for (var i = 0; i < 10; i++) {
      var s = document.createElement('span'), a = i / 10 * 2 * Math.PI, m = 45 + Math.random() * 40;
      s.className = 'ko-kivilcim'; s.setAttribute('aria-hidden', 'true'); s.textContent = simge[i % 3];
      s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
      s.style.setProperty('--dx', (Math.cos(a) * m).toFixed(1) + 'px'); s.style.setProperty('--dy', (Math.sin(a) * m).toFixed(1) + 'px');
      document.body.appendChild(s);
      setTimeout(function (x) { return function () { x.remove(); }; }(s), 900);
    }
  }
  function sallan(el) { if (!el) return; el.classList.remove('ko-sallan'); void el.offsetWidth; el.classList.add('ko-sallan'); }
  function geriYaz(geri, sinif, html) { geri.className = 'ko-geri' + (sinif ? ' ' + sinif : ''); geri.innerHTML = html; }
  function devamDugme(geri, metin, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ko-btn ko-devam'; b.textContent = metin;
    b.addEventListener('click', fn); geri.appendChild(b); b.focus({ preventScroll: true });
  }
  function aciklama(c) {
    return '<p class="ko-ko-tanim"><b>' + esc(c.ad) + ':</b> ' + esc(c.tanim) + '</p><p class="ko-ko-ornek">🌍 Günlük hayatta: ' + esc(c.ornek) + '</p>';
  }
  function sure(sn) { sn = Math.max(0, sn); return Math.floor(sn / 60) + ':' + ('0' + sn % 60).slice(-2); }

  /* Sürükle-bırak (fare + dokunmatik). Kısa dokunuş "tıklama" sayılır, böylece
     sürükleyemeyen öğrenci ve klavye kullanıcısı da dokun-yerleştir ile oynar. */
  function surukle(el, kok, ayar) {
    var bas = null, kopya = null, hedef = null, surukledi = false, son = null, kaydirici = null;
    function hedefBul(x, y) { var h = document.elementFromPoint(x, y); h = h && h.closest(ayar.hedefSec); return h && kok.contains(h) ? h : null; }
    el.addEventListener('pointerdown', function (e) {
      if (el.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
      bas = { x: e.clientX, y: e.clientY, id: e.pointerId }; surukledi = false;
    });
    el.addEventListener('pointermove', function (e) {
      if (!bas || e.pointerId !== bas.id) return;
      if (!kopya) {
        if (Math.abs(e.clientX - bas.x) + Math.abs(e.clientY - bas.y) < 8) return;
        try { el.setPointerCapture(e.pointerId); } catch (x) { /* yoksay */ }
        var r = el.getBoundingClientRect();
        kopya = el.cloneNode(true); kopya.className += ' ko-tasinan'; kopya.removeAttribute('id');
        kopya.style.width = r.width + 'px'; kopya.style.height = r.height + 'px';
        document.body.appendChild(kopya); el.classList.add('ko-kaynak'); surukledi = true;
      }
      e.preventDefault();
      son = { x: e.clientX, y: e.clientY }; konumla();
      /* ekran kenarına yaklaşınca sayfa kendiliğinden kayar (mobilde alttaki kutulara ulaşmak için) */
      if (!kaydirici) kaydirici = setInterval(function () {
        if (!kopya || !son) return;
        var k = 70, dy = son.y > window.innerHeight - k ? 14 : son.y < k ? -14 : 0;
        if (dy) { window.scrollBy(0, dy); konumla(); }
      }, 30);
    });
    function konumla() {
      kopya.style.left = (son.x - kopya.offsetWidth / 2) + 'px'; kopya.style.top = (son.y - kopya.offsetHeight / 2) + 'px';
      var h = hedefBul(son.x, son.y);
      if (h !== hedef) { if (hedef) hedef.classList.remove('ko-uzerinde'); hedef = h; if (h) h.classList.add('ko-uzerinde'); }
    }
    function bitir(iptal) {
      if (!bas) return;
      if (kaydirici) { clearInterval(kaydirici); kaydirici = null; }
      if (kopya) { kopya.remove(); kopya = null; el.classList.remove('ko-kaynak'); }
      if (hedef) hedef.classList.remove('ko-uzerinde');
      var h = hedef; hedef = null; bas = null;
      if (surukledi && h && !iptal) ayar.birak(h);
    }
    el.addEventListener('pointerup', function () { bitir(false); });
    el.addEventListener('pointercancel', function () { bitir(true); });
    el.addEventListener('click', function () { if (surukledi) { surukledi = false; return; } ayar.tikla(); });
  }

  /* ======================================================================
     A. HAFIZA KARTLARI — kapalı kartlar; kavram ↔ açıklama eşleştirme
  ====================================================================== */
  function oyunHafiza(st, V) {
    var K = V.kavramOyun;
    I.giris(st, {
      ikon: '🃏', ad: 'Hafıza Kartları',
      alt: 'Kartlar kapalı. Her seferinde iki kart aç: biri <b>kavram</b>, diğeri onun <b>açıklaması</b> olsun.',
      adimlar: ['Bir karta, sonra ikinci bir karta dokun.', 'Kavram ile açıklaması eşleşirse kartlar açık kalır ve 10 puan kazanırsın.',
        'Eşleşmezse kartlar yeniden kapanır: yerlerini aklında tut!', 'Süre bitmeden bitirirsen süre bonusu kazanırsın; eşini daha önce gördüğün kartı kaçırırsan 2 puan gider.'],
      sevAcik: { kolay: '6 çift · 2 dakika', orta: '8 çift · 2,5 dakika', zor: '10 çift · 3 dakika' }
    }, function (sev) {
      var n = ADET[sev], limit = { kolay: 120, orta: 150, zor: 180 }[sev];
      var kartlar = [];
      kar(K.liste).slice(0, n).forEach(function (c) { kartlar.push({ c: c, tur: 'kavram' }, { c: c, tur: 'tanim' }); });
      kartlar = kar(kartlar);
      var d = I.Durum(V); d.max = n * 10 + 20;
      var tok = st._koTok = {}, acik = [], gorulen = {}, hata = {}, eslesen = 0, hamle = 0, kilit = false, gecen = 0, sayac = null;
      function etiket(x) { return x.tur === 'kavram' ? 'Kavram kartı: ' + x.c.ad : 'Açıklama kartı: ' + x.c.tanim; }
      st.innerHTML = ustCiz({ ikon: '🃏', ad: 'Hafıza Kartları', sev: sev, puan: 0, ilerleme: '0 / ' + n + ' çift' }, 0, n) +
        '<div class="ko-hf-bilgi"><span class="ko-hf-sure-k">⏱️ Kalan süre: <b class="ko-hf-sure">' + sure(limit) + '</b></span>' +
        '<span>👆 Hamle: <b class="ko-hf-hamle">0</b></span></div>' +
        '<div class="ko-hf-izgara">' + kartlar.map(function (x, i) {
          return '<button type="button" class="ko-hf-kart" data-i="' + i + '" aria-label="Kapalı kart ' + (i + 1) + '" style="--kat:' + katRenk(K, x.c) + '">' +
            '<span class="ko-hf-ic" aria-hidden="true"><span class="ko-hf-arka"><span>?</span></span><span class="ko-hf-yuz ko-hf-' + x.tur + '">' +
            (x.tur === 'kavram'
              ? '<small>' + K.kategoriler[x.c.kat].ikon + ' Kavram</small><b>' + esc(x.c.ad) + '</b>'
              : '<small>📝 Açıklama</small><span>' + esc(x.c.tanim) + '</span>') +
            '</span></span></button>';
        }).join('') + '</div><div class="ko-geri" aria-live="polite"><p class="ko-not">İlk kartı açınca süre başlar.</p></div>';
      var btn = st.querySelectorAll('.ko-hf-kart'), sureEl = $(st, '.ko-hf-sure'), geri = $(st, '.ko-geri');
      function saatBaslat() {
        sayac = setInterval(function () {
          if (st._koTok !== tok || !sureEl.isConnected) { clearInterval(sayac); return; }
          gecen++;
          if (gecen >= limit) { sureEl.textContent = 'doldu (bonus yok)'; $(st, '.ko-hf-sure-k').classList.add('bitti'); }
          else sureEl.textContent = sure(limit - gecen);
        }, 1000);
      }
      function es(i) { for (var j = 0; j < kartlar.length; j++) if (j !== i && kartlar[j].c.k === kartlar[i].c.k) return j; return -1; }
      function kapat(i) { btn[i].classList.remove('acik'); btn[i].setAttribute('aria-label', 'Kapalı kart ' + (i + 1)); }
      function bitir() {
        if (st._koTok !== tok) return;
        var bonus = gecen < limit ? Math.round(20 * (limit - gecen) / limit) : 0;
        d.puan += bonus;
        I.rapor(st, d, {
          ikon: '🃏', ad: 'Hafıza Kartları', yeniden: function () { oyunHafiza(st, V); },
          ek: '<p class="ko-rapor-ek">⏱️ Süre: <b>' + sure(gecen) + '</b> · 👆 Hamle: <b>' + hamle + '</b> (en az ' + n + ') · ⏳ Süre bonusu: <b>+' + bonus + '</b></p>'
        });
      }
      ezEach.call(btn, function (b, i) {
        b.addEventListener('click', function () {
          /* aynı kart ikinci kez seçilemez; eşleşmiş kart ve bekleme anı da yok sayılır */
          if (kilit || acik.indexOf(i) > -1 || b.classList.contains('eslesti')) return;
          if (!sayac) saatBaslat();
          b.classList.add('acik'); b.setAttribute('aria-label', etiket(kartlar[i]));
          acik.push(i);
          if (acik.length < 2) return;
          var a = acik[0], c = acik[1], A = kartlar[a], C = kartlar[c];
          hamle++; $(st, '.ko-hf-hamle').textContent = hamle;
          if (A.c.k === C.c.k) {
            acik = []; eslesen++;
            [a, c].forEach(function (x) { btn[x].classList.add('eslesti'); btn[x].setAttribute('aria-label', etiket(kartlar[x]) + ' (eşleşti)'); });
            d.puan += 10; I.puanYaz(st, d); I.isle(d, A.c.k, !hata[A.c.k]);
            I.ses('dogru'); basari(btn[c]);
            ilerlet(st, eslesen, n, eslesen + ' / ' + n + ' çift');
            geriYaz(geri, 'iyi', '<p><b>✓ Eşleşti!</b></p>' + aciklama(A.c));
            if (eslesen === n) { clearInterval(sayac); kilit = true; setTimeout(bitir, 1300); }
          } else {
            kilit = true; I.ses('yanlis');
            var bilinen = [a, c].filter(function (x) { return gorulen[es(x)]; });
            if (bilinen.length) {
              d.puan = Math.max(0, d.puan - 2); I.puanYaz(st, d);
              bilinen.forEach(function (x) { var k = kartlar[x].c; hata[k.k] = 1; I.isle(d, k.k, false, k.tanim); });
            }
            var m;
            if (A.tur === C.tur) m = '<p><b>✗ İki ' + (A.tur === 'kavram' ? 'kavram' : 'açıklama') + ' kartı açtın.</b></p><p class="ko-neden">💡 Her seferinde bir kavram ve bir açıklama kartı açmalısın.</p>';
            else {
              var kv = A.tur === 'kavram' ? A.c : C.c;
              m = '<p><b>✗ Bu açıklama “' + esc(kv.ad) + '” kavramına ait değil.</b></p><p class="ko-neden">💡 Hatırla — <b>' + esc(kv.ad) + ':</b> ' + esc(kv.tanim) + '</p>';
            }
            if (bilinen.length) m += '<p class="ko-neden">Bu kartın eşini daha önce görmüştün (−2 puan).</p>';
            geriYaz(geri, 'kotu', m);
            sallan(btn[a]); sallan(btn[c]);
            setTimeout(function () { if (st._koTok !== tok) return; kapat(a); kapat(c); acik = []; kilit = false; }, 1300);
          }
          gorulen[a] = gorulen[c] = 1;
        });
      });
    });
  }

  /* ======================================================================
     B. KAVRAM DEDEKTİFİ — ipuçlarıyla gizli kavramı bul
  ====================================================================== */
  function oyunDedektif(st, V) {
    var K = V.kavramOyun;
    I.giris(st, {
      ikon: '🔍', ad: 'Kavram Dedektifi',
      alt: 'Her vakada gizli bir kavram var. İpuçlarını topla ve kavramı bul!',
      adimlar: ['İlk ipucunu oku ve şüpheliler arasından kavramı tahmin et.', 'Emin değilsen yeni ipucu aç; ama her ipucu bir puan götürür.',
        'Yanlış tahminde o şüpheli elenir, neden yanlış olduğunu okursun ve yeni bir ipucu gelir.', 'Az ipucuyla çözdüğün her vaka daha çok puan kazandırır (en çok 3).'],
      sevAcik: { kolay: '6 vaka · 3 şüpheli', orta: '8 vaka · 4 şüpheli', zor: '10 vaka · benzer şüpheliler' }
    }, function (sev) {
      var n = ADET[sev], vakalar = kar(K.liste).slice(0, n), i = 0, d = I.Durum(V); d.max = 3 * n;
      st._koTok = {};
      function vaka() {
        var c = vakalar[i], acilan = 0, yanlis = 0, bitti = false;
        var sec = kar([c].concat(celdir(K.liste, c, sev === 'kolay' ? 2 : 3, sev)));
        st.innerHTML = ustCiz({ ikon: '🔍', ad: 'Kavram Dedektifi', sev: sev, puan: d.puan, ilerleme: 'Vaka ' + (i + 1) + ' / ' + n }, i, n) +
          '<div class="ko-dd-dosya"><p class="ko-dd-baslik">🗂️ Vaka dosyası #' + (i + 1) +
          (sev !== 'zor' ? ' <span>' + K.kategoriler[c.kat].ikon + ' ' + esc(katAd(K, c)) + '</span>' : '') + '</p>' +
          '<ol class="ko-dd-ipuclari"></ol><button type="button" class="ko-btn ko-dd-yeni">🔎 Yeni ipucu aç (−1 puan)</button></div>' +
          '<p class="ko-soru-metin">Gizli kavram hangisi?</p><div class="ko-secenekler" role="group" aria-label="Şüpheli kavramlar">' +
          sec.map(function (x) { return '<button type="button" class="ko-secenek" data-k="' + x.k + '">' + esc(x.ad) + '</button>'; }).join('') +
          '</div><div class="ko-geri" aria-live="polite"></div>';
        var ol = $(st, '.ko-dd-ipuclari'), yeni = $(st, '.ko-dd-yeni'), geri = $(st, '.ko-geri');
        function ipucuAc() {
          if (acilan >= c.ipucu.length) return;
          var li = document.createElement('li'); li.className = 'yeni'; li.textContent = c.ipucu[acilan]; ol.appendChild(li);
          acilan++; yeni.disabled = acilan >= c.ipucu.length;
        }
        function kilitle(dogruyuGoster) {
          ezEach.call(st.querySelectorAll('.ko-secenek'), function (b) { b.disabled = true; if (dogruyuGoster && b.getAttribute('data-k') === c.k) b.classList.add('dogru'); });
          yeni.disabled = true;
        }
        function sonraki() {
          devamDugme(geri, i + 1 < n ? 'Sonraki vaka →' : 'Sonucu gör ✓', function () {
            i++;
            if (i < n) { vaka(); I.gorunur(st); }
            else I.rapor(st, d, { ikon: '🔍', ad: 'Kavram Dedektifi', yeniden: function () { oyunDedektif(st, V); } });
          });
        }
        ipucuAc();
        yeni.addEventListener('click', function () { if (!bitti) ipucuAc(); });
        ezEach.call(st.querySelectorAll('.ko-secenek'), function (b) {
          b.addEventListener('click', function () {
            if (bitti || b.disabled) return;
            var x = bul(K.liste, 'k', b.getAttribute('data-k'));
            if (x.k === c.k) {
              bitti = true;
              var p = Math.max(0, 4 - acilan - yanlis); d.puan += p; I.puanYaz(st, d);
              I.isle(d, c.k, yanlis === 0, c.tanim);
              b.classList.add('dogru'); kilitle(false); I.ses('dogru'); basari(b);
              geriYaz(geri, 'iyi', '<p><b>✓ Vakayı çözdün! (+' + p + ')</b> ' + acilan + ' ipucuyla buldun.</p>' + aciklama(c));
              sonraki();
            } else {
              yanlis++; b.classList.add('yanlis'); b.disabled = true; I.ses('yanlis'); sallan(b);
              var m = '<p><b>✗ Gizli kavram “' + esc(x.ad) + '” değil.</b></p><p class="ko-neden">💡 “' + esc(x.ad) + '”: ' + esc(x.tanim) + '</p>';
              var kalan = st.querySelectorAll('.ko-secenek:not(:disabled)').length;
              if (yanlis >= 2 || kalan <= 1) {
                bitti = true; I.isle(d, c.k, false, c.tanim);
                while (acilan < c.ipucu.length) ipucuAc();
                kilitle(true);
                geriYaz(geri, 'kotu', m + '<p><b>Vakanın cevabı: ' + esc(c.ad) + '</b></p>' + aciklama(c));
                sonraki();
              } else {
                if (acilan < c.ipucu.length) { ipucuAc(); m += '<p class="ko-neden">🔎 Sana yeni bir ipucu verildi; tekrar dene.</p>'; }
                else m += '<p class="ko-neden">Bir tahmin hakkın daha var.</p>';
                geriYaz(geri, 'kotu', m);
              }
            }
          });
        });
      }
      vaka();
    });
  }

  /* ======================================================================
     C. KAVRAMI BUL — açıklamadan (zor: günlük hayat durumundan) kavramı seç
  ====================================================================== */
  function oyunKavramBul(st, V) {
    var K = V.kavramOyun;
    I.giris(st, {
      ikon: '🎯', ad: 'Kavramı Bul',
      alt: 'Açıklamayı ya da günlük hayattan bir durumu oku; hangi kavramı anlattığını bul.',
      adimlar: ['Ekrandaki açıklamayı dikkatle oku.', 'Seçeneklerden doğru kavramı seç; her doğru 10 puan.',
        'Her cevaptan sonra kavramın açıklamasını ve günlük hayattan bir örneğini gör.', 'Yanlış seçersen seçtiğin kavramın ne anlama geldiğini de öğrenirsin.'],
      sevAcik: { kolay: '6 soru · 3 seçenek', orta: '8 soru · 4 seçenek', zor: '10 soru · günlük hayat durumları' }
    }, function (sev) {
      var n = ADET[sev], liste = kar(K.liste).slice(0, n), i = 0, d = I.Durum(V); d.max = 10 * n;
      st._koTok = {};
      function soru() {
        var c = liste[i], durum = sev === 'zor' && i % 2 === 1;
        var q = {
          s: durum ? '🌍 “' + c.ornek + '” — Bu durum hangi kavramla ilgilidir?' : '📝 “' + c.tanim + '” — Bu açıklama hangi kavrama aittir?',
          o: [c.ad].concat(celdir(K.liste, c, sev === 'kolay' ? 2 : 3, sev).map(function (x) { return x.ad; })),
          k: c.k, a: c.tanim + ' 🌍 Günlük hayatta: ' + c.ornek
        };
        st.innerHTML = ustCiz({ ikon: '🎯', ad: 'Kavramı Bul', sev: sev, puan: d.puan, ilerleme: 'Soru ' + (i + 1) + ' / ' + n }, i, n);
        var w = I.soruCiz(st, q, sev, {
          cevap: function (ok, geri) {
            I.isle(d, c.k, ok, c.tanim);
            if (ok) { d.puan += 10; I.puanYaz(st, d); basari(w.querySelector('.ko-secenek.dogru')); return; }
            var y = w.querySelector('.ko-secenek.yanlis'), x = y && bul(K.liste, 'ad', y.textContent);
            sallan(y);
            if (x) geri.insertAdjacentHTML('beforeend', '<p class="ko-neden">🔍 Senin seçtiğin “' + esc(x.ad) + '” ise: ' + esc(x.tanim) + '</p>');
          },
          devamMetin: i + 1 < n ? 'Sonraki soru →' : 'Sonucu gör ✓',
          devam: function () {
            i++;
            if (i < n) { soru(); I.gorunur(st); }
            else I.rapor(st, d, { ikon: '🎯', ad: 'Kavramı Bul', yeniden: function () { oyunKavramBul(st, V); } });
          }
        });
      }
      soru();
    });
  }

  /* ======================================================================
     D. KAVRAMLARI GRUPLA — kavramları kategorilere sürükle
  ====================================================================== */
  function oyunGrupla(st, V) {
    var K = V.kavramOyun;
    I.giris(st, {
      ikon: '🗂️', ad: 'Kavramları Grupla',
      alt: 'Kavramları ait oldukları gruplara yerleştir; hangi kavramın neyle ilgili olduğunu ayırt et.',
      adimlar: ['Bir kavram kartını tut ve doğru grubun kutusuna sürükle.', 'Dokunmatik ekranda ya da klavyede: karta dokun, sonra grubun kutusuna dokun.',
        'Yanlış yerleştirirsen kart geri döner ve sana ipucu verilir.', 'İlk denemede doğru: 2 puan, ipucundan sonra doğru: 1 puan.'],
      sevAcik: { kolay: '2 grup · 8 kavram', orta: '3 grup · 12 kavram', zor: '4 grup · 20 kavram' }
    }, function (sev) {
      var gs = Math.min({ kolay: 2, orta: 3, zor: 4 }[sev], K.kategoriler.length), her = sev === 'zor' ? 5 : 4;
      var katlar = kar(K.kategoriler.map(function (_, j) { return j; })).slice(0, gs).sort();
      var ogeler = [];
      katlar.forEach(function (j) { ogeler = ogeler.concat(kar(K.liste.filter(function (c) { return c.kat === j; })).slice(0, her)); });
      ogeler = kar(ogeler);
      var N = ogeler.length, kalan = N, hata = {}, secili = null, d = I.Durum(V); d.max = 2 * N;
      var tok = st._koTok = {};
      st.innerHTML = ustCiz({ ikon: '🗂️', ad: 'Kavramları Grupla', sev: sev, puan: 0, ilerleme: '0 / ' + N }, 0, N) +
        '<p class="ko-not">✋ Kartı sürükleyip doğru gruba bırak · 👆 ya da karta dokun, sonra gruba dokun.</p>' +
        '<div class="ko-gr-havuz">' + ogeler.map(function (c) {
          return '<button type="button" class="ko-gr-cip" data-k="' + c.k + '" aria-pressed="false">' + esc(c.ad) + '</button>';
        }).join('') + '</div><div class="ko-gr-kovalar">' + katlar.map(function (j) {
          var t = K.kategoriler[j];
          return '<div class="ko-gr-kova" data-j="' + j + '" role="button" tabindex="0" style="--kat:' + t.renk + '" aria-label="' + esc(t.ad) + ' grubu">' +
            '<div class="ko-gr-kova-bas"><span aria-hidden="true">' + t.ikon + '</span> ' + esc(t.ad) + '</div><div class="ko-gr-ic"></div></div>';
        }).join('') + '</div><div class="ko-geri" aria-live="polite"></div>';
      var geri = $(st, '.ko-geri');
      function sec(b) {
        if (secili) { secili.classList.remove('secili'); secili.setAttribute('aria-pressed', 'false'); }
        secili = secili === b ? null : b;
        if (secili) { b.classList.add('secili'); b.setAttribute('aria-pressed', 'true'); }
      }
      function yerlestir(b, kova) {
        if (!b.isConnected || !b.parentNode.classList.contains('ko-gr-havuz')) return;
        var c = bul(K.liste, 'k', b.getAttribute('data-k')), j = +kova.getAttribute('data-j'), t = K.kategoriler[c.kat];
        if (secili === b) sec(b);
        if (c.kat === j) {
          var p = !hata[c.k] ? 2 : hata[c.k] === 1 ? 1 : 0;
          d.puan += p; I.puanYaz(st, d); I.isle(d, c.k, !hata[c.k], 'Grubu: ' + t.ad);
          var e = document.createElement('span'); e.className = 'ko-gr-yerlesti'; e.textContent = c.ad; $(kova, '.ko-gr-ic').appendChild(e);
          b.remove(); kalan--;
          ilerlet(st, N - kalan, N, (N - kalan) + ' / ' + N);
          I.ses('dogru'); basari(e);
          geriYaz(geri, 'iyi', '<p><b>✓ “' + esc(c.ad) + '” → ' + esc(t.ad) + '</b>' + (p ? ' (+' + p + ')' : '') + '</p><p class="ko-neden">' + esc(c.tanim) + '</p>');
          if (!kalan) setTimeout(function () {
            if (st._koTok === tok) I.rapor(st, d, { ikon: '🗂️', ad: 'Kavramları Grupla', yeniden: function () { oyunGrupla(st, V); } });
          }, 1100);
        } else {
          hata[c.k] = (hata[c.k] || 0) + 1; I.isle(d, c.k, false, 'Grubu: ' + t.ad); I.ses('yanlis');
          sallan(b); sallan(kova);
          geriYaz(geri, 'kotu', '<p><b>✗ “' + esc(c.ad) + '”, “' + esc(K.kategoriler[j].ad) + '” grubuna ait değil.</b></p>' +
            (hata[c.k] === 1 ? '<p class="ko-neden">💡 İpucu: ' + esc(c.tanim) + '</p>'
              : '<p class="ko-neden">💡 İpucu: Bu kavram “' + esc(t.ad) + '” grubuna girer.</p>'));
        }
      }
      ezEach.call(st.querySelectorAll('.ko-gr-cip'), function (b) {
        surukle(b, st, { hedefSec: '.ko-gr-kova', birak: function (h) { yerlestir(b, h); }, tikla: function () { sec(b); } });
      });
      ezEach.call(st.querySelectorAll('.ko-gr-kova'), function (kova) {
        function sec2() {
          if (!secili) { geriYaz(geri, '', '<p>Önce yukarıdan bir kavram kartı seç.</p>'); return; }
          yerlestir(secili, kova);
        }
        kova.addEventListener('click', sec2);
        kova.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sec2(); } });
      });
    });
  }

  /* ======================================================================
     E. EKSİK KAVRAMI TAMAMLA — cümledeki boşluğa doğru kavramı yerleştir
  ====================================================================== */
  function oyunTamamla(st, V) {
    var K = V.kavramOyun;
    I.giris(st, {
      ikon: '✏️', ad: 'Eksik Kavramı Tamamla',
      alt: 'Cümlelerdeki boşluğa uygun kavramı yerleştir.',
      adimlar: ['Cümleyi oku; boşluğa hangi kavramın geleceğini düşün.', 'Kavram kartını boşluğa sürükle ya da karta dokun.',
        'İlk denemede doğru: 10 puan, ikinci denemede doğru: 5 puan.', 'Yanlışta seçtiğin kavramın anlamı ve bir ipucu gösterilir.'],
      sevAcik: { kolay: '6 cümle · 3 kart', orta: '8 cümle · 4 kart', zor: '10 cümle · benzer kavramlar' }
    }, function (sev) {
      var n = ADET[sev], liste = kar(K.liste).slice(0, n), i = 0, d = I.Durum(V); d.max = 10 * n;
      var tok = st._koTok = {};
      function cumle() {
        var c = liste[i], deneme = 0, bitti = false;
        var kartlar = kar([c].concat(celdir(K.liste, c, sev === 'kolay' ? 2 : 3, sev)));
        var parca = c.cumle.split('___');
        st.innerHTML = ustCiz({ ikon: '✏️', ad: 'Eksik Kavramı Tamamla', sev: sev, puan: d.puan, ilerleme: 'Cümle ' + (i + 1) + ' / ' + n }, i, n) +
          '<div class="ko-ek-cumle"><p>' + esc(parca[0]) + '<span class="ko-ek-bosluk" aria-label="Boşluk">?</span>' + esc(parca[1] || '') + '</p></div>' +
          '<p class="ko-not">Boşluğa gelecek kavramı seç ya da sürükle:</p><div class="ko-ek-kartlar">' + kartlar.map(function (x) {
            return '<button type="button" class="ko-gr-cip ko-ek-cip" data-k="' + x.k + '">' + esc(x.ad) + '</button>';
          }).join('') + '</div><div class="ko-geri" aria-live="polite"></div>';
        var bosluk = $(st, '.ko-ek-bosluk'), geri = $(st, '.ko-geri');
        function kilit() { ezEach.call(st.querySelectorAll('.ko-ek-cip'), function (b) { b.disabled = true; }); }
        function sonraki() {
          devamDugme(geri, i + 1 < n ? 'Sonraki cümle →' : 'Sonucu gör ✓', function () {
            i++;
            if (i < n) { cumle(); I.gorunur(st); }
            else I.rapor(st, d, { ikon: '✏️', ad: 'Eksik Kavramı Tamamla', yeniden: function () { oyunTamamla(st, V); } });
          });
        }
        function koy(b) {
          if (bitti || b.disabled) return;
          var x = bul(K.liste, 'k', b.getAttribute('data-k')); deneme++;
          bosluk.textContent = x.ad;
          if (x.k === c.k) {
            bitti = true;
            var p = deneme === 1 ? 10 : 5; d.puan += p; I.puanYaz(st, d); I.isle(d, c.k, deneme === 1, c.tanim);
            bosluk.className = 'ko-ek-bosluk dogru'; b.classList.add('dogru'); kilit(); I.ses('dogru'); basari(bosluk);
            geriYaz(geri, 'iyi', '<p><b>✓ Doğru! (+' + p + ')</b></p>' + aciklama(c));
            sonraki();
          } else {
            I.isle(d, c.k, false, c.tanim); I.ses('yanlis');
            b.disabled = true; b.classList.add('yanlis');
            bosluk.className = 'ko-ek-bosluk yanlis'; sallan(bosluk);
            var m = '<p><b>✗ “' + esc(x.ad) + '” bu cümleye uymuyor.</b></p><p class="ko-neden">🔍 “' + esc(x.ad) + '”: ' + esc(x.tanim) + '</p>';
            if (deneme >= 2) {
              bitti = true; kilit();
              bosluk.textContent = c.ad; bosluk.className = 'ko-ek-bosluk cevap';
              geriYaz(geri, 'kotu', m + '<p><b>Doğru kavram: ' + esc(c.ad) + '</b></p>' + aciklama(c));
              sonraki();
            } else {
              geriYaz(geri, 'kotu', m + '<p class="ko-neden">💡 İpucu: ' + esc(c.ipucu[2]) + ' Bir hakkın daha var!</p>');
              setTimeout(function () { if (!bitti && st._koTok === tok && bosluk.isConnected) { bosluk.className = 'ko-ek-bosluk'; bosluk.textContent = '?'; } }, 1000);
            }
          }
        }
        ezEach.call(st.querySelectorAll('.ko-ek-cip'), function (b) {
          surukle(b, st, { hedefSec: '.ko-ek-bosluk', birak: function () { koy(b); }, tikla: function () { koy(b); } });
        });
      }
      cumle();
    });
  }

  /* ======================================================================
     F. KAVRAM ÇARKI — çarkı çevir, gelen kavramla ilgili görevi yap
  ====================================================================== */
  function oyunCark(st, V) {
    var K = V.kavramOyun;
    I.giris(st, {
      ikon: '🎡', ad: 'Kavram Çarkı',
      alt: 'Çarkı çevir; çark hangi kavramda durursa onunla ilgili görevi tamamla.',
      adimlar: ['“Çarkı çevir” düğmesine bas.', 'Gelen kavramla ilgili bir görev çıkar: açıklamasını bul, günlük hayattan örneğini seç, grubunu söyle ya da açıklamanın doğru olup olmadığına karar ver.',
        'Doğru cevap 10 puan kazandırır; her cevabın ardından kısa bir açıklama okursun.', 'Çıkan kavram çarkta işaretlenir, bir daha gelmez.'],
      sevAcik: { kolay: '5 tur · 3 seçenek', orta: '6 tur · 4 seçenek', zor: '8 tur · benzer seçenekler' }
    }, function (sev) {
      var L = K.liste, tur = { kolay: 5, orta: 6, zor: 8 }[sev], dilim = kar(L).slice(0, 8), N = dilim.length;
      tur = Math.min(tur, N);
      var kullan = {}, i = 0, aci = 0, d = I.Durum(V); d.max = 10 * tur;
      var tok = st._koTok = {}, dil = 360 / N;
      function nokta(a, r) { var rad = a * Math.PI / 180; return (110 + r * Math.sin(rad)).toFixed(2) + ' ' + (110 - r * Math.cos(rad)).toFixed(2); }
      function kisa(s) { s = s.replace(/\s*\(.*?\)/, ''); return s.length > 21 ? s.slice(0, 20) + '…' : s; }
      var svg = '<svg viewBox="0 0 220 220" role="img" aria-label="Kavram çarkı: ' + esc(dilim.map(function (c) { return c.ad; }).join(', ')) + '">' +
        dilim.map(function (c, j) {
          var a0 = j * dil, a1 = (j + 1) * dil, orta = a0 + dil / 2, ad = kisa(c.ad);
          return '<g class="ko-cark-dilim" data-i="' + j + '"><path d="M110 110 L' + nokta(a0, 104) + ' A104 104 0 0 1 ' + nokta(a1, 104) + ' Z" fill="' + katRenk(K, c) +
            '" fill-opacity="' + (j % 2 ? 0.82 : 1) + '" stroke="#fff" stroke-width="2"/>' +
            '<text transform="rotate(' + (orta - 90).toFixed(1) + ' 110 110)" x="171" y="110" text-anchor="middle" dominant-baseline="middle" font-size="' + (ad.length > 14 ? 6.8 : 9) + '">' + esc(ad) + '</text></g>';
        }).join('') +
        '<circle cx="110" cy="110" r="104" fill="none" stroke="#fff" stroke-width="4"/><circle cx="110" cy="110" r="15" fill="#fff" stroke="#334155" stroke-width="3"/></svg>';
      st.innerHTML = ustCiz({ ikon: '🎡', ad: 'Kavram Çarkı', sev: sev, puan: 0, ilerleme: 'Tur 0 / ' + tur }, 0, tur) +
        '<div class="ko-cark-alan"><div class="ko-cark-cerceve"><div class="ko-cark-ok" aria-hidden="true"></div><div class="ko-cark-teker">' + svg + '</div></div>' +
        '<button type="button" class="ko-btn ko-cark-cevir">🎡 Çarkı çevir</button></div><div class="ko-cark-gorev" aria-live="polite"></div>';
      var teker = $(st, '.ko-cark-teker'), btn = $(st, '.ko-cark-cevir'), gorevKap = $(st, '.ko-cark-gorev');
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        btn.disabled = true; gorevKap.innerHTML = '';
        var bos = []; for (var j = 0; j < N; j++) if (!kullan[j]) bos.push(j);
        var h = bos[Math.floor(Math.random() * bos.length)], orta = (h + 0.5) * dil;
        aci = aci + 360 * 4 + ((((360 - orta - (aci % 360)) % 360) + 360) % 360);
        teker.style.transform = 'rotate(' + aci + 'deg)';
        setTimeout(function () { if (st._koTok === tok && teker.isConnected) gorev(h); }, azHareket() ? 60 : 3300);
      });
      function gorev(h) {
        var c = dilim[h], t = ['tanim', 'ornek', 'grup', 'dy'][Math.floor(Math.random() * 4)], q;
        kullan[h] = 1;
        var g = st.querySelector('.ko-cark-dilim[data-i="' + h + '"]'); g.classList.add('secildi');
        if (t === 'tanim') q = { s: '🎯 “' + c.ad + '” kavramının açıklaması hangisi?', o: [c.tanim].concat(celdir(L, c, 3, sev).map(function (x) { return x.tanim; })) };
        else if (t === 'ornek') q = { s: '🌍 Hangisi “' + c.ad + '” kavramına günlük hayattan bir örnektir?', o: [c.ornek].concat(celdir(L, c, 3, sev).map(function (x) { return x.ornek; })) };
        else if (t === 'grup') q = { s: '🗂️ “' + c.ad + '” kavramı hangi gruba girer?', o: [katAd(K, c)].concat(kar(K.kategoriler.filter(function (x, j) { return j !== c.kat; }).map(function (x) { return x.ad; }))) };
        else {
          var dogruMu = Math.random() < 0.5, diger = celdir(L, c, 1, 'zor')[0];
          q = { s: '⚖️ “' + c.ad + '”: ' + (dogruMu ? c.tanim : diger.tanim) + ' — Bu açıklama doğru mu?', o: dogruMu ? ['Doğru', 'Yanlış'] : ['Yanlış', 'Doğru'],
            a: dogruMu ? c.tanim : 'Bu açıklama “' + diger.ad + '” kavramına aittir. “' + c.ad + '” ise: ' + c.tanim };
        }
        q.k = c.k; q.a = q.a || (c.tanim + ' 🌍 Günlük hayatta: ' + c.ornek);
        gorevKap.innerHTML = '<p class="ko-cark-gelen" style="--kat:' + katRenk(K, c) + '">Çarkta çıkan kavram: <b>' + esc(c.ad) + '</b></p>';
        var w = I.soruCiz(gorevKap, q, sev, {
          cevap: function (ok, geri) {
            I.isle(d, c.k, ok, c.tanim);
            g.classList.add(ok ? 'iyi' : 'kotu');
            if (ok) { d.puan += 10; I.puanYaz(st, d); basari(w.querySelector('.ko-secenek.dogru')); return; }
            var y = w.querySelector('.ko-secenek.yanlis'); sallan(y);
            var x = y && (t === 'tanim' || t === 'ornek') ? bul(L, t, y.textContent) : null;
            if (x) geri.insertAdjacentHTML('beforeend', '<p class="ko-neden">🔍 Senin seçtiğin ' + (t === 'tanim' ? 'açıklama' : 'örnek') + ' “' + esc(x.ad) + '” kavramına aittir.</p>');
          },
          devamMetin: i + 1 < tur ? '🎡 Sıradaki tur →' : 'Sonucu gör ✓',
          devam: function () {
            i++; ilerlet(st, i, tur, 'Tur ' + i + ' / ' + tur);
            if (i < tur) { gorevKap.innerHTML = ''; btn.disabled = false; btn.focus({ preventScroll: true }); I.gorunur(st); }
            else I.rapor(st, d, { ikon: '🎡', ad: 'Kavram Çarkı', yeniden: function () { oyunCark(st, V); } });
          }
        });
        I.gorunur(gorevKap);
      }
    });
  }

  /* ---------- kayıt: kesif-oyunlari.js paneline eklenir ---------- */
  var O = KO.oyunlar;
  O.hafizaesle = { ad: 'Hafıza Kartları', ikon: '🃏', kisa: 'Kapalı kartları aç; kavramı açıklamasıyla eşleştir.', renk: '#0891b2', fn: oyunHafiza, veri: 'kavramOyun' };
  O.dedektif = { ad: 'Kavram Dedektifi', ikon: '🔍', kisa: 'İpuçlarını topla, gizli kavramı bul.', renk: '#4f46e5', fn: oyunDedektif, veri: 'kavramOyun' };
  O.kavrambul = { ad: 'Kavramı Bul', ikon: '🎯', kisa: 'Açıklamayı oku, doğru kavramı seç.', renk: '#c026d3', fn: oyunKavramBul, veri: 'kavramOyun' };
  O.grupla = { ad: 'Kavramları Grupla', ikon: '🗂️', kisa: 'Kavramları gruplarına sürükle.', renk: '#0d9488', fn: oyunGrupla, veri: 'kavramOyun' };
  O.tamamla = { ad: 'Eksik Kavramı Tamamla', ikon: '✏️', kisa: 'Cümledeki boşluğa doğru kavramı yerleştir.', renk: '#ea580c', fn: oyunTamamla, veri: 'kavramOyun' };
  O.cark = { ad: 'Kavram Çarkı', ikon: '🎡', kisa: 'Çarkı çevir, gelen kavramla ilgili görevi yap.', renk: '#db2777', fn: oyunCark, veri: 'kavramOyun' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', KO.kur); else KO.kur();
})();
