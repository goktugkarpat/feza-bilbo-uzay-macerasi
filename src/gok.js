/* Derin boyalı uzay arka planı. Sahibi: gezegen.
   KULLANIM (YER oyunu, uçuş, giriş):
     GOK.kur({sahne: SAHNE.sahne, kamera: SAHNE.kamera, renderer: SAHNE.cizici, kalite: 1})   bir kez; tekrar çağırmak zararsız
     GOK.tema('mars')            yumuşak geçer (1.6 sn);  GOK.tema('mars', 0) anında.   Adlar: GOK.temalar
     GOK.guncelle(dt, t)         her kare, kamera yerine oturduktan SONRA
     GOK.goster(true|false)      kendi gökyüzünü çizen oyunda kapat (hiç bedeli kalmaz)
     GOK.kayan()                 bir kayan yıldız geçir (dokununca oyuncak) · GOK.kayan(x, y) ekranın o yerinden (0..1, sol üst 0)
     GOK.kis(k)                  parlaklık 0..1 (önde önemli bir an varken söndür)
     GOK.kay = 1                 kamerayla derinlik kayması çarpanı (1: 100 birim yol ≈ yarım ekran; küçük sahnede büyüt, ör. 8)
   Nasıl: bulutsu bir kez küçük küp resme boyanır (tema değişince yeniden), sonra ekrana yalnız bu resim gelir: iPad için ucuz.
   Üç yıldız katı + bulutsu + öndeki ince pus ayrı hızda kayar. Kamera hangi uzaklıkta olursa olsun hep en arkadadır. */
