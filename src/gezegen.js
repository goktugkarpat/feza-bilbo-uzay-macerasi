/* Boyalı gezegenler. Sahibi: gezegen.
   var g = GEZEGEN.olustur('jupiter', {yaricap: 2, kalite: 1, donme: 1, bak: boylam°, halka: true});
     g.grup           sahneye ekle (konumu/ölçeği serbest)      g.guncelle(dt, t)   her kare
     g.kipirt(guc, nokta)  dokununca esneyip parlar (nokta: dünya konumu; oradan ışık dalgası yayılır)
     g.isik(yon)      yon: dünyada ışığın GELDİĞİ yön (Vector3) · null = kameraya göre sol üst (varsayılan, oyunun öteki boyalarıyla aynı)
     g.parla(k)       sürekli ışıma 0..1 (seçiliyken)            g.donme  dönüş hızı çarpanı         g.sil()
     iPad'de (MV.pc === false) yüzey kendiliğinden ucuz yoldan çizilir; {ucuz: true|false} ile zorlanır.
     g.konum(enlem°, boylam°, vektör, yukseklik)  yüzeydeki yerin dünya konumu (ör. Olimpos: GEZEGEN.yer.olimpos)
   Adlar: GEZEGEN.adlar. Hepsi gölgelendiriciyle boyanır; ortak 32³ gürültü + gerekene 512×256 el çizimi harita. */
