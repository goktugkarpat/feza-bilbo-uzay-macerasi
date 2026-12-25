/* Feza Uzay arayüzü. Sahibi: arayuz. DOM + zamanı motordan (herKare) alır; oyun dururken de akar.
   ARAYUZ.hud(b)  ·  ARAYUZ.sayac(n,[h1,h2,h3])  ·  ARAYUZ.ilerleme(0..1)  ·  ARAYUZ.sifirla()
   ARAYUZ.el(yol,{tur:'dokun'|'tut'|'surukle'|'halka'|'firlat',sure,tekrar}) yol noktası: px [x,y] · oran (hepsi 0..1) · Vector3 (KAMERA.ekran). halka: [merkez, kenar] ya da tam yol. İlk dokunuşta söner. ARAYUZ.elBitir()
   ARAYUZ.toren({yer,yildiz,kesif,parca,kademe}) → Promise 'yeniden' | 'uzay' ; OLAY 'arayuz' {ad}. Dokununca hızlanır. ARAYUZ.bas(ad) düğmeye basar.
   ARAYUZ.mola() / molaBitir()  ·  ARAYUZ.bilgi() */
(function () {
  'use strict';
  var W = window, D = document, I = W.IKON; if (!I || !W.UZAY) return;
  var kok, H = {}, M = {}, T = {}, E = {}, ol = 1, en = 1366, boy = 1024, t = 0, durum = '';
  function yap(sinif, ic, ust, et) { var e = D.createElement(et || 'div'); e.className = sinif; if (ic) e.innerHTML = ic; if (ust) ust.appendChild(e); return e; }
  function sinif(e, s, v) { if (!!e['_' + s] !== !!v) { e['_' + s] = !!v; e.classList.toggle(s, !!v); } }
  function oynat(e, s) { e.classList.remove(s); void e.offsetWidth; e.classList.add(s); }
  function ses(ad, o) { try { if (W.SES && SES.cal) SES.cal(ad, o); } catch (x) { MV.hata(x, 'arayuz ses'); } }
  function dene(f, ad) { try { return f(); } catch (x) { MV.hata(x, 'arayuz ' + (ad || '')); } }
  function kis(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function dur(e) { e.stopPropagation(); }
  /* düğme: basınca küçülür, parmak üstünde kalkınca çalışır */
  function dugme(ust, s, ikon, ad, f) {
    var b = yap('az-dug ' + s, '<i>' + I.dugme(ikon) + '</i>', ust, 'button'); b.type = 'button'; b.setAttribute('aria-label', ad);
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); b._bas = true; b.classList.add('bas'); ses('tik'); });
    b.addEventListener('pointerup', function (e) { e.stopPropagation(); if (!b._bas) return; b._bas = false; b.classList.remove('bas'); var r = b.getBoundingClientRect(), p = 24; if (e.clientX > r.left - p && e.clientX < r.right + p && e.clientY > r.top - p && e.clientY < r.bottom + p) dene(f, ad); });
    b.addEventListener('pointercancel', function () { b._bas = false; b.classList.remove('bas'); });
    b.addEventListener('keydown', function (e) { e.preventDefault(); });
    return b;
  }

  /* ---------- sayaç ve yol ---------- */
  var S = { n: 0, gor: -1, hedef: null, yol: -1, yolG: 0, dolu: [0, 0, 0], cekik: false, var: false, zorla: null };
  function hudKur() {
    H.kap = yap('az-hud', '', kok); H.hap = yap('az-hap az-yok', '', H.kap);
    H.say = yap('az-say', '<b>' + I.yildiz() + '</b><span></span>', H.hap); H.ic = H.say.firstChild; H.no = H.say.lastChild;
    H.hdf = yap('az-hdf az-yok', '', H.hap); H.y = []; for (var i = 0; i < 3; i++) { var s = yap('', I.yildiz(true) + '<b>' + I.yildiz() + '</b>', H.hdf, 'span'); H.y.push(s); }
    H.yol = yap('az-yol az-yok', '<u></u><s></s><i><div>' + I.roket() + '</div></i>', H.kap); H.yd = H.yol.children[0]; H.yg = H.yol.children[1]; H.yr = H.yol.children[2];
    H.mola = dugme(kok, 'az-kose az-mola', 'mola', 'Mola', mola);
    H.defter = dugme(kok, 'az-kose az-defter', 'defter', 'Keşif defteri', function () { if (W.DEFTER && DEFTER.ac) DEFTER.ac(); });
    H.top = yap('az-toplam', '<b>' + I.yildiz() + '</b><span></span>', kok);
    H.uc = []; for (i = 0; i < 8; i++) H.uc.push({ e: yap('az-uc', I.yildiz(), kok), t: -1, x: 0, y: 0 });
  }
  function sayac(n, hedef) {
    if (!kok) return; if (hedef) S.hedef = hedef; S.n = Math.max(0, Math.round(n || 0)); S.var = true;
    if (S.n !== S.gor) { var a = S.n > S.gor && S.gor >= 0; S.gor = S.n; H.no.innerHTML = I.rakam(S.n); if (a) oynat(H.ic, 'az-hop'); }
    H.hap.classList.remove('az-yok'); H.hdf.classList.toggle('az-yok', !S.hedef); if (!S.hedef) return;
    for (var i = 0, o = 0; i < 3; i++) {
      var h = S.hedef[i], k = h > o ? kis((S.n - o) / (h - o)) : S.n >= h ? 1 : 0; o = h; if (k === S.dolu[i]) continue;
      H.y[i].children[1].style.clipPath = 'inset(' + (k >= 1 ? 0 : k ? 84 - 58 * k : 100).toFixed(0) + '% 0 0 0)'; H.y[i].classList.toggle('tam', k >= 1); if (k < 1) H.y[i].classList.remove('az-dolu');
      if (k >= 1 && S.dolu[i] < 1) { oynat(H.y[i], 'az-dolu'); ses('yildiz', { nota: i * 2 }); } S.dolu[i] = k;
    }
  }
  function ilerleme(k) { if (!kok) return; if (S.yol < 0 && !(k > 0)) return; if (S.yol < 0) { H.yol.classList.remove('az-yok'); H.yg.innerHTML = I.yildiz(); S.yolG = 0; S.yolY = -1; } S.yol = kis(k || 0); }
  function sifirla() {
    if (!kok) return; S.n = 0; S.gor = -1; S.hedef = null; S.yol = -1; S.cekik = false; S.var = false; S.zorla = null;
    for (var i = 0; i < 3; i++) { S.dolu[i] = 0; H.y[i].children[1].style.clipPath = ''; H.y[i].classList.remove('az-dolu', 'tam'); }
    for (i = 0; i < 8; i++) if (H.uc[i].t >= 0) { H.uc[i].t = -1; H.uc[i].e.style.display = 'none'; }
    H.hap.classList.add('az-yok'); H.hdf.classList.add('az-yok'); H.yol.classList.add('az-yok');
  }
  function hudDurum() {
    var o = durum === 'oyun', u = durum === 'ucus';
    sinif(H.kap, 'acik', o && S.zorla !== false); sinif(H.kap, 'cekik', S.cekik && o); sinif(H.mola, 'acik', o || u);
    sinif(H.defter, 'acik', u && !!W.DEFTER); sinif(H.top, 'acik', u);
    if (u) { var n = dene(function () { return W.KAYIT && KAYIT.toplam ? KAYIT.toplam() : 0; }, 'toplam') || 0; if (typeof n !== 'number') n = n.yildiz || 0; if (n !== H.topN) { H.topN = n; H.top.lastChild.innerHTML = I.rakam(n, 'sari'); } }
  }
  function ekranda(v, o) { var p = v; if (v && v.isVector3) p = KAMERA.ekran(v); o.x = p.x !== undefined ? p.x : p[0]; o.y = p.y !== undefined ? p.y : p[1]; return o; }
  function toplaUc(v) {
    if (!v || !v.konum || !kok || durum !== 'oyun' || S.cekik || !S.var) return;
    for (var i = 0; i < 8; i++) if (H.uc[i].t < 0) { var u = H.uc[i]; ekranda(v.konum, u); if (!(u.x > -50 && u.x < en + 50 && u.y > -50 && u.y < boy + 50)) return; u.t = 0; if (!H.hx) { var r = H.ic.getBoundingClientRect(); H.hx = r.left + r.width / 2; H.hy = r.top + r.height / 2; } u.e.style.display = 'block'; return; }
  }
  function hudKare(dt) {
    if (S.yol >= 0) { S.yolG = MV.yak(S.yolG, S.yol, 6, dt); var y = Math.round(S.yolG * 500); if (y !== S.yolY) { S.yolY = y; H.yd.style.transform = 'scaleX(' + y / 500 + ')'; H.yr.style.transform = 'translateX(' + (y / 500 * 252 * ol).toFixed(1) + 'px)'; } }
    for (var i = 0; i < 8; i++) {
      var u = H.uc[i]; if (u.t < 0) continue; u.t += dt / .45; if (u.t >= 1) { u.t = -1; u.e.style.display = 'none'; oynat(H.ic, 'az-hop'); continue; }
      var k = u.t * u.t * (3 - 2 * u.t); u.e.style.transform = 'translate(' + (u.x + (H.hx - u.x) * k).toFixed(1) + 'px,' + (u.y + (H.hy - u.y) * k - Math.sin(k * 3.14) * 40 * ol).toFixed(1) + 'px) scale(' + (1.25 - .45 * k).toFixed(2) + ') rotate(' + (k * 300 | 0) + 'deg)';
    }
  }

  /* ---------- hayalet el ---------- */
  var SURE = { dokun: 1.15, tut: 1.9, surukle: 1.8, halka: 1.9, firlat: 1.5 }, NP = 48, px = new Float32Array(NP), py = new Float32Array(NP), pu = new Float32Array(NP), nn = 0, gp = { x: 0, y: 0 };
  function elKur() {
    E.kap = yap('az-elk', '<svg class="iz" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#2b1540" stroke-opacity=".45"/><path stroke="#fff" stroke-opacity=".9"/></svg>', kok);
    var y = E.kap.querySelectorAll('path'); E.i0 = y[0]; E.i1 = y[1]; E.dal = yap('az-dal', '', E.kap); E.el = yap('az-el', I.el(), E.kap);
  }
  function el(yol, o) {
    if (!kok || !yol) return; if (typeof yol !== 'function' && !(yol[0] && typeof yol[0] === 'object')) yol = [yol];
    E.yol = yol; E.tur = o && SURE[o.tur] ? o.tur : typeof yol !== 'function' && yol.length < 2 ? 'dokun' : 'surukle'; E.sure = o && o.sure || SURE[E.tur]; E.tekrar = o && o.tekrar || 0; E.t = 0; E.op = 0; E.bit = false; E.acik = true; E.d = ''; E.kap.style.display = 'block'; E.kap.style.opacity = 0;
  }
  function elBitir() { if (E.acik) E.bit = true; }
  var hx = new Float32Array(13), hy = new Float32Array(13); function egri(a, b, c, d, f) { return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }
  function noktala() {
    var Y = typeof E.yol === 'function' ? E.yol() : E.yol, n = Math.min(NP, Y.length), oran = true, i; nn = 0; if (!n) return;
    for (i = 0; i < n; i++) { var v = Y[i]; if (v.isVector3) { oran = false; break; } var a = v.x !== undefined ? v.x : v[0], b = v.y !== undefined ? v.y : v[1]; if (a < 0 || a > 1 || b < 0 || b > 1) { oran = false; break; } }
    for (i = 0; i < n; i++) { ekranda(Y[i], gp); px[i] = gp.x * (oran ? en : 1); py[i] = gp.y * (oran ? boy : 1); }
    if (E.tur === 'halka' && n <= 2) { var cx = px[0], cy = py[0], R = n > 1 ? Math.hypot(px[1] - cx, py[1] - cy) : 110 * ol; n = 33; for (i = 0; i < n; i++) { a = -Math.PI / 2 + i / 32 * Math.PI * 2; px[i] = cx + Math.cos(a) * R; py[i] = cy + Math.sin(a) * R; } }
    if (n > 2 && n < 13 && !(E.tur === 'halka' && E.yol.length <= 2)) {
      for (i = 0; i < n; i++) { hx[i] = px[i]; hy[i] = py[i]; } var m = Math.floor((NP - 1) / (n - 1)), q = 0;
      for (i = 0; i < n - 1; i++) for (var j = 0; j < m; j++) { var f = j / m, i0 = i ? i - 1 : 0, i3 = i + 2 < n ? i + 2 : n - 1; px[q] = egri(hx[i0], hx[i], hx[i + 1], hx[i3], f); py[q++] = egri(hy[i0], hy[i], hy[i + 1], hy[i3], f); }
      px[q] = hx[n - 1]; py[q++] = hy[n - 1]; n = q;
    }
    pu[0] = 0; for (i = 1; i < n; i++) pu[i] = pu[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]); nn = n;
  }
  function yolda(k) { var L = pu[nn - 1] * k, i = 1; while (i < nn - 1 && pu[i] < L) i++; if (nn < 2) { gp.x = px[0]; gp.y = py[0]; return gp; } var f = kis((L - pu[i - 1]) / (pu[i] - pu[i - 1] || 1)); gp.x = px[i - 1] + (px[i] - px[i - 1]) * f; gp.y = py[i - 1] + (py[i] - py[i - 1]) * f; return gp; }
  function elKare(dt) {
    if (!E.acik) return; E.op = kis(E.op + (E.bit ? -dt * 6 : dt * 5)); E.kap.style.opacity = E.op; if (E.bit && E.op <= 0) { E.acik = false; E.kap.style.display = 'none'; return; }
    E.t += dt / E.sure; if (E.tekrar && E.t >= E.tekrar) { E.t = E.tekrar - 1e-4; E.bit = true; } dene(noktala, 'el'); if (!nn) return;
    var c = E.t % 1, tur = E.tur, bas = 0, k = 0, dal = 0, ko = 1, iz = 0;
    if (tur === 'dokun') { bas = MV.yum(.2, .34, c) - MV.yum(.5, .64, c); dal = kis((c - .34) / .5); }
    else if (tur === 'tut') { bas = MV.yum(.12, .22, c) - MV.yum(.84, .94, c); dal = c < .22 || c > .86 ? 0 : -kis((c - .22) / .6); }
    else { var ha = tur === 'firlat' ? .3 : .14, so = tur === 'firlat' ? .58 : .84; bas = MV.yum(.03, ha, c) - MV.yum(so, so + .08, c); k = kis((c - ha) / (so - ha)); k = tur === 'firlat' ? k * k : tur === 'halka' ? k : k * k * (3 - 2 * k); ko = c > .93 ? (1 - c) / .07 : c < .05 ? c / .05 : 1; iz = c > ha ? 1 : 0; dal = tur === 'firlat' ? kis((c - so) / .3) : 0; }
    var p = yolda(k), b = 118 * ol, s = 1.12 - .16 * bas;
    if (tur === 'firlat' && c > .58) { p.x += (px[nn - 1] - px[0]) * .12 * kis((c - .58) / .2); p.y += (py[nn - 1] - py[0]) * .12 * kis((c - .58) / .2); }
    E.el.style.opacity = ko; E.el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + (p.y + (1 - bas) * 16 * ol).toFixed(1) + 'px) rotate(' + (-14 + 6 * bas).toFixed(1) + 'deg) scale(' + s.toFixed(3) + ') translate(' + (-b * .27) + 'px,' + (-b * .06) + 'px)';
    var g = 0, q = 0; if (dal > 0) { g = .25 + dal * 1.1; q = 1 - dal; } else if (dal < 0) { g = .95 + .1 * Math.sin(t * 9); q = .55 + .45 * -dal; }
    E.dal.style.opacity = q; if (q) E.dal.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) scale(' + g.toFixed(3) + ')';
    if (nn > 1) {
      var d = 'M' + (px[0] | 0) + ' ' + (py[0] | 0); for (var i = 1; i < nn; i++) d += 'L' + (px[i] | 0) + ' ' + (py[i] | 0);
      if (d !== E.d) { E.d = d; E.i0.setAttribute('d', d); E.i1.setAttribute('d', d); E.i0.setAttribute('stroke-width', 22 * ol); E.i1.setAttribute('stroke-width', 12 * ol); }
      var L = pu[nn - 1], a = Math.max(.1, L * k) + ' ' + (L + 99); E.i0.setAttribute('stroke-dasharray', a); E.i1.setAttribute('stroke-dasharray', a); E.i0.style.opacity = E.i1.style.opacity = iz * ko;
    } else E.i0.style.opacity = E.i1.style.opacity = 0;
  }

  /* ---------- mola ---------- */
  var ml = { acik: false, once: '' }, sesAcik = true;
  function molaKur() {
    M.kap = yap('az-molak', '<div class="az-mgez a"></div><div class="az-mgez r">' + I.roket() + '</div>', kok); M.gez = M.kap.firstChild; var k = yap('az-mic', '', M.kap);
    ['pointerdown', 'pointermove', 'pointerup'].forEach(function (a) { M.kap.addEventListener(a, dur); });
    dugme(k, 'az-m1', 'oynat', 'Devam', molaBitir); var s = yap('az-sira', '', k);
    M.yen = dugme(s, 'az-m2', 'yeniden', 'Yeniden', function () { molaBitir(); OLAY.emit('arayuz', { ad: 'molaYeniden' }); if (W.YER && YER.yeniden) YER.yeniden(); });
    M.ses = dugme(s, 'az-m2', 'ses', 'Ses', function () { sesAyarla(!sesAcik); });
    M.roket = dugme(s, 'az-m2', 'roket', 'Uzaya dön', function () { molaBitir(); OLAY.emit('arayuz', { ad: 'molaUzay' }); if (W.YER) { if (YER.cik) YER.cik(); else if (YER.kapat) YER.kapat(); } });
    M.ev = dugme(s, 'az-m2', 'ev', 'Giriş ekranı', function () { molaBitir(); OLAY.emit('arayuz', { ad: 'ev' }); if (W.GIRIS && GIRIS.ac) { if (W.UCUS && UCUS.kapat) UCUS.kapat(); GIRIS.ac(); } });
    try { if (!MV.sessiz && localStorage.getItem('fezaUzaySes') === '0') sesAyarla(false); } catch (x) { }
  }
  function sesAyarla(v) { sesAcik = v; M.ses.firstChild.innerHTML = I.dugme(v ? 'ses' : 'sessiz'); dene(function () { if (W.SES && SES.ayarla) SES.ayarla(v); }, 'ses'); OLAY.emit('sesAyar', { acik: v }); if (!MV.sessiz) try { localStorage.setItem('fezaUzaySes', v ? '1' : '0'); } catch (x) { } }
  function mola() {
    if (!kok || ml.acik || (durum !== 'oyun' && durum !== 'ucus')) return; ml.acik = true; ml.once = durum; var o = durum === 'oyun';
    M.gez.innerHTML = I.gezegen(o && W.YER && YER.simdi ? YER.simdi.ad || YER.simdi : 'dunya'); M.yen.style.display = M.roket.style.display = o ? '' : 'none'; M.ev.style.display = o ? 'none' : ''; sinif(M.kap, 'acik', true); if (E.kap) E.kap.style.visibility = 'hidden'; OLAY.emit('durum', 'mola');
  }
  function molaBitir() { if (!ml.acik) return; ml.acik = false; sinif(M.kap, 'acik', false); if (E.kap) E.kap.style.visibility = ''; if (UZAY.durumu === 'mola') OLAY.emit('durum', ml.once); }

  /* ---------- yıldız töreni ---------- */
  var c2, tuval, PN = 150, P = [], ps = 0, RK = ['#ffd23a', '#ff8a1e', '#ff5fa8', '#58c6f7', '#8ed63f', '#ffffff', '#a98af2'], tr = { acik: false }, sonSoz = '', sonStil = -1;
  for (var ii = 0; ii < PN; ii++) P.push({ o: 0, s: 1, x: 0, y: 0, vx: 0, vy: 0, b: 0, d: 0, w: 0, r: '', k: 0 });
  function torenKur() {
    T.kap = yap('az-tor', '<div class="az-perde"></div>', kok); T.perde = T.kap.firstChild; T.isin = parca('az-isin', ''); tuval = yap('', '', T.kap, 'canvas'); c2 = tuval.getContext('2d');
    T.y = []; for (var i = 0; i < 3; i++) { T.y.push(parca('az-ty', I.yildiz(true))); T.y[i].d = parca('az-ty', I.yildiz()); yildizDokun(T.y[i].d, i); }
    T.cik = [parca('az-cik', '<div></div>'), parca('az-cik', '<div></div>')]; cikDokun(0); cikDokun(1); T.par = parca('az-par', ''); T.kad = parca('az-kad', '');
    T.yen = parca('az-tb', ''); T.uz = parca('az-tb', ''); dugme(T.yen.ic, '', 'yeniden', 'Bir daha', function () { sec('yeniden'); }); dugme(T.uz.ic, '', 'roket', 'Rokete bin', function () { sec('uzay'); });
    T.kap.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (tr.acik && T.T < tr.son) T.hiz = 3.5; }); ['pointermove', 'pointerup'].forEach(function (a) { T.kap.addEventListener(a, dur); });
  }
  function parca(s, ic) { var e = yap('az-t ' + s, '<div>' + ic + '</div>', T.kap); return { e: e, ic: e.firstChild, hop: -1, g: null }; }
  function cikDokun(i) { T.cik[i].ic.addEventListener('pointerdown', function () { if (T.T < tr.son || !tr.ck[i]) return; if (tr.ck[i].dokun) tr.ck[i].dokun(); ses('ding', { nota: 3 + i }); }); }
  function yildizDokun(p, i) { p.ic.addEventListener('pointerdown', function () { if (T.T < tr.son) return; p.hop = T.T; ses('ding', { nota: i * 2 }); sac(T.yx[i], T.yy[i], 8, 260); }); }
  function koy(p, x, y, s, r, o) { var st = p.e.style, v = o > .01; if (p.g !== v) { p.g = v; st.visibility = v ? 'visible' : 'hidden'; } if (!v) return; st.opacity = o >= 1 ? 1 : o; st.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + r.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')'; }
  function koyXY(p, x, y, sx, sy) { var st = p.e.style; if (p.g !== true) { p.g = true; st.visibility = 'visible'; } st.opacity = 1; st.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')'; }
  function sac(x, y, n, hiz, yer) { for (var i = 0; i < n; i++) { var p = P[ps = (ps + 1) % PN], a = Math.random() * 6.283, h = hiz * (.35 + .65 * Math.random()) * ol; p.o = p.s = .55 + Math.random() * .5; p.x = x; p.y = y; p.vx = Math.cos(a) * h; p.vy = Math.sin(a) * h - 90 * ol; p.b = (7 + Math.random() * 11) * ol; p.d = a; p.w = (Math.random() - .5) * 12; p.r = RK[(Math.random() * 7) | 0]; p.k = yer === undefined ? (Math.random() * 3) | 0 : yer; } }
  function parcacik(dt) {
    c2.clearRect(0, 0, en, boy); var g = 520 * ol;
    for (var i = 0; i < PN; i++) {
      var p = P[i]; if (p.o <= 0) continue; p.o -= dt; p.vy += g * dt; p.vx *= 1 - 1.4 * dt; p.vy *= 1 - 1.4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.d += p.w * dt; if (p.o <= 0) continue;
      var b = p.b * Math.min(1, p.o * 4), C = Math.cos(p.d) , Z = Math.sin(p.d); c2.setTransform(C, Z, -Z, C, p.x, p.y); c2.fillStyle = p.r; c2.strokeStyle = '#2b1540'; c2.lineWidth = 2.4 * ol; c2.beginPath();
      if (p.k === 0) { for (var j = 0; j < 10; j++) { var q = j * .6283, R = j % 2 ? b * .5 : b; c2.lineTo(Math.sin(q) * R, -Math.cos(q) * R); } c2.closePath(); } else if (p.k === 1) c2.arc(0, 0, b * .55, 0, 6.3); else c2.rect(-b * .7, -b * .35, b * 1.4, b * .7);
      c2.stroke(); c2.fill();
    } c2.setTransform(1, 0, 0, 1, 0, 0);
  }
  function duzen() {
    if (!T.kap) return; tuval.width = en; tuval.height = boy; var dik = boy > en, yo = T.yo = boy < 520 ? .74 : 1, Y = 158 * ol * yo, ust = (MV.guvenli ? MV.guvenli.ustPx : 36), d = Math.max(172 * ol, 88), k = Math.max(en * (dik ? .17 : .115), d * .5 + 24);
    T.yx = [en / 2 - Y * 1.08, en / 2, en / 2 + Y * 1.08]; T.yy = [ust + Y * .74, ust + Y * .62, ust + Y * .74]; T.sol = k; T.sag = en - k; T.by = boy - (MV.guvenli ? MV.guvenli.altPx : 64) - d * .5 - 6; T.ky = T.by - d * .5 - 112 * ol - 18 * ol; T.cx = (dik ? 14 : 84) * ol; T.cy = 150 * ol; T.mx = en / 2 + Y * 2.12; T.my = ust + Y * .74;
  }
  function cikartma(p, id, i) {                                       // defterin canlı çıkartması; yoksa yedek gezegen
    var k = p.ic.firstChild, c = W.KESIF && KESIF.olustur ? dene(function () { return KESIF.olustur(id, { boy: Math.round(226 * ol), bulundu: true }); }, 'çıkartma') : null; tr.ck[i] = c || null; p.e.classList.toggle('canli', !!(c && c.el));
    if (c && c.el) { k.innerHTML = ''; k.appendChild(c.el); dene(function () { c.guncelle(.01); }, 'çıkartma'); } else k.innerHTML = I.gezegen(String(id).split('_')[0]);
  }
  function parcaKur(ad) {
    var ic = T.par.ic; ic.innerHTML = ''; T.par.e.classList.remove('takili'); var a = null, b = null;
    dene(function () { var k = W.KAYIT && KAYIT.oku ? KAYIT.oku().roket || {} : {}, v = {}, e = {}; for (var x in k.parca || {}) if (k.parca[x]) { v[x] = 1; if (x !== ad) e[x] = 1; } v[ad] = 1; if (W.ROKET && ROKET.fotograf) { a = ROKET.fotograf({ parca: e, boya: k.boya, en: 256, boy: 256 }); b = ROKET.fotograf({ parca: v, boya: k.boya, en: 256, boy: 256 }); } }, 'parça resmi');
    if (a && b) { a.className = 'eski'; b.className = 'yeni'; ic.appendChild(a); ic.appendChild(b); } else ic.innerHTML = I.roket();
  }
  var duyuldu = {};                                                  // bu oyunda söylenen bilgiler: törende yinelenmesin
  OLAY.on('oyunBasla', function () { duyuldu = {}; }); OLAY.on('soz', function (v) { if (v && v.evre === 'basla') duyuldu[v.anahtar] = 1; });
  function soz(o) {
    var L = o.kademeAtladi || (o.kademeAtladi === undefined && o.kademe) ? ['kademe1'] : o.parca ? ['parca1', 'parca2'] : null, z = Math.random();
    if (!L) L = o.yildiz < 2 && z < .5 ? ['bir_daha1', 'bir_daha2'] : tr.nk && z < .45 ? ['kesif1', 'kesif2'] : o.yildiz > 1 && z < .8 ? ['ovgu1', 'ovgu2', 'ovgu3', 'ovgu4'] : o.yeniKesif ? ['kesif1', 'kesif2'] : null; if (!L) return;
    var s = L[(Math.random() * L.length) | 0]; if (s === sonSoz && L.length > 1) s = L[(L.indexOf(s) + 1) % L.length]; sonSoz = s; if (W.ANLATICI && ANLATICI.soyle) dene(function () { if (o.yeniKesif && !duyuldu[o.yeniKesif] && ANLATICI.var && ANLATICI.var(o.yeniKesif)) ANLATICI.soyle([s, o.yeniKesif], { kesin: true }); else ANLATICI.soyle(s); }, 'söz');   // yapışan yeni çıkartmanın bilgisi de duyulur
  }
  var AN = [];                                                       // {t, f}: zaman çizelgesi
  function toren(o) {
    if (!kok) return Promise.resolve('uzay'); if (tr.acik) sec('uzay'); o = o || {}; var n = Math.max(1, Math.min(3, o.yildiz | 0)), i, z = .3; elBitir(); molaBitir(); duzen();
    tr = { acik: true, n: n, ty: [], kesif: [], ck: [], parca: -1, kademe: -1, oneri: o.parca || n === 3 ? 'uzay' : 'yeniden' }; do tr.stil = (Math.random() * 4) | 0; while (tr.stil === sonStil); sonStil = tr.stil; AN.length = 0; T.T = 0; T.hiz = 1; T.isa = 0;
    for (i = 0; i < n; i++) { tr.ty[i] = z; AN.push({ t: z + .4, f: kondu, a: i }); z += .43; } z += .1;
    var L = [].concat(o.kesif || []).filter(Boolean).slice(0, 2); tr.nk = L.length;
    for (i = 0; i < tr.nk; i++) { cikartma(T.cik[i], L[i], i); tr.kesif[i] = z; AN.push({ t: z + .2, f: yapisti, a: i }); z += .34; }
    if (o.parca) { parcaKur(o.parca); tr.parca = z; AN.push({ t: z + .42, f: takildi, a: 0 }); z += .55; }
    if (o.kademeAtladi !== false && o.kademe !== undefined && o.kademe !== null && o.kademe !== false) { T.kad.ic.innerHTML = I.halka(+o.kademe || 0); tr.kademe = z; AN.push({ t: z + .2, f: yapisti, a: 2 }); z += .38; }
    AN.push({ t: n * .43 + .5, f: function () { soz(o); }, a: 0 }); AN.sort(function (a, b) { return a.t - b.t; }); tr.dug = z + .08; tr.son = tr.dug + .35; tr.kilit = 0; tr.bos = 0;
    T.yen.e.classList.remove('acik', 'one'); T.uz.e.classList.remove('acik', 'one'); for (i = 0; i < 3; i++) { T.y[i].hop = -1; T.y[i].d.hop = -1; T.y[i].d.ic.style.pointerEvents = 'none'; }
    for (i = 0; i < PN; i++) P[i].o = 0; T.kap.style.display = 'block'; T.kap.style.opacity = 1; torenKare(0); return new Promise(function (f) { tr.f = f; });
  }
  function kondu(i) { T.y[i].d.hop = T.T; T.y[i].d.ic.style.pointerEvents = ''; sac(T.yx[i], T.yy[i], i === 2 ? 34 : 15, i === 2 ? 560 : 400); ses('yildiz', { nota: i * 2, guc: 1 }); if (i === tr.n - 1) { ses('kutla', { guc: .5 + i * .25 }); if (i === 2) for (var j = 0; j < 2; j++) sac(T.yx[j], T.yy[j], 16, 460, 0); } }
  function yapisti(k) { if (k < 2 && tr.ck[k] && tr.ck[k].dokun) dene(function () { tr.ck[k].dokun(); }, 'çıkartma'); if (k === 2) sac(T.mx, T.my, 14, 380, 0); else sac(T.sol + k * T.cx, T.ky - k * T.cy, 12, 380); ses(k === 2 ? 'kutla' : 'tak'); }
  function takildi() { T.par.e.classList.add('takili'); T.par.hop = T.T; sac(T.sag, T.ky, 18, 420, 0); ses('tak'); }
  function sec(ad) { if (!tr.acik) return; tr.acik = false; elBitir(); T.kapan = 1; var f = tr.f; OLAY.emit('arayuz', { ad: ad }); if (f) f(ad); }
  function zip(u) { return u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.pow(2, -9 * u) * Math.sin((u * 9 - .75) * 2.094); }
  function sek(p) { if (p.hop < 0) return 0; var u = T.T - p.hop; return u > 1 ? 0 : Math.exp(-5.5 * u) * Math.cos(19 * u) * .34; }
  function torenKare(dt) {
    if (!tr.acik) { if (T.kapan > 0) { T.kapan -= dt * 5; T.kap.style.opacity = Math.max(0, T.kapan); if (T.kapan <= 0) T.kap.style.display = 'none'; } return; }
    var X = T.T += dt * T.hiz, i, u, e; while (AN.length && AN[0].t <= X) { var a = AN.shift(); dene(function () { a.f(a.a); }, 'tören'); }
    T.perde.style.opacity = kis(X / .25); var parlak = tr.n === 3 ? kis((X - tr.ty[2] - .35) / .3) : 0; koy(T.isin, T.yx[1], T.yy[1], .6 + .4 * parlak, X * 14, parlak * .85);
    for (i = 0; i < 3; i++) {
      var y = T.y[i], x0 = T.yx[i], y0 = T.yy[i], b = (i === 1 ? 1.16 : 1) * T.yo, sal = X > tr.son ? Math.sin(X * 2.2 + i * 1.1) * 4 * ol : 0;
      koy(y, x0, y0 + sal, b * zip((X - .02 - i * .06) / .4), (i - 1) * 9, 1); if (i >= tr.n) { koy(y.d, 0, 0, 1, 0, 0); continue; }
      u = (X - tr.ty[i]) / .4; if (u <= 0) { koy(y.d, 0, 0, 1, 0, 0); continue; }
      if (u < 1) {
        e = u * u * (2.2 - 1.2 * u); var sx, sy, yon = i === 0 ? -1 : i === 2 ? 1 : (tr.stil & 1 ? 1 : -1);
        if (tr.stil === 0) { sx = x0 + yon * en * .5; sy = y0 + 90 * ol; } else if (tr.stil === 1) { sx = x0; sy = -160 * ol; } else if (tr.stil === 2) { sx = en + 100 * ol; sy = -120 * ol; } else { sx = yon < 0 ? -90 * ol : en + 90 * ol; sy = boy * .42; }
        sx += (x0 - sx) * e; sy += (y0 - sy) * e - Math.sin(e * 3.14) * (tr.stil === 1 ? 0 : 70) * ol; koy(y.d, sx, sy, b * (tr.stil === 1 ? 1.9 - .9 * e : .5 + 1.1 * Math.sin(e * 2.05) - .48 * e), (i - 1) * 9 + (1 - e) * (tr.stil === 1 ? 0 : 420 * -yon), kis(u * 5)); if (tr.stil === 2 && dt) sac(sx, sy, 1, 60, 0);
      } else { e = sek(y.d); koy(y.d, x0, y0 + sal, b * (1 + e), (i - 1) * 9 + e * 30, 1); }
    }
    /* çıkartma şap diye yapışır */
    for (i = 0; i < 2; i++) {
      var ck = T.cik[i], cx = T.sol + i * T.cx, cy = T.ky - i * T.cy, ac = i ? 9 : -6, cl = tr.ck[i]; if (i >= tr.nk || X < tr.kesif[i]) { koy(ck, 0, 0, 1, 0, 0); continue; }
      if (cl && dt) try { cl.guncelle(dt); } catch (x) { tr.ck[i] = null; MV.hata(x, 'çıkartma'); }
      u = (X - tr.kesif[i]) / .2; if (u < 1) koy(ck, cx, cy - (1 - u) * 60 * ol, 1.7 - .7 * u * u, ac - 20 + 20 * u, kis(u * 3)); else { u = X - tr.kesif[i] - .2; e = Math.exp(-6 * u) * Math.cos(20 * u) * .22; koy(ck, cx, cy, 1 - e, ac + Math.sin(X * 1.8 + i) * 2, 1); }
    }
    if (tr.parca < 0 || X < tr.parca) koy(T.par, 0, 0, 1, 0, 0); else koy(T.par, T.sag, T.ky, zip((X - tr.parca) / .4) * (1 + sek(T.par)), Math.sin(X * 1.6) * 3, 1);
    if (tr.kademe < 0 || X < tr.kademe) koy(T.kad, 0, 0, 1, 0, 0); else koy(T.kad, T.mx, T.my, T.yo * zip((X - tr.kademe) / .4), Math.sin(X * 2) * 6, 1);
    u = X - tr.dug; if (u <= 0) { koy(T.yen, 0, 0, 1, 0, 0); koy(T.uz, 0, 0, 1, 0, 0); } else {
      e = zip(u / .4); koyXY(T.yen, T.sol, T.by, e, e); e = zip((u - .08) / .4); koyXY(T.uz, T.sag, T.by, e, e); if (u > .35) T.hiz = 1;
      tr.kilit += dt; if (tr.kilit > .4 && !tr.hazir) { tr.hazir = true; T.yen.e.classList.add('acik'); T.uz.e.classList.add('acik'); (tr.oneri === 'uzay' ? T.uz : T.yen).e.classList.add('one'); }
      if (tr.hazir) { tr.bos += dt; if (tr.bos > 7 && !E.acik) el([[tr.oneri === 'uzay' ? T.sag : T.sol, T.by]], { tur: 'dokun' }); }
    }
    parcacik(dt * T.hiz);
  }

  /* ---------- kurulum ---------- */
  var A = W.ARAYUZ = {
    hud: function (b) { S.zorla = b === undefined || b === null ? null : !!b; if (kok) hudDurum(); }, sayac: sayac, ilerleme: ilerleme, sifirla: sifirla, el: el, elBitir: elBitir, toren: toren, mola: mola, molaBitir: molaBitir,
    bas: function (ad) { sec(ad || 'uzay'); }, bilgi: function () { return { n: S.n, yol: S.yol, el: !!E.acik, toren: tr.acik, torenT: T.T || 0, torenSon: tr.son || 0, hazir: !!tr.hazir, mola: ml.acik }; }
  };
  UZAY.sistem('arayuz', {
    sira: 80,
    kur: function () {
      kok = yap('', '', D.body); kok.id = 'az'; hudKur(); elKur(); torenKur(); molaKur(); this.boyut(MV.en || innerWidth, MV.boy || innerHeight);
      addEventListener('pointerdown', function (e) { if (E.acik && !(durum !== 'toren' && e.target && e.target.closest && e.target.closest('button'))) { elBitir(); tr.bos = 0; } }, true);
      OLAY.on('durum', function (d) { if (d && typeof d === 'object') d = d.d || d.durum; if (typeof d !== 'string') return; var e = durum; if (d !== 'mola' && e === 'mola') ml.acik && molaBitir(); durum = d; if (d !== 'mola' && d !== 'oyun' && d !== 'toren') { sifirla(); if (E.acik) elBitir(); if (tr.acik) { tr.acik = false; T.kapan = 1; } } hudDurum(); });
      OLAY.on('oyunBasla', function () { S.cekik = false; hudDurum(); }); OLAY.on('inis', sifirla); OLAY.on('buyukAn', function () { S.cekik = true; hudDurum(); }); OLAY.on('topla', toplaUc);
      D.addEventListener('visibilitychange', function () { if (D.hidden && durum === 'oyun') mola(); });
      durum = UZAY.durumu; hudDurum();
    },
    boyut: function (w, h) { en = w; boy = h; ol = Math.max(.58, Math.min(1.25, Math.min(w * 1.2, h * 1.25) / 1280)); H.hx = 0; if (!kok) return; kok.style.setProperty('--b', ol); kok.style.setProperty('--ust', ((MV.guvenli ? MV.guvenli.ustPx : 36) + 6) + 'px'); S.yolY = -1; E.d = ''; duzen(); },
    herKare: function (dt) { t += dt; hudKare(dt); elKare(dt); torenKare(dt); }
  });
})();
