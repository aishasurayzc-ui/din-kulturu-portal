/* =====================================================================
   DKAB Eğitim Animasyonları — Film oynatıcı
   Gerçek zamanlı 3B sahneler + zaman çizelgesi + Türkçe anlatım + altyazı
   ---------------------------------------------------------------------
   Anlatım: Bölüm metni önce kayıtlı ses dosyası varsa (ses/<id>.mp3,
   ses/liste.json ile bildirilir) onunla, yoksa tarayıcının Türkçe
   konuşma sentezi (Web Speech API) ile seslendirilir. Ses ile görüntü
   bölüm bölüm eşlenir: anlatım bitmeden bölüm sona erse bile film o
   bölümde bekler.
===================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Degerlendirme } from './degerlendirme.js';

const $ = (s, k = document) => k.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if(c) e.className = c; if(h != null) e.innerHTML = h; return e; };
const sure = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const mobil = matchMedia('(max-width: 760px), (pointer: coarse)').matches;

/* ------------------------------------------------------------ anlatıcı */
class Anlatici {
  constructor(){
    this.ses = null; this.sesAdi = ''; this.hazir = false; this.konusuyor = false; this.seviye = 1;
    this.kayitli = {}; this.audio = null; this.sira = 0; this.hiz = 0.97;
    this.ss = window.speechSynthesis || null;
    if(this.ss){
      const sec = () => {
        const v = this.ss.getVoices().filter(v => /^tr/i.test(v.lang));
        if(!v.length) return;
        const puan = x => (/natural|neural|online/i.test(x.name) ? 10 : 0) + (/google/i.test(x.name) ? 4 : 0) + (/emel|ahmet|seda|yelda/i.test(x.name) ? 3 : 0) + (x.localService ? 0 : 1);
        v.sort((a, b) => puan(b) - puan(a));
        this.ses = v[0]; this.sesAdi = v[0].name; this.hazir = true;
        document.dispatchEvent(new CustomEvent('dkab-ses-hazir'));
      };
      sec(); this.ss.addEventListener?.('voiceschanged', sec);
    }
  }
  async kayitlariYukle(klasor){
    // ses/liste.js: window.DKAB_SES = { "bolum-id": "dosya.mp3" } (file:// ile de çalışır)
    const j = window.DKAB_SES || {};
    for(const k in j) this.kayitli[k] = klasor + j[k];
  }
  get tur(){ return Object.keys(this.kayitli).length ? 'kayit' : this.hazir ? 'sentez' : 'yok'; }
  konus(id, metin, bitti){
    this.dur();
    const benim = ++this.sira;
    const son = () => { if(benim !== this.sira) return; this.konusuyor = false; bitti && bitti(); };
    if(this.kayitli[id]){
      this.audio = new Audio(this.kayitli[id]); this.audio.volume = this.seviye;
      this.konusuyor = true; this.audio.onended = son; this.audio.onerror = son;
      this.audio.play().catch(son); return;
    }
    if(!this.ss || !this.hazir || this.seviye === 0 || !metin){ this.konusuyor = false; return; }
    const cumleler = metin.match(/[^.!?…]+[.!?…]*["”’)]?\s*/g) || [metin];
    this.konusuyor = true;
    let i = 0;
    const sonraki = () => {
      if(benim !== this.sira) return;
      if(i >= cumleler.length) return son();
      const u = new SpeechSynthesisUtterance(cumleler[i++].trim());
      u.lang = 'tr-TR'; u.voice = this.ses; u.rate = this.hiz; u.pitch = 1; u.volume = this.seviye;
      u.onend = sonraki; u.onerror = sonraki;
      this.ss.speak(u);
    };
    sonraki();
  }
  dur(){ this.sira++; this.konusuyor = false; if(this.audio){ this.audio.pause(); this.audio = null; } if(this.ss) this.ss.cancel(); }
  duraklat(){ if(this.audio) this.audio.pause(); else if(this.ss) this.ss.pause(); }
  devam(){ if(this.audio) this.audio.play().catch(() => {}); else if(this.ss) this.ss.resume(); }
}

/* ------------------------------------------------------------ ortam sesi (WebAudio; müzik değil, hafif atmosfer) */
class OrtamSesi {
  constructor(){ this.ctx = null; this.seviye = 0.35; this.hedef = { su: 0, ruzgar: 0, ugultu: 0 }; this.klasor = 'ses/'; this.konusma = false; this.muzik = null; this.mSes = 0; }
  baslat(){
    if(window.DKAB_MUZIK && !this.muzik){   // fon müziği (isteğe bağlı: ses/liste.js → window.DKAB_MUZIK)
      this.muzik = new Audio(this.klasor + window.DKAB_MUZIK); this.muzik.loop = true; this.muzik.volume = 0;
      this.muzik.play().catch(() => {});
    }
    if(this.ctx) return;
    try{
      const C = new (window.AudioContext || window.webkitAudioContext)();
      this.ctx = C; this.ana = C.createGain(); this.ana.gain.value = this.seviye * 0.5; this.ana.connect(C.destination);
      const gurultu = () => {
        const b = C.createBuffer(1, C.sampleRate * 3, C.sampleRate), d = b.getChannelData(0);
        let s = 0; for(let i = 0; i < d.length; i++){ s = s * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = (Math.random() * 2 - 1) * 0.6 + s * 4; }
        const k = C.createBufferSource(); k.buffer = b; k.loop = true; k.start(); return k;
      };
      const kanal = (frek, Q, tip = 'bandpass') => {
        const f = C.createBiquadFilter(); f.type = tip; f.frequency.value = frek; f.Q.value = Q;
        const g = C.createGain(); g.gain.value = 0; gurultu().connect(f); f.connect(g); g.connect(this.ana); return g;
      };
      this.k = { su: kanal(2600, 0.6), ruzgar: kanal(420, 0.4, 'lowpass'), ugultu: kanal(300, 1.2) };
    }catch(e){ this.ctx = null; }
  }
  ayarla(h){ Object.assign(this.hedef, h); }
  guncelle(){
    if(this.muzik){   // anlatım sırasında müzik kısılır (ducking), yumuşak geçişle
      const hedef = this.seviye * (this.konusma ? 0.30 : 0.75);
      this.mSes += (hedef - this.mSes) * 0.04; this.muzik.volume = Math.min(1, Math.max(0, this.mSes));
    }
    if(!this.ctx) return;
    const t = this.ctx.currentTime;
    for(const k in this.k) this.k[k].gain.setTargetAtTime(this.hedef[k] || 0, t, 0.6);
    this.ana.gain.setTargetAtTime(this.seviye * 0.5, t, 0.2);
  }
  sustur(v){ if(this.ctx) v ? this.ctx.suspend() : this.ctx.resume(); if(this.muzik) v ? this.muzik.pause() : this.muzik.play().catch(() => {}); }
}

/* ------------------------------------------------------------ kamera yardımcıları */
export function kameraYol(keys, t){
  // keys: [{t, p:[x,y,z], h:[x,y,z], fov}]
  let a = keys[0], b = keys[0];
  for(let i = 0; i < keys.length; i++){ if(keys[i].t <= t) a = keys[i]; if(keys[i].t >= t){ b = keys[i]; break; } b = keys[i]; }
  const u = a === b ? 0 : THREE.MathUtils.clamp((t - a.t) / (b.t - a.t), 0, 1);
  const e = u * u * (3 - 2 * u);
  const L = (x, y) => x.map((v, i) => v + (y[i] - v) * e);
  return { p: L(a.p, b.p), h: L(a.h, b.h), fov: (a.fov || 40) + ((b.fov || a.fov || 40) - (a.fov || 40)) * e };
}

/* ------------------------------------------------------------ Film */
export class Film {
  constructor(o){
    window.__film = this;
    this.o = o; this.sahneler = o.sahneler; this.anlatici = new Anlatici(); this.ortam = new OrtamSesi();
    this.T = 0; this.oynuyor = false; this.altyazi = true; this.kurulu = new Map(); this.kuruluyor = new Map();
    // zaman çizelgesi
    let t = 0; this.bolumler = [];
    this.sahneler.forEach((s, si) => {
      s.bas = t;
      s.bolumler.forEach((b, bi) => { b.sahne = si; b.no = bi; b.bas = t; b.id = b.id || `${s.id}-${bi + 1}`; t += b.sure; b.son = t; this.bolumler.push(b); });
      s.son = t;
    });
    this.toplam = t;
    this.sonBolum = -1; this.gercek = 0;
    this._arayuz();
    this._renderer();
    this.anlatici.kayitlariYukle(o.sesKlasoru || 'ses/'); this.ortam.klasor = o.sesKlasoru || 'ses/';
  }

  _arayuz(){
    const o = this.o, k = o.kap;
    k.classList.add('fo');
    k.innerHTML = `
      <div class="fo-ust">
        <a class="fo-geri" href="${o.geri}">← Portala dön</a>
        <div class="fo-baslik"><b>${o.baslik}</b><span>${o.altBaslik || ''}</span></div>
        <button class="fo-etk-btn" type="button">📝 Etkinlikler</button>
      </div>
      <div class="fo-ekran">
        <div class="fo-sahne"></div>
        <div class="fo-asama" hidden><span class="fo-asama-no"></span><span class="fo-asama-ad"></span><span class="fo-rozet" hidden></span></div>
        <div class="fo-panel" hidden></div>
        <div class="fo-sayac" hidden></div>
        <div class="fo-gecis"></div>
        <div class="fo-altyazi" aria-live="polite"></div>
        <div class="fo-yukleme" hidden><div class="fo-donen"></div><span>Sahne hazırlanıyor…</span></div>
        <div class="fo-acilis">
          <div class="fo-acilis-ic">
            <div class="fo-acilis-simge">${o.simge || '🎬'}</div>
            <h1>${o.baslik}</h1><p>${o.aciklama || ''}</p>
            <div class="fo-ilerleme"><i></i></div><p class="fo-yuk-not">3B modeller yükleniyor…</p>
            <div class="fo-acilis-btn">
              <button class="fo-buyuk" type="button" disabled>▶ İzlemeye başla</button>
              <button class="fo-ikincil fo-dogrudan-etk" type="button">📝 Doğrudan etkinliklere geç</button>
            </div>
            <p class="fo-ses-not"></p>
          </div>
        </div>
      </div>
      <div class="fo-kontrol">
        <div class="fo-cizelge" role="slider" aria-label="Zaman çizelgesi" tabindex="0"><div class="fo-dolu"></div><div class="fo-isaretler"></div><div class="fo-ipucu" hidden></div></div>
        <div class="fo-dugmeler">
          <button type="button" data-k="bastan" title="Baştan başlat">⏮</button>
          <button type="button" data-k="geri" title="Önceki bölüm (←)">⏪</button>
          <button type="button" data-k="oynat" class="fo-oynat" title="Oynat / duraklat (boşluk)">▶</button>
          <button type="button" data-k="ileri" title="Sonraki bölüm (→)">⏩</button>
          <span class="fo-zaman">00:00 / 00:00</span>
          <span class="fo-bosluk"></span>
          <label class="fo-ses" title="Ses düzeyi">🔊<input type="range" min="0" max="1" step="0.05" value="1"></label>
          <button type="button" data-k="cc" class="fo-acik" title="Altyazı aç/kapat">CC</button>
          <div class="fo-menu-kap"><button type="button" data-k="sahneler" title="Sahne seçimi">☰ Sahneler</button><div class="fo-menu" hidden></div></div>
          <button type="button" data-k="tam" title="Tam ekran">⛶</button>
        </div>
      </div>
      <div class="fo-etkinlik" hidden></div>`;
    this.$ = s => $(s, k);
    const menu = this.$('.fo-menu');
    const liste = this.sahneler.length > 1 ? this.sahneler : this.bolumler;
    menu.innerHTML = liste.map((s, i) => `<button type="button" data-s="${i}"><b>${i + 1}.</b> ${s.ad}<small>${sure(s.bas)}</small></button>`).join('');
    menu.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if(b){ this.git(liste[+b.dataset.s].bas); menu.hidden = true; if(!this.oynuyor) this.oynat(); } });
    const isaret = this.$('.fo-isaretler');
    isaret.innerHTML = liste.map(s => `<i style="left:${s.bas / this.toplam * 100}%" title="${s.ad}"></i>`).join('');
    k.addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if(!b) return;
      ({ bastan: () => { this.git(0); this.oynat(); }, geri: () => this.adim(-1), ileri: () => this.adim(1),
         oynat: () => this.oynuyor ? this.duraklat() : this.oynat(),
         cc: () => { this.altyazi = !this.altyazi; b.classList.toggle('fo-acik', this.altyazi); this.$('.fo-altyazi').hidden = !this.altyazi; },
         sahneler: () => { menu.hidden = !menu.hidden; },
         tam: () => this.tamEkran() })[b.dataset.k]?.();
    });
    const ciz = this.$('.fo-cizelge'), ipucu = this.$('.fo-ipucu');
    const oran = e => THREE.MathUtils.clamp((e.clientX - ciz.getBoundingClientRect().left) / ciz.clientWidth, 0, 1);
    ciz.addEventListener('pointerdown', e => { this.git(this._bolumBul(oran(e) * this.toplam).bas); });
    ciz.addEventListener('pointermove', e => { const b = this._bolumBul(oran(e) * this.toplam); ipucu.hidden = false; ipucu.textContent = `${this.sahneler[b.sahne].ad} · ${b.ad}`; ipucu.style.left = (oran(e) * 100) + '%'; });
    ciz.addEventListener('pointerleave', () => ipucu.hidden = true);
    ciz.addEventListener('keydown', e => { if(e.key === 'ArrowRight') this.adim(1); if(e.key === 'ArrowLeft') this.adim(-1); });
    this.$('.fo-ses input').addEventListener('input', e => { const v = +e.target.value; this.anlatici.seviye = v; this.ortam.seviye = v * 0.35; if(this.anlatici.audio) this.anlatici.audio.volume = v; });
    document.addEventListener('keydown', e => {
      if(e.target.closest('input,textarea,select,.fo-etkinlik')) return;
      if(e.code === 'Space'){ e.preventDefault(); this.oynuyor ? this.duraklat() : this.oynat(); }
      if(e.key === 'ArrowRight') this.adim(1); if(e.key === 'ArrowLeft') this.adim(-1);
      if(e.key === 'f') this.tamEkran();
    });
    this.$('.fo-buyuk').addEventListener('click', () => { this.$('.fo-acilis').hidden = true; this.ortam.baslat(); this.oynat(); });
    const etk = () => this.etkinlikAc();
    this.$('.fo-etk-btn').addEventListener('click', etk);
    this.$('.fo-dogrudan-etk').addEventListener('click', etk);
    const sesNot = () => {
      const n = this.$('.fo-ses-not');
      const t = this.anlatici.tur;
      n.textContent = t === 'kayit' ? '🎙️ Kayıtlı Türkçe seslendirme' + (window.DKAB_MUZIK ? ' ve fon müziği' : '') + ' kullanılacak.'
        : t === 'sentez' ? `🔈 Anlatım bu cihazın Türkçe sesiyle okunacak (${this.anlatici.sesAdi}). Altyazı her zaman açılabilir.`
        : '🔇 Bu tarayıcıda Türkçe ses bulunamadı; anlatım altyazıyla izlenebilir. (Edge veya Chrome önerilir.)';
    };
    sesNot(); document.addEventListener('dkab-ses-hazir', sesNot); setTimeout(sesNot, 1500);
  }

  _renderer(){
    const kap = this.$('.fo-sahne');
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: !mobil, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, mobil ? 1.25 : 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    kap.appendChild(r.domElement);
    this.kamera = new THREE.PerspectiveCamera(40, 16 / 9, 0.02, 4000);
    this.pmrem = new THREE.PMREMGenerator(r);
    this.oda = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const boyut = () => {
      const w = kap.clientWidth, h = kap.clientHeight;
      r.setSize(w, h, false); this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix();
    };
    new ResizeObserver(boyut).observe(kap); boyut();
    this.ctx = { THREE, renderer: r, kamera: this.kamera, oda: this.oda, pmrem: this.pmrem, mobil, film: this };
    this.saat = new THREE.Clock();
    r.setAnimationLoop(() => this._kare());
  }

  async yukle(){
    // ilk sahne + ortak modeller; ilerleme çubuğu
    const bar = this.$('.fo-ilerleme i');
    const n = this.sahneler.length; let biten = 0;
    const isler = this.sahneler.map((s, i) => (i < 2 ? this._kur(i) : Promise.resolve()).then(() => { biten++; bar.style.width = (biten / n * 100) + '%'; }));
    await isler[0];
    bar.style.width = '100%';
    this.$('.fo-yuk-not').textContent = 'Hazır.';
    this.$('.fo-buyuk').disabled = false;
    // geri kalan sahneleri arka planda hazırla
    (async () => { for(let i = 1; i < n; i++){ await this._kur(i); await new Promise(r => setTimeout(r, 30)); } })();
    const q = new URLSearchParams(location.search);
    if(q.has('t')){ this.ortam.baslat = () => {}; this.git(+q.get('t')); await this._kur(this._bolumBul(this.T).sahne); this.$('.fo-acilis').hidden = true; await new Promise(r => setTimeout(r, 400)); }
    if(q.has('etkinlik')) this.etkinlikAc();
    window.__hazir = true;
  }
  _kur(i){
    if(this.kurulu.has(i)) return Promise.resolve(this.kurulu.get(i));
    if(this.kuruluyor.has(i)) return this.kuruluyor.get(i);
    const p = Promise.resolve(this.sahneler[i].kur(this.ctx)).then(nes => {
      nes.sahne.environment = nes.sahne.environment || this.oda;
      this.kurulu.set(i, nes);
      // gölge haritası ve malzemeler için bir kez derle
      try{ this.renderer.compile(nes.sahne, this.kamera); }catch(e){}
      return nes;
    }).catch(e => { console.error('Sahne kurulamadı', this.sahneler[i].id, e); throw e; });
    this.kuruluyor.set(i, p);
    return p;
  }
  _bolumBul(t){
    for(const b of this.bolumler) if(t < b.son) return b;
    return this.bolumler[this.bolumler.length - 1];
  }
  git(t){
    this.T = THREE.MathUtils.clamp(t, 0, this.toplam - 0.001);
    this.sonBolum = -1; this.anlatici.dur();
    this.$('.fo-acilis').hidden = true;
    this.$('.fo-etkinlik').hidden = true;
  }
  adim(y){
    const b = this._bolumBul(this.T);
    const i = this.bolumler.indexOf(b) + y;
    if(y < 0 && this.T - b.bas > 2.5) return this.git(b.bas);
    if(i >= 0 && i < this.bolumler.length) this.git(this.bolumler[i].bas);
  }
  oynat(){
    if(this.T >= this.toplam - 0.01) this.git(0);
    this.oynuyor = true; this.$('.fo-oynat').textContent = '⏸';
    this.ortam.baslat(); this.ortam.sustur(false);
    if(this.anlatici.konusuyor) this.anlatici.devam(); else this.sonBolum = -1;
  }
  duraklat(){
    this.oynuyor = false; this.$('.fo-oynat').textContent = '▶';
    this.anlatici.duraklat(); this.ortam.sustur(true);
  }
  tamEkran(){
    const k = this.o.kap;
    if(document.fullscreenElement) document.exitFullscreen?.();
    else (k.requestFullscreen || k.webkitRequestFullscreen)?.call(k).then?.(() => { try{ screen.orientation?.lock?.('landscape').catch(() => {}); }catch(e){} }).catch?.(() => {});
  }
  etkinlikAc(){
    this.duraklat();
    const p = this.$('.fo-etkinlik'); p.hidden = false;
    if(!this.degerl){ this.degerl = new Degerlendirme(p, this.o.degerlendirme, { kapat: () => { p.hidden = true; } , baslik: this.o.baslik }); }
    this.degerl.goster();
    p.scrollTop = 0;
  }

  /** sahneler her karede çağırabilir: beyaz geçiş (0..1) ve sayaç kutusu (html) */
  gecis(v){ this._gecis = Math.round(v * 100) / 100; }
  sayac(html){ this._sayac = html; }
  _bolumGir(b){
    const s = this.sahneler[b.sahne];
    const a = this.$('.fo-asama');
    a.hidden = !b.ad;
    this.$('.fo-asama-no').textContent = b.no_etiket || `${s.ad}`;
    this.$('.fo-asama-ad').textContent = b.ad || '';
    const r = this.$('.fo-rozet');
    r.hidden = !b.rozet; if(b.rozet){ r.textContent = b.rozet; r.dataset.tur = b.rozetTur || (/farz/i.test(b.rozet) ? 'farz' : /vacip/i.test(b.rozet) ? 'vacip' : 'sunnet'); }
    const p = this.$('.fo-panel');
    p.hidden = !b.panel; if(b.panel) p.innerHTML = b.panel;
    p.classList.toggle('fo-panel-genis', !!b.panelGenis);
    this.$('.fo-altyazi').textContent = b.metin || '';
    this.$('.fo-altyazi').classList.toggle('bos', !b.metin);
    if(this.oynuyor) this.anlatici.konus(b.id, b.metin);
  }

  _kare(){
    const dt = Math.min(this.saat.getDelta(), 0.1);
    this.gercek += dt;
    const b = this._bolumBul(this.T);
    const bi = this.bolumler.indexOf(b);
    if(bi !== this.sonBolum && (this.oynuyor || this.sonBolum === -1)){ this.sonBolum = bi; this._bolumGir(b); }
    if(this.oynuyor){
      let yeni = this.T + dt;
      if(yeni >= b.son - 0.04 && this.anlatici.konusuyor) yeni = b.son - 0.04;   // anlatım bitene kadar bekle
      this.T = yeni;
      if(this.T >= this.toplam - 0.02){ this.T = this.toplam - 0.02; this.duraklat(); setTimeout(() => this.etkinlikAc(), 900); }
    }
    this._gecis = 0; this._sayac = null;
    const si = b.sahne, nes = this.kurulu.get(si);
    this.$('.fo-yukleme').hidden = !!nes;
    if(!nes){ this._kur(si); }
    else {
      const yerel = this.T - this.sahneler[si].bas;
      nes.guncelle(yerel, this.gercek, { bolum: b.no, bolumT: this.T - b.bas, film: this });
      this.ortam.ayarla(nes.ortamSes ? nes.ortamSes(yerel) : {});
      this.renderer.render(nes.sahne, this.kamera);
    }
    this.ortam.konusma = this.anlatici.konusuyor; this.ortam.guncelle();
    const gc = this.$('.fo-gecis'); if(gc._s !== this._gecis){ gc.style.opacity = this._gecis; gc._s = this._gecis; }
    const sy = this.$('.fo-sayac'); if(sy._s !== this._sayac){ sy.hidden = !this._sayac; if(this._sayac) sy.innerHTML = this._sayac; sy._s = this._sayac; }
    this.$('.fo-dolu').style.width = (this.T / this.toplam * 100) + '%';
    this.$('.fo-zaman').textContent = `${sure(this.T)} / ${sure(this.toplam)}`;
  }
}

