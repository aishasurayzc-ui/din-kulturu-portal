/* ======================================================================
   KEŞİF OYUNLARI — konu başlıklarının altındaki etkinlikler (2026-12-04)
   Yeni, bağımsız dosya: mevcut ortak motorlara (oyun-merkezi.js vb.) dokunmaz.

   Kullanım (konu sayfasında, bir konunun altında):
     <div class="kutu-panel ko-panel" data-ko-veri="NK_VERI"
          data-ko="hikaye,dy" data-ko-baslik="Konu 1 Etkinlikleri"
          data-ko-set="vakitler"></div>
   data-ko-veri : içerik nesnesinin global adı (ör. NK_VERI, RO_VERI)
   data-ko      : oyunlar (hikaye, riskli, sira, yapboz, gizli, kosarak, dy, hazine, istasyon)
   data-ko-set  : (isteğe bağlı) Kart Sırası için set kimlikleri, virgülle

   Soru biçimi: {s, o:[doğru, ...çeldiriciler], k:kavram, a:açıklama}
   Doğru cevap verilerde her zaman o[0]'dır; ekranda karıştırılır.
====================================================================== */
(function () {
  'use strict';
  if (window.KesifOyunlari) return;

  var SEV = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };

  /* ---------- yardımcılar ---------- */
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
  function norm(s) {
    return String(s == null ? '' : s).toLocaleLowerCase('tr')
      .replace(/[âà]/g, 'a').replace(/[îı]/g, 'i').replace(/û/g, 'u').replace(/ş/g, 's')
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function $(kok, sec) { return kok.querySelector(sec); }
  function kavAd(V, k) {
    if (V.kavram && V.kavram[k]) return V.kavram[k];
    var L = V.kavramOyun && V.kavramOyun.liste, i;
    if (L) for (i = 0; i < L.length; i++) if (L[i].k === k) return L[i].ad;
    return k;
  }
  function gorunur(el) {
    try {
      var r = el.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.55) {
        var kaydir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        el.scrollIntoView({ behavior: kaydir, block: 'start' });
      }
    } catch (e) { /* yoksay */ }
  }

  /* ---------- ses (sayfada sesCal varsa onu kullanır) ---------- */
  var sesBag = null;
  function ses(tur) {
    try {
      if (typeof window.sesCal === 'function') { window.sesCal(tur); return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      sesBag = sesBag || new AC();
      var o = sesBag.createOscillator(), g = sesBag.createGain();
      o.connect(g); g.connect(sesBag.destination);
      var f = { dogru: [660, 990], yanlis: [220, 150], kazanan: [523, 1046] }[tur] || [440, 440];
      var n = sesBag.currentTime;
      o.frequency.setValueAtTime(f[0], n); o.frequency.linearRampToValueAtTime(f[1], n + 0.15);
      g.gain.setValueAtTime(0.05, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.3);
      o.start(n); o.stop(n + 0.32);
    } catch (e) { /* ses yoksa sessiz devam */ }
  }

  /* ---------- durum ve puan ---------- */
  function Durum(V) { return { V: V, puan: 0, max: 0, yanlis: {}, dogru: {}, tamam: false }; }
  function isle(d, k, ok, aciklama) {
    if (!k) return;
    if (ok) d.dogru[k] = 1;
    else if (!(k in d.yanlis)) d.yanlis[k] = aciklama || '';
  }

  /* ---------- görseller ---------- */
  var CIZIM = (function () {
    var c = 'fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
    var yer = '<line x1="8" y1="74" x2="92" y2="74" stroke="#94a3b8" stroke-width="3"/>';
    var bas = '<svg viewBox="0 0 100 80" role="img" aria-hidden="true">';
    return {
      kiyam: bas + yer + '<circle cx="50" cy="13" r="7" fill="#334155"/><g ' + c + '><path d="M50 21 V46"/><path d="M50 29 L43 37 L57 37"/><path d="M50 46 L45 72"/><path d="M50 46 L55 72"/></g></svg>',
      ruku: bas + yer + '<circle cx="24" cy="40" r="7" fill="#334155"/><g ' + c + '><path d="M62 42 H32"/><path d="M38 42 L56 58"/><path d="M62 42 L60 72"/><path d="M62 42 L66 72"/></g></svg>',
      secde: bas + yer + '<circle cx="27" cy="66" r="6" fill="#334155"/><g ' + c + '><path d="M70 72 H56"/><path d="M56 72 L62 52"/><path d="M62 52 L36 64"/><path d="M42 62 L36 72"/></g></svg>',
      kade: bas + yer + '<circle cx="42" cy="22" r="7" fill="#334155"/><g ' + c + '><path d="M42 30 V58"/><path d="M42 58 L64 62 L46 72"/><path d="M42 38 L60 58"/></g></svg>',
      ezan: bas + yer + '<g fill="#0f766e"><rect x="42" y="26" width="14" height="48" rx="2"/><path d="M40 26 L49 6 L58 26 Z"/><rect x="38" y="36" width="22" height="4" rx="2"/></g><g fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"><path d="M66 20 q6 6 0 12"/><path d="M72 15 q11 11 0 22"/><path d="M32 20 q-6 6 0 12"/><path d="M26 15 q-11 11 0 22"/></g></svg>',
      minber: bas + yer + '<path d="M20 74 V64 H32 V54 H44 V44 H56 V34 H68 V74 Z" fill="#b45309"/><path d="M62 34 V18 L68 10 L74 18 V34 Z" fill="#92400e"/><rect x="66" y="34" width="6" height="40" fill="#78350f"/></svg>',
      sofra: bas + '<ellipse cx="50" cy="58" rx="40" ry="12" fill="#fde68a"/><circle cx="36" cy="54" r="8" fill="#fff" stroke="#b45309" stroke-width="2"/><circle cx="62" cy="54" r="8" fill="#fff" stroke="#b45309" stroke-width="2"/><ellipse cx="36" cy="53" rx="4" ry="2.5" fill="#78350f"/><rect x="47" y="38" width="7" height="14" rx="2" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.5"/><path d="M70 14 a10 10 0 1 0 8 16 a8 8 0 1 1 -8 -16z" fill="#f59e0b"/></svg>',
      saat: bas + '<rect width="100" height="80" rx="10" fill="#1e3a8a"/><circle cx="50" cy="40" r="24" fill="#fff"/><g stroke="#1e293b" stroke-width="4" stroke-linecap="round"><path d="M50 40 V24"/><path d="M50 40 L60 46"/></g><circle cx="82" cy="14" r="2" fill="#fde68a"/><circle cx="16" cy="20" r="1.6" fill="#fde68a"/></svg>',
      cizelge: bas + '<rect x="14" y="6" width="72" height="68" rx="6" fill="#fff" stroke="#0f766e" stroke-width="3"/><rect x="14" y="6" width="72" height="14" rx="6" fill="#0f766e"/><g stroke="#94a3b8" stroke-width="2"><path d="M20 32 H80"/><path d="M20 44 H80"/><path d="M20 56 H80"/><path d="M42 24 V68"/></g></svg>',
      hilal: bas + '<rect width="100" height="80" rx="10" fill="#0f172a"/><path d="M58 14 a24 24 0 1 0 14 40 a19 19 0 1 1 -14 -40z" fill="#fde68a"/><circle cx="24" cy="18" r="1.6" fill="#fff"/><circle cx="82" cy="60" r="1.4" fill="#fff"/></svg>'
    };
  })();
  function gorselHtml(V, it) {
    if (it.foto && V.foto && V.foto[it.foto]) {
      var f = V.foto[it.foto];
      return '<img src="' + esc(f.src) + '" alt="' + esc(f.alt) + '" title="' + esc(f.kredi) + '" loading="lazy">';
    }
    if (it.svg && CIZIM[it.svg]) return CIZIM[it.svg];
    return '<span class="ko-simge" aria-hidden="true">' + esc(it.simge || '❔') + '</span>';
  }
  function krediler(V, liste) {
    var g = {};
    liste.forEach(function (it) { if (it.foto && V.foto && V.foto[it.foto]) g[it.foto] = V.foto[it.foto].kredi; });
    var k = Object.keys(g).map(function (x) { return g[x]; });
    return k.length ? '<p class="ko-kredi">Fotoğraflar: ' + k.map(esc).join(' · ') + '</p>' : '';
  }

  /* ---------- ortak arayüz parçaları ---------- */
  function secenekler(q, sev) {
    var dig = kar(q.o.slice(1));
    return kar([q.o[0]].concat(dig.slice(0, sev === 'kolay' ? 2 : 3)));
  }
  function ust(o) {
    return '<div class="ko-ust"><span class="ko-ust-ad">' + o.ikon + ' ' + esc(o.ad) + '</span>' +
      (o.sev ? '<span class="ko-rozet">' + SEV[o.sev] + '</span>' : '') +
      (o.ilerleme ? '<span class="ko-ilerleme">' + esc(o.ilerleme) + '</span>' : '') +
      '<span class="ko-puan" aria-live="polite">⭐ ' + o.puan + '</span></div>';
  }
  function puanYaz(st, d) { var p = $(st, '.ko-puan'); if (p) p.textContent = '⭐ ' + d.puan; }

  /* Çoktan seçmeli soru. ayar: {cevap(ok), devam(), devamMetin, ust} */
  function soruCiz(kap, q, sev, ayar) {
    ayar = ayar || {};
    var w = document.createElement('div'); w.className = 'ko-soru';
    w.innerHTML = (ayar.ust || '') + '<p class="ko-soru-metin">' + esc(q.s) + '</p>' +
      '<div class="ko-secenekler" role="group" aria-label="Seçenekler"></div><div class="ko-geri" aria-live="polite"></div>';
    var grp = $(w, '.ko-secenekler'), geri = $(w, '.ko-geri'), bitti = false;
    secenekler(q, sev).forEach(function (t) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ko-secenek'; b.textContent = t;
      b.addEventListener('click', function () {
        if (bitti) return; bitti = true;
        var ok = t === q.o[0];
        var sakla = !ok && ayar.gizliDogru; /* ikinci hak varsa doğru şık gösterilmez */
        Array.prototype.forEach.call(grp.children, function (x) { x.disabled = true; if (x.textContent === q.o[0] && !sakla) x.classList.add('dogru'); });
        if (!ok) b.classList.add('yanlis');
        ses(ok ? 'dogru' : 'yanlis');
        geri.className = 'ko-geri ' + (ok ? 'iyi' : 'kotu');
        geri.innerHTML = ok ? '<p><b>✓ Doğru!</b> ' + esc(q.a || '') + '</p>'
          : '<p><b>✗ Doğru cevap: ' + esc(q.o[0]) + '</b></p><p class="ko-neden">💡 Neden? ' + esc(q.a || '') + '</p>';
        if (ayar.cevap) ayar.cevap(ok, geri);
        if (ayar.devam) {
          var dv = document.createElement('button'); dv.type = 'button'; dv.className = 'ko-btn ko-devam';
          dv.textContent = ayar.devamMetin || 'Devam →'; dv.addEventListener('click', ayar.devam);
          geri.appendChild(dv); dv.focus({ preventScroll: true });
        }
      });
      grp.appendChild(b);
    });
    kap.appendChild(w);
    return w;
  }

  /* Giriş ekranı: nasıl oynanır + seviye seçimi */
  function giris(st, o, basla) {
    st.innerHTML = '<div class="ko-giris"><div class="ko-giris-ikon" aria-hidden="true">' + o.ikon + '</div>' +
      '<h3>' + esc(o.ad) + '</h3><p class="ko-giris-alt">' + o.alt + '</p>' +
      '<ol class="ko-adimlar">' + o.adimlar.map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ol>' +
      (o.ek || '') + '<p class="ko-sev-bas">Seviyeni seç ve başla:</p><div class="ko-seviyeler">' +
      ['kolay', 'orta', 'zor'].map(function (s) {
        return '<button type="button" class="ko-btn ko-sev ko-sev-' + s + '" data-sev="' + s + '">' + SEV[s] +
          '<small>' + esc((o.sevAcik && o.sevAcik[s]) || '') + '</small></button>';
      }).join('') + '</div></div>';
    Array.prototype.forEach.call(st.querySelectorAll('.ko-sev'), function (b) {
      b.addEventListener('click', function () { basla(b.getAttribute('data-sev')); gorunur(st); });
    });
  }
  function adlariOku(st, sec, varsayilan) {
    var g = st.querySelector(sec); var v = g ? g.value : '';
    var a = v.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    return a.length ? a : varsayilan;
  }

  /* Öğrenme değerlendirmesi */
  function rapor(st, d, o) {
    var V = d.V;
    var yuzde = d.max ? Math.max(0, Math.min(100, Math.round(d.puan * 100 / d.max))) : 0;
    var yildiz = yuzde >= 85 ? 3 : yuzde >= 60 ? 2 : 1;
    var mesaj = yuzde >= 85 ? 'Harika! Bu konuyu çok iyi kavradın.' : yuzde >= 60 ? 'Güzel! Birkaç kavramı tekrar edersen tamamdır.' : 'Bu konuyu bir kez daha gözden geçirelim; aşağıdaki kavramlar sana yol gösterecek.';
    var yk = Object.keys(d.yanlis), dk = Object.keys(d.dogru).filter(function (k) { return !(k in d.yanlis); });
    st.innerHTML = '<div class="ko-rapor">' +
      '<div class="ko-rapor-bas"><span class="ko-yildiz" aria-label="' + yildiz + ' yıldız">' + '★★★'.slice(0, yildiz) + '<i>' + '★★★'.slice(yildiz) + '</i></span>' +
      '<h3>' + o.ikon + ' ' + esc(o.ad) + ' — Öğrenme Değerlendirmesi</h3><p>' + mesaj + '</p></div>' +
      '<div class="ko-rapor-puan"><b>' + d.puan + '</b> / ' + d.max + ' puan <span>%' + yuzde + '</span></div>' +
      '<div class="ko-cubuk" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + yuzde + '"><span style="width:' + yuzde + '%"></span></div>' +
      (o.ek || '') +
      (yk.length ? '<div class="ko-rapor-blok ko-tekrar"><h4>🔁 Tekrar etmen gereken kavramlar</h4><ul>' + yk.map(function (k) {
        return '<li><b>' + esc(kavAd(V, k)) + '</b>' + (d.yanlis[k] ? ' — ' + esc(d.yanlis[k]) : '') + '</li>';
      }).join('') + '</ul></div>' : '<div class="ko-rapor-blok ko-tamam"><h4>🎉 Hiç yanlışın yok!</h4></div>') +
      (dk.length ? '<div class="ko-rapor-blok"><h4>💪 İyi bildiğin kavramlar</h4><p class="ko-cipler">' + dk.map(function (k) { return '<span>' + esc(kavAd(V, k)) + '</span>'; }).join('') + '</p></div>' : '') +
      '<div class="ko-rapor-dugmeler"><button type="button" class="ko-btn ko-yeniden">↻ Yeniden oyna</button></div></div>';
    $(st, '.ko-yeniden').addEventListener('click', o.yeniden);
    if (!d.tamam) { d.tamam = true; ses('kazanan'); }
    gorunur(st);
  }

  /* ---------- sürükle-bırak + ok tuşlu sıralayıcı ---------- */
  function siralayici(ul) {
    function kilitDuzelt() {
      Array.prototype.forEach.call(ul.querySelectorAll('li[data-kilit="ilk"]'), function (li) { ul.insertBefore(li, ul.firstChild); });
      Array.prototype.forEach.call(ul.querySelectorAll('li[data-kilit="son"]'), function (li) { ul.appendChild(li); });
    }
    function numarala() {
      Array.prototype.forEach.call(ul.children, function (li, i) { li.querySelector('.ko-sira-no').textContent = i + 1; });
    }
    Array.prototype.forEach.call(ul.children, function (li) {
      if (li.hasAttribute('data-kilit')) return;
      var tut = li.querySelector('.ko-tut'), aktif = false;
      tut.addEventListener('pointerdown', function (e) {
        if (ul.classList.contains('kilitli')) return;
        e.preventDefault(); aktif = true; li.classList.add('surukleniyor');
        try { tut.setPointerCapture(e.pointerId); } catch (x) { /* yoksay */ }
      });
      tut.addEventListener('pointermove', function (e) {
        if (!aktif) return;
        var y = e.clientY;
        if (y < 60) window.scrollBy(0, -10); else if (y > window.innerHeight - 60) window.scrollBy(0, 10);
        var hedef = null;
        Array.prototype.some.call(ul.children, function (x) {
          if (x === li) return false;
          var r = x.getBoundingClientRect();
          if (y < r.top + r.height / 2) { hedef = x; return true; }
          return false;
        });
        if (hedef) { if (hedef !== li.nextSibling) ul.insertBefore(li, hedef); }
        else if (ul.lastChild !== li) ul.appendChild(li);
        kilitDuzelt(); numarala();
      });
      function birak() { if (!aktif) return; aktif = false; li.classList.remove('surukleniyor'); kilitDuzelt(); numarala(); }
      tut.addEventListener('pointerup', birak); tut.addEventListener('pointercancel', birak);
      li.querySelector('.ko-yukari').addEventListener('click', function () {
        if (ul.classList.contains('kilitli')) return;
        var p = li.previousElementSibling; if (p && !p.hasAttribute('data-kilit')) ul.insertBefore(li, p);
        numarala(); this.focus();
      });
      li.querySelector('.ko-asagi').addEventListener('click', function () {
        if (ul.classList.contains('kilitli')) return;
        var n = li.nextElementSibling; if (n && !n.hasAttribute('data-kilit')) ul.insertBefore(n, li);
        numarala(); this.focus();
      });
    });
    kilitDuzelt(); numarala();
  }
  function siraListesiHtml(kartlar, kilitler) {
    var dizi = kar(kartlar.map(function (t, i) { return { t: t, i: i }; }));
    var son = kartlar.length - 1;
    return '<ul class="ko-sira-liste">' + dizi.map(function (x) {
      var kilit = kilitler && (x.i === 0 ? 'ilk' : x.i === son ? 'son' : '');
      return '<li data-i="' + x.i + '"' + (kilit ? ' data-kilit="' + kilit + '"' : '') + '>' +
        '<span class="ko-tut" aria-hidden="true">' + (kilit ? '🔒' : '⠿') + '</span><span class="ko-sira-no"></span>' +
        '<span class="ko-sira-metin">' + esc(x.t) + '</span>' +
        (kilit ? '' : '<span class="ko-oklar"><button type="button" class="ko-yukari" aria-label="' + esc(x.t) + ' yukarı taşı">▲</button><button type="button" class="ko-asagi" aria-label="' + esc(x.t) + ' aşağı taşı">▼</button></span>') +
        '</li>';
    }).join('') + '</ul>';
  }
  function siraDogruSay(ul) {
    var n = 0;
    Array.prototype.forEach.call(ul.children, function (li, i) {
      var ok = +li.getAttribute('data-i') === i;
      li.classList.toggle('dogru', ok); li.classList.toggle('yanlis', !ok); if (ok) n++;
    });
    return n;
  }

  /* ======================================================================
     1) HİKÂYEYİ TAMAMLA
  ====================================================================== */
  function oyunHikaye(st, V) {
    var H = V.hikaye;
    giris(st, {
      ikon: '📖', ad: H.baslik, alt: 'Hikâyedeki öğrenciye yardım et: Her soruyu cevapladığında hikâye bir adım ilerler.',
      adimlar: ['Hikâyenin parçasını oku.', 'Soruyu cevapla; doğru cevapla hikâyeyi sen ilerletirsin.', 'Yanlış cevapta nedenini öğren; hikâye yine devam eder.', 'Sonunda öğrendiklerini kendi cümlelerinle açıkla.'],
      sevAcik: { kolay: '3 seçenek · 10 puan', orta: '4 seçenek · 15 puan', zor: 'Düşündüren sorular · 20 puan' }
    }, function (sev) {
      var d = Durum(V), i = 0, p = { kolay: 10, orta: 15, zor: 20 }[sev], gecmis = [];
      d.max = H.bolumler.length * p + H.anahtarlar.length * 3;
      function ciz() {
        if (i >= H.bolumler.length) return aciklama();
        var b = H.bolumler[i], q = b[sev];
        st.innerHTML = ust({ ikon: '📖', ad: H.baslik, sev: sev, ilerleme: (i + 1) + ' / ' + H.bolumler.length, puan: d.puan }) +
          '<div class="ko-yol" aria-hidden="true">' + H.bolumler.map(function (x, j) { return '<span class="' + (j < i ? 'gecti' : j === i ? 'simdi' : '') + '">' + x.ikon + '</span>'; }).join('') + '</div>' +
          (gecmis.length ? '<details class="ko-gecmis"><summary>📜 Hikâye şimdiye kadar</summary>' + gecmis.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</details>' : '') +
          '<div class="ko-sahne-kutu"><span class="ko-sahne-ikon" aria-hidden="true">' + b.ikon + '</span><p>' + esc(b.metin) + '</p></div><div class="ko-soru-yer"></div>';
        soruCiz($(st, '.ko-soru-yer'), q, sev, {
          cevap: function (ok, geri) {
            if (ok) d.puan += p; isle(d, q.k, ok, q.a); puanYaz(st, d);
            var dv = document.createElement('p'); dv.className = 'ko-devam-metin'; dv.textContent = '📖 ' + b.devam; geri.insertBefore(dv, geri.firstChild);
          },
          devam: function () { gecmis.push(b.metin + ' ' + b.devam); i++; ciz(); gorunur(st); },
          devamMetin: i === H.bolumler.length - 1 ? 'Hikâyeyi bitir →' : 'Hikâye devam etsin →'
        });
      }
      function aciklama() {
        st.innerHTML = ust({ ikon: '📖', ad: H.baslik, sev: sev, ilerleme: 'Son adım', puan: d.puan }) +
          '<div class="ko-sahne-kutu"><span class="ko-sahne-ikon" aria-hidden="true">✍️</span><p><b>Hikâye bitti!</b> Şimdi öğrendiklerini kendi cümlelerinle açıkla. Ne kadar çok kavramı doğru kullanırsan o kadar puan kazanırsın.</p></div>' +
          H.aciklamaSorulari.map(function (s, j) { return '<label class="ko-yazi"><span>' + (j + 1) + '. ' + esc(s) + '</span><textarea rows="2"></textarea></label>'; }).join('') +
          '<div class="ko-geri" aria-live="polite"></div><button type="button" class="ko-btn ko-degerlendir">Açıklamamı değerlendir</button>';
        $(st, '.ko-degerlendir').addEventListener('click', function () {
          var metin = Array.prototype.map.call(st.querySelectorAll('textarea'), function (t) { return t.value; }).join(' ');
          var geri = $(st, '.ko-geri');
          if (metin.replace(/\s/g, '').length < 20) { geri.className = 'ko-geri kotu'; geri.textContent = 'Biraz daha yazmalısın: En az birkaç cümleyle açıkla.'; return; }
          var n = norm(metin), bulunan = [], eksik = [];
          H.anahtarlar.forEach(function (grup) {
            (grup.some(function (a) { return n.indexOf(norm(a)) > -1; }) ? bulunan : eksik).push(grup[0]);
          });
          d.puan += bulunan.length * 3;
          this.disabled = true; Array.prototype.forEach.call(st.querySelectorAll('textarea'), function (t) { t.readOnly = true; });
          geri.className = 'ko-geri iyi';
          geri.innerHTML = '<p><b>Açıklamanda kullandığın kavramlar:</b> ' + (bulunan.length ? bulunan.map(esc).join(', ') : '—') + ' (+' + bulunan.length * 3 + ' puan)</p>' +
            (eksik.length ? '<p class="ko-neden">💡 Şunlardan da söz edebilirdin: ' + eksik.map(esc).join(', ') + '</p>' : '');
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ko-btn ko-devam'; b.textContent = 'Değerlendirmeyi gör →';
          b.addEventListener('click', function () { rapor(st, d, { ikon: '📖', ad: 'Hikâyeyi Tamamla', yeniden: function () { oyunHikaye(st, V); } }); });
          geri.appendChild(b); puanYaz(st, d);
        });
      }
      ciz();
    });
  }

  /* ======================================================================
     2) RİSKLİ TUR — takımlar soruyu görmeden bahis yapar
  ====================================================================== */
  function oyunRiskli(st, V) {
    giris(st, {
      ikon: '🔥', ad: 'Riskli Tur', alt: 'Her takım 10 jetonla başlar. Soru açılmadan önce riskini seç: <b>düşük risk ±1</b>, <b>yüksek risk ±3</b> jeton.',
      adimlar: ['Sırası gelen takım, soruyu görmeden riskini seçer.', 'Soru açılır, takım cevabını verir.', 'Doğruysa seçtiği kadar jeton kazanır, yanlışsa kaybeder.', 'Sonunda en çok jetonu olan takım kazanır.'],
      ek: '<label class="ko-girdi">Takım adları (virgülle; tek kişi oynamak için tek ad yaz):<input type="text" class="ko-takimlar" value="Hilal Takımı, Yıldız Takımı"></label>',
      sevAcik: { kolay: 'Temel kavramlar · 3 seçenek', orta: 'Uygulama soruları', zor: 'Ayırt etme soruları' }
    }, function (sev) {
      var takimlar = adlariOku(st, '.ko-takimlar', ['Takım']).slice(0, 4).map(function (a) { return { ad: a, jeton: 10, yuksek: 0, yuksekDogru: 0 }; });
      var z = { kolay: 1, orta: 2, zor: 3 }[sev];
      var havuz = kar(V.riskli.filter(function (q) { return q.z === z; }));
      var tur = Math.min(havuz.length, takimlar.length === 1 ? 8 : 8 - (8 % takimlar.length));
      var d = Durum(V), i = 0; d.max = tur;
      function tablo() {
        return '<div class="ko-tablo">' + takimlar.map(function (t, j) { return '<span class="' + (j === i % takimlar.length ? 'sira' : '') + '">' + esc(t.ad) + ' <b>🪙 ' + t.jeton + '</b></span>'; }).join('') + '</div>';
      }
      function ciz() {
        if (i >= tur) return bitir();
        var t = takimlar[i % takimlar.length], q = havuz[i];
        st.innerHTML = ust({ ikon: '🔥', ad: 'Riskli Tur', sev: sev, ilerleme: 'Soru ' + (i + 1) + ' / ' + tur, puan: d.puan }) + tablo() +
          '<div class="ko-bahis"><p>Sıra <b>' + esc(t.ad) + '</b> takımında. Soru gizli! Konu: <b>' + esc(kavAd(V, q.k)) + '</b></p>' +
          '<div class="ko-bahis-dugmeler"><button type="button" class="ko-btn ko-dusuk" data-r="1">🪙 Düşük risk<small>Doğru +1 · Yanlış −1</small></button>' +
          '<button type="button" class="ko-btn ko-yuksek" data-r="3">🔥 Yüksek risk<small>Doğru +3 · Yanlış −3</small></button></div></div><div class="ko-soru-yer"></div>';
        Array.prototype.forEach.call(st.querySelectorAll('.ko-bahis-dugmeler button'), function (b) {
          b.addEventListener('click', function () {
            var r = +b.getAttribute('data-r');
            $(st, '.ko-bahis').innerHTML = '<p><b>' + esc(t.ad) + '</b> ' + (r === 3 ? '🔥 yüksek risk' : '🪙 düşük risk') + ' seçti.</p>';
            if (r === 3) t.yuksek++;
            soruCiz($(st, '.ko-soru-yer'), q, sev, {
              cevap: function (ok, geri) {
                t.jeton += ok ? r : -r; if (ok) { d.puan++; if (r === 3) t.yuksekDogru++; }
                isle(d, q.k, ok, q.a); puanYaz(st, d);
                var bil = document.createElement('p'); bil.className = 'ko-jeton-bilgi'; bil.textContent = t.ad + ': ' + (ok ? '+' : '−') + r + ' jeton → 🪙 ' + t.jeton;
                geri.insertBefore(bil, geri.firstChild);
              },
              devam: function () { i++; ciz(); }, devamMetin: i === tur - 1 ? 'Sonuçları gör →' : 'Sonraki tur →'
            });
          });
        });
      }
      function bitir() {
        var sirali = takimlar.slice().sort(function (a, b) { return b.jeton - a.jeton; });
        var berabere = sirali.length > 1 && sirali[0].jeton === sirali[1].jeton;
        var ek = '<div class="ko-rapor-blok"><h4>🏆 Jeton tablosu</h4><ol>' + sirali.map(function (t) {
          return '<li><b>' + esc(t.ad) + '</b>: 🪙 ' + t.jeton + ' jeton · yüksek risk ' + t.yuksek + ' kez (' + t.yuksekDogru + ' doğru)</li>';
        }).join('') + '</ol><p>' + (takimlar.length > 1 ? (berabere ? 'Berabere bitti!' : 'Kazanan: <b>' + esc(sirali[0].ad) + '</b>') : '') +
          ' Düşün: Hangi konularda yüksek risk almak mantıklıydı? Emin olmadığın kavramlarda düşük risk seçmek de bir stratejidir.</p></div>';
        rapor(st, d, { ikon: '🔥', ad: 'Riskli Tur (doğru cevap sayısı)', ek: ek, yeniden: function () { oyunRiskli(st, V); } });
      }
      ciz();
    });
  }

  /* ======================================================================
     3) KART SIRASI — sürükle-bırak + neden sorusu
  ====================================================================== */
  function oyunSira(st, V, opt) {
    var setler = V.sira.filter(function (s) { return !opt.set || opt.set.indexOf(s.id) > -1; });
    giris(st, {
      ikon: '🔢', ad: 'Kart Sırası', alt: 'Karışık kartları doğru sıraya diz. Kartı <b>⠿</b> tutamağından sürükleyebilir ya da ▲▼ düğmeleriyle taşıyabilirsin.',
      adimlar: ['Kartları doğru sıraya diz ve “Kontrol et”e bas.', 'Doğru yerdeki her kart puan kazandırır.', 'Ardından sıranın <b>nedenini</b> seç: gerekçe de puan kazandırır.'].concat(setler.length > 1 ? ['Bu etkinlikte ' + setler.length + ' tur var: ' + setler.map(function (s) { return esc(s.baslik); }).join(', ') + '.'] : []),
      sevAcik: { kolay: 'İlk ve son kart yerinde · 2 kontrol', orta: 'Tüm kartlar karışık · 2 kontrol', zor: 'Tüm kartlar karışık · tek kontrol' }
    }, function (sev) {
      var d = Durum(V), si = 0;
      setler.forEach(function (s) { d.max += s.kartlar.length * 2 + 3 + 10; });
      function ciz() {
        if (si >= setler.length) return rapor(st, d, { ikon: '🔢', ad: 'Kart Sırası', yeniden: function () { oyunSira(st, V, opt); } });
        var S = setler[si], hak = sev === 'zor' ? 1 : 2, deneme = 0;
        st.innerHTML = ust({ ikon: S.ikon || '🔢', ad: S.baslik, sev: sev, ilerleme: setler.length > 1 ? 'Tur ' + (si + 1) + ' / ' + setler.length : '', puan: d.puan }) +
          (S.not ? '<p class="ko-not">ℹ️ ' + esc(S.not) + '</p>' : '') + siraListesiHtml(S.kartlar, sev === 'kolay') +
          '<div class="ko-geri" aria-live="polite"></div><div class="ko-dugme-satir"><button type="button" class="ko-btn ko-kontrol">✔ Kontrol et</button></div><div class="ko-soru-yer"></div>';
        var ul = $(st, '.ko-sira-liste'); siralayici(ul);
        $(st, '.ko-kontrol').addEventListener('click', function () {
          deneme++;
          var n = siraDogruSay(ul), tum = n === S.kartlar.length, geri = $(st, '.ko-geri');
          if (!tum && deneme < hak) {
            geri.className = 'ko-geri kotu';
            geri.innerHTML = '<p><b>' + n + ' / ' + S.kartlar.length + '</b> kart doğru yerde. Kırmızı kartların yerini düşün ve bir kez daha dene.</p>';
            ses('yanlis'); return;
          }
          ul.classList.add('kilitli'); this.disabled = true;
          d.puan += n * 2 + (tum && deneme === 1 ? 3 : 0);
          if (!tum) {
            isle(d, S.neden.k, false, 'Doğru sıra: ' + S.kartlar.join(' → '));
            Array.prototype.slice.call(ul.children).sort(function (a, b) { return a.getAttribute('data-i') - b.getAttribute('data-i'); })
              .forEach(function (li) { ul.appendChild(li); li.classList.remove('yanlis', 'dogru'); });
            Array.prototype.forEach.call(ul.children, function (li, i) { li.querySelector('.ko-sira-no').textContent = i + 1; });
          }
          ses(tum ? 'dogru' : 'yanlis'); puanYaz(st, d);
          geri.className = 'ko-geri ' + (tum ? 'iyi' : 'kotu');
          geri.innerHTML = tum ? '<p><b>✓ Sıralama tamamen doğru!</b> +' + (n * 2 + (deneme === 1 ? 3 : 0)) + ' puan</p>'
            : '<p><b>' + n + ' / ' + S.kartlar.length + '</b> kart doğru yerdeydi (+' + n * 2 + ' puan). Liste şimdi doğru sırada gösteriliyor; bir kez daha oku.</p>';
          soruCiz($(st, '.ko-soru-yer'), S.neden, sev, {
            ust: '<p class="ko-soru-etiket">🤔 Şimdi nedenini açıkla</p>',
            cevap: function (ok) { if (ok) d.puan += 10; isle(d, S.neden.k, ok, S.neden.a); puanYaz(st, d); },
            devam: function () { si++; ciz(); gorunur(st); }, devamMetin: si === setler.length - 1 ? 'Değerlendirmeyi gör →' : 'Sonraki tur →'
          });
        });
      }
      ciz();
    });
  }

  /* ======================================================================
     4) TAKIM YAPBOZU — görsel + kavram + açıklama
  ====================================================================== */
  function oyunYapboz(st, V) {
    giris(st, {
      ikon: '🧩', ad: 'Takım Yapbozu', alt: 'Her yapboz üç parçadan oluşur: <b>görsel</b>, <b>kavram</b> ve <b>açıklama</b>. Üçünü doğru birleştir!',
      adimlar: ['Bir görsel, bir kavram ve bir açıklama seç.', '“Parçaları birleştir” düğmesine bas.', 'Doğru yapboz takımına puan kazandırır; ilk denemede 10, sonra 5 puan.', 'Takım oyununda her denemeden sonra sıra diğer takıma geçer.'],
      ek: '<label class="ko-girdi">Takım adları (virgülle; tek kişi için tek ad):<input type="text" class="ko-takimlar" value="Takım A, Takım B"></label>',
      sevAcik: { kolay: '4 yapboz', orta: '6 yapboz', zor: '8 yapboz · zor kavramlar' }
    }, function (sev) {
      var takimlar = adlariOku(st, '.ko-takimlar', ['Takım']).slice(0, 4).map(function (a) { return { ad: a, puan: 0 }; });
      var n = { kolay: 4, orta: 6, zor: 8 }[sev], havuz;
      if (sev === 'kolay') havuz = kar(V.yapboz.filter(function (x) { return x.zorluk === 1; }));
      else if (sev === 'orta') havuz = kar(V.yapboz.filter(function (x) { return x.zorluk <= 2; }));
      else { var z3 = kar(V.yapboz.filter(function (x) { return x.zorluk === 3; })).slice(0, 3); havuz = z3.concat(kar(V.yapboz.filter(function (x) { return z3.indexOf(x) < 0; }))); }
      var ogeler = havuz.slice(0, n), d = Durum(V), sira = 0, hata = {}, bitti = {}, sec = { g: null, k: null, a: null };
      d.max = ogeler.length * 10;
      var gS = kar(ogeler), kS = kar(ogeler), aS = kar(ogeler);
      st.innerHTML = ust({ ikon: '🧩', ad: 'Takım Yapbozu', sev: sev, ilerleme: '0 / ' + n, puan: 0 }) +
        '<div class="ko-tablo"></div>' +
        '<div class="ko-yapboz"><div class="ko-sutun"><h4>🖼️ Görseller</h4><div class="ko-gorseller">' + gS.map(function (x) {
          return '<button type="button" class="ko-parca ko-g" data-k="' + x.k + '" aria-pressed="false">' + gorselHtml(V, x) + '</button>';
        }).join('') + '</div></div>' +
        '<div class="ko-sutun"><h4>🏷️ Kavramlar</h4><div class="ko-kavramlar">' + kS.map(function (x) { return '<button type="button" class="ko-parca ko-k" data-k="' + x.k + '" aria-pressed="false">' + esc(x.ad) + '</button>'; }).join('') + '</div></div>' +
        '<div class="ko-sutun"><h4>📝 Açıklamalar</h4><div class="ko-aciklamalar">' + aS.map(function (x) { return '<button type="button" class="ko-parca ko-a" data-k="' + x.k + '" aria-pressed="false">' + esc(x.aciklama) + '</button>'; }).join('') + '</div></div></div>' +
        '<div class="ko-birlestir-cubuk"><span class="ko-secim">Bir görsel, bir kavram ve bir açıklama seç.</span><button type="button" class="ko-btn ko-birlestir" disabled>🧩 Parçaları birleştir</button></div>' +
        '<div class="ko-geri" aria-live="polite"></div><div class="ko-biten"></div>' + krediler(V, ogeler);
      function tablo() {
        $(st, '.ko-tablo').innerHTML = takimlar.length > 1 ? takimlar.map(function (t, j) { return '<span class="' + (j === sira ? 'sira' : '') + '">' + (j === sira ? '▶ ' : '') + esc(t.ad) + ' <b>' + t.puan + '</b></span>'; }).join('') : '';
      }
      function secimYaz() {
        var parca = [];
        if (sec.g) parca.push('görsel ✓'); if (sec.k) parca.push('kavram: ' + sec.k.textContent); if (sec.a) parca.push('açıklama ✓');
        $(st, '.ko-secim').textContent = parca.length ? 'Seçimin: ' + parca.join(' + ') : 'Bir görsel, bir kavram ve bir açıklama seç.';
        $(st, '.ko-birlestir').disabled = !(sec.g && sec.k && sec.a);
      }
      tablo();
      Array.prototype.forEach.call(st.querySelectorAll('.ko-parca'), function (b) {
        b.addEventListener('click', function () {
          var tur = b.classList.contains('ko-g') ? 'g' : b.classList.contains('ko-k') ? 'k' : 'a';
          if (sec[tur]) { sec[tur].classList.remove('secili'); sec[tur].setAttribute('aria-pressed', 'false'); }
          sec[tur] = sec[tur] === b ? null : b;
          if (sec[tur]) { b.classList.add('secili'); b.setAttribute('aria-pressed', 'true'); }
          secimYaz();
        });
      });
      $(st, '.ko-birlestir').addEventListener('click', function () {
        var gk = sec.g.getAttribute('data-k'), kk = sec.k.getAttribute('data-k'), ak = sec.a.getAttribute('data-k');
        var oge = ogeler.filter(function (x) { return x.k === gk; })[0], geri = $(st, '.ko-geri'), t = takimlar[sira];
        if (gk === kk && kk === ak) {
          var p = hata[gk] ? 5 : 10; t.puan += p; d.puan += p; isle(d, gk, !hata[gk], ''); bitti[gk] = 1;
          [sec.g, sec.k, sec.a].forEach(function (x) { x.remove(); });
          var row = document.createElement('div'); row.className = 'ko-biten-satir';
          row.innerHTML = '<span class="ko-biten-g">' + gorselHtml(V, oge) + '</span><b>' + esc(oge.ad) + '</b><span>' + esc(oge.aciklama) + '</span><em>' + esc(t.ad) + ' +' + p + '</em>';
          $(st, '.ko-biten').appendChild(row);
          geri.className = 'ko-geri iyi'; geri.innerHTML = '<p><b>✓ Yapboz tamam!</b> ' + esc(oge.ad) + ': ' + esc(oge.aciklama) + '</p>'; ses('dogru');
        } else {
          hata[gk] = 1; isle(d, gk, false, oge.ad + ': ' + oge.aciklama);
          var kSec = ogeler.filter(function (x) { return x.k === kk; })[0];
          var neden = gk !== kk ? 'Bu görsel “' + kSec.ad + '” kavramını değil, başka bir kavramı anlatıyor.' : 'Görsel ve kavram uyumlu; ancak seçtiğin açıklama “' + oge.ad + '” kavramına ait değil. ' + oge.ad + ': ' + oge.aciklama;
          geri.className = 'ko-geri kotu'; geri.innerHTML = '<p><b>✗ Parçalar uymadı.</b></p><p class="ko-neden">💡 ' + esc(neden) + '</p>'; ses('yanlis');
          [sec.g, sec.k, sec.a].forEach(function (x) { x.classList.remove('secili'); x.setAttribute('aria-pressed', 'false'); });
        }
        sec = { g: null, k: null, a: null }; secimYaz();
        if (takimlar.length > 1) sira = (sira + 1) % takimlar.length;
        tablo(); puanYaz(st, d);
        $(st, '.ko-ilerleme').textContent = Object.keys(bitti).length + ' / ' + n;
        if (Object.keys(bitti).length === n) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ko-btn ko-devam'; b.textContent = 'Değerlendirmeyi gör →';
          b.addEventListener('click', function () {
            var sirali = takimlar.slice().sort(function (a, c) { return c.puan - a.puan; });
            var ek = takimlar.length > 1 ? '<div class="ko-rapor-blok"><h4>🏆 Takım puanları</h4><ol>' + sirali.map(function (x) { return '<li><b>' + esc(x.ad) + '</b>: ' + x.puan + ' puan</li>'; }).join('') + '</ol></div>' : '';
            rapor(st, d, { ikon: '🧩', ad: 'Takım Yapbozu', ek: ek, yeniden: function () { oyunYapboz(st, V); } });
          });
          geri.appendChild(b);
        }
      });
    });
  }

  /* ======================================================================
     5) GİZLİ GÖREV — kavramı bağlamında kullan, diğerleri tahmin etsin
  ====================================================================== */
  function oyunGizli(st, V) {
    giris(st, {
      ikon: '🕵️', ad: 'Gizli Görev', alt: 'Her oyuncuya gizli bir kavram verilir. Oyuncu kavramı <b>doğru anlamıyla</b>, birkaç cümlelik bir konuşmanın içine gizler. Diğerleri gizli görevi tahmin eder.',
      adimlar: ['Sırası gelen oyuncu ekrana tek başına bakar ve gizli görevini okur.', 'Görevi gizleyip 2-3 cümle söyler; gizli kavramı ve dikkat dağıtmak için başka bir kavramı kullanır.', 'Diğerleri hangi kavramın gizli görev olduğunu tahmin eder.', 'Sınıf, kavramın doğru kullanıldığı cümleyi seçer.'],
      ek: '<label class="ko-girdi">Oyuncu adları (virgülle, 2–8 kişi):<input type="text" class="ko-oyuncular" value="1. Oyuncu, 2. Oyuncu, 3. Oyuncu, 4. Oyuncu"></label>',
      sevAcik: { kolay: 'Temel kavramlar', orta: 'Karışık kavramlar', zor: 'Ayırt edilmesi zor kavramlar' }
    }, function (sev) {
      var oyuncular = adlariOku(st, '.ko-oyuncular', ['1. Oyuncu', '2. Oyuncu']).slice(0, 8).map(function (a) { return { ad: a, puan: 0 }; });
      var hv = V.gizli.filter(function (g) { return sev === 'kolay' ? g.zorluk === 1 : sev === 'orta' ? g.zorluk <= 2 : g.zorluk >= 2; });
      if (hv.length < oyuncular.length) hv = hv.concat(V.gizli.filter(function (g) { return hv.indexOf(g) < 0; }));
      hv = kar(hv);
      var d = Durum(V), i = 0, sinif = 0, tur = Math.min(oyuncular.length, hv.length);
      d.max = tur * 15;
      function ciz() {
        if (i >= tur) return bitir();
        var o = oyuncular[i], g = hv[i];
        st.innerHTML = ust({ ikon: '🕵️', ad: 'Gizli Görev', sev: sev, ilerleme: 'Tur ' + (i + 1) + ' / ' + tur, puan: d.puan }) +
          '<div class="ko-gizli-perde"><p class="ko-buyuk">🙈 Sıra <b>' + esc(o.ad) + '</b> oyuncusunda.</p><p>Diğer oyuncular ekrana bakmasın!</p>' +
          '<button type="button" class="ko-btn ko-goster">🔓 Gizli görevimi göster</button></div>';
        $(st, '.ko-goster').addEventListener('click', function () {
          st.querySelector('.ko-gizli-perde').innerHTML = '<div class="ko-gorev-kart"><span class="ko-gorev-etiket">GİZLİ GÖREV</span><h4>' + esc(g.ad) + '</h4>' +
            '<p>🎯 ' + esc(g.ipucu) + '</p><p class="ko-ornek">Örnek: ' + esc(g.ornek) + '</p><p class="ko-kucuk">Kavramı gizlemek için konuşmanda ünitedeki başka bir kavramı da kullan.</p></div>' +
            '<button type="button" class="ko-btn ko-gizle">🙈 Ezberledim, gizle</button>';
          $(st, '.ko-gizle').addEventListener('click', tahmin);
        });
        function tahmin() {
          var digerleri = kar(V.gizli.filter(function (x) { return x !== g; })).slice(0, sev === 'kolay' ? 2 : 3);
          var q = { s: o.ad + ' konuşmasını yaptı. Sence gizli görev hangi kavramdı?', o: [g.ad].concat(digerleri.map(function (x) { return x.ad; })), a: 'Gizli görev: ' + g.ad + '.' };
          st.querySelector('.ko-gizli-perde').innerHTML = '<p class="ko-buyuk">🗣️ <b>' + esc(o.ad) + '</b> şimdi 2-3 cümle söylesin. Diğerleri dikkatle dinlesin!</p>';
          soruCiz(st.querySelector('.ko-gizli-perde'), q, 'orta', {
            cevap: function (ok, geri) {
              if (ok) { o.puan += 5; sinif += 5; d.puan += 5; } else { o.puan += 5; }
              puanYaz(st, d);
              var bil = document.createElement('p'); bil.className = 'ko-kucuk';
              bil.textContent = ok ? 'Sınıf görevi buldu: sınıfa +5, ' + o.ad + ' kavramı anlaşılır kullandığı için +5.' : o.ad + ' görevini çok iyi gizledi: +5 kamuflaj puanı.';
              geri.appendChild(bil);
            },
            devam: kontrol, devamMetin: 'Kavram doğru kullanıldı mı? →'
          });
        }
        function kontrol() {
          st.querySelector('.ko-gizli-perde').innerHTML = '';
          soruCiz(st.querySelector('.ko-gizli-perde'), { s: g.kontrol.s, o: g.kontrol.o, a: g.kontrol.a }, sev, {
            ust: '<p class="ko-soru-etiket">🔎 Sınıfça kontrol: “' + esc(g.ad) + '”</p>',
            cevap: function (ok) { if (ok) { d.puan += 10; sinif += 10; } isle(d, g.k, ok, g.kontrol.a); puanYaz(st, d); },
            devam: function () { i++; ciz(); }, devamMetin: i === tur - 1 ? 'Sonuçları gör →' : 'Sıradaki oyuncu →'
          });
        }
      }
      function bitir() {
        var ek = '<div class="ko-rapor-blok"><h4>🕵️ Oyuncu puanları</h4><ol>' + oyuncular.slice(0, tur).sort(function (a, b) { return b.puan - a.puan; })
          .map(function (o) { return '<li><b>' + esc(o.ad) + '</b>: ' + o.puan + ' puan</li>'; }).join('') + '</ol><p>Sınıf puanı (doğru tahmin + doğru kontrol): <b>' + sinif + '</b></p></div>';
        rapor(st, d, { ikon: '🕵️', ad: 'Gizli Görev', ek: ek, yeniden: function () { oyunGizli(st, V); } });
      }
      ciz();
    });
  }

  /* ======================================================================
     6) KOŞARAK YAZ — kısa bilgi kartı → aktar → yaz → anlama sorusu
  ====================================================================== */
  function oyunKosarak(st, V) {
    giris(st, {
      ikon: '🏃', ad: 'Koşarak Yaz', alt: 'Koşucu kısa bilgi kartını okur, kart kapanınca bilgiyi takımındaki yazıcıya aktarır. Yazıcı yazar, takım soruyu cevaplar.',
      adimlar: ['Koşucu kartı süre bitmeden okur (diğerleri bakmaz).', 'Kart kapanınca koşucu bilgiyi yazıcıya anlatır, yazıcı kutuya yazar.', 'Yazı kartla karşılaştırılır: doğru aktarılan bilgi bonus puan getirir.', 'Takım anlama sorusunu cevaplar.'],
      ek: '<label class="ko-girdi">Takım adları (virgülle; tek kişi için tek ad):<input type="text" class="ko-takimlar" value="Takım A, Takım B"></label>',
      sevAcik: { kolay: 'Kart 20 saniye açık', orta: 'Kart 12 saniye açık', zor: 'Kart 8 saniye açık · zor kartlar' }
    }, function (sev) {
      var takimlar = adlariOku(st, '.ko-takimlar', ['Takım']).slice(0, 4).map(function (a) { return { ad: a, puan: 0 }; });
      var sure = { kolay: 20, orta: 12, zor: 8 }[sev];
      var hv = V.kosarak.filter(function (c) { return sev === 'kolay' ? c.zorluk === 1 : sev === 'orta' ? c.zorluk <= 2 : c.zorluk >= 2; });
      hv = kar(hv).slice(0, Math.max(takimlar.length, Math.min(6, hv.length)));
      var d = Durum(V), i = 0, zaman = null; d.max = hv.length * 15;
      function ciz() {
        clearInterval(zaman);
        if (i >= hv.length) return bitir();
        var c = hv[i], t = takimlar[i % takimlar.length];
        st.innerHTML = ust({ ikon: '🏃', ad: 'Koşarak Yaz', sev: sev, ilerleme: 'Kart ' + (i + 1) + ' / ' + hv.length, puan: d.puan }) +
          '<p class="ko-not">Sıra: <b>' + esc(t.ad) + '</b>. Koşucu öne gelsin, yazıcı arkasını dönsün!</p>' +
          '<div class="ko-kosu"><button type="button" class="ko-btn ko-ac">👀 Kartı aç (' + sure + ' sn)</button></div>';
        $(st, '.ko-ac').addEventListener('click', function () {
          var kalan = sure, kutu = $(st, '.ko-kosu');
          kutu.innerHTML = '<div class="ko-bilgi-kart"><p>' + esc(c.bilgi) + '</p></div><div class="ko-sure"><span style="width:100%"></span></div><button type="button" class="ko-btn ko-kapat">Okudum, kapat</button>';
          var cub = $(kutu, '.ko-sure span');
          zaman = setInterval(function () { kalan--; cub.style.width = Math.max(0, kalan / sure * 100) + '%'; if (kalan <= 0) yaz(); }, 1000);
          $(kutu, '.ko-kapat').addEventListener('click', yaz);
        });
        function yaz() {
          clearInterval(zaman);
          var kutu = $(st, '.ko-kosu');
          if (!kutu || !$(kutu, '.ko-bilgi-kart')) return; /* zaten kapandı ya da etkinlikten çıkıldı */
          kutu.innerHTML = '<p class="ko-buyuk">🙈 Kart kapandı! Koşucu bilgiyi yazıcıya anlatsın.</p><label class="ko-yazi"><span>✍️ Yazıcının kutusu:</span><textarea rows="2" placeholder="Duyduğun bilgiyi yaz..."></textarea></label><button type="button" class="ko-btn ko-yazdik">Yazdık, karşılaştır</button>';
          $(kutu, '.ko-yazdik').addEventListener('click', function () {
            var yazilan = norm($(kutu, 'textarea').value).split(' ').filter(function (w) { return w.length > 2; });
            var asil = norm(c.bilgi).split(' ').filter(function (w) { return w.length > 2; });
            var ortak = asil.filter(function (w) { return yazilan.some(function (y) { return y.slice(0, 4) === w.slice(0, 4); }); }).length;
            var oran = asil.length ? ortak / asil.length : 0, bonus = oran >= 0.6 ? 5 : oran >= 0.35 ? 3 : oran > 0 ? 1 : 0;
            t.puan += bonus; d.puan += bonus; puanYaz(st, d);
            kutu.innerHTML = '<div class="ko-karsilastir"><p><b>Kart:</b> ' + esc(c.bilgi) + '</p><p>Aktarılan bilginin yaklaşık <b>%' + Math.round(oran * 100) + '</b>’i doğru yazıldı → <b>+' + bonus + '</b> bonus.</p></div>';
            soruCiz(kutu, c.soru, sev, {
              ust: '<p class="ko-soru-etiket">❓ Anlama sorusu — ' + esc(t.ad) + '</p>',
              cevap: function (ok) { if (ok) { t.puan += 10; d.puan += 10; } isle(d, c.k, ok, c.soru.a); puanYaz(st, d); },
              devam: function () { i++; ciz(); }, devamMetin: i === hv.length - 1 ? 'Sonuçları gör →' : 'Sonraki kart →'
            });
          });
        }
      }
      function bitir() {
        var ek = takimlar.length > 1 ? '<div class="ko-rapor-blok"><h4>🏁 Takım puanları</h4><ol>' + takimlar.slice().sort(function (a, b) { return b.puan - a.puan; })
          .map(function (x) { return '<li><b>' + esc(x.ad) + '</b>: ' + x.puan + ' puan</li>'; }).join('') + '</ol></div>' : '';
        rapor(st, d, { ikon: '🏃', ad: 'Koşarak Yaz', ek: ek, yeniden: function () { oyunKosarak(st, V); } });
      }
      ciz();
    });
  }

  /* ======================================================================
     7) DOĞRU MU YANLIŞ MI?
  ====================================================================== */
  function oyunDy(st, V) {
    giris(st, {
      ikon: '⚖️', ad: 'Doğru mu Yanlış mı?', alt: 'İfadeyi oku, <b>DOĞRU</b> ya da <b>YANLIŞ</b> alanını seç. Her cevaptan sonra ifadenin <b>neden</b> doğru ya da yanlış olduğunu öğren.',
      adimlar: ['Her doğru cevap 10 puan.', 'Üst üste 3 ve daha fazla doğru: her soruya +2 seri bonusu.', 'Yanlış cevapta ifadenin neden yanlış olduğu açıklanır.'],
      sevAcik: { kolay: 'Temel bilgiler', orta: 'Kavramları ayırt etme', zor: 'Karıştırılan bilgiler' }
    }, function (sev) {
      var z = { kolay: 1, orta: 2, zor: 3 }[sev];
      var hv = kar(V.dy.filter(function (x) { return x.z === z; })).slice(0, 8);
      var d = Durum(V), i = 0, seri = 0; d.max = hv.length * 10;
      function ciz() {
        if (i >= hv.length) return rapor(st, d, { ikon: '⚖️', ad: 'Doğru mu Yanlış mı?', yeniden: function () { oyunDy(st, V); } });
        var x = hv[i], cevaplandi = false;
        st.innerHTML = ust({ ikon: '⚖️', ad: 'Doğru mu Yanlış mı?', sev: sev, ilerleme: (i + 1) + ' / ' + hv.length, puan: d.puan }) +
          (seri >= 3 ? '<p class="ko-seri">🔥 ' + seri + ' doğru üst üste!</p>' : '') +
          '<div class="ko-ifade">“' + esc(x.i) + '”</div>' +
          '<div class="ko-dy-alanlar"><button type="button" class="ko-dy ko-dy-d" data-c="1">✔<span>DOĞRU</span></button><button type="button" class="ko-dy ko-dy-y" data-c="0">✘<span>YANLIŞ</span></button></div>' +
          '<div class="ko-geri" aria-live="polite"></div>';
        Array.prototype.forEach.call(st.querySelectorAll('.ko-dy'), function (b) {
          b.addEventListener('click', function () {
            if (cevaplandi) return; cevaplandi = true;
            var secim = b.getAttribute('data-c') === '1', ok = secim === x.d;
            Array.prototype.forEach.call(st.querySelectorAll('.ko-dy'), function (y) { y.disabled = true; });
            b.classList.add(ok ? 'dogru' : 'yanlis');
            if (!ok) $(st, x.d ? '.ko-dy-d' : '.ko-dy-y').classList.add('dogru-cevap');
            seri = ok ? seri + 1 : 0;
            if (ok) d.puan += 10 + (seri >= 3 ? 2 : 0);
            isle(d, x.k, ok, x.a); ses(ok ? 'dogru' : 'yanlis'); puanYaz(st, d);
            var geri = $(st, '.ko-geri');
            geri.className = 'ko-geri ' + (ok ? 'iyi' : 'kotu');
            geri.innerHTML = (ok ? '<p><b>✓ Doğru bildin!</b> Bu ifade ' + (x.d ? 'DOĞRU' : 'YANLIŞ') + '.' + (seri >= 3 ? ' (+2 seri bonusu)' : '') + '</p>'
              : '<p><b>✗ Bu ifade ' + (x.d ? 'DOĞRU' : 'YANLIŞ') + '.</b></p>') +
              '<p class="ko-neden">💡 ' + (x.d ? 'Neden doğru? ' : 'Neden yanlış? ') + esc(x.a) + '</p>';
            var dv = document.createElement('button'); dv.type = 'button'; dv.className = 'ko-btn ko-devam';
            dv.textContent = i === hv.length - 1 ? 'Değerlendirmeyi gör →' : 'Sonraki ifade →';
            dv.addEventListener('click', function () { i++; ciz(); }); geri.appendChild(dv); dv.focus({ preventScroll: true });
          });
        });
      }
      ciz();
    });
  }

  /* ======================================================================
     8) HAZİNE AVI — her doğru cevap bir sonraki ipucunu açar
  ====================================================================== */
  function oyunHazine(st, V) {
    var H = V.hazine;
    giris(st, {
      ikon: '🗺️', ad: 'Hazine Avı', alt: 'Haritadaki ' + H.asamalar.length + ' sandığı sırayla aç. Her doğru cevap bir sonraki ipucunu açar; sonunda seni bir düşünme görevi bekliyor.',
      adimlar: ['İpucunu oku ve soruyu cevapla.', 'İlk denemede tam puan, ikinci denemede yarım puan.', 'İki denemede de bulamazsan cevap gösterilir ve yola devam edilir.', 'Son sandıkta hazineyi bulup görevi tamamla.'],
      sevAcik: { kolay: '3 seçenek · 20 puan', orta: '4 seçenek · 20 puan', zor: 'Cevabı yazarak bul · 30 puan' }
    }, function (sev) {
      var d = Durum(V), i = 0, tam = sev === 'zor' ? 30 : 20;
      d.max = H.asamalar.length * tam + 10;
      function harita() {
        var n = H.asamalar.length;
        return '<div class="ko-harita" aria-hidden="true"><svg viewBox="0 0 ' + (n * 80 + 40) + ' 70"><path d="M20 40 ' + H.asamalar.map(function (x, j) { return 'Q' + (60 + j * 80) + ' ' + (j % 2 ? 66 : 14) + ' ' + (100 + j * 80) + ' 40'; }).join(' ') + '" fill="none" stroke="#a16207" stroke-width="3" stroke-dasharray="6 6"/>' +
          H.asamalar.map(function (x, j) { var cx = 100 + j * 80; return '<g class="' + (j < i ? 'acik' : j === i ? 'simdi' : '') + '"><circle cx="' + cx + '" cy="40" r="17"/><text x="' + cx + '" y="46" text-anchor="middle" font-size="17">' + (j < i ? '✅' : x.ikon) + '</text></g>'; }).join('') +
          '<text x="14" y="46" font-size="18">🚩</text></svg></div>';
      }
      function ciz() {
        if (i >= H.asamalar.length) return sonGorev();
        var A = H.asamalar[i], deneme = 0;
        st.innerHTML = ust({ ikon: '🗺️', ad: 'Hazine Avı', sev: sev, ilerleme: 'Sandık ' + (i + 1) + ' / ' + H.asamalar.length, puan: d.puan }) + harita() +
          '<div class="ko-parsomen"><span class="ko-gorev-etiket">' + A.ikon + ' ' + esc(A.ad) + '</span><p>📜 ' + esc(A.ipucu) + '</p></div><div class="ko-soru-yer"></div>';
        var yer = $(st, '.ko-soru-yer');
        function gec(ok, puan) {
          if (ok) d.puan += puan; isle(d, A.soru.k, ok && deneme === 1, A.soru.a); puanYaz(st, d);
          var dv = document.createElement('button'); dv.type = 'button'; dv.className = 'ko-btn ko-devam';
          dv.textContent = i === H.asamalar.length - 1 ? '🏆 Hazineyi aç →' : '🗝️ Sonraki sandığa →';
          dv.addEventListener('click', function () { i++; ciz(); gorunur(st); });
          yer.appendChild(dv); dv.focus({ preventScroll: true });
        }
        if (sev === 'zor') {
          yer.innerHTML = '<p class="ko-soru-metin">' + esc(A.yaziliSoru) + '</p><div class="ko-yazili"><input type="text" aria-label="Cevabın"><button type="button" class="ko-btn">Sandığı aç</button></div><div class="ko-geri" aria-live="polite"></div>';
          var inp = $(yer, 'input'), btn = $(yer, '.ko-yazili button'), geri = $(yer, '.ko-geri');
          function dene() {
            var c = norm(inp.value); if (!c) return;
            deneme++;
            var ok = A.yazili.some(function (y) { return c === norm(y) || c.split(' ').indexOf(norm(y)) > -1; });
            if (ok || deneme >= 2) {
              inp.disabled = btn.disabled = true; ses(ok ? 'dogru' : 'yanlis');
              geri.className = 'ko-geri ' + (ok ? 'iyi' : 'kotu');
              geri.innerHTML = ok ? '<p><b>✓ Sandık açıldı!</b> ' + esc(A.soru.a) + '</p>' : '<p><b>✗ Cevap: ' + esc(A.yazili[0]) + '</b></p><p class="ko-neden">💡 ' + esc(A.soru.a) + '</p>';
              gec(ok, deneme === 1 ? tam : tam / 2);
            } else {
              ses('yanlis'); geri.className = 'ko-geri kotu';
              geri.innerHTML = '<p>Sandık açılmadı. İpucunu yeniden oku ve bir kez daha dene. (İkinci denemede yarım puan)</p>';
            }
          }
          btn.addEventListener('click', dene); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') dene(); });
          inp.focus({ preventScroll: true });
        } else {
          (function sor() {
            deneme++;
            var w = soruCiz(yer, A.soru, sev, {
              gizliDogru: deneme < 2,
              cevap: function (ok, geri) {
                if (ok || deneme >= 2) { gec(ok, deneme === 1 ? tam : tam / 2); return; }
                geri.innerHTML = '<p><b>✗ Sandık açılmadı.</b> İpucunu yeniden oku; bir hakkın daha var (yarım puan).</p>';
                var t = document.createElement('button'); t.type = 'button'; t.className = 'ko-btn ko-devam'; t.textContent = '↻ Tekrar dene';
                t.addEventListener('click', function () { w.remove(); sor(); }); geri.appendChild(t);
              }
            });
          })();
        }
      }
      function sonGorev() {
        var G = H.sonGorev;
        st.innerHTML = ust({ ikon: '🗺️', ad: 'Hazine Avı', sev: sev, ilerleme: 'Hazine!', puan: d.puan }) + harita() +
          '<div class="ko-hazine"><div class="ko-hazine-ikon" aria-hidden="true">💎</div><h4>' + esc(G.baslik) + '</h4><p>' + esc(G.metin) + '</p>' +
          G.sorular.map(function (s) { return '<label class="ko-yazi"><span>' + esc(s) + '</span><textarea rows="2"></textarea></label>'; }).join('') +
          '<div class="ko-geri" aria-live="polite"></div><button type="button" class="ko-btn ko-tamamla">Görevimi tamamladım</button></div>';
        $(st, '.ko-tamamla').addEventListener('click', function () {
          var m = Array.prototype.map.call(st.querySelectorAll('.ko-hazine textarea'), function (t) { return t.value; }).join(' ');
          var geri = $(st, '.ko-hazine .ko-geri');
          if (m.replace(/\s/g, '').length < 15) { geri.className = 'ko-geri kotu'; geri.textContent = 'Görevini birkaç cümleyle yaz, sonra tamamla.'; return; }
          this.disabled = true; d.puan += 10; puanYaz(st, d);
          geri.className = 'ko-geri iyi'; geri.innerHTML = '<p><b>✓ Görev tamam! +10 puan.</b> Yazdıklarını arkadaşlarınla ya da öğretmeninle paylaş.</p>';
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ko-btn ko-devam'; b.textContent = 'Değerlendirmeyi gör →';
          b.addEventListener('click', function () { rapor(st, d, { ikon: '🗺️', ad: 'Hazine Avı', yeniden: function () { oyunHazine(st, V); } }); });
          geri.appendChild(b);
        });
      }
      ciz();
    });
  }

  /* ======================================================================
     9) İSTASYON — dört öğrenme istasyonu
  ====================================================================== */
  function oyunIstasyon(st, V) {
    var I = V.istasyon, ADLAR = I.adlar, IKON = ['🧠', '🧺', '🔢', '🌿'], RENK = ['#2563eb', '#0f766e', '#7c3aed', '#c2410c'];
    giris(st, {
      ikon: '🚉', ad: 'İstasyon', alt: 'Dört istasyonu istediğin sırayla dolaş. Her istasyonda farklı bir etkinlik ve kısa bir değerlendirme var.',
      adimlar: ADLAR.map(function (a, j) { return IKON[j] + ' <b>' + esc(a) + '</b>'; }),
      sevAcik: { kolay: '3 seçenekli sorular', orta: '4 seçenekli sorular', zor: '4 seçenek · daha az ipucu' }
    }, function (sev) {
      var d = Durum(V), biten = {}, puanlar = [0, 0, 0, 0];
      var S3 = V.sira.filter(function (s) { return s.id === I.s3.siraId; })[0];
      d.max = (I.s1.test.length * 10) + (I.s2.ogeler.length * 2 + I.s2.test.length * 10) + (S3.kartlar.length * 2 + I.s3.test.length * 10) + (I.s4.senaryo.length * 10 + 5);
      function merkez() {
        st.innerHTML = ust({ ikon: '🚉', ad: 'İstasyon', sev: sev, ilerleme: Object.keys(biten).length + ' / 4 istasyon', puan: d.puan }) +
          '<div class="ko-istasyonlar">' + ADLAR.map(function (a, j) {
            return '<button type="button" class="ko-istasyon' + (biten[j] ? ' bitti' : '') + '" style="--ist:' + RENK[j] + '" data-j="' + j + '"' + (biten[j] ? ' disabled' : '') + '>' +
              '<span class="ko-ist-no">' + (j + 1) + '</span><span class="ko-ist-ikon">' + IKON[j] + '</span><b>' + esc(a) + '</b><small>' + (biten[j] ? '✓ Tamamlandı · ' + puanlar[j] + ' puan' : 'Başla →') + '</small></button>';
          }).join('') + '</div>' +
          (Object.keys(biten).length === 4 ? '<button type="button" class="ko-btn ko-devam ko-rapor-git">Değerlendirmeyi gör →</button>' : '');
        Array.prototype.forEach.call(st.querySelectorAll('.ko-istasyon'), function (b) {
          b.addEventListener('click', function () { [ist1, ist2, ist3, ist4][+b.getAttribute('data-j')](); gorunur(st); });
        });
        var r = $(st, '.ko-rapor-git');
        if (r) r.addEventListener('click', function () {
          var ek = '<div class="ko-rapor-blok"><h4>🚉 İstasyon puanları</h4><ol>' + ADLAR.map(function (a, j) { return '<li>' + IKON[j] + ' ' + esc(a) + ': <b>' + puanlar[j] + '</b></li>'; }).join('') + '</ol></div>';
          rapor(st, d, { ikon: '🚉', ad: 'İstasyon', ek: ek, yeniden: function () { oyunIstasyon(st, V); } });
        });
      }
      function bas(j) {
        st.innerHTML = ust({ ikon: IKON[j], ad: (j + 1) + '. İstasyon: ' + ADLAR[j], sev: sev, puan: d.puan }) + '<div class="ko-ist-govde" style="--ist:' + RENK[j] + '"></div>';
        return $(st, '.ko-ist-govde');
      }
      function ekle(j, p) { puanlar[j] += p; d.puan += p; puanYaz(st, d); }
      function testler(kap, j, liste, bitince) {
        var k = 0;
        (function sonraki() {
          if (k >= liste.length) return bitince();
          var q = liste[k];
          soruCiz(kap, q, sev, {
            ust: '<p class="ko-soru-etiket">📝 Kısa değerlendirme ' + (k + 1) + ' / ' + liste.length + '</p>',
            cevap: function (ok) { if (ok) ekle(j, 10); isle(d, q.k, ok, q.a); },
            devam: function () { k++; kap.innerHTML = ''; sonraki(); }, devamMetin: k === liste.length - 1 ? 'İstasyonu bitir ✓' : 'Sonraki soru →'
          });
        })();
      }
      function bitir(j) { biten[j] = 1; ses('kazanan'); merkez(); }

      function ist1() {
        var g = bas(0), acilan = {};
        g.innerHTML = '<p class="ko-not">Kartlara dokunup çevir, tanımları oku. Hepsini çevirince değerlendirme açılır.</p><div class="ko-cevir-kartlar">' +
          I.s1.kartlar.map(function (k) { return '<button type="button" class="ko-cevir" data-k="' + k + '" aria-pressed="false"><span class="on">' + esc(kavAd(V, k)) + '</span><span class="arka">' + esc(I.s1.tanim[k]) + '</span></button>'; }).join('') +
          '</div><div class="ko-test"></div>';
        Array.prototype.forEach.call(g.querySelectorAll('.ko-cevir'), function (b) {
          b.addEventListener('click', function () {
            var a = b.classList.toggle('acik'); b.setAttribute('aria-pressed', a ? 'true' : 'false');
            acilan[b.getAttribute('data-k')] = 1;
            if (Object.keys(acilan).length === I.s1.kartlar.length && !g.dataset.test) {
              g.dataset.test = 1; testler($(g, '.ko-test'), 0, I.s1.test, function () { bitir(0); });
            }
          });
        });
      }
      function ist2() {
        var g = bas(1), sec = null, kalan = I.s2.ogeler.length, hatali = {};
        g.innerHTML = '<p class="ko-not">Bir karta dokun, sonra ait olduğu kutuya dokun.</p><div class="ko-ogeler">' +
          kar(I.s2.ogeler.map(function (o, i) { return i; })).map(function (i) { return '<button type="button" class="ko-oge" data-i="' + i + '" aria-pressed="false">' + esc(I.s2.ogeler[i][0]) + '</button>'; }).join('') +
          '</div><div class="ko-kutular">' + I.s2.kutular.map(function (k, j) { return '<button type="button" class="ko-kutu" data-j="' + j + '"><b>' + esc(k) + '</b><span class="ko-kutu-ic"></span></button>'; }).join('') +
          '</div><div class="ko-geri" aria-live="polite"></div><div class="ko-test"></div>';
        var geri = $(g, '.ko-geri');
        Array.prototype.forEach.call(g.querySelectorAll('.ko-oge'), function (b) {
          b.addEventListener('click', function () {
            if (sec) { sec.classList.remove('secili'); sec.setAttribute('aria-pressed', 'false'); }
            sec = sec === b ? null : b; if (sec) { b.classList.add('secili'); b.setAttribute('aria-pressed', 'true'); }
          });
        });
        Array.prototype.forEach.call(g.querySelectorAll('.ko-kutu'), function (kb) {
          kb.addEventListener('click', function () {
            if (!sec) { geri.className = 'ko-geri'; geri.textContent = 'Önce yukarıdan bir kart seç.'; return; }
            var o = I.s2.ogeler[+sec.getAttribute('data-i')], j = +kb.getAttribute('data-j');
            if (o[1] === j) {
              if (!hatali[o[0]]) ekle(1, 2); isle(d, o[2], !hatali[o[0]], '');
              var e = document.createElement('span'); e.textContent = o[0]; $(kb, '.ko-kutu-ic').appendChild(e);
              sec.remove(); sec = null; kalan--; ses('dogru');
              geri.className = 'ko-geri iyi'; geri.innerHTML = '<p>✓ “' + esc(o[0]) + '” doğru kutuda.</p>';
              if (!kalan) testler($(g, '.ko-test'), 1, I.s2.test, function () { bitir(1); });
            } else {
              hatali[o[0]] = 1; isle(d, o[2], false, o[0] + ' → ' + I.s2.kutular[o[1]]); ses('yanlis');
              sec.classList.remove('secili'); sec.setAttribute('aria-pressed', 'false'); sec = null;
              geri.className = 'ko-geri kotu'; geri.innerHTML = '<p>✗ “' + esc(o[0]) + '” bu kutuya ait değil.</p><p class="ko-neden">💡 Doğru kutu: ' + esc(I.s2.kutular[o[1]]) + (o[3] ? ' — ' + esc(o[3]) : '') + '</p>';
            }
          });
        });
      }
      function ist3() {
        var g = bas(2);
        g.innerHTML = '<p class="ko-not">' + esc(S3.baslik) + ': kartları doğru sıraya diz (tek kontrol hakkın var).</p>' + siraListesiHtml(S3.kartlar, sev === 'kolay') +
          '<div class="ko-geri" aria-live="polite"></div><button type="button" class="ko-btn ko-kontrol">✔ Kontrol et</button><div class="ko-test"></div>';
        var ul = $(g, '.ko-sira-liste'); siralayici(ul);
        $(g, '.ko-kontrol').addEventListener('click', function () {
          this.disabled = true; ul.classList.add('kilitli');
          var n = siraDogruSay(ul), geri = $(g, '.ko-geri'); ekle(2, n * 2);
          isle(d, S3.neden.k, n === S3.kartlar.length, 'Doğru sıra: ' + S3.kartlar.join(' → '));
          geri.className = 'ko-geri ' + (n === S3.kartlar.length ? 'iyi' : 'kotu');
          geri.innerHTML = '<p><b>' + n + ' / ' + S3.kartlar.length + '</b> kart doğru yerde (+' + n * 2 + ').</p>' + (n < S3.kartlar.length ? '<p class="ko-neden">💡 Doğru sıra: ' + esc(S3.kartlar.join(' → ')) + '</p>' : '');
          ses(n === S3.kartlar.length ? 'dogru' : 'yanlis');
          testler($(g, '.ko-test'), 2, I.s3.test, function () { bitir(2); });
        });
      }
      function ist4() {
        var g = bas(3);
        g.innerHTML = '<p class="ko-not">Günlük hayattan durumları oku ve en doğru davranışı seç.</p><div class="ko-test"></div>';
        testler($(g, '.ko-test'), 3, I.s4.senaryo, function () {
          $(g, '.ko-test').innerHTML = '<label class="ko-yazi"><span>💭 ' + esc(I.s4.dusun) + '</span><textarea rows="2"></textarea></label><div class="ko-geri" aria-live="polite"></div><button type="button" class="ko-btn ko-devam">İstasyonu bitir ✓</button>';
          $(g, '.ko-test .ko-devam').addEventListener('click', function () {
            var t = $(g, 'textarea').value.replace(/\s/g, '');
            if (t.length >= 10) ekle(3, 5);
            else { var gr = $(g, '.ko-test .ko-geri'); if (!gr.dataset.uyardi) { gr.dataset.uyardi = 1; gr.className = 'ko-geri kotu'; gr.textContent = 'Bir cümle yazarsan +5 puan kazanırsın. Yazmadan bitirmek için yeniden bas.'; return; } }
            bitir(3);
          });
        });
      }
      merkez();
    });
  }

  /* ======================================================================
     PANEL — konu başlığının altındaki etkinlik kutusu
  ====================================================================== */
  var OYUNLAR = {
    hikaye: { ad: 'Hikâyeyi Tamamla', ikon: '📖', kisa: 'Soruları cevapla, hikâyeyi ilerlet.', renk: '#b45309', fn: oyunHikaye },
    riskli: { ad: 'Riskli Tur', ikon: '🔥', kisa: 'Soruyu görmeden riskini seç, jeton kazan.', renk: '#dc2626', fn: oyunRiskli },
    sira: { ad: 'Kart Sırası', ikon: '🔢', kisa: 'Kartları sürükle, sırayı ve nedenini bul.', renk: '#7c3aed', fn: oyunSira },
    yapboz: { ad: 'Takım Yapbozu', ikon: '🧩', kisa: 'Görsel, kavram ve açıklamayı birleştir.', renk: '#0f766e', fn: oyunYapboz },
    gizli: { ad: 'Gizli Görev', ikon: '🕵️', kisa: 'Kavramı konuşmana gizle, diğerleri bulsun.', renk: '#4338ca', fn: oyunGizli },
    kosarak: { ad: 'Koşarak Yaz', ikon: '🏃', kisa: 'Kısa bilgiyi aktar, yaz ve soruyu cevapla.', renk: '#be123c', fn: oyunKosarak },
    dy: { ad: 'Doğru mu Yanlış mı?', ikon: '⚖️', kisa: 'İfadeyi değerlendir, nedenini öğren.', renk: '#2563eb', fn: oyunDy },
    hazine: { ad: 'Hazine Avı', ikon: '🗺️', kisa: 'İpuçlarını izle, sandıkları aç.', renk: '#a16207', fn: oyunHazine },
    istasyon: { ad: 'İstasyon', ikon: '🚉', kisa: 'Dört istasyonda dört farklı etkinlik.', renk: '#059669', fn: oyunIstasyon }
  };

  function panelKur(el) {
    if (el.getAttribute('data-ko-hazir')) return;
    var V = window[el.getAttribute('data-ko-veri')]; if (!V) return;
    var setAttr = el.getAttribute('data-ko-set');
    var opt = { set: setAttr ? setAttr.split(',').map(function (s) { return s.trim(); }) : null };
    var liste = (el.getAttribute('data-ko') || '').split(',').map(function (s) { return s.trim(); })
      .filter(function (k) { return OYUNLAR[k] && V[OYUNLAR[k].veri || k]; });
    if (!liste.length) return; /* oyunlar henüz kayıtlı değilse sonra yeniden denenir */
    el.setAttribute('data-ko-hazir', '1');
    var tek = el.hasAttribute('data-ko-tek') && liste.length === 1;
    el.innerHTML = '<div class="ko-panel-bas"><span class="ko-panel-etiket">🎯 Etkinlik</span><h3>' + esc(el.getAttribute('data-ko-baslik') || 'Bu konuyu oyunla pekiştir') + '</h3>' +
      '<p>Bu konuyla ilgili etkinliği seç. Her etkinliğin sonunda bir öğrenme değerlendirmesi göreceksin.</p></div>' +
      '<div class="ko-kartlar">' + liste.map(function (k) {
        var O = OYUNLAR[k];
        return '<button type="button" class="ko-oyun-kart" data-oyun="' + k + '" style="--ko-renk:' + O.renk + '"><span class="ko-oyun-ikon" aria-hidden="true">' + O.ikon + '</span><b>' + O.ad + '</b><small>' + O.kisa + '</small><span class="ko-oyna">Oyna →</span></button>';
      }).join('') + '</div><div class="ko-sahne" hidden><div class="ko-sahne-cubuk"><button type="button" class="ko-geri-don">← Etkinliklere dön</button><button type="button" class="ko-bastan">↻ Baştan başla</button></div><div class="ko-oyun"></div></div>';
    var kartlar = $(el, '.ko-kartlar'), sahne = $(el, '.ko-sahne'), oyun = $(el, '.ko-oyun'), aktif = null;
    function ac(k) {
      aktif = k; kartlar.hidden = true; sahne.hidden = false;
      oyun.className = 'ko-oyun ko-t-' + k; oyun.style.setProperty('--ko-renk', OYUNLAR[k].renk);
      OYUNLAR[k].fn(oyun, V, opt); gorunur(el);
    }
    Array.prototype.forEach.call(el.querySelectorAll('.ko-oyun-kart'), function (b) { b.addEventListener('click', function () { ac(b.getAttribute('data-oyun')); }); });
    $(el, '.ko-geri-don').addEventListener('click', function () {
      oyun.innerHTML = ''; sahne.hidden = true; kartlar.hidden = false; aktif = null;
      var ilk = el.querySelector('.ko-oyun-kart'); if (ilk) ilk.focus({ preventScroll: true }); gorunur(el);
    });
    $(el, '.ko-bastan').addEventListener('click', function () { if (aktif) ac(aktif); });
    if (tek) { /* tek oyunluk kutu (oyun merkezi): kart listesi yerine oyun doğrudan açılır */
      $(el, '.ko-panel-bas').hidden = true; $(el, '.ko-geri-don').hidden = true;
      aktif = liste[0]; kartlar.hidden = true; sahne.hidden = false;
      oyun.className = 'ko-oyun ko-t-' + aktif; oyun.style.setProperty('--ko-renk', OYUNLAR[aktif].renk);
      OYUNLAR[aktif].fn(oyun, V, opt);
    }
  }
  function hepsiniKur() { Array.prototype.forEach.call(document.querySelectorAll('[data-ko-veri]'), panelKur); }

  window.KesifOyunlari = { kur: hepsiniKur, panelKur: panelKur, oyunlar: OYUNLAR, _yardim: { norm: norm, kar: kar },
    /* ek oyun dosyaları (kavram-oyunlari.js) aynı tasarım parçalarını kullanır */
    _ic: { esc: esc, kar: kar, norm: norm, $: $, ses: ses, Durum: Durum, isle: isle, ust: ust, puanYaz: puanYaz,
      soruCiz: soruCiz, giris: giris, rapor: rapor, gorunur: gorunur, kavAd: kavAd, SEV: SEV } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hepsiniKur); else hepsiniKur();
})();
