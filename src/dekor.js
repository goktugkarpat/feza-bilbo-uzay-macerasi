/* Boyalı ortak nesneler. Sahibi: dekor.
   Hepsi YENİ bir {grup, guncelle(dt)?} verir; biçimler önbellekte paylaşılır (geometri/malzemeyi dispose ETME, yalnız grup'u sahneden çıkar). Yarıçap ≈ 1 birim: grup.scale ile büyüt.
   Son değişken her yerde o = {kalin: çizgi kalınlığı/100 birim (6), ince: 0 kaba · 1 orta · 2 ince}.
     DEKOR.yildiz({yuz,hale,renk})        altın tombul yıldız; merkezli, +z'ye bakar; guncelle: salınır, göz kırpar
     DEKOR.kristal(renk,{tohum,tek})      kristal öbeği; tabanı y=0, boyu ~1.7
     DEKOR.kaya(tur,tohum,o)              tur: merkur venus lav ay mars asteroit pluton miranda neptun dunya · 'mars:yassi' 'mars:sivri' 'mars:kemer' 'mars:cakil'; MERKEZLİ (yuvarlanabilir)
     DEKOR.krater(tur|renk,{zemin:'#..'})  yere yatan çukur; tabanı y=0, yarıçap 1; zemin: dış eteğin karışacağı yer rengi (coklu'da da geçerli)
     DEKOR.buz(tur)                       parca (merkezli) · kaya (merkezli) · kule cicek (tabanlı) · elmas (merkezli)
     DEKOR.bulut(renk,{tohum,simsek})     merkezli, eni ~3; guncelle: nefes alır · b.sis(0..1) şişme (şimşek öncesi)
     DEKOR.pitir({boy})                   tek gözlü dost = UZAYLI.olustur('pitir') (kullanımı kar_uzayli.js başında): anim('dur'|'sevin'|'selam'|'gul'|'saskin'|'uyku'…) bakis(x,y,z) hop() durt()
     DEKOR.sonda({parasut}) · DEKOR.uydu({eski}) (u.gidikla()) · DEKOR.bayrak({tur:'feza'|'turk'}) (dip y=0, boy 2.4)
     DEKOR.balonKesif({ic:nesne})         keşif baloncuğu, merkezli; b.patla() → .5 sn'de açılıp kaybolur, b.bitti
     DEKOR.inisAraci()                    Ay iniş aracı; tabanı y=0, boy ~2
     DEKOR.tepeSerit({en,yuk,alt,renk:[ışık,gölge,dip],tur:'tepe'|'dag'|'masa'|'kumul'|'krater'|'bulut',tohum,sik,cizgi})
                                          uzak silüet; en ≥ ekranda görünen en. s.kaydir(kameraX, oran) sonsuz paralaks (oran .15 uzak … .65 yakın) · s.yukseklik(x)
     DEKOR.coklu(tur,n,{cesit,hale,kalin,ince}) → {ag, koy(i,x,y,z,o,donme), renk(i,'#..'), gizle(i), bitir()}
        tur: 'yildiz' 'kristal:#9ff0ff' 'kaya:mars' 'kaya:mars:cakil' 'krater:ay' 'buz:elmas' 'bulut:#ffffff' 'sonda' 'uydu' …  o: sayı ya da [x,y,z] · donme: z açısı ya da [x,y,z]
        koy/gizle'lerin ardından karede BİR kez bitir(). ag bir Group'tur (içinde InstancedMesh'ler).
     DEKOR.hale(renk,boy) ışıma levhası · DEKOR.adlar deneme listesi */
