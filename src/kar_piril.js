/* Pırıl: mor bebek ejderha. Kapitone mavi-altın uzay yeleği, altın kenarlı başlık ve alnında pilot gözlüğü; kanatları serbest. Model: ../model/piril.js (giysi: gecici/dostlar_giysi.py).
   Yalnız TARİF: gövde/kol/bacak hareketini iskelet.js yapar; burada yüz, kapaklar, kulak, kuyruk, kanat ve kumaş boyası var. Sahibi: dostlar. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, exp = Math.exp, kis = MV.kis, kar = MV.kar, yum = MV.yum, V = (x, y, z) => new THREE.Vector3(x, y, z), YON = ['L', 'R'];
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), e0 = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = V(), v1 = V();
  function yay(s, h, f, z, dt) { // tam çözümlü yay: her dt'de kararlı
    const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x;
  }
  /* ---------- Pırıl ile Bilbo'nun ortak işleri ---------- */
  const DOST = window.DOST = {
    yay,
    /* giysi boyası. uv.x/10 = bölge. Ortak GLSL: kvr(p) kumaş kıvrımı, yildizS yıldız uzaklığı */
    BAS: `
      float yildizS(vec2 p){ p.x=abs(p.x); vec2 a=vec2(.809,-.588),b=vec2(-.809,-.588); p-=2.*max(dot(p,a),0.)*a; p-=2.*max(dot(p,b),0.)*b; p.x=abs(p.x); p.y-=1.; vec2 n=vec2(.588*.52,.809*.52)-vec2(0.,1.); float h=clamp(dot(p,n)/dot(n,n),0.,1.); return length(p-n*h)*sign(p.y*n.x-p.x*n.y); }
      float el2(vec2 p,vec2 m,vec2 r){ return length((p-m)/r)-1.; }`,
    giysiMat(desen, u) { return MV.boya({ isl: 0, yum: .13, bas: DOST.BAS, u: u || {}, desen: `float bo=floor(vU.x*.1+.001); vec3 mur=R(43.,21.,64.); ${desen}` }); },
    /* itiş alevi: iki katlı damla. agiz: [x,y,z] listesi, kemik: bağlandığı kemik */
    alev(kemik, agiz, boy, en) {
      const pr = (e, b) => { const P = []; for (let i = 0; i <= 12; i++) { const t = i / 12; P.push(new THREE.Vector2(e * Math.pow(sin(PI * Math.pow(t * .97 + .03, .55)), .8) + .0004, -b * t)); } return new THREE.LatheGeometry(P, 14); };
      DOST._ag = DOST._ag || {}; const an = boy + '_' + en, G = DOST._ag[an] || (DOST._ag[an] = [pr(en, boy), pr(en * .62, boy * .62)]), M = DOST._am || (DOST._am = [new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 n,g; varying float y; void main(){ y=uv.y; vec4 m=modelViewMatrix*vec4(position,1.); g=-m.xyz; n=normalMatrix*normal; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec3 n,g; varying float y; void main(){ float f=abs(dot(normalize(n),normalize(g))); vec3 c=mix(vec3(1.,.80,.22),vec3(1.,.25,.05),smoothstep(.25,.95,y)); gl_FragColor=vec4(c,smoothstep(.0,.55,f)*smoothstep(1.,.55,y)*.95);\n#include <colorspace_fragment>\n}' }), new THREE.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: .95, depthWrite: false })]);
      return agiz.map(a => { const g = new THREE.Group(); g.name = 'alev'; g.position.fromArray(a); G.forEach((q, i) => { const m = new THREE.Mesh(q, M[i]); m.renderOrder = 3 + i; g.add(m); }); g.visible = false; kemik.add(g); return g; });
    },
    /* mürekkep çizgisi. geri itme ayaklara doğru azalır: çizgi çimin altında kalıp kesilmesin */
    konturAg(n, kalin, geri, geo) {
      const kn = MV.konturEkle(n, kalin, { geri }), m = kn.material, once = m.onBeforeCompile; kn.geometry = MV.sadeGeo(geo); kn.frustumCulled = false;
      m.onBeforeCompile = function (q, r) { once.call(m, q, r); q.vertexShader = q.vertexShader.replace('mvPosition.z-ge*boy', 'mvPosition.z-ge*boy*mix(.05,1.,smoothstep(.10,.50,position.y))'); }; m.customProgramCacheKey = () => 'kontur2dost'; return kn;
    },
    kemikler(k) { // karakterin kendi kopyasındaki kemikler, dinlenme yerleri ve deri ağı
      const D = { B: {}, P0: {}, S: {}, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, ax: 0, ay: 0, az: 0, ilk: 1, faz: 6 * Math.random(), sal: 0 };
      k.grup.traverse(n => { if (n.isSkinnedMesh && n.morphTargetInfluences && !D.deri && n.name !== 'kontur') D.deri = n; if (n.name && !n.isMesh && !D.B[n.name]) { D.B[n.name] = n; D.P0[n.name] = n.position.clone(); } }); return D;
    },
    /* karaktere özel hareket: k.anim('suz') bu karakterde '<tip>_suz' oynar */
    ozel(k, tip, L) { L = Object.assign({}, L); if (L.suz) L.suzul = L.suz; if (L.itis) L.uc = L.itis; for (const a in L) if (!HAREKET.liste[tip + '_' + a]) HAREKET.ekle(tip + '_' + a, L[a]); const eski = k.anim; k.anim = function (ad, v) { return eski.call(this, L[ad] ? tip + '_' + ad : ad, v); }; },
    s(D, ad, h, f, z, dt) { const s = D.S[ad] || (D.S[ad] = { x: h, v: 0 }); yay(s, h, f, z, dt); return s; },
    koy(D, ad, a, b, c) { const n = D.B[ad]; if (n) n.quaternion.setFromEuler(e0.set(a, b, c)); },
    /* kendi yönünde ivme (gecikmeli sallantılar bununla yaşar) */
    ivme(D, k, dt) {
      const g = k.grup.position, y = k.grup.rotation.y, gy = g.y + (k.kalca ? k.kalca.y * k.olcek : 0); if (D.ilk) { D.ox = g.x; D.oy = gy; D.oz = g.z; D.yy = y; D.dy = 0; D.ilk = 0; } let vx = (g.x - D.ox) / dt, vy = (gy - D.oy) / dt, vz = (g.z - D.oz) / dt; if (abs(vx) + abs(vy) + abs(vz) > 60) vx = vy = vz = 0; D.ox = g.x; D.oy = gy; D.oz = g.z;
      const a = 1 - exp(-14 * dt), px = D.vx, py = D.vy, pz = D.vz; D.vx += (vx - px) * a; D.vy += (vy - py) * a; D.vz += (vz - pz) * a; const ix = kis((D.vx - px) / dt, -40, 40), iy = kis((D.vy - py) / dt, -40, 40), iz = kis((D.vz - pz) / dt, -40, 40), c = cos(y), s = sin(y); D.ax += (ix * c - iz * s - D.ax) * a; D.az += (ix * s + iz * c - D.az) * a; D.ay += (iy - D.ay) * a;
      let dy = y - D.yy; D.yy = y; dy = Math.atan2(sin(dy), cos(dy)) / dt; D.dy += (kis(dy, -14, 14) - D.dy) * a; D.hiz = k.hiz || 0;
    },
  };

  /* ---------- Pırıl ---------- */
  const KU = V(.90, .06, -.42).normalize(), KV_ = V(0, 1, -.16), KV = KV_.addScaledVector(KU, -KV_.dot(KU)).normalize(), KN = V(0, 0, 0).crossVectors(KU, KV).normalize(); if (KN.z < 0) KN.negate();
  const GOZ = V(.40, .03, .90).normalize(), GE = V(0, 0, 0).crossVectors(V(0, 1, 0), GOZ).normalize(), GR = .096;
  /* güneşli yanda leylak kenar ışığı; göz kapanınca göz çukurundaki mürekkep halkası deriye karışır */
  const DERI = `vec3 q=vec3(abs(p.x),p.yz)-vec3(.112,.637,.128); float hal=1.-smoothstep(1.15,1.42,length(q)/.096); float isk=dot(c,vec3(.33)), koyu=1.-smoothstep(.02,.16,isk);
    c=mix(c,R(172.,124.,248.),hal*uKap); koyu*=1.-hal*uKap; duz=max(duz,hal*uKap*.92); vec3 nn=normalize(vN), gg=normalize(-vG); float ke=smoothstep(.52,.80,1.-abs(dot(nn,gg)))*smoothstep(.05,.55,dot(nn,vec3(-.55,.80,.15)));
    c+=(vec3(.20,.16,.24)+c*.35)*ke*(1.-koyu)*.75;`;
  /* yelek 1, omuz 2, altın kenar 3, başlık 4, mercek 5 */
  const GIYSI = `
    if(bo<1.5){ float ac=atan(vP.x,vP.z), v=vU.y, d=fract(v*4.); c=mix(R(38.,92.,206.),R(74.,146.,248.),smoothstep(.02,.55,sin(d*3.1416))); c=mix(c,R(22.,52.,140.),(1.-ks(.045,abs(d-.5)<.5?min(d,1.-d):1.))*step(.1,v)*step(v,.9)*.85);
      c=mix(c,R(140.,196.,255.),smoothstep(.62,.8,gr(vec2(ac*6.,v*14.)))*.28); c=mix(c,R(20.,46.,126.),smoothstep(.9,1.4,abs(ac))*smoothstep(2.3,1.7,abs(ac))*.35);
      if(vNo.z>.0&&vP.z>.0){ float zx=abs(vP.x); float zp=1.-ks(.0105,zx); c=mix(c,mur,1.-ks(.0165,zx)); c=mix(c,mix(R(255.,196.,44.),R(255.,232.,120.),step(.5,fract(vP.y*75.))),zp); 
        vec2 q=(vP.xy-vec2(.098,.292))/.046; float s=length(q)-1.; c=mix(c,mur,1.-ks(.13,s)); vec3 r=R(28.,20.,84.); /* rozet: halkalı gezegen */
        vec2 w=mat2(.92,.39,-.39,.92)*q; float ge=length(q)-.46, ha=abs(length(w*vec2(1.,3.1))-.80)-.13; float on=step(w.y,0.); r=mix(r,R(255.,214.,70.),(1.-ks(0.,ha))*(1.-on)); r=mix(r,mix(R(255.,120.,150.),R(255.,176.,120.),smoothstep(-.3,.4,q.y)),1.-ks(0.,ge)); r=mix(r,R(255.,236.,140.),(1.-ks(0.,ha))*on); c=mix(c,r,1.-ks(0.,s)); duz=max(duz,.6*(1.-ks(.13,s))); } }
    else if(bo<2.5){ c=mix(R(60.,128.,238.),R(120.,184.,255.),smoothstep(.45,.75,gr(vP.xy*40.))*.5); }
    else if(bo<3.5){ c=mix(R(240.,158.,24.),R(255.,216.,84.),smoothstep(-.3,.7,vNo.y)); isl=.55; }
    else if(bo<4.5){ c=mix(R(44.,104.,220.),R(84.,158.,250.),smoothstep(.1,.9,vU.y)); float s=1.-ks(.030,abs(vP.x)); c=mix(c,R(250.,250.,255.),s); c=mix(c,R(28.,62.,156.),(1.-ks(.0045,abs(abs(vP.x)-.036)))*.8); isl=.25; }
    else { vec2 q=vec2(vU.x-55.,vU.y); c=mix(R(28.,58.,150.),R(112.,226.,255.),smoothstep(-.9,.7,q.y)); float a=q.x*.7+q.y; c=mix(c,vec3(1.),((ks(.18,a)-ks(.50,a))+(ks(.64,a)-ks(.76,a)))*.85); duz=.85; }`;
  /* kapalı göz çizgisi: uçları incelen kalın yay. gul: ⌒ (gülen göz), değilse ‿ (kırpma) */
  function yayGeo(gul, yan) {
    const G = V(GOZ.x * yan, GOZ.y, GOZ.z), U = V(0, 0, 0).crossVectors(V(0, 1, 0), G).normalize(), Y_ = V(0, 0, 0).crossVectors(G, U), P = [], N = [], I = [], n = 20, R0 = GR * 1.10, nk = (a, b, r) => V(0, 0, 0).addScaledVector(U, sin(a) * cos(b)).addScaledVector(Y_, sin(b)).addScaledVector(G, cos(a) * cos(b)).multiplyScalar(r);
    for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, a = t * .80, b = gul ? .20 - .46 * t * t : -.44 + .34 * t * t, k = .098 * Math.pow(Math.max(0, 1 - Math.pow(abs(t), 3.2)), .55) + .004; for (const s of [-1, 0, 1]) { const v = nk(a, b + s * k * .72, R0 + (s ? 0 : .004)); P.push(v.x, v.y, v.z); N.push(G.x, G.y, G.z); } if (i) for (let j = 0; j < 2; j++) { const q = i * 3 + j, o = q - 3; I.push(o, q, q + 1, o, q + 1, o + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  let yayG;
  async function hazirla(gl) {
    const kok = gl.scene, ag = [], B = {}; kok.traverse(n => { if (n.isMesh) ag.push(n); else if (n.name) B[n.name] = n; });
    for (const n of ag) {
      if (n.name === 'giysi') { n.material.dispose(); n.frustumCulled = false; n.material = DOST.giysiMat(GIYSI); DOST.konturAg(n, 2.4, .12, MV.yumusakN(n.geometry)); await MV.nefes(); continue; }
      const goz = /goz/.test(n.name), eski = n.material, m = eski.map; m.anisotropy = 8; n.frustumCulled = false; eski.dispose();
      if (goz) { n.material = MV.boya({ map: m, isl: 0, yum: .3, desen: 'duz=.78;' }); MV.konturEkle(n, 1.5, { geri: .3 }).frustumCulled = false; continue; }
      n.material = MV.boya({ map: m, isl: 0, yum: .13, u: { uKap: { value: 0 } }, desen: DERI });
      n.userData.kendiU = () => ({ uKap: { value: 0 } }); // giriş ekranındaki ve maçtaki Pırıl ayrı ayrı göz kırpar
      const G = n.geometry, w = G.attributes._k; if (w) { const a = new Float32Array(w.count); for (let i = 0; i < a.length; i++) a[i] = w.getX(i) - 1; MV.yumusakN(G); G.setAttribute('ck', new THREE.BufferAttribute(a, 1)); G.deleteAttribute('_k'); }
      const ck = G.attributes.ck, I0 = G.index.array, IK = []; for (let i = 0; i < I0.length; i += 3) if (!ck || ck.getX(I0[i]) > -.99) IK.push(I0[i], I0[i + 1], I0[i + 2]);
      const G2 = new THREE.BufferGeometry(); for (const a in G.attributes) G2.setAttribute(a, G.attributes[a]); G2.morphAttributes = G.morphAttributes; G2.morphTargetsRelative = G.morphTargetsRelative; G2.setIndex(IK); DOST.konturAg(n, 2.5, .22, G2); await MV.nefes();
    }
    yayG = yayG || [[yayGeo(1, 1), yayGeo(1, -1)], [yayGeo(0, 1), yayGeo(0, -1)]]; const yayM = new THREE.MeshBasicMaterial({ color: MV.MUREKKEP, side: THREE.DoubleSide });
    YON.forEach((y, i) => { const m = new THREE.Mesh(yayG[0][i], yayM); m.name = 'gozyay_' + y; m.frustumCulled = false; m.visible = false; m.position.copy(B['goz_' + y].position); B.kafa.add(m); B['kanat1_' + y].scale.setScalar(1.16); });
    return { kok };
  }
  function eks(b, m, a1, w1, a2, w2) { v1.set(a1.x, a1.y * m, a1.z * m); b.quaternion.setFromAxisAngle(v1, w1 * m); v1.set(a2.x, a2.y * m, a2.z * m); q1.setFromAxisAngle(v1, w2 * m); b.quaternion.multiply(q1); }
  const veri = k => { let D = k._dost; if (!D || !D.deri) { D = k._dost = DOST.kemikler(k); YON.forEach(y => D['yay' + y] = k.grup.getObjectByName('gozyay_' + y)); } return D; };

  function yuz(k, h, t) {
    const D = veri(k), B = D.B, P0 = D.P0; if (!D.deri) return; const dt = kis(t - (D.yt || 0), .001, .05); D.yt = t; const s = (a, v, f, z) => DOST.s(D, a, v, f, z, dt).x;
    /* göz ya açık ya kapalıdır: bıkkın yarım göz yok; çok mutluyken altta gülen göz (⌒) */
    const kirp = h.kirp > .45, guler = h.gul > .92 && h.sas < .3 && h.yanak > .55, us = kis(s('ust', kirp ? 1 : -.10, 15, .9), -.14, 1), al = kis(s('alt', guler ? 1 : .14 * kis(h.gul, 0, 1), 11, .9), 0, 1);
    const kA = -58 + 86 * al, kU = Math.max(52 - 82 * us, kA - 5), a1 = (52 - (al > .8 ? kar(kU, kA - 4, yum(.8, .9, al)) : kU)) * PI / 180, a2 = (kA + 58) * PI / 180;
    const gx = kis(s('gx', h.gzx * .34, 9, .9), -.42, .42), gy = kis(s('gy', -h.gzy * .28, 9, .9), -.34, .34), kp = yum(.62, .90, Math.max(us, al)), mut = al > us ? 0 : 1; k.u.uKap.value = kp;
    for (let i = 0; i < 2; i++) { const y = YON[i], m = i ? -1 : 1; v0.set(GE.x, m * GE.y, m * GE.z); B['kapak_' + y].quaternion.setFromAxisAngle(v0, a1 + gy * .25 * (1 - us)); B['kapaka_' + y].quaternion.setFromAxisAngle(v0, -a2); DOST.koy(D, 'goz_' + y, gy, gx, 0); const c = D['yay' + y]; if (c) { c.visible = kp > .35; if (c.visible) { c.geometry = yayG[mut][i]; c.scale.setScalar(kar(.985, 1, kp)); } } }
    const ks = s('kas', h.kas, 6, .6), ky = kis(ks, -1, 1.2) * .018 - .012 * kis(us, 0, 1), kz = s('kasz', ks < -.2 ? ks * .45 : h.gul < -.3 ? .3 : 0, 6, .7); for (let i = 0; i < 2; i++) { const b = B['kas_' + YON[i]]; b.position.y = P0['kas_' + YON[i]].y + ky; DOST.koy(D, 'kas_' + YON[i], 0, 0, (i ? -1 : 1) * kz * .8); }
    const cn = kis(s('cene', Math.max(h.cene * .46, .13 * kis(h.gul * 2.2, 0, 1)), 7, .6), 0, .48), da = yum(0, .16, cn); DOST.koy(D, 'cene', cn - 14 * PI / 180, 0, 0); if (B.dil) { DOST.koy(D, 'dil', -.05 * da, 0, 0); B.dil.position.z = P0.dil.z + .014 * da - .05 * (1 - da); B.dil.scale.setScalar(.35 + .65 * da); }
    const M = D.deri.morphTargetDictionary, O = D.deri.morphTargetInfluences; O[M.kirp] = kis(us * .6 + al * .7, 0, 1); O[M.gulus] = kis(s('gul', h.gul, 5, .8), 0, 1.1); O[M.saskin] = kis(s('sas', h.sas, 6, .7), 0, 1); O[M.yanak] = kis(s('yan', h.yanak, 5, .7), 0, 1.1);
  }
  function ek(k, h, dt, t) {
    const D = veri(k), B = D.B; if (!D.deri || !(dt > 0)) return; dt = Math.min(dt, .05); DOST.ivme(D, k, dt); const hz = kis(D.hiz / 5, 0, 1.2);
    /* kuyruk: dalga gövdeden uca gecikir; dönüşte savrulur */
    D.faz += dt * (2.2 + 7 * hz + 6 * (h.kuyruk || 0)); const ky = DOST.s(D, 'kyy', (.22 + .16 * hz + .30 * (h.kuyruk || 0)) * sin(D.faz) - kis(D.dy * .07, -.6, .6), 3, .45, dt), kx = DOST.s(D, 'kyx', .08 + .22 * hz + .06 * sin(t * 1.3) + kis(-D.ay * .012 - D.vy * .05, -.5, .5) + kis(D.az * .012, -.3, .3), 2.4, .45, dt);
    for (let i = 1; i <= 5; i++) DOST.koy(D, 'kuyruk' + i, (kx.x - kx.v * .02 * i) * .27, (ky.x - ky.v * .030 * i) * (.7 + .12 * i) * .8, 0);
    /* kanat: dururken toplu, koşarken arada bir çırpıp açılır, havada tam açık */
    D.cT = (D.cT === undefined ? 1.5 : D.cT) - dt; if (D.cT < -.9) D.cT = 2 + 2.4 * Math.random(); const cir = D.cT < 0 && hz > .5 ? sin(PI * kis(-D.cT / .9, 0, 1)) : 0, en = Math.max(kis(h.kanat || 0, 0, 1), kis(k.itisE || 0, 0, 1), cir, kis(D.vy * .3, 0, 1)); D.kf = (D.kf || 0) + dt * (4 + 17 * en); const ds = sin(D.kf);
    const kt = DOST.s(D, 'kat', kar(.80 - .30 * hz, .06, en) + .03 * sin(t * 2.1), 3.6, .6, dt), su = DOST.s(D, 'sup', .40 * hz * (1 - en), 3.4, .6, dt).x, C = DOST.s(D, 'cir', ds * (.05 + .62 * en) + .10 * hz + kis(-D.ay * .012, -.3, .3), 9, .7, dt), c = C.x, cv = C.v * .010, kk = kis(kt.x, -.12, 1.08), b = kis(-cv, -.35, .35);
    for (let i = 0; i < 2; i++) { const y = YON[i], m = i ? -1 : 1; eks(B['kanat1_' + y], m, Y, Math.min(c, .20 + .15 * (1 - en)) + .55 * kk + .55 * su, KN, .30 * kk - .25 * su); eks(B['kanat2_' + y], m, KN, -.62 * kk - .25 * su, KV, kis(-cv * 1.6 + .18 * c, -.6, .6)); eks(B['parmak1_' + y], m, KN, -1.18 * kk, KV, b + .05 * kk); eks(B['parmak2_' + y], m, KN, -.50 * kk, KV, b * 1.1 - .10 * kk); eks(B['parmak3_' + y], m, KN, .08 * kk, KV, b); }
    /* kulaklar: hızda geriye yatar, sıçrayınca savrulur */
    const kl = DOST.s(D, 'kul', .45 * hz - .25 * (h.kulak || 0) + kis(-D.ay * .014 + D.az * .010, -.6, .6), 3.6, .38, dt).x, kz = DOST.s(D, 'kulz', kis(D.vy * .05, -.3, .3) + kis(D.dy * .02, -.2, .2) + .08 * hz * sin(D.faz * 1.7), 3.2, .4, dt).x; DOST.koy(D, 'kulak_L', 0, .9 * kl, -.30 * kl + kz); DOST.koy(D, 'kulak_R', 0, -.9 * kl, .30 * kl + kz);
  }
  function kur(k) { DOST.ozel(k, 'piril', HK); }
  /* boşlukta kanat çırpışı. guc: çırpış, T: öne yatış. suz'de arada bir öne takla atar (v.takla===false kapatır) */
  const uc = (h, p, v, T, g) => { const a = p * 2 * PI, e = kis(v.egim || 0, -1, 1), d = kis(v.don || 0, -1, 1), s = sin(a); h.uzay = 1; h.pit = T - .45 * e; h.rol = .42 * d; h.yaw = -.12 * d; h.ky = .035 * sin(a - .8) * g; h.bpit = -.72 * T + .10 * e; h.brol = -.15 * d; h.kanat = g; h.kuyruk = .35; h.kulak = .3;
    h.lx = h.rx = .74 + .10 * s; h.ly = h.ry = -.30 - .16 * s; h.lz = h.rz = .20 - .25 * T; h.alx = .10; h.arx = -.10; h.aly = -.90 + .05 * s; h.ary = -.90 - .05 * s; h.alz = -.10 - .10 * s; h.arz = -.10 + .10 * s; h.alp = h.arp = .55; h.gul = .75; h.cene = .18; h.yanak = .3; };
  const cevir = (h, u) => { const e = yum(0, 1, u), b = sin(PI * u); h.pit += 2 * PI * e; h.ky += .10 * b; h.lx = h.rx = kar(h.lx, .35, b); h.lz = h.rz = kar(h.lz, .75, b); h.aly = h.ary = kar(-.9, -.55, b); h.alz = h.arz = kar(h.alz, .5, b); h.bpit = kar(h.bpit, .35, b); h.kanat = kar(h.kanat, .15, b); h.gul = kar(h.gul, 1, b); h.yanak = kar(h.yanak, .9, b); h.cene = kar(h.cene, .7, b); };
  const HK = {
    suz: { ad: 'suz', sure: 5.2, dongu: true, uzay: true, gec: .3, hile: false, f(h, p, t, v) { uc(h, p * 5, v, .12, .55); if (v.takla !== false && p > .62 && p < .80) cevir(h, (p - .62) / .18); } },
    yuz: { ad: 'yuz', sure: .9, dongu: true, uzay: true, gec: .22, hile: false, f(h, p, t, v) { uc(h, p, v, .72, .85); } },
    itis: { ad: 'itis', sure: .7, dongu: true, uzay: true, gec: .15, hile: false, f(h, p, t, v) { uc(h, p, v, .95, 1); h.lx = h.rx = .55; h.lz = h.rz = -.45; h.ly = h.ry = -.65; h.itis = v.guc ?? 1; } },
    takla: { ad: 'takla', sure: .7, dongu: false, uzay: true, gec: .1, hile: false, f(h, p, t, v) { uc(h, t * 1.5, v, .1, .7); cevir(h, yum(0, 1, p) * .5 + p * .5); } }
  };
  KAR.tanim('piril', {
    boy: 1.35, model: 'piril', hazirla,
    kemik: { kok: 'kok', govde: 'govde', gogus: 'gogus', boyun: 'boyun', kafa: 'kafa', kolL: 'kol_L', kolAltL: 'kol_alt_L', elL: 'el_L', kolR: 'kol_R', kolAltR: 'kol_alt_R', elR: 'el_R', bacakL: 'bacak_L', bacakAltL: 'bacak_alt_L', ayakL: 'ayak_L', bacakR: 'bacak_R', bacakAltR: 'bacak_alt_R', ayakR: 'ayak_R' },
    carpGovde: { c: V(0, .27, -.01), r: V(.262, .20, .235) }, itisKonum: (k, i, v) => k.kemik['parmak2_' + (i ? 'R' : 'L')] ? k.kemik['parmak2_' + (i ? 'R' : 'L')].getWorldPosition(v) : k.govdeKonum(v), yuz, ek, kur, huy: { adim: .80, ziplama: .06, sallan: .10, kol: .9 }
  });
})();
