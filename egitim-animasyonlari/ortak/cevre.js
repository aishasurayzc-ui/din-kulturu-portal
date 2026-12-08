/* Ortak çevre parçaları: su akışı, damlacıklar, musluk, yazı levhası, kalabalık yürüyüşü */
import * as THREE from 'three';

/* ---------- su akışı (silindir + kaydırılan gürültülü saydam gölgelendirici) */
export function suAkisi({ ust = [0, 0.6, 0.5], alt = [0, 0.0, 0.5], r = 0.007 } = {}){
  const yuk = ust[1] - alt[1];
  const geo = new THREE.CylinderGeometry(r * 0.85, r * 1.25, yuk, 16, 40, true);
  geo.translate(0, -yuk / 2, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, akis: { value: 1 } },
    vertexShader: `uniform float t; varying vec2 vU; varying vec3 vN; varying vec3 vV;
      void main(){ vU = uv; vec3 p = position;
        float w = sin(p.y*60.0 + t*30.0)*0.0012 + sin(p.y*23.0 - t*17.0)*0.0009; p.x += w; p.z += w*0.7;
        vec4 mv = modelViewMatrix * vec4(p,1.0); vV = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float t; uniform float akis; varying vec2 vU; varying vec3 vN; varying vec3 vV;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
        float s = n(vec2(vU.x*6.0, vU.y*30.0 + t*14.0)) * 0.6 + n(vec2(vU.x*14.0, vU.y*70.0 + t*22.0)) * 0.4;
        float a = (0.18 + fr*0.6 + s*0.25) * akis;
        a *= smoothstep(0.0, 1.0 - akis*0.98, 1.0 - vU.y + 0.0);
        vec3 c = mix(vec3(0.75,0.86,0.95), vec3(1.0), s*0.6 + fr*0.4);
        gl_FragColor = vec4(c, a);
      }`
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...ust); m.renderOrder = 5;
  m.userData.guncelle = (t, akis = 1) => { mat.uniforms.t.value = t; mat.uniforms.akis.value = akis; m.visible = akis > 0.01; };
  return m;
}

/* ---------- damlacık/sıçrama sistemi (deterministik: zamandan hesaplanır) */
export function damlalar(adet = 160){
  const geo = new THREE.SphereGeometry(1, 6, 4);
  const mat = new THREE.MeshPhysicalMaterial({ color: '#dff1ff', roughness: 0.02, metalness: 0, transmission: 0.0, transparent: true, opacity: 0.75, clearcoat: 1, envMapIntensity: 1.5 });
  const im = new THREE.InstancedMesh(geo, mat, adet);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.renderOrder = 6;
  const tohum = Array.from({ length: adet }, (_, i) => [Math.sin(i * 12.9898) * 43758.5453 % 1, Math.sin(i * 78.233) * 12543.123 % 1, Math.sin(i * 39.425) * 9812.77 % 1].map(v => Math.abs(v)));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  /** kaynaklar: [{p:[x,y,z], guc:0..1, yay:0.3, yukari:0.6}] */
  im.userData.guncelle = (t, kaynaklar) => {
    let i = 0;
    const toplam = kaynaklar.reduce((a, k) => a + (k.guc > 0.01 ? 1 : 0), 0);
    for(const k of kaynaklar){
      if(k.guc <= 0.01) continue;
      const pay = Math.floor(adet / Math.max(1, toplam));
      for(let j = 0; j < pay && i < adet; j++, i++){
        const [a, b, c] = tohum[i];
        const omur = 0.45 + a * 0.35, faz = ((t + b * omur) % omur) / omur;
        const ang = c * Math.PI * 2, hiz = (k.yay || 0.35) * (0.4 + a);
        const vy = (k.yukari ?? 0.5) * (0.5 + b), tt = faz * omur;
        P.set(k.p[0] + Math.cos(ang) * hiz * tt, k.p[1] + vy * tt - 4.9 * tt * tt, k.p[2] + Math.sin(ang) * hiz * tt);
        const s = (0.0016 + a * 0.0022) * (1 - faz * 0.5) * (j < pay * k.guc ? 1 : 0);
        S.set(s, s * 1.4, s); M.compose(P, Q, S); im.setMatrixAt(i, M);
      }
    }
    for(; i < adet; i++){ M.makeScale(0, 0, 0); im.setMatrixAt(i, M); }
    im.instanceMatrix.needsUpdate = true;
  };
  return im;
}

/* ---------- krom musluk */
export function musluk(krom){
  const g = new THREE.Group();
  const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.05, 24), krom); govde.rotation.x = Math.PI / 2; g.add(govde);
  const egri = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.025, -0.06), new THREE.Vector3(0, 0.01, -0.12), new THREE.Vector3(0, -0.03, -0.14)]);
  const agiz = new THREE.Mesh(new THREE.TubeGeometry(egri, 24, 0.011, 16), krom); g.add(agiz);
  const kol = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.012, 0.016), krom); kol.position.set(0, 0.045, -0.005); g.add(kol);
  const kp = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 16), krom); kp.position.set(0, 0.03, -0.005); g.add(kp);
  g.userData.kol = kol;
  g.userData.agiz = new THREE.Vector3(0, -0.035, -0.14);   // yerel ağız noktası
  return g;
}

/* ---------- tuvalden düz yazı levhası (mekân adları vb.) */
export function levha(metin, { gen = 1.6, yuk = 0.4, zemin = 'rgba(12,30,24,0.85)', renk = '#f5e7c0', yazi = 64 } = {}){
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * yuk / gen);
  const g = c.getContext('2d');
  g.fillStyle = zemin; g.beginPath(); g.roundRect(4, 4, c.width - 8, c.height - 8, 30); g.fill();
  g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.stroke();
  g.fillStyle = renk; g.font = `700 ${yazi}px "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(metin, c.width / 2, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(gen, yuk), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
  return m;
}
export function etiket3B(metin, o = {}){
  const m = levha(metin, o);
  m.onBeforeRender = (r, s, cam) => { m.quaternion.copy(cam.quaternion); };
  return m;
}

/* ---------- basit rastgele */
export function rastgele(tohum = 1){ let s = tohum >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
