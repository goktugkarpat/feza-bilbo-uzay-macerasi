/* NEPTÜN – "Elmas Kuyruğu". Feza, Pırıl'ın sırtında parmağı izler; yağan elmaslar arkasına kuyruk olur, ışıklı halkada teslim edilir, göğe balina çizer. Sahibi: neptun.
   Dünya birimi: ekranın boyu ≈ 20 u, oyun düzlemi z=0, kamera sabit (yalnız ≤.8 u kayar). Bütün durum `N` içinde; kare başına nesne üretilmez. */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, exp = Math.exp, min = Math.min, max = Math.max;
  const kis = MV.kis, yum = MV.yum, kar = MV.kar, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), C = c => new THREE.Color(c);
  const NG = 90, NP = 420, SURE = 64, SAGANAK = 16, ARA = .98, FOV = 30, BOY = 20;
  /* kademe: hedef puanlar, bulut sayısı/hızı, gezen halka, yağış aralığı */
  const KAD = [
    { hedef: [130, 345, 490], bulut: 1, bh: 2.1, gez: 0, ara: 3.1, sac: 3, kap: 16, gh: 4.9, ko: 0, en: 1 },
    { hedef: [140, 345, 480], bulut: 1, bh: 2.7, gez: 1, ara: 3.0, sac: 4, kap: 13, gh: 4.3, ko: .8, en: 3 },
    { hedef: [150, 395, 440], bulut: 2, bh: 3.1, gez: 1, ara: 2.95, sac: 5, kap: 10.5, gh: 3.8, ko: 1.6, en: 5 }
  ];
  let N = null;                                                     // kurulan sahne (bir tane)
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = V(), o4 = V(), v5 = V();
  const cagir = (y, f, a, b, c) => { if (y && typeof y[f] === 'function') try { return y[f](a, b, c); } catch (e) { MV.hata(e, 'neptun.' + f); } };

  /* ---------- hareketler ---------- */
  if (window.HAREKET && HAREKET.uzayEkle) {
    HAREKET.uzayEkle('neptun_bin', { sure: 1.1, dongu: true, gec: .2, uzay: true, hile: false }, (h, p, t, v) => {
      const a = sin(TAU * p), e = kis(v.egim || 0, -1, 1), g = kis(v.gaz || 0, 0, 1), s = kis(v.sev || 0, 0, 1), k = kis(v.sok || 0, 0, 1);
      h.ky = .012 * a; h.ez = .014 * a; h.pit = .10 + .22 * g; h.gpit = .10 * g; h.bpit = -.16 - .20 * g + .10 * e; h.byaw = (v.bak || 0); h.brol = .05 * a;
      h.alx = .55; h.arx = .55; h.aly = -.62; h.ary = -.62; h.alz = .34 - .25 * g; h.arz = .34 - .25 * g; h.alp = .3; h.arp = .3;
      h.lx = .20; h.ly = -.42; h.lz = .72; h.rx = .20; h.ry = -.42; h.rz = .72;
      const w = sin(t * 13); if (s) { h.rx = kar(h.rx, .74 + .2 * w, s); h.ry = kar(h.ry, .86, s); h.rz = kar(h.rz, .12, s); h.lx = kar(h.lx, .80 - .1 * w, s * .9); h.ly = kar(h.ly, .70, s * .8); h.lz = kar(h.lz, .2, s * .8); h.ky += .05 * abs(sin(t * 8)) * s; h.bpit = kar(h.bpit, -.2, s); }
      h.gul = .8; h.cene = .16 + .4 * s; h.kas = .3 * s; h.yanak = .5 * s;
      if (k) { h.sas = k; h.cene = .6 * k; h.kas = k; h.lx = kar(h.lx, .9, k); h.ly = kar(h.ly, .5 + .2 * w, k); h.rx = kar(h.rx, .9, k); h.ry = kar(h.ry, .5 - .2 * w, k); }
      h.kulak = .7; h.kuyruk = .5; return 0;
    });
  }

  /* ---------- boyalı bulut kuşağı (yatayda döşenir) ---------- */
  function bulutDoku(w, h, tohum, sik, tepe) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), r = MV.rasgele(tohum), L = [];
    const yk = u => .55 + .28 * sin(TAU * u * 2 + tohum) + .17 * sin(TAU * u * 5 + tohum * 2.3);
    for (let s = 0; s < 5; s++) for (let i = 0; i < sik; i++) { const u = (i + r()) / sik, b = tepe * yk(u) * (1 - s * .19), R = h * (.075 + .085 * r()) * (1 + s * .28); L.push([u * w, h - b * h + R * .9 + r() * h * .04, R, s]); }
    for (const [px, py, R, s] of L) for (const k of [-w, 0, w]) {
      if (px + k < -R || px + k > w + R) continue; /* kabarcık değil bulut: alt yarısı sıranın tonuna karışır, ışık yalnız sol üst kenarda */
      const a = 252 - s * 20, b = 158 - s * 17, g = x.createRadialGradient(px + k + R * .30, py + R * .46, R * .25, px + k + R * .30, py + R * .46, R * 1.52); g.addColorStop(0, `rgb(${b},${b},${b})`); g.addColorStop(.52, `rgb(${b + 8},${b + 8},${b + 8})`); g.addColorStop(.78, `rgb(${(a + b) >> 1},${(a + b) >> 1},${(a + b) >> 1})`); g.addColorStop(1, `rgb(${a},${a},${a})`); x.fillStyle = g; x.beginPath(); x.arc(px + k, py, R, 0, TAU); x.fill();
    }
    const g = x.createLinearGradient(0, h * .62, 0, h); g.addColorStop(0, 'rgba(70,70,70,0)'); g.addColorStop(1, 'rgba(56,56,56,1)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 2; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
  }
  const VS = 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  function golge(fs, u, o) { return new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: VS, fragmentShader: MV.GLSL + 'varying vec2 vU;' + fs, transparent: true, depthWrite: false, depthTest: true }, o)); }

  /* ---------- pırlanta: yassı yüzlü, boyalı ---------- */
  function elmasGeo() {
    const P = [], n = 8, H = [[.56, .40], [1, .10], [0, -.98]], nk = (k, i) => { const a = (i + (k === 0 ? .5 : 0)) / n * TAU; return [cos(a) * H[k][0], H[k][1], sin(a) * H[k][0]]; }, uc = (a, b, c) => P.push(...a, ...b, ...c);
    for (let i = 0; i < n; i++) { uc([0, .44, 0], nk(0, i + 1), nk(0, i)); uc(nk(0, i), nk(1, i + 1), nk(1, i)); uc(nk(0, i), nk(0, i + 1), nk(1, i + 1)); uc(nk(1, i), nk(1, i + 1), [0, -.98, 0]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const u = new Float32Array(P.length / 3 * 2); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g;
  }
  function birlestir(L) { const P = [], Q = [], U = [], I = []; for (const [g, m] of L) { if (m) g.applyMatrix4(m); const b = P.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); Q.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(b + i); g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
  const M = (x, y, z, s, sx) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V((sx || 1) * s, s, s));

  /* ---------- balina takımyıldızı ---------- */
  const BN = [[-1, .5], [-.8, .3], [-.64, .56], [-.66, .1], [-.42, .12], [-.15, .27], [.15, .37], [.45, .37], [.72, .27], [.9, .05], [.92, -.15], [.72, -.32], [.42, -.42], [.1, -.42], [-.2, -.32], [-.46, -.14], [-.72, .08], [.18, -.2], [-.04, -.66], [.36, -.5], [.6, 0], [.5, .58], [.34, .8], [.68, .82]];
  const BC = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 1], [17, 18], [18, 19], [7, 21], [21, 22], [21, 23]];

  /* ══════════ KURULUŞ ══════════ */
  async function kur(y) {
    const g = new THREE.Group(); y.grup.add(g);
    N = { y, g, t: 0, uT: { value: 0 }, uIs: { value: 0 }, kat: [], doku: [], yok: [] };
    const D = BOY / 2 / Math.tan(FOV * PI / 360); N.D = D;
    /* 1 · gök */
    const duz = new THREE.PlaneGeometry(1, 1), gokM = golge(`uniform float uT,uIs,uOr; void main(){ vec2 u=vU; vec2 q=vec2(u.x*uOr,u.y);
      vec3 c=mix(R(112.,206.,255.),R(52.,132.,236.),smoothstep(-.05,.30,u.y)); c=mix(c,R(34.,76.,196.),smoothstep(.22,.55,u.y)); c=mix(c,R(24.,34.,122.),smoothstep(.5,.86,u.y)); c=mix(c,R(20.,18.,82.),smoothstep(.8,1.05,u.y));
      float d=gr(vec2(q.x*1.5-uT*.05,q.y*9.+sin(q.x*2.2+uT*.05)*.7))*.6+gr(vec2(q.x*3.4-uT*.11,q.y*23.+sin(q.x*2.2)*1.4))*.4; float b=smoothstep(.42,.75,d)*smoothstep(.12,.3,u.y)*smoothstep(1.,.62,u.y);
      c=mix(c,mix(R(96.,188.,255.),R(150.,150.,255.),u.y),b*.34); float e=smoothstep(.55,.9,gr(vec2(q.x*1.1+uT*.02,q.y*3.+4.))); c=mix(c,R(120.,84.,214.),e*.30*smoothstep(.35,.8,u.y));
      vec2 s=(q-vec2(uOr*.12,.90)); float r=length(s); float yl=max(0.,1.-abs(s.x*s.y)*9000.)*exp(-r*26.); c+=R(255.,240.,205.)*(exp(-r*r*16000.)*1.6+yl*.9+exp(-r*20.)*.34);
      for(int k=0;k<2;k++){ float o=float(k)*17.+26.; vec2 h=q*o, i=floor(h), f=fract(h)-.5; float z=hs(i+float(k)*7.); if(z>.80){ vec2 w=f-(vec2(hs(i+3.),hs(i+9.))-.5)*.6; float p=.55+.45*sin(uT*(1.+z*2.)+z*90.); c+=vec3(.85,.95,1.)*exp(-dot(w,w)*170.)*p*smoothstep(.42,.75,u.y)*.95; } }
      c=mix(c,c*1.18+R(40.,30.,90.),uIs*.55); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`, { uT: N.uT, uIs: N.uIs, uOr: { value: 1.4 } }, { transparent: false, depthTest: false });
    N.gok = new THREE.Mesh(duz, gokM); N.gok.position.z = -62; N.gok.renderOrder = -100; g.add(N.gok); await MV.nefes();
    /* 2 · Triton */
    const tr = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), MV.boya({ isl: 0, yum: .3, ortam: false, desen: `float a=gr(p.xy*3.+p.z*2.), b=gr(p.xy*9.+4.); c=mix(R(188.,196.,244.),R(244.,206.,226.),smoothstep(.3,.7,a+p.y*.4)); c=mix(c,R(150.,150.,222.),smoothstep(.62,.72,b)*.55); c=mix(c,R(255.,246.,250.),smoothstep(-.35,-.7,p.y+a*.3)*.8); c=mix(c,R(96.,120.,220.),.30);` }));
    tr.renderOrder = -90; tr.position.set(17, 13, -52); tr.scale.setScalar(3.6); N.triton = tr; g.add(tr);
    /* 3 · balina takımyıldızı */
    { const n = BN.length, G = new THREE.BufferGeometry(), P = new Float32Array(n * 3); N.isik = new Float32Array(n); for (let i = 0; i < n; i++) { P[i * 3] = BN[i][0]; P[i * 3 + 1] = BN[i][1]; }
      G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('is', N.isikA = new THREE.BufferAttribute(N.isik, 1));
      const u = N.uBal = { uT: N.uT, uS: { value: 100 }, uA: { value: 1 } };
      const pm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float is; uniform float uS,uT; varying float vI,vF; void main(){ vI=is; vF=position.x*17.+position.y*31.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=uS*(.42+.58*min(is,1.)+max(is-1.,0.)*1.3)*(1.+.10*sin(uT*3.+vF)); }',
        fragmentShader: 'uniform float uA,uT; varying float vI,vF; void main(){ vec2 q=gl_PointCoord-.5; float r=length(q)*2.; if(r>1.) discard; float k=exp(-r*r*22.), h=exp(-r*r*4.)*.38, s=max(0.,1.-abs(q.x*q.y)*420.)*exp(-r*3.2); float i=min(vI,1.); vec3 c=mix(vec3(.45,.70,1.)*(k*.55+h*.35),vec3(1.,.93,.68)*(k*1.3+s*.85)+vec3(1.,.62,.85)*h,i); gl_FragColor=vec4(c*uA*(1.-smoothstep(.8,1.,r)),1.); }' });
      const p = new THREE.Points(G, pm); p.frustumCulled = false; p.renderOrder = -84;
      const L = [], LA = []; N.cizgi = new Float32Array(BC.length * 4); BC.forEach(([a, b]) => { const A = BN[a], B = BN[b], dx = B[0] - A[0], dy = B[1] - A[1], l = hyp(dx, dy), nx = -dy / l * .02, ny = dx / l * .02, bx = dx / l * .055, by = dy / l * .055; L.push(A[0] + bx + nx, A[1] + by + ny, 0, A[0] + bx - nx, A[1] + by - ny, 0, B[0] - bx + nx, B[1] - by + ny, 0, B[0] - bx - nx, B[1] - by - ny, 0); LA.push(1, 0, -1, 0, 1, 1, -1, 1); });
      const LG = new THREE.BufferGeometry(); LG.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); LG.setAttribute('uv', new THREE.Float32BufferAttribute(LA, 2)); LG.setAttribute('ci', N.cizgiA = new THREE.BufferAttribute(N.cizgi, 1)); const I = []; BC.forEach((_, i) => { const o = i * 4; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }); LG.setIndex(I);
      const lm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'attribute float ci; varying float vC; varying vec2 vU; void main(){ vC=ci; vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uA; varying float vC; varying vec2 vU; void main(){ float e=1.-abs(vU.x); float k=smoothstep(0.,.8,e); float d=smoothstep(.0,.05,vC-vU.y*step(vC,.999)); gl_FragColor=vec4(mix(vec3(.16,.30,.62)*.55,vec3(.80,.92,1.),d)*k*uA,1.); }' });
      const l = new THREE.Mesh(LG, lm); l.frustumCulled = false; l.renderOrder = -85; N.bal = new THREE.Group(); N.bal.add(l, p); N.bal.position.z = -44; g.add(N.bal); }
    await MV.nefes();
    /* 4 · bulut kuşakları: uzak, orta, yakın, ön */
    const DK = [bulutDoku(1024, 384, 3, 15, .74)]; await MV.nefes(); DK.push(bulutDoku(1024, 384, 11, 11, .70)); await MV.nefes(); N.doku.push(...DK);
    const kat = (d, z, boy, alt, hiz, tek, a, b, c, ro, sis) => { const m = golge(`uniform sampler2D uD; uniform vec3 uA,uB,uC; uniform float uK,uTk,uSis,uT,uIs; void main(){ vec2 u=vec2(vU.x*uTk+uK,vU.y); u.y+=sin(u.x*14.+uT*.5)*.006; vec4 t=texture2D(uD,u); if(t.a<.01) discard; float l=t.r; vec3 c=mix(uC,uB,smoothstep(.18,.62,l)); c=mix(c,uA,smoothstep(.60,.95,l)); c=mix(c,c*1.15+R(40.,20.,80.)*.6,uIs*.5); gl_FragColor=vec4(c,t.a*uSis);
      #include <colorspace_fragment>
      }`, { uD: { value: d }, uA: { value: C(a) }, uB: { value: C(b) }, uC: { value: C(c) }, uK: { value: 0 }, uTk: { value: tek }, uSis: { value: sis || 1 }, uT: N.uT, uIs: N.uIs }), q = new THREE.Mesh(duz, m); q.renderOrder = ro; q.position.z = z; q.userData = { boy, alt, hiz, tek }; N.kat.push(q); g.add(q); };
    kat(DK[0], -50, .46, .02, .006, 1.5, '#a9dcff', '#5f9ff0', '#3a6fdc', -80, .85);
    kat(DK[1], -34, .40, -.05, .014, 1.2, '#c4ecff', '#5aa2f2', '#2f5fd2', -70, .96);
    kat(DK[0], -16, .32, -.07, .030, .95, '#e4f8ff', '#66aef5', '#2c50c4', -60, 1);
    kat(DK[1], 7, .20, -.085, .075, .8, '#7fb8f5', '#2f58c8', '#1c2f94', 60, .97);
    /* hızlı ince rüzgâr çizgileri (Neptün'ün rüzgârı hiç durmaz) */
    const rz = golge(`uniform float uT,uOr,uG; void main(){ float a=0.; for(int k=0;k<3;k++){ float f=float(k); vec2 q=vec2(vU.x*uOr*(.8+f*.5)-uT*(.55+f*.30),vU.y*(9.+f*4.)+sin(vU.x*3.+f*2.+uT*.2)*.5); q.x+=hs(vec2(floor(q.y),f+5.))*7.; vec2 i=floor(vec2(q.x,q.y)); float h=hs(vec2(i.y,f*3.+floor(q.x))); vec2 u=fract(q); float w=smoothstep(.0,.6,u.x)*smoothstep(1.,.86,u.x)*smoothstep(.16,.0,abs(u.y-.5)); a+=w*step(.70,h)*(.5+.5*h); } gl_FragColor=vec4(R(200.,240.,255.),a*(.20+.35*uG));
      #include <colorspace_fragment>
      }`, { uT: N.uT, uOr: { value: 1.4 }, uG: { value: 0 } }); N.ruz = new THREE.Mesh(duz, rz); N.ruz.position.z = -24; N.ruz.renderOrder = -65; g.add(N.ruz);
    await MV.nefes();
    /* rüzgâr ırmağı: içine girince uçurur */
    { const n = 72, G = new THREE.PlaneGeometry(1, 1, n, 1); N.irmakM = golge(`uniform float uT,uA,uY; void main(){ float x=vU.x*46.*uY-uT*17., y=vU.y; float a=0.; for(int k=0;k<4;k++){ float f=float(k); vec2 q=vec2(x*(.10+.035*f)+f*5.3,y*(5.+f*2.)+sin(x*.16+f*2.)*.35); q.x+=hs(vec2(floor(q.y),f+2.))*9.; float h=hs(vec2(floor(q.y)+f*13.,floor(q.x))); vec2 u=fract(q); a+=smoothstep(0.,.7,u.x)*smoothstep(1.,.9,u.x)*smoothstep(.30,.08,abs(u.y-.5))*step(.38,h)*.55; }
      float k=smoothstep(0.,.20,y)*smoothstep(1.,.80,y); float ke=smoothstep(.02,.10,y)*smoothstep(.20,.10,y)+smoothstep(.98,.90,y)*smoothstep(.80,.90,y); float s=a*k+.20*k+ke*.38; gl_FragColor=vec4(mix(R(143.,216.,255.),vec3(1.),min(a,1.)*.8),min(s,.92)*uA);
      #include <colorspace_fragment>
      }`, { uT: N.uT, uA: { value: 0 }, uY: { value: 1 } }, { side: THREE.DoubleSide }); N.irmak = new THREE.Mesh(G, N.irmakM); N.irmak.frustumCulled = false; N.irmak.position.z = -2.5; N.irmak.renderOrder = -40; N.irN = n; g.add(N.irmak); }
    /* 5 · elmaslar */
    { const G = elmasGeo(), m = MV.boya({ isl: 0, yum: .25, ortam: false, desen: `float k=dot(vNo,normalize(vec3(.35,.72,.6))); float a=atan(vP.z,vP.x), dn=hs(floor(vec2((a+3.1416)*1.2732,step(.1,vP.y)*3.+step(.39,vP.y)*7.))); vec3 t=min(c,vec3(1.)); float al=step(1.5,c.r); c=mix(t*R(70.,150.,250.),t*R(178.,234.,255.),clamp(dn*.8+k*.35,0.,1.)); c=mix(c,t*R(255.,140.,220.),step(.72,dn)*.85); c=mix(c,mix(R(255.,150.,20.),R(255.,232.,110.),clamp(dn*.8+k*.4,0.,1.)),al); c=mix(c,vec3(1.),smoothstep(.72,.98,k)*.9); duz=.86;` });
      const el = N.el = new THREE.InstancedMesh(G, m, NG); el.instanceMatrix.setUsage(THREE.DynamicDrawUsage); el.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NG * 3).fill(1), 3); el.frustumCulled = false; el.renderOrder = 5; MV.konturEkle(el, 5.5); g.add(el);
      N.e = []; for (let i = 0; i < NG; i++) N.e.push({ i, d: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, t: 0, f: 0, b: 1, sx: 0, sy: 0, sr: 0, yv: 0, no: 0 }); N.kuy = []; }
    await MV.nefes();
    /* 6 · halka */
    { const h = N.halka = new THREE.Group(), T = new THREE.TorusGeometry(2.35, .34, 18, 56), hm = MV.boya({ isl: .5, yum: .15, desen: `float a=vU.x*16.; float s=step(.5,fract(a)); c=mix(R(255.,190.,40.),R(255.,232.,120.),s); c=mix(c,R(196.,108.,30.),(1.-ks(.05,abs(fract(a*2.)-.5)))*.0); c=mix(c,R(255.,120.,170.),(1.-ks(.10,abs(fract(vU.x*8.)-.5)))*.9);` });
      const hd = new THREE.Group(); hd.rotation.y = 1.0; const hk = MV.parca(T, hm, 6); hd.add(hk);
      N.uH = { uT: N.uT, uP: { value: 0 }, uC: { value: 0 } };
      const dm = golge(`uniform float uT,uP,uC; void main(){ vec2 q=(vU-.5)*2.; float r=length(q), a=atan(q.y,q.x); if(r>1.) discard; float s=.5+.5*sin(a*3.+r*9.-uT*3.2), w=.5+.5*sin(a*5.-r*14.+uT*4.); vec3 c=mix(R(120.,220.,255.),R(255.,236.,150.),s*.6+uP*.4); c=mix(c,vec3(1.),smoothstep(.45,0.,r)*.45); float al=(.26+.24*w)*smoothstep(1.,.85,r)+.40*smoothstep(.62,.98,r)*smoothstep(1.,.97,r); al+=uP*.22+uC*.18; gl_FragColor=vec4(c,min(al,.95));
        #include <colorspace_fragment>
        }`, N.uH, { side: THREE.DoubleSide }); const dk = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), dm); dk.renderOrder = -10; dk.position.z = -.05; hd.add(dk);
      const im = golge(`uniform float uP,uC,uT; void main(){ vec2 q=(vU-.5)*2.; float r=length(q), a=atan(q.y,q.x); float k=exp(-r*r*5.)*(.36+.10*sin(uT*3.)+uP*.15+uC*.22); k+=pow(max(0.,.5+.5*sin(a*9.+uT*.7)),6.)*exp(-r*r*4.)*.35*(.4+uP*.4+uC); gl_FragColor=vec4(R(255.,226.,130.),k*smoothstep(1.,.7,r)); 
        #include <colorspace_fragment>
        }`, N.uH, { blending: THREE.AdditiveBlending }); const ip = new THREE.Mesh(duz, im); ip.scale.setScalar(12); ip.position.z = -3; ip.renderOrder = -45; h.add(ip, hd); N.hd = hd; g.add(h); }
    /* 7 · fırtına bulutları (uykucu yüzlü) */
    N.bul = []; N.bulG = null;
    { const s = [[0, 0, 0, 1.25], [-1.25, -.15, .05, .92], [1.25, -.12, 0, .96], [-.62, .62, -.1, .88], [.58, .70, -.1, .98], [-.55, -.45, .25, .86], [.62, -.45, .2, .84], [-1.95, -.38, 0, .55], [1.98, -.36, 0, .56]], G = birlestir(s.map(a => [new THREE.SphereGeometry(1, 22, 16), M(a[0], a[1], a[2], a[3])]));
      const bm = MV.boya({ isl: .1, yum: .16, u: { uS: { value: 0 } }, desen: `float n=gr(p.xy*2.2+p.z)*.6+gr(p.xy*5.)*.4; c=mix(R(70.,44.,150.),R(150.,112.,232.),smoothstep(-1.1,1.1,p.y+n*.7-.3)); c=mix(c,R(200.,170.,255.),smoothstep(.55,.9,vNo.y+n*.25-.1)*.75); c=mix(c,R(44.,24.,104.),smoothstep(-.35,-.95,vNo.y)*.7); c+=R(255.,236.,120.)*uS*smoothstep(.5,.75,n)*.8;` });
      const ak = new THREE.MeshBasicMaterial({ color: '#ffffff' }), kr = new THREE.MeshBasicMaterial({ color: '#2b1540' }), sr = new THREE.MeshBasicMaterial({ color: '#ffe14a' }), kap = MV.boya({ isl: 0, desen: 'c=R(116.,82.,204.);' }), kure = new THREE.SphereGeometry(1, 20, 14);
      const simG = new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [.42, 0], [.12, -.62], [.46, -.62], [-.22, -1.6], [-.02, -.86], [-.36, -.86]].map(a => new THREE.Vector2(a[0], a[1]))));
      const agz = new THREE.TorusGeometry(.26, .055, 8, 18, PI);
      for (let i = 0; i < 2; i++) { const b = { g: new THREE.Group(), x: 0, y: 0, vx: 0, vy: 0, uy: 0, faz: i * 3, sim: 0, gor: 0, kac: 0, i }; const mt = i ? bm.clone() : bm; b.mat = mt; const ic = new THREE.Group(); const gv = new THREE.Mesh(G, mt); MV.konturEkle(gv, 6, { geri: .16 }); ic.add(gv); b.goz = []; for (const s of [-1, 1]) { const go = new THREE.Group(); go.position.set(s * .52, .12, 1.18); const a = new THREE.Mesh(kure, ak); a.scale.set(.36, .42, .16); const ky = new THREE.Mesh(kure, kr); ky.scale.set(.41, .47, .10); ky.position.z = -.05; const p = new THREE.Mesh(kure, kr); p.scale.set(.19, .23, .08); p.position.set(0, -.02, .13); const pr = new THREE.Mesh(kure, ak); pr.scale.set(.07, .08, .04); pr.position.set(.06, .08, .21); p.userData.pr = pr; const kp = new THREE.Mesh(kure, kap); kp.scale.set(.42, .48, .24); kp.position.set(0, .3, .06); const ks = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .42, 4, 8), kr); ks.rotation.z = PI / 2 + s * .32; ks.position.set(0, .52, .2); go.add(a, ky, p, pr, ks); b.goz.push({ go, p, pr, a, ky, ks, s }); ic.add(go); }
        const ag = new THREE.Mesh(agz, kr); ag.position.set(0, -.62, 1.22); ic.add(ag); b.ag = ag; b.sm = [-.9, .1, 1].map((x, j) => { const s = new THREE.Mesh(simG, sr); MV.konturEkle(s, 5); s.position.set(x, -1.0, .3); s.visible = false; ic.add(s); return s; }); b.ic = ic; b.g.add(ic); b.g.visible = false; g.add(b.g); N.bul.push(b); } }
    /* 7b · şimşek kapısı: ekranı boydan boya süpüren, ortası açık şimşek; içinden uçulur */
    { const kg = N.bul[0].ic.children[0].geometry, km = N.bul[0].mat; N.kap = []; for (let i = 0; i < 2; i++) { const k = { g: new THREE.Group(), a: 0, x: 0, y: 0, y0: 0, yon: 1, h: 4, f: 0, vur: 0, gec: 0, e: null, bo: [], pu: [] }; for (const u of [1, -1]) { const pf = new THREE.Mesh(kg, km); MV.konturEkle(pf, 5, { geri: .16 }); pf.scale.setScalar(.56); k.g.add(pf); k.pu.push(pf);
        const bm = golge(`uniform float uT,uH,uA; void main(){ float y=vU.y*uH, t=floor(uT*11.); float f=fract(y*.9), i=floor(y*.9); float a=hs(vec2(i,t))-.5, b=hs(vec2(i+1.,t))-.5; float x=(vU.x-.5)*2.-mix(a,b,f)*.75; float r=abs(x); float k=smoothstep(.20,.12,r), h=smoothstep(.75,.0,r)*.55, m=smoothstep(.30,.22,r); vec3 c=mix(R(255.,96.,44.),R(43.,21.,64.),m); h*=1.05+.55*sin(uT*8.); c=mix(c,mix(R(255.,214.,50.),R(255.,252.,214.),smoothstep(.12,.03,r)),k); gl_FragColor=vec4(c,max(h,m)*uA);
          #include <colorspace_fragment>
          }`, { uT: N.uT, uH: { value: 10 }, uA: { value: 1 } }), bo = new THREE.Mesh(duz, bm); bo.position.z = -.4; k.g.add(bo); k.bo.push(bo); } k.g.visible = false; g.add(k.g); N.kap.push(k); } }
    await MV.nefes();
    /* 8 · balina (büyük an) */
    { const n = 40, ks = 24, r = t => (t < .3 ? .40 * Math.sqrt(max(0, 1 - Math.pow(1 - t / .3, 2.4))) : .40 * (.10 + .90 * Math.pow(.5 + .5 * cos(PI * (t - .3) / .7), .85))) + .004, w1 = t => Math.pow(t, 1.9) * .75 + t * .25 * t, G = MV.supur(n, ks, t => { t = w1(t); return V(1 - 2 * t, .10 * t * t - .02, 0); }, t => r(w1(t)) * .86, t => r(w1(t)), () => ({ x: V(0, 0, 1), y: V(0, 1, 0) }));
      const bm = MV.boya({ isl: .35, yum: .2, ortam: false, desen: `float al=smoothstep(-.02,-.09,p.y+p.x*.05); c=mix(R(58.,96.,226.),R(104.,176.,255.),smoothstep(-.1,.35,p.y)); float n=gr(p.xy*9.+p.z*5.); c=mix(c,R(136.,120.,255.),smoothstep(.6,.8,n)*.5); vec3 k=mix(R(226.,246.,255.),R(168.,206.,255.),(1.-ks(.16,abs(fract(p.z*13.)-.5)))*step(-.25,p.x)); c=mix(c,k,al); vec2 h=vec2(p.x*13.,p.y*13.+p.z*4.), i=floor(h); float z=hs(i); c=mix(c,R(255.,246.,190.),smoothstep(.16,.05,length(fract(h)-.5))*step(.80,z)*(1.-al));` });
      const b = N.balina = new THREE.Group(), gv = new THREE.Mesh(G, bm); MV.konturEkle(gv, 5, { renk: '#1d1560', geri: .05 }); gv.frustumCulled = false; b.add(gv); N.balG = G; N.balP = G.attributes.position.array.slice();
      const ky = N.balK = new THREE.Group(); for (const s of [-1, 1]) { const f = MV.parca(MV.yaprak(.52, .17, .5, .05), bm, 5); f.rotation.set(s * 1.05, 0, PI / 2 - .25); const q = new THREE.Group(); q.add(f); ky.add(q); } b.add(ky);
      N.balY = []; for (const s of [-1, 1]) { const f = new THREE.Group(), p = MV.parca(MV.yaprak(.52, .13, .7, .045), bm, 5); p.rotation.set(0, s > 0 ? 0 : PI, 0); p.rotation.x = s * 2.1; f.position.set(.38, -.20, s * .24); f.add(p); b.add(f); N.balY.push(f); }
      const kr = new THREE.MeshBasicMaterial({ color: '#241250' }), ak = new THREE.MeshBasicMaterial({ color: '#fff' }), K = new THREE.SphereGeometry(1, 18, 12); N.balGoz = new THREE.Group(); for (const s of [-1, 1]) { const o = new THREE.Group(); const a = new THREE.Mesh(K, ak), p = new THREE.Mesh(K, kr), w = new THREE.Mesh(K, ak), hh = new THREE.Mesh(K, kr); hh.scale.set(.075, .082, .02); a.scale.set(.064, .070, .03); p.scale.set(.046, .054, .03); p.position.set(.008, -.004, .014); w.scale.set(.018, .02, .012); w.position.set(.022, .02, .042); o.add(hh, a, p, w); o.scale.setScalar(1.45); o.position.set(.60, .02, s * .30); if (s < 0) o.rotation.y = PI; N.balGoz.add(o); } b.add(N.balGoz);
      b.visible = false; b.scale.setScalar(7); g.add(b); }
    await MV.nefes();
    /* 8b · ortak işaretler: altın halka = buraya git, turuncu halka = uzak dur · halkanın boncukları: kaç elmas gerektiği */
    N.isr = [0, 1].map(i => { const m = golge(`uniform float uT,uA,uK; void main(){ vec2 q=(vU-.5)*2.; float r=length(q), p=fract(uT*.8); vec3 c=mix(R(255.,214.,60.),R(255.,104.,40.),uK); float a=smoothstep(.09,.03,abs(r-.66-.05*sin(uT*7.)))+smoothstep(.06,.01,abs(r-.62-.34*p))*(1.-p)*.8+exp(-r*r*5.)*.16; float m=smoothstep(.13,.10,abs(r-.66-.05*sin(uT*7.))); gl_FragColor=vec4(mix(R(43.,21.,64.),c,smoothstep(.0,.6,a)),max(a,m*.55)*uA*smoothstep(1.,.93,r));
      #include <colorspace_fragment>
      }`, { uT: N.uT, uA: { value: 0 }, uK: { value: i } }, { depthTest: false }), q = new THREE.Mesh(duz, m); q.renderOrder = 38; q.position.z = 1; q.visible = false; g.add(q); return q; });
    { const G = new THREE.SphereGeometry(.24, 14, 10), m = MV.boya({ isl: .6, ortam: false, desen: 'c=c;' }); N.bon = []; const m2 = MV.boya({ isl: 0, ortam: false, desen: 'c=R(70.,62.,140.);' }); m.color.set('#8ff0ff'); N.bonM = [m2, m]; for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(G, m2); MV.konturEkle(b, 4); N.halka.add(b); N.bon.push(b); } }
    /* 9 · parıltılar */
    { const G = new THREE.BufferGeometry(); N.p = { x: new Float32Array(NP * 3), c: new Float32Array(NP * 3), a: new Float32Array(NP * 2), v: new Float32Array(NP * 4), i: 0 }; G.setAttribute('position', N.pA = new THREE.BufferAttribute(N.p.x, 3)); G.setAttribute('co', N.pC = new THREE.BufferAttribute(N.p.c, 3)); G.setAttribute('sa', N.pS = new THREE.BufferAttribute(N.p.a, 2));
      const m = new THREE.ShaderMaterial({ uniforms: N.uP = { uS: { value: 50 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 co; attribute vec2 sa; uniform float uS; varying vec3 vC; varying float vA; void main(){ vC=co; vA=sa.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=sa.y<=0.?0.:sa.x*uS; }', fragmentShader: 'varying vec3 vC; varying float vA; void main(){ vec2 q=gl_PointCoord-.5; float r=length(q)*2.; float k=exp(-r*r*14.)+max(0.,1.-abs(q.x*q.y)*300.)*exp(-r*4.)*.8+exp(-r*r*4.)*.22; gl_FragColor=vec4(vC*k*vA*(1.-smoothstep(.8,1.,r)),1.); }' });
      N.pn = new THREE.Points(G, m); N.pn.frustumCulled = false; N.pn.renderOrder = 40; g.add(N.pn); }
    /* 10 · Feza + Pırıl */
    const s = N.bin = new THREE.Group(), ic = N.binIc = new THREE.Group(); s.add(ic); g.add(s); const k = y.k || {}; N.k = k;
    if (k.piril) { ic.add(k.piril.grup); k.piril.grup.scale.setScalar(2.2); k.piril.grup.position.set(0, -1.5, .25); }
    if (k.feza) { ic.add(k.feza.grup); k.feza.grup.scale.setScalar(2.0); k.feza.grup.position.set(0, -.12, -.62); }
    if (k.bilbo) { g.add(k.bilbo.grup); k.bilbo.grup.scale.setScalar(1.35); }
    g.visible = false; olcu();
  }

  /* ---------- ölçü: ekranın gördüğü alan ---------- */
  function olcu() {
    const w = MV.en || innerWidth, h = MV.boy || innerHeight, o = w / h; if (N.ow === w && N.oh === h) return; N.ow = w; N.oh = h;
    const boy = o < 1.2 ? min(27, BOY * 1.25 / Math.max(o, .7)) : BOY; N.boy = boy; N.en = min(boy * o, 38); N.gEn = boy * o; N.kD = boy / 2 / Math.tan(FOV * PI / 360);
    N.X = N.en / 2 - 2.6; N.Yu = min(boy / 2 - 4.5, boy / 2 - 112 * boy / h - 2.6); N.Ya = -boy / 2 + 3.7; N.Hu = max(0, boy / 2 - 112 * boy / h - 3.4); N.Hs = h < 500 ? 0 : max(0, 128 * boy / h - 1.0); N.Hw = 150 * boy / h + 1.6; // sayacın altında tavan alçalır: Feza'nın yüzü sayaca girmez
                                      // uçulan alan
    const gor = z => boy * (N.kD - z) / N.kD, tam = (m, k) => { const b = gor(m.position.z) * (k || 1); m.scale.set(b * o + 3, b + 3, 1); return b; };
    tam(N.gok); N.gok.material.uniforms.uOr.value = o; tam(N.ruz); N.ruz.material.uniforms.uOr.value = o;
    for (const q of N.kat) { const u = q.userData, b = gor(q.position.z); q.scale.set(b * o + 4, b * u.boy, 1); q.position.y = b * (-.5 + u.alt + u.boy / 2); q.material.uniforms.uTk.value = (b * o + 4) / (b * u.boy) * 384 / 1024; }
    const bb = gor(-44), bs = min(bb * .27, bb * o * .36); N.balS = bs; N.bal.scale.set(bs, bs, 1); N.bal.position.set(0, bb * .20, -44); N.triton.position.set(gor(-52) * o * .40, gor(-52) * .33, -52);
    const pr = window.SAHNE && SAHNE.cizici ? SAHNE.cizici.getPixelRatio() : 1; N.uBal.uS.value = h * pr * .062; N.uP.uS.value = h * pr / boy;
    N.irmakM.uniforms.uY.value = (N.gEn + 6) / 46; kamera(true);
  }
  const kO = { fov: FOV, konum: V(), bak: V(), yay: 2 };
  function kamera(ani) {
    const kx = N.kx || 0, ky = N.ky || 0, z = N.kz || 1; kO.konum.set(kx, ky, N.kD / z); kO.bak.set(kx, ky, 0);
    if (window.KAMERA && KAMERA.kur && !KAMERA.yedek) { if (ani) KAMERA.kur(kO); else KAMERA.hedef(kO); } else { const c = MV.ctx.kamera; c.fov = FOV; c.near = 1; c.far = 200; c.position.copy(kO.konum); c.rotation.set(0, 0, 0); c.updateProjectionMatrix(); }
  }
  function duzlem(px, py, o) { const c = MV.ctx.kamera; o4.set(px / (MV.en || innerWidth) * 2 - 1, 1 - py / (MV.boy || innerHeight) * 2, .5); c.updateMatrixWorld(); o4.unproject(c).sub(c.position); const k = -c.position.z / o4.z; o.x = c.position.x + o4.x * k; o.y = c.position.y + o4.y * k; return o; }
  function ekran(x, y) { const c = MV.ctx.kamera; c.updateMatrixWorld(); v5.set(x, y, 0).project(c); return { x: (v5.x + 1) / 2 * (MV.en || innerWidth), y: (1 - v5.y) / 2 * (MV.boy || innerHeight) }; }

  /* ---------- parıltı ---------- */
  function par(x, y, vx, vy, boy, om, r, g, b, z) { const p = N.p, i = p.i = (p.i + 1) % NP, j = i * 3, k = i * 4; p.x[j] = x; p.x[j + 1] = y; p.x[j + 2] = z || .5; p.c[j] = r; p.c[j + 1] = g; p.c[j + 2] = b; p.a[i * 2] = boy; p.a[i * 2 + 1] = 1; p.v[k] = vx; p.v[k + 1] = vy; p.v[k + 2] = om; p.v[k + 3] = om; }
  const ALT = [2, 1, 1], RT = [[1, 1, 1], [1, .72, .95], [1, 1, 1], [.72, 1, .92], [.86, .82, 1]];
  const RK = [[1, .85, .35], [.55, .9, 1], [1, .6, .88], [.75, 1, .75], [.8, .7, 1]];
  function sac(x, y, n, hiz, boy, om) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, h = hiz * (.35 + .65 * Math.random()), c = RK[i % RK.length]; par(x, y, cos(a) * h, sin(a) * h, boy * (.6 + .7 * Math.random()), om * (.6 + .6 * Math.random()), c[0], c[1], c[2]); } }
  function parGun(dt) { const p = N.p, s = exp(-2.4 * dt); for (let i = 0; i < NP; i++) { const k = i * 4; if (p.v[k + 2] <= 0) continue; const j = i * 3; p.v[k + 2] -= dt; p.v[k] *= s; p.v[k + 1] = p.v[k + 1] * s - 1.2 * dt; p.x[j] += p.v[k] * dt; p.x[j + 1] += p.v[k + 1] * dt; p.a[i * 2 + 1] = max(0, p.v[k + 2] / p.v[k + 3]); } N.pA.needsUpdate = N.pC.needsUpdate = N.pS.needsUpdate = true; }

  /* ══════════ BAŞLA ══════════ */
  function basla(y) {
    if (!N) return; N.y = y; N.g.visible = true; N.ow = 0; N.kx = N.ky = 0; N.kz = 1; olcu(); const K = N.K = KAD[kis(y.kademe | 0, 0, 2)], z = kis(y.zor || 0, -2, 6); N.zor = z;
    N.t = 0; N.evre = 'oyun'; N.eT = 0; N.puan = 0; N.gost = false; N.el0 = false; N.kuy.length = 0; N.tes = null; N.topl = 0; N.tesSay = 0; N.enUzun = 0; N.carp = 0; N.bekle = 0; N.uyT = 0; N.cagT = 0; N.soz = 0; N.kesT = 0; N.kes = null; N.devS = 0; N.son = false; N.tasi = 0; N.yakT = 0; N.on = 0; N.kapT = 19; N.kapN = 0; N.usta = 0; N.sonP = -9; N.gecis = 0; N.kopan = 0; N.savrul = 0; N.ders = null; N.dersT = 0; N.dersK = -20; N.hat = {}; N.hatN = 0; N.dersV = {}; { const k = window.KAYIT && KAYIT.yer ? KAYIT.yer('neptun') : null, n = kis(y.kademe | 0, 0, 2); N.ilkOyun = !y.buyukBasla && (!k || !(k.oyun | 0)); N.basladi = !!y.buyukBasla; N.dur = false; N.durT = 0; if (y.tanim) y.tanim.sure = SURE + 8; N.bos = 0; N.ogret = !y.buyukBasla && (!k || (k.oyun | 0) < 2 || n > 0 && !(k.yildiz && k.yildiz[n])); } for (const q of N.isr) q.visible = false; N.ox = N.oy = 0; for (const k of N.kap) { k.a = 0; k.e = null; k.g.visible = false; } N.hBek = 0;
    N.x = -N.X * .55; N.yy = -1; N.vx = N.vy = 0; N.hx = N.x + 1; N.hy = N.yy; N.par = false; N.yon = 1; N.yonY = 1; N.pit = 0; N.dok = 0; N.sev = 0; N.sok = 0; N.ruzT = 0; N.nab = 0; N.gaz = 0; N.uIs.value = 0; N.ruzgarG = 0; N.hizG = 0;
    for (const e of N.e) e.d = 0; N.isik.fill(0); N.cizgi.fill(0); N.isikH = 0; N.isikA.needsUpdate = N.cizgiA.needsUpdate = true; N.uBal.uA.value = 1;
    N.p.a.fill(0); N.p.v.fill(0); N.balina.visible = false; N.bal.visible = true;
    N.yagT = 2.2; N.yagN = 0; N.sagan = false; N.hS = 1; N.uH.uP.value = 0; halkaYeri(N.X * .52, .4, true); N.halG = 0;
    N.ir = { a: 0, d: 0, t: N.ogret ? 46 : 14, yon: 1, y: 0, g: 2.1, f: 0 }; N.bul.forEach((b, i) => { b.g.visible = false; b.gor = 0; b.bas = i ? 26 : 9; b.kac = 0; b.uy = 0; b.soz = 0; });
    /* ilk elmaslar: önünde küçük bir yay, hemen toplansın */
    for (let i = 0; i < 5; i++) { const u = i / 4; elmas(kar(N.x + 3.2, N.hal.x - 4.2, u), -1 + 1.7 * sin(PI * u), -.12, 0); }
    dizi(1); for (const e of N.e) if (e.d === 1 && e.y > N.Yu) e.y -= 5;
    if (y.buyukBasla) { N.t = SURE - SAGANAK - 5; N.kesT = 1; for (let i = 0; i < 9; i++) { const e = elmas(N.x - i, N.yy, 0, 0, 3); if (e) N.kuy.push(e); } }
    if (N.k.bilbo) { N.k.bilbo.grup.visible = true; N.bx = N.hal.x + 3; N.by = N.hal.y - 1; }
  }
  const HY = [[.62, .05], [-.62, .30], [.0, -.45], [.66, .45], [-.66, -.35], [.05, .45]];
  function halkaYeri(x, y, ani) { if (!N.hal) N.hal = { x, y, bx: x, by: y }; y = min(y, N.Hu); N.hal.bx = x; N.hal.by = y; if (ani) { N.hal.x = x; N.hal.y = y; } }
  function elmas(x, y, vy, vx, d) { for (const e of N.e) if (!e.d) { e.d = d || 1; e.x = x; e.y = y; e.z = 0; e.vy = vy; e.vx = vx || 0; e.t = 0; e.f = N.y.rnd ? N.y.rnd() * TAU : Math.random() * TAU; e.b = 0; e.no = 0; e.yv = 0; return e; } return null; }
  const say1 = () => { let n = 0; for (const e of N.e) if (e.d === 1 || e.d === 5) n++; return n; };
  /* yağış dizileri: tek tek değil, uçarken içinden geçmesi hoş biçimler */
  function dizi(tur) {
    const r = N.rnd || (N.rnd = MV.rnd), X = N.X - 1, ust = N.boy / 2 + 1.2, vy = -(1.55 + .35 * r() + .10 * max(0, N.zor)), rx = (r() * 2 - 1); let n, x;
    if (tur === undefined) tur = Math.floor(r() * (N.K === KAD[2] ? 6 : 5));
    if (tur === 0) { n = 5; x = rx * (X - 3); for (let i = 0; i < n; i++) elmas(x + (i - 2) * 1.7, ust + abs(i - 2) * 1.1, vy); }        // V
    else if (tur === 1) { n = 6; x = rx * (X - 3.5); for (let i = 0; i < n; i++) elmas(x + 2.6 * sin(i * 1.05), ust + i * 1.45, vy); }        // yılan
    else if (tur === 2) { n = 4; x = rx * (X - 2); const s = r() < .5 ? -1 : 1; for (let i = 0; i < n; i++) elmas(x + s * (i - 1.5) * 1.5, ust + i * 1.2, vy); } // çapraz
    else if (tur === 3) { n = 6; x = rx * (X - 2.4); for (let i = 0; i < n; i++) elmas(x + 2.1 * cos(i / n * TAU), ust + 2.1 + 2.1 * sin(i / n * TAU), vy); }  // halka
    else if (tur === 4) { n = 3; for (let i = 0; i < n; i++) elmas((r() * 2 - 1) * X, ust + i * 1.6, vy * 1.1); }                                  // serpme
    else { n = 9; x = rx * (X - 3.5); for (let i = 0; i < n; i++) elmas(x + 3.2 * sin(i * .8), ust + i * 1.3, vy * 1.15); }                       // uzun yılan (üçüncü kademe)
  }

  /* ══════════ HER ADIM ══════════ */
  function guncelle(y, dt) {
    if (!N || !N.g.visible || !(dt > 0)) return; olcu(); const r = N.rnd = y.rnd || MV.rnd; N.uT.value += dt; bosGun(y, dt); if (!N.gost && !N.ders && !N.dur) N.t += dt; N.eT += dt; const K = N.K, yar = y.yardim || 0;
    for (const q of N.kat) { const u = q.material.uniforms.uK; u.value = (u.value - q.userData.hiz * dt * (1 + 1.6 * N.hizG)) % 1; }
    if (N.evre === 'oyun') oyunGun(y, dt, K, yar, r); else if (N.evre === 'balina') balinaGun(y, dt);
    halkaGun(y, dt, K); ucus(y, dt); irmakGun(y, dt, r); elmasGun(y, dt, yar); bulutGun(y, dt, K, yar, r); kapiGun(y, dt, K, yar, r); dersGun(y, dt); teslimGun(y, dt); isikGun(dt); parGun(dt);
    /* kamera: yönü dönmez; ucana doğru azıcık kayar */
    N.kx = MV.yak(N.kx, kis(N.x * .05, -.8, .8), 1.6, dt); N.ky = MV.yak(N.ky, kis(N.yy * .04, -.4, .4), 1.6, dt); kamera(); N.rzg = N.ruz.material.uniforms.uG.value = MV.yak(N.ruz.material.uniforms.uG.value, N.sagan ? 1 : N.hizG * .8, 2, dt);
  }
  function oyunGun(y, dt, K, yar, r) {
    const t = N.t; cagir(y, 'ilerle', kis(t / SURE, 0, 1)); if (N.gost || N.dur) return;
    if (!N.sagan && t > SURE - SAGANAK) { N.sagan = true; N.yagT = .4; cagir(y, 'buyukAn'); N.uIs.h = 1; halkaYeri(0, .6); N.hBek = 0; cagir(y, 'cal', 'kutla', { guc: .7 }); }
    if (N.ders) return;
    N.uIs.value = MV.yak(N.uIs.value, N.sagan ? 1 : 0, .9, dt); N.hS = MV.yak(N.hS, N.sagan ? 1.3 : 1, 2, dt);
    N.yagT -= dt; const var1 = say1();
    if (t < SURE && (N.yagT <= 0 || var1 < 3)) { if (var1 < (N.sagan ? 20 : 11)) dizi(N.sagan ? [0, 1, 3, 0, 1][Math.floor(r() * 5)] : undefined); N.yagT = N.sagan ? 1.15 : K.ara * (.85 + .3 * r()) * (1 - .15 * yar); }
    /* ilk 18 sn: çevresi boşsa hemen önünde küçük bir yay açılır; yeni dokunan çocuk eli boş kalmaz */
    if (t < 18 && (N.yakT -= dt) <= 0) { N.yakT = .7; let n = 0; for (const e of N.e) if ((e.d === 1 || e.d === 5) && hyp(e.x - N.x, e.y - N.yy) < 6.5) n++; if (n < 2 && !N.tes && N.t - N.sonP < 3) { const w = N.x > 0 ? -1 : 1, yo = kis(N.yy, N.Ya + 1.5, N.Yu - 2.5); for (let i = 0; i < 4; i++) elmas(N.x + w * (3.6 + i * 1.5), yo + 1.5 * sin(PI * (i + .5) / 4), -.35, 0); } }
    if (N.soz === 0 && t > 20 && !N.tes) { N.soz = 1; cagir(y, 'soyle', 'neptun_2'); } if (N.soz === 1 && t > 42 && N.ir.a > .5 && !N.ders) { N.soz = 2; cagir(y, 'soyle', 'neptun_1'); }
    if (N.devS < (K === KAD[2] ? 3 : 2) && t > 21 + N.devS * 22 - (K === KAD[2] ? 4 : 0)) { N.devS++; const e = elmas((N.x > 0 ? -1 : 1) * N.X * (.2 + .5 * r()), N.boy / 2 + 2.5, -1.5, 0, 7); if (e) cagir(y, 'cal', 'sihir', { guc: .6 }); }
    if (!N.kesT && t > 33) { N.kesT = 1; v4.set((r() * 2 - 1) * N.X * .6, 3, 0); N.kes = cagir(y, 'kesifBalonu', v4.clone()); }
    if (N.kes && N.kes.grup.parent) { const b = N.kes.grup, T = N.uT.value; b.position.x = kis(b.position.x + sin(T * .7) * 1.6 * dt, -N.X, N.X); if (b.position.y > N.Yu + .5) N.kes.hiz.y = -.35; if (hyp(b.position.x - N.x, b.position.y - N.yy) < 2.4) { cagir(y, 'kesifAl'); N.sev = 1.2; N.kes = null; } } else N.kes = null;
    /* son: dev kuyrukla son teslim; geç kalırsa halka yanına gelir */
    if (t >= SURE) { const h = N.hal; if (!N.tes && N.kuy.length && !N.son && N.t - N.sonP < 9) { const k = kis((t - SURE - 1.5) / 3, 0, 1); if (k > 0) { h.bx = kar(h.bx, N.x, 1 - exp(-3 * k * dt)); h.by = kar(h.by, N.yy, 1 - exp(-3 * k * dt)); } } else if (!N.tes && (N.son || !N.kuy.length && t > SURE + 1.5 || t - N.sonP >= 9) && !ucan()) sonaGec(y); }
  }
  const ucan = () => { for (const e of N.e) if (e.d === 4 || e.d === 6) return true; return false; };

  /* ---------- uçuş: parmağa doğru yumuşak, savrulan ---------- */
  function ucus(y, dt) {
    const Yt = N.Yu - (N.evre === 'oyun' ? N.Hs * (1 - MV.yum(N.Hw, N.Hw + 3, abs(N.x))) : 0); let hx = kis(N.hx, -N.X, N.X), hy = kis(N.hy, N.Ya, Yt), dx, dy; for (const k of N.kap) if (k.a && !k.gec && !k.vur && abs(k.x - N.x) < 4.5) { const g = k.h - 1.9, w = N.K === KAD[2] ? 1 : 3; if (abs(hy - k.y) < k.h + w) hy = kis(hy, k.y - g, k.y + g); } /* açıklığa yakın parmak ortaya çekilir */ dx = hx - N.x; dy = hy - N.yy; const d = hyp(dx, dy) || 1e-4, ir = N.ir, ic = N.irIc = ir.a > .5 && abs(N.yy - irY(N.x)) < ir.g && N.evre === 'oyun';
    const ust = (N.sok > 0 ? 6 : 14) * (ic ? 1.5 : 1), h = min(ust, d * 5); let tx = dx / d * h, ty = dy / d * h; if (ic) tx += ir.yon * (N.par ? 1.5 : 3);
    const a = 1 - exp(-(ic ? 7 : 9) * dt); N.vx += (tx - N.vx) * a; N.vy += (ty - N.vy) * a; N.x = kis(N.x + N.vx * dt, -N.X - .8, N.X + .8); N.yy = kis(N.yy + N.vy * dt, N.Ya - .6, max(Yt + .3, N.Ya)); if (!N.par && d < .6) { N.hy += cos(N.uT.value * 1.7) * .25 * dt; }
    N.hizG = MV.yak(N.hizG, ic ? 1 : 0, 4, dt); if (ic && !N.irO) { cagir(y, 'cal', 'fuu', { guc: .8 }); N.irO = 1; } if (!ic && ir.a < .5 || abs(N.yy - irY(N.x)) > ir.g + 1) N.irO = 0;
    const hz = hyp(N.vx, N.vy); N.gaz = MV.yak(N.gaz, kis(hz / 11, 0, 1), 6, dt); if (abs(N.vx) > 1.1) N.yon = N.vx > 0 ? 1 : -1; N.yonY = MV.yak(N.yonY, N.yon, 8, dt);
    const pit = kis(Math.atan2(N.vy, abs(N.vx) + 4.5), -.95, .95); N.pit = MV.yak(N.pit, pit, 7, dt); N.sev = max(0, N.sev - dt); N.sok = max(0, N.sok - dt); N.nab = MV.yak(N.nab, 0, 9, dt); N.bekle = max(0, N.bekle - dt);
    const b = N.bin, ic2 = N.binIc, on = N.on = MV.yak(N.on || 0, N.evre === 'balina' && N.b1 ? 1 : 0, 2.6, dt), s = 1.25 * (1 + .10 * N.nab) * (1 + .5 * on); b.position.set(N.x, N.yy + .10 * sin(N.uT.value * 3.1), 1.5 * on); ic2.rotation.y = N.yonY * (PI / 2 - .52) * (1 - .8 * on); b.rotation.z = N.pit * N.yonY * (1 - on) + (N.sok > 0 ? sin(N.sok * 9) * .55 * N.sok : 0); b.scale.set(s, s, s);
    const k = N.k, f = k.feza, p = k.piril; if (p) { p.anim('neptun' in p ? 'yuz' : (N.gaz > .55 ? 'itis' : 'yuz'), pv(N)); p.guncelle(dt, 0, 0); } if (f) { f.anim('neptun_bin', fv(N)); f.guncelle(dt, 0, 0); }
    N.izT = (N.izT || 0) - dt; if (N.izT <= 0 && hz > 4) { N.izT = ic ? .016 : .05; const c = RK[(Math.random() * 5) | 0]; par(N.x - N.vx * .13 + (Math.random() - .5) * 1.4, N.yy - N.vy * .13 + (Math.random() - .5) * 1.6 - .3, -N.vx * .08, -N.vy * .08, ic ? 1.5 : 1, .55, c[0] * .7, c[1] * .7, c[2] * .8, -.8); }
  }
  const PV = { egim: 0, don: 0, guc: 0 }, FV = { egim: 0, gaz: 0, sev: 0, sok: 0, bak: 0 };
  function pv(n) { PV.guc = kis(n.gaz, .2, 1); return PV; }
  function fv(n) { FV.gaz = n.gaz; FV.sev = kis(n.sev * 3, 0, 1); FV.sok = kis(n.sok * 2, 0, 1); FV.egim = n.pit; FV.bak = n.yonY * -(.55 + .45 * max(FV.sev, FV.sok)) * (1 - .8 * (n.on || 0)); return FV; }

  /* ---------- rüzgâr ırmağı ---------- */
  const T0 = () => N.uT.value;
  function irY(x) { const i = N.ir; return i.y + 1.5 * sin(x * .16 + i.f) + .5 * sin(x * .37 + i.f * 1.7); }
  function irmakGun(y, dt, r) {
    const i = N.ir; if (N.evre === 'oyun' && !N.gost) { if (!N.ders && !N.dur) i.t -= dt; if (i.t <= 0) { if (i.d) { i.d = 0; i.t = 7 + 3 * r(); } else { i.d = 1; i.t = 13; i.yon = r() < .5 ? -1 : 1; i.y = kar(N.Ya + 3, N.Yu - 2.5, r()); i.f = r() * TAU; cagir(y, 'cal', 'fuu', { guc: .5 }); irDiz(r); } } } else i.d = 0;
    i.a = MV.yak(i.a, i.d, 2.2, dt); i.f += dt * .22; i.y = kis(i.y + sin(T0() * .5) * (N.K === KAD[0] ? .5 : 1.1) * dt, N.Ya + 2, N.Yu - 1.5); const m = N.irmakM.uniforms.uA; m.value = i.a * .85; N.irmak.visible = i.a > .02; if (!N.irmak.visible) return;
    const p = N.irmak.geometry.attributes.position, n = N.irN, W = N.gEn + 6; N.irmak.scale.set(1, 1, 1); for (let k = 0; k <= n; k++) { const x = (k / n - .5) * W, yy = irY(x), X = x * (i.yon > 0 ? 1 : -1); void X; p.setXY(k, i.yon * x, irY(i.yon * x) + i.g * 1.12); p.setXY(n + 1 + k, i.yon * x, irY(i.yon * x) - i.g * 1.12); void yy; } p.needsUpdate = true;
  }
  function irDiz(r) { const i = N.ir; for (let k = 0; k < 6; k++) { const x = -i.yon * (N.gEn / 2 + 1.5 + k * 1.9), e = elmas(x, irY(x), 0, i.yon * 4.2); if (e) e.no = 7; } }   // ırmakla akan elmas dizisi

  /* ---------- elmaslar ---------- */
  function topla(y, e) {
    if (e.no === 9) { for (let i = 0; i < 3; i++) { const f = elmas(e.x + cos(i * 2.1), e.y + sin(i * 2.1), 0, 0, 5); if (f) f.t = 1; } sac(e.x, e.y, 16, 9, 1.4, .7); cagir(y, 'cal', 'ding', { guc: .7 }); }
    e.d = 2; e.t = 0; N.topl++; N.kuy.push(e); N.nab = 1; N.enUzun = max(N.enUzun, N.kuy.length); cagir(y, 'cal', 'topla', { guc: .8, nota: min(N.kuy.length, 16), hiz: 1 + min(N.kuy.length, 16) * .035 }); sac(e.x, e.y, 7, 5, .9, .5); if (N.uyT <= 0) cagir(y, 'basari');
    if (N.kuy.length === 10 || N.kuy.length === 18) { N.sev = 1; cagir(y, 'cal', 'kutla', { guc: .4 }); }
  }
  function elmasGun(y, dt, yar) {
    const al = 1.5 + .7 * yar + (N.sagan ? .5 : 0), alt = -N.boy / 2 - 1.5, T = N.uT.value, el = N.el, co = el.instanceColor.array; let on = 0;
    /* kuyruk: ip gibi; öndekine en çok ARA kadar uzak kalır, savrulur, rüzgârda dalgalanır */
    let ox = N.x - cos(N.pit) * N.yonY * 2.0, oy = N.yy - .35 - sin(N.pit) * 1.2; const K = N.kuy, s = exp(-3.2 * dt);
    for (let i = 0; i < K.length; i++) {
      const e = K[i]; if (e.d === 2) { e.t += dt * 3.4; if (e.t >= 1) { e.d = 3; e.vx = N.vx * .3; e.vy = N.vy * .3; } }
      const ar = i ? ARA * (1 - .12 * kis((K.length - 24) / 30, 0, 1)) : .35; e.vy -= 3.2 * dt; e.vx += sin(T * 2.3 - i * .45) * 1.6 * dt; e.vy += cos(T * 2.9 - i * .5) * 2.4 * dt; e.vx *= s; e.vy *= s; const px = e.x, py = e.y; e.x += e.vx * dt; e.y += e.vy * dt; const dx = e.x - ox, dy = e.y - oy, d = hyp(dx, dy); if (d > ar) { const h = e.d === 2 ? ar + (d - ar) * exp(-(4 + 16 * e.t) * dt) : ar; e.x = ox + dx / d * h; e.y = oy + dy / d * h; e.vx = kar(e.vx, (e.x - px) / dt, .35); e.vy = kar(e.vy, (e.y - py) / dt, .35); const vh = hyp(e.vx, e.vy); if (vh > 26) { e.vx *= 26 / vh; e.vy *= 26 / vh; } } ox = e.x; oy = e.y;
    }
    for (const e of N.e) {
      if (!e.d) continue; e.f += dt * (1.3 + (e.d === 4 ? 9 : 0)); let b = e.no === 9 && e.d === 1 ? 1.05 : .66;
      if (e.d === 1 || e.d === 5) {
        e.t += dt; if (e.no === 9) { } else if (e.no === 7) { e.x += e.vx * dt * (1 + N.ir.a); e.y = irY(e.x); if (abs(e.x) > N.gEn / 2 + 14) { e.d = 0; continue; } } else { if (e.d === 5) { e.vx *= exp(-2.2 * dt); e.vy = kar(e.vy, -.5, 1 - exp(-1.6 * dt)); } else e.vx = .55 * sin(T * .8 + e.f * .1); if (N.irYak) { } e.x += e.vx * dt; e.y += e.vy * dt * (N.gost ? .2 : N.dur ? 0 : 1) * (N.evre === 'oyun' ? 1 : 2.4); if (N.X > 0) e.x = kis(e.x, -N.X - 1, N.X + 1); if (e.y < alt) { e.d = 0; continue; } }
        const dx = N.x - e.x, dy = N.yy - e.y, d = hyp(dx, dy); if (N.evre === 'oyun' && e.t > (e.d === 5 ? .55 : 0) && N.sok < .5) { if (d < al && !N.son) { topla(y, e); } else if (e.d === 5 && N.sok <= 0 && d < (N.K === KAD[0] ? 9 : N.K === KAD[1] ? 6 : 4.5) && !N.son) { const h = min(d, (4 + 5 * min(1.5, e.t)) * dt); e.x += dx / d * h; e.y += dy / d * h; } else if (d < al + 1.7) { const h = 7 * (1 - (d - al) / 1.7) * dt; e.x += dx / d * h; e.y += dy / d * h; } }
      } else if (e.d === 7) { /* dev elmas: değince çatırdayıp sekiz elmasa saçılır */
        e.t += dt; e.y += e.vy * dt * (1 - .45 * yum(3, 0, abs(e.y))); e.x += sin(T * .9) * .5 * dt; b = 1.75 + .07 * sin(T * 6); if (Math.random() < dt * 9) { const a = Math.random() * TAU; par(e.x + cos(a) * 1.9, e.y + sin(a) * 1.7, cos(a), sin(a), 1.7, .7, 1, .9, .5); } if (e.y < alt - 1) { e.d = 0; continue; }
        if (hyp(N.x - e.x, N.yy - e.y) < 3.3 && N.sok < .5) { e.d = 0; sac(e.x, e.y, 34, 13, 1.7, .9); N.sev = 1; cagir(y, 'cal', 'patla', { guc: .7 }); cagir(y, 'cal', 'buz', { guc: .7 }); if (window.ZAMAN && ZAMAN.don) ZAMAN.don(.05); if (window.KAMERA && KAMERA.it) KAMERA.it(3); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .2, f = elmas(e.x + cos(a) * .8, e.y + sin(a) * .8, sin(a) * 9 + 2, cos(a) * 9, 5); if (f) f.b = .6; } continue; }
      } else if (e.d === 4) { e.t += dt * 4.2; const u = min(1, e.t), v = u * u; e.x = kar(e.sx, N.hal.x, v); e.y = kar(e.sy, N.hal.y, v); if (u >= 1) vardi(y, e); b = .66 + .2 * sin(PI * u); }
      else if (e.d === 6) { e.t += dt * 1.25; const u = min(1, e.t), v = u * u * (3 - 2 * u), w = 1 - v; e.x = w * w * e.sx + 2 * w * v * (e.sx * .4 + e.vx * .6 + 2.5 * sin(e.f)) + v * v * e.vx; e.y = w * w * e.sy + 2 * w * v * (e.sy + 5) + v * v * e.vy; e.z = -2 - 3 * v; b = .66 * (1 - .55 * v); if ((N.kare = (N.kare | 0) + 1) % 3 === 0) par(e.x, e.y, 0, 0, .8, .4, 1, .85, .5, -1); if (u >= 1) { e.d = 0; e.z = 0; if (e.no < N.isik.length) { N.isik[e.no] = 2.2; N.isikA.needsUpdate = true; cagir(y, 'cal', 'yildiz', { guc: .25, nota: e.no % 14 }); } continue; } }
      e.b = MV.yak(e.b, b, 10, dt); const kk = e.d === 3 || e.d === 2; e4.set(.22 + .12 * sin(e.f * .9), e.f * 1.1, .20 * sin(T * 2 + e.f)); q4.setFromEuler(e4); const nb = e.b * (1 + (N.dalga > 0 ? .35 * max(0, sin(N.dalga * 14 - K.indexOf(e) * .6)) : 0)); m4.compose(v4.set(e.x, e.y, e.z + (kk ? -.6 : 0)), q4, o4.set(nb, nb, nb)); el.setMatrixAt(on, m4); const pa = e.no === 7 ? 1 : 0, j = on * 3; const rt = e.d === 7 || (e.no === 9 && e.d < 4) ? ALT : RT[e.i % 5]; co[j] = rt[0]; co[j + 1] = pa ? rt[1] * .9 : rt[1]; co[j + 2] = rt[2]; on++;
      if (Math.random() < dt * .35 && e.z === 0) par(e.x + .3, e.y + .3, 0, .3, 1.5, .4, 1, 1, 1);
    }
    N.dalga = max(0, (N.dalga || 0) - dt); el.count = on; el.instanceMatrix.needsUpdate = el.instanceColor.needsUpdate = true;
  }

  /* ---------- halka ve teslim ---------- */
  const deger = n => { if (!n) return 0; const m = min(n, 11); return Math.round(5 + m * .6 + m * m / 3.1 + (n - m) * .5); };   // her teslimin 5 puanı var; 11'den sonra düz ve az artar: gelişigüzel gezinenin dev kuyruğu yıldız etmesin
  const acikMi = n => n >= (N.tesSay && N.t < SURE ? N.K.en : 1);
  function halkaGun(y, dt, K) {
    { const a = acikMi(N.kuy.length) && N.hBek <= 0; if (a && !N.hAc && N.evre === 'oyun' && !N.gost) { cagir(y, 'cal', 'halka', { guc: .5 }); N.uH.uP.value = .7; } N.hAc = a; }
    const h = N.hal, T = N.uT.value; if (N.evre === 'oyun' && K.gez && !N.sagan && !N.tes) { h.bx = kis(h.bx + cos(T * .33) * 1.7 * dt, -N.X + 1.5, N.X - 1.5); h.by = kis(h.by + sin(T * .51) * 1.5 * dt, N.Ya + 1.5, N.Hu); }
    h.x = MV.yak(h.x, h.bx, 2.2, dt); h.y = MV.yak(h.y, h.by + .25 * sin(T * 1.3), 2.6, dt); if (N.tasi > 0 && (N.tasi -= dt) <= 0 && N.evre === 'oyun' && !N.sagan) { const q = HY[(N.tesSay + (N.y.oynayis | 0) * 2) % HY.length]; if (N.tesSay === 1) halkaYeri(-N.X * .5, 0); else halkaYeri(q[0] * N.X, kar(N.Ya, N.Yu, .5 + q[1])); cagir(y, 'cal', 'halka', { guc: .4 }); }
    const n = N.kuy.length, u = N.uH; N.hBek = max(0, (N.hBek || 0) - dt); u.uC.value = MV.yak(u.uC.value, kis(n / 12, 0, 1), 3, dt); u.uP.value = MV.yak(u.uP.value, 0, 5, dt);
    { const en = N.tesSay ? K.en : 1, W = N.uT.value * .5; for (let i = 0; i < 7; i++) { const b = N.bon[i], v = i < en && en > 1 && N.hBek <= 0 && !N.tes && N.t < SURE; b.visible = v; if (!v) continue; const a = PI / 2 + (i - (en - 1) / 2) * -.30, l = i < N.kuy.length; b.position.set(cos(a) * 1.9, sin(a) * 3.35, .6); b.material = N.bonM[l ? 1 : 0]; b.scale.setScalar(l ? 1.25 + .15 * sin(W * 12 + i) : 1); } }
    N.halG = MV.yak(N.halG, N.evre !== 'oyun' ? 0 : (N.hBek > 0 || !N.hAc) && !N.tes ? .55 : 1, 4, dt); const s = N.halG * N.hS * (1 + .16 * u.uP.value + .035 * sin(T * 5) * u.uC.value); N.halka.visible = s > .02; N.halka.position.set(h.x, h.y, 0); N.halka.scale.setScalar(max(.001, s)); N.hd.rotation.set(.0, 1.0 * (h.x > N.x ? 1 : -1) * 0 + 1.0, .10 * sin(T * 1.1)); 
    if (N.evre === 'oyun' && !N.gost) {
      if (!N.tes && !N.son && acikMi(n) && N.hBek <= 0 && hyp(N.x - h.x, N.yy - h.y) < 1.9 * N.hS) teslimBas(y);
      /* kuyruk uzayınca halkaya giden ışık izi: "oraya götür" */
      N.cagT -= dt; if (n >= N.K.en && N.hAc && !N.tes && N.cagT <= 0) { N.cagT = .09; const u2 = (T * .55) % 1, x = kar(N.x, h.x, u2), yy = kar(N.yy, h.y, u2); par(x, yy, (h.x - N.x) * .1, (h.y - N.yy) * .1, 1.5, .7, 1, .84, .35, -1); }
    }
    const b = N.k.bilbo; if (b) { const yan = h.x > 0 ? 1 : -1, tx = h.x + yan * 3.1 * N.hS, ty = h.y - .2; N.bx = MV.yak(N.bx, N.evre === 'oyun' ? kis(tx, -N.gEn / 2 + 1.2, N.gEn / 2 - 1.2) : -yan * -N.X * .8, 2.6, dt); N.by = MV.yak(N.by, N.evre === 'oyun' ? ty : N.Ya + 1.5, 2.6, dt); b.grup.position.set(N.bx, N.by - .9, -1); b.grup.rotation.y = MV.yak(b.grup.rotation.y, -yan * .55, 5, dt); N.bsev = max(0, (N.bsev || 0) - dt); b.anim(N.bsev > 0 || N.evre === 'balina' ? 'sevin4' : n >= 6 ? 'el_salla' : 'suz', BV); b.guncelle(dt, 0, 0); }
  }
  const BV = { uzay: true };
  function teslimBas(y) { N.tes = { n: N.kuy.length, i: 0, t: 0, p: 0, v: 0 }; N.tesSay++; N.sev = .5 + .05 * N.kuy.length; N.uH.uP.value = 1; cagir(y, 'cal', 'ding', { guc: .8 }); }
  function teslimGun(y, dt) {
    const s = N.tes; if (!s) return; s.t -= dt; while (s.i < s.n && s.t <= 0 && N.kuy.length) { const e = N.kuy.shift(); e.d = 4; e.t = 0; e.sx = e.x; e.sy = e.y; e.no = s.i; s.i++; s.t += max(.035, .085 - s.i * .0025); } if (!N.kuy.length && s.i < s.n) s.n = s.i;
    if (s.v >= s.n) { N.tes = null; if (N.t > SURE - 3) N.son = true; const n = s.n, b = n >= 14 ? 3 : n >= 8 ? 2 : 1; sac(N.hal.x, N.hal.y, 8 + 5 * b, 9 + 4 * b, .9 + .15 * b, .7 + .15 * b); N.uH.uP.value = 1; N.bsev = .8 + .5 * b; N.sev = .5 + .4 * b; cagir(y, 'cal', b > 1 ? 'kutla' : 'ding', { guc: .5 + .15 * b }); if (b > 2 && window.EFEKT && EFEKT.halka) try { EFEKT.halka(v4.set(N.hal.x, N.hal.y, .5), { renk: '#ffd23a', boy: 3.4 }); } catch (e) { MV.hata(e, 'neptun.halka'); } N.hBek = N.sagan ? 3.6 : 3.2; if (N.evre === 'oyun' && !N.sagan) { N.tasi = .7; } }
  }
  function vardi(y, e) {
    const s = N.tes, i = s ? s.v++ : 0, puan = deger(i + 1) - deger(i); N.puan += puan; N.uH.uP.value = min(.7, N.uH.uP.value + .25); v4.set(N.hal.x, N.hal.y, 0); cagir(y, 'say', puan, v4); sac(N.hal.x, N.hal.y, 2, 11, .6, .4);
    /* gökteki sıradaki yıldıza */
    const hd = floorIsik(), no = N.isikH; if (no < hd && no < BN.length) { N.isikH++; const k = (N.kD) / (N.kD + 44), b = BN[no]; e.d = 6; e.t = 0; e.sx = N.hal.x; e.sy = N.hal.y; e.no = no; e.vx = (N.bal.position.x + b[0] * N.balS - N.kx) * k + N.kx; e.vy = (N.bal.position.y + b[1] * N.balS - N.ky) * k + N.ky; } else e.d = 0;
  }
  const floorIsik = () => Math.floor(kis(N.puan / N.K.hedef[2], 0, 1) * BN.length + 1e-6);
  function isikGun(dt) { let d = false; for (let i = 0; i < N.isik.length; i++) if (N.isik[i] > 1) { N.isik[i] = max(1, N.isik[i] - dt * 1.6); d = true; } if (d) N.isikA.needsUpdate = true; d = false; for (let i = 0; i < BC.length; i++) { const [a, b] = BC[i]; if (N.isik[a] > 0 && N.isik[b] > 0 && N.cizgi[i * 4] < 1) { const v = min(1, N.cizgi[i * 4] + dt * 1.8); for (let j = 0; j < 4; j++) N.cizgi[i * 4 + j] = v; d = true; } } if (d) N.cizgiA.needsUpdate = true; }

  /* ---------- fırtına bulutu: uyuklar; kuyruk uzayınca gözünü açar, peşine takılır ---------- */
  /* altın işaret tehlikeli yeri asla göstermez: şimşeğe 4, mor buluta 4,5 birimden yakın yer hedef olamaz */
  const guvenli = (x, y) => { for (const k of N.kap) if (k.a && abs(x - k.x) < 4) return false; for (const b of N.bul) if (b.g.visible && hyp(x - b.x, y - b.y) < 4.5) return false; return true; };
  const temizle = o => { for (const k of N.kap) if (k.a && abs(o.x - k.x) < 4.5) o.x = k.x + (N.x < k.x ? -4.5 : 4.5); o.x = kis(o.x, -N.X, N.X); return o; };
  function bulutGun(y, dt, K, yar, r) {
    if (N.evre === 'oyun' && N.tesSay && N.hal && guvenli(N.hal.x, N.hal.y) && N.hAc && N.kuy.length >= 4 && !N.tes && !N.gost && !N.dur) { const k1 = N.tesSay; ders('halka', 9, o => { o.x = N.hal.x; o.y = N.hal.y; }, () => !!N.tes || N.tesSay > k1); }
    const n = N.kuy.length, T = N.uT.value; for (let i = 0; i < 2; i++) {
      const b = N.bul[i]; const olur = N.evre === 'oyun' && (b.g.visible && N.dur || i < K.bulut && N.t > (N.ogret ? max(b.bas, 33 + 14 * i) : b.bas) && !N.sagan && !N.dur); if (olur && !b.g.visible) { b.g.visible = true; b.x = (N.x > 0 ? -1 : 1) * (N.gEn / 2 + 3); b.y = kar(N.Ya + 1, N.Yu - 1, r()); b.vx = b.vy = 0; }
      if (!b.g.visible) continue; b.gor = MV.yak(b.gor, olur ? 1 : 0, 2.5, dt); b.faz += dt; b.sim = max(0, b.sim - dt); b.kac = max(0, b.kac - dt);
      const uy = olur && !N.gost && b.kac <= 0 && n >= 4 ? 1 : 0; b.uy = MV.yak(b.uy, uy, uy ? 1.6 : 1, dt);
      let tx, ty, h; if (!olur) { tx = (b.x > 0 ? 1 : -1) * (N.gEn / 2 + 6); ty = b.y; h = 9; if (abs(b.x) > N.gEn / 2 + 4) { b.g.visible = false; continue; } } else { const gx = N.X * .8 * sin(b.faz * .23 + i * 2.2), gy = kar(N.Ya + 1, N.Yu - 1, .5 + .5 * sin(b.faz * .31 + 1 + i)); const me = b.me = K === KAD[2] && N.t > 40 && N.kuy.length >= 3 && b.kac <= 0, u8 = me ? N.kuy[N.kuy.length >> 1] : null; if (me) b.uy = max(b.uy, .6); tx = kar(gx, me ? u8.x : N.x, b.uy); ty = kar(gy, me ? u8.y : N.yy, b.uy); h = (K.bh + .16 * N.zor + .10 * min(n, 16) + .8 * N.usta + .5 * yum(30, 60, N.t)) * (1 - .3 * yar) * (.55 + .45 * b.uy); if (b.kac > 0) { tx = b.x + (b.x - N.x); ty = b.y + (b.y - N.yy); h = 3; } }
      const dx = tx - b.x, dy = ty - b.y, d = hyp(dx, dy) || 1; b.vx = MV.yak(b.vx, dx / d * min(h, d * 2), 1.8, dt); b.vy = MV.yak(b.vy, dy / d * min(h, d * 2), 1.8, dt); b.x += b.vx * dt; b.y += b.vy * dt; if (olur) { b.y = kis(b.y, N.Ya - .5, N.Yu - .8); if (abs(b.x) < N.gEn / 2) b.x = kis(b.x, -N.X - .5, N.X + .5); }
      if (N.hal && olur) { const hx = b.x - N.hal.x, hy = b.y - N.hal.y, hd = hyp(hx, hy); if (hd < 5) { b.x += hx / hd * (5 - hd) * 3 * dt; b.y += hy / hd * (5 - hd) * 3 * dt; } }  // halkanın önünü kapatmaz
      if (i) { const a = N.bul[0], qx = b.x - a.x, qy = b.y - a.y, qd = hyp(qx, qy) || 1; if (qd < 6) { b.x += qx / qd * 3 * dt; b.y += qy / qd * 3 * dt; } }
      const ex = N.x - b.x, ey = N.yy - b.y, ed = hyp(ex, ey), s = 1.02 * b.gor * (1 + .04 * sin(T * 2.4 + i)); b.g.position.set(b.x, b.y + .2 * sin(T * 1.6 + i), -1.4); b.g.scale.set(s * (1 + .03 * sin(T * 3)), s * (1 - .03 * sin(T * 3)), s); b.ic.rotation.set(kis(-ey * .03, -.2, .2), kis(ex * .04, -.4, .4), .06 * sin(T * 1.7 + i));
      const ac = kar(.16, 1, yum(.1, .7, b.uy)); for (const g of b.goz) { g.a.scale.y = .42 * ac; g.ky.scale.y = max(.06, .47 * ac); g.p.scale.y = .23 * ac; g.pr.visible = g.p.visible = ac > .3; const l = max(ed, .1); g.p.position.set(ex / l * .12, ey / l * .12 * ac, .13); g.pr.position.set(ex / l * .12 + .06, ey / l * .12 * ac + .08, .21); g.ks.position.y = .30 + .24 * ac; g.ks.rotation.z = PI / 2 - g.s * .24 * b.uy; } const gl = b.sim > 0 || b.uy > .4; b.ag.rotation.z = gl ? PI : 0; b.ag.position.y = gl ? -.52 : -.72;
      const yk = yum(5.5, 3, ed) * b.uy; b.mat.userData.u.uS.value = max(b.sim * 1.2, yk * (.35 + .35 * sin(T * 16))); for (let j = 0; j < 3; j++) b.sm[j].visible = b.sim > 0 && ((b.sim * 9 + j) | 0) % 2 === 0;
      if (olur && !i && ed < 7.5 && b.uy > .3 && !N.ders && ders('bulut', 9, o => { const l = hyp(ex, ey) || 1; o.x = kis(b.x + ex / l * 11, -N.X, N.X); o.y = kis(b.y + ey / l * 11, N.Ya, N.Yu); temizle(o); }, () => hyp(N.x - b.x, N.yy - b.y) > 8.5, o => { o.x = b.x; o.y = b.y; })) b.dk = 1;
      if (N.ders || N.dur) { const q = N.dur ? 1 : .7; b.x -= b.vx * dt * q; b.y -= b.vy * dt * q; }
      if (olur && N.bekle <= 0 && !N.gost && !N.tes && !N.ders && !N.dur) { let vur = ed < 2.75, sac2 = max(K.sac, Math.ceil(N.kuy.length * .4)); if (!vur && K === KAD[2]) for (let j = 2; j < N.kuy.length; j += 2) if (hyp(N.kuy[j].x - b.x, N.kuy[j].y - b.y) < 1.7) { vur = true; sac2 = max(2, N.kuy.length - j); break; } if (vur && (n || ed < 2.75)) carp(y, b, ex / (ed || 1), ey / (ed || 1), sac2, ed < 2.75); }
    }
  }
  /* ══════════ DERSLER: her kural ilk gelişte tek başına, yavaş ve bedelsiz gösterilir ══════════
     ders(ad): söz + gösteren el (Feza'dan hedefe) + yanıp sönen halka; bitti() doğru olunca ya da süre dolunca biter. Ders sürerken oyun saati ve yağış durur, puan etkilenmez. */
  const SOZ = { kapi: 'neptun_dikkat', halka: 'neptun_halka', bulut: 'neptun_bulut' };
  function dik(ad, o) { if (window.ANLATICI && ANLATICI.dikkat) try { ANLATICI.dikkat(SOZ[ad], o); } catch (e) { MV.hata(e, 'neptun.dikkat'); } }
  const OGR = {};   // öğrenilen dersler: ikinci oyunda sıra ötekilere gelsin
  function ders(ad, sure, hedef, tamam, uyari) { if (!N.ogret || OGR[ad] && ad !== 'kapi' || N.dersV[ad] || N.ders || N.sagan || N.dersT > 30 || N.t - N.dersK < 8) return false; N.dersV[ad] = 1; N.ders = { ad, t: 0, sure, hedef, tamam, uyari, el: 0 }; dik(ad, { ders: sure }); return true; }
  const dp = { x: 0, y: 0 };
  /* ilk dokunuşa dek ve parmak 5 sn durunca oyun sabırla bekler: saat, yağış ve engeller durur, el en yakın elmasa (kuyruk uzunsa halkaya) sürükler */
  function bosGun(y, dt) {
    if (N.evre !== 'oyun' || N.gost) { N.dur = false; return; } if (N.par) N.bos = 0; else N.bos += dt; const es = N.dur; N.dur = !N.basladi || N.bos > 5; if (!N.dur) { if (es) cagir(y, 'elBitir'); return; }
    if (!N.basladi && N.puan && !N.tes && !ucan()) { cagir(y, 'say', -N.puan); N.puan = 0; }   // gösterişte kazanılan sayılmaz
    if (y.tanim) y.tanim.sure = SURE + 8 + (N.durT = (N.durT || 0) + dt);   // beklerken motor oyunu kendiliğinden bitirmesin
    if (!es) { N.elB = .1; let n = 0; for (const e of N.e) if ((e.d === 1 || e.d === 5) && e.y < N.Yu && e.y > N.Ya - .5) n++; if (n < 3) { const w = N.x > 0 ? -1 : 1, yo = kis(N.yy, N.Ya + 1.5, N.Yu - 2.5); for (let i = 0; i < 5; i++) elmas(N.x + w * (4 + i * 1.6), yo + 1.4 * sin(PI * i / 4), -.3, 0); } }   // önünde hep toplanacak bir yay dursun
    if (N.ders || (N.elB -= dt) > 0) return; N.elB = 3.4; let en = 1e9, h = null; if (N.kuy.length >= 5 && N.hAc) h = N.hal; else for (const e of N.e) if ((e.d === 1 || e.d === 5) && e.y < N.Yu && e.y > N.Ya - .5) { const q = abs(hyp(e.x - N.x, e.y - N.yy) - 6); if (q < en) { en = q; h = e; } } if (!h) h = N.hal;
    const a = ekran(N.x, N.yy), b = ekran(h.x, kis(h.y, N.Ya, N.Yu)); cagir(y, 'el', [[a.x, a.y], [b.x, b.y]], { tur: 'surukle', sure: 1.5 });
  }
  function dersGun(y, dt) {
    const D = N.ders, A = N.isr[0], B = N.isr[1]; let al = 0, tu = 0;
    if (D) { if (!N.dur) { D.t += dt; N.dersT += dt; } D.hedef(dp); D.el -= dt; if (D.el <= 0) { const uz = hyp(dp.x - N.x, dp.y - N.yy), su = 1.1 + uz / 16; D.el = su + 1; const a = ekran(N.x, N.yy), b = ekran(kis(dp.x, -N.X, N.X), kis(dp.y, N.Ya, N.Yu)); const Y = [[a.x, a.y]]; Y.push([b.x, b.y]); cagir(y, 'el', Y, { tur: 'surukle', sure: su }); }
      al = 1; A.position.x = dp.x; A.position.y = dp.y; A.scale.setScalar(D.ad === 'halka' ? 8.5 : 5.5); if (D.uyari) { D.uyari(dp); tu = 1; B.position.x = dp.x; B.position.y = dp.y; B.scale.setScalar(8.5); }
      const ok = D.tamam(); if (ok || D.t > D.sure || N.evre !== 'oyun') { N.ders = null; N.dersK = N.t; cagir(y, 'elBitir'); if (ok) { OGR[D.ad] = 1; N.sev = 1; cagir(y, 'cal', 'basari', { guc: .7 }); sac(N.x, N.yy, 22, 9, 1.4, .8); if (window.ANLATICI && ANLATICI.dersBitti) ANLATICI.dersBitti(); } } }
    else if (N.evre === 'oyun' && !N.gost) { /* ders dışında da aynı işaret dili: kapının açıklığı altın, yaklaşan bulut turuncu */
      for (const k of N.kap) if (k.a && !k.gec && !k.vur && abs(k.x - N.x) < 11) { al = .7; A.position.x = k.x; A.position.y = k.y; A.scale.setScalar(4.6); }
      for (const b of N.bul) if (b.g.visible && b.kac <= 0 && b.uy > .35 && hyp(b.x - N.x, b.y - N.yy) < 6.5) { tu = .7; B.position.x = b.x; B.position.y = b.y; B.scale.setScalar(8); } }
    for (const [q, h] of [[A, al], [B, tu]]) { const u = q.material.uniforms.uA; u.value = MV.yak(u.value, h, 9, dt); q.visible = u.value > .02; }
  }
  /* hatanın nedeni görünsün: çarpan şeyden Feza'ya kıvılcım çizgisi; aynı hata iki kez üst üste olursa söz yinelenir (oyunda en çok 2) */
  function neden(ad, x0, y0, x1, y1) { for (let i = 0; i <= 14; i++) { const u = i / 14, z = (i % 2 ? .35 : -.35); par(kar(x0, x1, u) + z, kar(y0, y1, u) + z, 0, 0, 1.9, .55, 1, .55 + .4 * (i % 2), .15, 1); } N.hat[ad] = (N.hat[ad] || 0) + 1; if (N.hat[ad] === 2 && N.hatN < 2) { N.hatN++; N.hat[ad] = 0; dik(ad, { yine: true }); } }

  /* ---------- şimşek kapısı ---------- */
  function kapiGun(y, dt, K, yar, r) {
    const T = N.uT.value; if (N.evre === 'oyun' && !N.gost && !N.dur && !N.ilkOyun) { if (!N.ders) N.kapT -= dt; if (N.kapT <= 0 && !N.ders && !(N.ogret && !N.dersV.kapi && N.t - N.dersK < 8.5) && N.t < (K === KAD[0] ? SURE - SAGANAK - 3 : SURE - 9)) { const k = N.kap.find(q => !q.a); if (k) { const ilk = !N.kapN++; N.kapT = K.kap * (1 - .12 * N.usta) * (.9 + .2 * r()); k.a = 1; k.yon = N.x > 0 ? 1 : -1; if (K === KAD[2] && r() < .4) k.yon *= -1; k.x = -k.yon * (N.gEn / 2 + 2.5); k.h = K.gh + .8 * yar - .45 * N.usta + (ilk ? .5 : 0); k.y0 = k.y = ilk ? kis(N.yy, -1.5, 1) : kar(N.Ya + 1.5, N.Yu - 1, r()); k.f = r() * TAU; k.ders = N.ogret && !N.dersV.kapi; k.vur = 0; k.gec = (N.x - k.x) * k.yon > 0 ? 0 : 1; k.e = elmas(k.x, k.y, 0, 0); if (k.e) k.e.no = 9; cagir(y, 'cal', 'simsek', { guc: .3 }); } } }
    for (const k of N.kap) {
      if (!k.a) continue; const bit = N.evre !== 'oyun', hz = (2.3 + .35 * (K === KAD[0] ? 0 : 1) + .4 * N.usta) * (1 - .25 * yar); if (k.ders && !bit && abs(N.x - k.x) < 13 && abs(k.x) < N.gEn / 2 - 3 && !k.gec) ders('kapi', 12, o => { o.x = k.x; o.y = k.y; }, () => k.gec);
      k.x += k.yon * hz * (bit ? 4 : N.dur ? 0 : N.ders ? .12 : 1) * dt; k.f += dt; k.y = kis(k.y0 + K.ko * sin(k.f * .9), N.Ya + .5, N.Yu);
      if (abs(k.x) > N.gEn / 2 + 3 && k.x * k.yon > 0) { k.a = 0; k.g.visible = false; if (k.e && k.e.d === 1 && k.e.no === 9) k.e.d = 0; k.e = null; continue; }
      k.g.visible = true; k.g.position.set(k.x, 0, 0); const U = N.boy / 2 + 1; for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, a = k.y + s * (k.h + .35), L = max(.1, U - s * a); k.pu[i].position.set(0, a + .08 * sin(T * 5 + i), -.2); k.bo[i].scale.set(2.6, L, 1); k.bo[i].position.y = a + s * L / 2; k.bo[i].material.uniforms.uH.value = L; }
      if (k.e) { if (k.e.d === 1 && k.e.no === 9) { k.e.x = k.x; k.e.y = k.y; } else k.e = null; }
      if (bit || N.tes || N.gost || N.dur) continue; const dx = N.x - k.x, dy = N.yy - k.y;
      if (k.ders) { if (!k.gec && abs(dx) < 1.3 && abs(dy) > k.h - 1.1) { N.vx = (dx * k.yon > 0 ? k.yon : -k.yon) * 5; N.x += N.vx * dt * 1.5; } }
      else if (!k.vur && abs(dx) < 1.3 && abs(dy) > k.h - 1.35) { neden('kapi', k.x, k.y + (dy > 0 ? 1 : -1) * k.h, N.x, N.yy); k.vur = 1; N.gecis = 0; carp(y, k, dx * k.yon > 0 ? k.yon * .5 : -k.yon * .9, dy > 0 ? -.9 : .9, max(K.sac, Math.ceil(N.kuy.length * .5)), true); }
      else if (K === KAD[2]) for (let j = 1; j < N.kuy.length; j++) { const e = N.kuy[j]; if (e.d === 3 && abs(e.x - k.x) < .45 && abs(e.y - k.y) > k.h - .1) { N.kopan++; neden('kapi', k.x, k.y + (e.y > k.y ? 1 : -1) * k.h, e.x, e.y); usta(-.12); cagir(y, 'cal', 'tel', { guc: .7 }); cagir(y, 'cal', 'simsek', { guc: .35 }); sac(e.x, e.y, 12, 8, 1.2, .5); N.sok2 = .5; kopar(j, 0, 0); break; } }   // kuyruk şimşeğe değdiği yerden kopar
      if (!k.gec && dx * k.yon < -1.4) { k.gec = 1; if (!k.vur) N.hat.kapi = 0; if (!k.vur) { N.gecis++; usta(.2); if (!k.ders) { N.puan += 18; v4.set(N.x, N.yy, 0); cagir(y, 'say', 18, v4); } /* kapıdan temiz geçiş: ustalık ödülü */ N.sev = .9; cagir(y, 'basari'); cagir(y, 'cal', 'yukselen', { guc: .4, hiz: 1 + .08 * min(N.gecis, 5) }); sac(N.x, N.yy, 10 + 5 * min(N.gecis, 5), 9, 1.2, .7); } }
    }
  }
  const usta = a => { N.usta = kis(N.usta + a, 0, 1); };
  function kopar(kal, nx, ny) { while (N.kuy.length > kal) { const e = N.kuy.pop(), a = Math.random() * TAU; e.d = 5; e.t = 0; e.vx = cos(a) * 6.5 + nx * 5; e.vy = 3 + 4 * Math.random() + ny * 2; e.no = 0; } }
  function carp(y, b, nx, ny, n, kendi) {
    if (b.uy !== undefined) neden('bulut', b.x, b.y, N.x, N.yy);
    N.carp++; N.bekle = kendi ? 3 : 4.5; b.sim = .7; b.kac = kendi ? 4 : 3; N.seri = 0; if (kendi) { N.sok = .8; N.vx = nx * 13; N.vy = ny * 13; N.hx = kis(N.x + nx * 4, -N.X, N.X); N.hy = kis(N.yy + ny * 4, N.Ya, N.Yu); } cagir(y, 'tokezle'); cagir(y, 'cal', 'simsek', { guc: .6 }); sac((N.x + b.x) / 2, (N.yy + b.y) / 2, 16, 8, 1.3, .6); if (window.KAMERA && KAMERA.it) try { KAMERA.it(3); } catch (e) { }
    usta(-.3); N.gecis = 0; kopar(max(0, N.kuy.length - n), nx, ny);
  }

  /* ══════════ BÜYÜK AN: balina canlanır ══════════ */
  function sonaGec(y) { N.evre = 'balina'; N.eT = 0; N.sev = 9; for (let i = 0; i < BN.length; i++) if (N.isik[i] <= 0) N.isik[i] = .001; cagir(y, 'cal', 'buyuk', { guc: .8 }); N.b1 = 0; N.kuy.length = 0; N.par = false; for (const e of N.e) if (e.d) { sac(e.x, e.y, 3, 4, 1, .7); e.d = 0; } }
  function balinaGun(y, dt) {
    const t = N.eT, b = N.balina, T = N.uT.value; N.sev = 1; N.uIs.value = MV.yak(N.uIs.value, 1, 2, dt);
    /* 0-1.5: kalan yıldızlar sırayla yanar · 1.5-2.3: parlar, balina belirir · 2.3-7: göğü boydan boya yüzer */
    const kac = Math.floor(kis(t / 1.3, 0, 1) * BN.length); for (let i = 0; i < kac; i++) if (N.isik[i] < .5) { N.isik[i] = 2.2; N.isikA.needsUpdate = true; cagir(y, 'cal', 'yildiz', { guc: .4, nota: i }); }
    if (N.b1) { N.hx = 0; N.hy = N.Ya + 2.6; } else if (t < 2.2) { N.hx = -N.X * .5; N.hy = N.Ya + 3; } else { N.hx = kis(b.position.x - N.balS * .15, -N.X, N.X); N.hy = kis(b.position.y - N.boy * .30, N.Ya, N.Yu); } if (t > 1.7 && N.vx > -2.5) N.yon = 1;
    const u = kis((t - 1.7) / 6, 0, 1), k = N.kD / (N.kD + 44); N.uBal.uA.value = t < 1.7 ? 1 + .8 * yum(1.2, 1.7, t) : max(0, 1.8 * (1 - yum(1.7, 2.5, t)));
    if (t > 1.7) {
      if (!b.visible) { b.visible = true; cagir(y, 'cal', 'balina', { guc: .9 }); cagir(y, 'cal', 'kutla', { guc: .8 }); sac(N.bal.position.x * k, N.bal.position.y * k, 60, 15, 1.8, 1.2); }
      const s0 = N.balS * k, s = kar(s0, N.boy * .30, yum(0, .4, u)), x0 = N.bal.position.x * k, y0 = N.bal.position.y * k; /* gökte geniş, sakin bir sekiz çizer; törende de arkada yüzer */
      const q = t - 1.7, w0 = .62, XA = max(N.gEn * .5 - s * .95, N.gEn * .16), X = x0 + (XA * sin(q * w0)), Y = kar(y0, N.boy * .13, yum(0, 3, q)) + 1.7 * sin(q * w0 * 2), hv = cos(q * w0), uY = 3.4 * w0 * cos(q * w0 * 2), uX = abs(XA * w0 * hv) + 2.2;
      N.balD = MV.yak(q < .05 ? 1 : N.balD, hv > 0 ? 1 : -1, 1.9, dt); const yd = N.balD; b.position.set(X, Y, -7); b.scale.setScalar(s * (yum(1.7, 2.1, t) * .25 + .75)); b.rotation.set(0, -PI / 2 + yd * (PI / 2 - .28), kis(Math.atan2(uY, uX), -.5, .5) * yd);
      const P = N.balG.attributes.position.array, P0 = N.balP, w = T * 4.2, eg = q => .13 * Math.pow(kis((1 - q) / 2, 0, 1), 1.7) * sin(w + q * 1.7); for (let i = 0; i < P.length; i += 3) P[i + 1] = P0[i + 1] + eg(P0[i]); N.balG.attributes.position.needsUpdate = true;
      N.balK.position.set(-.97, .08 + eg(-1), 0); N.balK.rotation.z = .55 * cos(w - 1.7) * .6; N.balY[0].rotation.x = .3 * sin(w * .5); N.balY[1].rotation.x = -.3 * sin(w * .5);
      N.fsT = (N.fsT || 0) - dt; if (N.fsT <= 0) { N.fsT = .022; const c = RK[(Math.random() * 5) | 0]; if ((t * 1.1) % 1 < .62) par(X + s * .42 * yd, Y + s * .42, (Math.random() - .5) * 5, 9 + 4 * Math.random(), 1.6, 1.1, c[0], c[1], c[2]); par(X - yd * s * (Math.random() * 1.6 - .3), Y + (Math.random() - .5) * s * .8, -3 * yd, 0, 1.3, .9, c[0], c[1], c[2], -6); }
    }
    N.kz = 1; if (t > 7.3 && !N.b1) { N.b1 = 1; const h = y.hedefler || N.K.hedef, yl = N.puan >= h[2] ? 3 : N.puan >= h[1] ? 2 : 1; cagir(y, 'bitti', { yildiz: yl, skor: N.puan, bekle: .6 }); }
  }

  /* ══════════ PARMAK ══════════ */
  const pT = { x: 0, y: 0 };
  function parmak(y, o) { if (!N || N.evre === 'balina') return; N.sonP = N.t; if (o.tur === 'birak') { N.par = false; return; } if (o.tur === 'bas' || o.tur === 'surukle' || o.tur === 'dokun') { N.basladi = true; N.bos = 0; N.elB = 0; duzlem(o.x, o.y, pT); N.par = o.tur !== 'dokun'; if (N.sok > .45) return; N.hx = pT.x; N.hy = pT.y + (N.y && N.y.oto ? 0 : .6); } }   // parmak Feza'yı örtmesin: biraz üstünde uçar

  /* gösterme: el, elmasların içinden halkaya bir yol çizer; Feza da onu izler */
  function goster(y) { if (!N) return 0; N.gost = true; N.gT = 0; const L = []; for (const e of N.e) if (e.d === 1 && e.no !== 7 && e.y < 3) { L.push(e); if (L.length === 5) break; } N.gY = [[N.x, N.yy]].concat(L.map(e => [e.x, e.y]), [[N.hal.x, N.hal.y]]); cagir(y, 'el', N.gY.map(a => { const e = ekran(a[0], a[1]); return [e.x, e.y]; }), { tur: 'surukle', sure: 3.2 }); }
  function gosterGun(dt) { if (!N.gost) return; N.gT += dt / ((N.y && N.y.gosterHiz) || 1); const G = N.gY, u = kis(N.gT / 3.2, 0, 1) * (G.length - 1), i = min(G.length - 2, Math.floor(u)), f = u - i; N.hx = kar(G[i][0], G[i + 1][0], f); N.hy = kar(G[i][1], G[i + 1][1], f); }

  /* ══════════ OTO OYNAYICI ══════════ */
  function oto(y, dt, kip) {
    if (!N || N.evre !== 'oyun') return; const coc = kip === 'cocuk', o = N.o || (N.o = {}); if (N.t < .1) { o.x = N.x; o.y = N.yy; o.bas = 0; o.dus = 0; o.dur = 0; o.n = 0; o.es = 7; } const r = o.r || (o.r = MV.rasgele((N.y.tohum | 0) + (Date.now() & 65535)));
    o.dus = (o.dus || 0) - dt; if (o.dur > 0) { o.dur -= dt; if (o.dur <= 0 || !coc) o.dur = 0; else return; }
    if (o.dus <= 0) {
      o.dus = coc ? .35 + .25 * r() : .09; const n = N.kuy.length; let tx = 0, ty = 0, en = 1e9; if (coc && r() < .025) { o.dur = .8 + r(); if (o.bas) { sanal(y, 'birak', o.x, o.y); o.bas = 0; } return; }
      const es = max(acikMi(1) ? 1 : N.K.en, coc ? (o.es || 6) : 13), tehl = N.bul.some(b => b.g.visible && b.uy > .3 && hyp(b.x - N.x, b.y - N.yy) < 5 + n * .1); const hd = hyp(N.hal.x - N.x, N.hal.y - N.yy);
      if (n && (n >= es || (!coc && tehl && n >= N.K.en) || (N.t > SURE - 2.5) || (!coc && n >= 8 && hd < 6))) { tx = N.hal.x; ty = N.hal.y; if (hd < 2.4) o.es = 3 + Math.floor(r() * 7); }
      else { for (const e of N.e) if (e.d === 1 || e.d === 5 || e.d === 7) { if (e.y > N.Yu + 1 || e.y < N.Ya - .8) continue; let d = hyp(e.x - N.x, e.y + e.vy * .4 - N.yy); if (!coc) { let k = 0; for (const f of N.e) if ((f.d === 1 || f.d === 5) && f !== e && hyp(f.x - e.x, f.y - e.y) < 2.6) k++; d -= k * 1.1; for (const b of N.bul) if (b.g.visible && hyp(b.x - e.x, b.y - e.y) < 4) d += 9; } else d *= .7 + .6 * r(); if (d < en) { en = d; tx = e.x; ty = e.y + (coc ? 0 : e.vy * .3); } } if (en > 1e8) { tx = 0; ty = 1; } }
      if (coc && r() < .25) { tx = (r() * 2 - 1) * N.X; ty = kar(N.Ya, N.Yu, r()); }
      if (!coc) for (const b of N.bul) if (b.g.visible) { const dx = N.x - b.x, dy = N.yy - b.y, d = hyp(dx, dy) || 1, k = max(0, 5.6 - d) * 1.9; tx += dx / d * k - dy / d * k * .5; ty += dy / d * k + dx / d * k * .5; }
      for (const k of N.kap) if (k.a && !k.gec && !k.vur) { const on = (N.x - k.x) * k.yon; if (on > -1.5 && on < (coc ? 6 : 8)) { if (coc) { if (o.kap !== k.f - N.t && o.kk !== N.kapN) { o.kk = N.kapN; o.gor = r() < .7; } if (!o.gor || r() < .2) continue; } ty = k.y + (coc ? (r() - .5) * 3 : -.2); tx = abs(N.yy - k.y) < k.h - 1.9 ? k.x - k.yon * 6 : N.x + k.yon * 1.5; } }
      o.hx = kis(tx, -N.X, N.X); o.hy = kis(ty, N.Ya, N.Yu);
    }
    if (o.hx === undefined) return; o.x = MV.yak(o.x || 0, o.hx, coc ? 6 : 14, dt); o.y = MV.yak(o.y || 0, o.hy, coc ? 6 : 14, dt); sanal(y, o.bas ? 'surukle' : 'bas', o.x, o.y); o.bas = 1;
  }
  function sanal(y, tur, x, yy) { const e = ekran(x, yy); if (window.GIRDI && GIRDI.sanal) GIRDI.sanal(tur, e.x, e.y); else parmak(y, { tur, x: e.x, y: e.y }); }

  const tanim = {
    renk: { perde: '#2f6fe0', gok: '#1c3fae' }, muzik: 'neptun', karakter: ['feza', 'piril', 'bilbo'], sure: SURE + 8, hedefler: k => { const L = KAD[kis(k | 0, 0, 2)].hedef, b = UZAY.bayrak.zor, z = MV.kis(b != null ? b : KAYIT.yer('neptun').zor, -2, 6), c = 1 + z * (z < 0 ? .03 : .015); return L.map((h, i) => i ? Math.round(h * c) : h); },
    kur, basla, goster, guncelle(y, dt) { if (!N) return; gosterGun(dt); guncelle(y, dt); }, parmak, oto,
    bitir() { if (N) { N.g.visible = false; N.par = false; N.k.bilbo && (N.k.bilbo.grup.visible = false); } },
    gosterBitti() { if (N) { N.gost = false; N.hx = N.x + 1; N.hy = N.yy; } },
    bosalt() { if (!N) return; const n = N; N = null; const k = n.k; for (const a in k) if (k[a] && k[a].grup && k[a].grup.parent) k[a].grup.parent.remove(k[a].grup); n.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); n.doku.forEach(t => t.dispose()); if (n.g.parent) n.g.parent.remove(n.g); },
    bilgi() { return N ? { evre: N.evre, sure: +(N.t || 0).toFixed(1), puan: N.puan, kuyruk: N.kuy.length, enUzun: N.enUzun, toplanan: N.topl, teslim: N.tesSay, carpma: N.carp, kopan: N.kopan, savrul: N.savrul, ders: N.ders && N.ders.ad, dersT: N.dersT, dur: N.dur, dersler: Object.keys(N.dersV || {}).join(' '), kapi: N.kapN, usta: N.usta, gosterme: N.gost, x: N.x, y: N.yy, hedef: N.K && N.K.hedef } : {}; }
  };
  tanim._N = () => N;
  if (window.YER && YER.tanim) YER.tanim('neptun', tanim); else (window.YER_BEKLEYEN = window.YER_BEKLEYEN || {}).neptun = tanim; window.NEPTUN = tanim;
})();
