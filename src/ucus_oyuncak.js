/* Uçuşun oyuncakları: ışık parçacıkları, roketin izi, yıldız tozu dizileri, asteroitler, uydular, kuyruklu yıldız, Pıtır, yörünge çizgileri, öndeki pus. Sahibi: ucus (yalnız ucus.js kullanır).
   UO.kur(grup) · UO.toz(tur,x,y,z,vx,vy,boy,renk,omur,{don,sur}) tur 0 ışık 1 yıldız parıltısı 2 halka 3 pamuk · UO.guncelle(dt,t,R,G) R: roket durumu, G: görüş {x,y,en,boy} */
(function () {
  'use strict';
  var PI = Math.PI, V3 = THREE.Vector3, S = function () { return MV.rnd(); }, kap = null, C = new THREE.Color(), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), P3 = new V3(), O3 = new V3(), E3 = new THREE.Euler(), YOK = new THREE.Matrix4().makeScale(0, 0, 0);
  function cal(ad, o) { if (window.SES && SES.cal) SES.cal(ad, o || {}); }
  function nota(i, o) { if (window.SES && SES.nota) SES.nota(i, o); else cal('ding', { nota: i }); }
  function soyle(a, o) { return !!(window.ANLATICI && ANLATICI.soyle && ANLATICI.soyle(a, o || {})); }

  /* ---------- parçacıklar: tek çizim ---------- */
  var N = 900, tp, tv, tr, tb, ta, tl, ti = 0, tg, tm;
  function tozKur() {
    tp = new Float32Array(N * 3); tr = new Float32Array(N * 4); tb = new Float32Array(N * 3); tv = new Float32Array(N * 3); tl = new Float32Array(N * 4); // tl: ömür, kalan, boy, sürtünme
    tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('aR', new THREE.BufferAttribute(tr, 4)); tg.setAttribute('aB', new THREE.BufferAttribute(tb, 3));
    tm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uH: { value: 1000 } },
      vertexShader: 'attribute vec4 aR; attribute vec3 aB; varying vec4 vR; varying vec3 vB; uniform float uH; void main(){ vR=aR; vB=aB; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aB.x*uH*projectionMatrix[1][1]/-m.z*.5; if(aR.a<=0.) gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader: `precision highp float; varying vec4 vR; varying vec3 vB;
      void main(){ vec2 p=gl_PointCoord*2.-1.; p.y=-p.y; float s=sin(vB.y),c=cos(vB.y); p=mat2(c,s,-s,c)*p; float d=length(p), a=0., t=vB.z; vec3 r=vR.rgb; float k=vR.a;
        if(t<.5){ a=smoothstep(1.,0.,d); a=a*a; float o=smoothstep(.35,.0,d); r=mix(r,vec3(1.),o*.8); gl_FragColor=vec4(r*a*k,a*k*.25); }
        else if(t<1.5){ float x=abs(p.x),y=abs(p.y); float q=pow(x,.55)+pow(y,.55); a=smoothstep(1.,.72,q); float g=smoothstep(1.,0.,d); r=mix(r,vec3(1.),smoothstep(.75,.35,q)); a=max(a,g*g*.45); gl_FragColor=vec4(r*a*k,a*k*.6); }
        else if(t<2.5){ a=smoothstep(.80,.90,d)*smoothstep(1.,.95,d); gl_FragColor=vec4(r*a*k,a*k*.7); }
        else { float b=1e3; for(int i=0;i<5;i++){ float f=float(i)*1.2566; b=min(b,length(p-vec2(cos(f),sin(f))*.42)-.42); } b=min(b,d-.5); a=smoothstep(.03,-.03,b); if(a<.01) discard; float l=dot(p,vec2(-.5,.75)); vec3 z=mix(r*vec3(.66,.56,.82),r,smoothstep(-.25,.05,l)); z=mix(z,mix(r,vec3(1.),.6),smoothstep(.30,.42,l)); z=mix(vec3(.024,.007,.05),z,smoothstep(-.02,-.09,b)*.75+.25); gl_FragColor=vec4(z*a*k,a*k); }
        #include <colorspace_fragment>
      }` });
    var o = new THREE.Points(tg, tm); o.frustumCulled = false; o.renderOrder = 20; kap.add(o);
  }
  function toz(tur, x, y, z, vx, vy, boy, renk, omur, o) {
    var i = ti; ti = (ti + 1) % N; tp[i * 3] = x; tp[i * 3 + 1] = y; tp[i * 3 + 2] = z; tv[i * 3] = vx; tv[i * 3 + 1] = vy; tv[i * 3 + 2] = o && o.don || 0; C.set(renk); tr[i * 4] = C.r; tr[i * 4 + 1] = C.g; tr[i * 4 + 2] = C.b; tb[i * 3] = .001; tb[i * 3 + 1] = tur === 3 ? S() * 6 : (o && o.aci || 0); tb[i * 3 + 2] = tur;
    tl[i * 4] = omur; tl[i * 4 + 1] = omur; tl[i * 4 + 2] = boy; tl[i * 4 + 3] = o && o.sur != null ? o.sur : 1.5;
  }
  function tozlar(dt) {
    var h = MV.boy * (SAHNE.cizici ? SAHNE.cizici.getPixelRatio() : 1); tm.uniforms.uH.value = h;
    for (var i = 0; i < N; i++) {
      var k = tl[i * 4 + 1]; if (k <= 0) { if (tr[i * 4 + 3]) tr[i * 4 + 3] = 0; continue; } k = tl[i * 4 + 1] = k - dt; if (k <= 0) { tr[i * 4 + 3] = 0; continue; }
      var f = 1 - k / tl[i * 4], s = Math.exp(-tl[i * 4 + 3] * dt), t = tb[i * 3 + 2]; tv[i * 3] *= s; tv[i * 3 + 1] *= s; tp[i * 3] += tv[i * 3] * dt; tp[i * 3 + 1] += tv[i * 3 + 1] * dt; tb[i * 3 + 1] += tv[i * 3 + 2] * dt;
      tb[i * 3] = tl[i * 4 + 2] * (t === 2 ? .25 + 1.75 * (1 - (1 - f) * (1 - f)) : t === 3 ? Math.min(1, f * 7) * (f > .55 ? 1 - (f - .55) / .45 : 1) : Math.min(1, f * 8) * (1 - f * f * .8)); tr[i * 4 + 3] = t === 3 ? 1 : f < .6 ? 1 : 1 - (f - .6) / .4;
    }
    tg.attributes.position.needsUpdate = tg.attributes.aR.needsUpdate = tg.attributes.aB.needsUpdate = true;
  }
  function patla(x, y, n, renkler, guc, boy) { for (var i = 0; i < n; i++) { var a = i / n * 2 * PI + S() * .6, h = guc * (.4 + S() * .8); toz(i % 3 ? 0 : 1, x, y, .6, Math.cos(a) * h, Math.sin(a) * h, boy * (.6 + S() * .8), renkler[i % renkler.length], .5 + S() * .5, { don: (S() - .5) * 8, sur: 2.4 }); } }

  /* ---------- roketin izi: yumuşak kurdele ---------- */
  var IZN = 56, izP, izG, izM, izH = [], izB = 0;
  function izKur() {
    izP = new Float32Array(IZN * 2 * 3); var uv = new Float32Array(IZN * 4), I = []; for (var i = 0; i < IZN; i++) { uv[i * 4] = uv[i * 4 + 2] = i / (IZN - 1); uv[i * 4 + 1] = -1; uv[i * 4 + 3] = 1; if (i) { var a = i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } izH.push({ x: 0, y: 0, g: 0 }); }
    izG = new THREE.BufferGeometry(); izG.setAttribute('position', new THREE.BufferAttribute(izP, 3)); izG.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); izG.setIndex(I);
    izM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: { value: 0 }, uG: { value: 0 }, uRenk: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `precision highp float; varying vec2 vU; uniform float uT,uG,uRenk;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      vec3 gk(float x){ return clamp(abs(fract(x+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); }
      void main(){ float x=vU.x, y=vU.y; float g=gr(vec2(x*9.-uT*5.,y*2.6)), k=1.-x; float w=abs(y+(g-.5)*.5*x); float a=smoothstep(1.,.25,w)*k*k, ic=smoothstep(.45,.0,w)*k*k*k;
        vec3 c=mix(vec3(1.,.62,.12),vec3(1.,.18,.42),smoothstep(.0,.35,x)); c=mix(c,vec3(.36,.16,.95),smoothstep(.3,.9,x)); vec3 q=gk(y*.42+.42); c=mix(c,q*q,uRenk); a=mix(a,smoothstep(1.,.86,abs(y))*pow(k,.8)*.95,uRenk);
        c=mix(c,vec3(1.,.95,.75),ic*mix(.95,.25,uRenk)); a*=uG; gl_FragColor=vec4(c*a,a*.45);
        #include <colorspace_fragment>
      }` });
    var m = new THREE.Mesh(izG, izM); m.frustumCulled = false; m.renderOrder = 5; kap.add(m);
  }
  function iz(dt, R, sifir) {
    var i, h; if (sifir) { for (i = 0; i < IZN; i++) { izH[i].x = R.x; izH[i].y = R.y; izH[i].g = 0; } }
    var kx = R.x - Math.cos(R.aci) * 1.5, ky = R.y - Math.sin(R.aci) * 1.5; izB += dt; if (izB > .016) { izB = 0; h = izH.pop(); h.x = kx; h.y = ky; h.g = 1; izH.unshift(h); } izH[0].x = kx; izH[0].y = ky;
    for (i = 0; i < IZN; i++) { var a = izH[Math.max(0, i - 1)], b = izH[Math.min(IZN - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, l = Math.hypot(dx, dy), g = l > .02 ? 1 : 0, f = i / (IZN - 1), w = (.34 + .34 * R.gok) * (1 - f * .55) * Math.min(1, .5 + i * .12) * g; l = l || 1; var nx = -dy / l * w, ny = dx / l * w; h = izH[i]; izP.set([h.x + nx, h.y + ny, -.5, h.x - nx, h.y - ny, -.5], i * 6); }
    izG.attributes.position.needsUpdate = true; izM.uniforms.uT.value += dt; izM.uniforms.uG.value = MV.yak(izM.uniforms.uG.value, R.hiz > 1.5 ? .95 : 0, 5, dt); izM.uniforms.uRenk.value = MV.yak(izM.uniforms.uRenk.value, R.gok, 4, dt);
  }

  /* ---------- biçimler ---------- */
  function yildizGeo() {
    var s = new THREE.Shape(), n = 5, p = []; for (var i = 0; i < 10; i++) { var a = PI / 2 + i * PI / n, r = i % 2 ? .56 : 1; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
    for (i = 0; i < 10; i++) { var a0 = p[(i + 9) % 10], b = p[i], c = p[(i + 1) % 10], k = i % 2 ? .22 : .42, x0 = b[0] + (a0[0] - b[0]) * k, y0 = b[1] + (a0[1] - b[1]) * k, x1 = b[0] + (c[0] - b[0]) * k, y1 = b[1] + (c[1] - b[1]) * k; i ? s.lineTo(x0, y0) : s.moveTo(x0, y0); s.quadraticCurveTo(b[0], b[1], x1, y1); }
    var g = new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .2, bevelSize: .16, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -.06); g.scale(.86, .86, .86); return duz(g);
  }
  function duz(g) { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.computeVertexNormals(); if (MV.yumusakN) { MV.yumusakN(g); var d = g.attributes.dn, n = g.attributes.normal; for (var i = 0; i < d.count; i++) { P3.fromBufferAttribute(d, i).normalize(); n.setXYZ(i, P3.x, P3.y, P3.z); } } return g; }
  function kayaGeo(t) {
    var g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position, r = MV.rasgele(t), K = [], i, j; for (i = 0; i < 7; i++) K.push([new V3(r() - .5, r() - .5, r() - .5).normalize(), .25 + r() * .3, .10 + r() * .12]);
    var B = []; for (i = 0; i < 9; i++) B.push([new V3(r() - .5, r() - .5, r() - .5).normalize(), (r() - .35) * .34]);
    for (i = 0; i < p.count; i++) { P3.fromBufferAttribute(p, i).normalize(); var h = 1; for (j = 0; j < 9; j++) h += B[j][1] * Math.pow(Math.max(0, P3.dot(B[j][0])), 3); for (j = 0; j < 7; j++) { var d = P3.distanceTo(K[j][0]) / K[j][1]; if (d < 1.35) h += d < 1 ? -K[j][2] * (1 - d * d) : K[j][2] * .28 * (1 - Math.abs(d - 1.15) / .2) * (Math.abs(d - 1.15) < .2 ? 1 : 0); } p.setXYZ(i, P3.x * h, P3.y * h * .88, P3.z * h); } return duz(g);
  }
  function coklu(g, mat, n, kal, sira) { var m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; for (var i = 0; i < n; i++) { m.setMatrixAt(i, YOK); m.setColorAt(i, C.set('#fff')); } if (sira) m.renderOrder = sira; if (kal) MV.konturEkle(m, kal); kap.add(m); return m; }
  function koy(m, i, x, y, z, o, ax, ay, az) { M4.compose(P3.set(x, y, z), Q4.setFromEuler(E3.set(ax || 0, ay || 0, az || 0)), O3.set(o, o, o)); m.setMatrixAt(i, M4); }

  /* ---------- yıldız tozu dizileri ---------- */
  var yM, dM, TR = ['#7fe8ff', '#8fb4ff', '#c79bff', '#ff9ad8', '#ffb0a0', '#a8f5c8'], Y = [], DIZI = [], UC = [], ykN = 0;
  function dizilerKur(D) {
    var sira = D.filter(function (d) { return d.ad !== 'gunes' && d.ad !== 'ay'; }), n = 0;
    for (var i = 0; i + 1 < sira.length; i++) {
      var a = sira[i], b = sira[i + 1], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), z = { t: 0, say: 0, bekle: 0, i0: n, n: 12, merkez: (a.x + b.x) / 2 }; dx /= L; dy /= L; var u0 = a.r + 1.2, u1 = L - b.r - 1.2;
      for (var j = 0; j < 12; j++) { var f = j / 11, u = MV.kar(u0, u1, f), w = Math.sin(f * PI * 2 * (i % 2 ? 1 : -1)) * Math.min(3.4, L * .17); Y.push({ x: a.x + dx * u - dy * w, y: MV.kis(a.y + dy * u + dx * w, -9.5, 9.5), px: 0, py: 0, d: z, al: 0, g: 0, ucus: 0 }); n++; } DIZI.push(z);
    }
    yM = coklu(yildizGeo(), MV.boya({ isl: .9, yum: .12, desen: 'c=mix(c,c*c*vec3(1.,.8,1.),smoothstep(-.1,-1.,p.y)*.6); c=mix(c,sqrt(c),smoothstep(.55,.0,length(p.xy))*.5);' }), n + 3, 5); yM.count = 3; dM = coklu(duz(new THREE.SphereGeometry(1, 18, 12)), MV.boya({ isl: 1, yum: .14, desen: 'c=mix(c,vec3(1.),smoothstep(.75,.0,length(p.xy-vec2(-.15,.2)))*.45);' }), n, 5); Y.forEach(function (y, i) { y.px = y.x; y.py = y.y; }); for (i = 3; i < yM.instanceMatrix.count; i++) yM.setColorAt(i, C.set('#ffd23a'));
    return 0;
  }
  function diziler(dt, t, R) {
    for (var k = 0; k < DIZI.length; k++) { var z = DIZI[k]; if (z.bekle > 0) { z.bekle -= dt; if (z.bekle <= 0) { z.say = 0; for (var q = 0; q < 12; q++) { var w = Y[z.i0 + q]; w.al = 0; w.g = -.05 * q; w.px = w.x; w.py = w.y; } } } }
    var sn = 0; for (var i = 0; i < Y.length; i++) {
      var y = Y[i], gz = Math.abs(y.x - R.x) < 34; if (!gz) continue; y.g = Math.min(1, y.g + dt * 2.5);
      if (y.al === 2) continue;
      var dx = R.x - y.px, dy = R.y - y.py, d = Math.hypot(dx, dy) || 1;
      if (y.al === 1) { y.ucus += dt; var h = 16 + y.ucus * 60; y.px += dx / d * Math.min(d, h * dt); y.py += dy / d * Math.min(d, h * dt); if (d < .7 || y.ucus > .8) { y.al = 2; topla(y, R); continue; } }
      else { y.px = y.x; y.py = y.y + Math.sin(t * 1.7 + i * .55) * .22; if (d < 2.5 && y.g > .3 && R.serbest) { y.al = 1; y.ucus = 0; } }
      var p = 1 + .13 * Math.sin(t * 4 - i * .6), o = .40 * p * MV.yum(0, 1, y.g) * (y.al ? 1.15 : 1); dM.setColorAt(sn, C.set(TR[(i % 12) >> 1])); koy(dM, sn++, y.px, y.py, 0, o * .78, 0, Math.sin(t * 1.5 + i * .5) * .7 + (y.al ? y.ucus * 20 : 0), Math.sin(t + i) * .15);
      if (S() < dt * .35) toz(1, y.px + S() - .5, y.py + S() - .5, .5, 0, 0, .55, '#ffe9a0', .6);
    }
  dM.count = sn;
  }
  var kombo = 0, komboT = 0;
  function topla(y, R) {
    var z = y.d; z.say++; if (komboT <= 0) kombo = 0; kombo++; komboT = 1.6; nota(kombo - 1, { guc: .7 }); if (!R.binek) toz(2, R.x, R.y, .5, 0, 0, 1.6, '#ffd23a', .35); patla(R.x, R.y, 5, ['#ffd23a', '#fff2b0', '#ff9a3a'], 6, .6); R.nabiz = 1; OLAY.emit('yolYildizi', { n: z.say });
    if (z.say >= 12) { z.bekle = 26; R.gokT = 6; cal('kutla', { guc: .6 }); patla(R.x, R.y, 26, ['#ff5fa8', '#ffd23a', '#5fe08a', '#4fc0ff', '#b070ff'], 13, 1.1); toz(2, R.x, R.y, .5, 0, 0, 5, '#ffe27a', .7); OLAY.emit('diziTamam', { yer: 'uzay' }); R.sevinc = 1.4; R.tepki('sevin'); }
  }

  /* ---------- cisimler: asteroitler, buz parçaları, uydular (bilardo gibi) ---------- */
  var B = [], kM = null, kA = null, KN = 0, KR = ['#e8b090', '#e8c080', '#c0a8e8', '#f0dcc0', '#e0a0b8'], BR = ['#c8f4ff', '#a8dcff', '#d8d0ff', '#c8fff4'];
  async function cisimlerKur(D) {
    var r = MV.rasgele(11), i, ar;
    for (i = 0; i < 14; i++) { ar = .55 + Math.pow(r(), 1.6) * 1.05; B.push({ tur: 'kaya', x: 74.4 + (i % 3) * 3.3 + r() * 1.2, y: -10.5 + i * 1.6 + r(), r: ar, renk: KR[i % 5], k: .10 }); }
    for (i = 0; i < 9; i++) { ar = .4 + r() * .6; B.push({ tur: 'buz', x: 173.5 + (i * 7 % 9) * 2.6 + r(), y: (r() - .5) * 20, r: ar, renk: BR[i % 4], k: .12 }); }
    B = B.filter(function (b) { return b.tur !== 'buz' || Math.hypot(b.x - 184, b.y - 5) > 3; });
    var U = [['mars', 'fobos', .34, 3.3, .9], ['mars', 'deimos', .26, 4.5, .5], ['jupiter', 'io', .55, 8.0, .42], ['jupiter', 'europa', .5, 9.6, .3], ['saturn', 'titan', .72, 10.6, .22], ['uranus', 'ay', .4, 6.6, .4], ['neptun', 'ay', .45, 6.0, -.36], ['pluton', 'ay', .42, 2.2, .5]];
    for (var uj = 0; uj < U.length; uj++) { await MV.nefes(0); uyduKur(U[uj], uj); }
    function uyduKur(u, j) { var d = D.filter(function (e) { return e.ad === u[0]; })[0]; if (!d) return; var b = { tur: u[1] === 'fobos' || u[1] === 'deimos' ? 'kaya' : 'uydu', ad: u[1], ana: d, uz: u[3], hz: u[4], fz: j * 2.1, r: u[2], renk: '#b09a90', k: 9 }; if (b.tur === 'uydu' && window.GEZEGEN) { try { b.g = GEZEGEN.olustur(u[1], { yaricap: u[2], kalite: .5 }); kap.add(b.g.grup); } catch (e) { UZAY.hata('uydu', e); } } B.push(b); }
    var AL = [['uydu', 43.2, 9.3, 1], ['sonda', 112.5, -8.2, 1], ['sonda', 172, 8.5, 1]]; for (uj = 0; uj < AL.length; uj++) { await MV.nefes(0); aletKur(AL[uj]); }
    function aletKur(u) { var o = null; try { o = window.DEKOR && DEKOR[u[0]] && DEKOR[u[0]](); } catch (e) { UZAY.hata('dekor', e); } if (!o) return; var kt = new THREE.Box3().setFromObject(o.grup), b = kt.getSize(new V3()); o.grup.scale.multiplyScalar(2.6 / Math.max(b.x, b.y, b.z, .01)); var g = new THREE.Group(); g.add(o.grup); kap.add(g); B.push({ tur: 'alet', x: u[1], y: u[2], r: 1, k: 1.4, g: { grup: g, guncelle: o.guncelle ? function (a, b) { o.guncelle(a, b); } : null } }); }
    B.forEach(function (b, i) { b.hx = b.x || 0; b.hy = b.y || 0; b.x = b.hx; b.y = b.hy; b.vx = b.vy = 0; b.a = r() * 6; b.b = r() * 6; b.w = (r() - .5) * .8; b.par = 0; b.i = -1; b.bek = 0; if (b.tur === 'kaya' || b.tur === 'buz') b.i = KN++; });
    await MV.nefes(0); kM = kayalar(KN, 1); await MV.nefes(0); kA = kayalar(80, 0); await MV.nefes(0); B.forEach(function (b) { if (b.i >= 0) kM.renk(b.i, b.renk); });
    /* arkadaki uzak kayalar: kuşağın derinliği */
    var ko = new THREE.Color('#3a2a70'), rk = new THREE.Color(); for (i = 0; i < 80; i++) { var buz = i % 4 === 3, z = -7 - r() * 26, kk = (37 - z) / 37; kA.koy(i, (buz ? 183 + (r() - .5) * 34 : 78 + (r() - .5) * 13), (r() - .5) * 34 * kk, z, .18 + r() * r() * .75, [r() * 6, r() * 6, 0]); kA.renk(i, '#' + rk.set(buz ? BR[i % 3] : KR[(i >> 1) % 5]).lerp(ko, kis(-z / 40 + .1, 0, .75)).getHexString()); } kA.bitir();
  }
  function kis(x, a, b) { return x < a ? a : x > b ? b : x; }
  function kayalar(n, ince) { // DEKOR'un kraterli asteroitleri; yoksa kendi taşımız
    if (window.DEKOR && DEKOR.coklu) try { var c = DEKOR.coklu(ince ? 'kaya:ay' : 'kaya:asteroit', n, { cesit: ince ? 3 : 2, ince: MV.pc ? ince : 0, kalin: ince ? 6 : 4 }); kap.add(c.ag); return c; } catch (e) { UZAY.hata('kayalar', e); }
    var m = coklu(kayaGeo(5), MV.boya({ isl: .28, yum: .10 }), n, 5); return { koy: function (i, x, y, z, o, d) { koy(m, i, x, y, z, o, d[0], d[1], d[2]); }, renk: function (i, c) { m.setColorAt(i, C.set(c)); }, bitir: function () { m.instanceMatrix.needsUpdate = true; } };
  }
  var carpN = 0, DN = [0, 0, 0];
  function kayaKoy(b, o) { DN[0] = b.a; DN[1] = b.b; kM.koy(b.i, b.x, b.y, 0, o, DN); }
  function vur(b, nx, ny, guc, R) {
    b.vx += nx * guc; b.vy += ny * guc; b.w = (S() - .5) * 9; b.par = 1; b.bek = .12; toz(2, b.x - nx * b.r, b.y - ny * b.r, .8, 0, 0, 1.3 + b.r, '#fff0c0', .3);
    for (var i = 0; i < 6; i++) toz(i % 2, b.x - nx * b.r, b.y - ny * b.r, .8, nx * 4 + (S() - .5) * 9, ny * 4 + (S() - .5) * 9, .6, b.tur === 'buz' ? '#b8f0ff' : '#ffd890', .45);
    if (b.tur === 'uydu' || b.tur === 'alet') { cal('ding', { hiz: 1.2 - b.r * .3 }); if (b.g && b.g.kipirt) b.g.kipirt(1); } else { nota(carpN++ % 9, { guc: .55 }); cal('carp', { guc: .25, hiz: 1.5 - b.r * .4 }); }
  }
  function cisimler(dt, t, R, G) {
    var i, j, b, c, dx, dy, d, n;
    if (kA.ag) kA.ag.visible = G.x > 52 && G.x < 104 || G.x > 148;
    for (i = 0; i < B.length; i++) {
      b = B[i]; if (b.ana) { var a = b.fz + t * b.hz; b.hx = b.ana.gx + Math.cos(a) * b.uz; b.hy = b.ana.gy + Math.sin(a) * b.uz * .42; b.on = Math.sin(a) < 0; if (!b.kon) { b.kon = 1; b.x = b.hx; b.y = b.hy; } }
      b.gor = Math.abs(b.x - G.x) < G.en * .5 + 4; if (!b.gor) { if (b.ana) { b.x = b.hx; b.y = b.hy; b.vx = b.vy = 0; } if (b.g) b.g.grup.visible = false; else if (b.i >= 0) { kayaKoy(b, b.r); } continue; }
      b.vx += (b.hx - b.x) * b.k * dt; b.vy += (b.hy - b.y) * b.k * dt; n = Math.exp(-(b.ana ? 2.2 : b.k > 1 ? 1.4 : .32) * dt); b.vx *= n; b.vy *= n; if (b.ana && b.par <= 0) { b.x = MV.yak(b.x, b.hx, 3, dt); b.y = MV.yak(b.y, b.hy, 3, dt); } b.x += b.vx * dt; b.y += b.vy * dt; if (Math.abs(b.y) > 12.5 && b.y * b.vy > 0) b.vy *= -.8;
      b.w = MV.yak(b.w, b.w > 0 ? .3 : -.3, .5, dt); b.a += b.w * dt; b.b += b.w * .7 * dt; b.par = Math.max(0, b.par - dt * 1.3); b.bek -= dt;
      dx = b.x - R.x; dy = b.y - R.y; d = Math.hypot(dx, dy) || 1; var y = b.r + 1.15;
      if (R.serbest && !(b.ana && R.muaf > 0) && !b.on2 && d < y && b.bek <= 0) { dx /= d; dy /= d; var vn = (R.vx - b.vx) * dx + (R.vy - b.vy) * dy; vur(b, dx, dy, Math.max(4, vn * 1.25), R); b.x = R.x + dx * y; b.y = R.y + dy * y; var g = Math.min(.55, b.r * .4); if (vn > 0) { R.vx -= dx * vn * g; R.vy -= dy * vn * g; } R.sars = Math.min(1, R.sars + .5); R.tepki(vn > 7 ? 'carp' : 'hop'); }
      if (b.i >= 0 && !b.ana) for (j = i + 1; j < B.length; j++) { c = B[j]; if (c.i < 0 || c.ana) continue; dx = c.x - b.x; dy = c.y - b.y; var rr = b.r + c.r; if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue; d = Math.hypot(dx, dy) || 1; if (d >= rr) continue; dx /= d; dy /= d; var m1 = b.r * b.r, m2 = c.r * c.r, v = (b.vx - c.vx) * dx + (b.vy - c.vy) * dy, it = (rr - d) / 2; b.x -= dx * it; b.y -= dy * it; c.x += dx * it; c.y += dy * it; if (v > 0) { v *= 1.9 / (m1 + m2); b.vx -= dx * v * m2; b.vy -= dy * v * m2; c.vx += dx * v * m1; c.vy += dy * v * m1; if (v * (m1 + m2) > 3) { nota(carpN++ % 9, { guc: .3 }); toz(1, b.x + dx * b.r, b.y + dy * b.r, .9, 0, 0, 1.2, '#fff4c8', .3); } } }
      var ol = b.r * (1 + .12 * b.par * Math.sin(b.par * 22));
      if (b.g) { b.g.grup.visible = true; b.g.grup.position.set(b.x, b.y, b.ana ? (b.on ? .2 : -.4) : 0); if (b.tur === 'alet') { b.g.grup.rotation.set(Math.sin(t * .4) * .25 + b.par * 3, Math.sin(t * .3) * .5, Math.sin(t * .5 + i) * .15 + b.a * .15); } if (b.g.guncelle) b.g.guncelle(dt, t); }
      else kayaKoy(b, ol);
    }
    kM.bitir();
  }

  /* ---------- kuyruklu yıldız: kuyruğu hep Güneş'ten uzağa (sağa) uzanır ---------- */
  var K = { var: false, x: 0, y: 0, vx: 0, vy: 0, bekle: 9, bin: 0, t: 0 }, kG, kC, kU, kHale;
  function kuyrukluKur() {
    kG = new THREE.Group(); kG.visible = false; kap.add(kG); kU = { uT: { value: 0 }, uP: { value: 0 } };
    var g = kayaGeo(23); kC = MV.parca ? MV.parca(g, MV.boya({ isl: .8, yum: .1, desen: 'float q=gr(p.xy*3.+p.z*2.); c=mix(R(206,244,255),R(120,190,240),smoothstep(.4,.62,q)); c=mix(c,vec3(1.),smoothstep(.72,.78,gr(p.zy*5.))*.8);' }), 6) : new THREE.Mesh(g, MV.boya({ renk: '#cdf' })); kC.scale.setScalar(.95); kG.add(kC);
    var GL = `precision highp float; varying vec2 vU; uniform float uT,uP; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }`;
    function kuyruk(L, w0, w1, e, frag, z) { var n = 40, p = new THREE.PlaneGeometry(1, 2, n, 6), a = p.attributes.position; for (var i = 0; i < a.count; i++) { var x = a.getX(i) + .5, y = a.getY(i); a.setXYZ(i, -.9 + x * L, y * (w0 + (w1 - w0) * Math.pow(x, .7)) + e * x * x, 0); } var m = new THREE.Mesh(p, new THREE.ShaderMaterial({ uniforms: kU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: GL + frag })); m.position.z = z; m.renderOrder = 4; m.frustumCulled = false; kG.add(m); }
    kuyruk(17, 1.25, 3.3, 3.2, 'void main(){ float x=vU.x,y=vU.y*2.-1.; float g=gr(vec2(x*7.-uT*2.4,y*3.+x*2.)),q=gr(vec2(x*16.-uT*4.,y*9.)); float a=smoothstep(1.,.2,abs(y)+g*.35)*pow(1.-x,1.3)*smoothstep(0.,.05,x)*(.55+.6*g); vec3 c=mix(vec3(1.,.86,.5),vec3(.95,.35,.62),smoothstep(.1,.8,x)); c=mix(c,vec3(1.),smoothstep(.74,.86,q)*.6); a=min(a,1.); gl_FragColor=vec4(c*a*.62,a*.55);\n#include <colorspace_fragment>\n}', -1.2);
    kuyruk(20, .95, 1.5, -.6, 'void main(){ float x=vU.x,y=vU.y*2.-1.; float g=gr(vec2(x*5.-uT*4.,y*6.)); float a=smoothstep(1.,.0,abs(y))*pow(1.-x,1.1)*smoothstep(0.,.04,x)*(.35+.65*g); vec3 c=mix(vec3(.45,.80,1.),vec3(.16,.36,1.),smoothstep(0.,.5,x)); float s=smoothstep(.86,1.,sin(y*16.+gr(vec2(x*4.-uT*3.,y))*4.)); c=mix(c,vec3(1.),s*.55); a=min(a,1.); gl_FragColor=vec4(c*a*.60,a*.5);\n#include <colorspace_fragment>\n}', -.8);
    kHale = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.ShaderMaterial({ uniforms: kU, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: GL + 'void main(){ vec2 p=vU*2.-1.; float d=length(p),a=smoothstep(1.,.1,d); a*=a*(.85+.15*sin(uT*6.)); vec3 c=mix(vec3(.3,.6,1.),vec3(.9,1.,1.),a); gl_FragColor=vec4(c*a*.6,a*.3);\n#include <colorspace_fragment>\n}' })); kHale.position.z = -1.5; kHale.renderOrder = 3; kG.add(kHale);
  }
  function kuyrukluGel(R, G) { var d = R.x > 105 ? -1 : 1; K.var = true; K.bindi = false; K.t = 0; K.bin = 0; K.x = G.x - d * (G.en * .5 + 5); K.y = MV.kis(R.y + (S() - .5) * 8, -8, 8); K.vx = d * 9.5; K.vy = (R.y > 0 ? -1 : 1) * .8; OLAY.emit('kuyruklu', { evre: 'gel' }); cal('fuu', { guc: .4 }); }
  function kuyruklu(dt, t, R, G) {
    if (!K.var) { if (R.serbest) K.bekle -= dt; if (K.bekle <= 0 && R.serbest && !R.yakin) kuyrukluGel(R, G); kG.visible = false; return; }
    K.t += dt; kU.uT.value += dt; var bin = K.bin > 0, d = K.vx > 0 ? 1 : -1;
    if (bin) { K.bin -= dt; K.vx = MV.yak(K.vx, d * 21, 2.5, dt); K.y = MV.kis(K.y + MV.kis((R.hy == null ? Math.sin(K.t * 1.3) * 4 : R.hy) - K.y, -7, 7) * dt * 1.5, -9, 9); if (K.bin <= 0 || K.x < 16 || K.x > 186) { K.bin = 0; K.vy = K.y > 0 ? 7 : -7; R.binek = null; R.vx = d * 16; R.vy = -K.vy * .8; R.gokT = Math.max(R.gokT, 2); OLAY.emit('kuyruklu', { evre: 'in' }); cal('hop'); patla(R.x, R.y, 14, ['#bdf4ff', '#ffffff', '#ffd23a'], 10, .9); } }
    else { K.vx = MV.yak(K.vx, d * 9.5, 1, dt); K.y += K.vy * dt; }
    K.x += K.vx * dt; kG.visible = true; kG.position.set(K.x, K.y, .4); kC.rotation.z -= dt * 2 * d; kC.rotation.x += dt; if (S() < dt * 30) toz(S() < .4 ? 1 : 0, K.x + (S() - .5) * 1.4, K.y + (S() - .5) * 1.6, .3, K.vx * .4 + 5, (S() - .5) * 2, .5 + S() * .5, S() < .5 ? '#c8f6ff' : '#ffe2a0', .9, { sur: .4, don: 3 });
    var ux = R.x - K.x, uy = R.y - K.y;
    if (!bin && !K.bindi && K.t > .3 && R.serbest && !R.yakin && !(R.pilot && R.pilot.d) && ( /* gezegene inmek üzereyken kuyruklu yıldız kapıp götürmez */ Math.hypot(ux, uy) < 2.5 || (ux > 0 && ux < 9 && Math.abs(uy - ux * ux * .01) < 1.5))) { K.bin = 3.3; K.bindi = true; K.vy = 0; R.binek = K; R.duygu('mutlu', 4); R.tepki('hop'); R.pilot = null; R.nabiz = 1; if (window.ARAYUZ && ARAYUZ.elBitir) ARAYUZ.elBitir(); cal('yildiz'); cal('fuu'); OLAY.emit('kuyruklu', { evre: 'bin' }); soyle([S() < .5 ? 'kuyruklu_1' : 'kuyruklu_2'], { oncelik: 1 }); patla(K.x, K.y, 18, ['#bdf4ff', '#ffffff', '#8fb8ff'], 10, 1); }
    if (!K.bin && (Math.abs(K.x - G.x) > G.en * .5 + 24 || Math.abs(K.y) > 24)) { K.var = false; K.bekle = 25 + S() * 15; OLAY.emit('kuyruklu', { evre: 'git' }); }
  }

  /* ---------- Pıtır: arada roketin camına yapışan nane yeşili hayalî dost ---------- */
  var T = { e: 0, t: 0, bekle: 6, x: 0, y: 0, vx: 0, vy: 0 }, tG = null, tK = null, tGoz = null;
  function pitirKur() {
    tG = new THREE.Group(); tG.visible = false; var o = null; try { o = window.DEKOR && DEKOR.pitir && DEKOR.pitir(); } catch (e) { UZAY.hata('pitir', e); }
    if (o) { tK = o; var b = new THREE.Box3().setFromObject(o.grup), s = b.getSize(new V3()), m = b.getCenter(new V3()); var ic = new THREE.Group(); ic.add(o.grup); o.grup.position.sub(m); ic.scale.setScalar(1.15 / Math.max(s.y, .01)); tG.add(ic); }
    else { var g = duz(new THREE.SphereGeometry(.55, 24, 18)); tG.add(MV.parca ? MV.parca(g, MV.boya({ renk: '#7be0b4', isl: .6, yum: .12 }), 5) : new THREE.Mesh(g, MV.boya({ renk: '#7be0b4' }))); tGoz = new THREE.Mesh(new THREE.SphereGeometry(.27, 20, 14), MV.boya({ isl: .9, ortam: false, desen: 'float d=length(p.xy)/.27; c=mix(R(43,21,64),R(255,255,255),smoothstep(.5,.56,d));' })); tGoz.position.set(0, .08, .4); tG.add(tGoz); }
    kap.add(tG);
  }
  function pitir(dt, t, R, G) {
    T.t += dt; var g = tG;
    if (T.e === 0) { g.visible = false; if (R.serbest && !R.binek) T.bekle -= dt; if (T.bekle <= 0) { T.e = 1; T.t = 0; var y = S() < .5 ? -1 : 1; T.x = R.x + (R.vx >= 0 ? 1 : -1) * 9; T.y = MV.kis(R.y + y * 5, -8, 8); T.vx = T.vy = 0; cal('tik', { hiz: 1.6 }); } return; }
    g.visible = true; var o = 1, don = 0;
    if (T.e === 1) { o = MV.yum(0, .3, T.t) * (1 + .15 * Math.sin(t * 9)); T.y += Math.cos(t * 3) * dt * .8; don = Math.sin(t * 5) * .3; var dx = R.x - T.x, dy = R.y - T.y; if (Math.hypot(dx, dy) < 5 && R.serbest || T.t > 7) { T.e = Math.hypot(dx, dy) < 12 ? 2 : 4; T.t = 0; T.x0 = T.x; T.y0 = T.y; if (T.e === 2) cal('hop', { hiz: 1.5 }); } }
    else if (T.e === 2) { var k = Math.min(1, T.t / .45); T.x = MV.kar(T.x0, R.x, k); T.y = MV.kar(T.y0, R.y, k) + Math.sin(k * PI) * 2; don = k * 6.28; if (k >= 1) { T.e = 3; T.t = 0; cal('gulme', { hiz: 1.4 }); R.duygu('mutlu', 3); if (tK && tK.anim) tK.anim('selam'); R.sars = .6; patla(R.x, R.y, 6, ['#7be0b4', '#d8fff0'], 5, .6); } }
    else if (T.e === 3) { T.x = R.x - Math.cos(R.aci) * .75 - Math.sin(R.aci) * .1; T.y = R.y - Math.sin(R.aci) * .75 + Math.cos(R.aci) * .1; T.x += Math.sin(R.aci) * -.55; T.y += Math.cos(R.aci) * .55; don = Math.sin(t * 12) * .25; o = 1 + .1 * Math.abs(Math.sin(t * 8)); if (T.t > 6.5 || !R.serbest) { T.e = 4; T.t = 0; T.vx = (S() - .5) * 6; T.vy = 9; cal('hop', { hiz: 1.7 }); } }
    else { T.x += (T.vx || 0) * dt; T.y += (T.vy || 0) * dt; o = 1 - MV.yum(.5, .9, T.t); don = T.t * 7; if (T.t > .9) { T.e = 0; T.bekle = 18 + S() * 14; } }
    g.position.set(T.x, T.y, 1.9); g.rotation.z = don; g.scale.setScalar(Math.max(.001, o)); if (tK && tK.guncelle) tK.guncelle(dt, t);
  }

  /* ---------- yörünge çizgileri + öndeki pus + güneş rüzgârı ---------- */
  var yoU = { uT: { value: 0 } }, PUS = [];
  function yorungeler(D) {
    var P = [], U = [], R = [], I = [], gx = D[0]; D.forEach(function (d) { if (d.ad === 'gunes' || d.ad === 'ay') return; var cx = gx.X, cy = gx.Y, r = Math.hypot(d.X - cx, d.Y - cy), a0 = Math.atan2(d.Y - cy, d.X - cx), n = 64, y = Math.min(1.1, 34 / r * 1.4); C.set(d.renk).lerp(new THREE.Color('#fff'), .25); for (var i = 0; i <= n; i++) { var a = a0 + (i / n * 2 - 1) * y, w = .10 * (37 - d.Z) / 37, o = P.length / 3; P.push(cx + Math.cos(a) * (r - w), cy + Math.sin(a) * (r - w), d.Z, cx + Math.cos(a) * (r + w), cy + Math.sin(a) * (r + w), d.Z); U.push((a - a0) * r, -1, (a - a0) * r, 1); R.push(C.r, C.g, C.b, C.r, C.g, C.b); if (i) I.push(o - 2, o - 1, o, o, o - 1, o + 1); } });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aC', new THREE.Float32BufferAttribute(R, 3)); g.setIndex(I);
    var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: yoU, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec3 aC; varying vec3 vC; varying vec2 vU; void main(){ vC=aC; vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'precision highp float; varying vec3 vC; varying vec2 vU; uniform float uT; void main(){ float d=abs(fract(vU.x*.8-uT*.25)-.5), a=smoothstep(.34,.24,d)*smoothstep(1.,.4,abs(vU.y)); gl_FragColor=vec4(vC,a*.38);\n#include <colorspace_fragment>\n}' })); m.renderOrder = -5; m.frustumCulled = false; kap.add(m);
  }
  function pusKur(D) { // öndeki yumuşak bulutlar: hızlı kayar, derinlik verir
    var g = new THREE.PlaneGeometry(1, 1), r = MV.rasgele(3);
    for (var i = 0; i < 13; i++) { var x = 6 + i * 15.5, y = (i % 2 ? 1 : -1) * (8.6 + r() * 1.4), en = D[0]; D.forEach(function (d) { if (Math.abs(d.x - x) < Math.abs(en.x - x)) en = d; }); var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uT: yoU.uT, uC: { value: new THREE.Color(en.renk).lerp(new THREE.Color('#4a2fb0'), .62) }, uF: { value: i * 3.7 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'precision highp float; varying vec2 vU; uniform float uT,uF; uniform vec3 uC; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ vec2 p=vU*2.-1.; vec2 q=p*vec2(2.6,1.3)+uF; float n=gr(q+uT*.03)*.55+gr(q*2.1-uT*.04)*.3+gr(q*4.3)*.15; float a=smoothstep(1.,.15,length(p))*smoothstep(.28,.78,n); gl_FragColor=vec4(uC*(.7+.7*n),a*.42);\n#include <colorspace_fragment>\n}' })); m.position.set(x, y, 7); m.scale.set(19, 7.5, 1); m.renderOrder = 60; kap.add(m); PUS.push(m); }
  }

  window.UO = {
    kur: async function (grup, D) { kap = grup; var L = [tozKur, izKur, yorungeler, function (d) { UO.yildizBas = dizilerKur(d); }, cisimlerKur, kuyrukluKur, pitirKur, pusKur]; for (var i = 0; i < L.length; i++) { await L[i](D); await MV.nefes(0); } },   // parça parça: giriş ekranında ilk dokunuş takılmasın
    toz: toz, patla: patla, iz: iz, cal: cal, nota: nota, soyle: soyle, K: K, get B() { return B; },
    /* gezegenin üstündeki kazanılmış yıldızlar (dizilerle aynı çizim) */
    kazanilan: function (i, x, y, z, o, dolu, a) { if (o <= .01) yM.setMatrixAt(UO.yildizBas + i, YOK); else koy(yM, UO.yildizBas + i, x, y, z, o, 0, dolu ? a : 0, 0); yM.setColorAt(UO.yildizBas + i, C.set(dolu ? '#ffd23a' : '#5d52b8')); },
    dokun: function (x, y, R) { // oyuncağa parmak: true = yakalandı
      for (var i = 0; i < B.length; i++) { var b = B[i]; if (!b.gor) continue; var dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d < b.r + .55) { d = d || 1; vur(b, dx / d || .7, dy / d || .7, 9, R); return true; } }
      if (T.e === 1 || T.e === 3) if (Math.hypot(T.x - x, T.y - y) < 1.2) { cal('gidik'); cal('gulme', { hiz: 1.5 }); patla(T.x, T.y, 8, ['#7be0b4', '#fff'], 6, .7); if (T.e === 1) T.t = 9; return true; } return false; },
    kuyrukluGel: function (R, G) { if (!K.var) kuyrukluGel(R, G); }, pitirGel: function () { T.bekle = 0; },
    guncelle: function (dt, t, R, G) {
      if (komboT > 0) komboT -= dt; yoU.uT.value += dt; tozlar(dt); iz(dt, R); diziler(dt, t, R); cisimler(dt, t, R, G); kuyruklu(dt, t, R, G); pitir(dt, t, R, G); yM.instanceMatrix.needsUpdate = dM.instanceMatrix.needsUpdate = dM.instanceColor.needsUpdate = true; if (yM.instanceColor) yM.instanceColor.needsUpdate = true;
      for (var i = 0; i < PUS.length; i++) PUS[i].visible = Math.abs(PUS[i].position.x - G.x) < G.en * .5 + 12;
      if (G.x < 34 && S() < dt * 14) { toz(0, G.x - G.en * .5 - 1, (S() - .5) * 20, -2, 6 + S() * 6, (S() - .5) * 1.5, .35 + S() * .5, S() < .5 ? '#ffb84a' : '#ff7a3a', 3.2, { sur: .1 }); }   // güneş rüzgârı
      if (G.x > 155 && S() < dt * 8) toz(1, G.x + (S() - .5) * G.en, 11, 1, -1 - S(), -2.2 - S() * 2, .4 + S() * .4, S() < .5 ? '#d8f8ff' : '#e0c8ff', 4, { sur: 0, don: 2 });                          // uzaktaki soğuk ışıltılar
    }
  };
})();
