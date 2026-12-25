/* AY: "Dev Zıplayış". Feza trambolinden başlayıp gökteki basamaklara tırmanır: uzay aracı, uydu, kristalli kaya, uykucu balina, bulutsu, halkalı gezegencik, kuyruklu yıldız, altın trambolin. Sahibi: ay.
   Yalnız tam inişte dokunan yükselir; dokunmayan ya da erken dokunan (popo üstü) alçalır. Üst basamağın üstüne kaydırarak denk gelmek gerekir (basamaklar kayar); ıskalayan bir alta yumuşakça iner. Yükseklik yetince (KAT) bir üst basamağa geçer. Parmakla yana süzülüp yıldız toplar, kaydırınca takla atar.
   Basamak i'nin bezi y = i*KAT, x = AY_SABIT.X[i]. o.y dünyadaki ayak yüksekliği, o.ky bastığı basamak. Sahne: yer_ay_2.js (AY2). */
(function () {
  'use strict';
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, sqrt = Math.sqrt;
  function kis(x, a, b) { return x < a ? a : x > b ? b : x; } function yum(a, b, x) { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); } function yak(a, b, h, dt) { return a + (b - a) * (1 - Math.exp(-h * dt)); }
  var G = 8.3, DUSME = 11, BOY = 2.5, YARI = 3.1, KAT = 8.2, SONKAT = 8, KX = [0, 1.1, -1.1, 1.2, -.9, 1.1, -1.2, 1, 0], ILK = 3.6, ASIM = 3.2;
  var HEDEF = [[60, 155, 305], [60, 143, 288], [60, 145, 268]];        // sayaç: toplanan yıldız + süper + yeni basamak
  var ARTIS = [[-1.3, 1.5, 2.5], [-1.3, 1.5, 2.5], [-1.3, 1.45, 2.4]];   // bir zıplayışın öncekine eklediği yükseklik: dokunmadı/yanlış, iyi, süper
  var KAY = [[0, 0, .7, .9, 1.1, 1.2, 1.3, 1.4, 0], [0, .6, 1.1, 1.4, 1.6, 1.8, 1.9, 2.0, .8], [0, 1.1, 1.5, 1.8, 2.0, 2.2, 2.3, 2.4, 1.5]], KAYH = [.75, 1.0, 1.25], TOL = [2.0, 1.75, 1.6];   // basamakların kayması, hızı, üstüne inme payı
  var SUPER = .13, IYI = .28, YAY = .24, SURE = 73, ODUL = 12;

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
  function sinir(o, h) { return o.gec || o.aday ? kis(o.mx + h, -4.6, 4.6) - o.mx : kis(h, -YARI, YARI); }
  function dunyaX(y, dx) { var b = window.KAMERA && KAMERA.boyut ? KAMERA.boyut(0).boy : 11; return dx * b / (MV.boy || 1024); }
  function inisSuresi(y, vy) {                                        // bu yükseklik ve hızla beze kaç sn
    if (y <= 0) return 0; var t = 0; if (vy > -DUSME) { var s = (vy + DUSME) / G, yy = y + vy * s - G * s * s / 2; if (yy <= 0) return (vy + sqrt(vy * vy + 2 * G * y)) / G; t = s; y = yy; } return t + y / DUSME;
  }
  function basX(y, i, t) { var a = KAY[y.kademe][i]; return KX[i] * (a > 1.5 ? .6 : 1) + a * sin(t * KAYH[y.kademe] + i * 1.7); }
  function sikis(y) { var o = y.o; return o.t - o.sonDok > 4 ? 0 : kis((o.t - o.katS - 9.8) / 5, 0, 1); }   // aynı basamakta 10 sn civarında başlar, 15te tam; yalnız dokunan çocuğa
  function yrd(y) { var o = y.o; if (o.t - o.sonDok > 4) return 0; return max(min(.6, y.yardim || 0), sikis(y)); }
  function yuk(v) { return v * v / (2 * G); } function hizi(h) { return sqrt(2 * G * h); }

  var Y = {
    renk: { perde: '#8f88c4', gok: '#140d38' }, muzik: 'ay', karakter: ['feza', 'bilbo'], sure: 80, uzay: true, hedefler: k => { const L = HEDEF[k], b = UZAY.bayrak.zor, z = MV.kis(b != null ? b : KAYIT.yer('ay').zor, -2, 6), c = 1 + z * (z < 0 ? .03 : .008); return L.map((h, i) => i ? Math.round(h * c) : h); },
    async kur(y) { hareketler(); if (!window.AY2) await MV.betik('src/yer_ay_2.js'); S = await AY2.kur(y); y.S = S; },
    basla: function (y) {
      var o = y.o = { t: 0, faz: 'ucus', kat: 0, enKat: 0, ky: 0, mx: 0, ox: 0, hx: 0, x: 0, z: 0, vx: 0, y: 2.2, vy: 0, guc: hizi(ILK), h: ILK, gec: false, vardi: false, rokT: 0, yayT: 0, vur: null, ucus: 0, dizi: 0, kotu: 0, tikN: 9, tk: 9, takla: 0, taklaYon: 'sag', taklaN: 0, taklaTop: 0, popo: false, poposu: false, sonPopo: -9, carp: 0, dusT: 0, donus: 0, donYon: 1, topla: 0, son: 0, sonT: 0, km: { b: 4.7, bv: 0, u: 1 }, yavas: 1, bitti: false, balonT: 22 + 8 * y.rnd(), balon: false, poz: {}, ogren: y.kademe === 0 && !y.oyna ? 2 : 0, sup: 0, iyi: 0, kac: 0, kaydirdi: false, soz: 0, sozT: 0, katT: [0], yil: 0, X: KX.slice(), sonDok: 0, katS: 0, aday: false, iska: 0, sak: 0 };
      var KY = window.KAYIT ? KAYIT.yer('ay') : { oyun: 0, yildiz: [0, 0, 0] }, L = KY.oyun < 2 || !KY.yildiz[y.kademe]; o.dk = { dokun: L, in: L, tas: L, halka: L && y.kademe === 2 }; o.ders = null; o.dersS = -9; o.hatir = 0; o.ust2 = { dokun: 0, in: 0, tas: 0 }; if (L) o.ogren = 2;   // ders: ilk iki oyun ya da yeni kademe
      y.oyna = (y.oyna || 0) + 1;
      if (MV.q.has('buyuk')) { o.t = SURE - 2; o.kat = 5; o.ky = o.kat * KAT; o.y = o.ky + 2.2; o.mx = o.x = KX[5]; }
      AY2.sifirla(y, o); kamera(y, o, 0, true); var f = y.k.feza; if (f) { f.grup.visible = true; f.kask && f.kask(true); f.duygu('mutlu'); }
      AY2.diz(y, o, 3); y.ilerle(0);
    },
    goster: function (y) { y.o.ogren = 2; },
    guncelle: function (y, dt) {
      var o = y.o, k = 1; if (!o) return;
      if (o.faz === 'ucus' && o.ogren > 0 && o.ucus < 5 && o.vy < 0 && o.tk < .75 && o.vur === null) k = .38;     // öğretme: ilk inişlerde son anda zaman yavaşlar
      k = min(k, ders(y, o, dt)); if (o.son === 3) k = o.sonFaz && o.y > TEPE - 7 ? .34 : 1;
      o.yavas = yak(o.yavas, k, k < o.yavas ? (o.ders ? 40 : 14) : 9, dt); var d = dt * o.yavas; o.t += d; for (var i = 0; i <= SONKAT; i++) o.X[i] = o.son === 3 && o.sonFaz === 0 ? o.X[i] : basX(y, i, o.t); oyna(y, o, d, dt); kamera(y, o, dt); AY2.guncelle(y, o, d, dt); poz(y, o, d);
    },
    parmak: function (y, p) {
      var o = y.o; if (!o || o.son >= 3) return; o.sonDok = o.t;
      if (p.tur === 'bas') o.sayildi = dokun(y, o); else if (p.tur === 'dokun') { if (!o.sayildi) bosDokun(y, o); }
      else if (p.tur === 'surukle') { if (o.faz === 'ucus') o.hx = sinir(o, o.hx + dunyaX(y, p.dx) * 1.45); if (abs(p.dx) > 3) o.kaydirdi = true; }
      else if (p.tur === 'birak') { if (p.sure > .25 && o.vur === null && !o.popo && (o.faz === 'yay' || o.vy < 0 && o.tk < IYI)) { o.vur = 1; o.sayildi = true; vurSes(y, o); } }   // sürüklerken tam inişte bırakmak da sayılır
      else if (p.tur === 'kaydir') { o.kaydirdi = true; taklaAt(y, o, p.yon); }
    },
    bitir: function (y) { if (S) AY2.sus(y); },
    bosalt: function (y) { if (S) AY2.bosalt(y); S = null; },
    oto: function (y, dt, kip) { oto(y, dt, kip); },
    bilgi: function (y) { var o = y.o || {}; return { ayT: +(o.t || 0).toFixed(1), yukseklik: +(o.y || 0).toFixed(1), kat: o.kat, enKat: o.enKat, katT: (o.katT || []).join(' '), ucus: o.ucus, topla: o.topla, iska: o.iska, sup: o.sup, iyi: o.iyi, kac: o.kac, son: o.son, taklaN: o.taklaTop }; }
  };

  /* ---------- dokunuş ---------- */
  function dokun(y, o) {                                              // parmak değdiği an: pencere içindeyse sayılır
    var P = pencere(y), tk = o.tk;
    if (o.faz === 'yay') { if (o.vur === null && !o.popo) { o.vur = o.yayT <= P.s ? 2 : 1; vurSes(y, o); } else tepki(y, o); return true; }
    if (o.vy <= 0 && tk <= P.i && o.vur === null) { o.vur = tk <= P.s ? 2 : 1; vurSes(y, o); return true; }
    return false;
  }
  function bosDokun(y, o) {                                           // zamanı gelmemiş dokunuş: hiçbiri boş kalmaz
    if (o.faz === 'ucus' && o.vy <= 0 && o.tk < .95 && o.vur === null && sikis(y) > .75) { o.vur = 1; vurSes(y, o); return; }   // uzun süredir uğraşıyor: erken dokunuş da sayılır
    if (o.faz === 'ucus' && o.vy <= 0 && o.tk < .95 && o.vur === null && !(o.ogren > 0)) { o.vur = -1; o.popo = true; y.cal('hop', { hiz: .7, guc: .6 }); AY2.puf(o.x, o.y + 1.2, 7); return; }   // erken dokunuş: komik popo üstü, bu iniş yükseltmez
    tepki(y, o);
  }
  function tepki(y, o) {                                              // fırıl fırıl dönüş + minik itiş + tek bir yıldız kıvılcımı
    y.cal('topla', { guc: .45, nota: (o.tn = ((o.tn || 0) + 1) % 6) }); AY2.puf(o.x, o.y + .4, 4); AY2.kivilcim(o.x, o.y + BOY * .6, 5);
    if (o.donus <= 0 && !o.takla && !o.carp && !o.rokT) { o.donus = 1; o.donYon = -o.donYon; if (o.faz === 'ucus' && o.vy > 0 && !o.gec) o.vy += .15; }
  }
  function pencere(y) { var k = yrd(y), z = kis((y.zor || 0) * .008, -.03, .035); if (y.o.ogren > 0) return { s: .30, i: .55 }; return { s: SUPER + .06 * k - z, i: IYI + .13 * k - z }; }
  function vurSes(y, o) { if (o.vur === 2) { y.cal('ding', { guc: .8, nota: 4 + min(o.dizi, 8) }); AY2.super(y, o); } else { y.cal('ding', { guc: .5, nota: 1 }); AY2.kivilcim(o.x, o.y + .3, 8); } }
  function taklaAt(y, o, yon) {
    if (o.faz !== 'ucus' || o.rokT > 0 || o.takla > 0 || o.carp > 0) return tepki(y, o); if (o.tk < .3) return;
    o.takla = 1; o.donus = 0; o.taklaYon = yon; o.taklaS = .5; y.cal('fuu', { guc: .7, hiz: 1.15 }); if ((yon === 'sag' || yon === 'sol') && o.vy > -4) o.hx = kis(o.hx + (yon === 'sag' ? .5 : -.5), -YARI, YARI);
  }

  /* ---------- dersler: kuralla ilk karşılaşmada zaman neredeyse durur, el + altın halka doğrusunu gösterir; yapınca (ya da 4 sn sonra) sürer ---------- */
  function ders(y, o, gdt) {
    var D = o.ders, K = o.dk, i, g, c = o.y + BOY / 2, ok = false; if (o.son === 3 || o.faz !== 'ucus') { if (D) dersBit(y, o, o.vur > 0); return 1; }
    if (!D) {
      if (o.rokT > 0 || o.carp > 0) return 1;
      if (!K.dokun && o.kat === o.enKat && o.t - max(o.sonDok, o.dersS) > 9 && (o.bosEl || 0) < 2) { o.bosEl = (o.bosEl || 0) + 1; K.dokun = true; }   // uzun süre dokunmayana doğru anı el yeniden gösterir
      if (K.dokun && o.vy < 0 && o.tk < .2 && o.vur === null && !o.aday) { K.dokun = false; dersBas(y, o, 'dokun', o.X[o.kat], o.ky); elGoster(y, 'dokun'); if (o.hatir || !y.ilk) y.soyle('ay_yap'); }
      else if (K.in && !o.rokGel && (o.gec && o.kat > 0 && o.y - o.ky > 1.2 || o.aday && o.kat > 1 && o.y - o.ky > 1) && abs(o.x - o.X[g = hdfKat(o)]) > TOL[y.kademe] * .8) { K.in = false; dersBas(y, o, 'in', o.X[g], g * KAT); D = o.ders; D.k = g; elYol(y, o.x, c - .6, o.X[g], c - .6); if (o.hatir) y.soyle('ay_dikkat'); else if (window.ANLATICI && ANLATICI.dikkat) ANLATICI.dikkat('ay'); }
      else if (o.vy > 1 && !o.gec && !o.aday) {
        g = S.gok[0]; if (g.var && g.ders === 1 && g.y - c < 3.3 && g.y > c) { K.tas = false; g.ders = 2; i = g.x > 0 ? -1 : 1; dersBas(y, o, 'tas', g.x + 2.7 * i, c); elYol(y, o.x, c - 1, g.x + 2.7 * i, c - 1); y.soyle('ay_tas'); }
        g = S.hal[0]; if (!o.ders && g.var && g.ders === 1 && g.y - c < 1.5 && g.y > c - .5) { K.halka = false; g.ders = 2; dersBas(y, o, 'halka', g.x, g.y); elYol(y, g.x - 1.6, c - 2.4, g.x + 1.6, c - 2.4); y.soyle('ay_kaydir'); }
      }
      return o.ders ? .07 : 1;
    }
    D.t += gdt; if (D.ev !== y.evre) { if (D.ev && D.ad === 'dokun') { y.elSon = null; elGoster(y, 'dokun'); } D.ev = y.evre; }   // gösteri ders ortasında bitince el sönmesin
    if (D.ad === 'in') { D.x = o.X[D.k]; ok = abs(o.x - D.x) < TOL[y.kademe] * .7; } else if (D.ad === 'dokun') ok = o.vur !== null; else if (D.ad === 'tas') ok = abs(o.x - S.gok[0].x) > 1.75; else ok = o.takla > 0;
    if (D.ad === 'in' || D.ad === 'tas') { o.hx = sinir(o, o.hx); o.ox = yak(o.ox, o.hx, 12, gdt); o.x = o.mx + o.ox; }   // zaman dururken de parmağı izler
    if (ok && (D.t > .8 || D.ad === 'dokun' || D.ad === 'halka') || D.t > (o.bosEl && D.ad === 'dokun' ? 2.2 : 4)) { dersBit(y, o, ok); return 1; } return D.ad === 'halka' ? .05 : .07;
  }
  function dersBas(y, o, ad, x, yy) { o.ders = { ad: ad, t: 0, x: x, y: yy }; }
  function dersBit(y, o, ok) { var D = o.ders; o.ders = null; o.dersS = o.t; y.elBitir(); if (D.ad === 'tas') { S.gok[0].v = (S.gok[0].x > o.x ? 1 : -1) * 2.2; } if (ok) { y.cal('yildiz', { nota: 4 }); AY2.kivilcim(o.x, o.y + 1.2, 14); } }
  function hdfKat(o) { return o.aday ? o.kat : min(SONKAT, o.kat + 1); }
  function elYol(y, x0, y0, x1, y1) { y.el([new THREE.Vector3(x0, y0, 1), new THREE.Vector3(x1, y1, 1)], { tur: 'surukle', sure: 1.0 }); y.elSon = null; }
  function hata(y, o, ad) { if (++o.ust2[ad] >= 2 && o.hatir < 2) { o.hatir++; o.ust2[ad] = 0; o.dk[ad] = true; } }   // aynı hata üst üste iki kez: ders bir daha

  /* ---------- oyun adımı ---------- */
  function oyna(y, o, dt, gdt) {
    if (o.donus > 0) o.donus = max(0, o.donus - dt * 2.6); if (o.uzanT > 0) o.uzanT -= dt; if (o.dusT > 0) o.dusT -= dt;
    if (o.son === 3) return buyuk(y, o, dt, gdt);
    if (o.faz === 'yay') { o.yayT += dt; o.mx = o.X[o.kat]; o.ox = yak(o.ox, 0, 8, dt); o.x = o.mx + o.ox; var u = o.yayT / o.yayS; o.y = o.ky - o.derinH * sin(PI * min(1, u)); if (u >= 1) firlat(y, o); return; }
    if (o.takla > 0) { o.takla -= dt / o.taklaS; if (o.takla <= 0) { o.takla = 0; o.taklaN++; o.taklaTop++; y.cal('topla', { nota: 3 + o.taklaN }); AY2.taklaBitti(y, o); } }
    if (o.carp > 0) o.carp = max(0, o.carp - dt);
    var ust = o.kat < SONKAT ? (o.kat + 1) * KAT : 1e9;
    if (o.rokT > 0) { o.rokT += dt; o.vy = yak(o.vy, 9, 9, dt) + G * dt; o.vur = null; o.popo = false; o.gec = true; }   // roketin elinde: bir üst basamağa taşır
    o.vy = max(o.sak > 0 ? -7 : -DUSME, o.vy - G * dt); o.y += o.vy * dt; if (o.sak > 0) o.sak -= dt;
    if (o.y > ust + .15 && o.gec) { o.kat++; o.ky = ust; o.gec = false; o.aday = true; AY2.gecti(y, o); if (o.rokT > 0) { o.rokT = 0; o.rokGel = true; o.vy = hizi(ASIM - .3); } }
    o.tk = o.gec ? 9 : inisSuresi(o.y - o.ky, o.vy);
    /* yatay: mx basamağın ortası, ox parmağın süzdürdüğü kadar; inişe yakın kendiliğinden ortaya */
    var hv = o.gec || o.aday, don = o.vy < 0 && !hv ? yum(1.2, .45, o.tk) : 0, px = o.X[o.kat];
    if (!hv) { var mx0 = o.mx; o.mx = yak(o.mx, px, 3.2, dt); if (don > .9) o.mx = yak(o.mx, px, 12, dt); o.hx = yak(o.hx, 0, don * 6 + (o.vy < 0 ? .25 : 0), dt); }
    else { var ck = o.kat < 1 && o.dk.in || o.aday && o.kat === 1 && o.dk.in ? 2.5 : o.rokT > 0 || o.rokGel || o.yard && sikis(y) > .3 ? 5 : o.enKat === 0 && !y.kademe ? 1.3 : yrd(y) * 1.6 + 2.5 * sikis(y), hd = o.X[o.aday ? o.kat : min(SONKAT, o.kat + 1)] - o.mx; if (ck > 0) o.hx = yak(o.hx, hd, ck, dt); o.hx = sinir(o, o.hx); }   // üst basamağa parmağıyla denk gelir; roket ve gizli yardım çeker
    o.vx += ((o.hx - o.ox) * 34 - o.vx * 9.5) * dt; o.ox += o.vx * dt; if (don > .9) o.ox = yak(o.ox, 0, 12, dt); o.x = o.mx + o.ox; o.denk = o.aday && abs(o.x - px) < TOL[y.kademe] + .7 * yrd(y);
    /* üst basamağın önünden geçer, içinden değil */
    var on = o.y + BOY > ust - 2.2 && o.y < ust || o.dusT > 14.0; o.z = yak(o.z, on ? 2.7 : 0, on ? 7 : 5, dt);
    if (o.vy < 0 && !o.tepe && !o.gec) { o.tepe = true; tepe(y, o); }
    if (o.vy < 0 && !o.gec) { var tn = Math.ceil(o.tk / .3 - 1e-6); if (tn < o.tikN && tn <= 3 && tn >= 1) { o.tikN = tn; y.cal('tik', { guc: .5 + .15 * (3 - tn), nota: 3 - tn, hiz: 1 + .12 * (3 - tn) }); AY2.tik(y, o, tn); } }
    if (o.ogren > 0 && o.vy < 0 && o.tk < .5 && !o.elAcik && o.vur === null) { o.elAcik = true; elGoster(y, 'dokun'); }
    AY2.carpisma(y, o, dt);
    if (o.y <= o.ky && o.vy < 0 && !o.gec) { if (o.aday && !o.denk) iskala(y, o); else degdi(y, o); }
    y.ilerle((o.enKat + (o.kat === o.enKat ? kis((o.y - o.ky) / KAT, 0, .95) * 0 + min(.9, o.h / KAT * .8) : 0)) / SONKAT); sozler(y, o, dt);
  }
  function elGoster(y, tur) { elGos(y, tur); y.elSon = null; }   // elSon boş: motor eli rastgele anda yinelemesin, el yalnız halka altınken iner
  function elGos(y, tur) { if (y.o.son > 1) return; var e = MV.en, b = MV.boy; if (tur === 'dokun') y.el([[e * .5 + b * .14, b * .84]], { tur: 'dokun', sure: .9 }); else y.el([[e * .36, b * .60], [e * .64, b * .60]], { tur: 'surukle', sure: 1.0 }); }

  function iskala(y, o) {                                              // basamağın yanından geçti: çırpınarak bir alta süzülür, birkaç yıldız saçılır
    o.aday = false; o.rokGel = false; o.kat--; o.ky -= KAT; o.iska++; o.hx = o.ox = 0; o.mx = o.x; o.vx = 0; o.sak = 1.2; o.carp = .9; o.dusT = 15; o.h = 5.4; o.vur = null; o.popo = false; o.takla = 0; o.tikN = 9; o.tepe = true; o.dizi = 0;
    hata(y, o, 'in'); AY2.neden(o, o.X[o.kat + 1], o.ky + KAT); AY2.sac(y, o, 4); y.tokezle(); y.cal('fuu', { hiz: .7, guc: .8 }); y.cal('gulme', { guc: .5 });
  }
  function degdi(y, o) {
    if (o.aday) { if (o.kat > 1 && !o.rokGel) o.dk.in = false; o.ust2.in = 0; o.vardi = true; o.aday = false; o.rokGel = false; o.mx = o.X[o.kat]; o.ox = o.x - o.mx; o.hx = 0; }
    o.y = o.ky; o.faz = 'yay'; o.yayT = 0; o.dusT = min(o.dusT, 14);
    if (o.takla > 0) { o.takla = 0; o.popo = true; if (o.vur === null) o.vur = -1; }
    if (o.kat > o.enKat) { o.enKat = o.kat; o.katS = o.t; o.katT.push(Math.round(o.t)); y.say(o.yard ? 3 : ODUL, V3(o)); y.basari(); y.cal('yildiz', { nota: o.kat }); AY2.varis(y, o); }
    if (o.kat >= SONKAT || o.t > SURE) {                              // altın trambolin ya da süre: Bilbo da atlar, büyük an
      if (o.kat >= SONKAT) y.say(10 + Math.round(4 * max(0, SURE - o.t)), V3(o));   // erken varan altın yıldızları alır: hızlı tırmanan az puan almasın
      o.son = 3; o.sonFaz = 0; o.sonT = 0; o.popo = false; o.carp = 0; o.donus = 0; o.z = 0; y.elBitir(); y.buyukAn(); AY2.sonBasla(y, o); y.cal('boing', { hiz: .6 }); return;
    }
    o.yayS = YAY + (o.popo ? .16 : 0); o.derinH = .42 + .045 * o.h + (o.popo ? .2 : 0); AY2.bezVur(y, o);
    y.cal('boing', { hiz: o.popo ? .75 : 1.0 + .03 * o.h, guc: .9 }); if (window.KAMERA && KAMERA.it) KAMERA.it(o.popo ? 4 : 2); if (o.popo) { hata(y, o, 'dokun'); y.cal('gulme', { guc: .8 }); var ek = min(3, y.sayac); if (ek > 0) { y.say(-ek); AY2.kivilcim(o.x, o.y + 1, 6); } }   // popo üstü: birkaç yıldız yana saçılır (AY2.diz kenara koyar)
  }
  function firlat(y, o) {
    var P = o.vur, A = ARTIS[y.kademe], a = P === 2 ? A[2] : P === 1 ? A[1] : A[0];
    if (P === 2) { o.dizi++; o.kotu = 0; o.sup++; y.say(2 + min(3, o.dizi - 1), V3(o)); } else if (P === 1) { o.dizi = max(0, o.dizi - 1); o.kotu = 0; o.iyi++; y.say(1, V3(o)); } else { o.dizi = 0; o.kac++; if (++o.kotu % 3 === 0) y.tokezle(); }
    if (P > 0) o.ust2.dokun = 0; if (P > 0 && o.ogren > 0) o.ogren--; var sk = sikis(y); if (P > 0) a += .35 * min(2, o.taklaN) + 4.5 * sk; else a += 1.3 * min(1, sk * 2);
    o.h = o.vardi ? ILK + (P === 2 ? 1.6 : P === 1 ? .8 : 0) : max(ILK, o.h + a); o.vardi = false; o.gec = o.h >= KAT + (o.kat >= SONKAT - 2 && !y.kademe ? 2.3 : .3); if (!o.gec && o.kat < SONKAT && sk > (P > 0 ? .3 : .55)) o.gec = true; if (o.gec) { o.yard = sk > .1; o.h = KAT + ASIM; }   // yardımla çıkılan basamak az yıldız verir
      // ilk kademede son iki basamak bir zıplayış fazla ister
    o.vy = hizi(o.gec ? o.h : min(o.h, KAT - .2)); if (o.gec) o.h = ILK; o.y = o.ky; o.faz = 'ucus'; o.ucus++; o.vur = null; o.poposu = o.popo; o.popo = false; o.tikN = 9; o.tk = 9; o.tepe = false; o.taklaN = 0; if (o.elAcik) y.elBitir(); o.elAcik = false;
    if (window.MUZIK && MUZIK.yogun) MUZIK.yogun(kis(.1 + o.kat / 10, 0, .9));
    AY2.firlat(y, o, P); y.cal(o.gec ? 'firlat' : 'hop', { guc: o.gec ? .9 : .7, hiz: 1 + .04 * o.kat }); AY2.diz(y, o, yuk(o.vy), P);
    if (o.ucus >= 3 && o.t - o.dersS > 5 && !o.ders && !o.kaydirdi && (o.elK || 0) < 2 && o.ucus > (o.elU || 0)) { o.elK = (o.elK || 0) + 1; o.elU = o.ucus + 4; elGoster(y, 'surukle'); if (y.ilk && o.elK === 1) y.soyle('ay_kaydir'); }
  }
  function tepe(y, o) { if (!o.vardi && KAT - (o.y - o.ky) < 3.4) { AY2.azKaldi(y, o); y.cal('tik', { nota: 6, guc: .4 }); } }
  var F3 = null; function V3(o) { F3 = F3 || new THREE.Vector3(); return F3.set(o.x, o.y + BOY, 0); }

  /* ---------- söz: yeni yer görününce, araları açık ---------- */
  function sozler(y, o, dt) {
    o.sozT -= dt; if (o.t > .6 && !o.s0) { o.s0 = 1; o.sozT = 9; if (y.ilk || y.oyna === 1) y.soyle('ay_yap'); }
    if (o.sozT > 0 || o.vy < 0) return; var L = [[1, 'ay_1'], [3, 'ay_3'], [5, 'ay_4']]; if (y.oyna % 2 === 0) L[1] = [3, 'ay_2']; if (o.soz < 3 && o.kat >= L[o.soz][0]) { y.soyle(L[o.soz][1]); o.soz++; o.sozT = 14; }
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
    else if (o.faz === 'yay') { ad = o.popo ? 'ay_popo' : 'ay_bas'; v.g = sin(PI * min(1, o.yayT / o.yayS)); }
    else if (o.carp > 0) { ad = 'ay_carp'; a = o.carp * 12; }
    else if (o.takla > 0) { ad = 'ay_top'; var u = 1 - o.takla, w = (u - .12 * sin(2 * PI * u)) * 2 * PI; if (o.taklaYon === 'sag') a = -w; else if (o.taklaYon === 'sol') a = w; else b = o.taklaYon === 'yukari' ? -w : w; }
    else if (o.popo || o.poposu && o.vy > 3) ad = 'ay_popo';
    else if (o.uzanT > 0 || o.rokT > 0 || !o.gec && abs(o.vy) < 2.6 && r > 4.4) ad = 'ay_uzan'; else if (o.vy > 2.2) ad = 'ay_cik'; else if (o.vy < -3.2 || o.vy < 0 && o.tk < .9) ad = 'ay_in';
    f.anim(ad, v); var yat = kis(-o.vx * .07, -.4, .4); a += yat; var py = o.y - (ad === 'ay_popo' ? BOY * .15 * (o.faz === 'yay' ? 1 : .5) : 0);
    var ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b); g.rotation.set(b, kis(o.vx * .10, -.5, .5) + (o.donus > 0 ? yum(0, 1, o.donus) * 2 * PI * o.donYon : 0), a, 'ZXY'); g.position.set(o.x + sa * c * cb, py + c - ca * cb * c, o.z - sb * c);
    if (o.son === 3) f.bakis(o.x, o.sonFaz === 2 ? o.y + 3 : o.y + 6, 9); else if (o.vy > 1 && !o.gec) f.bakis(o.x, o.ky + KAT, 5); else f.bakis(null);
    if (f.itis) f.itis(o.itisG > 0 ? o.itisG : o.vy < -9 ? .7 : o.son === 3 && o.sonFaz === 1 ? 1 : 0);
    f.guncelle(max(dt, 1e-4), 0, 0);
  }

  /* ---------- oto oynayıcı: gerçek parmak yolundan ---------- */
  function oto(y, dt, kip) {
    var o = y.o, A = y.A || (y.A = {}); if (!o || o.son === 3 || !window.GIRDI) return; var c = kip === 'cocuk', cx = MV.en / 2, cy = MV.boy * .6, r = y.rnd;
    if (A.u !== o.ucus || A.o !== o) { var g = sqrt(-2 * Math.log(r() + 1e-6)) * cos(2 * PI * r()); A.o = o; A.u = o.ucus; A.hata = c ? .05 + .15 * g : .03 * g; A.unut = c && r() < .25; A.bas = false; A.takla = r() < (c ? .3 : .75); A.don = 0; A.dur = c && r() < .3; A.surT = 0; A.sap = (c ? 1.05 : .5) * sqrt(-2 * Math.log(r() + 1e-6)) * cos(2 * PI * r()); if (A.unut && r() < .5) { A.unut = false; A.hata = -(.5 + .3 * r()); } }
    if (A.basili && (A.surT -= dt) <= 0) { GIRDI.sanal('birak', A.px, cy); A.basili = false; }
    var hv = o.gec || o.aday; if (o.faz === 'ucus' && (hv ? o.y - o.ky > .6 || o.gec : o.vy > -5 && !A.dur && o.tk > .9)) {
      A.don -= dt; if (A.don <= 0) { A.hdf = hv ? o.X[o.aday ? o.kat : min(SONKAT, o.kat + 1)] + A.sap : AY2.sonraki(o, c); A.don = c ? .35 : .08; }
      if (A.hdf !== undefined && A.hdf !== null) { if (!A.basili) { A.px = cx; GIRDI.sanal('bas', cx, cy); A.basili = true; } A.surT = .12; var e = A.hdf - o.mx - o.hx, f = kis(e * (c ? .5 : 1), -1, 1) * 900 * dt; if (abs(e) > .15) { A.px += f; GIRDI.sanal('surukle', A.px, cy); } }
      if (A.takla && !o.takla && o.vy < 5 && o.vy > -3 && o.tk > 1 && !hv) { A.takla = false; if (A.basili) { GIRDI.sanal('birak', A.px, cy); A.basili = false; } GIRDI.sanalKaydir(r() < .5 ? 'sol' : 'sag'); A.don = .5; }
    }
    if (o.ders && o.ders.ad !== 'dokun' && o.ders.t > .5) { if (o.ders.ad === 'halka') { if (!o.takla) GIRDI.sanalKaydir('sag'); } else { if (!A.basili) { A.px = cx; GIRDI.sanal('bas', cx, cy); A.basili = true; } A.surT = .12; A.px += Math.sign(o.ders.x - o.x) * 700 * dt; GIRDI.sanal('surukle', A.px, cy); } return; }
    if (!A.bas && !A.unut) { var z = o.faz === 'yay' ? -o.yayT : o.vy < 0 ? o.tk : 9; if (z <= -A.hata) { A.bas = true; if (A.basili) { GIRDI.sanal('birak', A.px, cy); A.basili = false; } GIRDI.sanal('dokun', cx, cy); } }
  }

  if (window.YER && YER.tanim) YER.tanim('ay', Y); else (window.YER_BEKLE = window.YER_BEKLE || {}).ay = Y;
  window.AY_OYUN = Y; window.AY_SABIT = { G: G, BOY: BOY, YARI: YARI, TEPE: TEPE, ORTA: BOY / 2, KAT: KAT, SONKAT: SONKAT, X: KX, yuk: yuk };
})();