/* ------------------------------------------------------------ ortak sahne kurulumu */
export function temelSahne(ctx, { gok = '#9fb7cc', sis = null, ortamGuc = 0.6 } = {}){
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(gok);
  if(sis) sahne.fog = new THREE.Fog(sis[0], sis[1], sis[2]);
  sahne.environment = ctx.oda; sahne.environmentIntensity = ortamGuc;
  return sahne;
}
export function golgeliIsik(renk, guc, konum, alan = 4, cozunurluk = 2048){
  const d = new THREE.DirectionalLight(renk, guc);
  d.position.set(...konum); d.castShadow = true;
  d.shadow.mapSize.set(mobil ? 1024 : cozunurluk, mobil ? 1024 : cozunurluk);
  const c = d.shadow.camera; c.left = c.bottom = -alan; c.right = c.top = alan; c.near = 0.1; c.far = 80;
  d.shadow.bias = -0.0003; d.shadow.normalBias = 0.025;
  return d;
}
const _zorla = new URLSearchParams(location.search).get('kamera');
export function kameraUygula(k, yol){
  if(_zorla){ const z = _zorla.split(',').map(Number); yol = { p: z.slice(0, 3), h: z.slice(3, 6), fov: z[6] || 35 }; }
  k.position.set(...yol.p); k.lookAt(...yol.h);
  if(Math.abs(k.fov - yol.fov) > 0.01){ k.fov = yol.fov; k.updateProjectionMatrix(); }
}
export const MOBIL = mobil;
