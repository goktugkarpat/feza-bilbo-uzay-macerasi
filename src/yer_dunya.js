/* DÜNYA · "Uzay Kementi": uzay çöplerinin çevresine parmakla halka çiz; ağ sıkışır, Dünya'ya fırlar, havada kayan yıldız olur. Sahibi: dunya.
   Ne kadar çok parça bir halkada: 1/2/3/4+ → 1/3/6/10 kayan yıldız (= puan). İpin boyu sınırlıdır: doğru anı bekleyen çok yakalar. Cisimler: yer_dunya_2.js (DUNYA_CISIM). */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), kis = MV.kis, yak = MV.yak, yum = MV.yum, kar = MV.kar;
  const PUAN = [0, 1, 3, 6, 10], T_BUYUK = 60, BOY = 16, UZ = BOY / 2 / Math.tan(PI / 12), CAP = .72, FB = 2.6, v1 = V(), v2 = V(), v3 = V();

  /* ---------- Feza'nın kement hareketleri: kolu parmağa uzanır / iki elle asılıp çeker ---------- */
  function hareketler() {
    if (HAREKET.liste.dunya_ip) return; const H = HAREKET.uzayEkle, s = Math.sin, tp = (a, b, x) => x <= a || x >= b ? 0 : s(PI * (x - a) / (b - a)); if (!H) return;
    H('dunya_ip', { sure: 1.1, dongu: true, gec: .13, uzay: true, ayna: false }, (h, p, t, v) => { // v.x: karakterin soluna +, v.y yukarı
      const x = kis(v.x || 0, -1, 1), yy = kis(v.y || 0, -1, 1), a = s(TAU * p), b = s(TAU * p + 1.5), l = x >= 0, q = Math.abs(x); h.pit = -.05 - .22 * yy; h.rol = -.24 * x + .04 * a; h.gyaw = -.28 * x; h.byaw = .25 * x; h.bpit = -.28 * yy; h.ky = .015 * b;
      const ux = .22 + .74 * q, uy = kis(yy * .95 + .08, -.8, 1) + .06 * a, uz = .42 - .20 * q, kx = .70, ky = .42 + .22 * a, kz = -.10 + .22 * b; if (l) { h.lx = ux; h.ly = uy; h.lz = uz; h.low = .7; h.rx = kx; h.ry = ky; h.rz = kz; } else { h.rx = ux; h.ry = uy; h.rz = uz; h.row = .7; h.lx = kx; h.ly = ky; h.lz = kz; }
      h.alx = .30; h.arx = .22; h.aly = -.80 + .08 * a; h.ary = -.92; h.alz = .28 + .1 * b; h.arz = -.34 - .1 * a; h.alp = .5; h.arp = .7; h.gul = .55; h.cene = .16 + .12 * b; h.kas = -.15; return 0; });
    H('dunya_cek', { sure: .62, temas: .16, gec: .05, uzay: true, ayna: false }, (h, p, t, v) => { const x = v.x >= 0 ? 1 : -1, k = tp(0, 1, Math.pow(p, .55)), u = 1 - yum(.55, 1, p); h.pit = -.42 * k; h.rol = .50 * x * k; h.yaw = -.35 * x * k; h.ky = -.04 * k; h.bpit = .22 * k; h.brol = -.2 * x * k; h.lx = kar(.75, .22, k * u); h.rx = kar(.75, .22, k * u); h.ly = h.ry = kar(.2, -.28, k * u); h.lz = h.rz = kar(.3, .52, k * u); h.alx = h.arx = .12 + .22 * k; h.aly = -.9 + .42 * k; h.ary = -.9 + .36 * k; h.alz = h.arz = .55 * k; h.alp = h.arp = -.3 * k; h.gul = .8; h.cene = .45 * k; h.kas = -.7 * k; return 0; });
  }
  /* ---------- şerit: ip (mürekkep kenarlı, burgulu) + ışıması ---------- */
  function serit(N, r1, r2, en, isima, sira) {
    const P = new Float32Array(N * 6), D = new Float32Array(N * 6), U = new Float32Array(N * 4), I = [], g = new THREE.BufferGeometry(); for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    [['position', P, 3], ['dk', D, 3], ['uu', U, 2]].forEach(a => { const b = new THREE.BufferAttribute(a[1], a[2]); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a[0], b); }); g.setIndex(I); g.setDrawRange(0, 0);
    const uL = { value: 0 }, UC = 'float e=min(q.x,uL-q.x)/uW; if(uL>0.&&e<1.) d=length(vec2(1.-e,q.y)); '; const mal = (w, k) => new THREE.ShaderMaterial({ uniforms: { uL: uL, uW: { value: w }, uR: { value: new THREE.Color(r1) }, uS: { value: new THREE.Color(r2) }, uA: { value: 1 }, uK: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: k ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute vec3 dk; attribute vec2 uu; uniform float uW; varying vec2 q; void main(){ q=uu; gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(dk.xy,0.)*uW*dk.z,1.); }',
      fragmentShader: k ? 'uniform vec3 uR; uniform float uA,uL,uW; varying vec2 q; void main(){ float d=abs(q.y); ' + UC + 'd=max(0.,1.-d); gl_FragColor=vec4(uR,d*d*.55*uA);\n#include <colorspace_fragment>\n}'
        : 'uniform vec3 uR,uS; uniform float uA,uK,uL,uW; varying vec2 q; void main(){ float d=abs(q.y); ' + UC + 'float w=fwidth(q.y)*.9+.01, s=fract(q.x*1.9+q.y*.42); float b=smoothstep(.42,.5,s)*(1.-smoothstep(.9,.98,s)); vec3 c=mix(uR,uS,b); c=mix(c,min(c*1.25+.12,1.),smoothstep(.1,.55,q.y)*(1.-smoothstep(.55,.7,q.y))); c=mix(c,vec3(1.,.36,.2),uK*(.55+.45*b)); c=mix(c,vec3(.024,.007,.051),smoothstep(.66-w,.66+w,d)); gl_FragColor=vec4(c,uA*(1.-smoothstep(1.-w*2.,1.,d)));\n#include <colorspace_fragment>\n}' });
    const grup = new THREE.Group(), a = new THREE.Mesh(g, mal(en, 0)); a.frustumCulled = false; a.renderOrder = sira + 1; if (isima) { const b = new THREE.Mesh(g, mal(isima, 1)); b.frustumCulled = false; b.renderOrder = sira; grup.add(b); grup.isik = b; } grup.add(a); grup.ip = a;
    /* X,Y,Z: orta çizgi; n nokta; kapali: son nokta başa bağlanır; kal(i): kalınlık çarpanı dizisi (yoksa 1) */
    grup.yaz = function (X, Y, Z, n, kapali, kal) {
      n = Math.min(n, N); let u = 0; for (let i = 0; i < n; i++) {
        const o = kapali ? (i - 1 + n - 1) % (n - 1) : Math.max(0, i - 1), s = kapali ? (i + 1) % (n - 1) : Math.min(n - 1, i + 1); let dx = X[s] - X[o], dy = Y[s] - Y[o]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; if (i) u += Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]); const w = kal ? kal[i] : 1;
        for (let j = 0; j < 2; j++) { const k = i * 2 + j; P[k * 3] = X[i]; P[k * 3 + 1] = Y[i]; P[k * 3 + 2] = Z ? Z[i] : 0; D[k * 3] = -dy; D[k * 3 + 1] = dx; D[k * 3 + 2] = (j ? 1 : -1) * w; U[k * 2] = u; U[k * 2 + 1] = j ? 1 : -1; }
      }
      uL.value = kapali ? 0 : u; g.setDrawRange(0, Math.max(0, n - 1) * 6); g.attributes.position.needsUpdate = g.attributes.dk.needsUpdate = g.attributes.uu.needsUpdate = true; grup.visible = n > 1;
    };
    grup.saydam = k => { a.material.uniforms.uA.value = k; if (grup.isik) grup.isik.material.uniforms.uA.value = k; }; grup.gergin = k => { a.material.uniforms.uK.value = k; }; return grup;
  }
  /* ---------- ışık yığını: kayan yıldız izi (0), pırıltı (1), kesik ipucu halkası (2), yumuşak top (3), hava halkası (4), bulutsu (5). Hepsi tek çizim ---------- */
  function yigin(N) {
    const g = new THREE.BufferGeometry(), P = new Float32Array(N * 12), Q = new Float32Array(N * 16), C = new Float32Array(N * 16), I = []; for (let i = 0; i < N; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    [['position', P, 3], ['q', Q, 4], ['r', C, 4]].forEach(a => { const b = new THREE.BufferAttribute(a[1], a[2]); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a[0], b); }); g.setIndex(I); g.setDrawRange(0, 0);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: { value: 0 } },
      vertexShader: 'attribute vec4 q,r; varying vec4 vq,vr; void main(){ vq=q; vr=r; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float uT; varying vec4 vq,vr; float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vq.xy; float t=vq.z, a=0., ek=0.; vec3 c=vr.rgb;
        if(t<.5){ float x=p.x*.5+.5, w=x*x*.95+.04, d=abs(p.y)/w; float g=max(0.,1.-d); a=g*g*x*smoothstep(1.,.965,x); vec3 k=mix(vec3(.86,.16,.62),vec3(1.,.55,.12),smoothstep(.1,.55,x)); k=mix(k,vec3(1.,.93,.5),smoothstep(.45,.9,x*g+.12)); c=mix(k,vec3(1.),smoothstep(.55,.95,g*x)); c*=vr.rgb; a*=1.35; ek=.35; }
        else if(t<1.5){ vec2 b=abs(p); float s=max(0.,1.-(sqrt(b.x)+sqrt(b.y))*1.02), o=max(0.,1.-length(p)); a=min(1.,s*3.2)+o*o*o*.35; c=mix(c,vec3(1.),min(1.,s*2.2)); ek=.55; }
        else if(t<2.5){ float l=length(p), an=atan(p.y,p.x); float h=1.-smoothstep(.035,.05,abs(l-.9)); float k=smoothstep(.40,.46,abs(fract(an*1.59155+uT*.35)-.5)*2.*.9); a=h*(1.-k)+.10*smoothstep(1.,.2,l)*step(l,.9); ek=.2; }
        else if(t<3.5){ float o=max(0.,1.-length(p)); a=o*o; ek=.7; }
        else if(t<4.5){ float l=length(p), h=max(0.,1.-abs(l-.82)/.16); a=h*h; c=mix(c,vec3(1.),h*h*.6); ek=.6; }
        else if(t>6.5){ vec2 q=vec2(p.x,p.y+.08)*1.18; float m=dot(q,q)-.5, v=m*m*m-q.x*q.x*q.y*q.y*q.y; vec2 r=q*1.24+vec2(0.,-.02); float n=dot(r,r)-.5, w=n*n*n-r.x*r.x*r.y*r.y*r.y; a=1.-smoothstep(-.002,.004,v); c=mix(vec3(.17,.08,.25),vec3(1.,.38,.68),1.-smoothstep(-.002,.004,w)); c=mix(c,vec3(1.),1.-smoothstep(.10,.16,length(q-vec2(-.34,.30)))); ek=0.; }
        else if(t>5.5){ float T=uT*.22, y0=-.46-p.x*p.x*.34+.07*sin(p.x*5.+T*2.)+.03*sin(p.x*11.-T*3.), h=(p.y-y0)/(.7+.3*sin(p.x*3.+T)); float isn=gr(vec2(p.x*26.+sin(p.x*7.+T)*2.,T*1.5))*.6+gr(vec2(p.x*60.,T*2.))*.4; float b=(smoothstep(-.02,.13,h)*exp(-max(h,0.)*(3.4-1.6*isn))+.16*smoothstep(-.42,.0,h)*(1.-smoothstep(.0,.11,h))*smoothstep(-1.,-.8,p.y))*(.35+1.1*isn)*(.55+.45*gr(vec2(p.x*3.5-T,3.)))*smoothstep(1.,.75,abs(p.x))*smoothstep(1.,.7,p.y); c=mix(vec3(.30,1.,.62),vec3(.30,.85,1.),smoothstep(.1,.5,h)); c=mix(c,vec3(.78,.42,1.),smoothstep(.35,.95,h)); a=b*.95; ek=.55; }
        else { float l=length(p*vec2(1.,1.15)), n=gr(p*3.2+vq.w*9.+uT*.10)*.6+gr(p*7.-uT*.13)*.4; a=smoothstep(.95,.25,l+(n-.5)*.75)*.80; c=mix(c*.55+vec3(.05,.0,.16),c*1.25+.06,smoothstep(.25,.75,n+p.y*.28)); }
        a=clamp(a*vr.a,0.,1.); gl_FragColor=vec4(pow(max(c,0.),vec3(2.2))*a,a*(1.-ek));
        #include <colorspace_fragment>
      }` });
    /* karışım önceden çarpılmış renkle; renk dönüşümü çarpılmış değerde yapılınca kenarlar parlar: ışık için istenen budur */
    const a = new THREE.Mesh(g, m); a.frustumCulled = false; let n = 0;
    a.sil = () => { n = 0; }; a.bit = t => { m.uniforms.uT.value = t; g.setDrawRange(0, n * 6); g.attributes.position.needsUpdate = g.attributes.q.needsUpdate = g.attributes.r.needsUpdate = true; };
    /* merkez, yarı en vektörü (ax, ay), yarı boy b → dörtgen */
    a.koy = (tur, x, y, z, ax, ay, b, r, al, ek) => { if (n >= N || al < .01) return; const l = Math.hypot(ax, ay) || 1, nx = -ay / l * b, ny = ax / l * b; for (let j = 0; j < 4; j++) { const s = j & 1 ? 1 : -1, t = j & 2 ? 1 : -1, k = n * 4 + j; P[k * 3] = x + ax * s + nx * t; P[k * 3 + 1] = y + ay * s + ny * t; P[k * 3 + 2] = z; Q[k * 4] = s; Q[k * 4 + 1] = t; Q[k * 4 + 2] = tur; Q[k * 4 + 3] = ek || 0; C[k * 4] = r[0]; C[k * 4 + 1] = r[1]; C[k * 4 + 2] = r[2]; C[k * 4 + 3] = al; } n++; };
    return a;
  }
  const BEYAZ = [1, 1, 1], ALTIN = [1, .82, .25], TURK = [.55, .95, 1], PEMBE = [1, .5, .8], MOR = [.62, .42, 1], RENKLI = [[1, 1, 1], [.75, 1, 1], [1, .85, 1], [1, 1, .8], [.8, 1, .85]];
  /* ---------- ağ: ipin içinde kalan file ---------- */
  const AN = 41; function agYap() {
    const g = new THREE.BufferGeometry(), P = new Float32Array((AN + 1) * 3), U = new Float32Array((AN + 1) * 2), I = []; for (let i = 0; i < AN - 1; i++) I.push(AN, i, i + 1); const b = new THREE.BufferAttribute(P, 3), c = new THREE.BufferAttribute(U, 2); b.setUsage(THREE.DynamicDrawUsage); c.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', b); g.setAttribute('uv', c); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 1 } }, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float uA; varying vec2 q; void main(){ float l=length(q); vec2 e=q*(1.+l*l*.55)*2.6; mat2 R=mat2(.707,-.707,.707,.707); e=R*e; vec2 f=abs(fract(e)-.5); float w=fwidth(e.x)*.8+.01, h=max(smoothstep(.435-w,.435+w,f.x),smoothstep(.435-w,.435+w,f.y)); vec3 c=mix(vec3(1.,.86,.42),vec3(1.,.93,.62),h); gl_FragColor=vec4(c,(h*.92+.13+.16*l*l)*uA);\n#include <colorspace_fragment>\n}' });
    const a = new THREE.Mesh(g, m); a.frustumCulled = false; a.renderOrder = 12; const ip = serit(AN, '#ffd23a', '#ff9d1e', .17, .55, 13), X = new Float32Array(AN), Y = new Float32Array(AN), Z = new Float32Array(AN), grup = new THREE.Group(); grup.add(a, ip); grup.visible = false;
    return { grup, X, Y, Z, ip, X0: new Float32Array(AN), Y0: new Float32Array(AN), L: [], ac: false, yaz(cx, cy, z, r) { for (let i = 0; i < AN; i++) { P[i * 3] = X[i]; P[i * 3 + 1] = Y[i]; P[i * 3 + 2] = z; Z[i] = z + .02; U[i * 2] = (X[i] - cx) / r; U[i * 2 + 1] = (Y[i] - cy) / r; } P[AN * 3] = cx; P[AN * 3 + 1] = cy; P[AN * 3 + 2] = z; b.needsUpdate = c.needsUpdate = true; ip.yaz(X, Y, Z, AN, true); }, saydam(k) { m.uniforms.uA.value = k; ip.saydam(k); } };
  }
  let sayiD = {};
  function sayiDoku(n) { if (sayiD[n]) return sayiD[n]; const t = document.createElement('canvas'); t.width = t.height = 192; const x = t.getContext('2d'); x.font = '900 ' + (n > 9 ? 118 : 146) + 'px "Arial Rounded MT Bold","Baloo 2",Nunito,"Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 30; x.strokeStyle = '#2b1540'; x.strokeText(n, 96, 104); x.lineWidth = 12; const g = x.createLinearGradient(0, 40, 0, 160); g.addColorStop(0, '#fffbd0'); g.addColorStop(.5, '#ffd23a'); g.addColorStop(1, '#ff9a1e'); x.strokeStyle = '#fff'; x.strokeText(n, 96, 104); x.fillStyle = g; x.fillText(n, 96, 104); const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; return sayiD[n] = d; }

  /* ---------- çokgen araçları ---------- */
  function icinde(X, Y, a, b, x, y) { let c = false; for (let i = a, j = b; i <= b; j = i++) if ((Y[i] > y) !== (Y[j] > y) && x < (X[j] - X[i]) * (y - Y[i]) / (Y[j] - Y[i]) + X[i]) c = !c; return c; }
  function uzaklik(X, Y, a, b, x, y, kapali) { let e = 1e9; for (let i = kapali ? a : a + 1, j = kapali ? b : a; i <= b; j = i++) { const dx = X[i] - X[j], dy = Y[i] - Y[j], t = kis(((x - X[j]) * dx + (y - Y[j]) * dy) / (dx * dx + dy * dy || 1), 0, 1); e = Math.min(e, Math.hypot(X[j] + dx * t - x, Y[j] + dy * t - y)); } return e; }
  function alan(X, Y, a, b) { let s = 0; for (let i = a, j = b; i <= b; j = i++) s += X[j] * Y[i] - X[i] * Y[j]; return Math.abs(s) / 2; }
  function kesisir(ax, ay, bx, by, cx, cy, dx, dy) { const s = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px); const a = s(ax, ay, bx, by, cx, cy), b = s(ax, ay, bx, by, dx, dy), c = s(cx, cy, dx, dy, ax, ay), d = s(cx, cy, dx, dy, bx, by); return a * b < 0 && c * d < 0; }

  const NC = 420, GRI = '#c9c4e6';
  const OYUN = {
    renk: { perde: '#4fb4f0', gok: '#0b1040' }, uzay: true, muzik: 'dunya', karakter: ['feza', 'bilbo', 'piril'], sure: 76,
    hedefler: k => [[20, 113, 200], [20, 84, 165], [20, 74, 145]][k],

    async kur(y) {
      if (!window.DUNYA_CISIM) await MV.betik('src/yer_dunya_2.js'); hareketler(); const D = DUNYA_CISIM, s = y.s = { L: [], hav: {}, ag: [], yil: [], say: [], kume: [], uydu: [], bul: [] }, g = y.grup;
      /* Dünya: altta, ekranın üçte biri */
      s.dunya = GEZEGEN.olustur('dunya', { yaricap: 33, kalite: MV.pc ? 1 : .7, donme: .7, bak: 20 }); s.dunya.grup.rotation.set(PI * .36, 0, 0); s.dunya.kure.children.forEach(m => { if (m.material.uniforms && m.material.uniforms.uCiz) m.material.uniforms.uCiz.value = .0035; }); g.add(s.dunya.grup); s.ay = GEZEGEN.olustur('ay', { yaricap: 1.5, kalite: .6 }); g.add(s.ay.grup); await MV.nefes();
      s.arka = yigin(140); s.arka.renderOrder = -2; s.on = yigin(200); s.on.renderOrder = 20; g.add(s.arka, s.on);
      s.ist = new THREE.Group(); s.ist.add(D.cisim('istasyon', 5)); g.add(s.ist); await MV.nefes();
      for (const a of D.adlar) { s.hav[a] = []; for (let i = 0; i < 4; i++) { const c = D.cisim(a, 5); c.visible = false; c.ad = a; g.add(c); s.hav[a].push(c); } await MV.nefes(); }
      s.hav.anahtar = [D.cisim('anahtar', 5)]; s.hav.anahtar[0].ad = 'anahtar'; s.hav.anahtar[0].visible = false; g.add(s.hav.anahtar[0]);
      for (let i = 0; i < 4; i++) { const u = D.cisim('uydu', 5); u.yuz = D.yuz(); u.add(u.yuz); u.visible = false; u.ad = 'uydu'; g.add(u); s.uydu.push(u); } await MV.nefes();
      s.dev = new THREE.Group(); s.devC = D.cisim('dev', 6); s.dev.add(s.devC); s.kusak = []; for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(s.kg = s.kg || new THREE.TorusGeometry(1.2, .13, 10, 40), s.kmal = s.kmal || MV.boya({ isl: .7, yum: .1, desen: 'c=mix(R(255,210,58),R(255,157,30),ks(.5,fract(atan(p.y,p.x)*2.6+p.z*4.)));' })); MV.konturEkle(h, 4.5); h.rotation.x = PI / 2 + (i - 1) * .13; h.position.y = [.55, -.62, 1.55][i]; s.dev.add(h); s.kusak.push(h); } s.dev.visible = false; g.add(s.dev); await MV.nefes();
      s.ip = serit(NC + 26, '#ffd23a', '#ff9d1e', .165, .62, 10); g.add(s.ip); s.cX = new Float32Array(NC + 26); s.cY = new Float32Array(NC + 26); s.cZ = new Float32Array(NC + 26); s.kal = new Float32Array(NC + 26);
      s.hort = serit(40, '#f7f3ff', '#3aa0ff', .15, 0, -1); g.add(s.hort); s.hortB = serit(40, '#f7f3ff', '#ff8a1e', .13, 0, -1); g.add(s.hortB); s.hX = new Float32Array(40); s.hY = new Float32Array(40); s.hZ = new Float32Array(40);
      for (let i = 0; i < 8; i++) { const a = agYap(); g.add(a.grup); s.ag.push(a); }
      for (let i = 0; i < 4; i++) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false })); p.renderOrder = 30; p.visible = false; g.add(p); s.say.push({ p, t: 9 }); } [1, 3, 6, 10].forEach(sayiDoku);
      /* ön plan: ekranın alt köşesinde koyu, yakın parçalar */
      s.onp = new THREE.Group(); s.onM = MV.boya({ isl: .1, yum: .3, renk: '#2c2168', desen: 'c*=.8+.5*gr(p.xy*1.3); c=mix(c,c*1.5,smoothstep(-.2,.9,p.y));' }); [['canak', -1, 1.55, .5], ['uc', 1, 1.5, -.5]].forEach(a => { const m = new THREE.Mesh(D.geo(a[0]), s.onM); m.yan = a[1]; m.scale.setScalar(a[2] * .8); m.don = a[3]; s.onp.add(m); }); g.add(s.onp);
      s.cz = { ac: false, n: 0, X: new Float32Array(NC), Y: new Float32Array(NC), T: new Float32Array(NC), geri: 0 };
      this.yildizlar(s); y.grup.traverse(o => { if (o.geometry && o.geometry.attributes.uv && D.hepsi().some(a => D.geo(a) === o.geometry)) o.geometry.userData.ortak = true; });
    },
    yildizlar(s) { const r = MV.rasgele(5); s.toz = []; for (let i = 0; i < 26; i++) s.toz.push({ x: r() * 2 - 1, y: r(), z: 2 + r() * 7, h: .15 + r() * .5, b: .03 + r() * .05, f: r() * 9 }); },

    olcu(y) { const s = y.s, b = KAMERA.boyut(0); s.en = b.en; s.boy = b.boy; s.ust = b.boy / 2; s.alt = -b.boy / 2; s.ym = s.boy / BOY; s.yari = Math.min(s.en / 2, 13); s.sol = -s.yari; s.dik = s.en < 14.5;
      s.cat = s.ust - (s.dik ? 5.7 : 4.7); s.dip = s.alt + s.boy * .37; // oyun alanının üstü ve altı
    },
    basla(y) {
      const s = y.s; KAMERA.kur({ fov: 30, konum: [0, 0, UZ], bak: [0, 0, 0], enAz: { en: 13.2, boy: BOY } }); this.olcu(y);
      s.L.forEach(c => { c.visible = false; }); s.L.length = 0; s.yil.length = 0; s.kume.length = 0; s.bul.length = 0; s.uydu.forEach(u => { u.visible = false; }); s.ag.forEach(a => { a.ac = false; a.grup.visible = false; a.L.length = 0; }); s.say.forEach(p => { p.t = 9; p.p.visible = false; });
      s.dev.visible = false; s.devE = null; s.cz.ac = false; s.cz.n = 0; s.cz.geri = 0; s.sira = 0; s.sonG = -9; s.yak = 0; s.enCok = 0; s.halka = 0; s.bos = 0; s.sag = 0; s.sonYakala = 0; s.yagmur = 0; s.kutla = 0; s.saat = 0; s.gece = 0; s.balon = null; s.ipucu = 0; s.bekle = []; s.sak = 0; s.ot = null; s.gosterE = null; s.gulT = -9; s.parla = 0; s.tikN = 0; s.sozler = {}; s.gT = 0; s.takla = 0; s.cekT = 0; s.tor = 0; s.torA = 0; s.usta = 0; s.seri = 0; s.seriG = 0; s.sersemT = -9; s.tekT = -9; s.elle = 0; s.kn = 0; s.Z = 0; s.ders = null; s.uyHata = 0; s.uyHatir = 0; s.hatir = 0; s.agir = 0; s.yv = 1; s.dersYok = !(y.ilk || KAYIT.yer('dunya').oyun < 2) || y.buyukBasla; s.sonT = 0;
      s.plan = this.plan(y); if (y.buyukBasla) { y.t = T_BUYUK - 5; s.plan = s.plan.filter(p => p.t > T_BUYUK - 6); s.gece = .8; }
      const f = y.k.feza, b = y.k.bilbo, p = y.k.piril; s.cizde = 0; s.f = { x: 0, y: this.evY(y), vx: 0, vy: 0, a: 0, is: 0 }; f.grup.scale.setScalar(FB * (s.dik ? .85 : 1)); b.grup.scale.setScalar(1.75); p.grup.scale.setScalar(1.6); f.anim('suz'); b.anim('suz'); p.anim('suz'); f.duygu('mutlu'); if (f.kask) f.kask(true);
      s.pi = { x: s.yari * .62, y: s.cat - .4, vx: 0, vy: 0 }; y.boyT = 0; this.kareler(y, 0); if (y.buyukBasla) this.kareler(y, 0);
    },
    evY(y) { return y.s.dip - 1.95; },
    /* akış: t (sn), tür, n */
    plan(y) {
      const k = y.kademe, r = y.rnd, P = []; const ek = (t, tur, n, o) => P.push(Object.assign({ t, tur, n }, o || {}));
      ek(.05, 'kume', 3, { ilk: 1, h: 1.0 }); ek(4.2, 'makas', 3, { h: 1.2 }); ek(6.5, 'tek', 1); ek(8, 'dizi', 3); ek(10, 'tek', 1);
      const D = k === 0 ? ['makas', 'uydu', 'dizi', 'altin', 'don', 'uydu', 'makas', 'ikiz', 'dizi', 'uydu', 'altin', 'makas', 'ikiz', 'uydu'] : k === 1 ? ['don', 'makas', 'uydu', 'altin', 'don', 'dizi', 'uydu', 'makas', 'don', 'altin', 'kume', 'don', 'uydu'] : ['ikiz', 'don', 'makas', 'uydu', 'altin', 'ikiz', 'don', 'dizi', 'uydu', 'ikiz', 'makas', 'altin', 'don', 'ikiz'];
      let t = 12.5; const ara = [2.9, 2.75, 2.6][k]; for (let i = 0; t < T_BUYUK - 5; i++) { const a = D[i % D.length]; ek(t, a, a === 'makas' ? 3 + (r() < .35 + .2 * k ? 1 : 0) : a === 'dizi' ? 3 + (r() < .5 ? 1 : 0) : a === 'don' ? 4 + (r() < .4 ? 1 : 0) : a === 'kume' ? 3 : a === 'ikiz' ? 2 : 1); if (i % 2 === 1) ek(t + 1.4, 'tek', 1); t += ara * (y.s.dik ? 1.3 : 1) * (1.08 - .28 * t / T_BUYUK) * (a === 'tek' || a === 'altin' ? .6 : 1); }
      for (const t of [30, 47]) { for (const q of P) if (q.t >= t - .8 && q.t < t + 4.4) q.t = -1; P.push({ t, tur: 'suru', n: y.s.dik ? 7 : 9 }); } return P.filter(q => q.t >= 0).sort((a, b) => a.t - b.t);
    },
    hizC(y) { return (1 + .14 * y.kademe + .06 * kis(y.zor, -2, 6)) * (1 - .22 * Math.min(.5, y.yardim)) * this.tempo(y) * (1 + .22 * (y.s.usta || 0)); },
    /* ilk 12 sn yumuşak; sonra dalga dalga (nefes payıyla) artar */
    tempo(y) { const Z = y.s.Z || 0; return .95 + .42 * yum(12, 56, Z) + (Z > 16 ? .10 * Math.sin((Z - 16) * .42) : 0); },
    zorMu(y) { return (y.s.Z || 0) > 12 && !y.s.ders && y.evre !== 'goster'; },
    al(y, ad) { const s = y.s, h = s.hav[ad]; let c = null; for (const a of h) if (!a.dolu) { c = a; break; } if (!c && ad !== 'anahtar') for (const k in s.hav) if (k !== 'anahtar') for (const a of s.hav[k]) if (!a.dolu) { c = a; break; } if (!c) return null; c.dolu = true; c.visible = true; c.scale.setScalar(.01); c.yas = 0; c.ag_ = null; c.kume = null; c.ox = c.oy = 0; c.itx = c.ity = 0; c.don = (y.rnd() - .5) * 1.6; c.dy = y.rnd() * TAU; c.rotation.set(.15, 0, (y.rnd() - .5) * 1.2); c.ez = 0; c.ezv = 0; c.f = y.rnd() * 9; c.ciktan = 0; c.altin = c.ad === 'anahtar'; c.bozuk = 0; s.L.push(c); return c; },
    birak(y, c) { const i = y.s.L.indexOf(c); if (i >= 0) y.s.L.splice(i, 1); c.dolu = false; c.visible = false; },
    rasAd(y) { const A = DUNYA_CISIM.adlar, s = y.s; let a; do { a = A[y.rnd() * A.length | 0]; } while (a === s.sonAd); return s.sonAd = a; },
    dogur(y, p) {
      const s = y.s, r = y.rnd, H = this.hizC(y) * (p.h || 1), yon = s.yonS = -(s.yonS || (r() < .5 ? 1 : -1)), W = s.yari, orta = (s.cat + s.dip) / 2, yuk = s.cat - s.dip; const tk = { n: 0 }; const koy = (ad, x, yy, vx, vy) => { const c = this.al(y, ad); if (c) { c.takim = tk; tk.n++; c.x = x; c.y = yy; c.vx = vx; c.vy = vy; } return c; };
      if (p.tur === 'kume') { const h = (p.ilk ? 1.5 : 1.7) * H, x0 = p.ilk ? -yon * W * .62 : -yon * (W + 1.6), y0 = p.ilk ? orta - yuk * .02 : orta + (r() - .35) * yuk * .5; for (let i = 0; i < p.n; i++) { const a = i / p.n * TAU + r(), R = p.ilk ? 1.15 : 1.35; koy(this.rasAd(y), x0 + Math.cos(a) * R, y0 + Math.sin(a) * R, yon * h, (p.ilk ? .05 : -.1)); } }
      else if (p.tur === 'makas') { const T = 2.7 / H, mx = (r() < .5 ? -1 : 1) * W * (.36 + .22 * r()), my = orta + (r() - .3) * yuk * .45; for (let i = 0; i < p.n; i++) { const a = i / p.n * TAU + r() * .5, tx = mx + Math.cos(a) * 1.05, ty = my + Math.sin(a) * 1.05, yn = i % 2 ? 1 : -1; let sx = yn * (W + 1.2), sy = kis(ty + (r() - .5) * 5, s.dip - .5, s.cat); if (Math.abs(sx - tx) / T > 5.2) sx = tx + Math.sign(sx - tx) * 5.2 * T; koy(this.rasAd(y), sx, sy, (tx - sx) / T, (ty - sy) / T); } }
      else if (p.tur === 'dizi') { const h = 2.05 * H, y0 = orta + (r() - .3) * yuk * .55, eg = (r() - .5) * .5; for (let i = 0; i < p.n; i++) { const c = koy(this.rasAd(y), -yon * (W + 1.2 + i * 2.0), y0, yon * h, eg); if (c) { c.dalga = .55; c.fz = i * .9; } } }
      else if (p.tur === 'don') { const K = { x: -yon * (W + 2.6), y: orta + (r() - .3) * yuk * .25, vx: yon * 1.75 * H, vy: 0, w: (r() < .5 ? -1 : 1) * 1.35 * H, a: r() * TAU, R: 2.05, yas: 0 }; s.kume.push(K); for (let i = 0; i < p.n; i++) { const c = koy(this.rasAd(y), K.x, K.y, 0, 0); if (c) { c.kume = K; c.ka = i / p.n * TAU; } } if (r() < [.35, .6, .75][y.kademe]) this.uyduKoy(y, K.x, K.y, K); }
      else if (p.tur === 'ikiz') { const h = 3.5 * H, y0 = orta + (r() - .2) * yuk * .6, vy = (r() - .5) * 1.2; for (let i = 0; i < 2; i++) { const c = koy(this.rasAd(y), -yon * (W + 1.2 + i * .4), y0 + (i - .5) * 1.5, yon * h, vy); if (c) c.hizli = 1; } }
      else if (p.tur === 'suru') { const h = 2.3 * H; for (let i = 0; i < p.n; i++) { const c = koy(this.rasAd(y), -yon * (W + 1.2 + (i % 3) * 1.35 + r() * .4 + (i / 3 | 0) * .9), orta + yuk * .04 + ((i / 3 | 0) - 1) * 1.45 + (r() - .5) * .4, yon * h, 0); if (c) { c.dalga = .35; c.fz = i; } } y.k.bilbo.anim('isaret', { uzay: true, sonra: 'suz' }); y.cal('bilbo_hav'); y.cal('kuyruklu', { guc: .6 }); s.parla = Math.max(s.parla, .6); }   // çöp sürüsü: büyük av
      else if (p.tur === 'altin') { const c = koy('anahtar', -yon * (W + 1.2), orta + yuk * .1, yon * 2.9 * H, 1.15); if (c) { c.kavis = -.42; if (s.Z > 24) { const u = this.uyduKoy(y, c.x - yon * .3, c.y - 2.3, null, c.vx); if (u) { u.vy = .55; u.kavis = -.2; } } } y.cal('ding', { guc: .7 }); }
      else if (p.tur === 'uydu') { const y0 = orta + (r() - .3) * yuk * .4; const u = this.uyduKoy(y, -yon * (W + 2), y0, null, yon * 1.75 * H); if (u) for (let i = 0; i < 2; i++) koy(this.rasAd(y), u.x - yon * .1, y0 + (i ? 1.45 : -1.45), yon * 1.75 * H, 0); }
      else koy(this.rasAd(y), -yon * (W + 1.2), orta + (r() - .4) * yuk * .7, yon * (1.5 + r() * .8) * H, (r() - .5) * .5);
    },
    /* Feza'nın başı ve gövdesi çevresi boş kalır: gelen parça üstünden ya da altından dolanır */
    kacin(s, e, dt, D) { const ay = kis(e.y, s.f.y + .9, s.f.y + 2.9), fx = e.x - s.f.x, fy = e.y - ay, l = Math.hypot(fx, fy) || .01; if (l >= D) return; const k = (D - l) * Math.min(1, dt * 14), ust = e.y > s.f.y + .6 ? 1 : -1, h = e.kume || e; h.x += fx / l * k; h.y += fy / l * k + ust * k * .9; if (h !== e) { e.x += fx / l * k; e.y += fy / l * k + ust * k * .9; } },
    uyduKoy(y, x, yy, K, vx) { const u = y.s.uydu.find(a => !a.visible); if (!u || !y.s.dersYok || y.s.uydu.filter(a => a.visible).length >= (y.kademe ? 3 : 2)) return null; u.visible = true; u.x = x; u.y = yy; u.vx = vx || 0; u.vy = 0; u.kavis = 0; u.kume = K; u.gul = 0; u.sp = 0; u.yas = 0; u.goz = 0; u.kir = 2; u.scale.setScalar(.01); return u; },

    /* ---------- gösterme: hayalet el ilk kümenin çevresine halka çizer ---------- */
    goster(y) { y.soyle('dunya_yap', { oncelik: 1 }); y.gosterHiz = .5; y.s.gosterE = { t: 0 }; },
    gosterBitti(y) { const s = y.s, e = s.gosterE, T = s.sonT || 0; s.gosterE = null; if (s.cz.ac) { s.cz.ac = false; s.cz.geri = .01; } s.bekle.forEach(b => { b.t -= T; }); s.cekT = s.takla = s.ipucu = s.sonYakala = 0; if (e && e.kapandi && s.L.filter(q => !q.ag_).length < 3) this.dogur(y, { tur: 'kume', n: 3, ilk: 1, h: 1 }); },
    gosterCiz(y, dt) { // hayalet elle birlikte oyunun kendi ipi halka çizer ve gerçekten yakalar
      const s = y.s, e = s.gosterE, c = s.cz; s.sonT = y.t; e.t += dt / y.gosterHiz; if (e.kapandi) return; const K = this.enIyi(y, 2.4); if (!K) return; const R = K.m + 1.35;
      if (e.t > .5 && !e.bas) { e.bas = 1; const L = []; for (let i = 0; i <= 20; i++) { const a = -PI * .5 + i / 20 * TAU; L.push(V(K.x + K.vx * .4 + Math.cos(a) * R, K.y + Math.sin(a) * R, 0)); } y.el(L, { tur: 'halka', sure: 1.3 }); c.ac = true; c.n = 0; c.uz = 0; s.tikN = 0; }
      if (!e.bas) return; const u = kis((e.t - .5) / 1.3, 0, 1); s.elX = K.x + Math.cos(-PI / 2 + u * TAU) * R; s.elY = K.y + Math.sin(-PI / 2 + u * TAU) * R; const m = Math.max(2, Math.round(u * 34)); c.uz = R * u * TAU; c.n = m; for (let i = 0; i < m; i++) { const a = -PI / 2 + u * TAU * i / (m - 1); c.X[i] = K.x + Math.cos(a) * R; c.Y[i] = K.y + Math.sin(a) * R; c.T[i] = y.t - (m - i) * .02; }
      if (u >= 1) { e.kapandi = 1; y.elBitir(); this.kapat(y, 0, m - 1); c.ac = false; c.n = 0; y.gosterHiz = 1; }
    },

    /* ders: dost uydu tek başına gelir; el yalnız yanındaki çöpleri sarar. Doğrusu yapılınca (ya da 6.5 sn'de) sürer, bedeli yok */
    dersAc(y) {
      const s = y.s, yn = (s.yonS || 1) > 0 ? -1 : 1, ox = yn * s.yari * .56, oy = (s.cat + s.dip) / 2 + .1; s.dersYok = true; s.agir = 0; y.elBitir(); for (const e of s.L) if (!e.ag_) { e.kume = null; e.vx = (e.x > 0 ? 1 : -1) * 16; e.vy = 0; e.kavis = 0; }   // sahne boşalır
      const D = s.ders = { t: 0, x: ox + yn * .7, y: oy - 1.25, L: [], u: this.uyduKoy(y, ox - yn * 1.9, oy + 1.6, null, 0) }; for (let i = 0; i < 2; i++) { const c = this.al(y, this.rasAd(y)); if (c) { c.x = D.x + (i ? .8 : -.8); c.y = D.y + (i ? .25 : -.2); c.vx = c.vy = 0; c.takim = { n: 0 }; D.L.push(c); } }
      if (window.ANLATICI && ANLATICI.dikkat) ANLATICI.dikkat('dunya'); else y.soyle('dunya_dikkat', { oncelik: 2 }); y.cal('ding', { guc: .6 }); y.k.piril.anim('isaret', { uzay: true, sonra: 'suz' });
    },
    dersAdim(y, dt) {
      const s = y.s, D = s.ders; D.t += dt; if (D.t > (D.el || 0) * 2.9 + .8 && !s.cz.ac && D.el !== 2) { D.el = (D.el || 0) + 1; this.halkaGoster(y, D.x, D.y, 1.75); }
      const al = D.L.some(e => e.ag_ || !e.dolu); if (al || D.t > 6.5) { s.ders = null; y.elBitir(); if (al) { y.cal('basari'); s.parla = 1.2; this.pir(y, D.x, D.y, 14, ALTIN); if (D.u) D.u.gul = .8; } if (D.u) D.u.vx = (D.u.x > 0 ? 1 : -1) * 2.2; for (const e of D.L) if (!e.ag_) e.vx = (e.x > 0 ? 1 : -1) * 1.6; }
    },
    halkaGoster(y, x, yy, R) { const L = []; for (let i = 0; i <= 20; i++) { const a = PI / 2 + i / 20 * TAU; L.push(V(x + Math.cos(a) * R, yy + Math.sin(a) * R, 0)); } y.el(L, { tur: 'halka', sure: 1.5 }); },
    /* ---------- parmak ---------- */
    parmak(y, o) {
      const s = y.s, c = s.cz; if (o.tur === 'bas') { const p = KAMERA.duzlem(o.x, o.y, 0); s.elX = p.x; s.elY = p.y; c.basT = y.t; if (s.yagmur > 0) { this.yagdir(y, p.x, p.y); return; } if (y.t < s.sersemT) return; c.ac = true; c.n = 0; c.geri = 0; c.kapandi = 0; c.uz = 0; s.tikN = 0; this.nokta(y, p.x, p.y); y.cal('fuu', { guc: .35, hiz: 1.5 }); if (s.ilkBas === undefined) s.ilkBas = y.t; }
      else if (o.tur === 'surukle') { const p = KAMERA.duzlem(o.x, o.y, 0); if (s.yagmur > 0) { if (Math.hypot(p.x - s.elX, p.y - s.elY) > 1.5) { s.elX = p.x; s.elY = p.y; this.yagdir(y, p.x, p.y); } return; } s.elX = p.x; s.elY = p.y; if (!c.ac) return; this.cizgi(y, p.x, p.y); }
      else if (o.tur === 'birak') { if (c.ac) this.biraktı(y); }
      else if (o.tur === 'dokun') this.dokun(y, s.elX, s.elY);
    },
    cizgi(y, px, py) { const c = y.s.cz; if (!c.n) return this.nokta(y, px, py); const x0 = c.X[c.n - 1], y0 = c.Y[c.n - 1], d = Math.hypot(px - x0, py - y0), k = Math.ceil(d / .2); if (d < .1) return; for (let i = 1; i <= k && c.ac; i++) { this.nokta(y, x0 + (px - x0) * i / k, y0 + (py - y0) * i / k); if (c.kapandi) { c.kapandi = 0; return; } } },
    ipBoy(y) { return y.s.devE ? 46 : kar(22, [19, 17.5, 17][y.kademe], yum(12, 26, y.s.Z || 0)) + 3 * Math.min(.5, y.yardim); },
    nokta(y, x, yy) {
      const s = y.s, c = s.cz; if (c.n) c.uz += Math.hypot(x - c.X[c.n - 1], yy - c.Y[c.n - 1]); if (c.n >= NC) this.kis(c, 1); c.X[c.n] = x; c.Y[c.n] = yy; c.T[c.n] = y.t; c.n++;
      const B = this.ipBoy(y); while (c.uz > B && c.n > 2) { c.uz -= Math.hypot(c.X[1] - c.X[0], c.Y[1] - c.Y[0]); this.kis(c, 1); }
      if (c.uz > (s.tikN + 1) * 1.35 && s.tikN < 14) { s.tikN++; y.cal('tik', { nota: s.tikN, guc: .5 }); }
      if (c.n < 8 || c.uz < 3.2) return; const i = c.n - 1; let j = -1, yol = 0;
      for (let k = i - 1; k > 0; k--) { yol += Math.hypot(c.X[k + 1] - c.X[k], c.Y[k + 1] - c.Y[k]); if (yol < 3) continue; if (kesisir(c.X[i - 1], c.Y[i - 1], c.X[i], c.Y[i], c.X[k - 1], c.Y[k - 1], c.X[k], c.Y[k])) { j = k; break; } if (yol > 5.2 && Math.hypot(c.X[k] - x, c.Y[k] - yy) < .5 && this.donme(c, k, i) > 5) { j = k; break; } }
      if (j >= 0) this.kapat(y, j, i);
    },
    kis(c, a) { c.X.copyWithin(0, a, c.n); c.Y.copyWithin(0, a, c.n); c.T.copyWithin(0, a, c.n); c.n -= a; },
    donme(c, a, b) { let cx = 0, cy = 0; for (let i = a; i <= b; i++) { cx += c.X[i]; cy += c.Y[i]; } cx /= b - a + 1; cy /= b - a + 1; let t = 0; for (let i = a + 1; i <= b; i++) { let d = Math.atan2(c.Y[i] - cy, c.X[i] - cx) - Math.atan2(c.Y[i - 1] - cy, c.X[i - 1] - cx); if (d > PI) d -= TAU; if (d < -PI) d += TAU; t += d; } return Math.abs(t); },
    /* parmak kalktı: uçlar yeterince yakınsa ip kendisi kapanır (eğri büğrü, yarım halka da olur) */
    'biraktı'(y) {
      const s = y.s, c = s.cz; c.ac = false; const n = c.n - 1; if (n > 5 && c.uz > 3) {
        let yol = 0, en = 1e9, ej = -1; for (let j = n - 1; j >= 0; j--) { yol += Math.hypot(c.X[j + 1] - c.X[j], c.Y[j + 1] - c.Y[j]); if (yol < 3.2) continue; const d = Math.hypot(c.X[j] - c.X[n], c.Y[j] - c.Y[n]), pay = Math.max(1.6 + 1.4 * y.yardim, (.40 + .16 * y.yardim) * yol); if (d < pay && d / yol < en) { en = d / yol; ej = j; } }
        if (ej >= 0 && alan(c.X, c.Y, ej, n) > .9) { this.kapat(y, ej, n); c.ac = false; return; }
      }
      c.geri = .001; const kisa = c.uz < 1.2; if (kisa) return; y.cal('tel', { guc: .7 }); s.f.is = -.5; const E = s.devE;
      if (E) { if (E.ev !== 'bekle') return; let t = 0, en = 1e9; for (let i = 0; i <= n; i++) { en = Math.min(en, Math.hypot(c.X[i] - E.x, c.Y[i] - E.y)); if (i) { let q = Math.atan2(c.Y[i] - E.y, c.X[i] - E.x) - Math.atan2(c.Y[i - 1] - E.y, c.X[i - 1] - E.x); if (q > PI) q -= TAU; if (q < -PI) q += TAU; t += q; } } if (Math.abs(t) > 2.4 && c.uz > 3 && en < 5) { this.sar(y); this.sifirCiz(y); c.ac = false; } else { E.av += 2.2; E.sar = .4; y.cal('gulme', { guc: .7 }); y.cal('boing', { guc: .5 }); } return; }   // yarısını saran çizgi de sayılır; değen gıdıklar
      let yk = null, yd = 1.3; for (const e of s.L) if (!e.ag_) { const q = Math.min(Math.hypot(e.x - c.X[n], e.y - c.Y[n]), uzaklik(c.X, c.Y, 0, n, e.x, e.y) + .3); if (q < yd) { yd = q; yk = e; } } if (yk) { this.tekDene(y, yk); c.ac = false; return; }   // kısa çizgi: değdiği tek parçayı yakalar
      for (const e of s.L) if (!e.ag_ && uzaklik(c.X, c.Y, 0, n, e.x, e.y) < 1.0) { const l = Math.hypot(c.X[n] - c.X[0], c.Y[n] - c.Y[0]) || 1; e.itx += (c.X[n] - c.X[0]) / l * 1.6; e.ity += (c.Y[n] - c.Y[0]) / l * 1.6; e.ezv = 6; e.don += 2; y.cal('boing', { guc: .4 }); } // ip değdi: itekler
      s.bos++; y.tokezle();
    },
    dokun(y, x, yy) { const s = y.s; if (s.yagmur > 0 || y.t < s.sersemT) return; for (const e of s.L) if (!e.ag_ && Math.hypot(e.x - x, e.y - yy) < 1.35) return this.tekDene(y, e); for (const u of s.uydu) if (u.visible && Math.hypot(u.x - x, u.y - yy) < 1.4) return this.gidikla(y, u); const f = s.f; if (Math.hypot(f.x - x, f.y + 2 - yy) < 1.8) { y.k.feza.anim('takla', { sonra: 'suz' }); y.cal('takla'); } else if (Math.hypot(s.pi.x - x, s.pi.y + .8 - yy) < 1.3) { y.k.piril.anim('takla', { sonra: 'suz' }); y.cal('piril_sevin'); } },
    gidikla(y, u) { u.gul = 1.5; u.sp = 7 * (u.x > 0 ? 1 : -1); y.cal('gulme'); this.pir(y, u.x, u.y, 7, PEMBE); },

    /* ---------- halka kapandı ---------- */
    /* dokununca / kısa çizgide: yalnız Feza'ya yakın olan, ağır ağır; uzaktaki seker kaçar */
    tekDene(y, e) {
      const s = y.s, uz = Math.hypot(e.x - s.f.x, e.y - s.f.y - 2.2), z = this.zorMu(y); if (z && (uz > 5.2 || y.t - s.tekT < 2.4)) { const l = uz || 1; e.itx += (e.x - s.f.x) / l * 2.6; e.ity += (e.y - s.f.y - 2.2) / l * 1.6; e.ezv = 9; e.don += 3; y.cal('boing', { guc: .5 }); this.pir(y, e.x, e.y, 3, ALTIN); s.ipucu = y.t + 1.6; s.ipE = e; return; }
      s.tekT = y.t; this.tekYakala(y, e); },
    tekYakala(y, e) { const c = y.s.cz; for (let i = 0; i < 16; i++) { c.X[i] = e.x + Math.cos(i / 15 * TAU) * .95; c.Y[i] = e.y + Math.sin(i / 15 * TAU) * .95; c.T[i] = y.t; } c.n = 16; c.geri = 0; this.kapat(y, 0, 15, e); },
    /* seri bozulur: Feza'nın çevresindeki yıldızlar saçılır, bir an başı döner */
    boz(y, sn) { const s = y.s; if (s.seri) this.pir(y, s.f.x, s.f.y + 2.6, 4 + s.seri * 3, PEMBE); s.seri = 0; s.usta = Math.max(0, s.usta - .3); if (!this.zorMu(y)) return; s.sersemT = y.t + sn; s.cekT = y.t + sn; y.k.feza.anim('sersem', { uzay: true }); y.k.feza.duygu('saskin'); s.ayil = 1; y.cal('takla', { guc: .7 }); },
    kapat(y, a, b, tek) {
      const s = y.s, c = s.cz, X = c.X, Y = c.Y; c.kapandi = 1; if (s.devE) { const e = s.devE; let cx = 0, cy = 0; for (let i = a; i <= b; i++) { cx += X[i]; cy += Y[i]; } cx /= b - a + 1; cy /= b - a + 1; if (e.ev === 'bekle' && (icinde(X, Y, a, b, e.x, e.y) || Math.hypot(cx - e.x, cy - e.y) < 2.8)) { this.sar(y); return this.sifirCiz(y); } }
      const L = tek ? [tek] : s.L.filter(e => !e.ag_ && e.yas > .15 && (icinde(X, Y, a, b, e.x, e.y) || uzaklik(X, Y, a, b, e.x, e.y, true) < .5 + .25 * y.yardim)); let us = null; if (!tek) for (const u of s.uydu) if (u.visible && u.yas > .3 && icinde(X, Y, a, b, u.x, u.y)) us = u;
      if (y._balon && icinde(X, Y, a, b, y._balon.grup.position.x, y._balon.grup.position.y)) { y.kesifAl(); this.pir(y, X[b], Y[b], 10, ALTIN); s.parla = 1; }
      if (us) { this.gidikla(y, us); for (const k of L) { const l = Math.hypot(k.x - us.x, k.y - us.y) || 1; k.kume = null; k.itx = (k.x - us.x) / l * 5; k.ity = (k.y - us.y) / l * 4; k.ezv = 9; } L.length = 0; y.cal('boing'); y.tokezle(); for (let i = 0; i < 3; i++) s.yil.push({ tur: 4, x: us.x, y: us.y, z: .6, vx: 0, vy: 0, t: -i * .1, o: .6, b: .6, bb: 3.2, dz: 1, r: PEMBE }); for (let i = 1; i < 7; i++) s.yil.push({ tur: 1, x: kar(us.x, s.f.x, i / 7), y: kar(us.y, s.f.y + 2.6, i / 7), z: .7, vx: 0, vy: 0, t: -i * .04, o: .5, b: .55, r: PEMBE, sn: 1 });   // neden: uydudan Feza'ya parlama
        if (++s.uyHata >= 2 && s.uyHatir < 2 && !s.ders) { s.uyHata = 0; s.uyHatir++; s.hatir = y.t + 1.1; y.soyle('dunya_dikkat', { oncelik: 2 }); } }   // çalışan uydu ağı patlatır: hepsi saçılır
      const g = s.ag.find(q => !q.ac); if (!g) return this.sifirCiz(y); g.ac = true; g.grup.visible = true; g.t = 0; g.saydam(1); g.L = L; g.n = L.length; g.ev = L.length ? 'kapan' : 'bos';
      /* çokgeni AN noktaya eşit aralıkla böl */
      let top = 0; for (let i = a; i < b; i++) top += Math.hypot(X[i + 1] - X[i], Y[i + 1] - Y[i]); top += Math.hypot(X[a] - X[b], Y[a] - Y[b]); let i = a, al = 0, kx = X[a], ky = Y[a]; const adim = top / (AN - 1); g.X0[0] = kx; g.Y0[0] = ky; for (let q = 1; q < AN; q++) { let kal = adim; for (let em = 0; em < 500; em++) { const nx = i < b ? X[i + 1] : X[a], ny = i < b ? Y[i + 1] : Y[a], d = Math.hypot(nx - kx, ny - ky); if (d >= kal || i > b) { const t = d ? Math.min(1, kal / d) : 0; kx += (nx - kx) * t; ky += (ny - ky) * t; break; } kal -= d; kx = nx; ky = ny; i++; } g.X0[q] = kx; g.Y0[q] = ky; }
      let cx = 0, cy = 0; if (L.length) { for (const e of L) { cx += e.x; cy += e.y; } cx /= L.length; cy /= L.length; } else { for (let q = 0; q < AN; q++) { cx += g.X0[q]; cy += g.Y0[q]; } cx /= AN; cy /= AN; }
      let R = .9; for (const e of L) R = Math.max(R, Math.hypot(e.x - cx, e.y - cy) + .85); g.cx = cx; g.cy = cy; g.R = R; g.r2 = L.length > 1 ? 1.05 + .18 * Math.min(6, L.length) : 1.08; let ac = Math.atan2(g.Y0[0] - cy, g.X0[0] - cx), sg = 0; for (let q = 1; q < AN; q++) sg += (g.X0[q - 1] - cx) * (g.Y0[q] - cy) - (g.X0[q] - cx) * (g.Y0[q - 1] - cy); g.a0 = ac; g.sg = sg < 0 ? -1 : 1; s.f.is = 1;
      if (!L.length) { y.cal(us ? 'tel' : 'fuu', { guc: .7 }); this.boz(y, us ? 1.0 : .8); if (!us) { s.bos++; y.tokezle(); y.k.piril.anim(y.rnd() < .5 ? 'saskin' : 'takla', { uzay: true, sonra: 'suz' }); } return this.sifirCiz(y); }
      L.forEach((e, k) => { e.ag_ = g; e.bx = e.x; e.by = e.y; e.kume = null; e.pa = k / L.length * TAU + .4; e.ezv = 7; });
      const alt = L.some(e => e.altin), n = L.length; s.uyHata = 0; if (n > 1) { s.seri = Math.min(6, s.seri + 1); s.usta = Math.min(1, s.usta + (n > 2 ? .14 : .05)); s.seriG = 1; } const tk = L[0].takim, tam = n > 2 && tk && tk.n > 2 && L.filter(e => e.takim === tk).length === tk.n; g.puan = PUAN[Math.min(4, n)] + (alt ? 4 : 0) + Math.max(0, n - 4) * 2 + (n > 1 ? s.seri - 1 : 0) + (tam ? 4 : 0);
      if (tam) { s.tam = (s.tam || 0) + 1; y.cal('kutla', { guc: .6 }); for (let i = 0; i < 6; i++) s.yil.push({ tur: 4, x: cx, y: cy, z: .3, vx: 0, vy: 0, t: -i * .05, o: .6, b: R * .5, bb: R + 1.6 + i * .3, dz: 1, r: [[1, .4, .5], [1, .7, .3], [1, .95, .4], [.4, 1, .6], [.4, .8, 1], [.8, .5, 1]][i] }); }   // bütün takım tek halkada: gökkuşağı
      s.halka++; s.enCok = Math.max(s.enCok, n); s.sonYakala = y.t; y.basari(); s.yil.push({ tur: 4, x: cx, y: cy, z: .3, vx: 0, vy: 0, t: 0, o: .45, b: R * .6, bb: R + 1.2 + n * .5, dz: 1, r: alt ? [1, .8, .3] : n > 3 ? [.55, 1, .85] : [1, .9, .55] }); if (n >= 4) s.takla = y.t + 1.15; y.cal('halka', { nota: 2 + n * 2 + s.seri }); y.cal('kapat', { guc: .6 }); if (n >= 3) { ZAMAN.yavas(.3, .16); KAMERA.it(3); s.parla = 1; y.cal('basari', { guc: .8 }); }
      this.rakam(y, g.puan, cx, cy + g.r2 + .5, n); this.pir(y, cx, cy, 5 + n * 3, alt ? ALTIN : TURK); y.k.feza.duygu(n > 1 ? 'mutlu' : 'odak'); this.sifirCiz(y);
    },
    sifirCiz(y) { const c = y.s.cz; c.n = 0; c.uz = 0; y.s.tikN = 0; c.kapandi = 1; if (!GIRDI.p.basili) c.ac = false; },
    rakam(y, n, x, yy, k) { const s = y.s, p = s.say.reduce((a, b) => a.t > b.t ? a : b); p.p.material.map = sayiDoku(n); p.p.material.needsUpdate = true; p.t = 0; p.x = kis(x, -s.en / 2 + 1.3, s.en / 2 - 1.3); p.y = Math.min(yy, s.cat + .3); p.b = 1.5 + Math.min(4, k) * .32; p.p.visible = true; },
    pir(y, x, yy, n, r) { const s = y.s; for (let i = 0; i < n; i++) { const a = y.rnd() * TAU, h = 2.5 + y.rnd() * 5; s.yil.push({ tur: 1, x, y: yy, z: .8, vx: Math.cos(a) * h, vy: Math.sin(a) * h, t: 0, o: .45 + y.rnd() * .35, b: .22 + y.rnd() * .22, r, sn: 3.5 }); } },

    /* ağ → Dünya → kayan yıldızlar */
    agAdim(y, g, dt) {
      const s = y.s; g.t += dt; const t = g.t; let cx = g.cx, cy = g.cy, r, z = .4, k = yum(0, .17, t), bk = 1;
      if (g.ev === 'bos') { r = kar(1, .2, yum(.05, .4, t)); for (let q = 0; q < AN; q++) { g.X[q] = cx + (g.X0[q] - cx) * r; g.Y[q] = cy + (g.Y0[q] - cy) * r; } g.saydam(1 - yum(.18, .4, t)); g.yaz(cx, cy, z, 1.5 * r + .3); if (t > .42) this.agSil(g); return; }
      const esn = t < .17 ? 1 : 1 + Math.sin((t - .17) * 30) * Math.exp(-(t - .17) * 9) * .22, sik = yum(.16, .34, t); r = kar(g.R, g.r2, sik) * esn;
      if (t > .50) { if (!g.fir) { g.fir = 1; y.cal('firlat', { guc: .8 }); this.cek(y); s.f.is = 1.4; g.hx = kis(cx * .72 + (y.rnd() - .5) * 2, -s.yari * .8, s.yari * .8); g.hy = s.dip - 3.3 - Math.abs(g.hx) * .10; } const u = kis((t - .50) / .46, 0, 1), e = u * u * (1.6 - .6 * u), kv = Math.sin(u * PI) * 1.3; cx = kar(g.cx, g.hx, e) + kv * (g.cx > s.f.x ? 1 : -1) * .7; cy = kar(g.cy, g.hy, e) + kv * .7; bk = kar(1, .36, e); r *= bk; z = kar(.4, -4, e); if (y.rnd() < dt * 90) s.yil.push({ tur: 3, x: cx, y: cy, z: z - .3, vx: 0, vy: 0, t: 0, o: .35, b: .5 * bk + .2, r: [1, .7, .3] }); if (u >= 1) return this.yan(y, g, cx, cy); }
      const don = g.t * 1.5 * g.sg; for (let q = 0; q < AN; q++) { const a = g.a0 + g.sg * q / (AN - 1) * TAU + (t > .5 ? (t - .5) * 6 : 0), x2 = cx + Math.cos(a) * r, y2 = cy + Math.sin(a) * r; g.X[q] = kar(g.X0[q], x2, k); g.Y[q] = kar(g.Y0[q], y2, k); } g.X[AN - 1] = g.X[0]; g.Y[AN - 1] = g.Y[0]; g.yaz(cx, cy, z + .75 * bk, r); g.saydam(1);
      for (const e of g.L) { const pr = g.n > 1 ? g.r2 * .50 * bk : 0, a = e.pa + don * .5, hx = cx + Math.cos(a) * pr, hy = cy + Math.sin(a) * pr, m = yum(.08, .32, t); e.x = kar(e.bx, hx, m); e.y = kar(e.by, hy, m); e.z_ = z; e.bk = bk * (g.n > 2 ? .82 : 1) * kar(1, .92, m); }
    },
    cek(y) { const f = y.k.feza; y.s.cekT = y.t + .55; f.anim(HAREKET.liste.dunya_cek ? 'dunya_cek' : 'firlat', { uzay: true, sonra: 'suz', x: (y.s.elX || 0) - y.s.f.x }); },
    agSil(g) { g.ac = false; g.grup.visible = false; g.fir = 0; g.L = []; },
    yan(y, g, x, yy) { const s = y.s, p = g.puan; for (const e of g.L) this.birak(y, e); this.agSil(g); y.cal('patla', { guc: .5, hiz: 1.3 }); s.yil.push({ tur: 4, x, y: yy, z: -3.9, vx: 0, vy: 0, t: 0, o: .7, b: .5, bb: 2.6 + p * .22, r: [1, .75, .4] }, { tur: 3, x, y: yy, z: -3.8, vx: 0, vy: 0, t: 0, o: .4, b: 2.2 + p * .12, r: [1, .8, .45] }); s.dunya.kipirt(.10 + .02 * p, v1.set(x, yy, -4)); for (let i = 0; i < p; i++) s.bekle.push({ t: y.t + i * Math.min(.085, .7 / p), x, y: yy, i, p }); if (!s.sozler.a && s.halka >= 1 && y.t > 3) { s.sozler.a = 1; y.soyle(y.tekrar && y.oynayis % 2 ? 'dunya_3' : 'dunya_4'); } },
    kayan(y, b) { // yanan parça: ufuk boyunca, hafif yukarı kavisli iz
      const s = y.s, yn = b.i % 2 ? 1 : -1, a = b.p === 1 ? .25 : .10 + .95 * ((b.i / b.p) * .8 + y.rnd() * .2), h = 9 + y.rnd() * 6; s.yil.push({ tur: 0, x: b.x, y: b.y, z: -3.5, vx: yn * Math.cos(a) * h, vy: Math.sin(a) * h * .92, iv: -8.5, t: 0, o: .95 + y.rnd() * .35, b: .30 + y.rnd() * .12, uz: 3.4 + y.rnd() * 1.6, r: RENKLI[(y.rnd() * 5) | 0], ses: 1 }); v1.set(b.x + yn * .8, b.y + .6, 0); y.say(1, v1);
    },
    yagdir(y, x, yy) { const s = y.s; for (let i = 0; i < 2; i++) { const a = -PI / 2 + (x > 0 ? 1 : -1) * (.5 + y.rnd() * .3), h = 13 + y.rnd() * 5; s.yil.push({ tur: 0, x: x + i * .8, y: yy + i * .5, z: .5, vx: Math.cos(a) * h, vy: Math.sin(a) * h, iv: 0, t: 0, o: .9, b: .4, uz: 4.6, r: RENKLI[(y.rnd() * 5) | 0] }); } this.pir(y, x, yy, 6, ALTIN); s.notaY = (s.notaY || 0) + 1; y.cal('yildiz', { nota: s.notaY % 8, guc: .6 }); },

    /* ---------- büyük an: dev eski uydu ---------- */
    devAc(y) { const s = y.s; if (s.devE) return; y.buyukAn(); s.devE = { ev: 'gel', t: 0, x: s.yari + 5, y: s.cat - .2, a: -.2, av: 0, n: 0, son: y.t, hx: s.dik ? 1.0 : 1.2, hy: (s.cat + s.dip) / 2 + (s.dik ? 1.3 : .35), sx: 0, sy: 0, b: s.dik ? .8 : 1.0 }; s.dev.visible = true; s.kusak.forEach(h => { h.visible = false; h.t = 0; }); y.cal('simsek', { guc: .4 }); y.cal('motor', { guc: .5 }); y.k.feza.anim('saskin', { uzay: true, sonra: 'suz' }); y.k.feza.duygu('saskin'); y.k.bilbo.anim('saskin', { uzay: true, sonra: 'suz' }); y.k.piril.anim('saskin', { uzay: true, sonra: 'suz' }); },
    sar(y, oto) { const s = y.s, e = s.devE, h = s.kusak[e.n]; h.visible = true; h.t = 0; e.n++; e.son = y.t; e.av += (e.n % 2 ? 1 : -1) * 2.6; e.sx = (s.f.x - e.x) * .9; e.sy = -2.2; e.sar = .5; s.f.is = 1.4; y.cal('halka', { nota: 2 + e.n * 3 }); y.cal('boing', { guc: .9, hiz: .8 }); y.cal('gulme', { guc: .8 }); KAMERA.it(3); ZAMAN.don(.05); this.cek(y); this.pir(y, e.x, e.y, 14, ALTIN); this.rakam(y, e.n, e.x, e.y + 2.9, 3); if (oto !== 1) { s.elle++; y.say(2, v1.set(e.x, e.y, 0)); y.basari(); } if (e.n >= 3) { e.ev = 'cek'; e.t = 0; y.k.piril.anim('dunya_cek', { uzay: true, sonra: 'suz', x: 1 }); y.k.bilbo.anim('sevin1', { uzay: true }); y.cal('fuu', { hiz: .8 }); y.k.feza.duygu('odak'); } },
    devAdim(y, dt) {
      const s = y.s, e = s.devE; e.t += dt; const K = s.dev; e.sx *= Math.exp(-dt * 3.2); e.sy *= Math.exp(-dt * 3.2); e.av += (-9 * e.a - 1.5 * e.av) * dt; e.a += e.av * dt; e.sar = Math.max(0, (e.sar || 0) - dt); let bk = e.b, z = -.6;
      if (e.ev === 'gel' || e.ev === 'bekle') { e.x = yak(e.x, e.hx + Math.sin(y.t * (.7 + .25 * y.kademe)) * (.6 + (s.dik ? .3 : 1.1) * y.kademe), e.ev === 'gel' ? 1.5 : 2.2, dt) + e.sx * dt; e.y = yak(e.y, e.hy + Math.sin(y.t * 1.1) * .25, 1.8, dt) + e.sy * dt; e.ty = Math.sin(y.t * .8) * .35; if (e.ev === 'gel' && e.t > 1.5) { e.ev = 'bekle'; e.son = y.t; }
        if (e.ev === 'bekle') { const bek = y.t - e.son; if (bek > (e.n ? 2.6 : 1.2) && !e.elT) { e.elT = 1; const L = []; for (let i = 0; i <= 16; i++) { const a = -PI / 2 + i / 16 * TAU; L.push(V(e.x + Math.cos(a) * 3.1, e.y + Math.sin(a) * 2.7)); } y.el(L, { tur: 'halka', sure: 1.6 }); } if (bek > 4.5) e.elT = 0; if (bek > 8) { y.k.piril.anim('sevin2', { uzay: true, sonra: 'suz' }); s.pi.sar = 1; this.sar(y, 1); } } }   // çok uğraştıysa Pırıl bir tur sarar
      else if (e.ev === 'cek') { const u = kis(e.t / 1.7, 0, 1), w = u * u * 15; e.dn = (e.dn || 0) + w * dt; const R = .5 + 1.7 * yum(0, .8, u); e.x = yak(e.x, e.hx + Math.sin(e.dn) * R, 9, dt); e.y = yak(e.y, e.hy + Math.cos(e.dn) * R * .45, 9, dt); e.a = Math.sin(e.dn) * .5 * u; e.ty = Math.sin(e.dn * .5) * .6; if (y.rnd() < dt * 40 * u) this.pir(y, e.x, e.y - 1, 1, ALTIN); if (u >= 1) { e.ev = 'dus'; e.t = 0; e.x0 = e.x; e.y0 = e.y; y.cal('firlat'); y.cal('fuu', { guc: 1 }); ZAMAN.yavas(.35, .35); this.cek(y); s.f.is = 2; } }
      else if (e.ev === 'dus') { const u = kis(e.t / 1.0, 0, 1), q = u * u; e.x = kar(e.x0, 0, q) + Math.sin(u * PI) * 2; e.y = kar(e.y0, s.dip - 3.0, q) + Math.sin(u * PI) * 1.0; bk = kar(e.b, .16, q); z = kar(-.6, -4, q); e.a = u * 5; if (y.rnd() < dt * 80) s.yil.push({ tur: 3, x: e.x + (y.rnd() - .5) * bk * 2, y: e.y + (y.rnd() - .5) * bk * 2, z: z - .2, vx: 0, vy: 1.5, t: 0, o: .5, b: 1.5 * bk + .25, r: [1, .6, .25] });
        if (u >= 1) { e.ev = 'bitti'; K.visible = false; s.yagmur = .001; s.yagT = 0; s.parla = 1.6; KAMERA.it(4); y.cal('patla'); y.cal('kutla'); s.dunya.kipirt(.5, v1.set(e.x, e.y, -4)); s.yil.push({ tur: 4, x: e.x, y: e.y, z: -3.9, vx: 0, vy: 0, t: 0, o: 1.3, b: 1, bb: 15, r: [1, .85, .5] }, { tur: 4, x: e.x, y: e.y, z: -3.8, vx: 0, vy: 0, t: -.18, o: 1.3, b: 1, bb: 11, r: [.5, .9, 1] }, { tur: 3, x: e.x, y: e.y, z: -3.7, vx: 0, vy: 0, t: 0, o: .8, b: 7, r: [1, .85, .55] }); for (let i = 0; i < s.elle * 2; i++) s.bekle.push({ t: y.t + i * .09, x: e.x, y: e.y, i, p: s.elle * 2 }); y.soyle('dunya_1', { oncelik: 1 }); ['feza', 'bilbo', 'piril'].forEach((a, i) => { y.k[a].duygu && y.k[a].duygu('mutlu'); y.k[a].anim(['sevin5', 'sevin1', 'sevin4'][i], { uzay: true }); }); } }
      K.position.set(e.x + (e.sar ? Math.sin(y.t * 70) * .08 : 0), e.y, z); K.rotation.set(.12, e.ty || 0, e.a); K.scale.setScalar(bk); s.kusak.forEach(h => { if (h.visible) { h.t += dt; h.scale.setScalar(1 + Math.sin(h.t * 26) * Math.exp(-h.t * 6) * .35 + Math.exp(-h.t * 12) * 1.3); } });
    },

    enIyi(y, R, temiz) { const s = y.s; let en = null; for (const e of s.L) { if (e.ag_ || Math.abs(e.x) > s.yari - .4 || temiz && s.uydu.some(u => u.visible && Math.hypot(u.x - e.x, u.y - e.y) < 3)) continue; let n = 0, x = 0, yy = 0, vx = 0, vy = 0, m = 0; for (const q of s.L) if (!q.ag_ && Math.hypot(q.x - e.x, q.y - e.y) < R) { n++; x += q.x; yy += q.y; vx += q.hx || 0; vy += q.hy || 0; } x /= n; yy /= n; for (const q of s.L) if (!q.ag_ && Math.hypot(q.x - e.x, q.y - e.y) < R) m = Math.max(m, Math.hypot(q.x - x, q.y - yy)); if (!en || n > en.n || (n === en.n && m < en.m)) en = { n, x, y: yy, vx: vx / n, vy: vy / n, m, e }; } return en; },

    guncelle(y, dt) {
      const s = y.s; if (!s || !dt) return; this.olcu(y); const oyunda = y.evre === 'oyun' || y.evre === 'goster' || y.evre === 'buyuk';
      if (y.evre === 'goster' && s.gosterE) this.gosterCiz(y, dt);
      if (y.evre !== 'bekle') { // akış
        const T = s.gT += s.ders ? 0 : dt * (y.evre === 'goster' ? .55 : 1); const Z = y.buyukBasla ? T_BUYUK - 5 + T : T; s.Z = Z; if (!s.devE) y.ilerle(Z / T_BUYUK * .85);
        if (!s.dersYok && Z >= 12.3 && !s.ders && (s.L.filter(e => !e.ag_).length < 3 || Z > 14.5)) this.dersAc(y); if (s.ders) this.dersAdim(y, dt); s.yv = yak(s.yv, s.ders ? .22 : s.agir > y.t && !s.cz.ac ? .06 : 1, s.agir > y.t ? 12 : 5, dt);
        while (!s.ders && (s.dersYok || s.Z < 12.3) && s.sira < s.plan.length && s.plan[s.sira].t <= Z) { const p = s.plan[s.sira++], bos = (s.dik ? 10 : 14) - s.L.filter(e => !e.ag_).length; if (p.tur === 'suru') p.n = Math.min(p.n, bos); if (p.n <= bos && p.n > 0) this.dogur(y, p); }   // aynı anda en çok 14 eşya
        if (!s.devE && !s.ders && (s.dersYok || Z < 12) && s.sira < s.plan.length && Z > 9 && s.L.filter(e => !e.ag_ && Math.abs(e.x) < s.yari).length < (s.dik ? 4 : 6) && s.plan[s.sira].t - Z > .5) { const k = s.plan[s.sira].t - Z - .4; for (let i = s.sira; i < s.plan.length; i++) s.plan[i].t -= k; const L = s.plan, a = L[L.length - 1]; if (a.t < T_BUYUK - 9) L.push({ t: a.t + 3.4, tur: ['makas', 'dizi', y.kademe ? 'don' : 'kume'][L.length % 3], n: 3 }); }   // sahne boş kalmasın
        if (Z > 26 && !s.balon) { s.balon = 1; const b = y.kesifBalonu([-s.yari * .5, s.dip + 1.2, 0]); if (b) b.hiz.set(.55, .22, 0); }
        if (Z > 34 && !s.sozler.b) { s.sozler.b = 1; y.soyle('dunya_2'); }
        if (Z > T_BUYUK && !s.devE) this.devAc(y); if (s.devE) this.devAdim(y, dt);
      }
      if (y.evre === 'oyun' && y.hareketsiz > 6.3 && !GIRDI.p.basili) { y.hareketsiz = 0; y.yardim = Math.min(1, y.yardim + .1); if (!s.ders && !s.devE) s.hatir = y.t; }   // dokunmayan çocuğa el, o anki çöplerin üstünde gösterir (eski yerde değil)
      if (s.agir && y.t > s.agir) { s.agir = 0; if (!s.ders && !s.devE) y.elBitir(); }   // çöpler yeniden yola çıkınca el de çekilir
      if (s.hatir && y.t >= s.hatir) { s.hatir = 0; const K = this.enIyi(y, 2.0, true); if (K && !s.devE && !s.cz.ac) { s.agir = y.t + 3.8; s.ipucu = y.t + 3.8; s.ipE = K.e; this.halkaGoster(y, K.x, K.y, K.m + 1.2); } }
      for (let i = s.bekle.length - 1; i >= 0; i--) if (s.bekle[i].t <= y.t) { this.kayan(y, s.bekle[i]); s.bekle.splice(i, 1); }
      if (s.yagmur > 0) { s.yagmur += dt; s.yagT -= dt; if (s.yagT <= 0 && s.yagmur < 7.5) { s.yagT = s.yagmur < 4 ? .055 : .11; const on = y.rnd() < .22, x = (y.rnd() * 1.5 - .45) * s.en, h = 11 + y.rnd() * 7, a = -2.28; s.yil.push({ tur: 0, x: x + 3, y: s.ust + 1.5 + y.rnd() * 2, z: on ? 1.5 : -9 - y.rnd() * 5, vx: Math.cos(a) * h, vy: Math.sin(a) * h, iv: 0, t: 0, o: 1.9, b: on ? .42 : .30 + y.rnd() * .2, uz: 4.5 + y.rnd() * 3, r: RENKLI[(y.rnd() * 5) | 0], arka: !on }); } y.ilerle(.85 + .15 * kis(s.yagmur / 6, 0, 1)); if (s.yagmur > 6.2 && !y.bitmis && !s.bekle.length) { const H = y.hedefler; y.bitti({ yildiz: y.sayac >= H[2] ? 3 : y.sayac >= H[1] ? 2 : 1, skor: y.sayac }); } }
      this.kareler(y, dt);
    },
    /* konumlar, karakterler, çizim (basla da çağırır) */
    kareler(y, dt) {
      const s = y.s, t = s.saat += dt, c = s.cz, W = s.yari;
      /* gündüzden geceye: güneş yavaşça ufkun ardına iner */
      s.gece = yak(s.gece, kis((y.t - 24) / 34, 0, 1), 1.5, dt); const gk = s.gece, ga = kar(.62, -.22, gk); s.dunya.grup.position.set(0, 0, -19); s.dunya.grup.position.y = this.dunyaY(s); s.dunya.isik(v1.set(kar(-.55, -.80, gk), Math.sin(ga) + .15, kar(.75, -.25, gk))); s.dunya.guncelle(dt, t); s.ay.guncelle(dt, t); s.ay.grup.position.set(-s.en * .60, s.dip + 3.4 + t * .012, -16);
      /* çöpler */
      const dy = dt * s.yv; for (const K of s.kume) { K.x += K.vx * dy; K.y += Math.sin(t * .8 + K.a) * .25 * dt; K.a += K.w * dt; K.yas += dt; } for (let i = s.kume.length - 1; i >= 0; i--) if (Math.abs(s.kume[i].x) > W + 5 && s.kume[i].yas > 3) s.kume.splice(i, 1);
      for (let i = s.L.length - 1; i >= 0; i--) { const e = s.L[i], x0 = e.x, y0 = e.y; e.yas += dt; e.ezv += (-190 * e.ez - 11 * e.ezv) * dt; e.ez += e.ezv * dt; let z = .0, bk = 1;
        if (e.ag_) { z = e.z_ || .4; bk = e.bk || 1; e.rotation.z += dt * 2.5; } else {
          if (e.kume) { const K = e.kume, R = K.R * (1 + .12 * Math.sin(t * 1.3)); e.x = K.x + Math.cos(K.a + e.ka) * R; e.y = K.y + Math.sin(K.a + e.ka) * R; if (Math.abs(e.itx) + Math.abs(e.ity) > .5) { e.kume = null; e.vx = K.vx; e.vy = 0; } }
          else { if (e.kavis) e.vy += e.kavis * dt; e.x += (e.vx * (Math.abs(e.vx) > 12 ? 1 : s.yv) + e.itx) * dt; e.y += (e.vy * s.yv + e.ity + (e.dalga ? Math.sin(t * 1.9 - e.fz) * e.dalga : 0)) * dt; e.itx *= Math.exp(-dt * 2.2); e.ity *= Math.exp(-dt * 2.2); if (!e.kavis) { if (e.y > s.cat && e.vy > 0) e.vy -= dt * 3; if (e.y < s.dip && e.vy < 0) e.vy += dt * 3; } }
          this.kacin(s, e, dt, 2.2);
          if (!e.kume) for (let j = 0; j < i; j++) { const q = s.L[j]; if (q.ag_) continue; const ax = e.x - q.x, ay = e.y - q.y, ad = ax * ax + ay * ay; if (ad < 2.1 && ad > .001) { const l = Math.sqrt(ad), k = (1.45 - l) * 3 * dt; e.x += ax / l * k; e.y += ay / l * k; if (!q.kume) { q.x -= ax / l * k; q.y -= ay / l * k; } } }   // üst üste binmesin
          if (s.devE && s.devE.ev !== 'bitti') { e.vy += (e.x > s.devE.x ? .6 : -.2) * dt; e.vx += Math.sign(e.x - s.devE.x) * 3.2 * dt; }
          if (dt) { e.hx = (e.x - x0) / dt; e.hy = (e.y - y0) / dt; } e.rotation.z += e.don * .35 * dt; e.don = yak(e.don, Math.sign(e.don || 1) * .8, .8, dt); if (e.yas > 1.5 && (Math.abs(e.x) > W + 2.6 && e.x * (e.vx + (e.kume ? e.kume.vx : 0)) > 0 || e.y < s.alt - 2 || e.y > s.ust + 3)) { this.birak(y, e); continue; }
        }
        const o = CAP * (s.dik ? 1.6 : 1.92) * bk * Math.min(1, .2 + e.yas * 3.2); e.position.set(e.x, e.y, z); e.rotation.y = Math.sin(t * .9 + e.f) * .55; e.rotation.x = .15 + Math.sin(t * .7 + e.f * 2) * .3; e.scale.set(o * (1 + e.ez * .6), o * (1 - e.ez * .6), o); }
      if (y._balon && dt) this.kacin(s, y._balon.grup.position, dt, 2.6);
      DUNYA_CISIM.altinZ(t);
      /* uydu arkadaşlar */
      for (const u of s.uydu) if (u.visible) { u.yas += dt; if (u.kume) { u.x = u.kume.x; u.y = u.kume.y; } else { u.x += u.vx * dy; if (u.kavis) u.vy += u.kavis * dt; u.y += (u.vy || 0) * dt; u.y += Math.sin(t * 1.2) * .3 * dt; } if (dt) this.kacin(s, u, dt, 2.5); u.gul = Math.max(0, u.gul - dt); u.sp *= Math.exp(-dt * 2.4); u.goz += u.sp * dt; if (!u.gul && Math.abs(u.sp) < .4) u.goz = yak(u.goz, Math.round(u.goz / TAU) * TAU, 5, dt); u.kir -= dt; if (u.kir < -.13) u.kir = 1.6 + Math.random() * 2.5; const kp = u.kir < 0 ? .12 : u.gul ? .45 : 1; u.yuz.goz.forEach(g => { g.scale.y = .25 * kp; }); u.yuz.agiz.scale.setScalar(1 + (u.gul ? .5 + .25 * Math.sin(t * 26) : 0)); u.position.set(u.x, u.y, .15); u.rotation.set(.1 + Math.sin(t) * .06, Math.sin(t * .8) * .22, Math.sin(t * 1.4) * .12 + u.goz + (u.gul ? Math.sin(t * 34) * .10 : 0)); const o = 1.02 * Math.min(1, .2 + u.yas * 3); u.scale.set(o * (1 + (u.gul ? Math.sin(t * 30) * .05 : 0)), o, o); if (s.devE && !u.kume) u.vx += Math.sign(u.x - s.devE.x || 1) * 3 * dt; if (u.yas > 2 && Math.abs(u.x) > W + 3) u.visible = false; }
      /* parmağın baktığı yer */
      const bx = s.elX === undefined ? 0 : s.elX, by = s.elY === undefined ? 1 : s.elY; if (s.uydu[0].yuz) s.uydu[0].yuz.bak.set(kis((bx - s.uydu[0].x) * .2, -1, 1), kis((by - s.uydu[0].y) * .2, -1, 1));
      /* Feza: ipin gittiği yöne eğilir, çekince geri teper */
      const f = s.f, FK = y.k.feza, dev = s.devE && s.devE.ev !== 'bitti', evx = dev ? (s.dik ? -W * .45 : -W * .52) : 0, evy = this.evY(y) - (dev && s.dik ? .5 : 0) + (s.dik ? 2.6 * yum(0, 1, s.tor || 0) : 0); if (y.bitmis && !s.torA) { s.torA = 1; FK.anim('sevin4', { uzay: true }); y.k.bilbo.anim('sevin1', { uzay: true }); } f.is = yak(f.is, 0, 4, dt); const hx = evx + (c.ac ? kis((bx - evx) * .16, -1.4, 1.4) : 0) - f.is * kis((bx - f.x) * .2, -.8, .8), hy = evy + Math.sin(t * 1.15) * .16 + (c.ac ? kis((by - evy) * .08, -.3, .5) : 0) - f.is * .3; f.vx += ((hx - f.x) * 26 - f.vx * 7) * dt; f.vy += ((hy - f.y) * 26 - f.vy * 7) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a = yak(f.a, kis(-f.vx * .06, -.35, .35), 6, dt);
      FK.grup.position.set(f.x, f.y, -.9); FK.grup.rotation.set(0, yak(FK.grup.rotation.y, kis((bx - f.x) * .09, -.7, .7), 5, dt), f.a + Math.sin(t * .9) * .05); if (c.ac && c.n > 3 && HAREKET.liste.dunya_ip && (!s.cekT || y.t > s.cekT)) { s.cizde = 1; const l = Math.max(2, Math.hypot(bx - f.x, by - f.y - 2.4)); FK.anim('dunya_ip', { uzay: true, x: (bx - f.x) / l, y: (by - f.y - 2.4) / l }); } else if (s.cizde && !c.ac) { s.cizde = 0; if (!s.cekT || y.t > s.cekT) FK.anim('suz'); }
      if (s.ayil && y.t > s.sersemT) { s.ayil = 0; FK.duygu('mutlu'); FK.anim('suz'); }
      if (s.takla && y.t > s.takla) { s.takla = 0; if (!c.ac && !s.devE) { FK.anim('takla', { uzay: true, sonra: 'suz' }); y.cal('feza_sevin'); } }
      if (c.ac && c.n > 3) { FK.bakis(bx, by, 2); if (!s.uzan) { s.uzan = 1; FK.duygu('odak'); } } else { s.uzan = 0; const K = s.L.length && dt ? this.enIyi(y, 2.4) : null; K ? FK.bakis(K.x, K.y, 3) : FK.bakis(null); } FK.guncelle(dt, 0, 0);
      /* istasyon, Bilbo, Pırıl */
      const ik = s.dik ? .78 : 1.0; s.ist.scale.setScalar(ik * Math.max(1, Math.min(1.25, s.en / 21))); s.ist.position.set((s.dik ? 0 : .3) + Math.sin(t * .23) * .25, s.ust - (s.dik ? 3.1 : 2.45) + Math.sin(t * .4) * .08, -3); s.ist.rotation.set(.16, Math.sin(t * .2) * .05, Math.sin(t * .31) * .012);
      const B = y.k.bilbo; let bX = -W * (s.dik ? .62 : .60), bY = s.cat - .55 + Math.sin(t * .9 + 1) * .2; const TB = yum(0, 1, s.tor || 0); bX = kar(bX, f.x - (s.dik ? 3.1 : 3.7), TB); bY = kar(bY, f.y + .5 + Math.sin(t * 1.5) * .15, TB); B.grup.scale.setScalar(1.75 + .7 * TB); B.grup.position.set(bX, bY, -1.4); B.grup.rotation.set(0, (.45 + Math.sin(t * .5) * .2) * (1 - .8 * TB), Math.sin(t * .7) * .12); B.guncelle(dt, 0, 0);
      if (dt && !s.devE && y.t - Math.max(s.sonYakala, s.ipucu0 || 0) > 5) { const K = this.enIyi(y, 2.3, true); if (K && K.n > 1) { s.ipucu0 = y.t; s.ipucu = y.t + 2.6; s.ipE = K.e; B.anim('isaret', { uzay: true, sonra: 'suz' }); y.cal('bilbo_hav', { guc: .6 }); } }
      const p = s.pi, P = y.k.piril, yrd = s.devE && s.devE.ev === 'cek', px = yrd ? f.x - 1.5 : W * .66 + Math.sin(t * .55) * 1.1, py = yrd ? f.y + .5 : s.cat - 1.0 + Math.sin(t * 1.3) * .5;   // dev uyduda Pırıl gelip birlikte çeker
      if (dt && !y.bitmis) for (const e of s.L) if (!e.ag_) { const ax = p.x - e.x, ay = p.y + 1.1 - e.y, l = Math.hypot(ax, ay) || .1; if (l < 2.3) { p.vx += ax / l * (2.3 - l) * 42 * dt; p.vy += (ay / l + .5) * (2.3 - l) * 42 * dt; } }
      s.tor = yak(s.tor || 0, y.bitmis ? 1 : 0, 2.2, dt); p.vx += ((px - p.x) * 9 - p.vx * 4.5) * dt; p.vy += ((py - p.y) * 9 - p.vy * 4.5) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.x = kis(p.x, -s.en / 2 + 1.7, s.en / 2 - 1.7); p.y = kis(p.y, s.dip, s.ust - 2.6); const TO = yum(0, 1, s.tor), ty = f.y + .5 + Math.sin(t * 1.7) * .15; P.grup.scale.setScalar(1.6 + .7 * TO); P.grup.position.set(kar(p.x, f.x + (s.dik ? 3.1 : 3.7), TO), kar(p.y, ty, TO), -1.6); if (y.bitmis && dt && y.rnd() < dt * .8) s.yil.push({ tur: 0, x: (y.rnd() * 1.2 - .1) * s.en, y: s.ust + 1, z: -9, vx: -9, vy: -8, iv: 0, t: 0, o: 1.9, b: .4, uz: 5, r: RENKLI[(y.rnd() * 5) | 0], arka: 1 }); P.grup.rotation.set(0, -.45 + p.vx * .15, -p.vx * .08); P.guncelle(dt, 0, 0);
      if (s.parla > .9 && dt && t - s.gulT > 2.2 && !s.yagmur) { s.gulT = t; B.anim('sevin1', { uzay: true }); P.anim('sevin4', { uzay: true }); s.sev = t + 1.4; } if (s.sev && t > s.sev && !s.yagmur) { s.sev = 0; B.anim('suz'); P.anim('suz'); }
      this.hortum(s.hort, s, s.ist.position.x + .75, s.ist.position.y - 1.35, -2.6, f.x, f.y + 2.2, -1.5, t); this.hortum(s.hortB, s, s.ist.position.x - 2.4, s.ist.position.y - .7, -2.6, bX, bY + 1.4, -1.9, t + 3);
      s.onp.children.forEach(m => { m.position.set(m.yan * (s.en / 2 * .833 - .55), s.alt * .833 + .75 + Math.sin(t * .5 + m.yan) * .18, 5); m.rotation.set(-.3, t * .06 * m.yan, m.don + Math.sin(t * .3) * .08); });
      this.ipCiz(y, dt, t); for (const g of s.ag) if (g.ac && dt) this.agAdim(y, g, dt);
      for (const p of s.say) if (p.t < 1.15) { p.t += dt; const k = p.t; p.p.visible = k < 1.15; const b = p.b * (k < .1 ? k * 12 : 1 + Math.sin((k - .1) * 24) * Math.exp(-(k - .1) * 9) * .35) * (1 - yum(.8, 1.15, k)); p.p.scale.set(b, b, 1); p.p.position.set(p.x, p.y + k * .9, 2); }
      this.isiklar(y, dt, t);
    },
    dunyaY(s) { const z = UZ * s.boy / BOY; return (s.dip - 1.85) * (z + 19) / z - 33 - 1.1; },
    hortum(o, s, x0, y0, z0, x1, y1, z1, t) { const X = s.hX, Y = s.hY, Z = s.hZ, mx = (x0 + x1) / 2 + Math.sin(t * .7) * .8 + 1.1, my = (y0 + y1) / 2 - .3 + Math.cos(t * .5) * .3; for (let i = 0; i < 40; i++) { const u = i / 39, v = 1 - u; X[i] = v * v * x0 + 2 * u * v * mx + u * u * x1 + Math.sin(u * 9 + t * 1.6) * .22 * Math.sin(u * PI); Y[i] = v * v * y0 + 2 * u * v * my + u * u * y1 + Math.cos(u * 7 - t * 1.3) * .14 * Math.sin(u * PI); Z[i] = kar(z0, z1, u); } o.yaz(X, Y, Z, 40); },
    /* elden halkanın başına, oradan parmağa: titreşen ip */
    ipCiz(y, dt, t) {
      const s = y.s, c = s.cz, X = s.cX, Y = s.cY, Z = s.cZ, W = s.kal, FK = y.k.feza; FK.elKonum((s.cz.n ? s.cz.X[s.cz.n - 1] : 0) > s.f.x ? 'L' : 'R', v2); if (s.v2x !== undefined && dt) { v2.x = yak(s.v2x, v2.x, 22, dt); v2.y = yak(s.v2y, v2.y, 22, dt); } s.v2x = v2.x; s.v2y = v2.y; if (c.geri) { c.geri += dt; if (c.geri > .26) { c.geri = 0; c.n = 0; } }
      const E = s.devE; if (c.n < 2 && E && E.n && (E.ev === 'bekle' || E.ev === 'cek')) { FK.elKonum('L', v2); const x1 = E.x - 1.0 * E.b, y1 = E.y + .1, d = Math.hypot(x1 - v2.x, y1 - v2.y), sr = Math.max(0, 1 - (y.t - E.son) * 1.5) * 0 + (E.ev === 'cek' ? .1 : .6); for (let i = 0; i < 24; i++) { const u = i / 23, e = Math.sin(u * PI), g = Math.exp(-(y.t - E.son) * 4) * .5; X[i] = kar(v2.x, x1, u) + Math.sin(u * 12 - t * 40) * g * .5 * e; Y[i] = kar(v2.y, y1, u) - sr * e + Math.sin(u * 14 - t * 44) * g * e; Z[i] = kar(v2.z, .5, u); W[i] = 1; } s.ip.yaz(X, Y, Z, 24, false, W); s.ip.saydam(1); s.ip.gergin(E.ev === 'cek' ? .6 : .2); return; }
      if (c.n < 2) { s.ip.visible = false; return; } const ge = c.geri ? yum(0, .26, c.geri) : 0; let n = 0; const x1 = c.X[0], y1 = c.Y[0], d = Math.hypot(x1 - v2.x, y1 - v2.y), sar = Math.min(1.2, d * .12), H = 20;
      for (let i = 0; i < H; i++) { const u = i / H, e = Math.sin(u * PI); X[n] = kar(v2.x, x1, u) + Math.sin(u * 11 - t * 15) * .12 * e; Y[n] = kar(v2.y, y1, u) - sar * e + Math.cos(u * 9 - t * 13) * .10 * e; Z[n] = kar(v2.z + .1, .5, u); W[n] = .62 + .38 * u; n++; }
      for (let i = 0; i < c.n; i++) { const o = Math.max(0, i - 1), q = Math.min(c.n - 1, i + 1); let dx = c.X[q] - c.X[o], dy = c.Y[q] - c.Y[o]; const l = Math.hypot(dx, dy) || 1, yas = y.t - c.T[i], tit = Math.sin(i * .55 - t * 24) * .17 * Math.exp(-yas * 5) + Math.sin(i * .3 + t * 7) * .035, uc = c.n - 1 - i; X[n] = c.X[i] - dy / l * tit * (uc < 3 ? uc / 3 : 1); Y[n] = c.Y[i] + dx / l * tit * (uc < 3 ? uc / 3 : 1); Z[n] = .5; W[n] = 1 + .5 * Math.exp(-yas * 9); n++; }
      if (ge) for (let i = 0; i < n; i++) { const k = Math.min(1, ge * (1 + i / n)); X[i] = kar(X[i], v2.x, k); Y[i] = kar(Y[i], v2.y, k) - Math.sin(k * PI) * .5; W[i] *= 1 - ge * .5; }
      for (let q = 0; q < 5; q++) { let px = X[0], py = Y[0]; for (let i = 1; i < n - 1; i++) { if (q > 1 && (i < H - 9 || i > H + 9)) { px = X[i]; py = Y[i]; continue; } const x = X[i], yy = Y[i]; X[i] = (px + x * 2 + X[i + 1]) / 4; Y[i] = (py + yy * 2 + Y[i + 1]) / 4; px = x; py = yy; } }   // köşeleri yuvarlat
      s.ip.yaz(X, Y, Z, n, false, W); s.ip.saydam(1 - ge * ge); s.ip.gergin(c.geri ? 0 : yum(.82, 1, c.uz / this.ipBoy(y)));
      if (c.ac && dt) { const k = c.n - 1; s.on.sil0 = 1; if (y.rnd() < dt * 40) s.yil.push({ tur: 1, x: c.X[k], y: c.Y[k], z: .9, vx: (y.rnd() - .5) * 3, vy: (y.rnd() - .5) * 3, t: 0, o: .4, b: .2 + y.rnd() * .2, r: ALTIN, sn: 2 }); }
    },
    isiklar(y, dt, t) {
      const s = y.s, A = s.arka, O = s.on, c = s.cz; A.sil(); O.sil(); s.parla = Math.max(0, s.parla - dt * 1.1);
      /* kutup ışığı: puan arttıkça ve gece çöktükçe ufukta uzar */
      const au = kis(y.sayac / (y.hedefler ? y.hedefler[1] : 40), 0, 1) * (.25 + .75 * s.gece) + s.parla * .3; if (au > .03) A.koy(6, 0, s.dip + .15, -10, s.en * .72, 0, 3.6, [.35, 1, .72], Math.min(1, au * 1.1), au);
      for (const q of s.toz) { const x = ((q.x * s.en * .6 + t * q.h) % (s.en * 1.2) + s.en * 1.2) % (s.en * 1.2) - s.en * .6; O.koy(3, x, s.alt + q.y * s.boy + Math.sin(t * .3 + q.f) * .4, q.z * .5, q.b * 2.4, 0, q.b * 2.4, TURK, .28 + .18 * Math.sin(t + q.f), 0); }
      if (y.kademe === 2 && !s.devE && s.Z > 6) for (let i = 0; i < 2; i++) { const g = yum(6, 9, s.Z) * (1 - yum(T_BUYUK - 4, T_BUYUK, s.Z)), x = Math.sin(t * .13 + i * 3.1) * s.yari * .40, yy = (s.cat + s.dip) / 2 + .9 + Math.sin(t * .21 + i * 2) * .8; if (Math.abs(x) > 2.4) O.koy(5, x, yy, .9, 2.5, 0, 1.6, i ? [.45, .55, 1] : [.75, .45, 1], g * .92, i); }
      for (const u of s.uydu) if (u.visible) { A.koy(3, u.x, u.y, -.9, 2.5, 0, 2.0, PEMBE, .75 + .15 * Math.sin(t * 3), 0); O.koy(4, u.x, u.y, .5, 2.35 + .08 * Math.sin(t * 3), 0, 1.75 + .06 * Math.sin(t * 3), PEMBE, .55, 0); const kb = (.62 + .10 * Math.sin(t * 5)) * (s.ders ? 1.7 : 1) * (1 + (u.gul ? .3 : 0)); O.koy(7, u.x, u.y + 1.75 + (s.ders ? .3 : 0), .7, kb, 0, kb, BEYAZ, 1, 0); }   // çalışan uydu: pembe kalp = dost, yakalama
      for (const e of s.L) if (e.altin && !e.ag_) { A.koy(3, e.x, e.y, -.8, 1.9, 0, 1.9, ALTIN, .75 + .2 * Math.sin(t * 6), 0); if (dt && y.rnd() < dt * 14) s.yil.push({ tur: 1, x: e.x + (y.rnd() - .5), y: e.y + (y.rnd() - .5), z: .8, vx: 0, vy: 0, t: 0, o: .5, b: .3, r: ALTIN, sn: 0 }); }
      if (s.ders && !c.ac && s.ders.t > .6) { const b = 1.75 * (1 + .05 * Math.sin(t * 8)) / .9; O.koy(2, s.ders.x, s.ders.y, .6, b, 0, b, [1, .85, .3], .65 + .35 * Math.sin(t * 8), 0); }
      if (s.ipucu > y.t && s.ipE && !s.ipE.ag_ && s.L.indexOf(s.ipE) >= 0 && !c.ac) { const e = s.ipE; let x = 0, yy = 0, n = 0, m = 0; for (const q of s.L) if (!q.ag_ && Math.hypot(q.x - e.x, q.y - e.y) < 2.4) { x += q.x; yy += q.y; n++; } x /= n; yy /= n; for (const q of s.L) if (!q.ag_ && Math.hypot(q.x - e.x, q.y - e.y) < 2.4) m = Math.max(m, Math.hypot(q.x - x, q.y - yy)); s.ix = yak(s.ix === undefined ? x : s.ix, x, 8, dt); s.iy = yak(s.iy === undefined ? yy : s.iy, yy, 8, dt); s.ir = yak(s.ir || 2, m + 1.25, 6, dt); const b = s.ir * (1 + .04 * Math.sin(t * 7)) / .9; O.koy(2, s.ix, s.iy, .6, b, 0, b, [1, .95, .6], kis((s.ipucu - y.t) * 3, 0, 1) * .95, 0); } else s.ix = s.iy = s.ir = undefined;
      { const m = s.ip.ip.material.uniforms, q = s.seri / 6; m.uR.value.setRGB(1, kar(.64, .35, q), kar(.04, .62, q)); m.uS.value.setRGB(1, kar(.34, .85, q), kar(.013, .25, q)); s.seriG = yak(s.seriG, 0, 4, dt); for (let i = 0; i < s.seri && !y.bitmis; i++) { const a = t * 1.9 + i / s.seri * TAU, b = .62 + .5 * s.seriG + .08 * Math.sin(t * 6 + i), ar = Math.sin(a) > 0; (ar ? A : O).koy(1, s.f.x + Math.cos(a) * 2.0, s.f.y + 3.9 + Math.sin(a) * .42, ar ? -2.2 : .3, b, 0, b, q > .6 ? PEMBE : ALTIN, 1, 0); } }   // seri: Feza'nın başında dönen yıldızlar
      if (c.ac && c.n) { const k = c.n - 1, b = 1.05 + .18 * Math.sin(t * 18), a = t * 2.5; O.koy(3, c.X[k], c.Y[k], .8, 1.1, 0, 1.1, ALTIN, .7, 0); O.koy(1, c.X[k], c.Y[k], .9, Math.cos(a) * b, Math.sin(a) * b, b, [1, .95, .6], 1, 0); }
      for (let i = s.yil.length - 1; i >= 0; i--) { const q = s.yil[i]; q.t += dt; if (q.t < 0) continue; if (q.t >= q.o) { s.yil.splice(i, 1); continue; } const k = q.t / q.o; if (q.sn) { const z = Math.exp(-dt * q.sn); q.vx *= z; q.vy *= z; } if (q.iv) q.vy += q.iv * dt; q.x += q.vx * dt; q.y += q.vy * dt; const D = q.arka || q.z < -3 ? A : O;
        if (q.tur === 0) { const h = Math.hypot(q.vx, q.vy) || 1, u = q.uz * Math.min(1, q.t * h / q.uz) * .5 * (1 - yum(.75, 1, k) * .5), al = Math.min(1, (1 - k) * 2.2); D.koy(0, q.x - q.vx / h * u, q.y - q.vy / h * u, q.z, q.vx / h * u, q.vy / h * u, q.b * 1.5, q.r, al, 0); D.koy(1, q.x, q.y, q.z + .05, q.b * 2.6, 0, q.b * 2.6, q.r, al, 0); }
        else if (q.tur === 4) { const b = kar(q.b, q.bb, 1 - Math.pow(1 - k, 3)); D.koy(4, q.x, q.y, q.z, b, 0, b * (q.dz || .55), q.r, (1 - k) * (q.dz ? .5 : .9), 0); }
        else { const b = q.b * (q.tur === 1 ? Math.sin(Math.min(1, k * 1.15 + .1) * PI) : 1 - k * .4), a = q.t * 3 + i; D.koy(q.tur, q.x, q.y, q.z, Math.cos(q.tur === 1 ? a : 0) * b, Math.sin(q.tur === 1 ? a : 0) * b, b, q.r, q.tur === 3 ? (1 - k) * .8 : 1 - k * k, 0); } }
      A.bit(t); O.bit(t);
    },

    /* ---------- kendi kendine oynayan (aynı parmak yolundan) ---------- */
    oto(y, dt, kip) {
      const s = y.s, iyi = kip === 'iyi', r = y.rnd; let o = s.ot; if (!o) { o = s.ot = { bek: iyi ? .3 : 1.1, ciz: null }; } const gon = (tur, x, yy) => { const e = KAMERA.ekran(v3.set(x, yy, 0)); GIRDI.sanal(tur, e.x, e.y); };
      if (s.yagmur > 0) { o.bek -= dt; if (o.bek < 0) { o.bek = .5 + r() * .6; const e = KAMERA.ekran(v3.set((r() - .5) * s.en * .8, s.dip + r() * 6, 0)); GIRDI.sanal('dokun', e.x, e.y); } return; }
      if (o.ciz) { const c = o.ciz; c.t += dt; const u = Math.min(c.son, c.t / c.sure), a = c.a0 + c.yon * u * TAU, R = c.R * (1 + c.eg * Math.sin(a * 2 + c.f) + c.eg * .7 * Math.sin(a * 3 + c.f * 2)), x = c.x + (iyi ? c.vx * c.t : 0) + Math.cos(a) * R * c.ox, yy = c.y + (iyi ? c.vy * c.t : 0) + Math.sin(a) * R; if (!c.bas) { c.bas = 1; gon('bas', x, yy); } else if (u >= c.son) { gon('birak', x, yy); o.ciz = null; o.bek = iyi ? .4 + r() * .4 : .7 + r() * 1.5 + (r() < .12 ? 2 : 0); } else gon('surukle', x, yy); return; }
      o.bek -= dt; o.gec = o.gec || []; if (o.bek > 0) return;
      const E = s.devE; if (E) { if (E.ev !== 'bekle') return; o.ciz = { t: 0, x: E.x + (iyi ? 0 : (r() - .5) * 1.6), y: E.y + (iyi ? 0 : (r() - .5) * 1.2), vx: 0, vy: 0, R: iyi ? 3 : 2.4 + r() * 1.2, ox: 1, a0: r() * TAU, yon: r() < .5 ? 1 : -1, sure: iyi ? .7 : 1.7 + r() * .6, son: iyi ? 1.06 : .72 + r() * .36, eg: iyi ? 0 : .10, f: r() * 6 }; return; }
      const K = iyi ? this.enIyi(y, 2.15) : (() => { const L = s.L.filter(e => !e.ag_ && Math.abs(e.x) < s.yari - .5); if (!L.length) return null; if (r() < .45) return this.enIyi(y, 2.2); const e = L[r() * L.length | 0]; return { n: 1, x: e.x, y: e.y, vx: e.hx, vy: e.hy, m: .3, e }; })(); if (!K) return;
      const uyar = s.uydu.some(u => u.visible && Math.hypot(u.x + (u.kume ? u.kume.vx : u.vx) * .25 - K.x, u.y - K.y) < K.m + 1.55); if (uyar && (iyi ? r() < .9 : r() < .5)) { if (!iyi) o.bek = .5; return; }
      if (iyi) { o.sab = (o.sab || 0) + dt; if (K.n < 3 && o.sab < 2.2 || Math.abs(K.x) > s.yari - 1) return; o.sab = 0; const R = Math.max(1.4, K.m + 1.05), sure = TAU * R / 16; o.ciz = { t: 0, x: K.x + K.vx * .05 + (r() - .5) * .55, y: K.y + K.vy * .05 + (r() - .5) * .5, vx: K.vx, vy: K.vy, R, ox: 1, a0: 0, yon: 1, sure, son: 1.05, eg: 0, f: 0 }; return; }
      const yanlis = r() < .25, on = r() < .55 ? .55 : .1, R = Math.max(1.15, K.m + .55 + r() * 1.0); o.ciz = { t: 0, x: K.x + K.vx * (on - .1) + (yanlis ? (r() - .5) * 4 : (r() - .5) * .6), y: K.y + K.vy * (on - .1) + (yanlis ? (r() - .5) * 3 : (r() - .5) * .5), vx: 0, vy: 0, R, ox: .85 + r() * .35, a0: r() * TAU, yon: r() < .5 ? 1 : -1, sure: TAU * R / (9 + r() * 4), son: yanlis ? .45 + r() * .4 : .78 + r() * .32, eg: .06 + r() * .08, f: r() * 6 };
    },
    bitir(y) { const s = y.s; if (!s) return; s.cz.ac = false; s.cz.n = 0; s.ip.visible = false; s.bekle.length = 0; s.yil.length = 0; s.yagmur = 0; for (const k in s.hav) s.hav[k].forEach(c => { c.dolu = false; c.visible = false; }); s.L.length = 0; },
    bosalt(y) { const s = y.s; if (s && s.dunya) { s.dunya.sil(); s.ay.sil(); } for (const k in sayiD) sayiD[k].dispose(); sayiD = {}; },
    bilgi(y) { const s = y.s; return s ? { halka: s.halka, seri: s.seri, tam: s.tam, bos: s.bos, enCok: s.enCok, cop: s.L.length, dev: s.devE ? s.devE.ev + s.devE.n : 0, isik: s.yil.length, ilkBas: s.ilkBas } : {}; }
  };
  YER.tanim('dunya', OYUN);
})();
