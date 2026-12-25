/* JÜPİTER – "Fırtına Sörfü". Feza bulut tünelinin duvarında sörf yapar; parmak nereye giderse Feza duvarda oraya kayar (parmakAci). Feza tavana çıkmaz: yol hep [-AC, AC] arasındadır (kat). Ses dalgası kendiliğinden çıkar, dokunma kuralı yoktur. Kamera tünelin ekseninde SABİT, hiç yatmaz. Sahibi: jupiter.
   Yol, uzaklıkla (d) ölçülür: s = Feza'nın gittiği yol; bir nesnenin z'si = FZ - (d - s). Açı th: 0 = alt, + = sağ. Nesneler: yıldız (kıvılcım), ak bulut (patlar), kara bulut (kaçın), kapı (açıklığından geç), rampa (karşı duvara uçuş), rüzgâr yolu (hız). */
(function () {
  'use strict';
  const PI = Math.PI, T2 = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, kis = MV.kis, kar = MV.kar, yum = MV.yum;
  const FZ = -8.6, RB = 4.72, RY = 3.35, UZ = 78, NY = 130, NB = 72, NS = 44, NT = 260, NK = 4, NR = 2, BOYF = 1.9;
  const sar = a => { a = (a + PI) % T2; return (a < 0 ? a + T2 : a) - PI; };
  const AC = 1.95, kat = a => { const p = 4 * AC; a = ((a + AC) % p + p) % p; return a <= 2 * AC ? a - AC : 3 * AC - a; };   // yolu duvarın iki ucu arasında yansıtır
  const C = h => new THREE.Color(h), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = new THREE.Vector3(), O = new THREE.Vector3(), ZE = new THREE.Vector3(0, 0, 1), YE = new THREE.Vector3(0, 1, 0), c0 = new THREE.Color();
  /* bölge renkleri: [koyu, orta, açık, tepe, ışık, yırtık(gök görünür), süs bulutu, süs2] */
  const BOLGE = {
    krem: ['#4b2478', '#cf4f48', '#ff9a58', '#ffe6c2', '#fff3d8', .10, '#ffc890', '#f0805a'],
    aksam: ['#3a2478', '#8a4a9c', '#dd7f92', '#ffc9ae', '#ffe3f0', .52, '#e79ab0', '#8d5bb8'],
    firtina: ['#1f1a58', '#40409c', '#6a78cf', '#b4c6ff', '#d8ecff', .24, '#7f8fe0', '#4a4aa8'],
    kizil: ['#4d1038', '#b3302c', '#e85f32', '#ffb066', '#ffe7a8', .0, '#f08040', '#b8342f'],
    goz: ['#b5683c', '#eda24a', '#ffcf7a', '#fff2cf', '#fffbe8', .62, '#ffe0a0', '#f5b565']
  };
  const GUR = `
  float h2(vec2 p,float n){ p=mod(p,n); return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float gn(vec2 x,float n){ vec2 p=x*n,i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h2(i,n),h2(i+vec2(1,0),n),f.x),mix(h2(i+vec2(0,1),n),h2(i+vec2(1,1),n),f.x),f.y); }
  float yuv(vec2 x,vec2 n){ vec2 p=x*n,i=floor(p),f=fract(p); float m=0.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 g=vec2(float(a),float(b)),k=mod(i+g,n); vec2 o=vec2(fract(sin(dot(k,vec2(12.9,78.2)))*4375.5),fract(sin(dot(k,vec2(39.3,11.1)))*9631.7)); float r=.75+.55*fract(o.x*17.3); vec2 d=g+.15+.7*o-f; m=max(m,sqrt(max(0.,1.-dot(d,d)/(r*r)))*(.6+.4*fract(o.y*31.))); } return m; }
  float fb(vec2 x,float n){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*gn(x,n); n*=2.; a*=.5; } return s/.97; }`;

  let G = null;   // kurulan sahne
  const O_ = { };  // oyun durumu

  /* ---------- biçimler ---------- */
  function bulutGeo(B, ay) { // B: [x,y,z,r]… yıldız biçimli birleşik yüzey (tek çizgi)
    const g = new THREE.IcosahedronGeometry(1, ay), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let m = .3; for (const b of B) { const k = v.x * b[0] + v.y * b[1] + v.z * b[2], c = b[0] * b[0] + b[1] * b[1] + b[2] * b[2] - b[3] * b[3], d = k * k - c; if (d > 0) m = max(m, k + Math.sqrt(d)); } p.setXYZ(i, v.x * m, v.y * m, v.z * m); }
    const y = birles(g); y.computeVertexNormals(); return y;
  }
  function birles(g) { // aynı yerdeki noktaları birleştir (yumuşak gölge)
    const p = g.attributes.position, M = new Map(), X = [], I = []; for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); let j = M.get(k); if (j === undefined) { j = X.length / 3; M.set(k, j); X.push(p.getX(i), p.getY(i), p.getZ(i)); } I.push(j); }
    const y = new THREE.BufferGeometry(); y.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); y.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(X.length / 3 * 2), 2)); y.setIndex(I); return y;
  }
  function yildizGeo() { // tombul yıldız
    const n = 40, h = 5, X = [0, 0, .30], I = []; const R = a => .60 + .40 * Math.pow(abs(cos(a * 2.5)), 1.5);
    for (const s of [1, -1]) for (let j = 1; j <= h; j++) { const t = j / h; for (let i = 0; i < n; i++) { const a = i / n * T2; X.push(sin(a) * R(a) * t, cos(a) * R(a) * t, s * .30 * Math.sqrt(max(0, 1 - Math.pow(t, 2.4)))); } }
    X.push(0, 0, -.30); const A = (s, j, i) => 1 + s * h * n + (j - 1) * n + (i % n), son = X.length / 3 - 1;
    for (let i = 0; i < n; i++) { I.push(0, A(0, 1, i + 1), A(0, 1, i), son, A(1, 1, i), A(1, 1, i + 1)); for (let j = 1; j < h; j++) { I.push(A(0, j, i), A(0, j, i + 1), A(0, j + 1, i), A(0, j, i + 1), A(0, j + 1, i + 1), A(0, j + 1, i)); I.push(A(1, j, i), A(1, j + 1, i), A(1, j, i + 1), A(1, j, i + 1), A(1, j + 1, i), A(1, j + 1, i + 1)); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(X.length / 3 * 2), 2)); g.setIndex(I); const y = birles(g.toNonIndexed()); y.computeVertexNormals(); return y;
  }
  function tahtaGeo() { // sörf tahtası: boy z, burun -z'de kalkık
    const n = 26, k = 14, X = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, w = .40 * Math.pow(max(0, 1 - Math.pow(abs(t), 2.6)), .55) * (1 - .10 * t) + .004, y = .30 * Math.pow(max(0, -t), 3) + .10 * Math.pow(max(0, t), 4); for (let j = 0; j < k; j++) { const a = j / k * T2; X.push(cos(a) * w, y + sin(a) * .065 * min(1, w * 5), t * 1.22); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; I.push(a, b, a + k, b, b + k, a + k); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(X.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function rampaGeo() {
    const n = 14, k = 16, X = [], U = [], I = []; for (let i = 0; i <= n + 2; i++) { const t = min(1, i / n), arka = i > n ? (i - n) / 2 : 0; for (let j = 0; j <= k; j++) { const q = j / k * 2 - 1, y = (.10 + 1.25 * Math.pow(t, 1.9)) * Math.pow(max(0, 1 - Math.pow(abs(q), 5)), .5), a = q * .40 * (1 - .06 * arka); const r = RB + .30 - y * (1 - arka); X.push(sin(a) * r, -cos(a) * r, 2.4 - 4.6 * t - arka * .5); U.push(j / k, t + arka); } }
    for (let i = 0; i < n + 2; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j; I.push(a, a + 1, a + k + 1, a + 1, a + k + 2, a + k + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function yolGeo() { const n = 20, k = 14, X = [], U = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const a = (j / k - .5); X.push(sin(a) * (RB + .12), -cos(a) * (RB + .12), -i / n); U.push(j / k, i / n); } for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j; I.push(a, a + 1, a + k + 1, a + 1, a + k + 2, a + k + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }

  /* ---------- sahne ---------- */
  function pisir() { // bulut kabartısı: bir kez ekran kartında çizilir, döşenir
    const r = MV.ctx.cizici, n = MV.pc ? 1024 : 768, rt = new THREE.WebGLRenderTarget(n, n, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, type: THREE.HalfFloatType });
    rt.texture.anisotropy = 4;
    const m = new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; ${GUR}
      void main(){ vec2 w=vec2(fb(u+vec2(.13,.71),3.),fb(u+vec2(.57,.29),3.))-.5;
        vec2 q=u+w*vec2(.12,.30);
        // kabarık bulut: her noktaya en yakın yuvarlakların en yükseği (yuvarlak tepeler, keskin vadiler)
        float a=yuv(q,vec2(9.,6.)), b=yuv(q+.37,vec2(20.,14.)), c=yuv(q+.11,vec2(44.,32.));
        float kus=.5+.5*sin(6.28318*(q.x*6.+w.y*1.5)), ser=fb(q,5.);
        float h=a*.44+b*.24+c*.09+kus*.20+(ser-.5)*.46;
        gl_FragColor=vec4(clamp(h*1.30-.32,0.,1.),kus,ser,1.); }` });
    const s = new THREE.Scene(), k = new THREE.Camera(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); const e = r.getRenderTarget(); r.setRenderTarget(rt); r.render(s, k); r.setRenderTarget(e); m.dispose(); q.geometry.dispose(); return rt;
  }
  function tunelKur() {
    const nA = 84, nZ = 88, UZN = 118, X = [], I = []; for (let i = 0; i <= nZ; i++) { const t = i / nZ, z = 9 - (UZN + 9) * Math.pow(t, 1.0); for (let j = 0; j <= nA; j++) X.push(j / nA, 0, z); }
    for (let i = 0; i < nZ; i++) for (let j = 0; j < nA; j++) { const a = i * (nA + 1) + j; I.push(a, a + 1, a + nA + 1, a + 1, a + nA + 2, a + nA + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g.setIndex(I);
    const u = { tN: { value: G.rt.texture }, uS: { value: 0 }, uT: { value: 0 }, uSin: { value: 50 }, uHuz: { value: (UZN + 9) / nZ }, uGen: { value: 0 }, uSim: { value: new THREE.Vector4(0, 0, -30, 0) }, uBur: { value: 0 }, uFl: { value: 0 } };
    for (const e of ['A', 'B']) { for (const k of ['k', 'o', 'a', 't', 'i']) u[k + e] = { value: new THREE.Color() }; u['y' + e] = { value: 0 }; }
    const bil = 'uniform vec3 kA,oA,aA,tA,iA,kB,oB,aB,tB,iB; uniform float yA,yB,uSin;';
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, transparent: false, vertexShader: `uniform sampler2D tN; uniform float uS,uHuz,uGen,uBur,uFl; varying vec2 u; varying float vz,vh; varying vec3 dp;
      void main(){ float a=position.x*6.2831853, z=position.z+mod(uS,uHuz); u=vec2(position.x+uBur*z*.004,(uS-z)/58.); float h=texture2D(tN,u).r; vh=h; vz=z;
        float R=6.75-1.55*h+uGen*(1.+.6*h)+uFl*smoothstep(-16.,-62.,z); vec3 p=vec3(sin(a)*R,-cos(a)*R,z); dp=vec3(sin(a),-cos(a),0.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform sampler2D tN; uniform vec4 uSim; uniform float uT,uGen; ${bil} varying vec2 u; varying float vz,vh; varying vec3 dp;
      void main(){ vec4 t=texture2D(tN,u); float h=t.r, inc=texture2D(tN,u*vec2(3.,3.)+.3).r; float b=smoothstep(-9.,9.,vz-uSin);  // b=1: eski bölge (yakın), 0: yeni
        vec3 k=mix(kB,kA,b),o=mix(oB,oA,b),ac=mix(aB,aA,b),te=mix(tB,tA,b),is=mix(iB,iA,b); float yr=mix(yB,yA,b);
        h=h*.90+inc*.10; float w=fwidth(h)*.7+.002;
        float esik=yr*.86-.02; float yirt=h+t.b*.25-.12; if(yirt<esik) discard;
        // üst üste binen boyalı bulut katları: her katın kenarı ışıklı, altındaki kata yumuşak gölge düşer
        vec2 yon=normalize(vec2(-dp.y*.7-dp.x*.7,.5)); float h2=texture2D(tN,u-yon*vec2(.012,.012)).r*.9+inc*.1; float rel=clamp((h2-h)*3.2,-1.,1.);
        float kn0=step(.02,yr)*(1.-smoothstep(esik+.012,esik+.034,yirt)); vec3 c=k; float E[4]; E[0]=.36; E[1]=.50; E[2]=.63; E[3]=.76; vec3 K[4]; K[0]=mix(k,o,.62); K[1]=o; K[2]=ac; K[3]=mix(ac,te,.55);
        for(int i=0;i<4;i++){ float g=smoothstep(E[i]-.10,E[i],h); c*=1.-g*.30*(1.-smoothstep(E[i]-w,E[i]+w,h)); float ic=smoothstep(E[i]-w,E[i]+w,h); vec3 kr=K[i]*mix(.90,1.08,smoothstep(E[i],E[i]+.16,h)); kr=mix(kr,min(K[i]*1.22+te*.14,1.),(1.-smoothstep(E[i]+w,E[i]+w+.022,h))*smoothstep(-.25,.35,-rel)); c=mix(c,kr,ic); }
        c=mix(c,c*vec3(.64,.50,.76),smoothstep(.0,.55,rel)*.75); c=mix(c,min(c*1.13+te*.10,1.),smoothstep(.0,.5,-rel)*.7);
        c=mix(c,te,(1.-smoothstep(esik+.012,esik+.034,yirt))*step(.02,yr)*.9);
        c=mix(c,mix(o,ac,.45),.40*(1.-kn0));
        float uz=-vz; float sis=smoothstep(22.,92.,uz); c=mix(c,mix(ac,is,.70),sis*.95);
        float ya=max(smoothstep(5.,48.,uz),min(uGen*.18,.85)); c=mix(c*vec3(.40,.34,.56)+vec3(.012,.004,.035),c,.12+.88*ya);                                              // yakın kenar koyu: göz ortada kalsın
        float si=uSim.w*exp(-length(vec2(dot(dp.xy,uSim.xy)-1.,(vz-uSim.z)*.05))*1.7); c+=vec3(.55,.6,.9)*si;
        gl_FragColor=vec4(c,1.); 
        #include <colorspace_fragment>
      }` });
    const a = new THREE.Mesh(g, m); a.frustumCulled = false; a.renderOrder = -5; G.grup.add(a); G.tunel = { a, u };
  }
  function gokKur() {
    const u = { a: { value: C('#1b1147') }, b: { value: C('#6a3fb0') }, c: { value: C('#f79a86') }, uT: { value: 0 } };
    const m = new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform vec3 a,b,c; uniform float uT; ${GUR}
      void main(){ float y=u.y; vec3 r=mix(c,b,smoothstep(.12,.52,y)); r=mix(r,a,smoothstep(.45,.95,y)); float n=fb(u*vec2(1.,1.),5.); r+=vec3(.35,.12,.4)*smoothstep(.52,.8,n)*.5;
        vec2 g=u*vec2(84.,34.),i=floor(g),f=fract(g)-.5; float s=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5); vec2 o=vec2(fract(s*17.),fract(s*91.))*.6-.3; float d=length(f-o); r+=vec3(1.,.95,.85)*smoothstep(.10*s+.02,0.,d)*step(.55,s)*(.6+.4*sin(uT*1.5+s*60.));
        gl_FragColor=vec4(r,1.);
        #include <colorspace_fragment>
      }` });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(760, 300), m); a.position.z = -190; a.renderOrder = -9; G.grup.add(a); G.gok = u;
    /* uydular: İo (sarı), Europa (krem, çizgili), Ganymede (boz-mavi), Kallisto */
    const uy = (r, x, y, z, desen) => { const o = MV.parca(new THREE.SphereGeometry(r, 40, 28), MV.boya({ isl: .1, yum: .2, desen }), 0); o.position.set(x, y, z); o.renderOrder = -8; G.grup.add(o); G.uydu.push(o); return o; };
    G.uydu = [];
    uy(8, -46, 30, -160, `c=mix(R(250,214,92),R(255,240,170),gr(p.xy*.5)); vec2 q=p.xy*.55; float n=gr(floor(q)+.5); vec2 f=fract(q)-.5; c=mix(c,R(206,92,44),step(.55,n)*ks(-.24,-length(f))); c=mix(c,R(120,46,50),step(.55,n)*ks(-.10,-length(f)));`);
    uy(5.5, 52, 22, -160, `c=mix(R(236,226,206),R(255,250,238),gr(p.xy*.7)); float l=abs(sin(p.x*.9+p.y*.6+gr(p.xy*.8)*3.)); c=mix(c,R(196,122,92),(1.-ks(.10,l))*.7); l=abs(sin(p.x*-.5+p.y*1.1+gr(p.yx*.9)*3.)); c=mix(c,R(196,122,92),(1.-ks(.07,l))*.6);`);
    uy(6.5, 34, 44, -165, `c=mix(R(132,124,158),R(196,190,214),smoothstep(.35,.65,gr(p.xy*.35))); vec2 q=p.xy*.6; float n=gr(floor(q)+3.5); vec2 f=fract(q)-.5; c=mix(c,R(240,238,250),step(.6,n)*ks(-.18,-length(f)));`);
  }
  function isikKur() { // ortadaki sabit ışık + Kızıl Leke diski
    const u = { r: { value: C('#fff0cc') }, r2: { value: C('#ffb060') }, k: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform vec3 r,r2; uniform float k; void main(){ float d=length(u); float a=smoothstep(1.,.12,d); vec3 c=mix(r2,mix(r,vec3(1.),smoothstep(.34,.05,d)*.8),smoothstep(.75,.2,d)); gl_FragColor=vec4(c,a*a*k);
      #include <colorspace_fragment>
      }` });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); a.position.z = -66; a.scale.setScalar(19); a.renderOrder = 6; G.grup.add(a); G.isik = { a, u };
    const lu = { uT: { value: 0 }, uA: { value: 0 }, uAc: { value: 0 } };
    const lm = new THREE.ShaderMaterial({ uniforms: lu, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float uT,uA,uAc; ${GUR}
      void main(){ vec2 q=u; float d=length(q); float a=atan(q.y,q.x)/6.2831853+.5; float s=a+log(d+.05)*.55-uT*.05; // sakin sarmal
        float n=fb(vec2(fract(s),.5+d*.35),6.), kol=.5+.5*sin(6.28318*(s*3.)+n*9.); kol=kol*.75+fb(vec2(fract(s*1.),d*1.4),14.)*.35-.05;
        vec3 c=mix(vec3(.30,.02,.06),vec3(.72,.09,.05),smoothstep(.1,.6,kol)); c=mix(c,vec3(1.,.32,.10),smoothstep(.55,.95,kol)); c=mix(c,vec3(1.,.72,.38),smoothstep(.86,1.,kol)*.7);
        float g=smoothstep(.34,.08,d); c=mix(c,vec3(1.,.86,.50),g); c=mix(c,vec3(1.,.98,.88),smoothstep(.16,.02,d));
        float ke=smoothstep(1.,.82,d+n*.14-.07); gl_FragColor=vec4(c,ke*uA);
        #include <colorspace_fragment>
      }` });
    const l = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), lm); l.position.z = -64; l.renderOrder = 7; l.visible = false; G.grup.add(l); G.leke = { a: l, u: lu };
  }
  const YUZD = `
    float ko=step(c.r,.22); vec2 q=p.xy; float on=step(.15,p.z); float ax=abs(q.x);
    c=mix(c,c*1.12+.03,smoothstep(-.4,.7,p.y)); c=mix(c,c*vec3(.86,.74,.95),smoothstep(.15,-.6,p.y));
    if(uYuz>.5){ vec2 e=(vec2(ax,q.y)-vec2(.30,.06))/vec2(.125,.17); float g=1.-ks(1.,length(e)); vec3 ink=R(43,21,64);
      if(ko>.5){ vec3 kp=c*vec3(1.22,1.18,1.12); c=mix(c,R(255,250,240),g*on); vec2 b=(vec2(ax,q.y)-vec2(.29,-.02))/vec2(.068,.085); c=mix(c,ink,(1.-ks(1.,length(b)))*g*on);
        float kpk=ks(.045-(ax-.30)*.18,q.y); c=mix(c,kp,g*on*kpk); float cz=abs(q.y-(.045-(ax-.30)*.18))-.020; c=mix(c,ink,(1.-ks(0.,cz))*g*on); duz=max(duz,g*on*(1.-kpk));
        vec2 y=(vec2(ax,q.y)-vec2(.48,-.15))/vec2(.11,.07); c=mix(c,R(240,140,200),(1.-smoothstep(.5,1.,length(y)))*on*.7);
        float a=length((q-vec2(0.,-.25))/vec2(.060,.075)); c=mix(c,ink,(1.-ks(1.,a))*on); c=mix(c,R(255,120,150),(1.-ks(.55,length((q-vec2(0.,-.28))/vec2(.060,.060))))*on); }
      else { c=mix(c,ink,g*on); vec2 b=(vec2(ax-.0,q.y)-vec2(.27,.12))/vec2(.045,.055); c=mix(c,vec3(1.),(1.-ks(1.,length(b)))*on); duz=max(duz,g*on);
        vec2 y=(vec2(ax,q.y)-vec2(.47,-.13))/vec2(.11,.07); c=mix(c,R(255,140,160),(1.-smoothstep(.5,1.,length(y)))*on*.8);
        float a=abs(q.y+.17-(ax*ax)*2.4)-.026; a=max(a,ax-.14); c=mix(c,ink,(1.-ks(0.,a))*on); } }`;
  function coklu(geo, mat, n, kalin, renkli) { const a = new THREE.InstancedMesh(geo, mat, n); a.frustumCulled = false; a.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (renkli) { a.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); a.instanceColor.setUsage(THREE.DynamicDrawUsage); } a.count = 0; G.grup.add(a); if (kalin) { if (!geo.attributes.dn) MV.yumusakN(geo); MV.konturEkle(a, kalin); } return a; }
  function nesneKur() {
    const B1 = [[0, 0, 0, .72], [-.62, -.12, .05, .46], [.62, -.10, .05, .48], [-.30, .38, 0, .46], [.32, .42, -.02, .42], [0, -.32, .1, .52], [.0, .05, .42, .46], [0, .1, -.4, .5]];
    const B2 = [[0, 0, 0, .7], [-.7, -.05, 0, .5], [.75, -.08, 0, .46], [-.25, .36, .1, .5], [.4, .30, -.1, .46], [0, 0, .6, .5], [.1, -.1, -.7, .52], [-.5, .1, .5, .4], [.5, .05, -.55, .42]];
    G.geoB = bulutGeo(B1, 7); G.geoS = bulutGeo(B2, 5);
    const bm = MV.boya({ isl: .15, yum: .10, u: { uYuz: { value: 1 } }, desen: YUZD }); G.bulut = coklu(G.geoB, bm, NB, 5, true); G.dikkat = MV.konturEkle(G.bulut, 12, { renk: '#ff7a3a', geri: .10 }).material;
    G.ak = coklu(G.geoB, bm, 24, 5, true); MV.konturEkle(G.ak, 11, { renk: '#ffd23a', geri: .10 });
    G.sus = coklu(G.geoS, MV.boya({ isl: 0, yum: .28, desen: `c=mix(c*vec3(.72,.55,.80),c,smoothstep(-.5,.5,p.y)); float uz=smoothstep(20.,85.,-vG.z); c=mix(c,vec3(1.,.86,.62),uz*.6); duz=uz*.7;` }), NS, 0, true); G.sus.renderOrder = -4;
    G.yildiz = coklu(yildizGeo(), MV.boya({ isl: .9, desen: `c=mix(R(255,150,20),R(255,226,70),smoothstep(-.7,.6,p.y+.2*p.z)); float e=length(p.xy); c=mix(c,R(255,246,170),(1.-ks(.34,e))*.55);` }), NY, 5);
    /* yumuşak parça havuzu: ak köpük, ışıma */
    const g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv); G.pK = new Float32Array(NT * 4); G.pR = new Float32Array(NT * 4); g.setAttribute('iK', new THREE.InstancedBufferAttribute(G.pK, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(G.pR, 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = NT;
    /* iR.w: >0 köpük (saydamlık), <0 ışıma */
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: `attribute vec4 iK,iR; varying vec2 u; varying vec4 r; void main(){ u=uv*2.-1.; r=iR; vec4 q=modelViewMatrix*vec4(iK.xyz,1.); q.xy+=position.xy*iK.w; gl_Position=projectionMatrix*q; }`, fragmentShader: `varying vec2 u; varying vec4 r; void main(){ float d=length(u); if(r.w>=0.){ float a=smoothstep(1.,.80,d)*r.w; vec3 c=mix(r.rgb,r.rgb*vec3(.80,.68,.92),smoothstep(-.1,.75,length(u-vec2(-.3,.35))-.45)); gl_FragColor=vec4(c,1.); 
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*a,a); } else { float a=pow(max(0.,1.-d),2.2)*-r.w; gl_FragColor=vec4(r.rgb,1.);
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*a,a*.25); } }` });
    const a = new THREE.Mesh(g, m); a.frustumCulled = false; a.renderOrder = 8; G.grup.add(a); G.parca = a; G.p = []; for (let i = 0; i < NT; i++) G.p.push({ t: 1, s: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, b: 0, b2: 0, r: 1, g: 1, l: 1, w: 0 }); G.pi = 0;
    /* hız çizgileri */
    const lg = new THREE.InstancedBufferGeometry(); lg.index = pl.index; lg.setAttribute('position', pl.attributes.position); lg.setAttribute('uv', pl.attributes.uv); const L = new Float32Array(46 * 4); for (let i = 0; i < 46; i++) { L[i * 4] = i * 2.399; L[i * 4 + 1] = 3.9 + (i * 7 % 10) * .12; L[i * 4 + 2] = i * 37 % 80; L[i * 4 + 3] = .7 + (i * 13 % 10) * .08; } lg.setAttribute('iL', new THREE.InstancedBufferAttribute(L, 4)); lg.instanceCount = 46;
    const lu = { uS: { value: 0 }, uA: { value: .3 }, uB: { value: 3 }, uR: { value: C('#fff3d6') } };
    const lm = new THREE.ShaderMaterial({ uniforms: lu, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 iL; uniform float uS,uB; varying vec2 u; varying float f; void main(){ u=uv; float z=2.-mod(iL.z-uS*iL.w,80.); float a=iL.x; vec3 e=vec3(sin(a),-cos(a),0.),t=vec3(cos(a),sin(a),0.); vec3 p=e*iL.y*1.12+t*position.x*.045+vec3(0.,0.,z+position.y*uB); f=smoothstep(-78.,-45.,z)*smoothstep(0.,-9.,z); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: `uniform float uA; uniform vec3 uR; varying vec2 u; varying float f; void main(){ float a=sin(u.y*3.1416)*(1.-abs(u.x*2.-1.)); gl_FragColor=vec4(uR,a*f*uA); }` });
    const lz = new THREE.Mesh(lg, lm); lz.frustumCulled = false; lz.renderOrder = 5; G.grup.add(lz); G.cizgi = lu;
    /* kapılar: şimşek halkası + altın yol */
    G.yolG = yolGeo(); G.kapi = []; G.yol = [];
    const hg = new THREE.RingGeometry(2.7, 5.1, 96, 1);
    for (let i = 0; i < NK; i++) {
      const u = { uT: { value: 0 }, uG: { value: 1 }, uM: { value: 0 }, uA: { value: 1 }, uI: { value: i * 3.3 }, uD: { value: 9 } };
      const k = new THREE.Mesh(hg, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; uniform float uT,uG,uM,uA,uI,uD; ${GUR}
        float yol(float a,float f){ return (gn(vec2(a/6.2831853+.5,f),14.)-.5)*1.1+(gn(vec2(a/6.2831853+.5,f+.4),46.)-.5)*.42; }
        void main(){ float r=length(q),a=atan(q.x,-q.y); float d=abs(mod(a-uM+3.14159265,6.2831853)-3.14159265)-uG; float f=floor(uT*7.)*.137+uI, k=fract(uT*7.); float y=3.75+mix(yol(a,f),yol(a,f+.137),smoothstep(.6,1.,k)); float e=abs(r-y); float s=smoothstep(.02,.22,d); if(uD<8.) s*=smoothstep(.46,.60,abs(mod(a-uD+3.14159265,6.2831853)-3.14159265));
          float c=smoothstep(.10,.035,e), i=exp(-e*3.6)*.75; vec3 v=mix(vec3(.42,.50,1.),vec3(1.,1.,.96),c); float al=max(c,i)*s*uA; gl_FragColor=vec4(v,al);
          #include <colorspace_fragment>
        }` })); k.visible = false; k.renderOrder = 4; G.grup.add(k); G.kapi.push({ a: k, u });
    }
    for (let i = 0; i < 6; i++) {
      const u = { uT: { value: 0 }, uR: { value: C('#ffd23a') }, uA: { value: .6 }, uN: { value: 4 } };
      const y = new THREE.Mesh(G.yolG, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 u; varying float z; void main(){ u=uv; vec4 q=modelViewMatrix*vec4(position,1.); z=-q.z; gl_Position=projectionMatrix*q; }', fragmentShader: `varying vec2 u; varying float z; uniform float uT,uA,uN; uniform vec3 uR; void main(){ float x=abs(u.x*2.-1.); float o=fract(u.y*uN+x*.42-uT*1.6); float ok=smoothstep(.0,.06,o)*smoothstep(.42,.34,o); float ke=smoothstep(1.,.93,x), kc=smoothstep(.84,.90,x)*ke; float a=ke*.30+ok*smoothstep(.80,.74,x)*.75+kc*.7; a*=smoothstep(0.,.08,u.y)*smoothstep(1.,.75,u.y)*smoothstep(74.,50.,z)*smoothstep(8.,13.,z); gl_FragColor=vec4(mix(uR,vec3(1.),ok*.55+kc*.4),a*uA);
        #include <colorspace_fragment>
        }` })); y.visible = false; y.renderOrder = 3; y.frustumCulled = false; G.grup.add(y); G.yol.push({ a: y, u, sahip: null });
    }
    const rm = MV.boya({ isl: .5, yum: .06, cift: true, desen: `float x=abs(vU.x*2.-1.); c=mix(R(255,120,160),R(255,190,120),vU.y); float o=fract(vU.y*2.6+x*.5); c=mix(c,R(255,250,235),ks(.5,o)*step(x,.80)); c=mix(c,R(255,214,60),ks(.80,x));` });
    /* ses dalgası halkaları */
    G.dalga = []; for (let i = 0; i < 4; i++) { const u = { uA: { value: 0 }, uR: { value: C(['#fff6c8', '#7be8ff', '#ff9fe0', '#ffd23a'][i]) } }; const m = new THREE.Mesh(pl, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float uA; uniform vec3 uR; void main(){ float d=length(u), w=fwidth(d); float dis=smoothstep(1.,1.-w,d)*smoothstep(.70,.70+w,d), ic=smoothstep(.96,.96-w,d)*smoothstep(.75,.75+w,d); vec3 c=mix(vec3(.028,.008,.055),mix(uR,vec3(1.),smoothstep(.80,.92,d)*.6),ic); float s=exp(-abs(d-.85)*9.)*.25*step(d,1.); gl_FragColor=vec4(mix(uR,c,dis),max(dis,s)*uA);
      #include <colorspace_fragment>
      }` })); m.visible = false; m.renderOrder = 9; G.grup.add(m); G.dalga.push({ a: m, u }); }
    G.halka = []; for (let i = 0; i < 9; i++) { const m = G.dalga[0].a.material.clone(); m.uniforms.uR.value.set('#ffc414'); m.depthTest = true; const h = new THREE.Mesh(pl, m); h.visible = false; h.renderOrder = 5; G.grup.add(h); G.halka.push(h); }
    G.rampa = []; const rg = rampaGeo(); for (let i = 0; i < NR; i++) { const o = MV.parca(rg, rm, 5); o.visible = false; G.grup.add(o); G.rampa.push({ a: o, sahip: null }); }
    /* tahta */
    G.tahta = MV.parca(tahtaGeo(), MV.boya({ isl: .8, desen: `c=R(255,138,30); float x=abs(p.x); c=mix(c,R(255,248,235),(1.-ks(.10,x))); c=mix(c,R(58,160,255),(1.-ks(.045,x))); c=mix(c,R(255,210,58),ks(.72,-p.z)); c=mix(c,R(226,91,176),ks(.80,p.z)); if(p.y<-.02+.30*pow(max(0.,-p.z/1.22),3.)) c=mix(R(122,63,192),R(255,138,30),ks(.27,x));` }), 5);
    /* kuyruk izi: tahtanın ardında köpük şeridi (kameraya doğru) */
    const IN = 26, ig = new THREE.BufferGeometry(), ii = [], iu = []; G.izP = new Float32Array((IN + 1) * 2 * 3); for (let i = 0; i <= IN; i++) { iu.push(0, i / IN, 1, i / IN); if (i < IN) ii.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } ig.setAttribute('position', new THREE.BufferAttribute(G.izP, 3).setUsage(THREE.DynamicDrawUsage)); ig.setAttribute('uv', new THREE.Float32BufferAttribute(iu, 2)); ig.setIndex(ii);
    G.izU = { uS: { value: 0 }, uA: { value: 1 }, uR: { value: C('#fff6e0') } }; G.izN = IN; G.izA = new Float32Array(IN + 1);
    G.iz = new THREE.Mesh(ig, new THREE.ShaderMaterial({ uniforms: G.izU, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float uS,uA; uniform vec3 uR; ${GUR} void main(){ float x=abs(u.x*2.-1.); float n=gn(vec2(u.x*.5,fract((u.y*8.+uS*.0)*.12)),18.); float k=smoothstep(.45,.85,x+n*.16-.05)*smoothstep(1.,.86,x+n*.1); float a=(k*.75+.22*(1.-x))*smoothstep(.55,.0,u.y)*smoothstep(.0,.07,u.y); gl_FragColor=vec4(uR,a*uA);
      #include <colorspace_fragment>
      }` })); G.iz.frustumCulled = false; G.iz.renderOrder = 2; G.grup.add(G.iz);
  }

  /* ---------- parçalar ---------- */
  function parca(x, y, z, vx, vy, vz, b, b2, sure, renk, w) { const p = G.p[G.pi = (G.pi + 1) % NT]; p.t = 0; p.s = sure; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.b = b; p.b2 = b2; c0.set(renk); p.r = c0.r; p.g = c0.g; p.l = c0.b; p.w = w; }
  const rr = (a, b) => a + (b - a) * Math.random();
  function pof(x, y, z, renk, n, hiz, boy) { for (let i = 0; i < n; i++) { const a = i / n * T2 + Math.random(), h = hiz * rr(.5, 1); parca(x, y, z, cos(a) * h, sin(a) * h, rr(2, 7), boy * rr(.6, 1), boy * 1.4, rr(.3, .55), renk, .85); } }
  function isilti(x, y, z, renk, boy, sure) { parca(x, y, z, 0, 0, 3, boy * .5, boy, sure || .3, renk, -.9); }
  function parcaGuncelle(dt) {
    const K = G.pK, R = G.pR; for (let i = 0; i < NT; i++) { const p = G.p[i], j = i * 4; if (p.t >= p.s) { K[j + 3] = 0; continue; } p.t += dt; const k = min(1, p.t / p.s), e = 1 - (1 - k) * (1 - k), so = Math.exp(-3.2 * dt); p.vx *= so; p.vy *= so; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; K[j] = p.x; K[j + 1] = p.y; K[j + 2] = p.z; K[j + 3] = kar(p.b, p.b2, e) * (p.w > 0 ? 1 - yum(.55, 1, k) * .8 : 1); R[j] = p.r; R[j + 1] = p.g; R[j + 2] = p.l; R[j + 3] = p.w * (1 - yum(p.w > 0 ? .5 : .1, 1, k)); }
    const g = G.parca.geometry; g.attributes.iK.needsUpdate = g.attributes.iR.needsUpdate = true;
  }

  /* ---------- yol üretici ---------- */
  const N = []; for (let i = 0; i < 260; i++) N.push({ tur: '', d: 0, th: 0, r: 0, on: false, b: 1, hal: 0, t: 0, don: 0, gen: 0, dizi: 0, i: 0, no: 0, son: false, ortak: null, sek: 0 });
  function yeni(tur, d, th, r) { for (const n of N) if (!n.on) { n.on = true; n.tur = tur; n.d = d; n.th = kat(th); n.r = r; n.b = 1; n.hal = 0; n.t = 0; n.don = 0; n.gen = 0; n.dizi = 0; n.i = 0; n.son = false; n.ortak = null; n.ders = null; n.dersOldu = n.ilkDers = false; n.delik = null; n.delikT = 0; n.sek = MV.rnd() * 9; return n; } return null; }
  let diziNo = 0;
  function yildizlar(d, th, n, adim, dth, dal) { diziNo++; let a = th; for (let i = 0; i < n; i++) { const o = yeni('yildiz', d + i * adim, dal ? th + sin(i / (n - 1) * PI * 2) * dal : a, RY); if (o) { o.dizi = diziNo; o.i = i; o.son = i === n - 1; } a += dth; } return dal ? th : a - dth; }
  function kapi(d, th, gen, don) { const k = yeni('kapi', d, th, 0); if (!k) return; k.gen = gen / 2; k.don = don || 0; const y = yeni('yol', d - 17, th, 0); if (y) { y.gen = gen * .62; y.hal = 0; y.b = 19; y.ortak = k; } }
  /* DERSLER: ilk 2 oyunda 'parmağını sürükle' → 'boşluktan geç' → 'uykulu buluttan kaç'. Dünya durur, el doğru hareketi yapar ve doğrusu yapılana dek SABIRLA bekler
     (yalnız çocuk 6 sn dokunup bulamazsa sürer; hiç dokunmayana süresiz bekler). İlk oyunda iki ders, üçüncüsü ikinci oyunda. Bedelsizdir, süreye sayılmaz */
  const DERS = [['hedef', 0], ['kapi', 8], ['kara', 21]], SOZ = { hedef: 'jupiter_yap', kara: 'jupiter_kara', don: 'jupiter_don' };
  function dersKoy(E, ad) {
    const v = E.v, d = E.d + v * .5; const n = yeni(ad === 'kara' ? 'kara' : ad === 'hedef' ? 'hedef' : 'kapi', d, E.th, ad === 'kara' ? 3.6 : 0);
    if (n) { if (ad === 'kapi') n.gen = .95; n.ders = ad; n.ilkDers = true; } E.d = d + v * .9; E.sira++;
  }
  const fark = (E, n) => sar(E.th - n.th);
  function dersBasla(n) {
    const E = O_, y = E.y; E.ders = n; E.dT = 0; E.dDok = 0; E.dEl = -9; E.elEski = y.elSon; E.bil[n.ders] = true; E.poz = 0; n.yon = E.th > 0 ? -1 : 1; cal('tik'); if (window.ANLATICI) { if (n.ders === 'kapi' && ANLATICI.dikkat && ANLATICI.dikkat('jupiter')) return; if (n.ders === 'hedef' && y.ilk) return; ANLATICI.soyle(SOZ[n.ders] || 'jupiter_dikkat', { oncelik: 2, hemen: true }); }
  }
  function dersEl(n) { // el: Feza'nın olduğu yerden gidilecek yere duvar boyunca kayar
    const E = O_, y = E.y, L = [], h = (n.ders === 'kara' ? n.th + n.yon * 1.05 : n.th) - E.th; if (abs(h) < .15) return; for (let i = 0; i <= 8; i++) L.push(aciNokta(E.th + h * i / 8)); y.el(L, { tur: 'surukle', sure: 1.7 });
  }
  const dersBekler = n => n.on && n.ders && !n.dersOldu;
  function dersYuru(dt) {
    const E = O_, y = E.y; if (y.evre === 'goster') return;
    if (!E.ders) { for (const n of N) if (n.on && n.ders && !n.dersOldu) { const ds = n.d - E.s; if (n.ilkDers && (ds > 22 || n.tur === 'hedef')) n.th = kat(E.th + (E.th > 0 ? -1 : 1) * (n.ders === 'kapi' ? 1.6 : n.ders === 'hedef' ? 1.5 : 0)); if (ds < 19 && ds > 6 && !E.hava && E.carp <= 0 && !E.son) { n.dersOldu = true; dersBasla(n); break; } } return; }
    const n = E.ders; E.dT += dt; E.dersT += dt; if (E.basili) E.dDok += dt; if ((!E.basili || E.dDok > 3) && (E.dT - E.dEl > 3.4 || E.dElYok && E.dT - E.dEl > 1.6)) { E.dEl = E.dT; E.dElYok = false; dersEl(n); }
    const tamam = n.ders === 'kara' ? abs(fark(E, n)) > .66 : abs(fark(E, n)) < (n.ders === 'hedef' ? .42 : n.gen * .7);
    if (tamam && E.dT > .5 || (n.ilkDers ? E.dDok > 6 : E.dT > 2.5) || !n.on) { E.ders = null; E.dersBit = E.t; y.elBitir(); if (E.elEski) y.elSon = E.elEski; if (n.ders === 'hedef') n.on = false;
      if (tamam) { cal('basari'); cal('kutla', { guc: .6 }); const f = fezaXY(P); isilti(f.x, f.y, FZ - 1.3, '#fff2a0', 9, .6); for (let i = 0; i < 14; i++) { const a = i / 14 * T2; parca(f.x, f.y, FZ + .5, cos(a) * 9, sin(a) * 9, 3, .6, .1, .7, i % 2 ? '#ffd23a' : '#ff9fe0', -1); } if (y.k.feza) y.k.feza.duygu('mutlu'); E.poz = 1.2; const a = n.ders === 'kara' ? E.th : n.th; for (let i = 0; i < 9; i++) { const q = yeni('yildiz', n.d + 3 + i * 1.7, a, RY); if (q) q.b = .01; } } }
  }
  /* aynı hatayı üst üste iki kez yapana el + söz bir daha gelir (oyun başına en çok 2) */
  function hata2(tur) { const E = O_; E.ust = E.sonHata === tur ? (E.ust || 0) + 1 : 1; E.sonHata = tur; if (E.ust < 2 || E.hatir >= 2 || E.t < 12) return; for (const n of N) if (n.on && !n.ders && n.tur === tur && !n.hal && n.d - E.s > 24) { E.hatir++; E.ust = 0; n.ders = tur === 'kapi' ? (n.don ? 'don' : 'kapi') : 'kara'; return; } }
  function uret(E) {
    if (E.og.length && E.t >= E.og[0][1]) return dersKoy(E, E.og.shift()[0]); // bir parça yol ekler; E.d ilerler. E.sira: parça sayacı
    const R = E.y.rnd, k = E.y.kademe | 0, ya = E.y.yardim || 0, p = kis(E.t / 60, 0, 1), v = E.v, yon = R() < .5 ? -1 : 1; let a = E.th, d = E.d; const son = E.onceki; let sec;
    if (E.sira < ILK.length) sec = ILK[E.sira]; else { const L = ['sarmal', 'kapi', 'puf', 'dalga', 'rampa', 'kapi2', 'ruzgar', 'kara']; if (k >= 2) L.push('catal', 'catal'); if (k >= 1) L.push('kara', 'kapi2'); do sec = L[Math.floor(R() * L.length)]; while (sec === son || sec === E.onceki2 || (sec === 'ruzgar' && E.t - E.sonRuzgar < 14) || (sec === 'rampa' && E.t - E.sonRampa < 10)); }
    if (!E.bil.kapi && /^kapi/.test(sec)) sec = 'sarmal'; if (!E.bil.kara && sec === 'kara') sec = 'dalga';
    E.onceki2 = E.onceki; E.onceki = sec; E.sira++;
    const us = E.us || 0, gen = E.t < 16 ? 2.2 : (k ? kar(1.62, 1.12, p) : kar(1.95, 1.5, p)) - k * .10 - us * .18 + ya * .25, don = !k ? 0 : (.34 + .22 * k + .15 * p) * (R() < .5 ? -1 : 1), ara = v * .15;
    if (sec === 'duz') { yildizlar(d, a, 6, ara * 1.2, 0); d += ara * 9; }
    else if (sec === 'sarmal') { const n = 7 + (R() * 4 | 0) + k, dt = yon * kar(.22, .36, min(1, p + k * .25)); const a0 = a; a = yildizlar(d, a, n, ara, dt); if (E.t > 12 || k) for (let i = 3; i < n; i += 4) yeni(E.bil.kara ? 'kara' : 'ak', d + i * ara, a0 + dt * i + (R() < .5 ? -1 : 1) * (E.t < 25 ? .78 : .62), 3.95); d += ara * n + v * .35; }
    else if (sec === 'dalga') { yildizlar(d, a, 11, ara, 0, 1.0 + .25 * k); if (E.t > 12 || k) { yeni(E.bil.kara ? 'kara' : 'ak', d + ara * 2.5, a - .15, 3.95); yeni(E.bil.kara ? 'kara' : 'ak', d + ara * 7.5, a + .15, 3.95); } d += ara * 11 + v * .4; }
    else if (sec === 'puf') { const n = 4; for (let i = 0; i < n; i++) { a += yon * (i % 2 ? -.75 : .95); yeni('ak', d + i * v * .42, a, 4.0); if (i < n - 1) { const e = yeni('yildiz', d + (i + .5) * v * .42, a + yon * (i % 2 ? .45 : -.35), RY); if (e) e.dizi = ++diziNo; } } d += n * v * .42 + v * .3; }
    else if (sec === 'kapi') { a += yon * kar(.8, 1.7, p) * rrR(R, .7, 1.1); d += v * kar(.55, .35, p); kapi(d, a, gen, don); yildizlar(d - ara * 2, a, 5, ara, 0); d += ara * 4 + v * .5; }
    else if (sec === 'kapi2') { const n = 2 + (p > .5 ? 1 : 0); for (let i = 0; i < n; i++) { a += yon * (i % 2 ? -1 : 1) * kar(.7, 1.35, p); d += v * kar(1.05, .85, p) * (i ? 1 : .5); kapi(d, a, gen, i % 2 ? -don : don); yildizlar(d - ara, a, 3, ara, 0); } d += v * .6; }
    else if (sec === 'kara') { const n = 3 + k + (p > .5 ? 1 : 0); diziNo++; for (let i = 0; i < n; i++) { const e = a + yon * (i % 2 ? .62 : -.62); const o = yeni(E.bil.kara ? 'kara' : 'ak', d + i * v * .52, a + yon * (i % 2 ? -.42 : .42), 3.95); if (o) o.don = k >= 1 && i % 2 ? yon * .5 : 0; for (let j = -1; j <= 1; j++) { const s = yeni('yildiz', d + i * v * .52 + j * ara * .8, e, RY); if (s) { s.dizi = diziNo; s.i = i * 3 + j + 1; s.son = i === n - 1 && j === 1; } } } d += n * v * .52 + v * .3; }
    else if (sec === 'rampa') { a = kat(a + yon * .7); a = (a < 0 ? -1 : 1) * rrR(R, 1.3, 1.7); const y = yeni('yol', d, a, 0); if (y) { y.gen = .72; y.hal = 1; y.b = v * .7; } d += v * .7 + 2; yeni('rampa', d, a, 0); E.sonRampa = E.t; a = sar(a + PI); d += v * 1.5; }
    else if (sec === 'ruzgar') { a += yon * .8; const y = yeni('yol', d, a, 0); if (y) { y.gen = .85; y.hal = 2; y.b = v * .95; } d += v * 1.0; const q = v + 13; for (let i = 0; i < 3; i++) { const e = a + yon * (i * .5); yildizlar(d, e, 5, q * .085, yon * .11); yeni(i === 1 && p > .2 && E.bil.kara ? 'kara' : 'ak', d + q * .5, e + yon * .5, 4.0); d += q * .62; } a += yon * 1.5; E.sonRuzgar = E.t; d += v * .3; }
    else if (sec === 'catal') { const n = 11; yildizlar(d, a, n, ara, .2); yildizlar(d, a, n, ara, -.2); yeni(E.bil.kara ? 'kara' : 'ak', d + n * ara * .5, a + PI, 3.95); yeni('ak', d + n * ara + 2, a + n * .2, 4); a += yon * n * .2; d += n * ara + v * .5; }
    E.th = kat(a); E.d = d;
  }
  const rrR = (R, a, b) => a + (b - a) * R();
  const ILK = ['duz', 'sarmal', 'puf', 'kapi', 'rampa', 'dalga', 'kapi2', 'ruzgar', 'kara'];
  const ZAMANLI = [[0, 'krem'], [15, 'aksam'], [31, 'firtina'], [47, 'krem']], SON_T = 60, SON_SURE = 11;

  /* açık dış çizgi: önce çizilir, derinliğe yazmaz; yalnız siluetin dışında kalan görünür */
  function disCizgi(o, k) { const m = MV.konturEkle(o, k, { renk: '#fff6dc', geri: .1 }); m.renderOrder = -3; m.material.depthWrite = false; return m; }
  function bolge(ad, hemen) {
    const u = G.tunel.u, b = BOLGE[ad], E = O_; if (hemen) { ['A', 'B'].forEach(e => { ['k', 'o', 'a', 't', 'i'].forEach((k, i) => u[k + e].value.set(b[i])); u['y' + e].value = b[5]; }); u.uSin.value = 60; } else { ['k', 'o', 'a', 't', 'i'].forEach((k, i) => { u[k + 'A'].value.copy(u[k + 'B'].value); u[k + 'B'].value.set(b[i]); }); u.yA.value = u.yB.value; u.yB.value = b[5]; u.uSin.value = -118; }
    E.bolge = b; E.bolgeAd = ad;
  }

  /* ---------- oyun ---------- */
  function hazirla(y) {
    const E = O_; Object.assign(E, { y, t: 0, s: 0, v: 14, th: 0, thv: 0, ht: 0, basili: false, px: 0, py: 0, bekleHareket: false, bx: 0, by: 0, hava: 0, havaS: 1, hth: 0, carp: 0, ruzgar: 0, son: 0, sonT: 0, toplam: 0, vurus: 0, kapiN: 0, nota: 0, notaT: 0, sira: 0, d: 26, sonRuzgar: -9, sonRampa: -9, onceki: '', onceki2: '', bz: 0, sim: 0, simB: 3, kalp: 0, egim: 0, kac: 0, fov: 1, guc: 0, superT: 0, sup: 0, bitti: false, poz: 0, bakT: 2, bakis: 0, goster: 0, bilgiN: 0, sayi: { yildiz: 0, ak: 0, carp: 0, kapi: 0, rampa: 0, ruzgar: 0 } });
    E.th = 0; for (const n of N) n.on = false; for (const p of G.p) p.t = p.s; for (const k of G.kapi) { k.a.visible = false; k.sahip = null; } for (const k of G.yol) { k.a.visible = false; k.sahip = null; } for (const k of G.rampa) { k.a.visible = false; k.sahip = null; }
    bolge('krem', true); G.leke.a.visible = false; G.leke.u.uA.value = 0; G.isik.a.scale.setScalar(19); G.isik.u.k.value = 1; G.tunel.u.uGen.value = 0; G.tunel.u.uFl.value = 0; G.leke.a.position.z = -64; G.tunel.u.uBur.value = 0; G.izA.fill(0);
    for (let i = 0; i < NS; i++) susKoy(i, -4 + (i / NS) * 104);
    const E2 = { y, t: 0, v: 18, th: 0 }; E.E = E; E.uth = 0; void E2;
    const f = y.k.feza, p = y.k.piril; if (f) { f.grup.visible = true; f.anim('sorf'); f.duygu('mutlu'); if (f.kask) f.kask(true); } if (p) { p.grup.visible = true; p.anim('suz'); p.duygu('mutlu'); }
    E.pth = 0; E.pr = 1.9; E.pz = -17; E.fr = RB;
  }
  const SU = []; for (let i = 0; i < NS; i++) SU.push({ d: 0, th: 0, r: 0, b: 1, q: 0, renk: new THREE.Color() });
  function susKoy(i, d) { const s = SU[i], b = O_.bolge; s.d = O_.s + d; s.th = Math.random() * T2; s.r = rr(5.35, 6.1); s.b = rr(.7, 1.45); s.q = Math.random() * T2; s.renk.set(b[Math.random() < .55 ? 6 : 7]); }
  const zOf = d => FZ - (d - O_.s);
  function cal(a, o) { const y = O_.y; if (y.cal) y.cal(a, o); }
  /* gövde: merkezi tünelde döner, kendisi en çok ±.62 rad yatar; tepede de dik durur (hiç baş aşağı kalmaz) */
  const GOV = 1.37; const yat = th => .62 * sin(th);
  function fezaXY(v) { const E = O_, r = E.fr - GOV * (E.fr / RB), ty = -cos(E.th) * r; return v.set(sin(E.th) * r, ty > 0 ? ty * .84 : ty, FZ); }

  function topla(n) {
    const E = O_; n.on = false; if (E.t - E.notaT > .7) E.nota = 0; E.notaT = E.t; E.nota++; E.toplam++; E.sayi.yildiz++; const x = sin(n.th) * n.r, y = -cos(n.th) * n.r; E.y.say(1, E.superT <= 0 && E.sayi.yildiz % 5 === 0 ? new THREE.Vector3(x, y, FZ) : null); isilti(x, y, FZ + .4, '#ffd23a', 2.6, .28); for (let i = 0; i < 4; i++) { const a = rr(0, T2); parca(x, y, FZ + .3, cos(a) * 5, sin(a) * 5, 2, .30, .05, .4, '#fff2a0', -1); }
    if (n.dizi && n.dizi === E.dz) E.dzN++; else { E.dz = n.dizi; E.dzN = 1; }
    if (n.son && E.dzN >= 5 && E.dzN >= n.i) { E.dzN = 0; E.sayi.dizi = (E.sayi.dizi || 0) + 1; if (E.superT <= 0 && !E.son && ++E.guc >= 3) superBasla(); E.us = min(1, (E.us || 0) + .08); E.dol = 1; E.y.say(3, E.superT > 0 ? null : new THREE.Vector3(x, y, FZ)); cal('ding', { guc: .9 }); isilti(x, y, FZ - 1.3, '#fff0a0', 6, .5); E.v += 3; E.poz = 1.1; if (E.y.basari) E.y.basari(); }
  }
  /* üç diziyi eksiksiz toplayınca: altın "süper sörf". Önüne gelen her bulutu, kapıyı patlatır */
  function superBasla() { const E = O_; E.superT = 5.5; E.guc = 0; E.sayi.super = (E.sayi.super || 0) + 1; cal('kademe'); cal('firlat', { guc: .7 }); const f = fezaXY(P); isilti(f.x, f.y, FZ - 1.3, '#fff2a0', 11, .6); if (window.MUZIK && MUZIK.yogun) MUZIK.yogun(.8); const k = E.y.k.feza; if (k) k.duygu('mutlu'); E.poz = 1.4; }
  /* Ses dalgası: dolunca, önüne kara bulut gelince tahtadan KENDİLİĞİNDEN çıkar (dokunma kuralı yok); yolundaki bulutlar hapşırıp patlar, bulut kapısında delik açılır */
  function dalgaAt() { const E = O_; E.dol = 0; E.dalgaT = 0; E.dalgaTh = E.th; fezaXY(E.dv || (E.dv = new THREE.Vector3())); E.sayi.dalga = (E.sayi.dalga || 0) + 1; cal('halka', { nota: E.sayi.dalga % 5, guc: .9 }); cal('fuu', { guc: .5, hiz: 1.4 }); KAMERA.it(2); E.itT = .25; }
  function dalgaBak() { // yalnız oynayan çocuğa yardım eder; kapıyı ancak ilk kademede son anda açar
    const E = O_; if (E.dol < 1 || E.son || E.hava || E.ders || E.superT > 0 || E.og.length || !(E.basili || E.t - E.parT < 2)) return;
    for (const n of N) { if (!n.on || n.hal || n.ders) continue; const ds = n.d - E.s, f = abs(sar(n.th - E.th)); if (n.tur === 'kara' && ds > 5 && ds < 19 && f < .5 || n.tur === 'kapi' && !y0(E) && n.delik === null && ds > 4 && ds < 9 && f > n.gen) return dalgaAt(); }
  }
  const y0 = E => E.y.kademe | 0;
  function dalga(dt) {
    const E = O_; if (E.dol < 1) E.dol = min(1, E.dol + dt / (6 + y0(E) * 1.5)); dalgaBak(); if (E.itT > 0) E.itT -= dt; if (E.dalgaT === undefined || E.dalgaT > .75) { for (const h of G.dalga) h.a.visible = false; return; } const once = E.dalgaT * 62, son = (E.dalgaT += dt) * 62, dv = E.dv;
    for (let i = 0; i < 4; i++) { const h = G.dalga[i], t = E.dalgaT - i * .055, k = t / .62; h.a.visible = k > 0 && k < 1; if (!h.a.visible) continue; h.a.position.set(dv.x, dv.y - .3 * (1 - k), FZ - 1 - k * 36); h.a.scale.setScalar(kar(2.6, 12, k)); h.u.uA.value = (1 - k * k) * .95; }
    for (const n of N) { if (!n.on) continue; const ds = n.d - E.s; if (ds < Math.min(once, 3) - 3 || ds > min(son, 38) || ds < 0) continue; if (n.tur === 'ak' || n.tur === 'kara') { if (abs(sar(n.th - E.dalgaTh)) < .6) hapsir(n, ds); } else if (n.tur === 'kapi' && !n.hal && n.delik === null) { n.delik = E.dalgaTh; n.delikT = 0; cal('patla', { guc: .6, hiz: 1.2 }); E.sayi.delik = (E.sayi.delik || 0) + 1; for (let i = -1; i < 2; i++) pof(sin(n.delik + i * .4) * 4.1, -cos(n.delik + i * .4) * 4.1, zOf(n.d) + 1, '#c9b8ff', 5, 8, 1.2); } }
  }
  function hapsir(n, ds) { const E = O_, x = sin(n.th) * n.r, y = -cos(n.th) * n.r, z = zOf(n.d); n.on = false; cal('boing', { guc: .6, hiz: rr(1.1, 1.5) }); cal('patla', { guc: .5, hiz: 1.4 }); pof(x, y, z + .5, n.tur === 'ak' ? '#fffaf0' : '#c9b8ff', 9, 9, 1.1); isilti(x, y, z, '#fff2b0', 6, .35); E.sayi.hapsu = (E.sayi.hapsu || 0) + 1; if (E.y.basari) E.y.basari(); for (let i = 0; i < 3; i++) { const s = yeni('yildiz', n.d + (i - 1) * 1.4, n.th + (i - 1) * .13, RY); if (s) s.b = .01; } }
  function patlat(n, kara) {
    const E = O_; n.on = false; const x = sin(n.th) * n.r, y = -cos(n.th) * n.r; cal('boing', { guc: .5, hiz: 1.3 }); cal('patla', { guc: .7, hiz: 1.2 }); pof(x, y, FZ, kara ? '#b9a6ff' : '#fffaf0', 11, 13, .7); isilti(x, y, FZ, '#fff6d8', 5, .3); E.sayi.ak++; KAMERA.it(3);
    for (let i = 0; i < 3; i++) { const s = yeni('yildiz', E.s + E.v * (.30 + i * .11), n.th + (i - 1) * .10, RY); if (s) { s.b = .01; } }
  }
  function carpti(n) {
    const E = O_; if (E.carp > 0) return; E.carp = .95; E.guc = 0; E.kapiN = 0; E.dzN = 0; E.us = max(0, (E.us || 0) - .25); if (E.t > 12) { const sac = min(E.y.sayac, 4 + Math.floor(E.y.sayac * .05) + E.y.kademe); if (sac > 0) { E.y.say(-sac); E.sayi.sacilan = (E.sayi.sacilan || 0) + sac; for (let i = 0; i < min(6, sac); i++) { const s = yeni('yildiz', E.s + 13 + i * 3, E.th + (i % 2 ? 1 : -1) * (.35 + i * .13), RY); if (s) s.b = .01; } } } E.sayi.carp++; if (n) E.sayi['c_' + n.tur] = (E.sayi['c_' + n.tur] || 0) + 1; E.ruzgar = 0; E.nota = 0; cal('simsek', { guc: .35 }); const f = fezaXY(P); pof(f.x, f.y, FZ + .6, '#8f7fe0', 10, 7, 1.0); isilti(f.x, f.y, FZ + .6, '#cfd8ff', 6, .35); KAMERA.it(4); const k = E.y.k.feza; if (k) { k.anim('carp', { uzay: true }); k.duygu('saskin'); } if (E.y.tokezle) E.y.tokezle();
    if (n) { const kp = n.tur === 'kapi', nx = sin(kp ? E.th : n.th) * (kp ? 4.2 : n.r), ny = -cos(kp ? E.th : n.th) * (kp ? 4.2 : n.r); isilti(nx, ny, FZ + .8, '#ff7a3a', 6, .55); isilti((nx + f.x) / 2, (ny + f.y) / 2, FZ + 1, '#fff0c0', 3.5, .4); for (let i = 0; i < 9; i++) { const a = i / 9 * T2; parca(nx, ny, FZ + 1, cos(a) * 6, sin(a) * 6, 3, .8, .25, .7, '#ffd23a', -1); } if (kp && n.gen > .1) isilti(sin(n.th) * RY, -cos(n.th) * RY, FZ + .5, '#ffc414', 6, .7); hata2(n.tur); }
  }
  function zipla(n) {
    const E = O_; E.hava = 1e-4; E.havaS = 1.25; E.hth = E.th = kar(E.th, E.th + sar(n.th - E.th), .8); E.sayi.rampa++; cal('hop'); cal('fuu', { guc: .8 }); const k = E.y.k.feza; if (k) { k.anim('takla', { sonra: 'havada', cabuk: .8 }); k.duygu('mutlu'); } E.poz = 1.7; const f = fezaXY(P); pof(f.x, f.y - 1.2, FZ, '#ffd0e0', 8, 6, .7);
    diziNo++; for (let i = 0; i < 9; i++) { const q = .13 + i * .093, r = (RB - GOV) * (1 - 2 * yum(0, 1, q)), s = yeni('yildiz', E.s + E.vHava() * E.havaS * q, r >= 0 ? n.th : sar(n.th + PI), abs(r)); if (s) { s.b = .01; s.dizi = diziNo; s.i = i; s.son = i === 8; s.t = 1; } }
  }
  O_.vHava = function () { return max(15, O_.v * .72); };

  function kapiGec(n) {
    const E = O_, f = abs(sar(E.th - n.th)), ic = f < n.gen + .06 || n.delik !== null && abs(sar(E.th - n.delik)) < .52; n.hal = 1; n.t = 0; const x = 0;
    if (E.hava > 0 && E.hava < .92 || ic || E.ruzgar > 0 || n.ders) { if (ic) E.ust = 0; E.sayi.kapi++; E.kapiN++; cal('ding', { hiz: 1 + min(6, E.kapiN) * .07 }); cal('fuu', { guc: .5 }); E.v += 1.6; if (E.y.basari) E.y.basari(); n.hal = 2; if (E.superT <= 0 && f < n.gen + .06) { E.us = min(1, (E.us || 0) + .08); const od = min(5, 1 + E.kapiN); E.y.say(od, new THREE.Vector3(sin(E.th) * 3, -cos(E.th) * 3, FZ)); } for (let i = 0; i < 12; i++) { const a = n.th + n.gen + (T2 - n.gen * 2) * (i + .5) / 12; parca(sin(a) * 4, -cos(a) * 4, FZ + 1, sin(a) * 6, -cos(a) * 6, 8, .45, 1.0, .45, i % 2 ? '#ffe9a8' : '#c9b8ff', .75); } }
    else { E.kapiN = 0; carpti(n); } void x;
  }
  /* parmak → açı. Parmak duvardaysa ya da dışındaysa tam oraya; tünelin içindeyse tavandaki bir noktadan parmağa çizilen ışının duvara vardığı yere.
     Böylece ortada bile sağa sürükle = sağa, yukarı sürükle = duvara tırman; hiçbir yerde ters ya da ani dönüş yok */
  const e0 = new THREE.Vector3();
  function cember() { let e = KAMERA.ekran(e0.set(0, 0, FZ)); const m = G.orta; m.x = e.x; m.y = e.y; e = KAMERA.ekran(e0.set(RB - GOV, 0, FZ)); m.r = max(40, e.x - m.x); return m; }
  function aciNokta(a) { const m = cember(); return [m.x + sin(a) * m.r * 1.04, m.y + cos(a) * m.r * 1.04]; }
  function parmakAci(x, y) {
    const m = cember(); let px = (x - m.x) / m.r, py = (y - m.y) / m.r; const PY = -.75;
    if (px * px + py * py < 1) { const dx = px, dy = py - PY, l = Math.hypot(dx, dy); if (l < .07) return null; const b = PY * dy / l, t = -b + Math.sqrt(b * b + 1 - PY * PY); px = dx / l * t; py = PY + dy / l * t; }
    let a = Math.atan2(px, py); if (abs(a) > AC) a = (abs(px) < .3 && O_.ht ? Math.sign(O_.ht) : Math.sign(px) || 1) * AC; return a;
  }
  function yonel(x, y, bas) { const E = O_; if (Math.hypot(x - E.px, y - E.py) > 3) E.parT = E.t; if (E.bekleHareket && !bas) { if (Math.hypot(x - E.bx, y - E.by) < 26) return; E.bekleHareket = false; } E.bekleHareket = false; const a = parmakAci(x, y); E.px = x; E.py = y; if (a !== null) E.ht = a; }

  function guncelle(y, dt) {
    const E = O_; if (E.bitti) { E.sonT += dt; } E.t += dt; const T = E.t;
    if (y.evre === 'goster') { E.ht = gosterAci(y.gosterT); E.v = 14; }
    if (E.goster > 0) E.goster = 0;
    /* 5 sn dokunulmazsa dünya sevimlice bekler: saat durur, el sıradaki yıldızlara doğru kayar; dokununca sürer */
    E.bosT += dt; const durT = y.evre !== 'goster' && !E.son && !E.hava && !E.ders && E.bosT > (E.basili ? 10 : 5); if (durT && !E.dur) E.durEl = 0; E.dur = durT;
    if (E.dur) { E.dersT += dt; if ((E.durEl -= dt) < 0) { E.durEl = 3.6; let h = null; for (const n of N) if (n.on && (n.tur === 'yildiz' || n.tur === 'kapi' && !n.hal) && n.d - E.s > 3 && abs(n.th - E.th) > .5 && (!h || n.d < h.d)) h = n; const hd = h ? h.th : E.th > 0 ? E.th - 1.4 : E.th + 1.4, L = []; for (let i = 0; i <= 8; i++) L.push(aciNokta(E.th + (hd - E.th) * i / 8)); y.el(L, { tur: 'surukle', sure: 1.7 }); } }
    if (E.dur || E.ders) TANIM.sure = 78 + (E.durT += dt);
    dersYuru(dt);

    /* hız */
    const TT = T - E.dersT, p = kis(TT / SON_T, 0, 1); let hv = (y.kademe ? kar(18.5, 31, p) + y.kademe * 2 : kar(16.5, 27, p)) - (y.yardim || 0) * 2 + (E.us || 0) * 4; if (E.superT > 0) { E.superT -= dt; E.ruzgar = max(E.ruzgar, .1); if (E.superT <= 0 && !E.son && window.MUZIK && MUZIK.yogun) MUZIK.yogun(0); } if (E.ruzgar > 0) { E.ruzgar -= dt; hv += E.superT > 0 ? 9 : 13; } if (E.son === 1) hv = 34 + y.kademe * 2; if (E.son === 2) hv = 4.5; if (E.carp > 0) { E.carp -= dt; hv *= .55; } if (E.hava > 0) hv = min(hv, E.vHava()); if (E.dur) hv = 0; if (E.ders) hv = E.ders.d - E.s > 7 ? 2.2 : 0;
    E.v = MV.yak(E.v, hv, E.ders ? 9 : E.dur ? 3 : E.carp > 0 ? 7 : E.son === 2 ? 1.7 : 2.2, dt); if (E.hava > 0) E.v = MV.yak(E.v, hv, 9, dt); E.s += E.v * dt;
    /* yol */
    if (!E.son && TT < SON_T) while (E.d - E.s < UZ) { const th = E.th; E.th = E.uth; const v = E.v; E.v = max(E.v, hv); uret(E); E.uth = E.th; E.th = th; E.v = v; }
    if (!E.son && TT >= SON_T && E.d - E.s < 34) buyukAn();
    if (E.son === 1) leke(dt); if (E.son === 2) goz(dt);
    /* bölgeler */
    if (!E.son) { let i = 0; while (i + 1 < ZAMANLI.length && TT >= ZAMANLI[i + 1][0]) i++; if (i !== E.bz) { E.bz = i; bolge(ZAMANLI[i][1]); } }
    const tu = G.tunel.u; if (tu.uSin.value < 60) { tu.uSin.value += max(E.v, 14) * dt * 1.6; if (tu.uSin.value >= 40) { ['k', 'o', 'a', 't', 'i'].forEach(k => tu[k + 'A'].value.copy(tu[k + 'B'].value)); tu.yA.value = tu.yB.value; tu.uSin.value = 60; } }
    /* Feza'nın açısı */
    if (E.hava > 0) {
      E.hava += dt / E.havaS; const q = yum(0, 1, min(1, E.hava)); E.th = E.hth; E.fr = RB * (1 - 2 * q); E.thv = 0;
      if (E.hava >= 1) { E.hava = 0; E.fr = RB; E.th = E.ht = sar(E.hth + PI); if (E.basili) { E.bekleHareket = true; E.bx = E.px; E.by = E.py; } cal('inis', { guc: .7 }); E.ilkR = true; const f = fezaXY(P); pof(f.x, f.y - 1.4, FZ, '#fff3dc', 10, 8, .8); KAMERA.it(2); const k = y.k.feza; if (k) k.anim('sorf'); G.izA.fill(E.th); E.poz = .9; }
    } else {
      const fark = E.ht - E.th, iv = kis(fark * 14, -8, 8) * (E.carp > .5 ? .35 : 1); E.thv = MV.yak(E.thv, iv, 24, dt); E.th = sar(E.th + E.thv * dt); E.fr = RB + sin(T * 7) * .03;
    }
    dalga(dt); carpismalar(y, dt); ciz(y, dt);
    /* anlatıcı: sakin anlarda */
    if (y.soyle && !E.son && E.carp <= 0 && !E.ders && T - E.dersBit > 1.5 && !(E.og.length && E.og[0][1] - T < 2.5) && !N.some(dersBekler)) { if (E.bilgiN === 0 && T > 17) { E.bilgiN = 1; y.soyle(y.kademe ? 'jupiter_4' : 'jupiter_2'); } else if (E.bilgiN === 1 && T > 38) { E.bilgiN = 2; y.soyle('jupiter_3'); } }
    if (y.ilerle) y.ilerle(min(1, TT / (SON_T + SON_SURE + 3)));
  }
  function buyukAn() {
    const E = O_; E.son = 1; E.sonT = 0; if (E.y.buyukAn) E.y.buyukAn(); bolge('kizil'); G.leke.a.visible = true; if (E.y.soyle) E.y.soyle('jupiter_1'); cal('simsek', { guc: .5 }); E.uth2 = E.uth;
    let a = E.uth, d = max(E.d, E.s + 30), yon = 1; const v = 34; for (let i = 0; i < 6; i++) { a = yildizlar(d, a, 7, v * .145, yon * .30); d += v * .145 * 8; yeni('ak', d, a + yon * .3, 4.0); d += v * .22; yon = -yon; }
    const y = yeni('yol', E.s + 26, E.uth, 0); if (y) { y.gen = .85; y.hal = 2; y.b = 24; } E.sonD = d;
  }
  function leke(dt) {
    const E = O_; E.sonT += dt; const k = kis(E.sonT / SON_SURE, 0, 1), L = G.leke; L.u.uA.value = min(1, E.sonT * .8); const ac = yum(.02, .5, k), yak = Math.pow(yum(.62, 1, k), 1.4); G.tunel.u.uFl.value = 9 * ac * (1 - yak * .8); L.a.scale.setScalar(kar(14, 34, ac) * (1 - yak * .25)); L.a.position.z = -64 + yak * 53; G.tunel.u.uBur.value = -k * .3; if (k > .8) E.isikB = 24;  E.ruzgar = max(E.ruzgar, .2);
    if (k >= 1) { E.son = 2; E.sonT = 0; bolge('goz', true); G.tunel.u.uFl.value = 0; L.a.position.z = -64; L.a.visible = false; E.flas = 1; E.ht = 0; for (const n of N) if (n.tur !== 'yildiz') n.on = false; else if (n.on && n.d - E.s > 3) n.on = false; cal('kalkis', { guc: .3 }); if (window.MUZIK && MUZIK.yogun) MUZIK.yogun(0);
      for (let i = 0; i < NS; i++) { susKoy(i, -4 + i / NS * 104); SU[i].r += 4; } diziNo++; for (let i = 0; i < 12; i++) { const s = yeni('yildiz', E.s + 7 + i * 1.5, sar(E.th + i * .52), RY); if (s) { s.dizi = diziNo; s.i = i; } } }
  }
  function goz(dt) {
    const E = O_, y = E.y; E.sonT += E.bitti ? 0 : dt; G.tunel.u.uGen.value = 5 * yum(0, 2.2, E.sonT); E.flas = max(0, E.flas - dt * .75); G.isik.a.scale.setScalar(32 + 150 * E.flas * E.flas); E.ht = 0; E.ruzgar = 0;
    if (!E.poz2 && E.sonT > 3.1) { E.poz2 = true; const k = y.k.feza; if (k) k.anim('sevin4', { uzay: true }); if (y.k.piril) y.k.piril.anim('sevin2', { uzay: true }); cal('yildiz'); }
    if (!E.bitti && E.sonT > 5.6) { E.bitti = true; const n = E.sayi.yildiz, H = hedef(y); y.bitti({ yildiz: y.sayac >= H[2] ? 3 : y.sayac >= H[1] ? 2 : 1, skor: y.sayac }); }
  }
  const HED = [[65, 200, 330], [55, 135, 320], [55, 125, 330]]; function hedef(y) { return y.hedefler || HED[kis(y.kademe | 0, 0, 2)]; }

  function carpismalar(y, dt) {
    const E = O_, f = fezaXY(P), fx = f.x, fy = f.y, ya = y.yardim || 0, ac = 1 - yum(11, 19, E.t), ugras = E.t - (E.parT || -9) < 3 ? 1 : 0, tol = (E.son ? 1.05 : E.ruzgar > 0 ? 1.3 : kar(.88 - .05 * y.kademe, 1.4, ac)) + ugras * (ya * .35 + kis((E.t - E.notaT - 4) * .15, 0, .35)), cek = ac > .5 ? 3.4 : tol + .2, t2 = tol * tol;
    for (const n of N) {
      if (!n.on) continue; const ds = n.d - E.s; if (ds < -FZ * -1 - 2 && ds < -11) { n.on = false; continue; } n.t += n.tur === 'kapi' && n.hal ? dt : 0;
      if (n.b < 1 && n.tur !== 'yol') n.b = min(1, n.b + dt * 6);
      if (n.don && ds > 4) { n.th += n.don * dt; if (abs(n.th) > AC) { n.th = Math.sign(n.th) * AC; n.don = -n.don; } if (n.tur === 'kapi') for (const q of N) if (q.on && q.ortak === n) q.th = n.th; }
      if (n.tur === 'yildiz' && ds < (ac > .5 ? 7 : 3) && ds > -1 && !E.hava) { const x = sin(n.th) * n.r, w = -cos(n.th) * n.r, u = Math.hypot(x - fx, w - fy); if (u < cek && u > .3) { const k = min(1, dt * (ac > .5 ? 9 : 5)), X = kar(x, fx, k), W = kar(w, fy, k); n.r = Math.hypot(X, W); n.th = Math.atan2(X, -W); } }
      if (n.tur === 'yildiz') { const a = abs(ds); if (a < 1.4 || (n.gecmedi !== false && ds < 0 && ds > -E.v * dt * 1.5)) { const x = sin(n.th) * n.r - fx, w = -cos(n.th) * n.r - fy; if (x * x + w * w < t2 + (n.r < 3 && E.hava ? 2 : 0)) topla(n); } }
      else if (ds <= .3 && !n.hal2) { n.hal2 = true;
        if (n.tur === 'ak' || n.tur === 'kara') { const x = sin(n.th) * n.r - fx, w = -cos(n.th) * n.r - fy, u = x * x + w * w; if (n.tur === 'ak' ? u < 3.0 : u < 2.0) { if (n.tur === 'ak' || E.ruzgar > 0) patlat(n, n.tur === 'kara'); else if (n.ders) hapsir(n); else { carpti(n); n.on = false; } } }
        else if (n.tur === 'kapi') kapiGec(n);
        else if (n.tur === 'rampa' && !E.hava && abs(sar(E.th - n.th)) < .52) zipla(n);
      }
      if (n.tur === 'yol' && n.hal === 2 && ds < 0 && ds > -n.b && !E.hava && abs(sar(E.th - n.th)) < .5) { if (E.ruzgar <= .3) { cal('firlat', { guc: .7 }); E.sayi.ruzgar++; const k = y.k.feza; if (k && !E.son) k.duygu('mutlu'); } E.ruzgar = max(E.ruzgar, 2.6); }
      if (ds > 1) n.hal2 = false;
    }
  }
  function balon(y, dt) { // keşif balonu: tünelde önden gelir, Feza içinden geçince alınır; kaçarsa bir kez daha gelir
    const E = O_; if (!E.bal && !E.son && (E.balN || 0) < 2 && E.t > (E.balN ? 48 : 34) && y.kesifBalonu) { E.balN = (E.balN || 0) + 1; const b = y.kesifBalonu([0, 0, -80]); if (b) { b.hiz.set(0, 0, 0); E.bal = b; E.balD = E.s + 70; E.balA = E.ht; } else E.balN = 9; }
    const b = E.bal; if (!b) return; if (!b.grup.parent) { E.bal = null; E.balN = 9; return; } const ds = E.balD - E.s; if (ds > 26) E.balA += (E.ht - E.balA) * dt * 2; const r = RY - .2, x = sin(E.balA) * r, w = -cos(E.balA) * r; b.grup.position.set(x, w, FZ - ds); b.grup.scale.setScalar(1.25 * yum(74, 60, ds)); if (ds < 1.2 && ds > -2) { const f = fezaXY(P); if (Math.hypot(f.x - x, f.y - w) < 2.6) { isilti(x, w, FZ + .5, '#fff2a0', 9, .6); y.kesifAl(); E.bal = null; E.balN = 9; E.poz = 1.2; return; } } if (ds < -9) { y.balonSil(); E.bal = null; }
  }
  const bos4 = new THREE.Matrix4().makeScale(0, 0, 0);
  function koy(ag, i, x, y, z, b, don) { Q.setFromAxisAngle(ZE, don || 0); M4.compose(P.set(x, y, z), Q, O.set(b, b, b)); ag.setMatrixAt(i, M4); }
  const cAk = C('#fff8ee'), cKara = C('#6a5cc0');
  function yolAl(h, n) { for (const k of h) if (k.sahip === n) return k; for (const k of h) if (!k.sahip || !k.sahip.on) { k.sahip = n; return k; } return null; }
  function ciz(y, dt) {
    const E = O_, T = E.t; let ny = 0, nb = 0, na = 0, nh = 0; G.dikkat.color.set('#ff5a2a').lerp(c0.set('#ffc46a'), .5 + .5 * sin(T * 6)); for (const h of G.halka) h.visible = false; const altin = (th, r, z, b) => { const h = G.halka[nh++]; if (!h) return; h.visible = true; h.position.set(sin(th) * r, -cos(th) * r, z); h.scale.setScalar(b * 2 * (1 + .08 * sin(T * 7))); h.material.uniforms.uA.value = .72 + .28 * sin(T * 7); }; const u = G.tunel.u; u.uS.value = (E.s * .72) % 5800; u.uT.value = T; G.cizgi.uS.value = E.s * 1.15; G.gok.uT.value = T;
    for (const k of G.kapi) k.a.visible = false; for (const k of G.yol) k.a.visible = false; for (const k of G.rampa) k.a.visible = false;
    for (const n of N) {
      if (!n.on) continue; const z = zOf(n.d), gir = yum(-UZ + 6, -UZ + 24, z - FZ);
      if (n.tur === 'yildiz') { if (ny < NY) { const b = .60 * n.b * gir * (1 + .10 * sin(T * 6 + n.i)); Q.setFromAxisAngle(ZE, sin(n.th * .5) * .0 + sin(T * 2.2 + n.i * .5) * .22); Q2.setFromAxisAngle(YE, sin(T * 3 + n.i * .4) * .6); Q.multiply(Q2); M4.compose(P.set(sin(n.th) * n.r, -cos(n.th) * n.r, z), Q, O.set(b, b, b)); G.yildiz.setMatrixAt(ny++, M4); } }
      else if (n.tur === 'ak' || n.tur === 'kara') { if (z < 1) { const ak = n.tur === 'ak', ag = ak ? G.ak : G.bulut, i = ak ? na : nb; if (i < (ak ? 24 : NB)) { const e = 1 + .06 * sin(T * 5 + n.sek), b = (ak ? 1.12 : 1.05) * n.b * gir, ti = ak ? 0 : .035 * sin(T * 24 + n.sek); Q.setFromAxisAngle(ZE, .12 * sin(T * 3 + n.sek)); M4.compose(P.set(sin(n.th) * n.r + ti, -cos(n.th) * n.r, z), Q, O.set(b * e, b * (2 - e), b)); ag.setMatrixAt(i, M4); ag.setColorAt(i, ak ? cAk : cKara); if (ak) na++; else nb++; } } }
      else if (n.tur === 'kapi') {
        const k = yolAl(G.kapi, n), ac = n.hal ? min(1, n.t * 2.2) : 0; if (k && z < 1 && ac < 1) { k.a.visible = true; k.a.position.z = z; const g = k.u; g.uT.value = T; g.uG.value = n.gen + ac * 2; g.uM.value = sar(n.th); g.uD.value = n.delik === null ? 9 : sar(n.delik); g.uA.value = gir * (1 - ac); } if (!n.hal && z < -3 && E.son === 0) { if (n.gen > .1) altin(n.th, RY, z + .6, min(1.7, n.gen * 2.3) * gir); if (n.delik !== null) altin(n.delik, RY, z + .6, 1.4); }
        const m = 9, ge = T2 - n.gen * 2; if (z < 1) for (let i = 0; i < m && nb < NB; i++) { const a = n.th + n.gen + ge * (i + .5) / m; if (n.delik !== null && abs(sar(a - n.delik)) < .56) continue; const r = 4.15 + ac * 5, b = 1.18 * gir * (1 - ac) * ge / 4.4 * (i % 2 ? 1 : .86); koy(G.bulut, nb, sin(a) * r, -cos(a) * r, z + (i % 2) * .4, b, .10 * sin(T * 4 + i * 2)); G.bulut.setColorAt(nb++, cKara); }
      }
      else if (n.tur === 'yol') { const k = yolAl(G.yol, n); if (k && z - n.b < 0) { k.a.visible = true; k.a.position.z = z; k.a.rotation.z = n.th; k.a.scale.set(1, 1, n.b); yolGen(k.a, n.gen); k.u.uT.value = T; k.u.uN.value = n.b / 4.6; k.u.uR.value.set(n.hal === 2 ? '#38d8ff' : n.hal ? '#ff8fc0' : '#ffd23a'); k.u.uA.value = n.hal === 2 ? 1.1 : .8; } }
      else if (n.tur === 'rampa') { const k = yolAl(G.rampa, n); if (k && z < 0) { k.a.visible = true; k.a.position.z = z; k.a.rotation.z = n.th; k.a.scale.setScalar(max(.01, gir)); if (z < -6) altin(n.th, RY - .2, z - 1.6, (E.ilkR ? 1.25 : 1.75) * gir); } }
    }
    /* güç yıldızları: Feza'nın çevresinde dönen 0-3 küçük yıldız; süperken altın hale */
    if (y.evre === 'goster') E.v = 14; E.sup = MV.yak(E.sup, E.superT > .5 ? 1 : 0, 6, dt); if (E.son !== 2) for (let i = 0; i < (E.superT > 0 ? 4 : E.guc) && ny < NY; i++) { const a = T * (E.superT > 0 ? 7 : 3) + i * T2 / (E.superT > 0 ? 4 : 3), q = 1.35, gv = fezaXY(E.gy || (E.gy = new THREE.Vector3())), b = .24; Q.setFromAxisAngle(ZE, T * 3); M4.compose(P.set(gv.x + cos(yat(E.th)) * cos(a) * q, gv.y + sin(yat(E.th)) * cos(a) * q, FZ + sin(a) * q), Q, O.set(b, b, b)); G.yildiz.setMatrixAt(ny++, M4); }
    c0.set('#fff6e0'); G.izU.uR.value.copy(c0); c0.set('#ffd23a'); G.izU.uR.value.lerp(c0, E.sup); if (E.sup > .05 && (E.halT = (E.halT || 0) - dt) < 0) { E.halT = .07; const f = fezaXY(P); isilti(f.x * 1.1, f.y * 1.1, FZ - 1.1, '#ffc02a', 5 * E.sup, .3); parca(f.x + rr(-.6, .6), f.y + rr(-.6, .6), FZ + .5, rr(-2, 2), rr(-2, 2), 8, .5, .1, .5, '#fff2a0', -1); }
    for (const n of N) if (n.on && n.tur === 'hedef') { altin(n.th, RY, zOf(n.d) + .3, 1.7); for (let i = 0; i < 5 && ny < NY; i++) { const a = T * 2 + i * T2 / 5; Q.setFromAxisAngle(ZE, sin(T * 3 + i) * .3); M4.compose(P.set(sin(n.th) * RY + cos(a) * .8, -cos(n.th) * RY + sin(a) * .8, zOf(n.d)), Q, O.set(.5, .5, .5)); G.yildiz.setMatrixAt(ny++, M4); } }
    if (!E.ilkR && E.hava > 0) altin(E.hth + PI, RY - .3, FZ - 1.2, 2.1);
    if (E.ders && E.ders.ders === 'kara') altin(E.ders.th + E.ders.yon * 1.05, RY, zOf(E.ders.d) + .5, 1.5);
    G.yildiz.count = ny; G.yildiz.instanceMatrix.needsUpdate = true; G.ak.count = na; G.ak.instanceMatrix.needsUpdate = G.ak.instanceColor.needsUpdate = true; G.bulut.count = nb; G.bulut.instanceMatrix.needsUpdate = true; G.bulut.instanceColor.needsUpdate = true;
    for (let i = 0; i < NS; i++) { const s = SU[i]; let z = zOf(s.d); if (z > 0) { susKoy(i, 96 + Math.random() * 8); z = zOf(s.d); } const b = s.b * yum(-104, -80, z); Q.setFromAxisAngle(ZE, s.th + PI); Q2.setFromAxisAngle(YE, s.q); Q.multiply(Q2); const r = s.r + G.tunel.u.uGen.value * .75; M4.compose(P.set(sin(s.th) * r, -cos(s.th) * r, z), Q, O.set(b * 1.2, b * .8, b * 1.5)); G.sus.setMatrixAt(i, M4); G.sus.setColorAt(i, s.renk); } G.sus.instanceMatrix.needsUpdate = true; G.sus.instanceColor.needsUpdate = true;
    /* ışık */
    c0.set(E.bolge[4]); G.isik.u.r.value.lerp(c0, 1 - Math.exp(-2 * dt)); c0.set(E.bolge[2]); G.isik.u.r2.value.lerp(c0, 1 - Math.exp(-2 * dt)); G.leke.u.uT.value = T; const hz = kis((E.v - 16) / 20, 0, 1); G.cizgi.uA.value = MV.yak(G.cizgi.uA.value, E.son === 2 ? 0 : .10 + .5 * hz * hz + (E.ruzgar > 0 ? .25 : 0), 4, dt); G.cizgi.uB.value = 2 + E.v * .16;
    /* fırtına şimşeği: yumuşak, seyrek */
    E.simB -= dt; if (E.simB < 0) { E.simB = E.bolgeAd === 'firtina' ? rr(1.6, 3.2) : rr(5, 9); if (E.son !== 2) { E.simK = E.bolgeAd === 'firtina' ? .9 : .4; E.simT = 0; const a = rr(0, T2); u.uSim.value.set(sin(a), -cos(a), rr(-55, -20), 0); cal('simsek', { guc: .15 }); } } if (E.simK) { E.simT += dt; u.uSim.value.w = E.simK * yum(0, .12, E.simT) * (1 - yum(.15, .7, E.simT)); if (E.simT > .7) E.simK = 0; }
    /* Feza */
    const f = y.k.feza, donus = kis(E.thv / 6.4, -1, 1); E.egim = MV.yak(E.egim, donus, 10, dt); const G1 = G.tutucu, q = E.hava > 0 ? yum(0, 1, E.hava) : 0; const yt = E.hava > 0 ? kar(yat(E.hth), yat(E.hth + PI), q) : yat(E.th), gz = E.son === 2 ? yum(1.5, 3.2, E.sonT + (E.bitti ? 9 : 0)) : 0, gv = fezaXY(E.gv || (E.gv = new THREE.Vector3())); G1.position.set(gv.x + sin(yt) * GOV, gv.y - cos(yt) * GOV + 1.2 * gz, FZ + sin(q * PI) * 1.9 + 1.5 * gz); G1.rotation.z = yt;
    let sav = 0; if (E.carp > 0) { const k = 1 - E.carp / .95; sav = k * T2 * (1 - 0) ; } G.icTut.rotation.set(-.10, E.carp > 0 ? yum(0, 1, 1 - E.carp / .95) * T2 : 0, 0); void sav;
    G.icTut.rotation.z = -E.egim * .42; G.icTut.position.y = .12 + abs(E.egim) * .06 + (E.carp > 0 ? sin((1 - E.carp / .95) * PI) * .9 : 0) + sin(T * 5) * .025;
    G.tahta.rotation.x = E.hava > 0 ? 0 : .04 + .03 * sin(T * 6); G.tahta.rotation.y = -E.egim * .5; if (E.hava > 0) G.tahta.position.y = MV.yak(G.tahta.position.y, -.10, 8, dt); else G.tahta.position.y = MV.yak(G.tahta.position.y, 0, 14, dt);
    if (f) {
      if (E.carp <= 0 && E.carpOnce > 0 && !E.hava) { f.anim('sorf'); f.duygu('mutlu'); } E.carpOnce = E.carp;
      E.fyon = MV.yak(E.fyon === undefined ? PI : E.fyon, E.poz2 ? 0 : E.poz > 0 || E.carp > 0 ? .30 : PI + G.fezaYaw, 9, dt); f.grup.rotation.y = E.fyon; if (!E.hava && E.carp <= 0 && !E.poz2) f.anim('sorf', G.sorfV); G.sorfV.don = kis(E.egim, -1, 1); G.sorfV.guc = hz;
      E.bakT -= dt; if (E.bakT < 0) { E.bakis = E.bakis ? 0 : 1; E.bakT = E.bakis ? 2.2 : 1.7; } if (E.poz > 0) { E.poz -= dt; E.pozA = 0; } else if ((E.pozA = (E.pozA || 0) + dt) > 4.2 && E.carp <= 0) { E.poz = 1.15; f.duygu('mutlu'); }
      if (E.bakis || E.poz > 0 || E.poz2) f.bakis(0, 0, 0); else { P.set(sin(E.th + E.thv * .15) * 3, -cos(E.th + E.thv * .15) * 3, FZ - 14); f.bakis(P.x, P.y, P.z); }
      f.guncelle(dt, 0, 0);
    }
    /* Pırıl önden açıklığı gösterir */
    let hed = E.ht, bul = false, en = 1e9; for (const n of N) if (n.on && (n.tur === 'kapi' && !n.hal || n.tur === 'rampa' || (n.tur === 'yildiz' && n.dizi)) && n.d - E.s > 9 && n.d - E.s < 40) { const w = n.d - (n.tur === 'yildiz' ? 0 : 14); if (w < en) { en = w; hed = n.th; bul = true; } } void bul;
    let pyol = null, pkapi = null; for (const n of N) if (n.on && !n.hal && n.d - E.s > 0) { const ds = n.d - E.s; if (n.ders && ds < 40) pyol = n; if ((n.tur === 'kapi' || n.tur === 'rampa' && !E.ilkR) && ds < 55 && (!pkapi || n.d < pkapi.d)) pkapi = n; }
    const phed = E.son ? hed : pyol ? pyol.th + PI : pkapi ? pkapi.th + (sar(E.pth - pkapi.th) < 0 ? -1 : 1) * ((pkapi.tur === 'kapi' ? pkapi.gen : .9) * .5 + .95) : hed; E.pth = sar(E.pth + kis(sar(phed - E.pth) * 4, -4, 4) * dt); if (y.k.piril) { const pr = y.k.piril, r = E.son === 2 ? 2.7 : 2.55, w = E.son === 2 ? 1.2 : E.pth; if (E.son === 2) E.pth = w; G.pTut.position.set(MV.yak(G.pTut.position.x, sin(E.pth) * r, 6, dt), MV.yak(G.pTut.position.y, -cos(E.pth) * r - .5 + sin(T * 3) * .12, 6, dt), MV.yak(G.pTut.position.z, E.son === 2 ? FZ - .5 : -16.5, 2, dt)); pr.grup.rotation.y = E.son === 2 ? 0 : PI; pr.guncelle(dt, 0, 0); if (E.t % 3 < dt && E.son !== 2) isilti(G.pTut.position.x, G.pTut.position.y, -16, '#ffd23a', 2, .5); }
    /* köpük izi ve serpinti */
    const A = G.izA, IN = G.izN, X = G.izX || (G.izX = new Float32Array((IN + 1) * 3)), bx = G1.position.x, by = G1.position.y, bt = G1.rotation.z; E.izB = (E.izB || 0) + E.v * dt / .30; const kac = Math.floor(E.izB), x0 = X[0], y0 = X[1], t0 = X[2]; if (E.t < .1) for (let i = 0; i <= IN; i++) { X[i * 3] = bx; X[i * 3 + 1] = by; X[i * 3 + 2] = bt; }
    for (let q = 1; q <= kac; q++) { E.izB--; X.copyWithin(3, 0, IN * 3); X[0] = kar(x0, bx, q / kac); X[1] = kar(y0, by, q / kac); X[2] = kar(t0, bt, q / kac); } if (!kac) { X[0] = bx; X[1] = by; X[2] = bt; } const IP = G.izP; void A;
    for (let i = 0; i <= IN; i++) { const w = (.44 + i * .03) * (1 + E.sup * .5), z = FZ + .5 + (i + (i ? E.izB : 0)) * .30, t = X[i * 3 + 2]; for (let j = 0; j < 2; j++) { const o = (i * 2 + j) * 3, e = j ? w : -w; IP[o] = X[i * 3] + cos(t) * e; IP[o + 1] = X[i * 3 + 1] + sin(t) * e - .05; IP[o + 2] = z; } } G.iz.geometry.attributes.position.needsUpdate = true; G.izU.uA.value = E.hava > 0 ? 0 : MV.yak(G.izU.uA.value, .95, 5, dt);
    if (!E.hava) { E.ser = (E.ser || 0) + dt * (16 + abs(E.thv) * 14 + (E.ruzgar > 0 ? 22 : 0)); while (E.ser > 1) { E.ser--; const t = G1.rotation.z, e = rr(-.4, .4), k = -E.thv * .55 + rr(-1.5, 1.5), ic = rr(1, 2.6); parca(G1.position.x + cos(t) * e, G1.position.y + sin(t) * e, FZ + rr(.3, 1.3), cos(E.th) * k - sin(t) * ic, sin(E.th) * k + cos(t) * ic, E.v * .22, .12, .40, rr(.2, .42), E.ruzgar > 0 && Math.random() < .5 ? '#9fe9ff' : '#fff3dc', .7); } }
    if (E.ruzgar > 0 && G.halo) { }
    if (window.SES && SES.surekli && !E.bitti && E.son !== 2) SES.surekli('ruzgar', { guc: .25 + .5 * hz, hiz: .8 + hz * .6 });
    balon(y, dt); parcaGuncelle(dt);
    /* kamera: sabit; yalnız hafif açı genişlemesi ve ≤4 px sarsma */
    E.fov = MV.yak(E.fov, 1 + (E.ruzgar > 0 && !E.son ? .06 : 0) + (E.son === 1 ? .08 : 0) - (E.hava > 0 ? .05 : 0) - (E.son === 2 && E.sonT > 1 ? .22 : 0), 2.2, dt); kameraKoy();
  }
  function yolGen(a, g) { if (a.userData.g === g) return; a.userData.g = g; a.geometry = GEN[g.toFixed(1)] || (GEN[g.toFixed(1)] = genGeo(g)); }
  const GEN = {}; function genGeo(g) { const b = G.yolG.clone(), p = b.attributes.position, u = b.attributes.uv; for (let i = 0; i < p.count; i++) { const a = (u.getX(i) - .5) * g; p.setXY(i, sin(a) * (RB + .12), -cos(a) * (RB + .12)); } return b; }
  function kameraKoy(kur) {
    const E = O_, fov = 2 * Math.atan(5.95 * (E.fov || 1) / -FZ) * 180 / PI, M = KAMERA;
    if (kur) return M.kur({ fov, konum: [0, .1, 0], bak: [0, .1, FZ], yay: 2, yakin: .3, uzak: 420, enAz: { en: 10.8, boy: 11.4 } });
    if (abs(fov - (E.fovS || 0)) > .05) { E.fovS = fov; M.hedef({ fov }); }
  }

  const gosterAci = g => -1.5 + 3 * yum(.14, .84, g / 3.4);
  const TANIM = {
    renk: { perde: '#e8894a', gok: '#5a2a6b' }, muzik: 'jupiter', karakter: ['feza', 'piril'], sure: 78, hedefler: k => { const L = HED[kis(k | 0, 0, 2)], b = UZAY.bayrak.zor, z = MV.kis(b != null ? b : KAYIT.yer('jupiter').zor, -2, 6), c = 1 + z * (z < 0 ? .06 : .015); return L.map((h, i) => i ? Math.round(h * c) : h); },
    async kur(y) {
      G = { grup: y.grup, orta: { x: 0, y: 0 }, sorfV: { don: 0, egim: 0, guc: 0 }, fezaYaw: -1.85 }; G.rt = pisir(); await MV.nefes(); gokKur(); await MV.nefes(); tunelKur(); isikKur(); await MV.nefes(); nesneKur(); await MV.nefes();
      G.tutucu = new THREE.Group(); G.icTut = new THREE.Group(); G.tutucu.add(G.icTut); G.icTut.add(G.tahta); G.tahta.scale.setScalar(BOYF * .78); disCizgi(G.tahta.children[0], 11); G.tahta.position.z = -.25; G.pTut = new THREE.Group(); y.grup.add(G.tutucu, G.pTut);
      if (y.k.feza) { G.icTut.add(y.k.feza.grup); y.k.feza.grup.position.set(0, .10, 0); y.k.feza.grup.scale.setScalar(BOYF); const L = []; y.k.feza.grup.traverse(o => { if (o.isSkinnedMesh && o.name !== 'kontur' && !o.material.transparent) L.push(o); }); G.dis = L.map(o => disCizgi(o, 11)); } if (y.k.piril) { G.pTut.add(y.k.piril.grup); y.k.piril.grup.scale.setScalar(2.0); y.k.piril.grup.position.set(0, -1.0, 0); const im = G.isik.a.material.clone(); im.uniforms.r.value.set('#fff6d0'); im.uniforms.r2.value.set('#ffd98a'); im.uniforms.k.value = .75; const is = new THREE.Mesh(G.isik.a.geometry, im); is.scale.setScalar(6.4); is.position.set(0, .3, -1.6); is.renderOrder = 1; G.pTut.add(is); }
    },
    basla(y) { if (y.k.feza && y.k.feza.grup.parent !== G.icTut) G.icTut.add(y.k.feza.grup); if (y.k.piril && y.k.piril.grup.parent !== G.pTut) G.pTut.add(y.k.piril.grup); O_.poz2 = false; O_.bal = null; O_.dalgaT = undefined; O_.dalgaB = 0; O_.dol = 1; O_.us = 0; O_.ders = null; O_.ilkR = false; O_.dersBit = -9; O_.dersT = 0; O_.hatir = 0; O_.ust = 0; O_.sonHata = ''; const oy = y.buyukBasla ? 9 : window.KAYIT ? KAYIT.yer('jupiter').oyun || 0 : 0; O_.og = oy === 0 ? DERS.slice(0, 2).map(a => a.slice()) : oy === 1 ? [['kara', 5]] : []; O_.bil = { kapi: oy > 0, kara: oy > 1 }; O_.bosT = 0; O_.durT = 0; O_.dur = false; O_.durEl = 0; TANIM.sure = 78; O_.parT = -9; O_.pozA = 0; O_.balN = 0; O_.flas = 0; O_.fyon = undefined; hazirla(y); G.pTut.position.set(0, -2.6, -16); kameraKoy(true); if (y.buyukBasla) { O_.t = SON_T - 5; O_.uth = 0; } },
    goster(y) { const L = []; for (let i = 0; i <= 10; i++) L.push(aciNokta(-1.5 + 3 * i / 10)); y.el(L, { tur: 'surukle', sure: 3.4 }); const E = O_, h = y.gosterHiz || .45; for (const n of N) n.on = false; E.th = E.ht = -1.5; E.thv = 0; E.gv0 = 14; diziNo++; for (let i = 0; i < 10; i++) { const g = .85 + i * .26, n = yeni('yildiz', E.s + 14 * h * g, gosterAci(g - .22), RY); n.dizi = diziNo; n.i = i; n.son = i === 9; } E.sira = 0; E.uth = 1.2; E.d = E.s + 14 * h * 4 + 6; if (y.ilk) y.soyle('jupiter_yap'); },
    gosterBitti() { O_.ht = O_.th; },
    guncelle, parmak(y, o) { const E = O_; E.bosT = 0; if (o.tur === 'bas' || o.tur === 'dokun' && !E.basili) { E.basili = true; E.dElYok = true; yonel(o.x, o.y, true); if (o.tur === 'dokun') E.basili = false; } else if (o.tur === 'surukle') { E.basili = true; yonel(o.x, o.y); } else if (o.tur === 'birak') { E.basili = false; E.bekleHareket = false; } },
    oto, bitir() { }, bosalt() { if (!G) return; G.rt.dispose(); G.grup.traverse(o => { if (o.geometry && o.geometry.dispose && !(o.isSkinnedMesh)) o.geometry.dispose(); }); for (const k in GEN) { GEN[k].dispose(); delete GEN[k]; } G = null; },
    bilgi() { const E = O_; return { t2: +(E.t || 0).toFixed(1), v: +(E.v || 0).toFixed(1), son: E.son, sayi: E.sayi, bolge: E.bolgeAd }; }
  };
  /* ---------- oto oynayıcı ---------- */
  const OT = { t: 0, a: 0, bas: false, dur: 0, yan: 0, yanT: 0 };
  function oto(y, dt, kip) {
    const E = O_, cocuk = kip === 'cocuk'; OT.t -= dt; if (OT.dur > 0) { OT.dur -= dt; return; } if (OT.t > 0) return; OT.t = cocuk ? .30 : .05; if (E.t < .1) { OT.bas = false; OT.yan = 0; }
    if (E.ders) { const n = E.ders, k = aciNokta(n.ders === 'kara' ? n.th + n.yon : n.th); if (cocuk && E.dT < 1) return; GIRDI.sanal(OT.bas ? 'surukle' : 'bas', k[0], k[1]); OT.bas = true; return; }
    const ileri = cocuk ? .10 : .20; let en = 1e9, h = null; for (const n of N) { if (!n.on) continue; const s = (n.d - E.s) / E.v; if (s < (!cocuk && n.tur === 'kapi' ? -.02 : ileri) || s > 1.7) continue; let w = s; if (n.tur === 'kapi' && !n.hal) w = s - .75; else if (n.tur === 'yildiz') { w = s; if (abs(sar(n.th - E.th)) / 6 > s + .1) w += 1; } else if (n.tur === 'ak') w = s + .15; else if (n.tur === 'rampa') w = s - .45; else if (n.tur === 'yol' && n.hal === 2) w = s - .5; else continue; if (w < en) { en = w; h = n; } }
    if (!h) return; let a = h.th; if (!cocuk) for (const n of N) if (n.on && n.tur === 'kara' && n.d > E.s && n.d - E.s < E.v * .6 && abs(sar(n.th - a)) < .5) a = n.th + (sar(a - n.th) > 0 ? .54 : -.54);
    if (cocuk) { OT.yanT -= .3; if (OT.yanT <= 0) { OT.yanT = 1.2; OT.yan = Math.random() < .25 ? rr(-1.4, 1.4) : rr(-.18, .18); if (Math.random() < .10) { OT.dur = 1.1; return; } } a += OT.yan; }
    const k = aciNokta(kis(a, -AC, AC)); GIRDI.sanal(OT.bas ? 'surukle' : 'bas', k[0], k[1]); OT.bas = true;
  }
  if (window.YER && YER.tanim) YER.tanim('jupiter', TANIM); window.JUPITER = { T: TANIM, E: O_, N, aciNokta, AC, get G() { return G; } };
})();
