/* Efektler: boyalı toz, kıvılcım, patlama, halka, iz, kar, ışın, büyük anlar. Sahibi: efekt.
   Bütün parçacıklar tek ağda (örneklenmiş dörtgen), bütün izler tek ağda: toplam EN ÇOK 2 çizim çağrısı. Biçimler gölgelendiricide mürekkep çizgisiyle hesaplanır, her boyda keskindir.
   Havuz sabittir; oyun sırasında nesne üretilmez. Parçalar EKRAN düzleminde saçılır (yandan, üstten, eğik her kamerada doğru görünür).
   v = Vector3 | {x,y,z} | [x,y,z] (dünya konumu)
   o = {renk:'#hex'|sayı|THREE.Color, boy: etkinin YARIÇAPI (dünya birimi; yazılmazsa ekrana göre kendisi seçer), n: parça sayısı, hiz: 1, yon:[x,y] ekranda yön}
   Kullanım örnekleri: K/HAZIR_efekt.md · deneme/efekt.html */
(function () {
  'use strict';
  const PI = Math.PI, IKI = PI * 2, ALAN = 16, EN_COK = 460, IZ_N = 12, IZ_P = 30;
  const hex = n => [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  const bellek = new Map();
  /* renk → {c: ana, d: gölge, l: açık}; bir kez hesaplanır */
  function renk(r, yedek) {
    if (r === undefined || r === null) r = yedek; if (r && r.isColor) r = r.getHex(); let k = bellek.get(r); if (k) return k;
    const c = hex(typeof r === 'number' ? r : parseInt(String(r).replace('#', '').replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16) || 0), ac = Math.min(c[0], c[1], c[2]) > .8;
    k = { c, d: ac ? [c[0] * .76, c[1] * .80, c[2] * .95] : [c[0] * .82, c[1] * .60, c[2] * .74 + .07], l: [c[0] + (1 - c[0]) * .55, c[1] + (1 - c[1]) * .55, c[2] + (1 - c[2]) * .5] }; bellek.set(r, k); return k;
  }
  const BEYAZ = renk('#ffffff'), ALTIN = renk('#ffd23a'), KREM = renk('#fff3c4'), SENLIK = ['#ff5f8f', '#ff8a1e', '#ffd23a', '#7be0b4', '#3aa0ff', '#b06bff'].map(h => renk(h));
  ALTIN.d = hex(0xff9a1e); BEYAZ.d = hex(0xffe08a); KREM.d = hex(0xffc95a);
  // biçimler
  const YILDIZ = 0, PIRIL = 1, KALP = 2, KAGIT = 3, HALKA = 4, PATLAMA = 5, SICRA = 6, DAMLA = 7, CIZGI = 8, PUF = 9, KAYA = 10, KRISTAL = 11, TANE = 12, ELMAS = 13, GOKKUSAGI = 14, SIMSEK = 15, ISIMA = 16, ISIN = 17;
  // davranışlar
  const SERBEST = 0, BUYUR = 1, SUZUL = 2, PUFLA = 3, SABIT = 4, YUKSEL = 5;

  /* ---------- çizim ---------- */
  const TEPE = `
  in vec2 kose; in vec4 iA,iB,iC,iD; out vec2 vQ; flat out vec4 fB,fC,fD; flat out vec2 fI;
  void main(){ float tip=iB.z,w=iD.w; vec2 y=iB.xy+w*(tip<.5||tip==2.?1.8:tip==1.||tip==11.||tip==13.?3.:1.5)+iB.x*.02; vQ=kose*y;
    float s=sin(iA.w),c=cos(iA.w); vec4 m=viewMatrix*vec4(iA.xyz,1.); vec2 e=vec2(c*vQ.x-s*vQ.y,s*vQ.x+c*vQ.y); m.xy+=e; gl_Position=projectionMatrix*m;
    vec3 yk=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; float eg=smoothstep(.15,.35,yk.z); if(eg>0.){ vec4 z=projectionMatrix*vec4(m.xy,min(m.z+eg*(iB.x*(tip==4.||tip==5.||tip==6.||tip>13.5?.04:.4)-e.y*min(yk.y/yk.z,1.9)),-.2),1.); gl_Position.z=z.z/z.w*gl_Position.w; }   // eğik kamerada derinlik yere paralel: zemin etkiyi kesmez
    fB=iB; fC=iC; fD=iD; fI=vec2(c*-.55+s*.83,s*.55+c*.83); }`;
  const BOYA = `
  precision highp float; out vec4 cikis; in vec2 vQ; flat in vec4 fB,fC,fD; flat in vec2 fI; const vec3 MU=vec3(43.,21.,64.)/255.; float uPx;
  float k(float d){ return clamp(.5-d/uPx,0.,1.); }
  float hs(float n){ return fract(sin(n*91.7)*437.58); }
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*4375.85); }
  float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float yildiz(vec2 p,float r,float rf){ const vec2 a=vec2(.809017,-.587785),b=vec2(-.809017,-.587785); p.x=abs(p.x); p-=2.*max(dot(a,p),0.)*a; p-=2.*max(dot(b,p),0.)*b; p.x=abs(p.x); p.y-=r;
    vec2 ba=rf*vec2(-a.y,a.x)-vec2(0.,1.); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
  float kalp(vec2 p){ p.x=abs(p.x); if(p.y+p.x>1.) return length(p-vec2(.25,.75))-.35355; vec2 e=p-vec2(0.,1.),f=p-.5*max(p.x+p.y,0.); return sqrt(min(dot(e,e),dot(f,f)))*sign(p.x-p.y); }
  float sm(float a,float b,float r){ float h=max(r-abs(a-b),0.)/r; return min(a,b)-h*h*r*.25; }
  float puf(vec2 q,float R,float s){ float d=length(q)-R*.56; for(int i=0;i<6;i++){ float f=float(i),a=f*1.0472+s*1.7; d=sm(d,length(q-vec2(cos(a),sin(a))*R*.56)-R*(.28+.15*hs(f+s)),R*.07); } return d; }
  /* sıçrama: kalın kollu, uçları yuvarlak damga */
  float sicra(vec2 q,float R,float s,float ic){ float t=atan(q.y,q.x)/6.28318*9.,n=floor(t),b=(fract(t)-.5)*.698132,l=length(q)/R; n=mod(n+9.,9.); vec2 p=vec2(l*cos(b),abs(l*sin(b))); float u=(.62+.26*hs(n+s)),r=.07+.055*hs(n*2.+s+4.);
    float bas=length(p-vec2(u,0.))-r*ic,kol=max(p.y-mix(.17,.035,clamp(p.x/u,0.,1.))*ic,p.x-u); return sm(sm(l-.50*ic,kol,.16),bas,.10)*R; }
  vec3 gok(float i){ return i<.5?vec3(1.,.37,.50):i<1.5?vec3(1.,.60,.24):i<2.5?vec3(1.,.85,.27):i<3.5?vec3(.48,.88,.55):i<4.5?vec3(.27,.73,1.):vec3(.70,.45,1.); }
  void main(){
    uPx=max(length(vec2(dFdx(vQ.x),dFdy(vQ.x))),length(vec2(dFdx(vQ.y),dFdy(vQ.y))))+1e-5;
    vec2 q=vQ,h=fB.xy; float tip=fB.z,prm=fB.w,w=fD.w,d=1.,al=fC.a,del=1.,R=h.x; vec3 c=fC.rgb,g=fD.rgb,a=mix(c,vec3(1.),.6),mu=MU;
    if(tip>15.5){ float l=length(q)/R; if(tip<16.5){ float A=max(1.-l,0.); A*=A; cikis=vec4(mix(c,vec3(1.),A*A*.7)*A*al,A*al*.55); return; }   // ışıma (toplamalı)
      float t=atan(q.y,q.x)/6.28318*12.,i=floor(t),f=abs(fract(t)-.5),b=.30+.10*sin(i*2.4+prm); float A=smoothstep(b,b-.05-.03/max(l,.1),f)*smoothstep(1.,.12,l+.16*sin(i*1.7))*smoothstep(prm*.0,.16,l)*al; cikis=vec4(mix(c,vec3(1.),max(.45-l,0.))*A*.85,A*.62); return; }
    if(tip<.5){ float r=R*.86,t=R*.14; d=yildiz(q,r,.56)-t; c=mix(g,c,k(yildiz(q+fI*R*.17,r,.56)-t)); c=mix(c,vec3(1.),k(length((q-fI*R*.36)*vec2(1.,1.15))-R*.13)*.95); }
    else if(tip<1.5){ vec2 p=abs(q); if(p.x>p.y) p=p.yx; vec2 e=normalize(vec2(.22*R)-vec2(0.,R)); d=dot(p-vec2(0.,R),vec2(-e.y,e.x)); c=mix(g,c,step(0.,dot(q,fI))); c=mix(c,vec3(1.),k(length(q)-R*.2)); }
    else if(tip<2.5){ float s=R*1.62; d=kalp(q/s+vec2(0.,.56))*s; c=mix(g,c,k(kalp((q+fI*R*.2)/s+vec2(0.,.56))*s)); c=mix(c,vec3(1.),k(length((q-vec2(-.42,.36)*R)*vec2(.8,1.1))-R*.15)); }
    else if(tip<3.5){ if(prm>2.){ float y=clamp(q.y/h.y,-1.,1.),e=q.x-sin(y*4.2+prm)*R*.62; d=max(abs(e)*.62-R*.28,abs(q.y)-h.y); c=mix(g,c,step(0.,cos(y*4.2+prm))); } else if(prm>1.) d=(length(q/h)-1.)*min(R,h.y); else { vec2 e=abs(q)-h*.8; d=length(max(e,0.))+min(max(e.x,e.y),0.)-R*.2; } mu=mix(MU,g*.5,.5); }
    else if(tip<4.5){ // fırça halkası: kalınlığı dalgalanır, sonunda parçalanır
      vec2 u=q/vec2(1.,h.y/R); float l=length(u),t=atan(u.y,u.x),kl=fB.w*(.72+.5*gr(vec2(t*2.2+9.,R*.0+3.))); d=abs(l-(R-fB.w))-kl; d*=mix(h.y/R,1.,abs(cos(t))); c=mix(g,c,k(d+kl*.30)); c=mix(c,a,k(d+kl*.62)); c=mix(c,vec3(1.),k(d+kl*.86)); mu=mix(MU,g*.7,.35); }
    else if(tip<5.5){ // çizgi roman yıldızı; prm ortadan açılan delik
      float t=atan(q.y,q.x)/6.28318*11.,i=floor(t),f=abs(fract(t)-.5)*2.; i=mod(i+11.,11.); float r=mix(.80+.20*hs(i+3.),.60,smoothstep(.02,.98,f)),l=length(q/h); d=(l-r)*R*.9; del=k((prm*1.04-l*mix(1.,1.14,f))*R);
      c=mix(g,c,k((l-r*.84)*R)); c=mix(c,a,k((l-r*.66)*R)); c=mix(c,vec3(1.),k((l-r*.46)*R)); }
    else if(tip<6.5){ // boya sıçraması: tam kısım tohum, kesir delik
      float s=floor(prm),e=fract(prm); d=sicra(q,R,s,1.); c=mix(g,c,k(sicra(q-fI*R*.045,R,s,.88))); c=mix(c,a,k(length((q-fI*R*.10)*vec2(1.,1.08))-R*.30)); c=mix(c,vec3(1.),k(length((q-fI*R*.30)*vec2(1.,1.5))-R*.07)); if(e>.03) del=k(-puf(q,R*1.25*e,s+3.)); }
    else if(tip<7.5){ // damla: önü (+y) yuvarlak, arkası sivri
      float y=q.y/h.y,b=clamp((y+1.)*.5,0.,1.),r=R*sqrt(max(b*(1.-b),0.))*2.*mix(.25,1.,b); d=max(abs(q.x)-r,abs(q.y)-h.y)*.85; c=mix(g,c,k(abs(q.x-fI.x*R*.22)-r*.72)); c=mix(c,vec3(1.),k(length((q-vec2(sign(fI.x)*R*.28,h.y*.42))*vec2(1.3,.8))-R*.17)); }
    else if(tip<8.5){ float u=clamp(q.y/h.y*.5+.5,0.,1.),r=R*sqrt(max(4.*u*(1.-u),0.))*mix(.35,1.,u); d=max(abs(q.x)-r,abs(q.y)-h.y)*.9; c=mix(c,vec3(1.),k(abs(q.x)-r*.45)); }
    else if(tip<9.5){ // boyalı toz bulutu: tam kısım tohum, kesir dağılma
      float s=floor(prm),e=fract(prm); d=puf(q,R,s); c=mix(g,c,k(puf(q-fI*R*.20,R*.93,s))); c=mix(c,a,k(puf(q-fI*R*.42,R*.62,s+2.))*.8); mu=mix(MU,g*.62,.6); del=e<.03?1.:k((e*1.25-.18-.55*gr(q/R*2.6+s)-.35*(length(q)/R))*R*1.2); }
    else if(tip<10.5){ // kaya parçası: üç yüzlü boya
      d=-9.*R; for(int i=0;i<6;i++){ float f=float(i),t=f*1.0472+hs(f+prm)*.6; d=max(d,dot(q,vec2(cos(t),sin(t)))-R*(.62+.30*hs(f*3.+prm))); } float y=dot(q,fI)/R+.10*sin(q.x/R*5.+prm); c=mix(g,c,smoothstep(-.12,-.08,y)); c=mix(c,a,smoothstep(.36,.40,y)); c=mix(c,g,k(length((q-vec2(.12,-.1)*R)*vec2(1.,1.4))-R*.15)*.8); }
    else if(tip<11.5){ // buz kıymığı
      vec2 p=vec2(abs(q.x),q.y); float y=q.y/h.y; float r=R*(y>.35?(1.-y)/.65:mix(.55,1.,(y+1.)/1.35)); d=max((p.x-r)*.9,-q.y-h.y); c=mix(g,c,step(q.x*fI.x,R*.16*fI.x)); c=mix(c,vec3(1.),k(abs(q.x-(fI.x>0.?.42:-.42)*r)-R*.11)*step(abs(y+.1),.6)); mu=mix(MU,g*.6,.35); }
    else if(tip<12.5){ // kar tanesi (iri) / kar topağı (prm>.5)
      if(prm>.5){ d=puf(q,R,floor(prm)); c=mix(g,c,k(puf(q-fI*R*.22,R*.9,floor(prm)))); mu=mix(MU,g,.6); } else { float t=atan(q.y,q.x),m=1.047198,b=(fract(t/m+.5)-.5)*m,l=length(q); vec2 p=vec2(l*cos(b),abs(l*sin(b))); d=max(p.y,p.x-R*.86)-R*.10; vec2 e=p-vec2(R*.5,0.); d=min(d,max(abs(dot(e,vec2(-.64,.77))),max(length(e)-R*.36,-e.x))-R*.075); d=min(d,l-R*.24); mu=mix(MU,g,.35); } }
    else if(tip<13.5){ // elmas: yüzlü
      vec2 p=vec2(abs(q.x),q.y)/R; float ust=max(p.y-.55,(p.x+p.y*.62-1.16)*.85),alt=(p.x*1.05-p.y-.98)*.69; d=max(ust,alt)*R; float y=p.y; c=y>.18?mix(c,a,step(p.x,.46)):p.x<.40*(1.+y)?a:mix(c,g,step(0.,-q.x*fI.x)); c=mix(c,vec3(1.),k((abs(y-.18)-.03)*R)); c=mix(c,vec3(1.,.62,.88),step(0.,-q.x*fI.x)*step(y,.18)*.35); }
    else if(tip<14.5){ float l=length(q),b=(R-l)/max(prm,1e-4); d=max(l-R,R-prm*6.-l); c=mix(gok(clamp(floor(b),0.,5.)),vec3(1.),.10); }
    else { // şimşek: q.y boyunca kırık çizgi
      float y=clamp((q.y/h.y*.5+.5)*7.,.001,6.999),i=floor(y),f=fract(y),e0=i<.5?0.:hs(i+prm)-.5,e1=i>5.5?0.:hs(i+1.+prm)-.5,x=mix(e0,e1,f)*R*1.5; float r=R*.17*mix(1.1,.6,y/7.); d=max(abs(q.x-x)*.8-r,abs(q.y)-h.y); c=mix(c,vec3(1.),k(abs(q.x-x)*.8-r*.55)); mu=g; }
    float kal=w*(.72+.5*gr(q/max(R,1e-4)*3.1+prm)),ic=k(d),dis=w>0.?k(d-kal):ic,A=dis*al*del; if(A<.004) discard; cikis=vec4(mix(mu,c,ic)*A,A);
  }`;
  /* izler: fırça gibi incelen, kenarı lifli ışık şeridi */
  const IZ_TEPE = `in vec4 uvk; in vec3 rk; out vec4 v; out vec3 r; void main(){ v=uvk; r=rk; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
  const IZ_BOYA = `precision highp float; out vec4 cikis; in vec4 v; in vec3 r;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*4375.85); } float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  vec3 gok(float i){ return i<1.?vec3(1.,.37,.50):i<2.?vec3(1.,.60,.24):i<3.?vec3(1.,.85,.27):i<4.?vec3(.48,.88,.55):i<5.?vec3(.27,.73,1.):vec3(.70,.45,1.); }
  void main(){ float s=abs(v.x),yas=v.y,lif=gr(vec2(v.x*5.,v.z*.9)),e=fwidth(v.x)*1.2+.02; vec3 c=r; float A;
    if(v.w>1.5){ c=gok(floor((v.x*.5+.5)*5.999)); A=smoothstep(1.,1.-e*2.,s)*smoothstep(1.,.55,yas+lif*.25); }
    else { float kn=1.-.45*lif*yas; A=smoothstep(kn,kn-e-.10,s)*smoothstep(1.,.30,yas+lif*.35); float m=smoothstep(.62-.5*yas,.50-.5*yas,s); c=mix(r*vec3(.86,.66,.86)+vec3(.02,0.,.09),r,smoothstep(.95,.70,s+lif*.2)); c=mix(c,mix(r,vec3(1.),.82),m*smoothstep(.75,.1,yas)); if(v.w>.5) c=mix(c,vec3(1.,.36,.20),smoothstep(.25,.9,yas)*.7); }
    if(A<.004) discard; cikis=vec4(c*A,A*.92); }`;

  let ag, geo, tampon, veri, izAg, izKonum, izUv, izRenk, sahne = null, kamera = null; const aralik = { start: 0, count: 0 };
  function agKur() {
    geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('kose', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    veri = new Float32Array(EN_COK * ALAN); tampon = new THREE.InstancedInterleavedBuffer(veri, ALAN, 1); tampon.setUsage(THREE.DynamicDrawUsage); ['iA', 'iB', 'iC', 'iD'].forEach((a, i) => geo.setAttribute(a, new THREE.InterleavedBufferAttribute(tampon, 4, i * 4))); geo.instanceCount = 0;
    const m = (v, f) => { const s = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: v, fragmentShader: f, transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide }); s.toneMapped = false; return s; };
    ag = new THREE.Mesh(geo, m(TEPE, BOYA)); ag.name = 'efekt'; ag.renderOrder = 20; ag.frustumCulled = false; ag.visible = false;
    const n = IZ_N * IZ_P * 2, g = new THREE.BufferGeometry(), ix = []; izKonum = new Float32Array(n * 3); izUv = new Float32Array(n * 4); izRenk = new Float32Array(n * 3);
    [['position', izKonum, 3], ['uvk', izUv, 4], ['rk', izRenk, 3]].forEach(a => { const b = new THREE.BufferAttribute(a[1], a[2]); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a[0], b); });
    for (let i = 0; i < IZ_N * IZ_P; i++) { if (i % IZ_P === IZ_P - 1) continue; const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); g.setDrawRange(0, 0);
    izAg = new THREE.Mesh(g, m(IZ_TEPE, IZ_BOYA)); izAg.name = 'efekt_iz'; izAg.renderOrder = 18; izAg.frustumCulled = false; izAg.visible = false;
  }

  /* ---------- havuz ---------- */
  const bos = [], canli = []; let sayi = 0, T = 0, az = 1;
  function Zerre() { this.sil(); }
  Zerre.prototype.sil = function () { this.tip = this.kip = this.t = this.gec = this.x = this.y = this.z = this.vx = this.vy = this.vz = this.g = this.surt = this.don = this.vdon = this.p = this.r0 = this.faz = this.kat = this.akis = 0; this.omur = 1; this.boy = .1; this.oran = this.a = 1; this.kon = 0; this.gir = .07; this.cik = .35; this.c = BEYAZ.c; this.d = BEYAZ.d; return this; };
  for (let i = 0; i < EN_COK; i++) { bos.push(new Zerre()); canli.push(null); } const yedek = new Zerre();
  const rnd = () => Math.random(), ara = (a, b) => a + (b - a) * rnd(), P = { x: 0, y: 0, z: 0 };
  const Rx = { x: 1, y: 0, z: 0 }, Uy = { x: 0, y: 1, z: 0 }, Bz = { x: 0, y: 0, z: 1 }; let H = 10;   // ekran sağı, yukarısı, bize doğru; H = o derinlikte görünen boy
  function nerede(v) { // konumu oku, ekran eksenlerini ve ölçeği hazırla
    if (Array.isArray(v)) { P.x = v[0]; P.y = v[1]; P.z = v[2] || 0; } else if (v) { P.x = +v.x || 0; P.y = +v.y || 0; P.z = +v.z || 0; } else { P.x = P.y = P.z = 0; }
    if (!kamera) return; kamera.updateMatrixWorld(); const e = kamera.matrixWorld.elements; Rx.x = e[0]; Rx.y = e[1]; Rx.z = e[2]; Uy.x = e[4]; Uy.y = e[5]; Uy.z = e[6]; Bz.x = e[8]; Bz.y = e[9]; Bz.z = e[10];
    if (!v) { const u = E.uzak || 12; P.x = e[12] - Bz.x * u; P.y = e[13] - Bz.y * u; P.z = e[14] - Bz.z * u; }
    if (kamera.isOrthographicCamera) H = (kamera.top - kamera.bottom) / kamera.zoom; else H = Math.max(.1, (e[12] - P.x) * Bz.x + (e[13] - P.y) * Bz.y + (e[14] - P.z) * Bz.z) * 2 * Math.tan(kamera.fov * PI / 360) / kamera.zoom;
  }
  /* parça: P'den ekranda (dx,dy), bize doğru dz kadar kaymış; hız ekran düzleminde (sx,sy) */
  function zerre(tip, kip, omur, boy, k, dx, dy, dz, sx, sy) {
    const z = bos.length ? bos.pop().sil() : yedek.sil(); if (z !== yedek) canli[sayi++] = z; dx = dx || 0; dy = dy || 0; dz = dz || 0; if (dz < 0) dz *= Math.max(0, 1 - Math.max(0, Bz.y - .15) * 5); sx = sx || 0; sy = sy || 0;
    z.tip = tip; z.kip = kip; z.omur = omur; z.boy = boy; z.c = k.c; z.d = k.d; z.kon = Math.min(boy * .16, H * .0042);
    z.x = P.x + Rx.x * dx + Uy.x * dy + Bz.x * dz; z.y = P.y + Rx.y * dx + Uy.y * dy + Bz.y * dz; z.z = P.z + Rx.z * dx + Uy.z * dy + Bz.z * dz; z.vx = sx; z.vy = sy; return z;   // vx,vy: ekran hızı
  }
  const cik3 = u => 1 - (1 - u) * (1 - u) * (1 - u), geri = u => { const k = u - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };

  function ilerlet(dt) {
    T += dt; let j = 0;
    for (let i = 0; i < sayi; i++) {
      const z = canli[i]; if (z.gec > 0) { z.gec -= dt; canli[j++] = z; continue; } z.t += dt; if (z.t >= z.omur) { bos.push(z); continue; }
      if (z.kip !== BUYUR && z.kip !== SABIT) {
        const e = Math.exp(-z.surt * dt); z.vx *= e; z.vy = z.vy * e - z.g * dt; let sx = z.vx; if (z.kip === SUZUL) sx += Math.sin(z.t * 3 + z.faz) * z.boy * 3.2; else if (z.kip === YUKSEL) sx += Math.cos(z.t * 5 + z.faz) * z.boy * 1.6;
        z.x += (Rx.x * sx + Uy.x * z.vy) * dt; z.y += (Rx.y * sx + Uy.y * z.vy) * dt; z.z += (Rx.z * sx + Uy.z * z.vy) * dt; if (z.akis) z.don = Math.atan2(-z.vx, z.vy);
      }
      z.don += z.vdon * dt; canli[j++] = z;
    }
    for (let i = j; i < sayi; i++) canli[i] = null; sayi = j;
    for (let i = 0; i < 4; i++) { const b = BEK[i]; if (b.t > 0 && --b.t === 0) { P0[0] = b.x; P0[1] = b.y; P0[2] = b.z; E.kivilcim(P0); } }
  }
  function yaz() {
    let o = 0; const v = veri;
    for (let kat = 0; kat < 3; kat++) for (let i = 0; i < sayi; i++) {
      const z = canli[i]; if (z.kat !== kat || z.gec > 0) continue; const u = z.t / z.omur; let hx = z.boy, hy = z.boy * z.oran, p = z.p, a = z.a, kon = z.kon, s = 1, c = z.c;
      if (z.kip === BUYUR) {
        if (z.tip === PATLAMA) { hx = z.boy * (.45 + .55 * cik3(Math.min(1, u * 2.4))); hy = hx * z.oran; p = u < .25 ? -.1 : (u - .25) / .75 * 1.05; }
        else if (z.tip === SICRA) { hx = z.boy * (.35 + .65 * geri(Math.min(1, u * 2.6))); hy = hx; const e = u < .28 ? 0 : (u - .28) / .72; p = z.p + e * .97; }
        else { const b = cik3(u); hx = z.r0 + (z.boy - z.r0) * b; hy = hx * z.oran; p = z.p * (1 - u * u) + 1e-4; if (z.tip === GOKKUSAGI) hx = hy = Math.max(hx, p * 6); kon *= Math.min(1, (1 - u) * 3); a *= Math.min(1, (1 - u) * 5); }
      } else if (z.kip === PUFLA) { s = .45 + .55 * cik3(Math.min(1, u * 2.2)); hx *= s; hy *= s; p = z.p + (u < .3 ? 0 : (u - .3) / .7 * .97); }
      else {
        if (z.t < z.gir) s = Math.max(0, geri(z.t / z.gir)); const kal = (1 - u) / z.cik; if (kal < 1) { if (z.tip >= ISIMA || z.tip === SIMSEK) a *= kal; else s *= kal * (2 - kal); }
        if (z.tip === KAGIT && z.faz) { const cv = Math.cos(z.t * 9 + z.faz * 3); hx *= Math.max(.18, Math.abs(cv)); if (cv < 0) c = z.d; if (p > 2) p = 3 + z.t * 3 % IKI; }
        if (z.akis) { const hz = Math.sqrt(z.vx * z.vx + z.vy * z.vy), es = Math.min(1.9, 1 + hz / (z.boy * 26)); hy *= es; hx /= Math.sqrt(es); }
        if (z.tip === PIRIL) s *= .82 + .18 * Math.sin(z.t * 22 + z.faz); hx *= s; hy *= s; kon *= Math.min(1, s * 1.3);
      }
      if (hx < 1e-4 || o >= v.length) continue; const d = z.d;
      v[o] = z.x; v[o + 1] = z.y; v[o + 2] = z.z; v[o + 3] = z.don; v[o + 4] = hx; v[o + 5] = hy; v[o + 6] = z.tip; v[o + 7] = p; v[o + 8] = c[0]; v[o + 9] = c[1]; v[o + 10] = c[2]; v[o + 11] = a; v[o + 12] = d[0]; v[o + 13] = d[1]; v[o + 14] = d[2]; v[o + 15] = kon; o += ALAN;
    }
    geo.instanceCount = o / ALAN; ag.visible = o > 0; if (o) { aralik.count = o; tampon.updateRanges.length = 0; tampon.updateRanges.push(aralik); tampon.needsUpdate = true; }
  }

  /* ---------- izler ---------- */
  const izler = []; for (let i = 0; i < IZ_N; i++) izler.push({ id: null, n: 0, son: 0, boy: .1, sure: .5, tur: 0, yol: 0, r: BEYAZ.c, serp: 0, x: new Float32Array(IZ_P), y: new Float32Array(IZ_P), z: new Float32Array(IZ_P), t: new Float32Array(IZ_P), l: new Float32Array(IZ_P) });
  function izBul(id) { for (let i = 0; i < IZ_N; i++) if (izler[i].id === id) return izler[i]; return null; }
  function izYaz() {
    let iv = 0, var_ = false;
    for (let q = 0; q < IZ_N; q++) {
      const I = izler[q]; if (I.id !== null) { while (I.n && T - I.t[I.n - 1] > I.sure) I.n--; if (I.n === 0 && T - I.son > .2) I.id = null; } const n = I.n; if (n > 1) var_ = true;
      for (let k = 0; k < IZ_P; k++, iv += 2) {
        const i = Math.min(k, Math.max(n - 1, 0)), a = iv * 3, b = iv * 4; if (n < 2 || k >= n) { const j = n ? n - 1 : 0; for (let s = 0; s < 2; s++) { izKonum[a + s * 3] = I.x[j]; izKonum[a + 1 + s * 3] = I.y[j]; izKonum[a + 2 + s * 3] = I.z[j]; izUv[b + 1 + s * 4] = 1; } continue; }
        const o = Math.max(i - 1, 0), s = Math.min(i + 1, n - 1); let dx = I.x[o] - I.x[s], dy = I.y[o] - I.y[s], dz = I.z[o] - I.z[s];
        let nx = dy * Bz.z - dz * Bz.y, ny = dz * Bz.x - dx * Bz.z, nz = dx * Bz.y - dy * Bz.x; const L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, yas = Math.min(1, (T - I.t[i]) / I.sure), g = I.boy * Math.pow(1 - yas, I.tur === 2 ? .35 : .75) * (k === 0 ? .3 : k === 1 ? .8 : 1) / L; nx *= g; ny *= g; nz *= g;
        izKonum[a] = I.x[i] + nx; izKonum[a + 1] = I.y[i] + ny; izKonum[a + 2] = I.z[i] + nz; izKonum[a + 3] = I.x[i] - nx; izKonum[a + 4] = I.y[i] - ny; izKonum[a + 5] = I.z[i] - nz;
        izUv[b] = 1; izUv[b + 4] = -1; izUv[b + 1] = izUv[b + 5] = yas; izUv[b + 2] = izUv[b + 6] = I.l[i] / I.boy; izUv[b + 3] = izUv[b + 7] = I.tur; for (let s = 0; s < 6; s++) izRenk[a + s] = I.r[s % 3];
      }
    }
    izAg.visible = var_; if (!var_) return; const g = izAg.geometry; g.setDrawRange(0, Infinity); g.attributes.position.needsUpdate = g.attributes.uvk.needsUpdate = g.attributes.rk.needsUpdate = true;
  }

  /* ---------- yapı taşları ---------- */
  const BOS = {}, P0 = [0, 0, 0], BEK = [0, 1, 2, 3].map(() => ({ t: 0, x: 0, y: 0, z: 0 })); let bekI = 0;
  const say = (o, n) => Math.max(1, Math.round((o.n || n) * az));
  const yonA = o => o.yon ? Math.atan2(o.yon[1], o.yon[0]) : null;
  function isima(r, k, sn, a, dz) { const z = zerre(ISIMA, SERBEST, sn, r, k, 0, 0, dz || 0); z.a = a; z.gir = .03; z.cik = .85; return z; }
  function halkaZ(r, k, sn, kalin, dz) { const z = zerre(HALKA, BUYUR, sn, r, k, 0, 0, dz || 0); z.r0 = r * .25; z.p = r * kalin; z.kon *= .8; z.kat = 0; return z; }
  function sac(tip, n, r, hiz, omur, K, o) { // çevreye ya da bir yöne saç; o: {A: orta açı, yay, g, boy, akis, oran, r0, gec, dz}
    const tam = o.A === null || o.A === undefined, A = tam ? rnd() * IKI : o.A, yay = o.yay || 1.9;
    for (let i = 0; i < n; i++) {
      const a = A + (tam ? i / n * IKI : (n > 1 ? i / (n - 1) - .5 : 0) * yay) + ara(-.2, .2), h = r * hiz * ara(.65, 1.2), ca = Math.cos(a), sa = Math.sin(a), k = Array.isArray(K) ? K[i % K.length] : K, z = zerre(tip, SERBEST, omur * ara(.75, 1.15), r * o.boy * ara(.65, 1.25), k, ca * r * (o.r0 || .2), sa * r * (o.r0 || .2), r * (o.dz === undefined ? .3 : o.dz), ca * h, sa * h);
      z.surt = o.surt || 3; z.g = r * (o.g || 0); z.kat = 1; z.gec = o.gec || 0; z.oran = o.oran || 1; z.faz = rnd() * 6; z.p = Math.floor(rnd() * 9); if (o.akis) { z.akis = 1; z.don = a - PI / 2; } else { z.don = rnd() * IKI; z.vdon = ara(3, 8) * (rnd() < .5 ? -1 : 1); }
    }
  }
  function puflar(n, r, k, o) { const A = o.A; for (let i = 0; i < n; i++) { const a = A === null || A === undefined ? i / n * IKI + ara(-.3, .3) : A + (n > 1 ? i / (n - 1) - .5 : 0) * (o.yay || 1.6), h = r * (o.hiz || 3) * ara(.6, 1.2), z = zerre(PUF, PUFLA, (o.omur || .55) * ara(.8, 1.2), r * (o.boy || .4) * ara(.7, 1.2), k, Math.cos(a) * r * .25, Math.sin(a) * r * .25, r * .2 + i * r * .01, Math.cos(a) * h, Math.sin(a) * h + r * (o.kalk || 0)); z.surt = 4.5; z.p = 1 + Math.floor(rnd() * 8); z.vdon = ara(-1, 1); z.kat = o.kat || 0; z.don = ara(-.5, .5); z.gec = o.gec || 0; } }
  /* malzemeler: patla({tur}) */
  const TUR = {
    yildiz: { renk: '#ffd23a', orta: PATLAMA, parca: YILDIZ, n: 8, boy: .17, g: 3 }, kaya: { renk: '#b79ad6', orta: PATLAMA, parca: KAYA, n: 9, boy: .2, g: 6, puf: 5 }, buz: { renk: '#8fd8ff', orta: SICRA, parca: KRISTAL, n: 10, boy: .13, oran: 2, g: 5, piril: 4 },
    su: { renk: '#3aa0ff', orta: SICRA, parca: DAMLA, n: 14, boy: .12, oran: 1.5, g: 7, akis: 1 }, lav: { renk: '#ff6a2a', orta: SICRA, parca: DAMLA, n: 13, boy: .14, oran: 1.5, g: 7, akis: 1, puf: 3 }, kar: { renk: '#eaf6ff', orta: SICRA, parca: TANE, n: 11, boy: .13, g: 4, puf: 5 },
    toz: { renk: '#e0a070', orta: 0, parca: KAYA, n: 5, boy: .1, g: 6, puf: 8 }, elmas: { renk: '#8fe8ff', orta: PATLAMA, parca: ELMAS, n: 8, boy: .19, g: 4, piril: 5 }, isik: { renk: '#fff0a0', orta: PATLAMA, parca: PIRIL, n: 9, boy: .22, g: 0 }, kalp: { renk: '#ff6fa8', orta: SICRA, parca: KALP, n: 8, boy: .18, g: 1.5 }
  };
  let sonK = -9, sonX = 0, sonY = 0, sonZ = 0;
  const E = window.EFEKT = {
    hazir: false, uzak: 12, turler: Object.keys(TUR),
    /* yere basma, iniş, fren: boyalı toz bulutçukları iki yana açılır (yon verilirse o yöne) */
    toz(v, o) { o = o || BOS; nerede(v); const r = o.boy || H * .06, h = o.hiz || 1, k = renk(o.renk, '#e9d6c4'), n = say(o, 8), A = yonA(o); if (A !== null) { for (let i = 0; i < n; i++) { const u = i / n, a = A + ara(-.45, .45), z = zerre(PUF, PUFLA, ara(.35, .6), r * (.55 - .3 * u) * ara(.8, 1.15), k, 0, 0, r * (.3 - u * .2), Math.cos(a) * r * (2 + 9 * u) * h, Math.sin(a) * r * (2 + 9 * u) * h); z.surt = 5; z.p = 1 + Math.floor(rnd() * 8); z.vdon = ara(-1.5, 1.5); } return; } for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, u = i / n, z = zerre(PUF, PUFLA, ara(.4, .65), r * (.6 - .34 * u) * ara(.85, 1.15), k, s * r * .2, r * .12, r * (.3 - u * .2), s * r * (1.6 + 7 * u) * ara(.85, 1.15) * h, r * ara(.5, 2.2) * (1 - u * .5) * h); z.surt = 5; z.p = 1 + Math.floor(rnd() * 8); z.vdon = -s * 1.2; } },
    /* toplama, değme, sürtme: birkaç yıldız + pırıltı */
    kivilcim(v, o) { o = o || BOS; nerede(v); sonK = T; sonX = P.x; sonY = P.y; sonZ = P.z; const r = o.boy || H * .055, h = o.hiz || 1, k = o.renk === undefined ? ALTIN : renk(o.renk), n = say(o, 7), A = yonA(o); isima(r * 1.5, k, .22, .8, -r * .2); const y = Math.ceil(n * .55); sac(YILDIZ, y, r, 7 * h, .5, k, { A, boy: .26, g: 5 }); if (n > y) sac(PIRIL, n - y, r, 4.5 * h, .42, BEYAZ, { A, boy: .34, gec: .04 }); },
    /* kırılma, çarpma: o.tur = yildiz kaya buz su lav kar toz elmas isik kalp */
    patla(v, o) {
      o = o || BOS; nerede(v); const S = TUR[o.tur] || TUR.yildiz, r = o.boy || H * .095, h = o.hiz || 1, k = renk(o.renk, S.renk), A = yonA(o); isima(r * 1.9, k, .26, .75, -r * .5);
      if (S.orta) { const z = zerre(S.orta, BUYUR, .34, r, k, 0, 0, -r * .15); z.don = rnd() * IKI; z.p = S.orta === SICRA ? Math.floor(rnd() * 20) : 0; }
      halkaZ(r * 1.45, k, .36, .055, -r * .2); if (S.puf) puflar(Math.ceil(S.puf * az), r, S === TUR.lav ? renk('#8a4a78') : k, { hiz: 4.5 * h, boy: .4, omur: .6, gec: .03 });
      sac(CIZGI, Math.ceil(7 * az), r, 8 * h, .24, KREM, { A, boy: .055, oran: 5, akis: 1, r0: .55, surt: 6 }); sac(S.parca, say(o, S.n), r, 7.5 * h, .68 * (o.omur || 1), k, { A, boy: S.boy, oran: S.oran, g: S.g, akis: S.akis, surt: 2.4, r0: S.akis ? .6 : .3 }); if (S.piril) sac(PIRIL, S.piril, r, 4 * h, .4, BEYAZ, { boy: .2, gec: .1 });
    },
    /* açılan fırça halkası. o.yatik: yerde yatar (kameraya göre basılır) · o.kalin: .02-.2 · o.sure */
    halka(v, o) { o = o || BOS; nerede(v); const r = o.boy || H * .12, z = halkaZ(r, renk(o.renk, '#ffe58a'), (o.sure || .45) / (o.hiz || 1), o.kalin || .07, 0); if (o.yatik) z.oran = Math.max(.24, Math.abs(Bz.y)); if (o.gec) z.gec = o.gec; },
    /* peşinden gelen ışık şeridi: her kare iz('ad', konum, {renk, boy: yarı genişlik, sure, tur:'isik'|'alev'|'gokkusagi', piril:1}) */
    iz(id, v, o) {
      o = o || BOS; nerede(v); let I = izBul(id); if (!I) { I = izBul(null); if (!I) return; I.id = id; I.n = 0; I.yol = 0; I.serp = 0; } I.son = T; I.boy = o.boy || H * .016; I.sure = o.sure || .5; I.tur = o.tur === 'gokkusagi' ? 2 : o.tur === 'alev' ? 1 : 0; I.r = renk(o.renk, '#ffd23a').c;
      if (I.n > 1) { const dx = P.x - I.x[1], dy = P.y - I.y[1], dz = P.z - I.z[1], l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l > H * .5) I.n = 0; else if (l < I.boy * .7 || T - I.t[1] < I.sure / (IZ_P - 4) + .0168) { I.x[0] = P.x; I.y[0] = P.y; I.z[0] = P.z; I.t[0] = T; I.l[0] = I.l[1] + l; return; } }
      for (let i = Math.min(I.n, IZ_P - 1); i > 0; i--) { I.x[i] = I.x[i - 1]; I.y[i] = I.y[i - 1]; I.z[i] = I.z[i - 1]; I.t[i] = I.t[i - 1]; I.l[i] = I.l[i - 1]; } I.x[0] = P.x; I.y[0] = P.y; I.z[0] = P.z; I.t[0] = T; if (I.n < IZ_P) I.n++;
      if (o.piril && T - I.serp > .07 / o.piril) { I.serp = T; const s = I.boy, z = zerre(rnd() < .5 ? PIRIL : YILDIZ, SERBEST, ara(.4, .7), s * ara(.35, .7), rnd() < .5 ? BEYAZ : renk(o.renk, '#ffd23a'), ara(-s, s), ara(-s, s), s * .5, ara(-s, s), ara(-s, s)); z.vdon = 3; z.kat = 1; z.faz = rnd() * 6; }
    },
    izBitir(id) { const I = izBul(id); if (I) { I.id = {}; I.son = -9; } },
    /* kar: bir noktadan savrulan kar (alan verilirse {alan:[en,boy]} o kadar yere süzülerek yağar) */
    kar(v, o) {
      o = o || BOS; nerede(v); const h = o.hiz || 1, k = renk(o.renk, '#f4fbff'); if (!o.alan) { const r = o.boy || H * .07; puflar(Math.ceil(4 * az), r, k, { A: yonA(o), hiz: 4 * h, boy: .42, kalk: 1 }); return sac(TANE, say(o, 9), r, 6 * h, .8, k, { A: yonA(o), boy: .17, g: 3, surt: 3.5 }); }
      const n = say(o, 20), b = o.boy || H * .011; for (let i = 0; i < n; i++) { const z = zerre(TANE, SUZUL, ara(1.6, 2.6), b * ara(.6, 1.5), k, ara(-.5, .5) * o.alan[0], ara(-.5, .5) * o.alan[1], 0, 0, -H * .1 * h * ara(.7, 1.3)); z.p = rnd() < .35 ? 0 : 1 + Math.floor(rnd() * 8); if (!z.p) z.boy *= 1.7; z.vdon = ara(-1, 1); z.faz = rnd() * 6; z.gir = .3; z.kat = 1; }
    },
    /* arkadan vuran, dönen boyalı ışık demeti (kazanma, keşif). Nesnenin ARKASINA konur */
    isin(v, o) { o = o || BOS; nerede(v); const r = o.boy || H * .26, k = renk(o.renk, '#ffe27a'), sn = o.sure || 1.4, z = zerre(ISIN, SABIT, sn, r, k, 0, 0, -r * .3); z.vdon = .55 * (o.hiz || 1); z.gir = .18; z.cik = .4; z.a = .9; const y = isima(r * .75, k, sn, .75, -r * .3); y.cik = .5; y.gir = .18; },
    /* şimşek: v → hedef, .28 sn */
    simsek(v, hedef, o) { o = o || BOS; nerede(hedef); const hx = P.x, hy = P.y, hz = P.z; nerede(v); const dx = hx - P.x, dy = hy - P.y, dz = hz - P.z, a = dx * Rx.x + dy * Rx.y + dz * Rx.z, b = dx * Uy.x + dy * Uy.y + dz * Uy.z, l = Math.sqrt(a * a + b * b) || .1, k = renk(o.renk, '#ffe95a'), w = o.boy || Math.min(l * .16, H * .06); for (let i = 0; i < 2; i++) { const z = zerre(SIMSEK, SABIT, i ? .2 : .16, w, k, a / 2, b / 2, w * .3); z.oran = l / 2 / w; z.don = Math.atan2(-a, b) + PI; z.p = Math.floor(rnd() * 30); z.gir = .02; z.gec = i * .12; z.kat = 1; z.kon = w * .1; } P.x = hx; P.y = hy; P.z = hz; isima(w * 3, k, .3, .9); },
    /* yumuşak ışıma lekesi (o.sure) */
    isima(v, o) { o = o || BOS; nerede(v); const z = isima(o.boy || H * .1, renk(o.renk, '#ffe58a'), o.sure || .4, o.guc || .9, 0); z.gir = Math.min(.1, z.omur * .3); },
    kalp(v, o) { o = o || BOS; nerede(v); const n = say(o, 3), b = o.boy || H * .022, k = renk(o.renk, '#ff6fa8'); for (let i = 0; i < n; i++) { const z = zerre(KALP, YUKSEL, ara(.8, 1.1), b * ara(.75, 1.2), k, (i - (n - 1) / 2) * b * 1.7 + ara(-.4, .4) * b, 0, b, 0, b * ara(4, 6)); z.surt = 1; z.gec = i * .11; z.faz = rnd() * 6; z.kat = 1; z.gir = .14; } },
    /* kâğıt şenliği: v'den yukarı fışkırır; v yoksa ekranın üstünden yağar */
    konfeti(v, o) {
      o = o || BOS; nerede(v); const n = say(o, 44), en = H * (kamera && kamera.aspect || 1.33), b = o.boy || H * .011; for (let i = 0; i < n; i++) { const a = PI / 2 + ara(-1.25, 1.25), h = H * ara(.7, 2.1) * (o.hiz || 1), k = SENLIK[i % 6], z = v ? zerre(KAGIT, SUZUL, ara(1.4, 2), b, k, 0, 0, H * .02, Math.cos(a) * h, Math.sin(a) * h) : zerre(KAGIT, SUZUL, ara(2, 2.8), b, k, ara(-.5, .5) * en, H * ara(.5, .75), 0, 0, -H * .1); z.surt = 2.6; z.g = H * .42; const s = rnd(); z.p = s < .3 ? 3 : s < .5 ? 1.5 : 0; z.oran = s < .3 ? 2.6 : s < .5 ? 1 : 1.4; z.faz = ara(.5, 6); z.vdon = ara(-3, 3); z.kat = 2; z.kon *= .7; }
    },
    gokkusagi(v, o) { o = o || BOS; nerede(v); const r = o.boy || H * .5, z = zerre(GOKKUSAGI, BUYUR, o.sure || .8, r, BEYAZ, 0, 0, -r * .1); z.r0 = r * .1; z.p = r * .032; z.kon = H * .003; },
    /* gökyüzünden geçen kayan yıldız: o.yon ekranda yön */
    kayan(v, o) { o = o || BOS; nerede(v); const b = o.boy || H * .022, y = o.yon || YONK, l = Math.hypot(y[0], y[1]) || 1, h = H * .9 * (o.hiz || 1), k = renk(o.renk, '#ffe58a'), sx = y[0] / l * h, sy = y[1] / l * h, a = zerre(CIZGI, SERBEST, .7, b * .55, k, -sx * .1, -sy * .1, 0, sx, sy), s = zerre(YILDIZ, SERBEST, .7, b, k, 0, 0, b, sx, sy); a.oran = 9; a.don = Math.atan2(-sx, sy); a.kon = 0; a.a = .85; s.vdon = 7; s.kat = 1; s.gec = a.gec = o.gec || 0; },
    /* Büyük an. Aynı anda tek büyük efekt: biri sürerken false döner. adlar: zafer kesif carpma buz kar simsek kalp elmas yildizYagmuru gunes lav */
    buyuk(ad, v, o) {
      if (T < kilit) return false; const f = BUYUK[ad]; if (!f) { if (window.MV && MV.hata) MV.hata('efekt', 'bilinmeyen büyük efekt: ' + ad); return false; } o = o || BOS; nerede(v); const r = o.boy || H * .2, V = P1; V[0] = P.x; V[1] = P.y; V[2] = P.z; kilit = T + f(V, r, o); return true;
    },
    get mesgul() { return T < kilit; },
    temizle() { for (let i = 0; i < sayi; i++) { bos.push(canli[i]); canli[i] = null; } sayi = 0; for (const I of izler) { I.id = null; I.n = 0; } kilit = 0; for (const b of BEK) b.t = 0; },
    bilgi() { return { parca: sayi, iz: izler.filter(i => i.id !== null).length }; },
    kur(s, k) { sahne = s; kamera = k; if (!ag) agKur(); sahne.add(izAg, ag); az = window.MV && !MV.pc ? .75 : 1; E.hazir = true; },
    guncelle: ilerlet, yaz() { if (!ag) return; if (kamera) nerede(P); yaz(); izYaz(); }
  };
  const YONK = [-1, -.45], P1 = [0, 0, 0], OR = { boy: 0, renk: undefined, tur: '', n: 0, gec: 0, kalin: 0, sure: 0, omur: 1.45, yon: null }; let kilit = 0;
  const ops = (boy, r, tur, n) => { OR.boy = boy; OR.renk = r; OR.tur = tur || ''; OR.n = n || 0; OR.gec = OR.kalin = OR.sure = 0; OR.yon = null; return OR; };
  const BUYUK = {
    zafer(V, r, o) { E.isin(V, { boy: r * 1.9, renk: o.renk, sure: 1.8 }); E.gokkusagi(V, ops(r * 2.2)); E.patla(V, ops(r * .8, o.renk, 'yildiz', 12)); E.konfeti(V, BOS); return 1.6; },
    kesif(V, r, o) { E.isin(V, { boy: r * 1.6, renk: o.renk, sure: 1.6 }); E.halka(V, ops(r * 1.2, o.renk || '#ffe58a')); E.kivilcim(V, ops(r * .6, o.renk, '', 12)); return 1.2; },
    carpma(V, r, o) { E.patla(V, ops(r, o.renk, 'kaya', 14)); const q = ops(r * 2.1, o.renk || '#ffe0b0'); q.gec = .06; q.sure = .6; E.halka(V, q); E.toz(V, ops(r * 1.1, o.renk || '#cbb2dc', '', 10)); return 1; },
    lav(V, r, o) { E.patla(V, ops(r, o.renk, 'lav', 18)); nerede(V); sac(DAMLA, 12, r, 12, 1, renk(o.renk, '#ffb02e'), { A: PI / 2, yay: 1.5, boy: .11, oran: 1.6, g: 13, akis: 1, surt: 1, gec: .08 }); return 1; },
    buz(V, r, o) { E.patla(V, ops(r, o.renk, 'buz', 18)); nerede(V); sac(PIRIL, 8, r, 5, .7, BEYAZ, { boy: .16, gec: .14 }); const q = ops(r * 2, o.renk || '#bfeeff'); q.gec = .05; q.sure = .6; E.halka(V, q); return 1; },
    kar(V, r, o) { E.patla(V, ops(r, o.renk, 'kar', 18)); nerede(V); puflar(9, r * 1.3, renk(o.renk, '#eaf6ff'), { hiz: 4, boy: .5, omur: .9, gec: .05, kat: 1 }); return 1.1; },
    elmas(V, r, o) { E.isin(V, { boy: r * 1.6, renk: '#aef0ff', sure: 1.3 }); E.patla(V, ops(r, o.renk, 'elmas', 16)); return 1.1; },
    kalp(V, r, o) { E.isin(V, { boy: r * 1.6, renk: '#ffb0d0', sure: 1.4 }); E.patla(V, ops(r * .8, o.renk, 'kalp', 14)); return 1.1; },
    simsek(V, r, o) { nerede(V); const x = P.x + Uy.x * H * .6 + Rx.x * r * .5, y = P.y + Uy.y * H * .6 + Rx.y * r * .5, z = P.z + Uy.z * H * .6 + Rx.z * r * .5; E.simsek([x, y, z], V, { boy: r * .45, renk: o.renk }); E.patla(V, ops(r * .6, o.renk || '#ffe95a', 'isik')); return .8; },
    gunes(V, r, o) { E.isin(V, { boy: r * 2.4, renk: o.renk || '#ffb640', sure: 2.2 }); E.halka(V, ops(r * 1.6, '#fff0b0')); return 1.6; },
    yildizYagmuru(V) { nerede(V); const h = H, a = kamera && kamera.aspect || 1.33; for (let i = 0; i < 16; i++) { const x = ara(-.35, .65) * a * h, y = ara(.1, .55) * h; E.kayan([V[0] + Rx.x * x + Uy.x * y, V[1] + Rx.y * x + Uy.y * y, V[2] + Rx.z * x + Uy.z * y], { gec: i * .13 + rnd() * .1, renk: ['#ffe58a', '#9fe6ff', '#ffb0d8'][i % 3], boy: h * ara(.014, .026) }); } return 2.4; }
  };
  /* y.say(n, konum) → 'topla' olayı: oyun kendisi kıvılcım atmadıysa burada küçük bir kıvılcım çıkar */
  function topla(o) { const k = o && o.konum; if (!k) return; const b = BEK[bekI = (bekI + 1) % 4]; b.x = k.x; b.y = k.y; b.z = k.z || 0; const yakin = T - sonK < .06 && Math.abs(b.x - sonX) + Math.abs(b.y - sonY) + Math.abs(b.z - sonZ) < H * .15; b.t = yakin ? 0 : 1; }
  const kiv = E.kivilcim; E.kivilcim = function (v, o) { if (v !== P0) { const x = Array.isArray(v) ? v[0] : v.x, y = Array.isArray(v) ? v[1] : v.y; for (const b of BEK) if (b.t > 0 && Math.abs(b.x - x) + Math.abs(b.y - y) < H * .15) b.t = 0; } kiv(v, o); };
  if (window.OLAY) { OLAY.on('topla', topla); OLAY.on('durum', d => { if (d === 'inis' || d === 'kalkis' || (d && d.d === 'inis')) kilit = 0; }); }
  if (window.UZAY && UZAY.sistem) UZAY.sistem('efekt', { sira: 50, kur(c) { E.kur(c.sahne, c.kamera); }, guncelle: ilerlet, herKare() { E.yaz(); }, sifirla() { E.temizle(); } });
})();
