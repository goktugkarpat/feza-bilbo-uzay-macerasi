/* Giriş: canlı uzay sahnesi. Feza roketin açık kapağında oturur, Bilbo ağırlıksız döner, Pırıl burunda; gezegencikler itilir, boşluğa dokununca yıldız kayar. ▶: biniş, 3-2-1, fırlatma (≤4 sn), aynı uzaydan UCUS.ac().
   Dışa: GIRIS {ac, kapat, acik, basla, F}. Olay: girisAcildi, dugme{ad}, geriSay{n}, firlat. Kendi deneme sayfası: deneme/giris.html. Sahibi: giris. */
(function () {
  'use strict';
  var W = window, MV = W.MV, Q = MV.q, INK = '#2b1540', PI = Math.PI, sin = Math.sin, cos = Math.cos, kis = MV.kis, yum = MV.yum, kar = MV.kar;
  var hata = function (yer, e) { UZAY.hata('giris.' + yer, e); }, dene = function (yer, f) { try { return f(); } catch (e) { hata(yer, e); } };
  var cal = function (ad, o) { dene('ses', function () { if (W.SES && SES.cal) SES.cal(ad, o || {}); }); }, soyle = function (a, o) { dene('söz', function () { if (W.ANLATICI && ANLATICI.soyle) ANLATICI.soyle(a, o || {}); }); };

  /* ══════════ HARFLER: kalın çizgi iskeleti, taban y=100 ══════════ */
  var HARF = { F: [66, 'M13 100V14H55M13 57H48'], E: [66, 'M55 14H13V100H55M13 57H48'], Z: [72, 'M12 14H59L12 100H61'], A: [80, 'M11 100L40 14L69 100M22 72H58'], U: [88, 'M13 14V60C13 87 25 100 44 100C63 100 75 87 75 60V14'], Y: [80, 'M11 14L40 58L69 14M40 58V100'],
    1: [50, 'M12 30L32 14V100'], 2: [72, 'M14 36C14 5 60 5 60 36C60 60 26 74 13 100H62'], 3: [72, 'M13 24C24 6 60 10 58 34C57 50 44 55 30 55C46 55 62 62 61 79C60 106 20 108 11 87'] };
  var RENK = { kirmizi: ['#ff9aa8', '#ff4568', '#c4185a', '#7d0f4d'], turuncu: ['#ffd98a', '#ff9a1a', '#e8590c', '#963009'], sari: ['#fff6a8', '#ffd21f', '#f39a06', '#a8580a'], yesil: ['#d6ff8f', '#7ddb34', '#2fa33e', '#16603f'], deniz: ['#b4fff0', '#2bd9cf', '#0d93ae', '#0b5480'], mavi: ['#b8ecff', '#3aa8ff', '#2360e0', '#1b3498'], mor: ['#e6ccff', '#b06bff', '#6f36d8', '#421c96'], pembe: ['#ffd0ea', '#ff6cb8', '#d12f92', '#821a72'] };
  var kimlik = 0;
  function svg(vb, ic, sinif) { return '<svg class="' + (sinif || '') + '" viewBox="' + vb + '" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic + '</svg>'; }
  function yol(d, renk, w, x, y, ek) { return '<path d="' + d + '" stroke="' + renk + '" stroke-width="' + w + '"' + (x || y ? ' transform="translate(' + x + ' ' + y + ')"' : '') + (ek || '') + '/>'; }
  function yildizYol(n, R, r, don) { var s = ''; for (var i = 0; i < n * 2; i++) { var a = -PI / 2 + (don || 0) + i * PI / n, q = i % 2 ? r : R; s += (i ? 'L' : 'M') + (cos(a) * q).toFixed(1) + ' ' + (sin(a) * q).toFixed(1); } return s + 'Z'; }
  var YIL = yildizYol(5, 36, 18), PIR = yildizYol(4, 10, 2.6);
  var KUTU = function (g) { return '-22 -30 ' + (g + 44) + ' 170'; };
  function harfArka(h) { var g = HARF[h]; return svg(KUTU(g[0]), yol(g[1], '#7a5cff', 60, 0, 4, ' opacity=".9"') + yol(g[1], '#c3b0ff', 56, 0, 1) + yol(g[1], '#2a1068', 50, 0, 4)); }
  function harfOn(h, renk, sus) {
    var g = HARF[h], d = g[1], r = RENK[renk], n = 'gh' + (++kimlik), s = '<defs><linearGradient id="' + n + '" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="112"><stop offset="0" stop-color="' + r[0] + '"/><stop offset=".34" stop-color="' + r[1] + '"/><stop offset=".78" stop-color="' + r[2] + '"/><stop offset="1" stop-color="' + r[3] + '"/></linearGradient>' +
      '<pattern id="' + n + 'p" width="46" height="52" patternUnits="userSpaceOnUse"><g fill="#fff"><path d="' + PIR + '" transform="translate(9 34) scale(.55)"/><circle cx="29" cy="10" r="1.5"/><circle cx="37" cy="41" r="1.9"/><circle cx="19" cy="49" r="1.1"/><path d="' + PIR + '" transform="translate(34 24) scale(.34)"/></g></pattern></defs>';
    s += yol(d, INK, 39, 0, 11) + yol(d, INK, 39) + yol(d, r[3], 26, 0, 9) + yol(d, r[3], 26, 0, 5) + yol(d, 'url(#' + n + ')', 26) + yol(d, 'url(#' + n + 'p)', 21, 0, 0, ' opacity=".62"') + yol(d, r[0], 5.5, -5.4, -6.2, ' opacity=".85"') + yol(d, '#fff', 5.6, -5.4, -6.6, ' stroke-dasharray="24 11 .1 900" stroke-dashoffset="-5"');
    return svg(KUTU(g[0]), s + (sus || ''));
  }
  var SATURNCUK = '<g class="gsat"><g transform="translate(44 40) rotate(-16)"><path d="M-41 0A41 13 0 0 1 41 0" stroke="' + INK + '" stroke-width="15"/><path d="M-41 0A41 13 0 0 1 41 0" stroke="#e8a63a" stroke-width="6.5"/><circle r="24" fill="' + INK + '"/><circle r="19.5" fill="#ffb454"/><path d="M-19-5Q0 2 19-6L17-11Q0-4-16-11ZM-18 8Q0 15 18 7L14 13Q0 20-13 14Z" fill="#ff7f4a"/><path d="M-15 12A19.5 19.5 0 0 0 19 -3A24 24 0 0 1 -15 12Z" fill="#b13a86" opacity=".5"/><path d="M-12-10A16 16 0 0 1-3-15.500" stroke="#fff" stroke-width="4.500"/><path d="M-41 0A41 13 0 0 0 41 0" stroke="' + INK + '" stroke-width="15"/><path d="M-41 0A41 13 0 0 0 41 0" stroke="#ffd766" stroke-width="7"/><path d="M-34 5.500A41 13 0 0 0 6 12" stroke="#fff6c8" stroke-width="2.600"/></g></g>';
  var KUYRUKLU = '<g class="gkuy"><path d="M57 16L18 87" stroke="#fff" stroke-width="7" opacity=".55"/><path d="M52 11L32 48M63 22L38 68" stroke="#fff6b0" stroke-width="3.400" opacity=".95"/><g transform="translate(61 11) rotate(14)"><path d="' + YIL + '" transform="scale(.74)" fill="' + INK + '" stroke="' + INK + '" stroke-width="23"/><path d="' + YIL + '" transform="scale(.74)" fill="#fff3a0" stroke="#ffd21f" stroke-width="8"/><path d="M-9-7L-4-17" stroke="#fff" stroke-width="5"/><circle cx="-6" cy="1" r="3" fill="' + INK + '"/><circle cx="7" cy="1" r="3" fill="' + INK + '"/><path d="M-4 8Q0.500 13 5 8" stroke="' + INK + '" stroke-width="2.800"/></g></g>';
  function rakamSvg(n) { return svg(KUTU(HARF[n][0]), yol(HARF[n][1], '#fff', 56, 0, 4, ' opacity=".9"') + harfOn(n, { 3: 'kirmizi', 2: 'turuncu', 1: 'yesil' }[n]).replace(/^<svg[^>]*>|<\/svg>$/g, '')); }

  /* ══════════ DÜĞMELER ══════════ */
  function halka(r, k, m, id) { var s = '<circle cy="6" r="' + r + '" stroke="' + INK + '" stroke-width="' + (k + 11) + '"/><circle r="' + r + '" stroke="' + INK + '" stroke-width="' + (k + 11) + '"/><circle r="' + r + '" stroke="url(#' + id + ')" stroke-width="' + k + '"/><path d="M' + -r * .93 + ' ' + -r * .36 + 'A' + r + ' ' + r + ' 0 0 1 ' + -r * .36 + ' ' + -r * .93 + '" stroke="#fff" stroke-width="' + k * .34 + '"/>', i; for (i = 0; i < m; i++) { var a = (i + .5) / m * 2 * PI; s += '<circle cx="' + (cos(a) * r).toFixed(1) + '" cy="' + (sin(a) * r).toFixed(1) + '" r="' + k * .2 + '" fill="#5a4796"/>'; } return s; }
  var MADEN = function (id, a, b, c) { return '<linearGradient id="' + id + '" x1=".2" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; };
  /* alev dilleri: üstte uzun, altta kısa */
  function alevYol(R, uz, n, faz) {
    var p = function (a, r) { return (cos(a) * r).toFixed(1) + ' ' + (sin(a) * r).toFixed(1); }, w = PI / n, s = '';
    for (var i = 0; i < n; i++) { var a = -PI / 2 + (i + faz) / n * 2 * PI, u = uz * (.30 + .70 * Math.pow(.5 - .5 * sin(a), 1.3)) * (i % 2 ? .74 : 1); s += (i ? 'L' : 'M') + p(a - w, R) + 'C' + p(a - w * 1.25, R + u * .55) + ' ' + p(a - w * .1, R + u * .62) + ' ' + p(a + w * .35, R + u) + 'C' + p(a + w * .72, R + u * .74) + ' ' + p(a + w * 1.18, R + u * .42) + ' ' + p(a + w, R); }
    return s + 'Z';
  }
  function oynatSvg() {
    var s = '<defs>' + MADEN('goM', '#ffffff', '#cfc4f4', '#7d6bc4') + '<radialGradient id="goA" gradientUnits="userSpaceOnUse" cx="0" cy="10" r="150"><stop offset=".45" stop-color="#ffd21f"/><stop offset=".72" stop-color="#ff8a1e"/><stop offset="1" stop-color="#f0366a"/></radialGradient><radialGradient id="goB" cx=".45" cy=".36" r=".72"><stop offset="0" stop-color="#fff0a0"/><stop offset=".38" stop-color="#ffb21f"/><stop offset=".78" stop-color="#ff6a1a"/><stop offset="1" stop-color="#d92a5a"/></radialGradient></defs>';
    var A = alevYol(84, 74, 9, 0), B = alevYol(84, 44, 9, .5), C = 'M-17-31L35 0L-17 31Z';
    s += '<g class="gal1"><path d="' + A + '" fill="' + INK + '" stroke="' + INK + '" stroke-width="17"/><path d="' + A + '" fill="url(#goA)"/></g><g class="gal2"><path d="' + B + '" fill="#ffe65a" stroke="#ffb21f" stroke-width="3"/></g>';
    s += halka(83, 19, 12, 'goM') + '<circle r="71" fill="url(#goB)" stroke="' + INK + '" stroke-width="5"/><path d="M-52-28A59 59 0 0 1-22-55" stroke="#fffbe0" stroke-width="8"/><circle cx="-8" cy="-60" r="4.200" fill="#fffbe0"/>';
    s += '<g class="gok"><path d="' + C + '" transform="translate(0 6)" fill="' + INK + '" stroke="' + INK + '" stroke-width="29"/><path d="' + C + '" fill="' + INK + '" stroke="' + INK + '" stroke-width="28"/><path d="' + C + '" fill="#fff" stroke="#fff" stroke-width="14"/><path d="M-13 30L33 2" stroke="#d5c8f5" stroke-width="6"/></g>';
    return svg('-150 -158 300 278', s);
  }
  function lomboz(ic, id, z1, z2) { return svg('-66 -66 132 138', '<defs>' + MADEN(id, '#fff2b0', '#ffc62e', '#d97a10') + '<radialGradient id="' + id + 'z" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="' + z1 + '"/><stop offset="1" stop-color="' + z2 + '"/></radialGradient><clipPath id="' + id + 'k"><circle r="47"/></clipPath></defs>' + halka(52, 10, 8, id).replace(/#5a4796/g, '#b8620c') + '<circle r="46.500" fill="url(#' + id + 'z)"/><g clip-path="url(#' + id + 'k)">' + ic + '</g>'); }
  function defterSvg() { // çıkartma defteri: kapağında halkalı gezegen
    var y = function (x, y, o, c) { return '<path d="' + YIL + '" transform="translate(' + x + ' ' + y + ') scale(' + o + ')" fill="' + c + '"/>'; };
    return lomboz(y(-33, -24, .13, '#fff') + y(35, 22, .12, '#fff') + '<circle cx="31" cy="-31" r="2.500" fill="#fff"/><g transform="rotate(-9)"><path d="M-25-31H22Q29-31 29-24V27Q29 33 22 33H-25Z" fill="' + INK + '" stroke="' + INK + '" stroke-width="11"/><path d="M-22 27H27V32H-22Z" fill="#fff"/><path d="M-25-31H22Q29-31 29-24V22Q29 27 22 27H-25Z" fill="#ff4f7e"/><path d="M-25-31H-15V27H-25Z" fill="#c4246a"/><path d="M-11-26H20" stroke="#ffa6bd" stroke-width="3.500"/><circle cx="7" cy="-1" r="12.500" fill="' + INK + '"/><circle cx="7" cy="-1" r="9.500" fill="#ffd23a"/><path d="M-1.500 2Q8 6 16-1L15 4Q8 9 0 6Z" fill="#f39a1a"/><ellipse cx="7" cy="-1" rx="17" ry="5" transform="rotate(-18 7 -1)" stroke="' + INK + '" stroke-width="6" stroke-dasharray="46 27" stroke-dashoffset="3"/><ellipse cx="7" cy="-1" rx="17" ry="5" transform="rotate(-18 7 -1)" stroke="#fff" stroke-width="2.800" stroke-dasharray="46 27" stroke-dashoffset="3"/></g>', 'gdf', '#7a6bff', '#2c1f86'); }
  function boyaSvg() { // roket + fırça izi
    return lomboz('<path d="M-46 28Q-28 12-12 27T18 25T48 14V50H-46Z" fill="#ff6cb8"/><path d="M-46 38Q-26 24-8 37T24 34T48 27V50H-46Z" fill="#ffd21f"/><g transform="rotate(32)"><path d="M0-37C17-23 17 1 10 17H-10C-17 1-17-23 0-37ZM-13 1L-25 21L-10 17M13 1L25 21L10 17M-6 21Q0 41 6 21" fill="' + INK + '" stroke="' + INK + '" stroke-width="11"/><path d="M-6 19Q0 39 6 19Z" fill="#ffd21f" stroke="#ff8a1e" stroke-width="3"/><path d="M-12 1L-24 20L-9 17ZM12 1L24 20L9 17Z" fill="#3aa0ff"/><path d="M0-37C17-23 17 1 10 17H-10C-17 1-17-23 0-37Z" fill="#fff"/><path d="M0-37C6-32 10-26 12-19H-12C-10-26-6-32 0-37Z" fill="#ff4f6e"/><path d="M5-14C12-6 11 8 6 17H10C17 1 14-12 12-19Z" fill="#c9bdf0"/><circle cy="-6" r="7.500" fill="' + INK + '"/><circle cy="-6" r="4.800" fill="#5fd4ff"/></g>', 'gby', '#5fd0ff', '#2a58c8'); }

  /* ══════════ SAYFA ══════════ */
  var kok, el = {}, H = 0, G = 0, O = {}, acik = false, faz = '', kurulu = -1, SATIR = [['FEZA UZAY'], ['FEZA', 'UZAY']], RS = 'kirmizi turuncu sari yesil deniz mavi mor pembe'.split(' ');
  function yap(ad, sinif, ana, ic) { var d = document.createElement('div'); d.className = sinif || ''; if (ic) d.innerHTML = ic; (ana || kok).appendChild(d); if (ad) el[ad] = d; return d; }
  function oynat(d, K, sure, ek) { return d && d.animate ? d.animate(K, Object.assign({ duration: sure, easing: 'ease-out' }, ek || {})) : null; }
  function hopla(d, g) { oynat(d, [{ transform: 'none' }, { transform: 'scale(' + (1 + g) + ',' + (1 - g) + ')', offset: .2 }, { transform: 'scale(' + (1 - g * .5) + ',' + (1 + g) + ')', offset: .5 }, { transform: 'scale(' + (1 + g * .4) + ',' + (1 - g * .4) + ')', offset: .76 }, { transform: 'none' }], 460); }
  function dugme(sinif, ic, etiket, is) {
    var d = document.createElement('button'), id = null, t0 = -999; d.type = 'button'; d.className = 'gd ' + sinif; d.setAttribute('aria-label', etiket); d.innerHTML = '<i>' + ic + '</i>'; kok.appendChild(d);
    var birak = function () { id = null; d.classList.remove('bas'); }, calis = function () { var t = performance.now(); if (!acik || faz !== 'bekle' || t - t0 < 260) return; t0 = t; OLAY.emit('dugme', { ad: etiket }); cal('tik'); dene(etiket, is); };
    d.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (faz !== 'bekle') return gec(); if (id !== null) return; id = e.pointerId; try { d.setPointerCapture(id); } catch (x) { } d.classList.add('bas'); });
    d.addEventListener('pointerup', function (e) { if (e.pointerId !== id) return; birak(); var k = d.getBoundingClientRect(), p = 26; if (e.clientX > k.left - p && e.clientX < k.right + p && e.clientY > k.top - p && e.clientY < k.bottom + p) calis(); });
    ['pointercancel', 'lostpointercapture'].forEach(function (a) { d.addEventListener(a, function (e) { if (e.pointerId === id) birak(); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) calis(); } }); return d;
  }
  var ARA = 1, BOSLUK = 24, gen = function (s) { var t = 0; for (var i = 0; i < s.length; i++) t += s[i] === ' ' ? BOSLUK : HARF[s[i]][0] + ARA; return t / 100; };
  function baslikKur(j) {
    if (j === kurulu) return; kurulu = j; el.baslik.innerHTML = ''; var n = 0;
    SATIR[j].forEach(function (s) {
      var d = yap(null, 'gst', el.baslik), top = gen(s) * 100, x = 0, on = []; d.style.width = top / 100 + 'em';
      s.split('').forEach(function (h) {
        if (h === ' ') { x += BOSLUK; return; } var g = HARF[h][0], o = (x + g / 2) / top * 2 - 1, no = n++; [0, 1].forEach(function (kat) {
          var q = document.createElement('div'); q.className = 'ghf'; q.innerHTML = kat ? harfOn(h, RS[no], no === 4 ? SATURNCUK : no === 5 ? KUYRUKLU : '') : harfArka(h); q.style.width = (g + 44) / 100 + 'em'; q.style.left = (x - 22) / 100 + 'em';
          q.style.setProperty('--y', (o * o * (j ? .05 : .11)).toFixed(3) + 'em'); q.style.setProperty('--a', (o * (j ? 5 : 8) + (no % 2 ? 1.5 : -1.5)).toFixed(1) + 'deg'); q.style.setProperty('--g', (no * .06).toFixed(2) + 's'); if (kat) on.push(q); else d.appendChild(q);
        }); x += g + ARA;
      }); on.forEach(function (q) { d.appendChild(q); });
    });
  }
  /* yerleşim: O.x,O.y roketin ortası (ekran payı), O.boy: ekranda kaç birim yükseklik görünür, O.yat: burnun yatıklığı */
  function olc() {
    G = innerWidth; H = innerHeight; var k = G / H, kisa = H < 560 && k > 1.2, yatay = k > 1.02, b = kisa ? kis(H / 600, .55, 1) : Math.min(yatay ? H / 1024 : H / 1194, G / (yatay ? 1240 : 800)), j = kisa || !yatay ? 1 : 0;
    O.kisa = kisa; O.yatay = yatay; O.duzen = kisa ? 'kisa' : yatay ? 'yatay' : 'dikey';
    if (kisa) { O.x = .60; O.y = .54; O.boy = 3.8; O.yat = -1.36; } else if (yatay) { O.x = .49; O.y = .502; O.boy = 4.55; O.yat = -1.36; } else { O.x = .49; O.y = .572; O.boy = 5.3; O.yat = -1.2; }
    var en = kisa ? G * .36 : G * (yatay ? .8 : .86), boy = kisa ? H * .185 : yatay ? H * .142 : H * .122, fs = Math.min(en / Math.max.apply(0, SATIR[j].map(gen)), boy);
    baslikKur(j); el.baslik.style.fontSize = fs.toFixed(1) + 'px'; kok.style.setProperty('--b', b.toFixed(3)); kok.dataset.duzen = O.duzen; if (F.grup) kamera();
  }
  function kur() {
    if (kok) return; kok = document.createElement('div'); kok.id = 'giris'; document.body.appendChild(kok); yap('baslik', 'gbaslik'); el.baslik.setAttribute('role', 'heading'); el.baslik.setAttribute('aria-label', 'Feza Uzay');
    el.defter = dugme('gyan gdefter', defterSvg(), 'Keşif defteri', function () { hopla(el.defter.firstChild, .14); if (W.DEFTER && DEFTER.ac) DEFTER.ac(); }); el.oynat = dugme('goynat', oynatSvg(), 'Uç', basla);
    el.boya = dugme('gyan gboya', boyaSvg(), 'Roketi boya', function () { hopla(el.boya.firstChild, .14); if (W.DEFTER && DEFTER.roket) DEFTER.roket(); else if (W.DEFTER && DEFTER.ac) DEFTER.ac('roket'); else renkDegis(); });
    yap('say', 'gsay'); yap('sus', 'gsus');
    kok.addEventListener('pointerdown', function (e) { if (acik) dene('bas', function () { try { kok.setPointerCapture(e.pointerId); } catch (x) { } bas(e.clientX, e.clientY); }); }); kok.addEventListener('pointermove', function (e) { if (acik && F.tut) dene('surukle', function () { surukle(e.clientX, e.clientY); }); });
    ['pointerup', 'pointercancel'].forEach(function (a) { kok.addEventListener(a, function () { dene('bırak', birak); }); });
    addEventListener('resize', olc); addEventListener('orientationchange', function () { setTimeout(olc, 300); }); addEventListener('keydown', function (e) { if (acik && !e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); faz === 'bekle' ? basla() : gec(); } }); olc();
  }
  function yildizSac(x, y, n, uzak) { for (var i = 0; i < n; i++) (function (i) { var d = yap(null, 'gyz', el.sus, svg('-50 -50 100 100', '<path d="' + YIL + '" fill="' + ['#ffd52e', '#ff8bc4', '#7fe3ff'][i % 3] + '" stroke="' + INK + '" stroke-width="12"/>')), a = i / n * 6.283 + Math.random() * .6, m = uzak * (.6 + Math.random() * .5), T = 'translate(-50%,-50%) '; d.style.left = x + 'px'; d.style.top = y + 'px';
      var A = oynat(d, [{ transform: T + 'scale(.2)', opacity: 1 }, { transform: T + 'translate(' + cos(a) * m + 'px,' + sin(a) * m + 'px) scale(1) rotate(120deg)', opacity: 1, offset: .6 }, { transform: T + 'translate(' + cos(a) * m * 1.25 + 'px,' + sin(a) * m * 1.25 + 'px) scale(0) rotate(220deg)', opacity: 1 }], 720); if (A) A.onfinish = function () { d.remove(); }; else d.remove(); })(i); }

  /* ══════════ 3B SAHNE ══════════ */
  var FOV = 30, TA = Math.tan(FOV * PI / 360), F = { grup: null, t: 0, k: {}, gez: [], tut: null, D: 10, ucT: 0 }, v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), q0 = new THREE.Quaternion();
  var boyAt = function (z) { return 2 * TA * (F.D - z); };               // z derinliğinde görünen yükseklik (birim)
  function yer(v, fx, fy, z) { var b = boyAt(z); return v.set((fx - .5) * b * G / H, (.5 - fy) * b, z); }
  function ekran(v) { v.project(SAHNE.kamera); v.x = (v.x + 1) / 2 * G; v.y = (1 - v.y) / 2 * H; return v; }
  /* gezegencikler: [ad, ekran yeri yatay, kısa, dikey, derinlik, yarıçap (ekran boyunun payı)] */
  var GEZ = [['gunes', [-.015, .06], [-.01, .02], [-.03, .30], -16, .17], ['jupiter', [.185, .845], [.045, .86], [.11, .385], -12, .062], ['saturn', [.885, .33], [.935, .20], [.86, .345], -11, .060], ['mars', [.055, .715], [.40, .80], [.10, .665], -8, .036], ['neptun', [.055, .335], [.80, .12], [.90, .54], -14, .026], ['ay', [.80, .555], [.735, .86], [.91, .665], -4, .040], ['dunya', [.985, 1.03], [1.0, 1.08], [1.0, 1.0], -5, .40]];
  function yedekRoket() { // roket.js gelene dek
    var g = new THREE.Group(), P = [], i, n = 26; for (i = 0; i <= n; i++) { var t = i / n; P.push(new THREE.Vector2(.215 * Math.pow(Math.max(0, sin(PI * (.10 + .90 * t))), .62) + .001, t - .5)); } var geo = new THREE.LatheGeometry(P, 40);
    g.add(MV.parca(geo, MV.boya({ yum: .1, isl: .7, desen: 'c=R(247,243,255); c=mix(c,R(255,79,110),ks(.22,p.y)); c=mix(c,R(58,160,255),1.-ks(-.34,p.y)); c=mix(c,R(255,210,58),(1.-ks(.018,abs(p.y-.22)))+(1.-ks(.016,abs(p.y+.34))));' }), 5));
    for (i = 0; i < 3; i++) { var s = new THREE.Shape(); s.moveTo(0, .02); s.quadraticCurveTo(.2, -.06, .20, -.30); s.quadraticCurveTo(.10, -.22, -.02, -.22); var k = MV.parca(new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 10 }), MV.boya({ renk: '#ff8a1e', yum: .1 }), 4), o = new THREE.Group(); k.position.set(.17, -.22, -.02); o.add(k); o.rotation.y = i * PI * 2 / 3 + PI; g.add(o); }
    var ic = new THREE.Mesh(new THREE.CircleGeometry(.155, 40), new THREE.MeshBasicMaterial({ color: '#3a1f7a' })); ic.position.z = .218; g.add(ic); var ha = MV.parca(new THREE.TorusGeometry(.16, .022, 12, 40), MV.boya({ renk: '#ffc62e', yum: .1 }), 4); ha.position.z = .218; g.add(ha);
    var es = new THREE.Object3D(); es.position.z = .23; g.add(es); var bu = new THREE.Object3D(); bu.position.y = .5; g.add(bu); return { grup: g, esik: es, burun: bu, yedek: true, alev: function () { }, kapak: function () { }, guncelle: function () { } };
  }
  function roketKur() {
    if (F.r) { F.yatik.remove(F.r.grup); if (F.r.sil) dene('roket.sil', function () { F.r.sil(); }); F.r = null; } var kay = dene('kayıt', function () { return W.KAYIT && KAYIT.oku().roket; }) || {};
    if (W.ROKET) F.r = dene('roket', function () { return ROKET.olustur({ boya: kay.boya, parca: kay.parca }); }); if (!F.r) F.r = yedekRoket(); F.r.grup.scale.setScalar(RB); F.yatik.add(F.r.grup);
    F.kapakA = 1; F.kapakH = 1; if (F.r.kapak) F.r.kapak(1, true); if (F.r.yolcu) F.r.yolcu({ feza: 0, bilbo: 0, piril: 0 });
    F.esik = F.r.esik; F.burun = F.r.burun; if (!F.esik) { var K = F.r.koltuk.feza, o = F.esik = new THREE.Object3D(); o.position.copy(K.position); o.position.y += KR - .012; K.parent.add(o); F.burun = F.r.koltuk.piril; }
    F.kapi = null; if (F.r.ic) F.r.ic.children.forEach(function (c) { if (c.isGroup && Math.abs(c.position.x + .172) < .02 && c.position.z > .3) F.kapi = c; });   // açık kapak gövdeye yaslansın, Feza'nın başına değmesin
  }
  var RB = 2.95, KR = .17;                                              // roketin boyu (birim) · kapağın iç yarıçapı (roket boyunun payı)
  async function kadroKur() {
    if (F.grup) return; var ctx = MV.ctx; F.grup = new THREE.Group(); F.grup.name = 'giris'; F.grup.visible = false; ctx.sahne.add(F.grup); F.kap = new THREE.Group(); F.grup.add(F.kap); F.yatik = new THREE.Group(); F.kap.add(F.yatik);
    dene('gök', function () { if (W.GOK) GOK.kur({ sahne: ctx.sahne, kamera: ctx.kamera, renderer: ctx.cizici, kalite: 1 }); }); roketKur(); await MV.nefes(0);
    try { await KARAKTER.yukle(['feza', 'bilbo', 'piril']); } catch (e) { hata('yukle', e); }
    ['feza', 'bilbo', 'piril'].forEach(function (t) { dene('kur ' + t, function () { var k = KARAKTER.olustur(t, 'uzay', {}); F.kap.add(k.grup); F.k[t] = { k: k, tip: t, ozel: 0, bekle: 3 + Math.random() * 3, ad: '' }; }); }); if (F.k.feza && F.k.feza.k.kask) F.k.feza.k.kask(false); await MV.nefes(0);
    for (var i = 0; i < GEZ.length; i++) { await MV.nefes(); dene('gezegen', function () { if (!W.GEZEGEN) return; var a = GEZ[i], g = GEZEGEN.olustur(a[0], { yaricap: 1, kalite: a[0] === 'dunya' ? 1 : .7 }); if (a[0] === 'dunya') { g.konum(6, 20, v3, 0); g.grup.quaternion.setFromUnitVectors(v3.normalize(), v4.set(-.50, .50, .70).normalize()); } /* görünen köşede Akdeniz */ F.grup.add(g.grup); F.gez.push({ g: g, ad: a[0], a: a, z: a[4], x: 0, y: 0, vx: 0, vy: 0, dx: 0, dy: 0, r: 1, no: i }); }); }
    tozKur(); kayaKur(); await MV.nefes(0); kamera();
  }
  /* öndeki ışıltılı toz: tek çizim */
  function tozKur() {
    var n = 90, P = new Float32Array(n * 3), S = new Float32Array(n * 2), r = MV.rasgele(5); for (var i = 0; i < n; i++) { P[i * 3] = r() - .5; P[i * 3 + 1] = r() - .5; P[i * 3 + 2] = -3 + r() * 5; S[i * 2] = r() * 6.28; S[i * 2 + 1] = .5 + r() * r() * 1.6; }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 2));
    F.toz = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uA: { value: new THREE.Vector3(9, 9, 1) }, uHiz: { value: 0 }, uYol: { value: 0 } },
      vertexShader: 'attribute vec2 s; uniform float uT,uYol,uHiz; uniform vec3 uA; varying float vK; varying float vR; void main(){ vec3 p=position; float d=1.+(p.z+3.)*.12; p.x=fract(p.x+.5+uT*.006*d)-.5; p.y=fract(p.y+.5+sin(uT*.3+s.x)*.01-uYol*d)-.5; vec4 m=modelViewMatrix*vec4(p.xy*uA.xy,p.z,1.); vK=.35+.65*pow(.5+.5*sin(uT*(1.2+s.y)+s.x),2.); vR=fract(s.x*3.7); gl_Position=projectionMatrix*m; gl_PointSize=s.y*uA.z*(.55+.45*vK)*(1.+uHiz*5.); }',
      fragmentShader: 'varying float vK,vR; uniform float uHiz; void main(){ vec2 q=gl_PointCoord*2.-1.; q.x*=1.+uHiz*13.; float r=length(q), y=exp(-r*r*7.)*1.1+exp(-abs(q.x)*14.)*exp(-abs(q.y)*(3.-uHiz*1.8))*.7+exp(-abs(q.y)*14.)*exp(-abs(q.x)*3.)*.5; vec3 c=mix(vec3(1.,.86,.55),mix(vec3(.65,.85,1.),vec3(1.,.7,.95),step(.7,vR)),step(.4,vR)); gl_FragColor=vec4(c*y*vK*smoothstep(1.,.6,r),1.); }' })); F.toz.frustumCulled = false; F.toz.renderOrder = 5; F.grup.add(F.toz);
  }
  /* kenarlardaki ön kayalar: derinlik verir */
  function kayaKur() {
    var g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position, i, C = [[.5, .6, .5, .5], [-.7, .3, .6, .42], [.1, -.8, .55, .5], [.75, -.35, .5, .36], [-.35, .1, .9, .3], [-.2, .85, .3, .34]].map(function (c) { return { v: new THREE.Vector3(c[0], c[1], c[2]).normalize(), r: c[3] }; }); g.deleteAttribute('uv');
    for (i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i).normalize(); var b = 1 + .13 * sin(v3.x * 3.1 + 1) * cos(v3.y * 2.7) + .07 * sin(v3.z * 5 + v3.y * 4); C.forEach(function (c) { var d = v3.distanceTo(c.v) / c.r; if (d < 1.35) b += d < 1 ? -.16 * (1 - d * d) + .03 * d : .03 * (1.35 - d) / .35; }); p.setXYZ(i, v3.x * b * 1.15, v3.y * b * .9, v3.z * b); } g.computeVertexNormals();
    var m = MV.boya({ yum: .24, isl: 0, desen: 'float q=gr(p.xy*3.+p.z*2.)*.6+gr(p.yz*7.+p.x*3.)*.4; c=mix(R(98,74,150),R(158,128,206),smoothstep(.25,.8,q)); c=mix(c,R(78,54,128),(1.-smoothstep(.80,.96,length(p)))*.85);' });
    var i2 = 2; F.kaya = [[-.005, .985, .20, 1.03, -.02, .80, 1.6, .105, .3], [.33, 1.035, .36, 1.08, .20, 1.01, 1.2, .062, 1.4], [.995, .075, 1.01, .52, 1.02, .22, 1.4, .06, 2.2]].map(function (a) { var o = null; if (W.DEKOR) dene('kaya', function () { o = DEKOR.kaya('asteroit', i2++).grup; var K = new THREE.Box3().setFromObject(o), R = K.getSize(v3).length() / 3.2, ic = o; o = new THREE.Group(); ic.scale.multiplyScalar(1 / R); o.add(ic); }); o = o || MV.parca(g, m, 5); F.grup.add(o); return { o: o, a: a }; });
  }
  function kamera() { // sabit: yalnız yerleşim değişince kurulur
    F.D = O.boy / (2 * TA); var K = SAHNE.kamera; if (acik) { if (W.KAMERA && KAMERA.kur) dene('kamera', function () { KAMERA.kur({ fov: FOV, konum: [0, 0, F.D], bak: [0, 0, 0], yay: 0 }); }); K.fov = FOV; K.aspect = G / H; K.near = .1; K.far = 400; K.position.set(0, 0, F.D); K.up.set(0, 1, 0); K.lookAt(0, 0, 0); K.updateProjectionMatrix(); K.updateMatrixWorld(); }
    var i = O.kisa ? 2 : O.yatay ? 1 : 3; F.gez.forEach(function (p) { yer(v3, p.a[i][0], p.a[i][1], p.z); p.x = v3.x; p.y = v3.y; p.r = p.a[5] * boyAt(p.z) * (O.kisa ? 1.12 : O.yatay ? 1 : .8); p.g.grup.scale.setScalar(p.r); });
    if (F.toz) { F.toz.material.uniforms.uA.value.set(O.boy * 1.5 * G / H, O.boy * 1.5, H * .020 * SAHNE.cizici.getPixelRatio()); } var j = O.kisa ? 2 : O.yatay ? 0 : 4; (F.kaya || []).forEach(function (k) { yer(v3, k.a[j], k.a[j + 1], k.a[6]); k.o.position.copy(v3); k.x = v3.x; k.y = v3.y; k.o.scale.setScalar(k.a[7] * boyAt(k.a[6])); });
  }
  /* ---------- kapakta oturuş: eller kenarda, bacaklar sırayla sallanır ---------- */
  function hareketKur() {
    if (!W.HAREKET || F.har) return; F.har = 1; var TAU = PI * 2;
    var otur = function (h, p, sal) { var a = sin(TAU * p), b = sin(TAU * p * 2); h.ky = .004 * b; h.ez = .012 * b; h.pit = -.05; h.rol = .03 * a; h.gpit = .07; h.bpit = -.02 + .03 * b; h.brol = -.07 * a; h.alx = .17; h.arx = -.17; h.aly = -.80 + .07 * sal; h.ary = -.80 - .07 * sal; h.alz = .60 + .30 * sal; h.arz = .60 - .30 * sal; h.alp = .25 - .35 * sal; h.arp = .25 + .35 * sal; h.gul = .85; h.cene = .08; };
    HAREKET.ekle('giris_otur', { sure: 3.6, dongu: true, gec: .3, uzay: true, f: function (h, p) { otur(h, p, sin(TAU * p * 3)); h.lx = .52; h.ly = -.62; h.lz = .06; h.rx = .52; h.ry = -.62; h.rz = .06; } });
    HAREKET.ekle('giris_salla', { sure: 1.8, dongu: true, gec: .2, uzay: true, f: function (h, p) { otur(h, p, sin(TAU * p * 2)); var a = sin(TAU * p * 4); h.grol = -.08; h.brol = .12; h.rx = 1.0 + .18 * a; h.ry = .55 - .10 * a; h.rz = .24; h.row = .6; h.rb = .3 * a; h.lx = .52; h.ly = -.62; h.lz = .06; h.gul = 1; h.cene = .45; h.kas = .4; } });
    HAREKET.ekle('giris_kask', { sure: 2.3, dongu: true, gec: .14, uzay: true, f: function (h, p) { var u = MV.yum(0, .14, p) * (1 - MV.yum(.34, .46, p)), v = MV.yum(.56, .66, p) * (1 - MV.yum(.86, .97, p)), w = Math.max(u, v); otur(h, p, sin(TAU * p * 3)); h.lx = h.rx = .52 + .28 * w; h.ly = h.ry = -.62 + 1.12 * w; h.lz = h.rz = .06 + .22 * w; h.bpit = .12 * u - .16 * v; h.ky = .03 * w; h.gul = 1; h.cene = .15 + .4 * v; h.kas = .5 * w; } });
    HAREKET.ekle('giris_gul', { sure: 2.2, dongu: true, gec: .14, uzay: true, f: function (h, p) { var a = sin(TAU * p * 9), b = MV.yum(0, .1, p) * (1 - MV.yum(.86, 1, p)); otur(h, p, sin(TAU * p * 5)); h.pit = -.05 - .20 * b; h.rol = .13 * sin(TAU * p * 2) * b; h.ky = .022 * Math.abs(a) * b; h.ez = .05 * a * b; h.bpit = -.24 * b + .05 * a * b; h.lx = h.rx = .52 - .60 * b; h.ly = h.ry = -.62 + .10 * b; h.lz = h.rz = .06 + .62 * b; h.gul = 1; h.cene = .55 + .25 * a * b; h.kirp = b; h.yanak = b; } });
    HAREKET.ekle('giris_yasa', { sure: 1.5, dongu: true, gec: .16, uzay: true, f: function (h, p) { var a = Math.abs(sin(TAU * p * 1.5)); otur(h, p, sin(TAU * p * 3)); h.ky = .035 * a; h.lx = h.rx = .55 + .1 * a; h.ly = h.ry = .55 + .30 * a; h.lz = h.rz = .15; h.bpit = -.14; h.gul = 1; h.cene = .6; h.kas = .6; } });
  }
  function dongu(a, ad, v) { if (a.ad !== ad) { a.ad = ad; a.k.anim(ad, v || {}); } }
  function oyna(a, ad, sure, v) { if (!a) return; a.k.anim(ad, v || {}); a.ad = ad; a.ozel = sure || kis(a.k.sure ? a.k.sure(ad) || 1.4 : 1.4, .6, 2.6); if (a.k.duygu) a.k.duygu('mutlu'); }
  function fezaSelam() { oyna(F.k.feza, (F.fs ^= 1) ? 'giris_salla' : 'giris_yasa', 1.9); }
  /* dokununca sırayla: kaskı takıp çıkarır · kapakta zıplar · kahkaha atar */
  function fezaDokun() {
    var a = F.k.feza, i = F.fd = ((F.fd == null ? -1 : F.fd) + 1) % 3; if (!a) return; if (F.kaskT > 0) { F.kaskT = 0; a.k.kask && a.k.kask(false); } F.fz = 0;
    if (i === 0) { oyna(a, 'giris_kask', 2.3); if (a.k.kask) a.k.kask(true); F.kaskT = 1.5; cal('kapat'); cal('feza_guc', { gecik: .3 }); } else if (i === 1) { oyna(a, 'giris_yasa', 1.7); F.fz = 1.65; cal('boing'); cal('feza_sevin', { gecik: .2 }); } else { oyna(a, 'giris_gul', 2.2); cal('gulme'); }
  }
  function renkDegis() { dene('renk', function () { if (!W.KAYIT || !KAYIT.roket) return; var r = KAYIT.oku().roket || {}; KAYIT.roket({ boya: ((r.boya || 0) + 1) % 6 }); roketKur(); }); fezaSelam(); }

  /* ---------- dokunma ---------- */
  function bas(x, y) {
    if (faz !== 'bekle') return gec(); var en = null, eu = 1, k, d; F.tut = null;
    for (var t in F.k) { k = F.k[t].k; k.kafaKonum(v3); ekran(v3); k.govdeKonum(v4); ekran(v4); var r = H * (t === 'feza' ? .115 : .085); d = Math.min(Math.hypot(x - v3.x, y - v3.y), Math.hypot(x - v4.x, y - v4.y)) / r; if (d < eu) { eu = d; en = t; } }
    if (en) { yildizSac(x, y, 6, 90); if (en === 'feza') fezaDokun(); else if (en === 'bilbo') { F.bt = 1; F.bv = 5.5; oyna(F.k.bilbo, 'sevin1', 1.3); cal('bilbo_hav'); } else { oyna(F.k.piril, 'sevin2', 1.5); F.pz = 1; cal('piril_sevin'); F.kivil = .5; } return; }
    var son = null; F.gez.forEach(function (p) { ekran(p.g.grup.getWorldPosition(v3)); var r = Math.max(46, p.r / boyAt(p.z) * H * 1.08); if (Math.hypot(x - v3.x, y - v3.y) < r) son = p; });
    if (son && !roketteMi(x, y)) { F.tut = { p: son, x: x, y: y, t: performance.now(), yol: 0 }; if (son.ad === 'dunya' || son.ad === 'gunes') { son.hop = 1; cal('boing', { guc: .8, hiz: .75 }); yildizSac(x, y, 8, 150); } dene('kıpırt', function () { son.g.kipirt(1); }); cal('ding', { nota: son.no }); yildizSac(x, y, 4, 60); return; }
    if (roketteMi(x, y)) { F.puf = 1; F.sal = 1; cal('motor', { guc: .5 }); yildizSac(x, y, 5, 70); return; }
    kayanYildiz(x, y); cal('yildiz', { nota: (F.ny = ((F.ny || 0) + 1) % 8) }); yildizSac(x, y, 4, 46); F.bakT = 1.4; v3.set((x / G - .5) * O.boy * G / H, (.5 - y / H) * O.boy, 2.2); (F.bakV = F.bakV || new THREE.Vector3()).copy(v3);
  }
  /* iri, izli kayan yıldız: dokunulan yerden ekranın dışına doğru süzülür (yüzlerin önünden geçmez) */
  function kayanYildiz(x, y) {
    var sag = x > G * O.x, ac, L = Math.min(G, H) * .95, b = Math.min(G, H), d = yap(null, 'gkay', el.sus, svg('-300 -50 360 100', '<defs><linearGradient id="gky" x1="0" x2="1"><stop offset="0" stop-color="#ff8bc4" stop-opacity="0"/><stop offset=".55" stop-color="#ffb84a" stop-opacity=".75"/><stop offset="1" stop-color="#fff6b0"/></linearGradient></defs><path d="M-295 0Q-120-10 0-27V27Q-120 10-295 0Z" fill="url(#gky)"/><path d="M-250-20L-60-24M-210 22L-50 26" stroke="#fff" stroke-width="4" opacity=".6"/><path d="' + YIL + '" fill="' + INK + '" stroke="' + INK + '" stroke-width="22"/><path d="' + YIL + '" fill="#ffe65a" stroke="#ffd21f" stroke-width="8"/><path d="M-10-8L-3-22" stroke="#fff" stroke-width="6"/>'));
    ac = (y < H * .5 ? 1 : -1) * (sag ? 1.32 : PI - 1.32); d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.width = b * .36 + 'px'; var T = 'rotate(' + ac.toFixed(2) + 'rad) ', A = oynat(d, [{ transform: T + 'translateX(' + -b * .10 + 'px) scale(.3)', opacity: 0 }, { transform: T + 'translateX(0) scale(1)', opacity: 1, offset: .18 }, { transform: T + 'translateX(' + L * .72 + 'px) scale(1)', opacity: 1, offset: .75 }, { transform: T + 'translateX(' + L + 'px) scale(.5)', opacity: 0 }], 1150, { easing: 'linear' }); if (A) A.onfinish = function () { d.remove(); }; else d.remove();
  }
  /* bırakınca: savrulan gezegen iki kat hızlanır, yalnız dokunulan rokete doğru fırlar ve sekip döner */
  function birak() {
    var T = F.tut; F.tut = null; if (!T || faz !== 'bekle') return; var p = T.p; if (p.ad === 'dunya' || p.ad === 'gunes') return;
    if (T.yol < 14) { var o = (F.D - p.z) / F.D, hx = F.kap.position.x * o - p.x - p.dx, hy = F.kap.position.y * o - p.y - p.dy, d = Math.hypot(hx, hy) || 1; p.vx = hx / d * (d * 2.5 + 1.5); p.vy = hy / d * (d * 2.5 + 1.5); } else { p.vx *= 2; p.vy *= 2; } p.sek = 1; cal('fuu', { guc: .7 });
  }
  function sektir(p) {
    var o = (F.D - p.z) / F.D, nx = p.x + p.dx - F.kap.position.x * o, ny = p.y + p.dy - F.kap.position.y * o, d = Math.hypot(nx, ny) || 1, R = 1.2 * o + p.r; if (d > R) return; nx /= d; ny /= d; var v = p.vx * nx + p.vy * ny; if (v >= 0) return;
    p.vx -= 2.1 * v * nx; p.vy -= 2.1 * v * ny; p.sek = 0; F.sal = 1; if (F.r.tepki) F.r.tepki('hop'); p.g.kipirt(1); cal('boing', { hiz: 1.1 }); ekran(p.g.grup.getWorldPosition(v3)); yildizSac(v3.x, v3.y, 7, 90);
  }
  function roketteMi(x, y) { v3.set(0, 0, 0); F.yatik.localToWorld(v3); ekran(v3); var c = cos(O.yat), s = sin(O.yat), dx = x - v3.x, dy = v3.y - y, b = RB / O.boy * H, u = -dx * s + dy * c, w = dx * c + dy * s; return Math.abs(u) < b * .5 && Math.abs(w) < b * .21; }
  function surukle(x, y) { var T = F.tut, p = T.p, o = boyAt(p.z) / H, t = performance.now(), d = Math.max(.008, (t - T.t) / 1000), dx = (x - T.x) * o, dy = -(y - T.y) * o, k = p.ad === 'dunya' || p.ad === 'gunes' ? .15 : 1; p.dx += dx * k; p.dy += dy * k; p.vx = kar(p.vx, kis(dx / d, -14, 14) * k, .5); p.vy = kar(p.vy, kis(dy / d, -14, 14) * k, .5); T.yol += Math.hypot(x - T.x, y - T.y); T.x = x; T.y = y; T.t = t; }

  /* ══════════ KARE ══════════ */
  function adim(dt) {
    if (!acik || !F.grup) return; F.t += dt; var t = F.t, i, p, a, k; if (faz === 'ucus') return;
    if (faz !== 'bekle' && faz !== 'acil') ucAdim(dt); var u = F.u, gir = 1 - Math.pow(1 - kis(F.t / 1.3, 0, 1), 3);
    /* gezegencikler: ağır salınır, itilince yaylanıp döner */
    for (i = 0; i < F.gez.length; i++) { p = F.gez[i]; if (!F.tut || F.tut.p !== p) { p.vx += -p.dx * 5 * dt; p.vy += -p.dy * 5 * dt; var s = Math.exp(-1.5 * dt); p.vx *= s; p.vy *= s; p.dx += p.vx * dt; p.dy += p.vy * dt; if (p.sek) sektir(p); } p.hop = Math.max(0, (p.hop || 0) - dt / 1.7); var hy = p.hop > 0 ? Math.abs(sin((1 - p.hop) * PI * 3)) * p.hop * p.r * .24 : 0; var g = p.g.grup, b = p.ad === 'dunya' || p.ad === 'gunes' ? .15 : 1; g.position.set(p.x + p.dx + sin(t * .31 + i * 1.7) * .07 * b, p.y + p.dy + hy + sin(t * .43 + i * 2.3) * .10 * b - u.dus * (p.z + 20) * .32, p.z); p.g.donme = (p.ad === 'dunya' ? .12 : 1) + Math.min(12, Math.hypot(p.vx, p.vy) * 3) + p.hop * p.hop * 75; p.g.guncelle(dt, t); }
    for (i = 0; i < F.kaya.length; i++) { k = F.kaya[i]; k.o.position.y = k.y + sin(t * .4 + i * 2) * .05 - u.dus * 9; k.o.rotation.set(t * .05 + k.a[8], t * .09 + k.a[8] * 2, 0); }
    var U = F.toz.material.uniforms; U.uT.value = t; U.uHiz.value = u.hiz; U.uYol.value += dt * u.hiz * 1.3;
    /* roket */
    F.sal = Math.max(0, (F.sal || 0) - dt / .9); F.puf = Math.max(0, (F.puf || 0) - dt / .8); yer(v3, O.x, O.y, 0); var sars = u.titre * .018;
    F.kap.position.set(v3.x + u.x + sin(t * 61) * sars, v3.y + sin(t * .9) * .055 + u.y - (1 - gir) * 1.2 + sin(t * 53) * sars, u.z); F.kap.rotation.z = sin(t * .62) * .022 + sin(F.sal * 14) * F.sal * .05; F.kap.scale.setScalar(u.olc); F.yatik.rotation.set(0, 0, kar(O.yat, 0, u.dik));
    var al = Math.max(.12 + .05 * sin(t * 9), F.puf * .8, u.alev); if (F.r.alev) F.r.alev(al); F.kapakA += kis(F.kapakH - F.kapakA, -dt / .35, dt / .35); if (F.r.kapak) F.r.kapak(F.kapakH); if (F.r.guncelle) F.r.guncelle(dt); if (F.kapi && F.kapi.rotation.y < -2.2) F.kapi.rotation.y = -3.02; F.kap.updateMatrixWorld(true);
    /* kapak ağzı, kap çerçevesinde */
    F.esik.getWorldPosition(v3); F.kap.worldToLocal(v3); var ex = v3.x, ey = v3.y, ez = v3.z, ra = KR * RB, L;
    for (var ad in F.k) if (F.k[ad].ozel > 0 && (F.k[ad].ozel -= dt) <= 0) { F.k[ad].ad = ''; if (F.k[ad].k.duygu) F.k[ad].k.duygu('normal'); }
    if (F.fz > 0) F.fz -= dt; if (F.kaskT > 0 && (F.kaskT -= dt) <= 0 && faz === 'bekle' && F.k.feza.k.kask) { F.k.feza.k.kask(false); cal('ac'); }
    if ((a = F.k.feza)) { k = a.k; L = u.bin[0]; k.grup.position.set(ex, ey - ra - .20 + (F.fz > 0 ? Math.abs(sin(F.fz / .55 * PI)) * .13 * (1 - L) : 0) - .10 * L + .12 * sin(PI * L), ez + .14 - .85 * L); k.grup.scale.setScalar(1 - .45 * L); k.grup.visible = L < .98; if (a.ozel <= 0) { dongu(a, 'giris_otur'); if (faz === 'bekle' && (a.bekle -= dt) < 0) { a.bekle = 7 + Math.random() * 4; fezaSelam(); } } bak(a, t, 0); k.guncelle(dt, 0, 0); }
    if ((a = F.k.bilbo)) { // başın üstünde ağırlıksız: yavaş takla
      k = a.k; L = yum(0, 1, u.bin[1]); F.bv = kar(F.bv || .5, .5, 1 - Math.exp(-1.1 * dt)); F.bd = (F.bd || 0) + F.bv * dt; var B = O.kisa ? [-1.42, .55] : O.yatay ? [-1.74, -.02] : [-1.22, .12]; var bx = B[0] + sin(t * .5) * .13, by = B[1] + sin(t * .73 + 1) * .11;
      k.grup.position.set(kar(bx, ex, L), kar(by, ey - .18, L) + .5 * sin(PI * L), kar(1.0, ez + .30, L)); k.grup.rotation.set(sin(t * .4) * .12 * (1 - L), .25 + sin(t * .37) * .4, (sin(t * .45) * .34 + (F.bt ? F.bd : 0)) * (1 - L)); if (F.bt && F.bv < .9) { F.bt = 0; F.bd = 0; } ortadan(k, 'bilbo'); k.grup.scale.setScalar(.72 * (1 - .72 * L)); k.grup.visible = L < .98; if (a.ozel <= 0) dongu(a, 'suz'); bak(a, t, 1); k.guncelle(dt, 0, 0);
    }
    if ((a = F.k.piril)) { // burunda oturur, arada kanat çırpıp havalanır
      k = a.k; L = yum(0, 1, u.bin[2]); F.burun.getWorldPosition(v3); F.kap.worldToLocal(v3); F.pz = Math.max(0, (F.pz || 0) - dt / 1.4); if (faz === 'bekle' && (a.bekle -= dt) < 0) { a.bekle = 8 + Math.random() * 5; F.pz = 1; oyna(a, 'sevin1', 1.4); }
      var pz = sin(PI * F.pz) * .38; k.grup.position.set(kar(v3.x - .10, ex, L), kar(v3.y - .10 + pz, ey - .18, L) + .7 * sin(PI * L), kar(v3.z + .16, ez + .30, L)); k.grup.rotation.set(0, -.42 * (1 - L), -.05 + .05 * sin(t * 1.3)); k.grup.scale.setScalar(.68 * (1 - .72 * L)); k.grup.visible = L < .98; if (a.ozel <= 0) dongu(a, u.bin[2] > 0 ? 'suz' : 'dur'); bak(a, t, 2); k.guncelle(dt, 0, 0);
    }
    F.bakT = Math.max(0, (F.bakT || 0) - dt); dene('gök', function () { if (W.GOK) GOK.guncelle(dt, t); });
  }
  function ortadan(k, ad) { var b = (k.boy || 1.5) * .45, r = k.grup.rotation.z; k.grup.position.x += sin(r) * b * .8; k.grup.position.y -= cos(r) * b * .8; }     // gövdesinin ortasından dönsün
  function bak(a, t, i) { if (!a.k.bakis) return; if (F.bakT > 0 && F.bakV) a.k.bakis(F.bakV.x, F.bakV.y, F.bakV.z); else if (a.ozel <= 0 && sin(t * .55 + i * 2.1) > (i ? .35 : .8)) { var h = i === 0 ? (sin(t * .23) > 0 ? 'bilbo' : 'piril') : 'feza', b = F.k[h]; if (b) { b.k.kafaKonum(v4); a.k.bakis(v4.x, v4.y, v4.z + .8); } } else a.k.bakis(null); }

  /* ---------- fırlatma: 0-.8 biniş · .8-2.6 üç iki bir · 2.6-4 uçuş ---------- */
  var SAY = [[.98, 3], [1.52, 2], [2.06, 1]], UC = 2.62, SON = 3.98;
  function uSifir() { return { x: 0, y: 0, z: 0, olc: 1, dik: 0, alev: 0, titre: 0, hiz: 0, dus: 0, bin: [0, 0, 0] }; } F.u = uSifir();
  function basla() { if (!acik || faz !== 'bekle' || !F.grup) return; faz = 'say'; F.ucT = 0; F.sn = F.sn2 = 0; F.kaskT = F.fz = 0; F.tut = null; kok.classList.add('gitti'); hopla(el.oynat.firstChild, .14); cal('basari'); if (F.k.feza && F.k.feza.k.kask) F.k.feza.k.kask(true); soyle('giris3'); OLAY.emit('firlat', {}); }
  function gec() { if (faz === 'say' && F.ucT > .35) bitti(); }
  function ucAdim(dt) {
    var T = F.ucT += dt, u = F.u, e; u.bin[2] = kis(T / .60, 0, 1); u.bin[1] = kis((T - .12) / .60, 0, 1); u.bin[0] = kis((T - .42) / .42, 0, 1); if (T > .80 && F.kapakH) { F.kapakH = 0; cal('kapat'); } if (F.r.yolcu && F.sn2 < 3) ['piril', 'bilbo', 'feza'].forEach(function (a, i) { if (F.sn2 === i && u.bin[2 - i] >= .98) { F.sn2++; var o = {}; o[a] = 1; F.r.yolcu(o); if (F.r.tepki) F.r.tepki('hop'); cal('hop', { nota: i }); } });
    while (F.sn < 3 && T >= SAY[F.sn][0]) { var n = SAY[F.sn++][1]; rakam(n); soyle('say' + n, { oncelik: 9 }); cal('say'); OLAY.emit('geriSay', { n: n }); }
    u.alev = T < .8 ? .1 : T < UC ? .15 + .35 * (T - .8) / 1.8 + .12 * sin(T * 30) : 1; u.titre = T < .98 ? 0 : T < UC ? (T - .98) / 1.64 : Math.max(0, 1 - (T - UC) * 1.4); u.dik = yum(.7, 2.5, T) * .62;
    if (T >= UC && F.sn === 3) { F.sn = 4; dene('gök', function () { W.GOK && GOK.tema(W.KAYIT && KAYIT.son && KAYIT.son() || 'dunya', 1.2); }); soyle('kalkis', { oncelik: 9 }); cal('firlat'); if (W.KAMERA && KAMERA.it) KAMERA.it(4); agiz(); if (W.EFEKT) { EFEKT.halka(v3, { boy: 1.5, renk: '#ffe08a' }); EFEKT.patla(v3, { tur: 'yildiz', boy: 1.5 }); } else yildizSac(G * O.x, H * (O.y + .2), 9, 190); }
    e = T - UC; var cok = e < 0 ? -.16 * yum(1.9, UC, T) : 0;           // kalkıştan önce hafif çöker
    if (e > 0) { var f = kis(e / (SON - UC), 0, 1), kal = f * f * (3 - 2 * f), c = yer(v4, .5, .5, 0), x0 = (O.x - .5) * O.boy * G / H, y0 = (.5 - O.y) * O.boy; u.dik = .62 + .38 * kal; u.y = cok + 1.15 * sin(PI * Math.min(1, f * 1.15)) * (1 - f * .4) - y0 * kal; u.x = -x0 * kal + .9 * sin(PI * f) * (O.yatay ? 1 : .5); u.olc = kar(1, .185 * O.boy / RB, Math.pow(kal, .8)); u.hiz = sin(PI * f); u.dus = kal * 1.0; } else u.y = cok;
    if (T > 1 && W.EFEKT) { F.dum = (F.dum || 0) - dt; agiz(); if (F.dum <= 0 && e < .5) { F.dum = e < 0 ? .16 : .06; EFEKT.toz(v3, { renk: e < 0 ? '#cbbcf5' : '#ffd9b0', boy: e < 0 ? .45 : .7, n: 3 }); } if (e > 0) EFEKT.iz('giris', v3, { tur: 'alev', boy: .22 * u.olc + .03, sure: .5, piril: 1 }); }
    if (T >= SON) bitti();
  }
  function agiz() { dene('ağız', function () { if (F.r.agizKonum) F.r.agizKonum(v3); else F.kap.getWorldPosition(v3); }); return v3; }
  function rakam(n) { var d = yap(null, 'grk', el.say, rakamSvg(n)); d.style.width = (HARF[n][0] + 44) / 100 + 'em'; var A = oynat(d, [{ transform: 'translate(-50%,-50%) scale(2.6) rotate(-14deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.88)', opacity: 1, offset: .26, easing: 'ease-out' }, { transform: 'translate(-50%,-50%) scale(1.06)', opacity: 1, offset: .42 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .74, easing: 'ease-in' }, { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }], 560, { fill: 'both' }); if (A) A.onfinish = function () { d.remove(); }; else setTimeout(function () { d.remove(); }, 640); }
  function bitti() { // son kare bir an üstte kalıp erir: uçuş aynı uzaydan sürer
    if (faz !== 'say') return; faz = 'ucus'; el.say.innerHTML = ''; var ort = null; dene('örtü', function () { SAHNE.cizici.render(SAHNE.sahne, SAHNE.kamera); var t = SAHNE.cizici.domElement; ort = document.createElement('canvas'); ort.width = t.width >> 1; ort.height = t.height >> 1; ort.getContext('2d').drawImage(t, 0, 0, ort.width, ort.height); ort.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:19;pointer-events:none'; document.body.appendChild(ort); });
    var er = function () { var o = ort; ort = null; if (!o) return; var A = oynat(o, [{ opacity: 1 }, { opacity: 0 }], 420, { fill: 'both' }); if (A) A.onfinish = function () { o.remove(); }; setTimeout(function () { o.remove(); }, 700); };
    dene('uçuş', function () { kapat(); if (W.UCUS && UCUS.ac) Promise.resolve(UCUS.ac(W.KAYIT && KAYIT.son && KAYIT.son() || 'dunya', { giristen: true })).then(er, function (e) { hata('ucus', e); er(); }); else { if (W.YER && YER.sira) YER.ac(YER.sira[0]); else OLAY.emit('durum', 'ucus'); er(); } }); setTimeout(er, 2500);
  }

  function ac() {
    kur(); if (acik) return; if (UZAY.durumu !== 'giris') OLAY.emit('durum', 'giris'); if (acik) return; acik = true; faz = 'bekle'; F.t = 0; F.u = uSifir(); F.kapakA = F.kapakH = 1; if (F.r && F.r.kapak) F.r.kapak(1, true); if (F.r && F.r.yolcu) F.r.yolcu({ feza: 0, bilbo: 0, piril: 0 }); F.bt = 0; F.bd = 0; for (var a in F.k) { F.k[a].ad = ''; F.k[a].ozel = 0; F.k[a].bekle = 2.6 + 2.2 * Object.keys(F.k).indexOf(a); }
    if (F.k.feza && F.k.feza.k.kask) F.k.feza.k.kask(false); kok.classList.remove('gitti'); kok.classList.add('acik'); olc(); if (F.grup) { F.grup.visible = true; roketTaze(); }
    dene('gök', function () { if (W.GOK) { GOK.goster(true); GOK.kis(1); GOK.tema('gece', 0); GOK.kay = 1; } }); dene('müzik', function () { W.MUZIK && MUZIK.calis('giris'); }); OLAY.emit('girisAcildi', {}); if (MV.hazir) soyle(['giris1', 'giris2'][(F.ks = (F.ks || 0) + 1) > 1 ? 1 : 0]);
  }
  function kapat() { if (!acik) return; acik = false; F.tut = null; kok.classList.remove('acik'); if (F.grup) F.grup.visible = false; }
  W.GIRIS = { ac: ac, kapat: kapat, basla: basla, F: F, O: O, harf: harfOn, get acik() { return acik; }, get faz() { return faz; } };
  function roketTaze() { dene('roket', function () { if (!F.grup || faz !== 'bekle') return; var r = W.KAYIT && JSON.stringify(KAYIT.oku().roket || {}); if (F.rk !== r || (F.r.yedek && W.ROKET)) { roketKur(); F.rk = r; } }); }
  OLAY.on('durum', function (d) { d = d && d.d || d; if (d === 'giris') { if (acik) roketTaze(); else ac(); } else if (acik && faz === 'bekle' && d !== 'defter') kapat(); });
  OLAY.on('acildi', function () { if (acik) soyle('giris1'); });
  UZAY.sistem('giris', { sira: 65, kur: async function () { kur(); hareketKur(); await kadroKur(); if (acik) { acik = false; ac(); } }, guncelle: function (dt) { dene('kare', function () { adim(dt); }); }, boyut: function () { if (kok) olc(); } });
})();
