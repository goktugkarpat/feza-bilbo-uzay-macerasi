/* Uçuş: gezegen seçmek. Feza roketi parmakla uçurur. Sahibi: ucus. Oyuncaklar ucus_oyuncak.js'te, bulut perdesi gecis.js'te.
   UCUS.ac(yer, {kalkis}) → Promise   uçuş sahnesi; yer: roketin yanında belireceği durak (kalkis: gezegenden fırlayarak çıkar)
   UCUS.kapat() · UCUS.acik · UCUS.suzulBas(ad) / UCUS.suzul(0..1)  iniş süzülüşü (GECIS çağırır) · UCUS.bilgi()
   Olaylar: yaklas{yer} uzaklas{yer} kuyruklu{evre} diziTamam   Bayrak: &x=98&y=4 (deneme: başlangıç yeri) &geziyor (oto yalnız gezer, inmez)
   Gezegenler büyüklüğüne göre arkada durur (roket hep önlerinden geçer); ekranda göründükleri yer d.gx, d.gy, yarıçapı d.gr (roketin z=0 düzleminde u). */
(function () {
  'use strict';
  var PI = Math.PI, B = UZAY.bayrak, V3 = THREE.Vector3, kis = MV.kis, yak = MV.yak, yum = MV.yum, BZ = 37, BOY = 3.7;
  /* ad, x, y, yarıçap, renk */
  var D = [['gunes', -4, 0, 13, '#ffb13a'], ['merkur', 22, 5, 1.7, '#c8b8a8'], ['venus', 34, -4.6, 2.6, '#f4b860'], ['dunya', 47.5, 3.2, 2.8, '#6fc4ff'], ['ay', 54.2, 6.8, 1.1, '#e6e4f8'], ['mars', 64, -4, 2.1, '#ff8a58'], ['jupiter', 98, 2.4, 6.2, '#f0b888'], ['saturn', 125, -2.6, 4.6, '#f8dc98'], ['uranus', 150, 2.6, 3.7, '#a0f0ec'], ['neptun', 168, -3.6, 3.6, '#6a9cff'], ['pluton', 185, 4.4, 1.15, '#ffd8e4']].map(function (a) {
    var d = { ad: a[0], x: a[1], y: a[2], r: a[3], renk: a[4], X: a[1], Y: a[2], gx: a[1], gy: a[2], gr: a[3], olcek: 1, hiz: 0, yakin: false, dol: 0, kilit: false, itme: { x: 0, y: 0, vx: 0, vy: 0 } };
    var pay = d.ad === 'saturn' ? 2 : 1.15; d.R = d.ad === 'gunes' ? 23 : d.r * 1.054 / (1 - pay / 37 * d.r); d.Z = -(d.R * pay + 2); if (d.ad === 'gunes') d.X = -17.5; return d; });
  var BY = {}; D.forEach(function (d) { BY[d.ad] = d; });
  var G = null, R = { x: 52, y: 2, vx: 0, vy: 0, aci: PI / 2, hiz: 0, gok: 0, gokT: 0, sars: 0, nabiz: 0, serbest: true, binek: null, pilot: null, yakin: null, hy: null, sevinc: 0, bas: false }, K = { x: 52, y: 0, bx: 0, by: 0, z: BZ }, GO = { x: 0, y: 0, en: 27, boy: 20 };
  var rok = null, rG = null, rI = null, t = 0, bosta = 0, acik = false, kurSoz = null, parmak = { x: 0, y: 0, dx: 0, dy: 0 }, hal = null, cikis = null, bekleyenParca = [], parcaT = 0, onerilen = null, ilkEl = 0, egim = 0, tutD = null, tutT = 0, tutX = 0, tutY = 0, elD = 0, durus = 0, ders = null, inT = 0, inN = 0, ez = 0, ezH = 0, roll = 0, sonAci = 0, sicakT = 0, buz = null, durT = 0, enAz = { en: 19, boy: 20 }, kA = [0, 0, BZ], bA = [0, 0, 0], kH = { konum: kA, bak: bA, sure: 0 }, cz = BZ;
  function cal(a, o) { UO.cal(a, o); }

  /* ---------- kurulum ---------- */
  function yedekRoket() {
    var p = [[0, .5], [.05, .47], [.12, .36], [.17, .2], [.18, .02], [.16, -.16], [.11, -.3], [0, -.31]].map(function (a) { return new THREE.Vector2(a[0], a[1]); }).reverse(), g = new THREE.Group(), m = MV.parca(new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(28), 28), MV.boya({ yum: .1, isl: .8, desen: 'c=mix(R(250,246,255),R(255,138,30),smoothstep(.24,.25,p.y)); c=mix(c,R(255,95,150),smoothstep(-.2,-.21,p.y));' }), 1.5); g.add(m);
    var c = MV.parca(new THREE.SphereGeometry(.09, 20, 14), MV.boya({ renk: '#7fd8ff', isl: 1 }), 1.2); c.position.set(0, .1, .13); g.add(c); return { grup: g, alev: function () { }, guncelle: function () { }, tak: function () { } };
  }
  async function kur() {
    G = new THREE.Group(); G.name = 'ucus'; G.visible = false; SAHNE.sahne.add(G); var isik = new V3(-1, .42, .62);
    for (var i = 0; i < D.length; i++) { var d = D[i]; try { d.g = GEZEGEN.olustur(d.ad, { yaricap: d.R, kalite: MV.pc ? 1 : .8 }); d.g.grup.position.set(d.X, d.Y, d.Z); if (d.ad !== 'gunes') d.g.isik(isik); G.add(d.g.grup); } catch (e) { UZAY.hata('uçuş gezegen ' + d.ad, e); } await MV.nefes(); }
    await UO.kur(G, D); await MV.nefes(); halkaKur(); buzKur(); await MV.nefes();
    rG = new THREE.Group(); rI = new THREE.Group(); rG.add(rI); G.add(rG); var kr = KAYIT.roket();
    try { rok = window.ROKET && ROKET.olustur({ boya: kr.boya, parca: kr.parca }); } catch (e) { UZAY.hata('roket', e); } rok = rok || yedekRoket(); rI.add(rok.grup); await MV.nefes(); if (MV.hazir && MV.isitParca) try { await MV.isitParca(G); } catch (e) { UZAY.hata('uçuş ısıtma', e); }
  }
  /* yakındaki gezegenin çevresinde dönen ışık halkası: rengi kademe, içi iniş yüklenmesi */
  function halkaKur() {
    hal = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: { value: 0 }, uA: { value: 0 }, uD: { value: 0 }, uR: { value: 4 }, uC: { value: new THREE.Color('#ffb070') } },
      vertexShader: 'varying vec2 vQ; uniform float uR; void main(){ vQ=position.xy*(uR+1.2); gl_Position=projectionMatrix*modelViewMatrix*vec4(vQ,0.,1.); }',
      fragmentShader: 'precision highp float; varying vec2 vQ; uniform float uT,uA,uD,uR; uniform vec3 uC; void main(){ float l=length(vQ), an=atan(vQ.y,vQ.x), n=floor(uR*4.2+.5), s=fract((an/6.2832)*n+uT*.35); float e=abs(l-uR); float kes=smoothstep(.10,.16,s)*smoothstep(.72,.66,s); float a=smoothstep(.15,.09,e)*kes; float g=smoothstep(.55,0.,e); g=g*g*.30; float dl=fract(.25-an/6.2832); float d=step(dl,uD)*step(.001,uD); float dA=smoothstep(.30,.22,e)*d; vec3 c=mix(uC,vec3(1.),.25); vec3 r=(c*a+uC*g)*uA; r=mix(r,vec3(1.,.93,.55),dA); float o=max(a*uA,dA); gl_FragColor=vec4(r,o*.9);\n#include <colorspace_fragment>\n}' }));
    hal.renderOrder = -1; hal.frustumCulled = false; hal.visible = false; G.add(hal);
  }
  /* Plüton'un buz uykusu */
  function buzKur() {
    var d = BY.pluton, g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: 0 } }, vertexShader: 'varying vec3 vP,vN,vG; void main(){ vP=position; vN=normalMatrix*normal; vec4 m=modelViewMatrix*vec4(position,1.); vG=m.xyz; gl_Position=projectionMatrix*m; }',
      fragmentShader: 'precision highp float; varying vec3 vP,vN,vG; uniform float uT,uC; void main(){ vec3 n=normalize(cross(dFdx(vG),dFdy(vG))), g=normalize(-vG); float fr=1.-abs(dot(n,g)), l=dot(n,vec3(-.48,.7,.53)); vec3 c=mix(vec3(.18,.42,.9),vec3(.62,.93,1.),smoothstep(-.2,.7,l)); c=mix(c,vec3(1.),step(.86,l)*.8); float s=smoothstep(.93,1.,sin(dot(vP,vec3(3.,5.,2.))*2.+uT*1.4)); c+=s*.35; float k=smoothstep(.05,.0,abs(sin(vP.x*7.+sin(vP.y*9.)*1.3)))*uC; c=mix(c,vec3(1.,.95,.6),k); gl_FragColor=vec4(c,clamp(.42+fr*.5+k,0.,.96));\n#include <colorspace_fragment>\n}' }));
    buz = new THREE.Group(); buz.add(m); buz.m = m; buz.position.set(d.X, d.Y, d.Z); buz.scale.setScalar(d.R * 1.32); m.renderOrder = 2; G.add(buz);
  }
  MV.plutonBuz = null;

  /* ---------- aç / kapat ---------- */
  function hazirMi() { return kurSoz || (kurSoz = kur().catch(function (e) { UZAY.hata('uçuş kurulum', e); })); }
  async function ac(yer, o) {
    o = o || {}; await hazirMi(); if (window.YER && YER.simdi) YER.kapat(); if (window.GIRIS && GIRIS.kapat) try { GIRIS.kapat(); } catch (e) { UZAY.hata('GIRIS.kapat', e); }
    acik = UCUS.acik = true; G.visible = true; var d = BY[yer] || BY.dunya, yan = d.ad === 'pluton' ? -1 : 1, ilk = !KAYIT.son() && !KAYIT.toplam();
    R.x = d.x + yan * (d.r + 2.4); R.y = kis(d.y * .5 - 1, -7, 7); if (!yer || ilk && !o.kalkis) { R.x = 51.2; R.y = -.6; } if (B.x != null) { R.x = +B.x; R.y = +B.y || 0; } R.vx = R.vy = 0; R.aci = o.kalkis ? (yan > 0 ? .5 : PI - .5) : PI / 2 - .5; R.pilot = R.binek = tutD = null; elD = durus = 0; R.serbest = true; R.elle = false; R.muaf = 0; R.sars = R.nabiz = 0; R.gokT = 0; K.bx = K.by = 0; bosta = 0; sicakT = 0; yavasla = 0;
    D.forEach(function (q) { q.kilit = false; q.dol = 0; q.yakin = false; q.olcek = 1; q.hiz = 0; }); R.yakin = null; d.kilit = !!o.kalkis || yer === d.ad; d.yakin = !!o.kalkis;   /* kalkışta adı yeniden söylenmesin */ K.x = R.x; K.y = R.y * .6; K.z = bazZ(); cz = K.z;
    KAMERA.kur({ fov: 30, konum: [K.x, K.y, K.z], bak: [K.x, K.y, 0], enAz: enAz, uzak: 500 }); SAHNE.sahne.fog = null; gokTema(true); if (window.GOK && GOK.goster) GOK.goster(true);
    rG.visible = true; cikis = null; if (o.kalkis) { cikis = { t: -.3, d: d, hx: R.x, hy: R.y }; R.serbest = false; R.x = d.x; R.y = d.y; }
    gorunus(); UO.iz(0, R, true); GIRDI.dinle(girdi); onerilenBul(); parcaT = bekleyenParca.length ? 1.7 : 0; if (parcaT === 0 && rok.guncel) rok.guncel(KAYIT.roket());
    ilkEl = ilk ? 1.0 : 0; UZAY.git ? UZAY.git(o.kalkis ? 'kalkis' : 'ucus') : OLAY.emit('durum', 'ucus'); if (window.MUZIK && MUZIK.calis) { MUZIK.calis('ucus'); if (MUZIK.yogun) MUZIK.yogun(0); }
    ders = ilk ? { e: 0, t: 0, n: 0 } : null; inT = inN = 0; if (!ilk && o.kalkis) UO.soyle(Math.random() < .5 ? 'donus1' : 'donus2', { gecik: .8, oncelik: 1 });
    sahneAdim(1 / 60);
  }
  function kapat() { if (!acik) return; acik = UCUS.acik = false; G.visible = false; GIRDI.dinle(null); if (window.ARAYUZ && ARAYUZ.elBitir) ARAYUZ.elBitir(); R.pilot = R.binek = null; suz = null; }
  function bazZ() { return MV.boy < 520 ? 30 : BZ; }
  var sonTema = '', temaT = 0;
  function gokTema(hemen) { var d = null, m = 1e9; D.forEach(function (q) { if (q.ad === 'ay') return; var a = Math.abs(q.x - R.x) - (q.ad === 'gunes' ? 14 : 0); if (a < m) { m = a; d = q; } }); if (d && d.ad !== sonTema && window.GOK && GOK.tema || hemen) { sonTema = d.ad; try { GOK.tema(d.ad, hemen ? 0 : 2.5); } catch (e) { UZAY.hata('gök tema', e); } } }
  function onerilenBul() { var e = null, m = 1e9; D.forEach(function (d) { if (d.ad === 'gunes' || d.kilit || !KAYIT.acik(d.ad)) return; var n = KAYIT.yer(d.ad).oyun * 30 + Math.abs(d.x - R.x); if (n < m) { m = n; e = d; } }); onerilen = e; }

  /* ---------- parmak ---------- */
  function dunyaya(x, y) { parmak.x = K.x + (x / MV.en - .5) * GO.en; parmak.y = K.y - (y / MV.boy - .5) * GO.boy; }
  function girdi(o) {
    if (!acik || suz) return; R.elle = true; bosta = 0; ilkEl = 0; dunyaya(o.x, o.y);
    if (o.tur === 'bas') { if (window.ARAYUZ && ARAYUZ.elBitir) ARAYUZ.elBitir(); R.pilot = null; tutD = gezegenBul(parmak.x, parmak.y); tutT = .25; tutX = o.x; tutY = o.y; elD = 0; if (R.hiz < 4 && !R.binek) { cal('fuu', { guc: .35 }); ezH -= 3; } UO.toz(2, parmak.x, parmak.y, 1, 0, 0, 1.5, '#ffffff', .35); if (cikis) cikis.t = 9; }
    if (o.tur === 'surukle' && Math.hypot(o.x - tutX, o.y - tutY) > (R.pilot && R.pilot.tut ? 100 : 30)) { if (R.pilot && R.pilot.tut) R.pilot = null; tutX = o.x; tutY = o.y; tutD = gezegenBul(parmak.x, parmak.y); tutT = .4; }   // sürükleme gezegenin üstünde DURURSA hedef odur; parmak dururken altından geçen gezegen sayılmaz
    if (o.tur === 'dokun') dokun(parmak.x, parmak.y);
  }
  function gezegenBul(x, y) { var e = null, m = 1e9; D.forEach(function (d) { if (d.ad === 'gunes') return; var u = Math.hypot(d.gx - x, d.gy - y); if (u < Math.max(d.gr * 1.1, 1.9) && u < m) { m = u; e = d; } }); return e; }
  function dokun(x, y) {
    var oy = UO.dokun(x, y, R), d = gezegenBul(x, y); if (oy && !(d && Math.hypot(d.gx - x, d.gy - y) < d.gr)) return;   // gezegenin önünden geçen uydu dokunuşu çalmasın: hem uydu seker hem iniş başlar
    if (d) { d.g.kipirt(1); cal('boing', { hiz: 1.5 - d.r * .09, guc: .7 }); UO.patla(x, y, 8, [d.renk, '#ffffff'], 8, .8); R.pilot = { d: d, t: 0 }; d.kilit = false; onKur(d); return; }
    if (Math.hypot(BY.gunes.gx - x, BY.gunes.gy - y) < BY.gunes.gr) { BY.gunes.g.kipirt(1); cal('sicak'); UO.soyle('gunes_1'); UO.patla(x, y, 16, ['#ffd23a', '#ff8a1e', '#fff2b0'], 10, 1.2); return; }
    UO.patla(x, y, 6, ['#fff2b0', '#bfe8ff'], 5, .7); R.pilot = { x: x, y: y, t: 0 };
  }

  /* ---------- iniş süzülüşü (GECIS sürer) ---------- */
  var suz = null, yavasla = 0, kalis = 0;
  function suzulBas(ad) { var d = BY[ad]; suz = { d: d, x: R.x, y: R.y, a: R.aci, kx: K.x, ky: K.y, kz: cz, yan: R.vy >= 0 ? 1 : -1, k: 0, dx: 1, dy: 0, dal: 0 }; var l = Math.hypot(d.gx - R.x, d.gy - R.y); if (l > .3) { suz.dx = (d.gx - R.x) / l; suz.dy = (d.gy - R.y) / l; } if (l < d.gr * .7) { suz.dx = 1; suz.dy = 0; suz.yan = 1; } R.serbest = false; R.pilot = R.binek = null; GIRDI.dinle(null); if (window.ARAYUZ && ARAYUZ.elBitir) ARAYUZ.elBitir(); d.g.kipirt(.8); onKur(d); }
  function onKur(d) { if (window.YER && YER.hazirla && !YER.simdi && !B.geziyor && KAYIT.acik(d.ad)) { var s = YER.hazirla(d.ad); if (s && s.then) s.then(function (y) { if (y && y.grup && !y.isindi && !y.silindi && MV.isitParca) { y.isindi = true; y.isinma = MV.isitParca(y.grup).catch(function (e) { UZAY.hata('ön ısıtma', e); }); } }); } }
  function suzul(k) { if (suz) suz.k = k; }
  function in_(d) {
    if (suz || (window.GECIS && GECIS.acik)) return; d.dol = 0; if (d.ad === 'pluton' && !KAYIT.acik('pluton')) return; cal('yildiz'); UO.patla(d.gx, d.gy, 20, [d.renk, '#ffffff', '#ffd23a'], 14, 1.1);
    if (B.geziyor) { d.kilit = true; R.pilot = null; return; } if (window.YER && YER.in) YER.in(d.ad); else if (window.GECIS) GECIS.inis(d.ad);
  }

  /* ---------- roketin hareketi ---------- */
  function surus(dt) {
    var p = GIRDI.p, ax, ay, h, hx, hy, l, d, i; R.bas = !!(p && p.basili) && R.serbest; if (R.bas) { dunyaya(p.x, p.y); bosta = 0; R.hy = parmak.y; if (Math.random() < dt * 22) UO.toz(Math.random() < .5 ? 0 : 1, parmak.x + (Math.random() - .5), parmak.y + (Math.random() - .5), 1, 0, 0, .5, '#fff0b8', .5); } else R.hy = null;
    if (R.binek) { bosta = 0; if (ilkEl > 0) ilkEl = 0; var yn = R.binek.vx > 0 ? 1 : -1; R.x = yak(R.x, R.binek.x + yn * .3, 14, dt); R.y = yak(R.y, R.binek.y + 1.45, 14, dt); R.vx = R.binek.vx; R.vy = 0; R.hiz = 21; R.gokT = Math.max(R.gokT, .3); don(yn > 0 ? .08 : PI - .08, 9, dt); return; }
    if (R.bas && tutD && !R.pilot && (tutT -= dt) <= 0) { d = tutD; tutD = null; d.g.kipirt(.6); d.kilit = false; onKur(d); R.pilot = { d: d, t: 0, tut: true }; }   // gezegenin üstüne basılı tutmak: hedef o gezegendir, kamera kaysa da
    if (R.pilot) {
      var q = R.pilot, tx = q.d ? q.d.gx : q.x, ty = q.d ? q.d.gy : q.y; q.t += dt; ax = tx - R.x; ay = ty - R.y; l = Math.hypot(ax, ay) || 1; h = Math.min(q.d ? 26 : 15, l * 3.2 + (q.d ? 2 : 0)); var yk = q.d ? Math.sin(Math.min(1, q.t) * PI) * .5 : 0; hx = ax / l * h - ay / l * h * yk; hy = ay / l * h + ax / l * h * yk; i = 1 - Math.exp(-6 * dt); R.vx += (hx - R.vx) * i; R.vy += (hy - R.vy) * i;
      if (q.d && l < (q.d.ad === 'pluton' && !KAYIT.acik('pluton') ? 2 : q.d.gr + 1.4) && (q.t > .35 || l < 1)) { R.pilot = null; R.x += R.vx * dt; R.y += R.vy * dt; if (q.d.ad === 'pluton' && !KAYIT.acik('pluton')) buzKikir(); else in_(q.d); return; } if (!q.d && (l < .8 || q.t > 2) || q.t > 4) R.pilot = null;
    } else if (R.bas) { // ivmeyle parmağa uç: yavaşken daha çevik, dönerken savrulur
      ax = parmak.x - R.x; ay = parmak.y - R.y; l = Math.hypot(ax, ay); h = Math.min(R.gokT > 0 ? 20 : 16, l * 1.9); if (l < .35) h = 0; hx = l ? ax / l * h : 0; hy = l ? ay / l * h : 0; ax = hx - R.vx; ay = hy - R.vy; l = Math.hypot(ax, ay); i = Math.min(l, 34 * dt); if (l > 1e-4) { R.vx += ax / l * i; R.vy += ay / l * i; }
    } else { i = Math.exp(-.9 * dt); R.vx *= i; R.vy *= i; }
    /* çekim: yanından geçerken yolunu büker, durana dokunmaz */
    h = Math.hypot(R.vx, R.vy); if (!R.pilot) for (i = 1; i < D.length; i++) { d = D[i]; ax = d.gx - R.x; ay = d.gy - R.y; l = Math.hypot(ax, ay); var m = d.gr * 2.2 + .8; if (l < m && l > .4) { var g = 5 * (1 - l / m) * 1.6 * Math.min(1, h / 6) * (R.bas ? .75 : 1); if (g > 5) g = 5; R.vx += ax / l * g * dt; R.vy += ay / l * g * dt; } }
    /* Güneş: sıcak rüzgâr geri üfler */
    d = BY.gunes; ax = Math.max(6, R.x - d.gx); ay = R.y - d.gy; l = Math.hypot(ax, ay) || 1; sicakT -= dt; m = Math.max(-1, l - d.gr); if (m < 4.6) { g = (4.6 - m) * 16; R.vx += ax / l * g * dt; R.vy += ay / l * g * dt; R.sars = Math.min(1, R.sars + dt * 3); if (Math.random() < dt * 40) UO.toz(3, R.x + (Math.random() - .5), R.y + (Math.random() - .5), .7, 8 + Math.random() * 4, (Math.random() - .5) * 5, .7 + Math.random() * .6, Math.random() < .5 ? '#ffb060' : '#ffe0b0', .7); if (m < 3 && sicakT <= 0) { sicakT = 6; R.vx += ax / l * 17; R.vy += ay / l * 17; R.pilot = null; cal('sicak'); cal('hop'); d.g.kipirt(.7); UO.soyle('gunes_hop', { oncelik: 2 }); ezH -= 7; duygu('saskin', 1.5); } }
    /* sınırlar: yumuşak yay */
    if (R.x < 3) { R.x = 3; if (R.vx < 0) R.vx = 6; } if (R.x > 194) R.vx -= (R.x - 194) * 14 * dt; if (R.y > 10.5) R.vy -= (R.y - 10.5) * 22 * dt; if (R.y < -10.5) R.vy -= (R.y + 10.5) * 22 * dt;
    R.x += R.vx * dt; R.y += R.vy * dt; if (R.y > 12.4) { R.y = 12.4; if (R.vy > 0) R.vy = 0; } if (R.y < -12.4) { R.y = -12.4; if (R.vy < 0) R.vy = 0; } R.hiz = Math.hypot(R.vx, R.vy);
    if (R.hiz > 1.1) don(Math.atan2(R.vy, R.vx), 4 + R.hiz * .45, dt); else don(PI / 2 - .32 + Math.sin(t * .9) * .12, 1.3, dt);
  }
  function tepki(a) { if (rok && rok.tepki) rok.tepki(a); }
  function duygu(a, n) { if (rok && rok.duygu) rok.duygu(a, n); }
  R.tepki = tepki; R.duygu = duygu;
  function don(a, h, dt) { var f = Math.atan2(Math.sin(a - R.aci), Math.cos(a - R.aci)); R.aci += f * (1 - Math.exp(-h * dt)); }

  function gezegenler(dt) {
    var i, d, l, yk = null, m = 1e9; for (i = 0; i < D.length; i++) {
      d = D[i]; var f = cz / (cz - d.Z); d.gx = K.x + (d.g.grup.position.x - K.x) * f; d.gy = K.y + (d.g.grup.position.y - K.y) * f; d.gr = d.R * f * d.olcek; d.gor = Math.abs(d.gx - K.x) < GO.en * .5 + d.gr * (d.ad === 'saturn' || d.ad === 'uranus' ? 2.6 : 1.8) + 1; d.g.grup.visible = d.gor;
      if (!d.gor) { if (d.yakin) uzak(d); d.dol = 0; continue; }
      if (d.ad !== 'gunes') { l = Math.hypot(d.gx - R.x, d.gy - R.y); var e = l - d.gr; if (!d.yakin && e < 3.4 && R.serbest) { d.yakin = true; if (ders && ders.e < 2) d.adBek = true; else OLAY.emit('yaklas', { yer: d.ad }); d.g.kipirt(.25); d.hiz += .9; if (d.r > 1.5 || d.ad === 'ay' || d.ad === 'pluton') cal('ding', { hiz: 1.5 - d.r * .12, guc: .6 }); } else if (d.yakin && e > 4.6) uzak(d); if (d.yakin && l - d.gr < m) { m = l - d.gr; yk = d; }
        inisDene(d, l, dt); }
      var hd = d.yakin ? (d.r < 2 ? 1.3 : 1.12) : 1; if (d === onerilen && !d.yakin) hd += .05 * Math.max(0, Math.sin(t * 2.4)); d.hiz += (hd - d.olcek) * 90 * dt; d.hiz *= Math.exp(-8 * dt); d.olcek += d.hiz * dt; d.g.grup.scale.setScalar(d.olcek * (d.g.grup.userData.o0 || 1));
      d.g.grup.position.y = d.Y + (d.ad === 'gunes' ? 0 : Math.sin(t * .6 + i * 2) * .22); d.g.parla(d.yakin ? .2 + d.dol * .6 : d === onerilen ? .35 + .35 * Math.sin(t * 2.4) : 0); d.g.guncelle(dt, t);
      if (d === onerilen && !d.yakin && Math.random() < dt * 5) { l = Math.random() * 6.28; UO.toz(1, d.gx + Math.cos(l) * d.gr * 1.15, d.gy + Math.sin(l) * d.gr * 1.15, .5, 0, .4, .9, '#fff0b0', .8, { don: 2 }); }
    }
    if (yk !== R.yakin) kalis = 0; R.yakin = yk; if (yk && R.serbest && !yk.kilit && R.hiz < 9 && !R.binek) { var o0 = kalis; kalis += dt; if (o0 < .6 && kalis >= .6) onKur(yk); }   // yanında oyalanınca durak önden hazırlanır: iniş perdesi kısa kalsın
    yakinHalka(yk, dt);
    /* Plüton buzu */
    var P = BY.pluton, acikP = KAYIT.acik('pluton'), uyku = !acikP || (!KAYIT.yer('pluton').oyun && !P.uyandi); buz.visible = uyku && P.gor; if (buz.visible) { buz.position.copy(P.g.grup.position); buz.m.material.uniforms.uT.value = t; buz.m.material.uniforms.uC.value = acikP ? .6 + .4 * Math.sin(t * 5) : 0; var tt = buz.tit = Math.max(0, (buz.tit || 0) - dt * 1.2); buz.rotation.set(t * .1, t * .16, Math.sin(t * 40) * tt * .25); buz.scale.setScalar(P.R * 1.34 * P.olcek * (1 + .02 * Math.sin(t * 1.6)));
      if (!acikP && Math.random() < dt * 1.6) UO.toz(2, P.gx + 1, P.gy + 1.2, .6, .5, .9, .4 + Math.random() * .3, '#cfeeff', 1.4, { sur: .2 });
      if (acikP && P.yakin && R.serbest) { P.uyandi = true; cal('buz'); cal('patla'); cal('kutla', { guc: .7 }); P.g.kipirt(1.4); UO.patla(P.gx, P.gy, 40, ['#bdf0ff', '#ffffff', '#8fc8ff', '#ffd8e4'], 15, 1.3); for (i = 0; i < 12; i++) UO.toz(3, P.gx, P.gy, .6, Math.cos(i) * 7, Math.sin(i) * 7, 1.1, '#e4f8ff', .8); UO.toz(2, P.gx, P.gy, .5, 0, 0, 8, '#ffffff', .7); } }
  }
  function buzKikir() { var P = BY.pluton; if (buz.tit > .5) return; buz.tit = 1; P.kilit = true; cal('buz', { guc: .7 }); cal('gulme', { hiz: 1.3 }); P.g.kipirt(.6); UO.patla(P.gx, P.gy, 12, ['#bdf0ff', '#ffffff'], 9, .8); var a = Math.atan2(R.y - P.gy, R.x - P.gx); R.vx = Math.cos(a) * 11; R.vy = Math.sin(a) * 11; R.pilot = null; UO.soyle('pluton_uyku'); }
  function uzak(d) { d.yakin = false; d.kilit = false; d.dol = 0; OLAY.emit('uzaklas', { yer: d.ad }); if (d === onerilen || !onerilen) onerilenBul(); }
  function inisDene(d, l, dt) {
    var ic = Math.max(d.gr * 1.05, 2.1), P = GIRDI.p,   // gezegenin kıyısına değmek yeter
      yanB = R.serbest && !R.binek && !R.pilot && !R.bas && R.elle && !d.kilit && !(cikis) && l < d.gr + 1.7 && R.hiz < 6 && d === R.yakin,   // yanında parmağını bırakan inmek istiyor
      istek = R.serbest && !R.binek && !R.pilot && l < ic && (R.bas ? Math.hypot(parmak.x - d.gx, parmak.y - d.gy) < Math.max(d.gr, 2) : !d.kilit && R.elle && R.hiz < 6 && Math.abs(d.gr) > 0) || yanB;   // kalkıştan sonra hiç dokunulmadıysa çekim roketi kendiliğinden geri indirmesin
    if (R.bas && l > d.gr * 1.1 + .6) d.kilit = false; if (d.kilit) istek = false; if (istek && d.ad === 'pluton' && !KAYIT.acik('pluton')) return buzKikir();
    if (istek) { if (d.dol === 0) { cal('yukselen', { guc: .5 }); onKur(d); } d.dol = Math.min(1, d.dol + dt / (R.bas ? .45 : .8)); if (Math.random() < dt * 50) { var a = Math.random() * 6.28, h = d.gr + 1; UO.toz(0, d.gx + Math.cos(a) * h, d.gy + Math.sin(a) * h, .5, -Math.cos(a) * h * 1.6, -Math.sin(a) * h * 1.6, .55, d.renk, .5, { sur: 0 }); } if (d.dol >= 1) in_(d); } else d.dol = Math.max(0, d.dol - dt * 2.5);
  }
  var KAD = ['#ffb27a', '#e2ecff', '#ffd23a'], hy = null;
  function yakinHalka(d, dt) {
    var u = hal.material.uniforms, k = d && !suz ? 1 : 0; if (d) hy = d; u.uA.value = yak(u.uA.value, k, 8, dt); u.uT.value += dt; if (!hy) return; hal.visible = u.uA.value > .02; var kd = KAYIT.yer(hy.ad).kademe, r = hy.gr + .75 + (1 - u.uA.value) * 1.5;  u.uR.value = r; u.uD.value = hy.dol; u.uC.value.set(KAD[kd]); hal.position.set(hy.gx, hy.gy, -.9);
    var Yl = KAYIT.yer(hy.ad).yildiz[kd], tm = hy.ad === 'pluton' && !KAYIT.acik('pluton') ? 0 : 1; for (var i = 0; i < 3; i++) { var a = PI / 2 + (1 - i) * Math.min(.55, 1.5 / r), o = yum(.15 * i, .5 + .15 * i, u.uA.value) * .62 * tm; if (hy.gy + r + .8 > K.y + GO.boy * .5 - 1.4) a = -a; UO.kazanilan(i, hy.gx + Math.cos(a) * (r + .15), hy.gy + Math.sin(a) * (r + .15) + Math.sin(t * 3 + i) * .06, 0, o * (i === 1 ? 1.2 : 1), i < Yl, Math.sin(t * 2 + i) * .5); }
  }

  /* ---------- her adım ---------- */
  function sahneAdim(dt) {
    t += dt; bosta += dt; R.gokT = Math.max(0, R.gokT - dt); R.gok = yak(R.gok, R.gokT > 0 ? 1 : 0, 6, dt); R.sars = Math.max(0, R.sars - dt * 2.2); R.nabiz = Math.max(0, R.nabiz - dt * 5); R.sevinc = Math.max(0, R.sevinc - dt); R.muaf = Math.max(0, R.muaf - dt);
    var o = 1, rz = .1, dz = bazZ();
    if (cikis) { var c = cikis; c.t += dt; var k = kis(c.t / 1.15, 0, 1), e = 1 - Math.pow(1 - k, 3), d = c.d; R.x = MV.kar(d.gx, c.hx, e); R.y = MV.kar(d.gy, c.hy, e) + Math.sin(k * PI) * 1.4; R.hiz = 14 * (1 - k) + 1; var y0 = c.hx > d.gx ? 1 : -1; don(y0 > 0 ? .3 + k * .9 : PI - .3 - k * .9, 9, dt); o = .25 + .75 * e; dz = bazZ() * (.72 + .28 * yum(0, 1, k)); if (Math.random() < dt * 40) UO.toz(3, R.x - Math.cos(R.aci) * o * 1.4, R.y - Math.sin(R.aci) * o * 1.4, .4, (Math.random() - .5) * 3, (Math.random() - .5) * 3, .8, d.renk, .6); if (k >= 1) { cikis = null; R.serbest = true; R.muaf = 2.5; duygu('mutlu', 1.5); R.vx = y0 * 2.5; R.vy = 1; if (UZAY.git) UZAY.git('ucus'); } }
    else if (!suz) surus(dt);
    /* kamera: yalnız kayar */
    if (suz) { var s = suz, p = s.k, g = s.d, e2 = yum(0, .82, p), gz = g.g.grup.position, sz = gz.z + g.R * .8, yy = Math.sin(e2 * PI) * Math.min(2.6, g.gr * .9) * s.yan, nx = MV.kar(s.x, gz.x, e2) - yy * s.dy, ny = MV.kar(s.y, gz.y, e2) + yy * s.dx, ox = nx - R.x, oy = ny - R.y; R.x = nx; R.y = ny; rz = MV.kar(.1, sz, e2 * e2); o = MV.kar(1, g.R / 11, yum(.05, .75, p)) * (1 - yum(.78, .86, p));
      if (Math.hypot(ox, oy) > .015) don(Math.atan2(oy, ox), 9, dt); R.hiz = p < .35 ? 12 : 0; R.gokT = 0; if (!s.dal && p > .78) { s.dal = 1; g.g.kipirt(1); cal('fuu', { guc: .6 }); for (var i = 0; i < 12; i++) UO.toz(3, gz.x, gz.y, sz + 1, Math.cos(i * .52) * g.R * 1.3, Math.sin(i * .52) * g.R * 1.3, g.R * .3, g.renk, .6); }
      var q = yum(.08, 1, p); K.x = MV.kar(s.kx, gz.x, yum(0, .7, p)); K.y = MV.kar(s.ky, gz.y, yum(0, .7, p)); cz = MV.kar(s.kz, gz.z + g.R * 2.1, q); }
    else { var bk = 2.6; K.bx = yak(K.bx, kis(R.vx * .27, -4, 4) * (R.binek ? .4 : 1), 1.7, dt); K.by = yak(K.by, kis(R.vy * .16, -2, 2), 1.7, dt); K.x = yak(K.x, kis(R.x + K.bx, 11, 187), R.binek ? 6 : bk, dt); var ky = kis((R.y + K.by) * .62, -5.4, 5.4); if (R.yakin && R.yakin.gr < 3 && !R.binek) ky = kis(ky, R.yakin.gy - GO.boy * .2, Math.max(ky, R.yakin.gy - GO.boy * .2)); K.y = yak(K.y, Math.min(ky, 7), bk, dt); K.z = yak(K.z, dz, cikis ? 20 : 3, dt); var B0 = 2 * K.z * Math.tan(PI / 12), as = MV.en / MV.boy; cz = K.z * Math.max(1, enAz.en / (B0 * as), (MV.boy < 520 ? 16 : enAz.boy) * .98 / B0 * (cikis ? .7 : 1)); }
    GO.boy = 2 * cz * Math.tan(PI / 12); if (suz) GO.boy = 2 * suz.kz * Math.tan(PI / 12); GO.en = GO.boy * MV.en / MV.boy; GO.x = K.x; GO.y = K.y; kA[0] = bA[0] = K.x; kA[1] = bA[1] = K.y; kA[2] = cz; bA[2] = cz - 20; KAMERA.enAz(null); KAMERA.hedef(kH);
    gezegenler(dt); UO.guncelle(dt, t, R, GO); roket(dt, o, rz); temaT -= dt; if (temaT <= 0 && !suz) { temaT = .5; gokTema(); }
    if (suz || cikis) return;
    if (parcaT > 0) { parcaT -= dt; if (parcaT <= 0) { bekleyenParca.forEach(function (a) { try { if (rok.tak) rok.tak(a); } catch (e) { UZAY.hata('parça', e); } }); bekleyenParca.length = 0; cal('tak'); cal('kutla', { guc: .5 }); UO.patla(R.x, R.y, 24, ['#ffd23a', '#ffffff', '#ff8a1e'], 11, 1); UO.toz(2, R.x, R.y, .5, 0, 0, 6, '#ffe27a', .6); ezH += 9; R.sevinc = 2; } }
    if (ilkEl > 0 && UZAY.durumu === 'ucus' && !(window.GECIS && GECIS.acik)) { ilkEl -= dt; if (ilkEl <= 0) dersSoyle(); }
    dersAdim(dt);
    if (elD > 0 && (elD -= dt) <= 0) elDokun(onerilen || R.yakin); durus = R.yakin && R.hiz < 2.5 && !R.bas && !R.binek && !R.pilot ? durus + dt : 0; if (durus > 4 && !ders && !B.oto && !(ilkEl > 0 || elD > 0)) { durus = -6; bosta = 0; elDokun(R.yakin); }
    if (bosta > (ders ? 6.5 : 7) && !R.binek && !B.oto) { bosta = 0; dersSoyle(); }
  }
  /* ilk uçuş dersi: söz ve el BİRLİKTE başlar; gezegen adı söz bitene dek bekler (e: 0 bekliyor · 1 söz istendi · 2 söylendi) */
  function dersSoyle() { if (!ders) { elGoster(); return; } ders.n++; ders.t = 0; ders.el = false; ders.ist = true; if (ders.e < 1) ders.e = 1; /* önce 'gezdir' + sürükleyen el, sonra 'gezegene dokun' + dokunan el; sırayla sürer. Çocuk uçmayı öğrendiyse hemen iniş ipucu */ ders.in = R.elle || ders.n % 2 === 0; if (ders.n > 6 || !UO.soyle(ders.in ? 'ucus_in' : 'ucus_ilk', { oncelik: 3, omur: 6, hemen: true })) { if (ders.n > 6) dersEl(); } }
  function dersEl() { if (!ders || ders.el) return; ders.el = true; if (!acik || suz || R.bas || R.binek) return; bosta = 0; if (ders.in) { elDokun(onerilen || R.yakin || BY.dunya); return; } elGoster(); elD = 1.9; }
  function dersBitti() { if (!ders) return; ders.e = 2; ders.ist = false; D.forEach(function (d) { if (d.adBek) { d.adBek = false; if (d.yakin && acik && !suz) OLAY.emit('yaklas', { yer: d.ad }); } }); }
  function dersAdim(dt) {
    if (ders) { ders.t += dt; if (ders.ist && !ders.el && ders.t > 4) dersEl(); if (ders.e < 2 && ders.t > 9) dersBitti(); }
    var y = R.yakin; if (!y || !R.elle || R.binek || R.pilot || y.dol > 0 || inN > 2 || KAYIT.toplam() || !KAYIT.acik(y.ad)) { inT = Math.min(inT, 0); return; } inT += dt;
    if (inT > 3 && !(ders && ders.e < 2)) { inT = -9; inN++; UO.soyle('ucus_in', { omur: 3 }); if (!R.bas) { bosta = 0; elDokun(y); } }   // yaklaştı ama inmedi: nasıl inileceğini söyle, göster
  }
  OLAY.on('soz', function (v) { if (!ders || !v || v.anahtar !== 'ucus_ilk' && !(v.anahtar === 'ucus_in' && ders.in)) return; if (v.evre === 'basla') dersEl(); else dersBitti(); });
  function elDokun(d) { if (!d || !window.ARAYUZ || !ARAYUZ.el) return; ARAYUZ.el([[(kis(d.gx, K.x - GO.en * .4, K.x + GO.en * .4) - K.x) / GO.en * MV.en + MV.en / 2, MV.boy / 2 - (kis(d.gy, K.y - GO.boy * .36, K.y + GO.boy * .36) - K.y) / GO.boy * MV.boy]], { tur: 'dokun', sure: .8, tekrar: 2 }); }   // iniş: gezegene dokun
  function elGoster() { var d = onerilen || BY.dunya; if (!window.ARAYUZ || !ARAYUZ.el) return; var ex = function (x, y) { return [(x - K.x) / GO.en * MV.en + MV.en / 2, MV.boy / 2 - (y - K.y) / GO.boy * MV.boy]; }, a = ex(R.x, R.y), b = ex(kis(d.gx, K.x - GO.en * .4, K.x + GO.en * .4), kis(d.gy, K.y - GO.boy * .36, K.y + GO.boy * .36)); var ux = b[0] - a[0], uy = b[1] - a[1], uz = Math.sqrt(ux * ux + uy * uy) || 1, bs = Math.min(uz * .4, 1.7 / GO.boy * MV.boy); a[0] += ux / uz * bs; a[1] += uy / uz * bs; /* iz Feza'nın yüzünden geçmesin */ ARAYUZ.el([a, b], { tur: 'surukle', sure: 1.6 });
    if (ders && !R.elle && !R.binek) { var gx = d.gx - R.x, gy = d.gy - R.y, gl = Math.hypot(gx, gy) || 1, m = Math.min(4, gl - d.gr - 2.6); if (m > .8) R.pilot = { x: R.x + gx / gl * m, y: R.y + gy / gl * m, t: -.3 }; } }   // ilk gösterişte roket de elin peşinden gider

  /* ---------- roketin görünüşü: yatış, esneme, alev ---------- */
  function gorunus() { roket(1 / 60, cikis ? .25 : 1, .1); }
  function roket(dt, o, z) {
    var da = Math.atan2(Math.sin(R.aci - sonAci), Math.cos(R.aci - sonAci)) / Math.max(dt, .004); sonAci = R.aci; roll = yak(roll, kis(-da * .12, -.45, .45), 7, dt); var sola = Math.cos(R.aci); egim = yak(egim, sola < -.1 ? 1 : sola > .1 ? 0 : egim > .5 ? 1 : 0, 6, dt);
    ezH += (-240 * ez - 13 * ezH) * dt; ez = kis(ez + ezH * dt, -.3, .3); var uz = 1 + ez + Math.min(.07, R.hiz * .0045) + R.nabiz * .05, sl = R.sars * Math.sin(t * 46) * .05;
    rG.position.set(R.x, R.y + (R.hiz < 1.5 && R.serbest ? Math.sin(t * 1.8) * .12 : 0), z); rG.rotation.z = R.aci - PI / 2 + sl; rG.scale.setScalar(BOY * o); rI.scale.set(1 / Math.sqrt(uz), uz, 1 / Math.sqrt(uz)); rI.rotation.y = roll + (sola < 0 ? -.08 : .08) + (R.sevinc > 0 ? yum(1.4, .2, R.sevinc) * 6.2832 : 0);
    var a = suz || cikis ? 1 : R.binek ? 1 : R.pilot ? .9 : R.bas ? .35 + .65 * Math.min(1, R.hiz / 13) : Math.min(.45, .08 + R.hiz * .04); if (rok.alev) rok.alev(a); if (rok.guncelle) rok.guncelle(dt, t); if (window.SES && SES.surekli && (R.hiz > 2 || R.bas)) SES.surekli('roket', { guc: .12 + .4 * a, hiz: .8 + R.hiz * .025 });
    if (R.hiz > 4 && o > .6 && Math.random() < dt * (10 + R.hiz * 1.6)) { var c = Math.cos(R.aci), s = Math.sin(R.aci), kz = (Math.random() - .5) * .7; UO.toz(Math.random() < .4 ? 1 : 0, R.x - c * 1.95 - s * kz, R.y - s * 1.95 + c * kz, z - .3, R.vx * .15 - c * 3 + (Math.random() - .5) * 2, R.vy * .15 - s * 3 + (Math.random() - .5) * 2, .4 + Math.random() * .5, R.gok > .5 ? ['#ff5fa8', '#ffd23a', '#5fe08a', '#4fc0ff'][Math.random() * 4 | 0] : Math.random() < .5 ? '#ffd23a' : '#ff8a5a', .6 + Math.random() * .5, { don: 4 }); }
  }

  /* ---------- oto gezen (deneme) ---------- */
  var OT = { t: 0, i: 0, bas: false, L: ['ay', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun', 'venus', 'merkur'], x: 0, y: 0 };
  if (B.oto) OLAY.on('oyunBitti', function (v) { if (OT.L[OT.i % OT.L.length] === v.yer) OT.i++; if (KAYIT.acik('pluton') && OT.L.indexOf('pluton') < 0) OT.L.splice(OT.i % OT.L.length, 0, 'pluton'); });
  function oto(dt) {
    if (suz || cikis || (window.GECIS && GECIS.acik)) { OT.bas = false; return; } OT.t += dt; var d = BY[OT.L[OT.i % OT.L.length]], hx = d.gx, hy = d.gy; if (B.geziyor && Math.hypot(d.gx - R.x, d.gy - R.y) < d.gr + 2.5) { OT.i++; return; }
    if (Math.abs(hx - R.x) > 9) { hy = kis(hy * .4 + Math.sin(t * 1.1) * 6, -8, 8); hx = R.x + (hx > R.x ? 9 : -9); } OT.x = yak(OT.x || K.x, hx, 5, dt); OT.y = yak(OT.y, hy, 5, dt); var px = kis(((OT.x - K.x) / GO.en + .5) * MV.en, 40, MV.en - 40), py = kis((.5 - (OT.y - K.y) / GO.boy) * MV.boy, 40, MV.boy - 70); if (!OT.bas) { OT.bas = true; GIRDI.sanal('bas', px, py); } else GIRDI.sanal('surukle', px, py);
  }

  OLAY.on('acildi', function () { setTimeout(hazirMi, 500); });   // giriş oynanırken arkada hazırlanır
  OLAY.on('parca', function (p) { if (p && p.ad) bekleyenParca.push(p.ad); });
  var UCUS = window.UCUS = { acik: false, ac: ac, kapat: kapat, suzulBas: suzulBas, suzul: suzul, R: R, D: D,
    bilgi: function () { return { x: +R.x.toFixed(2), y: +R.y.toFixed(2), hiz: +R.hiz.toFixed(1), yakin: R.yakin && R.yakin.ad, binek: !!R.binek, kuyruklu: UO.K.var }; } };
  UZAY.sistem('ucus', { sira: 20, guncelle: function (dt) { if (!acik || !dt) return; if (B.oto) oto(dt); sahneAdim(dt); } });
})();
