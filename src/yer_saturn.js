/* Satürn: "Buz Halkası". Halkanın buzlarını ışık topuyla kırma. Sahibi: saturn.
   Düzlem XZ (y=0), Satürn ortada; açı t önden (+z) ölçülür: x=r·sin t, z=r·cos t. Kamera sabit yönlü, 44° yukarıdan. */
(function () {
  'use strict';
  var PI = Math.PI, V3 = THREE.Vector3, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, yak = function (a, b, h, dt) { return a + (b - a) * (1 - Math.exp(-h * dt)); };
  function sar(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  function yum(a, b, x) { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  var EGIM = 39 * PI / 180, RS = 3.2, RK = 11.3, AC = .88, DUVAR = 10.7, RB = [4.6, 5.5, 6.4, 7.7, 8.6], SB = [12, 14, 16, 18, 20], KUTU = 80, ZB = 4.4, SURE = 74, BR = .37, RAY = 7.05, TR = .62;
  var DONUS = [.28, .24, .2, .16, .12], RENK = ['#ffc65e', '#ff9cc8', '#b98cff', '#5cb4ff', '#5fe6cf'];
  var OZEL = { yildiz: '#ffd23a', cok: '#ff7ac0', kocaman: '#53e08a', uydu: '#ff9a3d', bomba: '#ff5a4a', kirinti: '#8fe6ff' };
  var kX = new THREE.Matrix4(), kQ = new THREE.Quaternion(), kE = new THREE.Euler(), kP = new V3(), kO = new V3(), kR = new THREE.Color(), kV = new V3(), Y1 = new V3(0, 1, 0);
  var KOYU = new THREE.Color('#2c58e6'), D = null;                                                      // kurulan her şey

  /* ---------- biçimler ---------- */
  /* yontulmuş buz: rastgele düzlemlerin yumuşak kesişimi; pahlı, yüzeyli, parlak */
  function buzGeo(tohum, en, boy, der, ay, keskin) {
    var rs = MV.rasgele(tohum), N = [], i, g = new THREE.IcosahedronGeometry(1, ay || 4), p = g.attributes.position, n = g.attributes.normal, v = new V3(), k = new V3(), top, w, d;
    [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(function (a) { N.push([new V3(a[0] + (rs() - .5) * .4, a[1] + (rs() - .5) * .3, a[2] + (rs() - .5) * .4).normalize(), .86 + rs() * .12]); });
    for (i = 0; i < 9; i++) { v.set(rs() * 2 - 1, rs() * 1.5 - .5, rs() * 2 - 1).normalize(); N.push([v.clone(), 1 + rs() * .16]); }
    for (i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize(); top = 0; k.set(0, 0, 0);
      N.forEach(function (q) { d = v.dot(q[0]) / q[1]; if (d <= 0) return; w = Math.pow(d, keskin || 26); top += w; k.addScaledVector(q[0], w / q[1]); });
      d = Math.pow(top, -1 / (keskin || 26)); v.multiplyScalar(d); p.setXYZ(i, v.x * en, v.y * boy, v.z * der); k.set(k.x / en, k.y / boy, k.z / der).normalize(); n.setXYZ(i, k.x, k.y, k.z);
    }
    MV.yumusakN(g); return g;
  }
  function yildizGeo(r, kal) {
    var P = [], N = 40, g, i, j, I = [], S = 5; P.push(0, 0, kal, 0, 0, -kal);
    for (j = 0; j < 3; j++) for (i = 0; i < N; i++) { var a = i / N * 2 * PI, u = .5 + .5 * Math.cos(a * S), R = r * (.52 + .48 * Math.pow(u, .85)), k = j === 1 ? 1 : .82, z = (j - 1) * -kal * .55; P.push(Math.sin(a) * R * k, Math.cos(a) * R * k, z); }
    for (i = 0; i < N; i++) { var b = (i + 1) % N, A = 2, B = 2 + N, C = 2 + 2 * N; I.push(0, A + b, A + i, 1, C + i, C + b, A + i, A + b, B + i, B + i, A + b, B + b, B + i, B + b, C + i, C + i, B + b, C + b); }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); MV.yumusakN(g); return g;
  }
  function isikDoku() {
    var c = document.createElement('canvas'), x, g; c.width = c.height = 64; x = c.getContext('2d'); g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.62)'); g.addColorStop(.6, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  }
  function hale(renk, boy, op) { var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: D.isik, color: renk, transparent: true, opacity: op == null ? 1 : op, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(boy); return s; }

  /* ---------- parça havuzları ---------- */
  function kivilcimKur() {
    var n = 520, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3), B = new Float32Array(n), L = [], i;
    for (i = 0; i < n; i++) L.push({ o: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, b: 0, r: 1, g: 1, m: 1, sur: 1 });
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('boy', new THREE.BufferAttribute(B, 1));
    var m = new THREE.ShaderMaterial({ uniforms: { uE: MV.ekranOlcu }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float boy; attribute vec3 color; uniform vec2 uE; varying vec3 vC; void main(){ vC=color; vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=boy*uE.x*projectionMatrix[1][1]/max(-q.z,.1)*min(2.,float(' + (MV.pc ? '1.5' : '2.') + ')); }',
      fragmentShader: 'varying vec3 vC; void main(){ vec2 p=abs(gl_PointCoord-.5)*2.; float d=length(p), y=max(0.,1.-d), k=pow(max(0.,1.-p.x*p.y*14.-d*.75),2.); gl_FragColor=vec4(vC*(y*y*.7+k*.9),1.); }' });
    var a = new THREE.Points(g, m), son = 0; a.frustumCulled = false; a.renderOrder = 30;
    return { ag: a, at: function (x, y, z, hiz, renk, boy, sure, yuk) {
      var p = L[son = (son + 1) % n], a = Math.random() * 6.283, h = hiz * (.35 + Math.random() * .75); kR.set(renk); p.x = x; p.y = y; p.z = z; p.vx = Math.cos(a) * h; p.vz = Math.sin(a) * h; p.vy = (yuk || 0) + (Math.random() - .3) * h * .8; p.s = p.sur = (sure || .6) * (.6 + Math.random() * .6); p.b = boy * (.6 + Math.random() * .7); p.r = kR.r; p.g = kR.g; p.m = kR.b;
    }, guncelle: function (dt) {
      for (var i = 0; i < n; i++) { var p = L[i]; if (p.s <= 0) { B[i] = 0; continue; } p.s -= dt; var k = Math.max(0, p.s / p.sur), f = Math.exp(-2.6 * dt); p.vx *= f; p.vy *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; B[i] = p.b * (k > .8 ? (1 - k) * 5 : k * 1.25); C[i * 3] = p.r; C[i * 3 + 1] = p.g; C[i * 3 + 2] = p.m; }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.boy.needsUpdate = true;
    }, sil: function () { L.forEach(function (p) { p.s = 0; }); } };
  }
  function kirikKur() {
    var n = 200, a = new THREE.InstancedMesh(buzGeo(77, 1, .8, .62, 1, 14), D.buzMat, n), L = [], i, son = 0; a.frustumCulled = false; a.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); MV.konturEkle(a, 4);
    for (i = 0; i < n; i++) L.push({ s: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, b: 0, dx: 0, dy: 0, a: 0, c: 0, sur: 1 });
    return { ag: a, at: function (x, y, z, vx, vz, hiz, renk, boy) {
      var i = son = (son + 1) % n, p = L[i], q = Math.random() * 6.283, h = hiz * (.4 + Math.random() * .8); p.x = x + Math.cos(q) * .4; p.y = y + Math.random() * .4; p.z = z + Math.sin(q) * .3; p.vx = vx + Math.cos(q) * h; p.vz = vz + Math.sin(q) * h; p.vy = 1.5 + Math.random() * h * .9; p.b = boy * (.5 + Math.random() * .8); p.dx = (Math.random() - .5) * 14; p.dy = (Math.random() - .5) * 14; p.a = p.c = q; p.s = p.sur = .7 + Math.random() * .6; a.setColorAt(i, kR.set(renk)); a.instanceColor.needsUpdate = true;
    }, guncelle: function (dt) {
      for (var i = 0; i < n; i++) { var p = L[i]; if (p.s > 0) { p.s -= dt; var f = Math.exp(-1.5 * dt); p.vx *= f; p.vz *= f; p.vy -= 5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.dx * dt; p.c += p.dy * dt; }
        var b = p.s > 0 ? p.b * Math.min(1, p.s / p.sur * 2.2) : 0; kX.compose(kP.set(p.x, p.y, p.z), kQ.setFromEuler(kE.set(p.a, p.c, 0)), kO.setScalar(b)); a.setMatrixAt(i, kX); } a.instanceMatrix.needsUpdate = true;
    }, sil: function () { L.forEach(function (p) { p.s = 0; }); } };
  }
  function halkaKur() {
    var g = new THREE.RingGeometry(.80, 1, 48, 1), L = [], i; g.rotateX(-PI / 2);
    for (i = 0; i < (MV.pc ? 7 : 3); i++) { var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.visible = false; m.renderOrder = 29; D.grup.add(m); L.push({ m: m, s: 0, b: 1, sur: 1 }); }
    return { at: function (x, z, boy, renk, sure) { var e = L[0], i; for (i = 1; i < L.length; i++) if (L[i].s < e.s) e = L[i]; e.s = e.sur = sure || .45; e.b = boy; e.m.material.color.set(renk); e.m.position.set(x, .3, z); e.m.visible = true; e.m.scale.setScalar(.01); },
      guncelle: function (dt) { L.forEach(function (e) { if (e.s <= 0) return; e.s -= dt; var k = 1 - Math.max(0, e.s / e.sur); e.m.scale.setScalar(e.b * (.2 + .8 * (1 - Math.pow(1 - k, 3)))); e.m.material.opacity = (1 - k) * (1 - k) * .9; if (e.s <= 0) e.m.visible = false; }); }, sil: function () { L.forEach(function (e) { e.s = 0; e.m.visible = false; }); } };
  }
  /* topun kuyruğu: düzlemde incelen şerit */
  function kuyrukKur() {
    var n = 26, g = new THREE.BufferGeometry(), P = new Float32Array(n * 6), C = new Float32Array(n * 6), I = [], X = [], i; for (i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); for (i = 0; i < n; i++) X.push({ x: 0, z: 0 });
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I);
    var a = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })), dolu = false, bir = 0, r1 = new THREE.Color(), r2 = new THREE.Color(); a.frustumCulled = false; a.renderOrder = 20;
    return { ag: a, sifirla: function () { dolu = false; }, guncelle: function (dt, x, z, en, alev, faz, altin) {
      var i; if (!dolu) { for (i = 0; i < n; i++) { X[i].x = x; X[i].z = z; } dolu = true; } bir += dt; while (bir > 1 / 60) { bir -= 1 / 60; var s = X.pop(); s.x = x; s.z = z; X.unshift(s); } X[0].x = x; X[0].z = z;
      for (i = 0; i < n; i++) { var A = X[Math.max(0, i - 1)], B = X[Math.min(n - 1, i + 1)], dx = A.x - B.x, dz = A.z - B.z, l = Math.hypot(dx, dz) || 1, k = 1 - i / (n - 1), w = en * (.25 + .75 * k) * (1 + (alev > .5 ? .22 * Math.sin(i * 1.7 - faz * 30) : 0)); dx /= l; dz /= l;
        P[i * 6] = X[i].x - dz * w; P[i * 6 + 1] = .12; P[i * 6 + 2] = X[i].z + dx * w; P[i * 6 + 3] = X[i].x + dz * w; P[i * 6 + 4] = .12; P[i * 6 + 5] = X[i].z - dx * w;
        if (alev > 1.5) r1.setHSL((i * .045 + faz * .8) % 1, 1, .55); else if (alev > .5) r1.set('#ffb02a').lerp(r2.set('#ff3a4a'), 1 - k); else if (altin) r1.set('#fff0a0').lerp(r2.set('#ff9a2a'), 1 - k); else r1.set('#c8f4ff').lerp(r2.set('#4a6cff'), 1 - k); r1.multiplyScalar(k * k * .85); for (var j = 0; j < 2; j++) { C[i * 6 + j * 3] = r1.r; C[i * 6 + j * 3 + 1] = r1.g; C[i * 6 + j * 3 + 2] = r1.b; } }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; } };
  }

  /* ---------- toplar ---------- */
  function topKur() {
    var g = new THREE.Group(), m = MV.boya({ yum: .2, isl: .5, ortam: false, u: { uAl: { value: 0 } }, desen: 'c=mix(R(255.,226.,96.),R(255.,250.,214.),smoothstep(-.5,.9,vNo.y+vNo.x*-.4)); c=mix(c,mix(R(255.,92.,40.),R(255.,214.,70.),smoothstep(-.7,.7,vNo.y)),uAl); vec2 e=vec2(abs(vNo.x)-.34,vNo.y-.12); float go=1.-ks(.0,length(e/vec2(.17,.27))-1.); c=mix(c,R(43.,21.,64.),go*step(0.,vNo.z)); c=mix(c,vec3(1.),(1.-ks(0.,length((vNo.xy*vec2(1.,1.)-vec2(vNo.x>0.?.30:-.38,.22))/vec2(.075,.09))-1.))*step(0.,vNo.z)); float ag=length(vec2(vNo.x,(vNo.y+.16)*1.4)); c=mix(c,R(150.,40.,70.),step(vNo.y,-.16)*(1.-ks(.20,ag))*step(0.,vNo.z)); vec2 yn=vec2(abs(vNo.x)-.60,vNo.y+.12); c=mix(c,R(255.,130.,120.),(1.-smoothstep(.06,.17,length(yn)))*.7*step(0.,vNo.z)); if(go>.5) duz=1.;' });
    var k = MV.parca(D.topGeo, m, 5); g.add(k); k.rotation.x = -EGIM; var h = hale('#8fdcff', 3.2, .55); h.renderOrder = 19; g.add(h); g.visible = false; D.grup.add(g);
    var ku = kuyrukKur(); ku.ag.visible = false; D.grup.add(ku.ag);
    return { g: g, k: k, h: h, ku: ku, al: m.userData.u.uAl, var: false, x: 0, z: 0, vx: 0, vz: 0, uz: 0, sapan: 0, delik: 0, ez: 0, kac: 0, dur: null, izS: 0 };
  }

  /* ---------- sahne ---------- */
  function gokKur() {
    var m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: D.zaman, uO: { value: 1.33 }, uSon: D.son }, vertexShader: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=vec4(position.xy,1.,1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uT,uO,uSon;' + MV.GLSL + `
      float fb(vec2 p){ return gr(p)*.5+gr(p*2.1+7.)*.27+gr(p*4.3+3.)*.15+gr(p*9.1)*.08; }
      vec3 S(float r,float g,float b){ return vec3(r,g,b)/255.; }
      void main(){ vec2 p=vU*vec2(uO,1.); vec2 w=vec2(fb(p*1.3+3.),fb(p*1.3+19.))-.5; float n=fb(p*1.1+w*1.7), m=fb(p*2.3-w*2.+11.);
        vec3 c=mix(S(22.,14.,66.),S(44.,32.,124.),smoothstep(-1.1,1.,p.y+.35*n)); float bd=exp(-pow((p.y-.35-.35*p.x+(n-.5)*.9)*1.9,2.));
        c=mix(c,S(112.,58.,184.),bd*smoothstep(.32,.68,n)*.75); c=mix(c,S(214.,92.,176.),bd*smoothstep(.52,.80,m)*.55); c=mix(c,S(52.,132.,214.),smoothstep(.5,.85,fb(p*1.5+31.+w))*.45*smoothstep(.4,-1.,p.y));
        float k=floor(n*7.+m*2.)/9.; c*=.93+.14*k; c+=uSon*.10*vec3(.9,.5,1.);
        for(int i=0;i<3;i++){ float f=float(i), o=9.+f*8.; vec2 q=p*o+f*17., h=floor(q), r=vec2(hs(h),hs(h+31.)); vec2 d=fract(q)-.2-.6*r; float s=step(.70-.08*f,hs(h+71.)), b=(.10-.022*f)*(.5+hs(h+9.)); float y=.6+.4*sin(uT*(1.+2.*r.x)+r.y*30.); float l=length(d); c+=s*y*(smoothstep(b,b*.2,l)*mix(vec3(1.,.93,.75),vec3(.75,.88,1.),r.x)+ (f<.5?smoothstep(.22,0.,abs(d.x)*9.+abs(d.y))+smoothstep(.22,0.,abs(d.y)*9.+abs(d.x)):0.)*step(.86,hs(h+5.))*.8); }
        c*=1.-.28*dot(vU*.72,vU*.72); gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
        #include <colorspace_fragment>
      }` });
    var a = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); a.frustumCulled = false; a.renderOrder = -100; D.grup.add(a); D.gokU = m.uniforms;
  }
  function diskKur() {
    var g = new THREE.RingGeometry(3.95, 9.35, 180, 1); g.rotateX(-PI / 2);
    D.diskU = { uT: D.zaman, uSup: { value: new THREE.Vector4(0, 0, 0, 0) }, uSon: D.son };
    var m = MV.boya({ saydam: true, cift: true, isl: 0, u: D.diskU, desen: `duz=1.; float r=length(p.xz), a=atan(p.x,p.z); float g1=gr(vec2(r*9.,3.)), g2=gr(vec2(r*31.,9.)), g3=gr(vec2(r*2.6,17.));
      float w=a+uT*.16; float t1=gr(vec2(sin(w)*r*1.6+20.,cos(w)*r*1.6+20.));
      c=mix(R(120.,88.,150.),R(206.,164.,170.),g1*.6+g3*.4); c=mix(c,R(246.,214.,176.),smoothstep(.55,.9,g3+g2*.25)); c*=.86+.22*t1;
      float al=.50+.28*g1-.16*g2; al*=smoothstep(3.95,4.25,r)*(1.-smoothstep(9.0,9.3,r)); al*=1.-.93*(smoothstep(6.74,6.84,r)*(1.-smoothstep(7.24,7.34,r))); // uydunun açtığı boşluk
      float go=length(vec2(p.x-.35*0.,0.)); { vec2 q=p.xz; float gl=step(dot(q,vec2(.70,-.71)),0.)*0.; }
      float gs=smoothstep(3.6,3.1,abs(dot(p.xz,vec2(.72,.69))))*step(0.,dot(p.xz,vec2(.69,-.72))); c=mix(c,c*vec3(.34,.26,.52),gs*.8);
      float pk=step(.93,hs(floor(vec2(w*r*2.2,r*6.))))*smoothstep(.5,.1,length(fract(vec2(w*r*2.2,r*6.))-.5)); c=mix(c,vec3(1.),pk*(.5+.5*sin(uT*3.+r*40.))*.8);
      vec3 gk=.5+.5*cos(6.283*((r-4.)/5.6*.95+vec3(.0,.67,.33))); gk=pow(gk,vec3(1.3)); float sv=uSup.x>0.?smoothstep(uSup.y,uSup.y+.5,r+.0):0.; sv=max(sv,uSon); gk=gk*(.72+.42*g1)*(.86+.22*t1)+.05; gk=mix(gk,vec3(1.,.97,.9),smoothstep(.66,.95,g2)*.45); c=mix(c,gk,sv); al=mix(al,(.80+.2*g3)*(1.-.75*(smoothstep(6.74,6.84,r)*(1.-smoothstep(7.24,7.34,r))))*smoothstep(3.95,4.25,r)*(1.-smoothstep(9.0,9.3,r)),sv);
      diffuseColor.a=al;` });
    m.depthWrite = false; var a = new THREE.Mesh(g, m); a.position.y = -.35; a.renderOrder = -5; D.grup.add(a); D.disk = a;
    /* halkanın çakılları: her kuşak kendi hızıyla döner */
    D.cakil = []; var cg = buzGeo(5, 1, .8, .8, 1, 14), rs = MV.rasgele(3); RB.forEach(function (R, i) { var n = Math.round(R * 11), s = new THREE.InstancedMesh(cg, D.cakilMat, n); for (var j = 0; j < n; j++) { var r = R + (rs() - .5) * 1.0, t = rs() * 6.283, b = .035 + .10 * rs() * rs(); if (Math.abs(r - RAY) < .3) r += .6; kX.compose(kP.set(Math.sin(t) * r, -.25 + rs() * .12, Math.cos(t) * r), kQ.setFromEuler(kE.set(rs() * 6, rs() * 6, 0)), kO.setScalar(b)); s.setMatrixAt(j, kX); s.setColorAt(j, kR.set(RENK[i]).lerp(kV2(rs), .4)); } s.frustumCulled = false; D.grup.add(s); D.cakil.push(s); });
  }
    function disHalka() {                                             // geniş, soluk dış halka: Feza'nın altından akar
    var g = new THREE.RingGeometry(10.9, 19, 120, 1); g.rotateX(-PI / 2);
    var m = MV.boya({ saydam: true, cift: true, isl: 0, u: { uT: D.zaman, uSon: D.son }, desen: `duz=1.; float r=length(p.xz), a=atan(p.x,p.z)+uT*.05; float g1=gr(vec2(r*3.1,3.)), g2=gr(vec2(r*9.,9.)), t1=gr(vec2(sin(a)*r*.9+20.,cos(a)*r*.9+20.)); c=mix(R(84.,120.,226.),R(176.,150.,244.),g1); c=mix(c,R(150.,232.,255.),smoothstep(.6,.95,g2)*.6);
      vec2 q=vec2(a*r*1.6,r*2.4), h=floor(q); float k=step(.80,hs(h)), l=length((fract(q)-.5-.3*(vec2(hs(h+3.),hs(h+8.))-.5))*vec2(1.,1.3)), b=.10+.16*hs(h+5.); float bz=k*(1.-smoothstep(b*.8,b,l)); c=mix(c,mix(R(120.,170.,240.),vec3(1.),smoothstep(.1,-.1,fract(q.y)-.5)),bz);
      float al=(.10+.26*smoothstep(.3,.8,g1)*(.5+t1))*smoothstep(10.9,12.4,r)*(1.-smoothstep(16.5,19.,r)); diffuseColor.a=max(al,bz*.75*smoothstep(10.9,12.,r)*(1.-smoothstep(17.,19.,r)))*smoothstep(-6.,3.,p.z);` });
    m.depthWrite = false; var a = new THREE.Mesh(g, m); a.position.y = -1.6; a.renderOrder = -8; D.grup.add(a);
  }
  var kBeyaz = new THREE.Color('#fff'); function kV2() { return kBeyaz; }
  function kalkanKur() {
    var g = new THREE.Group(), n = 30, A = 1, R = RK, y = .5;      // yay geometrisi: uv.x -1..1; genişlik köşede uA ile
    function yay(ic, dis, boy, uc) { return MV.supur(n, 12, function (t) { var a = (t * 2 - 1) * .17; return new V3(Math.sin(a) * (ic + dis) / 2, 0, Math.cos(a) * (ic + dis) / 2 - R); }, function (t) { var k = Math.abs(t * 2 - 1); return (dis - ic) / 2 * Math.sqrt(Math.max(.02, 1 - Math.pow(k, uc))); }, function (t) { var k = Math.abs(t * 2 - 1); return boy * Math.sqrt(Math.max(.02, 1 - Math.pow(k, uc))); }, function (t) { var a = (t * 2 - 1) * .17; return { x: new V3(Math.sin(a), 0, Math.cos(a)), y: Y1 }; }); }
    var m = D.kalkanMat = MV.boya({ yum: .1, isl: .9, u: { uVur: { value: 0 }, uT: D.zaman }, desen: 'float s=abs(vU.y*2.-1.); c=mix(R(64.,176.,255.),R(190.,246.,255.),smoothstep(-.2,.45,p.y)); c=mix(c,R(255.,138.,30.),step(.80,s)); c=mix(c,R(255.,210.,58.),step(.72,s)*step(s,.80)); float ci=step(.5,fract(vU.y*9.+.5)); c=mix(c,c*1.12+.03,ci*step(s,.72)); c=mix(c,vec3(1.),uVur*.8);' });
    var kab = MV.parca(yay(RK - .1, RK + .62, .42, 6), m, 6); g.add(kab); D.kalkan = kab;
    var par = hale('#8ff0ff', 1, .5); par.scale.set(5.6, 1.5, 1); par.position.y = -.1; g.add(par); D.kalkanPar = par;
    /* yıldız yuvaları: üç yıldız → alevli top */
    D.yuva = []; for (var i = 0; i < 3; i++) { var a = (i - 1) * .062, s = MV.parca(D.yildizGeo, MV.boya({ yum: .15, renk: '#3a4f9c', isl: .3 }), 3); s.position.set(Math.sin(a) * (R + .3), .46, Math.cos(a) * (R + .3) - R); s.rotation.x = -PI / 2 + .35; s.scale.setScalar(.5); g.add(s); D.yuva.push(s); }
    var kg = new THREE.CylinderGeometry(.1, .1, 1, 12); MV.yumusakN(kg); D.kayis = new THREE.InstancedMesh(kg, MV.boya({ renk: '#ff8a1e', yum: .12 }), 2); D.kayis.frustumCulled = false; MV.konturEkle(D.kayis, 3); D.grup.add(D.kayis);
    D.grup.add(g); D.kalkanG = g;
  }
  var ESYA = ['cok', 'kocaman', 'uydu', 'bomba', 'kirinti'];
  function birles(L) {                                              // [geo, x, y, z, ox, oy, oz, dönme z, renk] → tek ağ (köşe renkli)
    var P = [], N = [], C = [], I = []; L.forEach(function (q) { var g = q[0].clone(), b = P.length / 3; g.applyMatrix4(kX.compose(kP.set(q[1], q[2], q[3]), kQ.setFromEuler(kE.set(0, 0, q[7])), kO.set(q[4], q[5], q[6]))); kR.set(q[8]); var p = g.attributes.position, n = g.attributes.normal, i; for (i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(kR.r, kR.g, kR.b); } var x = g.index; if (x) for (i = 0; i < x.count; i++) I.push(b + x.getX(i)); else for (i = 0; i < p.count; i++) I.push(b + i); g.dispose(); });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); MV.yumusakN(g); return g;
  }
  function simge(tur) {                                             // buzun içindeki/düşen armağan
    var G = D.simgeGeo, L = [], i, a; if (!G[tur]) {
      if (tur === 'yildiz') G[tur] = D.yildizGeo;
      else if (tur === 'cok') G[tur] = birles([[-.31, -.2], [.31, -.2], [0, .32]].map(function (q) { return [D.kureGeo, q[0], q[1], 0, .31, .31, .31, 0, '#ffe25a']; }));
      else if (tur === 'kocaman') G[tur] = birles([[D.kureGeo, 0, 0, 0, .66, .2, .2, 0, '#3fb8ff'], [D.konGeo, -.72, 0, 0, .36, .42, .36, PI / 2, '#ff8a1e'], [D.konGeo, .72, 0, 0, .36, .42, .36, -PI / 2, '#ff8a1e']]);
      else if (tur === 'kirinti') G[tur] = birles([[D.kristalGeo, 0, 0, 0, .5, .5, .5, .3, '#8fe6ff']]);
      else if (tur === 'uydu') G[tur] = D.uyduGeo.clone().scale(.56, .56, .56);
      else { L.push([D.kureGeo, 0, 0, 0, .42, .42, .42, 0, '#ff4a48']); for (i = 0; i < 7; i++) { a = i / 7 * 2 * PI; L.push([D.konGeo, Math.sin(a) * .5, Math.cos(a) * .5, 0, .2, .24, .2, -a, '#ffc02e']); } G[tur] = birles(L); }
      if (!G[tur].attributes.dn) MV.yumusakN(G[tur]);
    }
    var g = new THREE.Group(); g.add(new THREE.Object3D()); return g;
  }
  async function kur(y) {
    D = { grup: y.grup, zaman: { value: 0 }, son: { value: 0 }, isik: isikDoku() };
    D.topGeo = new THREE.SphereGeometry(TR, 28, 20); D.kureGeo = new THREE.SphereGeometry(1, 20, 14); D.konGeo = new THREE.ConeGeometry(.8, 1.1, 16); D.yildizGeo = yildizGeo(.62, .26); D.kristalGeo = buzGeo(61, 1, .85, .8, 2, 14); D.uyduGeo = buzGeo(21, 1.15, .95, .9, 5, 9); [D.topGeo, D.kureGeo, D.konGeo].forEach(MV.yumusakN);
    var CAT = 'vec2 kq=p.xz*2.4+p.y*1.3; float ka=abs(gr(kq+3.)-.5), kb=abs(gr(kq*1.7+11.)-.5); float kc=max(1.-smoothstep(.02,.055,ka),(1.-smoothstep(.015,.04,kb))*.8);';
    var bd = CAT + 'float kr=step(3.,c.r); c.r-=4.*kr; float ay=gr(p.xy*vec2(2.2,5.)+p.z*3.); c=mix(c*vec3(.62,.66,.94),c,smoothstep(-.35,.25,p.y+.12*ay)); c=mix(c,vec3(1.),smoothstep(.16,.36,p.y+(ay-.5)*.24)*.50); float ck=abs(gr(p.xz*2.3+7.)-.5); c=mix(c,vec3(1.),(1.-smoothstep(.0,.028,ck))*.55*step(p.y,.22)); float pr=smoothstep(.72,.8,gr(p.xz*9.)); c=mix(c,vec3(1.),pr*.35); c=mix(c,R(30.,34.,96.),kc*kr*.95);';
    D.buzMat = MV.boya({ yum: .10, isl: .75, desen: bd }); D.cakilMat = MV.boya({ yum: .1, isl: .4 });
    D.altin = MV.boya({ yum: .14, isl: .9, desen: 'c=mix(R(255.,164.,30.),R(255.,232.,92.),smoothstep(-.5,.5,p.y));' }); D.renkli = MV.boya({ yum: .14, isl: .8 }); D.renkli.vertexColors = true; D.simgeGeo = {};
    D.uyduMat = MV.boya({ yum: .14, isl: .2, desen: 'c=mix(R(214.,150.,104.),R(255.,214.,160.),gr(p.xy*3.+p.z*2.)); for(int i=0;i<7;i++){ float f=float(i); vec3 q=normalize(vec3(sin(f*2.4),cos(f*1.7+.6),sin(f*3.9+1.))); float d=length(normalize(p)-q)/(.22+.12*sin(f*5.)); c=mix(c,c*vec3(.66,.52,.58),1.-ks(.9,d)); c=mix(c,R(255.,236.,200.),(1.-ks(.10,abs(d-1.)))*.6); }' });
    gokKur(); await MV.nefes();
    /* Satürn'ün kendisi */
    var G = null; if (window.GEZEGEN) try { G = GEZEGEN.olustur('saturn', { yaricap: RS, halka: false }); G.eksen.rotation.set(0, 0, 0); } catch (e) { MV.hata(e, 'saturn gezegen'); G = null; }
    if (!G) { var ks = MV.parca(new THREE.SphereGeometry(RS, 48, 32), MV.boya({ yum: .3, desen: 'float b=p.y/3.35; c=mix(R(217.,154.,78.),R(250.,224.,160.),.5+.5*sin(b*14.+gr(p.xz)*2.));' }), 7); G = { grup: new THREE.Group(), guncelle: function () { }, kipirt: function () { }, parla: function () { } }; G.grup.add(ks); }
    D.saturn = G; D.grup.add(G.grup); D.haleS = hale('#ffcf7a', 13, .30); D.haleS.renderOrder = -20; D.haleS.material.depthTest = false; D.grup.add(D.haleS); await MV.nefes();
    diskKur(); disHalka(); await MV.nefes();
    /* buzlar: üç biçim, tek malzeme */
    D.buz = [11, 29, 47].map(function (t) { var a = new THREE.InstancedMesh(buzGeo(t, 1, .46, BR, 4), D.buzMat, KUTU); a.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(KUTU * 3).fill(1), 3); a.frustumCulled = false; MV.konturEkle(a, 5); D.grup.add(a); return a; }); await MV.nefes();
    D.kir = kirikKur(); D.grup.add(D.kir.ag); D.kiv = kivilcimKur(); D.grup.add(D.kiv.ag); D.hal = halkaKur(); kalkanKur(); D.top = [topKur(), topKur(), topKur(), topKur()]; await MV.nefes();
    /* çoban uydu (boşlukta dolanır) ve süpüren büyük kardeşi */
    D.coban = MV.parca(D.uyduGeo, D.uyduMat, 5); D.coban.scale.setScalar(.5); D.grup.add(D.coban); D.dev = MV.parca(D.uyduGeo, D.uyduMat, 6); D.dev.visible = false; D.grup.add(D.dev);
    /* yan duvarlar: zıplatan mor buz kayaları */
    D.duvar = []; var dm = MV.boya({ yum: .12, isl: .6, desen: 'c=mix(R(118.,84.,206.),R(196.,160.,255.),smoothstep(-.5,.5,p.y)); c=mix(c,vec3(1.),smoothstep(.62,.80,p.y+gr(p.xz*3.)*.25)*.6);' }), dg = [buzGeo(91, 1.15, .95, 1.0, 3, 12), buzGeo(92, 1.0, 1.1, 1.1, 3, 12)];
    D.duvarAg = dg.map(function (g) { var a = new THREE.InstancedMesh(g, dm, 6); a.frustumCulled = false; MV.konturEkle(a, 6); D.grup.add(a); return a; });
    [-1, 1].forEach(function (s) { for (var i = 0; i < 6; i++) D.duvar.push({ position: new V3(s * (DUVAR + .75 + (i % 2) * .22), 0, 7.6 - i * 1.7), d: i * 1.3 + s, ez: 0, b: .74 + .10 * Math.sin(i * 2.2 + s), a: D.duvarAg[i % 2], n: (i >> 1) + (s > 0 ? 3 : 0) }); });
    D.engel = [new THREE.Object3D(), new THREE.Object3D()]; D.engelAg = new THREE.InstancedMesh(buzGeo(141, 1.1, .95, 1, 3, 11), MV.boya({ yum: .12, isl: .6, desen: CAT + 'float kr=c.r; c=mix(R(74.,46.,170.),R(150.,118.,255.),smoothstep(-.6,.6,vNo.y)); float g2=smoothstep(.02+.14*kr,.0,min(ka,kb*1.3)); c=mix(c,R(255.,236.,150.),g2*step(.1,kr));' }), 2); D.engelAg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(6), 3); D.engelAg.frustumCulled = false; MV.konturEkle(D.engelAg, 6); D.engelAg.visible = false; D.grup.add(D.engelAg);
    var ig = new THREE.TorusGeometry(1, .095, 8, 40); ig.rotateX(PI / 2); D.isaret = new THREE.InstancedMesh(ig, new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: .85, depthTest: false, depthWrite: false }), 3); D.isaret.frustumCulled = false; D.isaret.renderOrder = 40; for (var im = 0; im < 3; im++) D.isaret.setMatrixAt(im, new THREE.Matrix4().makeScale(1e-4, 1e-4, 1e-4)); D.grup.add(D.isaret);
    /* uzak uydular ve ön plan süsleri */
    D.uzak = []; if (window.GEZEGEN) [['titan', 1.5, -14.5, 1.5, -13], ['europa', .75, 13.5, 2, -13.5]].forEach(function (q) { try { var u = GEZEGEN.olustur(q[0], { yaricap: q[1], kalite: .7 }); u.grup.position.set(q[2], q[3], q[4]); D.grup.add(u.grup); D.uzak.push(u); } catch (e) { MV.hata(e, 'saturn uydu'); } });
    var om = MV.boya({ yum: .35, isl: 0, desen: 'c=mix(R(38.,24.,92.),R(86.,64.,168.),smoothstep(-.3,1.,vNo.y));' }); D.on = []; [[-10.6, 15.4, 1.7, 3], [10.7, 15.2, 1.5, 7], [-8.6, 16.2, .8, 5], [8.9, 16.1, .7, 9]].forEach(function (q, i) { var o = new THREE.Mesh(buzGeo(120 + i, 1.2, .8, 1, 3, 10), om); o.position.set(q[0], -.8, q[1]); o.scale.setScalar(q[2]); o.rotation.set(q[3], q[3] * 2, 0); D.grup.add(o); D.on.push(o); }); await MV.nefes();
    if (!MV.pc) { D.haleS.visible = D.kalkanPar.visible = D.cakil[2].visible = D.on[0].visible = D.on[1].visible = D.on[2].visible = D.on[3].visible = D.cakil[0].visible = D.cakil[1].visible = false; if (D.uzak[1]) D.uzak[1].grup.visible = false; D.coban.children[1].visible = false; D.yuva.forEach(function (s) { s.children[1].visible = false; }); }   // iPad: çizim sayısı
    ARMA(); D.y = y; basla(y);
  }
  function ARMA() { D.arma = {}; ['yildiz'].concat(ESYA).forEach(function (t) { D.arma[t] = []; for (var i = 0; i < (t === 'yildiz' ? 14 : t === 'bomba' ? 7 : t === 'kirinti' ? 10 : 5); i++) { var o = simge(t); o.visible = false; if (t !== 'bomba') { var h = hale(OZEL[t], 2.4, .5); o.add(h); h.visible = false; } D.grup.add(o); D.arma[t].push({ o: o, bos: true }); } });
    D.simAg = {}; for (var t in D.arma) { var a = D.simAg[t] = new THREE.InstancedMesh(D.simgeGeo[t], t === 'yildiz' ? D.altin : t === 'uydu' ? D.uyduMat : D.renkli, D.arma[t].length); a.frustumCulled = false; MV.konturEkle(a, 4); D.grup.add(a); } }
  function armaCiz() { for (var t in D.arma) { var L = D.arma[t], a = D.simAg[t], n = 0, i; for (i = 0; i < L.length; i++) if (!L[i].bos) { L[i].o.updateMatrix(); a.setMatrixAt(n++, L[i].o.matrix); } a.count = n; a.instanceMatrix.needsUpdate = true; } }
  function armaAl(t) { var L = D.arma[t]; for (var i = 0; i < L.length; i++) if (L[i].bos) { L[i].bos = false; L[i].o.visible = true; return L[i]; } return null; }
  function armaBirak(a) { if (a) { if (a.o.children[1]) a.o.children[1].visible = false; a.bos = true; a.o.visible = false; } }

  /* ---------- oyun durumu ---------- */
  var S = null;
  function basla(y) {
    var rs = y.rnd || Math.random, k = y.kademe | 0, i, b = 0; for (var t in D.arma) D.arma[t].forEach(armaBirak);
    S = { t: 0, evre: 'oyun', et: 0, a: 0, hedef: 0, av: 0, en: 1, enS: 1, kocaman: 0, alev: 0, yuva: 0, kirik: 0, buz: [], dus: [], dizi: 0, dalga: 0, kalan: KUTU, V: 8.4, V0: [7.6, 8.4, 8.6][k] + (y.zor || 0) * .22, seri: 0, son: 0, ders: null, dersOldu: {}, dersSon: -9, dersTop: 0, yav: 1, iska2: 0, hatir: 0, iz: [{ a: 0, g: 0 }, { a: 0, g: 0 }], sapma: .4, engel: [], engelT: 19 - k * 3, basladi: false, bekle: 1.1, sars: 0, kac: null, dev: null, cobanA: 2, bilgi: 0, sonVur: 0, ilkOzel: 0, el: false, iska: 0, elT: 0, komik: 0, yakala: 0, sonOlay: 0, say: { iska: 0, tutus: 0, esya: 0, enUzun: 0 }, bitti: false };
    RB.forEach(function (R, r) { for (var j = 0; j < SB[r]; j++) { var o = { r: r, j: j, can: 1, tur: null, arma: null, bic: Math.floor(rs() * 3), boy: 0, gir: .1 + r * .14 + rs() * .25, ez: 0, no: b, titre: 0, renk: new THREE.Color(RENK[r]) }; S.buz.push(o); b++; } }); esyaDag(y, S.buz.slice(), 0);
    D.top.forEach(function (t) { t.var = false; t.g.visible = t.ku.ag.visible = false; t.ku.sifirla(); }); D.son.value = 0; D.diskU.uSup.value.set(0, 9.6, 0, 0); D.dev.visible = false; D.engelAg.visible = false; D.kir.sil(); D.kiv.sil(); D.hal.sil(); D.saturn.parla(0); D.yuva.forEach(function (s) { s.children[0].material.color.set('#3a4f9c'); });
    topKoy(D.top[0]); if (y.ilerle) y.ilerle(0); buzCiz(0); kisiler(y);
  }
  function esyaDag(y, liste, dalga) {
    var rs = y.rnd || Math.random, k = y.kademe | 0, i; for (i = liste.length - 1; i > 0; i--) { var q = Math.floor(rs() * (i + 1)), u = liste[i]; liste[i] = liste[q]; liste[q] = u; }
    function dag(tur, kac, sec) { for (var i = 0; i < liste.length && kac > 0; i++) { var o = liste[i]; if (o.tur || (sec && !sec(o))) continue; o.arma = armaAl(tur); if (!o.arma) return; o.tur = tur; o.renk.set('#ffffff').lerp(kR.set(OZEL[tur]), .45); kac--; } }
    var dis = function (o) { return o.r >= 3; }, on = function (o) { return o.r === 4 && Math.abs(sar(aci(o))) < .75; }; if (!dalga) { dag('yildiz', 1, on); dag('bomba', 1, on); } dag('yildiz', 2, dis); dag('yildiz', 1); if (dalga % 2 === 0) { dag(k || dalga ? 'cok' : 'kocaman', 1, dis); dag('uydu', 1); } else dag('kocaman', 1, dis); dag('bomba', 1, dis); dag('bomba', 1);
    var kc = k ? [0, 22, 32][k] + dalga * 12 : Math.max(0, dalga - 1) * 10; for (i = 0; i < liste.length && kc > 0; i++) if (!liste[i].tur) { liste[i].can = 2; liste[i].cat = 0; kc--; }
  }
  /* halka seyrelince uydulardan yeni buz gelir (gerçekte de Enceladus buz püskürtüp halka besler) */
  function yeniDalga(y) { S.dalga++; var L = []; S.buz.forEach(function (o) { if (o.can > 0) return; o.can = 1; o.cat = 0; o.boy = 0; o.tur = null; o.ez = 1; o.renk.set(RENK[(o.r + S.dalga * 2) % 5]); o.gir = S.t + .15 + Math.abs(sar(aci(o) - PI)) * .28 + o.r * .06; L.push(o); }); esyaDag(y, L, S.dalga); S.kalan = KUTU; y.cal('buz', { guc: 1, hiz: .6 }); y.cal('kutla', { guc: .6 }); D.hal.at(0, 0, 11, '#bfe9ff', .8); D.saturn.kipirt(.7); S.sevin = 1.6; }
  function yon(r) { return D.y.kademe >= 2 && (r === 1 || r === 3) ? -1 : 1; }
  function aci(o) { return o.j / SB[o.r] * 2 * PI + (S ? S.t : 0) * DONUS[o.r] * yon(o.r) + o.r * .21; }
  function topKoy(t) { t.var = true; t.dur = 'kalkan'; t.vx = t.vz = 0; t.sapan = t.delik = t.uz = t.kac = 0; t.guc = false; t.yuk = 0; t.besle = 0; t.g.visible = t.ku.ag.visible = true; t.ku.sifirla(); t.buyuk = 1; }
  function canli() { var n = 0; for (var i = 0; i < D.top.length; i++) if (D.top[i].var) n++; return n; }

  /* ---------- kırma ---------- */
  function kir(y, o, vx, vz, sebep) {
    if (o.can <= 0 || o.boy <= 0) return; var a = aci(o), x = Math.sin(a) * RB[o.r], z = Math.cos(a) * RB[o.r], i;
    if (o.can === 2 && sebep === 'top') { o.can = 1; o.cat = 1; o.ez = 1; o.titre = .3; for (i = 0; i < 6; i++) D.kir.at(x, .2, z, 0, 0, 3.4, '#4f86e8', .22); D.kiv.at(x, .5, z, 3, '#bfe6ff', .5, .4); y.cal('buz', { guc: .7, hiz: .75 }); if (S.dersOldu.yakala && dersGerek(y, 'sert') && dersAcik()) dersBasla(y, 'sert', { yav: .5, sure: 3, yer: function () { if (o.can <= 0) return null; var q = aci(o); return { x: Math.sin(q) * RB[o.r], z: Math.cos(q) * RB[o.r], b: 1.15 }; }, tamam: function () { return o.can <= 0; } }); return; }
    o.can = 0; S.kalan--; var deger = S.seri >= 2 ? 2 : 1; S.kirik += S.evre === 'oyun' ? deger : 0; S.dizi++; S.sonOlay = S.t; var c = '#' + kR.copy(o.renk).getHexString(), say = S.evre === 'oyun' ? 9 : 5;
    for (i = 0; i < say; i++) D.kir.at(x, .2, z, vx * .28, vz * .28, 3.6, i % 5 ? c : '#ffffff', .40); for (i = 0; i < 8; i++) D.kiv.at(x, .4, z, 4.5, i % 2 ? (deger > 1 ? '#ffd23a' : c) : '#ffffff', .5 + .12 * deger, .55); D.hal.at(x, z, 1.5, c, .32);
    komsu(o, a); y.cal('buz', { guc: .8, hiz: 1 + Math.min(S.dizi, 14) * .035 + (deger - 1) * .12 }); if (S.evre === 'oyun') { if (y.say) y.say(deger, kP.set(x, .5, z)); if (y.ilerle) y.ilerle(S.kirik / D.hedef[2]); }
    if (S.evre === 'oyun' && S.t < 12 && o.r === 4 && (sebep === 'top' || sebep === 'alev')) [1, SB[4] - 1].forEach(function (d) { var q = S.buz[KUTU - SB[4] + (o.j + d) % SB[4]]; if (q.can > 0) kir(y, q, vx * .5, vz * .5, 'zincir'); });
    if (o.tur) { var tur = o.tur; if (tur === 'bomba') { armaBirak(o.arma); o.arma = null; S.pat = S.pat || []; S.pat.push({ x: x, z: z, s: .09 }); } else if (S.evre === 'oyun' && o.arma) { S.dus.push({ a: o.arma, tur: tur, x: x, z: z, t: 0, r: RB[o.r], aci: a, y: 0 }); if (o.arma.o.children[1]) o.arma.o.children[1].visible = true; o.arma = null; y.cal('ding', { guc: .6 }); } else { armaBirak(o.arma); o.arma = null; } }
  }
  function komsu(o, a) { S.buz.forEach(function (q) { if (q.can > 0 && Math.abs(q.r - o.r) <= 1 && Math.abs(sar(aci(q) - a)) < .5) q.titre = Math.max(q.titre, .22); }); }
  function patla(y, x, z) {
    D.hal.at(x, z, 4.2, '#ffb65a', .5); D.hal.at(x, z, 2.8, '#ffffff', .35); y.cal('patla', { guc: .9 }); sars(4); for (var i = 0; i < 26; i++) D.kiv.at(x, .5, z, 9, i % 3 ? '#ffb040' : '#ff5a7a', .9, .7);
    S.buz.forEach(function (o) { if (o.can <= 0) return; var a = aci(o), dx = Math.sin(a) * RB[o.r] - x, dz = Math.cos(a) * RB[o.r] - z, l = Math.hypot(dx, dz); if (l < 2.35) kir(y, o, dx / (l || 1) * 9, dz / (l || 1) * 9, 'patla'); }); D.saturn.kipirt(.4);
  }
  function sars(px) { if (window.KAMERA && KAMERA.it) KAMERA.it(px); }

  /* ---------- top ---------- */
  function hizla(t, V) { var l = Math.hypot(t.vx, t.vz) || 1; t.vx *= V / l; t.vz *= V / l; }
  function dondur(t, hx, hz, enCok) { var a = Math.atan2(t.vx, t.vz), b = Math.atan2(hx, hz), d = kis(sar(b - a), -enCok, enCok), l = Math.hypot(t.vx, t.vz); a += d; t.vx = Math.sin(a) * l; t.vz = Math.cos(a) * l; }
  /* ışın: bu yönde ilk canlı buz var mı (kalkandan nişan yardımı) */
  function isin(x, z, dx, dz) { for (var s = 1; s < 22; s += .45) { var X = x + dx * s, Z = z + dz * s, r = Math.hypot(X, Z); if (r < RS + TR || Math.abs(X) > DUVAR) return 0; var o = vurulan(r, Math.atan2(X, Z)); if (o) return o.tur ? 2 : 1; } return 0; }
  function vurulan(r, a) {
    for (var i = 0, k = 0; i < 5; i++) { if (Math.abs(r - RB[i]) < BR + TR * .8) { var ad = 2 * PI / SB[i], f = a - S.t * DONUS[i] * yon(i) - i * .21, j = Math.round(f / ad), d = Math.abs(f - j * ad) * RB[i]; j = ((j % SB[i]) + SB[i]) % SB[i]; var o = S.buz[k + j]; if (o.can > 0 && o.boy > .5 && d < PI * RB[i] / SB[i] * .88 + TR * .5) { o.d = f - Math.round(f / ad) * ad; return o; } } k += SB[i]; } return null;
  }
  function at(y, t, ofs) { t.ka = null;
    var a0 = Math.atan2(-t.x, -t.z), en = 1e9, iyi = null, k = 1 + (y.yardim || 0) - .5 * yum(12, 26, S.t) + (S.t - S.sonOlay > 2.2 ? 1.2 : 0), i; ofs = kis(ofs, -1, 1) * .82; for (i = -5; i <= 5; i++) { var a = a0 - ofs + i * .055 * k, v = isin(t.x, t.z, Math.sin(a), Math.cos(a)); if (!v) continue; var u = Math.abs(i) - (v - 1) * 1.5; if (u < en) { en = u; iyi = a; } }
    if (iyi == null) iyi = a0 - ofs; t.vx = Math.sin(iyi); t.vz = Math.cos(iyi); hizla(t, S.V); t.uz = 0; t.dur = null;
  }
  var yb = null, ybN = { x: 0, z: 0 };
  function yakinBuz(t) { var en = 1e9; S.buz.forEach(function (o) { if (o.can <= 0 || o.boy < .5) return; var a = aci(o), x = Math.sin(a) * RB[o.r], z = Math.cos(a) * RB[o.r], l = Math.hypot(x - t.x, z - t.z) + (z < 0 ? 3 : 0); if (l < en) { en = l; ybN.x = x; ybN.z = z; } }); return en < 1e8 ? ybN : null; }
  function topAdim(y, t, dt) {
    if (t.dur === 'kalkan') { t.x = Math.sin(S.a) * (RK - .78); t.z = Math.cos(S.a) * (RK - .78); return; } if (t.dur) return;
    t.uz += dt; var r = Math.hypot(t.x, t.z), n = Math.max(1, Math.ceil(S.V * dt * 1.3 / .22)), h = dt / n, disa = t.x * t.vx + t.z * t.vz > 0, a = Math.atan2(t.x, t.z), V = S.V * (S.alev > 0 ? 1.12 : 1) * (t.sapan ? 1.35 : 1);
    /* arkaya kaçan topu Satürn'ün çekimi savurur: çevresinden dolanıp öne döner */
    if (!t.sapan && t.z < -2.2 && r > 7) { t.sapan = t.x * t.vz - t.z * t.vx > 0 ? -1 : 1; t.delik = 4; y.cal('fuu', { guc: .7 }); D.saturn.kipirt(.35); }
    if (t.sapan) { var ta = t.sapan, tx = Math.cos(a) * ta, tz = -Math.sin(a) * ta, dr = kis((9.1 - r) * .5, -.7, .7); dondur(t, tx + Math.sin(a) * dr, tz + Math.cos(a) * dr, 7 * dt); if (t.z > 1.2) { t.sapan = 0; t.delik = 0; dondur(t, -t.x * .55, 11 - t.z, 1.2); } if (Math.random() < .5) D.kiv.at(t.x, .3, t.z, 1.5, '#ffd98a', .4, .4); }
    /* gizli yönlendirme: çocuğun yetişebileceği yere insin, uzun süre uzakta kalmasın */
    else if (S.t - S.sonOlay > 2.4 && r < 10.4 && (yb = yakinBuz(t))) dondur(t, yb.x - t.x, yb.z - t.z, 7 * dt);
    else if (t.uz > 1.5 && r > RS + 1) { if (t.ka == null) t.ka = S.a; var ka = etkin(y) ? kis(t.ka + S.sapma * yum(8, 22, S.t), -AC, AC) : (S.sapma < 0 ? -1 : 1) * .95; dondur(t, Math.sin(ka) * 15 - t.x, Math.cos(ka) * 15 - t.z, Math.min(7, (t.uz - 1.2) * 2.4) * dt); if (t.uz > 2.3) t.delik = Math.max(t.delik, 1); }
    else if (disa && t.z > 0 && r > [6.6, 7, 7][y.kademe | 0]) { var va = Math.atan2(t.x + t.vx / S.V * (RK - r) * 1.1, t.z + t.vz / S.V * (RK - r) * 1.1), li = AC - .06, gen = [.42, .48, .48][y.kademe | 0] + [.22, .26, .26][y.kademe | 0] * yum(10, 24, S.t) - .3 * (y.yardim || 0), ha = kis(etkin(y) ? kis(va, S.a - gen, S.a + gen) : va, -li, li); if (Math.abs(ha - va) > .01) dondur(t, Math.sin(ha) * RK - t.x, Math.cos(ha) * RK - t.z, ([2.4, 2.1, 2.1][y.kademe | 0] + 1.4 * (y.yardim || 0)) * dt + (Math.abs(va) > li ? 2.4 * dt : 0)); }
    if (!(Math.abs(t.x) < DUVAR + 3 && t.z > -14 && t.z < 20) || t.uz > 7) { t.x = Math.sin(S.a) * 9.4; t.z = Math.cos(S.a) * 9.4; t.vx = Math.sin(S.a); t.vz = Math.cos(S.a); t.sapan = 0; t.uz = 1; }
    hizla(t, V);
    for (var i = 0; i < n; i++) {
      t.x += t.vx * h; t.z += t.vz * h; r = Math.hypot(t.x, t.z); a = Math.atan2(t.x, t.z); var nx = t.x / r, nz = t.z / r, vr = t.vx * nx + t.vz * nz;
      if (r < RS + TR && vr < 0) { t.vx -= 2 * vr * nx; t.vz -= 2 * vr * nz; t.x = nx * (RS + TR + .02); t.z = nz * (RS + TR + .02); D.saturn.kipirt(1, kV.set(nx * RS, 0, nz * RS)); y.cal('boing', { guc: .8 }); D.hal.at(t.x, t.z, 2, '#ffe2a0', .4); t.ez = 1; if (S.ilkSat == null) S.ilkSat = 1; }
      if (Math.abs(t.x) > DUVAR - TR && t.x * t.vx > 0 && !t.sapan) { t.vx *= -1; t.vz += (t.z > 3 ? -.12 : .12) * S.V; duvarVur(y, t); }
      if (Math.abs(t.x) > DUVAR + 2) t.x = kis(t.x, -DUVAR, DUVAR);
      if (!t.sapan && Math.hypot(t.x - D.coban.position.x, t.z - D.coban.position.z) < TR + .5) { var cx = t.x - D.coban.position.x, cz = t.z - D.coban.position.z, cl = Math.hypot(cx, cz) || 1, cv = (t.vx * cx + t.vz * cz) / cl; if (cv < 0) { t.vx -= 2 * cv * cx / cl; t.vz -= 2 * cv * cz / cl; y.cal('ding', { guc: .8, hiz: 1.3 }); S.cobanEz = 1; D.hal.at(t.x, t.z, 1.8, '#ffc98a', .35); } }
      engelVur(y, t);
      if (r < 9.6) { var o = vurulan(r, a); if (o) { var del = S.alev > 0 || t.delik > 0, sert = o.can === 2; kir(y, o, t.vx, t.vz, del ? 'alev' : 'top'); t.ez = 1; if (del) { if (t.delik > 0) { t.delik--; if (!t.delik && t.guc) t.guc = false; } } else yansit(t, o, r, a, nx, nz); if (S.t - S.sonVur > .12 && !del) { S.sonVur = S.t; if (window.ZAMAN && ZAMAN.don && !sert) ZAMAN.don(.018); } } }
      if (vr > 0 && r > RK - TR - .1 && r < RK + .35 && t.z > 0) { var da = sar(a - S.a), yr = [.215, .205, .205][y.kademe | 0] * S.enS + .035 + .05 * (y.yardim || 0); if (Math.abs(da) < yr) { tut(y, t, da / yr); return; } }
      if (r > RK + 1.4 && t.z > 0) { kacti(y, t, a); return; }
    }
  }
  /* ---------- dersler: yeni kural ilk gelişinde oyun yavaşlar, yapılacak yer altın halkayla parlar, el gösterir ---------- */
  function dersGerek(y, ad) { if (S.dersOldu[ad]) return false; var K = window.KAYIT && KAYIT.yer ? KAYIT.yer('saturn') : null; return !K || !(K.oyun >= 2) || !(K.yildiz && K.yildiz[y.kademe | 0]); }
  function dersAcik() { return !S.ders && S.evre === 'oyun' && S.t - S.dersSon > 8 && S.dersTop < 16 && S.t < SURE - 5; }
  function dersBasla(y, ad, o) { S.dersOldu[ad] = 1; S.ders = { ad: ad, t: 0, yav: o.yav || .4, sure: o.sure || 4, sabir: o.sabir, dok: 0, elT: 0, el: o.el, yer: o.yer, tamam: o.tamam }; if (ad === 'topla' && window.ANLATICI && ANLATICI.dikkat && !(ANLATICI.var && ANLATICI.var('saturn_topla'))) ANLATICI.dikkat('saturn'); else if (y.soyle && !(y.ilk && (ad === 'sert' || ad === 'kaya'))) /* ilk oyunda bu ikisi yalnız halkayla: söz kalabalığı olmasın */ y.soyle('saturn_' + ad, { oncelik: 2, hemen: true, omur: 1.5 }); if (o.el != null) elGit(y, typeof o.el === 'function' ? o.el() : o.el); }
  function dersAdim(y, dt) {
    var d = S.ders; if (d) { d.t += dt; S.dersTop += d.sabir ? 0 : dt; if (GIRDI.p.basili) { d.dok += dt; d.elT = 0; } else if ((d.elT += dt) > 3.6 && d.el != null) { d.elT = 0; elGit(y, typeof d.el === 'function' ? d.el() : d.el); } var ok = d.tamam(), top = d.sabir; if (top) d.yav = Math.hypot(top.x, top.z) > RK - 1.9 && !top.dur && Math.abs(sar((inis(top) || 0) - S.a)) > .13 * S.enS ? .004 : .3; var gitti = top && !ok && (!top.var || top.dur === 'kacti' || !top.dur && top.x * top.vx + top.z * top.vz <= 0); if (gitti) { S.dersOldu[d.ad] = 0; } if (ok || gitti || (d.sabir ? d.dok > 7 : d.t > d.sure) || S.evre !== 'oyun') { S.ders = null; S.dersSon = gitti ? S.t - 6.5 : S.t; if (y.elBitir) y.elBitir(); if (ok) { y.cal('kutla', { guc: .6 }); S.sevin = 1; D.hal.at(Math.sin(S.a) * RK, Math.cos(S.a) * RK, 3.4, '#ffd23a', .5); } } }
    S.yav = yak(S.yav, S.ders ? S.ders.yav : 1, S.ders && S.ders.yav < .1 ? 30 : 10, dt); return dt * S.yav;
  }
  function elY() { return Math.min(MV.boy - 150, KAMERA.ekran(kP.set(0, 0, RK)).y + 14); }   // el kızağın üstünde
  function elGit(y, a) { if (!y.el || GIRDI.p.basili || Math.abs(a - S.a) < .12) return; var ay = elY(), P = []; for (var i = 0; i <= 10; i++) P.push([aciPx(S.a + (a - S.a) * yum(.1, .8, i / 10)), ay]); y.el(P, { tur: 'surukle', sure: 1.3 }); }
  /* topun kalkan çizgisine ineceği açı (yan duvar sekmeleriyle) */
  function inis(t) { var x = t.x, z = t.z, vx = t.vx, vz = t.vz, h = .02, i; for (i = 0; i < 120; i++) { x += vx * h; z += vz * h; if (Math.abs(x) > DUVAR - TR && x * vx > 0) vx = -vx; if (x * x + z * z > (RK - TR) * (RK - TR)) return z > 0 ? kis(Math.atan2(x, z), -AC, AC) : null; } return null; }
  /* altın yanıp sönen halkalar: 0-1 topların ineceği yer, 2 dersin hedefi */
  function isaretler(y, dt) {
    var j = 0, i, nab = 1 + .14 * Math.sin(D.zaman.value * 9); for (i = 0; i < 2; i++) { var t = D.top[i], I = S.iz[i], r = Math.hypot(t.x, t.z), a = null; if (S.evre === 'oyun' && t.var && !t.dur && !t.sapan && r > 6.2 && t.x * t.vx + t.z * t.vz > 0) a = inis(t); if (a != null) { I.a = I.g < .05 ? a : yak(I.a, a, 14, dt); I.son = a; } I.g = yak(I.g, a != null ? 1 : 0, 12, dt); kP.set(Math.sin(I.a) * RK, .5, Math.cos(I.a) * RK); D.isaret.setMatrixAt(i, kX.compose(kP, kQ.setFromAxisAngle(Y1, 0), kO.setScalar(Math.max(1e-4, I.g * nab * .95)))); }
    var p = S.ders && S.ders.yer && S.ders.yer(), d = S.isT = yak(S.isT || 0, p ? 1 : 0, 12, dt); if (p) { S.isX = p.x; S.isZ = p.z; S.isB = p.b || 1; } kP.set(S.isX || 0, .9, S.isZ || 0); D.isaret.setMatrixAt(2, kX.compose(kP, kQ.setFromAxisAngle(Y1, 0), kO.setScalar(Math.max(1e-4, d * nab * (S.isB || 1) * (1 + .1 * nab))))); D.isaret.instanceMatrix.needsUpdate = true;
  }
  function kalkanDersi(y, t, ad) { var tu = S.say.tutus; dersBasla(y, ad, { yav: .3, sabir: t, el: function () { return inis(t) || 0; }, tamam: function () { return S.say.tutus > tu; } }); }
  function dersBak(y) {
    var i, t; if (!dersAcik() || S.t < 1.5) return;
    /* 1) kalkanı topun ineceği yere getir; üst üste iki kez kaçırana en çok iki hatırlatma */
    for (i = 0; i < 2; i++) { t = D.top[i]; if (t.var && !t.dur && !t.sapan && Math.hypot(t.x, t.z) > 7.4 && t.x * t.vx + t.z * t.vz > 0 && inis(t) != null) { if (dersGerek(y, 'yakala') || (S.iska2 >= 2 && S.hatir < 2)) { if (S.dersOldu.yakala) S.hatir++; S.iska2 = 0; kalkanDersi(y, t, 'yakala'); return; } } }
    /* 2) düşen armağan */
    if (S.dersOldu.yakala && (S.dersOldu.topla || !y.kademe && S.t > 14 || S.t > 26) && dersGerek(y, 'al')) for (i = 0; i < S.dus.length; i++) { var d = S.dus[i]; if (d.tur !== 'kirinti' && d.t >= 0 && d.r > 7.6 && d.r < 9.4) { var e0 = S.say.esya; dersBasla(y, 'al', { yav: .35, sure: 3.5, el: kis(sar(d.aci), -AC, AC), yer: function () { return S.dus.indexOf(d) < 0 ? null : { x: Math.sin(d.aci) * d.r, z: Math.cos(d.aci) * d.r, b: 1.1 }; }, tamam: function () { return S.say.esya > e0; } }); return; } }
  }
  /* gezen buz kayaları: halka ile kalkan arasında salınır, topu saptırır; üç vuruşta kırılıp beş buz saçar */
  function engeller(y, dt) {
    var ilkK = dersGerek(y, 'kaya'); if ((y.kademe | 0) && S.t > S.engelT && S.t < SURE - 4 && (!ilkK || dersAcik())) { var enc = ilkK ? 1 : [1, 2, 2][y.kademe | 0], e0 = null, i; for (i = 0; i < enc; i++) { if (!S.engel[i]) S.engel[i] = { can: 0 }; if (S.engel[i].can <= 0 && !e0) { e0 = S.engel[i]; e0.can = y.kademe > 1 ? 3 : 2; e0.t = 0; e0.ez = 0; e0.yan = i ? 1 : -1; y.cal('fuu', { guc: .5 }); } } S.engelT = S.t + (ilkK ? 10 : 7); if (ilkK && e0) { var c0 = e0; dersBasla(y, 'kaya', { yav: .5, sure: 4.5, can0: e0.can, yer: function () { return c0.can > 0 && c0.x != null ? { x: c0.x, z: c0.z, b: 1.6 } : null; }, tamam: function () { return c0.can < (y.kademe > 1 ? 3 : 2); } }); } }
    for (i = 0; i < 2; i++) { var e = S.engel[i], m = D.engel[i], gor = !!(e && e.can > 0); if (!gor) { m.scale.setScalar(1e-4); m.updateMatrix(); D.engelAg.setMatrixAt(i, m.matrix); continue; } e.t += dt; e.ez = Math.max(0, e.ez - dt * 4); var g = yum(0, 1.1, e.t), a = e.t < 1.1 ? e.yan * (1.35 - .63 * g) : e.yan * .72 * Math.cos((e.t - 1.1) * (.62 + .1 * (y.kademe | 0))), r = 14 - 3.9 * g; e.x = Math.sin(a) * r; e.z = Math.cos(a) * r; m.position.set(e.x, .2, e.z); m.rotation.set(e.t * .8, e.t * 1.1, 0); m.scale.setScalar((.52 + .09 * e.can) * (1 + e.ez * .25)); m.updateMatrix(); D.engelAg.setMatrixAt(i, m.matrix); D.engelAg.instanceColor.setX(i, kis((3 - e.can) / 2, 0, 1)); } D.engelAg.instanceMatrix.needsUpdate = D.engelAg.instanceColor.needsUpdate = true; D.engelAg.visible = true;
  }
  function engelVur(y, t) {
    for (var i = 0; i < S.engel.length; i++) { var e = S.engel[i], j; if (!(e.can > 0) || e.t < 1) continue; var dx = t.x - e.x, dz = t.z - e.z, l = Math.hypot(dx, dz) || 1, v = (t.vx * dx + t.vz * dz) / l; if (l > TR + .68 || v >= 0) continue; e.ez = 1; t.ez = 1; e.can -= S.alev > 0 ? 3 : 1; for (j = 0; j < 8; j++) D.kir.at(e.x, .3, e.z, 0, 0, 4, j % 2 ? '#7a5cff' : '#c9b8ff', .3); y.cal('buz', { guc: .8, hiz: .7 });
      if (e.can <= 0) { S.sonOlay = S.t; S.engelT = Math.max(S.engelT, S.t + 7); D.hal.at(e.x, e.z, 3, '#c9b8ff', .4); y.cal('patla', { guc: .6, hiz: 1.3 }); for (j = 0; j < 5; j++) { var m = armaAl('kirinti'); if (m) S.dus.push({ a: m, tur: 'kirinti', x: e.x, z: e.z, t: -j * .1, r: 8.8, aci: kis(Math.atan2(e.x, e.z) + (j - 2) * .16, -AC, AC), y: 0 }); } if (S.alev > 0) return; }
      t.vx -= 2 * v * dx / l; t.vz -= 2 * v * dz / l; return; }
  }
  function yansit(t, o, r, a, nx, nz) {
    var dr = r - RB[o.r], ed = PI * RB[o.r] / SB[o.r] * .88, dt = o.d * RB[o.r], rP = BR + TR * .8 - Math.abs(dr), tP = ed + TR * .5 - Math.abs(dt), vr = t.vx * nx + t.vz * nz, tx = nz, tz = -nx, vt = t.vx * tx + t.vz * tz;
    if (rP < tP + .12) { if (vr * dr < 0) vr = -vr; } else if (vt * dt < 0) vt = -vt; else if (vr * dr < 0) vr = -vr; var V = Math.hypot(vr, vt); if (Math.abs(vr) < V * .38) vr = (vr < 0 ? -1 : 1) * V * .38; t.vx = nx * vr + tx * vt; t.vz = nz * vr + tz * vt; hizla(t, S.V);
  }
  function duvarVur(y, t) { t.ez = 1; y.cal('boing', { guc: .6, hiz: 1.2 }); var e = null, m = 1e9; D.duvar.forEach(function (o) { var l = Math.hypot(o.position.x - t.x, o.position.z - t.z); if (l < m) { m = l; e = o; } }); if (e) e.ez = 1; for (var i = 0; i < 6; i++) D.kiv.at(t.x, .4, t.z, 3, '#d3b0ff', .5, .4); }
  function tut(y, t, ofs) {
    var f = y.k && y.k.feza; S.vur = 1; S.say.tutus++; S.iska2 = 0; S.dizi = 0; S.iska = 0; t.ez = 1; S.yayV = -5.5; D.kalkanMat.userData.u.uVur.value = 1; D.hal.at(t.x, t.z, 2.2, '#9ff0ff', .35); for (var i = 0; i < 9; i++) D.kiv.at(t.x, .4, t.z, 4, '#aef4ff', .55, .4); y.cal('carp', { guc: .55, hiz: 1.5 }); y.cal('hop', { guc: .5 });
    t.x = Math.sin(S.a + ofs * .17) * (RK - TR - .12); t.z = Math.cos(S.a + ofs * .17) * (RK - TR - .12); S.seri++; S.sapma = (Math.random() < .5 ? -1 : 1) * (.1 + .03 * (y.kademe | 0) + Math.random() * .25); at(y, t, ofs); t.guc = Math.abs(ofs) < (S.t < 12 ? .36 : .26); if (!t.guc && S.t < 12) t.delik = 1; if (t.guc) { t.delik = 2; S.say.tam = (S.say.tam || 0) + 1; D.hal.at(t.x, t.z, 3.2, '#ffd23a', .4); for (i = 0; i < 12; i++) D.kiv.at(t.x, .5, t.z, 7, '#ffd23a', .8, .5); y.cal('hop', { guc: .7, hiz: 1.5 }); S.sevin = Math.max(S.sevin || 0, .35); } if (y.basari) y.basari(); if (f && Math.abs(ofs) > .75) S.saskin = .7;
  }
  /* kaçırmanın bedeli: biriken buzun birazı saçılır; yarısı kalkanla geri toplanabilir */
  function sacil(y, a) {
    var n = S.t < 10 || !y.kademe ? 0 : Math.min(8, Math.max(3, Math.round(S.kirik * .05)), S.kirik), g = Math.min(5, Math.ceil(n * .5)), i, x = Math.sin(S.a) * RK, z = Math.cos(S.a) * RK, ilk = dersGerek(y, 'topla'); if (!n || ilk && S.t < 30 && (S.ders || S.t - S.dersSon < 5 || !S.dersOldu.yakala)) return; if (S.ders) ilk = false; if (S.t >= 30 && ilk && S.t - S.dersSon < 5) ilk = false; S.kirik -= n; S.say.sac = (S.say.sac || 0) + n; if (y.say) y.say(-n); if (y.ilerle) y.ilerle(S.kirik / D.hedef[2]); y.cal('buz', { guc: .8, hiz: .8 });
    for (i = 0; i < 10; i++) D.kir.at(x, .3, z, 0, -3, 5, '#9fe4ff', .3); if (S.yuva > 0) S.yuva--; S.alev = Math.min(S.alev, 0); D.yuva.forEach(function (s, i) { s.children[0].material.color.set(i < S.yuva ? '#ffd23a' : '#3a4f9c'); });
    for (i = 0; i < g; i++) { var m = armaAl('kirinti'); if (m) S.dus.push({ a: m, tur: 'kirinti', x: x, z: z, t: -i * .16, r: 9.2, aci: kis(S.a + (i - (g - 1) / 2) * .36, -AC, AC), y: 0 }); }
    /* neden: topun kaçtığı yerden kalkana kısa turuncu parlama */
    for (i = 0; i < 9; i++) { var ga = S.a + sar(a - S.a) * i / 8; D.kiv.at(Math.sin(ga) * (RK + .3), .5, Math.cos(ga) * (RK + .3), 1.2, '#ff8a3a', .7, .5); } D.hal.at(Math.sin(a) * RK, Math.cos(a) * RK, 2.6, '#ff7a3a', .5);
    if (ilk) { var e1 = S.say.kir || 0, hd = S.dus[S.dus.length - 1], son = function () { var q = null; S.dus.forEach(function (d) { if (d.tur === 'kirinti' && (!q || d.r > q.r)) q = d; }); return q; }; dersBasla(y, 'topla', { yav: .45, sure: 4.5, el: hd ? hd.aci : null, yer: function () { var q = son(); return q && { x: Math.sin(q.aci) * q.r, z: Math.cos(q.aci) * q.r, b: .9 }; }, tamam: function () { return (S.say.kir || 0) > e1 + 1; } }); }
  }
  /* parmak son saniyelerde gerçekten oynadı mı: oynamayana gizli yardım yok */
  function elGoster(y) { if (y.el) { var ay = elY(), P = []; for (var i = 0; i <= 24; i++) { var a = Math.sin(i / 24 * PI * 2) * .5; P.push([aciPx(a), ay]); } y.el(P, { tur: 'surukle', sure: 2.6 }); } }
  function etkin(y) { return y.oto || S.dokundu && S.t - S.son < 2.2; }
  function kacti(y, t, a) {
    if (S.alev > 0 && canli() <= 1) { }
    if (canli() > 1) { t.var = false; t.g.visible = t.ku.ag.visible = false; y.cal('fuu', { guc: .4 }); for (var i = 0; i < 8; i++) D.kiv.at(t.x, .3, t.z, 3, '#c8f4ff', .5, .5); return; }
    S.dizi = 0; S.seri = 0; S.V0 = Math.max(y.kademe ? 8.4 : 7.6, S.V0 - .25); S.say.iska++; S.iska2++; sacil(y, a); S.sonOlay = S.t; t.dur = 'kacti'; t.kac = 0; S.kac = { t: 0, x: t.x, z: t.z, a: kis(a, -.95, .95), top: t }; S.saskin = 1.1; if (y.tokezle) y.tokezle(); y.cal('fuu', { guc: .7, hiz: .8 });
  }
  /* kaçan topu soldaysa Bilbo, sağdaysa Pırıl yakalayıp getirir */
  var evB = { x: -11.7, z: -2.6 }, evP = { x: 11.8, z: -2.6 };
  function dolan(x0, z0, x1, z1, q, o) { var r0 = Math.hypot(x0, z0), r1 = Math.hypot(x1, z1), a0 = Math.atan2(x0, z0), a1 = Math.atan2(x1, z1), r = r0 + (r1 - r0) * q + Math.sin(q * PI) * .6, a = a0 + (a1 - a0) * q; o.x = Math.sin(a) * r; o.z = Math.cos(a) * r; }
  var DO = { x: 0, z: 0 };
  function getir(y, dt) {
    var K = S.kac, t = K.top; dt *= 1.6; K.t += dt; if (!K.kim) { K.yan = K.a > S.a ? 1 : -1; K.kim = K.yan > 0 ? 'piril' : 'bilbo'; } var ev = K.yan > 0 ? evP : evB, gx = Math.sin(K.a) * 14.6, gz = Math.cos(K.a) * 14.6;
    if (K.t < .55) { t.x += t.vx * dt * .4; t.z += t.vz * dt * .4; dolan(ev.x, ev.z, gx, gz, yum(0, .55, K.t), DO); K.bx = DO.x; K.bz = DO.z; if (K.t > .35) { t.x = yak(t.x, K.bx, 14, dt); t.z = yak(t.z, K.bz - 1, 14, dt); } }
    else if (K.t < 1.15) { if (!K.al) { K.al = 1; y.cal('hop', { guc: .8 }); K.x = K.bx; K.z = K.bz; } var hx = Math.sin(S.a) * 13 + K.yan * 4.6, hz = Math.cos(S.a) * 13.6; if (Math.abs(hx) > 11) { hx = K.yan * (DUVAR + .6); hz = 2.6; } dolan(K.x, K.z, hx, hz, yum(.55, 1.15, K.t), DO); K.bx = DO.x; K.bz = DO.z; t.x = K.bx; t.z = K.bz - 1.3; }
    else { t.x = Math.sin(S.a) * (RK - .85); t.z = Math.cos(S.a) * (RK - .85); t.dur = 'kalkan'; S.bekle = .16; S.kac = null; S.don = { t: 0, x: K.bx, z: K.bz, kim: K.kim }; y.cal('firlat', { guc: .6 }); }
  }

  /* ---------- armağanlar ---------- */
  function dusenler(y, dt) {
    for (var i = S.dus.length - 1; i >= 0; i--) { var d = S.dus[i], o = d.a.o; d.t += dt; if (d.t < .45) { d.r += dt * .8; d.y = Math.sin(d.t / .45 * PI) * 1.6; } else { d.r += dt * (d.tur === 'kirinti' ? 2.6 : 5.0 + .02 * S.t); d.y = yak(d.y, .5, 8, dt); }
      var li = AC - .02; if (Math.abs(sar(d.aci)) > li) d.aci -= sar(d.aci) * Math.min(1, dt * (Math.abs(sar(d.aci)) > 1.8 ? 2.6 : 1.7)); d.x = Math.sin(d.aci) * d.r; d.z = Math.cos(d.aci) * d.r; if (d.z < 3 && d.r > 9.6 && Math.abs(sar(d.aci)) > 1.1) d.r = 9.6;
      if (d.r > RK - 1.6 && Math.abs(sar(d.aci - S.a)) < .24 * S.enS + .06) { S.dus.splice(i, 1); armaBirak(d.a); al(y, d); continue; } if (d.r > 17.5) { S.dus.splice(i, 1); armaBirak(d.a); continue; }
      o.position.set(d.x, .4 + d.y, d.z); o.rotation.set(-EGIM, 0, 0); if (d.tur === 'yildiz') o.rotateY(Math.sin(d.t * 5) * .7); else o.rotateZ(Math.sin(d.t * 5) * .2); o.scale.setScalar((d.tur === 'yildiz' ? 1.15 : 1.35) * Math.min(1, .7 + d.t * 1.2)); if (Math.random() < .25) D.kiv.at(d.x, .5, d.z, 1, OZEL[d.tur], .4, .4); }
  }
  function al(y, d) {
    var x = Math.sin(S.a) * RK, z = Math.cos(S.a) * RK, i; S.say.esya++; S.sonOlay = S.t; for (i = 0; i < 14; i++) D.kiv.at(x, .6, z, 6, OZEL[d.tur], .8, .6); D.hal.at(x, z, 2.8, OZEL[d.tur], .4); S.yayV = -4; S.sevin = 1.1;
    if (d.tur === 'kirinti') { S.kirik++; S.say.kir = (S.say.kir || 0) + 1; if (y.say) y.say(1, kP.set(x, .5, z)); S.say.esya--; }
    else if (d.tur === 'yildiz') { S.yuva++; y.cal('yildiz', { guc: .8, nota: S.yuva * 3 }); if (S.yuva >= 3) { S.yuva = 0; S.alev = 4.2; y.cal('kutla', { guc: .8 }); D.hal.at(x, z, 5, '#ff9a3d', .6); S.pir = 1.3; } D.yuva.forEach(function (s, i) { s.children[0].material.color.set(i < S.yuva || S.alev > 4.1 ? '#ffd23a' : '#3a4f9c'); }); }
    else if (d.tur === 'cok') { y.cal('tak', { guc: .8 }); y.cal('firlat', { guc: .7 }); for (i = 0; i < D.top.length && canli() < 3; i++) if (!D.top[i].var) { var t = D.top[i]; topKoy(t); t.x = Math.sin(S.a) * (RK - .8); t.z = Math.cos(S.a) * (RK - .8); at(y, t, i % 2 ? .75 : -.75); } }
    else if (d.tur === 'kocaman') { S.kocaman = 11; y.cal('tak', { guc: .9, hiz: .8 }); }
    else if (d.tur === 'uydu') uyduSal(y);
  }
  function uyduSal(y) { var say = [0, 0, 0, 0, 0], e = 0; S.buz.forEach(function (o) { if (o.can > 0) say[o.r] += o.can === 2 ? .5 : 1; }); for (var i = 1; i < 5; i++) if (say[i] > say[e]) e = i; S.dev = { t: 0, r: e, a: S.a, top: 0, a0: S.a }; D.dev.visible = true; y.cal('motor', { guc: .7 }); y.cal('firlat', { guc: .8, hiz: .7 }); if (!S.uyduSoz) { S.uyduSoz = 1; soyle(y, 'saturn_4'); } }
  function devAdim(y, dt) {
    var u = S.dev, R; if (!u) return; u.t += dt; var g = yum(0, .55, u.t); R = RK - 1 + (RB[u.r] - RK + 1) * g; var h = u.t < .55 ? 0 : 3.4; u.a += h * dt; u.top += h * dt; var x = Math.sin(u.a) * R, z = Math.cos(u.a) * R, c = u.top > 6.3 ? Math.max(0, 1 - (u.top - 6.3) * 1.6) : 1;
    D.dev.position.set(x, .55, z); D.dev.scale.setScalar(.86 * Math.min(1, .5 + u.t * 1.6) * c); D.dev.rotation.set(0, u.a + PI / 2, 0); D.dev.rotateZ(-u.top * R / 1.0); if (Math.random() < .8) D.kiv.at(x, .3, z, 2.6, '#ffe0b0', .5, .5);
    if (u.t > .4) S.buz.forEach(function (o) { if (o.can > 0 && o.r === u.r && Math.abs(sar(aci(o) - u.a)) * R < 1.5) kir(y, o, Math.cos(u.a) * 12, -Math.sin(u.a) * 12, 'uydu'); }); if (c <= 0) { S.dev = null; D.dev.visible = false; }
  }
  function soyle(y, k) { if (y.soyle) y.soyle(k); }

  /* ---------- büyük an: dev kuyruklu yıldız sekip bütün halkayı süpürür ---------- */
  function buyukBasla(y) {
    S.evre = 'buyuk'; D.engelAg.visible = false; S.et = 0; S.bn = 0; if (y.buyukAn) y.buyukAn(); S.dus.forEach(function (d) { armaBirak(d.a); }); S.dus = []; S.kocaman = 20; S.alev = 0; S.kac = null; S.dev = null; D.dev.visible = false;
    D.top.forEach(function (t, i) { if (i) { t.var = false; t.g.visible = t.ku.ag.visible = false; } }); var t = D.top[0]; if (!t.var) topKoy(t); t.dur = 'buyuk'; S.bx = t.x; S.bz = t.z; y.cal('inis', { guc: .6 }); S.yildizSay = S.kirik;
    S.buz.forEach(function (o) { if (o.can <= 0) { o.can = 1; o.boy = 0; o.gir = S.t + .3 + Math.abs(sar(aci(o))) * .32 + o.r * .07; } else { o.can = 1; o.gir = 0; } armaBirak(o.arma); o.arma = null; o.tur = null; o.renk.setHSL([.115, .06, .93, .78, .56][o.r], 1, .60); o.ez = 1; });
  }
  function buyukAdim(y, dt) {
    var t = D.top[0], q; S.et += dt * (S.bn === 2 ? 1 + .04 * (S.besle || 0) : 1); q = S.et; t.besle = yak(t.besle || 0, S.besle || 0, 9, dt); t.uz = 0; S.pir = 1;
    if (S.bn === 0) { var k = yum(0, 1.1, q), ya = q * 2.2; t.x = S.bx + (Math.sin(ya) * 1.2 - S.bx) * k; t.z = S.bz + (-.5 - S.bz) * k; t.yuk = 4.6 * k; t.buyuk = 1 + 1.6 * yum(.4, 1.9, q); D.saturn.parla(yum(.3, 1.8, q)); if (Math.random() < .9) { var a = Math.random() * 6.283; D.kiv.at(t.x + Math.cos(a) * 3, t.yuk, t.z + Math.sin(a) * 3, .5, '#ffd98a', .8, .5); } if (q > 2.1) { S.bn = 1; S.et = 0; S.bx = t.x; S.bz = t.z; y.cal('kuyruklu', { guc: .9 }); y.cal('fuu', { guc: 1, hiz: .6 }); } }
    else if (S.bn === 1) { var k1 = kis(q / 1.25, 0, 1), k2 = k1 * k1; t.x = S.bx + (Math.sin(S.a) * (RK - 1.4) - S.bx) * k2; t.z = S.bz + (Math.cos(S.a) * (RK - 1.4) - S.bz) * k2; t.yuk = 4.6 * (1 - k2); if (k1 >= 1) { S.bn = 2; S.et = 0; S.sup = S.a; S.supT = 0; y.cal('patla', { guc: 1 }); y.cal('carp', { guc: 1 }); D.hal.at(t.x, t.z, 9, '#ffffff', .6); D.hal.at(t.x, t.z, 5, '#ffd23a', .5); sars(4); S.yayV = -10; D.kalkanMat.userData.u.uVur.value = 1; for (var i = 0; i < 40; i++) D.kiv.at(t.x, .6, t.z, 12, i % 2 ? '#ffd23a' : '#ff8ad0', 1, .8); if (window.ZAMAN && ZAMAN.yavas) ZAMAN.yavas(.3, .35); } }
    else if (S.bn === 2) { var TA = 3.6, kk = kis(q / TA, 0, 1), top = 5 * PI * 2 * (.25 * kk + .75 * kk * kk) * .62, r = 10.8 - 6.4 * yum(.02, .96, kk), on = S.supT; S.supT = top; var ac = S.sup + top; t.x = Math.sin(ac) * r; t.z = Math.cos(ac) * r; t.yuk = 0; D.diskU.uSup.value.set(1, r - .6, 0, 0); if (kk > .04) S.buz.forEach(function (o) { if (o.can <= 0) return; if (RB[o.r] > r - 1.05) { var d = sar(aci(o) - ac); if (Math.abs(d) < .35 || RB[o.r] > r + 1.2) kir(y, o, Math.cos(ac) * 10 + Math.sin(ac) * 5, -Math.sin(ac) * 10 + Math.cos(ac) * 5, 'uydu'); } }); for (var j = 0; j < 3; j++) { kR.setHSL(Math.random(), 1, .65); D.kiv.at(t.x, .4, t.z, 4, '#' + kR.getHexString(), .9, .8); } if (kk >= 1) { S.bn = 3; S.et = 0; S.buz.forEach(function (o) { if (o.can > 0) kir(y, o, 0, 6, 'uydu'); }); D.saturn.kipirt(1.6); y.cal('kutla', { guc: 1 }); y.cal('patla', { guc: .8, hiz: .8 }); D.hal.at(0, 0, 11, '#7a5a30', .7); D.hal.at(0, 0, 9, '#8a4a78', .6); for (j = 0; j < 90; j++) { kR.setHSL(j / 90, 1, .65); D.kiv.at(0, 2, 0, 20, '#' + kR.getHexString(), 1.2, 1.4); } t.var = false; t.g.visible = t.ku.ag.visible = false; } }
    else { D.son.value = Math.min(1, q * 2); if (Math.random() < .7) { var b = Math.random() * 6.283, rr = 4.5 + Math.random() * 4.5; kR.setHSL((rr - 4) / 5.6 * .95 % 1, 1, .7); D.kiv.at(Math.sin(b) * rr, .1, Math.cos(b) * rr, 1, '#' + kR.getHexString(), .8, 1, 3); } if (q > 2.6 && !S.bitti) { S.bitti = true; S.evre = 'son'; if (y.bitti) y.bitti({ yildiz: yildizHesap(), skor: S.yildizSay }); } }
  }
  var HEDEF = [[80, 215, 400], [80, 190, 620], [70, 165, 640]]; function yildizHesap() { var p = S.yildizSay || S.kirik, H = D.hedef; return p >= H[2] ? 3 : p >= H[1] ? 2 : 1; }

  /* ---------- karakterler ---------- */
  function kisiler(y) {
    var k = y.k || {}; if (k.feza) { k.feza.grup.visible = true; k.feza.grup.scale.setScalar(FB); } if (k.bilbo) { k.bilbo.grup.visible = true; k.bilbo.grup.scale.setScalar(1.95); } if (k.piril) { k.piril.grup.visible = true; k.piril.grup.scale.setScalar(1.85); } S.elY = null;
  }
  var bak = new V3();
  function kisiAdim(y, dt) {
    var k = y.k || {}, f = k.feza, b = k.bilbo, p = k.piril, t = onemli(), i; bak.set(t ? t.x : 0, 1, t ? t.z : 0); S.saskin = Math.max(0, (S.saskin || 0) - dt); S.sevin = Math.max(0, (S.sevin || 0) - dt); S.pir = Math.max(0, (S.pir || 0) - dt); var kut = S.evre === 'son' || S.evre === 'buyuk' && S.bn === 3;
    /* yaylı kalkan: topla geri çekilir, sonra yerine sıçrar */
    S.yay = S.yay || 0; S.yayV = S.yayV || 0; S.yayV += (-260 * S.yay - 17 * S.yayV) * dt; S.yay += S.yayV * dt; S.sal = yak(S.sal || 0, kis(S.av * .20, -.75, .75), 9, dt); var R = RK - S.yay * 1.6, ax = Math.sin(S.a), az = Math.cos(S.a);
    D.kalkanG.position.set(ax * R, 0, az * R); D.kalkanG.rotation.y = S.a; D.kalkan.scale.set(S.enS, 1, 1); 
    if (f) {
      var g = f.grup, don = -Math.atan(Math.tan(S.a) * Math.sin(EGIM)); if (kut) { f.anim('sevin4'); f.duygu('mutlu'); } else { f.anim('tutun', { don: kis(-S.sal * 1.3, -1, 1) }); f.duygu(S.saskin > 0 ? 'saskin' : S.sevin > 0 ? 'mutlu' : 'odak'); }
      g.rotation.set(-EGIM * .80, 0, 0); g.rotateZ(don); f.bakis(bak.x, 1.5, bak.z);
      f.guncelle(dt, 0, 0); if (f.itis) f.itis(kis(Math.abs(S.av) * .5 + .15, 0, 1));
      /* eller kalkanın tutamaklarına gelsin */
      g.updateMatrixWorld(true); f.elKonum('L', kP); f.elKonum('R', kO); kP.add(kO).multiplyScalar(.5); if (g.parent) g.parent.worldToLocal(kP); kP.sub(g.position); if (kut) { S.elY.y += 0; kP.copy(S.elY); } if (kut) { S.poz = Math.min(1, (S.poz || 0) + dt * 1.1); } else if (!S.elY) S.elY = kP.clone(); else S.elY.copy(kP); g.position.set(ax * (R + .72) - kP.x, .05 - kP.y, az * (R + .72) - kP.z ); if (!kut) { kV.set(0, -.62 - .75 * Math.abs(S.a), 0).applyQuaternion(g.quaternion); g.position.add(kV); /* kameraya doğru: kalkan ve arkadaşlar yüzünü hiç örtmesin */ kV.copy(MV.ctx.kamera.position); D.grup.worldToLocal(kV).sub(g.position).normalize(); g.position.addScaledVector(kV, 2.4); g.updateMatrixWorld(true); }
      D.kayis.visible = !kut; for (i = 0; i < 2 && !kut; i++) { f.elKonum(i ? 'R' : 'L', kP); D.grup.worldToLocal(kP); var bo = (kP.x - ax * R) * Math.cos(S.a) - (kP.z - az * R) * Math.sin(S.a); kO.set(ax * (R + .3) + Math.cos(S.a) * bo, .1, az * (R + .3) - Math.sin(S.a) * bo); kV.subVectors(kP, kO); var kl = kV.length() || 1; kQ.setFromUnitVectors(Y1, kV.multiplyScalar(1 / kl)); kP.addScaledVector(kV, -kl / 2); kX.compose(kP, kQ, kO.set(1, kl + .1, 1)); D.kayis.setMatrixAt(i, kX); } D.kayis.instanceMatrix.needsUpdate = true; if (kut) { var pz = yum(0, 1, S.poz), bx = S.poz0 || (S.poz0 = { x: g.position.x, y: g.position.y, z: g.position.z }); g.position.set(bx.x * (1 - pz), bx.y + (.4 - bx.y) * pz + Math.sin(pz * PI) * 2, bx.z + (12.4 - bx.z) * pz); g.rotation.set(-EGIM * .8, 0, 0); g.rotateY(pz * PI * 2); g.scale.setScalar(FB + 1.0 * pz); D.kalkanG.scale.setScalar(Math.max(.001, 1 - pz * 1.6)); } else D.kalkanG.scale.setScalar(1);
    }
    if (b) { var B = b.grup, K = S.kac && S.kac.kim === 'bilbo' ? S.kac : null; if (K) { B.position.set(K.bx || evB.x, .2, K.bz || evB.z); b.anim('itis', { guc: 1, egim: .3 }); B.rotation.set(-EGIM * .6, 0, 0); B.rotateY(K.t < .55 ? 1.0 : (K.x > 0 ? -.8 : .5)); b.duygu('odak'); }
      else if (S.don && S.don.kim === 'bilbo') { S.don.t += dt; var q = yum(0, .8, S.don.t); dolan(S.don.x, S.don.z, evB.x, evB.z, q, DO); B.position.set(DO.x, .2, DO.z); b.anim('itis', { guc: .8 }); B.rotation.set(-EGIM * .6, 0, 0); B.rotateY(-1); if (q >= 1) S.don = null; }
      else { var pb = yum(.25, 1, S.poz || 0); B.position.set(evB.x + (-4.0 - evB.x) * pb, .15 + Math.sin(S.t * 1.7) * .12 + Math.sin(pb * PI) * 2, evB.z + (13.4 - evB.z) * pb); B.rotation.set(-EGIM * .75, 0, 0); B.rotateY(.45 * (1 - pb)); b.anim(kut ? 'sevin1' : S.sevin > 0 ? 'sevin4' : S.dizi > 5 ? 'sevin1' : 'dur'); b.duygu(kut || S.sevin > 0 ? 'mutlu' : S.saskin > 0 ? 'saskin' : 'normal'); } b.bakis(bak.x, 1, bak.z); b.guncelle(dt, 0, 0); }
    if (p) { var P = p.grup; var pp = yum(.35, 1, S.poz || 0); P.position.set(evP.x + (5.6 - evP.x) * pp, .4 + Math.sin(S.t * 2.1 + 1) * .2 + Math.sin(pp * PI) * 2, evP.z + (12.2 - evP.z) * pp); var PK = S.kac && S.kac.kim === 'piril' ? S.kac : null, PD = S.don && S.don.kim === 'piril' ? S.don : null; if (PK) P.position.set(PK.bx || evP.x, .3, PK.bz || evP.z); else if (PD) { PD.t += dt; var pq = yum(0, .8, PD.t); dolan(PD.x, PD.z, evP.x, evP.z, pq, DO); P.position.set(DO.x, .3, DO.z); if (pq >= 1) S.don = null; }
      P.rotation.set(-EGIM * .75, 0, 0); P.rotateY(-.5 * (1 - pp)); p.anim(PK || PD ? 'itis' : kut ? 'sevin2' : S.pir > 0 ? 'sevin1' : 'dur'); p.duygu(kut || S.pir > 0 || S.sevin > 0 ? 'mutlu' : S.saskin > 0 ? 'saskin' : 'normal'); p.bakis(bak.x, 1, bak.z); p.guncelle(dt, 0, 0); if (S.pir > 0 && !kut && t) for (i = 0; i < 2; i++) { var u = Math.random(); D.kiv.at(evP.x - 1 + (t.x - evP.x + 1) * u, 1.5, evP.z - 1 + (t.z - evP.z + 1) * u, .8, i ? '#ffb040' : '#ff7ad0', .5, .35); } }
  }
  function onemli() { var e = null, m = -1e9; for (var i = 0; i < D.top.length; i++) { var t = D.top[i]; if (!t.var) continue; var r = Math.hypot(t.x, t.z), v = (t.x * t.vx + t.z * t.vz) / (r || 1), u = v > 0 && t.z > 0 && !t.sapan ? 100 - (RK - r) / Math.max(1, v) : r * .01; if (u > m) { m = u; e = t; } } return e; }

  /* ---------- çizim ---------- */
  function buzCiz(dt) {
    var i, o, c = [0, 0, 0]; for (i = 0; i < S.buz.length; i++) { o = S.buz[i]; var a = aci(o), R = RB[o.r], w = PI * R / SB[o.r] * .90, m = D.buz[o.bic]; o.ez = Math.max(0, o.ez - dt * 4); o.titre = Math.max(0, o.titre - dt); if (o.can > 0 && S.t > o.gir) o.boy = Math.min(1, o.boy + dt * 3.2);
      if (o.can <= 0) continue; var b = o.boy, g = b >= 1 ? 1 : b * (1 + 1.1 * Math.sin(b * PI) * (1 - b)), tt = o.titre > 0 ? Math.sin(S.t * 70 + i) * o.titre * .22 : 0, kal = o.can === 2 ? 1.16 : 1; R += tt; var x = Math.sin(a) * R, z = Math.cos(a) * R, yy = Math.sin(S.t * 1.3 + i * 1.7) * .05;
      if (g > 0) { kX.compose(kP.set(x, yy + (1 - g) * -1.2, z), kQ.setFromAxisAngle(Y1, a), kO.set(w * g * (1 + o.ez * .08), kal * g * (1 - o.ez * .2), kal * g * (1 + o.ez * .1))); var n = c[o.bic]++; m.setMatrixAt(n, kX); kR.copy(o.can === 2 ? KOYU : o.renk); if (o.cat && o.can === 1) kR.r += 4; m.setColorAt(n, kR); }
      if (o.arma) { var q = o.arma.o; q.position.set(x, .62 * g + yy, z + .12); q.rotation.set(-EGIM, 0, 0); q.rotateZ(Math.sin(S.t * 2.4 + i) * .16); q.scale.setScalar(g * (o.tur === 'yildiz' ? .92 : 1.0) * (o.tur === 'bomba' ? 1 + .10 * Math.sin(S.t * 6 + i) : 1)); } }
    for (i = 0; i < 3; i++) { D.buz[i].count = c[i]; D.buz[i].instanceMatrix.needsUpdate = true; D.buz[i].instanceColor.needsUpdate = true; }
  }
  function topCiz(dt) { D.top.forEach(function (t) { if (!t.var) return; var al = S.evre === 'buyuk' ? 2 : S.alev > 0 ? 1 : 0, gu = t.guc && t.delik > 0, b = (t.buyuk || 1) * (1 + .07 * (t.besle || 0)); t.ez = Math.max(0, t.ez - dt * 5); t.al.value = yak(t.al.value, al ? 1 : 0, 10, dt); t.g.position.set(t.x, .45 + (t.yuk || 0), t.z); t.k.scale.set(b * (1 + t.ez * .22), b * (1 - t.ez * .2), b); t.h.scale.setScalar((al ? 5.6 : gu ? 5 : 4.1) * b * (1 + .08 * Math.sin(S.t * 14))); t.h.material.color.set(al ? '#ff9a3a' : gu ? '#ffd23a' : '#8fdcff'); t.h.material.opacity = al ? .75 : .5; t.ku.ag.visible = t.dur !== 'kalkan'; if (t.dur === 'kalkan') t.ku.sifirla(); t.ku.ag.position.y = t.yuk || 0; t.ku.guncelle(dt, t.x, t.z, (al ? .80 : gu ? .70 : .56) * b, al, S.t, gu); if (al && Math.random() < .7) D.kiv.at(t.x, .4 + (t.yuk || 0), t.z, 2, Math.random() < .5 ? '#ffd23a' : '#ff6a3a', .55, .45); }); }

  /* parmak x'i → yay açısı: kameraya göre örnek tablo */
  var TAB = [], tabA = '';
  function tablo() { var K = MV.ctx.kamera, im = K.aspect.toFixed(3) + '|' + K.position.x.toFixed(2) + K.position.z.toFixed(2) + K.fov.toFixed(1); if (im === tabA) return; tabA = im; for (var i = 0; i <= 40; i++) { var a = (i / 20 - 1) * AC; kP.set(Math.sin(a) * RK, 0, Math.cos(a) * RK); D.grup.localToWorld(kP); kP.project(K); TAB[i] = (kP.x + 1) / 2 * MV.en; } }
  function pxAci(px) { tablo(); if (px <= TAB[0]) return -AC; for (var i = 1; i <= 40; i++) if (px <= TAB[i]) return ((i - 1 + (px - TAB[i - 1]) / (TAB[i] - TAB[i - 1])) / 20 - 1) * AC; return AC; }
  function aciPx(a) { tablo(); var i = kis((a / AC + 1) * 20, 0, 39.999), j = Math.floor(i); return TAB[j] + (TAB[j + 1] - TAB[j]) * (i - j); }

  /* ekran biçimine göre kadraj: dik ekranda daha tepeden, daha yakın, Feza daha iri */
  var kadA = '', FB = 2.0;
  function kadraj(y) {
    var im = MV.en + 'x' + MV.boy; if (im === kadA) return; kadA = im; tabA = ''; var dik = kis((1.15 - MV.en / MV.boy) / .4, 0, 1), ks = kis((760 - MV.boy) / 300, 0, 1) * (dik ? 0 : .3), E = 39 + 15 * dik, U = 36, zb = ZB + .9 - 2.2 * ks - .9 * dik, k = y.k || {};
    EGIM = E * PI / 180; AC = .88 - .12 * dik; DUVAR = 10.7 - .8 * dik; FB = 2 + .8 * dik; evB.x = -(DUVAR + 1.0); evP.x = DUVAR + 1.1;
    D.duvar.forEach(function (o, i) { o.position.x = (i < 6 ? -1 : 1) * (DUVAR + .75 + (i % 2) * .22); }); D.top.forEach(function (t) { t.k.rotation.x = -EGIM; });
    if (k.feza) k.feza.grup.scale.setScalar(FB); if (k.bilbo) k.bilbo.grup.scale.setScalar(1.95 + .45 * dik); if (k.piril) k.piril.grup.scale.setScalar(1.85 + .45 * dik);
    if (window.KAMERA && KAMERA.kur) KAMERA.kur({ fov: 30, konum: [0, Math.sin(EGIM) * U, zb + Math.cos(EGIM) * U], bak: [0, 0, zb], yay: 2, enAz: { en: 24.6 - 2.4 * dik, boy: 19.8 + 3 * ks } });
  }
  YER.tanim('saturn', {
    renk: { perde: '#e8b868', gok: '#241a63' }, muzik: 'saturn', karakter: ['feza', 'bilbo', 'piril'], sure: 88, hedefler: k => { const L = HEDEF[k | 0], b = UZAY.bayrak.zor, z = MV.kis(b != null ? b : KAYIT.yer('saturn').zor, -2, 6), c = 1 + z * (z < 0 ? .06 : .015); return L.map((h, i) => i ? Math.round(h * c) : h); },
    kur: kur,
    basla: function (y) { y.tanim.sure = 88;
      D.y = y; basla(y);
      kadA = ''; kadraj(y); tabA = '';
      if (y.buyukBasla) S.t = SURE - 5; D.hedef = y.hedefler;
    },
    goster: function (y) { S.goster = 2.6; S.bekle = 9; elGoster(y); soyle(y, 'saturn_yap'); },
    gosterBitti: function (y) { S.goster = 0; S.hedef = 0; S.bekle = .1; elGoster(y); },
    guncelle: function (y, dt) {
      if (!S) return; kadraj(y); var gdt = dt; if (S.evre === 'oyun' && !(S.goster > 0)) { dersBak(y); dt = dersAdim(y, dt); } var sabir = S.evre === 'oyun' && !(S.goster > 0) && !S.ilkAtis && !y.oto && !y.buyukBasla; S.bosT = (S.bosT || 0) + gdt; if (S.evre === 'oyun' && !(S.goster > 0) && !S.ders && S.bosT > 1.5 && canli() < 2 && D.top[0].dur === 'kalkan') sabir = true; if (sabir || S.ders) y.tanim.sure = 88 + (S.durT = (S.durT || 0) + gdt); S.t += sabir ? 0 : dt; /* ilk kaydırmaya dek halka da bekler */ D.zaman.value += dt; var i, on = S.a;
      if (S.goster > 0) { S.goster -= dt / (y.gosterHiz && y.evre === 'goster' ? y.gosterHiz : 1); var gf = kis((2.6 - S.goster) / 2.6, 0, 1); gf = yum(.14, .84, gf); S.hedef = pxAci(aciPx(0) + (aciPx(.5) - aciPx(0)) * (gf < .25 ? gf * 4 : gf < .75 ? 2 - gf * 4 : gf * 4 - 4)); if (S.goster <= 0) S.bekle = .1; }
      /* çocuk daha dokunmadıysa Feza ilk iki topu kendi karşılar: oyun kendini gösterir */
      else if (!S.dokundu && !y.oto && S.say.tutus < 0) { var gt = onemli(); if (gt && !gt.dur) S.hedef = yak(S.hedef, kis(Math.atan2(gt.x, Math.max(.5, gt.z)) + .05, -AC, AC), 9, dt); }
      S.a += kis((S.hedef - S.a) * (1 - Math.exp(-20 * gdt)), -4.2 * gdt, 4.2 * gdt); S.a = kis(S.a, -AC, AC); S.av = yak(S.av, (S.a - on) / Math.max(gdt, 1e-4), 18, gdt); S.en = S.kocaman > 0 ? 1.6 : 1.1 - .12 * yum(12, 40, S.t) - .07 * (y.kademe | 0) + .2 * (y.yardim || 0); S.enS = yak(S.enS, S.en, 7, dt); S.kocaman -= dt; if (S.alev > 0) { S.alev -= dt; if (S.alev <= 0) D.yuva.forEach(function (s, i) { s.children[0].material.color.set(i < S.yuva ? '#ffd23a' : '#3a4f9c'); }); }
      if (S.evre === 'oyun') {
        S.V0 += dt * (S.t < 14 ? .02 : .028 + .006 * (y.kademe | 0)); S.V = S.V0 + Math.min(S.seri, 26) * (y.kademe ? .13 : .07); for (i = 0; i < D.top.length; i++) { var t = D.top[i]; if (!t.var) continue; if (t.dur === 'kalkan') { S.bekle -= dt; if (S.bekle < -2.5 && !y.oto) { S.bekle = -.1 - .001; S.ipT = (S.ipT || 0) + 1; if (S.ipT % 2) elGoster(y); } topAdim(y, t, dt); if (S.bekle <= 0 && (y.oto || S.dokundu && S.t - S.son < .9)) { at(y, t, kis(-S.av * .3, -.5, .5)); y.cal('firlat', { guc: .7 }); S.yayV = -4;
          if (!S.ilkAtis) { S.ilkAtis = 1; y.cal('kutla', { guc: .6 }); S.sevin = 1.2; D.hal.at(t.x, t.z, 5, '#ffd23a', .6); S.alev = y.kademe ? 1.1 : 1.6; S.pir = 1.2; var hb = null, he = 9; S.buz.forEach(function (o) { var d = Math.abs(sar(aci(o) - S.a)); if (o.tur === 'bomba' && o.can > 0 && o.r >= 3 && d < he) { he = d; hb = o; } }); if (hb && he < 1) { var ba = aci(hb) + .06; t.vx = Math.sin(ba) * RB[hb.r] - t.x; t.vz = Math.cos(ba) * RB[hb.r] - t.z; hizla(t, S.V); } }
          } } else topAdim(y, t, dt); }
        if (y.kademe >= 2 && !S.iki && S.seri >= 5) S.iki = 1;   // ikinci top ancak üst üste 5 tutana gelir
        if (S.iki === 1 && S.t > 11 && canli() < 2 && D.top[0].var && !D.top[0].dur && (!dersGerek(y, 'iki') || dersAcik() && S.dersOldu.yakala)) { S.iki = 2; var t2 = D.top[1]; topKoy(t2); t2.x = Math.sin(S.a) * (RK - .8); t2.z = Math.cos(S.a) * (RK - .8); at(y, t2, .6); y.cal('firlat', { guc: .7 }); D.hal.at(t2.x, t2.z, 3, '#ffd23a', .5); if (dersGerek(y, 'iki')) { var u0 = S.say.tutus; dersBasla(y, 'iki', { yav: .5, sure: 4, yer: function () { return t2.var && Math.hypot(t2.x, t2.z) < 11 ? { x: t2.x, z: t2.z, b: 1.1 } : null; }, tamam: function () { return S.say.tutus >= u0 + 2; } }); } }
        if (S.kac) getir(y, dt); dusenler(y, dt); engeller(y, dt); devAdim(y, dt); if (S.pat) for (i = S.pat.length - 1; i >= 0; i--) { var p = S.pat[i]; p.s -= dt; if (p.s <= 0) { S.pat.splice(i, 1); patla(y, p.x, p.z); } }
        S.say.enUzun = Math.max(S.say.enUzun, S.t - S.sonOlay); if (S.t > 16 && S.bilgi === 0) { S.bilgi = 1; soyle(y, 'saturn_1'); } if (S.t > 44 && S.bilgi === 1) { S.bilgi = 2; soyle(y, (y.rnd ? y.rnd() : .3) < .5 ? 'saturn_2' : 'saturn_3'); }
        if (S.t > 36 && !S.balon && y.kesifBalonu) { S.balon = 1; S.by = S.a > 0 ? -1 : 1; S.ba = 0; S.bal = y.kesifBalonu(kV.set(S.by * 9, .8, 9)); if (S.bal) S.bal.hiz.set(0, 0, 0); }
        if (S.bal && y._balon === S.bal) { S.ba += dt; var ga = S.by * (.95 - S.ba * .15), gr = 11.0 + Math.sin(S.ba * 2) * .3; S.bal.grup.position.set(Math.sin(ga) * gr, .9, Math.cos(ga) * gr); if (Math.abs(ga - S.a) < .19 * S.enS) { y.kesifAl(); S.bal = null; S.sevin = 1.2; D.hal.at(Math.sin(ga) * gr, Math.cos(ga) * gr, 3, '#ffd23a', .5); } } else S.bal = null;
        if (S.kalan <= 28 && S.t < SURE - 6) yeniDalga(y); if (S.t > SURE && !S.kac) buyukBasla(y);
      } else if (S.evre === 'buyuk') buyukAdim(y, dt); else { D.son.value = 1; }
      S.cobanA += dt * .42; S.cobanEz = Math.max(0, (S.cobanEz || 0) - dt * 3); D.coban.position.set(Math.sin(S.cobanA) * RAY, .3, Math.cos(S.cobanA) * RAY); D.coban.rotation.set(S.t, S.cobanA, 0); D.coban.scale.setScalar(.5 * (1 + S.cobanEz * .4));
      D.kalkanMat.userData.u.uVur.value = Math.max(0, D.kalkanMat.userData.u.uVur.value - dt * 5); D.kalkanPar.material.opacity = .35 + .15 * Math.sin(S.t * 5) + D.kalkanMat.userData.u.uVur.value * .4;
      D.duvar.forEach(function (o, i) { o.ez = Math.max(0, o.ez - dt * 3); o.position.y = Math.sin(S.t * .9 + i) * .12; o.a.setMatrixAt(o.n, kX.compose(o.position, kQ.setFromAxisAngle(Y1, o.d), kO.setScalar(o.b * (1 + .28 * o.ez * Math.sin(o.ez * 9))))); }); D.duvarAg.forEach(function (a) { a.instanceMatrix.needsUpdate = true; });
      D.cakil.forEach(function (m, i) { m.rotation.y = S.t * DONUS[i] * yon(i); }); D.on.forEach(function (o, i) { o.rotation.y += dt * (.05 + .02 * i); }); D.uzak.forEach(function (u) { u.guncelle(dt, D.zaman.value); }); D.saturn.guncelle(dt, D.zaman.value); D.gokU.uO.value = MV.en / MV.boy;
      isaretler(y, gdt); buzCiz(dt); armaCiz(); topCiz(dt); kisiAdim(y, dt); D.kir.guncelle(dt); D.kiv.guncelle(dt); D.hal.guncelle(dt);
    },
    parmak: function (y, o) { if (!S) return; S.bosT = 0; if (o.tur === 'bas' || o.tur === 'surukle') { S.goster = 0; S.dokundu = 1; var yh = pxAci(o.x); S.yol = (S.yol || 0) + Math.abs(yh - S.hedef); if (o.tur === 'bas' || S.yol > .05) { S.son = S.t; S.yol = 0; } S.hedef = yh; } if (o.tur === 'bas' && S.bekle > .15) S.bekle = .15;
      /* büyük anda her dokunuş dev topu besler: büyür, hızlanır, kıvılcım saçar */
      if (o.tur === 'bas' && S.evre === 'buyuk' && S.bn < 3) { var t = D.top[0], i; S.besle = Math.min(8, (S.besle || 0) + 1); t.ez = 1; if (S.bn < 2) S.et += .10; for (i = 0; i < 12; i++) D.kiv.at(t.x, .6 + (t.yuk || 0), t.z, 8, i % 2 ? '#ffd23a' : '#ff8ad0', .9, .6); y.cal('yildiz', { guc: .6, nota: S.besle }); } },
    oto: function (y, dt, kip) {
      if (!S || !window.GIRDI || !GIRDI.sanal) return; var O = S.oto = S.oto || { iz: [], h: 0, t: 0, sap: 0, son: 0, dur: 0, x: null }, t = onemli(), a = 0, i, d, m; O.t += dt;
      if (t && !t.dur) { var r = Math.hypot(t.x, t.z), v = t.x * t.vx + t.z * t.vz; a = Math.atan2(t.x, Math.max(.5, t.z)); if (kip === 'iyi' && v > 0 && t.z > -1) { var B = t.vx * t.x + t.vz * t.z, V2 = t.vx * t.vx + t.vz * t.vz, C = r * r - (RK - .6) * (RK - .6), k = (-B + Math.sqrt(Math.max(0, B * B - V2 * C))) / V2; a = Math.atan2(t.x + t.vx * k, t.z + t.vz * k) + .10 * Math.sin(S.say.tutus * 2.1); m = 1; } if (v < 0 || r < 9) { d = null; for (i = 0; i < S.dus.length; i++) if (!d || S.dus[i].r > d.r) d = S.dus[i]; if (d && d.r > 8) a = kis(sar(d.aci), -AC, AC); } }
      if (kip !== 'iyi') { O.iz.push([O.t, a]); while (O.iz.length > 1 && O.iz[1][0] < O.t - .35) O.iz.shift(); a = O.iz[0][1]; if (S.say.tutus !== O.son || S.say.iska !== O.is) { O.son = S.say.tutus; O.is = S.say.iska; O.sap = Math.random() < .25 ? (Math.random() < .5 ? -1 : 1) * (.22 + Math.random() * .22) : (Math.random() - .5) * .12; if (Math.random() < .07) O.dur = .9; } a += O.sap; O.dur -= dt; if (O.dur > 0) a = O.h; }
      O.h = kip === 'iyi' ? a : yak(O.h, a, 9, dt); var px = aciPx(kis(O.h, -AC, AC)); if (O.x == null) { GIRDI.sanal('bas', px, MV.boy * .82); O.x = px; } else if (Math.abs(px - O.x) > 1) { GIRDI.sanal('surukle', px, MV.boy * .82); O.x = px; }
    },
    bitir: function () { },
    bosalt: function (y) { if (!D) return; D.saturn.sil && D.saturn.sil(); D.uzak.forEach(function (u) { u.sil && u.sil(); }); y.grup.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); D.isik.dispose(); D = S = null; },
    bilgi: function () { return S ? { evre: S.evre, st: +S.t.toFixed(1), kirik: S.kirik, dalga: S.dalga, kalan: S.kalan, yildiz: yildizHesap(), V: +S.V.toFixed(1), top: canli(), say: S.say, toplar: D.top.filter(function (t) { return t.var; }).map(function (t) { return [t.x, t.z, t.vx, t.vz].map(function (v) { return +v.toFixed(1); }).join() + '|' + t.dur + '|' + t.sapan + '|' + t.delik + '|' + t.uz.toFixed(1); }), kac: !!S.kac, a: +S.a.toFixed(2), bek: S.bekle, ders: S.ders && S.ders.ad, dersler: Object.keys(S.dersOldu), dersTop: +S.dersTop.toFixed(1) } : {}; }
  });
  window.SATURN = { get S() { return S; }, get D() { return D; }, inis: inis, aciPx: aciPx };
})();
