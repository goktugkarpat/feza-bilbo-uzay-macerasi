/* Uranüs / "Koca Kartopu" görünüşü: biçimler, boyalar, zemin, gök, uçurum, kar taneleri. Oynanış: yer_uranus.js. Sahibi: uranus.
   Dünya kendi üstüne kapanan L×L'lik bir karedir; nesneler gölgelendiricide topa göre sarılır ve ufka doğru bükülür (küçük bir uydunun üstü gibi). İşlemciye bedeli yok. */
(function () {
  'use strict';
  var L = 72, A = Math.PI * 2 / L, V3 = THREE.Vector3, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  var U = { uBuk: { value: .02 }, uKon: { value: new THREE.Vector2() }, uDal: { value: -1 }, uT: { value: 0 }, uKal: { value: .025 }, uUfuk: { value: 26 }, uYol: { value: 0 }, uR: { value: .7 } };
  /* ---------- zemin biçimi: aynı formül burada ve gölgelendiricide ---------- */
  function h(x, z) { return .62 * sin(A * 2 * x + 1.3) * cos(A * z) + .42 * sin(A * (x + 3 * z)) + .34 * cos(A * (4 * x - 2 * z) + .7); }
  function gol(x, z) { return sin(A * 3 * x + 2.) * sin(A * 2 * z + .5) + .5 * sin(A * (2 * x + 5 * z)); }     // >.92 kaygan buz gölü
  function yolZ(x) { return L * .5 + 9 * sin(A * 2 * x) + 3.5 * sin(A * 3 * x + 1); }
  function yolX(z) { return L * .28 + 8 * sin(A * 2 * z + 2) + 3 * sin(A * 4 * z); }
  function sar(d) { d = (d + L * .5) % L; if (d < 0) d += L; return d - L * .5; }
  var yo = { d: 9, tx: 1, tz: 0 };
  function yol(x, z) {                                                 // en yakın kızak yoluna uzaklık ve yönü
    var e = .1, f1 = (yolZ(x + e) - yolZ(x - e)) / (2 * e), l1 = Math.hypot(1, f1), d1 = Math.abs(sar(z - yolZ(x))) / l1, f2 = (yolX(z + e) - yolX(z - e)) / (2 * e), l2 = Math.hypot(1, f2), d2 = Math.abs(sar(x - yolX(z))) / l2;
    if (d1 < d2) { yo.d = d1; yo.tx = 1 / l1; yo.tz = f1 / l1; } else { yo.d = d2; yo.tx = f2 / l2; yo.tz = 1 / l2; } return yo;
  }
  var GH = 'const float LL=72.; const float AA=0.0872664626; uniform float uBuk,uDal,uT; uniform vec2 uKon;\n' +
    'float hh(vec2 p){ return .62*sin(AA*2.*p.x+1.3)*cos(AA*p.y)+.42*sin(AA*(p.x+3.*p.y))+.34*cos(AA*(4.*p.x-2.*p.y)+.7); }\n';
  /* boya/çizgi malzemesini bu dünyaya uyarlar. kip: 'sar' (çoğaltılmış, sarılır) · 'dal' yok (yalnız bükülür) · 'zemin' */
  function uyar(m, kip) {
    var e = m.onBeforeCompile, a = m.customProgramCacheKey(); m.customProgramCacheKey = function () { return a + '|ur3' + kip; };
    m.onBeforeCompile = function (s) {
      e.call(m, s); s.uniforms.uBuk = U.uBuk; s.uniforms.uKon = U.uKon; s.uniforms.uDal = U.uDal; s.uniforms.uT = U.uT; if (s.uniforms.uK) s.uniforms.uK = U.uKal;
      var P = kip === 'sar' ? 'vec3 ip=instanceMatrix[3].xyz; vec2 ww=mod(ip.xz-uKon+LL*.5,LL)-LL*.5; vec4 wp=instanceMatrix*vec4(transformed,1.); wp.xz+=ww-ip.xz; float dz=uDal-length(ww)/26.; if(uDal>=0.&&dz>0.) wp.y+=abs(sin(dz*8.))*exp(-dz*3.4)*.9*min(1.,length(instanceMatrix[1].xyz)*1.2);'
        : '#ifdef USE_INSTANCING\n vec4 wp=modelMatrix*instanceMatrix*vec4(transformed,1.);\n#else\n vec4 wp=modelMatrix*vec4(transformed,1.);\n#endif\n';
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GH + 'attribute float aTon; varying float vTon,vUz;')
        .replace('#include <project_vertex>', P + ' vTon=aTon; vUz=length(wp.xz); wp.y-=uBuk*dot(wp.xz,wp.xz); vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;');
      if (kip === 'zemin') s.vertexShader = s.vertexShader
        .replace('#include <beginnormal_vertex>', 'vec2 zw=position.xz+uKon; float zh=hh(zw); vec3 objectNormal=normalize(vec3(zh-hh(zw+vec2(.25,0.)),.25,zh-hh(zw+vec2(0.,.25))));')
        .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,zh,position.z);').replace('vP=position;', 'vP=vec3(zw.x,zh,zw.y);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTon,vUz; uniform vec2 uKon; uniform float uDal,uT;');
      if (s.fragmentShader.indexOf('uniform vec3 diffuse; uniform float opacity;') === 0) return;
    };
    return m;
  }
  /* ---------- biçim yardımcıları ---------- */
  function Rn(s) { return MV.rasgele(s); }
  function birles(P) {                                                 // [[geo, parça no, matris?, yumuşak?]…] → tek geometri; uv.x = parça no, uv.y = 0..1 yükseklik
    var p = [], n = [], u = [], I = [];
    P.forEach(function (o) {
      var g = o[0]; if (o[2]) g.applyMatrix4(o[2]); if (o[3] === 0) { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); }
      g.computeBoundingBox(); var a = g.attributes.position, b = g.attributes.normal, k = p.length / 3, y0 = g.boundingBox.min.y, yb = g.boundingBox.max.y - y0 || 1, i;
      for (i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); n.push(b.getX(i), b.getY(i), b.getZ(i)); u.push(o[1] + .5, (a.getY(i) - y0) / yb); }
      if (g.index) for (i = 0; i < g.index.count; i++) I.push(k + g.index.getX(i)); else for (i = 0; i < a.count; i++) I.push(k + i);
    });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); MV.yumusakN(g); g.computeBoundingSphere(); return g;
  }
  function M(x, y, z, sx, sy, sz, rx, ry, rz) { return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new V3(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz)); }
  function top(r, d, bozuk, tohum) {                                    // yumru küre
    var g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position, i, x, y, z, k, s = (tohum || 1) * 1.7; g.deleteAttribute('uv');
    if (bozuk) for (i = 0; i < p.count; i++) { x = p.getX(i) / r; y = p.getY(i) / r; z = p.getZ(i) / r; k = 1 + bozuk * (sin(x * 2.7 + s) * cos(y * 2.3 - s) + .6 * sin(z * 3.9 + y * 2.1 + s * 2)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
    return yumusat(g);
  }
  function yumusat(g) {                                                // aynı yerdeki noktaları birleştir → yumuşak dikme
    var p = g.attributes.position, m = new Map(), P = [], I = [], i, k, v; for (i = 0; i < p.count; i++) { k = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); v = m.get(k); if (v === undefined) { m.set(k, v = P.length / 3); P.push(p.getX(i), p.getY(i), p.getZ(i)); } I.push(v); }
    var y = new THREE.BufferGeometry(); y.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); y.setIndex(I); y.computeVertexNormals(); return y;
  }
  function kristal(r, b, kes, tohum) {                                  // altıgen, omuzlu ve sivri uçlu buz kristali
    var R = Rn(tohum), L = [], i, j, kat = [[.72, 0], [1, .30], [.90, .70], [.0, 1]], P = [], I = [], sx = (R() - .5) * .3 * r, sz = (R() - .5) * .3 * r;
    for (i = 0; i < 3; i++) for (j = 0; j < kes; j++) { var a = j / kes * 2 * PI + .3, q = kat[i][0] * r * (.88 + .24 * R()); P.push(cos(a) * q, kat[i][1] * b * (i === 2 ? .9 + .2 * R() : 1), sin(a) * q); } P.push(sx, b, sz);
    for (i = 0; i < 2; i++) for (j = 0; j < kes; j++) { var c = (j + 1) % kes, m = i * kes; I.push(m + j, m + kes + j, m + c, m + c, m + kes + j, m + kes + c); } for (j = 0; j < kes; j++) I.push(2 * kes + j, 3 * kes, 2 * kes + (j + 1) % kes);
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function torna(N, kes) { var g = new THREE.LatheGeometry(N.map(function (a) { return new THREE.Vector2(a[0], a[1]); }), kes || 20); g.deleteAttribute('uv'); return g; }
  function kose(P, y, z) { var s = new THREE.Shape(); P.forEach(function (a, i) { i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1]); }); s.closePath(); var g = new THREE.ExtrudeGeometry(s, { depth: y, bevelEnabled: true, bevelThickness: z, bevelSize: z, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -y / 2); g.deleteAttribute('uv'); return g; }
  function boru(x0, y0, z0, x1, y1, z1, r) { var a = new V3(x0, y0, z0), b = new V3(x1, y1, z1), g = new THREE.CapsuleGeometry(r, a.distanceTo(b), 3, 8); g.deleteAttribute('uv'); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize())); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; }
  /* ---------- nesne biçimleri (taban y=0) ---------- */
  var BIC = {
    cakil: function () { return birles([[top(.26, 1, .16, 3), 0, M(0, .16, 0, 1.1, .85, 1)], [top(.13, 1, .12, 5), 1, M(.24, .09, .1)]]); },
    cicek: function () {
      var P = [[boru(0, 0, 0, 0, .2, 0, .035), 2]], i; for (i = 0; i < 6; i++) { var a = i / 6 * 2 * PI; P.push([top(.17, 1), 0, M(cos(a) * .21, .30 + .03 * (i % 2), sin(a) * .21, 1.05, .42, .66, 0, -a, .28)]); }
      P.push([top(.12, 1), 1, M(0, .33, 0, 1, .8, 1)]); return birles(P);
    },
    kristal: function () { return birles([[kristal(.20, 1.0, 6, 3), 0, null, 0], [kristal(.15, .72, 6, 5), 1, M(.2, -.02, .06, 1, 1, 1, .1, .5, -.5), 0], [kristal(.14, .6, 6, 8), 1, M(-.2, -.02, .08, 1, 1, 1, .2, 0, .55), 0], [kristal(.11, .46, 6, 9), 0, M(.02, -.02, .22, 1, 1, 1, .75, 0, 0), 0]]); },
    kardan: function () {
      var P = [[top(.46, 2, .03, 2), 0, M(0, .38, 0, 1, .92, 1)], [top(.32, 2, .03, 4), 0, M(0, .98, 0)], [top(.055, 1), 1, M(-.12, 1.06, .28)], [top(.055, 1), 1, M(.12, 1.06, .28)], [new THREE.ConeGeometry(.065, .3, 8), 2, M(0, .97, .42, 1, 1, 1, PI / 2)], [top(.045, 1), 1, M(0, .52, .44)], [top(.045, 1), 1, M(0, .34, .455)],
        [torna([[.0, .0], [.33, 0], [.36, .05], [.33, .1], [.0, .1]], 18), 3, M(0, .73, 0, 1, 1.1, 1)], [top(.09, 1), 3, M(.24, .66, .24, .8, 1.7, .6, 0, 0, .2)],
        [torna([[0, 0], [.25, .0], [.27, .05], [.25, .1], [.2, .24], [.1, .34], [0, .37]], 16), 4, M(.03, 1.2, -.02, 1, 1, 1, -.12, 0, -.2)], [top(.085, 1), 5, M(.11, 1.57, -.06)], [boru(-.4, .55, 0, -.78, .85, .05, .03), 6], [boru(.4, .55, 0, .78, .8, .1, .03), 6]]; return birles(P);
    },
    kaya: function () { return birles([[top(.78, 2, .10, 7), 0, M(0, .55, 0, 1.1, .86, .95)], [top(.42, 2, .10, 3), 0, M(.72, .28, .25)], [top(.62, 2, .05, 9), 1, M(-.05, .86, -.02, 1.12, .52, 1)], [top(.3, 1, .05, 2), 1, M(.72, .5, .24, 1, .5, 1)]]); },
    sonda: function () {                                                // eski uzay sondası: çanak, altın gövde, iki kanat, anten
      var P = [[torna([[0, 0], [.34, 0], [.40, .06], [.40, .34], [.34, .40], [0, .40]], 10), 0, M(0, .46, 0)], [torna([[0, 0], [.2, .03], [.5, .16], [.68, .33], [.70, .37], [.66, .36], [.48, .2], [.2, .08], [0, .05]], 24), 1, M(0, .92, 0, 1, 1, 1, .38, 0, .18)], [boru(0, .95, .02, -.06, 1.42, .2, .035), 2], [top(.08, 1), 3, M(-.07, 1.45, .21)]], i;
      [[-1], [1]].forEach(function (s) { P.push([boru(s[0] * .3, .66, 0, s[0] * .62, .7, 0, .04), 2]); P.push([kose([[-.36, -.24], [.36, -.24], [.36, .24], [-.36, .24]], .03, .03), 4, M(s[0] * .98, .74, 0, 1, 1, 1, -.7, 0, s[0] * .10)]); });
      for (i = 0; i < 3; i++) { var a = i / 3 * 2 * PI + .5; P.push([boru(cos(a) * .24, .5, sin(a) * .24, cos(a) * .5, .04, sin(a) * .5, .035), 2]); P.push([top(.08, 1), 2, M(cos(a) * .5, .05, sin(a) * .5, 1.2, .6, 1.2)]); } return birles(P);
    },
    iglo: function () { return birles([[torna([[1.12, 0], [1.13, .12], [1.08, .42], [.92, .74], [.62, .98], [.3, 1.09], [0, 1.12]], 28), 0], [torna([[.46, 0], [.5, .1], [.5, .55], [.46, .62], [.36, .62], [.34, .55], [.34, 0]], 20), 1, M(0, .30, .86, 1.0, 1, 1.0, PI / 2)], [new THREE.CircleGeometry(.36, 20), 2, M(0, .30, 1.36)], [top(.3, 1, .05), 3, M(.0, 1.1, 0, 1.3, .5, 1.3)], [boru(.1, 1.1, 0, .14, 1.75, 0, .03), 4], [kose([[0, 0], [.55, .16], [0, .34]], .03, .02), 5, M(.16, 1.36, 0)]]); },
    kule: function () { return birles([[kristal(.62, 3.6, 6, 11), 0, null, 0], [kristal(.44, 2.4, 6, 15), 1, M(.55, -.05, .1, 1, 1, 1, .06, .4, -.26), 0], [kristal(.42, 2.0, 6, 17), 1, M(-.55, -.05, .16, 1, 1, 1, .12, 0, .30), 0], [kristal(.3, 1.3, 6, 19), 0, M(.05, -.05, .6, 1, 1, 1, .42, 0, 0), 0], [top(.62, 2, .06, 4), 2, M(.35, .05, .3, 1.5, .5, 1.2)], [top(.5, 2, .06, 6), 2, M(-.45, .05, .2, 1.5, .5, 1.3)]]); },
    kacak: function () { return birles([[top(.42, 2, .02, 5), 0, M(0, .42, 0)], [top(.15, 2), 1, M(-.155, .52, .31, .92, 1.15, .6)], [top(.15, 2), 1, M(.155, .52, .31, .92, 1.15, .6)], [top(.075, 1), 2, M(-.14, .53, .395, .9, 1.2, .5)], [top(.075, 1), 2, M(.14, .53, .395, .9, 1.2, .5)], [top(.03, 1), 1, M(-.115, .575, .43)], [top(.03, 1), 1, M(.165, .575, .43)], [top(.06, 1), 3, M(0, .33, .41, 1.3, .8, .5)], [boru(-.05, .82, 0, -.12, 1.02, 0, .02), 2], [boru(.05, .82, 0, .12, 1.02, 0, .02), 2], [top(.06, 1), 4, M(-.13, 1.05, 0)], [top(.06, 1), 4, M(.13, 1.05, 0)]]); },
    gayzer: function () { var P = [[torna([[.98, 0], [.86, .16], [.62, .38], [.46, .50], [.36, .50], [.30, .38], [.26, .30]], 18), 0], [new THREE.CircleGeometry(.34, 16), 1, M(0, .36, 0, 1, 1, 1, -PI / 2)]], i; for (i = 0; i < 7; i++) { var a = i / 7 * 2 * PI; P.push([top(.2, 1, .05, i + 2), 2, M(cos(a) * .84, .08, sin(a) * .84, 1.2, .8, 1)]); } return birles(P); },
    yildiz: function () { var P = [], i; for (i = 0; i < 10; i++) { var a = i / 10 * 2 * PI + PI / 2, q = i % 2 ? .23 : .46; P.push([cos(a) * q, sin(a) * q]); } return birles([[yumusat(kose(P, .06, .1)), 0, M(0, .75, 0)]]); }
  };
  var BUZ = 'vec3 nn=normalize(vNo); float ke=pow(1.-abs(dot(normalize(vN),normalize(-vG))),2.);';
  var TON = 'float gt=gr(p.xy*4.+vTon*9.)*.6+gr(p.zy*9.+3.)*.4;';
  var DES = {
    cakil: TON + 'vec3 k=vTon<.34?R(120.,226.,232.):vTon<.67?R(255.,170.,214.):R(255.,222.,110.); if(vU.x>1.) k=mix(k,vec3(1.),.45); c=mix(k,vec3(1.),smoothstep(.45,.85,gt+vNo.y*.25)*.75); isl=.8;',
    cicek: TON + 'vec3 k=vTon<.5?R(255.,128.,190.):R(255.,112.,104.); c=mix(mix(k,vec3(1.),.62),k,smoothstep(.02,.24,length(p.xz))); c=mix(c,vec3(1.),smoothstep(.31,.38,length(p.xz))*.7); if(vU.x>1.) c=R(255.,214.,74.); if(vU.x>2.) c=R(94.,200.,190.); isl=.5;',
    kristal: BUZ + 'vec3 a=vTon<.4?R(60.,205.,240.):vTon<.75?R(255.,110.,190.):R(80.,230.,190.); c=mix(a*.82,mix(a,vec3(1.),.72),smoothstep(.0,1.,vU.y)); c=mix(c,vec3(1.),smoothstep(.62,.9,sin(p.y*7.+p.x*9.+nn.x*4.)*.5+.5)*.35); c+=ke*.25; isl=1.;',
    kardan: TON + 'c=mix(R(222.,236.,255.),vec3(1.),gt); if(vU.x>1.) c=R(44.,28.,66.); if(vU.x>2.) c=mix(R(255.,140.,30.),R(255.,180.,70.),step(.5,fract(p.z*14.))); vec3 k=vTon<.33?R(255.,84.,110.):vTon<.66?R(60.,150.,255.):R(255.,170.,30.); if(vU.x>3.) c=mix(k,vec3(1.),step(.5,fract(atan(p.x,p.z)*2.5))*.55); if(vU.x>4.) c=mix(k,vec3(1.),step(.62,fract(p.y*7.5))*.8); if(vU.x>5.) c=vec3(1.); if(vU.x>6.) c=R(150.,96.,70.); isl=.35;',
    kaya: TON + BUZ + 'c=mix(R(82.,150.,214.),R(150.,214.,240.),smoothstep(.3,.75,gt+vU.y*.2)); c=mix(c,R(206.,244.,255.),smoothstep(.72,.8,gr(vec2(p.x*2.+p.y*3.,p.z*2.-p.y)*2.2))*.7); if(vU.x>1.) c=mix(R(222.,238.,255.),vec3(1.),gt); isl=.7;',
    sonda: TON + 'c=mix(R(226.,150.,30.),R(255.,214.,90.),smoothstep(.35,.6,gt+.2*step(.5,fract(p.y*9.+p.x*3.)))); if(vU.x>1.){ float q=length(p.xz); c=mix(R(255.,255.,255.),R(206.,214.,240.),step(.5,fract(q*6.))*.5); } if(vU.x>2.) c=R(150.,146.,190.); if(vU.x>3.) c=R(255.,80.,90.); if(vU.x>4.){ vec2 q=fract(vec2(p.x*7.,vU.y*3.)); c=mix(R(44.,92.,214.),R(70.,140.,250.),gt); c=mix(c,R(190.,226.,255.),max(step(.86,q.x),step(.84,q.y))*.8); } isl=.9;',
    iglo: TON + 'float sr=floor(p.y*4.2),a=atan(p.x,p.z)/6.2832*18.+mod(sr,2.)*.5; vec2 q=vec2(fract(a),fract(p.y*4.2)); float dr=min(min(q.x,1.-q.x)*.9,min(q.y,1.-q.y)); c=mix(R(206.,232.,252.),vec3(1.),hs(vec2(floor(a),sr))*.8); c=mix(R(128.,170.,226.),c,smoothstep(.03,.12,dr)); if(vU.x>1.) c=mix(R(190.,222.,250.),vec3(1.),gt); if(vU.x>2.){ c=mix(R(255.,196.,90.),R(120.,60.,150.),smoothstep(.0,.36,length(p.xy-vec2(0.,.2)))); duz=.8; } if(vU.x>3.) c=vec3(1.); if(vU.x>4.) c=R(150.,120.,170.); if(vU.x>5.) c=mix(R(255.,96.,110.),R(255.,214.,74.),step(.5,fract(p.x*4.))); isl=.3;',
    kule: BUZ + TON + 'vec3 a=mix(R(74.,130.,236.),R(140.,110.,246.),vTon); c=mix(a,R(150.,236.,250.),smoothstep(.15,.95,vU.y)); c=mix(c,vec3(1.),smoothstep(.7,.92,sin(p.y*3.1+p.x*4.+nn.x*5.)*.5+.5)*.4); c+=ke*.2; if(vU.x>2.) c=mix(R(214.,232.,255.),vec3(1.),gt); isl=1.;',
    kacak: TON + 'vec3 k=vTon<.33?R(255.,150.,200.):vTon<.66?R(130.,235.,190.):R(255.,206.,100.); if(vTon>1.5) k=R(150.,110.,240.); c=mix(k,vec3(1.),smoothstep(.4,.9,gt)*.55); c=mix(c,k*vec3(1.,.6,.72),smoothstep(.12,.05,length(vec2(abs(p.x)-.27,(p.y-.36)*1.2)))*.8*step(0.,p.z)); if(vU.x>1.) c=vec3(1.); if(vU.x>2.) c=R(44.,24.,66.); if(vU.x>3.) c=R(150.,40.,90.); if(vU.x>4.) c=k; isl=.6;',
    gayzer: TON + 'c=mix(R(236.,120.,92.),R(255.,206.,150.),smoothstep(.05,.45,p.y+gt*.2)); c=mix(c,R(170.,70.,120.),smoothstep(.3,.1,abs(fract(p.y*5.+gt)-.5))*.35); if(vU.x>1.) c=mix(R(255.,240.,130.),R(255.,110.,40.),smoothstep(.05,.34,length(p.xz))); if(vU.x>2.) c=mix(R(222.,236.,255.),vec3(1.),gt); isl=.5;',
    yildiz: 'c=mix(R(255.,170.,20.),R(255.,232.,90.),smoothstep(.45,1.05,p.y)); c=mix(c,vec3(1.,1.,.8),smoothstep(.75,1.,sin(p.x*5.+p.y*6.+uT*5.))*.6); isl=1.;'
  };
  var KAPALI = 'float lm=dot(c,vec3(.3,.5,.2)); c=mix(mix(vec3(lm),c,.25)*R(132.,92.,214.)*1.15+R(46.,14.,110.)*.5,c,uAc); isl*=.35+.65*uAc; c=mix(c,R(112.,116.,214.),smoothstep(.42,1.,vUz/uUfuk)*.62);';
  var geo = {};
  /* bir türün çoğaltılmış ağı. dünya: true → sarılır/bükülür; false → topun üstü (düz) */
  function cok(ad, n, dunya, uAc) {
    var g0 = geo[ad] || (geo[ad] = BIC[ad]()), g = new THREE.BufferGeometry(), k; for (k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); g.boundingSphere = g0.boundingSphere;
    var ton = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('aTon', ton);
    var gc = g; if (!MV.pc && MV.hiz.cisim && g.index && g.index.count >= 900) {   // iPad: çok örnekli nesneler sade, çizgileri daha da sade (işaret ışıkları/halkalar ayrı ağdır, dokunulmaz)
      gc = new THREE.BufferGeometry(); for (k in g.attributes) gc.setAttribute(k, g.attributes[k]); gc.setIndex(g.index); gc.boundingSphere = g.boundingSphere; MV.hiz.cisim(gc, { oran: ad === 'cicek' ? .28 : .4, sinir: 4e-5, cizgi: true });
      if (/cicek|kardan|kaya/.test(ad)) MV.hiz.cisim(g, { oran: .42, sinir: 2e-5 }); }
    var u = { uAc: uAc || { value: 1 }, uUfuk: dunya ? U.uUfuk : { value: 1e5 } }, m = uyar(MV.boya({ desen: DES[ad] + KAPALI, u: u, yum: .10, isl: .5 }), dunya ? 'sar' : 'duz'), a = new THREE.InstancedMesh(g, m, n);
    var km = uyar(MV.kontur(2.5), dunya ? 'sar' : 'duz'), c = new THREE.InstancedMesh(gc, km, 1); c.instanceMatrix = a.instanceMatrix; Object.defineProperty(c, 'count', { get: function () { return a.count; }, set: function () { } });
    a.frustumCulled = c.frustumCulled = false; a.add(c); a.name = 'ur_' + ad; a.instanceMatrix.setUsage(THREE.DynamicDrawUsage); a.ton = ton;
    var z = new THREE.Matrix4().makeScale(0, 0, 0); for (k = 0; k < n; k++) a.setMatrixAt(k, z); return a;
  }
  /* ---------- zemin ---------- */
  var ZBAS = `
  float hp(vec2 i,float N){ i=mod(i,N); return fract(sin(dot(i,vec2(127.1,311.7))+N*.37)*43758.5453); }
  float gp(vec2 q,float N){ q=q/72.*N; vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(hp(i,N),hp(i+vec2(1,0),N),f.x),mix(hp(i+vec2(0,1),N),hp(i+vec2(1,1),N),f.x),f.y); }
  vec2 sarv(vec2 d){ return mod(d+36.,72.)-36.; }`;
  var ZEMIN = `
  vec2 q=p.xz; const float A1=0.0872664626;
  float n1=gp(q+vec2(gp(q.yx,18.)*5.,0.),9.), n2=gp(q,26.), n3=gp(vec2(q.x*1.,q.y*3.),54.), n4=gp(q,150.);
  float t=n1*.5+n2*.32+n3*.18; 
  c=mix(R(112.,186.,214.),R(150.,218.,230.),smoothstep(.30,.50,t)); c=mix(c,R(196.,240.,244.),smoothstep(.50,.62,t+n4*.06)); c=mix(c,R(158.,164.,232.),smoothstep(.58,.70,gp(q+31.,12.)+n3*.10)*.55);
  c*=.95+.09*n4;
  for(int i=0;i<2;i++){ vec2 m=i==0?vec2(14.,52.):vec2(55.,18.), d=sarv(q-m); d=mat2(.8,.6,-.6,.8)*d; float s=max(abs(d.x)*1.15,abs(d.y))+.22*min(abs(d.x),abs(d.y))+n2*1.1; float w=smoothstep(10.5,9.,s); // Miranda'nın iç içe oluklu 'taç' yöreleri
    float o=sin(s*3.3); c=mix(c,R(104.,120.,206.),w*smoothstep(.25,.85,o)*.62); c=mix(c,R(222.,250.,252.),w*smoothstep(.35,.9,-o)*.55); }
  { vec2 h=floor(q/8.),e=vec2(hp(h,9.),hp(h+3.,9.)); vec2 d=q-(h+.5)*8.-(e-.5)*3.6; float kr=.8+1.6*hp(h+7.,9.),l=length(d)/kr*(1.+.12*n4); if(hp(h+5.,9.)>.35&&l<1.6){ // çukurlar
    float yn=dot(normalize(d+1e-4),vec2(-.6,-.8)); c=mix(c,mix(R(86.,116.,200.),R(140.,190.,232.),smoothstep(.9,-.9,yn*l)),smoothstep(.92,.80,l)*.8); c=mix(c,mix(R(240.,254.,255.),R(104.,140.,214.),smoothstep(-.3,.3,-yn)),smoothstep(.80,.92,l)*smoothstep(1.22,1.04,l)*.85); c=mix(c,R(210.,244.,248.),smoothstep(1.55,1.1,l)*smoothstep(1.02,1.2,l)*.5*smoothstep(.45,.6,n3)); } }
  { float k1=abs(gp(q,20.)-.5); c=mix(c,R(88.,120.,206.),(1.-smoothstep(.006,.020,k1))*smoothstep(.45,.62,gp(q+9.,10.))*.7); }
  { float g=sin(A1*3.*q.x+2.)*sin(A1*2.*q.y+.5)+.5*sin(A1*(2.*q.x+5.*q.y))+.05*n2; float w=ks(.92,g); if(g>.86){ // buz gölü
    vec3 b=mix(R(70.,176.,222.),R(120.,220.,240.),n1); float s=q.x*.8-q.y*.6+n2; b=mix(b,vec3(1.),smoothstep(.72,.95,sin(s*2.4))*.38+smoothstep(.93,.99,sin(s*2.4+.9))*.4); b=mix(b,R(40.,120.,196.),(1.-smoothstep(.01,.03,abs(gp(q,30.)-.5)))*.5);
    c=mix(c,vec3(1.),smoothstep(.87,.93,g)*.9); c=mix(c,b,w); } }
  if(uYol>.01){ float f1=36.+9.*sin(A1*2.*q.x)+3.5*sin(A1*3.*q.x+1.), g1=A1*(18.*cos(A1*2.*q.x)+10.5*cos(A1*3.*q.x+1.)), d1=(mod(q.y-f1+36.,72.)-36.)/sqrt(1.+g1*g1);
    float f2=20.16+8.*sin(A1*2.*q.y+2.)+3.*sin(A1*4.*q.y), g2=A1*(16.*cos(A1*2.*q.y+2.)+12.*cos(A1*4.*q.y)), d2=(mod(q.x-f2+36.,72.)-36.)/sqrt(1.+g2*g2); bool bir=abs(d1)<abs(d2); float d=bir?abs(d1):abs(d2), b=bir?q.x:q.y;
    if(d<3.){ float ok=fract(b/3.-d*.22-uT*1.6); vec3 y=mix(R(54.,150.,232.),R(110.,226.,250.),ks(.55,ok)); y=mix(y,vec3(1.),smoothstep(.55,.62,ok)*smoothstep(.80,.70,ok)*.8); y=mix(y,vec3(1.),smoothstep(1.55,1.75,d)); c=mix(c,R(96.,120.,206.),smoothstep(2.7,1.9,d)*.45*uYol); c=mix(c,y,(1.-ks(1.95,d))*uYol); } }
  { vec2 h=floor(q*1.5); float e=hp(h,108.); vec2 d=fract(q*1.5)-.5; float y=max(0.,sin(uT*(1.+e*3.)+e*40.)); float s=max(0.,1.-(abs(d.x)+abs(d.y))*7.)+max(0.,1.-abs(d.x)*22.)*max(0.,1.-abs(d.y)*3.)+max(0.,1.-abs(d.y)*22.)*max(0.,1.-abs(d.x)*3.); c=mix(c,vec3(1.),step(.90,e)*y*min(1.,s)*.95); }
  if(uDal>=0.){ float w=vUz-uDal*26.; c=mix(c,vec3(1.,.96,.72),smoothstep(-3.2,0.,w)*smoothstep(.7,0.,w)*.75*smoothstep(1.6,.6,uDal)); }
  c=mix(c,R(104.,106.,208.),smoothstep(.30,1.,vUz/uUfuk)*.66);`;
  function zemin() {
    var P = [], I = [], n = 132, m = 60, i, j; for (i = 0; i <= m; i++) { var r = i / m; r = 46 * (r * .45 + r * r * .55); for (j = 0; j < n; j++) { var a = j / n * 2 * PI; P.push(cos(a) * r, 0, sin(a) * r); } }
    for (i = 0; i < m; i++) for (j = 0; j < n; j++) { var b = i * n + j, c = i * n + (j + 1) % n; I.push(b, c, b + n, c, c + n, b + n); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map(function (v, k) { return k % 3 === 1 ? 1 : 0; }), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I);
    var a2 = new THREE.Mesh(g, uyar(MV.boya({ desen: ZEMIN, bas: ZBAS, u: { uUfuk: U.uUfuk, uYol: U.uYol }, yum: .34, isl: .12 }), 'zemin')); a2.frustumCulled = false; return a2;
  }
  /* yumuşak yer gölgeleri (nesneler) */
  function golgeler(n) {
    var g = new THREE.PlaneGeometry(2, 2, MV.pc ? 5 : 3, MV.pc ? 5 : 3); g.rotateX(-PI / 2); g.setAttribute('aTon', new THREE.InstancedBufferAttribute(new Float32Array(n), 1));
    var m = new THREE.ShaderMaterial({ uniforms: { uBuk: U.uBuk, uKon: U.uKon, uDal: U.uDal, uT: U.uT }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: GH + 'varying vec2 vQ; void main(){ vQ=position.xz; vec3 ip=instanceMatrix[3].xyz; vec2 w=mod(ip.xz-uKon+LL*.5,LL)-LL*.5; vec4 p=instanceMatrix*vec4(position,1.); vec2 d=p.xz-ip.xz; vec2 yer=w+d; p.xyz=vec3(yer.x,hh(yer+uKon)+.035,yer.y); p.y-=uBuk*dot(yer,yer); gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: 'varying vec2 vQ; void main(){ float r=length(vQ); gl_FragColor=vec4(.10,.07,.36,smoothstep(1.,.45,r)*.42); }' });
    var a = new THREE.InstancedMesh(g, m, n); a.frustumCulled = false; a.renderOrder = 2; var z = new THREE.Matrix4().makeScale(0, 0, 0); for (var i = 0; i < n; i++) a.setMatrixAt(i, z); return a;
  }
  /* topun kar izi: iki kenarı kabarık oluk */
  function iz(n) {
    var P = new Float32Array(n * 6), B = new Float32Array(n * 4), I = [], i; for (i = 0; i < n; i++) { B[i * 4] = -1; B[i * 4 + 2] = 1; } for (i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    var g = new THREE.BufferGeometry(), pa = new THREE.BufferAttribute(P, 3), ba = new THREE.BufferAttribute(B, 2); pa.setUsage(THREE.DynamicDrawUsage); ba.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', pa); g.setAttribute('aB', ba); g.setIndex(I);
    var m = new THREE.ShaderMaterial({ uniforms: { uBuk: U.uBuk, uKon: U.uKon, uDal: U.uDal, uT: U.uT }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: GH + 'attribute vec2 aB; varying vec2 vB; void main(){ vB=aB; vec4 p=modelMatrix*vec4(position,1.); p.y=hh(p.xz+uKon)+.015-uBuk*dot(p.xz,p.xz); gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: 'varying vec2 vB; void main(){ float x=abs(vB.x), a=smoothstep(1.,.62,x)*vB.y; vec3 c=mix(vec3(.60,.76,.97),vec3(.46,.60,.92),smoothstep(.1,-.8,vB.x)); gl_FragColor=vec4(mix(vec3(1.),c,a),1.); }', blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    var a = new THREE.Mesh(g, m); a.frustumCulled = false; a.renderOrder = 1; a.nokta = n; return a;
  }
  /* ---------- gök + uzak sırtlar (tek geçiş) ---------- */
  function gok() {
    var u = { uT: U.uT, uUf: { value: .5 }, uKay: { value: new THREE.Vector2() }, uAs: { value: 1.33 }, uEg: { value: .1 }, uDip: { value: 0 } }, g = new THREE.PlaneGeometry(2, 2);
    var B = 'varying vec2 vN; uniform vec2 uKay; uniform float uT,uUf,uAs,uEg,uDip; float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return gr(p)*.5+gr(p*2.1+7.)*.27+gr(p*4.3+3.)*.15+gr(p*8.7)*.08; } vec3 R(float r,float g,float b){ return pow(vec3(r,g,b)/255.,vec3(2.2)); }\n';
    var arka = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vN; void main(){ vN=position.xy; gl_Position=vec4(position.xy,.99999,1.); }',
      fragmentShader: B + `void main(){ vec2 s=vec2(vN.x*uAs,vN.y); float y=(vN.y-uUf)/max(.2,1.-uUf); if(uDip>0.) y=vN.y*.5+.62-uDip*.25;
        vec3 c=mix(R(92.,74.,196.),R(48.,34.,128.),smoothstep(0.,.55,y)); c=mix(c,R(27.,17.,71.),smoothstep(.4,1.15,y));
        vec2 k=s-uKay*.03; float n=fb(k*1.7+3.), m=fb(k*2.6+vec2(9.,n*2.)); c=mix(c,R(122.,63.,192.),smoothstep(.46,.74,n)*.7); c=mix(c,R(226.,91.,176.),smoothstep(.52,.80,m)*.42*smoothstep(.35,.6,n)); c=mix(c,R(47.,155.,216.),smoothstep(.50,.78,fb(k*1.4+20.))*.5);
        c+=R(120.,214.,240.)*.34*exp(-max(y,0.)*7.)*(1.-step(.001,uDip));
        for(int i=0;i<3;i++){ float o=i==0?9.:i==1?17.:30.; vec2 q=(s-uKay*(i==0?.05:i==1?.035:.02))*o, h=floor(q), d=fract(q)-.5; float e=hs(h+float(i)*17.); vec2 f=(vec2(hs(h+3.),hs(h+8.))-.5)*.6; d-=f; float p=.6+.4*sin(uT*(1.+e*3.)+e*50.), l=length(d);
          float a=step(i==0?.86:.72,e)*(smoothstep(i==0?.09:.13,.02,l)+(i==0?(max(0.,1.-abs(d.x)*30.)*max(0.,1.-abs(d.y)*3.2)+max(0.,1.-abs(d.y)*30.)*max(0.,1.-abs(d.x)*3.2))*.8:0.))*p; c=mix(c,mix(R(255.,246.,214.),R(196.,226.,255.),hs(h+1.)),min(1.,a)*(i==2?.6:1.)); }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` })); arka.frustumCulled = false; arka.renderOrder = -100;
    var on = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vN; void main(){ vN=position.xy; float w=330.; gl_Position=vec4(position.xy*w,projectionMatrix[2][2]*(-w)+projectionMatrix[3][2],w); }',
      fragmentShader: B + `float sirt(float x,float k){ float a=abs(gr(vec2(x*1.7+k,k))-.5)*2., b=abs(gr(vec2(x*4.1,k+4.))-.5)*2.; return (1.-a)*.62+(1.-b)*.28+gr(vec2(x*13.,k))*.10; }
      void main(){ float x=vN.x*uAs, eg=uEg*x*x; vec4 o=vec4(0.);
        for(int i=0;i<2;i++){ float k=i==0?.10:.26, X=x+uKay.x*k+float(i)*7., t=sirt(X*(i==0?.9:1.25),float(i)*5.+1.), ust=uUf-eg+(i==0?.02:-.03)+t*t*(i==0?.27:.17), e=ust-vN.y; float a=smoothstep(0.,.004,e); if(a>0.){
          float yan=sirt((X+.02)*(i==0?.9:1.25),float(i)*5.+1.)-t; vec3 c=i==0?mix(R(108.,96.,206.),R(132.,170.,232.),smoothstep(.0,.16,e)):mix(R(104.,132.,222.),R(134.,206.,236.),smoothstep(.0,.13,e));
          c=mix(c,c*vec3(.70,.66,.86),smoothstep(-.002,.004,-yan+(gr(vec2(X*22.,vN.y*30.))-.5)*.01)*.75); c=mix(c,R(226.,246.,255.),smoothstep(.055,.012,e+gr(vec2(X*16.,2.))*.05)*smoothstep(.30,.65,t)*.85); o=vec4(mix(o.rgb,c,a),max(o.a,a)); } }
        if(o.a<.01) discard; gl_FragColor=o;
        #include <colorspace_fragment>
      }` })); on.frustumCulled = false; on.renderOrder = -80;
    return { arka: arka, on: on, u: u };
  }
  /* ---------- tanecikler: kar bulutu 0 · yıldız ışığı 1 · halka 2 · kar tanesi 3 · hız çizgisi 4 ---------- */
  function tane(n) {
    var g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = n;
    var P = new Float32Array(n * 4), K = new Float32Array(n * 4), D = new Float32Array(n * 2), pa = new THREE.InstancedBufferAttribute(P, 4), ka = new THREE.InstancedBufferAttribute(K, 4), da = new THREE.InstancedBufferAttribute(D, 2); [pa, ka, da].forEach(function (a) { a.setUsage(THREE.DynamicDrawUsage); }); g.setAttribute('aP', pa); g.setAttribute('aK', ka); g.setAttribute('aD', da);
    var m = new THREE.ShaderMaterial({ uniforms: { uBuk: U.uBuk, uKal: U.uKal }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'uniform float uBuk; attribute vec4 aP,aK; attribute vec2 aD; varying vec2 vQ; varying vec4 vK; varying float vT; void main(){ vQ=position.xy; vK=aK; vT=aD.x; vec4 p=vec4(aP.xyz,1.); p.y-=uBuk*dot(p.xz,p.xz); vec4 v=viewMatrix*p; float s=sin(aD.y),c=cos(aD.y); vec2 q=position.xy; if(vT>3.5) q*=vec2(.05,1.); if(vT>1.5&&vT<2.5){ vec4 w=vec4(aP.xyz+vec3(q.x,0.,q.y)*aP.w,1.); w.y-=uBuk*dot(w.xz,w.xz); v=viewMatrix*w; } else v.xy+=mat2(c,s,-s,c)*q*aP.w; gl_Position=projectionMatrix*v; if(vT<.5) gl_Position.z-=.002*gl_Position.w; }',
      fragmentShader: `varying vec2 vQ; varying vec4 vK; varying float vT; void main(){ float r=length(vQ), a=0.; vec3 c=vK.rgb;
        if(vT<.5){ float w=0.; for(int i=0;i<5;i++){ float t=float(i)*1.2566+.4; vec2 m=vec2(cos(t),sin(t))*(.40+.05*sin(t*3.)); w=max(w,1.-length(vQ-m)/(.46+.08*sin(t*2.+1.))); } w=max(w,1.-r/.62); a=smoothstep(0.,.10,w); c=mix(c,c*vec3(.62,.60,.90),smoothstep(.05,-.75,vQ.y*.8-vQ.x*.35)); a*=smoothstep(0.,.35,vK.a); }
        else if(vT<1.5){ float s=pow(max(0.,1.-abs(vQ.x)),6.)*max(0.,1.-abs(vQ.y)*5.)+pow(max(0.,1.-abs(vQ.y)),6.)*max(0.,1.-abs(vQ.x)*5.)+smoothstep(.42,.0,r)*.9; a=min(1.,s*1.6)*vK.a; c=mix(c,vec3(1.),smoothstep(.35,.0,r)); }
        else if(vT<2.5){ a=smoothstep(1.,.93,r)*smoothstep(.70,.90,r)*vK.a; }
        else if(vT<3.5){ a=smoothstep(1.,.5,r)*vK.a; }
        else a=(1.-abs(vQ.y))*vK.a;
        if(a<.01) discard; gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }` });
    var ag = new THREE.Mesh(g, m); ag.frustumCulled = false; ag.renderOrder = 20;
    var S = [], i; for (i = 0; i < n; i++) S.push({ o: 0, s: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, b: 1, bb: 0, g: 0, t: 0, d: 0, w: 0, a: 1, r: 1, gg: 1, bl: 1 }); var sira = 0;
    return { ag: ag,
      at: function (t, x, y, z, vx, vy, vz, boy, omur, renk, g2, buyu, w) { var o = S[sira = (sira + 1) % n]; o.o = o.s = omur; o.t = t; o.x = x; o.y = y; o.z = z; o.vx = vx; o.vy = vy; o.vz = vz; o.b = boy; o.bb = buyu || 0; o.g = g2 || 0; o.d = t === 4 || t === 2 ? 0 : MV.rnd() * 6; o.w = w || 0; o.a = 1; o.r = (renk >> 16 & 255) / 255; o.gg = (renk >> 8 & 255) / 255; o.bl = (renk & 255) / 255; o.r *= o.r; o.gg *= o.gg; o.bl *= o.bl; return o; },
      guncelle: function (dt, kx, kz) { for (var i = 0; i < n; i++) { var o = S[i], j = i * 4; if (o.o <= 0) { if (P[j + 3]) P[j + 3] = 0; continue; } o.o -= dt; o.vy -= o.g * dt; o.x += o.vx * dt - kx; o.y += o.vy * dt; o.z += o.vz * dt - kz; if (o.t === 0) { var f = Math.exp(-2.6 * dt); o.vx *= f; o.vz *= f; o.vy *= f; } o.b += o.bb * dt; o.d += o.w * dt; var k = Math.max(0, o.o / o.s), g = Math.min(1, (1 - k) * 9 + .35); P[j] = o.x; P[j + 1] = o.y; P[j + 2] = o.z; P[j + 3] = o.o > 0 ? o.b * (o.t === 0 ? g * (.45 + .55 * Math.min(1, k * 2.2)) : o.t === 1 ? Math.min(1, k * 2.5) : 1) : 0; K[j] = o.r; K[j + 1] = o.gg; K[j + 2] = o.bl; K[j + 3] = o.t === 0 ? .4 + k : Math.min(1, k * 1.8); D[i * 2] = o.t; D[i * 2 + 1] = o.d; } pa.needsUpdate = ka.needsUpdate = da.needsUpdate = true; },
      temizle: function () { S.forEach(function (o) { o.o = 0; }); for (var i = 0; i < n; i++) P[i * 4 + 3] = 0; pa.needsUpdate = true; }
    };
  }
  /* ---------- kartopunun kendisi ---------- */
  function kure() {
    var g = top(1, 5, .012, 3); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.setAttribute('aTon', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); MV.yumusakN(g);
    var m = uyar(MV.boya({ yum: .16, isl: .25, u: { uPar: { value: 0 } }, desen: `vec3 q=normalize(p); float s=atan(q.x,q.z), y=q.y; float n=gr(q.xy*4.+q.z*2.)*.6+gr(q.zy*9.+q.x*3.)*.4;
      c=mix(R(206.,232.,252.),vec3(1.),smoothstep(.25,.65,n)); float k=sin(s*2.+y*5.5+n*1.2); c=mix(c,R(126.,196.,240.),smoothstep(.60,.82,k)*.75); c=mix(c,R(190.,168.,250.),smoothstep(.66,.88,-k)*.6);
      float cz=gr(q.xz*16.+q.y*11.); c=mix(c,R(150.,190.,236.),smoothstep(.70,.80,cz)*.45); c=mix(c,vec3(1.,.97,.75),uPar);` }), 'duz');
    var a = new THREE.Mesh(g, m), k = new THREE.Mesh(g, uyar(MV.kontur(2.5), 'duz')); a.add(k); a.frustumCulled = k.frustumCulled = false; a.par = m.userData.u.uPar; return a;
  }
  /* ---------- büyük an: Miranda'nın uçurumu ---------- */
  function ucurum(H) {
    var G = new THREE.Group(), i, j, R = Rn(5), KD = 'c=mix(c,R(70.,64.,170.),uUz);';
    function duzAg(g, mat, kon) { if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.setAttribute('aTon', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); var a = new THREE.Mesh(g, uyar(mat, 'duz')); a.frustumCulled = false; if (kon) { MV.yumusakN(g); var k = new THREE.Mesh(g, uyar(MV.kontur(4), 'duz')); k.frustumCulled = false; a.add(k); } G.add(a); return a; }
    /* duvar: yuvarlak burun, dikey oluklar, çıkıntılı katmanlar */
    function duvar(x0, z0, en, der, yon, boy, tohum, uz, ny, nv, ek) {
      var P = [], I = [], s = tohum; for (i = 0; i <= ny; i++) for (j = 0; j <= nv; j++) { var y = i / ny, v = j / nv, Y = 2 - y * (boy + 6), kat = Y * .42 + sin(v * 5 + s) * .5, cik = Math.max(0, 1 - Math.abs((kat - Math.floor(kat)) - .12) * 6) * .7, ol = .55 * sin(v * 23 + s) * cos(Y * .13 + s) + .35 * sin(v * 47 + Y * .09), gir = 1.3 * sin(Y * .11 + s) + .7 * sin(Y * .29 + s * 2); var a = v * PI * .5;
        var ust = i === 0 ? 1 : 0; P.push(x0 + yon * (gir * .6 + (ol + cik) * cos(a) - en * (1 - cos(a)) - (ust ? 1.2 : 0)) - (ek || 0) * Math.max(0, (v - .7) / .3), i === 0 ? 0 : Math.min(0, Y), z0 + der * sin(a) + (ol + cik) * sin(a) - (ust ? 1.2 : 0)); }
      for (i = 0; i < ny; i++) for (j = 0; j < nv; j++) { var b = i * (nv + 1) + j; if (yon > 0) I.push(b, b + 1, b + nv + 1, b + 1, b + nv + 2, b + nv + 1); else I.push(b, b + nv + 1, b + 1, b + 1, b + nv + 1, b + nv + 2); } for (i = 0; i < I.length; i += 3) { var q = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = q; }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      return duzAg(g, MV.boya({ yum: .2, isl: .35, cift: true, u: { uUz: { value: uz } }, desen: 'float n=gr(p.xy*vec2(.9,.35))*.6+gr(p.zy*vec2(2.2,.8)+4.)*.4, k=p.y*.42+gr(vec2(p.z*.5+p.x*.3,3.))*1.2; float s=fract(k); c=mix(R(96.,150.,222.),R(150.,222.,240.),smoothstep(.2,.75,n)); c=mix(c,R(110.,104.,206.),smoothstep(.62,.78,gr(vec2(k*.7,p.z*.25)))*.7); c=mix(c,R(232.,252.,255.),smoothstep(.0,.06,s)*smoothstep(.26,.14,s)*.9); c=mix(c,R(70.,84.,190.),smoothstep(.93,1.,s)*.55); c=mix(c,vec3(1.),smoothstep(-1.4,-.2,p.y+n)*.95);' + KD }), false);
    }
    duvar(1.2, -9, 11, 17, 1, H, 1.3, 0, 110, 56, 20); duvar(19, -26, 13, 12, -1, H, 4.1, .38, 70, 22); duvar(-14, -46, 20, 14, 1, H, 7.7, .62, 50, 18); duvar(34, -62, 20, 14, -1, H, 2.2, .74, 50, 18);
    /* üst düzlük ve kar saçağı */
    var ust = new THREE.PlaneGeometry(40, 26, 56, 26); ust.rotateX(-PI / 2); ust.translate(-20.5, 0, -2); var p = ust.attributes.position; for (i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i), sn = Math.acos(MV.kis(1 - Math.max(0, Math.asin(MV.kis((z + 9) / 17, 0, 1)) && (1 - cos(Math.asin(MV.kis((z + 9) / 17, 0, 1))))), -1, 1)); var kn = 1.0 - 11 * (1 - cos(Math.asin(MV.kis((z + 9) / 17, 0, 1)))); if (x > kn) p.setX(i, kn); var kx = p.getX(i), te = MV.yum(-6.5, -12.5, z) * MV.yum(1.2, -3.5, kx); p.setY(i, z < -14.5 ? -7 : .02 + .12 * sin(x * .7) * cos(z * .5) + te * (1.5 + .8 * sin(kx * .55 + 1) + .45 * sin(kx * 1.25))); if (z < -8) p.setZ(i, z + .9 * sin(kx * .8) * MV.yum(-8, -13, z)); } ust.computeVertexNormals();
    duzAg(ust, MV.boya({ yum: .3, isl: .2, desen: 'float n=gr(p.xz*.8)*.6+gr(p.xz*2.4)*.4; c=mix(R(168.,224.,240.),R(240.,252.,255.),smoothstep(.3,.65,n));' }));
    var SP = []; for (i = 0; i < 15; i++) { var zz = -8 + i * 1.12, as = Math.asin(MV.kis((zz + 9) / 17, 0, 1)), xx = 1.0 - 11 * (1 - cos(as)); SP.push([top(1, 2, .05, i), 0, M(xx + .1, -.12 - .1 * R(), zz, 1.0 + .3 * R(), .48 + .2 * R(), .95)]); if (i % 2) SP.push([kristal(.16, 1.2 + R() * 1.3, 5, i + 2), 1, M(xx + .55, -.35, zz + .2, 1, 1, 1, PI), 0]); }
    for (i = 0; i < 15; i++) SP.push([top(1, 2, .05, i + 60), 0, M(-10.6 - i * 1.25, -.12 - .1 * R(), 7.7 + .3 * R(), 1.05 + .3 * R(), .48 + .2 * R(), .95)]);
    var sg = birles(SP); duzAg(sg, MV.boya({ yum: .16, isl: .5, desen: 'float n=gr(p.xz*2.); c=mix(R(222.,238.,255.),vec3(1.),n); if(vU.x>1.) c=mix(R(90.,200.,240.),R(220.,250.,255.),vU.y);' }), true);
    /* arka kenarda ve uzak uçurumların başında yuvarlak kar yığınları */
    var KY = []; for (i = 0; i < 11; i++) KY.push([top(1, 2, .06, i + 3), 0, M(-1.2 - i * 2.5 - R(), .15 + .25 * R(), -12.4 - R() * 1.6, 1.7 + .8 * R(), .9 + .8 * R(), 1.2)]); [[19, -26, -1, 13, 12], [-14, -46, 1, 20, 14], [34, -62, -1, 20, 14]].forEach(function (d) { for (var n = 0; n < 9; n++) { var a = n / 8 * PI * .5, bo = d[1] < -40 ? 1.6 : 1.1; KY.push([top(1, 2, .06, n + 20), 0, M(d[0] - d[2] * (d[3] * (1 - cos(a)) + .7), .1 + .3 * R(), d[1] + d[4] * sin(a) - .6, bo * (1.5 + .6 * R()), bo * (.7 + .5 * R()), bo * 1.3)]); KY.push([top(1, 2, .06, n + 40), 0, M(d[0] - d[2] * (3 + n * 2.1), .3, d[1] - 1.5, bo * (2 + R()), bo * (.8 + .7 * R()), bo)]); } });
    duzAg(birles(KY), MV.boya({ yum: .22, isl: .25, desen: 'float n=gr(p.xy*.9)*.6+gr(p.xy*2.6)*.4; c=mix(R(206.,232.,252.),vec3(1.),smoothstep(.25,.6,n)); c=mix(c,R(132.,124.,214.),smoothstep(-16.,-60.,p.z)*.62);' }), false);
    /* duvarda kristaller */
    var KR = []; for (i = 0; i < 30; i++) { var yy = -5 - (H - 9) * (i + R() * .7) / 30, v = .12 + .42 * R(), a = v * PI * .5; KR.push([kristal(.28 + .3 * R(), 1.5 + 1.8 * R(), 6, i + 30), i % 3, M(1.2 - 11 * (1 - cos(a)) + .6 * 1.3 * sin(yy * .11 + 1.3), yy, -9 + 17 * sin(a), 1, 1, 1, .5 * R(), 0, -1.0 + .5 * R()), 0]); if (i % 2) KR.push([kristal(.2, 1.1, 6, i + 80), (i + 1) % 3, M(1.2 - 11 * (1 - cos(a)) + .78 * sin(yy * .11 + 1.3), yy - .3, -8.4 + 17 * sin(a), 1, 1, 1, .9, 0, -1.3), 0]); }
    duzAg(birles(KR), MV.boya({ yum: .1, isl: 1, desen: 'vec3 a=vU.x<1.?R(60.,205.,240.):vU.x<2.?R(196.,110.,250.):R(255.,130.,196.); c=mix(a*.85,mix(a,vec3(1.),.75),vU.y);' }), true);
    /* güler yüz: top minik bir uyduya dönüşünce takılır */
    function parcaG(PP, desen, ust2, isl) { var g = birles(PP); g.setAttribute('aTon', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); var a = new THREE.Mesh(g, uyar(MV.boya({ yum: .16, isl: isl, desen: desen }), 'duz')), k = new THREE.Mesh(g, uyar(MV.kontur(4), 'duz')); a.add(k); a.frustumCulled = k.frustumCulled = false; ust2.add(a); return a; }
    var yuz = new THREE.Group(), gz = []; G.add(yuz); [-1, 1].forEach(function () { gz.push(parcaG([[top(.34, 2), 0, M(0, 0, 0, .85, 1.2, .5)], [top(.12, 1), 1, M(-.08, .14, .15, 1, 1.1, .5)], [top(.06, 1), 1, M(.09, -.13, .16, 1, 1, .5)]], 'c=vU.x<1.?R(44.,24.,66.):vec3(1.);', yuz, .9)); });
    var AG = [], n0 = 9; for (i = 0; i < n0; i++) { var a0 = -1.05 + 2.1 * i / n0, a1 = -1.05 + 2.1 * (i + 1) / n0; AG.push([boru(Math.sin(a0) * .52, -cos(a0) * .42, 0, Math.sin(a1) * .52, -cos(a1) * .42, 0, .075), 0]); }
    var agiz = parcaG(AG, 'c=R(120.,34.,92.);', yuz, .3), yanak = parcaG([[top(.2, 2), 0, M(-1.0, 0, -.12, 1, .7, .4)], [top(.2, 2), 0, M(1.0, 0, -.12, 1, .7, .4)]], 'c=R(255.,140.,176.);', yuz, .2);
    /* ışık halesi ve uçuş izi (3 yıldızda gökkuşağı) */
    var hale = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uG: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 q; uniform float uT,uG; void main(){ float r=length(q),t=atan(q.y,q.x); float a=pow(max(0.,1.-r),1.5)*1.5+max(0.,1.-r)*.55*smoothstep(.2,1.,sin(t*7.+uT*.8)*.5+.5)*smoothstep(.3,.5,r); gl_FragColor=vec4(vec3(1.,.90,.55)*a*uG,1.); }' })); hale.renderOrder = 4; hale.frustumCulled = false; G.add(hale);
    var IN = 90, IP = new Float32Array(IN * 6), IB = new Float32Array(IN * 4), II = []; for (i = 0; i < IN; i++) { IB[i * 4] = -1; IB[i * 4 + 2] = 1; IB[i * 4 + 1] = IB[i * 4 + 3] = i / (IN - 1); if (i) II.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
    var ig = new THREE.BufferGeometry(), ip = new THREE.BufferAttribute(IP, 3); ip.setUsage(THREE.DynamicDrawUsage); ig.setAttribute('position', ip); ig.setAttribute('aB', new THREE.BufferAttribute(IB, 2)); ig.setIndex(II);
    var kuyruk = new THREE.Mesh(ig, new THREE.ShaderMaterial({ uniforms: { uGok: { value: 0 }, uT: U.uT }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec2 aB; varying vec2 b; void main(){ b=aB; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 b; uniform float uGok,uT; void main(){ float x=b.x*.5+.5,k=floor(x*6.); vec3 g=k<1.?vec3(.62,.36,1.):k<2.?vec3(.26,.62,1.):k<3.?vec3(.30,.88,.56):k<4.?vec3(1.,.86,.24):k<5.?vec3(1.,.56,.16):vec3(1.,.32,.44); float e=smoothstep(0.,.10,x)*smoothstep(1.,.90,x); vec3 c=mix(vec3(.78,.95,1.),g,uGok); c+=.18*smoothstep(.8,1.,sin(b.y*26.-uT*9.)); float a=b.y*mix(.5*e*e,.92*e,uGok); gl_FragColor=vec4(c,a); }' })); kuyruk.frustumCulled = false; kuyruk.renderOrder = 3; kuyruk.n = IN; G.add(kuyruk);
    return { grup: G, yuz: yuz, goz: gz, agiz: agiz, yanak: yanak, hale: hale, kuyruk: kuyruk };
  }
  window.URANUS_M = { L: L, U: U, h: h, gol: gol, yol: yol, yolZ: yolZ, yolX: yolX, sar: sar, cok: cok, zemin: zemin, golgeler: golgeler, iz: iz, gok: gok, tane: tane, kure: kure, ucurum: ucurum, bicim: BIC, geoSil: function () { for (var k in geo) geo[k].dispose(); geo = {}; } };
})();
