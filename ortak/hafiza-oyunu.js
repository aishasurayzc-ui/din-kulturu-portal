/* ======================================================================
   HAFIZA KARTLARI OYUNU — 12 kart / 6 eşleşme (2026-12-04, yeni dosya)
   Bağımsız modül: başka hiçbir oyun motoruna bağlı değildir.

   Kullanım:  <div data-hafiza-oyun="NK_VERI"></div>
              HafizaOyunu.kur(el)   (sayfa yüklenince otomatik de kurar)
   Veri: window[<ad>].kavramOyun.liste → {k, ad, tanim, kat} — her sınıfın
   kendi ko-kavram.js dosyası (5: NK_VERI, 6: RO_VERI, 7: HK7_VERI).
   Her oyunda ünitenin kavramlarından 6 tanesi seçilir; 6 kavram kartı +
   6 açıklama kartı karıştırılıp kapalı dizilir.
====================================================================== */
(function () {
  'use strict';
  if (window.HafizaOyunu) return;

  var CIFT_VARSAYILAN = 6; /* 12 kart; data-cift="20" ile 40 kart */
  var KAPANMA_MS = 1000; /* yanlış eşleşmede kartlar 1 sn sonra kapanır */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function kar(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sureYaz(sn) { return ('0' + Math.floor(sn / 60)).slice(-2) + ':' + ('0' + (sn % 60)).slice(-2); }
  function ses(tur) {
    try {
      if (typeof window.sesCal === 'function') { window.sesCal(tur); return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ses.bag = ses.bag || new AC();
      var b = ses.bag, o = b.createOscillator(), g = b.createGain(), n = b.currentTime;
      var f = { dogru: [660, 990], yanlis: [240, 160], kazanan: [523, 1046] }[tur] || [440, 440];
      o.connect(g); g.connect(b.destination);
      o.frequency.setValueAtTime(f[0], n); o.frequency.linearRampToValueAtTime(f[1], n + 0.15);
      g.gain.setValueAtTime(0.05, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.3);
      o.start(n); o.stop(n + 0.32);
    } catch (e) { /* ses yoksa sessiz devam */ }
  }

  function kur(el) {
    if (!el || el.getAttribute('data-hzo-hazir')) return;
    var V = window[el.getAttribute('data-hafiza-oyun')];
    var K = V && V.kavramOyun;
    if (!K || !K.liste) return;
    var CIFT = Math.min(parseInt(el.getAttribute('data-cift'), 10) || CIFT_VARSAYILAN, K.liste.length);
    if (CIFT < 2) return;
    el.setAttribute('data-hzo-hazir', '1');
    el.classList.add('hzo');
    var oyunNo = 0;

    function baslat() {
      oyunNo++;
      var buOyun = oyunNo;
      if (el._hzoSayac) { clearInterval(el._hzoSayac); el._hzoSayac = null; }

      var secilen = kar(K.liste).slice(0, CIFT);
      var kartlar = [];
      secilen.forEach(function (c) { kartlar.push({ c: c, tur: 'kavram' }, { c: c, tur: 'tanim' }); });
      kartlar = kar(kartlar);

      var acik = [], eslesen = 0, hamle = 0, sn = 0, kilit = false, basladi = false;

      el.innerHTML =
        '<div class="hzo-ust">' +
          '<div class="hzo-sayac"><span>✅ Eşleşen</span><b class="hzo-es">0/' + CIFT + '</b></div>' +
          '<div class="hzo-sayac"><span>👆 Hamle</span><b class="hzo-hamle">0</b></div>' +
          '<div class="hzo-sayac"><span>⏱️ Süre</span><b class="hzo-sure">00:00</b></div>' +
          '<button type="button" class="hzo-btn hzo-yeniden">↻ Yeniden başlat</button>' +
        '</div>' +
        '<div class="hzo-tahta" role="group" aria-label="Hafıza kartları">' +
        kartlar.map(function (x, i) {
          return '<button type="button" class="hzo-kart" data-i="' + i + '" aria-label="Kapalı kart ' + (i + 1) + '">' +
            '<span class="hzo-ic">' +
              '<span class="hzo-arka" aria-hidden="true"><span class="hzo-simge">🧠</span><span class="hzo-soru">?</span></span>' +
              '<span class="hzo-on hzo-on-' + x.tur + '" aria-hidden="true">' +
                (x.tur === 'kavram'
                  ? '<small>' + esc((K.kategoriler[x.c.kat] || {}).ikon || '📘') + ' Kavram</small><b>' + esc(x.c.ad) + '</b>'
                  : '<small>📝 Açıklama</small><span>' + esc(x.c.tanim) + '</span>') +
              '</span>' +
            '</span></button>';
        }).join('') +
        '</div>' +
        '<p class="hzo-durum" aria-live="polite">Bir karta tıkla: biri <b>kavram</b>, diğeri onun <b>açıklaması</b> olan iki kartı bul.</p>';

      var btn = el.querySelectorAll('.hzo-kart');
      var esEl = el.querySelector('.hzo-es'), hamleEl = el.querySelector('.hzo-hamle'), sureEl = el.querySelector('.hzo-sure');
      var durum = el.querySelector('.hzo-durum');
      el.querySelector('.hzo-yeniden').addEventListener('click', baslat);

      function etiket(x) { return x.tur === 'kavram' ? 'Kavram: ' + x.c.ad : 'Açıklama: ' + x.c.tanim; }
      function saatBaslat() {
        basladi = true;
        el._hzoSayac = setInterval(function () {
          if (buOyun !== oyunNo || !sureEl.isConnected) { clearInterval(el._hzoSayac); return; }
          sn++; sureEl.textContent = sureYaz(sn);
        }, 1000);
      }
      function kapat(i) { btn[i].classList.remove('acik', 'hzo-yanlis'); btn[i].setAttribute('aria-label', 'Kapalı kart ' + (i + 1)); }

      Array.prototype.forEach.call(btn, function (b, i) {
        b.addEventListener('click', function () {
          /* aynı kart iki kez seçilemez, eşleşmiş kart tıklanamaz, 2'den fazla kart açılamaz */
          if (kilit || b.classList.contains('acik') || b.classList.contains('eslesti')) return;
          if (!basladi) saatBaslat();
          b.classList.add('acik');
          b.setAttribute('aria-label', etiket(kartlar[i]));
          acik.push(i);
          if (acik.length < 2) return;

          kilit = true;
          hamle++; hamleEl.textContent = hamle;
          var a = acik[0], c = acik[1], A = kartlar[a], C = kartlar[c];
          if (A.c.k === C.c.k) {
            /* doğru eşleşme: kartlar açık kalır, tekrar tıklanamaz */
            [a, c].forEach(function (x) {
              btn[x].classList.add('eslesti', 'hzo-dogru');
              btn[x].setAttribute('aria-disabled', 'true');
              btn[x].setAttribute('aria-label', etiket(kartlar[x]) + ' — eşleşti');
            });
            eslesen++; esEl.textContent = eslesen + '/' + CIFT;
            durum.className = 'hzo-durum iyi';
            durum.innerHTML = '✓ <b>' + esc(A.c.ad) + '</b> — ' + esc(A.c.tanim);
            ses('dogru');
            acik = []; kilit = false;
            if (eslesen === CIFT) {
              kilit = true; clearInterval(el._hzoSayac);
              setTimeout(function () { if (buOyun === oyunNo) bitir(secilen); }, 900);
            }
          } else {
            /* yanlış eşleşme: sallanır, 1 saniye sonra kapanır */
            btn[a].classList.add('hzo-yanlis'); btn[c].classList.add('hzo-yanlis');
            durum.className = 'hzo-durum kotu';
            durum.innerHTML = A.tur === C.tur
              ? '✗ İki ' + (A.tur === 'kavram' ? 'kavram' : 'açıklama') + ' kartı açtın. Bir kavram ve onun açıklamasını bulmalısın.'
              : '✗ Eşleşmedi. Kartların yerini aklında tut!';
            ses('yanlis');
            setTimeout(function () {
              if (buOyun !== oyunNo) return;
              kapat(a); kapat(c); acik = []; kilit = false;
            }, KAPANMA_MS);
          }
        });
      });

      function bitir(liste) {
        var yorum = hamle === CIFT ? 'Kusursuz! Hiç yanlış kart açmadan bitirdin. 🌟'
          : hamle <= Math.round(CIFT * 1.6) ? 'Çok iyi! Hafızan ve kavram bilgin güçlü. 👏'
          : 'Tebrikler, bütün eşleşmeleri buldun! Bir kez daha oynayıp hamle sayını düşürmeyi dene. 💪';
        el.innerHTML =
          '<div class="hzo-basari" role="status">' +
            '<div class="hzo-kupa" aria-hidden="true">🏆</div>' +
            '<h3>Tebrikler!</h3>' +
            '<p class="hzo-basari-alt">Bütün kavramları açıklamalarıyla eşleştirdin.</p>' +
            '<div class="hzo-ozet">' +
              '<div><b>' + eslesen + '/' + CIFT + '</b><span>Tamamlanan eşleşme</span></div>' +
              '<div><b>' + hamle + '</b><span>Toplam hamle</span></div>' +
              '<div><b>' + sureYaz(sn) + '</b><span>Süre</span></div>' +
            '</div>' +
            '<p class="hzo-yorum">' + yorum + '</p>' +
            '<div class="hzo-ogrendin"><h4>📚 Bu oyunda eşleştirdiğin kavramlar</h4><ul>' +
              liste.map(function (c) { return '<li><b>' + esc(c.ad) + ':</b> ' + esc(c.tanim) + '</li>'; }).join('') +
            '</ul></div>' +
            '<button type="button" class="hzo-btn hzo-btn-buyuk hzo-yeniden">↻ Yeniden oyna</button>' +
          '</div>';
        el.querySelector('.hzo-yeniden').addEventListener('click', baslat);
        ses('kazanan');
      }
    }
    baslat();
  }

  function hepsiniKur(kok) { Array.prototype.forEach.call((kok || document).querySelectorAll('[data-hafiza-oyun]'), kur); }
  window.HafizaOyunu = { kur: kur, hepsiniKur: hepsiniKur };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { hepsiniKur(); });
  else hepsiniKur();
})();