(function () {
  'use strict';
  var PI = Math.PI, C = function (r) { return new THREE.Color(r); }, V3 = THREE.Vector3, BEL = {}, ISLER = {};
  function rs(t) { return MV.rasgele((t | 0) * 7919 + 13); }
  function kis(x, a, b) { return x < a ? a : x > b ? b : x; }
  function yum(a, b, x) { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  /* ---------- ortak boya. uv.x = tür*2 + u, uv.y = v; renk köşelerde ----------
     0 taş/boyalı mat · 1 parlak · 2 ışıyan · 3 güneş paneli · 5 kristal · 6 göz/düz parlak · 7 çizgili kumaş · 8 bulut · 9 lav çatlaklı taş · 10 kar/buz */
  var MAT = null;
  function mat() {
    if (MAT) return MAT;
    MAT = MV.boya({ isl: .3, desen: `
      float tu=floor(vU.x*.5+.002), uu=fract(vU.x*.5+.002)*2., vv=vU.y; vec3 w0=c;
      if(tu<.5||tu>8.5){
        float a=gr(p.xy*vec2(1.7,3.1)+p.z*1.9+3.), b=gr(p.zy*vec2(4.1,7.3)+p.x*3.3+11.), e=gr(vec2(p.x*5.-p.y*2.,p.z*8.+p.y*5.)), d=a*.6+b*.4;
        c=mix(c,doy(c*.80,1.15),(1.-ks(.40,d))*.75); c=mix(c,min(c*1.18+.015,1.),ks(.60,d)*.75); isl=.10;
        if(tu<1.) c*=1.-.24*ks(.80,e);
        if(tu>8.5&&tu<9.5){ float k=abs(a*.55+gr(p.yx*2.6+p.z*2.2)*.45-.5); c=mix(R(255,120,30),c,ks(.030,k)); c=mix(R(255,226,96),c,ks(.012,k)); duz=(1.-ks(.034,k)); }
        if(tu>9.5){ isl=.42; c=mix(w0,c,.45); c=mix(c,vec3(1.),ks(.83,e)*.8); }
      } else if(tu<1.5){ float a=gr(p.xy*vec2(1.6,2.8)+p.z*1.7+5.); c=mix(c,c*.90,1.-ks(.42,a)); isl=.75; }
      else if(tu<2.5){ duz=1.; }
      else if(tu<3.5){ vec2 g=vec2(uu*4.,vv*3.), h=abs(fract(g)-.5); float cz=max(ks(.44,h.x),ks(.44,h.y)); c=mix(c*(.82+.36*hs(floor(g)+.5)),R(170,214,255),cz*.85);
        c=mix(c,vec3(1.),(ks(.0,uu-vv*.5-.10)-ks(.09,uu-vv*.5-.10))*.35); isl=.25; }
      else if(tu<5.5){ float s=uu*.9+vv*.42; float b1=ks(.42,s)-ks(.56,s), b2=ks(.63,s)-ks(.67,s); c=mix(c,min(c*1.25+.22,1.),max(b1,b2)*.75*smoothstep(.12,.4,vv)); duz=.34; isl=.55; }
      else if(tu<6.5){ isl=.9; }
      else if(tu<7.5){ c=mix(c,R(255,247,232),step(.5,fract(uu*5.))); c*=mix(.90,1.,ks(.38,gr(p.xy*vec2(3.,5.)))); isl=.2; }
      else { float a=gr(p.xy*vec2(1.5,2.6)+p.z); c=mix(c,min(c*1.10+.03,1.),ks(.55,a)*.6); duz=.12; isl=0.; }` });
    MAT.vertexColors = true; return MAT;
  }
  /* ---------- parçalar ---------- */
  function yaz(g, renk, tur, uv) { // renk: '#', Color ya da f(x,y,z,nx,ny,nz,c); uv: f(i)→[u,v]
    var p = g.attributes.position, n = g.attributes.normal, N = p.count, R = new Float32Array(N * 3), U = new Float32Array(N * 2), e = g.attributes.uv, c = C('#fff'), s = typeof renk === 'function' ? null : C(renk);
    for (var i = 0; i < N; i++) {
      if (s) c.copy(s); else renk(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), c); R[i * 3] = c.r; R[i * 3 + 1] = c.g; R[i * 3 + 2] = c.b;
      U[i * 2] = tur * 2 + .02 + .94 * (uv && e ? kis(e.getX(i), 0, 1) : 0); U[i * 2 + 1] = uv && e ? e.getY(i) : 0;
    }
    g.setAttribute('color', new THREE.BufferAttribute(R, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return g;
  }
  var E = new THREE.Euler(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4();
  function tasi(g, x, y, z, o, dx, dy, dz) { Q.setFromEuler(E.set(dx || 0, dy || 0, dz || 0)); var s = Array.isArray(o) ? o : [o || 1, o || 1, o || 1]; g.applyMatrix4(M4.compose(new V3(x, y, z), Q, new V3(s[0], s[1], s[2]))); return g; }
  function birles(L) {
    var ad = ['position', 'normal', 'color', 'uv'], b = [3, 3, 3, 2], n = 0, m = 0; L.forEach(function (g) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; });
    var g = new THREE.BufferGeometry(), I = new Uint32Array(m), A = b.map(function (k) { return new Float32Array(n * k); }), o = 0, q = 0;
    L.forEach(function (h) { var s = h.attributes.position.count, i, k; ad.forEach(function (a, j) { A[j].set(h.attributes[a].array.subarray(0, s * b[j]), o * b[j]); }); k = h.index ? h.index.count : s; for (i = 0; i < k; i++) I[q++] = o + (h.index ? h.index.getX(i) : i); o += s; h.dispose(); });
    ad.forEach(function (a, j) { g.setAttribute(a, new THREE.BufferAttribute(A[j], b[j])); }); g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(I) : I, 1)); g.computeBoundingSphere(); return g;
  }
  /* yumuşak biçim: uzaklık işlevinden ağ (yüzey ağları). f(x,y,z) <0 içerisi; k: yarı kutu [x,y,z] ya da [x0,y0,z0,x1,y1,z1]; n: en uzun kenardaki bölme */
  function ag(f, k, n) {
    if (k.length === 3) k = [-k[0], -k[1], -k[2], k[0], k[1], k[2]];
    var h = Math.max(k[3] - k[0], k[4] - k[1], k[5] - k[2]) / n, X = Math.ceil((k[3] - k[0]) / h) + 1, Y = Math.ceil((k[4] - k[1]) / h) + 1, Z = Math.ceil((k[5] - k[2]) / h) + 1, D = new Float32Array(X * Y * Z), x, y, z, i;
    for (z = i = 0; z < Z; z++) for (y = 0; y < Y; y++) for (x = 0; x < X; x++) D[i++] = f(k[0] + x * h, k[1] + y * h, k[2] + z * h);
    var no = new Int32Array(X * Y * Z).fill(-1), P = [], N = [], I = [], sx = 1, sy = X, sz = X * Y, e = h * .2;
    for (z = 0; z < Z - 1; z++) for (y = 0; y < Y - 1; y++) for (x = 0; x < X - 1; x++) {
      var b = x + y * sy + z * sz, px = 0, py = 0, pz = 0, s = 0, a, c, t;
      for (var q = 0; q < 12; q++) { // hücrenin 12 kenarı
        var ek = q >> 2, u = q & 1, v = (q >> 1) & 1, ax = ek === 0 ? 0 : u, ay = ek === 1 ? 0 : ek === 0 ? u : v, az = ek === 2 ? 0 : v; a = D[b + ax + ay * sy + az * sz]; c = D[b + ax + ay * sy + az * sz + (ek === 0 ? sx : ek === 1 ? sy : sz)];
        if ((a < 0) === (c < 0)) continue; t = a / (a - c); px += ax + (ek === 0 ? t : 0); py += ay + (ek === 1 ? t : 0); pz += az + (ek === 2 ? t : 0); s++;
      }
      if (!s) continue; px = k[0] + (x + px / s) * h; py = k[1] + (y + py / s) * h; pz = k[2] + (z + pz / s) * h; var gx, gy, gz, l;
      for (q = 0; q < 3; q++) { gx = f(px + e, py, pz) - f(px - e, py, pz); gy = f(px, py + e, pz) - f(px, py - e, pz); gz = f(px, py, pz + e) - f(px, py, pz - e); l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (q < 2) { t = kis(f(px, py, pz) / Math.max(l / (2 * e), .3), -h * .6, h * .6); px -= gx * t; py -= gy * t; pz -= gz * t; } }
      no[b] = P.length / 3; P.push(px, py, pz); N.push(gx, gy, gz);
    }
    function dort(a, b, c, d, ters) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (ters) { var t = b; b = d; d = t; } var u = function (m, n) { return Math.hypot(P[m * 3] - P[n * 3], P[m * 3 + 1] - P[n * 3 + 1], P[m * 3 + 2] - P[n * 3 + 2]); }; if (u(a, c) < u(b, d)) I.push(a, b, c, a, c, d); else I.push(b, c, d, b, d, a); }
    for (z = 1; z < Z - 1; z++) for (y = 1; y < Y - 1; y++) for (x = 1; x < X - 1; x++) {
      i = x + y * sy + z * sz; var ic = D[i] < 0;
      if (ic !== D[i + sx] < 0) dort(no[i - sy - sz], no[i - sz], no[i], no[i - sy], !ic);
      if (ic !== D[i + sy] < 0) dort(no[i - sx - sz], no[i - sx], no[i], no[i - sz], !ic);
      if (ic !== D[i + sz] < 0) dort(no[i - sx - sy], no[i - sy], no[i], no[i - sx], !ic);
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  function az(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }          // yumuşak birleşim
  function cok(a, b, k) { return -az(-a, -b, k); }
  function kap(x, y, z, a, b, r0, r1) { var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = kis((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); return Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - (r0 + (r1 - r0) * t); }
  function kur(x, y, z, a, b, c, r) { return Math.hypot(x - a, y - b, z - c) - r; }
  /* yuvarlak kenarlı kutu (yarı boylar) */
  function kutu(a, b, c, r) {
    var g = new THREE.BoxGeometry(2, 2, 2, 6, 6, 6), p = g.attributes.position, n = g.attributes.normal, B = [a, b, c], q = [0, 0, 0], i, j, t, l;
    for (i = 0; i < p.count; i++) { var o = [p.getX(i), p.getY(i), p.getZ(i)]; for (j = 0; j < 3; j++) { t = Math.round(o[j] * 3); q[j] = Math.sign(t) * Math.max(0, Math.abs(t) - 1) / 2; o[j] = Math.sign(t) * (B[j] - r); } l = Math.hypot(q[0], q[1], q[2]); p.setXYZ(i, o[0] + q[0] / l * r, o[1] + q[1] / l * r, o[2] + q[2] / l * r); n.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); }
    return g;
  }
  function kure(r, a, b) { return new THREE.SphereGeometry(r, a || 16, b || 12); }
  function torna(L, s) { return new THREE.LatheGeometry(new THREE.SplineCurve(L.map(function (p) { return new THREE.Vector2(p[0], p[1]); })).getPoints(L.length * 4), s || 20); }
  function boru(L, r, n) { var c = new THREE.CatmullRomCurve3(L.map(function (p) { return new V3(p[0], p[1], p[2]); })), g = new THREE.TubeGeometry(c, n || 10, r, 7); return g; }
  /* pahlı prizma: kristal, elmas. pr: [[yarıçap, y], …] alttan üste; uçlar kapanır */
  function prizma(n, pr, pah, renk, egX, egZ, tur, duzsuz) {
    var P = [], U = [], I = [], r = pr.length, w = n * 2, i, j, f, a, y0 = pr[0][1], y1 = pr[r - 1][1], ca = Math.cos(PI / n);
    for (i = 0; i < r; i++) for (f = 0; f < n; f++) for (j = 0; j < 2; j++) { a = (f + (j ? 1 - pah : pah)) / n * 2 * PI; var o = (a % (2 * PI / n)) - PI / n, R = pr[i][0] * ca / Math.cos(o) * (duzsuz ? 1 + duzsuz * Math.sin(f * 2.4 + 1) : 1), t = (pr[i][1] - y0) / (y1 - y0); P.push(Math.cos(a) * R + (egX || 0) * t * t, pr[i][1], Math.sin(a) * R + (egZ || 0) * t * t); U.push(j, t); }
    for (i = 0; i < r - 1; i++) for (j = 0; j < w; j++) { var b = i * w + j, c = i * w + (j + 1) % w; I.push(b, b + w, c, c, b + w, c + w); }
    [0, r - 1].forEach(function (i) { var m = P.length / 3; P.push(i ? egX || 0 : 0, pr[i][1], i ? egZ || 0 : 0); U.push(.5, i ? 1 : 0); for (j = 0; j < w; j++) { var b = i * w + j, c = i * w + (j + 1) % w; i ? I.push(m, c, b) : I.push(m, b, c); } });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return yaz(g, renk, tur === undefined ? 5 : tur, true);
  }
  /* ---------- biçimler: BICIM[ad](arg…, ince) → geometri (önbellekli) ---------- */
  function al(anahtar, f) { return BEL[anahtar] || (BEL[anahtar] = MV.yumusakN(f())); }
  function gozler(x, y, z, r, L, egim) { // sevimli iki göz + gülücük (tek parçada)
    [-1, 1].forEach(function (s) { L.push(yaz(tasi(kure(1, 14, 10), s * x, y, z, [r * .78, r, r * .5], egim || 0, s * .22, 0), '#2b1540', 6), yaz(tasi(kure(1, 8, 6), s * x - r * .22, y + r * .36, z + r * .44, [r * .30, r * .34, r * .16]), '#ffffff', 2)); });
  }
  function yildizGeo(yuz, renk, ince) {
    var n = [16, 24, 34][ince], b = C(renk), ic = C(renk).lerp(C('#fff6b0'), .75), dis = C(renk).lerp(C('#ff7a12'), .55), uc = [], i; for (i = 0; i < 5; i++) uc.push([Math.sin(i * 2 * PI / 5) * .80, Math.cos(i * 2 * PI / 5) * .80, 0]);
    var o = [0, 0, 0], g = ag(function (x, y, z) { z *= 1.3; var d = Math.hypot(x, y, z) - .46; for (var i = 0; i < 5; i++) d = az(d, kap(x, y, z, o, uc[i], .36, .155), .16); return d; }, [1.02, 1.02, .5], n);
    var L = [yaz(g, function (x, y, z, nx, ny, nz, c) { var r = Math.hypot(x, y); c.copy(b).lerp(ic, yum(.55, .0, r) * .8).lerp(dis, yum(.62, 1, r) * .55 + yum(0, -.9, nz) * .4); }, 1)];
    if (yuz) { gozler(.17, .07, .36, .105, L); L.push(yaz(boru([[-.11, -.11, .385], [-.05, -.165, .40], [.05, -.165, .40], [.11, -.11, .385]], .022, 8), '#8a2a3c', 6)); [-1, 1].forEach(function (s) { L.push(yaz(tasi(kure(1, 10, 8), s * .30, -.06, .325, [.075, .05, .03], 0, s * .5, 0), '#ff8a5c', 0)); }); }
    return birles(L);
  }
  var TAS = { // [orta, üst (ışıklı toz), alt, uv türü, çukurlu mu]
    merkur: ['#978fb4', '#d2c9e2', '#4d4278', 0, 1], venus: ['#b9552c', '#f2a24a', '#6d1f38', 0, 0], lav: ['#6b2c3e', '#a8483a', '#3c1838', 9, 0], ay: ['#b7b2d0', '#ece9f8', '#6c659a', 0, 1], mars: ['#d9653a', '#f7a670', '#87303a', 0, 0],
    asteroit: ['#8d7596', '#cdb2b8', '#46366a', 0, 1], pluton: ['#dcb6c6', '#fff3ec', '#8b6aa0', 10, 0], miranda: ['#93d3dc', '#ecfffd', '#4a5cb0', 10, 0], neptun: ['#4a72dc', '#9fd4ff', '#26307f', 10, 0], dunya: ['#8d93a8', '#c5cfb8', '#4d4a78', 0, 0], koyu: ['#54417f', '#8a70b4', '#2b1c55', 0, 1]
  };
  TAS.uranus = TAS.miranda; TAS.jupiter = ['#c8794a', '#ffd9a8', '#5a2a6b', 0, 0]; TAS.saturn = ['#c79a68', '#ffe6b4', '#6a4a7c', 0, 0]; TAS.kuyruklu = TAS.miranda;
  function kayaGeo(tur, bicim, tohum, ince) {
    var T = TAS[tur] || TAS.asteroit, r = rs(tohum + 1), n = [13, 20, 32][ince], D = [], i, K = [], or = C(T[0]), us = C(T[1]), al = C(T[2]);
    var B = bicim === 'yassi' ? [1.12, .52, .92] : bicim === 'sivri' ? [.66, 1.25, .62] : bicim === 'cakil' ? [1, .78, .9] : [1, .86, .94], sert = bicim === 'cakil' ? .5 : .13;
    if (bicim === 'kemer') { // doğal taş kemer; tabanı y=-1
      var g = ag(function (x, y, z) { var a = Math.atan2(y + .55, x), R = .78 + .05 * Math.sin(a * 4 + tohum) * yum(-.55, .1, y), d = Math.hypot(Math.hypot(x, Math.max(y + .55, 0) * 1.05) - R, z * 1.05) - (.25 + .05 * Math.sin(a * 5 + 2) * yum(-.55, .0, y)); if (y < -.55) d = Math.hypot(Math.abs(x) - R, z) - .25 - (-.55 - y) * .38; d = az(d, Math.max(Math.hypot(x * .7, z) - .1, Math.abs(y + 1) - .02), .05); return cok(d, -1 - y, .1); }, [-1.3, -1.06, -.55, 1.3, .75, .55], n * 1.2 | 0);
      return yaz(g, boyaTas, T[3]);
    }
    for (i = 0; i < 13; i++) { var y = 1 - 2 * (i + .5) / 13, a = i * 2.39996 + r() * .7, q = Math.sqrt(1 - y * y), v = new V3(Math.cos(a) * q, y + (r() - .5) * .3, Math.sin(a) * q).normalize(); D.push(v.x, v.y, v.z, (T[4] ? .80 : .66) + r() * (T[4] ? .18 : .32)); }
    if (T[4] && bicim !== 'cakil') for (i = 0; i < 5; i++) { v = new V3(r() - .5, r() - .35, r() - .3).normalize(); K.push(v.x, v.y, v.z, .20 + r() * .20); }
    var f = function (x, y, z) { x /= B[0]; y /= B[1]; z /= B[2]; var d = -9, i; for (i = 0; i < D.length; i += 4) d = cok(d, x * D[i] + y * D[i + 1] + z * D[i + 2] - D[i + 3], sert); d = cok(d, Math.hypot(x, y, z) - 1.02, .1);
      for (i = 0; i < K.length; i += 4) { var R = K[i + 3], u = Math.hypot(x - K[i] * .93, y - K[i + 1] * .93, z - K[i + 2] * .93); d -= .055 * Math.exp(-Math.pow((u - R) / (R * .30), 2)); d = cok(d, R * 1.25 - Math.hypot(x - K[i] * (.93 + R * .82), y - K[i + 1] * (.93 + R * .82), z - K[i + 2] * (.93 + R * .82)), .05); } return d * Math.min(B[0], B[1], B[2]); };
    function boyaTas(x, y, z, nx, ny, nz, c) { c.copy(or).lerp(us, yum(.25, .85, ny) * .85).lerp(al, yum(.05, -.8, ny) * .75 + yum(-.2, -1, y) * .2); if (K.length) { var X = x / B[0], Y = y / B[1], Z = z / B[2]; for (var i = 0; i < K.length; i += 4) c.lerp(al, .62 * yum(K[i + 3] * 1.0, K[i + 3] * .55, Math.hypot(X - K[i] * .9, Y - K[i + 1] * .9, Z - K[i + 2] * .9))); } }
    return yaz(ag(f, [B[0] * 1.14, B[1] * 1.14, B[2] * 1.14], n), boyaTas, T[3]);
  }
  function kristalGeo(renk, tohum, tek, ince) {
    var r = rs(tohum + 3), k = C(renk), al = C(renk).lerp(C('#3a1f8a'), .55), us = C(renk).lerp(C('#ffffff'), .55), L = [], n = tek ? 1 : [4, 5, 7][ince], i;
    function bir(h, w, x, z, eg, yn) { var g = prizma(6, [[w * .62, 0], [w * .82, h * .12], [w, h * .66], [w * .93, h * .72], [w * .16, h * .985], [w * .05, h]], .10, function (a, y, b, d, e, f, c) { var t = y / h; c.copy(al).lerp(k, yum(0, .45, t)).lerp(us, yum(.55, 1, t) * .8); }, w * .25, 0, 5, .07); return tasi(tasi(g, 0, 0, 0, 1, 0, r() * 3, 0), x, -.06, z, 1, eg * Math.sin(yn), 0, -eg * Math.cos(yn)); }
    L.push(bir(1.75, .36, 0, 0, tek ? 0 : .06, 1));
    for (i = 1; i < n; i++) { var a = i / (n - 1) * 2 * PI + .5 + r() * .5, h = .70 + r() * .55; L.push(bir(h, .19 + h * .09, Math.cos(a) * .32, Math.sin(a) * .26, (.34 + r() * .26) * (1 - .35 * Math.sin(a)), a)); }
    return birles(L);
  }
  function buzGeo(tur, ince) {
    var L = [], i, r = rs(5), bu = C('#a9ecfb'), be = C('#f4feff'), mo = C('#5a78dc');
    if (tur === 'elmas') return prizma(8, [[.05, -.92], [.12, -.84], [.96, .06], [1, .14], [.96, .22], [.62, .50], [.56, .53]], .07, function (x, y, z, a, b, d, c) { c.copy(C('#7fd4ff')).lerp(C('#ffffff'), yum(-.5, .5, y)).lerp(C('#ff9fe0'), .42 * yum(.1, .9, a) + .2 * yum(-.2, -.9, y)); }, 0, 0, 5);
    if (tur === 'cicek') { // buz çiçeği: tabanı 0
      for (i = 0; i < 11; i++) { var k = i < 6 ? 1 : 0, a = i / (k ? 6 : 5) * 2 * PI + (k ? 0 : .5), h = k ? .95 : .72; L.push(tasi(prizma(4, [[.05, 0], [.17, h * .5], [.15, h * .62], [.02, h]], .16, function (x, y, z, p, q, s, c) { c.copy(mo).lerp(bu, yum(0, .4, y)).lerp(be, yum(.4, .95, y)); }), Math.cos(a) * .06, .04, Math.sin(a) * .06, [1, 1, .7], (k ? 1.05 : .5) * Math.sin(a), 0, -(k ? 1.05 : .5) * Math.cos(a))); }
      L.push(yaz(tasi(kure(.17, 14, 10), 0, .2, 0), '#ffe88a', 1)); return birles(L);
    }
    if (tur === 'kule') { // buzdan sivri kuleler + kar yığını
      [[0, 0, 1.9, .40, 0, 0], [.46, .06, 1.25, .30, .16, 0], [-.48, .02, 1.45, .31, -.13, 0], [.14, .40, .80, .25, .04, .16], [-.24, .42, .58, .22, -.08, .2], [.70, .20, .62, .19, .30, .1]].forEach(function (k, j) { var h = k[2], w = k[3];
        L.push(tasi(tasi(prizma(5, [[w, 0], [w * .92, h * .30], [w * .66, h * .60], [w * .60, h * .64], [w * .10, h * .985], [w * .03, h]], .12, function (x, y, z, a, b, d, c) { var t = y / h; c.copy(mo).lerp(bu, yum(.0, .5, t)).lerp(be, yum(.55, .72, t) * .85); }, w * .3 * (j % 2 ? 1 : -1), 0, 5, .10), 0, 0, 0, 1, 0, j * 1.9 + .4, 0), k[0], 0, k[1], 1, k[5], 0, -k[4])); });
      L.push(yaz(ag(function (x, y, z) { var d = Math.hypot(x, y * 3.2, z * 1.35) * .5 - .42; d = az(d, kur(x, y * 1.4, z, .5, .02, .35, .27), .15); d = az(d, kur(x, y * 1.4, z, -.45, .02, .38, .24), .15); return cok(d, -.0 - y, .04); }, [-1.05, -.06, -.85, 1.05, .45, .85], [16, 24, 34][ince]), function (x, y, z, nx, ny, nz, c) { c.copy(bu).lerp(be, yum(-.1, .6, ny)).lerp(mo, yum(.12, 0, y) * .45); }, 10)); return birles(L); }
    var B = tur === 'kaya' ? [1, .8, .95] : [1, .72, .8], D = []; for (i = 0; i < 9; i++) { var y = 1 - 2 * (i + .5) / 9, t = i * 2.39996 + r(), q = Math.sqrt(1 - y * y); D.push(Math.cos(t) * q, y, Math.sin(t) * q, .68 + r() * .26); }
    return yaz(ag(function (x, y, z) { x /= B[0]; y /= B[1]; z /= B[2]; var d = -9; for (var i = 0; i < D.length; i += 4) d = cok(d, x * D[i] + y * D[i + 1] + z * D[i + 2] - D[i + 3], .13); return d * .7; }, [1.25, 1.1, 1.2], [12, 19, 30][ince]), function (x, y, z, nx, ny, nz, c) { c.copy(bu).lerp(be, yum(0, .8, ny) * .9).lerp(mo, yum(0, -.9, ny) * .7); }, 10);
  }
  function bulutGeo(renk, tohum, ince) {
    var r = rs(tohum + 9), S = [], n = 6, i, k = C(renk).lerp(C('#8f7ad8'), .16), al = C(renk).lerp(C('#5a3fb4'), .55), us = C(renk).lerp(C('#fff'), .6); for (i = 0; i < n; i++) { var u = i / (n - 1) * 2 - 1; S.push([u * 1.08, .10 + (r() - .5) * .22 + .20 * (1 - u * u), (r() - .5) * .3, .27 + .22 * (1 - u * u) + r() * .09]); } S.push([-.42, .42, .05, .36], [.30, .58, 0, .40], [.05, .16, .38, .42], [-.72, .10, .30, .28], [.80, .08, .28, .30]);
    return yaz(ag(function (x, y, z) { var d = 9; for (var i = 0; i < S.length; i++) d = az(d, kur(x, y, z, S[i][0], S[i][1], S[i][2], S[i][3]), .07); return cok(d, -.24 - y, .22); }, [-1.6, -.4, -.8, 1.6, 1.1, .95], [18, 28, 42][ince]), function (x, y, z, nx, ny, nz, c) { c.copy(k).lerp(us, yum(.0, .8, ny) * .9).lerp(al, yum(.1, -.8, ny) * .85); }, 8);
  }
  function kraterGeo(tur, ince, zemin) {
    var T = TAS[tur] || (/^#/.test(tur) ? [tur, C(tur).lerp(C('#fff'), .4), C(tur).lerp(C('#2b1540'), .5), 0] : TAS.ay), or = C(T[0]), us = C(T[1]), al = C(T[2]), g = new THREE.LatheGeometry([[0, .012], [.35, .014], [.60, .03], [.74, .09], [.84, .20], [.92, .235], [1.0, .20], [1.12, .10], [1.26, .03], [1.42, 0]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), [28, 40, 56][ince]);
    var ze = C(zemin || '#fff'), x3 = g.index.array; for (var q = 0; q < x3.length; q += 3) { var w = x3[q]; x3[q] = x3[q + 1]; x3[q + 1] = w; }
    var p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), R = Math.hypot(x, z), d = 1 + .055 * Math.sin(a * 3 + 1) + .035 * Math.sin(a * 5 + 2); p.setXYZ(i, x * d, p.getY(i) * (1 + .22 * Math.sin(a * 4) * (R > .7 ? 1 : 0)), z * d); } g.computeVertexNormals();
    return yaz(g, function (x, y, z, nx, ny, nz, c) { var R = Math.hypot(x, z); c.copy(or).lerp(al, .85 * yum(.92, .70, R)).lerp(us, yum(.80, .92, R) * yum(1.12, .96, R) * .9); if (R < .74 && z < .1) c.lerp(al, .5); if (R < .5) c.lerp(or, .22); if (zemin) c.lerp(ze, yum(1.12, 1.34, R)); }, T[3]);
  }
  var SONDA = { govde: '#f4eefc', altin: '#ffb52e', mavi: '#3f6be0', koyu: '#4a3b86', kirmizi: '#ff5a5a' };
  function sondaGeo(parasut) {
    var L = [yaz(kure(.62, 24, 18), function (x, y, z, a, b, d, c) { c.copy(C(y > .02 ? '#fbf6ff' : '#ffb52e')); }, 1)], i, a;
    L.push(yaz(tasi(new THREE.TorusGeometry(.63, .075, 10, 28), 0, 0, 0, 1, PI / 2), SONDA.koyu, 1), yaz(tasi(kutu(.16, .10, .16, .05), 0, .64, 0), SONDA.koyu, 1), yaz(boru([[0, .7, 0], [.03, .92, 0], [0, 1.12, 0]], .032), SONDA.koyu, 1), yaz(tasi(kure(.085, 12, 8), 0, 1.16, 0), '#ff5a5a', 2));
    L.push(yaz(tasi(new THREE.TorusGeometry(.215, .06, 8, 22), 0, .22, .545, 1, -.36), SONDA.altin, 1), yaz(tasi(kure(.2, 16, 12), 0, .215, .52, [1, 1, .5], -.36), '#3a7bff', 6), yaz(tasi(kure(.06, 8, 6), -.07, .30, .615), '#ffffff', 2));
    for (i = 0; i < 3; i++) { a = i / 3 * 2 * PI + PI / 6; var x = Math.cos(a), z = Math.sin(a); L.push(yaz(boru([[x * .45, -.36, z * .45], [x * .72, -.62, z * .72], [x * .82, -.90, z * .82]], .055), SONDA.koyu, 1), yaz(tasi(kure(.15, 12, 8), x * .84, -.93, z * .84, [1, .45, 1]), SONDA.altin, 1)); }
    if (parasut) { var g = new THREE.SphereGeometry(1.15, 40, 10, 0, 2 * PI, 0, PI * .44), p = g.attributes.position; for (i = 0; i < p.count; i++) { a = Math.atan2(p.getZ(i), -p.getX(i)); var t = 1 - p.getY(i) / 1.15; p.setY(i, p.getY(i) * .8 - .10 * t * Math.abs(Math.cos(a * 5))); } g.computeVertexNormals(); var ic = g.clone(); L.push(yaz(tasi(g, 0, 1.75, 0), '#ff6a4d', 7, true));
      var x2 = ic.index.array; for (i = 0; i < x2.length; i += 3) { var q = x2[i]; x2[i] = x2[i + 1]; x2[i + 1] = q; } ic.computeVertexNormals(); L.push(yaz(tasi(ic, 0, 1.73, 0, .985), '#b8405a', 0)); for (i = 0; i < 5; i++) { a = i / 5 * 2 * PI + .3; L.push(yaz(boru([[0, .72, 0], [Math.cos(a) * .55, 1.25, Math.sin(a) * .55], [Math.cos(a) * 1.08, 1.86, Math.sin(a) * 1.08]], .016, 6), '#fff3df', 0)); } }
    return birles(L);
  }
  function uyduGeo(eski) {
    var f = eski ? function (h) { return C(h).lerp(C('#8a6a78'), .42); } : C, L = [], K = eski ? 5 : 8, s, i;
    L.push(yaz(kutu(.42, .50, .42, .13), f('#ffb733'), 1), yaz(tasi(kutu(.46, .10, .46, .06), 0, .30, 0), f('#f7f3ff'), 1), yaz(tasi(kutu(.46, .07, .46, .05), 0, -.34, 0), f('#7a5bd0'), 1));
    for (s = -1; s < 2; s += 2) { if (eski && s > 0) { var p2 = kutu(.40, .30, .035, .03), o2 = p2.attributes.position; for (i = 0; i < o2.count; i++) p2.attributes.uv.setXY(i, (o2.getX(i) / .4 + 1) / 2, (o2.getY(i) / .3 + 1) / 2); L.push(yaz(tasi(p2, .95, -.12, .04, 1, .25, .1, -.5), f('#3560e6'), 3, true), yaz(boru([[.40, 0, 0], [.62, .02, 0]], .05), f('#cfc6ee'), 1)); continue; }
      L.push(yaz(boru([[s * .40, 0, 0], [s * .72, 0, 0]], .055), f('#cfc6ee'), 1)); var p = kutu(.62, .36, .05, .045), u = p.attributes.uv, o = p.attributes.position; for (i = 0; i < o.count; i++) u.setXY(i, (o.getX(i) / .62 + 1) / 2, (o.getY(i) / .36 + 1) / 2); L.push(yaz(tasi(p, s * 1.30, 0, 0, 1, -.12), f('#3560e6'), 3, true)); [[0, .37], [0, -.37]].forEach(function (q) { L.push(yaz(tasi(kutu(.66, .045, .07, .04), s * 1.30, q[1], q[1] > 0 ? -.044 : .044), f('#f7f3ff'), 1)); }); }
    L.push(yaz(tasi(new THREE.TorusGeometry(.235, .055, 8, 24), 0, -.02, .42), f('#f7f3ff'), 1), yaz(tasi(kure(.215, 18, 12), 0, -.02, .40, [1, 1, .5]), eski ? '#5b5480' : '#2b3fae', 6), yaz(tasi(kure(.065, 8, 6), -.07, .07, .50), '#ffffff', 2), yaz(tasi(kure(.03, 8, 6), .08, -.08, .505), '#9fd4ff', 2));
    var t = torna([[.02, 0], [.20, .04], [.36, .15], [.43, .29], [.40, .285], [.32, .17], [.18, .085], [.0, .055]], 22); L.push(yaz(tasi(t, 0, .60, 0, 1, .55, 0, eski ? .6 : 0), f('#ffffff'), 1), yaz(tasi(boru([[0, .02, 0], [0, .34, 0]], .022), 0, .60, 0, 1, .55, 0, eski ? .6 : 0), f('#7a5bd0'), 1), yaz(boru([[0, .48, 0], [0, .62, 0]], .07), f('#7a5bd0'), 1));
    return birles(L);
  }
  function inisGeo() {
    var L = [yaz(tasi(prizma(8, [[.60, 0], [.74, .05], [.78, .42], [.70, .50], [.5, .52]], .08, '#ffb52e', 0, 0, 1), 0, .50, 0), '#ffb52e', 1)], i, a;
    L.push(yaz(tasi(ag(function (x, y, z) { var d = kur(x, y * 1.12, z, 0, 0, 0, .52); d = az(d, kur(x, y, z, 0, -.02, .34, .30), .12); return az(d, kur(x, y, z, .36, .10, -.12, .25), .10); }, [.75, .6, .75], 24), 0, 1.42, 0), '#f3eefc', 1));
    [-1, 1].forEach(function (s) { L.push(yaz(tasi(kure(.13, 14, 10), s * .20, 1.60, .455, [1, 1, .45], -.35, s * .35, 0), '#2b2f7e', 6), yaz(tasi(kure(.035, 8, 6), s * .20 - .04, 1.655, .51), '#ffffff', 2)); }); L.push(yaz(tasi(kutu(.15, .19, .05, .045), 0, 1.33, .63), '#ff8a1e', 1));
    for (i = 0; i < 4; i++) { a = i / 4 * 2 * PI + PI / 4; var x = Math.cos(a), z = Math.sin(a); L.push(yaz(boru([[x * .66, .86, z * .66], [x * .98, .55, z * .98], [x * 1.12, .10, z * 1.12]], .055), '#e8e0fa', 1), yaz(boru([[x * .62, .55, z * .62], [x * 1.05, .32, z * 1.05]], .038), '#7a5bd0', 1), yaz(tasi(kure(.20, 14, 8), x * 1.14, .07, z * 1.14, [1, .38, 1]), '#ffb52e', 1)); }
    L.push(yaz(torna([[.16, .50], [.22, .40], [.34, .24], [.30, .24], [.14, .42]], 18), '#6a5a9a', 1)); for (i = 0; i < 5; i++) L.push(yaz(tasi(kutu(.12, .022, .03, .02), 0, 1.02 - i * .17, .80 + i * .055), '#e8e0fa', 1));
    L.push(yaz(boru([[-.25, 1.8, -.1], [-.34, 2.05, -.12]], .022), '#6a5a9a', 1), yaz(tasi(torna([[0, 0], [.13, .03], [.2, .11], [.17, .11], [.0, .05]], 16), -.35, 2.05, -.12, 1, .5, 0, .4), '#ffffff', 1)); return birles(L);
  }
  /* ---------- ışıma levhası: hep kameraya bakar; tek ve çoklu ---------- */
  var HM = {};
  function haleMat(renk) {
    return HM[renk] || (HM[renk] = new THREE.ShaderMaterial({ uniforms: { uR: { value: C(renk) }, uG: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; mat4 m=modelViewMatrix;\n#ifdef USE_INSTANCING\n m=modelViewMatrix*instanceMatrix;\n#endif\n vec4 v=m*vec4(0.,0.,0.,1.); float s=length(m[0].xyz); v.xy+=position.xy*s; v.z-=s*.35; gl_Position=projectionMatrix*v; }',
      fragmentShader: 'varying vec2 u; uniform vec3 uR; uniform float uG; void main(){ float d=length(u), a=max(0.,1.-d); a=a*a*.55; gl_FragColor=vec4(uR*a*uG,1.);\n#include <colorspace_fragment>\n}' }));
  }
  var LEV = null; function levha() { return LEV || (LEV = new THREE.PlaneGeometry(2, 2)); }
  function hale(renk, boy) { var m = new THREE.Mesh(levha(), haleMat(renk || '#ffb52e')); m.scale.setScalar(boy || 1.8); m.renderOrder = -1; m.name = 'hale'; return m; }
  /* ---------- tur metni → geometri ---------- */
  function geoBul(tur, i, o) {
    var P = String(tur).split(':'), a = P[0], b = P[1], ince = o.ince === undefined ? 1 : o.ince, t = (o.tohum || 0) + (i || 0), k = [tur, a === 'yildiz' || a === 'sonda' || a === 'uydu' || a === 'krater' || a === 'buz' ? 0 : t, ince, o.yuz ? 1 : 0, o.renk || '', o.tek ? 1 : 0, o.parasut ? 1 : 0, o.eski ? 1 : 0, o.zemin || ''].join('|');
    return al(k, function () {
      switch (a) {
        case 'yildiz': return yildizGeo(o.yuz, o.renk || b || '#ffc928', ince);
        case 'kristal': return kristalGeo(b || '#9ff0ff', t, o.tek, ince);
        case 'kaya': return kayaGeo(b || 'asteroit', P[2], t, ince);
        case 'krater': return kraterGeo(b || 'ay', ince, o.zemin);
        case 'buz': return buzGeo(b || 'parca', ince);
        case 'bulut': return bulutGeo(b || '#ffffff', t, ince);
        case 'sonda': return sondaGeo(o.parasut || b === 'parasut');
        case 'uydu': return uyduGeo(o.eski || b === 'eski');
        case 'inisAraci': return inisGeo();
      }
      MV.hata(tur, 'DEKOR bilinmeyen tür'); return kayaGeo('asteroit', '', t, ince);
    });
  }
  function nesne(tur, o) { var g = new THREE.Group(), k = MV.parca(geoBul(tur, 0, o), mat(), o.kalin === undefined ? 6 : o.kalin); g.add(k); g.name = tur; return { grup: g, govde: k }; }
  function op(o, e) { var r = { ince: MV.pc ? 2 : 1 }; for (var k in e || {}) r[k] = e[k]; for (k in o || {}) r[k] = o[k]; return r; }

  var D = window.DEKOR = {
    yildiz: function (o) {
      o = op(o); var n = nesne('yildiz', o), t = MV.rnd() * 6, h = o.hale === false ? null : hale(o.renk || '#e08a10', 1.65); if (h) n.grup.add(h);
      n.guncelle = function (dt) { t += dt; n.govde.rotation.y = Math.sin(t * 1.9) * .5; n.govde.rotation.z = Math.sin(t * 1.3) * .10; var s = 1 + .035 * Math.sin(t * 4.2); n.govde.scale.set(s, 2 - s, s); if (h) h.scale.setScalar(1.65 + .12 * Math.sin(t * 3)); }; return n;
    },
    kristal: function (renk, o) { o = op(o); var n = nesne('kristal:' + (renk || '#9ff0ff'), o), t = MV.rnd() * 6, h = o.hale ? hale(renk || '#9ff0ff', 1.6) : null; if (h) { h.position.y = .7; n.grup.add(h); } n.guncelle = function (dt) { t += dt; if (h) h.scale.setScalar(1.55 + .15 * Math.sin(t * 2)); }; return n; },
    kaya: function (tur, tohum, o) { o = op(o); o.tohum = tohum || 0; return nesne('kaya:' + (tur || 'asteroit'), o); },
    krater: function (tur, o) { return nesne('krater:' + (tur || 'ay'), op(o, { kalin: 0 })); },
    buz: function (tur, o) { return nesne('buz:' + (tur || 'parca'), op(o)); },
    bulut: function (renk, o) {
      o = op(o, { kalin: 4 }); var n = nesne('bulut:' + (renk || '#ffffff'), o), t = MV.rnd() * 6, si = 0, sh = 0;
      n.sis = function (k) { si = k; }; n.guncelle = function (dt) { t += dt; sh += (si - sh) * Math.min(1, dt * 12); var a = Math.sin(t * 1.4) * .025, tit = sh * .03 * Math.sin(t * 46); n.govde.scale.set(1 + a + sh * .22 + tit, 1 - a + sh * .30 - tit, 1 + a + sh * .2); }; return n;
    },
    sonda: function (o) { o = op(o); var n = nesne('sonda', o), t = MV.rnd() * 6; n.guncelle = function (dt) { t += dt; n.govde.rotation.z = Math.sin(t * 1.6) * .10; n.govde.rotation.x = Math.sin(t * 1.1) * .05; }; return n; },
    uydu: function (o) {
      o = op(o); var n = nesne('uydu', o), t = MV.rnd() * 6, gi = 0, L = o.eski ? null : new THREE.Mesh(yaz(kure(.07, 10, 8), '#ff5a5a', 2), mat()), h = L && hale('#ff4a4a', .5); if (L) { L.position.set(.30, .47, .30); L.add(h); n.govde.add(L); }
      n.gidikla = function () { gi = 1; }; n.guncelle = function (dt) { t += dt; gi = Math.max(0, gi - dt * 1.1); n.govde.rotation.z = Math.sin(t * .8) * .08 + gi * .28 * Math.sin(t * 34); n.govde.rotation.x = Math.sin(t * .6) * .06; var s = 1 + gi * .10 * Math.sin(t * 27); n.govde.scale.set(s, 2 - s, 1); if (L) h.scale.setScalar(.05 + .62 * Math.pow(Math.max(0, Math.sin(t * 3)), 4)); }; return n;
    },
    inisAraci: function (o) { return nesne('inisAraci', op(o)); },
    pitir: function (o) { return pitir(op(o)); }, bayrak: function (o) { return bayrak(op(o)); }, balonKesif: function (o) { return balonKesif(op(o)); }, tepeSerit: tepeSerit, hale: hale, mat: mat, coklu: coklu,
    /* kendi biçimini aynı boyayla kurmak isteyenlere */
    arac: { ag: ag, az: az, cok: cok, kap: kap, kur: kur, kutu: kutu, kure: kure, torna: torna, boru: boru, prizma: prizma, yaz: yaz, tasi: tasi, birles: birles, nesne: function (g, kalin) { var k = MV.parca(MV.yumusakN(g), mat(), kalin === undefined ? 6 : kalin); return k; } }
  };

  /* ---------- Pıtır: asıl model dostlar'ın kar_uzayli.js dosyasında; burada yalnız kısa yol ---------- */
  function pitir(o) {
    if (window.UZAYLI) { var u = UZAYLI.olustur('pitir', o), a = u.anim, AD = { zipla: 'sevin', uyu: 'uyku' }; u.anim = function (x) { return a.call(u, AD[x] || x); }; return u; }
    var y = D.yildiz({ yuz: true, renk: '#7be0b4' }); y.grup.scale.setScalar(.4); y.anim = y.bakis = y.hop = y.durt = function () { return y; }; return y;
  }
  /* ---------- bayrak: kumaş dalgalanır ---------- */
  var BM = {};
  function bayrak(o) {
    var tur = o.tur || 'feza', g = new THREE.Group(), d = al('direk', function () { return birles([yaz(boru([[0, 0, 0], [0, 1.2, 0], [0, 2.36, 0]], .042, 8), '#efe8ff', 1), yaz(tasi(kure(.10, 14, 10), 0, 2.40, 0), '#ffd23a', 1), yaz(tasi(kure(.2, 16, 8), 0, .0, 0, [1, .45, 1]), '#8a7ac8', 0)]); }); g.add(MV.parca(d, mat(), o.kalin === undefined ? 5 : o.kalin));
    var k = new THREE.PlaneGeometry(1.35, .9, 20, 8), p = k.attributes.position, n = k.attributes.normal, S = p.array.slice(), t = MV.rnd() * 5;
    var m = BM[tur] || (BM[tur] = MV.boya({ cift: true, isl: .15, bas: 'float yl(vec2 q,float r){ float a=atan(q.x,q.y), s=6.2831853/5.; a=mod(a+s*.5,s)-s*.5; vec2 b=length(q)*vec2(abs(sin(a)),cos(a))-vec2(0.,r); vec2 k=normalize(vec2(sin(.3141593),cos(.3141593))); return dot(b,vec2(k.y,k.x)); }', desen: `vec2 q=vec2(vU.x*1.5,vU.y-.5); ` + (tur === 'turk' ?
      `c=R(227,10,23); float ay=max(length(q-vec2(.5,0.))-.25,.2-length(q-vec2(.5625,0.))); vec2 y=q-vec2(.8208,0.); float st=yl(vec2(-y.y,-y.x),.125); c=mix(vec3(1.),c,ks(0.,min(ay,st)));` :
      `c=mix(R(255,150,40),R(255,106,30),ks(.02,sin(q.x*5.)*.10-q.y-.16)); vec2 y=q-vec2(.75,.02); float st=yl(y,.27)-.02; vec2 h=mat2(.94,-.34,.34,.94)*y; float ha=abs(length(h*vec2(1.,3.1))-.40)-.045; float on=step(h.y,0.); c=mix(R(122,63,192),c,ks(0.,max(ha,-on*0.))); c=mix(R(255,226,84),c,ks(0.,st)); c=mix(R(122,63,192),c,ks(0.,max(ha,h.y+.02)));`) +
      ` c*=mix(.93,1.,ks(.4,gr(p.xy*vec2(5.,9.)))); vec2 e=min(vU,1.-vU)*vec2(1.35,.9); float ke=min(e.x,e.y); c=mix(R(43,21,64),c,ks(.022,ke)); isl*=ks(.03,ke);` }));
    var a = new THREE.Mesh(k, m); a.position.set(.70, 1.86, 0); a.frustumCulled = false; g.add(a); g.name = 'bayrak';
    function gun(dt) { t += dt; for (var i = 0; i < p.count; i++) { var x = S[i * 3], y = S[i * 3 + 1], u = (x + .675) / 1.35, f = u * 5.2 - t * 4.6 + y * .8, z = Math.sin(f) * .15 * u, eg = Math.cos(f) * .15 * u * 3.85 + Math.sin(f) * .11, l = Math.hypot(1, eg); p.setXYZ(i, x - u * u * .05, y - u * u * .07 + Math.sin(f * .7) * .025 * u, z); n.setXYZ(i, -eg / l, 0, 1 / l); } p.needsUpdate = n.needsUpdate = true; }
    gun(0); return { grup: g, guncelle: gun, sil: function () { k.dispose(); } };
  }
  /* ---------- keşif baloncuğu ---------- */
  var KM = null;
  function balonKesif(o) {
    var g = new THREE.Group(), t = MV.rnd() * 5, pt = -1;
    var m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: 1 } }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 n,v,q; uniform float uT; void main(){ q=position; vec3 p=position*(1.+.022*sin(position.y*4.+uT*2.6)+.018*sin(position.x*5.-uT*2.)); vec4 e=modelViewMatrix*vec4(p,1.); v=normalize(-e.xyz); n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*e; }',
      fragmentShader: 'varying vec3 n,v,q; uniform float uT,uA; void main(){ vec3 N=normalize(n); float f=1.-max(dot(N,normalize(v)),0.); vec3 r=.62+.38*cos(6.283*(vec3(0.,.33,.62)+f*1.1+N.y*.35+.10*uT)); float k=smoothstep(.35,.95,f)*.80+.10; k=mix(k,1.,smoothstep(.915,.95,f)); vec3 c=mix(r,vec3(1.),.25); c=mix(c,vec3(.17,.08,.25),smoothstep(.945,.965,f)*.85);' +
        ' float l=length((N.xy-vec2(-.46,.52))*mat2(.76,.65,-1.3,1.52)); float h=1.-smoothstep(.20,.23,l); float h2=1.-smoothstep(.07,.09,length(N.xy-vec2(.50,-.55))); h=max(h,h2*.8); gl_FragColor=vec4(mix(c,vec3(1.),h),max(k,h*.92)*uA);\n#include <colorspace_fragment>\n}' });
    var b = new THREE.Mesh(KM || (KM = new THREE.SphereGeometry(1, 40, 28)), m); b.renderOrder = 6; var ic = new THREE.Group(), y = null; if (o.ic) ic.add(o.ic.grup || o.ic); else { y = D.yildiz({ yuz: true, hale: false, kalin: 5 }); y.grup.scale.setScalar(.56); ic.add(y.grup); }
    var h = hale('#c87a18', 1.4), P = coklu('yildiz', 4, { ince: 0, kalin: 3 }); g.add(h, ic, P.ag, b); g.name = 'balonKesif';
    var n = { grup: g, ic: ic, bitti: false, patla: function () { if (pt < 0) pt = 0; }, guncelle: function (dt) {
      t += dt; m.uniforms.uT.value = t; if (y) y.guncelle(dt); ic.position.y = Math.sin(t * 2.1) * .06; ic.rotation.y = Math.sin(t * 1.2) * .35; var i, a, r = 1.28, s = .13;
      if (pt >= 0) { pt += dt; var k = kis(pt / .5, 0, 1); b.scale.setScalar(1 + .5 * k); m.uniforms.uA.value = Math.max(0, 1 - k * 2.6); ic.scale.setScalar(1 + .45 * Math.sin(k * PI * .75)); r = 1.28 + 1.7 * k * (2 - k); s = .24 * (1 - k); h.scale.setScalar(1.5 + 2 * k * (1 - k)); if (k >= 1) n.bitti = true; }
      for (i = 0; i < 4; i++) { a = i * PI / 2 + t * 1.1; if (s > .01) P.koy(i, Math.cos(a) * r, Math.sin(a) * r * .92, .25 * Math.sin(a * 2), s * (1 + .3 * Math.sin(t * 5 + i)), t * 2 + i); else P.gizle(i); } P.bitir(); } }; n.guncelle(0); return n;
  }
  /* ---------- uzak tepeler ---------- */
  function tepeSerit(o) {
    o = o || {}; var en = o.en || 40, yuk = o.yuk || 3, alt = o.alt === undefined ? yuk * 1.6 : o.alt, tur = o.tur || 'tepe', r = rs((o.tohum || 0) + 21), sik = o.sik || Math.max(3, Math.round(en / yuk / 2.2)), T = [], i, j, R = o.renk || ['#8a6fd0', '#5a45a8', '#3a2a8c'];
    for (i = 0; i < sik; i++) T.push([(i + .5 + (r() - .5) * .55) / sik, .48 + r() * .52, .75 + r() * .6]);
    function prof(u) { u -= Math.floor(u); var h = 0, i, d, w, a, k; for (i = 0; i < T.length; i++) { d = u - T[i][0]; d -= Math.round(d); w = T[i][2] / sik * .82; a = d / w; k = 0;
      if (tur === 'dag') { k = Math.max(0, 1 - Math.pow(Math.sqrt(a * a + .006), .86) * 1.12); } else if (tur === 'masa') k = yum(.74, .52, Math.abs(a)) * (.90 + .10 * Math.sin(i * 3 + a * 3)); else if (tur === 'kumul') k = a < .22 ? yum(-1.25, .22, a) : yum(.78, .22, a); else if (tur === 'bulut') k = Math.sqrt(Math.max(0, 1 - a * a * 1.7)); else if (tur === 'krater') { d = Math.abs(a); k = .34 * Math.exp(-Math.pow((d - .62) / .16, 2)) + .10 * Math.exp(-a * a); } else k = Math.exp(-a * a * 2.4);
      k *= T[i][1]; h = tur === 'krater' ? h + k : -az(-h, -k, tur === 'dag' ? .05 : tur === 'bulut' ? .03 : .22); }
      return h + (tur === 'bulut' || tur === 'kumul' ? .3 : 1) * (.022 * Math.sin(u * 2 * PI * sik * 3) + .012 * Math.sin(u * 2 * PI * sik * 7 + 1)); }
    var N = Math.min(900, sik * 44), P = [], U = [], Nn = [], I = []; for (i = 0; i <= N; i++) { var u = i / N * 2, x = u * en, h = prof(u) * yuk, de = .16 / sik, eg = (prof(u + de) - prof(u - de)) * yuk / (2 * de * en), l = Math.hypot(1, eg); for (j = 0; j < 2; j++) { P.push(x - en, j ? h : -alt, 0); U.push(u, j ? 0 : (h + alt)); Nn.push(-eg / l, 1 / l, .3); } if (i < N) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I); g.computeBoundingSphere();
    var m = MV.boya({ isl: 0, u: { uA: { value: C(R[0]) }, uB: { value: C(R[1]) }, uC: { value: C(R[2] || R[1]) }, uY: { value: yuk }, uZ: { value: o.cizgi || 0 } }, desen: `duz=1.; float d=vU.y, s=1./uY; vec2 q=p.xy*s; // d: sırttan aşağı uzaklık
      q=vec2(q.x+q.y*.55,q.y-q.x*.25); float a=gr(q*vec2(1.9,3.4)+3.), b=gr(q*vec2(5.,9.)), k=a*.65+b*.35; float is=-vNo.x*1.35+.30-d*s*.55+(k-.5)*1.3;
      vec3 or=mix(uA,uB,.5); c=mix(uB,or,ks(.0,is)); c=mix(c,uA,ks(.42,is)); c=mix(c,uC,smoothstep(.25,1.25,d*s)*.92); c=mix(c,min(uA*1.22+.05,1.),(1.-ks(.045+.03*a,d*s))*.8); if(uZ>0.) c=mix(R(43,21,64),c,ks(uZ,d));` });
    var a = new THREE.Mesh(g, m), G = new THREE.Group(); a.frustumCulled = false; G.add(a); G.name = 'tepeSerit'; var ofs = 0;
    return { grup: G, mat: m, kaydir: function (kx, oran) { var s = -kx * (oran === undefined ? .3 : oran); ofs = s - Math.round(s / en) * en; a.position.x = ofs; G.position.x = kx; }, yukseklik: function (x) { return prof((x - ofs + en) / en) * yuk; }, sil: function () { g.dispose(); m.dispose(); } };
  }
  /* ---------- çoklu ---------- */
  function coklu(tur, n, o) {
    var r = {}; for (var k in o || {}) r[k] = o[k]; o = r; if (o.ince === undefined) o.ince = n > 40 ? 0 : 1; var kaya = /^(kaya|bulut|kristal)/.test(tur), ces = Math.min(n, o.cesit || (kaya ? 2 : 1)), G = new THREE.Group(), A = [], H = null, i, kal = o.kalin === undefined ? (/^krater/.test(tur) ? 0 : 5) : o.kalin, poz = new V3(), olc = new V3(), beyaz = C('#fff'), rk = C('#fff');
    for (i = 0; i < ces; i++) { var m = new THREE.InstancedMesh(geoBul(tur, i, o), mat(), Math.ceil((n - i) / ces)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; if (kal) MV.konturEkle(m, kal); G.add(m); A.push(m); }
    if (o.hale) { H = new THREE.InstancedMesh(levha(), haleMat(o.hale === true ? '#e08a10' : o.hale), n); H.instanceMatrix.setUsage(THREE.DynamicDrawUsage); H.frustumCulled = false; H.renderOrder = -1; G.add(H); }
    G.name = 'coklu ' + tur;
    var s = { ag: G, n: n, mesh: A,
      koy: function (i, x, y, z, b, d) {
        if (b === undefined) b = 1; if (typeof b === 'number') olc.set(b, b, b); else olc.set(b[0], b[1], b[2]); if (d && d.length) E.set(d[0], d[1], d[2]); else if (d && d.isEuler) E.copy(d); else E.set(0, 0, d || 0);
        if (d && d.isQuaternion) Q.copy(d); else Q.setFromEuler(E); A[i % ces].setMatrixAt(i / ces | 0, M4.compose(poz.set(x, y, z), Q, olc)); if (H) { olc.multiplyScalar(1.8); H.setMatrixAt(i, M4.compose(poz, Q.identity(), olc)); }
      },
      renk: function (i, c) { var m = A[i % ces], j; if (!m.instanceColor) { for (j = 0; j < m.count; j++) m.setColorAt(j, beyaz); m.material = matRenkli(); } m.setColorAt(i / ces | 0, rk.set(c)); m.instanceColor.needsUpdate = true; },
      gizle: function (i) { s.koy(i, 0, -9999, 0, 1e-4, 0); },
      bitir: function () { for (var i = 0; i < ces; i++) A[i].instanceMatrix.needsUpdate = true; if (H) H.instanceMatrix.needsUpdate = true; },
      sil: function () { A.forEach(function (m) { m.dispose(); }); if (H) H.dispose(); } };
    for (i = 0; i < n; i++) s.gizle(i); s.bitir(); return s;
  }
  function matRenkli() { return mat(); }
  D.adlar = ['yildiz', 'kristal', 'kaya', 'krater', 'buz', 'bulut', 'pitir', 'sonda', 'uydu', 'bayrak', 'balonKesif', 'inisAraci', 'tepeSerit'];
})();
