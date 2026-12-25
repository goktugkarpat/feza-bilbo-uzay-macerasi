/* Dünya "Uzay Kementi" – boyalı cisimler: uzay çöpleri, uydu arkadaş, dev eski uydu, istasyon. Sahibi: dunya. window.DUNYA_CISIM */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = new THREE.Matrix4(), E = new THREE.Euler(), Qt = new THREE.Quaternion(), RK = new THREE.Color(), N3 = new THREE.Matrix3(), v = V(0, 0, 0);
  /* parçaları tek ağda birleştirir; her parça nokta rengi taşır (renk + a: desen türü) */
  function kurucu() {
    const P = [], N = [], C = [], T = [], I = [];
    const o = {
      ekle(g, renk, k = {}, tur = 0) {
        const p = g.attributes.position, n = g.attributes.normal, b = P.length / 3, s = k.o == null ? 1 : k.o;
        M4.compose(V(k.x || 0, k.y || 0, k.z || 0), Qt.setFromEuler(E.set(k.rx || 0, k.ry || 0, k.rz || 0)), Array.isArray(s) ? V(s[0], s[1], s[2]) : V(s, s, s)); N3.getNormalMatrix(M4); RK.set(renk);
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M4); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); N.push(v.x, v.y, v.z); C.push(RK.r, RK.g, RK.b); T.push(tur, 0); }
        const x = g.index; if (x) for (let i = 0; i < x.count; i++) I.push(b + x.getX(i)); else for (let i = 0; i < p.count; i++) I.push(b + i); g.dispose(); return o;
      },
      kutu(w, h, d, r, renk, k, tur) { return o.ekle(yuvarlakKutu(w, h, d, r), renk, k, tur); },
      kure(r, renk, k, tur) { return o.ekle(new THREE.SphereGeometry(r, 22, 16), renk, k, tur); },
      kapsul(r, l, renk, k, tur) { return o.ekle(new THREE.CapsuleGeometry(r, l, 6, 14), renk, k, tur); },
      halka(r, t, renk, k, tur) { return o.ekle(new THREE.TorusGeometry(r, t, 10, 30), renk, k, tur); },
      torna(prof, renk, k, tur, n = 26) { return o.ekle(new THREE.LatheGeometry(prof.slice().reverse().map(a => new THREE.Vector2(Math.max(a[0], 1e-4), a[1])), n), renk, k, tur); },
      boru(N, r, renk, k, tur) { const c = new THREE.CatmullRomCurve3(N.map(a => V(a[0], a[1], a[2] || 0))); return o.ekle(new THREE.TubeGeometry(c, N.length * 5, r, 8), renk, k, tur); },
      bitir() { const g = new THREE.BufferGeometry(), F = (a, c) => new THREE.Float32BufferAttribute(a, c); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('color', F(C, 3)); g.setAttribute('uv', F(T, 2)); g.setIndex(I); g.computeBoundingSphere(); return g; }
    }; return o;
  }
  function yuvarlakKutu(w, h, d, r) {
    const n = 5, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, q = g.attributes.normal, a = [w / 2, h / 2, d / 2]; r = Math.min(r, a[0], a[1], a[2]);
    for (let i = 0; i < p.count; i++) { const u = [p.getX(i), p.getY(i), p.getZ(i)], c = [0, 0, 0], y = [0, 0, 0]; let l = 0;
      for (let j = 0; j < 3; j++) { const s = Math.abs(u[j]) * 2, t = s <= .601 ? s / .6 * (a[j] - r) : a[j] - r, f = s <= .601 ? 0 : (s - .6) / .4; c[j] = Math.sign(u[j]) * t; y[j] = Math.sign(u[j]) * f; }
      for (let j = 0; j < 3; j++) if (Math.abs(u[j]) > .499) y[j] = Math.sign(u[j]) * 1; l = Math.hypot(y[0], y[1], y[2]) || 1;
      p.setXYZ(i, c[0] + y[0] / l * r, c[1] + y[1] / l * r, c[2] + y[2] / l * r); q.setXYZ(i, y[0] / l, y[1] / l, y[2] / l); }
    return g;
  }
  /* desen türleri (uv.x): 0 boya · 1 güneş paneli · 2 altın folyo · 3 paslı/yıpranmış metal · 4 ışıklı cam · 5 kırmızı-beyaz çizgi (yerel y) · 6 tırtıklı (vida dişi) */
  let boya = null;
  function malzeme() {
    if (boya) return boya;
    boya = MV.boya({ isl: .55, yum: .10, u: { uParla: { value: 0 } }, desen: `
      float t=floor(vU.x+.5), n=gr(p.xy*3.1+p.z*2.3), n2=gr(p.xy*11.+p.zy*7.);
      c*=.90+.20*n; 
      if(t>.5&&t<1.5){ vec2 q=p.xy*vec2(3.2,3.2); vec2 f=abs(fract(q)-.5); float iz=max(ks(.44,f.x),ks(.44,f.y)); vec2 k=floor(q); c=mix(R(52,82,196),R(88,150,238),clamp(hs(k)*.5+.5*fract(q.y*.5+q.x*.5),0.,1.)); c=mix(c,R(186,214,255),iz*.75); isl=.9; }
      else if(t>1.5&&t<2.5){ float b=gr(p.xy*5.+p.z*6.), k=abs(b-.5); c=mix(c*vec3(.80,.62,.45),min(c*1.35+.05,1.),smoothstep(.25,.75,b)); c=mix(c,min(c*1.7+.12,1.),1.-smoothstep(.0,.045,k)); isl=.95; }
      else if(t>2.5&&t<3.5){ float l=smoothstep(.56,.66,n*.6+n2*.4); c=mix(c,R(196,108,64),l*.8); c=mix(c,c*.72,(1.-ks(.05,abs(n2-.42)))*.5); }
      else if(t>3.5&&t<4.5){ c=mix(R(255,214,96),R(255,246,190),n); duz=1.; }
      else if(t>4.5&&t<5.5){ float s=ks(.5,fract(p.y*1.5+.25)); c=mix(c,R(238,72,82),s); c*=.92+.16*n2; }
      else if(t>5.5){ c*=mix(.62,1.12,ks(.42,fract(p.y*5.5+atan(p.z,p.x)*.159))); isl=.9; }
      ` });
    boya.vertexColors = true; return boya;
  }
  let altinM = null;
  function altin() { if (!altinM) { altinM = MV.boya({ isl: 1, yum: .1, desen: `c=mix(R(255,176,30),R(255,240,130),smoothstep(-.5,.6,p.y+p.x*.4)); float s=fract(p.x*.45+p.y*.35-uZ*.7); c=mix(c,vec3(1.),smoothstep(.0,.05,s)*(1.-smoothstep(.09,.15,s))*.85);`, u: { uZ: { value: 0 } } }); } return altinM; }
  const G = {}, B = '#f7f3ff', G1 = '#c9c4e6', G2 = '#9a93c4', TU = '#ff8a1e', MA = '#3aa0ff', KI = '#ee4852', SA = '#ffd23a', MO = '#7a5bd0', KO = '#5a4d8c';
  const TARIF = {
    civata(k) { k.torna([[0, .30], [.34, .30], [.46, .22], [.46, -.12], [.38, -.20], [0, -.20]], '#b9c4ea', { y: .48 }, 3, 6).torna([[0, .02], [.20, 0], [.21, -.95], [.12, -1.08], [0, -1.08]], '#dfe3f7', { y: .32 }, 6).halka(.23, .07, SA, { y: .26, rx: PI / 2 }); },
    panel(k) { k.kutu(1.55, 1.0, .10, .04, B, {}, 1).kutu(1.68, .13, .18, .06, SA, { y: .53 }).kutu(1.30, .13, .18, .06, SA, { y: -.53, x: -.18 }).kutu(.13, 1.12, .18, .06, SA, { x: -.80 }).kutu(.13, .66, .18, .06, SA, { x: .80, y: .24 }).kutu(.10, 1.0, .16, .05, '#ffe79a', { x: 0 }).boru([[.62, -.5, 0], [.8, -.62, .1], [.72, -.82, .05], [.9, -.95, 0]], .045, KI).boru([[.45, -.55, 0], [.5, -.75, .1], [.38, -.9, 0]], .045, MA); },
    fener(k) { k.torna([[0, .42], [.27, .42], [.30, .34], [.30, -.62], [.24, -.72], [0, -.72]], '#3fae5a', { y: -.18 }).torna([[0, .06], [.34, .06], [.36, 0], [.34, -.06], [0, -.06]], KO, { y: -.12 }).torna([[0, .06], [.34, .06], [.36, 0], [.34, -.06], [0, -.06]], KO, { y: -.66 })
      .torna([[0, .34], [.54, .34], [.58, .26], [.54, .10], [.30, -.16], [0, -.16]], '#2c8748', { y: .40 }).kure(.47, SA, { y: .72, o: [1, .42, 1] }, 4).kutu(.17, .32, .14, .06, KI, { y: -.36, z: .30 }).halka(.13, .045, KO, { y: -.98 }); },   // el feneri (beyaz eldiven gösteren ele benziyordu)
    uc(k) { k.torna([[0, .95], [.10, .92], [.24, .70], [.40, .35], [.52, -.05], [.55, -.42], [.46, -.50], [0, -.50]], B, {}, 5).torna([[0, .06], [.60, .06], [.62, 0], [.60, -.08], [0, -.08]], G2, { y: -.46 }, 3).kure(.15, MA, { y: .16, z: .42, o: [1, 1, .5] }).halka(.17, .05, SA, { y: .16, z: .46, rx: -.28 }); },
    ispatula(k) { k.kapsul(.13, .62, TU, { y: -.62 }).boru([[0, -.3], [0, .1], [.02, .3, .05]], .065, G1).kutu(.66, .78, .10, .05, '#dfe3f7', { y: .66, z: .05 }, 0).kutu(.09, .48, .14, .04, KO, { x: -.17, y: .68, z: .05 }).kutu(.09, .48, .14, .04, KO, { x: .0, y: .68, z: .05 }).kutu(.09, .48, .14, .04, KO, { x: .17, y: .68, z: .05 }).kure(.07, KO, { y: -.94, z: .1 }); },
    canta(k) { k.kutu(1.32, .78, .56, .16, '#46b4a4', { y: -.14 }).kutu(1.38, .20, .62, .09, '#2f8f8a', { y: .22 }).boru([[-.36, .28], [-.30, .58], [0, .66], [.30, .58], [.36, .28]], .065, '#ffb03a').kutu(.24, .26, .1, .05, SA, { y: .10, z: .30 }).kutu(.13, .52, .12, .05, G1, { x: .52, y: .48, rz: -.35 }).halka(.13, .055, G1, { x: .64, y: .80 }).kapsul(.075, .3, KI, { x: -.5, y: .48, rz: .4 }); },
    kamera(k) { k.kutu(1.24, .82, .5, .14, '#6b5fb8', {}).kutu(.5, .22, .36, .08, '#8a7fd8', { y: .48, x: -.08 }).torna([[0, 0], [.34, 0], [.36, .2], [.30, .36], [.25, .36], [.25, .30], [0, .28]], B, { x: .10, z: .22, rx: PI / 2 }).kure(.21, '#37c8f0', { x: .10, z: .50, o: [1, 1, .35] }).kure(.06, B, { x: .02, y: .08, z: .59 }).kapsul(.07, .04, KI, { x: .44, y: .46 }).kutu(.2, .12, .06, .03, SA, { x: -.42, y: .22, z: .25 }).boru([[-.6, .2], [-.85, 0, .1], [-.8, -.4, .1], [-.98, -.62, 0]], .045, SA); },
    canak(k) { k.torna([[.06, -.20], [.30, -.14], [.55, .02], [.74, .26], [.79, .24], [.60, -.04], [.32, -.24], [0, -.30]], B, { rx: .85, y: .08 }).boru([[0, 0, .1], [0, .3, .46]], .045, G2).kure(.12, KI, { y: .33, z: .50 }).boru([[-.45, .18, .25], [0, .32, .47]], .03, G2).boru([[.45, .18, .25], [0, .32, .47]], .03, G2).kutu(.36, .5, .3, .09, '#ffb03a', { y: -.44, z: -.18 }, 2).boru([[0, -.6, -.1], [.12, -.85, 0], [-.04, -1.0, 0]], .045, MA); },
    depo(k) { k.kure(.62, '#ffb84a', {}, 2).halka(.63, .07, G1, { rx: PI / 2 }).halka(.63, .055, G1, { ry: PI / 2 }).torna([[0, .16], [.13, .16], [.17, 0], [.17, -.1], [0, -.1]], G2, { y: .68 }, 3).boru([[0, .8], [.18, .98], [.38, .86]], .05, KI); }
  };
  const ANAHTAR = k => k.halka(.34, .13, SA, { y: .72 }).kutu(.27, 1.15, .22, .09, SA, { y: -.12 }).ekle(new THREE.TorusGeometry(.32, .13, 10, 22, PI * 1.35), SA, { y: -.92, rz: -PI * .675 + PI / 2 + PI });
  const AD = Object.keys(TARIF);
  function geo(ad) { if (!G[ad]) { const k = kurucu(); (TARIF[ad] || OZEL[ad])(k); G[ad] = k.bitir(); MV.yumusakN && MV.yumusakN(G[ad]); } return G[ad]; }
  /* çalışan uydu: güler yüzlü, tombul (yakalanmaz, gıdıklanır) */
  const OZEL = {
    anahtar: ANAHTAR,
    uydu(k) { k.kutu(1.12, 1.06, .92, .32, '#fff3dc', {}).kutu(1.02, .2, 1.0, .1, TU, { y: -.36 }); [-1, 1].forEach(s => { k.boru([[s * .5, 0], [s * .8, 0]], .07, G2).kutu(1.05, .74, .08, .04, '#ff8fc4', { x: s * 1.32 }).kutu(.07, .74, .11, .03, B, { x: s * 1.15 }).kutu(.07, .74, .11, .03, B, { x: s * 1.5 }).kutu(1.05, .07, .11, .03, B, { x: s * 1.32 }).kutu(1.13, .09, .13, .04, B, { x: s * 1.32, y: .4 }).kutu(1.13, .09, .13, .04, B, { x: s * 1.32, y: -.4 }).kutu(.09, .85, .13, .04, B, { x: s * 1.86 }).kutu(.09, .85, .13, .04, B, { x: s * .80 }); });
      k.boru([[0, .5], [0, .82]], .045, G2).kure(.13, KI, { y: .92 }).kure(.12, '#ff9db0', { x: -.36, y: -.10, z: .42, o: [1, .7, .4] }).kure(.12, '#ff9db0', { x: .36, y: -.10, z: .42, o: [1, .7, .4] }); },
    dev(k) { // eski dev uydu: gövde yatık silindir, folyo, iki kırık kanat, çanak
      k.torna([[0, 1.95], [.55, 1.9], [.98, 1.6], [1.05, 1.2], [1.05, -1.2], [.95, -1.55], [.6, -1.7], [0, -1.7]], '#ffc05a', {}, 2, 34).halka(1.06, .12, B, { rx: PI / 2, y: 1.12 }).halka(1.06, .12, B, { rx: PI / 2, y: -1.1 }).halka(1.07, .09, G2, { rx: PI / 2, y: 0 }, 3)
        .torna([[.12, 0], [.5, -.35], [.62, -.8], [.52, -.8], [.40, -.4], [0, -.1]], G2, { y: -1.55 }, 3)
        .kutu(.74, .95, .3, .12, '#6b5fb8', { z: .98, y: .30 }).kure(.25, '#37c8f0', { z: 1.10, y: .42, o: [1, 1, .4] }).halka(.27, .06, SA, { z: 1.13, y: .42 }).kutu(.42, .1, .1, .04, KI, { z: 1.16, y: -.02 })
        .kutu(.6, .5, .2, .08, '#46b4a4', { z: .98, y: -.62, rz: .12 }, 3);
      k.boru([[1.0, .2], [1.45, .25]], .10, G2).kutu(2.0, 1.3, .12, .05, B, { x: 2.45, y: .32, rz: .10 }, 1).kutu(2.12, .15, .2, .06, SA, { x: 2.38, y: 1.0, rz: .10 }).kutu(1.6, .15, .2, .06, SA, { x: 2.3, y: -.36, rz: .10 }).kutu(.15, 1.4, .2, .06, SA, { x: 1.46, y: .22, rz: .10 }).kutu(.13, 1.3, .18, .05, '#ffe79a', { x: 2.45, y: .32, rz: .10 });
      k.boru([[-1.0, .1], [-1.4, 0]], .10, G2).kutu(1.35, 1.2, .12, .05, B, { x: -2.05, y: -.12, rz: .30 }, 1).kutu(1.45, .15, .2, .06, SA, { x: -2.22, y: .46, rz: .30 }).kutu(1.0, .15, .2, .06, SA, { x: -1.75, y: -.66, rz: .30 }).kutu(.15, 1.3, .2, .06, SA, { x: -1.38, y: .08, rz: .30 }).boru([[-2.6, -.5], [-2.85, -.7], [-2.7, -1.0], [-2.95, -1.2]], .055, KI).boru([[-2.4, -.62], [-2.4, -.95], [-2.6, -1.1]], .055, MA);
      k.torna([[.06, -.20], [.34, -.12], [.62, .10], [.80, .42], [.87, .40], [.68, .02], [.36, -.24], [0, -.30]], B, { y: 2.30, x: .15, rx: .7, rz: -.25 }).boru([[.1, 2.2, .1], [.2, 2.75, .7]], .05, G2).kure(.13, KI, { x: .2, y: 2.78, z: .72 });
    },
    istasyon(k) { // uzay istasyonu: orta omurga, üç oda, kubbe, ızgara kiriş
      const oda = (x, y, l, r, renk, rz = PI / 2) => k.torna([[0, l / 2], [r * .72, l / 2 - .02], [r, l / 2 - .22], [r, -l / 2 + .22], [r * .72, -l / 2 + .02], [0, -l / 2]], renk, { x, y, rz }, 0, 28).halka(r + .02, .07, G1, { x: x + (rz ? -l * .22 : 0), y: y + (rz ? 0 : l * .22), ry: rz ? PI / 2 : 0, rx: rz ? 0 : PI / 2 }).halka(r + .02, .07, G1, { x: x + (rz ? l * .22 : 0), y: y - (rz ? 0 : l * .22), ry: rz ? PI / 2 : 0, rx: rz ? 0 : PI / 2 });
      oda(-1.75, 0, 2.5, .78, B); oda(.75, 0, 2.3, .88, '#fff3dc'); oda(3.1, 0, 2.2, .72, B); k.kure(.62, G1, { x: -.45 }).kure(.58, G1, { x: 1.98 }); oda(-3.55, 0, 1.0, .5, '#ffc05a');
      k.torna([[.1, .3], [.62, .28], [.70, .05], [.52, -.30], [.30, -.42], [0, -.44]], G1, { x: .75, y: -.98 });
      [-2.4, -1.75, -1.1].forEach(x => k.kure(.17, '#fff', { x, y: -.12, z: .72, o: [1, 1, .4] }, 4).halka(.19, .05, MO, { x, y: -.12, z: .74 })); [2.75, 3.4].forEach(x => k.kure(.16, '#fff', { x, y: -.08, z: .67, o: [1, 1, .4] }, 4).halka(.18, .05, MO, { x, y: -.08, z: .69 }));
      k.kure(.34, '#fff', { x: .75, y: .02, z: .92, o: [1, 1, .35] }, 4).halka(.37, .09, TU, { x: .75, y: .02, z: .96 }).kutu(1.5, .16, .1, .05, TU, { x: -1.75, y: .42, z: .66, rx: -.6 }).kutu(1.2, .16, .1, .05, MA, { x: 3.1, y: .40, z: .60, rx: -.6 });
      k.kutu(15.5, .16, .2, .06, G1, { y: 1.28, z: -.4 }).kutu(15.5, .16, .2, .06, G2, { y: .88, z: -.4 }); for (let i = -14; i <= 14; i++) k.kutu(.09, .52, .1, .03, G2, { x: i * .53, y: 1.08, z: -.4, rz: i % 2 ? .75 : -.75 });
      [[-5.4, 0], [-7.0, 0], [5.6, 0], [7.2, 0]].forEach(([x]) => { k.kutu(1.18, 3.5, .1, .04, B, { x, y: -.95, z: -.3 }, 1).kutu(1.18, 1.5, .1, .04, B, { x, y: 2.2, z: -.3 }, 1).kutu(.12, 5.2, .18, .05, SA, { x, y: .3, z: -.26 }).kutu(1.3, .13, .16, .05, SA, { x, y: -2.72, z: -.28 }); });
      for (let i = 0; i < 5; i++) k.kutu(.8, .27, .1, .05, i % 2 ? '#a9b8ee' : '#d5dcfa', { x: -4.1, y: .6 - i * .32, z: -.5, ry: .3 }); k.kutu(.1, 1.75, .14, .05, SA, { x: -4.1, y: -.05, z: -.46 }).torna([[.05, -.15], [.3, -.08], [.52, .16], [.57, .14], [.38, -.12], [0, -.24]], B, { x: 4.55, y: .35, z: .3, rx: 1.2, rz: -.5 }).boru([[4.1, 0, 0], [4.5, .25, .25]], .07, G2);
    }
  };
  function cisim(ad, kalin = 5) { const g = new THREE.Group(), a = new THREE.Mesh(geo(ad), ad === 'anahtar' ? altin() : malzeme()); g.add(a); if (kalin) MV.konturEkle(a, kalin); g.ag = a; return g; }
  /* güler yüz: iri canlı gözler + ağız (uydu için) */
  const gozB = { m: null };
  function yuz() {
    if (!gozB.m) {
      gozB.m = MV.boya({ isl: 0, yum: .2, desen: `vec2 q=p.xy-uBak*.20; float d=length(q*vec2(1.,.92)); c=vec3(1.); c=mix(c,R(70,48,150),1.-ks(.62,d)); c=mix(c,R(30,14,62),1.-ks(.44,d)); c=mix(c,R(120,96,220),(1.-ks(.58,d))*ks(.0,-q.y-.18)*.7); c=mix(c,vec3(1.),1.-ks(.20,length(q-vec2(-.2,.26)))); c=mix(c,vec3(1.),1.-ks(.10,length(q-vec2(.2,-.18)))); duz=1.;`, u: { uBak: { value: new THREE.Vector2() } } });
      gozB.g = new THREE.SphereGeometry(1, 24, 18); const s = new THREE.Shape(); s.moveTo(-.2, .04); s.quadraticCurveTo(0, .0, .2, .04); s.quadraticCurveTo(.16, -.20, 0, -.21); s.quadraticCurveTo(-.16, -.20, -.2, .04); gozB.a = new THREE.ShapeGeometry(s, 10); gozB.am = new THREE.MeshBasicMaterial({ color: '#8c2348' });
    }
    const g = new THREE.Group(); g.goz = [-1, 1].map(s => { const e = new THREE.Mesh(gozB.g, gozB.m); e.scale.set(.215, .25, .10); e.position.set(s * .24, .13, .44); MV.konturEkle(e, 3.5); g.add(e); return e; }); g.agiz = new THREE.Mesh(gozB.a, gozB.am); g.agiz.position.set(0, -.13, .475); g.add(g.agiz); g.bak = gozB.m.userData.u.uBak.value; return g;
  }
  window.DUNYA_CISIM = { adlar: AD, cisim, yuz, geo, altinZ: t => { if (altinM) altinM.userData.u.uZ.value = t; }, hepsi: () => AD.concat(Object.keys(OZEL)) };
})();
