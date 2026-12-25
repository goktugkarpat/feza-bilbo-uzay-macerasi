/* AY: "Dev Zıplayış". Feza trambolinde KENDİLİĞİNDEN zıplar; gökteki basamaklara tırmanır: uzay aracı, uydu, kristalli kaya, uykucu balina, bulutsu, halkalı gezegencik, kuyruklu yıldız, altın trambolin. Sahibi: ay.
   TEK HAREKET: Feza parmağın altına gelir (dokunmak da sürüklemek de olur). Zamanlama yok. Zıplayış kendiliğinden büyür (toplanan yıldız hızlandırır); dev zıplayışta altın halkalı basamağın üstüne gelen oraya konar, gelmeyen yumuşakça bir alta iner ve hemen yeniden dener.
   İlk iki oyunda ilk dev zıplayışta zaman durur, el gösterir ve çocuk Feza'yı getirene dek bekler; dokunmayan ilerlemez. Mor taş ilk oyunda yok.
   Basamak i'nin bezi y = i*KAT, x = o.X[i]. o.y dünyadaki ayak yüksekliği, o.ky bastığı basamak, o.hd parmağın gösterdiği x. Sahne: yer_ay_2.js (AY2). */
(function () {
  'use strict';
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, sqrt = Math.sqrt;
  function kis(x, a, b) { return x < a ? a : x > b ? b : x; } function yum(a, b, x) { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); } function yak(a, b, h, dt) { return a + (b - a) * (1 - Math.exp(-h * dt)); }
  var G = 8.3, DUSME = 11, BOY = 2.5, YARI = 3.1, KAT = 8.2, SONKAT = 8, KX = [0, 2.5, -2.3, 2.5, -2.4, 2.4, -2.5, 2.4, -.2], ILK = 4.2, ASIM = 3.2;
  var HEDEF = [[60, 244, 292], [60, 230, 282], [60, 268, 326]];        // sayaç: toplanan yıldız + süper + yeni basamak
  var ARTIS = [1.25, 1.1, 1.0], YILDIZ = [.32, .27, .24];              // bir zıplayışın kendiliğinden büyümesi, toplanan her yıldızın eklediği
  var KAY = [[0, 0, .15, .2, .3, .35, .4, .45, .2], [0, .3, .5, .6, .7, .8, .9, 1.0, .5], [0, .5, .8, 1.0, 1.1, 1.2, 1.3, 1.4, .8]], KAYH = [.7, .9, 1.1];   // basamakların kayması, hızı
  var TOL = [2.3, 2.05, 1.85], BOS = 1.2;                               // üstüne inme payı: parmağını kullanana geniş, dokunmayana dar
  var YAY = .24, SURE = 76, ODUL = 12;

  /* ---------- hareketler (kanallar: iskelet.js) ---------- */
  function hareketler() {
    if (!window.HAREKET || !HAREKET.ekle || HAREKET.liste.ay_cik) return; var E = HAREKET.ekle;
    E('ay_cik', { sure: 1, dongu: true, uzay: true, gec: .16, f: function (h, p, t, v) { var g = kis(v.vy || 0, 0, 1), s = sin(t * 9) * .06; h.rx = .28; h.ry = .55 + .42 * g; h.rz = .2; h.lx = .55 - .2 * g; h.ly = .2 - .75 * g + s; h.lz = .1 - .3 * g; h.alz = -.12 - .25 * g; h.arz = -.2 - .35 * g + s; h.aly = -.98; h.ary = -.86; h.alp = h.arp = .7; h.alx = .1; h.arx = -.1; h.bpit = -.3 * g; h.gul = 1; h.cene = .45; h.kas = .6; h.ez = .05 * g; } });
    E('ay_suz', { sure: 2.4, dongu: true, uzay: true, gec: .3, f: function (h, p, t) { var a = p * 2 * PI; h.lx = h.rx = .84; h.ly = .3 + .16 * sin(a); h.ry = .3 + .16 * sin(a + .5); h.lz = h.rz = .2; h.alx = .34; h.arx = -.34; h.aly = -.86 + .06 * sin(a); h.ary = -.86 - .06 * sin(a); h.alz = .18 * cos(a); h.arz = -.18 * cos(a); h.rol = .05 * sin(a); h.gul = 1; h.cene = .25; h.kas = .5; h.yanak = .6; } });
    E('ay_uzan', { sure: 1, dongu: true, uzay: true, gec: .15, f: function (h, p, t) { var s = sin(t * 14) * .05; h.lx = h.rx = .3; h.ly = .92 + s; h.ry = .92 - s; h.lz = h.rz = .25; h.low = h.row = .6; h.aly = -.8; h.alz = -.3; h.arz = .12; h.bpit = -.5; h.gul = .7; h.cene = .5; h.kas = .9; } });
    E('ay_in', { sure: 1, dongu: true, uzay: true, gec: .22, f: function (h, p, t, v) { var s = sin(t * 17) * .09; h.lx = h.rx = .68; h.ly = .62 + s; h.ry = .62 - s; h.lz = h.rz = -.05; h.aly = h.ary = -.78; h.alz = .3; h.arz = .2; h.alx = .16; h.arx = -.16; h.alp = h.arp = -.25; h.bpit = .06; h.gzy = -.5; h.gul = .8; h.cene = .3; h.kas = .7; } });
    E('ay_top', { sure: 1, dongu: true, uzay: true, gec: .08, bak: false, hile: false, f: function (h) { h.lx = h.rx = .22; h.ly = h.ry = -.5; h.lz = h.rz = .62; h.aly = h.ary = -.36; h.alz = h.arz = .5; h.gpit = .4; h.bpit = .25; h.gul = 1; h.cene = .6; h.kirp = .15; h.yanak = 1; } });
    E('ay_popo', { sure: 1, dongu: true, uzay: true, gec: .1, f: function (h, p, t) { var s = sin(t * 26) * .12; h.lx = h.rx = .7; h.ly = .55 + s; h.ry = .55 - s; h.lz = h.rz = .15; h.aly = h.ary = -.18; h.alz = .82; h.arz = .74; h.alx = .25; h.arx = -.25; h.alp = h.arp = -.6; h.pit = -.18; h.gul = .5; h.cene = .95; h.kas = 1; h.sas = 1; } });
    E('ay_bas', { sure: 1, dongu: true, gec: .05, f: function (h, p, t, v) { var g = v.g || 0; h.ky = -.17 * g; h.lx = h.rx = .5; h.ly = h.ry = -.35 - .3 * g; h.lz = h.rz = -.35 * g; h.gpit = .28 * g; h.bpit = -.3 * g; h.ez = -.22 * g; h.alx = .22; h.arx = -.22; h.gul = .9; h.kas = .4; h.kirp = .5 * g; } });
    E('ay_carp', { sure: 1, dongu: true, uzay: true, gec: .06, bak: false, f: function (h, p, t) { var s = sin(t * 22) * .2; h.lx = h.rx = .85; h.ly = .3 + s; h.ry = .3 - s; h.alx = .5; h.arx = -.5; h.aly = h.ary = -.75; h.alz = s; h.arz = -s; h.cene = .8; h.sas = 1; h.kas = 1; h.gul = -.1; h.kirp = .3; } });
    E('ay_dunya', { sure: 3, dongu: true, uzay: true, gec: .35, hile: false, f: function (h, p, t) { var s = sin(p * 2 * PI) * .03; h.lx = h.rx = .56; h.ly = h.ry = .86 + s; h.lz = h.rz = .1; h.low = h.row = .5; h.alx = .28; h.arx = -.28; h.aly = -.85; h.ary = -.72; h.arz = .25; h.alz = -.1; h.rol = s; h.gul = 1; h.cene = .55; h.kas = .8; h.yanak = 1; } });
  }

  var S = null;
  function canli(o) { return o.bos < 3; }                                // parmak son 3 sn içinde ekrandaydı
  function inisSuresi(y, vy) {                                        // bu yükseklik ve hızla beze kaç sn
    if (y <= 0) return 0; var t = 0; if (vy > -DUSME) { var s = (vy + DUSME) / G, yy = y + vy * s - G * s * s / 2; if (yy <= 0) return (vy + sqrt(vy * vy + 2 * G * y)) / G; t = s; y = yy; } return t + y / DUSME;
  }
  function basX(y, i, t) { return KX[i] + KAY[y.kademe][i] * sin(t * KAYH[y.kademe] + i * 1.7); }
  function yuk(v) { return v * v / (2 * G); } function hizi(h) { return sqrt(2 * G * h); }

  var Y = {
    renk: { perde: '#8f88c4', gok: '#140d38' }, muzik: 'ay', karakter: ['feza', 'bilbo'], sure: 80, uzay: true, hedefler: k => { const L = HEDEF[k], b = UZAY.bayrak.zor, z = MV.kis(b != null ? b : KAYIT.yer('ay').zor, -2, 6), c = 1 + z * (z < 0 ? .03 : .008); return L.map((h, i) => i ? Math.round(h * c) : h); },
    async kur(y) { hareketler(); if (!window.AY2) await MV.betik('src/yer_ay_2.js'); S = await AY2.kur(y); y.S = S; },
    basla: function (y) {
      var o = y.o = { t: 0, faz: 'ucus', kat: 0, enKat: 0, ky: 0, mx: 0, ox: 0, hx: 0, x: 0, z: 0, vx: 0, y: 2.2, vy: 0, guc: hizi(ILK), h: ILK, gec: false, vardi: false, rokT: 0, yayT: 0, ucus: 0, dizi: 0, ust: 0, tk: 9, takla: 0, taklaYon: 'sag', taklaN: 0, taklaTop: 0, carp: 0, dusT: 0, donus: 0, donYon: 1, topla: 0, son: 0, sonT: 0, km: { b: 4.7, bv: 0, u: 1 }, yavas: 1, bitti: false, balonT: 22 + 8 * y.rnd(), balon: false, poz: {}, ogren: 0, hd: null, bos: 99, sa: 0, ucT: 0, itme: 0, hemen: true, gos: 0, sup: 0, soz: 0, sozT: 0, katT: [0], yil: 0, X: KX.slice(), katS: 0, aday: false, iska: 0 };
      var KY = window.KAYIT ? KAYIT.yer('ay') : { oyun: 0, yildiz: [0, 0, 0] }; o.yeni = KY.oyun < 2; o.taslar = y.kademe > 0 || KY.oyun > 0; o.dk = { in: o.yeni || !KY.yildiz[y.kademe], tas: KY.oyun < 3 || !KY.yildiz[y.kademe] }; o.ders = null; o.dersS = -9;
      y.oyna = (y.oyna || 0) + 1;
      if (MV.q.has('buyuk')) { o.t = o.sa = SURE - 2; o.kat = 5; o.ky = o.kat * KAT; o.y = o.ky + 2.2; o.mx = o.x = KX[5]; }
      AY2.sifirla(y, o); kamera(y, o, 0, true); var f = y.k.feza; if (f) { f.grup.visible = true; f.kask && f.kask(true); f.duygu('mutlu'); }
      AY2.diz(y, o, 3); y.ilerle(0);
    },
    goster: function (y) { var o = y.o; y.gosterHiz = 1; o.gos = 1; },     // ilk zıplayış: el sürükler, Feza elin altında gider ve ilk basamağa konar
    gosterBitti: function (y) { var o = y.o; o.gos = 0; o.hd = null; y.elBitir(); },
    guncelle: function (y, dt) {
      var o = y.o, k = 1; if (!o) return; parmakIzle(y, o, dt);
      k = ders(y, o, dt); if (o.son === 3) k = o.sonFaz && o.y > TEPE - 7 ? .34 : 1;
      o.yavas = yak(o.yavas, k, k < o.yavas ? (o.ders ? 40 : 14) : 9, dt); if (o.ders && k < .05) o.yavas = k; var d = dt * o.yavas; o.t += d; if (o.bos < 8 || o.son === 3) o.sa += d; else y.t -= dt;   // dokunulmazken süre durur: oyun çocuğu bekler
      for (var i = 0; i <= SONKAT; i++) o.X[i] = o.son === 3 && o.sonFaz === 0 ? o.X[i] : basX(y, i, o.t); oyna(y, o, d, dt); kamera(y, o, dt); AY2.guncelle(y, o, o.ders ? max(d, dt * .5) : d, dt); poz(y, o, d);
    },
    parmak: function (y, p) {
      var o = y.o; if (!o || o.son >= 3) return; o.bos = 0;
      if (p.tur === 'bas' || p.tur === 'surukle') o.hd = parmakX(o, p.x, p.y);
      else if (p.tur === 'dokun') { if (o.faz === 'ucus' && !o.ders) tepki(y, o); }
      else if (p.tur === 'kaydir') { if (o.faz === 'ucus' && o.tk > .6 && !o.ders) taklaAt(y, o, p.yon); }
    },
    bitir: function (y) { if (S) AY2.sus(y); },
    bosalt: function (y) { if (S) AY2.bosalt(y); S = null; },
    oto: function (y, dt, kip) { oto(y, dt, kip); },
    bilgi: function (y) { var o = y.o || {}; return { ayT: +(o.t || 0).toFixed(1), yukseklik: +(o.y || 0).toFixed(1), kat: o.kat, enKat: o.enKat, katT: (o.katT || []).join(' '), ucus: o.ucus, topla: o.topla, iska: o.iska, sup: o.sup, ders: o.ders && o.ders.ad, bos: +o.bos.toFixed(1), son: o.son, taklaN: o.taklaTop }; }
  };

  /* ---------- parmak: Feza parmağın altına gelir ---------- */
  function parmakX(o, px, py) { return kis(KAMERA.duzlem(px, py, o.z).x, -4.6, 4.6); }
  function parmakIzle(y, o, dt) {
    var p = window.GIRDI && GIRDI.p; if (p && p.basili && !o.gos && o.son < 3 && o.hd !== null) { o.hd = parmakX(o, p.x, p.y); if (o.bos > 0) o.bos = min(o.bos, .01); } else { o.bos += dt; if (o.bos > 3 && !o.gos) o.hd = null; }
    if (o.cekK !== o.enKat) { o.cekK = o.enKat; o.yanlis = 0; } if (o.yanlis >= 3 && canli(o) && !o.gos && o.son < 1) o.hd = o.X[o.aday ? o.kat : min(SONKAT, o.kat + 1)];   // uğraşıp yetişemeyen çocuğu basamak kendine çeker
  }
  function tepki(y, o) {                                              // dokunuşun süsü: fırıl fırıl dönüş + kıvılcım
    y.cal('topla', { guc: .45, nota: (o.tn = ((o.tn || 0) + 1) % 6) }); AY2.kivilcim(o.x, o.y + BOY * .6, 5); if (o.donus <= 0 && !o.takla && !o.carp && !o.rokT) { o.donus = 1; o.donYon = -o.donYon; }
  }
  function taklaAt(y, o, yon) { if (o.rokT > 0 || o.takla > 0 || o.carp > 0) return; o.takla = 1; o.donus = 0; o.taklaYon = yon; o.taklaS = .5; y.cal('fuu', { guc: .7, hiz: 1.15 }); }   // yalnız süs, bedeli yok

  /* ---------- ders: zaman durur, el doğrusunu yapar; çocuk Feza'yı altın halkanın üstüne getirene dek bekler ---------- */
  function ders(y, o, gdt) {
    var D = o.ders, g, ok, c = o.y + BOY / 2; if (o.son === 3 || o.faz !== 'ucus') { if (D) dersBit(y, o, false); return 1; }
    if (!D) {
      if (o.rokT > 0 || o.rokGel || o.carp > 0 || o.gos) return 1;
      if (o.aday && o.vy < 2 && o.y - o.ky > 1.2 && !uygun(y, o, .8) && (o.dk.in || o.bos > 5)) { dersBas(y, o, 'in', o.X[o.kat], o.ky); elHedef(y, o, o.kat); if (o.dk.in && window.ANLATICI && ANLATICI.dikkat) ANLATICI.dikkat('ay', { yine: true }); o.dk.in = false; }
      else if (o.vy > 1 && !o.gec && !o.aday) { g = S.gok[0]; if (g.var && g.ders === 1 && g.y - c < 3.3 && g.y > c) { o.dk.tas = false; g.ders = 2; var i = g.x > 0 ? -1 : 1; dersBas(y, o, 'tas', g.x + 2.7 * i, c); elYol(y, o.x, c - 1, g.x + 2.7 * i, c - 1); y.soyle('ay_tas'); } }
      return o.ders ? .01 : 1;
    }
    D.t += gdt; if (canli(o) && (D.bas = (D.bas || 0) + gdt) > 2.8) o.yanlis = 9; if (D.ad === 'in') { D.x = o.X[o.kat]; ok = uygun(y, o, .75); } else ok = abs(o.x - S.gok[0].x) > 1.9;
    if ((D.elT = (D.elT || 0) + gdt) > 5 && o.bos > 4) { D.elT = 0; if (D.ad === 'in') elHedef(y, o, o.kat); }
    if (ok && D.t > .35 || D.ad === 'tas' && D.t > 5) { dersBit(y, o, ok); return 1; } return .01;
  }
  function uygun(y, o, k) { return abs(o.x - o.X[o.kat]) < pay(y, o) * k; }
  function pay(y, o) { return canli(o) || o.gos ? TOL[y.kademe] + .5 * min(1, y.yardim || 0) : BOS; }
  function dersBas(y, o, ad, x, yy) { o.ders = { ad: ad, t: 0, x: x, y: yy }; }
  function dersBit(y, o, ok) { var D = o.ders; o.ders = null; o.dersS = o.t; y.elBitir(); if (D.ad === 'tas') { S.gok[0].v = (S.gok[0].x > o.x ? 1 : -1) * 2.2; } if (ok) { y.cal('yildiz', { nota: 4 }); AY2.kivilcim(o.x, o.y + 1.2, 18); if (window.ANLATICI && ANLATICI.dersBitti) ANLATICI.dersBitti(); } }
  var EV = null; function px(x, yy, z) { EV = EV || new THREE.Vector3(); var e = KAMERA.ekran(EV.set(x, yy, z || 0)); return [e.x, e.y]; }
  function elHedef(y, o, i) { if (!window.ARAYUZ || !ARAYUZ.el) return; ARAYUZ.el(function () { var a = o.y - .5; return [px(o.x, a, o.z), px(o.X[i], a, o.z)]; }, { tur: 'surukle', sure: 1.3 }); y.elSon = null; }
  function elYol(y, x0, y0, x1, y1) { y.el([new THREE.Vector3(x0, y0, 1), new THREE.Vector3(x1, y1, 1)], { tur: 'surukle', sure: 1.0 }); y.elSon = null; }
  function goster(y, o, gdt) {                                        // gösterme: tek parmak Feza'nın hemen altında, ikisi birlikte halkaya kayar
    if (!o.elGos && window.ARAYUZ && ARAYUZ.el) { o.elGos = true; ARAYUZ.el(function () { return [px(o.x, o.y - .5, o.z)]; }, { tur: 'tut', sure: 30 }); y.elSon = null; }
    o.gosT = (o.gosT || 0) + gdt; o.hd = o.X[1] * yum(.75, 1.75, o.gosT);
  }

  /* ---------- oyun adımı ---------- */
  function oyna(y, o, dt, gdt) {
    if (o.donus > 0) o.donus = max(0, o.donus - dt * 2.6); if (o.uzanT > 0) o.uzanT -= dt; if (o.dusT > 0) o.dusT -= dt;
    if (o.son === 3) return buyuk(y, o, dt, gdt); if (o.gos) goster(y, o, gdt);
    o.mx = o.X[o.kat]; yatay(y, o, dt, gdt);
    if (o.faz === 'yay') { o.yayT += dt; var u = o.yayT / o.yayS; o.y = o.ky - o.derinH * sin(PI * min(1, u)); if (u >= 1) firlat(y, o); return; }
    if (o.takla > 0) { o.takla -= dt / o.taklaS; if (o.takla <= 0) { o.takla = 0; o.taklaN++; o.taklaTop++; y.cal('topla', { nota: 3 + o.taklaN }); AY2.taklaBitti(y, o); } }
    if (o.carp > 0) o.carp = max(0, o.carp - dt);
    var ust = o.kat < SONKAT ? (o.kat + 1) * KAT : 1e9;
    if (o.rokT > 0) { o.rokT += dt; o.vy = yak(o.vy, 9, 9, dt) + G * dt; o.gec = true; }   // roketin elinde: bir üst basamağa taşır
    o.vy = max(-DUSME, o.vy - G * dt); o.y += o.vy * dt;
    if (o.y > ust + .15 && o.gec) { o.kat++; o.ky = ust; o.gec = false; o.aday = true; AY2.gecti(y, o); if (o.rokT > 0) { o.rokT = 0; o.rokGel = true; o.vy = hizi(ASIM - .3); } }
    o.tk = o.gec ? 9 : inisSuresi(o.y - o.ky, o.vy); o.denk = o.aday && (o.rokGel || abs(o.x - o.X[o.kat]) < pay(y, o));
    /* üst basamağın önünden geçer, içinden değil */
    var on = o.y + BOY > ust - 2.2 && o.y < ust || o.dusT > 14.0; o.z = yak(o.z, on ? 2.7 : 0, on ? 7 : 5, dt);
    if (o.vy < 0 && !o.tepe && !o.gec) { o.tepe = true; tepe(y, o); }
    AY2.carpisma(y, o, dt);
    if (o.y <= o.ky && o.vy < 0 && !o.gec) { if (o.aday && !o.denk) iskala(y, o); else degdi(y, o); }
    y.ilerle((o.enKat + (o.kat === o.enKat ? min(.9, o.h / KAT * .8) : 0)) / SONKAT); sozler(y, o, dt);
  }
  function yatay(y, o, dt, gdt) {                                      // gerçek zamanla: zaman dururken de parmağı anında izler
    var hv = o.gec || o.aday, X = o.X[o.kat], h = o.hd, x0 = o.x; o.itme = yak(o.itme, 0, 4, gdt);
    if (o.rokT > 0 || o.rokGel) h = o.X[o.aday ? o.kat : min(SONKAT, o.kat + 1)];
    else if (hv) { if (h === null) h = o.x; else if (o.aday && canli(o)) { var e = X - h, m = TOL[y.kademe] + .9; if (abs(e) < m) h += e * .55 * yum(3, -3, o.vy); } }   // yakına getirene basamak kendini çeker
    else { var l = 1.6 + 1.5 * (o.faz === 'yay' ? 0 : yum(.15, .9, o.tk)); h = h === null ? X : kis(h, X - l, X + l); }
    o.x = kis(yak(o.x, h + o.itme, o.hd === null && !(o.rokT > 0) ? 4 : 15, gdt), -4.9, 4.9); o.ox = o.x - X; var v = (o.x - x0) / max(gdt, .004); o.vx = yak(o.vx, kis(v, -7, 7), 12, gdt);
  }

  function iskala(y, o) {                                              // basamağın yanından geçti: bir alta iner, hemen yeniden dev zıplayış
    o.aday = false; o.rokGel = false; o.kat--; o.ky -= KAT; o.iska++; o.vy = -8; o.carp = .7; o.dusT = 15; o.hemen = true; o.takla = 0; o.tepe = true; o.dizi = 0; if (canli(o)) o.yanlis = (o.yanlis || 0) + 1; if (canli(o) && ++o.ust >= 2) { o.ust = 0; o.dk.in = true; }
    y.tokezle(); y.cal('fuu', { hiz: .7, guc: .8 }); if (canli(o)) { AY2.neden(o, o.X[o.kat + 1], o.ky + KAT); y.cal('gulme', { guc: .5 }); }
  }
  function degdi(y, o) {
    if (o.aday) { var tam = !o.rokGel && !o.gos && abs(o.x - o.X[o.kat]) < .8; o.vardi = true; o.aday = false; o.rokGel = false; o.ust = 0; if (tam) { o.dizi++; o.sup++; y.say(2 + min(3, o.dizi), V3(o)); y.cal('ding', { guc: .8, nota: 4 + min(o.dizi, 8) }); AY2.super(y, o); } }
    o.y = o.ky; o.faz = 'yay'; o.yayT = 0; o.dusT = min(o.dusT, 14); o.takla = 0;
    if (o.kat > o.enKat) { o.enKat = o.kat; o.katS = o.t; o.katT.push(Math.round(o.t)); y.say(ODUL, V3(o)); y.basari(); y.cal('yildiz', { nota: o.kat }); AY2.varis(y, o); }
    if (o.kat >= SONKAT || o.sa > SURE) {                              // altın trambolin ya da süre: Bilbo da atlar, büyük an
      if (o.kat >= SONKAT) y.say(10 + Math.round(4 * max(0, SURE - o.sa)), V3(o));   // erken varan altın yıldızları alır: hızlı tırmanan az puan almasın
      o.son = 3; o.sonFaz = 0; o.sonT = 0; o.carp = 0; o.donus = 0; o.z = 0; y.elBitir(); y.buyukAn(); AY2.sonBasla(y, o); y.cal('boing', { hiz: .6 }); return;
    }
    o.yayS = YAY; o.derinH = .42 + .045 * o.h; AY2.bezVur(y, o); y.cal('boing', { hiz: 1.0 + .03 * o.h, guc: .9 }); if (window.KAMERA && KAMERA.it) KAMERA.it(2);
  }
  function firlat(y, o) {
    o.h = o.vardi ? ILK : o.h + ARTIS[y.kademe] + YILDIZ[y.kademe] * min(8, o.ucT); o.gec = o.kat < SONKAT && (o.hemen || o.h >= KAT - .2); o.hemen = false; o.vardi = false; o.ucT = 0; var P = o.gec ? 2 : 1;
    o.vy = hizi(o.gec ? KAT + ASIM : min(o.h, KAT - .6)); if (o.gec) o.h = ILK + 1.5; o.y = o.ky; o.faz = 'ucus'; o.ucus++; o.tk = 9; o.tepe = false; o.taklaN = 0;
    if (window.MUZIK && MUZIK.yogun) MUZIK.yogun(kis(.1 + o.kat / 10, 0, .9));
    AY2.firlat(y, o, P); y.cal(o.gec ? 'firlat' : 'hop', { guc: o.gec ? .9 : .7, hiz: 1 + .04 * o.kat }); AY2.diz(y, o, yuk(o.vy), P);
  }
  function tepe(y, o) { if (!o.vardi && KAT - (o.y - o.ky) < 3.4) { AY2.azKaldi(y, o); y.cal('tik', { nota: 6, guc: .4 }); } }
  var F3 = null; function V3(o) { F3 = F3 || new THREE.Vector3(); return F3.set(o.x, o.y + BOY, 0); }

  /* ---------- söz: yeni yer görününce, araları açık ---------- */
  function sozler(y, o, dt) {
    o.sozT -= dt; if (o.t > .6 && !o.s0) { o.s0 = 1; o.sozT = 9; }
    if (o.sozT > 0 || o.vy < 0 || o.ders) return; var L = [[1, 'ay_1'], [3, 'ay_3'], [5, 'ay_4']]; if (y.oyna % 2 === 0) L[1] = [3, 'ay_2']; if (o.soz < 3 && o.kat >= L[o.soz][0]) { y.soyle(L[o.soz][1]); o.soz++; o.sozT = 14; }
  }

  /* ---------- büyük an: basamak derine iner, Bilbo da yanına atlar, ikisi birlikte kalan bütün basamakları geçip Dünya'ya kadar fırlar ---------- */
  var TEPE = SONKAT * KAT + 14;
  function buyuk(y, o, dt, gdt) {
    o.sonT += dt; var t = o.sonT;
    if (o.sonFaz === 0) {
      var g = yum(0, 1.25, t); o.mx = o.X[o.kat]; o.x = yak(o.x, o.mx - .6, 8, dt); o.y = o.ky - (.45 + .4 * g) - .05 * sin(t * 38) * g;
      if (t > 1.35) { o.sonFaz = 1; o.sonT = 0; o.y = o.ky; o.vy = hizi(TEPE - o.ky); o.faz = 'ucus'; AY2.sonFirlat(y, o); y.cal('firlat', { hiz: .9 }); y.cal('patla', { guc: .6 }); }
      return;
    }
    if (o.sonFaz === 1) { o.vy -= G * dt; o.y += o.vy * dt; o.x = yak(o.x, 0, 1.5, dt); o.z = yak(o.z, o.y < SONKAT * KAT ? 2.7 : 0, 6, dt); if (o.vy < 1.2) { o.sonFaz = 2; o.sonT = 0; y.cal('kutla', {}); AY2.kutla(y, o); } return; }
    o.y += (TEPE + .12 * sin(o.sonG || 0) - o.y) * min(1, 3 * gdt); o.sonG = (o.sonG || 0) + gdt * 2; o.dur = (o.dur || 0) + gdt; o.z = yak(o.z, 0, 4, gdt); o.x = yak(o.x, 0, 4, gdt);
    if (o.dur > 3.3 && !o.bitti) { o.bitti = true; var H = y.hedefler || HEDEF[y.kademe], n = 1; if (y.sayac >= H[1]) n = 2; if (y.sayac >= H[2]) n = 3; o.yil = n; y.bitti({ yildiz: n, skor: y.sayac }); }
  }

  /* ---------- kamera: basamak başına neredeyse durur (hem bez hem sıradaki basamak görünür); yalnız yukarı kayar ---------- */
  function kamera(y, o, dt, ani) {
    var K = window.KAMERA, m = o.km, h; if (!K) return; h = o.ky + 4.35 - (o.kat ? 0 : .45 * yum(4, 1, o.y)) + .75 * max(0, o.y - o.ky - 4.4);   // baş hep sayacın altında kalsın
   
    if (o.gec) h = o.ky + 4.35 + 1.3 * max(0, o.y - o.ky - 3.4); if (o.son === 3) h = o.sonFaz === 0 ? o.ky + 4.1 : o.sonFaz === 1 ? o.y + 1 + 1.4 * yum(0, 8, o.y - o.ky) : o.y + 2.35;
    if (ani) { m.b = h; m.bv = 0; } else { var n = max(1, Math.ceil(dt * 120)), d = dt / n, w = o.son === 3 ? 7 : o.gec ? 10 : 6, hv = o.son === 3 && o.sonFaz === 1 ? o.vy * .9 : 0; for (; n--;) { m.bv += ((h - m.b) * w * w - (m.bv - hv) * 2 * w) * d; m.b += m.bv * d; } }
    var u = 1; if (o.son === 3) u = o.sonFaz === 2 ? .84 : o.sonFaz === 0 ? .92 : 1.1; m.u = ani ? u : yak(m.u, u, 2, dt);
    var uz = 20.4 * m.u; KP[1] = m.b + uz * .125; KP[2] = uz; KB[1] = m.b; KP[0] = KB[0] = 0;
    if (ani) K.kur({ fov: 30, konum: KP, bak: KB, enAz: { en: 11.4, boy: 9 }, uzak: 600 }); else { KH.konum = KP; KH.bak = KB; K.hedef(KH); }
  }
  var KP = [0, 0, 0], KB = [0, 0, 0], KH = { sure: 0 };

  /* ---------- Feza'nın duruşu ---------- */
  function poz(y, o, dt) {
    var f = y.k.feza; if (!f) return; var v = o.poz, ad = 'ay_suz', r = o.y - o.ky, g = f.grup, c = BOY * .47, a = 0, b = 0; v.vy = kis(o.vy / 9, -1, 1);
    if (o.son === 3) { if (o.sonFaz === 0) { ad = 'ay_bas'; v.g = .6 + .4 * yum(0, 1, o.sonT); } else ad = o.sonFaz === 2 || o.vy < 5 ? 'ay_dunya' : 'ay_cik'; }
    else if (o.faz === 'yay') { ad = 'ay_bas'; v.g = sin(PI * min(1, o.yayT / o.yayS)); }
    else if (o.carp > 0) { ad = 'ay_carp'; a = o.carp * 12; }
    else if (o.takla > 0) { ad = 'ay_top'; var u = 1 - o.takla, w = (u - .12 * sin(2 * PI * u)) * 2 * PI; if (o.taklaYon === 'sag') a = -w; else if (o.taklaYon === 'sol') a = w; else b = o.taklaYon === 'yukari' ? -w : w; }
    else if (o.uzanT > 0 || o.rokT > 0 || !o.gec && abs(o.vy) < 2.6 && r > 4.4) ad = 'ay_uzan'; else if (o.vy > 2.2) ad = 'ay_cik'; else if (o.vy < -3.2 || o.vy < 0 && o.tk < .9) ad = 'ay_in';
    f.anim(ad, v); var yat = kis(-o.vx * .07, -.4, .4); a += yat; var py = o.y;
    var ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b); g.rotation.set(b, kis(o.vx * .10, -.5, .5) + (o.donus > 0 ? yum(0, 1, o.donus) * 2 * PI * o.donYon : 0), a, 'ZXY'); g.position.set(o.x + sa * c * cb, py + c - ca * cb * c, o.z - sb * c);
    if (o.son === 3) f.bakis(o.x, o.sonFaz === 2 ? o.y + 3 : o.y + 6, 9); else if (o.vy > 1 && !o.gec) f.bakis(o.x, o.ky + KAT, 5); else f.bakis(null);
    if (f.itis) f.itis(o.itisG > 0 ? o.itisG : o.vy < -9 ? .7 : o.son === 3 && o.sonFaz === 1 ? 1 : 0);
    f.guncelle(max(dt, 1e-4), 0, 0);
  }

  /* ---------- oto oynayıcı: gerçek parmak yolundan ---------- */
  function oto(y, dt, kip) {
    var o = y.o, A = y.A || (y.A = {}); if (!o || o.son === 3 || !window.GIRDI) return; var c = kip === 'cocuk', cx = MV.en / 2, cy = MV.boy * .6, r = y.rnd, hv = o.gec || o.aday, h;
    if (A.o !== o) { A.o = o; A.don = 0; A.px = cx; A.basili = false; } A.don -= dt;
    if (A.don <= 0) { A.don = c ? .5 : .08; if (c && r() < .3) h = -4 + 8 * r(); else if (o.ders && o.ders.ad === 'tas') h = o.ders.x; else if (hv) h = o.X[o.aday ? o.kat : min(SONKAT, o.kat + 1)] + (c ? 1.2 : .3) * (r() - .5); else h = AY2.sonraki(o, c); if (h !== null && h !== undefined) A.hdf = h; }
    if (A.hdf === undefined) return; if (!A.basili) { A.basili = true; GIRDI.sanal('bas', A.px, cy); } var q = cx + (A.hdf - 0) / KAMERA.boyut(o.z).boy * MV.boy; A.px += kis(q - A.px, -1500 * dt, 1500 * dt); GIRDI.sanal('surukle', A.px, cy);
  }

  if (window.YER && YER.tanim) YER.tanim('ay', Y); else (window.YER_BEKLE = window.YER_BEKLE || {}).ay = Y;
  window.AY_OYUN = Y; window.AY_SABIT = { G: G, BOY: BOY, YARI: YARI, TEPE: TEPE, ORTA: BOY / 2, KAT: KAT, SONKAT: SONKAT, X: KX, yuk: yuk };
})();
