/* Plüton: "Kartopu Şenliği". Fırlat, kardan adama çevir, gelen topu patlat, camı sil, dev kardan adamı dağıt. Sahibi: pluton. Biçimler/boyalar: yer_pluton_2.js
   Parmak: bas (top elde büyür: ne kadar tutarsan o kadar iri) → fırlat. Yön/hız ya da dokunulan yer hedefi verir; nişan yardımı en yakın hedefe çeker. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), kis = MV.kis, yum = MV.yum, kar = MV.kar;
  const v0 = V(), v1 = V(), v2 = V(), v3 = V(), m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), s0 = V(), BIR = V(1, 1, 1);
  const SURE = 58, HEDEF = [[12, 29, 58], [11, 32, 65], [10, 24, 53]];          // oyun süresi (dev kardan adamdan önce), yıldız eşikleri
  /* saklanma yerleri: x (4:3 ekranda), z, boy. 0-2 ön, 3-5 orta, 6-8 arka */
  const YUVA = [[-1.0, -2.9, .92], [2.1, -3.6, 1.0], [5.0, -2.6, 1.0], [-2.85, -6.6, 1.1], [.9, -7.4, 1.05], [4.9, -7.2, 1.15], [-4.7, -11.2, 1.25], [-1.0, -12.4, 1.2], [2.9, -12.2, 1.3]];
  /* dik ekran: Feza sağa kayar, tepeler ona göre dizilir (x kesin birim) */
  const DIK = [[.95, -2.9, .74], [2.35, -4.2, .74], [1.55, -5.6, .78], [.25, -7.4, .82], [3.0, -7.4, .85], [1.7, -8.8, .85], [-3.1, -11.2, 1.0], [-1.2, -12.4, 1.0], [2.9, -12.4, 1.0]];
  const FEZA = [-2.75, 1.5], GOZ = [0, 4.0, 12];
  let hazirH = false;
  function hareketler() {
    if (hazirH || !window.HAREKET) return; hazirH = true; const Y = HAREKET.yum;
    /* top elde, kol geride; v.guc arttıkça iki elle başın üstünde */
    HAREKET.ekle('pluton_kur', { sure: .7, dongu: true, gec: .09, f(h, p, t, v) { const g = v.guc || 0, s = sin(p * 2 * PI), i = Y(.35, .8, g); h.ky = -.035 - .03 * g + .008 * s * (1 + g); h.gyaw = -.55 * (1 - i); h.gpit = -.10 - .16 * i; h.byaw = .05 + .55 * (1 - i) * .6; h.rx = kar(.62, .34, i); h.ry = kar(.42, .92, i); h.rz = kar(-.55, -.12, i); h.row = .5; h.lx = kar(.35, .34, i); h.ly = kar(.05, .92, i); h.lz = kar(.75, -.12, i); h.low = i * .5; h.alx = .22; h.arx = -.22; h.alz = .28; h.arz = -.28; h.rol = .03 * s * g; h.gul = .5; h.kas = .25 + .3 * g; h.cene = .1 + .35 * g; } });
    /* karı iki avucuyla sıkıştırır */
    HAREKET.ekle('pluton_sik', { sure: .34, dongu: true, gec: .08, f(h, p) { const s = .5 + .5 * sin(p * 2 * PI); h.ky = -.03 - .015 * s; h.lx = h.rx = .20 - .07 * s; h.ly = h.ry = .02 + .03 * s; h.lz = h.rz = .85; h.alx = .22; h.arx = -.22; h.alz = .28; h.arz = -.28; h.gul = .7; h.kas = .2; h.rol = .03 * (s - .5); h.cene = .1; } });
    HAREKET.ekle('pluton_at', { sure: .46, temas: .07, gec: .03, f(h, p, t, v) { const a = Y(0, .2, p), b = Y(.3, 1, p), i = v.guc > .5 ? 1 : 0; h.ky = -.05 + .04 * a; h.kz = .05 * a * (1 - b); h.pit = .26 * a * (1 - b); h.gyaw = kar(-.55 * (1 - i), .65 * (1 - i), a) * (1 - b); h.rx = .32; h.ry = kar(kar(.7, .15, a), -.6, b); h.rz = kar(kar(-.4, .95, a), .25, b); h.lx = .4; h.ly = i ? h.ry : kar(.05, -.6, a); h.lz = i ? h.rz : kar(.7, -.2, a); h.alx = .2; h.arx = -.2; h.alz = .3; h.arz = -.3; h.gul = .8; h.cene = .5 * (1 - b); } });
    HAREKET.ekle('pluton_top', { sure: .5, dongu: true, gec: .16, f(h, p, t) { const s = sin(p * 2 * PI); h.ky = -.02 + .02 * abs(s); h.lx = h.rx = .3; h.ly = h.ry = .95; h.lz = h.rz = .1; h.low = h.row = .8; h.rol = .07 * s; h.gpit = -.1; h.gul = .9; h.cene = .3; h.alx = .2; h.arx = -.2; } });
    HAREKET.ekle('pluton_dil', { sure: .9, dongu: true, gec: .12, f(h, p) { const s = sin(p * 4 * PI); h.ky = .02 + .03 * abs(s); h.lx = h.rx = .55; h.ly = h.ry = .55 + .18 * s; h.lz = h.rz = .2; h.brol = .18 * sin(p * 2 * PI); h.rol = .08 * s; h.gul = 1; h.cene = .55; h.kas = .4; h.kuyruk = 1; h.kulak = 1; h.kanat = 1; } });
  }
  const ses = (y, a, o) => y.cal(a, o), ef = (a, v, o) => { if (window.EFEKT && EFEKT[a]) try { return EFEKT[a](v, o); } catch (e) { UZAY.hata('pluton efekt', e); } };

  /* ---------- kar parçaları (iri, boyalı) ve pofuduk toz: havuzlu ---------- */
  function parcaKur(y) {
    const P = PLUTON, n = 150, a = new THREE.InstancedMesh(P.kure(10, 7, v => 1 + .16 * sin(v.x * 5 + 1) * sin(v.y * 4 + v.z * 3)), P.karBoya(), n); a.frustumCulled = false; MV.konturEkle(a, 3.2); y.grup.add(a);
    const L = []; for (let i = 0; i < n; i++) L.push({ p: V(), v: V(), r: 0, t: 9, s: 1, d: 0 }); m4.makeScale(0, 0, 0); for (let i = 0; i < n; i++) a.setMatrixAt(i, m4);
    const T = 170, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T * 3), 3)); g.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(T * 4), 4)); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(T), 1));
    const tm = new THREE.Points(g, P.tozBoya()); tm.frustumCulled = false; tm.renderOrder = 20; y.grup.add(tm); const TL = []; for (let i = 0; i < T; i++) TL.push({ p: V(), v: V(), t: 9, s: 1, b: 1, c: [1, 1, 1], a: 1, yil: 0 });
    y.pr = { a, L, i: 0, tm, TL, ti: 0 };
  }
  function parcaAt(y, p, n, r, hiz, yuk) { const K = y.pr; for (let i = 0; i < n; i++) { const o = K.L[K.i = (K.i + 1) % K.L.length], a = y.rnd() * 6.283, u = .35 + y.rnd() * .65; o.p.copy(p); o.v.set(cos(a) * hiz * u, (yuk === undefined ? 3.2 : yuk) * (.5 + y.rnd() * .8), sin(a) * hiz * u * .7 + .6); o.r = r * (.5 + y.rnd() * .8); o.t = 0; o.s = .7 + y.rnd() * .6; o.d = y.rnd() * 6; } }
  const BEYAZ = [.93, .96, 1], ALTIN = [1, .72, .10], PEMBE = [1, .45, .66];
  function toz(y, p, n, b, hiz, renk, yil) { const K = y.pr; for (let i = 0; i < n; i++) { const o = K.TL[K.ti = (K.ti + 1) % K.TL.length], a = y.rnd() * 6.283, u = .2 + y.rnd() * .8; o.p.copy(p); o.v.set(cos(a) * hiz * u, sin(a) * hiz * u * .8 + hiz * .3, hiz * .2); o.t = 0; o.s = (yil ? .7 : .55) + y.rnd() * .45; o.b = b * (.6 + y.rnd() * .7); o.c = renk || BEYAZ; o.yil = yil ? 1 : 0; o.a = yil ? 1 : .8; } }
  function parcaIlerle(y, dt) {
    const K = y.pr; for (let i = 0; i < K.L.length; i++) { const o = K.L[i]; if (o.t > 8) continue; o.t += dt; const k = o.t / o.s; if (k >= 1) { o.t = 9; m4.makeScale(0, 0, 0); K.a.setMatrixAt(i, m4); continue; }
      o.v.y -= 9 * dt; o.p.addScaledVector(o.v, dt); const ye = PLUTON.h(o.p.x, o.p.z) + o.r * .5; if (o.p.y < ye) { o.p.y = ye; o.v.y *= -.35; o.v.x *= .6; o.v.z *= .6; } const s = o.r * (1 - k * k * k); e0.set(o.d + o.t * 5, o.d * 2 + o.t * 3, 0); m4.compose(o.p, q0.setFromEuler(e0), s0.set(s, s, s)); K.a.setMatrixAt(i, m4); }
    K.a.instanceMatrix.needsUpdate = true; const g = K.tm.geometry.attributes; for (let i = 0; i < K.TL.length; i++) { const o = K.TL[i]; if (o.t > 8) { continue; } o.t += dt; const k = o.t / o.s; if (k >= 1) { o.t = 9; g.aR.setW(i, 0); continue; } o.p.addScaledVector(o.v, dt); o.v.multiplyScalar(1 - 3 * dt); g.position.setXYZ(i, o.p.x, o.p.y, o.p.z); const a = o.a * (1 - k * k); g.aR.setXYZW(i, o.c[0], o.c[1], o.c[2], o.yil ? 2 + a : a); g.aB.setX(i, o.b * (o.yil ? 1 - k * .5 : .6 + k * .9)); }
    g.position.needsUpdate = g.aR.needsUpdate = g.aB.needsUpdate = true; K.tm.material.uniforms.uB.value = MV.boy * (SAHNE.cizici ? SAHNE.cizici.getPixelRatio() : 1);
  }

  /* ---------- kartopları (bizimkiler ve gelenler) ---------- */
  function toplarKur(y) { const n = 14, a = new THREE.InstancedMesh(PLUTON.kure(16, 11, v => 1 + .06 * sin(v.x * 6 + 1) * sin(v.y * 5 + v.z * 4)), PLUTON.karBoya(), n); a.frustumCulled = false; MV.konturEkle(a, 4); y.grup.add(a); y.topAg = a; const b = new THREE.InstancedMesh(PLUTON.kure(56, 36, v => 1 + .035 * sin(v.x * 7 + 1) * sin(v.y * 6 + v.z * 5) + .018 * sin(v.x * 15 + v.y * 9) * sin(v.z * 13)), PLUTON.karBoya(), 4); b.frustumCulled = false; MV.konturEkle(b, 1.5); y.grup.add(b); y.gelAg = b; y.top = []; for (let i = 0; i < n - 1; i++) y.top.push({ acik: false, p: V(), a: V(), b: V(), h: null, t: 0, T: 1, r: .2, g: 0, tepe: 1, gelen: false, sek: 0, d: 0, iz: 0, by: null }); }
  function topAl(y) { for (const o of y.top) if (!o.acik) return o; return null; }
  function firlat(y, bas, son, r, hedef, o) { const t = topAl(y); if (!t) return null; t.alt = false; const d = bas.distanceTo(son); t.acik = true; t.p.copy(bas); t.a.copy(bas); t.b.copy(son); t.h = hedef || null; t.t = 0; t.T = .28 + d * .021; t.r = r; t.g = 0; t.tepe = .35 + d * .10; t.gelen = false; t.sek = 0; t.iz = 0; t.yavas = false; t.d = y.rnd() * 6; Object.assign(t, o); return t; }

  /* ---------- karşı takım ---------- */
  function kisi(y, tur, atki, renk) {
    const o = { tur, i: y.kisi.length, grup: new THREE.Group(), durum: 'yok', t: 0, yuva: -1, ust: 0, hx: 0, x: 0, z: 0, can: 1, sure: 2, atiyor: 0, kalkan: false, kos: 0, hav: V(), kule: null, sal: 0, ez: 1, ezv: 0 };
    if (tur === 'bilbo' || tur === 'piril') { o.k = y.k[tur]; o.boy = (o.k && o.k.boy) || 1.3; if (o.k) { y.grup.remove(o.k.grup); o.grup.add(o.k.grup); } o.s = 1.62 / o.boy; }
    else { o.u = UZAYLI.olustur(tur, Object.assign({ boy: tur === 'zuzu' ? 1.55 : 1.35 }, renk ? { renk } : {})); o.boy = o.u.boy; o.grup.add(o.u.grup); o.s = 1; }
    const kb = new THREE.Mesh(PLUTON.kabuk(tur, atki), y.kabukMat); MV.konturEkle(kb, 4); kb.visible = false; kb.scale.setScalar(.86); o.kabuk = kb; o.grup.add(kb); o.grup.visible = false; y.grup.add(o.grup); y.kisi.push(o); return o;
  }
  const can = (o, ad, v) => { if (o.k) o.k.anim(ad === 'dil' ? 'pluton_dil' : ad === 'top' ? 'pluton_top' : ad === 'at' ? 'pluton_at' : ad, v); else o.u.anim(ad === 'dil' ? 'gul' : ad === 'top' ? 'alkis' : ad === 'at' ? 'sevin' : ad === 'saskin' ? 'saskin' : ad === 'el_salla' ? 'selam' : ad === 'kos' ? 'sevin' : ad === 'sersem' ? 'saskin' : 'gul'); };
  const govde = (o, g) => { const m = o.k ? o.k.grup : o.u.grup; m.visible = g; o.kabuk.visible = !g; };
  const yuvaX = (y, i) => y.YV[i][0], acikMi = o => o.durum === 'cik' || o.durum === 'dur' || o.durum === 'at' || o.durum === 'kos' || o.durum === 'kule';
  const vurulur = o => (o.durum === 'dur' || o.durum === 'at' || o.durum === 'kos' || o.durum === 'kule' || (o.durum === 'cik' && o.t > .1) || (o.durum === 'in' && o.t < .16));
  function bosYuva(y, L) { const A = L.filter(i => !y.kisi.some(o => o.durum !== 'yok' && o.yuva === i) && y.yuvaT[i] < y.t); return A.length ? A[(y.rnd() * A.length) | 0] : -1; }
  function bosKisi(y, tur) { const A = y.kisi.filter(o => o.durum === 'yok' && !o.dost && y.t > o.din && (!tur || tur(o))); return A.length ? A[(y.rnd() * A.length) | 0] : null; }
  function cik(y, o, yuva, sure, ops) { ops = ops || {}; o.deger = y.YV[yuva][1] < -10 ? 2 : 1; o.gez = ops.gez || 0; const Y = y.YV[yuva]; o.durum = 'cik'; o.t = 0; o.yuva = yuva; o.sure = sure; o.x = yuvaX(y, yuva) + (y.rnd() - .5) * .5; o.z = Y[1] - .75; o.atiyor = ops.at ? 1 : 0; o.kalkan = !!ops.kalkan; o.kule = null; o.ust = 0; o.hx = 0; o.grup.scale.setScalar(o.s * (Y[1] < -10 ? 1.42 : Y[1] < -5 ? 1.24 : 1.1)); govde(o, true); o.grup.visible = true; o.grup.rotation.set(0, -o.x * .06, 0); can(o, 'el_salla'); o.mod = y.rnd() < .5 ? 'dil' : 'el_salla'; if (o.u) o.u.hop && o.u.hop(.6); v0.set(o.x, PLUTON.h(o.x, o.z) + .8, o.z + .6); toz(y, v0, 5, .5, 1.6); parcaAt(y, v0, 3, .09, 1.3, 2.4); ses(y, o.u ? 'pitir' : 'hop', { guc: .55, ara: .15 }); }
    function yukseklik(o) { return 1.55 * o.grup.scale.x / o.s; }
  function orta(o, v) { return v.set(o.grup.position.x, o.grup.position.y + yukseklik(o) * .60, o.grup.position.z + .25); }

  const puan = (y, n, p) => { y.puan += n; y.say(n, p); };
  /* hata: seri bozulur, iki yıldız buza saçılır (dokununca geri alınır) */
  function sac(y, n, p) { y.seri = 0; n = min(n, y.puan); if (!n) return; y.puan -= n; y.say(-n); const f = y.k.feza.grup.position; for (let i = 0; i < n; i++) { const c = y.sacik.find(c => c.t <= 0); if (!c) break; c.t = 3.4; c.d.grup.visible = true; if (p) { c.d.grup.position.copy(p); c.v.set((f.x + 1.2 + i * 1.1 - p.x) * .75, 4.6, (.2 - p.z) * .55); } else { c.d.grup.position.set(f.x + .5, 1.3, f.z + .2); c.v.set(1.5 + i * 1.3 + y.rnd() * .5, 4.2, -.5 - y.rnd()); } } ses(y, 'kacti', { guc: .5 }); }
  function sacikIlerle(y, dt) { for (const c of y.sacik) { if (c.t <= 0) continue; c.t -= dt; const g = c.d.grup, p = g.position; c.v.y -= 11 * dt; p.addScaledVector(c.v, dt); const ye = PLUTON.h(p.x, p.z) + .38; if (p.y < ye) { p.y = ye; c.v.y = abs(c.v.y) * .55; c.v.x *= .6; c.v.z *= .6; } g.scale.setScalar(c.b * min(1, c.t * 3)); if (c.d.guncelle) c.d.guncelle(dt, y.t); if (c.t <= 0) g.visible = false; } }
  function dostVur(y, o) { orta(o, v1); y.dostN++; o.durum = 'silkin'; o.t = 0; o.ezv -= 5; can(o, 'saskin'); parcaAt(y, v1, 7, .1, 2, 3); toz(y, v1, 8, .5, 2.6, PEMBE, 1); ses(y, 'kartopu', { guc: .8 }); ses(y, 'pitir', { guc: .8, hiz: .8 }); y.fA = 1; y.k.feza.anim('saskin'); ef('kivilcim', v1, { renk: '#ff7fb0', boy: 1.3 }); if (y.ders) return; y.tokezle(); sac(y, 2, v1); hataYap(y, 'dost'); }

  function vur(y, o, guc, top) {
    if (o.dost) { dostVur(y, o); return false; }
    if (o.kalkan) { o.kalkan = false; o.grup.getWorldPosition(v1); v1.y += .8; v1.z += .6; parcaAt(y, v1, 12, .13, 2.6, 3.4); ef('kivilcim', v1, { renk: '#9fdcff', boy: 1.1 }); ses(y, 'buz', { guc: 1 }); can(o, 'saskin'); o.durum = 'dur'; o.t = 0; o.sure = max(o.sure, 1.5); o.atiyor = 0; o.ezv = 5; y.basari(); ZAMAN.don(.04); return false; }
    const iri = guc > .5, elde = o.durum === 'at' && o.tutan; orta(o, v1); o.durum = 'vuruldu'; o.t = 0; o.ez = .55; o.ezv = 0; o.sal = 0; o.sure = 1.15; o.atiyor = 0; o.don = (y.rnd() - .5) * .5; govde(o, false); o.kabuk.rotation.set(0, 0, 0);
    if (elde) { o.tutan = false; parcaAt(y, v1, 12, .2, 2.4, 4); v1.y += .5; }                                                // başının üstündeki top kendi kafasına düştü
    parcaAt(y, v1, iri ? 13 : 8, iri ? .17 : .125, 2.7, 3.4); toz(y, v1, iri ? 9 : 6, iri ? 1.1 : .75, 3); toz(y, v1, 5, .34, 4.2, ALTIN, 1); ZAMAN.don(iri ? .07 : .045); if (window.KAMERA && KAMERA.it) KAMERA.it(iri ? 4 : 2);
    y.seri = y.t - y.seriT < 2.6 ? y.seri + 1 : 1; y.seriT = y.t; y.isabet++; if (o.kos) y.hs.kos = 0; puan(y, o.deger || 1, v1); y.basari(); ses(y, 'kartopu', { guc: 1 }); ses(y, 'gulme', { guc: .8, hiz: o.u ? 1.35 : 1, ara: .5 }); 
    y.fGul = .9; if (y.seri % 5 === 0) { y.hediye = true; ses(y, 'sihir', { guc: .8 }); y.fSevin = 1.1; ses(y, 'feza_sevin', { guc: .8 }); v0.copy(y.k.feza.grup.position); v0.y += 1.5; toz(y, v0, 12, .4, 4, ALTIN, 1); }
    return true;
  }
  function patlat(y, t) { t.acik = false; { const u = kis((GOZ[2] - t.p.z) / 9, .35, 1); parcaAt(y, t.p, 14, t.r * .32 * u, 3.4 * u, 2.6 * u); toz(y, t.p, 8, t.r * 1.5 * u, 2.4 * u); toz(y, t.p, 9, t.r * .8 * u, 4 * u, ALTIN, 1); } ses(y, 'patla', { guc: .7, hiz: 1.3 }); ses(y, 'kartopu', { guc: .8 }); y.isabet++; y.patlatilan++; y.hs.at = 0; y.seri++; puan(y, 2, t.p); y.basari(); y.fGul = .6; ZAMAN.don(.04); }

  /* ---------- camdaki kar: iki boyutlu tuval; parmakla silinir ---------- */
  function camKur(y) { const c = document.createElement('canvas'); c.width = 640; c.height = 480; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;transform-origin:50% 50%'; (document.getElementById('sahne') || document.body).appendChild(c); y.cam = { c, x: c.getContext('2d'), acik: false, t: 0, sil: 0, son: null, G: new Uint8Array(20 * 15), top: 1, n: 0, dus: 0 }; }
  function camKarla(y, px, py) {
    const yari = y.dev.acik ? .55 : 1;
    const K = y.cam, x = K.x, W = 640, H = 480, en = MV.en / MV.boy, oy = 1, ox = (W / H) / en; K.acik = true; K.t = 0; K.sil = 0; K.dus = 0; K.son = null; K.dok = 0; K.elT = 0; K.c.style.display = 'block'; K.c.style.opacity = 1; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
    const dk = (en < 1 ? .56 : en > 1.6 ? .68 : 1) * yari, cx = kis(px / MV.en, .5, .66) * W, cy = (en < 1 ? .31 : kis(py / MV.boy, .42, .6)) * H, L = []; for (let i = 0; i < 22; i++) { const a = y.rnd() * 6.283, d = Math.sqrt(y.rnd()) * 138, r = 58 - d * .10 + y.rnd() * 26; L.push([cx + cos(a) * d * dk * ox * 1.15, cy + sin(a) * d * dk * .82, r * dk]); } for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 + y.rnd() * .3, d = 178 + y.rnd() * 60, r = 11 + y.rnd() * 19; L.push([cx + cos(a) * d * dk * ox * 1.15, cy + sin(a) * d * dk * .82, r * dk]); }
    if (en < 1) for (const o of L) { o[1] = min(o[1], H * .52 - o[2]); o[0] = kis(o[0], o[2] * ox, W - o[2] * ox); } else { let kay = 0;   // dik ekranda leke Feza'nın başının üstünde kalır
      for (let i = 0; i < 22; i++) kay = max(kay, W * .23 + (L[i][2] + 5) * ox - L[i][0]); for (const o of L) o[0] = max(o[0] + kay, W * .23 + (o[2] + 5) * ox); }        // Feza'nın yüzü hep açık
    const daire = (r, dx, dy, f) => { x.fillStyle = f; x.beginPath(); for (const o of L) { const q = max(1, o[2] + r); x.moveTo(o[0] + dx + q * ox, o[1] + dy); x.ellipse(o[0] + dx, o[1] + dy, q * ox, q * oy, 0, 0, 7); } x.fill(); };
    daire(4, 0, 0, '#5b4aa8'); daire(0, 0, 0, '#aebcf0'); daire(-5, -4, -6, '#d6e0ff'); daire(-13, -7, -10, '#f6f9ff');
    x.globalAlpha = .5; for (let i = 0; i < 60; i++) { const o = L[(y.rnd() * 22) | 0], r = 4 + y.rnd() * 13; x.fillStyle = y.rnd() < .5 ? '#ffffff' : '#ccd8ff'; x.beginPath(); x.ellipse(o[0] + (y.rnd() - .5) * o[2], o[1] + (y.rnd() - .5) * o[2], r * ox, r * .7, y.rnd(), 0, 7); x.fill(); } x.globalAlpha = 1;
    const D = x.getImageData(0, 0, W, H).data; K.top = 0; for (let j = 0; j < 15; j++) for (let i = 0; i < 20; i++) { const a = D[((j * 32 + 16) * W + i * 32 + 16) * 4 + 3]; K.G[j * 20 + i] = a > 128 ? 1 : 0; K.top += a > 128 ? 1 : 0; }
    y.sivanan++; ses(y, 'kar', { guc: 1 }); ses(y, 'kartopu', { guc: 1, hiz: .7 }); if (!y.silDendi) { y.silDendi = true; y.soyle('pluton_sil', { oncelik: 2 }); } camEl(y);
  }
  function camSil(y, px, py) {
    const K = y.cam; if (!K.acik || K.dus) return; const W = 640, H = 480, X = px / MV.en * W, Y = py / MV.boy * H, r = 56, ox = (W / H) / (MV.en / MV.boy), x = K.x, a = K.son || [X, Y]; x.globalCompositeOperation = 'destination-out'; x.save(); x.scale(ox, 1); x.lineCap = 'round'; x.lineWidth = r * 2; x.beginPath(); x.moveTo(a[0] / ox, a[1]); x.lineTo(X / ox + .01, Y); x.stroke(); x.restore(); x.globalCompositeOperation = 'source-over';
    const n = Math.ceil(Math.hypot(X - a[0], Y - a[1]) / 16) + 1; for (let s = 0; s <= n; s++) { const qx = kar(a[0], X, s / n), qy = kar(a[1], Y, s / n); for (let j = 0; j < 15; j++) for (let i = 0; i < 20; i++) if (K.G[j * 20 + i]) { const dx = (i * 32 + 16 - qx) / ox, dy = j * 32 + 16 - qy; if (dx * dx + dy * dy < r * r) { K.G[j * 20 + i] = 0; K.sil++; } } }
    if (Math.hypot(X - a[0], Y - a[1]) > 4) ses(y, 'sil', { guc: .7, ara: .16 }); K.son = [X, Y]; if (K.sil > K.top * .6) camDus(y);
  }
  /* her dokunuş kalan karın üçte birini koparır; üçüncüsü bitirir */
  function camVur(y, px, py) {
    const K = y.cam; if (!K.acik || K.dus) return; const W = 640, H = 480, X = px / MV.en * W, Y = py / MV.boy * H, ox = (W / H) / (MV.en / MV.boy), D = []; K.dok++;
    for (let i = 0; i < 300; i++) if (K.G[i]) D.push([Math.hypot(((i % 20) * 32 + 16 - X) / ox, ((i / 20) | 0) * 32 + 16 - Y), i]); D.sort((a, b) => a[0] - b[0]); const n = min(D.length, Math.ceil(K.top / 3)); if (!n) return camDus(y);
    const r = D[n - 1][0] + 18, x = K.x; for (let i = 0; i < n; i++) { K.G[D[i][1]] = 0; K.sil++; } x.globalCompositeOperation = 'destination-out'; x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, q = r * (1 + .07 * sin(a * 7 + X)); x.lineTo(X + cos(a) * q * ox, Y + sin(a) * q); } x.fill(); x.globalCompositeOperation = 'source-over';
    K.ez = .16; ses(y, 'kartopu', { guc: .8, hiz: 1.2 }); if (K.dok >= 3 || K.sil > K.top * .7) camDus(y);
  }
  function camSilindi(y) { const K = y.cam; if (K.acik) y.elBitir(); K.acik = false; K.dus = 0; K.c.style.display = 'none'; y.siliyor = false; }
  const camEl = y => y.el((MV.en < MV.boy ? [.2, .26, .34, .42] : [.42, .46, .56, .6]).map((h, i) => [MV.en * (i % 2 ? .71 : .43), MV.boy * h]), { tur: 'surukle', sure: 1.3 });
  function camDus(y) { const K = y.cam; if (K.dus) return; K.dus = .001; ses(y, 'fuu', { guc: .7 }); y.elBitir(); }
  function camIlerle(y, dt) { const K = y.cam; if (!K.acik) return; K.t += dt; let s = 1, ty = 0; if (!K.dus) { K.elT = GIRDI.p.basili ? 0 : K.elT + dt; if (K.elT > 1.5) { K.elT = 0; camEl(y); } } if (K.ez > 0) { K.ez -= dt; s = 1 + .05 * sin(max(0, K.ez) / .16 * PI); } if (K.t < .16) s = .25 + .75 * yum(0, .16, K.t) + .10 * sin(K.t / .16 * PI); if (K.dus) { K.dus += dt; const k = K.dus / .55; ty = k * k * 115; K.c.style.opacity = 1 - yum(.4, 1, k); if (k >= 1) { K.acik = false; K.c.style.display = 'none'; return; } } else { ty = min(6, K.t * .7); if (K.t > 4.5) camDus(y); } K.c.style.transform = 'translateY(' + ty.toFixed(2) + '%) scale(' + s.toFixed(3) + ')'; }

  /* ---------- dev kardan adam ---------- */
  function devKur(y) {
    const G = PLUTON.dev(), D = y.dev = { grup: new THREE.Group(), L: [], can: 8, acik: false, t: 0, y: 0, ez: 1, ezv: 0, at: 3 }, m = y.kabukMat; const ekle = (ad, g, mat, x, yy, z, kal) => { const a = new THREE.Mesh(g, mat); MV.konturEkle(a, kal || 5); a.position.set(x, yy, z); D[ad] = a; a.userData.p0 = V(x, yy, z); D.L.push(a); D.grup.add(a); return a; };
    ekle('alt', G.alt, m, 0, 0, 0); ekle('orta', G.orta, m, 0, 3.55, 0); ekle('atki', G.atki, m, 0, 4.42, .05); ekle('kolL', G.kol, y.buzMat, -1.3, 3.8, .1); ekle('kolR', G.kol, y.buzMat, 1.3, 3.8, .1); y.devYuz = PLUTON.devYuz(); ekle('kafa', G.kafa, y.devYuz, 0, 5.25, .05);
    ekle('sapka', G.sapka, m, 0, 6.02, 0); ekle('burun', G.burun, m, 0, 5.22, 1.0); D.kolL.rotation.z = 1.0; D.kolR.rotation.z = -1.0; D.L.forEach(a => { a.userData.r0 = a.rotation.z; }); D.grup.visible = false; y.grup.add(D.grup);
  }
  function devSifirla(y) { const D = y.dev; D.acik = false; D.grup.visible = false; D.can = 8; D.t = 0; D.ez = 1; D.ezv = 0; D.at = 4.4; D.atti = false; D.faz = 0; D.vx = 0; D.olu = 0; D.korku = 0; D.L.forEach(a => { a.position.copy(a.userData.p0); a.rotation.set(0, 0, a.userData.r0); a.userData.uc = null; a.visible = true; }); }
  function devBasla(y) {
    const D = y.dev; devSifirla(y); D.acik = true; D.grup.visible = true; D.grup.position.set(0, PLUTON.h(0, -9.4), -9.4); y.buyukAn(); if (window.ANLATICI && ANLATICI.dersBitti) ANLATICI.dersBitti(); y.soyle('pluton_dev', { oncelik: 3, hemen: true, kesin: true }); ses(y, 'yukselen', { guc: 1 }); for (const o of y.kisi) if (acikMi(o)) { o.durum = 'in'; o.t = 0; o.tutan = false; } y.el([[MV.en * .34, MV.boy * .72], [MV.en * .5, MV.boy * .42]], { tur: 'firlat', sure: .8 });
  }
  function devUc(y, a, vx, vy, vz) { a.userData.uc = { v: V(vx, vy, vz), r: V(y.rnd() * 6 - 3, y.rnd() * 4 - 2, (y.rnd() - .5) * 10), t: 0 }; }
  function devVur(y, guc, p, bedava) {
    const D = y.dev; if (!D.acik || D.olu || D.t < 1.0) return; D.can -= guc > .5 && D.can > 1 ? 2 : 1; D.ezv -= 4.5; D.korku = .7; parcaAt(y, p, 14, .22, 3.4, 4); toz(y, p, 9, 1.4, 3.4); toz(y, p, 7, .5, 5, ALTIN, 1); ses(y, 'kartopu', { guc: 1, hiz: .8 }); ses(y, 'boing', { guc: .5, hiz: .7 + (8 - D.can) * .07 }); if (!bedava) { y.isabet++; y.seri++; puan(y, 1, p); } y.fGul = .7; ZAMAN.don(.06); if (KAMERA.it) KAMERA.it(4);
    const kop = (k, a, x, yy, z) => { if (D.can <= k && !a.userData.uc) { devUc(y, a, x, yy, z); a.getWorldPosition(v2); parcaAt(y, v2, 6, .16, 2, 3); } };
    kop(7, D.kolL, -4.5, 6, 2); kop(6, D.kolR, 4.5, 6, 2); kop(5, D.sapka, 1.5, 9, 1); kop(4, D.burun, -1, 5, 6); kop(3, D.atki, 2, 4, 5); if (D.can <= 2 && !D.kafa.userData.uc) { D.kaf = 1; }
    if (D.can <= 0) devDagil(y);
  }
  function devDagil(y) {
    const D = y.dev; D.olu = .001; camSilindi(y); ZAMAN.yavas(.4, .7); v0.copy(D.grup.position); for (let i = 0; i < 7; i++) { v1.copy(v0); v1.x += (y.rnd() - .5) * 2.6; v1.y += .8 + i * .75; v1.z += .8; parcaAt(y, v1, 13, .42, 5.2, 6.5); toz(y, v1, 7, 2.6, 5); } v0.y += 3; toz(y, v0, 26, .8, 11, ALTIN, 1); toz(y, v0, 16, .7, 9, PEMBE, 1); ses(y, 'patla', { guc: 1, hiz: .7 }); ses(y, 'kutla', { guc: 1 }); D.L.forEach(a => { a.visible = false; });
    ef('buyuk', 'kalp', v0); y.sonT = 0; y.hepsiGeldi = false; y.kalpT = 0;
    /* içinden herkes fırlar, Feza'nın yanına konar */
    y.tut = false; y.guc = 0; y.bek = null; for (const t of y.top) t.acik = false; KAMERA.hedef({ konum: [0, 3.45, 10.9], sure: 2.2 }); const Y = [[-1.2, 1.0], [1.3, .9], [-2.55, .8], [-2.0, -.8], [2.1, -.8], [2.7, .7], [0, 1.95]]; y.kisi.forEach((o, i) => { const s = Y[i % Y.length]; o.durum = 'ucus'; o.gez = 0; o.t = -i * .09; o.tutan = false; o.kalkan = false; o.kule = null; o.hav.set(0, D.grup.position.y + 2.6, -9.2); o.hedefX = s[0] * kis(y.sx, .66, 1.05); o.hedefZ = s[1]; govde(o, true); o.grup.scale.setScalar(o.s * .98); o.grup.visible = true; can(o, 'dil'); });
  }

  /* ---------- işaret dili: altın halka = buraya, turuncu nabız = dikkat, pembe = dost ---------- */
  const I_ALTIN = [1, .78, .12], I_TURUNCU = [1, .36, .12], I_PEMBE = [1, .42, .68];
  function imKur(y) {
    const g = new THREE.PlaneGeometry(3, 3); y.im = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uO: { value: 1 }, uR: { value: V(1, 1, 1) }, uK: { value: .16 }, uP: { value: 0 }, uA: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU=(uv*2.-1.)*1.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vU; uniform float uO,uK,uP,uA; uniform vec3 uR; void main(){ float d=length(vU), e=fwidth(d)*1.2, b=abs(d-1.), a=atan(vU.x,vU.y)/6.28318+.5; a=fract(a+.5);
        float ic=1.-smoothstep(uK-e,uK+e,b), dis=1.-smoothstep(uK+.055-e,uK+.055+e,b), dolu=uO>=.999?1.:1.-smoothstep(uO-.004,uO+.004,a); vec3 r=mix(vec3(.30,.22,.52),uR,dolu); r+=dolu*(uP*.35+.22*(1.-smoothstep(0.,uK*.6,abs(d-1.03))))*vec3(1.,.95,.8);
        float hl=(1.-smoothstep(uK,.5,b))*.55*uP; vec3 c=mix(vec3(.16,.09,.34),r,ic); float al=max(dis,hl); c=mix(uR,c,dis); if(al*uA<.01) discard; gl_FragColor=vec4(c,al*uA); }` })); m.renderOrder = 30; m.frustumCulled = false; m.visible = false; y.grup.add(m); y.im.push(m); } y.imN = 0;
  }
  function im(y, p, r, renk, o) { if (y.imN >= y.im.length) return; o = o || {}; const m = y.im[y.imN++], u = m.material.uniforms; m.visible = true; m.position.copy(p); m.scale.setScalar(r); m.quaternion.copy(SAHNE.kamera.quaternion); u.uR.value.set(renk[0], renk[1], renk[2]); u.uO.value = o.oran === undefined ? 1 : o.oran; u.uK.value = o.kal || .13; u.uP.value = o.par === undefined ? .5 + .5 * sin(y.t * 9) : o.par; u.uA.value = o.op === undefined ? 1 : o.op; }
  const elTop = (y, v) => { v.set(y.fx + .6, 1.25, FEZA[1]); const e = KAMERA.ekran(v); return [e.x, e.y]; }, onu = o => o.kos ? (o.kos > 0 ? 1 : -1) * 1.25 : 0;
  function elFirlat(y, v) { const e = KAMERA.ekran(v), x = e.x, yy = e.y, b = elTop(y, v3); y.el([[b[0] + 20, b[1]], [kar(b[0], x, .86), kar(b[1], yy, .86)]], { tur: 'firlat', sure: 1 }); }
  function elDokun(y, v) { const e = KAMERA.ekran(v); y.el([[e.x, e.y]], { tur: 'dokun' }); }
  const de = (a, o) => { if (window.ANLATICI && ANLATICI.dikkat) try { return ANLATICI.dikkat(a, o); } catch (e) { UZAY.hata('pluton söz', e); } }, SOZ = { dolum: 'pluton_dolum', at: 'pluton_top', kos: 'pluton_kos', dost: 'pluton_dost', tunel: 'pluton_tunel', kalkan: 'pluton_kalkan' };

  /* ---------- dersler: yenilik tek başına, yavaş ve bedelsiz gelir; çocuk yapana dek (en çok 6 sn) bekler. Oyun saati (y.t - y.kay) durur ---------- */
  function dersPlan(y) {
    let K = null; try { K = KAYIT.yer('pluton'); } catch (e) { } const n = K ? K.oyun | 0 : 0, yeni = !(K && K.yildiz && K.yildiz[y.kademe]), P = {}; y.ilkler = {}; if (UZAY.bayrak.ders === '0' || y.buyukBasla) return P;
    if (n === 0) Object.assign(P, { dolum: 0, at: 12, kos: 21, dost: 30 }); else if (n === 1) { P.tunel = 20; y.ilkler = { at: 1, kos: 1, dost: 1 }; } if (y.kademe === 2 && (yeni || n < 2)) P.kalkan = n === 0 ? 39 : n === 1 ? 9 : 10; y.tunelYok = n === 0; return P;
  }
  function dersTakvim(y) { const P = y.plan, D = Object.keys(P).filter(a => a !== 'dolum'); if (!D.length) return; y.OL = y.OL.filter(o => !D.some(a => abs(o[0] - P[a]) < 4 || o[1] === a && o[0] < P[a])).concat(D.map(a => [P[a], a, 1])).sort((a, b) => a[0] - b[0]); }
  function dersAc(y, ad, o) { y.elBitir(); y.ders = { ad, o, t: 0, n: y.isabet, el: .35, b: null }; delete y.plan[ad]; delete y.ilkler[ad]; de(SOZ[ad]); if (ad === 'dolum') { y.dolum = 0; y.guc = 0; } }
  function dersKapa(y, ok) { const D = y.ders; if (!D) return; y.ders = null; y.dersT = (y.dersT || 0) + D.t; y.elBitir(); if (window.ANLATICI && ANLATICI.dersBitti) ANLATICI.dersBitti(); for (const o of [D.o, D.b]) if (o && o.durum === 'dur') o.sure = o.t + 1; if (ok) { ses(y, 'sihir', { guc: .8 }); y.fSevin = 1; v3.copy(y.k.feza.grup.position); v3.y += 1.4; toz(y, v3, 16, .45, 4.5, ALTIN, 1); } }
  function dersIlerle(y, dt) {
    const D = y.ders; if (!D) return; D.t += dt; y.kay += dt; D.el -= dt; const o = D.o, SN = kis(14 - (y.dersT || 0), 3, 6), bas = GIRDI.p.basili, vuru = y.isabet > D.n;
    if (D.ad === 'dolum') { if (vuru) return dersKapa(y, true); const dolu = y.dolum >= .85; if (dolu !== D.dolu) { D.dolu = dolu; D.el = 0; } if (D.el <= 0 && !bas) { if (dolu) elFirlat(y, orta(o, v2)); D.el = 2.1; } if (o.durum === 'dur') { o.t = min(o.t, .5); if (dolu) im(y, orta(o, v2), 1.02, I_ALTIN); } if (D.t > 6.5) dersKapa(y); return; }
    if (D.ad === 'at') { const t = D.top; if (vuru) return dersKapa(y, true); if (!t.acik || D.t > SN) { t.yavas = false; return dersKapa(y); } if (D.el <= 0 && t.t / t.T > .66) { elDokun(y, t.p); D.el = 1.8; } return; }
    if (vuru) return dersKapa(y, true); if (D.t > SN) return dersKapa(y);
    if (D.ad === 'kos') { if (o.durum !== 'kos') return; const s = 3.0 * min(1, y.sx) ; if (o.x > s && o.kos > 0 || o.x < -s && o.kos < 0) if (abs(o.x) < 9 * y.sx) { o.kos *= -1; } orta(o, v2); v2.x += onu(o); im(y, v2, .95, I_ALTIN); if (D.el <= 0 && !bas && abs(o.x) < s + .6) { v2.x += o.kos * .25; elFirlat(y, v2); D.el = 2.1; } return; }
    if (D.ad === 'dost') { const b = D.b; if (o.durum === 'dur') o.t = min(o.t, 1); if (b.durum === 'dur') { b.t = min(b.t, 1); im(y, orta(b, v2), 1.15, I_ALTIN); if (D.el <= 0 && !bas) { elFirlat(y, v2); D.el = 2.1; } } return; }
    if (o.durum === 'dur') { o.t = min(o.t, 1); im(y, orta(o, v2), 1.02, I_ALTIN); if (D.el <= 0 && !bas) { elFirlat(y, v2); D.el = 2.1; } }
  }
  /* aynı hata üst üste iki kez → bir sonraki karşılaşmada el + söz (oyun başına en çok 2) */
  const sonu = y => y.dev.acik || y.t - y.kay > SURE - 10, mesgul = y => sonu(y) || y.cam.acik || y.top.some(o => o.acik && o.gelen);   // son 10 sn, camda kar ya da havada gelen top varken yeni ders/ipucu yok
  function hataYap(y, ad) { if (y.ders || sonu(y)) return; y.hs[ad] = (y.hs[ad] || 0) + 1; if (y.hs[ad] >= 2 && y.hatN < 2) { y.hs[ad] = 0; y.hatN++; if (ad === 'dolum') { const b = elTop(y, v2); y.el([b], { tur: 'tut', sure: 1 }); de(SOZ.dolum, { yine: true }); } else y.ilkler[ad] = 2; } }
  function ipucu(y, ad, v, dokun) { const n = y.ilkler[ad]; if (!n || y.ders || (dokun ? sonu(y) : mesgul(y))) return; delete y.ilkler[ad]; y.ipT = y.t; de(SOZ[ad], n > 1 ? { yine: true } : undefined); dokun ? elDokun(y, v) : elFirlat(y, v); }

  /* ---------- karın altından giden tümsek: önde iri kabarık, arkasında sönen iz ---------- */
  function izKur(y) { const n = 54, kb = PLUTON.kure(14, 9, v => 1 + .10 * sin(v.x * 5 + 1) * sin(v.z * 4 + 2)), kp = kb.attributes.position; for (let i = 0; i < kp.count; i++) if (kp.getY(i) < 0) kp.setY(i, kp.getY(i) * .12); const a = new THREE.InstancedMesh(kb, PLUTON.karBoya(), n); a.frustumCulled = false; MV.konturEkle(a, 4); y.grup.add(a); y.izAg = a; a.renderOrder = 12; a.material.depthTest = false; for (const c of a.children) { c.material = c.material.clone(); c.material.depthTest = false; c.renderOrder = 11; }   /* tepelerin arkasında kaybolmasın */ y.izL = []; y.izi = 0; for (let i = 0; i < n - 4; i++) y.izL.push({ x: 0, z: 0, t: 9, d: 0 }); }
  function izBirak(y, x, z) { const o = y.izL[y.izi = (y.izi + 1) % y.izL.length]; o.x = x; o.z = z; o.t = 0; o.d = y.rnd() * 6; }
  function izIlerle(y, dt) {
    let n = 0; const A = y.izAg, koy = (x, z, r, b, d) => { if (abs(x * 10.5 / (12 - z) - y.fx) < .85) return; e0.set(0, d, 0); m4.compose(v0.set(x, PLUTON.h(x, z) - r * .12, z), q0.setFromEuler(e0), s0.set(r, r * b * 1.15, r)); A.setMatrixAt(n++, m4); };
    for (const o of y.izL) { if (o.t > 1.5) continue; o.t += dt; const k = o.t / 1.5; if (k < 1) koy(o.x, o.z, .42 * (1 - k * k), .75, o.d); }
    for (const o of y.kisi) if (o.durum === 'tunel' && n < 54) { koy(o.x, o.z, .74 + .06 * sin(y.t * 22), .95, y.t * 2); const Y = y.YV[o.yuva]; if (Y) { v2.set(Y[0], PLUTON.h(Y[0], Y[1]) + 1.0, Y[1]); im(y, v2, .95, I_ALTIN); } }
    A.count = n; A.visible = n > 0; A.instanceMatrix.needsUpdate = true;
  }

  /* ---------- parmak → hedef ---------- */
  const ucusT = (y, p) => .28 + Math.hypot(p.x - y.fx, p.z - FEZA[1], 1) * .021;
  const nisan = y => (y.t - y.kay < 12 || y.ders || y.evre === 'goster' ? 1 : .38 - .05 * y.kademe) + .55 * y.yardim;      // 1: bol yardım, 0: neredeyse tam üstüne
  function adaylar(y, f) { for (const o of y.kisi) if (vurulur(o)) { orta(o, v2); if (o.durum === 'kos') v2.x += o.kos * ucusT(y, v2); const e = KAMERA.ekran(v2); f(o, e.x, e.y, v2); } const D = y.dev; if (D.acik && !D.olu && D.t > .8) { v2.copy(D.grup.position); v2.x += (D.vx || 0) * .55; v2.y += 2.9; v2.z += 1.5; const e = KAMERA.ekran(v2); f(D, e.x, e.y, v2); } if (!y.ders) for (const c of y.can) if (c.t <= 0) { c.a.getWorldPosition(v2); v2.y -= .5; const e = KAMERA.ekran(v2); f(c, e.x, e.y, v2); } }
  const ppu = (y, z) => MV.boy / (2 * (GOZ[2] * y.kg - z) * Math.tan(PI / 12));
  /* bırakılan yer (x,y), basılan yer, hız → en iyi hedef */
  function sec(y, x, yy, bx, by, vx, vy) {
    const hiz = Math.hypot(vx, vy), fl = hiz > 420 && vy < 200, ux = fl ? vx / hiz : 0, uy = fl ? vy / hiz : 0, erim = fl ? min(MV.boy * .75, hiz * .34 + MV.boy * .08) : 0, orn = fl ? min(MV.boy * .4, hiz * .15) : 0, acele = 1; let en = null, enB = 1e9;
    adaylar(y, (o, ex, ey, p) => { const k = ppu(y, p.z), dev = o === y.dev, R = max(40, k * (o.dost ? .62 : (dev ? 1.5 : o.can1 ? .5 : .62) + .85 * nisan(y))); let dx = ex - x, dy = ey - yy, b; const t = fl ? kis(dx * ux + dy * uy, 0, erim) : 0; b = Math.hypot(dx - ux * t, dy - uy * t); if (fl) { const ek = abs(t - orn) * .22; if (b < R) b = b + ek; else return; } else { const d2 = Math.hypot(ex - bx, ey - by); b = min(b, d2 * 1.1); if (b > R) return; } if (o.can1) b += k * .5; if (o.dost) b += k * .25; if (b < enB) { enB = b; en = o; } });
    let nx = x + ux * orn, ny = yy + uy * orn; return { o: en, x: nx, y: ny };
  }
  function nokta(y, px, py, v) { const p = KAMERA.duzlemY(px, py, .1); if (p.z > -14.5 && p.z < 4 && isFinite(p.z)) return v.copy(p).setY(PLUTON.h(p.x, p.z) + .15); return v.copy(KAMERA.duzlem(px, py, -14.5)); }
  function at(y, o) {
    if (y.dolum < .85) { /* top daha sıkışmadı: elinde dağılır, Feza'nın önüne pofuduk düşer */ y.guc = 0; y.tut = false; y.dolum = 0; y.erken++; y.erT = y.t; hataYap(y, 'dolum'); y.k.feza.anim('pluton_at', { guc: 0 }); y.fA = .35; y.k.feza.elKonum('R', v0); v0.x += .5; if (isFinite(v0.y)) { parcaAt(y, v0, 6, .07, 1.6, 1.4); toz(y, v0, 5, .45, 1.4); } ses(y, 'kar', { guc: .4, hiz: 1.4 }); return; }
    y.dolum = 0; y.hs.dolum = 0; const g = y.hediye ? 1 : y.guc, alt = y.hediye, s = sec(y, o.x, o.y, o.bx, o.by, o.vx, o.vy), f = y.k.feza; y.hizli = abs(y.t - y.sonAt) < .65; y.sonAt = y.t; y.guc = 0; y.hediye = false; y.tut = false; y.atT = .2; y.atis++; let h = null; if (s.o) { h = s.o; if (h === y.dev) { v1.copy(h.grup.position); v1.x += (h.vx || 0) * .55 + (y.rnd() - .5) * 1.0; v1.y += 1.6 + y.rnd() * 3.2; v1.z += 1.5; } else if (h.can1) { h.a.getWorldPosition(v1); v1.y -= .5; } else { orta(h, v1); if (h.durum === 'kos') v1.x += h.kos * ucusT(y, v1); } } else nokta(y, s.x, s.y, v1);
    f.anim('pluton_at', { guc: g }); y.fA = .42; f.elKonum('R', v0); v0.y += .1; if (v0.y < .3 || !isFinite(v0.y)) v0.set(y.fx + .5, 1.5, FEZA[1]); const t = firlat(y, v0, v1, .17 + .36 * g, h, { g, alt }); if (t && h && h !== y.dev && !h.can1) { t.b0 = t.b0 || V(); t.b0.copy(v1); } ses(y, 'firlat', { guc: .55 + .4 * g, hiz: 1.15 - .35 * g }); y.fYon = Math.atan2(v1.x - y.fx, v1.z - FEZA[1]);
  }

  /* elindeki topun halkası: dolarken turuncudan altına, dolunca parlar; erken bırakılırsa titrer */
  function topHalka(y, p, r) {
    if (y.cam.acik && !y.cam.dus || y.sonT >= 0) return; const er = y.t - y.erT, dolu = y.dolum >= .85, k = min(1, y.dolum / .85), pop = dolu ? max(0, 1 - (y.t - y.doluT) * 4) : 0; v3.copy(p); if (er < .45) v3.x += .09 * sin(er * 60) * (1 - er / .45);
    im(y, v3, max(.37, r + .13) * (1 + .28 * pop), dolu ? I_ALTIN : er < .45 ? I_TURUNCU : [1, kar(.42, .70, k), .12], { oran: k, kal: .19, par: dolu ? max(pop, .35 + .35 * sin(y.t * 7)) : 0 });
  }

  /* ---------- top uçuşu ---------- */
  function toplarIlerle(y, dt) {
    const A = y.topAg, B = y.gelAg; let n = 0, nb = 0; for (const t of y.top) { if (!t.acik) continue; t.t += t.yavas && t.t / t.T > .74 ? dt * .03 : dt; let k = t.t / t.T; const h = t.h;
      if (!t.gelen && h && h !== y.dev && !h.can1 && vurulur(h) && t.b0) { orta(h, v1); const pay = .35 + .8 * nisan(y); if (v1.distanceTo(t.b0) < pay) t.b.lerp(v1, min(1, dt * 14)); }
      if (t.gelen) { const e = k * k * .55 + k * .45; t.p.lerpVectors(t.a, t.b, e); t.p.y += t.tepe * 4 * k * (1 - k); } else { t.p.lerpVectors(t.a, t.b, min(k, 1)); t.p.y += t.tepe * 4 * k * (1 - k); }
      t.iz -= dt; if (t.iz <= 0) { t.iz = t.gelen ? .07 : .028; toz(y, t.p, 1, t.r * (t.gelen ? 1.5 : 1.7), .35); if (t.alt && !t.gelen) toz(y, t.p, 2, .38, 1.4, y.rnd() < .5 ? ALTIN : PEMBE, 1); }
      if (k >= 1) { t.gelen ? gelenVardi(y, t) : vardi(y, t); if (!t.acik) continue; }
      const s = t.r * (t.gelen ? min(1, .35 + k * 1.2) : 1); e0.set(t.t * 9 + t.d, t.d, t.t * 5); m4.compose(t.p, q0.setFromEuler(e0), s0.set(s, s, s)); if (t.gelen && t.t > .2) { im(y, t.p, s * 1.04, I_TURUNCU, { kal: .035 }); im(y, t.p, s * (1.42 + .08 * sin(y.t * 9)), I_ALTIN, { kal: .15 }); } if (t.gelen && nb < 4) B.setMatrixAt(nb++, m4); else A.setMatrixAt(n++, m4); }
    B.count = nb; B.visible = nb > 0; B.instanceMatrix.needsUpdate = true;
    /* Feza'nın elindeki top */
    const f = y.k.feza; if (y.sonT < 0 && (y.fA <= 0 || y.tut)) { f.elKonum('R', v0); if (y.dolum < .85) { f.elKonum('L', v1); v0.lerp(v1, .5); } if (!y.tut) { v0.x += .24; v0.y -= .06; } const g = y.hediye ? 1 : y.guc, i = yum(.35, .8, y.guc); if (y.hediye && y.rnd() < .5) { v2.copy(v0); v2.y += .4; toz(y, v2, 1, .3, 1.8, y.rnd() < .5 ? ALTIN : PEMBE, 1); } if (i > 0) { f.elKonum('L', v1); v0.lerp(v1, i * .5); } const r = (.16 + .40 * g) * (y.tut ? 1 + .05 * sin(y.t * 30) * g : kis(1 - y.fA * 3, 0, 1)) * (.25 + .75 * y.dolum) * (1 + .22 * max(0, 1 - (y.t - y.doluT) * 7) * (y.dolum >= .85 ? 1 : 0)); v0.y += r * .7; if (isFinite(v0.y)) { m4.compose(v0, q0.identity(), s0.set(r, r, r)); A.setMatrixAt(n++, m4); topHalka(y, v0, r); } }
    /* karşıdakinin başının üstündeki top */
    for (const o of y.kisi) if (o.tutan && n < 14) { const r = .42 * yum(0, .5, o.tutT); v0.copy(o.grup.position); v0.y += yukseklik(o) + r * .8; m4.compose(v0, q0.identity(), s0.set(r, r, r)); A.setMatrixAt(n++, m4); }
    A.count = n; A.instanceMatrix.needsUpdate = true;
  }
  function vardi(y, t) {
    t.acik = false; const h = t.h, g = t.g; if (h === y.dev && (t.yrd || abs(t.p.x - y.dev.grup.position.x) < 1.35 + (g > .5 ? .7 : 0) + .5 * y.yardim)) { devVur(y, g, t.p, t.yrd); return; } if (h && h.can1) { canCal(y, h); return; }
    if (h && h.durum === 'vuruldu') { h.ezv -= 4; h.t = min(h.t, .55); parcaAt(y, t.p, 6, .12, 2.2, 3); toz(y, t.p, 4, .6, 2); ses(y, 'boing', { guc: .5, hiz: 1.3 }); return; }
    let n = 0; const yari = g > .5 ? 2.4 : t.sek ? 1.0 : .45 + .35 * nisan(y); if (h && vurulur(h) && (orta(h, v1), Math.hypot(v1.x - t.p.x, v1.z - t.p.z) < 1.15)) { const kl = h.kule; vur(y, h, g); n++; if (kl) for (const o of kl) if (o !== h && vurulur(o)) { if (g > .5 || kl.indexOf(o) > kl.indexOf(h)) { o.gecVur = .1 + .1 * abs(kl.indexOf(o) - kl.indexOf(h)); n++; } } }
    for (const o of y.kisi) { if (o === h || !vurulur(o) || o.gecVur) continue; orta(o, v1); if (Math.hypot(v1.x - t.p.x, v1.z - t.p.z) < yari && v1.y > -.1) { vur(y, o, g); n++; } }
    if (!n && y.dev.acik && !y.dev.olu) { v1.copy(y.dev.grup.position); if (abs(t.p.x - v1.x) < 1.35 && t.p.z < -7 && t.p.y < 6) { devVur(y, g, t.p); return; } }
    if (n >= 2) { y.coklu++; v0.copy(t.p); v0.y += 1; toz(y, v0, 14, .5, 5, ALTIN, 1); y.fSevin = 1; ses(y, 'kutla', { guc: .6 }); }
    if (n) return; parcaAt(y, t.p, g > .5 ? 10 : 5, g > .5 ? .15 : .10, 1.9, 2.6); toz(y, t.p, 5, .6 + g, 1.8); ses(y, 'kar', { guc: .5 });
    if (y.kademe >= 1 && t.sek < 2 && t.p.y < .8 && t.p.z > -13) { v0.copy(t.p); v1.copy(t.b).sub(t.a).setY(0).normalize(); v1.multiplyScalar(t.sek ? 1.8 : 2.8).add(t.p); v1.y = PLUTON.h(v1.x, v1.z) + .35; const s = firlat(y, v0, v1, t.r * .85, null, { g: 0, sek: t.sek + 1, T: .30, tepe: .55 }); if (s) { ses(y, 'boing', { guc: .3, hiz: 1.6 }); return; } }
    { y.kacan++; y.seri = 0; if (y.kisi.some(o => o.durum === 'kos' && abs(o.x - t.p.x) < 3)) hataYap(y, 'kos'); if (!y.ders) y.tokezle(); let en = null, ed = 9; for (const o of y.kisi) if (acikMi(o)) { const d = Math.hypot(o.x - t.p.x, o.z - t.p.z); if (d < ed) { ed = d; en = o; } } if (en && en.durum === 'dur' && !en.atiyor) { can(en, 'dil'); en.mod = 'dil'; } }
  }
  function gelenVardi(y, t) { t.acik = false; const e = KAMERA.ekran(t.p), f = y.k.feza; parcaAt(y, t.p, 8, .05, 1, .8); f.anim('saskin'); y.fA = .9; ef('kivilcim', t.p, { renk: '#ff8a3a', boy: 1.2 }); camKarla(y, e.x, e.y); if (t.bedava) return; y.tokezle(); sac(y, 1); hataYap(y, 'at'); }
  function karsiAt(y, o) { o.tutan = false; v0.copy(o.grup.position); v0.y += yukseklik(o) + .3; v1.set((y.rnd() - .5) * 1.1 * min(1, y.sx), 3.25 + y.rnd() * .5, GOZ[2] * y.kg - 3.4); const T = [1.9, 1.7, 1.55][y.kademe] + .4 * y.yardim; const gt = firlat(y, v0, v1, .40, null, { gelen: true, T, tepe: 1.6 }); if (gt) { if (o.dersli && y.plan.at !== undefined && !sonu(y)) { dersAc(y, 'at', o); y.ders.top = gt; gt.yavas = true; gt.tepe = .15; gt.b.y = 2.75; gt.bedava = true; } else ipucu(y, 'at', v2.lerpVectors(v0, v1, .6).setY(3.2), true); } can(o, 'at', { guc: 1 }); ses(y, 'firlat', { guc: .9, hiz: .6 }); y.gelT = 0; }
  function canCal(y, c) { c.t = .5; c.v = 5; c.a.getWorldPosition(v0); v0.y -= .4; toz(y, v0, 9, .32, 2.4, ALTIN, 1); parcaAt(y, v0, 4, .07, 1.2, 1); if (window.SES && SES.nota) SES.nota(c.i * 2 + 2, { guc: 1 }); ses(y, 'buz', { nota: c.i * 2, guc: .7 }); y.fGul = .5; }

  /* ---------- yönetmen: kim, ne zaman, nereden ---------- */
  function yonet(y, dt) {
    if (y.dev.acik || y.ders) return; y.usta = min(.25, y.seri * .03); const t = y.t - y.kay, k = y.kademe, u = kis(t / SURE, 0, 1), zor = k * .32 + kis(y.zor, -2, 6) * .05 + u * .55 + y.usta - y.yardim * .35, sure = kis(2.75 - zor * .95, 1.25, 3.2), cam = y.cam.acik && !y.cam.dus;
    if (t >= SURE) { if (!cam && !y.top.some(o => o.acik && o.gelen)) devBasla(y); return; }
    const bas = t < 15, acik = y.kisi.filter(o => !o.dost && (bas ? (o.durum === 'cik' || o.durum === 'at' || o.durum === 'kos' || o.durum === 'dur' && o.sure - o.t > .4) : o.durum !== 'yok' && o.durum !== 'vuruldu' && o.durum !== 'silkin')).length, istenen = cam ? 1 : t < 20 ? 2 : 2 + (u > .6 ? 1 : 0) + (k > 1 ? 1 : 0);
    /* olaylar: sıra dalgası, kule, atıcı, koşu */
    if (!cam && y.olay < y.OL.length && t >= y.OL[y.olay][0]) { const a = y.OL[y.olay][1]; if (y.OL[y.olay][2]) { if (y.plan[a] === undefined || t > y.OL[y.olay][0] + 9) { y.olay++; delete y.plan[a]; } else dersOlay(y, a); return; } if (olay(y, a, sure) || t > y.OL[y.olay][0] + 5) y.olay++; else if (acik) return; }
    y.dog -= dt; if (acik < istenen && y.dog <= 0) { const L = t < 5 ? [0, 1, 2, 4, 5] : t < 14 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6, 7, 8], i = bosYuva(y, L), o = i >= 0 && bosKisi(y); if (o) { const kalkan = k === 2 && y.plan.kalkan === undefined && y.rnd() < .38 && t > 6; cik(y, o, i, sure * (t < 5 ? 1.6 : 1) * (.85 + y.rnd() * .3) + (kalkan ? .9 : 0), { kalkan, gez: !kalkan && !y.tunelYok && y.plan.tunel === undefined && t > 14 && y.rnd() < .42 + .14 * k + y.usta ? 1 + (y.rnd() < .25 + .2 * k ? 1 : 0) : 0 }); y.dog = bas ? .08 : .3 - k * .06; } else y.dog = .1; }
  }
  /* dersli olay: önce meydan boşalır, sonra yenilik tek başına gelir */
  function dersOlay(y, ad) {
    const B = y.kisi.filter(o => o.durum !== 'yok'); if (B.length || y.top.some(o => o.acik) || y.cam.acik) { for (const o of B) if (o.durum === 'dur') o.sure = min(o.sure, o.t + .35); return false; } const Y = [0, 1, 4, 5].sort((a, b) => abs(yuvaX(y, a) - .8) - abs(yuvaX(y, b) - .8)), yv = Y[0];
    if (ad === 'at') { const o = y.kisi[0]; cik(y, o, 4, 3.4, { at: true }); o.dersli = true; }
    if (ad === 'kos') { const o = y.kisi[2]; cik(y, o, 0, 9); o.yuva = -1; o.durum = 'kos'; o.t = 0; o.z = -5; o.x = 7.2 * y.sx + .8; o.kos = -2.0; o.deger = 2; dersAc(y, 'kos', o); }
    if (ad === 'dost') { const o = y.kisi[y.kisi.length - 1], b = y.kisi[3], L = [0, 1, 4, 5].sort((a, c) => yuvaX(y, a) - yuvaX(y, c)); cik(y, o, L[0], 9); o.mod = 'el_salla'; cik(y, b, L[L.length - 1], 9); dersAc(y, 'dost', o); y.ders.b = b; }
    if (ad === 'tunel') { const o = y.kisi[2]; cik(y, o, 1, .7, { gez: 1 }); o.dersli = true; }
    if (ad === 'kalkan') { const o = y.kisi[4]; cik(y, o, yv, 9, { kalkan: true }); dersAc(y, 'kalkan', o); }
    return true;
  }
  function olay(y, ad, sure) {
    if (ad === 'at') { if (y.top.some(o => o.gelen && o.acik) || y.t - y.ipT < 3) return false; const o = bosKisi(y, o => !!o.k) || bosKisi(y), i = bosYuva(y, [3, 4, 5, 0, 1]); if (!o || i < 0) return false; cik(y, o, i, 3.4, { at: true }); o.dersli = y.plan.at !== undefined; return true; }
    if (ad === 'dalga') { const A = [0, 1, 2, 3, 4, 5].filter(i => !y.kisi.some(o => o.durum !== 'yok' && o.yuva === i)).sort((a, b) => y.YV[a][0] - y.YV[b][0]).slice(0, 5), B = y.kisi.filter(o => o.durum === 'yok' && !o.dost); if (A.length < 3 || B.length < 3) return false; const n = min(A.length, B.length, 4); for (let i = 0; i < n; i++) { B[i].bekle = i * .16; B[i].cikis = [A[i], sure + .5]; } ses(y, 'yukselen', { guc: .4 }); return true; }
    if (ad === 'kule') { const B = y.kisi.filter(o => o.durum === 'yok' && o.u && !o.dost); let C = B.slice(0, 3); const bb = y.kisi.find(o => o.tur === 'bilbo' && o.durum === 'yok'); if (bb) C = [bb].concat(C.slice(0, 2)); const i = bosYuva(y, [4, 1, 5]); if (C.length < 3 || i < 0) return false; C.forEach((o, j) => { cik(y, o, i, 4.2); o.x = C[0].x; o.durum = 'kule'; o.kule = C; o.kat = j; o.t = 0; o.grup.scale.setScalar(o.s * .82); }); y.kuleG = true; return true; }
    if (ad === 'dost') { const o = y.kisi[y.kisi.length - 1]; if (o.durum !== 'yok') return true; const i = bosYuva(y, [0, 1, 4, 5, 2]); if (i < 0) return false; cik(y, o, i, 3.6 + .5 * y.kademe); o.mod = 'el_salla'; if (!mesgul(y)) { de('pluton_dost'); y.ipT = y.t; const b = y.kisi.find(q => !q.dost && q.durum === 'dur'); if (b) ipucu(y, 'dost', orta(b, v2)); } return true; }
    if (ad === 'kos') { const o = bosKisi(y, o => o.tur !== 'piril'); if (!o) return false; const yon = y.rnd() < .5 ? -1 : 1, z = y.rnd() < .5 ? -5.0 : -9.4; cik(y, o, -1 + 1, 9); o.yuva = -1; o.durum = 'kos'; o.t = 0; o.z = z; o.x = -yon * (8.6 * y.sx + 1); o.kos = yon * (2.1 + y.kademe * .6 + y.t * .012); o.deger = 2; if (y.ilkler.kos) { v2.set(-yon * 2.2 * y.sx, 1, z); ipucu(y, 'kos', v2); } return true; }
  }

  function kisiIlerle(y, dt) {
    for (const o of y.kisi) {
      if (o.durum === 'yok') { if (o.cikis) { o.bekle -= dt; if (o.bekle <= 0) { const c = o.cikis; o.cikis = null; if (!y.dev.acik && !y.kisi.some(p => p !== o && p.durum !== 'yok' && p.yuva === c[0])) cik(y, o, c[0], c[1]); } } continue; }
      o.t += dt; const g = o.grup, ye = PLUTON.h(o.x, o.z) + (o.yuva >= 0 ? .42 : 0), dip = -2.5 * g.scale.x / o.s; let hx = 0;
      if (o.gecVur) { o.gecVur -= dt; if (o.gecVur <= 0) { o.gecVur = 0; if (vurulur(o)) vur(y, o, .3); } }
      o.ezv += (1 - o.ez) * 260 * dt; o.ezv *= Math.exp(-9 * dt); o.ez += o.ezv * dt; const ek = 1 / Math.sqrt(max(.3, o.ez)), s = g.scale.z; 
      if (o.durum === 'cik') { const k = min(1, o.t / .26); g.position.set(o.x, ye + kar(dip, 0, 1 - Math.pow(1 - k, 3)) + .28 * sin(k * PI) * k, o.z); if (k >= 1) { o.durum = o.atiyor ? 'at' : 'dur'; o.t = 0; can(o, o.atiyor ? 'top' : o.mod); if (o.atiyor) { o.tutan = true; o.tutT = 0; } } }
      else if (o.durum === 'dur') { g.position.set(o.x + .12 * sin(o.t * 5), ye, o.z); if (o.t > (o.gez ? min(o.sure, 1.25 - .15 * y.kademe + .4 * y.yardim) : o.sure)) { o.durum = 'in'; o.t = 0; } }
      else if (o.durum === 'tunel') { const T = o.dersli ? 2.1 : .95, k = min(1, o.t / T); o.x = kar(o.x0, o.x1, k); o.z = kar(o.z0, o.z1, k) + 1.2 * sin(k * PI); g.visible = false; v0.set(o.x, PLUTON.h(o.x, o.z) + .1, o.z); o.izD = (o.izD || 0) - dt; if (o.izD <= 0) { o.izD = o.dersli ? .10 : .05; izBirak(y, o.x, o.z); } if (y.rnd() < dt * 26) { v0.y += .5; parcaAt(y, v0, 1, .11, 1.2, 2.4); toz(y, v0, 1, .6, .9); } if (k >= 1) { const n = o.gez - 1, hd = o.yuva; o.dersli = false; cik(y, o, hd, 2.1 - .3 * y.kademe, { gez: n }); } }
      else if (o.durum === 'at') { o.tutT += dt; g.position.set(o.x + .10 * sin(o.t * 9), ye, o.z); if (o.tutan && o.t > 1.15 + .5 * y.yardim) { karsiAt(y, o); } if (!o.tutan && o.t > 2.1) { o.durum = 'in'; o.t = 0; } }
      else if (o.durum === 'in') { const k = min(1, o.t / .24); g.position.set(o.x, ye + dip * k * k, o.z); o.tutan = false; if (k >= 1 && o.gez > 0 && o.yuva >= 0 && !y.dev.acik) { const hd = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => i !== o.yuva && Math.hypot(y.YV[i][0] - o.x, y.YV[i][1] - o.z) < (o.dersli ? 9 : 6.5) && !y.kisi.some(p => p !== o && p.durum !== 'yok' && p.yuva === i)); if (hd.length) { const uz = q => abs(y.YV[q][0] - o.x), i = o.dersli ? hd.filter(q => q < 6).sort((a, b) => uz(b) - uz(a))[0] || hd[0] : hd[(y.rnd() * hd.length) | 0]; o.durum = 'tunel'; o.t = 0; o.x0 = o.x; o.z0 = o.z; o.x1 = y.YV[i][0]; o.z1 = y.YV[i][1] - .2; o.yuva = i; ses(y, 'kay', { guc: .5 }); if (o.dersli && y.plan.tunel !== undefined) dersAc(y, 'tunel', o); continue; } } if (k >= 1) { o.durum = 'yok'; g.visible = false; if (o.yuva >= 0) y.yuvaT[o.yuva] = y.t + .35; o.din = y.t + .3; o.yuva = -1; } }
      else if (o.durum === 'vuruldu') { o.sal += dt; const k = o.t / o.sure, w = (1 - k) * .26; g.rotation.z = sin(o.t * 17) * w; if (o.kos) { o.x += o.kos * dt * max(0, 1 - o.t * 2); } const hop = abs(sin(o.t * 8)) * .16 * (1 - k); g.position.set(o.x, max(ye, g.position.y - (o.kule ? 5 * dt : 0)) , o.z); if (!o.kule) g.position.y = ye + hop; else if (g.position.y <= ye + .01) { o.kule = null; o.ezv -= 5; }
        if (k > .8) o.kabuk.position.x = sin(o.t * 70) * .05; if (k >= 1) { o.kabuk.position.x = 0; g.rotation.z = 0; o.kule = null; orta(o, v1); parcaAt(y, v1, 9, .15, 3.1, 3); toz(y, v1, 5, .9, 2.4); govde(o, true); o.durum = 'silkin'; o.t = 0; o.ez = 1.25; can(o, o.u ? 'gul' : 'sersem'); if (o.k) o.k.duygu('mutlu'); ses(y, 'kar', { guc: .5, ara: .1 }); if (o.kos) o.kos = 0; } }
      else if (o.durum === 'silkin') { g.position.set(o.x + sin(o.t * 32) * .06 * max(0, 1 - o.t * 2), ye + abs(sin(o.t * 9)) * .14, o.z); if (o.t > .62) { o.durum = 'in'; o.t = 0; } }
      else if (o.durum === 'kos') { hx = o.kos; o.x += o.kos * dt * (y.ders && y.ders.o === o && abs(o.x) < 3.6 * y.sx ? .6 : 1); const hp = o.u ? abs(sin(o.t * 7)) * .32 : 0; g.position.set(o.x, PLUTON.h(o.x, o.z) + hp, o.z); g.rotation.y = (o.kos > 0 ? 1 : -1) * 1.0; can(o, 'kos'); if (abs(o.x) > 9 * y.sx + 1.2 && o.t > 1 && !(y.ders && y.ders.o === o)) { o.durum = 'yok'; g.visible = false; o.kos = 0; o.din = y.t + .5; } }
      else if (o.durum === 'kule') { const k = min(1, o.t / .3), w = sin(o.t * 2.6) * .17; const b = o.kat * 1.12; g.position.set(o.x + sin(w) * b * 1.5 + sin(o.t * 2.6) * .25, ye + kar(dip - b, 0, 1 - Math.pow(1 - k, 3)) + b * 1.0, o.z + o.kat * .02); g.rotation.z = -w * .8; if (o.t > .3 && o.t < .4) can(o, o.kat ? 'dil' : 'top'); if (o.t > o.sure) { o.durum = 'in'; o.t = 0; g.rotation.z = 0; } }
      else if (o.durum === 'ucus') { if (o.t < 0) { g.visible = false; continue; } g.visible = true; const T = .95, k = min(1, o.t / T); g.position.set(kar(o.hav.x, o.hedefX, k), kar(o.hav.y, PLUTON.h(o.hedefX, o.hedefZ), k) + 4 * 2.6 * k * (1 - k), kar(o.hav.z, o.hedefZ, k)); g.rotation.x = k * PI * 2; if (k >= 1) { g.rotation.x = 0; o.durum = 'kutla'; o.t = 0; o.ezv = -5; o.x = o.hedefX; o.z = o.hedefZ; toz(y, g.position, 6, .8, 2.4); parcaAt(y, g.position, 5, .1, 2, 2); ses(y, 'hop', { guc: .7, ara: .06 }); can(o, 'sevin' + (1 + o.i % 4)); if (o.u) o.u.anim('sevin'); } }
      else if (o.durum === 'kutla') { const k = yum(1.0, 1.7, o.t); g.position.x = o.hedefX * (1 - .16 * k); g.rotation.y = -o.hedefX * .22 * k; }
      g.scale.set(s, s, s); const m = o.durum === 'vuruldu' ? o.kabuk : o.k ? o.k.grup : o.u.grup; const b = o.durum === 'vuruldu' ? .86 : 1; m.scale.set(b * ek, b * o.ez, b * ek);
      if (o.kalp) { o.kalp.visible = o.durum !== 'silkin'; o.kalp.scale.setScalar((o === y.nis ? .95 : .72) + .10 * sin(y.t * (o === y.nis ? 20 : 7))); o.kalp.rotation.y = .35 * sin(y.t * 2.2); } if (o.k) { v0.copy(y.k.feza.grup.position); v0.y += 1.2; if (o.durum === 'kutla') o.k.bakis(0, 2.5, 12); else o.k.bakis(v0.x, v0.y, v0.z); o.k.guncelle(dt, hx, 0); } else { if (o.durum !== 'kutla') o.u.bakis(y.fx, 1.3, FEZA[1]); else o.u.bakis(null); o.u.guncelle(dt); }
    }
    /* kalkanlar */
    let n = 0; for (const o of y.kisi) if (o.kalkan && o.grup.visible && acikMi(o)) { const s = o.grup.scale.x / o.s; e0.set(-.12, 0, .1 * sin(y.t * 3)); v0.copy(o.grup.position); v0.y += .52 * s; v0.z += .7; m4.compose(v0, q0.setFromEuler(e0), s0.set(s * .8, s * .72, s * .8)); y.kalkanAg.setMatrixAt(n++, m4); } y.kalkanAg.count = n; y.kalkanAg.visible = n > 0; y.kalkanAg.instanceMatrix.needsUpdate = true;
  }

  function devIlerle(y, dt) {
    const D = y.dev; if (!D.acik) return; D.t += dt; const g = D.grup, ye = PLUTON.h(0, -9.4), u = y.devYuz.userData.u; D.korku = max(0, D.korku - dt);
    if (D.olu) { D.olu += dt; for (const a of D.L) if (a.userData.uc && a !== D.kafa) a.visible = a !== D.alt && a !== D.orta; if (D.olu > 2.5) g.visible = false; }
    const k = min(1, D.t / 1.15), cikis = 1 - Math.pow(1 - k, 3); if (k < 1 && y.rnd() < dt * 26) { v0.set((y.rnd() - .5) * 4.6, ye + .2, -7.6); parcaAt(y, v0, 3, .24, 2.4, 4.4); toz(y, v0, 2, 1.5, 2); }
    D.ezv += (1 - D.ez) * 190 * dt; D.ezv *= Math.exp(-6 * dt); D.ez += D.ezv * dt; const ek = 1 / Math.sqrt(max(.4, D.ez)); { const eski = g.position.x, w = [.85, 1.05, 1.25][y.kademe] * (1 - .35 * y.yardim); D.faz = (D.faz || 0) + (D.olu || D.t < 1.2 ? 0 : dt * w * (D.korku > 0 ? .3 : 1)); g.position.set(sin(D.faz) * min(2.7, 2.7 * y.sx), ye + kar(-7.4, 0, cikis) + (D.olu ? 0 : .16 * abs(sin(D.faz * 5))), -9.4); D.vx = dt > 0 ? (g.position.x - eski) / dt : 0; } g.scale.set(ek * .78, .78 * D.ez * (1 + .015 * sin(y.t * 3)), ek * .78); g.rotation.z = (D.can > 2 ? .045 : .09) * sin(y.t * (2.2 + (8 - D.can) * .3));
    for (const a of D.L) { const c = a.userData.uc; if (c) { c.t += dt; c.v.y -= 12 * dt; a.position.addScaledVector(c.v, dt); a.rotation.x += c.r.x * dt; a.rotation.z += c.r.z * dt; if (a.position.y < .3) { a.position.y = .3; c.v.y *= -.45; c.v.x *= .6; c.v.z *= .5; c.r.multiplyScalar(.5); } if (c.t > 1.9) a.visible = false; } }
    if (!D.kolL.userData.uc) D.kolL.rotation.z = 1.0 + .35 * sin(y.t * 5); if (!D.kolR.userData.uc) D.kolR.rotation.z = -1.0 - .35 * sin(y.t * 5 + 1); const ky = D.kaf ? .12 * abs(sin(y.t * 6)) : 0; D.kafa.position.y = 5.25 + ky; D.kafa.rotation.z = D.kaf ? .28 * sin(y.t * 6) : .05 * sin(y.t * 2); if (!D.burun.userData.uc) D.burun.position.y = 5.22 + ky;
    u.uSas.value = MV.yak(u.uSas.value, D.korku > 0 ? 1 : 0, 14, dt); u.uAgiz.value = MV.yak(u.uAgiz.value, D.korku > 0 ? 1 : (D.can <= 2 ? .75 : .35) + .25 * sin(y.t * 4), 12, dt); u.uKirp.value = (y.t % 3.1) < .12 ? 1 : 0; let tp = null; for (const t of y.top) if (t.acik && !t.gelen) tp = t; if (tp) u.uBak.value.lerp({ x: kis(tp.p.x * .3, -1, 1), y: kis((tp.p.y - 5) * .3, -1, 1) }, .2); else u.uBak.value.lerp({ x: -.45, y: -.6 }, .08);
    if (D.olu) return; D.at -= dt; if (D.at <= 0 && !D.atti && D.can > 1 && !y.cam.acik) { D.atti = true; D.at = 6.2 - y.kademe * .8; v0.set(g.position.x + 1.4, ye + 4.6, -7.6); v1.set((y.rnd() - .5) * 1.0 * min(1, y.sx), 3.4, GOZ[2] * y.kg - 3.4); firlat(y, v0, v1, .46, null, { gelen: true, T: 1.9 + .4 * y.yardim, tepe: 1.3 }); D.ezv += 4; ses(y, 'firlat', { hiz: .5 }); }
    if (D.t > 15 && D.t % 1.4 < dt) { v0.set(-5 * y.sx, 1.5, -4); v1.set(g.position.x, ye + 3, -8); firlat(y, v0, v1, .3, D, { g: 0, yrd: true }); }      // çok uzarsa Bilbo da yardım eder
  }
  function sonIlerle(y, dt) { // kalp karı + kucaklaşma
    if (y.sonT < 0) return; y.sonT += dt; const t = y.sonT, K = y.kalpAg, n = K.count0; y.zu.uIsi.value = yum(.5, 2, t); y.gok.userData.u.uSev.value = yum(.3, 1.6, t); K.visible = true;
    for (let i = 0; i < n; i++) { const o = y.kalp[i], tt = t - o.g; if (tt < 0) { m4.makeScale(0, 0, 0); } else { const yy = o.y - tt * o.h; const s = o.s * min(1, tt * 4) * yum(-.4, .3, yy); e0.set(0, sin(tt * 1.7 + o.d) * .9, .35 * sin(tt * 2.1 + o.d)); m4.compose(v0.set(o.x * min(1.2, y.sx) + .5 * sin(tt * 1.3 + o.d), max(yy, .1), o.z), q0.setFromEuler(e0), s0.set(s, s, s)); } K.setMatrixAt(i, m4); } K.instanceMatrix.needsUpdate = true;
    if (t > 2.4 && !y.bitmis) { const H = y.hedefler || HEDEF[y.kademe]; y.bitti({ yildiz: y.puan >= H[2] ? 3 : y.puan >= H[1] ? 2 : 1, skor: y.puan, bekle: 2.3 }); }
  }
  function fezaIlerle(y, dt) {
    const f = y.k.feza; y.fA -= dt; y.fGul -= dt; y.fSevin -= dt; y.atT -= dt; { const once = y.dolum; y.dolum = min(1, y.dolum + dt / ((y.ders && y.ders.ad === 'dolum' ? 1.7 : y.t - y.kay < 12 ? .38 : [.72, .80, .88][y.kademe]) - .15 * y.yardim)); if (once < .85 && y.dolum >= .85) { y.doluT = y.t; ses(y, 'tik', { guc: .4 }); } } if (y.tut) { y.guc = y.hediye ? 1 : y.dolum < .85 ? 0 : kis((y.t - max(y.tutT, y.doluT) - .22) / .95, 0, 1); if (y.guc >= 1 && !y.dolu) { y.dolu = true; ses(y, 'ding', { guc: .7 }); f.elKonum('R', v0); v0.y += .6; toz(y, v0, 8, .35, 2.6, ALTIN, 1); } }
    let don = kis(y.fYon === undefined ? 2.5 : y.fYon, 1.85, 2.55); if (y.sonT > .35) don = 0; y.fD = MV.yak(y.fD, don - (y.sonT > .35 ? 0 : .2), 9, dt); const kg = yum(.35, 1.25, y.sonT), fk = kg > 0 && kg < 1; if (fk) y.fD = 1.35; f.grup.rotation.y = y.fD; f.grup.position.set(kar(y.fx, 0, kg), PLUTON.h(y.fx, FEZA[1]) + .32 * (1 - kg) + .5 * sin(kg * PI), kar(FEZA[1], 1.05, kg));
    if (y.sonT > .35) { if (fk) f.anim('kos'); else f.anim('sevin1'); } else if (y.tut) f.anim('pluton_kur', { guc: y.guc }); else if (y.fA > 0) { } else if (y.fSevin > 0) f.anim('sevin1'); else if (y.dolum < .85 && y.evre !== 'goster') f.anim('pluton_sik'); else f.anim(y.t % 9 > 7.6 && !y.dev.acik ? 'el_salla' : 'pluton_bekle');
    if (y.fGul > 0 || y.fSevin > 0 || y.sonT > 1.2) { f.bakis(0, 3.4, 12); f.duygu('mutlu'); } else { f.bakis(null); f.duygu(y.cam.acik && y.cam.t < 1.6 && !y.cam.dus ? 'saskin' : 'mutlu'); } f.guncelle(dt, fk ? 3.2 : 0, 0);
  }

  YER.tanim('pluton', { renk: { perde: '#d9b8c9', gok: '#1a1240' }, muzik: 'pluton', karakter: ['feza', 'bilbo', 'piril'], sure: 75, hedefler: k => { const L = HEDEF[k], b = UZAY.bayrak.zor, z = MV.kis(b != null ? b : KAYIT.yer('pluton').zor, -2, 6), c = 1 + z * (z < 0 ? .06 : .015); return L.map((h, i) => i ? Math.round(h * c) : h); },
    async kur(y) {
      if (!window.PLUTON) await MV.betik('src/yer_pluton_2.js'); hareketler(); if (!HAREKET.liste.pluton_bekle) HAREKET.ekle('pluton_bekle', { sure: 1.6, dongu: true, gec: .16, f(h, p) { const s = sin(p * 2 * PI); h.ky = -.02 + .014 * abs(s); h.lx = .4; h.ly = -.5; h.lz = .4; h.rx = .5; h.ry = -.05 + .16 * abs(s); h.rz = .55; h.rol = .03 * s; h.alx = .16; h.arx = -.16; h.gul = .8; h.gyaw = .06 * s; h.cene = .1; } });
      const P = PLUTON, g = y.grup, pc = MV.pc; y.kisi = []; y.can = []; y.gok = P.gok(); g.add(y.gok); await MV.nefes(); y.zu = { uIsi: { value: 0 }, uZ: { value: 0 } }; g.add(P.zemin(y.zu)); await MV.nefes();
      const du = new THREE.Mesh(P.daglar(false), P.dagBoya(.62)); g.add(du); await MV.nefes(); const dy = new THREE.Mesh(P.daglar(true), P.dagBoya(.22)); MV.konturEkle(dy, 4, { renk: '#5a4a9c' }); g.add(dy); await MV.nefes();
      y.kabukMat = P.karRenkli(); y.buzMat = P.buzBoya(); const tg = P.tepe(); y.tepeAg = new THREE.InstancedMesh(tg, P.tepeBoya(), YUVA.length); y.tepeAg.frustumCulled = false; MV.konturEkle(y.tepeAg, 4.5); g.add(y.tepeAg); y.tepeBuz = new THREE.InstancedMesh(P.tepeBuz(), y.buzMat, YUVA.length); y.tepeBuz.frustumCulled = false; MV.konturEkle(y.tepeBuz, 3.4); g.add(y.tepeBuz); await MV.nefes();
      y.kalkanAg = new THREE.InstancedMesh(P.kalkan(), y.buzMat, 6); y.kalkanAg.frustumCulled = false; MV.konturEkle(y.kalkanAg, 4); y.kalkanAg.visible = false; g.add(y.kalkanAg);
      y.golge = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), P.golgeBoya(), 30); y.golge.frustumCulled = false; y.golge.renderOrder = 1; g.add(y.golge);
      y.kemer = new THREE.Group(); const km = new THREE.Mesh(P.kemer(), y.kabukMat); MV.konturEkle(km, 4); y.kemer.add(km); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(P.sarkit(.75 + .16 * (2 - abs(i - 2))), y.buzMat); MV.konturEkle(s, 3); const a = PI * (.22 + i * .14); s.position.set(-cos(a) * 2.45, sin(a) * 2.25 - .1, .1); y.kemer.add(s); y.can.push({ can1: true, a: s, i, t: 0, v: 0, r: 0 }); } g.add(y.kemer); await MV.nefes();
      const yg = new THREE.Mesh(P.yigin(), y.kabukMat); MV.konturEkle(yg, 4); y.yigin = yg; g.add(yg); const ty = new THREE.Mesh(P.birles([{ g: P.kure(26, 12, v => 1 + .05 * sin(v.x * 7 + v.z * 5)) }]), y.kabukMat); MV.konturEkle(ty, 4); ty.scale.set(1.25, .42, .95); y.fTepe = ty; g.add(ty);
      parcaKur(y); toplarKur(y); await MV.nefes(); kisi(y, 'bilbo', '#3aa0ff'); kisi(y, 'piril', '#ffd23a'); await MV.nefes(); kisi(y, 'pitir', '#ff5f9a'); await MV.nefes(); kisi(y, 'zuzu', '#46c8a0'); await MV.nefes(); kisi(y, 'isil', '#ffb03a'); await MV.nefes(); kisi(y, 'pitir', '#8a5be8', '#ffc24d'); await MV.nefes(); { const d = kisi(y, 'pitir', '#ff7fa8', '#ff9fc4'); d.dost = true; d.s = .82; const kg = P.birles([{ g: P.kalpGeo(), c: '#ff4f86' }]); d.kalp = new THREE.Mesh(kg, y.kabukMat); MV.konturEkle(d.kalp, 4); d.kalp.position.set(0, 2.15, .1); d.grup.add(d.kalp); } y.sacik = []; for (let i = 0; i < 4; i++) { const d = DEKOR.yildiz({ yuz: false, hale: false }), kt = new THREE.Box3().setFromObject(d.grup).getSize(V()); d.grup.visible = false; g.add(d.grup); y.sacik.push({ d, v: V(), t: 0, b: .6 / max(kt.x, kt.y, .1) }); } await MV.nefes(); devKur(y); await MV.nefes();
      const kn = pc ? 60 : 40; y.kalpAg = new THREE.InstancedMesh(P.kalpGeo(), P.renkli(MV.boya({ isl: .4, yum: .1 })), kn); const kg = y.kalpAg.geometry; kg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(kg.attributes.position.count * 3).fill(1), 3)); y.kalpAg.count0 = kn; y.kalpAg.frustumCulled = false; const C = ['#ff7fa8', '#fff3e6', '#ffb3c8', '#ffd98a'].map(c => new THREE.Color(c)); y.kalp = []; for (let i = 0; i < kn; i++) { const r = MV.rasgele(i * 7 + 3); y.kalpAg.setColorAt(i, C[i % 4]); y.kalp.push({ x: (r() - .5) * 13, y: 6.4 + r() * 1.6, z: 2 - r() * 11, h: 1.7 + r() * .9, g: .15 + r() * 2.6, d: r() * 6, s: .28 + r() * .26 }); } MV.konturEkle(y.kalpAg, 3.4); y.kalpAg.visible = false; g.add(y.kalpAg);
      imKur(y); izKur(y);
      y.onL = P.on(-1); y.onR = P.on(1); g.add(y.onL); g.add(y.onR); const gn = 70, gg = new THREE.BufferGeometry(), gp = new Float32Array(gn * 3), gr = new Float32Array(gn * 4), gb = new Float32Array(gn), rr = MV.rasgele(4); for (let i = 0; i < gn; i++) { gp[i * 3] = (rr() - .5) * 20; gp[i * 3 + 1] = rr() * 8; gp[i * 3 + 2] = 4 - rr() * 16; gr[i * 4] = gr[i * 4 + 1] = .9; gr[i * 4 + 2] = 1; gr[i * 4 + 3] = .55; gb[i] = .05 + rr() * .07; } gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gg.setAttribute('aR', new THREE.BufferAttribute(gr, 4)); gg.setAttribute('aB', new THREE.BufferAttribute(gb, 1)); y.kir = new THREE.Points(gg, y.pr.tm.material); y.kir.frustumCulled = false; g.add(y.kir); camKur(y);
    },
    yerles(y) { // ekran oranına göre diz
      const en = MV.en / MV.boy; if (y.oran === en) return; y.oran = en; y.sx = kis(en / 1.334, .50, 1.45); y.kg = 1; y.fx = en < 1 ? -.72 : FEZA[0] * kis(en / 1.334, .78, 1.5); y.YV = en < 1 ? DIK : YUVA.map(o => [o[0] * y.sx, o[1], o[2]]); y.gok.userData.u.uO.value = en; y.onL.material.uniforms.uO.value = y.onR.material.uniforms.uO.value = en;
      y.YV.forEach((o, i) => { const x = o[0], z = o[1]; e0.set(0, i * 1.3 % .5 - .25, 0); m4.compose(v0.set(x, PLUTON.h(x, z) + .02, z), q0.setFromEuler(e0), s0.set(o[2], o[2], o[2])); y.tepeAg.setMatrixAt(i, m4); y.tepeBuz.setMatrixAt(i, m4); }); y.tepeAg.instanceMatrix.needsUpdate = y.tepeBuz.instanceMatrix.needsUpdate = true;
      const kx = 7.4 * y.sx; y.kemer.position.set(kx, PLUTON.h(kx, -14) - .2, -14.2); y.kemer.scale.setScalar(1.25); y.yigin.position.set(y.fx - 1.15 * min(1, y.sx * 1.1), PLUTON.h(y.fx, 1.2) + .1, 1.25); y.fTepe.position.set(y.fx, PLUTON.h(y.fx, FEZA[1]) - .06, FEZA[1]);
      KAMERA.kur({ fov: 30, konum: GOZ, bak: [0, GOZ[1] - 1.45, 1], yay: 1.6 });
    },
    basla(y) {
      y.oran = 0; this.yerles(y); for (const o of y.kisi) { o.durum = 'yok'; o.grup.visible = false; o.din = 0; o.cikis = null; o.tutan = false; o.kalkan = false; o.kos = 0; o.gecVur = 0; o.gez = 0; o.dersli = false; o.kule = null; o.ez = 1; o.ezv = 0; o.yuva = -1; o.grup.rotation.set(0, 0, 0); govde(o, true); } for (const t of y.top) t.acik = false; for (const c of y.can) c.t = c.v = c.r = 0; for (const c of y.sacik) { c.t = 0; c.d.grup.visible = false; } devSifirla(y); y.dev.kaf = 0;
      Object.assign(y, { isabet: 0, atis: 0, kacan: 0, patlatilan: 0, sivanan: 0, coklu: 0, seri: 0, seriT: -9, dog: .1, olay: 0, tut: false, tutT: 0, guc: 0, dolu: false, atT: 0, fA: 0, fGul: 0, fSevin: 0, fYon: undefined, fD: 2.2, sonT: -1, silDendi: false, bilgiN: 0, balonVar: false, yuvaT: new Float32Array(YUVA.length), hediye: false, dolum: 1, doluT: -9, erken: 0, erT: -9, kay: 0, ipT: -9, ders: null, dersT: 0, hs: {}, hatN: 0, ilkler: {}, tunelYok: false, nis: null, puan: 0, dostN: 0, dostDendi: false, dostDendi2: false, ob: 0, ot: null, bosT: 0 });
      y.OL = [[[13, 'at'], [17, 'kos'], [20, 'dost'], [24, 'dalga'], [28, 'at'], [31, 'kule'], [35, 'dost'], [37, 'kos'], [41, 'at'], [44, 'kos'], [47, 'kule'], [50, 'dost'], [52, 'at'], [55, 'kos']],
        [[8, 'kos'], [12, 'at'], [15, 'dost'], [17, 'dalga'], [21, 'kos'], [23, 'at'], [26, 'kule'], [29, 'dost'], [31, 'kos'], [34, 'at'], [36, 'kos'], [39, 'dalga'], [41, 'dost'], [43, 'at'], [46, 'kule'], [49, 'kos'], [51, 'at'], [54, 'kos']],
        [[6, 'kos'], [9, 'at'], [12, 'dost'], [14, 'dalga'], [17, 'kos'], [19, 'at'], [22, 'kule'], [25, 'dost'], [27, 'kos'], [29, 'kos'], [31, 'at'], [34, 'dalga'], [36, 'dost'], [38, 'kos'], [40, 'at'], [43, 'kule'], [46, 'kos'], [47, 'dost'], [49, 'at'], [52, 'kos'], [54, 'kos']]][y.kademe]; y.plan = dersPlan(y); dersTakvim(y); for (const o of y.izL) o.t = 9;
      y.cam.acik = false; y.cam.c.style.display = 'none'; y.zu.uIsi.value = 0; y.gok.userData.u.uSev.value = 0; y.kalpAg.visible = false; for (const o of y.pr.L) o.t = 9; for (const o of y.pr.TL) o.t = 9; y.pr.tm.geometry.attributes.aR.array.fill(0); m4.makeScale(0, 0, 0); for (let i = 0; i < y.pr.L.length; i++) y.pr.a.setMatrixAt(i, m4);
      y.k.feza.grup.scale.setScalar(1.22); if (y.k.feza.kask) y.k.feza.kask(true); if (y.buyukBasla) { y.t = SURE - 5; y.olay = 99; y.isabet = y.puan = y.sayac = 14; }
    },
    goster(y) { cik(y, y.kisi[0], 1, 9); y.goS = 0; y.soyle('pluton_yap'); v2.set(yuvaX(y, 1), .9, -4.3); const e = KAMERA.ekran(v2), ex = e.x, ey = e.y; v2.set(y.fx + .6, 1.2, FEZA[1]); const b = KAMERA.ekran(v2); y.el([[b.x + 30, b.y], [kar(b.x, ex, .75), kar(b.y, ey, .75)]], { tur: 'firlat', sure: 1 }); },
    gosterBitti(y) { const o = y.kisi[0]; if (o.durum === 'dur') o.sure = o.t + 3.2; y.tut = false; y.guc = 0; },
    guncelle(y, dt) {
      if (y.yardim > .5) y.yardim = .5;                 // yardım sınırlı: gelişigüzel dokunan kendiliğinden kazanmasın
      if (y.oran !== MV.en / MV.boy) this.yerles(y); y.zu.uZ.value += dt; y.gok.userData.u.uT.value += dt;
      if (y.evre === 'goster') { y.goS += dt; if (y.goS > .32 && !y.gA) { y.gA = 1; y.tut = true; y.tutT = y.t; } if (y.goS > .85 && y.gA === 1) { y.gA = 2; y.guc = 0; orta(y.kisi[0], v2); const e = KAMERA.ekran(v2); at(y, { x: e.x, y: e.y, bx: e.x, by: e.y, vx: 0, vy: 0 }); y.isabet = y.puan = 0; y.sayac = 0; y.seri = 0; } } else { y.gA = 0;
        if (y.evre === 'oyun' && !y.bitmis) { yonet(y, dt); y.ilerle(min(1, (y.t - y.kay) / SURE)); if (y.t - y.kay > (Object.keys(y.plan).length ? 45 : 32) && !y.ders && !y.balonVar) { y.balonVar = true; const b = y.kesifBalonu([-2.1 * y.sx, 1.6, -4]); if (b) { b.hiz.set(.62 * y.sx, .16, 0); y.bal = b; } } const S = [[9, 'pluton_1'], [27, 'pluton_2'], [47, 'pluton_3']]; if (y.bilgiN < 3 && !y.ders && y.t - y.kay > S[y.bilgiN][0] + 6 * (y.kay > 0)) { const a = S[y.bilgiN++][1]; y.soyle(y.oynayis % 3 === 2 && a === 'pluton_2' ? 'pluton_4' : a); } } }
      if (y.evre === 'oyun' && y.elSon && y.t - (y.elT || 0) > 3) { v2.set(yuvaX(y, 1), .9, -4.3); const e = KAMERA.ekran(v2), ex = e.x, ey = e.y, b = elTop(y, v3); y.elSon = [[[b[0] + 20, b[1]], [kar(b[0], ex, .8), kar(b[1], ey, .8)]], { tur: 'firlat', sure: 1 }]; }   // eski dersin eli geri gelmesin
      y.imN = 0; if (y.evre === 'oyun' && !y.bitmis) { if (y.plan.dolum !== undefined) { const o = y.kisi[0].durum === 'dur' ? y.kisi[0] : y.kisi[3]; if (o.durum === 'yok') cik(y, o, bosYuva(y, [1, 0, 4]), 9); dersAc(y, 'dolum', o); } dersIlerle(y, dt); }
      kisiIlerle(y, dt); devIlerle(y, dt); toplarIlerle(y, dt); parcaIlerle(y, dt); sacikIlerle(y, dt); camIlerle(y, dt); fezaIlerle(y, dt); sonIlerle(y, dt);
      for (const c of y.can) { c.t = max(0, c.t - dt); c.v += -c.r * 90 * dt; c.v *= Math.exp(-2.2 * dt); c.r += c.v * dt; c.a.rotation.z = c.r * .5; }
      /* nişan halkası: parmak basılıyken seçilecek hedefi gösterir */
      let H = null; if (y.tut && !y.cam.acik && y.evre !== 'goster') { const p = GIRDI.p, s = sec(y, p.x, p.y, p.bx, p.by, p.vx, p.vy); H = s.o; if (H && H.can1) H = null; } y.nis = H;
      if (H && !(y.ders && y.ders.ad !== 'at' && !H.dost)) { if (H === y.dev) { v2.copy(H.grup.position); v2.x += (H.vx || 0) * .55; v2.y += 3; v2.z += 2; im(y, v2, 2.2, I_ALTIN, { kal: .09 }); } else { orta(H, v2); if (H.durum === 'kos') v2.x += onu(H); im(y, v2, H.dost ? 1.2 : 1.05, H.dost ? I_PEMBE : I_ALTIN); } }
      izIlerle(y, dt); for (let i = y.imN; i < y.im.length; i++) y.im[i].visible = false;
      /* gölgeler */
      let n = 0; const G = y.golge, ko = (x, z, r, a) => { if (n < 30) { m4.compose(v0.set(x, PLUTON.h(x, z) + .03, z), q0.identity(), s0.set(r, 1, r * (a || .6))); G.setMatrixAt(n++, m4); } }; for (let i = 0; i < YUVA.length; i++) ko(y.YV[i][0] + .2, y.YV[i][1] + .1, y.YV[i][2] * 1.75, .5); ko(y.fx + .2, FEZA[1] + .15, 1.8, .7); if (y.sonT > .3) ko(y.k.feza.grup.position.x, y.k.feza.grup.position.z, .9); for (const o of y.kisi) if (o.durum === 'kos' || o.durum === 'kutla' || o.durum === 'ucus') ko(o.grup.position.x, o.grup.position.z, .8); for (const t of y.top) if (t.acik && t.p.z > -14) ko(t.p.x, t.p.z, t.r * 1.5, .8); if (y.dev.acik && !y.dev.olu) ko(y.dev.grup.position.x, -9.2, 3.2, .6); G.count = n; G.instanceMatrix.needsUpdate = true;
      const kp = y.kir.geometry.attributes.position; for (let i = 0; i < kp.count; i++) { let a = kp.getY(i) - dt * (.18 + (i % 5) * .05); if (a < -.2) a = 8; kp.setY(i, a); kp.setX(i, kp.getX(i) + dt * .12 * sin(y.t + i)); } kp.needsUpdate = true;
      if (y.bitmis && y.sonT < 0) y.sonT = 0;
    },
    parmak(y, o) {
      if (o.tur === 'bas') {
        for (const t of y.top) if (t.acik && t.gelen && t.t > .25) { const e = KAMERA.ekran(t.p), r = max(56, t.r * min(1, .35 + t.t / t.T * 1.2) * ppu(y, t.p.z) + 34); if (Math.hypot(e.x - o.x, e.y - o.y) < r) { patlat(y, t); return; } }
        for (const c of y.sacik) if (c.t > 0 && c.t < 3.1) { const e = KAMERA.ekran(c.d.grup.position); if (Math.hypot(e.x - o.x, e.y - o.y) < 58) { c.t = 0; c.d.grup.visible = false; toz(y, c.d.grup.position, 8, .35, 3, ALTIN, 1); puan(y, 1, c.d.grup.position); return; } }
        if (y.cam.acik && !y.cam.dus) { y.siliyor = true; y.cam.son = null; camVur(y, o.x, o.y); if (!y.cam.dus) camSil(y, o.x, o.y); return; } y.siliyor = false; y.tut = true; y.dolu = false; y.tutT = y.t; y.guc = 0; y.k.feza.anim('pluton_kur', { guc: 0 });
      } else if (o.tur === 'surukle') { if (y.siliyor) camSil(y, o.x, o.y); else for (const t of y.top) if (t.acik && t.gelen && t.t > .25) { const e = KAMERA.ekran(t.p); if (Math.hypot(e.x - o.x, e.y - o.y) < max(48, t.r * ppu(y, t.p.z) + 20)) { patlat(y, t); y.tut = false; } } }
      else if (o.tur === 'birak') { if (y.siliyor) { y.siliyor = false; y.cam.son = null; return; } if (!y.tut) return; if (o.iptal) { y.tut = false; return; } if (y.cam.acik && !y.cam.dus) { y.tut = false; return; } at(y, { x: o.x, y: o.y, bx: GIRDI.p.bx, by: GIRDI.p.by, vx: o.vx, vy: o.vy }); }
    },
    /* deneme oynayıcısı: gerçek parmak yolundan (bas-sürükle-bırak) */
    oto(y, dt, kip) {
      const c = kip !== 'iyi'; y.ob -= dt; const P = y.op; if (P) { P.t += dt; const k = min(1, P.t / P.T); if (P.t > (P.bek || 0)) { const u = min(1, (P.t - (P.bek || 0)) / P.T); if (P.yol) { const n = P.yol.length - 1, i = min(n - 1, (u * n) | 0), f = u * n - i; GIRDI.sanal('surukle', kar(P.yol[i][0], P.yol[i + 1][0], f), kar(P.yol[i][1], P.yol[i + 1][1], f)); } else GIRDI.sanal('surukle', kar(P.x, P.hx, u), kar(P.y, P.hy, u)); if (u >= 1) { GIRDI.sanal('birak'); y.op = null; y.ob = c ? .3 + y.rnd() * .6 : .12; if (c && y.rnd() < .10) y.ob += 1.6; } } return; }
      if (y.ob > 0) return; const D = MV.en, B = MV.boy;
      if (y.cam.acik && !y.cam.dus) { if (y.cam.t < (c ? .8 : .3)) return; y.op = { t: 0, T: c ? 1.5 : .8, yol: [.36, .42, .50, .58, .66, .72].map((h, i) => [D * ((i % 2 ? .68 : .32) + (y.rnd() - .5) * .16), B * (h + (y.rnd() - .5) * .08)]) }; GIRDI.sanal('bas', D * .3, B * .35); return; }
      const gel = y.top.find(t => t.acik && t.gelen && t.t > (c ? .95 : .5)); if (gel && gel !== y.gor) { y.gor = gel; if (!c || y.rnd() > .42) { const e = KAMERA.ekran(gel.p); GIRDI.sanal('dokun', e.x + (c ? (y.rnd() - .5) * 60 : 0), e.y + (c ? (y.rnd() - .5) * 60 : 0)); y.ob = c ? .5 : .1; return; } }
      if (y.dolum < (c ? .85 : .9)) return; let L = []; adaylar(y, (o, x, yy) => { if (!o.can1 && (!o.dost || c && y.rnd() < .12) && (o === y.dev || o.t > (c ? .35 : .08) || o.durum !== 'cik')) L.push([o, x, yy]); }); if (!L.length) { y.gorT = 0; return; } y.gorT = (y.gorT || 0) + dt; if (y.gorT < (c ? .35 : .1)) return; y.gorT = 0; const h = L[(y.rnd() * L.length) | 0], yan = y.rnd() < (c ? .25 : .06); v2.set(y.fx + .6, 1.1, FEZA[1]); const e = KAMERA.ekran(v2), bx = e.x + 40, by = e.y, s = c ? 90 : 44, gec = c && h[0].durum === 'kos' && y.rnd() < .55 ? -h[0].kos * .55 * ppu(y, h[0].z) : 0, hx = h[1] + gec + (y.rnd() - .5) * s + (yan ? (y.rnd() < .5 ? -1 : 1) * B * .2 : 0), hy = h[2] + (y.rnd() - .5) * s, iri = h[0].kule || h[0] === y.dev && !c; y.op = { t: 0, T: c ? .2 : .13, x: bx, y: by, hx: kar(bx, hx, .8), hy: kar(by, hy, .8), bek: iri ? (c ? .5 : 1.0) : c ? .1 : .03 }; GIRDI.sanal('bas', bx, by);
    },
    bitir(y) { y.cam.acik = false; y.cam.c.style.display = 'none'; y.op = null; y.tut = false; },
    bosalt(y) { y.cam.c.remove(); y.kisi.forEach(o => { if (o.u && o.u.sil) o.u.sil(); }); },
    bilgi(y) { return { isabet: y.isabet, atis: y.atis, kacan: y.kacan, patlatilan: y.patlatilan, sivanan: y.sivanan, coklu: y.coklu, puan: y.puan, dostVur: y.dostN, erken: y.erken, ders: y.ders ? y.ders.ad : null, dersT: +(y.dersT || 0).toFixed(1), hatir: y.hatN, dev: y.dev && y.dev.acik ? y.dev.can : null, sonT: +(y.sonT || 0).toFixed(1) }; }
  });
})();
