/* Keşif defteri: parmakla çevrilen sayfalar, canlı çıkartmalar, roket boyama. Sahibi: defter. Çıkartmaların çizimi: kesif.js.
   DEFTER.ac(yer | 'mars_3' | 'roket')   verilmezse yeni çıkartmanın ya da son durağın sayfası · DEFTER.roket() · DEFTER.kapat() · DEFTER.bilgi()
   Açıkken durum 'defter'dir; kapanınca açıldığı andaki durum geri gelir. Yeni bulunan çıkartma ilk açılışta uçup sayfaya yapışır. */
(function () {
  'use strict';
  var W = window, D = document, KS = W.KESIF; if (!KS) return;
  var YER = KS.yerler, SON = 10, PI = Math.PI, sin = Math.sin, cos = Math.cos, INK = '#2b1540';
  var RENK = { merkur: ['#f4e6dc', '#c99a86', '#8a6a9a'], venus: ['#fff0cf', '#ffb84a', '#e8703a'], dunya: ['#e6f6fb', '#5ab8f0', '#58c07a'], ay: ['#efebfa', '#a99fdc', '#6a7cd0'], mars: ['#fdeadd', '#ff8a5a', '#c0506a'], jupiter: ['#fcefdc', '#e8a070', '#c96a5a'], saturn: ['#fdf3d8', '#f0c86a', '#b08ad0'], uranus: ['#e2f8f8', '#5accd8', '#6a9ce8'], neptun: ['#e4eefd', '#5a90f4', '#4a5ad0'], pluton: ['#fbecec', '#e8a0a8', '#a888d0'], roket: ['#fff4dc', '#ffb84a', '#ff7aa8'] };
  var kok, kitap, sahneC, solD, sagD, solB, sagB, cev, ck, sekme = [], kapatD, kose = {}, golgeD;
  var acik = false, kur = false, t = 0, n = 0, tek = false, yassi = false, S = 1, SW = 600, SH = 800, oran = 1, once = 'giris', C = [], gz = null, arka = {}, bekleyen = [], cevir = null, p = null, soz = null, ucan = null, eskiGor = true, rk = null, parilti = [], kk = 0;
  function ses(a, o) { try { W.SES && SES.cal(a, o); } catch (e) { MV.hata(e, 'defter ses'); } }
  function soyle(a, o) { try { return W.ANLATICI && ANLATICI.soyle(a, Object.assign({ hemen: true, kesin: true, oncelik: 3 }, o)); } catch (e) { MV.hata(e, 'defter söz'); } }
  function yap(s, ust, et) { var e = D.createElement(et || 'div'); e.className = s; if (ust) ust.appendChild(e); return e; }
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ad(i) { return i === SON ? 'roket' : YER[i]; }
  function var_(id) { return !!(W.UZAY && UZAY.bayrak.acikhepsi) || !!(W.KAYIT && KAYIT.kesifVar(id)); }

  /* ---------- yerleşim: iki sayfa (yatay) ya da tek sayfa (dik) ---------- */
  function duzen() { // sayfa içi konumlar; s: 0 sol, 1 sağ
    if (yassi) return { gez: [0, 172, 176, 116], halka: [0, 172, 372, .74], c: [[0, 478, 138, 226, 4], [0, 470, 376, 226, -4], [1, 172, 210, 286, -4], [1, 462, 296, 286, 4]], roket: [0, 320, 264, 500], kova: [1, 320, 130, 600], parca: [1, 320, 360, 600] };
    return tek ? { gez: [0, 222, 218, 142], halka: [0, 562, 214, 1.16], c: [[0, 205, 555, 296, -4], [0, 556, 570, 296, 3], [0, 205, 896, 296, 3], [0, 556, 908, 296, -4]], roket: [0, 380, 300, 520], kova: [0, 380, 690, 740], parca: [0, 380, 945, 720] }
      : { gez: [0, 300, 206, 148], halka: [0, 300, 428, 1], c: [[0, 158, 618, 262, -5], [0, 440, 632, 262, 4], [1, 208, 218, 350, 4], [1, 388, 574, 350, -4]], roket: [0, 300, 400, 740], kova: [1, 300, 190, 540], parca: [1, 300, 580, 540] };
  }
  function boyut() {
    if (!kok) return; var en = innerWidth, boy = innerHeight, g = MV.guvenli || { ustPx: 36, altPx: 64 }; tek = en < boy; yassi = !tek && boy < 500; SW = tek ? 760 : yassi ? 640 : 600; SH = tek ? 1090 : yassi ? 520 : 800;
    var KW = (tek ? SW : SW * 2) + 64, KH = SH + 46 + 80, ust = Math.max(g.ustPx, 38), alt = tek ? g.altPx : Math.min(g.altPx, boy * .06); S = Math.min((en - 20) / KW, (boy - ust - alt) / KH);
    if (!tek && en - KW * S < 150 && boy < 500) S = Math.min(S, (en - 150) / KW);
    oran = Math.min(2, W.devicePixelRatio || 1) * S; var kw = (tek ? SW : SW * 2) * S; kitap.style.width = kw + 'px'; kitap.style.height = SH * S + 'px'; kitap.style.left = (en - kw) / 2 + 'px'; kitap.style.top = ust + (80 + 23) * S + Math.max(0, (boy - ust - alt - KH * S) / 2) + 'px'; kitap.style.setProperty('--s', S);
    [solD, sagD].forEach(function (d, i) { d.style.width = SW * S + 'px'; d.style.left = i * SW * S + 'px'; d.style.display = tek && i ? 'none' : ''; }); [solB, sagB].forEach(function (b) { b.width = SW * oran; b.height = SH * oran; });
    kitap.classList.toggle('tek', tek); cev.width = (tek ? SW + 60 : SW * 2 + 60) * oran * .8; cev.height = (SH + 120) * oran * .8; Object.assign(cev.style, { left: -30 * S + 'px', top: -60 * S + 'px', width: (tek ? SW + 60 : SW * 2 + 60) * S + 'px', height: (SH + 120) * S + 'px' });
    sahneC.width = en * Math.min(1.5, devicePixelRatio || 1); sahneC.height = boy * Math.min(1.5, devicePixelRatio || 1); arka = {}; kabin(); kapak(); sekmeCiz(); goster(n);
  }
  /* roketin içi: yumuşak duvar, yuvarlak pencereler, tezgâh */
  function kabin() {
    var k = sahneC.getContext('2d'), en = sahneC.width, boy = sahneC.height; KS.arac(k, function (A) {
      k.setTransform(1, 0, 0, 1, 0, 0); k.fillStyle = A.dg(0, 0, 0, boy, ['#5a46b4', '#43308e', '#2c1c66']); k.fillRect(0, 0, en, boy); var u = Math.min(en, boy) / 1000; k.scale(u, u); var w = en / u, h = boy / u, i;
      for (i = 0; i < 14; i++) A.sis((i * 317) % w, (i * 211) % h, 260, 120, i % 2 ? '150,120,240' : '40,20,110', .16); for (i = 0; i < w; i += 230) { A.cizgi('M' + i + ' 0Q' + (i + 14) + ' ' + h / 2 + ' ' + i + ' ' + h, '#2c1c66', 7, .55); A.cizgi('M' + (i + 5) + ' 0Q' + (i + 19) + ' ' + h / 2 + ' ' + (i + 5) + ' ' + h, '#8a76e0', 3, .5); for (var j = 30; j < h; j += 120) A.D(i + 22, j, 6, '#8a76e0', { k: 2 }); }
      [[w * .02, h * .3, 120], [w * .985, h * .62, 130], [w * .93, h * .06, 90], [w * .08, h * .95, 100]].forEach(function (q, i) { A.D(q[0], q[1], q[2] + 26, '#ffb52e', { k: 5, d: 12 }); k.save(); k.beginPath(); k.arc(q[0], q[1], q[2], 0, 7); k.clip(); k.translate(q[0], q[1]); k.scale(q[2] / 90, q[2] / 90); A.gokyuzu(200 + i, 1, null, 24); k.restore(); A.cizgi(A.daire(q[0], q[1], q[2]), INK, 5); for (var j = 0; j < 8; j++) A.D(q[0] + cos(j * PI / 4) * (q[2] + 13), q[1] + sin(j * PI / 4) * (q[2] + 13), 5, '#fff0b0', { k: 2 }); });
      k.fillStyle = A.rg(w / 2, h / 2, h * .2, Math.max(w, h) * .75, ['rgba(255,220,160,.16)', 'rgba(20,8,60,.45)']); k.fillRect(0, 0, w, h);
    });
  }
  /* kapak ve sayfa kenarları */
  function kapak() {
    var c = golgeD, w = (tek ? SW : SW * 2) + 64, h = SH + 46 + 30, k = c.getContext('2d'); c.width = w * oran; c.height = h * oran; Object.assign(c.style, { width: w * S + 'px', height: h * S + 'px', left: -32 * S + 'px', top: -23 * S + 'px' });
    KS.arac(k, function (A) {
      k.scale(oran, oran); k.fillStyle = 'rgba(20,6,50,.4)'; k.fill(A.yuvar(8, 26, w - 14, h - 30, 34)); var g = A.yuvar(4, 4, w - 8, h - 38, 32); A.B(g, A.dg(0, 0, w, h, ['#4fa8ff', '#3a6cf0', '#5a48d8']), { k: 5, d: 9 }); k.save(); k.setLineDash([14, 12]); A.cizgi(A.yuvar(14, 14, w - 28, h - 58, 24), '#cfe6ff', 3, .8); k.restore();
      [[24, 24, 0], [w - 24, 24, 1], [w - 24, h - 58, 2], [24, h - 58, 3]].forEach(function (q) { k.save(); k.translate(q[0], q[1]); k.rotate(q[2] * PI / 2); A.B(A.yol('M-17 -17H44Q36 36 -17 44Z'), '#ffd23a', { k: 4, d: 5 }); k.restore(); });
      for (var i = 4; i >= 0; i--) { k.fillStyle = i % 2 ? '#e3d3b4' : '#fff8e8'; k.strokeStyle = 'rgba(90,60,40,.5)'; k.lineWidth = 1.4; var y = A.yuvar(32 - (tek ? 0 : i * 2), 23 + i * 1.6, w - 64 + i * (tek ? 2 : 4), SH + i * 1.4, 14); k.fill(y); k.stroke(y); }
    });
  }
  /* kâğıt: sulu boya lekeleri, iplik, bant, karalamalar */
  function kagit(i, s) {
    var key = i + '_' + s; if (arka[key]) return arka[key]; var L = Object.keys(arka); if (L.length > 7) delete arka[L[0]]; var c = arka[key] = D.createElement('canvas'), k = c.getContext('2d'), R = RENK[ad(i)], d = duzen(); c.width = SW * oran; c.height = SH * oran;
    KS.arac(k, function (A) {
      k.scale(oran, oran); var sol = !s, yol = new Path2D(), r = A.rasgele(i * 20 + s * 7 + 3), j; k.beginPath(); if (k.roundRect) k.roundRect(0, 0, SW, SH, tek ? [6, 14, 14, 6] : sol ? [14, 3, 3, 14] : [3, 14, 14, 3]); else k.rect(0, 0, SW, SH); k.clip(); k.fillStyle = A.dg(0, 0, SW, SH, ['#fffaf0', R[0], '#fff6e6']); k.fillRect(0, 0, SW, SH);
      for (j = 0; j < 9; j++) { var x0 = r() * SW, y0 = r() * SH; A.sis(x0, y0, 150 + r() * 120, 90 + r() * 80, j % 2 ? kod(R[1]) : kod(R[2]), .13); } for (j = 0; j < 6; j++) { k.globalAlpha = .1; k.strokeStyle = R[2]; k.lineWidth = 5; k.fillStyle = R[1]; var l = A.leke(i * 9 + j + s * 50, r() * SW, r() * SH, 60 + r() * 70, 50 + r() * 50, 11, .22); k.fill(l); k.stroke(l); } k.globalAlpha = 1;
      for (j = 0; j < 260; j++) { k.fillStyle = j % 2 ? 'rgba(120,80,50,.07)' : 'rgba(255,255,255,.5)'; k.fillRect(r() * SW, r() * SH, 1 + r() * 2.5, 1 + r() * 1.5); }
      function yildizcik(x, y, b, renk) { k.save(); k.translate(x, y); k.rotate(r() * .8 - .4); var p = new Path2D(); for (var q = 0; q < 10; q++) p.lineTo(sin(q * PI / 5) * (q % 2 ? b * .5 : b), -cos(q * PI / 5) * (q % 2 ? b * .5 : b)); p.closePath(); k.globalAlpha = .55; k.fillStyle = renk; k.fill(p); k.globalAlpha = .5; k.lineWidth = 2.4; k.lineJoin = 'round'; k.strokeStyle = R[2]; k.stroke(p); k.restore(); }
      function halkali(x, y, b) { k.save(); k.translate(x, y); k.rotate(-.35); k.globalAlpha = .5; A.cizgi(A.daire(0, 0, b), R[2], 2.6); A.cizgi(A.daire(0, 0, b * 1.8, b * .5), R[2], 2.6); k.restore(); }
      function rota(P, fz) { k.save(); k.setLineDash([3, 15]); A.cizgi(P, R[2], 5, .6); k.restore(); if (fz) { k.save(); k.translate(fz[0], fz[1]); k.rotate(fz[2]); k.scale(.62, .62); A.alev(0, 22, 9, -30, 1); A.B(A.yol('M-16 8L-30 28L-12 22ZM16 8L30 28L12 22Z'), '#ff8a1e', { d: 3 }); A.B(A.yol('M0 -42Q24 -16 14 24H-14Q-24 -16 0 -42Z'), '#fffaf0', { d: 5 }); A.D(0, -8, 8, '#5ac8ff'); k.restore(); } }
      if (i < SON) {
        if (sol) { var g = d.gez, sr = g[3]; for (j = 0; j < 3; j++) { k.globalAlpha = .16; k.fillStyle = [R[1], R[2], R[1]][j]; k.fill(A.leke(i * 5 + j + 80, g[1], g[2], sr * (1.5 - j * .1), sr * (1.36 - j * .12), 13, .2)); } k.globalAlpha = 1; for (j = 0; j < 9; j++) { var an = j / 9 * PI * 2 + .3; yildizcik(kis(g[1] + cos(an) * sr * 1.62, 26, SW - 26), kis(g[2] + sin(an) * sr * 1.28, 30, SH), 9 + r() * 8, '#ffd23a'); } }
        if (yassi) { yildizcik(300, 470, 11, '#ffd23a'); yildizcik(330, 46, 12, '#ffd23a'); } else if (tek) { rota('M330 700Q400 690 420 640', null); halkali(384, 760, 20); yildizcik(380, 1030, 14, '#ffd23a'); yildizcik(56, 730, 11, '#ffd23a'); yildizcik(706, 740, 12, '#ffd23a'); }
        else if (sol) { yildizcik(300, 540, 12, '#ffd23a'); yildizcik(40, 770, 10, '#ffd23a'); yildizcik(566, 486, 11, '#ffd23a'); } else { rota('M392 128C480 90 560 150 540 250C526 320 470 330 452 372', null); halkali(120, 690, 34); rota('M178 660Q190 560 130 470', null); yildizcik(70, 480, 15, '#ffd23a'); yildizcik(220, 760, 11, '#ffd23a'); yildizcik(560, 380, 11, '#ffd23a'); yildizcik(60, 40, 12, '#ffd23a'); }
        
      } else for (j = 0; j < 9; j++) { k.globalAlpha = .4; k.fillStyle = ['#ff7a5a', '#5ab8f0', '#ffd23a', '#8ad06a', '#b08af0'][j % 5]; var X = r() * SW, Y = (j % 2 ? 0 : SH) + (r() - .5) * 120; k.fill(A.leke(j + 300, X, Y, 26 + r() * 22, 22 + r() * 20, 9, .3)); for (var q = 0; q < 3; q++) { k.beginPath(); k.arc(X + r() * 110 - 55, Y + r() * 90 - 45, 3 + r() * 5, 0, 7); k.fill(); } k.globalAlpha = 1; }
      if (!tek) { k.fillStyle = sol ? A.dg(SW - 90, 0, SW, 0, ['rgba(90,50,40,0)', 'rgba(90,50,60,.1)', 'rgba(70,30,60,.38)']) : A.dg(90, 0, 0, 0, ['rgba(90,50,40,0)', 'rgba(90,50,60,.08)', 'rgba(70,30,60,.32)']); k.fillRect(sol ? SW - 90 : 0, 0, 90, SH); } else { k.fillStyle = A.dg(60, 0, 0, 0, ['rgba(90,50,40,0)', 'rgba(70,30,60,.3)']); k.fillRect(0, 0, 60, SH); }
      k.strokeStyle = 'rgba(90,60,70,.35)'; k.lineWidth = 2.5; k.strokeRect(1, 1, SW - 2, SH - 2);
    }); return c;
  }
  function kod(h) { return parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16); }

  /* ---------- üst sekmeler: gezegenler + roket ---------- */
  function sekmeCiz() {
    sekme.forEach(function (e, i) {
      var c = e.firstChild, w = tek ? 66 : 94, h = 100, k = c.getContext('2d'), sec = i === n, R = RENK[ad(i)]; e.style.width = w * S + 'px'; e.style.height = h * S + 'px'; e.style.left = (14 + i * (tek ? 67 : 97)) * S + 'px'; e.style.top = (sec ? -99 : -88) * S + 'px'; e.style.zIndex = sec ? 2 : 0; c.width = w * oran; c.height = h * oran; c.style.width = c.style.height = '100%';
      KS.arac(k, function (A) { k.scale(oran, oran); A.B(A.yuvar(3, 3, w - 6, h + 30, 20), A.dg(0, 0, 0, h, sec ? ['#fffaf0', R[0]] : [R[1], R[2]]), { k: 4, d: 5 }); k.translate(w / 2, 36); if (i === SON) { k.rotate(.5); k.scale(.56, .56); A.alev(0, 22, 9, -26, 1); A.B(A.yol('M-16 8L-30 28L-12 22ZM16 8L30 28L12 22Z'), '#ff8a1e', { d: 3 }); A.B(A.yol('M0 -42Q24 -16 14 24H-14Q-24 -16 0 -42Z'), '#fffaf0', { d: 5 }); A.D(0, -8, 8, '#5ac8ff'); } });
      if (i < SON) { if (YER[i] === 'saturn') KS.saturn(k, 0, 0, tek ? 13 : 16, -.3, 0, oran); else KS.kure(k, YER[i], 0, 0, tek ? 20 : 24, .4, YER[i] === 'uranus' ? PI / 2 : 0, oran, { isi: 0, k: 3 }); if (YER[i] === 'pluton' && W.KAYIT && !KAYIT.acik('pluton')) { k.globalAlpha = .55; k.fillStyle = '#4a3a86'; k.beginPath(); k.arc(0, 0, tek ? 20 : 24, 0, 7); k.fill(); k.globalAlpha = 1; } }
    });
  }

  /* ---------- sayfa içeriği ---------- */
  function koy(e, ust, x, y, don) { ust.appendChild(e); e.style.left = x * S + 'px'; e.style.top = y * S + 'px'; e.style.setProperty('--d', (don || 0) + 'deg'); return e; }
  function goster(i) {
    n = i; if (!kitap) return; [solD, sagD].forEach(function (d) { while (d.lastChild !== d.firstChild) d.removeChild(d.lastChild); }); C = []; gz = null; rk = null; ucur = null; var d = duzen(), U = [solD, sagD]; solB.getContext('2d').drawImage(kagit(i, 0), 0, 0); if (!tek) sagB.getContext('2d').drawImage(kagit(i, 1), 0, 0);
    if (i < SON) {
      var a = YER[i], e = yap('df-gez', null, 'canvas'), g = d.gez, b = g[3] * (a === 'saturn' ? 3.300 : 2.7); e.width = e.height = b * oran; e.style.width = e.style.height = b * S + 'px'; koy(e, U[g[0]], g[1], g[2]); gz = { e: e, k: e.getContext('2d'), a: a, f: 0, v: .35, z: 9, r: g[3], b: b }; e._gez = 1; KS.hazirla([a]).then(function () { if (gz && gz.a === a) gezCiz(); });
      koy(madalya(a), U[d.halka[0]], d.halka[1], d.halka[2]); d.c.forEach(function (q, j) { var id = a + '_' + (j + 1), c = KS.olustur(id, { boy: q[3] * S, oran: Math.min(1.6, devicePixelRatio || 1), bulundu: var_(id) && bekleyen.indexOf(id) < 0 }); c.el.className = 'df-c' + (c.bulundu ? '' : ' yok'); c.el._c = c; c.j = j; C.push(c); koy(c.el, U[q[0]], q[1], q[2], q[4]); });
      var fz = yap('df-ucur', null, 'canvas'), Z = tek ? [0, 690, 215, 120] : yassi ? [1, 330, 74, 132] : [1, 500, 112, 138]; if (bosMu()) Z[3] *= 1.3;   /* hiç resim yokken yapılacak tek şey bu roket: iri dursun */ fz.width = fz.height = Z[3] * oran; fz.style.width = fz.style.height = Z[3] * S + 'px'; fz._git = a; koy(fz, U[Z[0]], Z[1], Z[2]); fzCiz(fz); ucur = fz;
    } else roketSayfa(d, U);
    [-1, 1].forEach(function (y) { kose[y].style.display = (y < 0 ? n > 0 : n < SON) ? '' : 'none'; }); if (n !== goster.son) { goster.son = n; sekmeCiz(); }
  }
  /* sayfadaki küçük roket: dokununca bu gezegene götürür */
  var ucur = null;
  function fzCiz(e) { var k = e.getContext('2d'), w = e.width; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, w, w); KS.arac(k, function (A) { k.scale(w / 100, w / 100); k.translate(50, 46); k.rotate(.6); k.scale(.86, .86); A.alev(0, 22, 9, -(26 + sin(t * 14) * 4), t); A.B(A.yol('M-14 6L-30 28L-10 22ZM14 6L30 28L10 22Z'), '#ff8a1e', { d: 3 }); A.B(A.yol('M0 -44Q26 -16 14 24H-14Q-26 -16 0 -44Z'), '#fffaf0', { d: 5, k: 3 }); A.B(A.yol('M0 -44Q13 -31 17 -20Q0 -14 -17 -20Q-13 -31 0 -44Z'), '#ff5a4a', { d: 3 }); A.D(0, -3, 9, '#5ac8ff', { k: 3 }); }); }
  /* gösteren el: hiç keşif yoksa roket düğmesine, varsa renkli bir çıkartmaya dokunur; ilk dokunuşta gider */
  var elE = null, elH = null, elBek = -1, elT = 0;
  function bosMu() { return !KS.hepsi.some(var_); }
  function elKur(sn) { elBek = sn; }
  function elSil() { elBek = -1; elH = null; if (elE) elE.classList.remove('var'); }
  function elAdim(dt) {
    if (elBek > 0 && !ucan && !soz && (elBek -= dt) <= 0) { var c = C.find(function (q) { return q.bulundu; }); elH = c ? c.el : ucur; elT = 0; if (elH) { if (!elE) { elE = yap('df-el', kok); elE.innerHTML = '<i>' + (W.IKON && IKON.el ? IKON.el() : '') + '</i>'; } var b = kutu(elH); elE.style.left = b.x + 'px'; elE.style.top = b.y + 'px'; elE.classList.add('var'); if (elH === ucur) { oynat(ucur, 'cagir'); if (bosMu() && !bosDedi) bosSoz(); } } }
    if (elH) { elT += dt; if (elT > 7) { var u = elH === ucur && bosMu(); elSil(); if (u) elKur(3); } }
  }
  function cagir() { if (ucur) oynat(ucur, 'cagir'); }
  function yolaCik(a) {
    var e = ucur; if (!e || e._gitti) return; e._gitti = 1; sustur(); ses('firlat', { guc: .7 }); e.classList.add('gitti'); if (W.ANLATICI && ANLATICI.sus) ANLATICI.sus();
    setTimeout(function () { if (!acik) return; var nerden = once; kapat(); if (!W.UCUS) return; if (nerden === 'giris' && W.GIRIS && GIRIS.kapat) GIRIS.kapat(); Promise.resolve(UCUS.ac(a)).then(function () { var h = UCUS.D.find(function (q) { return q.ad === a; }); if (h && UCUS.acik) { h.kilit = false; UCUS.R.pilot = { d: h, t: 0 }; } }).catch(function (x) { MV.hata(x, 'defter uçuş'); }); }, 750);
  }
  function madalya(a) { // üç kademe halkası, her birinin üç yıldızı
    var c = yap('df-hlk', null, 'canvas'), k = c.getContext('2d'), z = duzen().halka[3], w = 420, h = 96, y = W.KAYIT ? KAYIT.yer(a) : { kademe: 0, yildiz: [0, 0, 0] }; if (tek) { w = 250; h = 270; } c.width = w * oran * z; c.height = h * oran * z; c.style.width = w * S * z + 'px'; c.style.height = h * S * z + 'px';
    KS.arac(k, function (A) { k.scale(oran * z, oran * z); for (var i = 0; i < 3; i++) { var X = tek ? 125 : 72 + i * 138, Y = tek ? 46 + i * 88 : 46, var1 = y.yildiz[i] > 0, R = [['#ffc08a', '#d07a3a'], ['#ffffff', '#a8b4dc'], ['#fff0a0', '#ffb52e']][i]; k.save(); k.translate(X, Y); if (!var1 && i > y.kademe) k.globalAlpha = .4; A.B(A.yuvar(-60, -33, 120, 66, 33), var1 ? A.dg(0, -33, 0, 33, R) : 'rgba(92,74,150,.2)', { k: 3.4, d: 5, g: var1 ? .26 : 0, i: var1 ? .5 : 0, kr: var1 ? INK : 'rgba(92,74,150,.7)' }); for (var j = 0; j < 3; j++) { var p = new Path2D(), sx = (j - 1) * 33, sy = j === 1 ? -3 : 3; for (var q = 0; q < 10; q++) p.lineTo(sx + sin(q * PI / 5) * (q % 2 ? 8 : 15.500), sy - cos(q * PI / 5) * (q % 2 ? 8 : 15.500)); p.closePath(); A.B(p, j < y.yildiz[i] ? '#ffd23a' : 'rgba(92,74,150,.3)', { k: j < y.yildiz[i] ? 3 : 1.6, d: 3, g: j < y.yildiz[i] ? .25 : 0, i: j < y.yildiz[i] ? .6 : 0 }); } k.restore(); } }); return c;
  }
  function gezCiz() {
    if (!gz) return; var k = gz.k, m = gz.e.width / 2, z = 1 + (gz.z < .7 ? sin(gz.z / .7 * PI * 2) * .07 * (1 - gz.z / .7) : 0), a = gz.a, r = gz.r; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, m * 2, m * 2); k.setTransform(oran * z, 0, 0, oran * z, m, m + sin(t * 1.1) * 4 * oran);
    if (a === 'saturn') KS.saturn(k, 0, 0, r * .68, -.28, gz.f * 2.5, oran); else if (a === 'uranus') { halkaU(k, r * .82, false); KS.kure(k, a, 0, 0, r * .82, -gz.f, PI / 2, oran, { isi: '130,220,255', k: 4 }); halkaU(k, r * .82, true); } else KS.kure(k, a, 0, 0, r, (a === 'pluton' ? PI : 0) + (a === 'venus' ? gz.f : -gz.f), { mars: .4, dunya: .4, neptun: .45 }[a] || 0, oran, { isi: '255,240,200', k: 4 });
  }
  function halkaU(k, r, on) { KS.arac(k, function (A) { k.save(); k.rotate(.16); [[1.5, INK, 7], [1.5, '#f4ffff', 3.500], [1.34, '#8fd0e0', 2.500]].forEach(function (h) { var p = new Path2D(); p.ellipse(0, 0, r * h[0] * .2, r * h[0], 0, on ? -PI / 2 : PI / 2, on ? PI / 2 : PI * 1.5); A.cizgi(p, h[1], h[2]); }); k.restore(); }); }

  /* ---------- roket boyama ---------- */
  function roketSayfa(d, U) {
    var K = W.KAYIT ? KAYIT.roket() : { boya: 0, parca: {} }, R = W.ROKET, q = d.roket, e = yap('df-roket', null, 'canvas'), b = q[3]; e.width = b * .8 * oran; e.height = b * oran; e.style.width = b * .8 * S + 'px'; e.style.height = b * S + 'px'; koy(e, U[q[0]], q[1], q[2]); rk = { e: e, k: e.getContext('2d'), v: 9, z: 9, boya: K.boya || 0, b: b, simdi: null, eski: null }; rk.simdi = roketResim(rk.boya); roketCiz();
    var L = R ? R.BOYALAR : [['#fff6ea', '#ff7a1e', '#ffc02e'], ['#eafaff', '#2288f0', '#4fd0f2'], ['#ffe6f1', '#ff4f97', '#ff9ac8'], ['#8fe06a', '#24b063', '#3fbf5a'], ['#6f4fe0', '#e04fc4', '#3a2a9c'], ['#fff', '#f0404e', '#ffc93a']].map(function (c) { return { zemin: c[0], renk: c[1], iki: c[2] }; }), w = d.kova, sut = tek || yassi ? 6 : 3; rk.kova = [];
    L.forEach(function (B, i) { var x = w[1] + ((i % sut) - (sut - 1) / 2) * w[3] / sut, y = w[2] + (sut === 6 ? 0 : (i < 3 ? -86 : 86)), c = kova(B, sut === 6 ? (yassi ? 108 : 122) : 164); c._boya = i; koy(c, U[w[0]], x, y); rk.kova.push(c); if (i === rk.boya) c.classList.add('sec'); });
    var P = R ? R.PARCALAR : [], V = K.parca || {}, pw = d.parca, ps = tek || yassi ? 6 : 4, sr, hep = W.UZAY && UZAY.bayrak.acikhepsi; sr = -1; P.forEach(function (pr, i) { var son = i >= ps * Math.floor(P.length / ps), kalan = P.length % ps || ps, x = pw[1] + ((i % ps) - ((son ? kalan : ps) - 1) / 2) * pw[3] / ps, y = pw[2] + (Math.floor(i / ps) - (ps === 6 ? .5 : 1)) * (ps === 6 ? 116 : 128), v1 = !!(V[pr.ad] || hep), sirada = !v1 && sr < 0, c; if (sirada) sr = i; c = parcaResim(pr.ad, v1 || sirada); if (sirada) { c._var = false; c.classList.add('sirada'); } c._parca = pr.ad; koy(c, U[pw[0]], x, y, (i * 37 % 9) - 4); });
    if (sr >= 0 && W.KAYIT) koy(yildizYolu(P[sr].ad, sr ? P[sr - 1].yildiz : 0, P[sr].yildiz, KAYIT.toplam()), U[pw[0]], pw[1], tek ? 806 : yassi ? 218 : 372);
  }
  function yildizYolu(a, bas, son, top) { // dolan yıldızlar → sıradaki parça
    var m = son - bas, ar = Math.min(38, 440 / m), w = 540, h = 56, c = yap('df-yol', null, 'canvas'), k = c.getContext('2d'), x0 = (w - m * ar - 56) / 2; c.width = w * oran; c.height = h * oran; c.style.width = w * S + 'px'; c.style.height = h * S + 'px'; KS.arac(k, function (A) { k.scale(oran, oran); A.B(A.yuvar(x0 - 12, 4, m * ar + 80, 48, 24), 'rgba(255,253,246,.95)', { k: 3, g: 0, i: 0 }); for (var i = 0; i < m; i++) { var p = new Path2D(), X = x0 + ar * (i + .5) + 2, r = Math.min(16, ar * .5), dolu = i < top - bas; for (var q = 0; q < 10; q++) p.lineTo(X + sin(q * PI / 5) * (q % 2 ? r * .52 : r), 28 - cos(q * PI / 5) * (q % 2 ? r * .52 : r)); p.closePath(); A.B(p, dolu ? '#ffd23a' : 'rgba(92,74,150,.25)', { k: dolu ? 2.4 : 1.6, d: 3, g: dolu ? .25 : 0, i: dolu ? .6 : 0 }); } }); var f = null; try { f = parcaFoto(a); } catch (e) { } if (f && f.width) { var kr = PK[a], fz = f.width / 200; k.drawImage(f, kr[0] * fz, kr[1] * fz, kr[2] * fz, kr[2] * fz, x0 + m * ar + 8, 5, 46, 46); } return c;
  }
  function roketResim(b) { var K = W.KAYIT ? KAYIT.roket() : {}, P = {}; for (var a in K.parca || {}) if (K.parca[a]) P[a] = 1; if (UZAY.bayrak.acikhepsi && W.ROKET) P = ROKET.acik(99); var ky = [b, Object.keys(P), rk.b, S].join(); if (RF[ky]) return RF[ky]; try { if (W.ROKET && ROKET.fotograf) return RF[ky] = ROKET.fotograf({ boya: b, parca: P, en: Math.round(rk.b * .8 * S), boy: Math.round(rk.b * S), alev: .5, aci: 0 }); } catch (e) { MV.hata(e, 'defter roket'); } return null; }
  function roketCiz() { // yeni boya alttan yukarı dalga dalga kaplar
    var k = rk.k, w = rk.e.width, h = rk.e.height, z = rk.z < .8 ? sin(rk.z / .8 * PI) * .06 : 0; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, w, h); k.translate(w / 2 + sin(rk.z * 40) * (rk.z < .4 ? 4 : 0), h / 2 + sin(t * 1.3) * h * .008 - z * h); var q = kis(rk.v / .9, 0, 1); if (rk.eski && q < 1) { k.globalAlpha = 1; k.drawImage(rk.eski, -w / 2, -h / 2, w, h); k.save(); k.beginPath(); var y0 = h / 2 - q * h * 1.12; k.moveTo(-w, h); for (var x = -w / 2; x <= w / 2; x += w / 24) k.lineTo(x, y0 + sin(x / w * 16 + t * 9) * h * .022); k.lineTo(w, h); k.clip(); k.clearRect(-w / 2, -h / 2, w, h); if (rk.simdi) k.drawImage(rk.simdi, -w / 2, -h / 2, w, h); k.restore(); } else if (rk.simdi) k.drawImage(rk.simdi, -w / 2, -h / 2, w, h);
    k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'destination-out'; var gs = k.createLinearGradient(0, h * .8, 0, h * .95); gs.addColorStop(0, 'rgba(0,0,0,0)'); gs.addColorStop(1, '#000'); k.fillStyle = gs; k.fillRect(0, h * .8, w, h * .2); k.globalCompositeOperation = 'source-over';
  }
  function kova(B, b) { var c = yap('df-kova', null, 'canvas'), k = c.getContext('2d'); c.width = c.height = b * oran; c.style.width = c.style.height = b * S + 'px'; KS.arac(k, function (A) { k.scale(oran * b / 160, oran * b / 160); k.translate(80, 84); k.fillStyle = 'rgba(43,21,64,.2)'; k.fill(A.daire(4, 58, 54, 12)); A.cizgi('M-46 -30Q0 -98 46 -30', INK, 9); A.cizgi('M-46 -30Q0 -98 46 -30', '#d5cdf2', 4); A.B(A.yol('M-50 -30L-40 50Q0 68 40 50L50 -30Z'), A.dg(-50, 0, 50, 0, ['#ffffff', '#cfc6ee', '#9a8fd0']), { k: 4, d: 8 }); k.save(); k.clip(A.yol('M-50 -30L-40 50Q0 68 40 50L50 -30Z')); k.fillStyle = B.iki; k.fillRect(-60, 6, 120, 24); k.fillStyle = B.zemin; k.fillRect(-60, 24, 120, 8); k.restore(); var p = A.yol('M-50 -30Q-50 -46 0 -46Q50 -46 50 -30Q50 -18 36 -16Q34 8 24 8Q15 8 15 -12Q0 -10 -8 -12Q-10 22 -21 22Q-32 22 -32 -16Q-50 -18 -50 -30Z'); A.B(p, B.renk, { k: 4, d: 5, i: .5 }); A.B(A.daire(0, -32, 38, 8), B.renk, { k: 0, d: -3, g: .3 }); A.pirilti(-30, -6, 9, '#fff', .9); }); return c; }
  function parcaResim(a, v) { var b = tek ? 104 : yassi ? 96 : 118, c = yap('df-parca' + (v ? '' : ' yok'), null, 'canvas'), k = c.getContext('2d'); c.width = c.height = b * oran; c.style.width = c.style.height = b * S + 'px'; c._var = v; KS.arac(k, function (A) { k.scale(oran * b / 120, oran * b / 120); var y = A.yuvar(8, 8, 104, 104, 30); if (v) { k.fillStyle = 'rgba(43,21,64,.22)'; k.fill(A.yuvar(10, 13, 104, 104, 30)); } A.B(y, v ? '#fffdf6' : 'rgba(92,74,150,.18)', { k: 3, d: 0, g: 0, i: 0, kr: v ? 'rgba(43,21,64,.6)' : 'rgba(92,74,150,.45)' }); if (v) A.B(A.yuvar(15, 15, 90, 90, 24), A.dg(0, 0, 0, 110, ['#8a7af0', '#4a34a8']), { k: 0, d: 4 }); }); var f = null; try { f = parcaFoto(a); } catch (e) { MV.hata(e, 'defter parça'); } if (f && f.width) { var g = D.createElement('canvas'); g.width = g.height = 256; var q = g.getContext('2d'); var kr = PK[a] || [0, 0, 200], fz = f.width / 200; q.drawImage(f, kr[0] * fz, kr[1] * fz, kr[2] * fz, kr[2] * fz, 0, 0, 256, 256); if (!v) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(92,74,150,.86)'; q.fillRect(0, 0, 256, 256); k.globalAlpha = .5; } k.save(); k.clip(new Path2D('M39 15H81A24 24 0 0 1 105 39V81A24 24 0 0 1 81 105H39A24 24 0 0 1 15 81V39A24 24 0 0 1 39 15Z')); k.drawImage(g, 15, 15, 90, 90); k.restore(); k.globalAlpha = 1; } return c; }
  function parcaFoto(a) { return PF[a] || (PF[a] = W.ROKET && ROKET.fotograf({ tek: a, parca: [a], en: 300, boy: 300, alev: .4 })); }
  var RF = {}, PF = {}, PK = { anten: [62, 0, 76], kanat: [2, 72, 76], fener: [14, 42, 76], bayrak: [0, 100, 80], itici: [14, 88, 76], firildak: [-4, 96, 62], halka: [46, 14, 116], pelerin: [44, 92, 116], canak: [38, 34, 66], isik: [48, 36, 70], gokkusagi: [62, 128, 72] }; // parçanın resimdeki yeri (200'lük kare)
  function boya(i) {
    if (!rk || rk.v < .5) return; rk.kova.forEach(function (c, j) { c.classList.toggle('sec', j === i); if (j === i) oynat(c, 'zip'); }); ses('kar'); ses('sihir', { gecik: .15, guc: .7 }); rk.z = 0; if (i === rk.boya) return; rk.eski = rk.simdi; rk.simdi = roketResim(i); rk.boya = i; rk.v = 0; if (W.KAYIT) KAYIT.roket({ boya: i }); var b = kutu(rk.e); serp(b.x, b.y + b.h * .3, 14, ['#ffd23a', '#ff7aa8', '#5ac8ff', '#8ad06a']);
  }

  /* ---------- sayfa çevirme: kıvrılan kâğıt ---------- */
  function resim(i, s) { // sayfanın o anki resmi (çıkartmalarıyla)
    if (tek && s) return null; var c = D.createElement('canvas'), k = c.getContext('2d'), z = oran * .8, d = duzen(), a = YER[i]; c.width = SW * z; c.height = SH * z; k.drawImage(kagit(i, s), 0, 0, c.width, c.height); k.scale(z, z);
    if (i < SON) { if (d.gez[0] === s) { var eg = gz, tv = null; if (!gz || gz.a !== a) { var e = D.createElement('canvas'), b = d.gez[3] * (a === 'saturn' ? 3.300 : 2.7); e.width = e.height = b * oran; gz = { e: e, k: e.getContext('2d'), a: a, f: 0, z: 9, r: d.gez[3], b: b }; } gezCiz(); tv = gz; gz = eg; k.drawImage(tv.e, d.gez[1] - tv.b / 2, d.gez[2] - tv.b / 2, tv.b, tv.b); var m = madalya(a), mw = m.width / oran, mh = m.height / oran; k.drawImage(m, d.halka[1] - mw / 2, d.halka[2] - mh / 2, mw, mh); }
      d.c.forEach(function (q, j) { if (q[0] !== s) return; var id = a + '_' + (j + 1), cc = i === n ? C[j] : null; k.save(); k.translate(q[1], q[2]); k.rotate(q[4] * PI / 180); KS.ciz(k, id, q[3], { t: cc ? cc.t : 2, f: cc ? cc.f : 0, a: cc ? cc.a : 0, v: cc ? cc.v : 99, oran: z, bulundu: var_(id) && bekleyen.indexOf(id) < 0 }); k.restore(); }); }
    else { var kap = [solD, sagD]; if (i !== n) { if (!cevRoket) { var er = rk; cevRoket = [D.createElement('div'), D.createElement('div')]; roketSayfa(d, cevRoket); rk = er; } kap = cevRoket; } kap[s].childNodes.forEach(function (e) { if (e === solB || e === sagB) return; var w = e.width / oran, h = e.height / oran; k.drawImage(e, parseFloat(e.style.left) / S - w / 2, parseFloat(e.style.top) / S - h / 2, w, h); }); }
    return c;
  }
  var cevRoket = null;
  function cevirBasla(y) { // y: +1 ileri, -1 geri
    if (cevir || ucan) return false; var h = n + y; return h < 0 || h > SON ? false : cevirKur(h);
  }
  function cevirKur(h) {
    var y = h > n ? 1 : -1, a = y > 0 ? n : h, b = y > 0 ? h : n; sustur(); if (h < SON) KS.hazirla([1, 2, 3, 4].map(function (j) { return YER[h] + '_' + j; }).concat(YER[h]));
    cevir = { h: h, y: y, p: y > 0 ? 0 : 1, hedef: null, v: 0, A: [resim(a, 0), resim(a, 1)], B: [resim(b, 0), resim(b, 1)] }; cevRoket = null; cevCiz(); kitap.classList.add('cevriliyor'); return true;
  }
  function bitir(h) { if (cevir) cevir.hedef = h; }
  function cevCiz() {
    var c = cevir, k = ck, z = oran * .8, w = SW, H = SH, P = c.p; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, cev.width, cev.height); k.setTransform(z, 0, 0, z, 30 * z, 60 * z); var ox = tek ? 0 : w;
    if (tek) k.drawImage(c.B[0], 0, 0, w, H); else { if (P < .999) k.drawImage(c.A[0], 0, 0, w, H); if (P > .001) k.drawImage(c.B[1], w, 0, w, H); if (P >= .999) k.drawImage(c.B[0], 0, 0, w, H); if (P <= .001) k.drawImage(c.A[1], w, 0, w, H); }
    if (P <= .001 && !tek || P >= .999) return; var N = 44, th = P * PI, kv = sin(th) * 1.15, x = 0, yk = 0, X = [0], Z = [0], F = []; for (var i = 0; i < N; i++) { var s = (i + .5) / N, f = th - kv * (s - .12) * (P < .5 ? 1 : 1); f = kis(f, 0, PI); x += cos(f) / N; yk += sin(f) / N; X.push(x); Z.push(yk); F.push(f); }
    var gx = ox + X[N] * w; k.save(); k.beginPath(); k.rect(0, 0, tek ? w : w * 2, H); k.clip(); var gr = k.createLinearGradient(gx - 40, 0, gx + 130 * (1 - P) + 40, 0); gr.addColorStop(0, 'rgba(40,14,60,' + .34 * sin(th) + ')'); gr.addColorStop(1, 'rgba(40,14,60,0)'); k.fillStyle = gr; k.fillRect(Math.max(ox, gx - 40), 0, 240, H); if (!tek && P > .3) { k.fillStyle = 'rgba(40,14,60,' + .22 * sin(th) + ')'; k.fillRect(Math.min(ox, gx - 30), 0, Math.max(0, ox - gx + 30), H); } k.restore();
    var yv = function (q) { return (Math.round((q + 30) * z) / z) - 30; }; for (i = 0; i < N; i++) { var x0 = yv(ox + X[i] * w), x1 = yv(ox + X[i + 1] * w), on = x1 >= x0, src = tek ? (on ? c.A[0] : null) : on ? c.A[1] : c.B[0], e = 1 + Z[i] * .11, l = Math.min(x0, x1), g = Math.abs(x1 - x0); if (!g) continue; var yy = -(e - 1) * H * .5, sw = src ? src.width / N : 0, hh = H * e; if (src) k.drawImage(src, on ? i * sw : (N - 1 - i) * sw, 0, sw, src.height, l, yy, g, hh); else { k.fillStyle = '#f6ead2'; k.fillRect(l, yy, g, hh); }
      var c1 = cos(F[i]), kr = on ? (1 - c1) * .42 : (1 + c1) * .3; k.fillStyle = kr >= 0 ? 'rgba(50,20,80,' + kr + ')' : ''; k.fillRect(l, yy, g, hh); if (!on) { k.fillStyle = 'rgba(255,255,255,' + Math.pow(Math.max(0, -cos(F[i] - .9)), 6) * .3 + ')'; k.fillRect(l, yy, g, hh); } }
    var xs = ox + X[N] * w, es = 1 + Z[N] * .11; k.strokeStyle = 'rgba(90,60,70,.55)'; k.lineWidth = 2.5; k.beginPath(); k.moveTo(xs, -(es - 1) * H * .5); k.lineTo(xs, H + (es - 1) * H * .5); k.stroke();
  }
  function cevAdim(dt) {
    var c = cevir; if (c.hedef != null) { var u = c.hedef - c.p; c.v += (u * 62 - c.v * 13) * dt; if (Math.abs(c.v) < 1.1 && Math.abs(u) > .02) c.v = u > 0 ? 1.1 : -1.1; c.p += c.v * dt; if ((u > 0) !== (c.hedef - c.p > 0) || Math.abs(c.hedef - c.p) < .004) { c.p = c.hedef; var gitti = c.y > 0 ? c.hedef === 1 : c.hedef === 0; cevir = null; kitap.classList.remove('cevriliyor'); if (gitti) { goster(c.h); varis(); } return; } } cevCiz();
  }
  function varis() { if (n === SON) soyle('boya1', { hemen: false, oncelik: 2 }); else { kk = 0; if (bosMu()) elKur(2); } yapistirSira(); }
  function git(h) { if (h === n || cevir || ucan) return; ses('fuu', { hiz: 1.4, guc: .6 }); if (cevirKur(h)) bitir(h > n ? 1 : 0); }

  /* ---------- yeni çıkartma uçup yapışır ---------- */
  function yapistirSira() { if (ucan || !acik || cevir) return; var i = C.findIndex(function (c) { return bekleyen.indexOf(c.id) >= 0; }); if (i < 0) return; var c = C[i]; bekleyen.splice(bekleyen.indexOf(c.id), 1); ucan = { c: c, t: 0, vur: false }; c.bulundu = true; c.el.classList.remove('yok'); c.el.classList.add('ucan'); c.el.style.opacity = 0; ses('sihir'); }
  function ucAdim(dt) {
    var u = ucan, e = u.c.el, K = .95; u.t += dt; var q = kis(u.t / K, 0, 1), z = q * q * (3 - 2 * q); if (!u.vur) { e.style.opacity = Math.min(1, u.t * 6); e.style.transform = 'translate(-50%,-50%) translate(' + (1 - z) * 38 + 'vmin,' + -(sin(q * PI) * 16 + (1 - z) * 30) + 'vmin) rotate(' + (1 - z) * 400 + 'deg) scale(' + (2.1 - 1.1 * q * q * q) + ')'; if (q >= 1) { u.vur = true; e.style.transform = ''; e.classList.remove('ucan'); oynat(e, 'yapis'); ses('tak'); ses('kutla', { gecik: .1, guc: .6 }); var b = kutu(e); serp(b.x, b.y, 18); kitap.classList.remove('sars'); void kitap.offsetWidth; kitap.classList.add('sars'); } }
    else if (u.t > K + .45) { ucan = null; canlan(u.c); }
  }
  /* küçük yıldız serpintisi (DOM; en çok 24) */
  function kutu(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }
  function serp(x, y, m, renk) { for (var i = 0; i < m && parilti.length < 24; i++) { var e = yap('df-yld', kok), a = i / m * PI * 2 + Math.random() * .5, h = 160 + Math.random() * 260; e.style.background = renk ? renk[i % renk.length] : i % 3 ? '#ffd23a' : '#fff6d0'; parilti.push({ e: e, x: x, y: y, vx: cos(a) * h, vy: sin(a) * h - 120, t: 0, b: .7 + Math.random() * .9 }); } }
  function serpAdim(dt) { for (var i = parilti.length - 1; i >= 0; i--) { var q = parilti[i]; q.t += dt; q.vy += 420 * dt; q.vx *= 1 - 1.6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > .9) { q.e.remove(); parilti.splice(i, 1); } else q.e.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px) rotate(' + q.t * 300 + 'deg) scale(' + q.b * (1 - q.t / .9) + ')'; } }

  /* ---------- dokunma ---------- */
  var SESI = { merkur_1: 'sicak', merkur_2: 'sicak', merkur_3: 'buz', merkur_4: 'boing', venus_1: 'sicak', venus_2: 'patla', venus_3: 'fuu', venus_4: 'fuu', dunya_1: 'kuyruklu', dunya_2: 'uydu', dunya_3: 'balina', dunya_4: 'patla', ay_1: 'boing', ay_2: 'popo', ay_3: 'inis', ay_4: 'halka', mars_1: 'carp', mars_2: 'yukselen', mars_3: 'sihir', mars_4: 'uydu', jupiter_1: 'fuu', jupiter_2: 'simsek', jupiter_3: 'tik', jupiter_4: 'uydu', saturn_1: 'buz', saturn_2: 'buz', saturn_3: 'su', saturn_4: 'halka', uranus_1: 'takla', uranus_2: 'buz', uranus_3: 'kartopu', uranus_4: 'halka', neptun_1: 'fuu', neptun_2: 'buz', neptun_3: 'kar', neptun_4: 'patla', pluton_1: 'sihir', pluton_2: 'boing', pluton_3: 'buz', pluton_4: 'uydu' };
  function oynat(e, s) { e.classList.remove(s); void e.offsetWidth; e.classList.add(s); }
  function sustur() { if (soz) { soz.tut = false; soz.el.classList.remove('konus'); soz = null; } }
  function canlan(c) { sustur(); c.dokun(); if (!c.bulundu) { oynat(c.el, 'salla'); ses('sihir', { guc: .6 }); cagir(); elKur(1.5); if (bosMu()) bosSoz(); else if (gz) soyle(gz.a + '_ad', { gecik: .3 }); return; } soz = c; c.tut = true; c.sozBas = t; c.el.classList.add('konus'); ses(SESI[c.id] || 'topla', { guc: .8 }); soyle(c.id, { gecik: .35 }); }
  function hangi(x, y) { // parmağın altındaki: önce çıkartma (yuvarlak alan), sonra öğe
    var e, i, b; if (cevir) return null; for (i = 0; i < C.length; i++) { b = kutu(C[i].el); if (Math.hypot(x - b.x, y - b.y) < b.w * .43) return C[i].el; } if (gz) { b = kutu(gz.e); if (Math.hypot(x - b.x, y - b.y) < gz.r * S * 1.12) return gz.e; } e = D.elementFromPoint(x, y); while (e && e !== kok) { if (e._boya != null || e._parca || e._git || e._sekme != null || e._kose || e === kapatD || rk && e === rk.e) return e; e = e.parentNode; } return null;
  }
  function bas(e) {
    if (!acik || p) return; e.preventDefault(); elSil(); try { kok.setPointerCapture(e.pointerId); } catch (x) { } var r = kitap.getBoundingClientRect(); p = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: performance.now(), vx: 0, h: hangi(e.clientX, e.clientY), sur: false, ic: e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 10 }; if (p.h) p.h.classList.add('bas');
  }
  function surukle(e) {
    if (!p || e.pointerId !== p.id) return; var dx = e.clientX - p.x, D0 = e.clientX - p.x0, s = performance.now(), dt = Math.max(1, s - p.t); p.vx = p.vx * .6 + dx / dt * 1000 * .4; p.x = e.clientX; p.t = s;
    if (gz && p.h === gz.e) { gz.f += dx / (gz.r * S); gz.v = kis(p.vx / (gz.r * S), -9, 9); if (Math.abs(D0) > 14) p.sur = true; return; }
    if (!p.sur && Math.abs(D0) > 14 && Math.abs(D0) > Math.abs(e.clientY - p.y0) * .8 && p.ic && !ucan && !cevir) { p.sur = true; if (p.h) p.h.classList.remove('bas'); p.h = null; if (cevirBasla(D0 < 0 ? 1 : -1)) { p.c = cevir; ses('ac', { guc: .5 }); } }
    if (p.c && cevir === p.c) { var g = SW * S * (tek ? 1 : 1.7), q = kis((p.c.y > 0 ? -D0 : D0) / g, 0, 1); cevir.p = p.c.y > 0 ? q : 1 - q; }
  }
  function birak(e) {
    if (!p || e && e.pointerId !== p.id) return; var q = p, h = q.h; p = null; if (h) h.classList.remove('bas');
    if (q.c && cevir === q.c) { var ile = q.c.y > 0 ? q.c.p : 1 - q.c.p, hiz = -q.vx * q.c.y, tamam = e.type !== 'pointercancel' && (ile > .32 || hiz > 380 && ile > .03); if (tamam) ses('fuu', { hiz: 1.4, guc: .5 }); bitir((q.c.y > 0) === tamam ? 1 : 0); return; }
    if (!h || q.sur || e.type === 'pointercancel') return;
    if (h === kapatD) { ses('dugme'); kapat(); } else if (h._sekme != null) { ses('tik'); git(h._sekme); } else if (h._kose) { git(n + h._kose); } else if (h._git) yolaCik(h._git); else if (h._boya != null) boya(h._boya); else if (h._parca) { oynat(h, 'zip'); ses(h._var ? 'parca' : 'hop', { guc: .5 }); if (h._var && rk) rk.z = 0; } else if (rk && h === rk.e) { rk.z = 0; ses('motor'); } else if (gz && h === gz.e) { gz.z = 0; gz.v = 7; oynat(gz.e, 'zip'); ses('boing'); ses('ding', { gecik: .3 }); sustur(); soyle(gz.a + '_ad'); } else if (h._c && !ucan) canlan(h._c);
  }

  /* ---------- kuruluş, aç, kapat ---------- */
  function kurul() {
    if (kur) return; kur = true; kok = yap('', D.body); kok.id = 'defter'; kok.setAttribute('data-tikla', ''); sahneC = yap('df-kabin', kok, 'canvas'); kitap = yap('df-kitap', kok); for (var i = 0; i <= SON; i++) { var e = yap('df-sekme', kitap); yap('', e, 'canvas'); e._sekme = i; e.setAttribute('aria-label', ad(i)); sekme.push(e); }
    golgeD = yap('df-kapak', kitap, 'canvas'); solD = yap('df-sayfa sol', kitap); sagD = yap('df-sayfa sag', kitap); solB = yap('df-kagit', solD, 'canvas'); sagB = yap('df-kagit', sagD, 'canvas'); [-1, 1].forEach(function (y) { var k = kose[y] = yap('df-kose ' + (y < 0 ? 'geri' : 'ileri'), kitap); k._kose = y; k.innerHTML = '<svg viewBox="0 0 100 100"><path d="M100 8L8 100H100Z" fill="#7a5ac8"/><path d="M100 8L8 100L100 100Z" fill="#ffd23a" opacity=".9"/><path d="M98 10Q60 30 22 18Q32 60 10 98Z" fill="#fffaf0" stroke="#2b1540" stroke-width="4" stroke-linejoin="round"/><path d="M98 10L10 98Q30 74 34 52Q66 40 98 10Z" fill="#cbb6e0" opacity=".45"/><path d="M64 66L88 78L64 92Z" fill="#ff7a1e" stroke="#2b1540" stroke-width="4" stroke-linejoin="round"/></svg>'; }); cev = yap('df-cevir', kitap, 'canvas'); ck = cev.getContext('2d');
    kapatD = yap('df-kapat', kok); kapatD.innerHTML = W.IKON ? IKON.dugme('geri') : '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#ffbf2e" stroke="#2b1540" stroke-width="5"/><path d="M62 28L38 50L62 72" fill="none" stroke="#2b1540" stroke-width="12"/></svg>'; kapatD.setAttribute('aria-label', 'Kapat');
    kok.addEventListener('pointerdown', bas); kok.addEventListener('pointermove', surukle); kok.addEventListener('pointerup', birak); kok.addEventListener('pointercancel', birak); ['touchstart', 'touchmove', 'gesturestart'].forEach(function (a) { kok.addEventListener(a, function (e) { e.preventDefault(); }, { passive: false }); }); ['mousedown', 'click'].forEach(function (a) { kok.addEventListener(a, function (e) { e.stopPropagation(); }); }); addEventListener('keydown', function (e) { if (!acik) return; if (e.key === 'ArrowRight') git(Math.min(SON, n + 1)); else if (e.key === 'ArrowLeft') git(Math.max(0, n - 1)); else if (e.key === 'Escape') kapat(); });
  }
  function ac(nereye) {
    if (acik) { if (nereye) { var j = nereye === 'roket' ? SON : YER.indexOf(String(nereye).split('_')[0]); if (j >= 0) git(j); } return; }
    kurul(); acik = true; once = UZAY.durumu; var b = nereye === 'roket' ? SON : nereye ? YER.indexOf(String(nereye).split('_')[0]) : -1; if (b < 0 && bekleyen.length) b = YER.indexOf(bekleyen[bekleyen.length - 1].split('_')[0]); if (b < 0 && W.KAYIT && KAYIT.son) b = YER.indexOf(KAYIT.son()); if (b < 0) b = YER.indexOf('dunya');
    n = b; goster.son = -1; kok.classList.add('acik'); eskiGor = UZAY.sahne ? UZAY.sahne.visible : true; KS.hazirla(YER.concat(b < SON ? [1, 2, 3, 4].map(function (j) { return YER[b] + '_' + j; }) : [])).then(function () { if (acik) { sekmeCiz(); gezCiz(); C.forEach(function (c) { c.ciz(); }); } });
    UZAY.git('defter'); boyut(); if (UZAY.sahne) UZAY.sahne.visible = false; ses('ac'); oynat(kitap, 'gel'); var yeni = bekleyen.length; if (b === SON) soyle('boya1', { hemen: false }); else if (!yeni && bosMu()) { bosSoz({ hemen: false }); elKur(1.4); } else if (!yeni) { if (!ac.soylendi) elKur(1.6); if (!ac.soylendi) { ac.soylendi = soyle('defter1', { hemen: false }); } } gecik = .7;
  }
  function bosSoz(o) { bosDedi = soyle(W.ANLATICI && ANLATICI.var && ANLATICI.var('defter2') ? 'defter2' : 'ucus_in', Object.assign({ gecik: .3 }, o)); }
  var gecik = -1, bosDedi = false;
  function kapat() {
    if (!acik) return; acik = false; elSil(); sustur(); if (W.ANLATICI && ANLATICI.sus) ANLATICI.sus(); ses('kapat'); if (UZAY.sahne) UZAY.sahne.visible = eskiGor; kok.classList.remove('acik'); cevir = null; ucan = null; p = null; kitap.classList.remove('cevriliyor'); parilti.forEach(function (q) { q.e.remove(); }); parilti.length = 0;
    setTimeout(function () { if (acik) return; goster0(); arka = {}; RF = {}; KS.birak(); }, 400); UZAY.git(once === 'defter' ? 'giris' : once);
  }
  function goster0() { [solD, sagD].forEach(function (d) { while (d.lastChild !== d.firstChild) d.removeChild(d.lastChild); }); C = []; gz = rk = null; [cev, sahneC, golgeD].forEach(function (c) { c.width = c.height = 1; }); }
  function kare(dt) {
    if (!acik) return; if (W.ZAMAN && ZAMAN.don) ZAMAN.don(.05); dt = Math.min(dt, .05); t += dt; if (gecik > 0 && (gecik -= dt) <= 0) yapistirSira(); if (ucan) ucAdim(dt); serpAdim(dt); if (!cevir && !p) elAdim(dt); if (cevir) return cevAdim(dt);
    if (soz && soz.tut && t - soz.sozBas > 1.2 && !(W.ANLATICI && ANLATICI.calan === soz.id) && t - soz.sozBas > 3.4) sustur(); if (soz && t - soz.sozBas > 9) sustur();
    if (!soz && !ucan && !p && gecik <= 0 && bekleyen.length && kk % 20 === 0) yapistirSira();
    if (n !== SON && kk % 24 === 12 && !soz && !ucan && !p && W.ROKET && ROKET.PARCALAR) { var ek = ROKET.PARCALAR.find(function (q) { return !PF[q.ad]; }); if (ek) try { parcaFoto(ek.ad); } catch (e) { PF[ek.ad] = 1; MV.hata(e, 'defter parça'); } } // boşta, tek tek hazırla
    kk++; for (var i = 0; i < C.length; i++) { var c = C[i], hizli = c.a > .01 || c.v < 1; if (hizli || (kk + i) % 2 === 0) c.guncelle(hizli ? dt : dt * 2); } // canlanmayanlar 30 karede
    if (gz) { gz.z += dt; if (!(p && p.h === gz.e)) { gz.v += ((gz.v < 0 ? -.35 : .35) - gz.v) * Math.min(1, dt * 1.4); gz.f += gz.v * dt; } if (kk % 2 || gz.z < 1 || Math.abs(gz.v) > 1) gezCiz(); } if (ucur && kk % 2) fzCiz(ucur); if (rk) { rk.v += dt; rk.z += dt; rk.bos = p ? 0 : (rk.bos || 0) + dt; if (rk.bos > 4) { rk.bos = 0; rk.z = 0; oynat(rk.e, 'cagir'); } roketCiz(); }
  }
  OLAY.on('kesif', function (o) { if (o && o.id && KS.hepsi.indexOf(o.id) >= 0 && bekleyen.indexOf(o.id) < 0) bekleyen.push(o.id); });
  OLAY.on('soz', function (o) { if (o && o.evre === 'bitti' && soz && o.anahtar === soz.id) sustur(); });
  UZAY.sistem('defter', { sira: 81, herKare: kare, boyut: function () { if (acik) { cevir = null; ucan = null; kitap.classList.remove('cevriliyor'); boyut(); } } });
  W.DEFTER = { ac: ac, roket: function () { ac('roket'); }, kapat: kapat, get acik() { return acik; }, bekleyen: bekleyen, git: git, bilgi: function () { return { acik: acik, sayfa: ad(n), tek: tek, S: S, cevir: cevir ? cevir.p : null, konusan: soz ? soz.id : null, ucan: !!ucan, c: C.map(function (c) { var b = kutu(c.el); return [c.id, c.bulundu, Math.round(b.x), Math.round(b.y), Math.round(b.w / 1.24)]; }) }; } };
})();
