/* Feza (küçük astronot): tarif. Sahibi: feza ajanı. Model: model/feza.js (yüz ve saç onaylı Feza ile birebir aynı; uzay giysisi, bot, eldiven, sırt çantası ve boyun halkası ayrı üretildi: K/gecici/feza).
   Göz, kaş, ağız dokuda değil: YUZ boyasıyla çizilir. Kask (cam, kulaklıklar, anten) ve itiş alevleri burada kurulur. k.kask(true|false) · k.itis(0..1|null) · k.itisKonum(0|1, v). Hareketi iskelet.js oynatır. */
(function () {
  'use strict';
  const kis = MV.kis, yum = MV.yum, max = Math.max, min = Math.min, abs = Math.abs, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const YUZ_BAS = `
  float kap(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 d=b-a; float h=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*h)-mix(r0,r1,h); }
  float dol(float d){ float w=length(vec2(dFdx(d),dFdy(d)))*.75+1e-6; return 1.-smoothstep(-w,w,d); }
  float ustK(float x){ x=clamp(x-.10*(1.-x*x),-1.,1.); return .0350*pow(max(1.-x*x,0.),.60); }
  float altK(float x){ return -.0290*pow(max(1.-x*x,0.),.72); }`;
  const YUZ = `
  if(p.z>.05&&p.y>.585&&p.y<.83){
    vec3 ink=R(48.,22.,40.); float s=p.x<0.?-1.:1.;
    { // göz
      vec2 e=vec2(abs(p.x)-.0735,p.y-.7020); float ki=s>0.?uKirp.x:uKirp.y, mu=uKirp.z, W=.0350, x=e.x/W, xc=clamp(x,-1.,1.);
      float u0=ustK(xc), a0=altK(xc), al=mix(a0,u0*.80,mu)+uGoz.w*.010*(1.-xc*xc), us=mix(u0,mix(a0*.55,a0,.5),ki)-uGoz.z*.012*(1.-xc*xc); us=max(us,al);
      float ex=.06, xb=clamp(x+ex,-1.,1.), uf=ustK(xb), af=altK(xb), alb=mix(af,uf*.80,mu), usb=max(mix(uf,mix(af*.55,af,.5),ki),alb), eg=clamp((usb-us)/(ex*W),-2.2,2.2);
      float ic=max(max(e.y-us,al-e.y),abs(e.x)-W); float acik=clamp((us-al)/.012,0.,1.);
      vec3 ak=mix(R(255.,252.,246.),R(206.,190.,214.),smoothstep(.013,.004,us-e.y)); 
      vec2 g=e-vec2(s*uBak.x*.0095-.0020,uBak.y*.0075-.0015); g.y*=.92; float ir=.0236*uGoz.y, rr=length(g)/ir;
      vec3 iris=mix(R(46.,22.,20.),R(126.,66.,36.),smoothstep(.25,-.95,g.y/ir)*smoothstep(1.,.45,abs(rr-.62)+.2)); iris=mix(iris,R(24.,10.,18.),dol(length(g)-ir*.54)); iris=mix(iris,ink,1.-dol(length(g)-ir*.90));
      ak=mix(ak,iris,dol(length(g)-ir));
      vec2 gw=vec2(g.x*s,g.y); ak=mix(ak,vec3(1.),dol(length(gw-ir*vec2(-.34,.42))-ir*.27)); ak=mix(ak,vec3(1.),dol(length(gw-ir*vec2(.36,-.40))-ir*.13)*.9);
      float kap1=dol(ic); if(abs(e.x)<.05&&abs(e.y)<.05){ c=mix(c,ak,kap1); duz=max(duz,kap1*.92); isl=0.; }
      float du=abs(e.y-us)/sqrt(1.+eg*eg)-(.0030+.0016*smoothstep(-1.,.8,x)); du=max(du,abs(e.x)-W); float yk=ustK(.93), yy=mix(yk,altK(.93),ki); yy=mix(yy,yk*.9,mu);
      du=min(du,kap(e,vec2(W*.90,yy),vec2(W*1.13,yy+.0030*(1.-ki*1.5)),.0040,.0010)); c=mix(c,ink,dol(du)*step(abs(e.y),.05));
      float da=abs(e.y-al)-.0011; da=max(da,abs(e.x-.004)-W*.72); c=mix(c,mix(c,ink,.62),dol(da)*(1.-mu)*step(.2,acik));
      float yk2=u0+.0085; c=mix(c,R(206.,122.,98.),dol(max(abs(e.y-yk2*(1.-ki*.25))-.0008,abs(e.x+.002)-W*.70))*.6*(1.-mu));    // kapak kıvrımı
      // kaş
      vec2 k=vec2(abs(p.x)-.0740,p.y-.7600-(s>0.?uKas.x:uKas.y)*.016); k.y-=-k.x*uKas.z*.5+.0040*(1.-k.x*k.x/.0011); float kx=k.x/.0310; float kd=abs(k.y)-.0052*(1.-.62*smoothstep(-.2,1.,kx))*smoothstep(-1.02,-.80,kx); kd=max(kd,abs(k.x)-.0310); c=mix(c,R(78.,40.,34.),dol(kd));
    }
    { // ağız: uAgiz = yarı genişlik, gülüş, açıklık, yuvarlaklık
      vec2 m=vec2(p.x-uAgx.x,p.y-.6170); float w=uAgiz.x, x=m.x/w, xc=clamp(x,-1.,1.), q=1.-xc*xc, kok=sqrt(max(q,0.));
      float us=uAgiz.y*(1.-.40*smoothstep(0.,.018,uAgiz.z))*(.0110*xc*xc-.0045)+uAgx.y*xc*.004+uAgiz.w*.0100*kok, al=us-uAgiz.z*mix(pow(max(q,0.),.62),kok,uAgiz.w)-uAgiz.w*.0100*kok;
      float ic=max(max(m.y-us,al-m.y),abs(m.x)-w), k1=dol(ic)*step(.0015,uAgiz.z);
      vec3 a=mix(R(126.,30.,48.),R(84.,18.,42.),smoothstep(-.004,-.02,m.y-us)); float dl=length((m-vec2(0.,us-uAgiz.z*1.12))/vec2(w*.78,uAgiz.z*.62+.0001))-1.; a=mix(a,R(240.,112.,112.),1.-smoothstep(-.06,.06,dl));
      float dy=us-m.y; a=mix(a,R(255.,252.,244.),dol(max(dy-min(.0085,uAgiz.z*.30),abs(m.x)-w*.80))*step(.012,uAgiz.z)*(1.-uAgiz.w)); c=mix(c,a,k1); duz=max(duz,k1); isl*=1.-k1;
      float eg=uAgiz.y*(1.-.40*smoothstep(0.,.018,uAgiz.z))*.022*xc/w, d=min(abs(m.y-us),mix(1.,abs(m.y-al)*.8,step(.0015,uAgiz.z)))/sqrt(1.+eg*eg)-.0021*(.55+.45*kok); d=max(d,abs(m.x)-w);
      float ac=(.0110-.0045)*(1.-.40*smoothstep(0.,.018,uAgiz.z)); d=min(d,kap(vec2(abs(m.x),m.y),vec2(w*.97,uAgiz.y*ac),vec2(w*1.10,uAgiz.y*ac+.0032*uAgiz.y),.0016,.0006)); c=mix(c,ink,dol(d));
      if(uAgx.z>.01){ vec2 t=m-vec2(w*.55,us*0.-.0052*uAgx.z); float dt=length(t/vec2(.0100,.0104*uAgx.z+.0005)); float o=dol((dt-1.)*.008), o2=dol((dt-.76)*.008); o*=step(m.y,us+.001); c=mix(c,ink,o); c=mix(c,R(244.,120.,122.),o2*step(m.y,us-.0014)); duz=max(duz,o); } // dikkat kesilince dil ucu
      c=mix(c,R(222.,140.,112.),dol(max(abs(p.y-.5975+x*x*.002)-.0009,abs(p.x)-.010))*.7);    // alt dudak gölgesi
      vec2 n=vec2(abs(p.x),p.y-.6500); c=mix(c,R(206.,112.,92.),dol(max(abs(n.y+.0022*(1.-n.x*n.x/.00022))-.0010,n.x-.0125))*.75); // burun altı
    }
  }`;
  function yuzU() { return { uKirp: { value: V(0, 0, 0) }, uGoz: { value: new THREE.Vector4(0, 1, 0, 0) }, uBak: { value: new THREE.Vector2() }, uKas: { value: V(0, 0, 0) }, uAgiz: { value: new THREE.Vector4(.027, 1, 0, 0) }, uAgx: { value: V(0, 0, 0) } }; }
  const yuzBoya = doku => MV.boya({ map: doku, isl: 0, yum: .10, u: yuzU(), bas: YUZ_BAS, desen: YUZ });
  const bul = (kok, f) => { let r = null; kok.traverse(o => { if (!r && f(o)) r = o; }); return r; };
  const yay = (s, h, f, z, dt) => { const w = 6.2832 * f, n = max(1, Math.ceil(dt * 90)), a = dt / n; for (let i = 0; i < n; i++) { s.v += (w * w * (h - s.x) - 2 * z * w * s.v) * a; s.x += s.v * a; } return s.x; };

  async function hazirla(gltf) {
    const kok = gltf.scene, L = []; kok.traverse(o => { if (o.isMesh) L.push(o); });
    for (const o of L) {
      const yuz = /yuz/.test(o.name), sac = /sac/.test(o.name), eski = o.material, doku = eski.map; doku.anisotropy = 8;
      o.material = yuz ? yuzBoya(doku) : MV.boya({ map: doku, isl: 0, yum: sac ? .07 : .10 }); eski.dispose(); o.frustumCulled = false;
      if (sac && !o.geometry.attributes.ck) { const uv = o.geometry.attributes.uv, c = new Float32Array(uv.count); for (let i = 0; i < uv.count; i++) { const t = 1 - (uv.getY(i) - .807) / .188; c[i] = uv.getX(i) > 1.0015 ? -1 + .45 * yum(.60, .88, t) : -.55 * yum(.7, .95, t); } o.geometry.setAttribute('ck', new THREE.BufferAttribute(c, 1)); } // tutam ucunda ince çizgi
      if (!yuz && !sac && !o.geometry.attributes.ck) { const p = o.geometry.attributes.position, c = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { const x = abs(p.getX(i)), y = p.getY(i), z = p.getZ(i), hh = y - .553 + .10 * (z + .02); if (y > .49 && x < .19 && (hh < -.003 || Math.hypot(x, z + .02) < .137) || z < -.125 && y < .372) { c[i] = -1; continue; } c[i] = -.70 * yum(.085, .115, x) * yum(.20, .165, x) * yum(.345, .375, y) * yum(.48, .45, y) - .6 * yum(.03, .012, x) * yum(.31, .29, y); } o.geometry.setAttribute('ck', new THREE.BufferAttribute(c, 1)); } // koltuk altında ve bacak arasında ince çizgi: kıvrımdan taşmasın
      const k = MV.konturEkle(o, sac ? 1.8 : yuz ? 2.2 : 1.8, { geri: sac ? .085 : yuz ? .50 : .20 }); k.frustumCulled = false; o.renderOrder = 0; await MV.nefes();
    }
    return { kok };
  }

  /* kopya başına: kendi yüzü, saç kemiği */
  function veri(k) {
    let D = k._feza; if (D && D.yuz.parent) return D;
    const yuz = bul(k.grup, o => o.isMesh && /yuz/.test(o.name) && o.name !== 'kontur'), sac = bul(k.grup, o => o.isBone && o.name === 'sac1'); if (!yuz) return null;
    if (!yuz.userData.fezaYuz) { yuz.material = yuzBoya(yuz.material.map); yuz.userData.fezaYuz = true; }
    if (yuz.morphTargetInfluences) for (const c of yuz.children) if (c.name === 'kontur') { c.morphTargetInfluences = yuz.morphTargetInfluences; c.morphTargetDictionary = yuz.morphTargetDictionary; }
    return D = k._feza = { yuz, U: yuz.material.userData.u, sac, q0: sac && sac.quaternion.clone(), gx: 0, gy: 0, mut: 0, sev: 0, e: { kasE: 0, ust: 0, alt: 0, odak: 0, dil: 0 }, a: { x: 0, v: 0 }, b: { x: 0, v: 0 }, p: V(), hiz: V(), ilk: true, son: 0 };
  }

  /* gülüş, çene, kaş, kırpma ve bakış iskeletten gelir (h); burada yalnız Feza'nın ince ifadeleri: kapaklar, kaş eğimi, dikkat kesilince dil ucu */
  const DUY = { normal: {}, mutlu: {}, odak: { kasE: .24, ust: .20, alt: .34, odak: .8, dil: .9 }, saskin: {}, uzgun: { kasE: -.34 } }, D0 = {};
  function yuz(k, h, t) {
    const D = veri(k); if (!D) return; const U = D.U, dt = kis(t - D.son, 0, .05); D.son = t; const E = DUY[k.duyguAd] || D0, e5 = 1 - Math.exp(-8 * dt); for (const a in D.e) D.e[a] += ((E[a] || 0) - D.e[a]) * e5; const e = D.e, od = e.odak;
    const gul = kis(h.gul || 0, -1, 1), cene = kis(h.cene || 0, 0, 1), sas = kis(h.sas || 0, 0, 1), kas = kis(h.kas || 0, -1, 1), gk = 1 - Math.exp(-22 * dt);
    D.gx += (kis(h.gzx || 0, -1.1, 1.1) - D.gx) * gk; D.gy += (kis(h.gzy || 0, -1.1, 1.1) - D.gy) * gk;
    /* çok sevinince gözler ara ara mutluluktan yay gibi kapanır */
    D.sev = gul > .75 && cene > .3 ? D.sev + dt : 0; const m = D.sev > .6 && (t * .55) % 1 > .62 ? 1 : 0; D.mut += (m - D.mut) * (1 - Math.exp(-18 * dt));
    const kp = D.mut > .4 ? 0 : kis(h.kirp || 0, 0, 1), aa = cene * .030, ag = gul >= 0 ? 1.02 + .45 * gul : 1.02 + 1.75 * gul;
    U.uKirp.value.set(kp, kp, D.mut); U.uGoz.value.set(0, 1 + .10 * sas + .03 * max(0, gul), e.ust + .35 * max(0, -kas), e.alt); U.uBak.value.set(D.gx, D.gy);
    U.uKas.value.set(kas * .9 + .5 * sas + .1, kas * .9 + .5 * sas + .1, e.kasE + .24 * max(0, -kas));
    U.uAgiz.value.set(max(.008, .0265 + .0045 * gul + .20 * aa - .009 * sas), ag, aa < .0015 ? 0 : aa, sas * .75); U.uAgx.value.set(od * .005, 0, cene < .12 ? e.dil : 0);
    const d = D.yuz.morphTargetDictionary, i = D.yuz.morphTargetInfluences; if (i) { i[d.saskin] = kis(cene, 0, 1.1); i[d.gulus] = kis((ag - .9) * .9 + aa * 12, 0, 1); i[d.yanak] = kis((h.yanak || 0) + .25 * max(0, gul), 0, 1); i[d.odak] = od; i[d.kirp] = max(kp, D.mut * .6); }
  }

  /* saç: başın hızına gecikerek uyar */
  const v1 = V(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler();
  function ek(k, h, dt, t) {
    const D = veri(k); if (!D || !D.sac || !(dt > 0)) return; const b = D.sac; v1.setFromMatrixPosition(b.matrixWorld);
    if (D.ilk || v1.distanceToSquared(D.p) > 1) { D.p.copy(v1); D.ilk = false; } const x = v1.x - D.p.x, y = v1.y - D.p.y, z = v1.z - D.p.z; D.p.copy(v1); const o = min(1, dt * 18); D.hiz.x += (x / dt - D.hiz.x) * o; D.hiz.y += (y / dt - D.hiz.y) * o; D.hiz.z += (z / dt - D.hiz.z) * o;
    v1.copy(D.hiz); b.parent.getWorldQuaternion(q1); v1.applyQuaternion(q1.invert());                              // başın kendi yönünde
    kaskAlev(k, h, dt, t, D);
    const on = kis(-v1.y * .16 - v1.z * .045, -.42, .42), ya = kis(v1.x * .09, -.38, .38); yay(D.a, on, 3.4, .28, dt); yay(D.b, ya, 3.0, .30, dt);
    const kk = k.kaskH ? .45 : 1; e1.set(kis(D.a.x, -.5, .5) * .8 * kk, 0, kis(D.b.x, -.45, .45) * kk);   // kaskın içinde saç az oynar b.quaternion.copy(D.q0).multiply(q1.setFromEuler(e1));
  }

  /* ---------- kask ve itiş alevi (geometri ortak, malzeme kopya başına) ---------- */
  const KM = { x: 0, y: .790, z: -.028, r: .290, ust: .258, alt: .264 }, LULE = [V(.048, .300, -.158), V(-.048, .300, -.158)]; let ORT = null;
  const CAM_V = `varying vec3 vN,vG,vP; void main(){ vP=position; vN=normalMatrix*normal; vec4 m=modelViewMatrix*vec4(position,1.); vG=m.xyz; gl_Position=projectionMatrix*m; }`;
  const CAM_F = `varying vec3 vN,vG,vP; uniform float uAc; uniform vec3 uInk;
  void main(){ float s=(atan(vP.y-.790,vP.z+.028)+1.5708)/6.2832; s=fract(s); if(s<uAc) discard;
    vec3 n=normalize(vN), g=normalize(-vG); float k=clamp(dot(n,g),0.,1.), rr=sqrt(1.-k*k), w=fwidth(rr)+1e-5;
    vec3 c=mix(vec3(.55,.84,1.),vec3(.80,.93,1.),smoothstep(.95,.6,rr)); float a=.035+.42*smoothstep(.70,1.,rr)*smoothstep(.70,1.,rr);
    float t=atan(n.y,n.x), d=max(abs(rr-.800)-.030*(1.-pow(abs(t-2.36)/.27,2.)),abs(t-2.36)-.27); float p=1.-smoothstep(-w,w,d); c=mix(c,vec3(1.),p); a=max(a,p*.92);
    float e=smoothstep(1.-max(.026,1.5*w)-w,1.-max(.026,1.5*w)+w*.5,rr); c=mix(c,uInk,e); a=max(a,e);
    if(uAc>.001){ float q=1.-smoothstep(.008,.014,s-uAc); c=mix(c,uInk,q); a=max(a,q); }
    gl_FragColor=vec4(c,a*smoothstep(.568,.600,vP.y));
    #include <colorspace_fragment>
  }`;
  function ortak() {
    if (ORT) return ORT; const L2 = (x, y) => new THREE.Vector2(x, y), cam = [], AL = -.226, G = { };
    for (let i = 0; i <= 26; i++) { const a = Math.asin(AL / KM.alt) * (1 - i / 26) + Math.PI / 2 * i / 26; cam.push(L2(max(1e-4, KM.r * Math.cos(a)), (a < 0 ? KM.alt : KM.ust) * Math.sin(a))); }
    G.cam = new THREE.LatheGeometry(cam, 40).translate(KM.x, KM.y, KM.z);
    const pr = []; for (const [x, y] of [[1e-4, .030], [.020, .029], [.034, .022], [.042, .010], [.044, -.004], [.040, -.018], [.030, -.022]]) pr.push(L2(x, y)); G.kul = new THREE.LatheGeometry(pr.reverse(), 24);
    G.cub = new THREE.CylinderGeometry(.0050, .0070, .085, 8, 1).translate(0, .0425, 0); G.top = new THREE.SphereGeometry(.0185, 16, 12).translate(0, .097, 0);
    const al = []; for (let i = 0; i <= 14; i++) { const t = i / 14; al.push(L2(max(1e-4, .92 * Math.pow(Math.sin(Math.PI * Math.pow(1 - t * .93, 1.55)), .85) + (t > .9 ? .25 * (t - .9) * 10 * .6 : 0)), -1 + t)); } G.alev = new THREE.LatheGeometry(al, 16);
    G.mKul = MV.boya({ isl: .25, yum: .08, desen: `float r=length(p.xz); c=mix(R(47.,143.,232.),R(255.,138.,30.),ks(-.0315,-r)); c=mix(c,R(43.,21.,64.),1.-ks(.0016,abs(r-.0315))); c=mix(c,R(255.,210.,58.),ks(-.013,-r)*step(0.,p.y)); c=mix(c,R(43.,21.,64.),(1.-ks(.0014,abs(r-.013)))*step(0.,p.y));` });
    G.mCub = MV.boya({ renk: '#e9e2f5', isl: 0, yum: .08 }); G.mTop = MV.boya({ renk: '#ffd23a', isl: .5, yum: .08 });
    G.mAlev = MV.boya({ isl: 0, ortam: false, desen: `duz=1.; float k=max(dot(normalize(vN),normalize(-vG)),0.)+.25*p.y; c=mix(R(255.,106.,26.),R(255.,190.,46.),ks(.28,k)); c=mix(c,R(255.,250.,214.),ks(.60,k)*step(-.62,p.y));` });
    return ORT = G;
  }
  const yerles = (k, o, ad) => { const b = k.kemik[ad], d = k.kalip.din[ad]; o.quaternion.copy(d.q).invert(); o.position.copy(d.p).negate().applyQuaternion(o.quaternion); b.add(o); };   // o'nun içi model ölçüsünde
  function kur(k) {
    const G = ortak(), kg = new THREE.Group(), cam = new THREE.Mesh(G.cam, new THREE.ShaderMaterial({ vertexShader: CAM_V, fragmentShader: CAM_F, transparent: true, depthWrite: false, uniforms: { uAc: { value: 1 - k.kaskH }, uInk: { value: MV.MUREKKEP } } }));
    cam.renderOrder = 6; kg.add(cam); const ek = new THREE.Group(); kg.add(ek); let ant = null;
    for (const q of [1, -1]) { const u = new THREE.Mesh(G.kul, G.mKul); u.position.set(q * .286, KM.y - .012, KM.z); u.rotation.z = -q * Math.PI / 2; MV.konturEkle(u, 2.0, { geri: .1 }); ek.add(u); }
    ant = new THREE.Group(); ant.position.set(-.297, KM.y + .020, KM.z); ant.rotation.z = .30; for (const [g, m] of [[G.cub, G.mCub], [G.top, G.mTop]]) { const o = new THREE.Mesh(g, m); MV.konturEkle(o, 1.8, { geri: .1 }); ant.add(o); } ek.add(ant);
    yerles(k, kg, 'boyun'); const ag = new THREE.Group(), al = LULE.map(p => { const o = new THREE.Mesh(G.alev, G.mAlev); o.position.copy(p); o.visible = false; ag.add(o); return o; }); yerles(k, ag, 'gogus');
    k._kask = { kg, cam, ek, ant, al, ag, a: k.kaskH, s: { x: 0, v: 0 }, g: 0 };
  }
  function kaskAlev(k, h, dt, t, D) {
    const K = k._kask; if (!K) return; K.a += kis(k.kaskH - K.a, -dt / .55, dt / .55); const a = yum(0, 1, K.a); K.cam.visible = a > .001; K.cam.material.uniforms.uAc.value = 1 - a; const e = yum(.35, .8, a); K.ek.visible = e > .02; K.ek.scale.setScalar(1); for (const o of K.ek.children) o.scale.setScalar(e);
    yay(K.s, kis(-D.hiz.x * .10 + D.hiz.z * .02, -.5, .5), 4.2, .16, dt); K.ant.rotation.z = .30 + kis(K.s.x, -.7, .7); K.ant.rotation.x = kis(D.a.x * .8, -.5, .5);
    const g = k.itisE === null ? kis(h.itis || 0, 0, 1.2) : k.itisE; K.g += (g - K.g) * (1 - Math.exp(-16 * dt)); for (let i = 0; i < 2; i++) { const o = K.al[i]; if (!(o.visible = K.g > .03)) continue; const f = 1 + .13 * Math.sin(t * 47 + i * 2.1) + .09 * Math.sin(t * 71 + i), r = .031 * (.55 + .45 * K.g) * (1.06 - .06 * f); o.scale.set(r, .175 * K.g * f, r); o.rotation.set(.05 * Math.sin(t * 23 + i * 3), 0, .06 * Math.sin(t * 19 + i)); }
  }
  function itisKonum(k, i, v) { const K = k._kask; if (!K) return k.govdeKonum(v); v.copy(LULE[i ? 1 : 0]); v.y -= .02; K.ag.updateWorldMatrix(true, false); return v.applyMatrix4(K.ag.matrixWorld); }

  KAR.tanim('feza', {
    boy: 1.60, modelBoy: 1.0, model: 'feza', no: 5, hazirla, kur, itisKonum, carpKafa: { c: V(0, .785, -.028), r: V(.285, .255, .285) }, carpGovde: { c: V(0, .40, .002), r: V(.142, .13, .130) },
    kemik: { kok: 'kok', govde: 'govde', gogus: 'gogus', boyun: 'boyun', kafa: 'kafa', kolL: 'kol_L', kolAltL: 'kol_alt_L', elL: 'el_L', bacakL: 'bacak_L', bacakAltL: 'bacak_alt_L', ayakL: 'ayak_L', kolR: 'kol_R', kolAltR: 'kol_alt_R', elR: 'el_R', bacakR: 'bacak_R', bacakAltR: 'bacak_alt_R', ayakR: 'ayak_R' },
    parmak: { L: ['isaret_L', 'isaret2_L', 'parmak_L', 'parmak2_L', 'bas_L'], R: ['isaret_R', 'isaret2_R', 'parmak_R', 'parmak2_R', 'bas_R'] },
    yuz, ek, huy: { adim: 1, ziplama: 0, sallan: 0, kol: 1 }
  });
})();
