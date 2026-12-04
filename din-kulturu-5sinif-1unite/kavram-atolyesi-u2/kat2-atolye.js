/* =====================================================================
   5. Sınıf · 2. Ünite — NAMAZ KAVRAM ATÖLYESİ (motor)
   Veri: kat2-veri.js (window.KAT2_VERI, window.KAT2_SVG)
   Kullanım: sayfaya <div data-kat2-atolye></div> koyun; bu betik onu
   doldurur. Bütün adlar "kat2" önekiyle ayrılmıştır; sayfanın diğer
   betiklerine dokunmaz. Kayıt yalnız bu cihazda (localStorage).
   ===================================================================== */
(function () {
  'use strict';
  var V = window.KAT2_VERI, SVG = window.KAT2_SVG || {};
  if (!V) return;

  var LS = 'kat2_5u2_kayit';
  var K = {}; V.kavramlar.forEach(function (k) { K[k.id] = k; });
  var G = {}; V.gruplar.forEach(function (g) { G[g.id] = g; });
  var HUKUM = { farz: 'Farz', vacip: 'Vacip', sunnet: 'Sünnet (nafile)' };
  var TAM = 10, YARIM = 5;

  var AKT = [
    { id: 'kartlar', ad: 'Kavram Kartları', ikon: '🃏', amac: 'Kartı çevir; tanımı ve örneği oku. Öğrendiklerini işaretle, emin olmadıklarını tekrar listene ekle.' },
    { id: 'tanim',   ad: 'Kavram–Tanım',    ikon: '🔗', amac: 'Önce bir kavram seç, sonra onun tanımını seç. Her eşleşmeden sonra açıklamayı oku.' },
    { id: 'ornek',   ad: 'Kavram–Örnek',    ikon: '🧩', amac: 'Önce bir kavram seç, sonra o kavramı anlatan günlük hayat örneğini seç.' },
    { id: 'bosluk',  ad: 'Boşluk Doldur',   ikon: '✏️', amac: 'Cümledeki boşluğa uyan kavramı seç.' },
    { id: 'dy',      ad: 'Doğru mu, Yanlış mı?', ikon: '⚖️', amac: 'İfadeyi dikkatle oku; doğru mu yanlış mı karar ver. Yanlışsa doğrusunu öğren.' },
    { id: 'test',    ad: 'Kısa Test',       ikon: '📝', amac: 'Çoktan seçmeli soruları çöz. Acele etme; süre yok.' },
    { id: 'ipucu',   ad: 'İpucundan Bul',   ikon: '🔍', amac: 'İpuçlarını oku ve kavramı bul. Az ipucuyla bulursan daha çok puan alırsın.' },
    { id: 'ayirt',   ad: 'Ayırt Et',        ikon: '🔀', amac: 'Birbirine benzeyen iki kavramı karşılaştır: ifade hangisine uyuyor, yoksa ikisine de mi?' },
    { id: 'duzelt',  ad: 'Yanlışı Düzelt',  ikon: '🛠️', amac: 'Listede bazı kavramlar yanlış tanımla eşleştirilmiş. Önce yanlışları bul, sonra düzelt.' },
    { id: 'harita',  ad: 'Kavram Haritası', ikon: '🗺️', amac: 'Kavramların birbiriyle ilişkisini keşfet; sonra kavramları doğru gruba yerleştir.' },
    { id: 'rapor',   ad: 'Raporum',         ikon: '📊', amac: 'Puanlarını, iyi bildiğin kavramları ve tekrar etmen yararlı olanları gör.' }
  ];

  /* ---------------- yardımcılar ---------------- */
  function h(tag, at, cocuk) {
    var e = document.createElement(tag);
    if (at) Object.keys(at).forEach(function (k) {
      var v = at[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    (cocuk || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }
  function karistir(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function ayriMi(a, b) {
    return a === b || (K[a].ayri || []).indexOf(b) >= 0 || (K[b].ayri || []).indexOf(a) >= 0;
  }
  /* Birbiriyle karışmayan n kavram seç (öncelik: liste başı). */
  function uyumluSec(n, havuz) {
    var secilen = [];
    havuz.forEach(function (id) {
      if (secilen.length >= n) return;
      if (secilen.every(function (s) { return !ayriMi(s, id); })) secilen.push(id);
    });
    return secilen;
  }
  /* Doğru cevapla karışmayacak, mümkünse aynı gruptan çeldiriciler. */
  function celdirici(id, n) {
    var ayni = [], diger = [];
    V.kavramlar.forEach(function (k) {
      if (ayriMi(k.id, id)) return;
      (k.grup === K[id].grup ? ayni : diger).push(k.id);
    });
    return uyumluSec(n, karistir(ayni).concat(karistir(diger)).filter(function (x) { return !ayriMi(x, id); }));
  }
  function gorsel(k, sinif) {
    var s = h('span', { class: 'kat2-gorsel ' + (sinif || ''), 'aria-hidden': 'true' });
    if (k.svg && SVG[k.svg]) s.innerHTML = SVG[k.svg]; else s.textContent = k.ikon || '•';
    return s;
  }
  function grupRenk(k) { return (G[k.grup] && G[k.grup].renk) || '#5b21b6'; }
  function adlar(ids) { return ids.map(function (i) { return K[i] ? K[i].ad : i; }); }
  function benzersiz(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  /* ---------------- kayıt (cihazda) ---------------- */
  var D = (function () {
    try { var x = JSON.parse(localStorage.getItem(LS)); if (x && x.kayit) return x; } catch (e) {}
    return { kayit: {}, ogrendim: {}, tekrar: {}, enIyi: {} };
  })();
  ['kayit', 'ogrendim', 'tekrar', 'enIyi'].forEach(function (a) { if (!D[a]) D[a] = {}; });
  function kaydet() { try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) {} }
  /* Bir kavram hakkında ilk denemenin sonucunu işler. */
  function isle(id, dogru) {
    if (!K[id]) return;
    var r = D.kayit[id] || (D.kayit[id] = { d: 0, y: 0, son: null });
    if (dogru) r.d++; else r.y++;
    r.son = dogru ? 1 : 0;
    kaydet();
  }
  function gucluMu(id) { var r = D.kayit[id]; return !!(r && r.d > 0 && r.son === 1 && r.d > r.y); }
  function zayifMi(id) { var r = D.kayit[id]; return !!((r && r.y > 0 && !gucluMu(id)) || D.tekrar[id]); }

  /* Oturum puanları (her etkinlik için son oyun) */
  var OTURUM = {};

  /* =================================================================
     ANA YAPI
     ================================================================= */
  function kur(kok) {
    if (kok.dataset.kat2Hazir) return;
    kok.dataset.kat2Hazir = '1';
    kok.classList.add('kat2');

    var toplamRozet = h('span', { class: 'kat2-toplam', 'aria-live': 'polite' });
    var ust = h('div', { class: 'kat2-ust' }, [
      h('div', { class: 'kat2-ust-sol' }, [
        h('span', { class: 'kat2-ust-ikon', 'aria-hidden': 'true', text: '🧠' }),
        h('div', null, [
          h('h3', { class: 'kat2-baslik', text: V.baslik }),
          h('p', { class: 'kat2-alt', text: 'Ünitedeki ' + V.kavramlar.length + ' kavramı anla, ayırt et ve hatırla. Süre yok; acele etmeden düşün.' })
        ])
      ]),
      toplamRozet
    ]);

    var sekmeler = h('div', { class: 'kat2-sekmeler', role: 'tablist', 'aria-label': 'Kavram atölyesi etkinlikleri' });
    var pano = h('div', { class: 'kat2-pano', role: 'tabpanel', tabindex: '-1' });
    var sekmeBtn = {};
    AKT.forEach(function (a, i) {
      var b = h('button', {
        type: 'button', class: 'kat2-sekme', role: 'tab', id: 'kat2-sekme-' + a.id,
        'aria-selected': 'false', tabindex: '-1',
        onclick: function () { ac(a.id, true); }
      }, [h('span', { 'aria-hidden': 'true', text: a.ikon }), h('span', { text: a.ad })]);
      b.addEventListener('keydown', function (e) {
        var j = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % AKT.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + AKT.length) % AKT.length;
        else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = AKT.length - 1;
        if (j !== null) { e.preventDefault(); ac(AKT[j].id, false); sekmeBtn[AKT[j].id].focus(); }
      });
      sekmeBtn[a.id] = b;
      sekmeler.appendChild(b);
    });

    var not = h('details', { class: 'kat2-not' }, [
      h('summary', { text: '👩‍🏫 Öğretmen notu' }),
      h('ul', null, V.ogretmenNotu.map(function (m) { return h('li', { text: m }); }))
    ]);

    kok.innerHTML = '';
    kok.appendChild(ust); kok.appendChild(sekmeler); kok.appendChild(pano); kok.appendChild(not);

    var aktif = null;
    function toplamGuncelle() {
      var t = 0; Object.keys(OTURUM).forEach(function (k) { t += OTURUM[k].puan; });
      toplamRozet.textContent = '⭐ ' + t + ' puan';
    }
    function ac(id, odak, secenek) {
      aktif = id;
      AKT.forEach(function (a) {
        var s = a.id === id;
        sekmeBtn[a.id].setAttribute('aria-selected', s ? 'true' : 'false');
        sekmeBtn[a.id].tabIndex = s ? 0 : -1;
        sekmeBtn[a.id].classList.toggle('secili', s);
      });
      pano.setAttribute('aria-labelledby', 'kat2-sekme-' + id);
      pano.innerHTML = '';
      var a = AKT.filter(function (x) { return x.id === id; })[0];
      pano.appendChild(h('p', { class: 'kat2-amac' }, [h('b', { text: '🎯 ' + a.ad + ': ' }), a.amac]));
      var alan = h('div', { class: 'kat2-alan' });
      pano.appendChild(alan);
      ETKINLIK[id](alan, ctx, secenek || {});
      if (odak) pano.focus({ preventScroll: true });
      toplamGuncelle();
    }
    var ctx = {
      ac: ac,
      sonraki: function () {
        var i = AKT.map(function (a) { return a.id; }).indexOf(aktif);
        ac(AKT[(i + 1) % AKT.length].id, true);
        try { pano.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      },
      puanYaz: function (akt, puan, max, dogru, yanlis) {
        OTURUM[akt] = { puan: puan, max: max, dogru: dogru, yanlis: yanlis };
        if (!D.enIyi[akt] || puan > D.enIyi[akt]) { D.enIyi[akt] = puan; kaydet(); }
        toplamGuncelle();
      },
      toplamGuncelle: toplamGuncelle
    };
    ac('kartlar', false);
  }

  /* ---------------- ortak parçalar ---------------- */
  function ilerleme(i, n, puan) {
    var yuzde = Math.round((i / n) * 100);
    return h('div', { class: 'kat2-ilerleme' }, [
      h('span', { text: 'Soru ' + Math.min(i + 1, n) + ' / ' + n }),
      h('span', { class: 'kat2-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(n), 'aria-valuenow': String(i), 'aria-label': 'İlerleme' },
        [h('span', { style: 'width:' + yuzde + '%' })]),
      h('span', { class: 'kat2-puan', text: '⭐ ' + puan })
    ]);
  }
  function geriBildirim() { return h('div', { class: 'kat2-geri', role: 'status', 'aria-live': 'polite' }); }
  function gbYaz(kutu, tur, baslik, metin) {
    kutu.className = 'kat2-geri ' + (tur || '');
    kutu.innerHTML = '';
    if (baslik) kutu.appendChild(h('b', { text: baslik + ' ' }));
    if (metin) kutu.appendChild(typeof metin === 'string' ? document.createTextNode(metin) : metin);
  }
  function kavramCipleri(ids, sinif) {
    return h('div', { class: 'kat2-cipler' }, ids.map(function (id) {
      var k = K[id];
      return h('span', { class: 'kat2-cip ' + (sinif || ''), title: k.tanim }, [gorsel(k, 'kucuk'), k.ad]);
    }));
  }
  /* Etkinlik sonu ekranı: puan + kavram bazında durum */
  function sonucEkrani(alan, ctx, akt, puan, max, dogruIds, yanlisIds, yeniden) {
    dogruIds = benzersiz(dogruIds).filter(function (x) { return yanlisIds.indexOf(x) < 0; });
    yanlisIds = benzersiz(yanlisIds);
    ctx.puanYaz(akt, puan, max, dogruIds, yanlisIds);
    var oran = max ? puan / max : 0;
    var yildiz = oran >= 0.85 ? '⭐⭐⭐' : oran >= 0.6 ? '⭐⭐' : '⭐';
    var mesaj = oran >= 0.85 ? 'Harika! Kavramları çok iyi ayırt ediyorsun.' :
      oran >= 0.6 ? 'Güzel gidiyorsun. Aşağıdaki kavramları bir kez daha gözden geçir.' :
        'Biraz daha tekrar seni çok güçlendirecek. Kartlara dönüp tanımları okuyabilirsin.';
    alan.innerHTML = '';
    var kutu = h('div', { class: 'kat2-sonuc', tabindex: '-1' }, [
      h('div', { class: 'kat2-sonuc-yildiz', 'aria-hidden': 'true', text: yildiz }),
      h('p', { class: 'kat2-sonuc-puan', text: 'Puanın: ' + puan + ' / ' + max }),
      h('p', { text: mesaj }),
      dogruIds.length ? h('div', { class: 'kat2-sonuc-grup iyi' }, [h('b', { text: '✅ İlk denemede doğru bildiğin kavramlar (' + dogruIds.length + ')' }), kavramCipleri(dogruIds, 'iyi')]) : null,
      yanlisIds.length ? h('div', { class: 'kat2-sonuc-grup tekrar' }, [
        h('b', { text: '🔁 Tekrar etmen yararlı olan kavramlar (' + yanlisIds.length + ')' }),
        h('ul', { class: 'kat2-tekrar-liste' }, yanlisIds.map(function (id) {
          return h('li', null, [gorsel(K[id], 'kucuk'), h('b', { text: K[id].ad + ': ' }), K[id].tanim]);
        }))
      ]) : h('p', { class: 'kat2-tebrik', text: '🎉 Bu turda hiç yanlışın yok!' }),
      h('div', { class: 'kat2-eylemler' }, [
        h('button', { type: 'button', class: 'kat2-btn ana', onclick: yeniden, text: '🔁 Yeniden oyna (yeni sorular)' }),
        h('button', { type: 'button', class: 'kat2-btn', onclick: ctx.sonraki, text: 'Sonraki etkinlik ➜' }),
        h('button', { type: 'button', class: 'kat2-btn', onclick: function () { ctx.ac('rapor', true); }, text: '📊 Raporum' })
      ])
    ]);
    alan.appendChild(kutu);
    kutu.focus({ preventScroll: true });
  }

  /* =================================================================
     SORU MOTORU — tek seçimli sorular (boşluk, D/Y, test, ipucu, ayırt)
     soru: { kids:[kavram], ust?:Node, govde:String|Node, secenekler:[{etiket, dogru, kid?}],
             aciklama:String, ipuclari?:[...], grupBasligi?:String }
     ================================================================= */
  function soruOyunu(alan, ctx, akt, sorular, yeniden) {
    var i = 0, puan = 0, max = 0, dogruIds = [], yanlisIds = [];
    sorular.forEach(function (s) { max += TAM; s.deneme = 0; s.cozuldu = false; s.acik = 1; });

    function goster() {
      if (i >= sorular.length) { sonucEkrani(alan, ctx, akt, puan, max, dogruIds, yanlisIds, yeniden); return; }
      var s = sorular[i];
      alan.innerHTML = '';
      alan.appendChild(ilerleme(i, sorular.length, puan));
      if (s.grupBasligi) alan.appendChild(s.grupBasligi());
      var soruBas = h('div', { class: 'kat2-soru', tabindex: '-1' });
      if (typeof s.govde === 'string') soruBas.innerHTML = s.govde; else soruBas.appendChild(s.govde);
      alan.appendChild(soruBas);

      var ipKutu = null, ipBtn = null;
      if (s.ipuclari) {
        ipKutu = h('ol', { class: 'kat2-ipuclari', 'aria-live': 'polite' });
        ipBtn = h('button', { type: 'button', class: 'kat2-btn kucuk', onclick: function () {
          if (s.cozuldu || s.acik >= s.ipuclari.length) return;
          s.acik++; ipYaz();
        } });
        var ipYaz = function () {
          ipKutu.innerHTML = '';
          s.ipuclari.slice(0, s.acik).forEach(function (m, n) { ipKutu.appendChild(h('li', null, [h('b', { text: (n + 1) + '. ipucu: ' }), m])); });
          var kalan = s.ipuclari.length - s.acik;
          ipBtn.hidden = kalan <= 0 || s.cozuldu;
          ipBtn.textContent = '💡 Bir ipucu daha aç (alabileceğin puan: ' + soruMax(s, s.acik + 1) + ')';
        };
        alan.appendChild(ipKutu); alan.appendChild(ipBtn); ipYaz();
      }

      var secKutu = h('div', { class: 'kat2-secenekler' + (s.secenekler.length === 2 ? ' iki' : '') });
      var gb = geriBildirim();
      var sonrakiBtn = h('button', { type: 'button', class: 'kat2-btn ana', hidden: true, onclick: function () { i++; goster(); alan.querySelector('.kat2-soru') && alan.querySelector('.kat2-soru').focus({ preventScroll: true }); },
        text: i + 1 < sorular.length ? 'Sonraki soru ➜' : 'Sonucu gör ➜' });
      var gosterBtn = h('button', { type: 'button', class: 'kat2-btn', hidden: true, onclick: function () { coz(null); }, text: '📖 Cevabı göster ve öğren' });

      var butonlar = s.secenekler.map(function (sec, n) {
        var b = h('button', { type: 'button', class: 'kat2-secenek', onclick: function () { sec_(sec, b); } },
          [h('span', { class: 'kat2-harf', 'aria-hidden': 'true', text: 'ABCDE'.charAt(n) }), h('span', { text: sec.etiket })]);
        secKutu.appendChild(b);
        return b;
      });
      alan.appendChild(secKutu);
      alan.appendChild(gb);
      alan.appendChild(h('div', { class: 'kat2-eylemler' }, [gosterBtn, sonrakiBtn]));

      function coz(dogruMu) {
        s.cozuldu = true;
        butonlar.forEach(function (b, n) {
          b.disabled = true;
          if (s.secenekler[n].dogru) b.classList.add('dogru');
        });
        gosterBtn.hidden = true;
        if (ipBtn) ipBtn.hidden = true;
        var dogruEtiket = s.secenekler.filter(function (x) { return x.dogru; })[0].etiket;
        if (dogruMu === null) gbYaz(gb, 'bilgi', '📖 Doğru cevap: ' + dogruEtiket + '.', s.aciklama);
        sonrakiBtn.hidden = false;
        sonrakiBtn.focus({ preventScroll: true });
      }
      function sec_(sec, b) {
        if (s.cozuldu || b.disabled) return;
        if (sec.dogru) {
          var tavan = soruMax(s, s.acik);
          var kazan = s.deneme === 0 ? tavan : Math.floor(tavan / 2);
          puan += kazan;
          if (s.deneme === 0) s.kids.forEach(function (k) { isle(k, true); dogruIds.push(k); });
          b.classList.add('dogru');
          gbYaz(gb, 'iyi', '✔ Doğru! +' + kazan + ' puan.', s.aciklama);
          coz(true);
          alan.querySelector('.kat2-puan').textContent = '⭐ ' + puan;
        } else {
          s.deneme++;
          if (s.deneme === 1) s.kids.forEach(function (k) { isle(k, false); yanlisIds.push(k); });
          b.classList.add('yanlis'); b.disabled = true;
          var bilgi = sec.kid && K[sec.kid] ? '“' + K[sec.kid].ad + '”: ' + K[sec.kid].tanim + ' ' : '';
          var kalan = butonlar.filter(function (x) { return !x.disabled; }).length;
          if (kalan <= 1) {
            gbYaz(gb, 'kotu', '✘ Bu cevap yanlış.', bilgi + 'Doğrusu: ' + s.aciklama);
            coz(false);
          } else {
            gbYaz(gb, 'kotu', '✘ Bu değil.', bilgi + 'Bir daha düşün ve tekrar dene (doğru bulursan ' + Math.floor(soruMax(s, s.acik) / 2) + ' puan) ya da cevabı göster.');
            gosterBtn.hidden = false;
          }
        }
      }
    }
    goster();
  }
  function soruMax(s, acik) {
    if (!s.ipuclari) return TAM;
    return Math.max(4, TAM - (acik - 1) * 3);
  }
  function kavramSecenekleri(id, n) {
    return karistir([{ etiket: K[id].ad, dogru: true, kid: id }].concat(celdirici(id, n).map(function (c) {
      return { etiket: K[c].ad, dogru: false, kid: c };
    })));
  }

  /* =================================================================
     ETKİNLİKLER
     ================================================================= */
  var ETKINLIK = {};

  /* ---------- 1. Kavram kartları ---------- */
  ETKINLIK.kartlar = function (alan, ctx, opt) {
    var filtre = opt.filtre || 'hepsi';
    var sira = V.kavramlar.map(function (k) { return k.id; });
    var ust = h('div', { class: 'kat2-filtre', role: 'group', 'aria-label': 'Kartları süz' });
    var sayac = h('p', { class: 'kat2-sayac', 'aria-live': 'polite' });
    var izgara = h('div', { class: 'kat2-kart-izgara' });
    var filtreler = [{ id: 'hepsi', ad: 'Tümü' }, { id: 'merkez', ad: '🕌 Namaz' }]
      .concat(V.gruplar.map(function (g) { return { id: g.id, ad: g.ikon + ' ' + g.ad }; }))
      .concat([{ id: 'tekrar', ad: '🔁 Tekrar listem' }]);
    filtreler.forEach(function (f) {
      ust.appendChild(h('button', { type: 'button', class: 'kat2-filtre-btn', 'aria-pressed': String(f.id === filtre), onclick: function () { filtre = f.id; ciz(); } , text: f.ad }));
    });
    var eylem = h('div', { class: 'kat2-eylemler sol' }, [
      h('button', { type: 'button', class: 'kat2-btn kucuk', text: '🔀 Karıştır', onclick: function () { sira = karistir(sira); ciz(); } }),
      h('button', { type: 'button', class: 'kat2-btn kucuk', text: '🔄 Hepsini çevir', onclick: function () {
        var hepsi = izgara.querySelectorAll('.kat2-kart'); var ters = !(hepsi[0] && hepsi[0].classList.contains('ters'));
        Array.prototype.forEach.call(hepsi, function (k) { k._cevir(ters); });
      } })
    ]);
    alan.appendChild(ust); alan.appendChild(eylem); alan.appendChild(sayac); alan.appendChild(izgara);

    function ciz() {
      Array.prototype.forEach.call(ust.children, function (b, n) { b.setAttribute('aria-pressed', String(filtreler[n].id === filtre)); });
      izgara.innerHTML = '';
      var liste = sira.filter(function (id) {
        if (filtre === 'hepsi') return true;
        if (filtre === 'tekrar') return zayifMi(id);
        return K[id].grup === filtre;
      });
      if (!liste.length) izgara.appendChild(h('p', { class: 'kat2-bos', text: filtre === 'tekrar' ? 'Tekrar listen boş. Kartlarda “Tekrar edeceğim” dediklerin ve etkinliklerde zorlandığın kavramlar burada toplanır.' : 'Kart yok.' }));
      liste.forEach(function (id) { izgara.appendChild(kart(id)); });
      var ogr = Object.keys(D.ogrendim).filter(function (x) { return D.ogrendim[x] && K[x]; }).length;
      sayac.textContent = '✔ Öğrendim dediğin kart: ' + ogr + ' / ' + V.kavramlar.length + ' · Gösterilen: ' + liste.length;
    }
    function kart(id) {
      var k = K[id];
      var renk = k.grup === 'merkez' ? '#5b21b6' : grupRenk(k);
      var grupAd = k.grup === 'merkez' ? 'Ünitenin merkezi' : G[k.grup].ad;
      var on = h('span', { class: 'kat2-kart-on' }, [
        gorsel(k, 'buyuk'),
        h('span', { class: 'kat2-kart-ad', text: k.ad }),
        h('span', { class: 'kat2-kart-grup', text: grupAd + (k.hukum ? ' · ' + HUKUM[k.hukum] : '') }),
        h('span', { class: 'kat2-kart-ipucu', text: 'Çevir ↻' })
      ]);
      var arka = h('span', { class: 'kat2-kart-arka', hidden: true }, [
        h('span', { class: 'kat2-kart-ad kucuk', text: k.ad }),
        h('span', { class: 'kat2-kart-tanim', text: k.tanim }),
        h('span', { class: 'kat2-kart-ornek' }, [h('b', { text: 'Örnek: ' }), k.ornek])
      ]);
      var cevir = h('button', { type: 'button', class: 'kat2-kart-cevir', 'aria-pressed': 'false', 'aria-label': k.ad + ' kartı. Tanımı görmek için çevir.' }, [on, arka]);
      var kutu = h('div', { class: 'kat2-kart', style: '--kat2-renk:' + renk });
      kutu._cevir = function (t) {
        kutu.classList.toggle('ters', t); on.hidden = t; arka.hidden = !t;
        cevir.setAttribute('aria-pressed', String(t));
      };
      cevir.addEventListener('click', function () { kutu._cevir(!kutu.classList.contains('ters')); });
      var ogrBtn = h('button', { type: 'button', class: 'kat2-mini', 'aria-pressed': String(!!D.ogrendim[id]), text: '✔ Öğrendim' });
      var tekBtn = h('button', { type: 'button', class: 'kat2-mini', 'aria-pressed': String(!!D.tekrar[id]), text: '↻ Tekrar edeceğim' });
      ogrBtn.addEventListener('click', function () {
        D.ogrendim[id] = !D.ogrendim[id]; if (D.ogrendim[id]) D.tekrar[id] = false; kaydet(); ciz();
      });
      tekBtn.addEventListener('click', function () {
        D.tekrar[id] = !D.tekrar[id]; if (D.tekrar[id]) D.ogrendim[id] = false; kaydet(); ciz();
      });
      kutu.appendChild(cevir);
      kutu.appendChild(h('div', { class: 'kat2-kart-alt' }, [ogrBtn, tekBtn]));
      return kutu;
    }
    ciz();
  };

  /* ---------- 2–3. Eşleştirme (tanım / örnek) ---------- */
  function eslestirme(tur) {
    return function (alan, ctx) {
      var akt = tur;
      var ids = uyumluSec(6, karistir(V.kavramlar.map(function (k) { return k.id; })));
      var metinler = karistir(ids);
      var secK = null, secM = null, eslesen = {}, hatali = {}, puan = 0, dogruIds = [], yanlisIds = [];
      var max = ids.length * TAM;

      alan.innerHTML = '';
      var bas = h('div', { class: 'kat2-ilerleme' });
      var kavramKutu = h('div', { class: 'kat2-es-kavramlar', role: 'group', 'aria-label': 'Kavramlar' });
      var metinKutu = h('div', { class: 'kat2-es-metinler', role: 'group', 'aria-label': tur === 'tanim' ? 'Tanımlar' : 'Örnekler' });
      var gb = geriBildirim();
      var yardim = h('button', { type: 'button', class: 'kat2-btn kucuk', text: '🆘 Takıldım: bir eşleşmeyi göster', onclick: birGoster });
      alan.appendChild(bas);
      alan.appendChild(h('p', { class: 'kat2-yonerge', text: '1) Yukarıdan bir kavram seç. 2) Aşağıdan onun ' + (tur === 'tanim' ? 'tanımını' : 'örneğini') + ' seç.' }));
      alan.appendChild(kavramKutu); alan.appendChild(metinKutu); alan.appendChild(gb);
      alan.appendChild(h('div', { class: 'kat2-eylemler' }, [yardim]));

      var kBtn = {}, mBtn = {};
      ids.forEach(function (id) {
        var b = h('button', { type: 'button', class: 'kat2-es-kavram', 'aria-pressed': 'false', style: '--kat2-renk:' + grupRenk(K[id]), onclick: function () { kavramSec(id); } },
          [gorsel(K[id], 'kucuk'), h('span', { text: K[id].ad })]);
        kBtn[id] = b; kavramKutu.appendChild(b);
      });
      metinler.forEach(function (id) {
        var b = h('button', { type: 'button', class: 'kat2-es-metin', 'aria-pressed': 'false', onclick: function () { metinSec(id); } },
          [h('span', { text: tur === 'tanim' ? K[id].tanim : K[id].ornek })]);
        mBtn[id] = b; metinKutu.appendChild(b);
      });
      basYaz();

      function basYaz() {
        var n = Object.keys(eslesen).length;
        bas.innerHTML = '';
        bas.appendChild(h('span', { text: 'Eşleşen: ' + n + ' / ' + ids.length }));
        bas.appendChild(h('span', { class: 'kat2-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(ids.length), 'aria-valuenow': String(n), 'aria-label': 'İlerleme' }, [h('span', { style: 'width:' + Math.round(n / ids.length * 100) + '%' })]));
        bas.appendChild(h('span', { class: 'kat2-puan', text: '⭐ ' + puan }));
      }
      function isaretle() {
        ids.forEach(function (id) {
          kBtn[id].setAttribute('aria-pressed', String(secK === id));
          mBtn[id].setAttribute('aria-pressed', String(secM === id));
        });
      }
      function kavramSec(id) { if (eslesen[id]) return; secK = id; isaretle(); if (secM) dene(); else gbYaz(gb, '', '“' + K[id].ad + '” seçildi.', 'Şimdi aşağıdan ' + (tur === 'tanim' ? 'tanımını' : 'örneğini') + ' seç.'); }
      function metinSec(id) { if (eslesen[id]) return; secM = id; isaretle(); if (secK) dene(); else gbYaz(gb, '', 'Metin seçildi.', 'Şimdi yukarıdan uyan kavramı seç.'); }
      function kilitle(id) {
        eslesen[id] = true;
        kBtn[id].disabled = true; mBtn[id].disabled = true;
        kBtn[id].classList.add('dogru'); mBtn[id].classList.add('dogru');
        mBtn[id].insertBefore(h('b', { class: 'kat2-es-etiket', text: K[id].ad + ' ✔' }), mBtn[id].firstChild);
      }
      function dene() {
        var k = secK, m = secM; secK = secM = null; isaretle();
        if (k === m) {
          var kazan = hatali[k] ? YARIM : TAM;
          puan += kazan;
          if (!hatali[k]) { isle(k, true); dogruIds.push(k); }
          kilitle(k);
          gbYaz(gb, 'iyi', '✔ Doğru eşleşme! +' + kazan, K[k].ad + ': ' + K[k].tanim);
        } else {
          if (!hatali[k]) { hatali[k] = true; isle(k, false); yanlisIds.push(k); }
          kBtn[k].classList.add('salla'); mBtn[m].classList.add('salla');
          setTimeout(function () { kBtn[k].classList.remove('salla'); mBtn[m].classList.remove('salla'); }, 450);
          gbYaz(gb, 'kotu', '✘ Eşleşmedi.', 'İpucu: ' + K[k].ad + ' → ' + K[k].ipuclari[1] + ' Tekrar dene.');
        }
        basYaz(); bitti();
      }
      function birGoster() {
        var kalan = ids.filter(function (id) { return !eslesen[id]; });
        if (!kalan.length) return;
        var id = (secK && !eslesen[secK]) ? secK : kalan[0];
        if (!hatali[id]) { hatali[id] = true; isle(id, false); yanlisIds.push(id); }
        secK = secM = null; isaretle();
        kilitle(id);
        gbYaz(gb, 'bilgi', '📖 ' + K[id].ad + ' (puan yok):', tur === 'tanim' ? K[id].tanim : K[id].ornek + ' → ' + K[id].tanim);
        basYaz(); bitti();
      }
      function bitti() {
        if (Object.keys(eslesen).length < ids.length) return;
        setTimeout(function () {
          sonucEkrani(alan, ctx, akt, puan, max, dogruIds, yanlisIds, function () { ETKINLIK[akt](alan, ctx, {}); });
        }, 900);
      }
    };
  }
  ETKINLIK.tanim = eslestirme('tanim');
  ETKINLIK.ornek = eslestirme('ornek');

  /* ---------- 4. Boşluk doldurma ---------- */
  ETKINLIK.bosluk = function (alan, ctx) {
    var ids = karistir(V.kavramlar.map(function (k) { return k.id; })).slice(0, 8);
    var sorular = ids.map(function (id) {
      var k = K[id];
      var parca = k.bosluk.split('___');
      var govde = h('p', { class: 'kat2-cumle' }, [parca[0], h('span', { class: 'kat2-bosluk', 'aria-label': 'boşluk', text: '……' }), parca[1] || '']);
      return { kids: [id], govde: govde, secenekler: kavramSecenekleri(id, 3), aciklama: k.ad + ': ' + k.tanim };
    });
    soruOyunu(alan, ctx, 'bosluk', sorular, function () { ETKINLIK.bosluk(alan, ctx); });
  };

  /* ---------- 5. Doğru–yanlış ---------- */
  ETKINLIK.dy = function (alan, ctx) {
    var dogrular = karistir(V.dy.filter(function (x) { return x.d; })).slice(0, 4);
    var yanlislar = karistir(V.dy.filter(function (x) { return !x.d; })).slice(0, 4);
    var sorular = karistir(dogrular.concat(yanlislar)).map(function (x) {
      return {
        kids: [x.k],
        govde: h('div', null, [h('p', { class: 'kat2-ifade', text: '“' + x.m + '”' }), h('p', { class: 'kat2-kucuk-yazi', text: 'Bu ifade doğru mu, yanlış mı?' })]),
        secenekler: [{ etiket: '✔ Doğru', dogru: x.d }, { etiket: '✘ Yanlış', dogru: !x.d }],
        aciklama: x.d ? 'İfade doğru. ' + K[x.k].ad + ': ' + K[x.k].tanim : 'İfade yanlış. ' + x.a
      };
    });
    soruOyunu(alan, ctx, 'dy', sorular, function () { ETKINLIK.dy(alan, ctx); });
  };

  /* ---------- 6. Kısa test (çoktan seçmeli) ---------- */
  function tanimSorusu(id, ters) {
    var k = K[id];
    if (!ters) {
      return { kids: [id], govde: h('div', null, [h('p', { class: 'kat2-kucuk-yazi', text: 'Aşağıdaki tanım hangi kavrama aittir?' }), h('p', { class: 'kat2-ifade', text: '“' + k.tanim + '”' })]),
        secenekler: kavramSecenekleri(id, 3), aciklama: k.ad + ': ' + k.tanim };
    }
    var sec = karistir([{ etiket: k.tanim, dogru: true }].concat(celdirici(id, 3).map(function (c) { return { etiket: K[c].tanim, dogru: false, kid: c }; })));
    return { kids: [id], govde: h('div', { class: 'kat2-soru-gorselli' }, [gorsel(k, 'orta'), h('p', { class: 'kat2-ifade', text: '“' + k.ad + '” kavramının doğru tanımı hangisidir?' })]),
      secenekler: sec, aciklama: k.ad + ': ' + k.tanim };
  }
  ETKINLIK.test = function (alan, ctx, opt) {
    var sorular;
    if (opt.sadece && opt.sadece.length) {
      sorular = karistir(opt.sadece).slice(0, 10).map(function (id, n) { return tanimSorusu(id, n % 2 === 1); });
    } else {
      var el = karistir(V.test).slice(0, 4).map(function (x) {
        return { kids: [x.k], govde: h('p', { class: 'kat2-ifade', text: x.s }),
          secenekler: karistir(x.sec).map(function (s) { return { etiket: s, dogru: s === x.d }; }), aciklama: x.a };
      });
      var kullanilan = el.map(function (s) { return s.kids[0]; });
      var oto = karistir(V.kavramlar.map(function (k) { return k.id; }).filter(function (id) { return kullanilan.indexOf(id) < 0; }))
        .slice(0, 4).map(function (id, n) { return tanimSorusu(id, n % 2 === 0); });
      sorular = karistir(el.concat(oto));
    }
    soruOyunu(alan, ctx, 'test', sorular, function () { ETKINLIK.test(alan, ctx, opt); });
  };

  /* ---------- 7. İpucundan kavramı bul ---------- */
  ETKINLIK.ipucu = function (alan, ctx) {
    var ids = karistir(V.kavramlar.map(function (k) { return k.id; })).slice(0, 6);
    var sorular = ids.map(function (id) {
      return { kids: [id], ipuclari: K[id].ipuclari,
        govde: h('p', { class: 'kat2-ifade', text: '🔍 Ben hangi kavramım?' }),
        secenekler: kavramSecenekleri(id, 3), aciklama: K[id].ad + ': ' + K[id].tanim };
    });
    soruOyunu(alan, ctx, 'ipucu', sorular, function () { ETKINLIK.ipucu(alan, ctx); });
  };

  /* ---------- 8. Ayırt et (benzerlik–farklılık) ---------- */
  ETKINLIK.ayirt = function (alan, ctx) {
    var setler = karistir(V.ayirt).slice(0, 3);
    var sorular = [];
    setler.forEach(function (st) {
      var aAd = st.grupSoru ? st.aAd : K[st.a].ad, bAd = st.grupSoru ? st.bAd : K[st.b].ad;
      var baslik = function () {
        var kart = function (id, ad, renk, ikon) {
          return h('div', { class: 'kat2-ayirt-kart', style: '--kat2-renk:' + renk }, [
            id ? gorsel(K[id], 'orta') : h('span', { class: 'kat2-gorsel orta', 'aria-hidden': 'true', text: ikon }),
            h('b', { text: ad })]);
        };
        return h('div', { class: 'kat2-ayirt-bas' }, [
          st.grupSoru ? kart(null, aAd, G.hazirlik.renk, '🧰') : kart(st.a, aAd, grupRenk(K[st.a])),
          h('span', { class: 'kat2-vs', 'aria-hidden': 'true', text: 'mi?' }),
          st.grupSoru ? kart(null, bAd, G.kilinis.renk, '🧎') : kart(st.b, bAd, grupRenk(K[st.b]))
        ]);
      };
      karistir(st.ifadeler).forEach(function (f) {
        var kids = st.grupSoru ? [f.k] : (f.c === 'a' ? [st.a] : f.c === 'b' ? [st.b] : [st.a, st.b]);
        var secenekler = [{ etiket: aAd, dogru: f.c === 'a' }, { etiket: bAd, dogru: f.c === 'b' }];
        if (!st.grupSoru) secenekler.push({ etiket: 'İkisi de', dogru: f.c === 'ikisi' });
        var aciklama = st.grupSoru
          ? K[f.k].ad + ' ' + (f.c === 'a' ? 'namaza başlamadan önce yerine getirilen bir hazırlık şartıdır.' : 'namazın içinde yerine getirilen bir kılınış şartıdır.') + ' (' + K[f.k].tanim + ')'
          : K[st.a].ad + ': ' + K[st.a].tanim + ' — ' + K[st.b].ad + ': ' + K[st.b].tanim;
        sorular.push({ kids: kids, grupBasligi: baslik,
          govde: h('p', { class: 'kat2-ifade', text: st.grupSoru ? '“' + f.m + '” hangisidir?' : '“' + f.m + '” Bu ifade hangisine uyar?' }),
          secenekler: secenekler, aciklama: aciklama });
      });
    });
    soruOyunu(alan, ctx, 'ayirt', sorular, function () { ETKINLIK.ayirt(alan, ctx); });
  };

  /* ---------- 9. Yanlış eşleştirmeyi bul ve düzelt ---------- */
  ETKINLIK.duzelt = function (alan, ctx) {
    var TUR = 4, tur = 0, puan = 0, max = 0, dogruIds = [], yanlisIds = [];
    function yeniTur() {
      if (tur >= TUR) { sonucEkrani(alan, ctx, 'duzelt', puan, max, dogruIds, yanlisIds, function () { ETKINLIK.duzelt(alan, ctx); }); return; }
      var ids = uyumluSec(5, karistir(V.kavramlar.map(function (k) { return k.id; })));
      var yanlisSay = Math.random() < 0.5 ? 1 : 2;
      var hedef = karistir(ids.map(function (_, n) { return n; })).slice(0, yanlisSay);
      /* her satır: kavram + gösterilen tanımın sahibi */
      var satirlar = ids.map(function (id) { return { id: id, sahip: id }; });
      if (yanlisSay === 2) {
        satirlar[hedef[0]].sahip = ids[hedef[1]];
        satirlar[hedef[1]].sahip = ids[hedef[0]];
      } else {
        var dis = uyumluSec(1, karistir(V.kavramlar.map(function (k) { return k.id; }).filter(function (x) {
          return ids.every(function (y) { return !ayriMi(x, y); });
        })));
        satirlar[hedef[0]].sahip = dis[0];
      }
      max += yanlisSay * TAM;
      var deneme = 0, isaret = {}, asama = 1, duzeltilecek = [], hata = {};

      alan.innerHTML = '';
      alan.appendChild(ilerleme(tur, TUR, puan));
      alan.lastChild.firstChild.textContent = 'Tur ' + (tur + 1) + ' / ' + TUR;
      var yon = h('p', { class: 'kat2-yonerge', tabindex: '-1', text: 'Bu listede en az bir yanlış eşleştirme var. Yanlış olduğunu düşündüğün satırlara dokun (✘ olarak işaretlenir), sonra “Kontrol et”e bas.' });
      alan.appendChild(yon);
      var liste = h('ul', { class: 'kat2-duzelt-liste' });
      var satirBtn = satirlar.map(function (s, n) {
        var b = h('button', { type: 'button', class: 'kat2-duzelt-satir', 'aria-pressed': 'false', onclick: function () {
          if (asama !== 1) return;
          isaret[n] = !isaret[n]; b.setAttribute('aria-pressed', String(!!isaret[n]));
        } }, [gorsel(K[s.id], 'kucuk'), h('b', { text: K[s.id].ad }), h('span', { class: 'kat2-ok', 'aria-hidden': 'true', text: '→' }),
          h('span', { class: 'kat2-duzelt-tanim', text: K[s.sahip].tanim }), h('span', { class: 'kat2-durum', 'aria-hidden': 'true' })]);
        liste.appendChild(h('li', null, [b]));
        return b;
      });
      alan.appendChild(liste);
      var gb = geriBildirim();
      var kontrol = h('button', { type: 'button', class: 'kat2-btn ana', text: '✔ Kontrol et', onclick: kontrolEt });
      var goster = h('button', { type: 'button', class: 'kat2-btn', hidden: true, text: '📖 Yanlışları göster', onclick: function () { yanlislariAc(false); } });
      var duzeltAlan = h('div', { class: 'kat2-duzelt-alan' });
      var ileri = h('button', { type: 'button', class: 'kat2-btn ana', hidden: true, text: tur + 1 < TUR ? 'Sonraki tur ➜' : 'Sonucu gör ➜', onclick: function () { tur++; yeniTur(); var y = alan.querySelector('.kat2-yonerge'); if (y) y.focus({ preventScroll: true }); } });
      alan.appendChild(gb); alan.appendChild(duzeltAlan);
      alan.appendChild(h('div', { class: 'kat2-eylemler' }, [kontrol, goster, ileri]));

      function kontrolEt() {
        if (asama !== 1) return;
        if (!Object.keys(isaret).some(function (n) { return isaret[n]; })) { gbYaz(gb, 'kotu', 'Henüz bir satır seçmedin.', 'Yanlış olduğunu düşündüğün satıra dokun.'); return; }
        var kacan = hedef.filter(function (n) { return !isaret[n]; });
        var fazla = Object.keys(isaret).filter(function (n) { return isaret[n] && hedef.indexOf(+n) < 0; });
        if (!kacan.length && !fazla.length) { yanlislariAc(deneme === 0); return; }
        deneme++;
        var m = (kacan.length ? 'Bulamadığın ' + kacan.length + ' yanlış var. ' : '') + (fazla.length ? fazla.length + ' satırı yanlış sandın ama o eşleşme doğru. ' : '');
        if (deneme === 1) {
          fazla.forEach(function (n) { satirBtn[n].classList.add('salla'); });
          setTimeout(function () { fazla.forEach(function (n) { satirBtn[n].classList.remove('salla'); }); }, 450);
          gbYaz(gb, 'kotu', '✘ Tam değil.', m + 'Tanımları kavramın adıyla tekrar karşılaştır ve yeniden dene.');
          goster.hidden = false;
        } else {
          gbYaz(gb, 'kotu', '✘ Yine tam değil.', m);
          yanlislariAc(false);
        }
      }
      function yanlislariAc(ilkte) {
        asama = 2; kontrol.hidden = true; goster.hidden = true;
        satirBtn.forEach(function (b, n) {
          b.disabled = true;
          if (hedef.indexOf(n) >= 0) b.classList.add('yanlis'); else b.classList.add('dogru');
          b.querySelector('.kat2-durum').textContent = hedef.indexOf(n) >= 0 ? '✘' : '✔';
        });
        if (ilkte) { puan += hedef.length * YARIM; gbYaz(gb, 'iyi', '✔ Yanlışların hepsini buldun! +' + (hedef.length * YARIM), 'Şimdi her yanlış tanımı doğru kavrama bağla.'); }
        else gbYaz(gb, 'bilgi', 'Kırmızı satırlar yanlış eşleştirilmiş.', 'Şimdi her yanlış tanımı doğru kavrama bağla.');
        duzeltilecek = hedef.slice();
        sonrakiDuzelt(ilkte);
      }
      function sonrakiDuzelt(ilkte) {
        duzeltAlan.innerHTML = '';
        if (!duzeltilecek.length) {
          ileri.hidden = false; ileri.focus({ preventScroll: true });
          alan.querySelector('.kat2-puan').textContent = '⭐ ' + puan;
          return;
        }
        var n = duzeltilecek[0], s = satirlar[n];
        var adaylar = karistir(benzersiz(ids.concat([s.sahip]))).slice(0, 6);
        if (adaylar.indexOf(s.sahip) < 0) adaylar[0] = s.sahip;
        duzeltAlan.appendChild(h('p', { class: 'kat2-ifade' }, [h('b', { text: '🛠️ Düzelt: ' }), '“' + K[s.sahip].tanim + '” tanımı aslında hangi kavrama aittir?']));
        var kutu = h('div', { class: 'kat2-secenekler' });
        adaylar.forEach(function (c) {
          var b = h('button', { type: 'button', class: 'kat2-secenek', onclick: function () {
            if (b.disabled || kutu.dataset.bitti) return;
            if (c === s.sahip) {
              kutu.dataset.bitti = '1';
              Array.prototype.forEach.call(kutu.children, function (x) { x.disabled = true; });
              b.classList.add('dogru');
              var kazan = hata[n] ? 0 : YARIM; puan += kazan;
              var tamam = ilkte && !hata[n];
              (tamam ? dogruIds : yanlisIds).push(s.sahip);
              isle(s.sahip, tamam);
              if (!tamam) { yanlisIds.push(s.id); isle(s.id, false); } else { dogruIds.push(s.id); }
              satirBtn[n].querySelector('.kat2-duzelt-tanim').textContent = K[s.id].tanim;
              satirBtn[n].classList.remove('yanlis'); satirBtn[n].classList.add('duzeldi');
              satirBtn[n].querySelector('.kat2-durum').textContent = '🛠️✔';
              gbYaz(gb, 'iyi', '✔ Düzeltildi' + (kazan ? ' +' + kazan : '') + '.', K[s.sahip].ad + ': ' + K[s.sahip].tanim + ' Satırdaki “' + K[s.id].ad + '” kavramının doğru tanımı da yerine kondu.');
              duzeltilecek.shift();
              setTimeout(function () { sonrakiDuzelt(ilkte); }, 300);
            } else {
              hata[n] = true; b.disabled = true; b.classList.add('yanlis');
              gbYaz(gb, 'kotu', '✘ Bu değil.', '“' + K[c].ad + '”: ' + K[c].tanim + ' Tekrar dene.');
            }
          } }, [gorsel(K[c], 'kucuk'), h('span', { text: K[c].ad })]);
          kutu.appendChild(b);
        });
        duzeltAlan.appendChild(kutu);
      }
    }
    yeniTur();
  };

  /* ---------- 10. Kavram haritası ---------- */
  var BAGLAR = [
    { ad: 'Temizlik → hazırlık şartı', zincir: [['abdest', 'gusul', 'teyemmum'], ['hadesten']], not: 'Abdest, gusül ve teyemmüm, hadesten taharet şartını yerine getirir.' },
    { ad: 'Hareketler → rekât', zincir: [['kiyam', 'kiraat', 'ruku', 'secde'], ['rekat']], not: 'Bir rekât; kıyam, kıraat, rükû ve iki secdeden oluşur.' },
    { ad: 'Çağrılar', zincir: [['ezan'], ['vakit']], not: 'Ezan, namaz vaktinin girdiğini duyurur.' },
    { ad: 'Cemaatle namaz', zincir: [['kamet'], ['cemaat'], ['imam']], not: 'Kamet, farz namazın başlayacağını cemaate haber verir; cemaat imama uyar.' },
    { ad: 'Cuma namazı', zincir: [['cuma'], ['imam'], ['minber'], ['hutbe']], not: 'Cuma namazında imam minbere çıkıp hutbe okur.' },
    { ad: 'Hüküm → çeşit', zincir: [['farz'], ['cuma', 'cenaze']], not: 'Beş vakit namazın farzları, cuma ve cenaze namazı farzdır.' },
    { ad: 'Hüküm → çeşit', zincir: [['vacip'], ['vitir', 'bayram']], not: 'Vitir ve bayram namazları vaciptir (ders kitabına göre).' },
    { ad: 'Hüküm → çeşit', zincir: [['nafile'], ['teravih', 'teheccut']], not: 'Farzların öncesi/sonrasındaki sünnetler, teravih ve teheccüt nafile (sünnet) namazlardır.' },
    { ad: 'Son oturuş → dua', zincir: [['kade'], ['tahiyyat'], ['sehadet']], not: 'Son oturuşta Tahiyyat duası okunur; dua kelime-i şehadetle biter.' },
    { ad: 'Son oturuş → selam', zincir: [['kade'], ['selam']], not: 'Namaz tekbirle başlar, selamla biter.' },
    { ad: 'Abdestin parçası', zincir: [['mesh'], ['abdest']], not: 'Abdestte baş, kulaklar ve boyun meshedilir.' },
    { ad: 'Beş vakit', zincir: [['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'], ['farz']], not: 'Beş vakit namazın farzları farzdır: sabah 2, öğle 4, ikindi 4, akşam 3, yatsı 4 rekât.' },
    { ad: 'Yatsıdan sonra', zincir: [['yatsi'], ['vitir']], not: 'Yatsı namazından sonra vitir namazı kılınır.' },
    { ad: 'Camide cemaat', zincir: [['cami'], ['kamet'], ['saf'], ['cemaat']], not: 'Camide kamet okununca cemaat imamın arkasında saf tutar.' }
  ];
  ETKINLIK.harita = function (alan, ctx, opt) {
    var mod = opt.mod || 'kesfet';
    alan.innerHTML = '';
    var modlar = h('div', { class: 'kat2-filtre', role: 'group', 'aria-label': 'Harita modu' }, [
      h('button', { type: 'button', class: 'kat2-filtre-btn', 'aria-pressed': String(mod === 'kesfet'), text: '🔭 Keşfet', onclick: function () { ETKINLIK.harita(alan, ctx, { mod: 'kesfet' }); } }),
      h('button', { type: 'button', class: 'kat2-filtre-btn', 'aria-pressed': String(mod === 'yerlestir'), text: '🧲 Yerleştir (oyun)', onclick: function () { ETKINLIK.harita(alan, ctx, { mod: 'yerlestir' }); } })
    ]);
    alan.appendChild(modlar);
    if (mod === 'kesfet') haritaKesfet(alan); else haritaYerlestir(alan, ctx);
  };
  function haritaKesfet(alan) {
    var bilgi = h('div', { class: 'kat2-harita-bilgi', 'aria-live': 'polite' }, [h('p', { text: '👆 Bir kavrama dokun; tanımı ve örneği burada görünsün.' })]);
    function bilgiGoster(id) {
      var k = K[id];
      bilgi.innerHTML = '';
      bilgi.appendChild(h('div', { class: 'kat2-harita-bilgi-ic', style: '--kat2-renk:' + (k.grup === 'merkez' ? '#5b21b6' : grupRenk(k)) }, [
        gorsel(k, 'orta'),
        h('div', null, [h('b', { text: k.ad + (k.hukum ? ' (' + HUKUM[k.hukum] + ')' : '') }), h('p', { text: k.tanim }), h('p', { class: 'kat2-kucuk-yazi' }, [h('b', { text: 'Örnek: ' }), k.ornek])])
      ]));
    }
    var cip = function (id) {
      return h('button', { type: 'button', class: 'kat2-harita-cip', onclick: function () { bilgiGoster(id); } }, [gorsel(K[id], 'kucuk'), h('span', { text: K[id].ad }),
        K[id].hukum ? h('small', { class: 'kat2-hukum ' + K[id].hukum, text: HUKUM[K[id].hukum] }) : null]);
    };
    var harita = h('div', { class: 'kat2-harita' });
    harita.appendChild(h('div', { class: 'kat2-harita-merkez' }, [
      h('button', { type: 'button', class: 'kat2-harita-merkez-btn', onclick: function () { bilgiGoster('namaz'); } }, [gorsel(K.namaz, 'orta'), h('b', { text: 'NAMAZ' })])
    ]));
    var izgara = h('div', { class: 'kat2-harita-izgara' });
    V.gruplar.forEach(function (g) {
      var ids = V.kavramlar.filter(function (k) { return k.grup === g.id; }).map(function (k) { return k.id; });
      izgara.appendChild(h('div', { class: 'kat2-harita-grup', style: '--kat2-renk:' + g.renk }, [
        h('span', { class: 'kat2-harita-bag', text: '↓ ' + g.bag }),
        h('b', { class: 'kat2-harita-grup-ad' }, [h('span', { 'aria-hidden': 'true', text: g.ikon + ' ' }), g.ad]),
        h('div', { class: 'kat2-harita-cipler' }, ids.map(cip))
      ]));
    });
    harita.appendChild(izgara);
    alan.appendChild(harita);
    alan.appendChild(bilgi);
    alan.appendChild(h('h4', { class: 'kat2-ara-baslik', text: '🔗 Kavramlar arasındaki bağlar' }));
    alan.appendChild(h('div', { class: 'kat2-baglar' }, BAGLAR.map(function (b) {
      var satir = h('div', { class: 'kat2-bag-zincir' });
      b.zincir.forEach(function (halka, n) {
        if (n) satir.appendChild(h('span', { class: 'kat2-ok', 'aria-hidden': 'true', text: '➜' }));
        satir.appendChild(h('span', { class: 'kat2-bag-halka' }, halka.map(cip)));
      });
      return h('div', { class: 'kat2-bag' }, [satir, h('p', { class: 'kat2-kucuk-yazi', text: b.not })]);
    })));
  }
  function haritaYerlestir(alan, ctx) {
    var ids = karistir(V.kavramlar.filter(function (k) { return k.grup !== 'merkez'; }).map(function (k) { return k.id; })).slice(0, 10);
    var i = 0, puan = 0, max = ids.length * TAM, dogruIds = [], yanlisIds = [], deneme = 0, cozuldu = false;
    var ust = h('div');
    var kart = h('div', { class: 'kat2-yer-kart', tabindex: '-1' });
    var gb = geriBildirim();
    var kutular = h('div', { class: 'kat2-yer-kutular', role: 'group', 'aria-label': 'Gruplar' });
    var sonraki = h('button', { type: 'button', class: 'kat2-btn ana', hidden: true, onclick: function () { i++; ciz(); } });
    var goster = h('button', { type: 'button', class: 'kat2-btn', hidden: true, text: '📖 Cevabı göster', onclick: function () { coz(null); } });
    alan.appendChild(ust);
    alan.appendChild(h('p', { class: 'kat2-yonerge', text: 'Kartta yazan kavram haritanın hangi dalına aittir? Doğru gruba dokun.' }));
    alan.appendChild(kart); alan.appendChild(kutular); alan.appendChild(gb);
    alan.appendChild(h('div', { class: 'kat2-eylemler' }, [goster, sonraki]));
    var kutuBtn = {}, kutuIc = {};
    V.gruplar.forEach(function (g) {
      kutuIc[g.id] = h('span', { class: 'kat2-yer-ic' });
      kutuBtn[g.id] = h('button', { type: 'button', class: 'kat2-yer-kutu', style: '--kat2-renk:' + g.renk, onclick: function () { sec(g.id); } },
        [h('b', null, [h('span', { 'aria-hidden': 'true', text: g.ikon + ' ' }), g.ad]), kutuIc[g.id]]);
      kutular.appendChild(kutuBtn[g.id]);
    });
    function ciz() {
      if (i >= ids.length) { sonucEkrani(alan, ctx, 'harita', puan, max, dogruIds, yanlisIds, function () { ETKINLIK.harita(alan, ctx, { mod: 'yerlestir' }); }); return; }
      deneme = 0; cozuldu = false;
      ust.innerHTML = ''; ust.appendChild(ilerleme(i, ids.length, puan));
      var k = K[ids[i]];
      kart.innerHTML = ''; kart.appendChild(gorsel(k, 'orta')); kart.appendChild(h('b', { text: k.ad }));
      Object.keys(kutuBtn).forEach(function (g) { kutuBtn[g].disabled = false; kutuBtn[g].classList.remove('yanlis', 'dogru'); });
      gbYaz(gb, '', '', '');
      sonraki.hidden = true; goster.hidden = true;
      sonraki.textContent = i + 1 < ids.length ? 'Sonraki kavram ➜' : 'Sonucu gör ➜';
      kart.focus({ preventScroll: true });
    }
    function coz(dogruMu) {
      cozuldu = true;
      var id = ids[i], k = K[id];
      Object.keys(kutuBtn).forEach(function (g) { kutuBtn[g].disabled = true; });
      kutuBtn[k.grup].classList.add('dogru');
      kutuIc[k.grup].appendChild(h('span', { class: 'kat2-yer-yerlesen', text: k.ad }));
      if (dogruMu === null) gbYaz(gb, 'bilgi', '📖 ' + k.ad + ' → ' + G[k.grup].ad + '.', k.tanim);
      goster.hidden = true; sonraki.hidden = false; sonraki.focus({ preventScroll: true });
      ust.querySelector('.kat2-puan').textContent = '⭐ ' + puan;
    }
    function sec(g) {
      if (cozuldu) return;
      var id = ids[i], k = K[id];
      if (g === k.grup) {
        var kazan = deneme === 0 ? TAM : YARIM; puan += kazan;
        if (deneme === 0) { isle(id, true); dogruIds.push(id); }
        gbYaz(gb, 'iyi', '✔ Doğru! +' + kazan, k.ad + ' → ' + G[k.grup].ad + '. ' + k.tanim);
        coz(true);
      } else {
        deneme++;
        if (deneme === 1) { isle(id, false); yanlisIds.push(id); }
        kutuBtn[g].disabled = true; kutuBtn[g].classList.add('yanlis');
        gbYaz(gb, 'kotu', '✘ Bu dal değil.', 'İpucu: ' + k.ipuclari[0] + ' ' + k.ipuclari[1] + ' Tekrar dene.');
        goster.hidden = false;
      }
    }
    ciz();
  }

  /* ---------- 11. Rapor ---------- */
  ETKINLIK.rapor = function (alan, ctx) {
    var guclu = [], zayif = [], hic = [];
    V.kavramlar.forEach(function (k) {
      if (zayifMi(k.id)) zayif.push(k.id);
      else if (gucluMu(k.id)) guclu.push(k.id);
      else if (!D.kayit[k.id]) hic.push(k.id);
      else guclu.push(k.id);
    });
    var satirlar = AKT.filter(function (a) { return a.id !== 'kartlar' && a.id !== 'rapor'; }).map(function (a) {
      var o = OTURUM[a.id];
      return h('tr', null, [h('th', { scope: 'row' }, [a.ikon + ' ' + a.ad]),
        h('td', { text: o ? o.puan + ' / ' + o.max : '—' }),
        h('td', { text: D.enIyi[a.id] !== undefined ? String(D.enIyi[a.id]) : '—' }),
        h('td', null, [h('button', { type: 'button', class: 'kat2-btn kucuk', text: o ? 'Tekrar oyna' : 'Başla', onclick: function () { ctx.ac(a.id, true); } })])]);
    });
    var tablo = h('table', { class: 'kat2-tablo' }, [
      h('caption', { text: 'Etkinlik puanların' }),
      h('thead', null, [h('tr', null, [h('th', { scope: 'col', text: 'Etkinlik' }), h('th', { scope: 'col', text: 'Bu oturum' }), h('th', { scope: 'col', text: 'En iyi' }), h('th', { scope: 'col', html: '<span class="kat2-gizli">İşlem</span>' })])]),
      h('tbody', null, satirlar)
    ]);
    var sifirla = h('button', { type: 'button', class: 'kat2-btn kucuk tehlike', text: '🗑️ Kayıtlarımı sıfırla' });
    sifirla.addEventListener('click', function () {
      if (!sifirla.dataset.emin) { sifirla.dataset.emin = '1'; sifirla.textContent = 'Emin misin? Sıfırlamak için tekrar bas'; return; }
      D = { kayit: {}, ogrendim: {}, tekrar: {}, enIyi: {} }; OTURUM = {}; kaydet(); ETKINLIK.rapor(alan, ctx); ctx.toplamGuncelle();
    });
    alan.innerHTML = '';
    alan.appendChild(h('div', { class: 'kat2-rapor-ozet' }, [
      h('div', { class: 'kat2-rapor-kutu iyi' }, [h('b', { text: String(guclu.length) }), h('span', { text: 'iyi bildiğin kavram' })]),
      h('div', { class: 'kat2-rapor-kutu tekrar' }, [h('b', { text: String(zayif.length) }), h('span', { text: 'tekrar etmen yararlı' })]),
      h('div', { class: 'kat2-rapor-kutu hic' }, [h('b', { text: String(hic.length) }), h('span', { text: 'henüz çalışmadığın' })])
    ]));
    alan.appendChild(tablo);
    alan.appendChild(h('div', { class: 'kat2-sonuc-grup iyi' }, [h('b', { text: '✅ İyi bildiğin kavramlar' }), guclu.length ? kavramCipleri(guclu, 'iyi') : h('p', { class: 'kat2-kucuk-yazi', text: 'Etkinlikleri çözdükçe burada görünecek.' })]));
    alan.appendChild(h('div', { class: 'kat2-sonuc-grup tekrar' }, [
      h('b', { text: '🔁 Tekrar etmen yararlı olan kavramlar' }),
      zayif.length ? h('ul', { class: 'kat2-tekrar-liste' }, zayif.map(function (id) {
        var r = D.kayit[id];
        return h('li', null, [gorsel(K[id], 'kucuk'), h('b', { text: K[id].ad + ': ' }), K[id].tanim,
          h('small', { class: 'kat2-kucuk-yazi', text: r ? ' (doğru ' + r.d + ', yanlış ' + r.y + ')' : ' (tekrar listende)' })]);
      })) : h('p', { class: 'kat2-kucuk-yazi', text: 'Şu an tekrar listende kavram yok. 👏' }),
      zayif.length ? h('div', { class: 'kat2-eylemler sol' }, [
        h('button', { type: 'button', class: 'kat2-btn ana', text: '🎯 Bu kavramlarla kısa test', onclick: function () { ctx.ac('test', true, { sadece: zayif }); } }),
        h('button', { type: 'button', class: 'kat2-btn', text: '🃏 Bu kavramların kartları', onclick: function () { ctx.ac('kartlar', true, { filtre: 'tekrar' }); } })
      ]) : null
    ]));
    if (hic.length) alan.appendChild(h('div', { class: 'kat2-sonuc-grup' }, [h('b', { text: '🆕 Henüz hiç sorulmayan kavramlar' }), kavramCipleri(hic)]));
    alan.appendChild(h('p', { class: 'kat2-kucuk-yazi', text: 'Kayıtların yalnızca bu cihazda, bu tarayıcıda tutulur.' }));
    alan.appendChild(h('div', { class: 'kat2-eylemler sol' }, [sifirla]));
  };

  /* ---------------- başlat ---------------- */
  function baslat() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-kat2-atolye]'), kur);
  }
  window.KAT2 = { baslat: baslat, _veri: V, _kayit: function () { return D; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
