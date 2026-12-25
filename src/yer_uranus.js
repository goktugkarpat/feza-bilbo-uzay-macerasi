/* Uranüs: "Koca Kartopu". Feza kartopunun üstünde koşar, top Miranda'nın buzlarında yuvarlanır; kendinden küçük her şey yapışır, top büyür, sonunda uçurumdan uzaya süzülür ve Uranüs'ün çevresinde güler yüzlü minik bir uydu olur. Görünüş: yer_uranus_2.js. Sahibi: uranus. */
(function () {
  'use strict';
  var PI = Math.PI, V3 = THREE.Vector3, kis = MV.kis, yum = MV.yum, SURE = 70, HED = [[16, 29, 37], [16, 25, 35], [13, 21, 32]], M = null, L = 72;
  /* esik: topun bu yarıçapta yapıştırabildiği · yr: yarıçap · b: boy · kat: r³'e katkı · n: dünyadaki sayı · k: top üstünde en çok · geri: yeniden doğma sn */
  var TIP = {
    cakil: { esik: 0, yr: .30, b: .42, kat: .042, n: 230, k: 44, geri: 16, ara: 1.0, ses: 'topla' },
    cicek: { esik: 0, yr: .36, b: .45, kat: .07, n: 130, k: 36, geri: 18, ara: 1.2, ses: 'topla' },
    kristal: { esik: 1.0, yr: .45, b: 1.0, kat: .20, n: 90, k: 36, geri: 24, ara: 1.8, ses: 'buz' },
    kardan: { esik: 1.2, yr: .52, b: 1.6, kat: .55, n: 46, k: 22, geri: 30, ara: 2.6, ses: 'boing' },
    kaya: { esik: 1.75, yr: .95, b: 1.25, kat: 1.15, n: 34, k: 16, geri: 40, ara: 3.4, ses: 'kar' },
    sonda: { esik: 1.75, yr: .9, b: 1.5, kat: 1.6, n: 7, k: 7, geri: 99, ara: 4, ses: 'ding' },
    iglo: { esik: 2.35, yr: 1.35, b: 1.5, kat: 2.9, n: 13, k: 9, geri: 99, ara: 5, ses: 'patla' },
    kule: { esik: 2.9, yr: 1.05, b: 3.5, kat: 4.6, n: 20, k: 9, geri: 99, ara: 4.5, ses: 'patla' },
    kacak: { esik: 0, yr: .45, b: 1.0, kat: .30, n: 12, k: 12, geri: 99, ara: 3, ses: 'gulme' },
    yildiz: { esik: 0, yr: .55, b: 1.0, kat: .10, n: 9, k: 0, geri: 20, ara: 6, ses: 'yildiz' },
    gayzer: { esik: 99, yr: .95, b: .5, kat: 0, n: 26, k: 0, geri: 99, ara: 6, ses: 'fuu' }
  }, AD = Object.keys(TIP), BOY = [1.0, 1.35, 1.75, 2.35, 2.9];          // BOY: "boy atlama" anları; yeni türler yapışır olur
  var q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new V3(), v2 = new V3(), v3 = new V3(), YUK = new V3(0, 1, 0), m1 = new THREE.Matrix4(), SIFIR = new THREE.Matrix4().makeScale(0, 0, 0), eu = new THREE.Euler();
  var EGIM = 39 * PI / 180, FOV = 35, CP = Math.cos(EGIM), SP = Math.sin(EGIM);
  function sar(d) { return M.sar(d); }
  function bosDal(y) { M.U.uDal.value = -1; y.dal = -1; }

  /* ---------- dünya: serpme ---------- */
  function koyNesne(y, o) { eu.set(o.ex, o.yon, o.ez); q1.setFromEuler(eu); v1.set(o.x, M.h(o.x, o.z) - .04 + (o.t === 'yildiz' ? .35 : 0), o.z); v2.setScalar(o.s * (o.b === undefined ? 1 : o.b)); m1.compose(v1, q1, v2); m1.toArray(o.m || (o.m = new Float32Array(16))); }
  function golgeKoy(y, o, k) { var r = TIP[o.t].yr * o.s * 1.35 * (k === undefined ? 1 : k); v1.set(o.x, 0, o.z); v2.set(r, 1, r); m1.compose(v1, q1.identity(), v2); y.gol.setMatrixAt(o.g, m1); y.gol.instanceMatrix.needsUpdate = true; }
  function serp(y) {
    var R = y.rnd, H = y.nes = [], T = {}, kay = {}, i, g = 0;
    function uygun(x, z, ara) { x = (x % L + L) % L; z = (z % L + L) % L; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var K = T[(Math.floor(x / 8) + a + 9) % 9 * 9 + (Math.floor(z / 8) + b + 9) % 9]; if (K) for (var j = 0; j < K.length; j++) if (Math.hypot(sar(K[j].x - x), sar(K[j].z - z)) < (ara + TIP[K[j].t].ara) * .5) return false; } return true; }
    function ekle(t, x, z, s) {
      var n = kay[t] || 0; if (n >= TIP[t].n) return null; kay[t] = n + 1; x = (x % L + L) % L; z = (z % L + L) % L;
      var o = { t: t, i: n, g: g++, x: x, z: z, x0: x, z0: z, s: s || .88 + .28 * R(), yon: t === 'kardan' || t === 'kacak' || t === 'iglo' || t === 'yildiz' || t === 'sonda' ? (R() - .5) * 1.0 : R() * 6.28, ex: 0, ez: t === 'kardan' ? (R() - .5) * .16 : 0, ton: R() * .999, var: true, geri: 0, sal: 0, vx: 0, vz: 0, hop: R() * 3, b: 1 };
      H.push(o); koyNesne(y, o); golgeKoy(y, o); var k = Math.floor(x / 8) % 9 * 9 + Math.floor(z / 8) % 9; (T[k] = T[k] || []).push(o); return o;
    }
    for (i = 0; i < y.golN; i++) y.gol.setMatrixAt(i, SIFIR);
    /* başlangıç: tam önünde kısa bir sofra; ilk saniyede yapışır */
    var X0 = y.x, Z0 = y.z; [[0, -2.6], [.5, -3.7], [-.4, -4.8], [.6, -5.9], [1.5, -1.4], [2.5, -2.3], [3.3, -3.2], [-2.3, -1.2], [1.2, 1.9], [-1.4, 2.1], [-2.8, -5.4], [2.9, -6.2]].forEach(function (p, j) { ekle(j % 3 === 2 ? 'cicek' : 'cakil', X0 + p[0], Z0 + p[1], 1.05); });
    ekle('kacak', X0 + 3.4, Z0 - 7.5, 1); ekle('yildiz', X0 - 3.6, Z0 - 8.5, 1); ekle('kardan', X0 - 5.5, Z0 - 10, 1.05); ekle('kule', X0 + 9, Z0 - 13, 1.1); ekle('kule', X0 - 10.5, Z0 - 17, 1.2); ekle('kristal', X0 - 4.2, Z0 - 2.6, 1.1); ekle('kristal', X0 + 4.6, Z0 - 3.2, 1.1);
    function yer(ara) { for (var d = 0; d < 40; d++) { var x = R() * L, z = R() * L; if (Math.hypot(sar(x - X0), sar(z - Z0)) > 6 && uygun(x, z, ara)) return [x, z]; } return null; }
    ['kule', 'iglo', 'kaya', 'sonda', 'kardan', 'yildiz', 'kacak'].forEach(function (t) { while ((kay[t] || 0) < TIP[t].n) { var p = yer(TIP[t].ara * (t === 'kule' || t === 'iglo' ? 1.6 : 1.1)); if (!p) break; ekle(t, p[0], p[1]); if (t === 'kule' && R() < .5) { var a = R() * 6.28; for (var j = 0; j < 3; j++) if (uygun(p[0] + Math.cos(a + j * 2) * 2.3, p[1] + Math.sin(a + j * 2) * 2.3, 1)) ekle('kristal', p[0] + Math.cos(a + j * 2) * 2.3, p[1] + Math.sin(a + j * 2) * 2.3); } } });
    /* sıcak gayzerler: çevrelerinde değerli kristaller durur, tam sönükken almak gerekir */
    for (i = 0; i < [0, 20, 26][y.kademe]; i++) { var gp = yer(4.2); if (!gp) break; ekle('gayzer', gp[0], gp[1], 1 + .2 * R()); for (var gj = 0; gj < 4; gj++) { var ga = gj * 1.57 + R(), gx = gp[0] + Math.cos(ga) * 1.9, gz = gp[1] + Math.sin(ga) * 1.9; if (uygun(gx, gz, -3.6)) ekle('kristal', gx, gz, 1.15); } }
    /* küçükler kıvrılan diziler hâlinde: çocuk diziyi izleyip art arda toplar */
    function dizi(t, n) { var p = yer(1.2); if (!p) return; var x = p[0], z = p[1], a = R() * 6.28, d = (R() - .5) * .7; for (var j = 0; j < n; j++) { if (uygun(x, z, TIP[t].ara * .8)) ekle(t, x, z); a += d; x += Math.cos(a) * TIP[t].ara * 1.25; z += Math.sin(a) * TIP[t].ara * 1.25; } }
    for (i = 0; i < 30 && kay.kristal < TIP.kristal.n; i++) dizi('kristal', 4); for (i = 0; i < 60 && kay.cicek < TIP.cicek.n; i++) dizi('cicek', 5); for (i = 0; i < 110 && kay.cakil < TIP.cakil.n; i++) dizi('cakil', 6);
    if (y.kademe >= 1) H.forEach(function (o) { if (o.t === 'cicek' && o.i % 3 === 0 && o.g > 14) { o.z = o.z0 = ((M.yolZ(o.x) + (R() - .5) * 1.6) % L + L) % L; koyNesne(y, o); golgeKoy(y, o); } });
  }

  /* yalnız ufkun önünde ve kadrajda olanlar ekran kartına gider */
  function gorunen(y) {
    var D = y.D0, uf = M.U.uUfuk.value, tw = Math.tan(FOV * PI / 360) * kam().aspect, i, o, t; for (i = 0; i < AD.length; i++) y.dun[AD[i]].say = 0;
    for (i = 0; i < y.nes.length; i++) { o = y.nes[i]; if (!o.var) continue; var dx = sar(o.x - y.x), dz = sar(o.z - y.z), a = y.dun[o.t]; if (Math.hypot(dx, dz) > uf + 1.5 + TIP[o.t].b * 3 || dz > D * .62 + 2 || Math.abs(dx) > (D * 1.12 - dz) * tw + 3) continue; a.instanceMatrix.array.set(o.m, a.say * 16); if (o.t !== 'yildiz' && o.t !== 'gayzer' && !(o.ucT > 0) && esikGec(y, o)) { var yk = Math.hypot(dx, dz) < y.r * 2 + 6, yn = yk ? 1 : y.acT[o.t] || 0, hp = Math.abs(Math.sin(y.zt * (yn > 0 ? 6.5 : 3.6) + o.i * 1.7)), ii = a.say * 16, by = 1 + (yn > 0 ? .16 : .06) * (hp - .5); a.instanceMatrix.array[ii + 13] += hp * (yn > 0 ? .30 : .12) * Math.min(2, .5 + TIP[o.t].b * .5); a.instanceMatrix.array[ii + 4] *= by; a.instanceMatrix.array[ii + 5] *= by; a.instanceMatrix.array[ii + 6] *= by; if (yn > 0 && y.rnd() < .022) y.tn.at(1, dx + (y.rnd() - .5) * TIP[o.t].yr * 2, o.m[13] + TIP[o.t].b * o.s * (.5 + .7 * y.rnd()), dz + .3, 0, 1.2, 0, .22 + y.r * .1, .6, 0xffe38a, 0, 0, 2); } a.ton.array[a.say++] = o.ton; }
    for (i = 0; i < AD.length; i++) { a = y.dun[AD[i]]; a.visible = a.say > 0; a.count = Math.max(1, a.say); a.instanceMatrix.needsUpdate = a.ton.needsUpdate = true; }
  }

  /* ---------- top üstüne yapıştırma ---------- */
  function yapis(y, o, px, py, pz) {
    var T = TIP[o.t], S = y.ust[o.t]; if (!S) return; var i = S.sira = (S.sira + 1) % T.k, e = S.d[i] || (S.d[i] = { yer: new V3(), q: new THREE.Quaternion() }); v1.set(px, py, pz).normalize(); q1.copy(y.q).invert(); v1.applyQuaternion(q1); e.yer.copy(v1);
    q2.setFromUnitVectors(YUK, v1); e.q.setFromAxisAngle(YUK, y.rnd() * 6.28).premultiply(q2); q1.setFromAxisAngle(v2.set(y.rnd() - .5, 0, y.rnd() - .5).normalize(), (y.rnd() - .5) * .7); e.q.multiply(q1); e.s = o.s; e.t = 0; e.d = y.r * .95 - .12 * T.b * o.s; e.var = true; e.sil = 0; S.a.ton.setX(i, o.ton); S.a.ton.needsUpdate = true;
  }
  function ustGuncelle(y, dt) {
    var tepe = 0; AD.forEach(function (t) {
      var S = y.ust[t], T = TIP[t]; if (!S) return; var a = S.a, n = 0; for (var i = 0; i < T.k; i++) {
        var e = S.d[i]; if (!e || !e.var) { a.setMatrixAt(i, SIFIR); continue; } n = i + 1; e.t += dt; var b = T.b * e.s, h = y.r * .97 - b * (b > 2 ? .52 : .34); if (b > y.r * .13) e.d += Math.max(0, h - e.d) * Math.min(1, dt * 6); else { e.sil += dt * .25; if (e.sil > 1 || e.d + b < y.r * .97) { e.var = false; } }
        var k = 1 + .75 * Math.exp(-e.t * 7) * Math.cos(e.t * 26); if (y.yuzAcik > 0) { v3.copy(e.yer).applyQuaternion(y.q); if (v3.z > .3) k *= 1 - (1 - yum(.62, .80, Math.hypot(v3.x * .92, v3.y + .02))) * y.yuzAcik; if (v3.y > .5) k *= 1 - yum(.5, .78, v3.y) * y.yuzAcik; }
        v1.copy(e.yer).multiplyScalar(e.d); v2.setScalar(e.s * Math.max(.001, k)); m1.compose(v1, e.q, v2); a.setMatrixAt(i, m1);
        v3.copy(e.yer).applyQuaternion(y.q); if (v3.y > .93) tepe = Math.max(tepe, (e.d + b * .8 - y.r) * yum(.93, .985, v3.y));
      } a.count = Math.max(1, n); a.instanceMatrix.needsUpdate = true;
    }); y.tepeH = tepe;
  }

  /* ---------- efekt kısayolları (tanecik havuzu) ---------- */
  function kar(y, x, yy, z, n, guc, boy, renk) { for (var i = 0; i < n; i++) { var a = y.rnd() * 6.28, u = guc * (.35 + .65 * y.rnd()); y.tn.at(0, x + Math.cos(a) * boy, yy + y.rnd() * boy * .5, z + Math.sin(a) * boy, Math.cos(a) * u, u * (.5 + .8 * y.rnd()), Math.sin(a) * u, boy * (.6 + .7 * y.rnd()), .45 + .4 * y.rnd(), renk || 0xffffff, 3, boy * .5); } }
  function isilti(y, x, yy, z, n, guc, boy, renk) { for (var i = 0; i < n; i++) { var a = i / n * 6.28 + y.rnd() * .6, u = guc * (.7 + .5 * y.rnd()); y.tn.at(1, x, yy, z, Math.cos(a) * u, Math.sin(a) * u * .9 + guc * .35, y.rnd() * guc * .5, boy * (.7 + .6 * y.rnd()), .5 + .3 * y.rnd(), renk || 0xffd23a, guc * 1.2, 0, 3); } }

  /* ---------- toplama ---------- */
  function topla(y, o, px, py, pz) {
    var T = TIP[o.t], r = y.r; o.var = false; o.geri = T.geri; golgeKoy(y, o, 0);
    var altin = o === y.hed; if (altin) y.hed = null; var ora = kis(T.b * o.s / r, .15, 1.2), kat = T.kat * (o.s * o.s) * (o.iri ? 1 + o.s : 1) * [.70, .82, .78][y.kademe] / (1 + [.34, .42, .95][y.kademe] * (r - .7)) * (1 - .05 * kis(y.zor, -2, 6)) * (.6 + .4 * yum(.22, .5, T.b * o.s / r)) * (y.evre === 'goster' ? 1 : altin ? ALTINK : DIGER); if (altin && y.evre !== 'goster') { y.par = 1; y.cal('ding', { guc: .7 }); y.tn.at(2, 0, y.by + .1, 0, 0, 0, 0, y.r, .5, 0xffe38a, 0, y.r * 3.5); isilti(y, 0, y.by + y.r * 1.6, .3, 8, 4 + y.r, .24 + y.r * .1); } y.seri = y.t - y.seriT < 1.5 ? y.seri + 1 : 0; y.hacim += kat * (1 + .04 * Math.min(12, y.seri)); if (T.k && !o.iri && o.t !== 'kacak' && o.t !== 'iglo') { y.sonT.push(o); if (y.sonT.length > 14) y.sonT.shift(); } if (y.seri > 0 && y.seri % 6 === 0) { y.par = 1; y.cal('halka', { guc: .5 }); y.tn.at(2, 0, y.by + .1, 0, 0, 0, 0, y.r, .6, 0xffe38a, 0, y.r * 4); isilti(y, 0, y.by + y.r * 2, .2, 8, 4 + y.r, .24 + y.r * .1); } y.seriT = y.t; y.toplanan++; y.basari(); y.olayT = y.t;
    y.esnekV += 1.5 + ora * 3.2; y.par = Math.max(y.par, .25 + ora * .35 + .04 * Math.min(12, y.seri)); if (T.k) yapis(y, o, px, py, pz);
    var bx = px * 1.0, by = y.by + r + py, bz = pz; if (o.t === 'yildiz') { isilti(y, bx, by, bz, 12, 4 + r, .30 + r * .16, 0xffd23a); y.firlat = 1.5; y.cal('yildiz'); y.cal('fuu', { guc: .5 }); } else { if (ora > .45) { kar(y, bx, by - r * .3, bz, 5 + Math.round(ora * 5), 1.6 + r, .16 + r * .13); isilti(y, bx, by, bz, 6, 2.5 + r, .16 + r * .1, 0xfff2b0); y.cal(T.ses, { guc: .55 }); y.bakT = 1; y.k.feza.duygu('mutlu'); if (ora > .7) { ZAMAN.don(.045); KAMERA.it(3); } } else isilti(y, bx, by, bz, 3, 1.6 + r * .6, .13 + r * .07, 0xffffff); }
    if (o.t === 'kacak') { y.k.feza.duygu('mutlu'); y.mutluT = 1.2; } if (o.t === 'sonda' || o.t === 'iglo') sevindir(y);
    y.cal('topla', { nota: Math.min(14, y.seri), guc: .8 });
  }
  function sevindir(y) { if (y.ziplaT > 0) return; y.ziplaT = .9; y.fvy = 5.2; y.k.feza.anim('takla', { sonra: 'havada', cabuk: .9 }); y.k.feza.duygu('mutlu'); y.mutluT = 1.5; y.bakT = 1.3; }
  function boyAtla(y, k) { y.dal = 0; y.par = 1; y.esnekV += 6; y.cal('halka'); y.cal('kutla', { guc: .6 }); y.tn.at(2, 0, y.by + .1, 0, 0, 0, 0, y.r, .7, 0xfff2b0, 0, y.r * 5); isilti(y, 0, y.by + y.r * 2, .2, 14, 5 + y.r * 1.5, .3 + y.r * .13, 0xffd23a); sevindir(y); y.olayT = y.t; }
  function acikGuncelle(y, dt) { AD.forEach(function (t) { if (t === 'gayzer') return; var u = y.ac[t], h = y.r >= TIP[t].esik ? 1 : 0; if (h && TIP[t].esik && y.acT[t] === undefined) y.acT[t] = 5; if (y.acT[t] > 0) { y.acT[t] = Math.max(0, y.acT[t] - dt); h = 1.22 + .22 * Math.sin(y.t * 9); } u.value += (h - u.value) * Math.min(1, dt * 7); }); }

  /* ---------- dersler ve işaretler: altın halka = buraya, turuncu halka = dikkat ----------
     Sıra: küçükler yapışır → büyük mor sektirir → gayzer → (2. kademe) kovalayan mor top. Derste oyun yavaşlar, el gösterir, bedel yok. */
  var ALTINK = 4, DIGER = .8, ALT = 0xffc21a, TUR = 0xff7c48;
  function halka(y, x, z, boy, renk) { var u2 = x * x + z * z; y.tn.at(2, x, M.h(y.x + x, y.z + z) + .16, z, 0, 0, 0, boy * .75, .75, renk, 0, boy * .75); if (u2 < 900) y.tn.at(2, x, M.h(y.x + x, y.z + z) + .15, z, 0, 0, 0, boy * .5, .75, renk, 0, boy * .6); }
  function soz(k, o) { return !!(window.ANLATICI && ANLATICI.dikkat && ANLATICI.dikkat(k, o)); }
  function yakin(y, f, mx) { var e = null, ed = mx; for (var i = 0; i < y.nes.length; i++) { var o = y.nes[i]; if (!o.var || o.ucT > 0 || !f(o)) continue; var dx = sar(o.x - y.x), dz = sar(o.z - y.z), u = Math.hypot(dx, dz); if (dz > 3 + y.r * 1.2 || Math.abs(dx) > 4.5 + y.r * 2.6) continue; if (u < ed) { ed = u; e = o; } } return e; }
  function yapisir(y, o) { return o.t !== 'gayzer' && o.t !== 'yildiz' && o.t !== 'kacak' && esikGec(y, o); }
  /* cisim turuncu halkasıyla birlikte ekranın içinde mi (ders ancak o zaman başlar) */
  function icinde(y, o, mx) {
    var dx = sar(o.x - y.x), dz = sar(o.z - y.z), u = Math.hypot(dx, dz); if (u > mx || dz < 0 && Math.abs(dx) < y.r + TIP[o.t].yr * o.s * .6) return false; var R = TIP[o.t].yr * o.s + .9, zy = M.h(o.x, o.z) - M.U.uBuk.value * u * u;
    for (var i = 0; i < 4; i++) { var e = KAMERA.ekran(v3.set(dx + (i === 0 ? -R : i === 1 ? R : 0), zy + (i === 3 ? TIP[o.t].b * o.s : 0), dz + (i === 2 ? R : 0))); if (e.x < MV.en * .04 || e.x > MV.en * .96 || e.y > MV.boy * .95 || e.y < MV.boy * .04) return false; } return true;
  }
  function dersYon(y, D) { // güvenli yön: tehlike yer değiştirdikçe tazelenir
    var o = D.o, tur = D.tur, dx = sar(o.x - y.x), dz = sar(o.z - y.z), u = Math.hypot(dx, dz) || 1, hx, hz, d = y.r + 3.2;
    if (tur === 'buyuk') { var k = y.dh && y.dh.var ? y.dh : yakin(y, function (a) { return yapisir(y, a) && Math.hypot(sar(a.x - o.x), sar(a.z - o.z)) > TIP[o.t].yr * o.s + y.r + .4 && (sar(a.x - y.x) * dx + sar(a.z - y.z) * dz) / u < u * .6; }, 11); if (k) { y.dh = k; hx = sar(k.x - y.x); hz = sar(k.z - y.z); } }
    if (hx === undefined) { if (!D.yn) D.yn = Math.abs(dx) > .3 ? -Math.sign(dx) : 1; var yn = D.yn; hx = -dz / u; hz = dx / u; if (hx * yn < 0) { hx = -hx; hz = -hz; } if (tur === 'iri') { hx = hx * .5 - dx / u; hz = hz * .5 - dz / u; } var hu = Math.hypot(hx, hz) || 1; hx = hx / hu * d; hz = hz / hu * d; y.dh = null; }
    var hq = Math.hypot(hx, hz) || 1, nx = hx / hq, nz = hz / hq; D.hx = y.x + hx; D.hz = y.z + hz; if (D.yx !== undefined && D.yx * nx + D.yz * nz > .8 && !(D.elB > 3.6)) return; D.elB = 0; D.yx = nx; D.yz = nz;
    if (!GIRDI.p.basili) elTopa(y, nx * 5, nz * 5);
  }
  /* ilk ders: çocuk parmağını basıp topu en yakın minik yapışana dek dünya süresiz bekler; el oraya basılı tutar */
  function ilkDers(y, dt) {
    var D = y.ilkD, o = D.o; D.t += dt; if (!o || !o.var || Math.hypot(sar(o.x - y.x), sar(o.z - y.z)) > 9 + y.r) o = D.o = yakin(y, function (a) { return yapisir(y, a) && icinde(y, a, 9) && Math.hypot(sar(a.x - y.x), sar(a.z - y.z)) > y.r + 1.2; }, 9) || yakin(y, function (a) { return yapisir(y, a); }, 9);
    if (o && (D.hal -= dt) < 0) { D.hal = .8; halka(y, sar(o.x - y.x), sar(o.z - y.z), .5 + TIP[o.t].yr * o.s, ALT); }
    if (o && !GIRDI.p.basili && (D.el -= dt) < 0) { D.el = 3.6; elTopa(y, sar(o.x - y.x), sar(o.z - y.z)); } if (GIRDI.p.basili) D.el = Math.max(D.el, 1.5);
    if (y.toplanan > D.top0 && y.dokundu) { y.ilkD = null; y.dersN = y.t - 4; y.elBitir(); y.par = 1; y.cal('halka'); y.cal('kutla', { guc: .6 }); isilti(y, 0, y.by + y.r * 2, .2, 16, 6, .4); y.tn.at(2, 0, y.by + .1, 0, 0, 0, 0, y.r, .7, 0xfff2b0, 0, y.r * 6); sevindir(y); } else y.t -= dt;
    return 1;
  }
  function elTopa(y, dx, dz) { var e = KAMERA.ekran(v3.set(0, y.by + y.r * .8, 0)), x = e.x, z = e.y, f = KAMERA.ekran(v3.set(dx, M.h(y.x + dx, y.z + dz) + .3, dz)), hx = f.x - x, hy = f.y - z, u = Math.hypot(hx, hy) || 1, q = Math.max(u, Math.min(MV.en, MV.boy) * .2); y.el([[x, z], [x + hx / u * q, z + hy / u * q]], { tur: 'surukle', sure: 1.5 }); }
  /* ders cismi ekranın orta-üstüne gelsin: uzaktaki büyük bir mor dost, topun önünde ortaya çıkar */
  function buyukGetir(y) {
    var en = null, ed = -1; y.nes.forEach(function (a) { if (a.t !== 'kardan' || !a.var || esikGec(y, a)) return; var u = Math.hypot(sar(a.x - y.x), sar(a.z - y.z)); if (u > ed) { ed = u; en = a; } }); if (!en || ed < 12) return null;
    for (var k = 0; k < 9; k++) { var a = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .22, q = y.r + 4.4, x = y.x + Math.sin(a) * q, z = y.z - Math.cos(a) * q; if (y.nes.some(function (n) { return n !== en && n.var && Math.hypot(sar(n.x - x), sar(n.z - z)) < .9 + TIP[n.t].yr * n.s; })) continue; en.x = (x % L + L) % L; en.z = (z % L + L) % L; en.sal = 1; koyNesne(y, en); golgeKoy(y, en); kar(y, sar(en.x - y.x), M.h(x, z) + .3, sar(en.z - y.z), 14, 3, .4); y.cal('kar'); return en; } return null;
  }
  function cicekGetir(y) { // ilk dersin çiçeği: topun hemen yanında, açıkta
    var en = null, ed = -1; y.nes.forEach(function (a) { if (a.t !== 'cicek' || !a.var) return; var u = Math.hypot(sar(a.x - y.x), sar(a.z - y.z)); if (u > ed) { ed = u; en = a; } }); if (!en) return null; y.nes.forEach(function (a) { if (!a.var || a === en || esikGec(y, a) || a.iri) return; var dx = sar(a.x - y.x), dz = sar(a.z - y.z); if (Math.hypot(dx, dz) < 5) { a.x = ((a.x + 9) % L + L) % L; koyNesne(y, a); golgeKoy(y, a); } });
    en.x = ((y.x - y.r - 2.0) % L + L) % L; en.z = ((y.z + .2) % L + L) % L; en.s = 1.25; koyNesne(y, en); golgeKoy(y, en); return en;
  }
  function ortada(y, o) { var e = KAMERA.ekran(v3.set(sar(o.x - y.x), M.h(o.x, o.z) + .6, sar(o.z - y.z))); return e.x > MV.en * .24 && e.x < MV.en * .76 && e.y > MV.boy * .2 && e.y < MV.boy * .78; }
  function dersBasla(y, tur, o) {
    y.dersler[tur] = 1; y.dersN = y.t; y.dh = null; y.ders = { tur: tur, o: o, t: 0, top0: y.toplanan, hal: 0, u0: Math.hypot(sar(o.x - y.x), sar(o.z - y.z)) }; dersYon(y, y.ders);
    soz({ buyuk: 'uranus_dikkat', gayzer: 'uranus_gayzer', iri: 'uranus_iri' }[tur]); y.cal('ding', { guc: .5 });
  }
  function dersBit(y, iyi) { y.ders = null; y.dh = null; y.dersN = y.t; y.elBitir(); if (window.ANLATICI && ANLATICI.dersBitti) ANLATICI.dersBitti(); if (iyi) { y.par = 1; y.cal('halka'); isilti(y, 0, y.by + y.r * 2, .2, 14, 5, .35); y.k.feza.duygu('mutlu'); y.bakT = 1.2; } }
  /* dt gerçek süre; dönen: oyunun hızı */
  function dersler(y, dt) {
    if (y.evre === 'goster') { if ((y.halT -= dt) < 0) { y.halT = .55; var g = yakin(y, function (a) { return yapisir(y, a); }, 9); if (g) halka(y, sar(g.x - y.x), sar(g.z - y.z), .8, ALT); } return 1; }
    var D = y.ders, o, i, dx, dz, u;
    if (y.ilkD) return ilkDers(y, dt);
    if (D) {
      D.elB = GIRDI.p.basili ? 0 : (D.elB || 0) + dt; if (GIRDI.p.basili) D.dok = (D.dok || 0) + dt;
      D.t += dt; o = D.o; dx = sar(o.x - y.x); dz = sar(o.z - y.z); u = Math.hypot(dx, dz) || 1; if ((D.hal -= dt) < 0) { D.hal = 1; dersYon(y, D); if (o.var) halka(y, dx, dz, TIP[o.t].yr * (o.iri ? 1 : 1) * o.s + .7, TUR); halka(y, y.dh ? sar(y.dh.x - y.x) : sar(D.hx - y.x), y.dh ? sar(y.dh.z - y.z) : sar(D.hz - y.z), y.dh ? .5 + TIP[y.dh.t].yr * y.dh.s : 1.1, ALT); }
      var G = y.gir, uy = G.g > 0 && G.x * D.yx + G.z * D.yz > .55; if (uy) D.iyi = (D.iyi || 0) + dt; var ok = D.t > 1.6 && (D.tur === 'buyuk' ? y.toplanan > D.top0 : (D.iyi || 0) > .45 && u > Math.min(D.u0 + .3, y.r + TIP[o.t].yr * o.s + 1.6));
      if (ok || (D.dok || 0) > 6 || D.tur === 'iri' && esikGec(y, o)) dersBit(y, ok); var hz = GIRDI.p.basili ? .4 : .05; y.t -= dt * (1 - hz); return hz;
    }
    /* 5 sn dokunulmazsa saat durur, el altın halkalı miniğe götürür */
    y.dur = !y.havada && y.bosT > (GIRDI.p.basili ? 12 : 5); if (y.dur) { y.t -= dt; if ((y.durEl -= dt) < 0) { y.durEl = 3.6; o = y.hed || yakin(y, function (a) { return yapisir(y, a); }, 12 + y.r * 3); if (o) elTopa(y, sar(o.x - y.x), sar(o.z - y.z)); } } else y.durEl = 0;
    /* altın hedef: bir seferde tek minik; onu yakalayan top çok daha çabuk büyür (rastgele yuvarlanan değil, peşine düşen kazansın) */
    if (y.hed && (!y.hed.var || Math.hypot(sar(y.hed.x - y.x), sar(y.hed.z - y.z)) > 10 + y.r * 3.2)) y.hed = null;
    if (!y.hed) { y.hed = yakin(y, function (a) { return yapisir(y, a) && Math.hypot(sar(a.x - y.x), sar(a.z - y.z)) > y.r * 1.5 + 2.2 && sar(a.z - y.z) > -7 - y.r * 2; }, 9 + y.r * 3); if (y.hed) y.halT = 0; }
    /* sırası gelen ders: engel tek başına ilk kez yaklaşınca */
    if (y.t - y.dersN > 8 && !y.havada && y.t < SURE - 8) {
      if (!y.dersler.buyuk && y.t > 7) { o = yakin(y, function (a) { return !esikGec(y, a) && a.t !== 'gayzer' && !a.iri && icinde(y, a, y.r + 5) && ortada(y, a); }, y.r + 5); if (!o && y.t > 9) o = buyukGetir(y); if (o) { dersBasla(y, 'buyuk', o); return .3; } }
      else if (!y.dersler.gayzer && y.dersler.buyuk) { o = yakin(y, function (a) { return a.t === 'gayzer' && icinde(y, a, y.r + 4.8); }, y.r + 4.8); if (o) { dersBasla(y, 'gayzer', o); return .3; } if (y.t - y.dersN > 12) { y.dersN = y.t - 8; gayzerGetir(y); } }
      else if (y.kademe && !y.dersler.iri && y.dersler.gayzer) { o = yakin(y, function (a) { return a.iri && y.r < a.s * .62 - .12 && icinde(y, a, y.r + 7.5); }, y.r + 7.5); if (o) { dersBasla(y, 'iri', o); return .3; } }
    }
    /* her zaman: altın halka en yakın yapışabilende ve kaçan minikte, turuncu halka yakındaki tehlikede */
    if ((y.halT -= dt) < 0) {
      y.halT = .6; { o = y.hed; if (o) halka(y, sar(o.x - y.x), sar(o.z - y.z), .45 + TIP[o.t].yr * o.s, ALT); }
      o = yakin(y, function (a) { return a.t === 'kacak' && esikGec(y, a); }, y.r + 6.5); if (o) { halka(y, sar(o.x - y.x), sar(o.z - y.z), .8 * o.s, ALT); if (!y.dersler.kacak && y.t > 4 && y.t - y.dersN > 3) { y.dersler.kacak = 1; soz('uranus_kacak'); } }
      for (i = 0; i < y.nes.length; i++) { o = y.nes[i]; if (!o.var || !(o.t === 'gayzer' ? gaz(y, o) : !esikGec(y, o))) continue; dx = sar(o.x - y.x); dz = sar(o.z - y.z); u = Math.hypot(dx, dz) || 1; if (o.t === 'gayzer' ? u < 14 : u < y.r + TIP[o.t].yr * o.s + 3.2 && (dx * y.vx + dz * y.vz) / u > .4) halka(y, dx, dz, TIP[o.t].yr * o.s + .55, TUR); }
    }
    return 1;
  }
  function gayzerGetir(y) { // dersi görmeden kalmasın: önündeki boş yerden bir gayzer yükselir
    var en = null, ed = -1; y.nes.forEach(function (a) { if (a.t !== 'gayzer') return; var u = Math.hypot(sar(a.x - y.x), sar(a.z - y.z)); if (u > ed) { ed = u; en = a; } }); if (!en) return; var a0 = Math.atan2(y.vz, y.vx);
    for (var k = 0; k < 14; k++) { var a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .4, x = y.x + Math.cos(a) * (y.r + 5), z = y.z + Math.sin(a) * (y.r + 5); if (z - y.z > 2) continue; if (y.nes.some(function (n) { return n !== en && n.var && Math.hypot(sar(n.x - x), sar(n.z - z)) < 1.2 + TIP[n.t].yr * n.s; })) continue; en.x = (x % L + L) % L; en.z = (z % L + L) % L; koyNesne(y, en); golgeKoy(y, en); kar(y, sar(en.x - y.x), M.h(x, z) + .3, sar(en.z - y.z), 12, 3, .4); y.cal('kar'); return; }
  }
  /* neden küçüldüğü görünsün: çarpılan yerde kırmızı-turuncu parlama; aynı hata üst üste ikinciyse ders kısaca yinelenir */
  function hata(y, tur, o, dx, dz) {
    var u = Math.hypot(dx, dz) || 1, cx = dx / u * y.r, cz = dz / u * y.r; halka(y, dx, dz, TIP[o.t].yr * o.s + .9, TUR); isilti(y, cx, y.by + y.r * .8, cz + .3, 10, 4 + y.r, .34 + y.r * .1, TUR); y.tn.at(3, cx, y.by + y.r * .8, cz + .4, 0, 0, 0, y.r * .9, .3, 0xffa060);
    y.hatN = y.hatT === tur && y.toplanan - y.hatP < 5 ? y.hatN + 1 : 1; y.hatT = tur; y.hatP = y.toplanan; if (y.hatN >= 2 && y.hatirla < 2 && !y.ders && y.t - y.dersN > 8) { y.hatN = 0; y.hatirla++; y.dersN = y.t; soz({ buyuk: 'uranus_dikkat', gayzer: 'uranus_gayzer', iri: 'uranus_iri' }[tur], { yine: true }); elTopa(y, -dx / u * 4, -dz / u * 4); y.elSon2 = 2.4; }
  }

  /* ---------- bedel: top küçülür, son yapışanlar çevreye saçılır (hemen geri toplanabilir) ---------- */
  function dok(y, oran, n, nx, nz) {
    if (y.t < 11 || y.ders || y.dur || y.t - y.dokT < 1.1) return; y.dokT = y.t; y.seri = 0; y.seriB = 0; oran *= [.5, .6, .7][y.kademe] * (1 - .45 * y.yardim) * (.3 + .7 * yum(.95, 1.6, y.r)); var c = 0, a0 = Math.atan2(-nz, -nx); y.hacim = Math.max(.40, y.hacim * (1 - oran));
    while (n-- > 0 && y.sonT.length) { var o = y.sonT.pop(); if (o.var) continue; var a = a0 + (c - 1.5) * .75 + (y.rnd() - .5) * .4, d = y.r + 2.2 + y.rnd() * 1.6; o.x = ((y.x + Math.cos(a) * d) % L + L) % L; o.z = ((y.z + Math.sin(a) * d) % L + L) % L; o.ucT = .8; o.ux = sar(y.x - o.x); o.uz = sar(y.z - o.z); o.var = true; o.geri = 0; koyNesne(y, o); golgeKoy(y, o); var S = y.ust[o.t]; if (S) for (var j = S.d.length - 1; j >= 0; j--) if (S.d[j] && S.d[j].var) { S.d[j].var = false; break; } c++; }
    kar(y, 0, y.by + y.r, 0, 10, 3 + y.r, .2 + y.r * .13); y.cal('patla', { guc: .4 });
  }
  /* gayzer saati: sönük → fokurdar (uyarı) → fışkırır */
  function gaz(y, o) { var T = [5.2, 4.6, 4.0][y.kademe], f = (y.t + o.i * 1.37) % T, p = T - 1.5; if (y.ders && y.ders.o === o) return y.ders.t % 2.2 > 1.1 ? 2 : 1; return y.t < 13 || y.ders || !y.dersler.gayzer ? 0 : f > p ? 2 : f > p - 1.1 ? 1 : 0; }
  function gayzer(y, o, dx, dz, u, r, dt) {
    if (u > 26) return; var g = gaz(y, o), zy = M.h(o.x, o.z) - M.U.uBuk.value * u * u, R = o.s;
    if (g === 1) { o.sal = .5; o.ex = Math.sin(y.t * 34) * .06; o.ez = Math.cos(y.t * 31) * .06; koyNesne(y, o); if (y.rnd() < dt * 16) y.tn.at(0, dx + (y.rnd() - .5) * .5, zy + .5, dz, 0, 1.6 + y.rnd(), 0, .22 + .16 * y.rnd(), .5, 0xffd9b0, 0, .3); }
    if (g === 2) { if (o.fg !== 2 && u < 12) { y.cal('fuu', { guc: kis(.6 - u * .04, .1, .5) }); } if (y.rnd() < dt * 42) y.tn.at(0, dx + (y.rnd() - .5) * .35, zy + .45, dz + (y.rnd() - .5) * .35, (y.rnd() - .5) * 1.4, 8 + y.rnd() * 4, (y.rnd() - .5) * 1.4, (.34 + .3 * y.rnd()) * R, .75, y.rnd() < .5 ? 0xffb27a : 0xffffff, 9, .55);
      if (u < r * .8 + .75 && !(y.havada && y.by - M.h(y.x, y.z) > 1.2)) { var nx = dx / (u || 1), nz = dz / (u || 1); if (y.t - y.gayT > 1.6 && !y.ders) { hata(y, 'gayzer', o, dx, dz); y.gayT = y.t; y.vy = 6.2; y.havada = true; y.vx = -nx * 5; y.vz = -nz * 5; y.sersem = 1; y.esnekV += 9; dok(y, .11, 2, nx, nz); y.tokezle(); y.cal('boing', { hiz: 1.3 }); y.cal('gulme'); y.k.feza.anim('takla', { sonra: 'havada', cabuk: .9 }); y.ziplaT = .9; y.k.feza.duygu('saskin'); y.mutluT = 1; y.olayT = y.t; for (var i = 0; i < 9; i++) y.tn.at(0, (y.rnd() - .5) * r * 2, y.by + r * y.rnd() * 2, (y.rnd() - .5) * r * 2, (y.rnd() - .5) * 4, 2 + y.rnd() * 2, (y.rnd() - .5) * 4, .16 + r * .07, .8, 0x7fd8ff, 10, 0); } } }
    if (g === 0 && o.fg) { o.ex = o.ez = 0; koyNesne(y, o); } o.fg = g;
  }

  /* ---------- çarpma: büyüğe "boing" ---------- */
  function boing(y, o, dx, dz, u, mesafe) {
    var nx = dx / (u || 1), nz = dz / (u || 1), vn = y.vx * nx + y.vz * nz; y.x += -nx * (mesafe - u); y.z += -nz * (mesafe - u); if (vn < .3) return; var tepki = Math.max(3.2, vn * 1.25); y.vx -= nx * (vn + tepki); y.vz -= nz * (vn + tepki); y.vy = Math.max(y.vy, 2.6); y.havada = true;
    if (o) { o.sal = 1; if (vn > 1.6 && !y.ders) { hata(y, o.iri ? 'iri' : 'buyuk', o, dx, dz); dok(y, o.iri ? .14 : .065, o.iri ? 4 : 3, nx, nz); } } y.esnekV -= 7; y.sersem = .5; if (y.bil === 'ust' && y.ustK >= 1 && y.rnd() < .5) { y.bil = 'yapisti'; y.bilS = 2.2; y.bdir.copy(y.bv).applyQuaternion(q1.copy(y.q).invert()); y.cal('gulme'); } y.carpan++; y.tokezle(); y.cal('boing', { hiz: 1.15 - y.r * .08 }); KAMERA.it(3); y.k.feza.anim('carp', { cabuk: 1.8 }); y.k.feza.duygu('saskin'); y.mutluT = .9; y.olayT = y.t;
    kar(y, nx * y.r, y.by + y.r * .9, nz * y.r, 6, 2.2, .18 + y.r * .1); for (var i = 0; i < 4; i++) y.tn.at(1, nx * y.r * .8, y.by + y.r * 1.4, nz * y.r * .8, (y.rnd() - .5) * 5, 2 + y.rnd() * 3, (y.rnd() - .5) * 3, .25 + y.r * .1, .55, 0x9fd8ff, 6, 0, 5);
  }

  /* ---------- kaçaklar (gözlü minik kartopları) ve gezgin iri küreler ---------- */
  function kacaklar(y, dt) {
    for (var i = 0; i < y.kac.length; i++) {
      var o = y.kac[i]; if (!o.var) continue; var dx = sar(o.x - y.x), dz = sar(o.z - y.z), u = Math.hypot(dx, dz) || 1, r0 = .45 * o.s, buyuk = o.iri && y.r < o.s * .62; if (u > 34) continue;
      if (o.iri && !buyuk && o.ton > 1.5) o.ton = .1; var kork = !buyuk && u < y.r + (o.iri ? 7 : 5.2), hz = Math.hypot(y.vx, y.vz), tx = 0, tz = 0, hed = 1.1; o.dus = (o.dus || 0) - dt;
      if (o.dus <= 0) { o.dus = 1 + y.rnd() * 1.6; o.yonH = kork ? Math.atan2(dx, dz) + (y.rnd() - .5) * 1.5 : y.rnd() * 6.28; if (o.iri && !kork) { var en = null, ed = 14; for (var j = 0; j < y.nes.length; j++) { var n = y.nes[j]; if (!n.var || n === o || n.t === 'kacak' || n.t === 'yildiz' || TIP[n.t].yr * n.s > r0 * .9) continue; var d = Math.hypot(sar(n.x - o.x), sar(n.z - o.z)) - TIP[n.t].kat * 3; if (d < ed) { ed = d; en = n; } } if (en) { o.av = en; o.yonH = Math.atan2(sar(en.x - o.x), sar(en.z - o.z)); } } }
      if (o.iri && dz > (buyuk ? -r0 : y.r * .5) && u < 15) { o.yonH = Math.atan2((dx < 0 ? -1 : 1) * (Math.abs(dx) < y.r + r0 + 2.5 ? 1.6 : .1), -1); hed = 6.5; } else if (buyuk && (!y.dersler.iri || y.ders) && u < y.r + r0 + 2.4) { o.yonH = Math.atan2(dx, dz); hed = 1.6; } else if (buyuk && y.dersler.iri && y.t > 16 && u < 13 && y.t - y.dokT > 4) { o.yonH = Math.atan2(-dx, -dz); hed = y.kademe === 2 ? 3.9 : 3.1; } else if (kork) { hed = Math.min(5.2, 2.2 + hz * (.40 + .22 * yum(10, 30, y.t) - y.yardim * .15)); o.yorgun = (o.yorgun || 0) + dt; if (o.yorgun > 3.2) hed *= .35; if (o.yorgun > 5) o.yorgun = 0; } else if (o.iri) hed = 2.6;
      tx = Math.sin(o.yonH) * hed; tz = Math.cos(o.yonH) * hed; o.vx += (tx - o.vx) * Math.min(1, dt * 4); o.vz += (tz - o.vz) * Math.min(1, dt * 4); o.x = ((o.x + o.vx * dt) % L + L) % L; o.z = ((o.z + o.vz * dt) % L + L) % L;
      o.hop += dt * (kork ? 9 : 5.5) / Math.sqrt(o.s); var hp = Math.abs(Math.sin(o.hop)), ez = 1 - .28 * Math.exp(-hp * 5); var hy = Math.atan2(o.vx, o.vz), kam = kork ? .35 : .75; hy = Math.atan2(Math.sin(hy) * (1 - kam), Math.cos(hy) * (1 - kam) + kam); o.yon += Math.atan2(Math.sin(hy - o.yon), Math.cos(hy - o.yon)) * Math.min(1, dt * 7);
      eu.set(kork ? -.12 : .05, o.yon, Math.sin(o.hop) * .10); q1.setFromEuler(eu); v1.set(o.x, M.h(o.x, o.z) + hp * (.32 + .1 * o.s), o.z); v2.set(o.s * (2 - ez), o.s * ez, o.s * (2 - ez)); m1.compose(v1, q1, v2); m1.toArray(o.m); golgeKoy(y, o, 1 - hp * .3);
      if (o.iri && o.av && o.av.var && Math.hypot(sar(o.av.x - o.x), sar(o.av.z - o.z)) < r0 + .5) { var a = o.av; a.var = false; a.geri = 14; golgeKoy(y, a, 0); o.s = Math.min(5.4, o.s * 1.05); o.av = null; o.dus = 0; if (u < 16) isilti(y, dx, M.h(o.x, o.z) + r0, dz, 5, 2.5, .22, 0xc9b0ff); }
    }
  }

  function esikGec(y, o) { if (o.iri) return y.r >= o.s * .62; return y.r >= TIP[o.t].esik; }

  YER.tanim('uranus', {
    renk: { perde: '#9fe8e4', gok: '#2a1c74' }, muzik: 'uranus', karakter: ['feza', 'bilbo'], sure: SURE, hedefler: function (k) { return HED[k | 0]; },
    async kur(y) {
      if (!window.URANUS_M) await MV.betik('src/yer_uranus_2.js'); M = window.URANUS_M; var i, t, top = 0;
      y.D = new THREE.Group(); y.F = new THREE.Group(); y.grup.add(y.D, y.F); y.gok = M.gok(); y.grup.add(y.gok.arka, y.gok.on); y.zem = M.zemin(); y.D.add(y.zem); await MV.nefes();
      y.dun = {}; y.ust = {}; y.ac = {}; y.kok = new THREE.Group(); y.sq = new THREE.Group(); y.don = new THREE.Group(); y.kok.add(y.sq); y.sq.add(y.don); y.grup.add(y.kok); y.kure = M.kure(); y.don.add(y.kure);
      for (i = 0; i < AD.length; i++) { t = AD[i]; y.ac[t] = { value: TIP[t].esik && t !== 'gayzer' ? 0 : 1 }; y.dun[t] = M.cok(t, TIP[t].n, true, y.ac[t]); y.D.add(y.dun[t]); top += TIP[t].n; if (TIP[t].k) { y.ust[t] = { a: M.cok(t, TIP[t].k, false), d: [], sira: -1 }; y.don.add(y.ust[t].a); } await MV.nefes(); }
      y.golN = top; y.gol = M.golgeler(top + 2); y.D.add(y.gol); y.iz = M.iz(150); y.D.add(y.iz); y.tn = M.tane(240); y.grup.add(y.tn.ag); await MV.nefes();
      y.Hu = 40; y.uc = M.ucurum(y.Hu); y.F.add(y.uc.grup); await MV.nefes(); y.fy = M.cok('yildiz', 22, false); y.F.add(y.fy); y.fyL = [];
      if (window.GEZEGEN) { y.ur = GEZEGEN.olustur('uranus', { yaricap: 1 }); y.grup.add(y.ur.grup); }
      y.q = new THREE.Quaternion(); y.kp = new V3(); y.kb = new V3(); y.grup.add(y.k.feza.grup); if (y.k.bilbo) y.grup.add(y.k.bilbo.grup);
    },
    basla(y) {
      M.U.uYol.value = y.kademe >= 1 ? 1 : 0; bosDal(y); y.x = 36; y.z = 30; y.vx = y.vz = 0; y.vy = 0; y.by = M.h(y.x, y.z); y.havada = false; y.r = .7; y.hacim = .343; y.rG = .7; y.esnek = 0; y.esnekV = 0; y.par = 0; y.q.identity(); y.seri = 0; y.seriT = -9; y.toplanan = 0; y.carpan = 0; y.olayT = 0; y.enBos = 0; y.boyNo = 0; y.firlat = 0; y.sersem = 0; y.ziplaT = 0; y.mutluT = 0; y.fvy = 0; y.fh = 0; y.fyon = .3; y.tepeH = 0; y.yuzAcik = 0; y.izT = 0; y.izN = 0; y.evreU = 'oyun'; y.eT = 0; y.gir = { x: 0, z: 0, g: 0 }; y.basT = -1; y.soz = 0; y.balonOldu = false; y.kayT = 0; y.bil = 'bekle'; y.otoT = 0; y.otoB = 0; y.fTop = 0; y.yildizSes = 0; y.D.visible = true; y.F.visible = false; y.gok.on.visible = true; y.kok.scale.setScalar(1); y.kok.rotation.set(0, 0, 0); M.U.uT.value = 0;
      AD.forEach(function (t) { y.ac[t].value = TIP[t].esik <= y.r || t === 'gayzer' ? 1 : 0; if (y.ust[t]) { y.ust[t].d.forEach(function (e) { e.var = false; }); y.ust[t].sira = -1; } }); y.tn.temizle(); y.izP = []; 
      serp(y); y.kac = y.nes.filter(function (o) { return o.t === 'kacak'; }); if (y.kademe >= 1) y.kac.slice(1, y.kademe === 1 ? 4 : 7).forEach(function (o, i) { o.iri = true; o.s = 1.9 + i * .28; o.ton = 1.9; });
      var ben = this; if (!y.dokun) { y.dokun = function (e) { ben.gidikla(y, e.clientX, e.clientY); }; window.addEventListener('pointerdown', y.dokun, { passive: true }); } y.sonT = []; y.ilkD = null; y.dokundu = false; y.hed = null; y.bosT = 0; y.durEl = 0; y.dur = false; y.zt = 0; y.dokT = -9; y.ders = null; y.dh = null; y.dersN = -9; y.halT = 0; y.hatN = 0; y.hatT = ''; y.hatP = 0; y.hatirla = 0; y.elSon2 = 0; var KY = window.KAYIT && KAYIT.yer('uranus'), eski = !!KY && KY.oyun >= 2, yeniK = !KY || !(KY.yildiz && KY.yildiz[y.kademe]); y.dersler = y.buyukBasla ? { buyuk: 1, gayzer: 1, iri: 1, kacak: 1 } : { buyuk: eski ? 1 : 0, gayzer: !y.kademe || eski && !(yeniK && y.kademe === 1) ? 1 : 0, iri: eski && !(yeniK && y.kademe === 1) ? 1 : 0 }; y.gayT = -9; y.acT = {}; AD.forEach(function (t) { if (TIP[t].esik <= (y.buyukBasla ? 9 : y.r)) y.acT[t] = 0; }); y.bakT = 0; y.gidT = 0; y.uc.yuz.visible = y.uc.hale.visible = y.uc.kuyruk.visible = false; y.kpar = []; y.k.feza.anim('dur'); y.k.feza.duygu('mutlu'); if (y.k.bilbo) { y.k.bilbo.grup.visible = true; y.grup.add(y.k.bilbo.grup); y.bx = y.x - 2.5; y.bz = y.z - 5.2; y.k.bilbo.anim('el_salla'); y.k.bilbo.duygu('mutlu'); }
      this.kamera(y, 0, true); if (y.buyukBasla) { y.hacim = [8.5, 20, 53][y.kademe]; y.r = Math.cbrt(y.hacim); for (var i = 0; i < 90; i++) { var o = y.nes[Math.floor(y.rnd() * y.nes.length)]; if (o.t !== 'yildiz' && esikGec(y, o)) { v1.set(y.rnd() - .5, y.rnd() - .5, y.rnd() - .5).normalize(); yapis(y, o, v1.x, v1.y, v1.z); } } y.t = SURE - 3; }
      y.guncelMi = true; this.guncelle(y, 1 / 60);
    },
    /* gösterme: top kendi kendine ilk sofraya yuvarlanır, el sürükler */
    goster(y) { elTopa(y, 2.6, -2.5); y.soyle('uranus_yap'); y.gosterHiz = .7; },
    gosterBitti(y) { y.gir.g = 0; y.vx = y.vz = 0; y.ilkD = { t: 0, hal: 0, el: .2, top0: y.toplanan, o: cicekGetir(y) }; },
    parmak(y, o) {
      y.bosT = 0; var G = y.gir; if (o.tur === 'bas' || o.tur === 'surukle') { G.b = true; G.px = o.x; G.py = o.y; y.dokundu = true; G.it = 0; this.yonel(y); }
      else if (o.tur === 'birak') { G.b = false; G.g = 0; }
      else if (o.tur === 'dokun' && y.evreU === 'oyun') { this.yonel(y); G.it = .5; }   // yalnız dokunan çocuk: top dokunulan yere yuvarlanır
    },
    yonel(y) { var G = y.gir, e = KAMERA.ekran(v1.set(0, y.by + y.r * .8, 0)), dx = G.px - e.x, dy = G.py - e.y, d = Math.hypot(dx, dy); if (d > 24) { G.x = dx / d; G.z = dy / d; G.g = kis(d / 120, .4, 1); } else G.g = 0; },
    girdi(y, dt) { // kısa süre kıpırdamadan basılı tutarsa top parmağa doğru yuvarlanır
      var G = y.gir; if (y.evre === 'goster') { if (y.gosterT > .5) { G.x = .72; G.z = -.69; G.g = .8; } return; } if (G.it > 0) { G.it -= dt; if (!G.b) G.g = G.it > 0 ? 1 : 0; }
      if (G.b) this.yonel(y);
    },
    guncelle(y, dt) {
      if (!dt) return; M.U.uT.value += dt; y.zt = (y.zt || 0) + dt; y.bosT += dt; y.par = Math.max(0, y.par - dt * 2.4); if (y.dal >= 0) { y.dal += dt; if (y.dal > 2.6) bosDal(y); else M.U.uDal.value = y.dal; }
      if (y.ur) y.ur.guncelle(dt); if (y.mutluT > 0) { y.mutluT -= dt; if (y.mutluT <= 0) y.k.feza.duygu('mutlu'); }
      if (y.elSon2 > 0 && (y.elSon2 -= dt) <= 0 && !y.ders) y.elBitir(); if (y.evreU === 'oyun') this.oyna(y, dt * dersler(y, dt)); else this.sonAn(y, dt); y.kure.par.value = y.par * .6;
    },
    oyna(y, dt) {
      this.girdi(y, dt); var G = y.gir, r = y.r, o, i, T, g0 = M.gol(y.x, y.z) > .92, yl = y.kademe ? M.yol(y.x, y.z) : null, kiz = yl && yl.d < 2.1 && !y.havada;
      /* sürüş */
      var vm = (4.9 + 1.45 * r) * (1 + (y.firlat > 0 ? .6 * Math.min(1, y.firlat) : 0)) * (y.kademe === 2 ? 1.05 : 1), tau = (.15 + .06 * r) * (g0 ? 2 : 1) * (y.havada ? 1.8 : 1); if (y.sersem > 0) { y.sersem -= dt; vm *= .6; } y.firlat = Math.max(0, y.firlat - dt);
      if (G.g > .01) { var kf = 1 - Math.exp(-dt / tau); y.vx += (G.x * vm * G.g - y.vx) * kf; y.vz += (G.z * vm * G.g - y.vz) * kf; } else { var f = Math.exp(-dt * (g0 ? .9 : 2.6)); y.vx *= f; y.vz *= f; }
      if (kiz) { var hiz0 = Math.hypot(y.vx, y.vz), yn = y.vx * yl.tx + y.vz * yl.tz >= 0 ? 1 : -1; if (hiz0 > 1.2) { y.vx += yl.tx * yn * 24 * dt * kis((vm * 1.75 - hiz0) / 3, 0, 1); y.vz += yl.tz * yn * 24 * dt * kis((vm * 1.75 - hiz0) / 3, 0, 1); y.kayT += dt; if (y.kayT > .16) { y.kayT = 0; y.tn.at(4, (y.rnd() - .5) * r * 3, y.by + y.rnd() * r * 2, (y.rnd() - .5) * r * 2, 0, 1, 0, .8 + r * .3, .3, 0xffffff); if (y.rnd() < .3) y.cal('kay', { guc: .4 }); } } }
      var eg = .25, hx = (M.h(y.x + eg, y.z) - M.h(y.x - eg, y.z)) / (2 * eg), hz = (M.h(y.x, y.z + eg) - M.h(y.x, y.z - eg)) / (2 * eg); if (!y.havada && G.g > .01) { y.vx -= hx * 7 * dt; y.vz -= hz * 7 * dt; } else if (!y.havada && Math.hypot(y.vx, y.vz) < .5) y.vx = y.vz = 0;
      var x0 = y.x, z0 = y.z; y.x += y.vx * dt; y.z += y.vz * dt;
      /* yere basma, tepeden hafifçe havalanma (az çekim) */
      var zm = M.h(y.x, y.z); if (y.havada) { y.vy -= 9 * dt; y.by += y.vy * dt; if (y.by <= zm) { var vv = -y.vy; y.by = zm; y.havada = false; y.vy = 0; if (vv > 1.5) { y.esnekV -= vv * 1.5; kar(y, 0, zm + .1, 0, 7, 1.5 + r, .15 + r * .1); y.cal('kar', { guc: .4 }); } } }
      else { var dik = (zm - y.by) / dt; if (y.vyo !== undefined && y.vyo - dik > 1.1 && y.vyo > .9) { y.havada = true; y.vy = y.vyo * 1.25; } y.by = Math.max(zm, y.by + (zm - y.by)); y.vyo = y.havada ? 0 : dik; }
      /* toplama ve çarpma */
      var cek = .34 - (y.kademe ? .24 : .12) * yum(10, 22, y.t) + y.yardim * .3; for (i = 0; i < y.nes.length; i++) {
        o = y.nes[i]; T = TIP[o.t]; var dx = sar(o.x - y.x), dz = sar(o.z - y.z), u = Math.hypot(dx, dz), yr = (o.iri ? .45 : T.yr) * o.s, cekA = o === y.hed && G.g > 0 && (dx * G.x + dz * G.z) > .5 * u ? 1.3 + r * .35 : 0;   // peşinden giden çocuğa altın hedef biraz uzanır
        if (!o.var) { if (o.geri < 90 && (o.geri -= dt) < 0 && u > M.U.uUfuk.value + 2) { o.var = true; o.b = 1; if (o.t !== 'kacak') koyNesne(y, o); golgeKoy(y, o); } continue; }
        if (o.t === 'gayzer') { gayzer(y, o, dx, dz, u, r, dt); continue; }
        if (o.ucT > 0) { o.ucT = Math.max(0, o.ucT - dt); var uk = o.ucT / .8; koyNesne(y, o); o.m[12] += o.ux * uk; o.m[14] += o.uz * uk; o.m[13] += Math.sin(uk * PI) * (1.6 + r * .6) + uk * r; continue; }
        if (o.sal > 0) { o.sal = Math.max(0, o.sal - dt * 1.3); o.ex = Math.sin(o.sal * 26) * .16 * o.sal; o.ez = Math.cos(o.sal * 23) * .13 * o.sal; koyNesne(y, o); } if (o.t === 'yildiz' && u < 30) { o.yon = Math.sin(y.t * 1.8 + o.i) * .7; koyNesne(y, o); }
        if (u > r + 3.4 + cekA) continue; if (y.havada && y.by - zm > .5 + T.b * o.s * .5) continue;
        if (esikGec(y, o)) { var al = r * .72 + yr * .8 + cek + cekA; if (u < al) { var ky = Math.min(0, -r + T.b * o.s * .45), kx = dx, kz = dz; topla(y, o, kx, ky, kz); } }
        else { var me = r * .80 + yr * .82; if (u < me) boing(y, o, dx, dz, u, me); }
      }
      kacaklar(y, dt);
      /* büyüme */
      var rh = Math.cbrt(y.hacim); y.r += (rh - y.r) * Math.min(1, dt * 7); if (y.boyNo < BOY.length && y.r >= BOY[y.boyNo]) { y.boyNo++; boyAtla(y); } acikGuncelle(y, dt);
      var puan = Math.floor(y.r * 10 + .02); if (puan < y.sayac - 0 && y.sayac > 7) { y.sayac = Math.max(7, puan); ARAYUZ.sayac(y.sayac, y.hedefler); } else if (puan > Math.max(7, y.sayac) && y.evre !== 'goster') y.say(puan - y.sayac, v1.set(0, y.by + y.r * 2, 0).clone()); y.ilerle(y.t / SURE); y.enBos = Math.max(y.enBos, y.t - y.olayT);
      /* yuvarlanma */
      var hx2 = y.x - x0, hz2 = y.z - z0, yolU = Math.hypot(hx2, hz2); if (yolU > 1e-5) { v1.set(hz2 / yolU, 0, -hx2 / yolU); q1.setFromAxisAngle(v1, yolU / y.r); y.q.premultiply(q1).normalize(); }
      var hiz = yolU / dt; if (hiz > 1 && !y.havada && window.SES && SES.surekli) SES.surekli('yuvarlan', { guc: kis(hiz / 9, .1, .8), hiz: 1.3 - y.r * .15 });
      y.izT += yolU; if (!y.havada && hiz > 3 && (y.pufT = (y.pufT || 0) - dt) < 0) { y.pufT = .07; var bx = -y.vx / hiz, bz = -y.vz / hiz; y.tn.at(0, bx * r * .7 + (y.rnd() - .5) * r, y.by + .1, bz * r * .7 + (y.rnd() - .5) * r, bx * hiz * .2 + (y.rnd() - .5) * 2, 1 + r * .6, bz * hiz * .2, .12 + r * .09, .5, 0xffffff, 3, .3); }
      if ((y.tozT = (y.tozT || 0) - dt) < 0) { y.tozT = .16; y.tn.at(3, (y.rnd() - .5) * 14 * (1 + r * .6), y.by + 1 + y.rnd() * 5, (y.rnd() - .6) * 14, -.6, -.35, .2, .035 + .018 * r, 2.6, 0xffffff); }
      this.izCiz(y, hiz); M.U.uKon.value.set((y.x % L + L) % L, (y.z % L + L) % L);
      this.topCiz(y, dt); this.fezaCiz(y, dt, hiz); this.bilboCiz(y, dt); y.tn.guncelle(dt, y.x - x0, y.z - z0); this.kamera(y, dt); this.golgeTop(y); gorunen(y);
      /* sözler ve keşif balonu */
      if (y.evre === 'goster') return; if (!y.soz && y.t > 12) { y.soz = 1; y.soyle('uranus_2'); } else if (y.soz === 1 && y.t > 38) { y.soz = 2; y.soyle(y.oynayis % 2 ? 'uranus_1' : 'uranus_4'); }
      if (!y.balonOldu && y.t > 27) { y.balonOldu = true; y.bal = y.kesifBalonu([5 + r * 2, y.by + r * 2 + 1.5, -9 - r * 2]); if (y.bal) { y.bal.hiz.set(0, 0, 0); y.balX = y.x + 5 + r * 2; y.balZ = y.z - 9 - r * 2; } }
      if (y.bal && y._balon === y.bal) { var ax = y.balX - y.x, az = y.balZ - y.z, au = Math.hypot(ax, az); y.balX += Math.sin(y.t * .9) * .9 * dt; y.balZ += Math.cos(y.t * .7) * .7 * dt; y.bal.grup.position.set(ax, M.h(y.balX, y.balZ) + 1.1 + r + .3 * Math.sin(y.t * 3) - M.U.uBuk.value * au * au, az); y.bal.grup.scale.setScalar(1 + r * .45); if (au < r + 1.3 + r * .4) { isilti(y, ax, y.bal.grup.position.y, az, 14, 5, .5); y.kesifAl(); y.bal = null; sevindir(y); } }
      if (y.t >= SURE || y.r > 4.15) this.sonBasla(y);
    },
    topCiz(y, dt) { // esneme yayı
      for (var n = 0; n < 2; n++) { var d = dt / 2; y.esnekV += (-190 * y.esnek - 11 * y.esnekV) * d; y.esnek = kis(y.esnek + y.esnekV * d, -.3, .3); } var e = y.esnek, s = 1 + e * .45; y.kok.position.set(0, y.by + y.r, 0); y.sq.scale.set(s * (1 - Math.min(0, e) * .5), 1 + e * .75, s * (1 - Math.min(0, e) * .5)); y.sq.position.y = Math.min(0, e * .75) * y.r; y.don.quaternion.copy(y.q); y.kure.scale.setScalar(y.r); ustGuncelle(y, dt);
    },
    fezaBoy(r) { return .84 * Math.pow(r / .7, .72); },
    fezaCiz(y, dt, hiz) {
      var f = y.k.feza, s = this.fezaBoy(y.r); f.grup.scale.setScalar(s); if (y.ziplaT > 0) y.ziplaT -= dt; var ust = y.by + y.r * 2 * (1 + y.esnek * .75) - .04 * y.r + Math.min(.5 * y.r, y.tepeH); 
      if (y.fvy || y.fh > 0) { y.fvy -= 13 * dt; y.fh += y.fvy * dt * s; if (y.fh <= 0) { y.fh = 0; y.fvy = 0; y.ziplaT = 0; } } y.fust = y.fust === undefined || Math.abs(y.fust - ust) > 3 ? ust : y.fust + (ust - y.fust) * Math.min(1, dt * 16);
      if (y.bakT > 0) { y.bakT -= dt; y.fyon += Math.atan2(Math.sin(-y.fyon), Math.cos(-y.fyon)) * Math.min(1, dt * 12); } else if (hiz > .7) { var a = Math.atan2(y.vx, y.vz + hiz * .22); y.fyon += Math.atan2(Math.sin(a - y.fyon), Math.cos(a - y.fyon)) * Math.min(1, dt * 7); } else y.fyon += Math.atan2(Math.sin(.15 - y.fyon), Math.cos(.15 - y.fyon)) * Math.min(1, dt * 3);
      y.fkay = (y.fkay || 0) + ((y.bil === 'ust' ? -.24 : 0) - (y.fkay || 0)) * Math.min(1, dt * 5); f.grup.position.set(y.vx * .012 * y.r + y.fkay * y.r, y.fust + y.fh - y.fkay * y.fkay * .5 * y.r, y.vz * .012 * y.r); y.fbas = (y.fbas || 0) + ((y.bakT > 0 ? -.42 : -.2 * Math.max(0, Math.cos(y.fyon))) - (y.fbas || 0)) * Math.min(1, dt * 9); f.grup.rotation.set(y.fbas, y.fyon, 0); if (!(y.ziplaT > 0) && !(y.sersem > 0)) f.anim(hiz > .7 ? 'kos' : 'dur'); var k = 1 / s; f.guncelle(dt, kis(y.vx * k * .8, -7, 7), kis(y.vz * k * .8, -7, 7));
    },
    /* Bilbo: peşimizden gelir; top yeterince büyüyünce o da yapışır ve topla birlikte döner */
    bilboCiz(y, dt) {
      var b = y.k.bilbo; if (!b) return; var s = this.fezaBoy(Math.max(1, y.r)) * .9, dx, dz, u;
      if (y.bil === 'bekle') { dx = sar(y.bx - y.x); dz = sar(y.bz - y.z); u = Math.hypot(dx, dz) || 1; s = .72; var hz = 0; if (y.r >= 1.25 && u < 40) hz = 5 + Math.hypot(y.vx, y.vz) * .75; else if (u > 9 && u < 40) { hz = Math.min(8, u * .7); } else if (u >= 40) { y.bx = y.x + 8; y.bz = y.z - 20; } var vx = -dx / u * hz, vz = -dz / u * hz; if (hz) { y.bx += vx * dt; y.bz += vz * dt; b.anim('kos'); } else if (!(y.bilT > 0)) b.anim('el_salla'); y.bilT = (y.bilT || 0) - dt;
        b.grup.scale.setScalar(s); b.grup.position.set(dx, M.h(y.bx, y.bz) - M.U.uBuk.value * u * u, dz); b.grup.rotation.set(0, hz ? Math.atan2(vx, vz) : Math.atan2(-dx * .4, 6), 0); b.guncelle(dt, vx / s, vz / s);
        if (u < y.r * .8 + .55) { if (y.r >= 1.12) { y.bil = 'yapisti'; v1.set(dx, -y.r * .3, dz).normalize(); q1.copy(y.q).invert(); y.bdir = v1.clone().applyQuaternion(q1); y.bilS = 4.5; y.ustK = 0; y.bv = v1.set(dx, -y.r * .3, dz).normalize().clone(); b.anim('sersem', { uzay: true }); b.duygu('mutlu'); y.cal('gulme'); y.cal('bilbo_hav'); y.hacim += .4; y.esnekV += 5; isilti(y, dx, y.by + y.r, dz, 12, 5, .4); sevindir(y); y.olayT = y.t; } else if (!(y.bilT > 0)) { boing(y, null, dx, dz, u, y.r * .8 + .55); b.anim('saskin'); y.bilT = 1.2; } } }
      else if (y.bil === 'yapisti') { // yanlarda döner, topun altına hiç girmez, yüzü hep bize dönük; birkaç saniye sonra tepeye hoplar
        v1.copy(y.bdir).applyQuaternion(y.q); if (v1.y < -.12 || v1.z < -.35) { v1.y = Math.max(v1.y, -.12); v1.z = Math.max(v1.z, -.35); if (Math.abs(v1.x) < .3) v1.x = v1.x < 0 ? -.3 : .3; v1.normalize(); q1.copy(y.q).invert(); y.bdir.copy(v1).applyQuaternion(q1); }
        y.bv.lerp(v1, Math.min(1, dt * 14)).normalize(); this.bilboYuz(b, y.bv); b.grup.scale.setScalar(s * .9); b.grup.position.copy(y.bv).multiplyScalar(y.r); b.grup.position.y += y.by + y.r; b.anim('sersem', { uzay: true, hile: false }); b.guncelle(dt, 0, 0);
        if ((y.bilS -= dt) < 0) { y.bil = 'ust'; y.ustK = 0; b.anim('takla', { sonra: 'havada' }); y.cal('hop'); y.cal('bilbo_sevin'); }
      } else if (y.bil === 'ust') { // tepede Feza'nın yanında koşar
        y.ustK = Math.min(1, y.ustK + dt * 1.7); var k = y.ustK, w = yum(0, 1, k), bh = Math.hypot(y.vx, y.vz); v1.set(.50, .86, .06).normalize(); y.bv.lerp(v1, k < 1 ? w * .3 : 1).normalize(); b.grup.scale.setScalar(s * .86); b.grup.position.copy(y.bv).multiplyScalar(y.r); b.grup.position.y += y.by + y.r + Math.sin(PI * k) * s * 1.3 + Math.min(.3 * y.r, y.tepeH * .6);
        b.grup.rotation.set(0, y.fyon, 0); if (k >= 1) b.anim(bh > .7 ? 'kos' : 'dur'); b.guncelle(dt, kis(y.vx / s, -7, 7), kis(y.vz / s, -7, 7)); }
    },
    bilboYuz(b, u) { v2.set(0, .55, .83); v2.addScaledVector(u, -v2.dot(u)); if (v2.lengthSq() < .02) v2.set(0, 1, 0).addScaledVector(u, -u.y); v2.normalize(); v3.crossVectors(u, v2); m1.makeBasis(v3, u, v2); b.grup.quaternion.setFromRotationMatrix(m1); },
    izCiz(y, hiz) { // kar izi: son noktalar
      var P = y.izP, n = y.iz.nokta, son = P[P.length - 1]; if (!son || Math.hypot(son.x - y.x, son.z - y.z) > .22 + y.r * .10 || son.k !== (y.havada ? 0 : 1)) { P.push({ x: y.x, z: y.z, r: y.r, k: y.havada ? 0 : 1 }); if (P.length > n) P.shift(); }
      var a = y.iz.geometry.attributes.position, b = y.iz.geometry.attributes.aB, i, tx = 0, tz = 1, ks = 0, ws = P.length > 1 ? 1 : 0; for (i = 0; i < n; i++) { var p = P[Math.min(i, P.length - 1)], c = P[Math.min(i + 1, P.length - 1)], w = Math.hypot(c.x - p.x, c.z - p.z); if (i >= P.length - 1) { p = { x: y.x, z: y.z, r: y.r, k: p.k }; } else if (w > .001) { tx += ((c.x - p.x) / w - tx) * .45; tz += ((c.z - p.z) / w - tz) * .45; } ks += (p.k * ws - ks) * .3; var e = p.r * .62; a.setXYZ(i * 2, p.x - y.x + tz * e, 0, p.z - y.z - tx * e); a.setXYZ(i * 2 + 1, p.x - y.x - tz * e, 0, p.z - y.z + tx * e); var s = Math.min(1, i / 26) * ks; b.setXY(i * 2, -1, s); b.setXY(i * 2 + 1, 1, s); } a.needsUpdate = b.needsUpdate = true;
    },
    golgeTop(y) { var i = y.golN; v1.set(y.x + y.r * .25, 0, y.z + y.r * .10); v2.setScalar(y.r * 1.35 * (y.havada ? .85 : 1)); m1.compose(v1, q1.identity(), v2); y.gol.setMatrixAt(i, m1); if (y.bil === 'bekle') { v1.set(y.bx, 0, y.bz); v2.setScalar(.5); m1.compose(v1, q1, v2); y.gol.setMatrixAt(i + 1, m1); } else y.gol.setMatrixAt(i + 1, SIFIR); y.gol.instanceMatrix.needsUpdate = true; },
    /* kamera: yönü hiç değişmez; top büyüdükçe geri çekilir */
    kamera(y, dt, an) { // top önce ekranda şişer, sonra kamera "hop" diye bir basamak açılır
      if (an) y.rK = y.r; else if (y.r > y.rK * 1.25) { y.rK = y.r * 1.04; y.cal('hop'); y.esnekV += 4; }
      var as = kam().aspect, D = (4.7 + 7.1 * y.rK) * Math.max(1, .95 / as) * (y.kD || 1); if (an) y.D0 = D; y.D0 += (D - y.D0) * (an ? 1 : Math.min(1, dt * 3.4)); D = y.D0; var yy = y.by; y.kY = an ? yy : y.kY + (yy - y.kY) * Math.min(1, dt * 4); var on = D * .085;
      y.kb.set(kis(y.vx * .05, -.6, .6) * y.r, y.kY + y.r * 1.25 + y.r * .35 * kis((y.r / y.rK - 1) * 3 + .35, 0, 1.1) + (MV.boy < 520 ? D * .055 : 0), -on); y.kp.set(y.kb.x, y.kb.y + SP * D, y.kb.z + CP * D);
      if (an) KAMERA.kur({ fov: FOV, konum: y.kp, bak: y.kb, yay: 2.4, uzak: 500 }); else KAMERA.hedef({ konum: y.kp, bak: y.kb, fov: FOV, yay: 2.4 });
      var k = .27 / D; M.U.uBuk.value = k; M.U.uKal.value = D * .00185; var H = SP * D + y.r, c = CP * D - on, X = (-2 * k * c + Math.sqrt(4 * k * k * c * c + 4 * k * H)) / (2 * k); M.U.uUfuk.value = X; this.gokYer(y, Math.atan(2 * k * X), EGIM, y.x, y.z);
    },
    gokYer(y, dip, eg, kx, kz) {                                         // ufuk açısından (yatayın altı) ekran yüksekliği
      var u = y.gok.u, th = Math.tan(FOV * PI / 360); u.uAs.value = kam().aspect; if ((y.evreU === 'oyun' || y.evreU === 'perde')) { u.uUf.value = Math.tan(eg - dip) / th; u.uEg.value = .055; u.uDip.value = 0; } u.uKay.value.set(kx * .035, -kz * .012);
      if (y.ur) { var p = kam().position, m = kam().matrixWorld.elements, d = 370, h = d * th, X, Yy, R; if ((y.evreU === 'oyun' || y.evreU === 'perde')) { X = -Math.min(.60 * u.uAs.value, .85); Yy = Math.min(.97, u.uUf.value + .30); R = h * .40; } else { X = .30 * u.uAs.value; Yy = .30; R = h * .46; if (y.evreU === 'uydu') { R *= 70 / d; d = 70; h = d * th; } }
        y.ur.grup.position.set(p.x + m[0] * X * h + m[4] * Yy * h - m[8] * d, p.y + m[1] * X * h + m[5] * Yy * h - m[9] * d, p.z + m[2] * X * h + m[6] * Yy * h - m[10] * d); if (y.evreU === 'uydu') { var w = yum(0, 1.5, y.eT); y.ur.grup.position.lerp(y.uC, w); R += (y.uR - R) * w; } y.ur.grup.scale.setScalar(R); y.ur.grup.quaternion.copy(kam().quaternion); }
    },

    /* ---------- büyük an: uçurum ---------- */
    sonBasla(y) {
      if (y.ders) dersBit(y); y.elBitir(); y.buyukAn(); y.evreU = 'perde'; y.eT = 0; y.gir.g = 0; y.balonSil(); y.bal = null; y.k.feza.duygu('saskin'); y.cal('fuu'); y.soyle('uranus_3'); y.sonR = y.r; var pn = Math.floor(y.r * 10 + .02), hd = HED[y.kademe] || HED[0]; if (pn > y.sayac) y.say(pn - y.sayac); y.yildiz = y.sayac >= hd[2] ? 3 : y.sayac >= hd[1] ? 2 : 1; y.dusO = 0;
y.bulut = false; y.sersem = 0; y.havada = false; y.bakT = 0;
    },
    ucurumKur(y) {
      y.evreU = 'kenar'; y.eT = 0; y.D.visible = false; y.F.visible = true; y.gok.on.visible = false; y.gok.u.uDip.value = .01; M.U.uBuk.value = 0; M.U.uKal.value = .045; y.tn.temizle(); y.rF = 1.25 + kis((y.r - 1) / 3, 0, 1) * 1.15; y.kok.scale.setScalar(y.rF / y.r); y.px = -13; y.py = y.rF; y.pvx = 7.5; y.pvy = 0; y.kby = 2.5; y.donH = 0; y.fTop = 0; y.gir.b = false; y.fust = undefined;
      var n = 0, H = y.Hu; y.fyL = []; for (var i = 0; i < 20; i++) { var yy = 11 + i * 1.98; y.fyL.push({ x: 3.6 + 3.9 * Math.sin(i * .5 + y.oynayis), y: yy, var: true, i: i }); } y.fy.count = 20; for (i = 0; i < 9; i++) kar(y, -2 - i, .4, 1, 1, 1, .6); this.kameraF(y, 0, true);
    },
    kameraF(y, dt, an) {
      var as = kam().aspect, D = 27 * Math.max(1, .98 / as), h = y.evreU === 'uydu' ? y.Y0 : Math.max(2.5, y.py + (y.evreU === 'dus' ? 4.2 : 1.6)); y.kby = an ? h : y.kby + (h - y.kby) * Math.min(1, dt * (y.evreU === 'uydu' ? 3 : 7));
      if (y.evreU === 'uydu') D *= .70 + .30 * yum(1.9, 2.9, y.eT) * (1 - yum(6.6, 7.8, y.eT)); var kt = y.evreU === 'uydu' ? yum(6.8, 8.2, y.eT) * (MV.boy < 520 ? 1 : .28) : 0; D *= 1 + .42 * kt; y.kD2 = an ? D : y.kD2 + (D - y.kD2) * Math.min(1, dt * 2); var dar = .4 + .6 * yum(1.25, .8, as), hx = 3.4 + dar * (kis(y.px + .6, -9, 7) - 3.4), wu = 0; if (y.evreU === 'uydu') { wu = yum(2.0, 3.2, y.eT) * (1 - yum(6.5, 7.6, y.eT)); hx = 3.4 + (y.uC.x - 1 - 3.4) * wu; } y.kbx = an ? hx : y.kbx + (hx - y.kbx) * Math.min(1, dt * 5); y.kb.set(y.kbx, y.kby + 2.9 * kt, 0); y.kp.set(y.kbx, y.kby + 2.9 * kt + 1.6, y.kD2); if (an) KAMERA.kur({ fov: FOV, konum: y.kp, bak: y.kb, yay: 2.5, uzak: 500 }); else { KAMERA.hedef({ konum: y.kp, bak: y.kb, fov: FOV, yay: 2.5 }); } y.gok.u.uDip.value = .01; this.gokYer(y, 0, 0, 0, y.kby * 1.4);
    },
    fezaF(y, dt, dx, dyy) { var f = y.k.feza, s = y.rF * .92 / 1.0 * .78 + .35; f.grup.scale.setScalar(s); f.grup.position.set(y.px + (dx || 0), y.py + y.rF * .98 + Math.min(.4, y.tepeH) + (dyy || 0), 0); f.grup.rotation.set(0, y.fyonF, 0); f.guncelle(dt, y.evreU === 'kenar' && y.pvx > 1 ? 3 : 0, 0); },
    sonAn(y, dt) {
      y.eT += dt; var i, a, f = y.k.feza, b = y.k.bilbo, H = y.Hu, G = y.gir;
      if (y.evreU === 'perde') { // top hızlanıp uçuruma doğru yuvarlanır, önüne geleni karla savurur; kar bulutu sonra gelir
        var hd = 7 + 3.2 * y.r, x0 = y.x, z0 = y.z, ku = Math.min(1, dt * 2.6); y.vx += (hd - y.vx) * ku; y.vz += (-hd * .18 - y.vz) * ku; y.x += y.vx * dt; y.z += y.vz * dt; y.by += (M.h(y.x, y.z) - y.by) * Math.min(1, dt * 14); var hy = Math.hypot(y.vx, y.vz); if (hy > .01) { q1.setFromAxisAngle(v1.set(y.vz / hy, 0, -y.vx / hy), hy * dt / y.r); y.q.premultiply(q1).normalize(); }
        for (i = 0; i < y.nes.length; i++) { a = y.nes[i]; if (!a.var) continue; var ax = sar(a.x - y.x), az = sar(a.z - y.z); if (Math.hypot(ax, az) < y.r * .8 + TIP[a.t].yr * a.s) { a.var = false; golgeKoy(y, a, 0); kar(y, ax, y.by + .4, az, 7, 3 + y.r, .2 + y.r * .12); y.esnekV -= 2; y.cal('kar', { guc: .5 }); } }
        if (y.rnd() < .7) y.tn.at(0, -y.r * .8, y.by + .2, (y.rnd() - .5) * y.r, -3, 1.6, 0, .2 + y.r * .14, .6, 0xffffff, 3, .4); y.izT += hy * dt; this.izCiz(y, hy); M.U.uKon.value.set((y.x % L + L) % L, (y.z % L + L) % L);
        if (!y.bulut && y.eT > 1.15) { y.bulut = true; for (i = 0; i < 46; i++) { a = y.rnd() * 6.28; var dd = y.r * (1 + y.rnd() * 2.4); y.tn.at(0, Math.cos(a) * dd, y.by + y.rnd() * y.r * 2.5, Math.sin(a) * dd + y.r, 0, 1.5, 0, y.r * (.7 + .5 * y.rnd()), .9, 0xffffff, 0, y.r * 2.6); } }
        this.topCiz(y, dt); this.fezaCiz(y, dt, hy); this.bilboCiz(y, dt); y.tn.guncelle(dt, y.x - x0, y.z - z0); this.kamera(y, dt); this.golgeTop(y); gorunen(y); if (y.eT > 1.7) this.ucurumKur(y); else return; }
      if (y.evreU === 'kenar') {
        var kn = -1.6; if (y.px < kn) { y.px += y.pvx * dt; y.pvx = Math.max(2.2, y.pvx - dt * 1.9); y.py = y.rF; q1.setFromAxisAngle(v1.set(0, 0, 1), -y.pvx * dt / y.rF); y.q.premultiply(q1); if (y.rnd() < .5) y.tn.at(0, y.px - .8, .2, y.rnd() * 2, -1, 1.4, 0, .4, .5, 0xffffff, 3, .5); f.anim('kos'); y.fyonF = 1.1; y.kenT = 0; }
        else { y.kenT += dt; y.px = kn + yum(0, .7, y.kenT) * 1.4 + Math.sin(y.kenT * 14) * .05; y.py = y.rF + .15 * Math.sin(y.kenT * 9); y.fyonF = .1; f.anim('saskin'); f.duygu('saskin'); if (y.kenT > .85) { y.evreU = 'dus'; y.eT = 0; y.pvx = 3.2; y.pvy = 2.6; f.anim('havada', { vy: -1 }); f.duygu('mutlu'); y.cal('firlat'); y.cal('fuu'); if (window.ANLATICI) y.cal('gulme'); } }
      } else if (y.evreU === 'dus') { // uzaya süzülüş: parmakla sağa sola, yıldızları topla
        y.pvy = Math.min(12.5, y.pvy + 7 * dt); y.py += y.pvy * dt; var hx = null; if (G.b) { var p = KAMERA.duzlem(G.px, G.py, 0); hx = kis(p.x, -1.6, 8.6); } else if (G.g > 0) hx = kis(y.px + G.x * 4, -1.6, 8.6); if (hx === null) y.pvx += (kis(3.4 - y.px, -1, 1) * 1.2 - y.pvx) * Math.min(1, dt * 1.5); else y.pvx += ((hx - y.px) * 4.2 - y.pvx) * Math.min(1, dt * 7); y.px += y.pvx * dt;
        q1.setFromAxisAngle(v1.set(-.35, .1, -1).normalize(), dt * (1.6 + Math.abs(y.pvx) * .3)); y.q.premultiply(q1); f.anim('havada', { vy: 1 }); y.fyonF = kis(y.pvx * .12, -.7, .7);
        if (y.rnd() < .55) y.tn.at(4, -4 + y.rnd() * 18, y.py + 9 + y.rnd() * 5, -2 + y.rnd() * 5, 0, -7, 0, 1 + y.rnd() * 1.6, .55, 0xdff6ff); if (y.rnd() < .4) y.tn.at(0, y.px + (y.rnd() - .5) * y.rF, y.py - y.rF * .9, -.6, 0, -2, 0, .22 + y.rnd() * .3, .7, 0xffffff, 0, .2);
        for (i = 0; i < y.fyL.length; i++) { a = y.fyL[i]; if (a.var && a.y - y.py < y.rF + 5.2 && a.y > y.py - y.rF - 1.3 && Math.abs(a.x - y.px) < y.rF + .9) { a.var = false; y.fTop++; y.cal('yildiz', { nota: Math.min(15, y.fTop) }); isilti(y, a.x, a.y, 1, 9, 5, .55); y.esnekV += 2; } }
        if (y.py > 52) this.uyduBasla(y);
      } else this.uydu(y, dt, f, b);
      for (i = 0; i < y.fyL.length; i++) { a = y.fyL[i]; if (a.var) { var da = a.x - y.px, uz = y.rF * .55 + 2.6, dya = a.y - y.py; if (dya < y.rF + 6 && dya > -y.rF - 1 && Math.abs(da) < uz) a.x += ((da < 0 ? -uz : uz) - da) * Math.min(1, dt * 9); q1.setFromAxisAngle(YUK, y.t * 2.2 + i * .4); v1.set(a.x, a.y - .9, 0); v2.setScalar(1.25); m1.compose(v1, q1, v2); } y.fy.setMatrixAt(i, a.var ? m1 : SIFIR); } y.fy.instanceMatrix.needsUpdate = true;
      var rr = y.r, by0 = y.by; y.by = 0; this.topCiz(y, dt); y.by = by0; y.kok.position.set(y.px, y.py, y.evreU === 'uydu' ? y.up.z : 0); if (y.evreU === 'uydu') y.kok.scale.setScalar(y.rF * y.uk / y.r); else { var yan = b && y.bil !== 'bekle'; this.fezaF(y, dt, yan ? -.26 * y.rF : 0); if (yan) { b.grup.scale.setScalar(f.grup.scale.x * .9); b.grup.position.set(y.px + y.rF * .52, y.py + y.rF * .87, .1); b.grup.rotation.set(0, y.fyonF, 0); b.anim(y.evreU === 'dus' ? 'havada' : y.kenT > 0 ? 'saskin' : 'kos', { vy: -1 }); b.guncelle(dt, y.evreU === 'kenar' ? 3 : 0, 0); } else if (b) { b.grup.scale.setScalar(1.25); b.grup.position.set(y.px - 2.2 - y.rF, y.evreU === 'kenar' ? 0 : y.py + 1.5, .8); b.grup.rotation.set(0, y.evreU === 'kenar' ? 1.2 : .3, 0); b.anim(y.evreU === 'kenar' ? 'kos' : 'havada', { vy: -1 }); b.guncelle(dt, 3, 0); } }
      y.tn.guncelle(dt, 0, 0); this.kameraF(y, dt);
    },
    /* top minik bir uyduya dönüşür: yüzü açılır, Uranüs'ün halkasının çevresinde bir tur atar, öne gelip el sallarlar */
    gidikla(y, px, py) { if (y.evreU !== 'uydu' || y.eT < 1.3 || y.gidT > .3) return; var p = KAMERA.duzlem(px, py, 2); if (Math.hypot(p.x - y.px, p.y - y.py) > y.rF * 1.5) return; y.gidT = 1; y.esnekV += 9; y.cal('gulme'); isilti(y, y.px, y.py, 4, 12, 7, .5); },
    uyduBasla(y) { y.evreU = 'uydu'; y.eT = 0; y.uk = 1; y.yzN = 0; y.x0 = y.px; y.y0 = y.py; y.Y0 = 57; y.uR = 3.4; y.uC = (y.uC || new V3()).set(7.6, y.Y0 - .7, -16); y.kpar = []; y.up = (y.up || new V3()).set(y.px, y.py, 0); y.uc.kuyruk.material.uniforms.uGok.value = y.yildiz === 3 ? 1 : 0; y.k.feza.duygu('mutlu'); if (y.k.bilbo) y.k.bilbo.duygu('mutlu'); for (var i = 0; i < y.fyL.length; i++) y.fyL[i].var = false; y.cal('sihir'); },
    uydu(y, dt, f, b) {
      q1.setFromAxisAngle(v1.set(0, 0, 1), -dt * (.55 + (y.gidT > 0 ? 5 * y.gidT : 0))); y.q.premultiply(q1).normalize(); if (y.gidT > 0) y.gidT -= dt;
      var t = y.eT, U = y.uc, i, w = yum(2.3, 3.2, t) * (1 - yum(6.5, 7.5, t)), g = yum(0, 1.1, t), a = PI * .5 + 2 * PI * (t < 2.3 ? 0 : yum(2.0, 7.6, t)), en = Math.min(1, kam().aspect / 1.1);
      /* halkanın düzlemi: Uranüs'ün gerçek eğikliği */
      var nx = 3.4 - 1.5 * en, X = y.x0 + (nx - y.x0) * g, Y = y.y0 + (y.Y0 - 1.6 - y.y0) * g + .25 * Math.sin(t * 2.2) * g, Z = 2 * g;
      if (y.ur && y.ur.halka) { y.ur.grup.updateMatrixWorld(true); var e = y.ur.halka.matrixWorld.elements; v1.set(e[0], e[1], e[2]).normalize(); v2.set(e[8], e[9], e[10]).normalize(); } else { v1.set(.2, 1, 0); v2.set(0, 0, 1); }
      v3.copy(y.uC).addScaledVector(v1, Math.cos(a) * y.uR * 2.6).addScaledVector(v2, Math.sin(a) * y.uR * 2.6); y.up.set(X, Y, Z).lerp(v3, w); y.px = y.up.x; y.py = y.up.y; y.uk = 1 - .22 * w;
      if (y.yzN === 0 && t > .8) { y.yzN = 1; y.cal('kutla'); y.cal('halka'); y.par = 1; y.esnekV += 8; isilti(y, y.px, y.py, 3, 26, 11, .7, 0xffe38a); isilti(y, y.px, y.py, 3, 12, 7, .5, 0x9ff0ff); } if (y.yzN === 1 && t > 1.25) { y.yzN = 2; y.cal('gulme'); y.esnekV += 4; } if (y.yzN === 2 && t > 2.3) { y.yzN = 3; y.cal('fuu'); y.cal('kuyruklu'); } if (y.yzN === 3 && t > 7.3) { y.yzN = 4; y.cal('feza_sevin'); y.cal('bilbo_sevin'); isilti(y, y.px, y.py, 4, 18, 9, .6); }
      y.yuzAcik = yum(.3, .8, t); var R = y.rF * y.uk, sc = function (t0) { var z = t - t0; return z < 0 ? .001 : 1 + .8 * Math.exp(-z * 7) * Math.cos(z * 22) - Math.exp(-z * 18); }, kp = y.gidT > .15 || Math.sin(t * 2.3) > .975 ? .12 : 1, s1 = sc(.8), s2 = sc(1.1);
      U.yuz.visible = t > .8; U.yuz.position.set(y.px, y.py + R * .02, y.up.z + R * (.93 + .75 * Math.abs(y.esnek))); U.yuz.scale.setScalar(R / 1.55); U.yuz.rotation.z = .07 * Math.sin(t * 2.6) + (y.gidT > 0 ? .22 * y.gidT * Math.sin(t * 30) : 0); for (i = 0; i < 2; i++) { U.goz[i].position.set(i ? .5 : -.5, .22, 0); U.goz[i].scale.set(s1, s1 * kp, s1); } U.agiz.position.set(0, .0, .05); U.agiz.scale.setScalar(s2); U.yanak.position.set(0, -.12, 0); U.yanak.scale.setScalar(s2);
      U.hale.visible = t > .6; U.hale.position.set(y.px, y.py, y.up.z - R * .4); U.hale.scale.setScalar(R * (2.7 + .15 * Math.sin(t * 5))); U.hale.material.uniforms.uG.value = yum(.6, 1.2, t) * .75; 
      /* iz */
      if (t > 2.3) { y.izU = (y.izU || 0) + dt; if (y.izU > .028 || !y.kpar.length) { y.izU = 0; y.kpar.push(y.px, y.py, y.up.z - R * .3); if (y.kpar.length > U.kuyruk.n * 3) y.kpar.splice(0, 3); } var K = y.kpar, N = U.kuyruk.n, m = K.length / 3, P = U.kuyruk.geometry.attributes.position, ox = 0, oy = 1; for (i = 0; i < N; i++) { var j = Math.max(0, i - (N - m)), j2 = Math.min(m - 1, j + 1), j1 = Math.max(0, j - 1), dx = K[j2 * 3] - K[j1 * 3], dy = K[j2 * 3 + 1] - K[j1 * 3 + 1], u = Math.hypot(dx, dy); if (u > .02) { ox = -dy / u; oy = dx / u; } var gen = R * .62 * (.35 + .65 * i / N); U.kuyruk.geometry.attributes.aB.setY(i * 2, Math.max(0, (i - N + m) / m)); U.kuyruk.geometry.attributes.aB.setY(i * 2 + 1, Math.max(0, (i - N + m) / m)); P.setXYZ(i * 2, K[j * 3] + ox * gen, K[j * 3 + 1] + oy * gen, K[j * 3 + 2]); P.setXYZ(i * 2 + 1, K[j * 3] - ox * gen, K[j * 3 + 1] - oy * gen, K[j * 3 + 2]); } P.needsUpdate = U.kuyruk.geometry.attributes.aB.needsUpdate = true; U.kuyruk.visible = m > 2; }
      if (y.rnd() < (y.yildiz === 3 ? .5 : .3)) y.tn.at(1, y.px + (y.rnd() - .5) * R * 3, y.py + (y.rnd() - .5) * R * 3, y.up.z - 1, 0, -.4, 0, .3 + .3 * y.rnd(), .8, y.yildiz === 3 ? [0xffd23a, 0xff8ad0, 0x7fe8ff][Math.floor(y.rnd() * 3)] : 0xfff2b0, 0, 0, 2);
      /* üstündekiler */
      var s = f.grup.scale.x = R * .72 + .35 * y.uk, is = t < 1 ? 'havada' : w > .5 ? 'havada' : 'el_salla'; f.grup.scale.setScalar(s); f.grup.position.set(y.px - R * .36, y.py + R * .92, y.up.z); f.grup.rotation.set(0, .15, .12); f.anim(is, { uzay: true, vy: 1 }); f.guncelle(dt, 0, 0);
      if (b) { b.grup.scale.setScalar(s * .9); b.grup.position.set(y.px + R * .46, y.py + R * .87, y.up.z); b.grup.rotation.set(0, -.15, -.16); b.anim(is, { uzay: true, vy: 1, ayak: 'L' }); b.guncelle(dt, 0, 0); }
      if (t > 8.4 && !y.bitmis) y.bitti({ yildiz: y.yildiz, skor: Math.round(y.sonR * 10) + y.fTop, bekle: .6 });
    },

    /* ---------- oto oynayıcı ---------- */
    oto(y, dt, kip) {
      y.otoT -= dt; if (y.otoT > 0) return; var co = kip === 'cocuk', cx = MV.en * .5, cy = MV.boy * .62;
      if (y.evreU === 'dus') { var en = y.fyL.find(function (a) { return a.var && a.y > y.py + .5; }); y.otoT = co ? .35 : .08; if (!en) return; var e = KAMERA.ekran(v1.set(en.x + (co ? (y.rnd() - .5) * 4 : 0), y.py, 0)); if (!GIRDI.p.basili) GIRDI.sanal('bas', e.x, e.y); else GIRDI.sanal('surukle', e.x, e.y); return; } if (y.evreU !== 'oyun') { if (GIRDI.p.basili) GIRDI.sanal('birak', cx, cy); return; }
      y.otoT = co ? .35 + y.rnd() * .25 : .12; if (co && y.rnd() < .06) { GIRDI.sanal('birak', cx, cy); y.otoT = .5 + y.rnd() * .7; return; }
      var iyi = null, ip = -1e9; for (var i = 0; i < y.nes.length; i++) { var o = y.nes[i]; if (!o.var || o.kara > y.t) continue; var dx = sar(o.x - y.x), dz = sar(o.z - y.z), u = Math.hypot(dx, dz); if (u > 12 + y.r * 4 || dz > 5 + y.r * 1.6 || Math.abs(dx) > 7 + y.r * 3) continue; var ol = esikGec(y, o); if (!ol && (!co || y.rnd() < .97)) continue; var yon = (dx * y.vx + dz * y.vz) / (u * Math.hypot(y.vx, y.vz) + .1), p = co ? -u * 1.0 + yon * 2 + y.rnd() * 5 + TIP[o.t].b * 1.0 : (TIP[o.t].kat * (o.iri ? 3 : 1) + (o.t === 'yildiz' ? .3 : 0)) / (Math.max(.6, u - y.r) + 1.5 - yon * 1.2); if (p > ip) { ip = p; iyi = o; } }
      if (iyi) { if (iyi !== y.otoH) { y.otoH = iyi; y.otoS = y.t; } else if (y.t - y.otoS > 2.2) iyi.kara = y.t + 6; } var ax = iyi ? sar(iyi.x - y.x) : Math.sin(y.t), az = iyi ? sar(iyi.z - y.z) : -1; if (!co) for (i = 0; i < y.nes.length; i++) { o = y.nes[i]; if (!o.var || esikGec(y, o)) continue; dx = sar(o.x - y.x); dz = sar(o.z - y.z); u = Math.hypot(dx, dz); var ya = TIP[o.t].yr * o.s + y.r + 1.1, ul = Math.hypot(ax, az) || 1, il = (dx * ax + dz * az) / ul; if (u < ya + 2 && il > 0) { var yan = (dx * az - dz * ax) / ul; if (Math.abs(yan) < ya) { var it = (ya - Math.abs(yan)) * (yan > 0 ? 1 : -1) * 1.2; ax -= az / ul * it; az += ax / ul * it; } } }
      if (co && y.rnd() < .25) { var sa = (y.rnd() - .5) * 2.6, c = Math.cos(sa), s = Math.sin(sa), x2 = ax * c - az * s; az = ax * s + az * c; ax = x2; } u = Math.hypot(ax, az) || 1;
      if (!GIRDI.p.basili) GIRDI.sanal('bas', cx, cy); var G = y.gir; var eo = KAMERA.ekran(v1.set(0, y.by + y.r * .8, 0)); GIRDI.sanal('surukle', eo.x + ax / u * 200, eo.y + az / u * 200);
    },
    bitir(y) { bosDal(y); y.tn.temizle(); y.F.visible = false; M.U.uBuk.value = .02; y.k.feza.grup.visible = true; if (y.k.bilbo) { y.grup.add(y.k.bilbo.grup); y.k.bilbo.grup.visible = true; } },
    bosalt(y) { if (y.dokun) window.removeEventListener('pointerdown', y.dokun); if (y.ur) y.ur.sil(); M.geoSil(); },
    bilgi(y) { return { r: +y.r.toFixed(2), toplanan: y.toplanan, carpan: y.carpan, evreU: y.evreU, bos: +y.enBos.toFixed(1), dusTop: y.fTop, bil: y.bil, boyNo: y.boyNo }; }
  });
  function kam() { return SAHNE.kamera; }
  window.URANUS = { TIP: TIP, esikGec: esikGec, sar: function (a) { return M.sar(a); } };
})();
