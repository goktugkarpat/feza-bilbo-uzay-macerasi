/* Bilbo: çikolata renkli köpek astronot. Tombul beyaz-turuncu giysi, kulaklarının sığdığı yuvarlak saydam kask, sırtında minik itiş. Model: ../model/bilbo.js (giysi: gecici/dostlar_giysi.py).
   Yalnız TARİF: gövde/kol/bacak hareketini iskelet.js yapar; burada yüz, kulak zinciri, kuyruk ve boya var. Ortak işler kar_piril.js'teki DOST'ta. Sahibi: dostlar. */
(function () {
  'use strict';
  function gozBoya() { // göz, kapaklar ve kapak çizgisi tek boyada: uB bakış, uK (üst kapak, alt kapak)
    return MV.boya({ isl: 0, yum: .13, u: { uB: { value: new THREE.Vector2(0, 0) }, uK: { value: new THREE.Vector2(-.1, 0) } }, desen: `
      vec2 q=vU*2.-1., e=(q-uB)*vec2(.81,1.); float x2=q.x*q.x, r=length(e-vec2(0.,-.03));
      vec3 ak=mix(R(255.,252.,246.),R(214.,208.,236.),ks(.52,q.y+.18*x2)*.75);
      vec3 ir=mix(R(122.,62.,24.),R(236.,158.,62.),smoothstep(.10,-.52,e.y)); ir=mix(ir,R(255.,206.,110.),(1.-ks(.20,length((e-vec2(.02,-.40))*vec2(.62,1.))))*.75);
      ir=mix(ir,R(43.,21.,64.),ks(.555,r)); ir=mix(R(26.,12.,34.),ir,ks(.385,r));
      c=mix(ir,ak,ks(.625,r)); duz=.80;
      float is=max(1.-ks(.185,length((e-vec2(-.17,.24))*vec2(1.,.9))),1.-ks(.080,length(e-vec2(.22,-.20)))); c=mix(c,vec3(1.),is); duz=max(duz,is);
      vec2 gz=vec2(clamp(uK.x,0.,1.)*(1.-step(.5,uK.y)),uK.y); /* üstten kırpma, alttan gülen kapanma: yarım göz bıkkın durmaz */
      float ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*x2, yl=mix(-1.45,.26,gz.y)-kb*x2, su=step(.5,gz.y), ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q.y),1.-ks(yl,q.y)),step(.97,tam)), cz=mix(mix(9.,abs(q.y-yu)/sqrt(1.+4.*ka*ka*x2),step(.02,gz.x)),abs(q.y-yl)/sqrt(1.+4.*kb*kb*x2),step(.02,gz.y)*step(gz.x,.3));
      cz=1.-ks(mix(1.,smoothstep(1.,.35,abs(q.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004,cz); c=mix(c,R(178.,106.,56.),kp); duz=mix(duz,mix(.5,.92,tam),kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz);
      c=mix(c,R(43.,21.,64.),(1.-ks(.20,dot(normalize(vN),normalize(-vG))))*(1.-tam));` });
  }
  /* ağız içinde ve dudakta mürekkep kabuğu incelir: kırıntı çıkmaz (biçim uretim/bilbo/sekil.py agizY ile aynı) */
  function agizTemiz(g) {
    MV.yumusakN(g); const p = g.attributes.position, d = g.attributes.dn, FF = new Float32Array(p.count).fill(1); for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i); if (z < 0 || x > .17 || y < .52 || y > .72) continue; if (x < .05 && Math.abs(y - .588) < .0125 && z > .085 && z < .245) continue; const u = Math.abs(y - AY(x, z)), r = q => { q = Math.min(1, Math.max(0, q)); return q * q * (3 - 2 * q); }, f = 1 - .98 * (1 - r((u - .016) / .038)) * (1 - r((x - .125) / .035)) * r(z / .05); if (f < 1) { FF[i] = f; d.setXYZ(i, d.getX(i) * f, d.getY(i) * f, d.getZ(i) * f); } }
    const I = g.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (Math.max(FF[I[i]], FF[I[i + 1]], FF[I[i + 2]]) > .45) J.push(I[i], I[i + 1], I[i + 2]);
    const k = new THREE.BufferGeometry(); for (const a in g.attributes) k.setAttribute(a, g.attributes[a]); k.morphAttributes = g.morphAttributes; k.morphTargetsRelative = g.morphTargetsRelative; k.setIndex(J); k.boundingSphere = g.boundingSphere; return k; // çizginin kendi üçgenleri
  }
  const AGIZ = `duz=1.-smoothstep(.02,.07,distance(c,R(106.,26.,60.))); if(vP.z>.08&&vP.y>.62){ vec3 k=vec3(abs(vP.x),vP.yz)-vec3(.0885,.772,.138); k=vec3(k.x*.978-k.z*.208,k.y,k.x*.208+k.z*.978); float l=length(k/vec3(.0735,.091,.066)), ht=(1.-smoothstep(1.10,1.34,l))*uKap; c=mix(c,R(178.,106.,56.),ht); duz=max(duz,ht*.92); }`; // ağız içi düz ve temiz kalır
  const AY = (x, z) => { const s = Math.min(1, Math.max(0, (x - .05) / .05)); return .612 - .013 * Math.exp(-(((x - .047) / .026) ** 2)) + 4.6 * Math.max(x - .045, 0) ** 2 + .30 * Math.max(x - .075, 0) + .013 * (q => q * q * (3 - 2 * q))(Math.min(1, Math.max(0, (x - .092) / .036))) + .25 * Math.max(.17 - z, 0) * s * s * (3 - 2 * s); };
  const PI = Math.PI, sin = Math.sin, abs = Math.abs, exp = Math.exp, max = Math.max, kis = MV.kis, kar = MV.kar, yum = MV.yum, YON = ['L', 'R'], q0 = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
  /* giysi 1, eldiven ve bot 2, bilezikler 3, sırt çantası 4, kask halkası 5, itiş ağzı 6, göğüs paneli 7 */
  const GIYSI = `
    if(bo<1.5){ float k=gr(vec2(atan(vP.x,vP.z)*3.+vP.y*8.,vP.y*16.)), k2=gr(vP.xy*22.+vP.z*17.); c=mix(R(255.,252.,246.),R(214.,212.,240.),smoothstep(.55,.78,k)*.55); c=mix(c,R(196.,194.,232.),smoothstep(.66,.84,k2)*.35);
      if(abs(vP.x)<.24&&vP.y<.46){ float s=abs(abs(vP.x)-.125); float on=smoothstep(.0,.25,vNo.z)*step(.25,vP.y); c=mix(c,R(255.,138.,30.),(1.-ks(.017,s))*on); c=mix(c,R(206.,90.,20.),(ks(.017,s)-ks(.022,s))*on*.8); } }
    else if(bo<2.5){ c=mix(R(246.,112.,14.),R(255.,166.,52.),smoothstep(-.5,.8,vNo.y)); c=mix(c,R(255.,196.,104.),smoothstep(.62,.82,gr(vP.xy*30.+vP.z*19.))*.4); if(vP.y<.14&&abs(vP.x)<.24){ float s=1.-ks(.026,vP.y); c=mix(c,R(70.,62.,120.),s); c=mix(c,R(200.,84.,10.),(ks(.026,vP.y)-ks(.031,vP.y))); } }
    else if(bo<3.5){ c=mix(R(34.,104.,214.),R(104.,184.,255.),smoothstep(-.4,.8,vNo.y)); }
    else if(bo<4.5){ c=mix(R(236.,236.,250.),R(255.,144.,34.),ks(.5,vU.y)); }
    else if(bo<5.5){ c=mix(mix(R(236.,146.,20.),R(255.,214.,84.),smoothstep(-.5,.8,vNo.y)),R(240.,246.,255.),vU.y); isl=.55; }
    else if(bo<6.5){ c=mix(R(74.,70.,120.),R(140.,140.,190.),smoothstep(-.4,.6,vNo.x)); isl=.4; }
    else { c=R(226.,230.,248.); if(vNo.z>.3){ vec2 q=(vP.xy-vec2(0.,.360))/.05; float d=max(abs(q.x)-1.18,abs(q.y)-.72); c=mix(R(40.,96.,206.),c,ks(0.,d)); duz=.7; /* pati */
      q.y+=.06; float pa=min(min(el2(q,vec2(0.,-.24),vec2(.36,.27)),min(el2(q,vec2(-.40,.10),vec2(.135,.18)),el2(q,vec2(.40,.10),vec2(.135,.18)))),min(el2(q,vec2(-.15,.34),vec2(.135,.19)),el2(q,vec2(.15,.34),vec2(.135,.19)))); c=mix(R(255.,190.,50.),c,ks(0.,pa)); } }`;
  /* saydam kask: ince mürekkep kenar, buz mavisi ışıma, sol üstte fırça parıltısı; yüzün önü tertemiz */
  const KC = [0, .800, .015], KR = [.408, .388, .400]; let kaskM, kaskG;
  function kaskYap(kafa) {
    kaskG = kaskG || new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, 2.36).scale(...KR);
    kaskM = kaskM || new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,g; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); g=-m.xyz; n=normalMatrix*normal; gl_Position=projectionMatrix*m; }',
      fragmentShader: `varying vec3 n,g; void main(){ vec3 N=normalize(n), G=normalize(g); vec3 X=normalize(cross(vec3(0.,1.,0.),G)), Y=cross(G,X); vec2 q=vec2(dot(N,X),dot(N,Y)); float r=sqrt(max(0.,1.-pow(max(dot(N,G),0.),2.))), w=fwidth(r)*.9+1e-4;
        vec4 c=vec4(.62,.88,1.,.07+.42*smoothstep(.72,1.,r)); float a=atan(q.y,q.x);
        float s=smoothstep(.045,.020,abs(r-.83))*smoothstep(1.62,1.80,a)*smoothstep(2.86,2.62,a); s=max(s,smoothstep(.060,.040,length((q-vec2(-.835,.12))*vec2(1.,.72)))); s=max(s,.55*smoothstep(.022,.008,abs(r-.88))*smoothstep(-1.15,-.95,a)*smoothstep(-.15,-.40,a));
        c=mix(c,vec4(1.,1.,1.,.92),s); float d=dFdx(r); c=mix(c,vec4(.024,.0075,.051,1.),smoothstep(.972-w,.972+w,r)*.92); gl_FragColor=c;
        #include <colorspace_fragment>
      }` });
    const m = new THREE.Mesh(kaskG, kaskM); m.name = 'kask'; m.renderOrder = 6; m.position.set(KC[0], KC[1] - .565, KC[2]); kafa.add(m);
  }
  const kendi = k => k._dostU || (k._dostU = { uB: { value: new THREE.Vector2(0, 0) }, uK: { value: new THREE.Vector2(-.1, 0) }, uKap: { value: 0 } }); // giriş ekranındaki ve maçtaki Bilbo ayrı ayrı bakar
  async function hazirla(gl) {
    const kok = gl.scene, ag = [], goz = gozBoya(); // kask kemiğe bağlı ayrı ağ
    kok.traverse(n => { if (n.isMesh) ag.push(n); });
    kaskYap(kok.getObjectByName('kafa'));
    for (const n of ag) {
      if (n.name === 'giysi') { n.material.dispose(); n.frustumCulled = false; n.material = DOST.giysiMat(GIYSI); DOST.konturAg(n, 2.5, .12, MV.yumusakN(n.geometry)); await MV.nefes(); continue; }
      const m = n.material.map; n.material.dispose(); n.frustumCulled = false; if (/goz/.test(n.name)) { n.material = goz; n.userData.kendiU = k => { const u = kendi(k); return { uB: u.uB, uK: u.uK }; }; continue; }
      m.anisotropy = 8; n.material = MV.boya({ map: m, isl: 0, yum: .13, u: { uKap: { value: 0 } }, desen: AGIZ }); n.userData.kendiU = k => ({ uKap: kendi(k).uKap }); DOST.konturAg(n, 2.5, .30, agizTemiz(n.geometry)); await MV.nefes();
    }
    return { kok };
  }
  const veri = k => k._dost && k._dost.deri ? k._dost : (k._dost = DOST.kemikler(k));

  function yuz(k, h, t) {
    const D = veri(k), B = D.B, P0 = D.P0; if (!D.deri) return; const { uB: { value: uB }, uK: { value: uK }, uKap } = kendi(k), dt = kis(t - (D.yt || 0), .001, .05); D.yt = t; const s = (a, v, f, z) => DOST.s(D, a, v, f, z, dt).x;
    const kirp = h.kirp > .45, guler = h.gul > .92 && h.sas < .3 && h.yanak > .55, us = kis(s('ust', kirp ? 1.02 : -.1, 13, .9), 0, 1), al = s('alt', guler ? .95 : .12 * kis(h.gul, 0, 1), 9, .9), f = 1 - exp(-20 * dt);
    uB.x += (kis(h.gzx * .28, -.34, .34) - uB.x) * f; uB.y += (kis(h.gzy * .24, -.30, .32) - uB.y) * f; uK.set(us * (1 - yum(.2, .5, al)), al > .5 ? yum(0, .85, al) : kis(al, 0, .3)); uKap.value = yum(.64, .78, max(uK.x, uK.y));
    const ks = kis(s('kas', h.kas, 6, .6), -.8, 1.25), kq = s('kasz', ks < -.2 ? ks * .5 : h.gul < -.3 ? .35 : 0, 6, .7), ky = ks * .015 - .010 * us - .004; for (let i = 0; i < 2; i++) { const a = 'kas_' + YON[i]; DOST.koy(D, a, 0, 0, (i ? -1 : 1) * kq * .5); B[a].position.y = P0[a].y + ky; B[a].position.z = P0[a].z - ks * .005; }
    /* ağız ve dil: koşarken dili sarkar */
    const cn = kis(s('cene', max(h.cene * .62, .16 * kis(h.gul * 2.2, 0, 1)), 6, .6), 0, .7), di = kis(s('dil', h.gul > .3 && cn > .1 ? .9 : .2, 5, .6), 0, 1.15) * yum(.04, .2, cn); DOST.koy(D, 'cene', cn - .055, 0, 0); B.dil1.position.z = P0.dil1.z - .022 + .052 * di; DOST.koy(D, 'dil1', -.35 * cn + .12 * di, 0, 0); DOST.koy(D, 'dil2', .75 * di + .10 * sin(t * 11) * di, 0, .10 * sin(t * 5) * di);
    const M = D.deri.morphTargetDictionary, O = D.deri.morphTargetInfluences; O[M.kirp] = kis(uK.x * .5 + uK.y * .8, 0, 1); O[M.gulus] = kis(s('gul', h.gul, 5, .8), 0, 1.1); O[M.saskin] = kis(s('sas', h.sas, 6, .7), 0, 1); O[M.yanak] = kis(s('yan', h.yanak, 5, .7), 0, 1.1);
  }
  /* eldiven kubbeye binmez: kol lastik gibi azıcık uzar */
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), eq = new THREE.Quaternion(), EC = new THREE.Vector3(...KC);
  function elAc(k) {
    const kf = k.P.kafa; if (!kf || k.kaskH === 0) return; for (const y of YON) {
      const u = k.uz && k.uz[y], a = k.P['kol' + y], b = k.P['kolAlt' + y]; if (!u || !u.e || !a || !b) continue;
      e1.copy(u.kd).multiplyScalar(.05).applyQuaternion(u.e.D).add(u.e.P).sub(kf.P).applyQuaternion(eq.copy(kf.D).invert()).add(kf.p0).sub(EC); const l = e1.length(); if (l < .05) continue; const m = kis(.488 - l, 0, .13); if (m <= 0) continue;
      e2.copy(e1).multiplyScalar(m / l).applyQuaternion(kf.D); u.e.P.add(e2); b.P.add(e2); b.b.position.add(e1.copy(e2).applyQuaternion(eq.copy(a.D).multiply(a.q0).invert()));
    }
  }
  function ek(k, h, dt, t) {
    const D = veri(k), B = D.B; if (!D.deri || !(dt > 0)) return; elAc(k); dt = Math.min(dt, .05); DOST.ivme(D, k, dt); const hz = kis(D.hiz / 5, 0, 1.2);
    /* kuyruk: neşeyle sallanır, dipten uca gecikir */
    const en = kis(.35 + .3 * hz + .8 * (h.kuyruk || 0) + .2 * kis(h.gul, -1, 1), .08, 1.3); D.sg = (D.sg || .4) + (en - (D.sg || .4)) * (1 - exp(-6 * dt)); D.sal += dt * (6 + 11 * D.sg); const kx = DOST.s(D, 'kyx', kis(-D.vy * .06 - D.ay * .010, -.4, .4) - .74 + .25 * hz, 2.4, .45, dt).x;
    for (let i = 1; i <= 3; i++) { DOST.koy(D, 'kuyruk' + i, kx * (i === 1 ? 1 : .5), 0, 0); B['kuyruk' + i].quaternion.premultiply(q0.setFromAxisAngle(Z, D.sg * (.42 + .10 * i) * sin(D.sal - i * .75) * (i === 1 ? 1 : .8))); }
    /* itiş alevi ve kask */
    const g0 = kis(k.itisE ?? (h.itis || 0), 0, 1), ga = DOST.s(D, 'alv', g0, 5, .7, dt).x, ks = DOST.s(D, 'kask', k.kaskH === 0 ? 0 : 1, 3.2, .62, dt).x; for (const a of D.alev) { a.visible = ga > .03; const u = .88 + .12 * sin(t * 47 + (a === D.alev[0] ? 0 : 2)) + .08 * sin(t * 83); a.scale.set(.6 + .5 * ga, max(.05, ga * 1.15 * u), .6 + .5 * ga); a.rotation.x = .22; } D.kask.visible = ks > .05; D.kask.scale.setScalar(max(.01, ks));
    /* kulak zinciri: düşerken ve dönerken savrulur, koşarken adımla hoplar */
    const sv = kis(kis(-D.vy * .10 - D.ay * .008, -.10, .5) + Math.min(.3, abs(D.dy) * .05) + .16 * (h.kulak || 0) + .06 * hz - .16 + .05 * sin(t * 1.4), -.24, .16), /* kubbeye değmez */ kl = DOST.s(D, 'kuL', sv, 2.5, .30, dt), kr = DOST.s(D, 'kuR', sv, 2.5, .30, dt), ux = DOST.s(D, 'kux', kis(.35 * hz + D.az * .018, -.5, .7), 2.3, .30, dt), kx1 = kis(ux.x, -.7, .7), xv = kis(ux.v * .03, -.3, .3);
    for (let i = 0; i < 2; i++) { const n = YON[i], m = i ? -1 : 1, s = i ? kr : kl, a = kis(s.x, -.30, .20), v = kis(s.v * .035, -.45, .45); DOST.koy(D, 'kulak_' + n, kx1 * .5, 0, m * a * .72); DOST.koy(D, 'kulak2_' + n, (kx1 - xv) * .5, 0, m * kis(a * .30 - v, -.24, .10)); DOST.koy(D, 'kulak3_' + n, (kx1 - xv * 2) * .4, 0, m * kis(a * .16 - v * 1.4, -.30, .10)); }
  }
  /* oyuncuya ek yetenekler: sırt alevi (k.itis), saydam kask (k.kask) */
  function kur(k) {
    const D = veri(k), al = DOST.alev(D.B.gogus, [[.088, .252 - .35, -.225], [-.088, .252 - .35, -.225]], .34, .056), ks = k.grup.getObjectByName('kask'); D.alev = al; D.kask = ks;
    DOST.ozel(k, 'bilbo', HK);
  }
  /* boşlukta köpek yüzüşü: ön patiler sırayla kürek çeker, arka ayaklar çırpınır, burun yukarıda, kuyruk pervane */
  const kopek = (h, p, g, v, T) => {
    const a = p * 2 * PI, e = kis(v.egim || 0, -1, 1), d = kis(v.don || 0, -1, 1); h.uzay = 1; h.pit = T - .45 * e + .05 * sin(a * 2); h.rol = .30 * d + .07 * sin(a); h.yaw = -.12 * d; h.ky = .02 * sin(a * 2 + .6); h.gyaw = .16 * sin(a); h.bpit = -.62 * T - .06 * sin(a * 2); h.brol = -.08 * sin(a);
    for (let i = 0; i < 2; i++) { const y = i ? 'r' : 'l', q = a + i * PI, s = sin(q), c = Math.cos(q); h[y + 'x'] = .30 - .08 * s; h[y + 'y'] = -.34 + .42 * g * c; h[y + 'z'] = .62 + .34 * g * s; const b = a * 2 + i * PI; h['a' + y + 'x'] = 0; h['a' + y + 'z'] = -.12 + .42 * g * sin(b); h['a' + y + 'y'] = -.88 + .16 * g * Math.cos(b); h['a' + y + 'p'] = .55 + .4 * sin(b - .9); }
    h.kuyruk = .55 * g; h.gul = .75; h.cene = .32 + .12 * sin(a * 2); h.yanak = .35; h.kulak = .3;
  };
  const HK = { yuz: { ad: 'yuz', sure: .95, dongu: true, uzay: true, gec: .22, hile: false, f(h, p, t, v) { kopek(h, p, 1, v, 1.02); } }, suz: { ad: 'suz', sure: 2.6, dongu: true, uzay: true, gec: .3, f(h, p, t, v) { kopek(h, p, .62, v, .42); h.ky += .02 * sin(p * 2 * PI); } } };
  KAR.tanim('bilbo', {
    boy: 1.55, model: 'bilbo', hazirla,
    kemik: { kok: 'kok', govde: 'govde', gogus: 'gogus', boyun: 'boyun', kafa: 'kafa', kolL: 'kol_L', kolAltL: 'kol_L_alt', elL: 'el_L', kolR: 'kol_R', kolAltR: 'kol_R_alt', elR: 'el_R', bacakL: 'bacak_L', bacakAltL: 'bacak_L_alt', ayakL: 'ayak_L', bacakR: 'bacak_R', bacakAltR: 'bacak_R_alt', ayakR: 'ayak_R' },
    yuksek: 1.034, carpKafa: { c: new THREE.Vector3(0, .80, .015), r: new THREE.Vector3(.45, .43, .45) },
    itisKonum: (k, i, v) => k._dost && k._dost.alev ? k._dost.alev[i ? 1 : 0].getWorldPosition(v) : k.govdeKonum(v), yuz, ek, kur, huy: { adim: .85, ziplama: .05, sallan: .14, kol: 1 }
  });
})();
