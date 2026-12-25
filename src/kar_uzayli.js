/* Üç hayalî uzaylı dost: seyirci ve yardımcı. İskeletsiz, lastik gibi esner; gözleri iri ve canlı. Sahibi: dostlar.
   const u = UZAYLI.olustur('pitir'|'zuzu'|'isil', {boy:.8, renk:'#..'(isteğe bağlı ana renk)}); sahne.add(u.grup); her kare u.guncelle(dt)
     pitir: nane yeşili, tek gözlü, avuç içi kadar, zıpır · zuzu: mercan rengi, uzun, gözleri saplarda, uzun kollu · isil: mavi-mor denizanası, havada süzülür, benekleri yanıp söner
   u.anim('dur'|'sevin'|'selam'|'alkis'|'saskin'|'gul'|'bak'|'uyku') (döngü; hep çağırabilirsin) · u.hop(guc) tek zıplayış · u.durt(x,z) dokununca jöle gibi sallanır
   u.bakis(x,y,z) / u.bakis(null) dünya noktasına bakar · u.kafaKonum(v) · u.boy · u.grup.rotation.y yön (yüz +z). Biri 3-4 çizim çağrısı. UZAYLI.turler listedir. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, V = (x, y, z) => new THREE.Vector3(x, y, z), N = 9;
  /* ---------- biçim: bütün parçalar tek ağda. uv = (parça no, uca doğru 0..1), kok = parçanın gövdedeki yüksekliği (gövde bükülünce birlikte gider) ---------- */
  function birles(L) {
    const P = [], U = [], K = [], I = [], TG = [], OF = []; for (const { g, no, q, kok, tg, mr } of L) { const p = g.attributes.position, b = P.length / 3; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); P.push(x, y, z); const d = tg ? tg(x, y, z, i) : null; if (d) { const m = mr.isVector3 ? mr : mr.getPoint(q(x, y, z, i)); TG.push(d.x, d.y, d.z); OF.push(x - m.x, y - m.y, z - m.z); } else { TG.push(0, 0, 0); OF.push(0, 0, 0); } U.push(no, q ? q(x, y, z, i) : 0); K.push(kok === undefined ? y : kok); } const n = g.index; for (let i = 0; i < n.count; i++) I.push(b + n.getX(i)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('kok', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('of', new THREE.Float32BufferAttribute(OF, 3)); g.setAttribute('tg', new THREE.Float32BufferAttribute(TG, 3)); g.setIndex(I); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(V(0, .5, 0), 1.3); return g;
  }
  const top = (x, y, z, a, b, c, n = 20) => new THREE.SphereGeometry(1, n, Math.round(n * .7)).scale(a, b === undefined ? a : b, c === undefined ? a : c).translate(x, y, z);
  /* gövde profili: [[r,y]…] yumuşak eğriyle döndürülür */
  const govde = (L, n = 30, oz = 1) => { const c = new THREE.SplineCurve(L.map(a => new THREE.Vector2(a[0], a[1]))), g = new THREE.LatheGeometry(c.getPoints(26).map(p => new THREE.Vector2(max(p.x, .0005), p.y)), n); g.scale(1, 1, oz); return g; };
  /* esnek boru: noktalar + yarıçap(t). uv.y = t */
  function boru(L, r, n = 14, kes = 10) {
    const c = new THREE.CatmullRomCurve3(L.map(a => V(...a))), T = V(0, 0, 0), g = MV.supur(n, kes, t => c.getPoint(t), r, r, t => { c.getTangent(min(max(t, .001), .999), T); const x = V(0, 0, 0).crossVectors(T, abs(T.z) > .9 ? V(0, 1, 0) : V(0, 0, 1)).normalize(); return { x, y: V(0, 0, 0).crossVectors(x, T).normalize() }; });
    const u = g.attributes.uv; const te = [], D = 1 / 24; for (let i = 0; i <= 24; i++) te.push(c.getPoint(min(1, i * D + .01)).sub(c.getPoint(max(0, i * D - .01))).multiplyScalar(1 / (min(1, i * D + .01) - max(0, i * D - .01)))); return { g, q: (x, y, z, i) => u.getY(i), tg: (x, y, z, i) => te[Math.round(u.getY(i) * 24)], son: te[24], mr: c };
  }
  /* köşe bükmesi: uO[0] gövde, uO[i] parça ucu ötelemesi. Boyada ve çizgide aynı */
  const BAS = `uniform vec3 uO[${N}]; attribute float kok; attribute vec3 tg; attribute vec3 of; uniform float uH;
    vec3 uzD(int n){ for(int j=1;j<${N};j++) if(j==n) return uO[j]; return vec3(0.); }
    vec3 uzDon(vec3 v){ int n=int(uv.x+.5); if(n==0||dot(tg,tg)<1e-6) return v; vec3 a=normalize(tg), b=normalize(tg+uzD(n)*1.5*sqrt(uv.y)); float c=dot(a,b); vec3 k=cross(a,b); if(c<-.96) return v; return v+cross(k,v)+cross(k,cross(k,v))/(1.+c); }`, BUK = `
    { int i_=int(uv.x+.5); float k_=clamp(kok/uH,0.,1.3); transformed+=uO[0]*k_*k_; if(i_>0){ transformed+=uzDon(of)-of+uzD(i_)*pow(uv.y,1.5); } }`;
  function esnek(m, u) { const once = m.onBeforeCompile, a = m.customProgramCacheKey; m.onBeforeCompile = function (s, r) { once.call(m, s, r); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BAS).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=uzDon(objectNormal);').replace('#include <morphnormal_vertex>', s.vertexShader.includes('beginnormal_vertex') ? '#include <morphnormal_vertex>' : 'objectNormal=uzDon(objectNormal);\n#include <morphnormal_vertex>').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + BUK); }; m.customProgramCacheKey = () => a.call(m) + '|esnek'; return m; }

  /* ---------- göz: tek küre; bakış uB, kapak uK (0 açık, 1 kapalı), gülen kapanma uG ---------- */
  const gozM = (iris, iris2, kapak) => MV.boya({ isl: 0, yum: .14, u: { uB: { value: new THREE.Vector2() }, uK: { value: 0 }, uG: { value: 0 }, uP: { value: 1 } }, desen: `
    vec2 q=vP.xy; float on=step(0.,vP.z); vec2 e=q-uB*.42; float r=length(e*vec2(1.04,1.)); vec3 mur=R(43.,21.,64.);
    vec3 ak=mix(R(255.,253.,248.),R(206.,204.,238.),smoothstep(.2,1.,q.y)); vec3 ir=mix(R(${iris}),R(${iris2}),smoothstep(.15,-.5,e.y)); ir=mix(ir,mur,ks(.60,r)*.9); ir=mix(R(24.,12.,36.),ir,ks(.36*uP,r)); c=mix(ir,ak,ks(.66,r)); duz=.72;
    float is=max(1.-ks(.20,length((e-vec2(-.20,.25))*vec2(1.,.88))),1.-ks(.085,length(e-vec2(.23,-.22)))); c=mix(c,vec3(1.),is); duz=max(duz,is); c=mix(ak,c,on);
    float tk=smoothstep(.45,.65,uK), tg=smoothstep(.45,.65,uG); float yu=mix(1.35,-.12,uK)+.30*q.x*q.x*uK, yl=mix(-1.4,.10,uG)-.55*q.x*q.x*uG; float kp=max(max(ks(yu,q.y),1.-ks(yl,q.y)),max(tk,tg)); float cz=min(abs(q.y-yu)+step(uK,.02)*9.+tg*9.,abs(q.y-yl)+step(uG,.02)*9.+tk*(1.-tg)*9.);
    c=mix(c,R(${kapak}),kp); duz=mix(duz,0.,kp); c=mix(c,mur,(1.-ks(.075,cz))*on*step(abs(q.x),.86)); duz=mix(duz,1.,(1.-ks(.075,cz))*on);` });
  /* yüzün ağzı gövde boyasında: uA açıklık, uS gülüş, uE merkez(x,y) genişlik */
  const AGIZ = (x, y, w, dis) => `if(vNo.z>.0&&vU.x<.5){ vec2 m=(p.xy-vec2(${x},${y}))/${w}; float a=m.x*m.x; float ust=uS*(.42*a-.18)-(1.-uS)*.05, alt=ust-(.05+uA)*(1.-a)*1.05; float ic=max(max(m.y-ust,alt-m.y),abs(m.x)-1.); vec3 mu=R(43.,21.,64.);
      float dl=length((m-vec2(0.,alt+.02+uA*.10))/vec2(.52,.10+uA*.34))-1.; vec3 im=mix(R(140.,30.,70.),R(255.,122.,142.),1.-ks(0.,dl)); ${dis} c=mix(c,mu,1.-ks(.13,ic)); c=mix(c,im,1.-ks(0.,ic)); duz=max(duz,1.-ks(.13,ic));
      vec2 yk=vec2(abs(m.x)-1.55,m.y-.10); float ya=smoothstep(1.,.2,length(yk/vec2(.42,.30))); c=mix(c,R(255.,110.,150.),ya*.55*(.6+.4*uS)); }`;

  /* ---------- türler ---------- */
  const TUR = {
    pitir: {
      boy: .62, H: .80, renk: '#6fe3b0', kopma: 1, agizY: .2,
      geo: () => { const an = boru([[-.10, .74, 0], [-.17, .90, .01], [-.29, 1.00, .02]], t => .026 - .006 * t), an2 = boru([[.10, .74, 0], [.17, .90, .01], [.29, 1.00, .02]], t => .026 - .006 * t); return [
        { g: govde([[0, .05], [.24, .045], [.40, .16], [.445, .34], [.38, .58], [.22, .75], [0, .80]], 34, .94), no: 0 },
        { ...an, no: 1, kok: .76 }, { g: top(-.31, 1.02, .02, .072), no: 1, q: () => 1, tg: () => an.son, mr: V(-.29, 1, .02), kok: .76 }, { ...an2, no: 2, kok: .76 }, { g: top(.31, 1.02, .02, .072), no: 2, q: () => 1, tg: () => an2.son, mr: V(.29, 1, .02), kok: .76 },
        { g: top(-.47, .30, .06, .085, .13, .085, 14).rotateZ(-.0), no: 3, q: (x, y) => kis((-x - .38) / .2, 0, 1) * .6 + .4, kok: .3 }, { g: top(.47, .30, .06, .085, .13, .085, 14), no: 4, q: (x) => kis((x - .38) / .2, 0, 1) * .6 + .4, kok: .3 },
        { g: top(-.17, .055, .10, .13, .062, .17, 14), no: 5, q: () => 1, kok: 0 }, { g: top(.17, .055, .10, .13, .062, .17, 14), no: 6, q: () => 1, kok: 0 }]; },
      goz: [{ p: [0, .475, .235], r: .225, kok: .475 }], iris: '58.,120.,230.', iris2: '120.,220.,255.', kapak: '78.,206.,158.',
      desen: `float pr=vU.x; if(pr<.5){ c=mix(uR*.80,min(uR*1.12+.03,vec3(1.)),smoothstep(.05,.8,p.y)); float ka=smoothstep(.31,.24,length((p.xy-vec2(0.,.20))*vec2(1.,1.25)))*step(0.,p.z); c=mix(c,R(226.,255.,232.),ka*.85);
          vec2 t=vec2(atan(p.x,p.z)*4.,p.y*9.); float tu=gr(t*vec2(2.6,1.)+gr(t)*1.5); c=mix(c,uR*.72,smoothstep(.62,.85,tu)*.5*(1.-ka)); c=mix(c,vec3(.86,1.,.90),smoothstep(.74,.92,gr(t*1.3+9.))*.4*(1.-ka)); ${AGIZ('0.', '.190', '.165', '')} }
        else if(pr<2.5){ float b=smoothstep(.93,1.,vU.y); c=mix(uR*.78,mix(R(255.,214.,70.),R(255.,250.,190.),.35+.65*uI),b); duz=b*.55*uI; }
        else c=mix(uR*.74,uR*.95,smoothstep(-.4,.7,vNo.y));`
    },
    zuzu: {
      boy: 1.15, H: .88, renk: '#ff7d66', kopma: .55, agizY: .6,
      geo: () => { const s = [boru([[-.09, .82, 0], [-.13, .95, .02], [-.17, 1.06, .02]], t => .036 - .004 * t), boru([[.09, .82, 0], [.13, .95, .02], [.17, 1.06, .02]], t => .036 - .004 * t)], k = [boru([[-.17, .50, 0], [-.32, .42, .03], [-.40, .25, .06]], t => .045 - .012 * t, 18), boru([[.17, .50, 0], [.32, .42, .03], [.40, .25, .06]], t => .045 - .012 * t, 18)]; return [
        { g: govde([[0, .10], [.22, .10], [.335, .20], [.32, .36], [.215, .54], [.20, .72], [.16, .84], [0, .885]], 30), no: 0 },
        { ...s[0], no: 1, kok: .84 }, { ...s[1], no: 2, kok: .84 }, { ...k[0], no: 3, kok: .5 }, { g: top(-.41, .21, .065, .068, .075, .06, 14), no: 3, q: () => 1, tg: () => k[0].son, mr: V(-.40, .25, .06), kok: .5 }, { ...k[1], no: 4, kok: .5 }, { g: top(.41, .21, .065, .068, .075, .06, 14), no: 4, q: () => 1, tg: () => k[1].son, mr: V(.40, .25, .06), kok: .5 },
        { g: top(-.19, .07, .06, .105, .08, .12, 14), no: 5, q: () => 1, kok: 0 }, { g: top(.19, .07, .06, .105, .08, .12, 14), no: 6, q: () => 1, kok: 0 }, { g: top(0, .07, -.15, .10, .08, .12, 14), no: 7, q: () => 1, kok: 0 }, { g: top(0, .93, -.02, .045, .075, .045, 12), no: 8, q: (x, y) => kis((y - .87) / .13, 0, 1), kok: .87 }]; },
      goz: [{ p: [-.175, 1.13, .02], r: .135, kok: .84, uzuv: 1 }, { p: [.175, 1.13, .02], r: .135, kok: .84, uzuv: 2 }], iris: '120.,60.,190.', iris2: '236.,130.,240.', kapak: '255.,150.,120.',
      desen: `float pr=vU.x; if(pr<.5){ c=mix(uR*.82,min(uR*1.10+vec3(.04,.05,.02),vec3(1.)),smoothstep(.1,.85,p.y)); float ka=(1.-ks(1.,length((p.xy-vec2(0.,.27))/vec2(.205,.18))))*step(0.,p.z); c=mix(c,R(255.,236.,196.),ka); if(ka>.5) c=mix(c,R(255.,206.,150.),1.-ks(.10,abs(fract(p.y*13.)-.5)));
          vec2 t=vec2(atan(p.x,p.z)*1.9+3.,p.y*7.); vec2 hu=floor(t), f=fract(t)-.5; float rr=.18+.17*hs(hu); float be=1.-sb(rr,length(f+(vec2(hs(hu+3.),hs(hu+7.))-.5)*.35)); c=mix(c,R(255.,206.,92.),be*(1.-ka)*step(.42,abs(atan(p.x,p.z)))*.95); ${AGIZ('0.', '.665', '.125', 'float di=(1.-ks(.13,abs(abs(m.x)-.20)))*ks(ust-.17,m.y)*step(.12,uA); im=mix(im,vec3(1.,.98,.92),di);')} }
        else if(pr<2.5) c=mix(uR*.86,uR*1.05,vU.y); else if(pr<4.5) c=mix(mix(uR*.90,R(255.,206.,92.),ks(.985,vU.y)),R(255.,206.,92.),(1.-ks(.12,abs(fract(vU.y*4.)-.5)))*step(vU.y,.95)*.8);
        else if(pr<7.5) c=mix(uR*.66,uR*.9,smoothstep(-.4,.7,vNo.y)); else c=mix(R(255.,170.,60.),R(255.,226.,120.),vU.y);`
    },
    isil: {
      boy: .95, H: 1.0, renk: '#7a78ff', kopma: 0, ucar: 1, agizY: .42,
      geo: () => { const L = [{ g: top(0, .52, 0, .30, .27, .28, 28), no: 0 }, { g: (() => { const p = govde([[0, 1.085], [.21, 1.05], [.375, .92], [.455, .76], [.425, .71], [.34, .73], [.20, .77], [0, .79]], 40), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = yum(.88, .74, y), f = Math.atan2(a.getX(i), a.getZ(i)); a.setY(i, y + .032 * k * cos(f * 8)); const s = 1 + .05 * k * cos(f * 8); a.setX(i, a.getX(i) * s); a.setZ(i, a.getZ(i) * s); } const n = p.index.array; for (let i = 0; i < n.length; i += 3) { const t = n[i]; n[i] = n[i + 1]; n[i + 1] = t; } return p; })(), no: 1, q: (x, y, z) => yum(.90, .70, y) }];
        for (let i = 0; i < 6; i++) { const f = i / 6 * 2 * PI + PI / 6, s = sin(f), c = cos(f), u = i % 2 ? .06 : .16; const b = boru([[.17 * s, .36, .16 * c], [.22 * s, .22, .20 * c], [.17 * s, .10, .16 * c], [.23 * s, u - .10, .22 * c]], t => .046 * (1 - .62 * t) + .004, 16, 8); L.push({ ...b, no: 2 + i, kok: .36 }); } return L; },
      goz: [{ p: [-.137, .535, .205], r: .135, kok: .53 }, { p: [.137, .535, .205], r: .135, kok: .53 }], iris: '20.,150.,170.', iris2: '110.,240.,220.', kapak: '206.,190.,255.',
      desen: `float pr=vU.x; if(pr<.5){ c=mix(R(200.,184.,255.),R(236.,228.,255.),smoothstep(.3,.7,p.y)); ${AGIZ('0.', '.385', '.105', '')} }
        else if(pr<1.5){ c=mix(R(226.,120.,240.),uR,smoothstep(.70,.92,p.y)); c=mix(c,min(uR*1.25+.08,vec3(1.)),smoothstep(.90,1.1,p.y)*.7); float se=1.-ks(.014,abs(p.y-.772-.03*cos(atan(p.x,p.z)*8.))); c=mix(c,R(255.,214.,240.),se*step(0.,vNo.y+.6)*.9);
          float ac=atan(p.x,p.z)/6.2832*9.; float y0=(p.y-.91)/.05; float d1=length(vec2((fract(ac)-.5)*2.4*length(p.xz)/.32,y0)); float d2=length(vec2((fract(ac+.5)-.5)*2.6*length(p.xz)/.25,(p.y-1.0)/.033)); float be=max(1.-ks(.62,d1),1.-ks(.62,d2)); float ya=.5+.5*sin(uT*2.2+floor(ac)*2.1); vec3 ig=mix(R(120.,226.,255.),R(230.,255.,255.),ya*uI); c=mix(c,ig,be); duz=max(duz,be*(.35+.65*ya)); c+=vec3(.05,.12,.16)*smoothstep(1.7,.6,d1)*ya*uI; }
        else { c=mix(R(196.,140.,255.),R(110.,226.,255.),vU.y); c=mix(c,R(240.,214.,255.),(1.-ks(.13,abs(fract(vU.y*6.)-.5)))*.6); duz=vU.y*.35; }`
    }
  };
  const G = {}, KM = {}; let kureG;
  const ANIM = { dur: { gul: .75 }, sevin: { hop: 1, gul: 1, ac: .75, kol: 1, isik: 1 }, selam: { gul: .95, ac: .3, selam: 1 }, alkis: { gul: 1, ac: .4, alkis: 1, hop: .3 }, saskin: { gul: .1, ac: .8, goz: 1.18, goz2: .72, geri: 1 }, gul: { gul: 1, ac: .55, kik: 1, yum: 1 }, bak: { gul: .5, egil: 1, goz: 1.08 }, uyku: { gul: .35, uyku: 1 } };

  class Uzayli {
    constructor(tur, o) {
      const t = this.t = TUR[tur] || TUR.pitir; o = o || {}; this.tip = this.tur = tur; this.boy = o.boy || t.boy; const g = this.grup = new THREE.Group(); g.name = 'uzayli_' + tur; const ic = this.ic = new THREE.Group(); g.add(ic); this.olcek = this.boy / (tur === 'zuzu' ? 1.28 : tur === 'isil' ? 1.15 : 1.05); ic.scale.setScalar(this.olcek);
      if (!G[tur]) { G[tur] = birles(t.geo()); MV.yumusakN(G[tur]); const n = G[tur].attributes.normal, d = G[tur].attributes.dn, v = V(0, 0, 0); for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(d, i); if (v.lengthSq() > 1e-9) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } } }
      const u = this.u = { uO: { value: Array.from({ length: N }, () => V(0, 0, 0)) }, uH: { value: t.H } }, w = this.w = { uR: { value: new THREE.Color(o.renk || t.renk) }, uA: { value: .1 }, uS: { value: .7 }, uI: { value: .4 }, uT: { value: 0 } };
      const m = esnek(MV.boya({ isl: .22, yum: .15, desen: t.desen, u: w }), u), a = this.ag = new THREE.Mesh(G[tur], m), kn = esnek(MV.kontur(o.kalin || 2.4 * this.olcek, { geri: .04 }), u), k = new THREE.Mesh(MV.sadeGeo(G[tur]), kn); k.name = 'kontur'; a.add(k); ic.add(a);
      kureG = kureG || new THREE.SphereGeometry(1, 28, 20); this.gz = t.goz.map(z => { const zm = gozM(t.iris, t.iris2, t.kapak), e = new THREE.Mesh(kureG, zm); e.scale.setScalar(z.r); e.position.set(...z.p); MV.konturEkle(e, 2.0 * this.olcek, { geri: .015 }); ic.add(e); return { m: e, u: zm.userData.u, z, p: V(...z.p) }; });
      this.zaman = Math.random() * 9; this.faz = Math.random() * 6; this.ad = 'dur'; this.a = {}; this.h = ANIM.dur; for (const k in { hop: 0, gul: 0, ac: 0, kol: 0, isik: 0, selam: 0, alkis: 0, goz: 0, goz2: 0, geri: 0, kik: 0, yum: 0, egil: 0, uyku: 0 }) this.a[k] = /goz/.test(k) ? 1 : 0; this.a.gul = .7;
      this.y = 0; this.vy = 0; this.ez = { x: 0, v: 0 }; this.bx = { x: 0, v: 0 }; this.bz = { x: 0, v: 0 }; this.S = []; for (let i = 0; i < N; i++) this.S.push({ x: 0, v: 0 }, { x: 0, v: 0 }, { x: 0, v: 0 }); this.kirpT = 1 + 3 * Math.random(); this.kirp = 0; this.bk = V(0, 0, 0); this.bkVar = false; this.bb = [0, 0]; this.sac = [0, 0, 0]; this.o = null; this.hiz = V(0, 0, 0); this.bek = 0;
    }
    anim(ad) { if (ad !== this.ad && ANIM[ad]) { this.ad = ad; this.h = ANIM[ad]; if (ad === 'saskin') { this.ez.v += 5; this.vy = max(this.vy, 1.6 * this.t.kopma); } } return this; }
    duygu(d) { return this.anim(d === 'mutlu' ? 'sevin' : d === 'saskin' ? 'saskin' : 'dur'); }
    hop(g = 1) { if (this.y <= .001 || this.t.ucar) { this.vy = 2.4 * g; this.ez.v -= 3 * g; } return this; }
    durt(x = 0, z = 0) { this.bx.v += x * 3; this.bz.v += z * 3; this.ez.v -= 3; this.kirp = .2; return this; }
    bakis(x, y, z) { if (x === null || x === undefined) this.bkVar = false; else { this.bkVar = true; this.bk.set(x, y, z); } return this; }
    kafaKonum(v) { return this.gz[0].m.getWorldPosition(v); }
    _yay(s, h, f, z, dt) { const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
    guncelle(dt) {
      if (!(dt > 0)) return; dt = min(dt, .05); const t = this.zaman += dt, A = this.a, H = this.h, T = this.t, f = 1 - Math.exp(-9 * dt), g = this.grup.position, O = this.u.uO.value, S = this.S, tur = this.tur; for (const k in A) { const d = H[k] === undefined ? (k === 'goz' || k === 'goz2' ? 1 : 0) : H[k]; A[k] += (d - A[k]) * f; }
      /* dışarıdan taşınınca gövde geride kalır */
      if (!this.o) this.o = g.clone(); const iv = min(1 / dt, 60), hx = kis((g.x - this.o.x) * iv, -9, 9), hy = kis((g.y - this.o.y) * iv, -9, 9), hz = kis((g.z - this.o.z) * iv, -9, 9); this.o.copy(g); const c0 = cos(this.grup.rotation.y), s0 = sin(this.grup.rotation.y), lx = hx * c0 - hz * s0, lz = hx * s0 + hz * c0;
      /* zıplama */
      const kik = A.kik * abs(sin(t * 15)); if (!T.ucar) { if (this.y <= 0 && this.vy <= 0) { this.y = 0; this.bek -= dt; if (A.hop > .25 && this.bek < 0) { this.vy = (1.5 + .7 * Math.random()) * (.5 + .5 * A.hop) * (.6 + .5 * T.kopma); this.bek = .10; this.ez.v += 2.2; } } else { this.vy -= 8.5 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.ez.v += max(-7, this.vy * 2.4); this.vy = 0; } } }
      else { this.vy += (-this.y * 14 - this.vy * 2.4) * dt; this.y += this.vy * dt; }
      const nef = sin(t * (A.uyku > .5 ? 1.5 : 2.3) + this.faz), nab = T.ucar ? Math.pow(max(0, sin(t * (2.2 + 3 * A.hop) + this.faz)), 2) : 0, ez = kis(this._yay(this.ez, .022 * nef - .05 * kik - .05 * A.uyku + kis(this.vy * .035 + hy * .02, -.16, .2) - .06 * A.egil * 0 + .08 * A.geri, 3.1, .24, dt), -.23, .30), s = this.olcek;
      this.ic.scale.set(s * (1 - ez * .55), s * (1 + ez), s * (1 - ez * .55)); this.ic.position.y = this.y + (T.ucar ? .10 * s * sin(t * 1.7 + this.faz) + .08 * s * nab + .14 * s * A.hop * abs(sin(t * 5)) : 0); this.ic.rotation.z = .05 * sin(t * 1.1 + this.faz) * (T.ucar ? 1.6 : 1) + .16 * A.hop * sin(t * 5.2) + .10 * A.uyku; this.ic.rotation.y = A.hop * .25 * sin(t * 3.1);
      const bx = this._yay(this.bx, kis(-lx * .06, -.3, .3) + .05 * sin(t * .9 + this.faz) + .10 * A.selam * sin(t * 6) + .12 * A.hop * sin(t * 5.2 + .7), 1.9, .25, dt), bz = this._yay(this.bz, kis(-lz * .06, -.3, .3) + .16 * A.egil - .12 * A.geri + .05 * kik + .10 * A.uyku, 1.9, .28, dt); O[0].set(bx, -.4 * (bx * bx + bz * bz), bz);
      /* uzuvlar: hedef uç ötelemesi, yayla gecikir */
      const koy = (i, x, y, z, fr = 2.6, zt = .28) => { const a = S[i * 3], b = S[i * 3 + 1], c = S[i * 3 + 2]; O[i].set(this._yay(a, x, fr, zt, dt), this._yay(b, y - this.vy * .03, fr, zt, dt), this._yay(c, z, fr, zt, dt)); }, el = sin(t * 9), al = .5 + .5 * sin(t * 13);
      if (tur === 'pitir') { koy(1, -bx * .9 - .03 * sin(t * 2.1), -.02 + .05 * A.geri - .12 * A.uyku, -bz * .8 + .03 * sin(t * 2.6), 2.3, .16); koy(2, -bx * .9 + .03 * sin(t * 2.4), -.02 + .05 * A.geri - .12 * A.uyku, -bz * .8 + .03 * sin(t * 2.3 + 1), 2.3, .16);
        const kl = A.kol * (.24 + .06 * el); koy(3, -.03 * A.kol - .06 * A.geri + .17 * A.alkis * al, kl + .05 * A.geri + .10 * A.alkis, .22 * A.alkis); koy(4, .03 * A.kol + .06 * A.geri - .17 * A.alkis * al + A.selam * (.05 + .07 * el), kl + .05 * A.geri + .10 * A.alkis + .30 * A.selam, .22 * A.alkis + .05 * A.selam); const h = this.y > .02 ? -.05 : 0; koy(5, 0, h, 0, 6, .5); koy(6, 0, h, 0, 6, .5); }
      else if (tur === 'zuzu') { for (let i = 1; i < 3; i++) { const m = i === 1 ? -1 : 1; koy(i, -bx * .8 + m * .05 * A.geri - m * .04 * A.uyku + .03 * sin(t * 1.9 + i * 2), .07 * A.geri - .20 * A.uyku + .04 * sin(t * 2.3 + i * 1.7) + .05 * A.egil * (i === 1 ? 1 : -.6), -bz * .7 + .04 * sin(t * 1.6 + i), 2.2, .2); const e = i === 1 ? 3 : 4, sl = i === 2 ? A.selam : 0; koy(e, m * (.03 * sin(t * 1.7 + i) - .02 * A.kol + .10 * sl * el + .10 * A.geri - A.alkis * (.17 + .15 * al)), .62 * A.kol + .10 * A.kol * sin(t * 10 + i * PI) + .72 * sl + .18 * A.geri + .20 * A.alkis + .02 * nef, .24 * A.alkis + .06 * sl, 2.4, .26); } for (let i = 5; i < 8; i++) koy(i, 0, this.y > .02 ? -.07 : 0, 0, 5, .4); koy(8, -bx * .6, 0, -bz * .6, 3, .2); }
      else { const nb = -.05 * nab + .03; O[1].set(0, nb - .05 * A.uyku + .04 * A.geri, 0); for (let i = 0; i < 6; i++) { const q = i / 6 * 2 * PI + PI / 6, sg = sin(q), cg = cos(q), ac = .10 * (1 - nab) + .16 * A.hop + .08 * A.geri, sl = i === 1 ? A.selam : 0, ak = (i === 0 || i === 5) ? 0 : 0; koy(2 + i, sg * ac - bx * 1.1 - lx * .03 + .05 * sin(t * 2.4 + i * 1.3) + sl * (.28 + .10 * el) + (i === 1 ? -1 : i === 4 ? 1 : 0) * A.alkis * (.02 + .16 * al), .05 * nab + .05 * sin(t * 2 + i) + .20 * A.hop * abs(sin(t * 5 + i)) + .52 * sl + (i === 1 || i === 4 ? .34 * A.alkis : 0), cg * ac - bz * 1.1 + .04 * cos(t * 2.1 + i * 1.7) + (i === 1 || i === 4 ? .22 * A.alkis : 0), 1.7, .3); } }
      /* yüz */
      const w = this.w; w.uT.value = t; w.uS.value += (A.gul - w.uS.value) * f; w.uA.value += (A.ac + .22 * A.kik * abs(sin(t * 15)) + .16 * A.hop * abs(sin(t * 6)) - w.uA.value) * f; w.uI.value += (kis(.35 + .3 * sin(t * 2.7) + .6 * A.isik - .3 * A.uyku, 0, 1) - w.uI.value) * f;
      if ((this.kirpT -= dt) < 0) { this.kirpT = Math.random() < .2 ? .28 : 1.8 + 3 * Math.random(); this.kirp = .16; } this.kirp = max(0, this.kirp - dt); const kr = max(this.kirp > 0 ? 1 - Math.pow(abs(this.kirp / .08 - 1), 2) : 0, A.uyku) * (1 - yum(.15, .4, A.geri)), krk = yum(.30, .62, kr); if ((this.sac[2] -= dt) < 0) { this.sac[2] = .7 + 1.8 * Math.random(); this.sac[0] = (Math.random() - .5) * .5; this.sac[1] = (Math.random() - .5) * .3; }
      let gx = this.sac[0], gy = this.sac[1]; if (this.bkVar) { const dx = this.bk.x - g.x, dz = this.bk.z - g.z, dy = this.bk.y - g.y - this.boy * .55, fx = dx * c0 - dz * s0, fz = dx * s0 + dz * c0, l = Math.hypot(fx, fz) || 1; gx = kis(fx / l * 1.1, -1, 1) + gx * .15; gy = kis(dy / l, -.8, .8) + gy * .15; } this.bb[0] += (gx - this.bb[0]) * (1 - Math.exp(-16 * dt)); this.bb[1] += (gy - this.bb[1]) * (1 - Math.exp(-16 * dt));
      for (let i = 0; i < this.gz.length; i++) { const z = this.gz[i], k = kis(z.z.kok / T.H, 0, 1.3), m = z.m, p = m.position; p.copy(z.p).addScaledVector(O[0], k * k); if (z.z.uzuv) p.add(O[z.z.uzuv]); m.scale.setScalar(z.z.r * A.goz); m.rotation.y = this.bb[0] * .22; m.rotation.x = -this.bb[1] * .18; z.u.uB.value.set(this.bb[0], this.bb[1]); z.u.uK.value = krk; z.u.uG.value = yum(.35, .65, A.yum); z.u.uP.value = A.goz2; }
    }
    sil() { if (this.grup.parent) this.grup.parent.remove(this.grup); this.ag.material.dispose(); }
  }
  window.UZAYLI = { turler: ['pitir', 'zuzu', 'isil'], animler: Object.keys(ANIM), olustur: (tur, o) => new Uzayli(tur, o) };
})();
