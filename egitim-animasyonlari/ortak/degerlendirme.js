/* =====================================================================
   Etkileşimli değerlendirme: sıralama, çoktan seçmeli, çoklu seçim
   (hepsini bul), eşleştirme, doğru-yanlış. Yanlışta açıklayıcı geri bildirim.
===================================================================== */
const karistir = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kac = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Degerlendirme {
  constructor(kap, etkinlikler, o = {}){ this.kap = kap; this.e = etkinlikler; this.o = o; this.puan = {}; }
  goster(){
    const k = this.kap;
    k.innerHTML = `<div class="de-ic">
      <div class="de-ust"><h2>📝 Etkinlikler</h2><p>${kac(this.o.baslik || '')} — izlediklerini pekiştir. Her etkinlikte "Kontrol et"e bas; yanlışlarda açıklama görünür.</p>
      <button type="button" class="de-kapat">✕ Filme dön</button></div>
      <div class="de-liste"></div>
      <div class="de-sonuc" hidden></div></div>`;
    k.querySelector('.de-kapat').onclick = () => this.o.kapat && this.o.kapat();
    const liste = k.querySelector('.de-liste');
    this.e.forEach((et, i) => liste.appendChild(this._kart(et, i)));
  }
  _ozet(){
    const n = this.e.length, d = Object.values(this.puan).filter(Boolean).length, c = Object.keys(this.puan).length;
    const s = this.kap.querySelector('.de-sonuc');
    s.hidden = c === 0;
    s.innerHTML = `<b>${d} / ${n}</b> etkinlik tamamen doğru. ${c < n ? `(${n - c} etkinlik henüz kontrol edilmedi.)` : d === n ? '🌟 Tebrikler, hepsini doğru yaptın!' : 'Yanlış olanların açıklamalarını okuyup yeniden dene.'}`;
  }
  _kart(et, i){
    const kart = document.createElement('section'); kart.className = 'de-kart';
    kart.innerHTML = `<h3><span>${i + 1}</span>${kac(et.baslik)}</h3>${et.yonerge ? `<p class="de-yon">${kac(et.yonerge)}</p>` : ''}<div class="de-govde"></div>
      <div class="de-alt"><button type="button" class="de-kontrol">Kontrol et</button><button type="button" class="de-yeni">↺ Yeniden</button></div><div class="de-geri" hidden></div>`;
    const g = kart.querySelector('.de-govde'), geri = kart.querySelector('.de-geri');
    let kontrol;
    const kur = () => { geri.hidden = true; geri.className = 'de-geri'; kontrol = this['_' + et.tur](g, et); };
    kur();
    kart.querySelector('.de-kontrol').onclick = () => {
      const r = kontrol();
      geri.hidden = false;
      geri.classList.toggle('dogru', r.dogru); geri.classList.toggle('yanlis', !r.dogru);
      geri.innerHTML = (r.dogru ? '✅ <b>Doğru!</b> ' + (et.tebrik || '') : '❌ <b>Tekrar düşün.</b>') + (r.aciklama ? `<ul>${r.aciklama.map(a => `<li>${a}</li>`).join('')}</ul>` : '');
      this.puan[i] = r.dogru; this._ozet();
    };
    kart.querySelector('.de-yeni').onclick = () => { delete this.puan[i]; kur(); this._ozet(); };
    return kart;
  }

  /* sıralama: öğeye dokun -> sıradaki boş yere geçer; yukarı/aşağı ile düzelt */
  _sirala(g, et){
    let sira = karistir(et.ogeler.map((m, i) => i));
    while(et.ogeler.length > 2 && sira.every((v, i) => v === i)) sira = karistir(sira);
    const ciz = () => {
      g.innerHTML = `<ol class="de-sira">${sira.map((ix, p) => `<li data-p="${p}"><span class="de-tutamac">${p + 1}</span><span class="de-metin">${kac(et.ogeler[ix])}</span>
        <span class="de-oklar"><button type="button" data-y="-1" aria-label="Yukarı" ${p === 0 ? 'disabled' : ''}>▲</button><button type="button" data-y="1" aria-label="Aşağı" ${p === sira.length - 1 ? 'disabled' : ''}>▼</button></span></li>`).join('')}</ol>`;
    };
    g.onclick = e => {
      const b = e.target.closest('[data-y]'); if(!b) return;
      const p = +b.closest('li').dataset.p, q = p + +b.dataset.y;
      [sira[p], sira[q]] = [sira[q], sira[p]]; ciz();
    };
    // sürükle-bırak (fare/dokunma)
    let surukle = null;
    g.onpointerdown = e => { const li = e.target.closest('li'); if(!li || e.target.closest('button')) return; surukle = +li.dataset.p; li.classList.add('tut'); };
    g.onpointerup = e => {
      if(surukle == null) return;
      const li = document.elementFromPoint(e.clientX, e.clientY)?.closest('.de-sira li');
      if(li){ const q = +li.dataset.p; const [x] = sira.splice(surukle, 1); sira.splice(q, 0, x); }
      surukle = null; ciz();
    };
    ciz();
    return () => {
      const yanlis = [];
      sira.forEach((ix, p) => { if(ix !== p) yanlis.push(p); });
      g.querySelectorAll('li').forEach((li, p) => li.classList.add(sira[p] === p ? 'ok' : 'hata'));
      return { dogru: !yanlis.length, aciklama: yanlis.length ? [`${yanlis.length} adım yanlış yerde (kırmızı olanlar).`, 'Doğru sıra: ' + et.ogeler.map((m, i) => `<b>${i + 1}.</b> ${kac(m)}`).join(' → '), ...(et.aciklama ? [et.aciklama] : [])] : (et.aciklama ? [et.aciklama] : null) };
    };
  }
  /* çoktan seçmeli (tek doğru) */
  _coktan(g, et){
    const sec = karistir(et.secenekler.map((s, i) => i));
    g.innerHTML = `<p class="de-soru">${kac(et.soru)}</p><div class="de-secenekler">${sec.map(i => `<button type="button" data-i="${i}">${kac(et.secenekler[i])}</button>`).join('')}</div>`;
    let secilen = null;
    g.onclick = e => { const b = e.target.closest('[data-i]'); if(!b) return; secilen = +b.dataset.i; g.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('secili', x === b)); };
    return () => {
      if(secilen == null) return { dogru: false, aciklama: ['Önce bir seçenek seç.'] };
      g.querySelectorAll('[data-i]').forEach(x => { const i = +x.dataset.i; x.classList.toggle('ok', i === et.dogru); x.classList.toggle('hata', i === secilen && i !== et.dogru); });
      return { dogru: secilen === et.dogru, aciklama: secilen === et.dogru ? (et.aciklama ? [et.aciklama] : null) : [(et.yanlisAciklama?.[secilen]) || '', et.aciklama].filter(Boolean) };
    };
  }
  /* çoklu seçim: doğru olanların hepsini işaretle */
  _coklu(g, et){
    const sec = karistir(et.ogeler.map((s, i) => i));
    g.innerHTML = `<p class="de-soru">${kac(et.soru)}</p><div class="de-secenekler coklu">${sec.map(i => `<button type="button" data-i="${i}" aria-pressed="false">${kac(et.ogeler[i].m)}</button>`).join('')}</div>`;
    const secili = new Set();
    g.onclick = e => { const b = e.target.closest('[data-i]'); if(!b) return; const i = +b.dataset.i; secili.has(i) ? secili.delete(i) : secili.add(i); b.classList.toggle('secili'); b.setAttribute('aria-pressed', secili.has(i)); };
    return () => {
      const acik = [];
      et.ogeler.forEach((o, i) => {
        const b = g.querySelector(`[data-i="${i}"]`);
        const s = secili.has(i);
        b.classList.toggle('ok', o.d && s); b.classList.toggle('hata', s !== o.d); b.classList.toggle('kacan', o.d && !s);
        if(s !== o.d) acik.push(`<b>${kac(o.m)}</b>: ${kac(o.a)}`);
      });
      return { dogru: !acik.length, aciklama: acik.length ? acik : (et.aciklama ? [et.aciklama] : null) };
    };
  }
  /* eşleştirme */
  _eslestir(g, et){
    const sag = karistir(et.ciftler.map((c, i) => i));
    g.innerHTML = `<div class="de-esles">${et.ciftler.map((c, i) => `<label><span>${kac(c[0])}</span><select data-i="${i}"><option value="">— seç —</option>${sag.map(j => `<option value="${j}">${kac(et.ciftler[j][1])}</option>`).join('')}</select></label>`).join('')}</div>`;
    return () => {
      const acik = [];
      g.querySelectorAll('select').forEach(s => {
        const i = +s.dataset.i, ok = s.value !== '' && +s.value === i;
        s.parentElement.classList.toggle('ok', ok); s.parentElement.classList.toggle('hata', !ok);
        if(!ok) acik.push(`<b>${kac(et.ciftler[i][0])}</b> → ${kac(et.ciftler[i][1])}${et.ciftler[i][2] ? ' — ' + kac(et.ciftler[i][2]) : ''}`);
      });
      return { dogru: !acik.length, aciklama: acik.length ? acik : null };
    };
  }
  /* doğru-yanlış: yanlış uygulamayı tespit etme */
  _dy(g, et){
    g.innerHTML = `<div class="de-dy">${et.ifadeler.map((f, i) => `<div class="de-dy-s" data-i="${i}"><p>${kac(f.i)}</p><span><button type="button" data-c="1">Doğru</button><button type="button" data-c="0">Yanlış</button></span></div>`).join('')}</div>`;
    const cev = {};
    g.onclick = e => { const b = e.target.closest('[data-c]'); if(!b) return; const s = b.closest('[data-i]'); cev[s.dataset.i] = b.dataset.c === '1'; s.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('secili', x === b)); };
    return () => {
      const acik = [];
      et.ifadeler.forEach((f, i) => {
        const s = g.querySelector(`[data-i="${i}"]`); const ok = cev[i] === f.d;
        s.classList.toggle('ok', ok); s.classList.toggle('hata', !ok);
        if(!ok) acik.push(`“${kac(f.i)}” → <b>${f.d ? 'Doğru' : 'Yanlış'}</b>. ${kac(f.a)}`);
      });
      return { dogru: !acik.length, aciklama: acik.length ? acik : null };
    };
  }
}