(function () {
  'use strict';
  /* koyu: en derin · orta: geniş ışıma · a, b, c: bulutsu renkleri · yol: Samanyolu · yogun: bulutsu gücü */
  var TEMA = {
    gece: ['#120b38', '#2a1f70', '#6a3ab8', '#c850a8', '#2f8fd0', '#d8c8ff', 1],
    gunes: ['#1d0a34', '#4a1a58', '#a83a68', '#f08848', '#6a3ab0', '#ffe0b8', 1],
    merkur: ['#130c36', '#33276c', '#6c58a8', '#d08a68', '#4a78c0', '#f0dcd0', .8],
    venus: ['#1f0f38', '#50265e', '#a85070', '#f0a850', '#7a48a8', '#ffeac0', .9],
    dunya: ['#0b1040', '#1c3480', '#2f78c8', '#7a58d0', '#30b8c8', '#d0ecff', .9],
    ay: ['#0e0a30', '#221c60', '#4a48a0', '#7a60c0', '#3a70b0', '#dcdcff', .7],
    mars: ['#1c0b34', '#48204e', '#a04460', '#e08050', '#5a48b0', '#ffd8c0', .9],
    jupiter: ['#1a0c38', '#44245e', '#904a80', '#d88860', '#5058b8', '#ffe4cc', .85],
    saturn: ['#140d40', '#30286e', '#7858a8', '#c89868', '#3f70c0', '#fff0d0', .85],
    uranus: ['#0a1240', '#1a3c78', '#2f88a8', '#7060c8', '#50c8b8', '#d8fff8', .9],
    neptun: ['#090c40', '#162c88', '#2c58d0', '#7848c8', '#38a8e0', '#cce4ff', .95],
    pluton: ['#0f0a34', '#261e60', '#5a4a98', '#b86890', '#4a80c8', '#ffe4ec', .8]
  };
  var D = null, simdiki = '', t0 = 0, sil = [], V = function (h) { var n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
  function rasgele(s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var YOL = new THREE.Vector3(-.50, .85, .10).normalize();             // Samanyolu düzleminin dikmesi: ekranda çapraz geçer
  /* bulutsu boyası: rgb = arka (sRGB) , a = öndeki ince pus */
  var BOYA = `precision highp sampler3D; varying vec3 vP; uniform sampler3D uG; uniform vec3 k0,k1,k2,k3,k4,k5,uY; uniform float uYg;
  vec4 N(vec3 q){ vec3 i=floor(q),f=q-i; f=f*f*(3.-2.*f); return textureLod(uG,(i+f+.5)/32.,0.); }
  vec4 F(vec3 q){ vec4 s=vec4(0.); float a=.52; for(int i=0;i<7;i++){ s+=a*N(q); a*=.5; q=q.yzx*2.05+vec3(3.7,11.3,7.9); } return clamp((s-.5)*1.6+.5,0.,1.); }
  float kat(float x,float n){ float y=x*n,i=floor(y),f=y-i; return (i+smoothstep(.15,.85,f))/n; }
  void main(){ vec3 p=normalize(vP); vec4 w=F(p*1.3+2.), w2=F(p*2.7+(w.xyz-.5)*1.6); vec3 q=p+(w.xyz-.5)*.55+(w2.yzw-.5)*.16; vec4 a=F(q*1.9+7.), b=F(q*4.2+(a.xyz-.5)*1.2);
    float m=dot(p,uY)+(w.x-.5)*.34, yol=exp(-m*m*11.), dar=exp(-m*m*60.);
    vec3 c=mix(k0,k1,smoothstep(.25,.85,w.y*.6+yol*.45)); 
    float u=clamp(a.x*.80+b.y*.30-.05+yol*.12,0.,1.), v=clamp(a.z*.80+b.w*.30-.05,0.,1.), z=clamp(a.w*.8+b.x*.3-.05,0.,1.);      // üç bulut kümesi; kenarı ışıklı, içi koyu
    float A=kat(smoothstep(.46,.92,u),5.), B=kat(smoothstep(.52,.96,v),5.), Z=kat(smoothstep(.54,.98,z),5.);
    c=mix(c,k2,A*.56*uYg); c=mix(c,k4,Z*.42*uYg); c=mix(c,k3,B*.40*uYg);
    float e=smoothstep(.40,.62,b.z)*smoothstep(.50,.72,u); c+=k3*e*.10*uYg; c+=k5*dar*(.10+.24*kat(smoothstep(.35,.85,b.x),4.));      // Samanyolu ışığı
    float toz=smoothstep(.50,.72,F(q*3.1+19.).y+dar*.16-.04); c=mix(c,k0*1.05,toz*(.30+.42*dar));                                   // koyu toz şeritleri
    c*=.93+.14*N(vec3(q*vec3(18.,70.,18.))).x;                                                                               // fırça izi
    c=mix(k0,c,.80); c*=.90;
    float on=kat(smoothstep(.54,.95,F(p*1.6+31.+(w2.xyz-.5)*.9).x),4.); gl_FragColor=vec4(clamp(c+(N(p*310.).x-.5)*.012,0.,1.),on); }`;
  var KUBBE = `precision highp sampler3D; uniform sampler3D uG; uniform samplerCube uA,uB; uniform float uGec,uKis,uT; uniform mat3 uM,uM2; uniform vec3 uRa,uRb; varying vec3 vP;
  vec3 al(samplerCube s,vec3 d,vec3 e,vec3 r){ vec3 c=textureCube(s,d).rgb; float o=textureCube(s,e).a; return c+r*o*.17; }
  void main(){ vec3 d=normalize(uM*vP),e=normalize(uM2*vP); vec4 n=textureLod(uG,d*2.1,0.), n2=textureLod(uG,(d*vec3(1.,.35,1.)+n.xyz*.012)*5.3,0.); d+=(n.xyz-.5)*.016+(n2.xyz-.5)*.006; e+=(n.yzw-.5)*.02; d.x=-d.x; e.x=-e.x; vec3 c=al(uB,d,e,uRb); if(uGec<1.) c=mix(al(uA,d,e,uRa),c,uGec); c*=.955+.09*n2.w; c*=uKis;
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; gl_FragColor=vec4(sRGBTransferEOTF(vec4(max(c,0.),1.)).rgb,1.);
    #include <colorspace_fragment>
  }`;
  var KUBBE_K = 'varying vec3 vP; void main(){ vP=position; vec4 g=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=g.xyww; gl_Position.z*=.999999; }';
  var YILDIZ_K = `attribute vec4 o; attribute vec3 r; uniform mat3 uM; uniform float uT,uB,uKis; varying vec3 vR; varying float vP,vS; void main(){ vec4 g=projectionMatrix*vec4(mat3(viewMatrix)*(uM*position),1.); gl_Position=g.xyww; gl_Position.z*=.99999;
    float k=.72+.28*sin(uT*o.y+o.z); k*=1.-.5*pow(max(0.,sin(uT*o.y*.37+o.z*3.)),24.); vP=k*o.w*uKis; vR=r; vS=o.x; gl_PointSize=max(o.x*uB*(.86+.14*k),1.6); }`;
  var YILDIZ_A = `varying vec3 vR; varying float vP,vS; void main(){ vec2 q=(gl_PointCoord-.5)*2.; float d=length(q),a; if(vS>7.){ vec2 b=abs(q); float yi=max(0.,1.-(b.x*b.y*46.+d)); a=yi*yi*1.25+exp(-d*d*42.)*1.1+exp(-d*d*7.)*.20*(1.-smoothstep(.7,1.,d)); } else a=1.-smoothstep(.35,.95,d);
    a*=vP; vec3 c=mix(vR,vec3(1.),smoothstep(.5,1.1,a)*.7); gl_FragColor=vec4(sRGBTransferEOTF(vec4(min(c*min(a,1.),1.),1.)).rgb,1.);
    #include <colorspace_fragment>
  }`;
  /* uzak galaksi: eğik duran, çok ağır dönen sarmal */
  var GALAKSI = `uniform float uT,uKis; uniform vec3 uR1,uR2; varying vec2 vU; void main(){ vec2 q=(vU-.5)*2.; float r=length(q); if(r>1.) discard; float a=atan(q.y,q.x)-uT*.012, s=log(max(r,.02))*3.1, k=pow(.5+.5*cos(2.*(a+s)),1.6), k2=pow(.5+.5*cos(2.*(a+s)+1.1),7.); float b=exp(-r*r*46.), d=(1.-smoothstep(.15,1.,r)); float tn=fract(sin(dot(floor(vec2(a*14./3.14159+s*4.456,r*24.)),vec2(12.99,78.2)))*43758.5);
    vec3 c=mix(uR1,uR2,smoothstep(.1,.8,r))*k*d*.55-vec3(.10)*k2*d+vec3(1.,.92,.78)*b+vec3(1.,.85,.7)*exp(-r*r*9.)*.35; c+=step(.93,tn)*k*d*.35; c*=uKis*.52; gl_FragColor=vec4(sRGBTransferEOTF(vec4(clamp(c,0.,1.),1.)).rgb,1.);
    #include <colorspace_fragment>
  }`;
  var KAYAN_A = 'uniform float uG; varying vec2 vU; void main(){ float x=vU.x,y=abs(vU.y-.5)*2.; float g=pow(x,2.2)*(1.-smoothstep(.0,.12+.88*x*.55,y)); float b=exp(-(pow((x-.955)*9.,2.)+y*y*3.)*3.5); vec3 c=mix(vec3(.45,.65,1.),vec3(1.,.96,.82),x)*g*.8+vec3(1.,.97,.88)*b; gl_FragColor=vec4(sRGBTransferEOTF(vec4(clamp(c*uG,0.,1.),1.)).rgb,1.);\n#include <colorspace_fragment>\n}';
  function ek(u, k, a, o) { var m = new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: k, fragmentShader: a, depthWrite: false }, o || {})); sil.push(m); return m; }
  function kur(o) {
    o = o || {}; var S = window.SAHNE || {}, r = o.renderer || o.cizici || S.cizici, sahne = o.sahne || S.sahne, kam = o.kamera || S.kamera, i, j;
    if (D) { if (sahne && D.grup.parent !== sahne) sahne.add(D.grup); if (kam) D.kam = kam; return D.grup; }
    var kal = o.kalite == null ? (window.MV && MV.pc === false ? .7 : 1) : o.kalite, B = kal >= .9 ? 768 : 512, grup = new THREE.Group(); grup.name = 'gok';
    D = { grup: grup, r: r, kam: kam, kis: 1, gec: 1, sure: 1, u: { uG: { value: GEZEGEN.gurultu() }, uA: { value: null }, uB: { value: null }, uGec: { value: 1 }, uKis: { value: 1 }, uT: { value: 0 }, uM: { value: new THREE.Matrix3() }, uM2: { value: new THREE.Matrix3() }, uRa: { value: new THREE.Vector3() }, uRb: { value: new THREE.Vector3() } } };
    D.hedef = [0, 1].map(function () { var h = new THREE.WebGLCubeRenderTarget(B, { depthBuffer: false, generateMipmaps: false }); sil.push(h); return h; });
    D.bu = { uG: { value: GEZEGEN.gurultu() }, uY: { value: YOL }, uYg: { value: 1 } }; for (i = 0; i < 6; i++) D.bu['k' + i] = { value: new THREE.Vector3() };
    D.bs = new THREE.Scene(); D.bs.add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), ek(D.bu, 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', BOYA, { side: THREE.BackSide, depthTest: false }))); D.bk = D.hedef.map(function (h) { return new THREE.CubeCamera(.1, 10, h); });
    var kubbe = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), ek(D.u, KUBBE_K, KUBBE, { side: THREE.BackSide })); kubbe.renderOrder = -100; kubbe.frustumCulled = false; grup.add(kubbe);
    /* üç yıldız katı: uzak (çok, minik) · orta · yakın (az, ışıltılı) */
    var rs = rasgele(77), renkler = ['#ffffff', '#cfe0ff', '#ffe6b8', '#ffc9d8', '#bff0ff'].map(V), e1 = new THREE.Vector3().crossVectors(YOL, new THREE.Vector3(0, 0, 1)).normalize(), e2 = new THREE.Vector3().crossVectors(YOL, e1); D.kat = [];
    [[Math.round(5200 * kal), 2.0, 3.8, .8, .5], [1500, 3.4, 6.8, 1, .9], [260, 15, 46, 1, 1.6]].forEach(function (k, n) {
      var P = [], O = [], R = [], g = new THREE.BufferGeometry(), v = new THREE.Vector3(); for (i = 0; i < k[0]; i++) {
        if (rs() < [.62, .4, .15][n]) { var a = rs() * 6.283, h = (rs() + rs() + rs() - 1.5) * .34; v.copy(e1).multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)).addScaledVector(YOL, h).normalize(); } else { var z = rs() * 2 - 1, f = rs() * 6.283, c = Math.sqrt(1 - z * z); v.set(c * Math.cos(f), z, c * Math.sin(f)); }
        if (v.z > 0 && rs() < .6) v.z = -v.z;                                                 // kamera çoğunlukla -z'ye bakar: yıldızların çoğu orada
        P.push(v.x * 9, v.y * 9, v.z * 9); var b = Math.pow(rs(), 2.4); O.push(k[1] + (k[2] - k[1]) * b, .5 + rs() * 2.2, rs() * 40, k[3] * (.45 + .55 * rs())); var c2 = renkler[Math.floor(rs() * 5)]; R.push(c2.x, c2.y, c2.z); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('o', new THREE.Float32BufferAttribute(O, 4)); g.setAttribute('r', new THREE.Float32BufferAttribute(R, 3));
      var u = { uM: { value: new THREE.Matrix3() }, uT: D.u.uT, uKis: D.u.uKis, uB: { value: 1 } }, y = new THREE.Points(g, ek(u, YILDIZ_K, YILDIZ_A, { transparent: true, blending: THREE.AdditiveBlending })); y.frustumCulled = false; y.renderOrder = -99 + n; grup.add(y); D.kat.push({ u: u, hiz: k[4] }); sil.push(g); });
    /* galaksiler */
    D.gal = [[-.22, .15, -1, .075, '#ffd0e8', '#7aa8ff', 1.12, .5], [.27, -.17, -1, .035, '#ffe8b8', '#b088ff', 1.0, 2.1], [.2, .5, 1, .16, '#c8e8ff', '#e080d0', 1.0, 1.1]].map(function (g) {
      var u = { uT: D.u.uT, uKis: D.u.uKis, uR1: { value: V(g[4]) }, uR2: { value: V(g[5]) }, uM: { value: new THREE.Matrix3() } }, yer = new THREE.Vector3(g[0], g[1], g[2]).normalize(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ek(u, 'uniform mat3 uM; varying vec2 vU; void main(){ vU=uv; vec4 g=projectionMatrix*vec4(mat3(viewMatrix)*(uM*mat3(modelMatrix)*position+uM*modelMatrix[3].xyz),1.); gl_Position=g.xyww; gl_Position.z*=.99999; }', GALAKSI, { transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.position.copy(yer).multiplyScalar(9); m.lookAt(0, 0, 0); m.rotateZ(g[7]); m.rotateX(g[6]); m.scale.setScalar(9 * g[3]); m.matrixAutoUpdate = false; m.updateMatrix(); m.frustumCulled = false; m.renderOrder = -98; grup.add(m); D.kat.push({ u: u, hiz: .7 }); return m; });
    /* kayan yıldızlar: ekran düzleminde, sönerek geçer */
    D.ky = [0, 1, 2].map(function () { var u = { uG: { value: 0 }, uP: { value: new THREE.Vector4() }, uE: { value: 1 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ek(u, 'uniform vec4 uP; uniform float uE; varying vec2 vU; void main(){ vU=uv; float s=sin(uP.z),c=cos(uP.z); vec2 q=vec2((uv.x-1.)*uP.w,(uv.y-.5)*.022); q=vec2(c*q.x-s*q.y,s*q.x+c*q.y); gl_Position=vec4(uP.x+q.x*2./uE,uP.y+q.y*2.,.99998,1.); }', KAYAN_A, { transparent: true, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.visible = false; m.renderOrder = -95; grup.add(m); return { m: m, u: u, t: -1, x: 0, y: 0, a: 0, s: 1 }; });
    D.sonraki = 5; if (sahne) sahne.add(grup); tema(simdiki || 'gece', 0, true); return grup;
  }
  /* bulutsuyu küp resme boya (tek seferlik, ~1 kare) */
  function boya(ad, i) { var T = TEMA[ad]; for (var k = 0; k < 6; k++) D.bu['k' + k].value.copy(V(T[k])); D.bu.uYg.value = T[6]; var r = D.r, oto = r.autoClear, h = r.getRenderTarget(); r.autoClear = true; D.bk[i].update(r, D.bs); r.setRenderTarget(h); r.autoClear = oto; return V(T[4]).lerp(V(T[2]), .4); }
  var bi = 0;
  function tema(ad, sure, zorla) {
    if (!TEMA[ad]) ad = 'gece'; if (!D) { simdiki = ad; return; } if (ad === simdiki && !zorla) return; simdiki = ad; bi = 1 - bi;
    D.u.uA.value = D.hedef[1 - bi].texture; D.u.uRa.value.copy(D.u.uRb.value); D.u.uRb.value.copy(boya(ad, bi)); D.u.uB.value = D.hedef[bi].texture; D.sure = sure == null ? 1.6 : sure; D.gec = D.sure > 0 ? 0 : 1; D.u.uGec.value = D.gec;
  }
  var e = new THREE.Euler(), m4 = new THREE.Matrix4(), b2 = new THREE.Vector2();
  function donus(m3, x, y, k, ters) { e.set(-y * k, x * k, 0); m4.makeRotationFromEuler(e); m3.setFromMatrix4(m4); if (ters) m3.transpose(); }
  function guncelle(dt, t) {
    if (!D || !D.grup.visible) return; t0 = D.u.uT.value = t == null ? t0 + dt : t; if (D.gec < 1) { D.gec = Math.min(1, D.gec + dt / D.sure); D.u.uGec.value = D.gec * D.gec * (3 - 2 * D.gec); }
    D.u.uKis.value += (D.kis - D.u.uKis.value) * (1 - Math.exp(-4 * dt));
    var k = D.kam, x = 0, y = 0, i; if (k) { k.updateWorldMatrix(true, false); var w = k.matrixWorld.elements; x = w[12] * .0026 * GOK.kay; y = w[13] * .0026 * GOK.kay; } x += t0 * .0008;     // kendiliğinden de çok ağır süzülür
    donus(D.u.uM.value, x, y, .45, true); donus(D.u.uM2.value, x, y, 1.25, true); D.r.getDrawingBufferSize(b2);
    for (i = 0; i < D.kat.length; i++) { var q = D.kat[i]; donus(q.u.uM.value, x, y, q.hiz); if (q.u.uB) q.u.uB.value = Math.max(.6, b2.y / 1024); }
    if ((D.sonraki -= dt) < 0) { D.sonraki = 7 + Math.random() * 9; kayan(); }
    for (i = 0; i < D.ky.length; i++) { q = D.ky[i]; if (q.t < 0) continue; q.t += dt / q.s; if (q.t >= 1) { q.t = -1; q.m.visible = false; continue; } var yl = q.t * .95, en = b2.x / Math.max(1, b2.y); q.u.uE.value = en; q.u.uG.value = Math.min(1, q.t * 6) * Math.min(1, (1 - q.t) * 2.2) * D.u.uKis.value; q.u.uP.value.set(q.x + Math.cos(q.a) * yl * 2 / en, q.y + Math.sin(q.a) * yl * 2, q.a, .10 + .26 * Math.sin(Math.PI * Math.min(1, q.t * 1.3 + .1))); }
  }
  function kayan(x, y) { if (!D) return; for (var i = 0; i < D.ky.length; i++) { var q = D.ky[i]; if (q.t >= 0) continue; var sol = x == null ? Math.random() < .5 : x > .5; q.x = x == null ? (sol ? .2 + Math.random() * .7 : -.9 + Math.random() * .7) : x * 2 - 1; q.y = y == null ? .55 + Math.random() * .4 : 1 - y * 2; q.a = sol ? Math.PI + .35 + Math.random() * .35 : -.35 - Math.random() * .35; q.s = .9 + Math.random() * .4; q.t = 0; q.m.visible = true; return; } }
  window.GOK = { kur: kur, tema: tema, guncelle: guncelle, kayan: kayan, kay: 1, kis: function (k) { if (D) D.kis = k; }, goster: function (v) { if (D) D.grup.visible = !!v; }, temalar: Object.keys(TEMA), renkler: TEMA, get simdi() { return simdiki; }, get grup() { return D && D.grup; },
    sil: function () { if (!D) return; if (D.grup.parent) D.grup.parent.remove(D.grup); sil.forEach(function (x) { x.dispose(); }); sil = []; D = null; simdiki = ''; } };
})();
