/* Kamera: yönü dönmez, yumuşak kayar. Sahibi: motor. kur/hedef çağrılana dek kameraya dokunmaz (kendi deneme sayfanda elle sürebilirsin).
   KAMERA.kur({fov, konum:[x,y,z], bak:[x,y,z], yay:2, enAz:{en,boy}, yakin, uzak})  anında. enAz: bak noktasında ekrana sığması gereken u; dar/dik ekranda kamera kendisi geri çekilir
   KAMERA.hedef({konum, bak, fov, sure})  yumuşak. sure yoksa yayla izler (her kare çağrılabilir); sure varsa o kadar sn'de varır. Yalnız konum ya da yalnız bak verilirse öteki birlikte kayar: yön değişmez
   KAMERA.it(px) küçük sarsma (≤4 px, .15 sn) · KAMERA.yayla(hz)
   KAMERA.duzlem(px, py, z) → z düzlemindeki nokta · duzlemY(px, py, y) → yer düzlemindeki nokta (ikisi de PAYLAŞILAN Vector3; kopyala)
   KAMERA.ekran(v3) → {x, y, on} px (paylaşılan) · KAMERA.boyut(z) → {en, boy} o z'de görünen u (paylaşılan; z verilmezse bak noktasında) · KAMERA.px(z) 1 px kaç u */
(function () {
  'use strict';
  var kam = SAHNE.kamera, V = function () { return new THREE.Vector3(); }, acik = false, yay = 2, enAz = null, fov = 30, fovH = 30, fovV = 0;
  var k = V(), b = V(), kv = V(), bv = V(), kh = V(), bh = V(), k0 = V(), b0 = V(), yon = V(), sag = V(), yuk = V(), son = V(), f0 = 30, gs = 0, gt = 0, itG = 0, itT = 0, itA = 0;
  function al(v, h) { if (v.isVector3) h.copy(v); else h.set(v[0], v[1], v[2]); }
  function yayS(x, v, h, w, dt) { ['x', 'y', 'z'].forEach(function (a) { var e = x[a] - h[a], t = (v[a] + w * e) * dt, z = Math.exp(-w * dt); v[a] = (v[a] - w * t) * z; x[a] = h[a] + (e + t) * z; }); }   // kritik sönümlü: taşmaz
  function uygula(dt) {
    yon.subVectors(k, b); var d = yon.length() || 1, B = 2 * d * Math.tan(fov * Math.PI / 360), s = 1; if (enAz) s = Math.max(1, (enAz.en || 0) / (B * kam.aspect), (enAz.boy || 0) / B); son.copy(b).addScaledVector(yon, s);
    kam.position.copy(son); if (kam.fov !== fov) { kam.fov = fov; kam.updateProjectionMatrix(); } kam.lookAt(b);
    if (itT > 0) { itT -= dt || 0; var g = itG * Math.max(0, itT / .15) * d * s * 2 * Math.tan(fov * Math.PI / 360) / (MV.boy || 1); itA += 2.4; kam.updateMatrix(); sag.setFromMatrixColumn(kam.matrix, 0); yuk.setFromMatrixColumn(kam.matrix, 1); kam.position.addScaledVector(sag, Math.cos(itA) * g).addScaledVector(yuk, Math.sin(itA * 1.7) * g); }
    kam.updateMatrixWorld(); kam.matrixWorldInverse.copy(kam.matrixWorld).invert();
  }
  var isn = new THREE.Raycaster(), nk = new THREE.Vector2(), cik = V(), ek = V(), E = { x: 0, y: 0, on: true }, BO = { en: 0, boy: 0 };
  function isin(px, py) { nk.set(px / MV.en * 2 - 1, 1 - py / MV.boy * 2); isn.setFromCamera(nk, kam); return isn.ray; }
  function kes(r, a, z) { var t = (z - r.origin[a]) / (r.direction[a] || 1e-6); if (t < 0 || t > 5e3) t = 5e3; return cik.copy(r.origin).addScaledVector(r.direction, t); }
  window.KAMERA = {
    kamera: kam, get acik() { return acik; }, bak: b,
    kur: function (o) { acik = true; o = o || {}; if (o.fov) fov = fovH = o.fov; if (o.konum) al(o.konum, k); if (o.bak) al(o.bak, b); else if (o.konum) b.set(k.x, k.y, 0); yay = o.yay || 2; enAz = o.enAz || null; kam.near = o.yakin || .3; kam.far = o.uzak || 400; kam.fov = fov; kam.updateProjectionMatrix(); kh.copy(k); bh.copy(b); kv.set(0, 0, 0); bv.set(0, 0, 0); fovV = gs = itT = 0; uygula(0); },
    hedef: function (o) {
      if (o.konum && o.bak) { al(o.konum, kh); al(o.bak, bh); } else if (o.konum) { yon.subVectors(bh, kh); al(o.konum, kh); bh.copy(kh).add(yon); } else if (o.bak) { yon.subVectors(kh, bh); al(o.bak, bh); kh.copy(bh).add(yon); } if (o.fov) fovH = o.fov; if (o.yay) yay = o.yay;
      if (o.sure > 0) { gs = o.sure; gt = 0; k0.copy(k); b0.copy(b); f0 = fov; } else if (o.sure === 0) { k.copy(kh); b.copy(bh); fov = fovH; kv.set(0, 0, 0); bv.set(0, 0, 0); gs = 0; }
    },
    enAz: function (o) { enAz = o; }, yayla: function (h) { yay = h; }, birak: function () { acik = false; },
    it: function (px) { itG = Math.min(4, px || 3); itT = .15; },
    duzlem: function (px, py, z) { return kes(isin(px, py), 'z', z || 0); }, duzlemY: function (px, py, y) { return kes(isin(px, py), 'y', y || 0); },
    ekran: function (v) { ek.copy(v).applyMatrix4(kam.matrixWorldInverse); E.on = ek.z < 0; ek.applyMatrix4(kam.projectionMatrix); E.x = (ek.x + 1) / 2 * MV.en; E.y = (1 - ek.y) / 2 * MV.boy; return E; },
    boyut: function (z) { var d = z === undefined ? kam.position.distanceTo(b) : Math.abs(kam.position.z - z); BO.boy = 2 * d * Math.tan(kam.fov * Math.PI / 360); BO.en = BO.boy * kam.aspect; return BO; },
    px: function (z) { return window.KAMERA.boyut(z).boy / (MV.boy || 1); }
  };
  UZAY.sistem('kamera', { sira: 60, boyut: function () { if (acik) uygula(0); }, guncelle: function (dt) {
    if (!acik || !dt) return;
    if (gs > 0) { gt += dt; var t = Math.min(1, gt / gs); t = t * t * t * (t * (6 * t - 15) + 10); k.lerpVectors(k0, kh, t); b.lerpVectors(b0, bh, t); fov = f0 + (fovH - f0) * t; if (gt >= gs) { gs = 0; kv.set(0, 0, 0); bv.set(0, 0, 0); } }
    else { var w = Math.min(yay, 2.5) * 2 * Math.PI * .5; yayS(k, kv, kh, w, dt); yayS(b, bv, bh, w, dt); fov = MV.yak(fov, fovH, w * .6, dt); }
    uygula(dt);
  } });
})();
