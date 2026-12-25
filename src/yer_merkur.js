/* MERKÜR – "Güneşten Hop!"  Dev Güneş ufuktan yükselir, gün doğumu çizgisi kovalar; Feza minik gezegenin üstünde bize doğru hop hop kaçar. Sahibi: merkur.
   TEK HAREKET: dokun, Feza dokunduğun yana doğru bir sıra ileri zıplar (en çok 2 sütun yana). Taşların yanından kendisi dolanır. Dokunulmazsa Güneş bekler, el gösterir.
   Kaya ve köprü Feza'yı bekler: yol açıkken ağırlaşır, kapalıyken hızlanır; erken dokunuş akılda tutulur, yol açılınca zıplar. İki kez KAYA GEZİSİ: Feza yuvarlanan kayanın üstünde koşar, parmak neredeyse oraya gider.
   Kamera hiç kıpırdamaz: gezegen (tambur T) döner. Konum dili: (x, y, s) → s yol boyu (satır·H), y zeminden yükseklik; kon()/mat() tambura çevirir.
   Satır türleri: b düz · t taş engel · k yuvarlanan kaya yolu · y yarık + kayan köprü · i ışık şeridi (k2+) */
(function () {
  'use strict';
  const H = 1.5, SUT = 7, R = 21, RX = 27, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, FB = 1.42, KR = 5.4;
  const kis = MV.kis, kar = MV.kar, yum = MV.yum, yak = MV.yak, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), sx = c => (c - 3) * H;
  /* ---------- arazi ---------- */
  const hs = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const gr = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return kar(kar(hs(i, j), hs(i + 1, j), f), kar(hs(i, j + 1), hs(i + 1, j + 1), f), g); };
  const inis = x => -x * x / (2 * RX);
  let B = null;                                                        // o anki oyunun bölümü
  function yan(x, s) { const a = abs(x), k = yum(5.7, 9.5, a); if (!k) return 0; const r = B && B.L[Math.round(s / H)], d = r && r.t === 'k' ? .12 : 1; return k * d * (.35 + 2.3 * gr(x * .31 + 7, s * .27) + 1.1 * yum(9, 15, a)); }
  function krat(x, s) { if (!B) return 0; const d = Math.hypot(x, s - B.ks) / KR; if (d > 1.7) return 0; return d < 1 ? -3.0 * (1 - yum(.42, 1, d)) + .55 * yum(.7, 1, d) : .55 * (1 - yum(1, 1.7, d)); }
  const yer = (x, s) => { const k = krat(x, s); return k + yan(x, s) * (k ? .35 : 1); };
  const kon = (v, x, y, s) => { const a = s / R, h = R + y + inis(x); return v.set(x, h * cos(a), h * sin(a)); };
  const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler(), v1 = V(), v2 = V(), v3 = V(), v4 = V();
  const mat = (x, y, s, ox, oy, oz, rx, ry, rz) => { m1.makeRotationX(s / R); v1.set(x, R + y + inis(x), 0); q1.setFromEuler(e1.set(rx || 0, ry || 0, rz || 0)); m2.compose(v1, q1, v2.set(ox, oy, oz)); return m1.multiply(m2); };
  /* ---------- boya: her nesne kendi yol boyu yerini bilir, gün çizgisi geçince altına döner ---------- */
  const U = { uKam: { value: new THREE.Matrix4() }, uS: { value: 0 }, uCiz: { value: -20 }, uZ: { value: 0 }, uKrS: { value: 999 }, uDal: { value: new THREE.Vector2(-99, 0) }, uIsin: { value: [0, 0, 0, 0].map(() => new THREE.Vector4(0, 0, -99, 0)) } };
  const BAS = `
  float yolS(vec3 g){ vec3 w=(uKam*vec4(g,1.)).xyz; return uS+${R.toFixed(1)}*atan(w.z,w.y+${R.toFixed(1)}); }
  float yolX(vec3 g){ return (uKam*vec4(g,1.)).x; }
  float gun(float s,float x){ float dal=.34*sin(x*1.1+uZ*1.7)+.2*sin(x*2.7-uZ*2.3); float k=distance(vec2(x,s),vec2(0.,uKrS))/${KR.toFixed(1)}; return uCiz+dal-s-60.*(1.-smoothstep(.93,1.0,k)); }
  vec3 isit(vec3 c,float g){ float l=dot(c,vec3(.3,.55,.15)); vec3 a=mix(R(255.,132.,46.),R(255.,226.,130.),smoothstep(.02,.42,l))*(.5+1.5*l); a=min(a,vec3(1.));
    c=mix(c,a,smoothstep(-.05,.12,g)*.93); c+=vec3(1.,.42,.10)*.55*exp(-max(-g,0.)*1.15)*step(g,0.); c=mix(c,vec3(1.,.93,.62),exp(-abs(g-.05)*5.)*.95); return c; }`;
  const boya = o => { const u = { uKam: U.uKam, uS: U.uS, uCiz: U.uCiz, uZ: U.uZ, uKrS: U.uKrS }; Object.assign(u, o.u || {}); return MV.boya(Object.assign({}, o, { u, ortam: false, bas: BAS + (o.bas || ''), desen: o.desen + `\n{ float S_=yolS(vG), X_=yolX(vG); c=isit(c,gun(S_,X_)); }` })); };
  const DUVAR = `
  vec3 krater(vec3 c,vec2 q,float ol,float esik,float g){ vec2 a=q/ol,i=floor(a); float h=hs(i+g); if(h<esik) return c; vec2 m=i+.5+.22*(vec2(hs(i+g+3.),hs(i+g+9.))-.5); float r=(.15+.17*hs(i+g+5.)); vec2 d=(a-m); d.y*=1.05; float l=length(d)/r;
    float ic=1.-ks(1.,l), ag=ks(1.,l)*(1.-ks(1.2,l)); float yon=dot(normalize(d+1e-4),vec2(-.5,-.85));
    c=mix(c,c*mix(.60,.86,smoothstep(-.6,.9,-yon)),ic); c=mix(c,c*1.22+.02,ag*smoothstep(-.35,.5,yon)); c=mix(c,c*.72,ag*smoothstep(.0,.8,-yon)); return c; }`;
  const mZemin = () => { const m = boya({ isl: 0, yum: .22, bas: DUVAR + 'varying vec3 vRk;', u: { uIs: U.uIsin, uDal: U.uDal }, desen: `
      float S=yolS(vG), X=yolX(vG); vec2 q=vec2(X,S); float ust=smoothstep(.55,.9,dot(normalize(vNo),normalize(vec3(-X*.037,p.yz))));
      float n1=gr(q*.45), n2=gr(q*1.7+9.), n3=gr(q*5.);
      float bo=S/(uKrS-6.)+.05*(n1-.5), b1=smoothstep(.27,.36,bo)*(1.-smoothstep(.60,.69,bo)), b2=smoothstep(.60,.69,bo);          // üç bölge: leylak ova, gül rengi düzlük, soğuk mavi yayla
      vec3 A=mix(mix(R(152.,142.,194.),R(204.,146.,176.),b1),R(122.,154.,214.),b2), K=mix(mix(R(110.,99.,162.),R(154.,98.,146.),b1),R(82.,106.,182.),b2), D=mix(mix(R(74.,62.,130.),R(106.,60.,124.),b1),R(54.,66.,146.),b2);
      c=mix(K,A,smoothstep(.25,.75,n1*.7+n2*.3)); c=mix(c,c*1.12,ks(.62,n3)*.5); c=mix(c,D,smoothstep(.52,.86,gr(q*vec2(.9,.55)+31.)*.7+n2*.3)*.5);
      float yol=1.-smoothstep(5.35,6.3,abs(X)+n2*.8); float r=S/${H}+.5, fr=fract(r); float cift=mod(floor(r),2.);
      c=mix(c,c*vec3(.70,.66,.86),(1.-yol)*.75);                                             // oyun yolu kenarlardan açık
      c=mix(c,c*(cift>.5?1.13:.95),yol*(1.-vRk.x));                                          // satırlar belli belirsiz iki ton
      c=krater(c,q+vec2(0.,40.),2.6,mix(.35,.62,yol),0.); c=krater(c,q+vec2(5.3,41.),1.05,.72,20.);
      vec3 T=mix(R(92.,74.,150.),R(76.,60.,134.),ks(.5,fract(X*.9+n2*.35))); float iz=ks(.40,abs(fr-.5)); T=mix(T,R(58.,42.,110.),smoothstep(.36,.30,abs(abs(fr-.5)-.17)*3.)*.6); c=mix(c,T,vRk.x*(1.-iz)*ks(.0,8.-abs(X)));
      c=mix(c,R(196.,184.,232.),vRk.x*iz*.35);
      float kd=distance(q,vec2(0.,uKrS))/${KR.toFixed(1)}; vec3 bz=mix(R(28.,30.,104.),R(74.,196.,240.),smoothstep(.62,.10,kd+.10*n2)); { float w1=abs(gr(q*1.5+3.)-.5), w2=abs(gr(q*2.6+vec2(9.,w1*3.))-.5); bz=mix(bz,R(214.,252.,255.),(1.-ks(.022,w1))*.8*smoothstep(.62,.3,kd)); bz=mix(bz,R(150.,232.,255.),(1.-ks(.03,w2))*.5*smoothstep(.55,.25,kd)); bz=mix(bz,vec3(1.),ks(.5,sin((q.x+q.y*.6)*2.2))*ks(.62,n1)*.18*smoothstep(.5,.2,kd)); } c=mix(c,bz,1.-smoothstep(.70,.98,kd+.08*n1));
      for(int i=0;i<4;i++){ vec4 I=uIs[i]; vec2 e=vec2((X-I.x)/(I.y+.1),(S-I.z)/.86); float an=atan(e.y,e.x), l=pow(pow(abs(e.x),3.)+pow(abs(e.y),3.),.333)+.035*sin(an*9.+uZ*3.)+.03*sin(an*5.-uZ*2.), ac=step(.5,I.w), va=step(.01,I.w);
        vec3 ku=mix(R(255.,176.,70.),R(255.,250.,205.),smoothstep(1.,.15,l+.12*n3)); c=mix(c,R(255.,120.,40.),(1.-ks(1.09,l))*ac); c=mix(c,ku,(1.-ks(.98,l))*ac);                          // ışık havuzu
        float ha=ks(.80,l)*(1.-ks(1.,l)); c=mix(c,R(255.,190.,90.),va*(1.-ac)*(ha*ks(-.2,sin(an*16.+uZ*5.))+(1.-ks(.8,l))*(.16+.14*sin(uZ*15.)))); c+=R(255.,150.,60.)*.35*exp(-max(l-1.,0.)*4.)*ac*step(1.,l)*step(l,2.4); }
      { float w=S-uDal.x+.3*sin(X*1.3+uZ*3.); float b=(1.-smoothstep(.0,.5,w))*smoothstep(-4.5,-.2,w)*uDal.y; c=mix(c,mix(R(255.,150.,60.),R(255.,246.,190.),smoothstep(-1.8,0.,w)),b*.92); }
      vec3 du=mix(R(96.,80.,150.),R(44.,28.,92.),smoothstep(-.2,-3.2,vRk.z)); du=mix(du,du*1.25,ks(.55,gr(vec2(X*1.3,vRk.z*3.5)))*.6); c=mix(du,c,max(ust,1.-step(vRk.z,-.25)));` });
    const o = m.onBeforeCompile; m.onBeforeCompile = s => { o(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rk; varying vec3 vRk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRk=rk;'); }; const a = m.customProgramCacheKey; m.customProgramCacheKey = () => a() + 'mrkz'; return m; };
  const mKaya = (a, b, ek) => boya({ isl: .12, yum: .12, bas: DUVAR, desen: `
      float n1=gr(p.xy*2.2+p.z*1.7+4.), n2=gr(p.zy*5.+p.x*3.); c=mix(${b},${a},smoothstep(.2,.8,n1)); c=mix(c,c*1.18,ks(.66,n2)*.6);
      vec3 u=normalize(p); c=mix(c,krater(c,vec2(atan(u.z,u.x)*1.9+7.,asin(clamp(u.y,-1.,1.))*1.9+7.),.92,.42,3.),1.-smoothstep(.72,.86,abs(u.y))); ${ek || ''}` });
  /* ---------- biçimler ---------- */
  function yumruk(t, e, w, h, ez) {                                    // yumuşak boğumlu taş: küre + gürültü; dikiş birleşik
    const g = new THREE.SphereGeometry(1, w || 20, h || 14), p = g.attributes.position; e = e || .2;
    for (let i = 0; i < p.count; i++) { v1.fromBufferAttribute(p, i); const k = 1 + e * (sin(v1.x * 2.3 + t) * sin(v1.y * 2.1 + t * 1.7) * .9 + sin(v1.z * 2.9 + t * 2.3 + v1.x) * .6 + .35 * sin(v1.x * 5 + v1.y * 4 + t)); if (ez) { const m = (v) => Math.sign(v) * Math.pow(abs(v), ez); v1.set(m(v1.x), m(v1.y), m(v1.z)); } p.setXYZ(i, v1.x * k, v1.y * k, v1.z * k); }
    return dikis(g);
  }
  function dikis(g) { g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, M = new Map(); for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 2e3)).join(); let o = M.get(a); if (!o) M.set(a, o = V()); o.x += n.getX(i); o.y += n.getY(i); o.z += n.getZ(i); } for (let i = 0; i < p.count; i++) { const o = M.get([p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 2e3)).join()); v1.copy(o).normalize(); n.setXYZ(i, v1.x, v1.y, v1.z); } return g; }
  function birles(L) { const P = [], N = [], I = []; L.forEach(([g, m]) => { const b = P.length / 3; g = g.clone().applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); } const x = g.index; for (let i = 0; i < (x ? x.count : p.count); i++) I.push(b + (x ? x.getX(i) : i)); }); const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.Float32BufferAttribute(a, k); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('uv', F(new Array(P.length / 3 * 2).fill(0), 2)); g.setIndex(I); return g; }
  function kristalGeo() {                                              // üç uçlu buz kristali (altıgen, uçları sivri)
    const tek = (r, h) => { const P = [], I = []; const kat = [[0, r * .72], [h * .62, r], [h, 0]], n = 6; for (let j = 0; j < n; j++) { const a = j / n * 2 * PI, b = (j + 1) / n * 2 * PI; const q = (k, w) => [cos(w) * kat[k][1], kat[k][0], sin(w) * kat[k][1]]; const y = (...L) => { const o = P.length / 3; L.forEach(p => P.push(...p)); for (let i = 1; i < L.length - 1; i++) I.push(o, o + i + 1, o + i); }; y(q(0, a), q(0, b), q(1, b), q(1, a)); y(q(1, a), q(1, b), [0, h, 0]); y([0, 0, 0], q(0, b), q(0, a)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const M = (x, rz, rx) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(x, 0, 0); return birles([[tek(.27, 1.05), M(0, 0, 0)], [tek(.19, .72), M(-.14, .55, .15)], [tek(.19, .66), M(.14, -.6, .1)], [tek(.15, .5), M(0, .1, .75)]]);
  }
  /* örnekli havuz: her kare baştan doldurulur */
  function havuz(grup, geo, mat_, n, kalin) { const a = new THREE.InstancedMesh(geo, mat_, n); a.frustumCulled = false; a.count = 0; a.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (kalin) MV.konturEkle(a, kalin); grup.add(a); return { a, i: 0, bas() { this.i = 0; }, koy(m) { if (this.i < n) a.setMatrixAt(this.i++, m); }, bit() { a.count = this.i; a.instanceMatrix.needsUpdate = true; } }; }
  /* zemin parçası: [a..b] satırları, yarık kenarları yuvarlak ve dalgalı */
  function zemin(a, b, mal, dik0, dik1, sik) {
    const nx = 60, X = 19.5, P = [], C = [], I = [], S = [], s0 = (a - .5) * H, s1 = (b + .5) * H, n = max(2, Math.round((s1 - s0) / H * (sik || 2)));
    if (dik0) S.push([s0 + .16, -4.2], [s0 + .06, -1.2], [s0, -.3], [s0 + .03, -.1]); for (let i = 0; i <= n; i++) S.push([kar(s0 + (dik0 ? .2 : 0), s1 - (dik1 ? .2 : 0), i / n), 0]); if (dik1) S.push([s1 - .03, -.1], [s1, -.3], [s1 - .06, -1.2], [s1 - .16, -4.2]);
    S.forEach(([s, y]) => { for (let i = 0; i <= nx; i++) { const x = (i / nx * 2 - 1) * X; let d = s; if (dik0 && s < s0 + .5) d += .34 * (gr(x * 1.1, a * 3.7) - .5); if (dik1 && s > s1 - .5) d += .34 * (gr(x * 1.1, b * 5.1) - .5); kon(v1, x, (y < -1 ? 0 : yer(x, d)) + y, d); P.push(v1.x, v1.y, v1.z); const r = B.L[Math.round(d / H)]; C.push(r && r.t === 'k' ? 1 : 0, 0, y); } });
    const w = nx + 1; for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < nx; i++) { const k = j * w + i; I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2)); g.setAttribute('rk', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mal); m.frustumCulled = false; m.userData.s = [s0, s1]; return m;
  }
  /* ---------- gökyüzü: yıldızlar, bulutsu, yüzlü dev Güneş, uzak dağlar ---------- */
  const GOK_F = `
  uniform vec4 uG; uniform vec4 uY; uniform float uT,uA,uHiz; varying vec2 vU;
  float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ return gr(p)*.55+gr(p*2.1+7.)*.3+gr(p*4.3+3.)*.15; } vec3 R(float r,float g,float b){ return vec3(r,g,b)/255.; }
  float ed(float d){ return clamp(.5-d/fwidth(d),0.,1.); }
  void main(){ vec2 p=(vU-.5)*vec2(uA,1.); vec2 g=p-uG.xy; float d=length(g), an=atan(g.x,g.y), r=uG.z;
    vec3 c=mix(R(58.,30.,120.),R(22.,14.,66.),smoothstep(.12,.55,p.y)); float n=fb(p*3.2+vec2(uT*.006,2.)); c=mix(c,R(140.,58.,170.),smoothstep(.45,.8,n)*.55); c=mix(c,R(40.,110.,190.),smoothstep(.55,.85,fb(p*2.4+19.))*.35);
    for(int k=0;k<2;k++){ float o=k==0?26.:13.; vec2 q=p*o+float(k)*7.3, i=floor(q); float h=hs(i); vec2 m=i+.2+.6*vec2(hs(i+3.),hs(i+5.)); vec2 e=q-m; float w=.6+.4*sin(uT*(1.+3.*h)+h*40.); float s=smoothstep(.10*(k==0?1.:.9),.0,length(e)); if(k==1) s=max(s,smoothstep(.05,0.,abs(e.x)*abs(e.y)*30.+length(e)*.12)); c+=step(.62,h)*s*w*mix(vec3(1.,.85,.7),vec3(.75,.85,1.),hs(i+9.)); }
    /* taç ve ışınlar */
    float ta=exp(-max(d-r,0.)*(5.2)); float is=.5+.5*sin(an*9.+uT*.35+sin(an*4.-uT*.2)*1.4); c=mix(c,R(255.,120.,60.),ta*.75); c=mix(c,R(255.,196.,90.),exp(-max(d-r,0.)*13.)*.9); c+=R(255.,170.,80.)*is*.24*exp(-max(d-r,0.)*3.4);
    /* alev dilleri */
    float al=r*(1.045+.035*sin(an*13.+uT*1.6)+.03*sin(an*7.-uT*1.1)+.05*pow(gr(vec2(an*5.,uT*.7)),2.)); c=mix(c,R(43.,21.,64.),ed(d-al-.0035)*.85); c=mix(c,R(255.,138.,40.),ed(d-al)); c=mix(c,R(255.,178.,54.),ed(d-al*.965));
    if(d<r*1.02){ float yu=d/r; vec3 s=mix(R(255.,236.,130.),R(255.,186.,58.),smoothstep(.25,1.,yu)); float b=fb(g*13./max(r,.1)*.35+vec2(uT*.05,-uT*.03)); s=mix(s,R(255.,150.,44.),smoothstep(.5,.72,b)*.55); s=mix(s,R(255.,250.,200.),smoothstep(.62,.8,fb(g*22.+uT*.06))*.5); c=mix(c,s,ed(d-r)); }
    /* yüz: iri gözler Feza'yı izler */
    float yz=r*.26, gy=uY.w*r; vec2 G0=g-vec2(0.,gy); float M=1.-uY.z; for(int k=0;k<2;k++){ float y=k==0?-1.:1.; vec2 e=G0-vec2(y*r*.34,0.); vec2 E=e/vec2(1.,1.18*max(M,.06)); float de=length(E)-yz; c=mix(c,R(43.,21.,64.),ed(de-.0055)); c=mix(c,vec3(1.),ed(de)); 
      if(M>.2){ vec2 b=e-uY.xy*yz*.42; float di=length(b)-yz*.60; c=mix(c,R(150.,60.,20.),ed(di)*ed(de)); c=mix(c,R(226.,110.,30.),ed(di+yz*.09)*ed(de)*smoothstep(.02,-.04,b.y)); c=mix(c,R(43.,21.,64.),ed(length(b)-yz*.36)*ed(de)); c=mix(c,vec3(1.),ed(length(b-vec2(-.18,.24)*yz)-yz*.17)); c=mix(c,vec3(1.),ed(length(b-vec2(.2,-.2)*yz)-yz*.08)); }
      vec2 ka=e-vec2(0.,yz*(1.62+uHiz*.12)); ka.y+=ka.x*ka.x*9.*.6/ max(r,.1)*.35+y*ka.x*(.10+uHiz*.22); float dk=max(abs(ka.y)-yz*.13,abs(ka.x)-yz*.62); c=mix(c,R(190.,72.,20.),ed(dk));
      c=mix(c,R(255.,110.,90.),smoothstep(yz*.75,0.,length((G0-vec2(y*r*.60,-r*.33))*vec2(1.,1.4)))*.55); }
    vec2 ag=(G0-vec2(0.,-r*.33))/r; float ac=.10+.10*uHiz; float gl=max(length(ag*vec2(1.,1.))-.26,ag.y+.0); c=mix(c,R(43.,21.,64.),ed(gl*r-.005)); c=mix(c,R(170.,40.,50.),ed(gl*r)); c=mix(c,R(255.,130.,120.),ed((length(ag-vec2(0.,-.24))-.13)*r)*ed(gl*r));
    /* uzak dağlar */
    float px=p.x+uY.x*.01, h1=uG.w+.045+.05*gr(vec2(px*5.+3.,1.))+.022*gr(vec2(px*17.,4.))-px*px*.10; c=mix(c,mix(R(150.,66.,120.),R(255.,140.,80.),exp(-abs(px-uG.x)*3.5)),ed(p.y-h1)); 
    float h2=uG.w+.008+.05*gr(vec2(px*6.5+31.,2.))+.016*gr(vec2(px*22.,9.))-px*px*.14; c=mix(c,R(255.,196.,120.),ed(p.y-h2-.004)*.8); c=mix(c,mix(R(84.,44.,112.),R(170.,74.,90.),exp(-abs(px-uG.x)*3.)),ed(p.y-h2)); 
    gl_FragColor=vec4(c,1.); }`;
  /* ---------- Feza'nın bu oyuna özel hareketleri ---------- */
  function hareketler() {
    if (!window.HAREKET || !HAREKET.ekle || hareketler.t) return; hareketler.t = 1;
    HAREKET.ekle('merkur_yay', { sure: .56, dongu: true, gec: .07, f(h, p) { const a = sin(2 * PI * p), b = abs(a); h.ky = -.045 + .035 * b; h.gpit = .10; h.lx = h.rx = .5; h.ly = h.ry = -.42; h.lz = .42 + .2 * a; h.rz = .42 - .2 * a; h.lb = h.rb = .7; h.alx = .16; h.arx = -.16; h.gul = .8; h.grol = .05 * a; h.brol = -.05 * a; h.kuyruk = 1; h.kulak = .4 * b; } });
    HAREKET.ekle('merkur_hop', { sure: .30, uzay: true, gec: .025, f(h, p, t, v) { const a = sin(PI * min(1, p * 1.04)), d = (v && v.don) || 0; h.lx = .55 + .35 * a; h.rx = .55 + .35 * a; h.ly = h.ry = -.7 + 1.45 * a; h.lz = h.rz = .15 + .2 * a; h.aly = -1 + .50 * a; h.ary = -1 + .34 * a; h.alz = .30 * a; h.arz = -.24 * a; h.alx = .12; h.arx = -.12; h.alp = h.arp = .5 * a; h.pit = .10 * a; h.rol = -.22 * d * a; h.gul = 1; h.cene = .35 * a; h.kas = .4; h.kulak = a; h.kuyruk = 1; } });
    HAREKET.ekle('merkur_sicak', { sure: .30, dongu: true, uzay: true, gec: .04, f(h, p) { const a = sin(2 * PI * p); h.lx = h.rx = .42; h.ly = h.ry = -.80; h.lz = h.rz = -.32; h.lb = h.rb = .8; h.aly = -1 + .45 * max(0, a); h.ary = -1 + .45 * max(0, -a); h.alz = .35 * max(0, a); h.arz = .35 * max(0, -a); h.pit = .12; h.yaw = .28 * a; h.cene = .8; h.sas = .8; h.kas = 1; h.gul = .3; h.yanak = 1; h.kulak = 1; } });
    HAREKET.ekle('merkur_dal', { sure: 1.2, uzay: true, gec: .1, tut: true, f(h, p) { const a = yum(0, .25, p), b = yum(.35, .7, p); h.lx = h.rx = .30 - .15 * b; h.ly = h.ry = -.5 + 1.55 * max(a, b); h.lz = h.rz = .2; h.aly = h.ary = -1 + .35 * a * (1 - b); h.alp = h.arp = .8 * b; h.alx = .08; h.arx = -.08; h.gul = 1; h.cene = .6; h.kas = .6; } });
  }

  /* ================================================================== BÖLÜM ================================================================== */
  const KZ = 38, KV = 2.3, YAVAS = [.15, .25, .4], HIZLI = [1.7, 1.5, 1.3], TUTAR = [1.8, 1.3, .8];   // gezi satırı, hızı (satır/sn); yol açık/kapalıyken engel hızı; erken dokunuş kaç sn akılda
  const AYAR = [
    { n: 52, v0: .76, v1: 1.18, top: 36, hedef: [38, 70], pay: 52, dal: 0, uyari: 3.6, dok: 2, kaya: [1.05, 1.7], kopru: [.45, .85], uzun: 2.9 },
    { n: 53, v0: .84, v1: 1.28, top: 38, hedef: [38, 72], pay: 56, dal: 0, uyari: 2.6, dok: 2, kaya: [1.2, 1.95], kopru: [.6, 1.05], uzun: 2.6, isin: 1 },
    { n: 54, v0: .90, v1: 1.32, top: 42, hedef: [34, 74], pay: 64, dal: 0, uyari: 2.2, dok: 2, kaya: [1.35, 2.25], kopru: [.7, 1.2], uzun: 2.4, isin: 1, cift: 1 }];
  function bolum(y) {
    const A = AYAR[y.kademe] || AYAR[0], rn = y.rnd || MV.rnd, L = [], K = [], zor = kis(y.zor || 0, -2, 6), hz = 1 + .045 * zor; let n = A.n, c = 3, r = 0, son = '', sinyal = 0, kzN = 0; const n0 = n;
    const ek = o => { o.r = L.length; L.push(o); return o; }, tas = (yolK, adet) => { const T = []; for (let i = 0; i < 20 && T.length < adet; i++) { const k = Math.floor(rn() * SUT); if (yolK.indexOf(k) < 0 && T.indexOf(k) < 0) T.push(k); } return T; };
    const yurut = e => { let k = 0; if (rn() < .62) k = (rn() < .5 ? -1 : 1) * (rn() < .3 && e > .3 ? 2 : 1); c = kis(c + k, 1, 5); if (rn() < .12) c = kis(c + (c < 3 ? 1 : -1), 0, 6); return c; };
    let dalN = 0; const kr = (rr, kk, d) => K.push({ r: rr, x: sx(kk), k: kk, al: false, t: 0, d: d || (L[rr] && L[rr].t === 'k' && rr > 13 && rn() < .5 ? 3 : 1) });
    ek({ t: 'b' }); ek({ t: 'b' }); ek({ t: 'b' }); kr(2, 3); ek({ t: 'b' }); ek({ t: 't', T: [1, 5] }); c = 4; kr(4, 4); ek({ t: 'b' }); ek({ t: 'b' }); kr(6, 4);
    const kayaS = (e, yon) => { const v = kar(A.kaya[0], A.kaya[1], e * .7 + rn() * .3) * H * hz, a = rn() < .45 && e > .15 ? 3 : 2; return ek({ t: 'k', v: v * (yon || (rn() < .5 ? -1 : 1)), a, f: rn() * 18, b: .60 + .12 * rn(), dur: 0 }); };
    const kopS = (e, yon) => ek({ t: 'y', v: kar(A.kopru[0], A.kopru[1], e) * H * hz * yon, a: 2, f: rn() * 14, u: A.uzun * (1 - .1 * e) * H / 2, bat: 0 });
    while (L.length < n) {
      const i = L.length, e = i / n; let z = rn(), t = i < 10 ? 'k' : i < 17 ? 't' : i < 21 ? 'y' : z < .30 ? 'k' : z < .52 ? 'y' : z < .70 ? 'kk' : z < .82 ? 't' : A.isin && sinyal ? (z < .93 ? 'i' : 'yy') : (z < .93 ? 'yy' : 'tt');
      if (t === son && i > 20) t = t === 'k' ? 'y' : 'k'; if (i >= 26 && dalN < A.dal && i >= 26 + dalN * (n - 28) / A.dal) { t = 'dal'; dalN++; } else if (A.isin && i > 35 && !sinyal) { t = 'i'; sinyal = 1; } if (kzN < 2 && i >= (kzN ? n0 * .72 + KZ : n0 * .40)) { // kaya gezisi: yıldız kolları gibi kıvrılan kristal yolu
        kzN++; n += KZ; const f = rn() * 6, w = kzN > 1 ? .30 : .24; for (let q = 0; q < KZ; q++) { const o = ek({ t: 'b', kz: kzN }), k = 3 + Math.round(2.5 * sin(q * w + f)); if (q > 2 && q % 3 === 0 && q < KZ - 2) kr(o.r, k, q % 9 === 0 ? 3 : 1); if (q > 5 && q % 4 === 2) o.T = [0, 1, 2, 3, 4, 5, 6].filter(m => rn() < .4 && abs(m - k) > (rn() < .4 ? 0 : 1)); } c = 3; son = 'kiz'; ek({ t: 'b' }); ek({ t: 'b' }); continue; }
      son = t; const y0 = rn() < .5 ? -1 : 1;
      if (t === 'k') { kayaS(e); if (rn() < .6) kr(i, yurut(e)); }
      else if (t === 'kk') { kayaS(e, y0); if (A.cift) { ek({ t: 'k', v: L[i].v * -1.15, a: 2, f: rn() * 18, b: .62, dur: 0 }); kr(i, yurut(e)); } else { ek({ t: 'b' }); kr(i + 1, yurut(e)); kayaS(e, -y0); } }
      else if (t === 'dal') { c = kis(c + y0, 1, 5); const T = [c - 1, c + 1 > 5 ? 0 : c + 2, c > 2 ? 0 : 6].filter((k, j, a) => k >= 0 && k <= 6 && k !== c && a.indexOf(k) === j); ek({ t: 't', T, dal: 1 }); ek({ t: 'b', G: T }); kr(i + 1, T[Math.floor(rn() * T.length)], 3); }
      else if (t === 'y') { const w = kopS(e, y0); if (rn() < .45 && i > 21) K.push({ r: i, x: 0, k: 3, al: false, t: 0, d: 3, kop: Math.floor(rn() * w.a) }); }
      else if (t === 'yy') { kopS(e, y0); kopS(e, -y0); }
      else if (t === 'i') { const tk = sinyal === 1 ? 1 : 2; sinyal = 2; for (let k = 0; k < tk; k++) { ek({ t: 'i', f: rn() * 3, x: 0, w: H * 1.55, say: Math.floor(rn() * 9) }); if (!k) kr(i, yurut(e)); } }
      else { const o = c; yurut(e); const Y = []; for (let k = min(o, c); k <= max(o, c); k++) Y.push(k); ek({ t: 't', T: tas([c], 3 + (e > .4 ? 1 : 0)) }); kr(i, c); if (t === 'tt') { ek({ t: 'b' }); yurut(e); ek({ t: 't', T: tas([c], 4) }); kr(i + 2, c); } }
      const ara = e < .5 ? 2 : rn() < .5 ? 1 : 2; for (let k = 0; k < ara; k++) { ek({ t: 'b', T: null }); if (k === 0 && rn() < .72) kr(L.length - 1, yurut(e)); }
    }
    while (L.length < n + 1) ek({ t: 'b' }); const fin = L.length; c = 3; for (let i = 0; i < 10; i++) { const o = ek(i === 3 || i === 6 ? { t: 't', T: i === 3 ? [0, 1, 5, 6] : [0, 1, 2, 6] } : { t: 'b' }); if (i > 0 && i % 2 === 0) c = i === 4 ? 2 : i === 6 ? 4 : i === 8 ? 3 : 4; if (i > 0) kr(o.r, c); } const N = L.length - 1; for (let i = 0; i < 3; i++) ek({ t: 'b' });
    const kzK = K.filter(k => L[k.r].kz), TOP = A.top + kzK.length, PAY = A.pay + kzK.reduce((a, k) => a + k.d, 0);
    [.17, .40, .66, .84].forEach(o => { for (let i = Math.round(fin * o); i < fin - 8; i++) if (L[i].t === 'b' && L[i].p === undefined && !L[i].G && !L[i].kz && !K.some(k => k.r === i) && L[i - 1].t !== 'y' && !L.slice(i, i + 6).some(r => r.dal)) { const e = K.filter(k => k.r < i).pop(); L[i].p = kis((e ? e.k : 3) + (rn() < .5 ? -1 : 1), 1, 5); break; } });
    for (let g = 0; K.length > TOP && g < 99; g++) { const i = 3 + Math.floor(rn() * (K.length - 13)); if (K[i].d < 3 && !L[K[i].r].kz) K.splice(i, 1); } for (let i = 5; K.length < TOP && i < fin; i++) if (L[i].t === 'b' && !L[i].kz && !L[i].G && L[i].p === undefined && !K.some(k => k.r === i)) { const e = K.filter(k => k.r < i).pop(); K.push({ r: i, x: sx(e.k), k: e.k, al: false, t: 0, d: 1 }); K.sort((a, b) => a.r - b.r); }
    { let v = K.reduce((a, k) => a + k.d, 0); const W = K.filter(k => k.r > 13 && k.r < fin && k.kop === undefined && !L[k.r].G && !L[k.r].kz); W.sort((a, b) => (L[b.r].t === 'k' ? 1 : 0) - (L[a.r].t === 'k' ? 1 : 0)); for (const k of W) if (v < PAY - 1 && k.d === 1) { k.d = 3; v += 2; } for (const k of W.reverse()) if (v > PAY && k.d === 3) { k.d = 1; v -= 2; } }
    return { L, K, N, fin, A, hz, ks: N * H + KR + 1.0, toplam: K.reduce((a, k) => a + (k.d || 1), 0) };
  }

  /* ================================================================== OYUN ================================================================== */
  let G = null;                                                        // sahne
  const cal = (y, a, o) => { try { y.cal && y.cal(a, o); } catch (e) { MV.hata(e, 'merkur ses'); } }, efe = (ad, x, yy, s, o) => { const E = window.EFEKT; if (E && E[ad]) try { E[ad](dunya(v3, x, yy, s), o || {}); } catch (e) { MV.hata(e, 'merkur efekt'); } };
  const dunya = (v, x, yy, s) => { G.T.updateMatrixWorld(); return kon(v, x, yy, s).applyMatrix4(G.T.matrixWorld); };
  async function kur(y) {
    hareketler(); const g = y.grup, T = new THREE.Group(); T.position.y = -R; g.add(T); G = { T, y, g, parca: [] };
    G.mz = mZemin(); await MV.nefes();
    const dip = new THREE.Mesh(new THREE.CylinderGeometry(R - 3.4, R - 3.4, 22, 72, 1, true), MV.boya({ isl: 0, yum: .3, ortam: false, desen: 'c=mix(R(40.,22.,86.),R(24.,12.,60.),gr(p.xy*.8+p.z)); c+=R(120.,60.,190.)*.10*ks(.6,gr(vec2(p.x*.7,atan(p.y,p.z)*9.)));duz=1.;' })); dip.rotation.z = PI / 2; T.add(dip);
    const kG = [yumruk(1.3, .17), yumruk(4.1, .15), yumruk(11.3, .16)]; await MV.nefes();
    const tasM = mKaya('R(170.,156.,206.)', 'R(112.,98.,166.)'), yanM = mKaya('R(120.,104.,170.)', 'R(76.,60.,128.)'), kayaM = mKaya('R(226.,150.,120.)', 'R(166.,84.,104.)', 'float sar=ks(.80,abs(sin(atan(u.y,u.x)*1.5+u.z*2.)));c=mix(c,R(255.,206.,150.),sar*.75);');
    G.yan = [havuz(T, kG[0], yanM, 40, 5), havuz(T, kG[2], yanM, 40, 5)]; G.tas = [havuz(T, kG[1], tasM, 24, 6), havuz(T, kG[2], tasM, 24, 6)]; G.kaya = havuz(T, yumruk(2.2, .09, 24, 16), kayaM, 28, 7); await MV.nefes();
    G.kop = havuz(T, yumruk(5.5, .05, 26, 16, .55), mKaya('R(214.,204.,244.)', 'R(160.,148.,214.)', 'c=mix(c,R(246.,240.,255.),ks(.62,u.y+.1*gr(p.xz*4.))*.55); c=mix(c,R(110.,92.,176.),ks(.15,-u.y));'), 12, 7);
    G.buzM = boya({ isl: .9, yum: .1, desen: 'c=mix(R(70.,190.,245.),R(206.,252.,255.),smoothstep(-.05,.95,p.y+.12*vNo.x)); c=mix(c,vec3(1.),ks(.55,vNo.x*.6+vNo.y*.5)*.65); c=mix(c,R(120.,150.,255.),ks(.35,-vNo.x*.8+vNo.z*.2)*.45);' });
    const kg = kristalGeo(); G.buz = havuz(T, kg, G.buzM, 44, 6); G.kbuz = havuz(T, kg, G.buzM, 40, 5); await MV.nefes();
    const dT = isikDoku([[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]), gT = isikDoku([[0, 'rgba(255,255,255,1)'], [.6, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]); G.dokular = [dT, gT];
    const yat = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2); G.golge = havuz(T, yat, new THREE.MeshBasicMaterial({ map: gT, color: '#1a0b3c', transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), 90); G.golge.a.renderOrder = 1;
    { const pr = [[.30, -.02], [.44, .10], [.56, .20], [.66, .19], [.80, .06], [.92, -.05]].reverse().map(a => new THREE.Vector2(a[0], a[1])), lg = dikis(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(14), 28)); G.agiz = havuz(T, lg, mKaya('R(222.,210.,250.)', 'R(150.,136.,206.)', 'c=mix(c,R(120.,238.,255.),1.-smoothstep(.40,.60,length(p.xz)));'), 4, 6); G.agizI = havuz(T, new THREE.CircleGeometry(.46, 24).rotateX(-PI / 2), MV.boya({ isl: 0, ortam: false, u: { uZ: U.uZ }, desen: 'float l=length(p.xz),a=atan(p.z,p.x); c=mix(R(236.,255.,255.),R(60.,190.,245.),ks(.5,fract(l*4.4-uZ*1.6+a*.159)));duz=1.;' }), 4); }
    { const hk = (r1, r2) => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); [[22, '#2b1540'], [15, r1], [6, r2]].forEach(a => { q.lineWidth = a[0]; q.strokeStyle = a[1]; q.beginPath(); q.arc(64, 64, 48, 0, 7); q.stroke(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; G.dokular.push(t); return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -9 }); };
      G.git = havuz(T, yat, hk('#ffc21f', '#fff3a6'), 12); G.kac = havuz(T, yat, hk('#ff5a2a', '#ffb067'), 10); G.git.a.renderOrder = G.kac.a.renderOrder = 3; }
    G.siper = havuz(T, yat, new THREE.MeshBasicMaterial({ map: gT, color: '#231a66', transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -5 }), 12); G.siper.a.renderOrder = 1;
    G.altin = havuz(T, kg, boya({ isl: .9, yum: .1, desen: 'c=mix(R(255.,150.,30.),R(255.,232.,110.),smoothstep(-.05,.95,p.y+.12*vNo.x)); c=mix(c,vec3(1.,.98,.85),ks(.55,vNo.x*.6+vNo.y*.5)*.7); c=mix(c,R(240.,110.,40.),ks(.35,-vNo.x*.8+vNo.z*.2)*.45);' }), 20, 6);
    G.hale = havuz(T, yat, new THREE.MeshBasicMaterial({ map: dT, color: '#7feaff', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), 44); G.hale.a.renderOrder = 2;
    /* gün çizgisinin alev perdesi */
    { const P = [], UV = [], I = [], n = 90; for (let i = 0; i <= n; i++) for (let j = 0; j < 2; j++) { const x = (i / n * 2 - 1) * 17; P.push(x, inis(x) + j * 1.9 - .15, -j * .55); UV.push(x, j); } for (let i = 0; i < n; i++) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); q.setIndex(I);
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uZ: U.uZ, uG: { value: 1 }, uK: { value: 0 } }, vertexShader: 'varying vec2 v; uniform float uZ; void main(){ v=uv; vec3 p=position; float d=.34*sin(uv.x*1.1+uZ*1.7)+.2*sin(uv.x*2.7-uZ*2.3); p.z+=d; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
        fragmentShader: 'varying vec2 v; uniform float uZ,uG,uK; float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); } void main(){ float a=gr(vec2(v.x*1.5+sin(uZ+v.x)*.2,v.y*1.6-uZ*2.6)), b=gr(vec2(v.x*3.4,v.y*3.-uZ*4.4)); float h=.30+.62*(a*.65+b*.35); float k=h-v.y*(1.05-.25*uG); float w=fwidth(k)+.004; float o=smoothstep(-w,w,k), i=smoothstep(-w,w,k-.16), z=smoothstep(-w,w,k-.31); vec3 c=mix(vec3(1.,.42,.13),vec3(1.,.70,.18),i); c=mix(c,vec3(1.,.95,.62),z); if(uK>0.&&abs(v.x)<uK) discard; gl_FragColor=vec4(c,o*(.88-.35*v.y)*smoothstep(17.,12.,abs(v.x))); }' });
      G.alev = new THREE.Mesh(q, m); G.alev.frustumCulled = false; G.alev.renderOrder = 3; const h = G.alevT = new THREE.Group(); G.alev.position.y = R; h.add(G.alev); T.add(h); }
    /* ışık şeritlerinin huzmeleri */
    { const q = new THREE.PlaneGeometry(2, 1, 1, 1).translate(0, .5, 0); G.huz = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uZ: U.uZ, uW: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; vec3 p=position; p.x*=1.+.25*p.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'varying vec2 v; uniform float uZ,uW; void main(){ float x=v.x*2.-1.; float k=(1.-smoothstep(.55,1.,abs(x)))*pow(1.-v.y,1.5)*(.75+.25*sin(v.x*23.+uZ*2.)*sin(v.x*11.-uZ*1.3)); gl_FragColor=vec4(vec3(1.,.72,.30)*k*uW*.5,1.); }' })); m.frustumCulled = false; m.renderOrder = 5; m.matrixAutoUpdate = false; m.visible = false; T.add(m); G.huz.push(m); } }
    /* köz tanecikleri */
    { const n = 70, q = new THREE.BufferGeometry(), P = new Float32Array(n * 3); q.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); G.koz = new THREE.Points(q, new THREE.PointsMaterial({ map: dT, size: .3, color: '#ffc257', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); G.koz.frustumCulled = false; G.koz.renderOrder = 4; g.add(G.koz); G.kozD = []; for (let i = 0; i < n; i++) G.kozD.push({ x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, o: 0 }); }
    G.gok = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { uG: { value: new THREE.Vector4(.3, .2, .3, .2) }, uY: { value: new THREE.Vector4(0, 0, 0, .3) }, uT: U.uZ, uA: { value: 1.33 }, uHiz: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy*2.,.9999,1.); }', fragmentShader: GOK_F })); G.gok.frustumCulled = false; G.gok.renderOrder = -10; g.add(G.gok);
    /* yolcular */
    G.F = yolcu('feza', y.k && y.k.feza, FB); G.B = yolcu('bilbo', y.k && y.k.bilbo, .98); T.add(G.F.t, G.B.t);
  }
  function isikDoku(D) { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), a = q.createRadialGradient(32, 32, 0, 32, 32, 32); D.forEach(d => a.addColorStop(d[0], d[1])); q.fillStyle = a; q.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  function yolcu(ad, k, o) { const t = new THREE.Group(), i = new THREE.Group(); t.add(i); let sahip = !k; if (!k && window.KARAKTER) k = KARAKTER.olustur(ad, 'uzay', {}); if (k) { i.add(k.grup); k.grup.position.set(0, 0, 0); k.grup.rotation.set(0, 0, 0); k.grup.visible = true; } return { t, i, k, sahip, o, egil: .24, x: 0, y: 0, s: 0, ez: 0, ev: 0, yon: 0 }; }
  function yolcuKoy(p, dt) { // ezilme yayı + yer
    p.ev += (-p.ez * 340 - p.ev * 17) * dt; p.ez += p.ev * dt; const e = kis(p.ez, -.38, .34); p.t.rotation.x = p.s / R; p.i.position.set(p.x, R + p.y + inis(p.x), 0); p.i.scale.set(p.o * (1 - e * .55), p.o * (1 + e), p.o * (1 - e * .55)); p.i.rotation.set((p.takla || 0) - (p.egil || 0), 0, -p.x / RX); if (p.k) { p.k.grup.rotation.y = yak(p.k.grup.rotation.y, p.yon, 14, dt); p.k.guncelle(dt, 0, 0); }
  }
  const anim = (p, a, o) => { if (p.k) p.k.anim(a, o || {}); }, duygu = (p, d) => { if (p.k && p.k.duygu) p.k.duygu(d); };

  function zeminKur() { G.parca.forEach(m => { G.T.remove(m); m.geometry.dispose(); }); G.parca = []; let a = -14; const L = B.L; for (let i = 0; i <= B.N + 1; i++) { const yr = L[i].t === 'y'; if (yr) { if (a <= i - 1) ekle(a, i - 1); a = i + 1; } } ekle(a, B.N + 16, 5); function ekle(p, q, sik) { const m = zemin(p, q, G.mz, p > -14, q < B.N, sik); G.T.add(m); G.parca.push(m); } }
  function kamera(y) {
    const en = MV.en || innerWidth, boy = MV.boy || innerHeight, a = en / boy; if (G.kA === a) return; G.kA = a; const fov = 40, k = max(boy < 500 ? 1.1 : 1, 11.6 / (10.9 * a)); const d = 14.4 * k, ac = 35 * PI / 180, bx = V(0, d * sin(ac), d * cos(ac)), rr = Math.hypot(bx.y + R, bx.z), egim = Math.atan2(bx.y + R, bx.z) - Math.asin(R / rr) + Math.atan(.5 * Math.tan(fov / 2 * PI / 180)), bk = V(0, -sin(egim), -cos(egim)).add(bx);
    G.ufuk = (() => { const r = Math.hypot(bx.y + R, bx.z), t = Math.asin(R / r), m = Math.atan2(bx.y + R, bx.z), u = m - t; return Math.tan(egim - u) / Math.tan(fov / 2 * PI / 180) / 2; })();
    G.kon = bx; G.bak = bk; G.egim = egim; G.fov = fov;
    if (window.KAMERA && KAMERA.kur && !KAMERA.yedek) KAMERA.kur({ fov, konum: [bx.x, bx.y, bx.z], bak: [bk.x, bk.y, bk.z], yay: 0 }); else { const c = SAHNE.kamera; c.fov = fov; c.position.copy(bx); c.lookAt(bk); c.updateProjectionMatrix(); }
  }
  function basla(y) {
    B = bolum(y); zeminKur(); G.kA = 0; kamera(y); U.uKrS.value = B.ks; const F = G.F, b = G.B;
    Object.assign(G, { d: 'bekle', dt: 0, r: 0, x: 0, t: 0, ciz: -3.6, cv: 0, kristal: 0, sira: null, dokunma: 1.2, bos: 0, kopru: null, son: { r: 0, x: 0 }, tok: 0, buyuk: false, bitti: false, seri: 0, seriT: 9, sCam: 0, gokHiz: 0, kirp: 2, bilgi: 0, elT: 0, elKez: 0, sutunOgr: false, isYaz: 0, balonR: -1, balonAl: false, otoT: .4, otoH: null, donus: 0, kutla: 0, gunes: 0, ucus: [] });
    G.balonR = Math.round(B.fin * .56); while (B.L[G.balonR].t !== 'b' || B.L[G.balonR].G || B.L[G.balonR].kz || B.L[G.balonR].p !== undefined) G.balonR++; G.balonX = (y.rnd ? y.rnd() : .3) < .5 ? sx(1) : sx(5); G.bl = null; G.gosterdi = 0; G.enR = 0; G.sicakN = 0; G.kirildi = 0; G.B.son = 0; { const q = window.KAYIT && KAYIT.yer ? KAYIT.yer('merkur') : {}; G.ogren = !((q.oyun || 0) >= 2); G.ogrenK = G.ogren || !(q.yildiz && q.yildiz[y.kademe]); } G.ders = null; G.dersOldu = {}; G.hataN = {}; G.yine = {}; G.hatir = 0; G.neden = null; G.altinS = 0; G.saka = null; G.kT = 0; G.temiz = 0; G.temizK = 0; G.tempo = 1; G.girdiN = 0; G.bosN = 0; G.uyku = 0; G.geri = undefined; G.dal = null; G.dalN = 0; G.dalS = 0; G.bosta = 0; G.tutT = 0; G.bekH = null; G.kz = null; G.kzB = {}; U.uDal.value.set(-99, 0); G.gidik = 0; G.sicN = 0; G.elYan = 0; G.bekletme = 0;
    Object.assign(F, { x: 0, y: 0, s: 0, ez: 0, ev: 0, yon: 0, takla: 0 }); Object.assign(b, { x: sx(3), y: 0, s: 2.2 * H, ez: 0, ev: 0, h: null, r: 2, hedef: -1, yon: 0 }); anim(F, 'merkur_yay'); anim(b, 'dur'); duygu(F, 'mutlu'); U.uIsin.value.forEach(v => v.set(0, 0, -99, 0));
    if (MV.q.has('buyuk')) { G.r = B.fin - 5; while (B.L[G.r].t !== 'b') G.r--; F.s = G.r * H; G.sCam = F.s; G.ciz = G.r - 3; b.r = G.r + 2; b.s = b.r * H; G.son = { r: G.r, x: 0 }; B.K.forEach(k => { if (k.r < G.r) { k.al = true; k.t = 9; if (G.kristal < 13) G.kristal++; } }); }
    ciz(y, 0);
  }
  /* buz gölünde 1.35 kat yaklaş: yön aynı kalır */
  function yaklas() { if (!window.KAMERA || !KAMERA.hedef || KAMERA.yedek) return; const y = V().subVectors(G.bak, G.kon).normalize(), u = G.kon.length() / 1.35, h = V(0, -1.35, .9), k = h.clone().addScaledVector(y, -u); KAMERA.hedef({ konum: [k.x, k.y, k.z], bak: [k.x + y.x * u, k.y + y.y * u, k.z + y.z * u], sure: 1.1 }); }
  function ufukBul(c) { const Y = c.y + R, r = Math.hypot(Y, c.z), u = Math.atan2(Y, c.z) - Math.asin(min(.999, R / r)); return Math.tan(G.egim - u) / Math.tan(G.fov / 2 * PI / 180) / 2; }
  /* ---------- hareketli engellerin yeri ---------- */
  const mod = (a, b) => ((a % b) + b) % b;
  const kayaX = (r, i, t) => { const L = r.a === 3 ? 21 : 19; return mod(r.f + r.v * t + i * L / r.a, L) - L / 2; };
  const kopX = (r, i, t) => { const L = r.u * 2 * r.a + 5.0; return mod(r.f + r.v * t + i * L / r.a, L) - L / 2; };
  const zam = r => r.z === undefined ? (r.z = 0) : r.z;               // satırın kendi saati (çarpınca durur, geri teper)
  function isinDurum(r, t) { const p = mod(t + r.f, 3.0), k = Math.floor((t + r.f) / 3.0) + r.say; r.x = sx(1 + Math.floor(hs(k, r.r) * 4.99)); return p < 1.0 ? .3 * yum(0, .2, p) : p < 2.05 ? 1 : 0; }  // 1 sn uyarı, 1 sn ışık, 1 sn boş

  /* ---------- hop ---------- */
  function hop(y, dr, dk, zorla) {
    G.girdiN++; G.uyku = 0;
    if (G.d !== 'bekle') { if (/hop|firla|sersem|sicak|super/.test(G.d) && !G.bitti) G.sira = [dr, dk, .32]; return false; }
    const r = G.r + dr, L = B.L[r]; if (r < 0 || r > B.N || (dr < 0 && r < G.ciz + 1.1)) return tak(y, dr, dk);
    let x = G.x + dk * H; if (dr || !G.kopru) if (L.t !== 'y') x = sx(kis(Math.round(x / H) + 3, 0, SUT - 1)); if (dk && abs(x - G.x) < .2) return tak(y, dr, dk); if (abs(x) > 5.4 && L.t !== 'y') x = sx(x > 0 ? 6 : 0);
    if (L.T && L.T.some(k => abs(sx(k) - x) < .75)) { if (dr > 0 && !dk && y.yardim > .6) { const k = [1, -1].find(q => { const c = Math.round(x / H) + 3 + q; return c >= 0 && c < SUT && L.T.indexOf(c) < 0; }); if (k) return hop(y, 1, k); } return tak(y, dr, dk); }
    if (dr > 0 && !zorla && /k|y|i/.test(L.t) && !acik(y, r, x)) { G.bekH = { dk, t: TUTAR[y.kademe] }; return true; } G.bekH = null;
    G.d = 'hop'; G.dt = 0; G.h = { r0: G.r, x0: G.x, r1: r, x1: x, sure: abs(dk) > 1 ? .24 : dk ? .20 : .18, b: 1.05 + .2 * abs(dr) }; G.kopru = null; G.bos = 0; const F = G.F; F.yon = dk ? Math.sign(dk) * 1.15 : dr < 0 ? PI : 0; F.ez = .16; F.ev = 2; anim(F, 'merkur_hop', { don: Math.sign(dk) }); duygu(F, 'mutlu');
    G.seri = G.seriT < .75 ? min(G.seri + 1, 12) : 0; G.seriT = 0; cal(y, 'hop', { hiz: 1 + G.seri * .035, guc: .75 }); efe('toz', G.x, .05, G.r * H + .2, { renk: G.r - G.ciz < 1.2 ? '#ffc070' : '#c9bdf0', n: 5, boy: .28, hiz: 1.6 }); return true;
  }
  function tak(y, dr, dk) { G.d = 'tak'; G.dt = 0; G.tk = [dr, dk]; G.F.yon = dk * 1.1; anim(G.F, 'merkur_hop', { don: dk }); cal(y, 'boing', { guc: .5, hiz: 1.25 }); return true; }
  function kondu(y) {
    const h = G.h, r = h.r1, L = B.L[r], F = G.F; G.x = h.x1; G.r = r; F.ez = -.30; F.ev = -1.5;
    if (L.t === 'y') { let iyi = null, en = 9; for (let i = 0; i < L.a; i++) { const d = abs(kopX(L, i, zam(L)) - G.x); if (d < en) { en = d; iyi = i; } } if (en < L.u + [.75, .5, .32][y.kademe] + .5 * y.yardim) { const px = kopX(L, iyi, zam(L)); G.x = kis(G.x, px - L.u + .35, px + L.u - .35); G.kopru = { L, i: iyi, o: G.x - px }; L.bat = 1; } else return dus(y); }
    else { G.son.r = r; G.son.x = G.x; const q = B.L[r - 1] && TUR[B.L[r - 1].t]; if (q && G.d === 'hop' && !G.ders) G.hataN[q] = 0; }
    if (r === B.N && !G.bitti) return dalis(y);
    if (L.kz && !G.kzB[L.kz]) return gezi(y, L.kz);
    if (L.p !== undefined && abs(sx(L.p) - G.x) < .8 && !G.bitti) return firlat(y);
    G.d = 'bekle'; G.dt = 0; anim(F, 'merkur_yay'); F.yon = 0; efe('toz', G.x, .05, r * H, { renk: '#d8cff5', n: 4, boy: .22, hiz: 1.2 });
    topla(y); if (r > (G.enR || 0)) { G.enR = r; G.temiz++; if (G.temizK > 5) efe('kivilcim', G.x, .3, r * H, { renk: '#ffd23a', n: 5, boy: .26, hiz: 2 }); if (r % 6 === 0 && y.basari) y.basari(); }
    if (G.sira) { const s = G.sira; G.sira = null; hop(y, s[0], s[1]); }
  }
  /* kaya gezisi: Feza yuvarlanan kayanın üstünde koşar; parmak neredeyse oraya gider, önüne çıkan taşlar un ufak olur */
  function gezi(y, no) { const F = G.F; G.kzB[no] = 1; let e = G.r; while (B.L[e].kz === no) e++; G.d = 'gezi'; G.dt = 0; G.sira = null; G.kopru = null; G.dokunma = 1; G.kz = { son: e, v: 0, x: F.x, bx: 0, elT: .5, y0: 0 }; G.bosta = 0; F.yon = 0; anim(F, 'kos'); duygu(F, 'mutlu'); cal(y, 'feza_sevin'); cal(y, 'boing'); if (G.B.k) cal(y, 'bilbo_hav', { gecik: .4 }); efe('halka', F.x, .2, F.s, { renk: '#ffd23a', boy: 2 }); }
  function geziAdim(y, dt) {
    const q = G.kz, F = G.F; if (window.GIRDI && GIRDI.p && GIRDI.p.basili) G.bosta = 0; q.v = yak(q.v, G.bosta > 2.6 ? 0 : KV, G.bosta > 2.6 ? 4 : 2.5, dt); F.s += q.v * H * dt; const x0 = F.x; F.x = yak(F.x, q.x, 8, dt); q.bx = yak(q.bx, F.x, 14, dt); F.y = 1.78 * yum(0, .3, G.dt) + 1.2 * sin(PI * kis(G.dt / .4, 0, 1)) + .07 * abs(sin(G.t * 13)); F.yon = kis((F.x - x0) / max(dt, .001) * .16, -.9, .9); G.x = F.x; G.dokunma = 1;
    const r = Math.floor(F.s / H + .25); while (G.r < min(r, q.son)) { G.r++; const L = B.L[G.r]; topla(y); if (L.T) L.T = L.T.filter(k => { if (abs(sx(k) - F.x) > 1.25) return true; efe('patla', sx(k), .7, G.r * H, { renk: '#cdbff2', n: 16, boy: .42, hiz: 6 }); efe('toz', sx(k), .3, G.r * H, { renk: '#d8cff5', n: 8, boy: .4, hiz: 3 }); cal(y, 'patla', { guc: .45, hiz: 1.3 }); if (window.KAMERA && KAMERA.it) KAMERA.it(1.5); return false; }); if (G.r % 9 === 0 && y.basari) y.basari(); }
    if ((q.toz = (q.toz || 0) - dt) < 0 && q.v > .5) { q.toz = .12; efe('toz', F.x, .1, F.s - .8, { renk: '#d8cff5', n: 2, boy: .35, hiz: 1.4 }); }
    if (!y.oto && G.bosta > .8 && (q.elT -= dt) < 0) { q.elT = 1.7; const k = B.K.find(k => !k.al && k.r > G.r + 1), a = elYer(v3, F.x, .3, F.s + H * .8), b = elYer(v3, k ? k.x : 0, .3, F.s + H * .8); if (window.ARAYUZ && ARAYUZ.el) ARAYUZ.el([a, b], { tur: 'surukle', sure: 1.2, tekrar: 1 }); y.elSon = null; }
    if (G.r >= q.son) { efe('patla', q.bx, 1, F.s, { renk: '#ffc48a', n: 26, boy: .5, hiz: 7 }); efe('kivilcim', q.bx, 1.4, F.s, { renk: '#ffd23a', n: 18, boy: .4, hiz: 5 }); cal(y, 'patla', { guc: .6 }); cal(y, 'basari', { guc: .6 }); G.d = 'hop'; G.dt = 0; G.kz = null; G.bosta = 0; G.h = { r0: F.s / H, x0: F.x, r1: q.son + 1, x1: sx(kis(Math.round(F.x / H) + 3, 0, 6)), sure: .55, b: 1.5, y0: 1.78 }; anim(F, 'takla', { uzay: true }); }
  }
  function topla(y) { if (!G.girdiN) return; for (const k of B.K) if (!k.al && k.r === G.r && abs(k.x - G.x) < .85 + .75 * y.yardim) { k.al = true; k.t = 0; const dg = k.d || 1; G.kristal += dg; G.kT = 0; G.temizK++; dunya(v4, k.x, 1.0, k.r * H); if (y.say) y.say(dg, v4.clone()); efe('kivilcim', k.x, .9, k.r * H, { renk: k.d > 2 ? '#ffd23a' : '#c8fbff', n: k.d > 2 ? 20 : 12, boy: k.d > 2 ? .42 : .3, hiz: 4 }); if (k.d > 2) cal(y, 'yildiz', { guc: .6 }); if (G.B.k && G.B.hedef === k.r) anim(G.B, 'sevin1'); }
    if (!G.balonAl && G.r === G.balonR && abs(G.balonX - G.x) < 1.0) { G.balonAl = true; if (y.kesifAl) y.kesifAl(); efe('patla', G.balonX, 1.4, G.r * H, { renk: '#ffd23a', n: 16, boy: .4, hiz: 5 }); } }
  /* buz buharı fışkıran minik krater: Feza'yı engellerin üstünden uçurur, yoldaki kristaller peşine takılır */
  function firlat(y) {
    let r = G.r + 5; while (r < B.N - 2 && (B.L[r].t !== 'b' || B.L[r].p !== undefined)) r++; const F = G.F, k = B.K.find(k => !k.al && k.r >= r && k.r < r + 3); G.d = 'super'; G.dt = 0; G.sira = null; G.kopru = null; G.spR = G.r; G.h = { r0: G.r, x0: G.x, r1: r, x1: k ? k.x : 0, sure: .65 + .1 * (r - G.r), b: 2.3 };
    F.ez = -.38; F.ev = 6; anim(F, 'merkur_hop', { don: 0 }); duygu(F, 'mutlu'); cal(y, 'firlat', { hiz: 1.35 }); cal(y, 'fuu', { hiz: 1.2 }); efe('patla', G.x, .3, G.r * H, { renk: '#c8fbff', n: 20, boy: .5, hiz: 6 }); G.bos = 0;
  }
  /* bedel: birkaç kristal saçılır, 6 sn yerde bekler, geri toplanabilir */
  function sacil(y) {
    const n = min(G.kristal, B.A.dok + (y.yardim > .5 ? -1 : 0)); if (n <= 0 || G.bitti) return; G.kristal -= n; y.sayac = G.kristal; if (window.ARAYUZ && ARAYUZ.sayac) ARAYUZ.sayac(y.sayac, y.hedefler);
    const c = kis(Math.round(G.x / H) + 3, 0, 6); let k = 0; for (let r = G.r + 1; r < G.r + 5 && k < n; r++) { const L = B.L[r]; if (!L || r > B.N || !/b|t/.test(L.t) || L.p !== undefined) continue; for (const q of [2, -2, 1, -1, 3, -3]) { const e = c + q; if (k >= n || e < 0 || e > 6 || (L.T && L.T.indexOf(e) >= 0) || B.K.some(z => !z.al && z.r === r && abs(z.x - sx(e)) < .6)) continue; B.K.push({ r, x: sx(e), k: e, al: false, t: 0, d: 1, dus: 1, omur: 8 }); k++; break; } } B.K.sort((a, b) => a.r - b.r);
    efe('kivilcim', G.x, 1.4, G.r * H, { renk: '#c8fbff', n: 14, boy: .4, hiz: 6 });
  }
  function tokez(y) { G.tok++; G.bekH = null; G.temiz = 0; G.temizK = 0; if (!G.ders) sacil(y); G.seri = 0; G.sira = null; if (y.tokezle) y.tokezle(); }
  function dus(y) { hatali(y, 'kopru', G.x, G.r * H + .1); const L = B.L[G.r]; if (L.v) { L.dk = (L.dk || 0) + 1; if (L.dk > 1) { const L1 = L.u * 2 * L.a + 5, f = L.f + L.v * zam(L); L.u = min(L.u + .35, 3.2); L.f = f; L.v *= .8; L.z = 0; } } G.d = 'dus'; G.dt = 0; anim(G.F, 'havada', { vy: -1 }); duygu(G.F, 'saskin'); cal(y, 'fuu', { hiz: .8 }); tokez(y); }
  function carp(y, L, bx) { hatali(y, 'kaya', bx, G.r * H); G.d = 'sersem'; G.dt = 0; G.F.yon = 0; G.kopru = null; const yn = Math.sign(L.v) || 1; const c = kis(Math.round(G.x / H) + 3 + yn, 0, 6); G.carpX = [G.x, sx(c)]; L.dur = 1.1; L.geri = .35; anim(G.F, 'carp', { cabuk: 1.5 }); duygu(G.F, 'saskin'); G.F.ez = -.35; cal(y, 'carp'); G.dokunma = 2.0; efe('patla', (G.x + bx) / 2, .9, G.r * H + .4, { renk: '#fff0b0', n: 10, boy: .34, hiz: 4 }); if (window.KAMERA && KAMERA.it) KAMERA.it(3); tokez(y); }
  function sicak(y, n) { // popo yandı: çığlık atıp ileri fırlar
    if (G.r >= B.N - 1) return dalis(y); if (G.girdiN) G.bosN = 0; else { G.bosN++; G.uyku = 3.6; if (G.bosN > 1) n = 9; } G.girdiN = 0; let r = min(G.r + n, B.N - 1); while (r < B.N - 1 && (B.L[r].t !== 'b' || B.L[r].p !== undefined)) r++; G.geri = min(G.ciz, G.r - 1.4); const F = G.F; G.d = 'sicak'; G.dt = 0; G.kopru = null; G.h = { x0: G.x, r0: G.r, r1: r, x1: sx(kis(Math.round(G.x / H) + 3, 0, 6)), sure: .55 + .09 * (r - G.r), b: 1.25 }; F.yon = 0; anim(F, 'merkur_sicak'); duygu(F, 'saskin'); cal(y, 'su', { hiz: 1.4, guc: .6 }); cal(y, 'boing'); efe('toz', G.x, .5, G.r * H - .2, { renk: '#fff2d8', n: 12, boy: .5, hiz: 2.4 }); tokez(y); G.dokunma = 1.2; G.sicakN = (G.sicakN || 0) + 1;
  }
  function dalis(y) { G.d = 'dalis'; G.dt = 0; G.bitti = true; const F = G.F; F.yon = 0; anim(F, 'merkur_dal'); duygu(F, 'mutlu'); G.h = { x0: G.x, s0: G.r * H, s1: B.ks + .3, sure: 1.35 }; cal(y, 'firlat', { hiz: 1.3, guc: .7 }); ZAMAN.yavas && ZAMAN.yavas(.5, .55); if (y.ilerle) y.ilerle(1); }

  const acik = (y, r, x) => guvenli(y, r, x, 0) && guvenli(y, r, x, .18) && guvenli(y, r, x, .3);   // hem şimdi hem inince boş
  const h0 = r => B.L[r] && /k|y|i/.test(B.L[r].t) ? r : -1;
  function guncelle(y, dt) {
    const F = G.F; if (y.evre === 'goster' && !G.gosterdi && y.gosterT > .42 + 1.3 * G.gosterdi && G.gosterdi < 3 && G.d === 'bekle') { G.gosterdi++; hop(y, 1, oner().dk); G.elG = 0; } if (y.evre === 'goster' && G.gosterdi && G.gosterdi < 3 && !G.elG && y.gosterT > .85 + 1.3 * (G.gosterdi - 1)) { G.elG = 1; elDokun(y); } G.t += dt; G.dt += dt; if ((G.bosta += dt) > 5 && !G.bitti) y.t -= dt; G.dokunma -= dt; G.seriT += dt; G.bos += dt; if (G.sira && (G.sira[2] -= dt) < 0 && G.d === 'bekle') G.sira = null; kamera(y);
    const hr = G.d === 'hop' ? h0(G.h.r1) : G.d === 'bekle' ? h0(G.r + 1) : -1, hc = hr < 0 ? 1 : G.d === 'hop' || acik(y, hr, G.bekH ? G.x + G.bekH.dk * H : oner().x) ? YAVAS[y.kademe] : HIZLI[y.kademe]; G.hr = hr; G.hc = hc;   // önündeki engel Feza'yı bekler
    const L0 = max(0, G.r - 8), L1 = min(B.L.length - 1, G.r + 9); for (let i = L0; i <= L1; i++) { const r = B.L[i]; zam(r); if (r.dur > 0) { r.dur -= dt; if (r.geri > 0) { r.geri -= dt; r.z -= dt * .8 * Math.max(0, r.geri / .35); } } else r.z += dt * (G.ders ? (r.t === 'y' ? .85 : .5) : G.tempo) * (i === hr ? hc : i === G.r && /k|y|i/.test(r.t) ? .35 + .2 * y.kademe : 1); if (r.bat) r.bat = max(0, r.bat - dt * 3); }
    G.tempo = yak(G.tempo, 1 + .30 * kis((G.temiz - 6) / 16, 0, 1) - .15 * (y.yardim || 0), .8, dt);
    /* gün çizgisi: hep 2-4 satır arkada; çok geride kalırsa koşar, zorlanan çocuğu bekler */
    const sF = F.s / H, ara = sF - G.ciz, yol = kis(G.r / B.N, 0, 1), A = B.A; let v = kar(A.v0, A.v1, yol) * B.hz * (1 - .28 * (y.yardim || 0)); if (ara > 3.6) v *= 1 + (ara - 3.6) * .9; if (ara < 2) v *= [.4, .5, .6][y.kademe]; if (G.bekH) v *= .3; if (G.buyuk && !G.bitti) { v *= 1.25; if (ara < 1.25) v = min(v, .15); } if (/sersem|dus|firla/.test(G.d)) v *= ara < 1.6 ? 0 : .45; if (G.t < 2.2 && !G.enR) v *= .35; if (G.bosta > 3.5) v = ara > 2.6 ? min(v, .5) : 0; if (G.uyku > 0) G.uyku -= dt; if (G.bekletme > 0 || G.uyku > 0 || G.ders) v = 0; else if (G.dal) v = ara < 1.9 ? 0 : v * .35; if (G.geri !== undefined) { G.ciz = max(G.geri, G.ciz - 6 * dt); if (G.ciz <= G.geri + .01) G.geri = undefined; }
    if (G.bitti) v = G.dt < 1.2 && G.d === 'dalis' ? 1.2 : G.ciz * H < B.ks + KR + 9 ? 5.2 : 0; G.cv = yak(G.cv, v, 4, dt); G.ciz += G.cv * dt;
    if (G.bekH && G.d === 'bekle') { const q = G.bekH; q.t -= dt; G.bekH = null; hop(y, 1, q.dk, q.t <= 0); if (G.bekH) G.bekH.t = q.t; }
    { const p = window.GIRDI && GIRDI.p; if (p && p.basili && !y.oto && !G.kz && G.d === 'bekle' && !G.bekH && y.evre !== 'goster') { if ((G.tutT = (G.tutT || 0) + dt) > .75) parmak(y, { tur: 'bas', x: p.x, y: p.y, tut: 1 }); } }   // parmak basılı durursa Feza o yana zıplamayı sürdürür
    /* Feza */
    const h = G.h;
    if (G.d === 'bekle') { if (G.kopru) { const k = G.kopru; G.x = kopX(k.L, k.i, zam(k.L)) + k.o; if (abs(G.x) > 6.6) { dus(y); } } F.x = G.x; F.s = G.r * H; F.y = G.kopru ? .06 * sin(G.t * 2.4 + G.kopru.i) - .16 * G.kopru.L.bat : 0;
      if (F.k) { if (ara < 1.7) duygu(F, 'saskin'); else if (G.bos > .9) duygu(F, 'normal'); } if (G.bos > 1.3 && !G.bitti && F.k && !G.ders) { F.yon = (G.bos % 2.6) < 1.5 ? 0 : 2.3; } else F.yon = 0; }
    else if (G.d === 'hop') { const p = min(1, G.dt / h.sure); F.x = kar(h.x0, h.x1, p); F.s = kar(h.r0, h.r1, p) * H; F.y = 4 * p * (1 - p) * h.b + (h.y0 || 0) * (1 - p); if (p >= 1) { F.y = 0; kondu(y); } }
    else if (G.d === 'gezi') geziAdim(y, dt);
    else if (G.d === 'tak') { const p = min(1, G.dt / .2), q = sin(PI * p); F.x = G.x + G.tk[1] * .35 * q; F.s = (G.r + G.tk[0] * .28 * q) * H; F.y = .55 * q; if (p >= 1) { G.d = 'bekle'; F.ez = -.2; anim(F, 'merkur_yay'); if (G.sira) { const s = G.sira; G.sira = null; hop(y, s[0], s[1]); } } }
    else if (G.d === 'dus') { const p = G.dt / .42; F.y = -3.1 * p * p; F.x = G.x; F.s = G.r * H; F.takla = p * 2.2; if (p >= 1) { G.d = 'firla'; G.dt = 0; const g = G.son; if (g.r < G.ciz + 1.4) G.ciz = g.r - 1.6; cal(y, 'boing', { hiz: .9 }); cal(y, 'fuu', { hiz: 1.3 }); efe('toz', G.x, -1.4, G.r * H, { renk: '#e9deff', n: 16, boy: .6, hiz: 5 }); G.h = { x0: G.x, s0: G.r * H, x1: g.x, s1: g.r * H, sure: .72 }; anim(F, 'saskin', { uzay: true }); } }
    else if (G.d === 'firla') { const p = min(1, G.dt / h.sure); F.x = kar(h.x0, h.x1, p); F.s = kar(h.s0, h.s1, p); F.y = -3.1 * (1 - p) + 4 * p * (1 - p) * 4.2; F.takla = 2.2 + (2 * PI - 2.2) * yum(0, .9, p); if (p >= 1) { F.takla = 0; F.y = 0; G.x = h.x1; G.r = G.son.r; F.ez = -.34; F.ev = -2; G.d = 'bekle'; G.dokunma = .8; anim(F, 'merkur_yay'); cal(y, 'hop', { hiz: .8 }); efe('toz', G.x, .05, G.r * H, { renk: '#d8cff5', n: 8, boy: .3, hiz: 2 }); } }
    else if (G.d === 'sersem') { const p = min(1, G.dt / .85), q = min(1, p * 2.4); F.x = kar(G.carpX[0], G.carpX[1], q); F.y = max(0, 4 * q * (1 - q)) * .9; F.s = G.r * H; if (p >= 1) { G.x = G.carpX[1]; G.d = 'bekle'; anim(F, 'merkur_yay'); if (G.sira) { const s = G.sira; G.sira = null; hop(y, s[0], s[1]); } } }
    else if (G.d === 'sicak') { const p = min(1, G.dt / h.sure); F.x = kar(h.x0, h.x1, p); F.s = kar(h.r0, h.r1, p) * H; F.y = 4 * p * (1 - p) * h.b; if ((G.isYaz += dt) > .07 && p < .85) { G.isYaz = 0; efe('toz', F.x + .9 * sin(G.dt * 22) * .4, F.y + .1, F.s - 1.1, { renk: p < .4 ? '#ffb25e' : '#fff0dc', n: 1, boy: .42, hiz: .5 }); } if (p >= 1) { h.b = 0; F.y = 0; kondu(y); G.dokunma = 1.0; } }
    else if (G.d === 'super') { const p = min(1, G.dt / h.sure); F.x = kar(h.x0, h.x1, yum(0, 1, p)); F.s = kar(h.r0, h.r1, p) * H; F.y = 4 * p * (1 - p) * h.b; F.takla = 4 * PI * yum(.06, .92, p); G.dokunma = .8; if ((G.isYaz += dt) > .05 && p < .9) { G.isYaz = 0; efe('kivilcim', F.x, F.y + .4, F.s - .7, { renk: '#aef4ff', n: 2, boy: .26, hiz: 1 }); }
      const rr = Math.floor(F.s / H + .15); while (G.spR < min(rr, h.r1 - 1)) { G.spR++; const r0 = G.r, x0 = G.x; for (const k of B.K) if (!k.al && k.r === G.spR) { G.r = k.r; G.x = k.x; topla(y); } G.r = r0; G.x = x0; } if (p >= 1) { F.takla = 0; F.y = 0; kondu(y); } }
    else if (G.d === 'dalis') { const p = min(1, G.dt / h.sure); F.x = kar(h.x0, 0, yum(0, 1, p)); F.s = kar(h.s0, h.s1, p); F.y = kar(0, krat(0, h.s1), p) + 4 * p * (1 - p) * 3.6; F.takla = p < .12 ? 0 : 2 * PI * yum(.12, .95, p); if (p >= 1) { G.d = 'kay'; G.dt = 0; F.takla = 0; F.ez = -.36; F.ev = -3; anim(F, 'kay'); cal(y, 'buz'); cal(y, 'su'); efe('patla', 0, -2.4, F.s, { renk: '#aef4ff', n: 26, boy: .5, hiz: 7 }); if (window.EFEKT && EFEKT.halka) efe('halka', 0, -2.7, F.s, { renk: '#9ff0ff', boy: 4 }); G.kirildi = 1; } }
    else if (G.d === 'kay') { const p = min(1, G.dt / .9); F.s = h.s1 + 1.2 * sin(PI * .5 * p); F.x = .9 * sin(PI * p) * (1 - p); F.y = krat(F.x, F.s); F.yon = 2 * PI * yum(0, 1, p); if (p >= 1) { F.yon = 0; if (F.k) F.k.grup.rotation.y = 0; G.d = 'kutla'; G.dt = 0; anim(F, 'sevin4'); cal(y, 'kutla'); G.tm = 0; G.sevT = 1.6; G.sevN = 0; yaklas(); } }
    else if (G.d === 'kutla') { F.y = krat(F.x, F.s); if ((G.kutla += dt) > (G.tm ? .75 : .3)) { G.kutla = 0; G.sicN = (G.sicN || 0) + 1; const b = G.sicN % 2 ? F : G.B, yn = G.sicN % 4 < 2 ? 1 : -1; efe('kivilcim', b.x + yn * .9, b.y + .25, b.s + .2, { renk: '#c8fbff', n: 12, boy: .5, hiz: 5 }); if (!G.tm) cal(y, 'buz', { guc: .35, hiz: 1 + .06 * (G.sicN % 6) }); }
      if ((G.sevT -= dt) < 0) { G.sevT = 1.6; const S_ = ['sevin1', 'sevin3', 'el_salla', 'sevin4']; anim(F, S_[G.sevN % 4]); anim(G.B, S_[(G.sevN + 1) % 4]); G.sevN++; F.ez = -.2; } if (G.dt > 2.7 && !G.tm) { G.tm = 1; const [a, b] = A.hedef; if (y.bitti) y.bitti({ yildiz: G.kristal >= b ? 3 : G.kristal >= a ? 2 : 1, skor: G.kristal }); } }
    /* 6 sn kristal alınamadıysa sıradaki kristaller Feza'nın sütununa kayar */
    G.kT += dt; if (G.kT > 7 && G.d === 'bekle' && !G.bitti && G.girdiN) { G.kT = 1; const c = kis(Math.round(G.x / H) + 3, 0, 6); let n = 0; for (const k of B.K) { if (k.al || k.r < G.r + 2 || k.r > G.r + 8 || n > 0 || k.d > 2) continue; const L = B.L[k.r]; if (L.p === c || L.T && L.T.indexOf(c) >= 0) continue; k.hx = sx(c); k.k = c; n++; } }
    for (const k of B.K) if (k.hx !== undefined && !k.al) { k.x = yak(k.x, k.hx, 5, dt); if (abs(k.x - k.hx) < .02) { k.x = k.hx; k.hx = undefined; } }
    ders(y, dt); saka(y, dt); dalga(y, dt);
    for (const k of B.K) { if (k.kop !== undefined && !k.al) k.x = kopX(B.L[k.r], k.kop, zam(B.L[k.r])); if (k.omur && !k.al && (k.omur -= dt) <= 0) { k.al = true; k.t = 9; } }
    if (G.kopru && G.d === 'bekle') topla(y);
    /* tehlikeler */
    if (G.d === 'bekle' || (G.d === 'hop' && G.dt > h.sure * .6)) { const r = G.d === 'hop' ? h.r1 : G.r, L = B.L[r];
      if (L.t === 'k' && G.dokunma < 0) for (let i = 0; i < L.a; i++) { const bx = kayaX(L, i, zam(L)); if (abs(bx - F.x) < L.b + [.12, .22, .30][y.kademe] - .15 * (y.yardim || 0)) { if (G.d === 'hop') { G.x = h.x1; G.r = r; } G.son.r = G.r; G.son.x = G.x; carp(y, L, bx); break; } }
      if (L.t === 'i' && G.d === 'bekle' && G.dokunma < 0) { const k = isinDurum(L, zam(L)); if (k === 1 && abs(L.x - G.x) < L.w - .15) { hatali(y, 'isin', L.x, G.r * H); sicak(y, 1); } } }
    if (G.d === 'bekle' && !G.bitti && F.s / H - G.ciz < .35 && G.dokunma < .6) sicak(y, 1);
    if (!G.bitti && !G.buyuk && G.r >= B.fin - 1) { G.buyuk = true; if (y.buyukAn) y.buyukAn(); if (y.soyle) y.soyle('merkur_3'); }
    if (y.ilerle && !G.bitti) y.ilerle(kis(F.s / H / B.N, 0, 1)); if (y.soyle && !G.bitti) { if (G.bilgi === 0 && G.r >= 10 && G.d === 'bekle') { G.bilgi = 1; y.soyle('merkur_1'); } else if (G.bilgi === 1 && G.r >= Math.round(B.N * .5)) { G.bilgi = 2; y.soyle(((y.oynama || 0) + (y.kademe || 0)) % 2 ? 'merkur_4' : 'merkur_2'); } }
    bilbo(y, dt); ogret(y, dt); ciz(y, dt);
  }
  /* DERS: her engel ilk gelişinde bekletir, yavaşlatır, el doğru anda doğru hareketi yapar; hata bedelsizdir */
  const soz = (a, o) => { try { return window.ANLATICI && ANLATICI.dikkat && ANLATICI.dikkat(a, o); } catch (e) { MV.hata(e, 'merkur söz'); } }, SOZ = { kaya: 'merkur_kaya', kopru: 'merkur_kopru', isin: 'merkur_isin', dal: 'merkur_dikkat' }, TUR = { k: 'kaya', y: 'kopru', i: 'isin' };
  function dersBit(y) { const D = G.ders; if (!D) return; G.ders = null; G.dersOldu[D.ad] = 1; if (y.elBitir) y.elBitir(); if (window.ANLATICI && ANLATICI.dersBitti) ANLATICI.dersBitti(); }
  function gecti(y, ad) { G.hataN[ad] = 0; const D = G.ders; if (D && D.ad === ad) { cal(y, 'ding'); cal(y, 'yildiz', { guc: .6 }); efe('kivilcim', G.x, .3, G.r * H + .4, { renk: '#ffd23a', n: 18, boy: .4, hiz: 4 }); dersBit(y); } }
  function hatali(y, ad, x, s) { G.neden = { x, s, t: 1.1 }; if (G.ders) return true; G.hataN[ad] = (G.hataN[ad] || 0) + 1; if (G.hataN[ad] >= 2 && G.hatir < 2 && G.girdiN) { G.hataN[ad] = 0; G.hatir++; G.dersOldu[ad] = 0; G.yine[ad] = 1; } return false; }
  function ders(y, dt) {
    let D = G.ders;
    if (!D) { if (G.d !== 'bekle' || G.bitti || G.uyku > 0) return; const L = B.L[G.r + 1], ad = G.dal && !G.dal.ev ? 'dal' : L && TUR[L.t]; if (!ad || G.dersOldu[ad]) return; const yn = G.yine[ad];
      if (!yn && !(ad === 'isin' ? G.ogrenK : G.ogren)) { G.dersOldu[ad] = 1; soz(SOZ[ad]); return; }
      G.yine[ad] = 0; D = G.ders = { ad, r: ad === 'dal' ? G.dal.r : G.r + 1, t: 0, el: 0, uygun: false }; soz(SOZ[ad], yn ? { yine: true, ders: 6 } : { ders: 6 }); G.sira = null; }
    D.t += dt; D.el -= dt; if (D.t > 6.5 && G.bosta < 3 || G.bitti) return dersBit(y);
    if (G.d !== 'bekle') return; if (D.ad !== 'dal' && G.r > D.r) return gecti(y, D.ad);
    D.uygun = G.r === D.r || guvenli(y, G.r + 1, oner().x, .3); if (!y.oto && D.uygun && D.el < 0) { D.el = 1.1; elDokun(y); } else if (!D.uygun && y.elBitir) y.elBitir();
  }
  /* Güneş dalgası: Güneş şişer (uyarı), sonra ışık yeri süpürür. Gölge taşının önündeki koyu kareye giren korunur */
  const golgede = (r, x) => { const L = B.L[r]; return !!(L && L.G && L.G.some(k => abs(sx(k) - x) < .85)); };
  function dalga(y, dt) {
    let q = G.dal; if (!q) { if (G.bitti || G.d !== 'bekle' || G.uyku > 0) return; for (let r = G.r; r <= G.r + 1; r++) if (B.L[r].dal === 1) { B.L[r].dal = 2; q = G.dal = { r, t: 0, sure: B.A.uyari + 1.2 * (y.yardim || 0) + (G.dalN ? 0 : 1), s: 0, ev: 0 }; G.dalN++; cal(y, 'motor', { guc: .4, hiz: .7 }); break; } if (!q) return; }
    q.t += dt; if (q.ev === 0) { if (q.t >= (G.ders && G.ders.ad === 'dal' ? (golgede(G.r, G.x) ? min(q.sure, 2.2) : 99) : q.sure) && !/super|dus|firla|sicak/.test(G.d)) { q.ev = 1; q.s = G.ciz * H - 1; q.vurdu = false; cal(y, 'fuu', { hiz: .7 }); cal(y, 'firlat', { guc: .4, hiz: .7 }); } }
    else { q.s += 13 * dt; U.uDal.value.set(q.s, 1); const hv = G.d === 'hop', r = hv ? G.h.r1 : G.r, x = hv ? G.h.x1 : G.x; if (!q.vurdu && q.s >= G.F.s) { q.vurdu = true; if (golgede(r, x)) { cal(y, 'ding'); efe('kivilcim', G.F.x, .2, G.F.s + .5, { renk: '#ffd23a', n: 14, boy: .36, hiz: 4 }); if (y.basari) y.basari(); G.dalS++; gecti(y, 'dal'); } else if (/bekle|hop|tak/.test(G.d) && !G.bitti) { if (hv) { G.r = r; G.x = x; } hatali(y, 'dal', G.x, G.r * H); if (G.ders && G.ders.ad === 'dal') dersBit(y); sicak(y, 1); } }
      if (q.s > G.F.s + 15) { G.dal = null; U.uDal.value.set(-99, 0); } }
  }
  /* bir kez, ~45. sn: Bilbo dev kayanın üstünde koşar, ardından kristal dökülür */
  function saka(y, dt) {
    let q = G.saka; if (!q) { if (G.ders || G.dal || G.d !== 'bekle' || G.buyuk || G.bitti || (G.t < 45 && G.r < B.N * .56)) return; let r = G.r + 3; while (r < B.fin - 3 && (B.L[r].t !== 'b' || B.L[r].p !== undefined || B.L[r].kz || r === G.balonR)) r++; if (r >= B.fin - 3 || r > G.r + 6) return; const yn = G.x > 0 ? 1 : -1; q = G.saka = { r, yn, x: -9.5 * yn, t: 0, n: 0, var: true }; G.B.h = null; if (G.B.k) anim(G.B, 'kos'); cal(y, 'bilbo_hav'); cal(y, 'gulme', { guc: .6, gecik: .5 }); }
    if (!q.var) return; q.t += dt; q.x += q.yn * 5.0 * dt; const b = G.B; b.x = q.x + .12 * sin(q.t * 9); b.s = q.r * H; b.y = yer(q.x, b.s) + 1.82 + .1 * abs(sin(q.t * 11)); b.yon = -q.yn * 1.0;
    const c = [1, 3, 5][q.yn > 0 ? q.n : 2 - q.n]; if (q.n < 3 && (q.x - sx(c)) * q.yn > .9) { q.n++; if (!B.K.some(k => !k.al && k.r === q.r && abs(k.x - sx(c)) < .5)) { B.K.push({ r: q.r, x: sx(c), k: c, al: false, t: 0, dus: 1, d: 1 }); B.K.sort((a, b) => a.r - b.r); } cal(y, 'buz', { hiz: 1 + .15 * q.n }); efe('kivilcim', sx(c), 1.2, q.r * H, { renk: '#c8fbff', n: 10, boy: .3, hiz: 3 }); }
    if (abs(q.x) > 9.5 && q.x * q.yn > 0 || G.bitti) { q.var = false; b.y = 0; b.r = -1; b.h = { x0: kis(b.x, -7, 7), s0: b.s, y0: 1.8, x1: q.yn * 3, s1: (b.r = min(G.r + 3, B.N)) * H, p: 0, sure: .5, b: 1.6 }; anim(b, 'merkur_hop'); }
  }
  /* Bilbo iki satır önde: sıradaki kristalin yanında bekler, koklar, Feza gelince ötekine koşar */
  function bilbo(y, dt) {
    const b = G.B, F = G.F, gr0 = G.d === 'super' ? G.h.r1 : G.r; if (!b.k || G.saka && G.saka.var) return;
    if (G.d === 'kay' || G.d === 'kutla' || G.d === 'dalis') { if (!b.son) { b.son = 1; b.h = { x0: b.x, s0: b.s, y0: b.y, x1: -1.9, s1: B.ks + 1.0, p: 0, sure: 1.2, b: 2.4 }; anim(b, 'takla', { sonra: 'havada' }); } }
    else { b.son = 0; let hd = null; for (const k of B.K) if (!k.al && k.r > gr0 && k.r <= gr0 + 5) { hd = k; break; } let r = hd ? hd.r : min(gr0 + 3, B.N), x = hd ? hd.x : F.x; if (r < gr0 + 1) r = gr0 + 1; if (hd) { x += (x > 0 ? -1 : 1) * 1.3; } while (r < B.N && !/b|t/.test(B.L[r].t)) { r++; } if (B.L[r].T && B.L[r].T.some(k => abs(sx(k) - x) < 1)) { x = hd ? hd.x : x; r = min(r + 1, B.N); } if (r > B.N) r = B.N;
      if (r <= gr0 + 3 && abs(x - F.x) < 1.9) { let yn = b.x >= F.x ? 1 : -1; if (abs(F.x + yn * 2.3) > 4.6) yn = -yn; x = F.x + yn * 2.3; } // Feza'nın önünü kapatmasın
      if (!b.h && (r !== b.r || abs(x - b.x) > .8) && (b.s - F.s < 1.9 * H || r > b.r)) { b.hedef = hd ? hd.r : -1; b.r = r; b.h = { x0: b.x, s0: b.s, y0: 0, x1: x, s1: r * H, p: 0, sure: kis(abs(r * H - b.s) / 7.5, .24, .55), b: 1.2 }; anim(b, 'merkur_hop', { don: Math.sign(x - b.x) }); } }
    if (b.h) { const h = b.h; h.p = min(1, h.p + dt / h.sure); b.x = kar(h.x0, h.x1, h.p); b.s = kar(h.s0, h.s1, h.p); b.y = kar(h.y0, krat(h.x1, h.s1), h.p) + 4 * h.p * (1 - h.p) * h.b; if (h.p >= 1) { b.h = null; b.ez = -.26; if (G.bitti) anim(b, 'sevin2'); else anim(b, hs(b.r, 3) < .5 ? 'merkur_yay' : 'isaret'); } }
    b.yon = b.h || G.bitti ? 0 : F.x < b.x ? -.7 : .7; if (!G.bitti && b.s < G.ciz * H + .6 && !b.h) { b.r = gr0 + 2; while (B.L[b.r] && B.L[b.r].t !== 'b') b.r++; b.h = { x0: b.x, s0: b.s, y0: 0, x1: F.x > 0 ? -1.5 : 1.5, s1: b.r * H, p: 0, sure: .5, b: 2 }; }
  }
  /* ilk kristallerde parmak izi: düz hop, sonra yana kaydırma */
  function elYer(v, x, yy, s) { dunya(v, x, yy, s); const p = v.project(SAHNE.kamera); return [(p.x + 1) / 2 * MV.en, (1 - p.y) / 2 * MV.boy]; }
  /* önerilen kare: hep bir sıra ileri; sıradaki kristale doğru, taşsız */
  const bosMu = (L, c) => c >= 0 && c < SUT && !(L.T && L.T.indexOf(c) >= 0);
  function sutun(c, L, yon) { if (bosMu(L, c)) return c; for (let m = 1; m < SUT; m++) for (const q of [yon || 1, -(yon || 1)]) if (bosMu(L, c + q * m)) return c + q * m; return c; }
  function oner(uz) { const r = min(G.r + 1, B.N), L = B.L[r], c = kis(Math.round(G.x / H) + 3, 0, 6); let h = c; if (L.t !== 'y') { const k = B.K.find(k => !k.al && k.kop === undefined && k.r > G.r && k.r <= G.r + (uz || 3)); if (k) h = c + kis(Math.round((k.x - sx(c)) / H), -2, 2); h = sutun(kis(h, 0, 6), L, Math.sign(h - c)); return { r, x: sx(h), dk: h - c }; } return { r, x: G.x, dk: 0 }; }
  function elDokun(y) { const o = oner(), a = elYer(v3, o.x, .1, o.r * H); if (window.ARAYUZ && ARAYUZ.el) ARAYUZ.el([a], { tur: 'dokun', sure: .9, tekrar: 1 }); else y.el([a], { tur: 'dokun', sure: .9 }); y.elSon = null; }
  function ogret(y, dt) { if (y.oto || G.bitti || G.ders) return; G.elT -= dt;
    if (!G.altinS && G.r > 13 && B.K.some(k => k.d > 2 && !k.al && k.r > G.r && k.r < G.r + 4)) { G.altinS = 1; soz('merkur_altin'); }
    if (G.d === 'bekle' && y.evre === 'oyun' && G.elT <= 0 && G.bosta > (G.girdiN && G.r > 5 ? 3.5 : 1.2)) { G.elT = 1.5; elDokun(y); } }

  /* ---------- çizim: havuzlar, gökyüzü ---------- */
  function ciz(y, dt) {
    const F = G.F, T = G.T, bas = G.r; let hs_ = F.s + (G.d === 'dalis' ? 0 : 0); if (G.d === 'dalis' || G.d === 'kay' || G.d === 'kutla') hs_ = B.ks - .9; G.sCam = dt ? yak(G.sCam, hs_, G.bitti ? 2.6 : 6.5, dt) : hs_; const sC = G.sCam; T.rotation.x = -sC / R; U.uS.value = sC; U.uCiz.value = G.ciz * H; U.uZ.value += dt; const cam = SAHNE.kamera; cam.updateMatrixWorld(); U.uKam.value.copy(cam.matrixWorld);
    G.parca.forEach(m => { const s = m.userData.s; m.visible = s[1] > sC - 19 && s[0] < sC + 13; });
    const a = Math.floor(sC / H) - 9, b = Math.floor(sC / H) + 8; G.yan.forEach(h => h.bas()); G.tas.forEach(h => h.bas()); G.kaya.bas(); G.kop.bas(); G.buz.bas(); G.kbuz.bas(); G.golge.bas(); G.hale.bas(); G.agiz.bas(); G.agizI.bas(); G.siper.bas(); G.altin.bas(); G.git.bas(); G.kac.bas(); let isN = 0; G.huz.forEach(h => { h.visible = false; }); const IS = U.uIsin.value; IS.forEach(v => v.w = 0);
    for (let i = a; i <= b; i++) { const r = B.L[i], s = i * H, t = r ? zam(r) : 0;
      for (let k = 0; k < 4; k++) { const q = hs(i, k * 7 + 1); if (q < .35 || (r && r.t === 'k' && q < .8)) continue; const yn = k % 2 ? 1 : -1, x = yn * (6.5 + (k < 2 ? 1.6 : 7) * hs(i, k + 20)), ss = s + (hs(i, k + 40) - .5) * 1.2; if (Math.hypot(x, ss - B.ks) < KR + .8) continue; const o = (k < 2 ? .28 : k === 2 ? .45 : .7) + (k < 2 ? .40 : k === 2 ? .45 : .85) * hs(i, k + 60), e = .7 + .7 * hs(i, k + 80); G.yan[k & 1 ^ (i & 1)].koy(mat(x, yer(x, ss) + o * e * .45, ss, o, o * e, o, 0, q * 9, 0)); G.golge.koy(mat(x, yer(x, ss) + .04, ss + o * .5, o * 2.9, 1, o * 3.2)); }
      if (!r) continue;
      if (r.T) r.T.forEach(k => { const x = sx(k), q = hs(i, k + 5), o = (.60 + .10 * q) * (r.dal ? 1.18 : 1); G.tas[q < .5 ? 0 : 1].koy(mat(x, o * .55, s, o, o * (.9 + .3 * hs(i, k)), o * .92, 0, q * 7, 0)); G.golge.koy(mat(x, .03, s + .42, 1.7, 1, 2.0)); });
      if (r.G) { const u = G.dal && G.dal.r + 1 === i; r.G.forEach(k => { const x = sx(k); G.siper.koy(mat(x, .05, s - .25, 2.0, 1, 2.3)); if (u && !G.dal.vurdu) { const w = 1 + .13 * sin(G.t * 9); G.git.koy(mat(x, .08, s, 1.75 * w, 1, 1.75 * w)); } }); }
      if (r.p !== undefined) { const x = sx(r.p), o = 1 + .05 * sin(G.t * 6), q = 1 + .10 * sin(G.t * 6 + 1); G.agiz.koy(mat(x, 0, s, o, q * 1.2, o)); G.agizI.koy(mat(x, .10, s, 1, 1, 1)); G.hale.koy(mat(x, .06, s, 3.6 * o, 1, 3.2 * o)); if (dt && i > G.ciz && (r.bh = (r.bh || 0) - dt) < 0) { r.bh = .13; efe('toz', x + .3 * (hs(G.t, 2) - .5), .35, s, { renk: '#d8fbff', n: 1, boy: .42, hiz: 1.6 }); } }
      if (r.t === 'k') for (let k = 0; k < r.a; k++) { const x = kayaX(r, k, t), g = yer(x, s), z = r.b; G.kaya.koy(mat(x, g + z * .96 + abs(sin(x * 2.2)) * .07, s, z, z, z, 0, 0, -x / z)); G.golge.koy(mat(x, g + .03, s + .3, z * 2.7, 1, z * 2.8)); }
      if (r.t === 'y') for (let k = 0; k < r.a; k++) { const x = kopX(r, k, t), dy = .06 * sin(G.t * 2.4 + k) - .16 * r.bat * (G.kopru && G.kopru.L === r && G.kopru.i === k ? 1 : 0); if (abs(x) < 17) G.kop.koy(mat(x, dy - .36, s, r.u * 1.02, .38, .60, 0, 0, 0)); }
      if (r.t === 'i' && isN < 4) { const w = isinDurum(r, t), v = IS[isN++]; v.set(r.x, r.w, s, w); r.gw = yak(r.gw || 0, w === 1 ? 1 : 0, 12, dt); const hz = G.huz[isN - 1]; hz.visible = r.gw > .02; hz.material.uniforms.uW.value = r.gw; hz.matrix.copy(mat(r.x, 0, s - .3, r.w * .95, 4.2, 1, -.25, 0, 0)); hz.matrixWorldNeedsUpdate = true; if (w === 1 && !r.yandi) { r.yandi = 1; if (abs(i - G.r) < 5) cal(y, 'fuu', { hiz: 1.5, guc: .3 }); } if (w < 1) r.yandi = 0; } }
    { let q = G.kz, x = 0, s = 0, ok = 0; if (q) { x = q.bx; s = F.s; ok = 1; } else if (!G.bitti) for (let i = G.r + 1; i < G.r + 9 && B.L[i]; i++) if (B.L[i].kz && !G.kzB[B.L[i].kz]) { s = i * H; ok = 1; break; } if (ok) { const z = .95 * (q ? 1 : 1 + .05 * sin(G.t * 5)), g = yer(x, s); G.kaya.koy(mat(x, g + z * .95, s, z, z, z, q ? s / z : 0, 0, -x / z)); G.golge.koy(mat(x, g + .03, s + .3, 2.8, 1, 2.7)); if (!q) G.git.koy(mat(x, .09, s, 3.1, 1, 3.1)); } }
    if (G.saka && G.saka.var) { const q = G.saka, z = .95, s = q.r * H, g = yer(q.x, s); G.kaya.koy(mat(q.x, g + z * .95, s, z, z, z, 0, 0, -q.x / z)); G.golge.koy(mat(q.x, g + .03, s + .3, 2.7, 1, 2.6)); }
    { const D = G.ders, w = 1 + .13 * sin(G.t * 9), kc = (x, ss, o) => G.kac.koy(mat(x + .04 * sin(G.t * 50), yer(x, ss) + .07, ss, o * w, 1, o * w));
      if (D && D.ad !== 'dal') { const L = B.L[D.r], ss = D.r * H, tm = zam(L); if (L.t === 'k') for (let k = 0; k < L.a; k++) { const x = kayaX(L, k, tm); if (abs(x) < 7) kc(x, ss + .2, 2.3); } if (L.t === 'i' && abs(L.x - G.x) < L.w + .3) kc(L.x, ss, 2.6); if (L.t === 'y') { let e = null; for (let k = 0; k < L.a; k++) { const x = kopX(L, k, tm); if (e === null || abs(x - G.x) < abs(e - G.x)) e = x; } if (abs(e) < 8) G.git.koy(mat(kis(G.x, e - L.u + .75, e + L.u - .75), .06, ss, 1.75 * w, 1, 1.5 * w)); } else if (D.uygun) G.git.koy(mat(oner().x, .08, ss, 1.75 * w, 1, 1.75 * w)); }
      if (!D && !G.bitti && y.evre !== 'bekle' && (G.ogren && G.r < 9 || G.bosta > 3 || G.bekH) && /bekle|hop/.test(G.d)) { const o = G.d === 'hop' ? G.on : G.on = oner(); if (o) G.git.koy(mat(o.x, .08, o.r * H, 1.75 * w, 1, 1.75 * w)); }   // altın halka = buraya dokun
      const N = G.neden; if (N && N.t > 0) { N.t -= dt; kc(N.x, N.s, 2.5); } }
    for (const k of B.K) { if (k.d > 2 && !k.al && dt && k.r >= G.r && k.r < G.r + 6 && (k.isl = (k.isl === undefined ? .3 : k.isl) - dt) < 0) { k.isl = .55; efe('kivilcim', k.x + .5 * (hs(G.t, k.r) - .5), .9, k.r * H, { renk: '#ffe27a', n: 2, boy: .3, hiz: .8 }); }
      if (k.r < a + 3 || k.r > b) continue; const s = k.r * H; if (k.al) { k.t += dt; if (k.t > .32) continue; const p = k.t / .32; (k.d > 2 ? G.altin : G.buz).koy(mat(k.x, .15 + .35 * p, s, (1 - p) * 1.1, (1 - p) * .9, (1 - p) * 1.1, 0, p * 9, 0)); continue; } const g = G.ciz * H - s; if (g > .2) { k.t += dt; const p = k.t / .5; if (p > 1) continue; (k.d > 2 ? G.altin : G.buz).koy(mat(k.x, .02, s, 1 + .4 * p, max(.02, 1 - p), 1 + .4 * p, 0, k.k, 0)); if (!k.er) { k.er = 1; efe('toz', k.x, .5, s, { renk: '#e6fbff', n: 5, boy: .4, hiz: 1.4 }); } continue; }
      const n = G.t * 2.4 + k.r, o = 1.0 + .06 * sin(n * 1.7); if (k.dus) k.dus = max(0, k.dus - dt * 1.8); (k.d > 2 ? G.altin : G.buz).koy(mat(k.x, .22 + .1 * sin(n) + (k.dus ? 2.2 * k.dus * k.dus : 0), s, o, o, o, .12, sin(n * .6) * .7, 0)); G.hale.koy(mat(k.x, .05, s, 2.3 * o, 1, 2.0 * o)); }
    if (B.ks - sC < 15) for (let i = 0; i < 26; i++) { const an = i * 2.4 + hs(i, 1), d = i < 17 ? 3.3 + 1.0 * hs(i, 2) : 1.7 + 1.3 * hs(i, 2), x = d * cos(an), s = B.ks + d * sin(an) * .98; if (i >= 17 && s > B.ks - .3 && s < B.ks + 2.4 && abs(x) < 2.8) continue; const o = ((i < 17 ? 1.0 : .55) + .85 * hs(i, 3)) * (sin(an) > .35 && abs(x) < 3 ? .5 : 1), tt = G.kirildi && G.bitti ? 1 + .12 * sin(G.t * 9 + i) * Math.exp(-(G.dt || 0)) : 1; G.kbuz.koy(mat(x, krat(x, s) - .06, s, o, o * tt, o, -.25 * sin(an), i * 2, -.25 * cos(an))); if (i % 2) G.hale.koy(mat(x, krat(x, s) + .1, s, o * 3.4, 1, o * 3.4)); }
    const fy = G.d === 'dalis' || G.d === 'kay' || G.d === 'kutla' ? krat(F.x, F.s) : 0, gk = kis(1 - max(0, F.y - fy) * .28, .3, 1); if (F.y > -.4 || G.bitti) G.golge.koy(mat(F.x, fy + .045, F.s, 1.75 * gk, 1, 1.35 * gk)); const by = krat(G.B.x, G.B.s); G.golge.koy(mat(G.B.x, by + .045, G.B.s, 1.5, 1, 1.2));
    G.yan.concat(G.tas, [G.kaya, G.kop, G.buz, G.kbuz, G.golge, G.hale, G.agiz, G.agizI, G.siper, G.altin, G.git, G.kac]).forEach(h => h.bit());
    if (dt) { yolcuKoy(F, dt); yolcuKoy(G.B, dt); } else { yolcuKoy(F, .001); yolcuKoy(G.B, .001); }
    G.alevT.rotation.x = G.ciz * H / R; const ara = F.s / H - G.ciz; G.alev.material.uniforms.uG.value = yak(G.alev.material.uniforms.uG.value, G.buyuk ? 1.5 : kis(1.6 - ara * .35, .2, 1.3), 4, dt); { const d = G.ciz * H - B.ks; G.alev.material.uniforms.uK.value = abs(d) < KR ? Math.sqrt(KR * KR - d * d) : 0; }
    /* keşif balonu: bir kez, yolun ortasında yan sütunda */
    if (y.kesifBalonu && !G.balonAl && !G.bitti && dt) { if (!G.bl && G.balonR * H - sC < 10 && G.balonR > G.r) { G.bl = y.kesifBalonu(dunya(v3, G.balonX, 1.3, G.balonR * H)) || 1; if (G.bl.hiz) G.bl.hiz.set(0, 0, 0); } if (G.bl && G.bl.grup) { const o = .62; G.bl.t = min(G.bl.t, 9); G.bl.grup.position.copy(dunya(v3, G.balonX, 1.15 + .18 * sin(G.t * 2), G.balonR * H)); G.bl.grup.scale.setScalar(o); if (G.balonR < G.ciz && y.balonSil) { y.balonSil(); G.bl = 1; } } }
    /* köz */
    const P = G.koz.geometry.attributes.position; let yeni = dt * (G.buyuk ? 60 : 26); for (let i = 0; i < G.kozD.length; i++) { const k = G.kozD[i]; k.o -= dt; if (k.o <= 0) { if (yeni > 0 && dt && Math.random() < yeni) { yeni -= 1; const x = (Math.random() - .5) * 17; dunya(v3, x, .3, G.ciz * H + .2); k.x = v3.x; k.y = v3.y; k.z = v3.z; k.vx = (Math.random() - .5) * 1.2; k.vy = 1.2 + Math.random() * 2; k.vz = .8 + Math.random() * 2; k.o = .7 + Math.random(); } else k.y = -90; } k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.vy -= .8 * dt; P.setXYZ(i, k.x, k.y, k.z); } P.needsUpdate = true;
    /* Güneş */
    const u = G.gok.material.uniforms, an = MV.en / MV.boy, yol = kis(F.s / H / B.N, 0, 1), rr = min(.19, .27 * an); G.gunes = yak(G.gunes, G.bitti ? 1.25 : yol, 1.5, dt); u.uA.value = an; if (G.bitti && window.KAMERA && !KAMERA.yedek) G.ufuk = min(.44, ufukBul(cam.position)); G.gidik = max(0, (G.gidik || 0) - dt); const gd = min(1, G.gidik * 2); const yx = -min(.315 * an, .52); u.uG.value.set(yx + .012 * gd * sin(G.t * 38), G.ufuk - .02 + rr * (.27 + .18 * G.gunes) + .006 * sin(G.t * 1.3), rr * (1 + .02 * sin(G.t * 2.1) + G.sis), G.ufuk - .02);
    { const q = G.dal; G.sis = yak(G.sis || 0, q ? (q.ev ? -.05 : .16 * min(1, q.t / q.sure) + .02 * sin(q.t * 22)) : 0, 9, dt); }
    G.kirp -= dt; if (G.kirp < -.16) G.kirp = 2.2 + hs(G.t, 1) * 2.5; const kp = G.uyku > 0 ? .8 : G.kirp < 0 ? sin(PI * kis(-G.kirp / .16, 0, 1)) : 0; u.uHiz.value = yak(u.uHiz.value, gd > 0 ? 1.4 : G.dal ? (G.dal.ev ? 1.6 : -.5) : G.d === 'sicak' ? 1.2 : ara < 1.8 ? .8 : G.buyuk ? .7 : 0, 6, dt); u.uY.value.set(kis(F.x * .06 - .75, -1, .4), -.62, max(kp, gd * (.62 + .2 * sin(G.t * 24))), .34);
    if (F.k && F.k.bakis) { const c = cam.position; if (G.d === 'dus') F.k.bakis(null); else F.k.bakis(c.x, c.y, c.z); if (G.B.k) G.B.k.bakis(c.x, c.y, c.z); }
  }
  /* ---------- parmak ---------- */
  function parmak(y, o) {
    if (o.tur === 'bas' && G.gok) { const g = G.gok.material.uniforms.uG.value, px = (o.x - MV.en / 2) / MV.boy, py = .5 - o.y / MV.boy; if (py > G.ufuk + .02 && Math.hypot(px - g.x, py - g.y) < g.z) { G.pb = null; if (G.gidik < .3) { cal(y, 'gulme', { hiz: .75 }); G.gidikN = (G.gidikN || 0) + 1; } G.gidik = 1.1; if (G.gidikN % 3 && !o.tut) return; } }   // üçüncü gıdıklamada Feza yine de zıplar
    if (G.kz && (o.tur === 'bas' || o.tur === 'surukle')) { const a = elYer(v3, 0, .3, G.F.s + H * .8), g = elYer(v3, H, .3, G.F.s + H * .8)[0] - a[0]; G.bosta = 0; G.girdiN++; G.kz.x = kis((o.x - a[0]) / g * H, sx(0), sx(6)); return; }
    if (o.tur !== 'bas') return; G.bosta = 0; G.tutT = 0; if (G.bitti) return;                                       // değdiği an zıplar
    const s0 = G.d === 'hop' ? G.h.r1 : G.r, x0 = G.d === 'hop' ? G.h.x1 : G.x, a = elYer(v3, x0, .2, (s0 + 1) * H), g = elYer(v3, x0 + H, .2, (s0 + 1) * H)[0] - a[0], q = (o.x - a[0]) / g, c = Math.round(x0 / H) + 3, r = min(s0 + 1, B.N), L = B.L[r]; let dk = kis(Math.round(q), -2, 2);
    if (abs(q) < .75) dk = 0; if (L.t !== 'y') { let h = kis(c + dk, 0, 6); const k = B.K.find(k => !k.al && k.r === r && k.kop === undefined && abs(k.k - h) === 1 && abs(k.k - c) <= 2 && y.kademe < 2); if (k) h = k.k; h = sutun(h, L, dk || (q < 0 ? -1 : 1)); dk = h - c; }   // yanındaki kristale kendisi yanaşır, taşın yanından dolanır
    efe('halka', x0 + dk * H, .1, r * H, { renk: '#ffe27a', boy: .8, sure: .3 }); hop(y, 1, dk);
  }
  /* ---------- oto oynayıcı: gerçek parmak yolundan girer ---------- */
  function guvenli(y, r, x, gec) { const L = B.L[r]; if (!L) return false; if (L.T && L.T.some(k => abs(sx(k) - x) < .75)) return false; const t = zam(L); if (L.t === 'k') { for (let q = gec; q < gec + .42; q += .06) for (let i = 0; i < L.a; i++) if (abs(kayaX(L, i, t + q) - x) < L.b + .42) return false; } if (L.t === 'y') { for (let i = 0; i < L.a; i++) { const px = kopX(L, i, t + gec); if (abs(px - x) < L.u - .1 && abs(px) < 5) return true; } return false; } if (L.t === 'i') { const e = L.x, w = isinDurum(L, t + gec + .1), z = isinDurum(L, t + gec + .5); const k = (w === 1 || z === 1) && abs(L.x - x) < L.w + .1; L.x = e; return !k; } return true; }
  /* usta: bir sonraki dokunuşun sütunu (null: bekle) */
  function usta(y, gec) { if (G.kz) { const k = B.K.find(k => !k.al && k.r > G.r); return { r: G.r + 1, x: k ? k.x : 0 }; } if (G.d !== 'bekle' || G.bitti) return null; const o = oner(4); if (guvenli(y, o.r, o.x, gec)) return o; const L = B.L[o.r]; if (L.t === 'k' && G.r - G.ciz < 1.6) for (const d of [1, -1, 2, -2]) { const x = o.x + d * H; if (abs(x) < 5 && abs(x - G.x) < 3.1 && guvenli(y, o.r, x, gec)) return { r: o.r, x }; } if (!guvenli(y, G.r, G.x, .1) && B.L[G.r].t === 'k') return o; if (G.kopru && abs(G.x) > 3.6) return o; return null; }
  function oto(y, dt, kip) {
    if (G.d !== 'bekle' && !G.kz || G.bitti) return; const cocuk = kip === 'cocuk', rn = y.rnd || Math.random; G.otoT -= dt; if (G.otoT > 0) return; let h = usta(y, .2); if (cocuk && rn() < .2) h = { r: G.r + 1, x: sx(Math.floor(rn() * 7)) }; if (!h) { G.otoT = .04; return; }
    const p = elYer(v3, h.x, .2, h.r * H); GIRDI.sanal('dokun', p[0], p[1]); G.otoT = cocuk ? .4 + .5 * rn() : .2 + .1 * rn();
  }
  YER.tanim('merkur', {
    renk: { perde: '#ff9a3c', gok: '#2a1766' }, muzik: 'merkur', karakter: ['feza', 'bilbo'], sure: 75, hedefler: k => [1].concat(AYAR[k].hedef),
    kur, basla, guncelle, parmak, oto,
    goster(y) { y.gosterHiz = 1; elDokun(y); if (y.soyle) y.soyle('merkur_yap'); },
    bitir() { if (G) { G.bitti = true; } },
    bosalt(y) { if (!G) return; G.parca.forEach(m => m.geometry.dispose()); G.T.traverse(o => { if (o.isInstancedMesh) { o.geometry.dispose(); if (o.dispose) o.dispose(); } }); [G.gok, G.koz, G.alev].concat(G.huz).forEach(o => { o.geometry.dispose(); o.material.dispose(); }); G.dokular.forEach(t => t.dispose()); G = null; B = null; },
    bilgi() { return G && B ? { ders: G.ders ? G.ders.ad : null, satir: G.r, N: B.N, kristal: G.kristal, toplam: B.toplam, hal: G.d, tokez: G.tok, sicak: G.sicakN || 0, ara: +(G.F.s / H - G.ciz).toFixed(2), balon: G.balonAl, sn: +G.t.toFixed(1) } : {}; }
  });
  window.MERKUR = { pencere() { const r = h0(G.r + 1); if (G.d !== 'bekle' || r < 0) return null; const L = B.L[r], z = L.z, x = oner().x; let t = 0; if (!acik(G.y, r, x)) return null; while (t < 6 && acik(G.y, r, x)) { L.z += YAVAS[G.y.kademe] / 60; t += 1 / 60; } L.z = z; return [r, L.t, t]; }, get G() { return G; }, get B() { return B; }, hop: (a, b) => hop(G.y, a, b), usta: g => { const h = usta(G.y, g || .2); return h && elYer(v3, h.x, .2, h.r * H); }, AYAR };
})();
