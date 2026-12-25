/* Plüton "Kartopu Şenliği": biçimler, boyalar, sahne parçaları. Sahibi: pluton. (oyun: yer_pluton.js) */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), kis = MV.kis, yum = MV.yum;
  const P = window.PLUTON = {};
  /* ---------- zemin yüksekliği: küçük dünya, ufka doğru kıvrılır ---------- */
  P.h = (x, z) => { const a = Math.max(0, -z - 9), b = Math.max(0, Math.abs(x) - 5); return -a * a * .0075 - b * b * .006 + .05 * sin(x * .9 + z * .4) + .04 * sin(z * 1.1 - x * .3); };
  /* ---------- biçim yapıcılar ---------- */
  function gurultu3(x, y, z) { return sin(x * 1.7 + 1.3 * y) * .5 + sin(y * 2.3 - z * 1.9 + 1.1) * .3 + sin(z * 2.9 + x * 2.1 + .7) * .2; }
  /* dikişsiz küre: f(yön v) → yarıçap; sonra ölçek */
  function kure(n, m, f) {
    const p = [], u = [], I = [], v = V(); for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const a = (j % n) / n * TAU, b = i / m * PI; v.set(sin(b) * cos(a), cos(b), sin(b) * sin(a)); if (i === 0 || i === m) { v.x = v.z = 0; } const r = f ? f(v) : 1; p.push(v.x * r, v.y * r, v.z * r); u.push(j / n, 1 - i / m); }
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; if (i) I.push(a, a + 1, b); if (i < m - 1) I.push(a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals();
    const N = g.attributes.normal; for (let i = 0; i <= m; i++) { const a = i * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
    return g;
  }
  /* buz kristali: altıgen gövde + sivri uç, düz yüzlü */
  function kristal(r, h, eg, t) { const g = new THREE.CylinderGeometry(r * .82, r, h, 6, 1), u = new THREE.ConeGeometry(r * .82, h * .42, 6, 1); u.translate(0, h * .71, 0); const b = birles([{ g }, { g: u }]).toNonIndexed(); b.translate(0, h * .5, 0); b.rotateZ(eg || 0); b.rotateY(t || 0); b.computeVertexNormals(); return b; }
  const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = V(), K = V();
  const mat = (x, y, z, o) => { o = o || {}; const s = o.s === undefined ? 1 : o.s; return new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), Array.isArray(s) ? V(s[0], s[1], s[2]) : V(s, s, s)); };
  /* parçaları tek ağda birleştirir: {g, m, c (renk), t (tür 0..: desende vT)} ; renk ve tür köşede durur */
  function birles(L) {
    const p = [], n = [], u = [], c = [], I = [], v = V(), nm = new THREE.Matrix3(), R = new THREE.Color();
    for (const o of L) { const g = o.g, a = g.attributes, b = p.length / 3, m = o.m || M.identity(), k = a.position.count, ters = m.determinant() < 0; nm.getNormalMatrix(m); R.set(o.c || '#ffffff');
      for (let i = 0; i < k; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m); p.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); u.push(a.uv ? a.uv.getX(i) : 0, a.uv ? a.uv.getY(i) : 0); if (a.color && !o.c) c.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); else c.push(R.r, R.g, R.b); }
      const X = g.index ? g.index.array : null, q = X ? X.length : k; for (let i = 0; i < q; i += 3) { const A = b + (X ? X[i] : i), B = b + (X ? X[i + 1] : i + 1), C = b + (X ? X[i + 2] : i + 2); ters ? I.push(A, C, B) : I.push(A, B, C); } }
    const g = new THREE.BufferGeometry(), F = (a, s) => new THREE.Float32BufferAttribute(a, s); g.setAttribute('position', F(p, 3)); g.setAttribute('normal', F(n, 3)); g.setAttribute('uv', F(u, 2)); g.setAttribute('color', F(c, 3)); g.setIndex(I); return g;
  }
  const renkli = m => { m.vertexColors = true; return m; };
  Object.assign(P, { kure, kristal, birles, mat, renkli });

  /* ---------- boyalar ---------- */
  /* kar: pütürlü, altı mavi-mor, tepesinde ışıltı */
  const KAR_D = `float k1=gr(p.xy*3.1+p.z*2.3), k2=gr(p.xz*7.+p.y*5.); c*=.93+.10*k1; c=mix(c,c*vec3(.72,.76,1.02),smoothstep(.15,-.75,vNo.y)*.6); float pr=step(.965,hs(floor(p.xz*19.+p.y*23.)))*step(.2,vNo.y); c=mix(c,vec3(1.),max(pr*.8,ks(.80,k2)*.35)); isl=.18;`;
  P.karBoya = () => MV.boya({ renk: '#eef4ff', isl: .18, yum: .12, desen: KAR_D });
  P.karRenkli = () => renkli(MV.boya({ isl: .2, yum: .1, desen: `float ak=smoothstep(.55,.75,min(c.r,min(c.g,c.b))); float k1=gr(p.xy*3.1+p.z*2.3); c=mix(c,c*(.93+.1*k1),1.); c=mix(c,c*vec3(.74,.78,1.02),ak*smoothstep(.1,-.8,vNo.y)*.55); isl=mix(.45,.15,ak);` }));
  P.tepeBoya = () => renkli(MV.boya({ isl: .12, yum: .16, desen: `float k1=gr(p.xy*2.6+p.z*2.1), k2=gr(p.xz*6.+p.y*4.); float y=p.y+.16*(k1-.5); c=mix(R(150,146,226),R(214,214,250),ks(.20,y)*.45+smoothstep(.02,.42,y)*.55); c=mix(c,R(250,248,255),smoothstep(.36,.60,y+.10*(k2-.5))); c=mix(c,R(178,176,238),(ks(.53,fract(y*3.2+k1*.8))-ks(.60,fract(y*3.2+k1*.8)))*.35*smoothstep(.6,.3,y)); float pr=step(.97,hs(floor(p.xz*17.+p.y*21.)))*step(.3,vNo.y); c=mix(c,vec3(1.),pr*.8);` }));
  P.buzBoya = () => renkli(MV.boya({ isl: .7, yum: .07, desen: `float s=fract(p.y*1.3+p.x*.6+gr(p.xz*2.)*.35); c=mix(c,vec3(1.),(ks(.80,s)-ks(.88,s))*.55); c=mix(c,c*vec3(.55,.60,.98),smoothstep(.9,-.1,p.y)*.35);` }));

  /* ---------- gök: mor uzay, ince mavi pus katmanları, dev Charon, minik uzak Güneş ---------- */
  P.gok = function () {
    const u = { uT: { value: 0 }, uO: { value: 1.33 }, uSev: { value: 0 } };
    const m = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: u, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `precision highp float; varying vec2 vU; uniform float uT,uO,uSev; ${MV.GLSL}
      float fb(vec2 p){ return gr(p)*.5+gr(p*2.1+3.)*.3+gr(p*4.3+9.)*.2; }
      void main(){ vec2 q=vec2((vU.x-.5)*uO,vU.y); float y=vU.y;
        vec3 c=mix(R(74,62,158),R(26,18,64),smoothstep(.62,1.02,y));
        float b=fb(q*vec2(2.2,3.4)+vec2(.3,1.)); c=mix(c,R(122,63,192),smoothstep(.45,.85,b)*.45); c=mix(c,R(226,91,176),smoothstep(.62,.95,fb(q*3.1+7.))*.28);
        for(int i=0;i<3;i++){ float s=float(i), k=mix(26.,58.,s/2.); vec2 g=q*k, h=floor(g); float r=hs(h+s*17.); vec2 o=vec2(hs(h+3.+s),hs(h+7.+s))*.6+.2; float d=length(fract(g)-o); float w=.55+.45*sin(uT*(1.+3.*r)+r*40.); c+=vec3(1.,.95,.85)*smoothstep(.16*(1.-s*.2),.0,d)*step(.86,r)*w; }
        { vec2 s=q-vec2(.24*uO,.93); float d=length(s); c+=vec3(1.,.93,.75)*(exp(-d*60.)*1.6+exp(-d*14.)*.28+smoothstep(.0035,.0,abs(s.x))*exp(-abs(s.y)*34.)*.8+smoothstep(.0035,.0,abs(s.y))*exp(-abs(s.x)*34.)*.8); }
        { vec2 s=(q-vec2(-.25*uO,.865))/.105; float d=length(s), w=fwidth(d); c+=R(150,160,255)*exp(-max(d-1.,0.)*3.2)*.22;
          if(d<1.+w){ vec3 n=vec3(s,sqrt(max(0.,1.-d*d))); vec2 e=n.xy/(1.+n.z)*2.; vec3 k=R(186,176,206); k=mix(k,R(150,140,186),smoothstep(.4,.7,fb(e*2.6+2.))); k=mix(k,R(214,206,226),smoothstep(.55,.8,fb(e*3.7+11.)));
            k=mix(k,R(176,92,92),smoothstep(.42,.86,n.y*.95+n.x*.12+.12*fb(e*4.)));
            float ya=abs(n.y+.06+.05*sin(n.x*7.)); k=mix(k,R(112,100,160),smoothstep(.05,.02,ya)*step(-.75,n.x)*.8);
            for(int i=0;i<6;i++){ float f=float(i); vec2 cn=vec2(hs(vec2(f,2.))*1.5-.75,hs(vec2(f,5.))*1.3-.85); float cr=.08+.10*hs(vec2(f,9.)), cd=length(n.xy-cn)/cr; k=mix(k,k*.72,smoothstep(1.,.8,cd)); k=mix(k,k*1.22,smoothstep(.25,.1,abs(cd-1.08))*step(0.,dot(n.xy-cn,vec2(.5,-.6)))); }
            float l=dot(n,normalize(vec3(.62,.45,.55))); k*=mix(vec3(.30,.26,.58),vec3(1.12,1.08,1.02),smoothstep(-.25,.45,l)); k+=R(130,150,255)*pow(1.-n.z,3.)*.35; c=mix(c,k,1.-smoothstep(1.-w,1.+w,d)); } }
        for(int i=0;i<5;i++){ float f=float(i), yy=.70+f*.034+.006*sin(q.x*3.+f*2.+uT*.12); c=mix(c,R(111,168,234),smoothstep(.016,.0,abs(y-yy))*(.26-.045*f)); }
        c=mix(c,R(126,150,232),smoothstep(.80,.60,y)*.62); c=mix(c,R(255,206,190),uSev*smoothstep(.95,.6,y)*.35);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); a.frustumCulled = false; a.renderOrder = -100; a.userData.u = u; return a;
  };
  /* ---------- zemin: pembe-tan kabuk, ortada kalp biçimli krem buz ovası, çokgen buz hücreleri ---------- */
  P.zemin = function (u) {
    const nx = 72, nz = 64, p = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx * 2 - 1), xx = (x * .45 + x * x * x * .55) * 46, z = 9 - Math.pow(j / nz, 1.35) * 52; p.push(xx, P.h(xx, z), z); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
    return new THREE.Mesh(g, MV.boya({ isl: 0, yum: .2, u, bas: `
      float kalp(vec2 q){ q.x=abs(q.x); if(q.y+q.x>1.) return length(q-vec2(.25,.75))-.3535; vec2 a=q-vec2(0.,1.), b=q-.5*max(q.x+q.y,0.); return sqrt(min(dot(a,a),dot(b,b)))*sign(q.x-q.y); }
      vec3 huc(vec2 x){ vec2 n=floor(x), f=fract(x), mr=vec2(0.), mg=vec2(0.); float md=8.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)), o=vec2(hs(n+g),hs(n+g+37.))*.8+.1, r=g+o-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } md=8.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(float(i),float(j)), o=vec2(hs(n+g),hs(n+g+37.))*.8+.1, r=g+o-f; if(dot(mr-r,mr-r)>1e-4) md=min(md,dot(.5*(mr+r),normalize(r-mr))); } return vec3(md,hs(n+mg),0.); }`,
      desen: `vec2 w=p.xz; float g1=gr(w*.55), g2=gr(w*1.9+5.), g3=gr(w*5.);
      vec2 q=vec2(w.x/16.5,(2.6-w.y)/19.); float k=kalp(q)+(g2-.5)*.035;
      vec3 dis=mix(R(186,122,178),R(140,88,164),smoothstep(.3,.75,g1)); dis=mix(dis,R(222,164,196),smoothstep(.62,.68,g2)*.6); dis=mix(dis,R(142,88,160),(smoothstep(.40,.36,g3)-smoothstep(.30,.26,g3))*.35);
      vec3 h=huc(w*.42+vec2(.2,.6)); vec3 ova=mix(R(236,218,232),R(214,200,234),h.y); ova=mix(ova,R(172,152,222),(1.-smoothstep(.015,.055,h.x))*.70); ova=mix(ova,R(255,246,240),smoothstep(.055,.09,h.x)*(1.-smoothstep(.09,.17,h.x))*.75); ova=mix(ova,R(196,206,248),smoothstep(.55,.62,g2)*.45);
      float ic=smoothstep(.012,-.012,k); c=mix(dis,ova,ic); c=mix(c,R(255,250,244),smoothstep(.016,.006,abs(k+.012))); c=mix(c,R(132,92,176),smoothstep(.075,.02,k)*smoothstep(.0,.01,k)*.6);
      c=mix(c,R(255,214,96),ic*uIsi*(.35+.25*sin(length(q-vec2(0.,.5))*18.-uZ*5.)));
      float uz=smoothstep(-13.,-36.,p.z); c=mix(c,R(136,140,220),uz*.75);
      float yk=smoothstep(3.,8.,p.z); c=mix(c,R(150,120,200),yk*.5);
      vec2 pw=w*vec2(5.,2.6); float pr=step(.965,hs(floor(pw)))*smoothstep(.32,.12,length(fract(pw)-.5))*(.5+.5*sin(uZ*2.+hs(floor(pw)+3.)*40.)); c=mix(c,vec3(1.),pr*(1.-uz));` }));
  };
  /* ---------- buzdan dağlar (Plüton'un dağları gerçekten su buzundan) ---------- */
  function dag(r, h, t) { const g = new THREE.ConeGeometry(r, h, 11, 6, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + h / 2, z = p.getZ(i), k = y / h, a = Math.atan2(z, x), n = gurultu3(cos(a) * 2 + t, k * 4 + t * 2, sin(a) * 2); const s = 1 + .34 * n * (1 - k * .4) + .22 * (1 - k) * (k > 0 ? 1 : 1.2); p.setXYZ(i, x * s + .16 * h * k * sin(t * 5), y * (k > .98 ? 1 : 1 + .10 * n), z * s); } const d = g.toNonIndexed(); d.computeVertexNormals(); return d; }
  P.dagBoya = pus => renkli(MV.boya({ isl: .15, yum: .06, desen: `float k=p.y+.55*gr(p.xz*1.3+p.y)-.2; float kar=ks(.08,(vU.y-.50)*1.6+(gr(p.xz*1.7+p.y*.8)-.5)*.75+vNo.y*.25); vec3 tas=c*(.86+.26*gr(vec2(p.x*1.4+p.z,p.y*3.2))); c=mix(tas,R(255,240,236),kar); c=mix(c,R(120,140,226),${pus.toFixed(2)}+.45*smoothstep(1.2,-1.5,p.y)*${(pus > .3 ? 1 : .5).toFixed(1)});` }));
  P.daglar = function (yakin) {
    const L = [], R = MV.rasgele(yakin ? 5 : 11), n = yakin ? 8 : 13; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 - 1, x = a * (yakin ? 24 : 34) + (R() - .5) * 2, z = yakin ? -19 - R() * 3 - 1 * (1 - a * a) : -31 - R() * 4, or = 1 - (yakin ? .55 : .3) * (1 - Math.min(1, Math.abs(a) * 1.7)), h = (yakin ? 4.2 + R() * 2.6 : 9 + R() * 4.5) * or, r = h * (.52 + R() * .2); L.push({ g: dag(r, h, i * 1.7 + (yakin ? 3 : 0)), m: mat(x, P.h(x, z) - .4, z, { ry: R() * 6 }), c: R() < .5 ? '#8f86cf' : '#a58ac8' }); }
    return birles(L);
  };
  /* ---------- kar tepesi (saklanma yeri): tombul kar + buz kristalleri; merkez önünde z=0, arkası -z ---------- */
  P.tepe = function () {
    const kar = kure(22, 14, v => 1 + .10 * gurultu3(v.x * 2, v.y * 2, v.z * 2 + 1)), L = [{ g: kar, m: mat(0, 0, 0, { s: [1.12, .80, .62] }), c: '#f4f3ff' }, { g: kar, m: mat(-.88, -.05, .12, { s: [.55, .48, .45], ry: 1 }), c: '#ece9ff' }, { g: kar, m: mat(.92, -.02, .1, { s: [.60, .42, .45], ry: 2.2 }), c: '#f4f3ff' }];
    return birles(L);
  };
  P.tepeBuz = function () { const L = [], a = (x, z, r, h, e, t, c) => L.push({ g: kristal(r, h, e, t), m: mat(x, -.05, z), c }); a(-1.18, .16, .17, .74, .34, .2, '#9fdcff'); a(-1.42, .22, .11, .44, .62, .5, '#c6b8ff'); a(1.30, .20, .15, .62, -.36, .1, '#b6c8ff'); a(1.12, .36, .10, .36, -.2, .9, '#9fe8ff'); a(1.5, .26, .08, .30, -.7, .4, '#d9c4ff'); return birles(L); };
  /* ---------- buz kemeri + sarkıt çanlar ---------- */
  P.kemer = function () { const L = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = PI * t, x = -cos(a) * 2.7, y = sin(a) * 2.5, s = .55 - .22 * sin(a) + .05 * sin(i * 2.3); L.push({ g: kure(9, 6, v => 1 + .13 * gurultu3(v.x * 2 + i, v.y * 2, v.z * 2)), m: mat(x, y, 0, { s: [s, s * 1.05, s * .9] }), c: i % 3 ? '#a9c8ff' : '#c9b9ff' }); L.push({ g: kure(9, 6), m: mat(x * 1.0, y + s * .55, 0, { s: [s * .86, s * .42, s * .8] }), c: '#fbf7ff' }); } return birles(L); };
  P.sarkit = function (h) { const g = new THREE.ConeGeometry(.15, h, 6, 1).toNonIndexed(); g.rotateX(PI); g.translate(0, -h / 2, 0); g.computeVertexNormals(); return birles([{ g, c: '#bff0ff' }, { g: kure(8, 6), m: mat(0, -.02, 0, { s: [.2, .13, .2] }), c: '#ffffff' }]); };

  /* ---------- kardan adam kabuğu (vurulan dönüşür) ---------- */
  P.kabuk = function (tur, atki) {
    const L = [], t = kure(20, 14, v => 1 + .035 * gurultu3(v.x * 3, v.y * 3, v.z * 3)), kc = kure(10, 8), KARA = '#2b1540';
    L.push({ g: t, m: mat(0, .50, 0, { s: [.66, .56, .60] }), c: '#f5f6ff' }, { g: t, m: mat(0, 1.22, .02, { s: [.52, .47, .48], ry: 1 }), c: '#fbfbff' }, { g: new THREE.TorusGeometry(.40, .115, 10, 24), m: mat(0, .92, 0, { rx: PI / 2 }), c: atki }, { g: kc, m: mat(.22, .70, .50, { s: [.11, .26, .07], rz: .25 }), c: atki });
    for (const s of [-1, 1]) { L.push({ g: kc, m: mat(s * .19, 1.32, .445, { s: [.12, .15, .08] }), c: KARA }, { g: kc, m: mat(s * .19 - .04, 1.375, .52, { s: [.045, .05, .025] }), c: '#ffffff' }, { g: kc, m: mat(s * .19 + .04, 1.265, .52, { s: [.02, .022, .015] }), c: '#ffffff' }, { g: kc, m: mat(s * .345, 1.17, .375, { s: [.085, .055, .05] }), c: '#ff9fb4' }); L.push({ g: kristal(.045, .5, -s * 1.0, 0), m: mat(s * .55, .62, .05), c: '#8a5a48' }, { g: kristal(.03, .2, -s * .2, 0), m: mat(s * .88, .83, .05), c: '#8a5a48' }); }
    L.push({ g: kc, m: mat(0, 1.075, .455, { s: [.13, .075, .05] }), c: '#4a143e' }, { g: kc, m: mat(0, 1.05, .485, { s: [.075, .04, .03] }), c: '#ff7a8c' }); for (let i = 0; i < 2; i++) L.push({ g: kc, m: mat(0, .60 - i * .2, .59 - i * .0, { s: .055 }), c: KARA });
    const hv = new THREE.ConeGeometry(.085, .42, 10, 2); hv.rotateX(PI / 2); L.push({ g: hv, m: mat(0, 1.215, .68), c: '#ff8a1e' });
    if (tur === 'bilbo') for (const s of [-1, 1]) L.push({ g: kc, m: mat(s * .56, 1.24, -.02, { s: [.13, .34, .18], rz: s * .22 }), c: '#8a5230' });
    else if (tur === 'piril') { for (const s of [-1, 1]) { const b = new THREE.ConeGeometry(.09, .34, 8, 1); L.push({ g: b, m: mat(s * .24, 1.76, 0, { rz: -s * .25 }), c: '#fff0c8' }, { g: kc, m: mat(s * .56, 1.36, 0, { s: [.20, .11, .07], rz: s * .4 }), c: '#8d5be0' }); } }
    else L.push({ g: kure(14, 8), m: mat(0, 1.60, 0, { s: [.36, .24, .35] }), c: atki }, { g: kc, m: mat(0, 1.86, 0, { s: .10 }), c: '#fff6ea' });
    return birles(L);
  };
  /* ---------- dev kardan adam parçaları ---------- */
  P.dev = function () {
    const kar = (s, t) => kure(30, 20, v => 1 + .045 * gurultu3(v.x * 2.4 + t, v.y * 2.4, v.z * 2.4)), kc = kure(14, 10), KARA = '#2b1540', G = {};
    G.alt = birles([{ g: kar(1, 1), m: mat(0, 1.35, 0, { s: [2.05, 1.65, 1.8] }), c: '#f1f3ff' }, { g: kc, m: mat(0, 1.75, 1.72, { s: .19 }), c: KARA }]);
    G.orta = birles([{ g: kar(1, 4), m: mat(0, 0, 0, { s: [1.48, 1.22, 1.32] }), c: '#f7f7ff' }, { g: kc, m: mat(0, .42, 1.22, { s: .16 }), c: '#ff5f9a' }, { g: kc, m: mat(0, -.12, 1.32, { s: .16 }), c: '#ffd23a' }]);
    G.atki = birles([{ g: new THREE.TorusGeometry(.98, .25, 12, 34), m: mat(0, 0, 0, { rx: PI / 2 }), c: '#e8487c' }, { g: kc, m: mat(.55, -.55, 1.1, { s: [.27, .72, .13], rz: .2 }), c: '#e8487c' }, { g: kc, m: mat(.62, -1.08, 1.14, { s: [.29, .12, .15], rz: .2 }), c: '#ffd23a' }, { g: kc, m: mat(.52, -.45, 1.12, { s: [.28, .10, .15], rz: .2 }), c: '#ffd23a' }]);
    G.burun = (() => { const h = new THREE.ConeGeometry(.24, 1.25, 14, 5), p = h.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i); p.setX(i, p.getX(i) * (1 + .1 * sin(k * 16))); } h.computeVertexNormals(); h.rotateX(PI / 2); h.translate(0, 0, .5); return birles([{ g: h, c: '#ff8a1e' }]); })();
    G.kol = birles([{ g: kristal(.13, 1.5, 0, 0), m: mat(0, 0, 0), c: '#8fd4ff' }, { g: kristal(.08, .55, .7, 0), m: mat(0, 1.25, 0), c: '#c6b8ff' }, { g: kristal(.08, .55, -.7, 0), m: mat(0, 1.2, 0), c: '#c6b8ff' }]);
    G.sapka = birles([{ g: new THREE.CylinderGeometry(.78, .92, 1.05, 26, 1), m: mat(0, .55, 0), c: '#5a3fc0' }, { g: kure(24, 8), m: mat(0, .04, 0, { s: [1.32, .13, 1.26] }), c: '#5a3fc0' }, { g: kure(24, 8), m: mat(0, 1.06, 0, { s: [.78, .10, .78] }), c: '#7f63e6' }, { g: new THREE.CylinderGeometry(.90, .945, .25, 26, 1), m: mat(0, .27, 0), c: '#ffd23a' }, { g: kc, m: mat(.1, .30, .93, { s: [.18, .18, .06] }), c: '#ff5f9a' }]);
    G.kafa = kar(1, 8); G.kafa.scale(1.12, 1.0, 1.02); return G;
  };
  P.devYuz = () => MV.boya({ renk: '#fbfbff', isl: .15, yum: .1, u: { uBak: { value: new THREE.Vector2() }, uKirp: { value: 0 }, uSas: { value: 0 }, uAgiz: { value: .3 } }, desen: `c*=.95+.08*gr(p.xy*4.); c=mix(c,c*vec3(.74,.78,1.02),smoothstep(.1,-.8,vNo.y)*.5);
    if(p.z>0.){ vec2 s=vec2(abs(p.x),p.y); vec2 e=(s-vec2(.36,.20))/vec2(.235,.28*(1.+.18*uSas)); float d=length(e); vec2 b=(p.xy-vec2(sign(p.x)*.36,.20))/vec2(.235,.28)-uBak*.4; float r=length(b);
      vec3 g=mix(vec3(1.),R(200,206,240),smoothstep(.1,1.,e.y)*.6); float gb=.60-.18*uSas; g=mix(g,R(43,21,64),1.-ks(gb,r)); g=mix(g,vec3(1.),1.-ks(.18,length(b-vec2(-.2,.22)))); float kp=mix(1.5,-1.05,uKirp); g=mix(g,R(200,206,240),ks(kp,e.y));
      c=mix(c,R(43,21,64),1.-ks(1.12,d)); c=mix(c,g,1.-ks(1.,d));
      vec2 k=s-vec2(.36,.58+.08*uSas); k.y+=k.x*(.35-.10*uSas)+k.x*k.x*3.2*uSas; c=mix(c,R(43,21,64),(1.-ks(.045,abs(k.y)))*(1.-ks(.20,abs(k.x))));
      vec2 a=(p.xy-vec2(0.,-.42))/vec2(.34-.12*uSas,.06+.20*uAgiz); float ad=length(a); float am=(1.-ks(1.,ad)); c=mix(c,R(74,20,62),am); c=mix(c,R(255,122,140),(1.-ks(.7,length(a-vec2(0.,-.8))))*am);
      c=mix(c,R(255,160,180),(1.-smoothstep(.4,1.,length((s-vec2(.68,-.16))/vec2(.17,.11))))*.8); }` });
  /* ---------- küçükler ---------- */
  P.kalpGeo = function () { const s = new THREE.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.75, .05, -.5, .62, 0, .28); s.bezierCurveTo(.5, .62, .75, .05, 0, -.5); const g = new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2, curveSegments: 8 }); g.center(); g.computeVertexNormals(); return g; };
  P.kalkan = function () { const g = new THREE.CylinderGeometry(.78, .86, .2, 6, 1).toNonIndexed(); g.rotateX(PI / 2); g.computeVertexNormals(); const i = new THREE.CylinderGeometry(.55, .62, .24, 6, 1).toNonIndexed(); i.rotateX(PI / 2); i.computeVertexNormals(); return birles([{ g, c: '#7fc4ff' }, { g: i, c: '#d5f4ff' }]); };
  P.yigin = function () { const t = kure(12, 8, v => 1 + .05 * gurultu3(v.x * 3, v.y * 3, v.z * 3)), L = [], a = (x, y, z, s) => L.push({ g: t, m: mat(x, y, z, { s, ry: x * 9 }), c: '#f6f7ff' }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) a(-.42 + i * .42, .2, j * .36 - .1, .24); a(-.2, .55, .1, .23); a(.2, .55, .05, .23); a(0, .88, .08, .21); return birles(L); };
  /* yumuşak yer gölgesi · pofuduk toz · ön plan kristal silüeti */
  P.golgeBoya = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; void main(){ float d=length(vU); gl_FragColor=vec4(.17,.08,.40,smoothstep(1.,.35,d)*.42);
    #include <colorspace_fragment>
  }` });
  P.tozBoya = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uB: { value: 1000 } }, vertexShader: 'attribute vec4 aR; attribute float aB; varying vec4 vR; uniform float uB; void main(){ vR=aR; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aB*uB*projectionMatrix[1][1]*.5/-m.z; if(aR.a<=0.) gl_Position=vec4(9.,9.,9.,1.); }',
    fragmentShader: `varying vec4 vR; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); if(d>1.) discard; float a; vec3 c=vR.rgb; if(vR.a>2.){ float s=max(0.,1.-abs(q.x)*abs(q.y)*18.-d*.9); a=(s*s*1.4+smoothstep(.32,.0,d))*(vR.a-2.); } else { a=smoothstep(1.,.25,d)*vR.a; c=mix(c,c*vec3(.72,.76,1.02),smoothstep(-.3,.9,q.y)); } gl_FragColor=vec4(c,min(a,1.));
    #include <colorspace_fragment>
  }` });
  P.on = function (yon) { // köşede bulanık koyu buz kristalleri ve kar yığını
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uO: { value: 1.33 } }, vertexShader: `varying vec2 vU; uniform float uO; void main(){ vU=uv; vec2 b=vec2(min(.50,.66/uO),.46); vec2 k=vec2(${yon < 0 ? '-1.+uv.x*b.x*1.' : '1.-uv.x*b.x'},-1.+uv.y*b.y); gl_Position=vec4(k,0.,1.); }`,
      fragmentShader: `varying vec2 vU; ${MV.GLSL}
      float kr(vec2 q,vec2 o,float a,float w,float h){ q-=o; float c=cos(a),s=sin(a); q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y); float d=abs(q.x)-w*(1.-max(0.,(q.y-h*.62)/(h*.38))); return max(d,q.y-h); }
      #define KR(o,a,w,h) d=kr(q,o,a,w,h); qq=q-(o); qq=vec2(cos(a)*qq.x+sin(a)*qq.y,-sin(a)*qq.x+cos(a)*qq.y); r=mix(r,vec4(mix(R(52,40,122),R(132,120,220),smoothstep(-.1,.9,qq.y/(h)))*(qq.x>-.25*(w)?.80:1.18),1.),smoothstep(b,-b,d));
      void main(){ vec2 q=vU; float b=.018; vec4 r=vec4(0.); float d; vec2 qq;
        KR(vec2(.02,-.1),.10,.085,.78) KR(vec2(.30,-.1),-.42,.055,.55) KR(vec2(.15,-.1),-.16,.075,1.02)
        d=q.y-.20*(1.-smoothstep(.1,1.,q.x))-.05*sin(q.x*9.)*(1.-q.x); r=mix(r,vec4(mix(R(70,54,150),R(150,136,226),smoothstep(-.12,.0,d)),1.),smoothstep(b*1.3,-b*1.3,d));
        if(r.a<.004) discard; gl_FragColor=r;
        #include <colorspace_fragment>
      }` });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); if (yon > 0) m.side = THREE.DoubleSide; a.frustumCulled = false; a.renderOrder = 90; return a;
  };
})();