(function () {
  'use strict';
  var R3 = Math.PI / 180, V3 = THREE.Vector3;
  function rasgele(s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function yon(en, boy, v) { en *= R3; boy *= R3; return (v || new V3()).set(Math.cos(en) * Math.cos(boy), Math.sin(en), -Math.cos(en) * Math.sin(boy)); }
  /* ---------- ortak gürültü (gök de kullanır) ---------- */
  var gur = null;
  function gurultu() {
    if (gur) return gur; var n = 32 * 32 * 32 * 4, d = new Uint8Array(n), r = rasgele(41); for (var i = 0; i < n; i++) d[i] = r() * 256;
    gur = new THREE.Data3DTexture(d, 32, 32, 32); gur.format = THREE.RGBAFormat; gur.minFilter = gur.magFilter = THREE.LinearFilter; gur.wrapS = gur.wrapT = gur.wrapR = THREE.RepeatWrapping; gur.unpackAlignment = 1; gur.needsUpdate = true; return gur;
  }
  /* ---------- el çizimi haritalar: her kanal ayrı çizilir, yumuşatılır; kıyı eşikle boyanır ---------- */
  var HARITA = {}, W = 512, H = 256;
  function harita(ad, kanallar) {
    if (HARITA[ad]) return HARITA[ad];
    var d = new Uint8Array(W * H * 4), tv = document.createElement('canvas'); tv.width = W; tv.height = H; var x = tv.getContext('2d', { willReadFrequently: true });
    kanallar.forEach(function (k, ki) {
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = x.lineCap = 'round';
      k.ciz({
        x: x, renk: function (v) { x.fillStyle = x.strokeStyle = 'rgb(' + v * 255 + ',' + v * 255 + ',' + v * 255 + ')'; },
        cok: function (P) { for (var s = -W; s <= W; s += W) { x.beginPath(); for (var i = 0; i < P.length; i += 2) x.lineTo((P[i] + 180) / 360 * W + s, (90 - P[i + 1]) / 180 * H); x.closePath(); x.fill(); } },
        elips: function (bo, en, rb, re, aci) { var kk = 1 / Math.max(.2, Math.cos(en * R3)); for (var s = -W; s <= W; s += W) { x.beginPath(); x.ellipse((bo + 180) / 360 * W + s, (90 - en) / 180 * H, rb * kk / 360 * W, re / 180 * H, (aci || 0) * R3, 0, 7); x.fill(); } },
        cizgi: function (P, kal) { x.lineWidth = kal / 180 * H; x.beginPath(); for (var i = 0; i < P.length; i += 2) x.lineTo((P[i] + 180) / 360 * W, (90 - P[i + 1]) / 180 * H); x.stroke(); }
      });
      var q = x.getImageData(0, 0, W, H).data, a = new Float32Array(W * H), b = new Float32Array(W * H), i, j, g, t; for (i = 0; i < W * H; i++) a[i] = q[i * 4];
      for (g = 0; g < 3; g++) { var r = k.bulan, m = 2 * r + 1; // üç kutu ≈ yumuşak
        for (j = 0; j < H; j++) { t = 0; for (i = -r; i <= r; i++) t += a[j * W + (i + W) % W]; for (i = 0; i < W; i++) { b[j * W + i] = t / m; t += a[j * W + (i + r + 1) % W] - a[j * W + (i - r + W) % W]; } }
        for (i = 0; i < W; i++) { t = 0; for (j = -r; j <= r; j++) t += b[Math.min(H - 1, Math.max(0, j)) * W + i]; for (j = 0; j < H; j++) { a[j * W + i] = t / m; t += b[Math.min(H - 1, j + r + 1) * W + i] - b[Math.max(0, j - r) * W + i]; } } }
      for (i = 0; i < W * H; i++) d[i * 4 + ki] = a[i];
    });
    return HARITA[ad] = veri(d, W, H);
  }
  function veri(d, w, h) { var t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; }
  /* kuşak rengi: [enlem°, renk, …] kuzeyden güneye; komşular arası kısa boyalı geçiş */
  function kusak(L) {
    var d = new Uint8Array(512 * 4), c = [], i, j; for (i = 0; i < L.length; i += 2) c.push([L[i], parseInt(L[i + 1].slice(1), 16)]);
    for (i = 0; i < 512; i++) { var e = 90 - (i + .5) / 512 * 180; for (j = 0; j < c.length - 1 && c[j + 1][0] > e; j++); var n = c[Math.min(j + 1, c.length - 1)], g = Math.min(1, Math.max(0, 1 - (e - n[0]) / 2.2)); g = g * g * (3 - 2 * g); for (var k = 0; k < 3; k++) { var s = 16 - 8 * k; d[i * 4 + k] = ((c[j][1] >> s) & 255) * (1 - g) + ((n[1] >> s) & 255) * g; } d[i * 4 + 3] = 255; }
    return veri(d, 512, 1);
  }
  var KITALAR = [
    [-17, 15, -16, 21, -10, 30, -6, 35, 10, 37, 11, 33, 20, 31, 32, 31, 35, 27, 43, 12, 51, 12, 42, -2, 40, -15, 35, -24, 32, -29, 26, -34, 18, -34, 12, -18, 13, -8, 9, 0, 9, 4, -8, 4, -13, 9], [49, -12, 50, -16, 47, -25, 44, -24, 44, -17],
    [-9, 37, -9, 43, -2, 43.5, -1, 46, -4.5, 48.5, 2, 51, 7, 53.5, 9, 57, 11, 54, 19, 54.5, 23, 59, 30, 60, 33, 66, 44, 67, 55, 69, 68, 69, 73, 73, 95, 77, 108, 77, 130, 72, 150, 72, 170, 70, 190, 66, 177, 62, 163, 60, 162, 55, 157, 51, 155, 58, 142, 59, 136, 54, 141, 52, 135, 44, 129, 41, 129, 35, 126, 35, 125, 39, 118, 39, 122, 37, 119, 34, 122, 30, 117, 23, 108, 21, 109, 12, 105, 9, 100, 13, 104, 1, 100, 6, 97, 17, 91, 22, 80, 15, 80, 11, 77, 8, 73, 19, 67, 25, 57, 26, 50, 30, 48, 30, 52, 24, 56, 26, 59, 22, 52, 16, 43, 13, 35, 28, 34, 31, 36, 36, 28, 37, 26, 40, 23, 40, 23, 37, 20, 40, 13, 45, 12, 44, 18, 40, 16, 38, 10, 44, 3, 43, 0, 39, -2, 37, -6, 36],
    [5, 59, 6, 62, 14, 67, 25, 71, 40, 67, 33, 66, 30, 61, 24, 65.5, 21, 64, 18, 61, 16, 57, 13, 55.5, 11, 59, 8, 58], [-5, 50, 1, 51, 0, 53, -2, 56, -3, 59, -6, 57, -3, 54, -5, 52], [130, 32, 135, 33.5, 141, 35, 143, 40, 146, 44, 141, 46, 138, 38, 132, 35.5],
    [-168, 66, -156, 71, -130, 70, -110, 68, -95, 69, -82, 69, -94, 60, -92, 57, -82, 55, -80, 51, -78, 56, -77, 62, -65, 58, -56, 52, -65, 49, -66, 44, -70, 42, -76, 36, -81, 31, -80, 25, -83, 29, -90, 30, -97, 27, -97, 21, -94, 18, -90, 21, -87, 21, -89, 16, -83, 15, -83, 10, -77, 9, -80, 7, -86, 11, -95, 15.5, -105, 20, -110, 27, -117, 33, -124, 40, -124, 48, -133, 56, -150, 60, -162, 55, -158, 59, -165, 61],
    [-55, 82, -30, 83, -20, 76, -24, 70, -42, 60, -50, 62, -54, 70, -65, 76], [-65, 62, -62, 67, -80, 74, -90, 73, -75, 67], [-78, 8, -72, 12, -60, 9, -50, 1, -35, -6, -39, -17, -48, -26, -57, -37, -65, -42, -68, -54, -74, -52, -73, -38, -70, -18, -81, -5, -78, 2],
    [114, -22, 122, -18, 130, -12, 136, -12, 140, -17, 142, -11, 146, -19, 153, -27, 150, -37, 144, -38, 138, -34, 130, -32, 116, -35], [131, -1, 141, -3, 150, -10, 140, -8], [95, 6, 106, -5, 104, -6, 98, 0], [167, -46, 173, -40, 178, -38, 175, -42, 170, -47],
    [-180, -90, -180, -78, -150, -76, -120, -73, -75, -72, -60, -64, -58, -68, -62, -76, -30, -77, -10, -71, 40, -69, 80, -67, 130, -66, 165, -70, 168, -78, 180, -78, 180, -90]];
  /* Plüton'un kalbi: iki loblu; sol lob (Sputnik Ovası) düz ve parlak. tam=0: yalnız sol lob */
  function kalpEgri(tam) { var P = [], i, t; for (i = 0; i < 60; i++) { t = i / 60 * Math.PI * 2; var x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), en = 6 + y * 2.15; if (!tam) x = Math.min(x, 1.5) * .93; P.push(-180 + x * 1.95 / Math.cos(en * R3) * .95, tam ? en : 6 + (y - 1) * 2.0); } return P; }
  var doku = {
    dunya: function () { return harita('dunya', [
      { bulan: 1, ciz: function (c) { KITALAR.forEach(c.cok); [[-18, 65, 5, 2.2], [114, 1, 5, 4.5], [121, -2, 2.5, 3], [122, 13, 3, 5], [-79, 22, 5, 1.2], [-110, 72, 9, 3], [-85, 79, 8, 3], [147, -42, 2, 2], [110, -7.5, 6, 1.3], [-8, 53, 2.2, 2.2], [-71, 19, 3, 1.4], [81, 7, 1.6, 2]].forEach(function (e) { c.elips.apply(0, e); }); c.renk(0); c.elips(35, 43.3, 5, 2.2); c.elips(51, 42, 2.4, 5.5, -15); c.elips(-85, 45, 4, 1.8); } },
      { bulan: 6, ciz: function (c) { c.elips(10, 23, 28, 9); c.elips(46, 24, 11, 9); c.elips(62, 33, 10, 7); c.elips(85, 41, 15, 5); c.elips(133, -25, 15, 8); c.elips(-108, 33, 9, 8); c.elips(20, -24, 6, 6); c.elips(-69, -28, 3, 14); } },
      { bulan: 3, ciz: function (c) { c.x.fillRect(0, 0, W, 16); c.x.fillRect(0, H - 34, W, 34); c.elips(-40, 74, 14, 10); } },
      { bulan: 2, ciz: function (c) { c.renk(.8); c.cizgi([-71, 8, -78, -4, -70, -18, -71, -35, -72, -50], 4); c.cizgi([-150, 63, -125, 53, -112, 42, -105, 32, -100, 20], 5); c.cizgi([5, 45, 14, 47, 25, 46], 2.5); c.cizgi([38, 39, 45, 38, 55, 36], 3); c.cizgi([70, 37, 80, 32, 95, 29, 103, 28], 6); c.cizgi([38, 10, 37, -3, 32, -14], 3); c.cizgi([60, 67, 59, 52], 2.5); c.cizgi([148, -20, 149, -36], 2); } }]); },
    ay: function () { return harita('ay', [{ bulan: 3, ciz: function (c) { [[-57, 18, 22, 26], [-16, 33, 17, 15], [17, 28, 11, 10], [31, 8, 13, 9], [59, 17, 7, 6], [51, -8, 8, 11], [34, -15, 6, 6], [-39, -24, 6, 6], [-17, -21, 11, 9], [-23, -10, 9, 8], [0, 56, 30, 3], [-20, 7, 9, 7]].forEach(function (e) { c.elips.apply(0, e); }); c.renk(.75); c.elips(-95, -19, 5, 5); c.elips(148, 27, 5, 4); } }]); },
    mars: function () { return harita('mars', [
      { bulan: 4, ciz: function (c) { [[70, 8, 7, 14], [20, -4, 22, 4], [-15, -8, 14, 6], [100, -22, 34, 9], [150, -30, 28, 9], [-30, 48, 24, 8], [-85, -28, 12, 7], [-155, -34, 24, 8], [130, 60, 60, 6], [40, -40, 30, 6], [-50, -45, 22, 5]].forEach(function (e) { c.elips.apply(0, e); }); } },
      { bulan: 1, ciz: function (c) { c.renk(.85); c.cizgi([-104, -6, -98, -8, -92, -7, -84, -8.5, -76, -9.5, -68, -12.5, -60, -14, -50, -12.5, -42, -10], 1.7); c.cizgi([-80, -5.5, -72, -6.5, -66, -7], 1.2); c.cizgi([-78, -11, -66, -11.5, -60, -12], 1.3); c.cizgi([-42, -10, -37, -3, -34, 4], 1.7); c.cizgi([-104, -6, -107, -3, -108, 1], 1.4); c.cizgi([-98, -8, -101, -11], 1.4); c.cizgi([-60, -14, -56, -18], 1.3); } }]); },
    pluton: function () { return harita('pluton', [
      { bulan: 2, ciz: function (c) { c.cok(kalpEgri(1)); } },   // kalp
      { bulan: 6, ciz: function (c) { c.elips(92, -8, 48, 11); c.elips(50, -14, 26, 9); c.elips(-85, -8, 24, 9); c.elips(-125, -28, 18, 8); } },
      { bulan: 2, ciz: function (c) { c.cok(kalpEgri(0)); } }]); }
  };
  /* ---------- boya kutusu (GLSL) ---------- */
  var ORTAK = `
  precision highp sampler3D;
  uniform sampler3D uG; uniform vec3 uKam,uL; uniform float uT,uPar; uniform vec4 uDalga; varying vec3 vP;
  vec4 N(vec3 q){ vec3 i=floor(q),f=q-i; f=f*f*(3.-2.*f); return textureLod(uG,(i+f+.5)/32.,0.); }
  float px;
  vec4 F(vec3 q,float fr){ vec4 s=vec4(0.); float a=.54; for(int i=0;i<OKT;i++){ float w=1.-smoothstep(.35,1.1,px*fr); if(w<=0.){ s+=a*2.*.5; break; } s+=a*mix(vec4(.5),N(q),w); a*=.5; fr*=2.07; q=q.yzx*2.07+vec3(3.7,11.3,7.9); } return clamp((s-.5)*1.55+.5,0.,1.); }
  float ks(float e,float x){ float w=max(fwidth(x)*.8,.004); return smoothstep(e-w,e+w,x); }
  float yb(float a,float b,float x){ return smoothstep(a,b,x); }
  vec3 dy(vec3 p,float a){ float s=sin(a),c=cos(a); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); }
  /* guaj katı: x'i n basamağa yumuşakça böler; ke: katın kuruyan koyu kenarı */
  float ke; float kat(float x,float n){ float y=x*n,i=floor(y),f=y-i; ke=1.-abs(f-.5)*2.; ke*=ke; return (i+smoothstep(.28,.72,f))/n; }
  #define C(r,g,b) (vec3(r,g,b)/255.)
  `;
  var YUZEY_BAS = `
  uniform sampler2D uH,uB; uniform vec3 uHava,uGol; uniform float uHavaK;
  #ifdef KRATER
  uniform vec4 uK[KRATER];
  #endif
  vec3 eg,gece; float par,spek,yum;
  vec4 hr(vec3 p){ return textureLod(uH,vec2(atan(-p.z,p.x)*.1591549+.5,.5-asin(clamp(p.y,-1.,1.))*.3183099),0.); }
  vec3 kus(float y){ return textureLod(uB,vec2(.5-asin(clamp(y,-1.,1.))*.3183099,.5).xy,0.).rgb; }
  /* çukur: içi oyuk, kenarı kabarık; x: merkeze uzaklık/yarıçap */
  void cukur(vec3 u,float x,float g,inout vec3 c){ float ic=1.-smoothstep(.80,.98,x), kn=smoothstep(.80,.98,x)*(1.-smoothstep(1.0,1.45,x)); eg+=u*(ic*x*1.15-kn*.75)*g; c=mix(c,c*.86,ic*g*.8); c=mix(c,min(c*1.12+.03,1.),kn*.6*g); }
  void minik(vec3 p,float f,float g,inout vec3 c){ float w=1.-smoothstep(.04,.14,px*f); if(w<=0.) return; vec3 q=p*f,i=floor(q); vec4 h=texelFetch(uG,ivec3(i)&31,0); vec3 d=q-i-.5-(h.xyz-.5)*.42; float r=.08+.20*h.w*h.w, x=length(d)/r; if(x<1.5) cukur(d/(r*max(x,.01)),x,g*w,c); }
  /* kabartma: gürültü yüksekliğinin iki yanına bakarak eğim */
  float yk(vec3 p,float f){ vec3 q=p*f; float s=0.,a=.54; for(int i=0;i<OKB;i++){ float w=1.-smoothstep(.35,1.1,px*f); if(w<=0.) break; s+=a*(N(q).x-.5)*w; a*=.5; f*=2.07; q=q.yzx*2.07+vec3(3.7,11.3,7.9); } return s*1.55; }
  void engebe(vec3 p,float f,float g){ vec3 a=normalize(cross(p,vec3(.13,1.,.21))),b=cross(p,a); float e=max(.35/f*.5,px*1.5),h=yk(p,f); eg+=(a*(yk(p+a*e,f)-h)+b*(yk(p+b*e,f)-h))/e/f*g; }
  /* fırça izi: s yönünde uzun sürüşler */
  float firca(vec3 p,vec3 s,float f){ float w=1.-smoothstep(.2,.7,px*f); vec4 a=N(p*s*f+7.3); return (a.x*.6+a.y*.4-.5)*w; }
  /* akan kuşak: farklı enlem farklı hızda akar, desen hiç sünmez (iki evre çapraz geçer) */
  vec4 akis(vec3 p,vec3 s,float hiz,float sure){ vec4 t=vec4(0.); for(int k=0;k<2;k++){ float T=uT/sure+float(k)*.5+.13,ph=fract(T),w=1.-abs(2.*ph-1.); vec3 q=dy(p,-hiz*(ph-.5)); t+=w*F(q*s+floor(T)*5.3+float(k)*2.7,max(s.x,s.y*.6)); } return t; }
  `;
  var YUZEY_ANA = `
  void main(){
    vec3 p=normalize(vP), V=normalize(uKam-vP); px=max(length(dFdx(vP)),length(dFdy(vP))); eg=vec3(0.); gece=vec3(0.); par=0.; spek=0.; yum=1.; vec3 c=vec3(.5),gol=uGol; float golge=1.;
    { DESEN }
    vec3 n=normalize(p-eg); float el=(N(p*5.).x-.5)*.10+firca(p,vec3(1.,.35,1.),34.)*.10, d=dot(n,uL)+el, D=dot(p,uL);
    float a=smoothstep(-.34*yum,-.04,d), b=smoothstep(.10,.10+.26*yum,d), t=smoothstep(.70,.95,d); a*=smoothstep(-.40,.04,D+el); b*=smoothstep(-.10,.30,D+el)*golge; a*=mix(1.,golge,.55);
    float g=dot(c,vec3(.3,.55,.15)); vec3 dc=mix(vec3(g),c,1.18);
    vec3 r=mix(dc*gol*.50+gol*.050,mix(dc,dc*gol,.55)*.92,a); r=mix(r,c,b); r=mix(r,min(c*1.10+vec3(.055,.045,.02),1.),t*.8);
    float fr=1.-max(dot(p,V),0.), isikli=smoothstep(-.35,.45,D);
    r=mix(r,uHava*.55+c*.10,smoothstep(.45,1.,fr)*(1.-a)*.35);                                            // gece yüzünde gökten vuran ışık
    r=mix(r,uHava,(pow(fr,2.6)*.62+smoothstep(.74,.80,fr)*.10)*isikli*uHavaK);                          // hava: kenarda birikir, dışında ince boya çizgisi
    vec3 h=normalize(uL+V); float sp=dot(normalize(p-eg*.4),h); r=mix(r,vec3(1.,.98,.92),smoothstep(.984,.998,sp+el*.16)*spek*.50); r+=vec3(.30,.32,.30)*smoothstep(.78,.99,sp)*spek*.32;
    r=mix(r,c,par); r+=gece*(1.-a);
    if(px<.006) r+=(N(p*150.).x-.5)*.045*(1.-smoothstep(.002,.006,px));                                               // kâğıt dokusu (yalnız yakından)
    if(uDalga.w>0.){ float dl=acos(clamp(dot(p,uDalga.xyz),-1.,1.))-uDalga.w; r+=(uHava*.6+.4)*exp(-dl*dl*60.)*.55*step(.001,uDalga.w)*(1.-uDalga.w/3.2); }
    r=mix(r,min(r*1.18+uHava*.22,1.),uPar*(.35+.65*fr));
    #ifdef PISIR
    gl_FragColor=vec4(clamp(r+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,0.,1.),1.);
    #else
    gl_FragColor=vec4(sRGBTransferEOTF(vec4(clamp(r,0.,1.),1.)).rgb,1.);
    #include <colorspace_fragment>
    #endif
  }`;
  /* dış kabuk: mürekkep çizgisi + ışıyan hava. h: ışının yüzeyden yüksekliği (yarıçap birimi), k: en yakın noktanın yönü */
  var HALE_ANA = `
  uniform vec3 uHava,uMur; uniform float uHavaK,uGen,uCiz;
  void main(){
    vec3 y=normalize(vP-uKam), e=uKam-y*dot(uKam,y); float b=length(e),h=b-1.; vec3 k=e/max(b,1e-4); px=fwidth(h); if(h>KABUK-1.) discard;
    float D=dot(k,uL), isikli=.22+.78*smoothstep(-.75,.35,D), x=max(h,0.)/uGen; vec4 s=N(k*3.+vec3(0.,uT*.05,0.));
    float son=1.-smoothstep(.55,1.,h/(KABUK-1.)), pr=exp(-x*3.2)*.75+exp(-x*9.)*.35; pr*=.9+.35*(s.y-.5); vec3 c=uHava; float cz=uCiz; DESEN
    vec3 r=sRGBTransferEOTF(vec4(clamp(c,0.,1.),1.)).rgb; float al=clamp(pr*isikli*uHavaK*son*(1.+uPar*.9),0.,1.);
    float w=max(cz*(.62+.8*s.x)*(1.15-.35*D),px*.9), m=(1.-smoothstep(w-px*.7,w+px*.7,h))*step(.0001,cz);
    vec3 mr=sRGBTransferEOTF(vec4(uMur,1.)).rgb; gl_FragColor=vec4(mix(r*al,mr,m),mix(al*.55,1.,m));
    #include <colorspace_fragment>
  }`;
  var KOSE = 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';

  /* ---------- gezegenler ----------  egim: eksen yatıklığı°, hiz: dönüş (rad/sn, + doğuya), bak: başta öne gelen boylam */
  var LEKE = 'vec3 kc=vec3(%c), kd=normalize(cross(vec3(0.,1.,0.),kc)), kk=cross(kc,kd); vec2 s=vec2(dot(p,kd),dot(p,kk))/vec2(%e); float sr=dot(p,kc)>0.?length(s):9., sa=atan(s.y,s.x);';
  function leke(en, bo, e) { var v = yon(en, bo); return LEKE.replace('%c', [v.x, v.y, v.z].map(function (q) { return q.toFixed(4); }).join()).replace('%e', e); }
  function yonG(en, bo) { var v = yon(en, bo); return 'vec3(' + [v.x, v.y, v.z].map(function (q) { return q.toFixed(4); }).join() + ')'; }
  var G = {
    gunes: { hava: '#ffb13d', gol: '#ffffff', havaK: 1, gen: .5, kabuk: 1.95, ciz: 0, egim: 7, hiz: .035, desen: `
      vec4 w=F(p*1.7+vec3(0.,uT*.03,0.),1.7); vec3 q=p+(w.xyz-.5)*.42; vec4 a=F(q*3.4-vec3(uT*.05,0.,uT*.04),3.4), b=F(q*8.5+(a.yzw-.5)*3.+vec3(0.,uT*.12,0.),8.5);
      float x=clamp(a.x*.62+b.y*.52-.06,0.,1.), k=kat(x,5.);
      c=mix(C(226,72,22),C(250,128,26),yb(.14,.36,k)); c=mix(c,C(255,176,42),yb(.34,.52,k)); c=mix(c,C(255,216,84),yb(.50,.68,k)); c=mix(c,C(255,246,186),yb(.68,.88,k)); c=mix(c,C(206,58,22),ke*.13);
      float hc=abs(b.w-.5); c=mix(c,C(255,250,206),(1.-ks(.022,hc))*.55*yb(.4,.6,x));                      // kıvrılan parlak iplikler
      float l=F(p*5.2+9.,5.2).z-.30*smoothstep(.5,.75,abs(p.y))-.25*smoothstep(.10,.0,abs(p.y)); c=mix(c,C(232,104,28),yb(.83,.87,l)*.7); c=mix(c,C(176,62,26),yb(.89,.92,l)*.8);  // güneş lekeleri
      float f0=1.-dot(p,V); c=mix(c,C(255,120,24),smoothstep(.35,1.,f0)*.62); c=mix(c,C(255,236,150),smoothstep(.86,1.,f0)*.6); par=1.;`,
      hale: `vec4 z=N(k*4.2+vec3(h*2.4-uT*.32)*sign(k)), z2=N(k*10.+vec3(h*5.-uT*.75)*sign(k)); float dil=z.x*.62+z2.y*.38, al0=1.-smoothstep(0.,.05+.42*dil*dil,h); isikli=1.;
        float al1=1.-smoothstep(0.,.02+.24*dil*dil,h); pr=exp(-x*2.6)*.62+al0*.62+al1*.5; c=mix(C(255,120,30),C(255,178,60),al0); c=mix(c,C(255,236,150),al1);` },
    merkur: { hava: '#f3d9b8', gol: '#7a6fb0', havaK: .28, gen: .05, egim: 0, hiz: .03, krater: [18, 5, .05, .17], bak: 150, desen: `
      vec4 f=F(p*1.8+(F(p*2.6+4.,2.6).xyz-.5)*1.2,1.8), g=F(p*6.,6.); float x=kat(clamp(f.x*.75+g.y*.35-.05,0.,1.),5.);
      c=mix(C(128,112,122),C(170,148,140),yb(.2,.45,x)); c=mix(c,C(206,182,158),yb(.42,.66,x)); c=mix(c,C(232,212,182),yb(.66,.9,x)); c*=1.-ke*.07; c=mix(c,C(126,132,168),yb(.55,.75,f.z)*.38);
      float cl=distance(p,${yonG(30, 162)}); c=mix(c,C(236,196,138),(1.-ks(.40,cl+(f.y-.5)*.14))*.62); eg+=normalize(p-${yonG(30, 162)})*(smoothstep(.36,.42,cl)-smoothstep(.42,.52,cl))*-.35;    // Kaloris havzası
      ISIN engebe(p,5.,.55); KRAT minik(p,6.,.9,c); minik(p+3.1,13.,.8,c); c*=1.+firca(p,vec3(1.,.3,.6),26.)*.22;` },
    venus: { hava: '#ffe9a8', gol: '#b0608a', havaK: 1, gen: .13, egim: 3, hiz: -.05, bak: 0, desen: `
      float y=p.y; vec3 q=dy(p,.55*abs(y)*(1.+abs(y))+uT*.035); vec4 w=F(q*vec3(1.6,2.6,1.6),1.6); q+=(w.xyz-.5)*vec3(.55,.30,.55);     // geriye savrulan kuşaklar
      vec4 a=F(q*vec3(2.1,6.5,2.1)+vec3(0.,uT*.012,0.),3.), b=F((q-uL*.035)*vec3(2.1,6.5,2.1)+vec3(0.,uT*.012,0.),3.); float x=clamp(a.x*.72+w.w*.40-.06,0.,1.), k=kat(x,5.);
      c=mix(C(198,122,62),C(226,158,82),yb(.18,.36,k)); c=mix(c,C(244,196,114),yb(.36,.54,k)); c=mix(c,C(253,226,158),yb(.54,.72,k)); c=mix(c,C(255,246,214),yb(.74,.92,k)); c=mix(c,C(188,104,66),ke*.14);
      c*=1.+clamp((a.x-b.x)*1.9,-.16,.16); c*=1.+firca(q,vec3(.22,1.6,.22),30.)*.20; yum=1.5;`,
      hale: 'float kt=.022+.012*(s.z-.5); pr=max(pr,(1.-smoothstep(kt,kt+px*2.+.006,h))*.85); c=mix(c,C(255,214,132),.4);' },
    dunya: { hava: '#7fd0ff', gol: '#5a62c4', havaK: 1, gen: .11, egim: 23.4, yat: 8, hiz: .045, bak: 25, harita: 'dunya', desen: `
      vec4 f=F(p*2.4,2.4), g=F(p*9.,9.); vec3 q=normalize(p+(g.xyz-.5)*.030); vec4 h=hr(q); float k=h.r+(g.x-.5)*.16, kara=ks(.46,k);
      float dz=kat(clamp(f.y*.8+g.z*.25,0.,1.),4.); vec3 su=mix(C(20,62,150),C(34,104,196),yb(.2,.6,dz)); su=mix(su,C(56,142,222),yb(.55,.85,dz)); su=mix(su,C(74,190,220),yb(.05,.26,k)*.85); su=mix(su,C(158,236,226),yb(.24,.42,k)*.75);
      float ys=kat(clamp(f.x*.7+g.y*.5-.1,0.,1.),4.); vec3 kr=mix(C(46,122,66),C(98,170,70),yb(.2,.55,ys)); kr=mix(kr,C(158,200,88),yb(.6,.85,ys)); kr=mix(kr,C(92,124,82),yb(.72,.90,abs(p.y))*.8);
      kr=mix(kr,mix(C(232,184,104),C(250,218,150),yb(.35,.65,ys)),yb(.30,.55,h.g+(g.w-.5)*.35)); float dg=yb(.22,.5,h.a+(g.x-.5)*.35); kr=mix(kr,C(158,122,88),dg*.85); kr=mix(kr,C(250,250,255),yb(.52,.70,h.a+(g.y-.5)*.5)*.9);
      kr=mix(kr,C(248,252,255),ks(.42,h.b+(g.z-.5)*.35)); su=mix(su,C(214,238,250),ks(.5,h.b*step(0.,p.y)+(g.z-.5)*.3)*.9);
      c=mix(su,kr,kara); c=mix(c,C(38,70,110),(1.-yb(0.,.045,abs(k-.46)))*.42); spek=1.-kara; if(kara>.01){ engebe(p,8.,.5*kara+dg); }
      float ts=distance(p,${yonG(8, -128)}), tw=3.*exp(-ts*7.); vec3 bp=dy(p,-uT*.012); vec4 w=F(bp*vec3(1.7,2.6,1.7)+vec3(0.,uT*.006,0.),1.7); vec3 bq=bp*vec3(2.,3.7,2.)+(w.xyz-.5)*2.6; vec4 b1=F(bq,3.);
      vec4 b2=F(bq-uL*.10,3.); float bl=b1.x+.07*cos(p.y*11.)+.02, bs=b2.x+.07*cos(p.y*11.)+.02+(g.y-.5)*.24+(f.w-.5)*.20; c=mix(c,c*C(120,128,196),yb(.61,.72,bs)*.55);
      bl=min(bl,.70+(bl-.70)*.35)+(g.y-.5)*.24+(f.w-.5)*.20; float bk=yb(.625,.70,bl)*mix(.46,.80,yb(.68,.84,bl)); c=mix(c,mix(C(190,212,244),C(250,252,255),yb(.67,.82,bl)),bk); c=mix(c,C(168,194,236),(1.-yb(0.,.03,abs(bl-.725)))*bk*.45); spek*=1.-bk; eg*=1.-bk;
      vec3 sq=p*52.; vec4 sh=texelFetch(uG,ivec3(floor(sq))&31,0); float sd=length(fract(sq)-.5-(sh.xyz-.5)*.5); float nuf=yb(.44,.62,f.w+(1.-h.g)*.10-abs(p.y)*.10+(1.-yb(.0,.5,abs(k-.62)))*.10);
      gece=(C(255,204,104)*(1.-smoothstep(.05,.20+px*20.,sd))*step(.35,sh.w)*(1.-smoothstep(.25,.60,px*52.))+C(255,150,60)*.30*yb(.5,.8,g.w))*kara*nuf*(1.-bk*.85)*(1.-yb(.4,.6,h.b))*1.1;` },
    ay: { hava: '#dfe6ff', gol: '#6b74b8', havaK: .22, gen: .05, egim: 1.5, hiz: .02, bak: 0, harita: 'ay', krater: [20, 11, .035, .11], sabit: [[-43, -11, .085], [9.6, -20, .075], [8, -38, .05], [51, -9, .06], [-58, -14, .13], [-9, -2, .08]], isin: [[-43, -11, .085, .75], [9.6, -20, .06, .35], [8, -38, .05, .3]], desen: `
      vec4 f=F(p*2.2,2.2), g=F(p*7.5,7.5); vec4 h=hr(normalize(p+(f.xyz-.5)*.20+(g.xyz-.5)*.10)); float x=kat(clamp(f.x*.7+g.y*.45-.08,0.,1.),4.);
      c=mix(C(176,176,196),C(212,210,218),yb(.2,.5,x)); c=mix(c,C(242,238,232),yb(.52,.85,x)); c*=1.-ke*.05; float mr=yb(.34,.60,h.r+(g.x-.5)*.42+(f.y-.5)*.35); vec3 dn=mix(C(122,126,156),C(156,160,184),yb(.3,.7,g.z)); c=mix(c,dn,mr*.92); c=mix(c,C(84,88,124),(1.-yb(0.,.06,abs(h.r+(g.x-.5)*.42+(f.y-.5)*.35-.42)))*.16);
      ISIN engebe(p,6.,.5*(1.-mr*.7)); KRAT minik(p,6.5,.85*(1.-mr*.6),c); minik(p+5.7,14.,.75*(1.-mr*.5),c); c*=1.+firca(p,vec3(1.,.3,.7),24.)*.16;` },
    mars: { hava: '#ffc9a0', gol: '#8a4a9a', havaK: .8, gen: .08, egim: 25, yat: 10, hiz: .045, bak: -95, harita: 'mars', krater: [12, 23, .03, .08], desen: `
      vec4 f=F(p*2.1,2.1), g=F(p*7.,7.); vec4 h=hr(normalize(p+(g.xyz-.5)*.07+(f.xyz-.5)*.12)); float x=kat(clamp(f.x*.75+g.y*.40-.08,0.,1.),5.);
      c=mix(C(178,70,40),C(212,96,50),yb(.18,.42,x)); c=mix(c,C(234,132,70),yb(.42,.64,x)); c=mix(c,C(248,176,112),yb(.66,.9,x)); c*=1.-ke*.07;
      float ko=yb(.26,.50,h.r+(g.w-.5)*.35); c=mix(c,mix(C(104,48,52),C(142,68,56),yb(.35,.65,g.z)),ko*.84);
      float ty=1.-yb(.25,.95,distance(p,${yonG(2, -108)})); c=mix(c,C(244,164,98),ty*.45); engebe(p,5.,.7);
      vec4 hv=hr(normalize(p+(g.xyz-.5)*.045)); float vd=hv.g; c=mix(c,C(250,186,122),yb(.08,.24,vd)*(1.-yb(.24,.34,vd))*.6); c=mix(c,C(92,34,44),yb(.28,.40,vd)); c=mix(c,C(134,58,50),yb(.70,.92,vd)*.7);   // Mariner Vadisi
      DAG(${yonG(18.6, -134)},.26,1.) DAG(${yonG(11, -104)},.085,.8) DAG(${yonG(1, -113)},.080,.8) DAG(${yonG(-9, -120)},.085,.8)
      KRAT minik(p+2.3,7.,.7,c);
      float bz=asin(p.y)*57.3+(g.x-.5)*9.+(f.z-.5)*10., kb=yb(68.,70.,bz)+yb(75.,77.,-bz); float hl=yb(.42,.58,N(vec3(bz*.55,atan(p.z,p.x)*2.,1.)).x); c=mix(c,mix(C(255,252,250),C(238,206,196),hl*.65*yb(64.,86.,abs(bz))),clamp(kb,0.,1.)); c=mix(c,C(150,70,58),(1.-yb(0.,2.2,min(abs(bz-68.),abs(-bz-75.))))*.40);
      vec3 tq=dy(p,-uT*.02); float tz=F(tq*vec3(1.6,3.2,1.6)+(f.xyz-.5)*1.5+vec3(uT*.02,0.,0.),2.).w; c=mix(c,C(255,212,164),yb(.60,.78,tz)*.42*(1.-kb)); c*=1.+firca(p,vec3(1.,.35,.8),26.)*.20;` },
    jupiter: { hava: '#ffe2bd', gol: '#8c5aa6', havaK: .7, gen: .07, egim: 3, yat: 5, hiz: .075, bak: -30, kusak: [90, '#8f8a9c', 66, '#a99a98', 54, '#c4a98f', 47, '#e6d3b4', 40, '#c79a72', 35, '#f1e2c4', 27, '#d9ab7c', 23, '#fbf1da', 18, '#c26a3e', 13, '#a84e2f', 8, '#e0995c', 6, '#fdf3dc', 1, '#f6dfae', -1, '#fdf3dc', -7, '#d98a50', -9, '#a9502f', -14, '#c4683c', -19, '#e8b27c', -22, '#fdf0d6', -33, '#d6a577', -37, '#f0dcb8', -43, '#c19a7a', -50, '#d8c1a2', -58, '#a8989a', -68, '#8a8698'], desen: leke(-21, -30, '.33,.185') + `
      float y=p.y, sg=sr<9.?1.-smoothstep(.75,2.1,sr):0.; float y0=mix(y,kc.y+(y-kc.y)*.45,sg);
      float hiz=.9*cos(y*21.)+.35*cos(y*9.); vec4 a=akis(p,vec3(2.6,13.,2.6),hiz,26.), b=akis(p+(a.xyz-.5)*vec3(.16,.05,.16),vec3(7.,24.,7.),hiz,26.);
      float kv=(a.x-.5)*.115+(b.y-.5)*.055; kv*=1.-smoothstep(.75,.95,abs(y))*.4; c=kus(y0+kv); vec3 c2=kus(y0+kv*.3+(b.z-.5)*.10); c=mix(c,c2,.40);
      float iz=kat(clamp(a.y*.55+b.x*.6-.08,0.,1.),5.); c*=.84+.30*iz; c=mix(c,C(150,72,48),ke*.10); c=mix(c,C(255,250,236),yb(.62,.74,b.w)*.55); c=mix(c,C(120,128,168),yb(.66,.8,a.w)*.30*smoothstep(.12,.02,abs(y-.10)));
      c*=1.+firca(dy(p,uT*.02),vec3(.16,1.9,.16),38.)*.26;
      for(int i=0;i<7;i++){ float bo=float(i)*.52+1.2+uT*.012; vec3 o=vec3(cos(bo),0.,-sin(bo))*.829+vec3(0.,-.559,0.); vec3 dd=p-o; float m=length(vec2(length(dd.xz),dd.y*1.5))/(.040+.012*sin(float(i)*2.4)); c=mix(c,C(168,108,82),(1.-smoothstep(1.,1.5,m))*.6); c=mix(c,C(255,250,238),1.-smoothstep(.72,1.,m)); }      // inci dizisi
      if(sr<2.4){ float z=sa-sr*2.1+uT*.42, dn=N(vec3(cos(z)*2.6*sr,sin(z)*2.6*sr,sr*2.6)+3.).x*.55+N(vec3(cos(z)*5.5,sin(z)*5.5,sr*7.)).y*.45; float e=sr+(dn-.5)*.10;
        c=mix(c,C(255,244,224),(1.-smoothstep(1.12,1.42,e))*.94); c=mix(c,C(166,78,52),(1.-smoothstep(0.,.055,abs(e-1.06)))*.55);
        float kz=1.-smoothstep(.96,1.03,e); vec3 kr=mix(C(178,46,34),C(222,84,52),kat(clamp(dn*1.3-.12,0.,1.),4.)); kr=mix(kr,C(246,150,104),yb(.60,.82,dn)*.8); kr=mix(kr,C(150,34,34),1.-smoothstep(.0,.42,e)); c=mix(c,kr,kz); }` },
    saturn: { hava: '#ffeec0', gol: '#8a68a8', havaK: .7, gen: .07, egim: 24, yat: 17, hiz: .07, bak: 0, halka: 1, kusak: [90, '#9a9a86', 80, '#b8a878', 70, '#cdb682', 58, '#e2c88e', 48, '#d3ae72', 40, '#efd8a0', 30, '#dcb878', 22, '#f6e3b0', 13, '#e6c484', 7, '#fcf0c8', -7, '#ecca8a', -15, '#f6e2ae', -25, '#d8b478', -34, '#ecd29a', -45, '#cfae78', -56, '#dcc490', -70, '#b4a07a'], desen: `
      float y=p.y, hiz=.8*cos(y*17.); vec4 a=akis(p,vec3(2.,12.,2.),hiz,30.), b=akis(p,vec3(5.,30.,5.),hiz,30.); float kv=(a.x-.5)*.06+(b.y-.5)*.03; c=kus(y+kv); float iz=kat(clamp(a.y*.6+b.x*.55-.08,0.,1.),4.); c*=.90+.18*iz; c=mix(c,C(188,126,76),ke*.08); c=mix(c,C(255,250,226),yb(.66,.80,b.w)*.40);
      c*=1.+firca(dy(p,uT*.02),vec3(.12,2.2,.12),38.)*.17;
      float bo=atan(p.z,p.x)+uT*.03, pr=length(p.xz), al=cos(3.14159/6.)/cos(mod(bo,1.0471976)-.5235988); if(y>0.){ float ag=pr/(al*.30); c=mix(c,C(150,140,104),(1.-smoothstep(.86,.92,ag))*.62); c=mix(c,C(112,96,84),(1.-smoothstep(0.,.07,abs(ag-.92)))*.5); c=mix(c,C(98,86,92),(1.-smoothstep(.12,.26,ag+(b.x-.5)*.1))*.7); }  // altıgen
      { float t=-p.y/(abs(uL.y)<.02?.02*sign(uL.y+1e-4):uL.y); if(t>0.){ vec3 q=p+uL*t; golge=1.-halkaOrt(length(q.xz))*.80; } }` },
    uranus: { hava: '#c9fff6', gol: '#4a6ac0', havaK: 1, gen: .10, egim: 97.8, don: -30, hiz: .07, bak: 0, halka: 2, kusak: [90, '#f0fffa', 72, '#d4f8f2', 56, '#b0ece8', 42, '#96dfe2', 28, '#a6e8e6', 14, '#82d2dc', 0, '#92dce0', -14, '#74c6d8', -30, '#84cede', -50, '#64b6d2', -72, '#58a6ca'], desen: `
      float y=p.y; vec4 w=F(p*1.5,1.5), a=akis(p,vec3(1.8,8.,1.8),.7*cos(y*9.),34.); c=kus(y+(a.x-.5)*.16+(w.x-.5)*.10); float iz=kat(clamp(a.y*.8+w.y*.3-.05,0.,1.),4.); c*=.92+.14*iz; c=mix(c,C(70,150,190),ke*.07);
      float bl=akis(p,vec3(3.5,20.,3.5),.7,34.).z; c=mix(c,C(255,255,255),yb(.66,.80,bl)*.8*smoothstep(.1,.35,y)*(1.-smoothstep(.7,.85,y))); c*=1.+firca(p,vec3(.2,1.7,.2),26.)*.14; yum=1.4;` },
    neptun: { hava: '#7fb8ff', gol: '#5040b8', havaK: 1, gen: .11, egim: 28, yat: 8, hiz: .07, bak: -25, kusak: [90, '#3a5ccc', 64, '#3f6fe0', 46, '#3560d8', 32, '#4a86f0', 18, '#3a6ee4', 6, '#5a9cf8', -8, '#3c74e8', -22, '#2f5cd2', -38, '#4480ec', -52, '#3158cc', -68, '#2c48b0'], desen: leke(-22, -28, '.30,.155') + `
      float y=p.y, sg=1.-smoothstep(.8,2.2,sr), y0=mix(y,kc.y+(y-kc.y)*.4,sg); vec4 a=akis(p,vec3(1.9,9.,1.9),1.3*cos(y*7.),20.), b=akis(p,vec3(3.2,34.,3.2),1.3*cos(y*7.),20.);
      c=kus(y0+(a.x-.5)*.18); float iz=kat(clamp(a.y*.6+b.x*.5-.05,0.,1.),4.); c*=.84+.30*iz; c=mix(c,C(30,40,140),ke*.10); c=mix(c,C(110,214,250),yb(.58,.76,a.z)*.42);
      if(sr<2.6){ float z=sa-sr*2.+uT*.5, dn=N(vec3(cos(z)*2.4*sr,sin(z)*2.4*sr,sr*3.)).x; float e=sr+(dn-.5)*.18; c=mix(c,C(120,196,255),(1.-smoothstep(.0,.16,abs(e-1.10)))*.55); c=mix(c,mix(C(18,28,104),C(38,62,166),yb(.35,.7,dn)),1.-smoothstep(.88,1.03,e)); c=mix(c,C(12,16,76),(1.-smoothstep(.1,.5,e))*.6);
        float bb=N(vec3(s.x*3.-uT*.25,s.y*9.,2.)).y; c=mix(c,C(255,255,255),smoothstep(.40,.62,bb)*(1.-smoothstep(.0,.16,abs(s.y+1.22-.34*s.x*s.x)))*(1.-smoothstep(.7,1.35,abs(s.x)))*.95); }
      float tl=yb(.63,.72,b.z)*yb(.50,.62,a.w); c=mix(c,c*C(120,130,220),yb(.60,.70,b.z)*yb(.48,.60,a.w)*.4); c=mix(c,C(250,253,255),tl*.95); c*=1.+firca(dy(p,uT*.03),vec3(.14,2.,.14),34.)*.24;` },
    pluton: { hava: '#a9c8ff', gol: '#6a5cb0', havaK: .7, gen: .10, egim: 18, hiz: -.03, bak: 176, harita: 'pluton', krater: [14, 31, .03, .09], desen: `
      vec4 f=F(p*2.1,2.1), g=F(p*7.5,7.5); vec3 q=normalize(p+(g.xyz-.5)*.055); vec4 h=hr(q); float kl=yb(.44,.54,h.r), sp=yb(.42,.55,h.b); float x=kat(clamp(f.x*.75+g.y*.4-.08,0.,1.),5.);
      c=mix(C(158,112,92),C(196,150,116),yb(.18,.42,x)); c=mix(c,C(222,186,146),yb(.42,.66,x)); c=mix(c,C(240,214,178),yb(.66,.9,x)); c*=1.-ke*.06; c=mix(c,C(206,146,98),smoothstep(.55,.85,p.y+(f.z-.5)*.3)*.6);
      c=mix(c,mix(C(82,40,42),C(124,62,54),yb(.35,.65,g.z)),yb(.28,.52,h.g+(g.w-.5)*.4)*.90*(1.-kl)); engebe(p,6.,.42*(1.-sp)); KRAT minik(p,7.,.8*(1.-kl),c); eg*=(1.-sp)*(1.-.75*kl);
      c=mix(c,C(250,232,206),kl*.90); c=mix(c,C(255,248,232),sp); vec3 hq=p*13.; vec3 hi=floor(hq); float m1=9.,m2=9.; if(sp>.01) for(int i=0;i<8;i++){ vec3 o=vec3(i&1,(i>>1)&1,(i>>2)&1), ii=floor(hq-.5)+o; float dd=length(ii+.5+(texelFetch(uG,ivec3(ii)&31,0).xyz-.5)*.6-hq); if(dd<m1){ m2=m1; m1=dd; } else if(dd<m2) m2=dd; }
      c=mix(c,C(222,196,186),(1.-smoothstep(.02,.09,m2-m1))*sp*.60*(1.-smoothstep(.02,.05,px)));                                   // azot buzunun çokgen gözeleri
      c=mix(c,C(142,86,78),(1.-smoothstep(0.,.10,abs(h.r-.46)))*.50); c*=1.+firca(p,vec3(1.,.35,.7),24.)*.16;`,
      hale: 'float kt=fract(h*24.+s.x*1.6); pr=exp(-x*3.)*.80*(.80+.30*smoothstep(.1,.5,kt)*(1.-smoothstep(.55,.95,kt)));' },
    io: { hava: '#fff0a0', gol: '#8a5a9c', havaK: .5, gen: .07, egim: 0, hiz: .05, bak: 100, volkan: 16, desen: `
      vec4 f=F(p*2.3+(F(p*2.,2.).yzw-.5)*1.4,2.3), g=F(p*8.,8.); float x=kat(clamp(f.x*.75+g.y*.4-.08,0.,1.),5.); c=mix(C(206,142,46),C(238,196,66),yb(.18,.40,x)); c=mix(c,C(252,226,104),yb(.40,.62,x)); c=mix(c,C(255,248,190),yb(.64,.86,x)); c=mix(c,C(180,96,40),ke*.13);
      c=mix(c,C(186,196,96),yb(.62,.76,f.z)*.5); c=mix(c,C(176,82,46),smoothstep(.62,.95,abs(p.y)+(f.w-.5)*.35)*.66); c=mix(c,C(255,255,238),yb(.66,.76,f.y)*.7); engebe(p,5.,.4);
      for(int i=0;i<KRATER;i++){ vec4 k=uK[i]; vec3 d=p-k.xyz; if(dot(d,d)>20.*k.w*k.w) continue; float m=length(d)/k.w*(1.+(f.x-.5)*.30+(g.x-.5)*.16); if(m>3.6) continue; float ns=.6+.4*sin(uT*(1.3+float(i)*.17)+float(i)*2.);
        if(i==0) c=mix(c,C(214,56,36),(1.-smoothstep(.0,.55,abs(m-2.7)))*.85); else c=mix(c,i%3==1?C(255,252,232):C(224,120,44),(1.-smoothstep(1.2,2.2,m))*.55);
        c=mix(c,C(64,30,34),1.-smoothstep(.85,1.,m)); vec3 lv=mix(C(255,92,24),C(255,222,96),1.-smoothstep(.1,.45,m)); float l=1.-smoothstep(.48,.62,m); c=mix(c,lv,l*ns); par=max(par,l*ns); gece+=C(255,110,30)*(1.-smoothstep(.3,1.5,m))*.8*ns; }
      c*=1.+firca(p,vec3(1.,.4,.7),26.)*.16;`,
      hale: `float ps=0.; for(int i=0;i<4;i++){ vec3 v=uK[i].xyz; float gn=length(k-v), g2=dot(v,normalize(uKam)); float hy=.24+.05*sin(uT*.8+float(i)*2.); float kv=gn/.17; float zar=hy*(1.-kv*kv); ps=max(ps,(1.-smoothstep(zar-.03,zar+.01,h))*step(kv,1.)*(.45+.55*smoothstep(.45,1.,h/max(zar,.01)))*(.75+.5*N(vec3(k*14.)+vec3(-uT*.9*0.+h*20.-uT*2.)).x)); } c=mix(c,C(190,222,255),clamp(ps*1.3,0.,1.)); pr=max(pr,ps*1.05);` },
    europa: { hava: '#d6ecff', gol: '#6c74c4', havaK: .55, gen: .06, egim: 0, hiz: .04, bak: 0, krater: [18, 77, 0, 0], desen: `
      vec4 f=F(p*2.,2.), g=F(p*7.,7.); float x=kat(clamp(f.x*.75+g.y*.4-.08,0.,1.),5.); c=mix(C(172,186,208),C(210,222,232),yb(.18,.42,x)); c=mix(c,C(238,240,236),yb(.42,.66,x)); c=mix(c,C(255,252,244),yb(.66,.9,x)); c*=1.-ke*.05; c=mix(c,C(206,160,124),yb(.54,.76,f.z)*.55); engebe(p,6.,.35);
      vec3 q=p+(f.yzw-.5)*.16+(g.xyz-.5)*.03; float cz=0.,ic=0.,ko=0.; for(int i=0;i<KRATER;i++){ vec4 k=uK[i]; vec3 u=normalize(k.xyz); float ds=dot(q,u)-k.w*.5; if(abs(ds)>.09) continue; float w=.008+.011*fract(k.w*17.+.5), a=smoothstep(-.35,.25,dot(p,normalize(cross(u,vec3(k.w,.3,.7)))))*(i<9?1.:.75); float ad=abs(ds); cz=max(cz,(1.-smoothstep(w,w+.006+px,ad))*a); ko=max(ko,(1.-smoothstep(w,w*4.5,ad))*a); ic=max(ic,(1.-smoothstep(w*.18,w*.34+px,ad))*a*(i<9?1.:0.)); }
      float ince=1.-smoothstep(.0,.035+px*3.,abs(F(q*3.1+5.,3.1).y-.5)); c=mix(c,C(196,132,102),ince*.35); c=mix(c,C(214,164,134),ko*.55); c=mix(c,C(150,70,56),cz*.85); c=mix(c,C(236,206,184),ic*.8);
      minik(p,5.,.35,c); spek=.35; c*=1.+firca(p,vec3(1.,.3,.7),24.)*.12;` },
    titan: { hava: '#ffb35c', gol: '#8a4a9c', havaK: 1, gen: .15, egim: 0, hiz: .03, bak: 0, desen: `
      vec4 w=F(p*vec3(1.4,2.2,1.4)+vec3(uT*.015,0.,0.),1.4), a=F(p*vec3(2.,6.,2.)+(w.xyz-.5)*1.6+vec3(0.,uT*.01,0.),3.); float x=kat(clamp(a.x*.6+w.w*.5-.05,0.,1.),5.); c=mix(C(206,118,36),C(232,150,50),yb(.18,.42,x)); c=mix(c,C(248,180,76),yb(.42,.66,x)); c=mix(c,C(255,210,122),yb(.66,.9,x)); c*=1.-ke*.05;
      float ko=F(p*1.9+20.,1.9).x; c=mix(c,C(150,78,40),yb(.52,.66,ko)*.50*(1.-smoothstep(.3,.6,abs(p.y)))); float gl=F(p*6.+3.,6.).y; c=mix(c,C(72,44,62),yb(.56,.61,gl)*smoothstep(.70,.86,p.y)*.75); c=mix(c,C(190,110,70),smoothstep(.62,.95,p.y)*.35); c*=1.+firca(p,vec3(.3,1.4,.3),24.)*.16; yum=1.6;`,
      hale: 'float k1=.045+.008*(s.z-.5), mv=(1.-smoothstep(.0,.020,abs(h-k1-.030))); pr=max(pr*.8,(1.-smoothstep(k1,k1+.008+px*2.,h))*.75); pr=max(pr,mv*.75); c=mix(c,C(150,130,255),smoothstep(k1,k1+.02,h)*.85);' }
  };
  var DAG = `
  #define DAG(m,r,g) { vec3 v=p-m; float dm=length(v)/(r)*(1.+(g0.x-.5)*.22); if(dm<1.9){ vec3 u=v/max(length(v),1e-4); float e1=smoothstep(.98,.90,dm)*smoothstep(.16,.3,dm), kz=1.-smoothstep(.17,.21,dm); eg+=-u*e1*.95*g; c=mix(c,C(246,170,108),smoothstep(1.,.8,dm)*.72); float is=N(vec3(u*11.)+dm*5.+g0.xyz*3.).x; c*=1.-smoothstep(.5,.75,is)*.16*e1; c=mix(c,C(112,44,44),(1.-smoothstep(.0,.16,abs(dm-1.04)))*.42*smoothstep(-.6,.6,dot(u,-uL))); c=mix(c,C(122,50,46),kz); eg+=u*kz*.7; c=mix(c,C(255,226,180),(1.-smoothstep(.0,.05,abs(dm-.22)))*.75); } }`;
  var HALKA_ORT = `
  float hg(float r,float f){ return textureLod(uG,vec3(r*f/32.,.37,.61),0.).x; }
  /* Satürn halkası: C 1.24–1.53 · B 1.53–1.95 · Kassini boşluğu · A 2.03–2.27 (Enke aralığı 2.21) */
  float halkaOrt(float r){ float w=max(px*.7,.004), C1=smoothstep(1.24-w,1.26+w,r)*(1.-smoothstep(1.53-w,1.53+w,r))*(.22+.30*hg(r,60.)), B=smoothstep(1.53-w,1.53+w,r)*(1.-smoothstep(1.95-w,1.95+w,r))*(.80+.20*hg(r,46.)), A=smoothstep(2.03-w,2.03+w,r)*(1.-smoothstep(2.27-w,2.27+w,r))*(.62+.20*hg(r,40.))*(1.-.85*(1.-smoothstep(.006,.010+w,abs(r-2.21)))); return clamp(C1+B+A+.05*step(1.95,r)*step(r,2.03),0.,1.); }`;
  var HALKA_ANA = HALKA_ORT + `
  uniform vec3 uGol; uniform float uTur;
  void main(){
    float r=length(vP.xz); px=max(length(dFdx(vP)),length(dFdy(vP))); float a; vec3 c; float bo=atan(vP.z,vP.x);
    if(uTur<1.5){ a=halkaOrt(r); if(a<.004) discard; float g=hg(r+3.,52.),g2=hg(r+7.,15.),dt=1.-smoothstep(.004,.02,px); g=mix(.5,g,dt); vec3 cB=mix(C(214,170,120),C(255,240,208),smoothstep(.2,.8,g*.55+g2*.45)), cC=mix(C(128,104,108),C(176,144,128),g), cA=mix(C(196,164,134),C(236,212,180),g*.6+g2*.4);
      c=mix(cC,cB,smoothstep(1.50,1.56,r)); c=mix(c,cA,smoothstep(1.95,2.03,r)); float w=.007+px*.8; c=mix(c,C(96,58,82),(1.-smoothstep(0.,w,min(abs(r-1.95),abs(r-2.03))))*.65);
      vec3 q=dy(vec3(cos(bo),0.,sin(bo)),uT*.10/pow(r,1.5)*0.+uT*.05); float fr=N(vec3(q.x*r*5.,r*24.,q.z*r*5.)).x; c*=.90+.20*fr;
      vec2 hu=vec2(bo*40.+uT*.6,r*52.); vec4 h=texelFetch(uG,ivec3(ivec2(floor(hu)),3)&31,0); vec2 hd=(fract(hu)-.5)/vec2(1.); float yl=pow(max(0.,sin(uT*1.4+h.x*40.)),10.)*step(.90,h.y)*(1.-smoothstep(.0,.30,length(hd)))*(1.-smoothstep(.008,.022,px)); c=mix(c,vec3(1.),yl*.9);
      float ke1=1.-smoothstep(0.,.010+px*1.1,2.27-r); c=mix(c,C(84,48,92),ke1*.9); a=max(a,ke1*smoothstep(2.27+px,2.27-px,r)); }
    else { float w=max(.010,px*1.1), h=1.-smoothstep(w,w+px,abs(r-2.006)), i=(1.-smoothstep(.0,px,abs(r-1.87)-.0015))*.35+(1.-smoothstep(.0,px,abs(r-1.80)-.0012))*.30+(1.-smoothstep(.0,px,abs(r-1.75)-.0012))*.28+(1.-smoothstep(.0,px,abs(r-1.64)-.001))*.22; float toz=smoothstep(1.60,1.70,r)*(1.-smoothstep(1.99,2.03,r))*.10; a=max(max(h*.95,i),toz); if(a<.004) discard; c=mix(C(150,170,210),C(236,248,255),h); a*=.82+.36*(N(vec3(cos(bo),sin(bo),0.)*4.+uT*.1).x-.5); }
    float t=dot(vP,uL), dk=length(vP-uL*t), yr=.018+px; float gl=t<0.?1.-smoothstep(1.-yr,1.+yr,dk):0.; vec3 V=normalize(uKam-vP); float arka=step(V.y*uL.y,0.); c=mix(c,c*vec3(.72,.66,.84),arka*.7); c=mix(c,c*uGol*.32,gl);
    c=mix(c,min(c*1.2+.08,1.),uPar*.6); gl_FragColor=vec4(sRGBTransferEOTF(vec4(clamp(c,0.,1.),1.)).rgb,a);
    #include <colorspace_fragment>
  }`;
  /* Güneş kavisi: yüzeyden kalkıp geri inen akan alev */
  var KAVIS_KOSE = `uniform float uAc,uT,uFaz; varying vec2 vU; varying vec3 vK,vB; void main(){ vU=uv; float b=sin(3.14159*uv.x); vec3 m=vec3(cos(uv.x*3.14159),sin(uv.x*3.14159),0.)*RAD, d=position-m; float ka=(2.0-1.1*b)*(.9+.35*sin(uv.x*17.-uT*2.4+uFaz)); m.y*=mix(-.4,1.,uAc); m.z+=.05*sin(uv.x*5.+uT*.5+uFaz)*b; vK=normalMatrix*normal; vec4 g=modelViewMatrix*vec4(m+d*ka*(.35+.65*uAc),1.); vB=-g.xyz; gl_Position=projectionMatrix*g; }`;
  var KAVIS_ANA = `precision highp sampler3D; uniform sampler3D uG; uniform float uAc,uT,uFaz,uPar; varying vec2 vU; varying vec3 vK,vB; void main(){ float f=clamp(dot(normalize(vK),normalize(vB)),0.,1.), n=textureLod(uG,vec3(vU.x*9.-uT*.55+uFaz,vU.y*4.,uFaz)/32.*1.,0.).x*.55+textureLod(uG,vec3(vU.x*20.-uT*1.1,vU.y*4.,uFaz+4.)/32.,0.).y*.45;
    vec3 c=mix(vec3(.93,.25,.07),vec3(1.,.56,.12),smoothstep(.15,.5,f)); c=mix(c,vec3(1.,.92,.55),smoothstep(.55,.9,f+(n-.5)*.7)); float a=smoothstep(.10,.75,f+(n-.5)*.9)*smoothstep(0.,.25,uAc)*.85; gl_FragColor=vec4(sRGBTransferEOTF(vec4(min(c+uPar*.15,1.),1.)).rgb,a);
    #include <colorspace_fragment>
  }`;

  /* ---------- iPad yolu: ağır yüzey boyası her kare en çok ~1,4 milyon noktaya boyanır, küre onu büyütüp gösterir ----------
     Sahne çizilmeden hemen önce görünen her gezegenin ekrandaki dikdörtgeni ortak bir resme boyanır; küçük gezegen birebir, ekranı dolduran daha seyrek. Kenar çizgisi ve hava hep tam çözünürlükte. */
  var AT = 1536, PAY = 1.4e6, atl = null, ps, pag, pk, pp = new THREE.Matrix4(), pm = new THREE.Matrix4(), pv = new V3(), pb = new THREE.Vector2(), L = [], kancali = new WeakSet();
  var GOS_K = 'varying vec3 vP; varying vec4 vC; void main(){ vP=position; vC=gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  var GOS_A = 'uniform sampler2D uR; uniform vec4 uKr,uSi; varying vec4 vC; varying vec3 vP; void main(){ vec2 u=clamp(vC.xy/vC.w*uKr.xy+uKr.zw,uSi.xy,uSi.zw); gl_FragColor=vec4(sRGBTransferEOTF(vec4(texture2D(uR,u).rgb,1.)).rgb,1.);\n#include <colorspace_fragment>\n}';
  function atlas() { if (atl) return; atl = new THREE.WebGLRenderTarget(AT, AT, { depthBuffer: false, generateMipmaps: false }); atl.scissorTest = true; ps = new THREE.Scene(); ps.matrixWorldAutoUpdate = false; pag = new THREE.Mesh(kure(96)); pag.frustumCulled = false; ps.add(pag); pk = new THREE.PerspectiveCamera(); pk.matrixWorldAutoUpdate = false; }
  function sinir(o, w, z, r, a, b) { var h = Math.hypot(w, z); if (h <= r * 1.01) { o[0] = -1; o[1] = 1; return; } var t = Math.atan2(w, -z), q = Math.asin(r / h), m = 1.56; o[0] = t - q < -m ? -1 : Math.max(-1, a * Math.tan(t - q) - b); o[1] = t + q > m ? 1 : Math.min(1, a * Math.tan(t + q) - b); }
  var sx = [0, 0], sy = [0, 0];
  function pisirHepsi(liste, r, sahne, kam) {
    if (!kam.isPerspectiveCamera || r.getRenderTarget() === atl) return; atlas(); r.getDrawingBufferSize(pb); var hd = r.getRenderTarget(), W0 = hd ? hd.width : pb.x, H0 = hd ? hd.height : pb.y, P = kam.projectionMatrix.elements, i, g, top = 0; L.length = 0;
    for (i = liste.length; i--;) { g = liste[i]; if (g.bitti) { liste.splice(i, 1); continue; } var n = g.yuz, a = n; while (a && a.visible && a !== sahne) a = a.parent; if (a !== sahne) continue;
      pv.setFromMatrixPosition(n.matrixWorld).applyMatrix4(kam.matrixWorldInverse); var ol = n.matrixWorld.getMaxScaleOnAxis(); if (pv.z > ol) continue; sinir(sx, pv.x, pv.z, ol * 1.03, P[0], P[8]); sinir(sy, pv.y, pv.z, ol * 1.03, P[5], P[9]); if (sx[1] <= sx[0] || sy[1] <= sy[0]) continue;
      g.x = Math.max(0, Math.floor((sx[0] * .5 + .5) * W0) - 1); g.y = Math.max(0, Math.floor((sy[0] * .5 + .5) * H0) - 1); g.w = Math.min(W0, Math.ceil((sx[1] * .5 + .5) * W0) + 1) - g.x; g.h = Math.min(H0, Math.ceil((sy[1] * .5 + .5) * H0) + 1) - g.y; if (g.w < 2 || g.h < 2) continue; g.pr = ol / Math.max(.05, pv.length()) * P[5] * H0 * .5; top += g.w * g.h; L.push(g); }
    if (!L.length) return; L.sort(function (a, b) { return b.h - a.h; }); var s = Math.min(1, Math.sqrt(PAY / top));
    for (var de = 0; de < 30; de++, s *= .93) { var X = 0, Y = 0, S = 0, ok = true; for (i = 0; i < L.length; i++) { g = L[i]; g.vw = Math.ceil(g.w * s); g.vh = Math.ceil(g.h * s); if (X + g.vw > AT) { X = 0; Y += S; S = 0; } if (g.vw > AT || Y + g.vh > AT) { ok = false; break; } g.vx = X; g.vy = Y; X += g.vw + 2; S = Math.max(S, g.vh + 2); } if (ok) break; }
    if (!ok) return; var oto = r.autoClear, bilgi = r.info.autoReset; r.autoClear = false;
    for (i = 0; i < L.length; i++) { g = L[i]; atl.viewport.set(g.vx, g.vy, g.vw, g.vh); atl.scissor.copy(atl.viewport); r.setRenderTarget(atl);
      var kx = W0 / g.w, ky = H0 / g.h, cx = (g.x * 2 + g.w) / W0 - 1, cy = (g.y * 2 + g.h) / H0 - 1; pp.set(kx, 0, 0, -cx * kx, 0, ky, 0, -cy * ky, 0, 0, 1, 0, 0, 0, 0, 1);     // yalnız gezegenin dikdörtgeni
      pk.projectionMatrix.multiplyMatrices(pp, kam.projectionMatrix); pk.projectionMatrixInverse.copy(pk.projectionMatrix).invert(); pk.matrixWorld.copy(kam.matrixWorld); pk.matrixWorldInverse.copy(kam.matrixWorldInverse);
      var bu = 1 + Math.max(.002, 1.5 / Math.max(8, g.pr * s)); pag.matrixWorld.copy(g.yuz.matrixWorld).multiply(pm.makeScale(bu, bu, bu)); g.hazirla(r, sahne, kam); pag.material = g.m; r.render(ps, pk);
      g.kr.set(kx * .5 * g.vw / AT, ky * .5 * g.vh / AT, (g.vx + (.5 - cx * kx * .5) * g.vw) / AT, (g.vy + (.5 - cy * ky * .5) * g.vh) / AT); g.si.set((g.vx + .5) / AT, (g.vy + .5) / AT, (g.vx + g.vw - .5) / AT, (g.vy + g.vh - .5) / AT); }
    r.setRenderTarget(hd); r.autoClear = oto;
  }
  function kancala(g) { var a = g.yuz; while (a.parent) a = a.parent; if (!a.isScene || g.sahne === a) return; g.sahne = a; var l = a.userData.gezegenler || (a.userData.gezegenler = []); if (l.indexOf(g) < 0) l.push(g); if (kancali.has(a)) return; kancali.add(a); var e = a.onBeforeRender; a.onBeforeRender = function (r, s, k, h) { e.call(a, r, s, k, h); pisirHepsi(l, r, a, k); }; }

  var kureler = {}, kabuklar = {}, sg = new V3(), tm = new THREE.Matrix4();
  function kure(n) { return kureler[n] || (kureler[n] = new THREE.SphereGeometry(1, n, Math.round(n * .66))); }
  function kabuk(r) { return kabuklar[r] || (kabuklar[r] = new THREE.SphereGeometry(r * 1.02, 40, 26)); }
  function renk(h) { var n = parseInt(h.slice(1), 16); return new V3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }  // gölgelendirici sRGB'de boyar
  var bos = null;

  function olustur(ad, o) {
    o = o || {}; var T = G[ad]; if (!T) throw new Error('GEZEGEN: bilinmeyen ad ' + ad);
    var kal = o.kalite == null ? (window.MV && MV.pc === false ? .7 : 1) : o.kalite, ucuz = kal >= .6 && (o.ucuz == null ? !!(window.MV && MV.pc === false) : o.ucuz), okt = !ucuz && kal >= .9 ? 6 : ucuz ? 5 : kal >= .8 ? 5 : 4, i;
    if (!bos) bos = veri(new Uint8Array(4), 1, 1);
    var u = { uG: { value: gurultu() }, uKam: { value: new V3(0, 0, 9) }, uL: { value: new V3(0, 0, 1) }, uT: { value: 0 }, uPar: { value: 0 }, uDalga: { value: new THREE.Vector4(0, 1, 0, 0) }, uHava: { value: renk(T.hava) }, uHavaK: { value: T.havaK } };
    var K = null, KL = [], q = new V3(), rs;
    if (T.krater) { rs = rasgele(T.krater[1] * 97); K = []; (T.sabit || []).forEach(function (s) { yon(s[0], s[1], q); K.push(new THREE.Vector4(q.x, q.y, q.z, s[2])); });
      while (K.length < T.krater[0]) { var z = rs() * 2 - 1, fi = rs() * 6.283, c = Math.sqrt(1 - z * z), r = T.krater[2] + (T.krater[3] - T.krater[2]) * Math.pow(rs(), 2); if (!r) { K.push(new THREE.Vector4(c * Math.cos(fi), z * .8, c * Math.sin(fi), (rs() - .5) * 1.3)); continue; } if (K.some(function (k) { return Math.hypot(k.x - c * Math.cos(fi), k.y - z, k.z - c * Math.sin(fi)) < (k.w + r) * 1.25; })) { if (rs() < .02) K.push(new THREE.Vector4(0, 0, 0, .001)); continue; } K.push(new THREE.Vector4(c * Math.cos(fi), z, c * Math.sin(fi), r)); } }
    if (T.volkan) { rs = rasgele(5); K = []; for (i = 0; i < T.volkan; i++) { do { yon(i ? (rs() - .5) * 110 : 4, i ? rs() * 360 : 105, q); } while (K.some(function (k) { return Math.hypot(k.x - q.x, k.y - q.y, k.z - q.z) < .34; })); K.push(new THREE.Vector4(q.x, q.y, q.z, i ? .028 + .035 * rs() : .10)); } }
    var krat = K && T.krater ? 'for(int i=0;i<KRATER;i++){ vec4 k=uK[i]; vec3 d=p-k.xyz; if(dot(d,d)>3.*k.w*k.w) continue; float x=length(d)/k.w*(1.+(g.x-.5)*.16); if(x<1.5){ cukur(d/max(length(d),1e-4),x,1.,c); float tp=1.-smoothstep(.10,.20,x); c=mix(c,min(c*1.25,1.),tp*step(.07,k.w)); } }' : '';
    var isin = (T.isin || (ad === 'merkur' ? [[11, 118, .07, .8], [-33, -170, .06, .7], [58, 30, .06, .7]] : [])).map(function (s) { return '{ vec3 v=p-' + yonG(s[0], s[1]) + '; float l=length(v)/' + s[2].toFixed(3) + '; if(l<14.){ vec3 e=v/max(length(v),1e-4); float w=N(e*9.+l*.05).x*.6+N(e*21.).y*.4; c=mix(c,vec3(1.,.985,.95),smoothstep(.54,.70,w)*(1.-smoothstep(2.,13.,l))*smoothstep(1.,1.5,l)*' + s[3].toFixed(2) + '); c=mix(c,vec3(1.,.985,.95),(1.-smoothstep(1.2,2.6,l))*.6); } }'; }).join('\n');
    var desen = T.desen.replace('KRAT ', krat + ' ').replace('ISIN ', isin + ' ').replace(/DAG\(/g, 'DAG(').replace('float ty=', 'vec4 g0=g; float ty=');
    var tanim = { OKT: okt, OKB: okt - 1 }; if (ucuz) tanim.PISIR = 1; if (K) tanim.KRATER = K.length;
    var yu = Object.assign({}, u, { uH: { value: T.harita ? doku[T.harita]() : bos }, uB: { value: T.kusak ? (T._k || (T._k = kusak(T.kusak))) : bos }, uGol: { value: renk(T.gol) } }); if (K) yu.uK = { value: K };
    var m = new THREE.ShaderMaterial({ uniforms: yu, defines: tanim, vertexShader: KOSE, fragmentShader: ORTAK + YUZEY_BAS + (T.halka ? HALKA_ORT : '') + DAG + YUZEY_ANA.replace('DESEN', function () { return desen; }) });
    var kb = T.kabuk || 1 + Math.max(T.gen * 2.4, .16); if (ad === 'io') kb = 1.34;
    var hu = Object.assign({}, u, { uMur: { value: renk('#2b1540') }, uGen: { value: T.gen }, uCiz: { value: T.ciz == null ? .0125 : T.ciz } }); if (K) hu.uK = { value: K };
    var hm = new THREE.ShaderMaterial({ uniforms: hu, defines: Object.assign({ KABUK: kb.toFixed(3) }, tanim), vertexShader: KOSE, fragmentShader: ORTAK + (K ? 'uniform vec4 uK[KRATER];' : '') + HALE_ANA.replace('DESEN', function () { return T.hale || ''; }), side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    var grup = new THREE.Group(), esnek = new THREE.Group(), eksen = new THREE.Group(), yuz = new THREE.Mesh(kure(kal >= .6 ? 96 : 64), m), hale = new THREE.Mesh(kabuk(kb), hm), y = o.yaricap || 1;
    grup.name = 'gezegen_' + ad; grup.add(esnek); esnek.add(eksen); eksen.add(yuz); yuz.add(hale); eksen.rotation.set((T.yat || 0) * R3, (T.don || 0) * R3, -T.egim * R3); yuz.rotation.y = -Math.PI / 2 - (o.bak == null ? T.bak || 0 : o.bak) * R3;
    var isik = null, sil = [m, hm], kav = [], halka = null;
    /* ışık ve kamera cismin kendi uzayına taşınır: gölge, hava ve çizgi esnerken de doğru kalır */
    function hazirla(nes, un) { return function (r, s, kam) { tm.copy(nes.matrixWorld).invert(); un.uKam.value.setFromMatrixPosition(kam.matrixWorld).applyMatrix4(tm); if (isik) sg.copy(isik); else sg.set(-.60, .56, .57).transformDirection(kam.matrixWorld); un.uL.value.copy(sg).transformDirection(tm); }; }
    yuz.onBeforeRender = hale.onBeforeRender = hazirla(yuz, u); var iz = null;
    if (ucuz) { atlas(); iz = { yuz: yuz, m: m, hazirla: yuz.onBeforeRender, kr: new THREE.Vector4(), si: new THREE.Vector4(), bitti: false, sahne: null }; yuz.material = new THREE.ShaderMaterial({ uniforms: { uR: { value: atl.texture }, uKr: { value: iz.kr }, uSi: { value: iz.si } }, vertexShader: GOS_K, fragmentShader: GOS_A }); sil.push(yuz.material);
      var cz = o.renderer || window.SAHNE && SAHNE.cizici; if (cz) { var eh0 = cz.getRenderTarget(); cz.setRenderTarget(atl); pag.material = m; cz.compile(ps, pk); cz.setRenderTarget(eh0); } }     // boya perde altında derlensin
    if (T.halka && o.halka !== false) {
      var ku = { uG: u.uG, uKam: { value: new V3() }, uL: { value: new V3() }, uT: u.uT, uPar: u.uPar, uDalga: u.uDalga, uGol: yu.uGol, uTur: { value: T.halka } }, hg = new THREE.RingGeometry(1.2, 2.32, 160, 1); hg.rotateX(-Math.PI / 2);
      var hk = new THREE.ShaderMaterial({ uniforms: ku, defines: { OKT: 4, OKB: 3 }, vertexShader: KOSE, fragmentShader: ORTAK + HALKA_ANA, side: THREE.DoubleSide, transparent: true, depthWrite: false }); halka = new THREE.Mesh(hg, hk); halka.onBeforeRender = hazirla(halka, ku); eksen.add(halka); sil.push(hk, hg);
    }
    if (ad === 'gunes') { rs = rasgele(12); for (i = 0; i < 7; i++) { var ra = .17 + .17 * rs(), kg = new THREE.TorusGeometry(ra, ra * .20, 8, 40, Math.PI), un = { uG: u.uG, uT: u.uT, uPar: u.uPar, uAc: { value: 0 }, uFaz: { value: i * 1.9 } }, km = new THREE.ShaderMaterial({ uniforms: un, defines: { RAD: ra.toFixed(4) }, vertexShader: KAVIS_KOSE, fragmentShader: KAVIS_ANA, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), kn = new THREE.Mesh(kg, km), dv = yon((rs() - .5) * 120, i * 360 / 7 + rs() * 25); // torus uv.x yay boyunca
      kn.position.copy(dv).multiplyScalar(.985); kn.quaternion.setFromUnitVectors(new V3(0, 1, 0), dv); kn.rotateY(rs() * 3); yuz.add(kn); kav.push({ n: kn, u: un.uAc, f: i / 7, h: 9 + rs() * 7 }); sil.push(kg, km); } }
    var es = 0, eh = 0, yn = 0, surekli = 0, dalga = -1, sonT = 0;
    esnek.scale.setScalar(y);
    return {
      ad: ad, grup: grup, kure: yuz, halka: halka, eksen: eksen, yaricap: y, donme: o.donme == null ? 1 : o.donme, uniform: yu, hava: T.hava,
      guncelle: function (dt, t) {
        if (iz) kancala(iz);
        sonT = u.uT.value = t == null ? sonT + dt : t; yuz.rotation.y += dt * T.hiz * this.donme;
        for (var k = 0, n = Math.max(1, Math.ceil(dt * 120)), d = dt / n; k < n; k++) { eh += (-150 * es - 7.5 * eh) * d; es += eh * d; }
        es = Math.max(-.4, Math.min(.4, es)); esnek.scale.set(y * (1 - es * .55), y * (1 + es), y * (1 - es * .55));
        yn *= Math.exp(-2.6 * dt); u.uPar.value = Math.min(1, yn + surekli * (.42 + .10 * Math.sin(sonT * 3))); if (dalga >= 0) { dalga += dt * 2.6; if (dalga > 3.2) dalga = -1; u.uDalga.value.w = Math.max(0, dalga); }
        for (k = 0; k < kav.length; k++) { var v = kav[k], f = (sonT / v.h + v.f) % 1; v.u.value = Math.min(1, f * 5) * Math.min(1, (1 - f) * 4); v.n.visible = v.u.value > .02; }
      },
      kipirt: function (guc, nokta) { guc = guc == null ? 1 : guc; eh -= 2.0 * guc; yn = Math.min(1, yn + .85 * guc); dalga = .02; if (nokta) { q.copy(nokta); yuz.worldToLocal(q).normalize(); } else q.copy(u.uKam.value).normalize(); u.uDalga.value.set(q.x, q.y, q.z, .02); },
      parla: function (k) { surekli = k; },
      isik: function (v) { isik = v ? (isik || new V3()).copy(v).normalize() : null; },
      konum: function (en, bo, v, yk) { grup.updateMatrixWorld(true); return yuz.localToWorld(yon(en, bo, v || new V3()).multiplyScalar(1 + (yk || 0))); },
      sil: function () { if (iz) iz.bitti = true; if (grup.parent) grup.parent.remove(grup); sil.forEach(function (x) { x.dispose(); }); }
    };
  }
  window.GEZEGEN = { olustur: olustur, adlar: Object.keys(G), gurultu: gurultu, yon: yon, yer: { olimpos: [18.6, -134], mariner: [-10, -70], kirmiziLeke: [-21, -30], firtina: [-22, -28], kalp: [10, 180], tycho: [-43, -11], kaloris: [30, 162], turkiye: [39, 35] } };
})();
