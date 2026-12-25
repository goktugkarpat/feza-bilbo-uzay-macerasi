/* Venüs: "Rüzgâr Balonu". Balon kendiliğinden yükselir. TEK HAREKET: parmağını bas, balon hemen o yana gider (arkasından görünür rüzgâr eser); dokunmak da olur. Altın halka = oraya git, mor bulut = kaç.
   Balonun her yeri sondayı yakalar. Dokunulmazsa balon yavaşlar ve el gösterip bekler. Parmak izi bulutları savurur (süs). Sahibi: venus. Boyalar: yer_venus_2.js
   Birimler: ekran ~15.5 u yüksek. Her şeyin `y`'si dünya yüksekliği; çizerken `kam` düşülür. */
(function () {
  'use strict';
  const { sin, cos, abs, min, max, PI, hypot, floor } = Math, kis = MV.kis, kar = MV.kar, yum = MV.yum;
  const SPR = 9.6, IRMAK = 40, FOV = 26, BY = 15.5, YUK = 1.64, SEP = 1.38, KY = 3.78;                    // bölüm aralığı, ırmak boyu, görüş, karakter ölçeği
  const DIZI = [
    ['sonda', 'cark', 'gecit', 'dizi', 'firtina', 'perde', 'gecit', 'firtina2'],
    ['sonda', 'firtina', 'gecit', 'kabarcik', 'yel', 'perdeF', 'firtina2', 'gecit'],
    ['sonda', 'gecit', 'yelF', 'kabarcik', 'gecit', 'perdeF', 'yelF', 'firtina2', 'gecit']
  ], HEDEF = [[1, 24, 28], [1, 14, 20], [1, 15, 21]];
  const RENK2 = [[1, 1, 1], [1, .92, .62], [.8, 1, .8], [.78, .95, 1], [.95, .82, 1], [1, .85, .9], [1, 1, .75]], SARI = [1, .83, .25], KREM = [1, .95, .8], TURUNCU = [1, .55, .2], BEYAZ = [1, 1, 1], RENK = [[1, .45, .45], [1, .68, .32], [1, .90, .38], [.52, .90, .50], [.40, .85, .95], [.52, .62, 1], [.86, .56, 1]], ALT1 = [1, .95, .84], ALT2 = [1.12, 1.0, .84], ALT3 = [1.12, .84, .80], MAVI = [.75, .93, 1], MOR = [.72, .6, 1], t3 = [1, 1, 1];
  const GOR = {}; // bu oturumda gösterilen dersler
  const gen = () => { const k = SAHNE.kamera, d = k.position.z, h = 2 * d * Math.tan(k.fov * PI / 360); return [h * k.aspect, h]; };

  YER.tanim('venus', {
    renk: { perde: '#d9481c', gok: '#c8541e' }, muzik: 'venus', karakter: ['feza', 'piril'], sure: 72, hedefler: k => { const L = HEDEF[k], b = UZAY.bayrak.zor, z = MV.kis(b != null ? b : KAYIT.yer('venus').zor, -2, 6), c = 1 + z * (z < 0 ? (k ? .06 : 0) : .015); return L.map((h, i) => i ? Math.round(h * c) : h); },
    async kur(y) {
      if (!window.VENUS2) await MV.betik('src/yer_venus_2.js'); const V = window.VENUS2, d = await V.defterKur(); await MV.nefes();
      const s = y.s = { N: [], P: [], T: [], M: [], as: [], iz: [], don: new THREE.Vector3() }; for (let i = 0; i < 240; i++) s.T.push({ o: 0 }); for (let i = 0; i < 48; i++) s.P.push({ o: 0 });
      s.gok = V.gok(); y.grup.add(s.gok.ag); s.uzak = V.resim(s.t1 = V.uzakYer()); s.uzak.renderOrder = -15; await MV.nefes(); s.yakin = V.resim(s.t2 = V.yakinYer()); s.yakin.renderOrder = -12; await MV.nefes(); s.kaya = V.resim(s.t3 = V.kayalik()); s.kaya.renderOrder = -8; y.grup.add(s.uzak, s.yakin, s.kaya); await MV.nefes();
      s.arka = new V.Toplu(d, 160); s.arka.ag.renderOrder = -10; s.on = new V.Toplu(d, 760); y.grup.add(s.arka.ag, s.on.ag); s.kur = V.kurdele(40); y.grup.add(s.kur.ag);
      s.bal = new THREE.Group(); s.balon = V.balon(); s.sepet = V.sepet(); s.kubbe = new THREE.Group(); s.kubbe.add(s.balon.kok); s.balon.kubbe.position.y = 0; s.kubbe.position.y = KY; s.sepet.scale.setScalar(SEP); s.bal.add(s.kubbe, s.sepet); y.grup.add(s.bal); await MV.nefes();
      const f = y.k.feza, p = y.k.piril; if (f) { s.sepet.add(f.grup); f.grup.scale.setScalar(YUK); f.grup.position.set(-.52, -.36, .02); f.grup.rotation.y = .05; } if (p) { s.sepet.add(p.grup); p.grup.scale.setScalar(YUK * .92); p.grup.position.set(.60, -.36, -.04); p.grup.rotation.y = -.22; }
    },
    basla(y) {
      const s = y.s, k = y.kademe, r = () => y.rnd(); KAMERA.kur({ fov: FOV, konum: [0, 0, BY / 2 / Math.tan(FOV * PI / 360)], bak: [0, 0, 0], enAz: { en: 13.4, boy: BY } }); [s.W, s.H] = gen();
      s.HW = min(6.9, s.W / 2 - 2); s.dip = -s.H / 2 + 3.55; s.t = 0; s.kam = 0; s.x = 0; s.y = s.dip; s.vx = 0; s.vy = 0; s.yr = 1.6 + .12 * k; s.par = 0; s.halkaS = 0; s.hSer = 0; s.yat = 0; s.yatV = 0; s.sq = 0; s.sqV = 0; s.don.set(0, 0, 0); s.sal = 0; s.sars = 0; s.salla = 0; s.fuuT = 0; s.nT = 0; s.nN = 0; s.alevT = 1; s.alev = 0; s.poz = ''; s.pozT = 0; s.bilgi = 0; s.kapan = 0; s.son = 0; s.sonT = 0; s.kont = 0; s.ovT = 0; s.sonOlay = 0;
      s.canY = 1; s.seri = 0; s.bosT = 0; s.inenN = 0; s.uclar = null; s.ders = null; s.dersT = 0; s.borc = 0; s.uZ = s.uN = s.uT = s.kar = s.nis = s.odT = 0; s.hedS = s.hedG = null; s.dersB = -9; s.dv = 1; s.hata = {}; s.yine = {}; s.yineN = 0; s.gosterildi = {}; s.buyu = 0; s.fT = 0; s.N.length = 0; s.M.length = 0; s.as.length = 0; s.iz.length = 0; s.T.forEach(q => q.o = 0); s.P.forEach(q => q.o = 0); s.el = null; s.O = { t: 0, kal: 0 };
      const D = DIZI[k].slice(); if ((y.tekrar || k) && !['sepet', 'gecit', 'mor'].some(a => this.gerek(y, a))) for (let i = 1; i < D.length - 1; i++) { const j = 1 + floor(r() * (D.length - 2)), a = D[i]; D[i] = D[j]; D[j] = a; } // her oyunda başka sıra
      D.splice(min(5, D.length - 1), 0, 'can'); s.L = 8 + D.length * SPR; { const q = r() < .5 ? -1 : 1; [38, 50].forEach((h, i) => s.N.push({ tur: 'uyku', x: (i ? -q : q) * s.HW * .72, y: h, vx: 0, vy: 0, b: 6.4, r: 2.6, f: r() * 6, ev: 0, t: 0 })); } { const f = r() * 6; for (let i = 0; i < 9; i++) s.N.push({ tur: 'par', x: sin(f + i * .5) * s.HW * .55, y: s.L - 5 + i * .95, vx: 0, vy: 0, f: i, r: .35, t: 0 }); } s.HB = s.L + IRMAK; let h = 6.2, yan = r() < .5 ? -1 : 1; for (const a of D) { this.bolum(y, a, h, yan); h += SPR + (a === 'can' ? 3 : 0); yan = -yan; }
      { let q = 0, on = -9; s.N.filter(n => n.tur === 'sonda').sort((a, b) => a.y - b.y).forEach((n, i) => { if (!i) { q = n.x < 0 ? 1 : -1; on = n.y; return; } if (n.y - on < [4.4, 4.8, 5.2][k]) { if (!n.deger) { n.sil = 1; return; } n.y = on + 4.4; } on = n.y; n.x = q * s.HW * (.54 + .2 * r()); q = -q; }); s.N = s.N.filter(n => !n.sil); } // sondalar kendiliğinden geçilen orta yolda değil, bir sağda bir solda bekler: nişan alıp gitmek gerekir
      this.irmak(y); for (let i = 0; i < 46; i++) s.M.push({ x: (r() - .5) * s.W, y: (r() - .5) * s.H, vx: 0, vy: 0, b: .07 + r() * .12, h: .4 + r() * .8, a: r() * 6 });
      s.dag = []; for (let i = 0; i < 12; i++) s.dag.push({ x: (i % 2 ? 1 : -1) * (.14 + r() * .42), y: 5 + i * 3.6 + r() * 2, b: 7 + r() * 6, p: .34 + .2 * r(), f: r() < .5 ? -1 : 1 });
      if (y.buyukBasla) { s.y = s.L - 8; s.kam = s.y - s.dip; s.N = s.N.filter(n => n.y > s.y + 3); for (let i = 0; i < 6; i++) { this.tak(y, 0); } y.sayac = 6; }
      ['feza', 'piril'].forEach(a => { const c = y.k[a]; if (c) { c.anim('balon', { don: 0, egim: 0 }); c.duygu('mutlu'); } }); this.yerles(y, 0); this.ciz(y);
    },
    /* ---------- bölümler ---------- */
    bolum(y, a, h, yan) {
      const s = y.s, r = () => y.rnd(), HW = s.HW, N = s.N, k = y.kademe, sonda = (x, yy, o) => N.push(Object.assign({ tur: 'sonda', x, y: yy, vx: 0, vy: 0, f: r() * 6, r: .75, acik: 1, t: 0 }, o)), par = (x, yy) => N.push({ tur: 'par', x, y: yy, vx: 0, vy: 0, f: r() * 6, r: .35, t: 0 });
      const bulut = (x, yy, b, o) => N.push(Object.assign({ tur: 'bulut', ad: r() < .5 ? 'bulutA' : 'bulutB', x, y: yy, vx: (r() - .5) * .3, vy: 0, b, r: b * .42, f: r() * 6, it: 0, yuz: r() < .34 ? 1 : 0, yon: r() < .5 ? -1 : 1, sq: 0 }, o));
      const dizi = (n, x0, y0, gen, f) => { for (let i = 0; i < n; i++) par(kis(x0 + sin(f + i * .55) * gen, -HW, HW), y0 + i * .95); };
      const perde = (yy, siklik) => { const g = min(s.W / 2 + 2, HW + 6), n = Math.ceil(2 * g / 2.7); for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) if (q === 0 || r() < siklik) bulut(-g + (i + .5 + q * .5) * 2 * g / n, yy + q * 1.5 + (r() - .5) * .6, 3.7 + r() * .9); };
      if (a === 'sonda') { dizi(5, yan * 1, h - 2, yan * 1.4, 0); sonda(yan * 3.2, h + 3.6); sonda(-yan * 4.4, h + 9); bulut(-yan * 4.6, h + 2, 3.6); bulut(yan * 6, h + 7, 3.4); }
      if (a === 'perde' || a === 'perdeF') { perde(h + 1.6, .8); sonda(yan * HW * .62, h + 2.4, { gizli: 1 }); sonda(-yan * HW * .75, h + 5.4, { gizli: 0 }); for (let i = 0; i < 4; i++) par(-yan * (1 + i * .9), h + 2.4); if (a === 'perdeF') this.firtina(y, -yan * 1.5, h + 4.6); }
      if (a === 'cark') { N.push({ tur: 'cark', x: yan * HW * .55, y: h + 3, vx: 0, vy: 0, r: 1.5, f: r() * 6, hiz: .6, a: 0, it: 0, verdi: 0 }); if (r() < .7 || !k) N.push({ tur: 'cark', x: -yan * HW * .8, y: h + 6.8, vx: 0, vy: 0, r: 1.5, f: r() * 6, hiz: .6, a: 0, it: 0, verdi: 0, bos: 1 }); bulut(-yan * 5, h + 1, 3.4); dizi(5, -yan * 1, h - 1, yan * 1.8, 1); }
      if (a === 'can') { const T = []; for (let i = 0; i < 7; i++) T.push({ x: (i - 3) * HW * .31, L: 5.6 - i * .42, a: 0, v: 0, cal: 0, par: 0, s: 0 }); N.push({ tur: 'can', x: 0, y: h + 11, ust: h + 14, vx: 0, vy: 0, r: 0, gec: 1, T, n: 0, bit: 0, sure: 0 }); return; }
      if (a === 'gecit') { const gx = -yan * HW * (.30 + .28 * r()), ar = [3.7, 3.4, 3.1][k]; N.push({ tur: 'gec', x: gx, x0: gx, y: h + 5.4, ar, sal: k > 1 ? .9 : k ? .35 : 0, vx: 0, vy: 0, r: 0, f: r() * 6 }); dizi(4, gx, h + 3.4, 0, 0); sonda(-Math.sign(gx) * HW * .5, h + 2.2); sonda(gx, h + 9.4, { deger: 2 }); if (k) sonda(Math.sign(gx) * HW * .55, h + .4); return; }
      if (a === 'dizi') { dizi(9, 0, h - 1, yan * HW * .66, 0); sonda(yan * HW * .4, h + 8.3); bulut(yan * 5.6, h + 1.4, 3.8); bulut(-yan * 5.4, h + 5.6, 4); }
      if (a === 'firtina') { this.firtina(y, yan * .8, h + 3); sonda(yan * 2.6, h + 5.8); bulut(-yan * 5.4, h + 1, 3.6); dizi(4, -yan * 3.4, h + 1.5, .6, 0); }
      if (a === 'firtina2') { this.firtina(y, yan * HW * .52, h + 1.6); this.firtina(y, -yan * HW * .42, h + 5.6); sonda(yan * HW * .72, h + 3.6); sonda(-yan * HW * .74, h + 8); dizi(5, -yan * 2, h, yan * 1.6, 0); }
      if (a === 'kabarcik') { for (let i = 0; i < 6; i++) N.push({ tur: 'kab', x: (r() * 2 - 1) * HW * .85, y: h + 1, vx: 0, vy: 0, r: .75 + r() * .4, f: r() * 6, bek: i * .85, dogdu: 0 }); sonda(-yan * HW * .6, h + 5.4); if (k) sonda(yan * HW * .7, h + 8.4); dizi(4, yan * 3, h + 3, .8, 0); }
      if (a === 'yel' || a === 'yelF') { if (a === 'yelF') this.firtina(y, yan * 2, h + 4.4); N.push({ tur: 'yel', x: 0, y: h, ust: h + 7.4, yon: yan, r: 0, vx: 0, vy: 0, gec: 1 }); sonda(-yan * HW * .72, h + 5); sonda(-yan * HW * .2, h + 8.4); dizi(6, -yan * HW * .45, h + .6, .7, 0); bulut(yan * 6.4, h + 8, 3.6); }
    },
    firtina(y, x, h) { y.s.N.push({ tur: 'fir', x, y: h, x0: x, vx: 0, vy: 0, b: 4.3, r: 1.75, f: y.rnd() * 6, it: 0, sis: 0, bek: .4, mut: 0, sq: 0 }); },
    irmak(y) {
      const s = y.s, r = () => y.rnd(), n = 7, g = min(4, s.HW * .6) * (1 - .35 * y.yardim); let yan = r() < .5 ? -1 : 1, x = 0;
      for (let i = 0; i < n; i++) { const yy = s.L + 5 + i * 4.9, xo = x; x = i ? kis(yan * g * (.55 + .45 * r()), -s.HW, s.HW) : 0; if (i) for (let q = 1; q < 3; q++) s.N.push({ tur: 'par', x: kar(xo, x, q / 3), y: yy - 4.9 + q * 1.63, vx: 0, vy: 0, f: 0, r: .35, t: 0 }); s.N.push({ tur: 'halka', x, y: yy, i, r: 0, vx: 0, vy: 0, gecti: 0, f: r() * 6 }); if (i === 3 || i === 6) s.N.push({ tur: 'sonda', x: x + (x > 0 ? -1 : 1) * 3.7, y: yy + 2.2, vx: 0, vy: 0, f: 0, r: .75, acik: 1, t: 0, sabit: 1 }); if (r() < .6 + .2 * y.kademe) yan = -yan; }
    },
    /* ---------- rüzgâr ---------- */
    parmak(y, o) {
      const s = y.s, k = s.W / MV.en, px = (o.x - MV.en / 2) * k, py = (MV.boy / 2 - o.y) * k;
      if (!isFinite(px + py)) return; if (o.tur === 'bas') { s.px = px; s.py = py; s.birik = 0; s.iz.length = 0; s.iz.push([px, py, 1]); s.basili = 1; s.yol = 0; s.hx = px; s.tutT = 0; s.bosT = 0; s.sqV += 2; }
      else if (o.tur === 'surukle' && s.basili) { this.uf(y, s.px, s.py, px, py, hypot(o.vx, o.vy) * k); s.px = px; s.py = py; s.hx = px; }
      else if (o.tur === 'birak') s.basili = 0;
      else if (o.tur === 'dokun') { s.hx = px; s.tutT = 1.1; this.pufla(y, px, py); }   // dokunuş: balon yine oraya gider
    },
    uf(y, x0, y0, x1, y1, hiz) { // parmağın bir parça yolu → rüzgâr
      const s = y.s, dx = x1 - x0, dy = y1 - y0, L = hypot(dx, dy); if (L < .001) return; const ux = dx / L, uy = dy / L, v = kis(hiz || 8, 6, 15);
      s.yol = (s.yol || 0) + L; s.bosT = 0; s.salla += L * .1;
      const S = s.iz, e = S[S.length - 1]; if (!e || hypot(e[0] - x1, e[1] - y1) > .16) { const m = e ? min(6, Math.ceil(hypot(e[0] - x1, e[1] - y1) / .32)) : 1; for (let i = 1; i <= m; i++) S.push(e ? [kar(e[0], x1, i / m), kar(e[1], y1, i / m), 1] : [x1, y1, 1]); while (S.length > 40) S.shift(); }
      s.birik = (s.birik || 0) + L; while (s.birik > .62) { s.birik -= .62; const p = s.P.find(q => q.o <= 0) || s.P[0]; p.o = 1; p.t = 0; p.sus = 0; p.om = .62; p.x = x1; p.y = y1 + s.kam; p.vx = ux * v; p.vy = uy * v; p.r = 2.5; p.no = s.pno = (s.pno || 0) + 1; p.g = p.no % 3 === 0 ? 1 : 0; p.by = 2.2 + (p.no * .37 % 1) * 1.3 + v * .05; p.yan = p.no % 2 ? 1 : -1; p.ky = (p.no * .61 % 1 - .5) * 1.7; }
      if (s.fuuT <= 0 && s.yol > .5) { y.cal('fuu', { guc: kis(.35 + v / 18, .4, 1), hiz: kis(.75 + v / 22, .8, 1.45) }); s.fuuT = .19; }
    },
    pufla(y, x, yy) { // dokununca dışa doğru pof
      const s = y.s; s.bosT = 0; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3, p = s.P.find(q => q.o <= 0) || s.P[0]; p.o = 1; p.t = 0; p.sus = 0; p.om = .45; p.x = x + cos(a) * .7; p.y = yy + s.kam + sin(a) * .7; p.vx = cos(a) * 8; p.vy = sin(a) * 8; p.r = 1.9; p.g = i % 2; p.by = 1.7; p.yan = 1; p.ky = 0; p.no = i; }
      this.toz(s, 'halka', x, yy + s.kam, 0, 0, .45, .8, 4.4, BEYAZ, 0); this.toz(s, 'halka', x, yy + s.kam, 0, 0, .6, .4, 3, MAVI, 0); this.sac(s, 'pof', 8, x, yy + s.kam, 4.5, .55, 1.1, BEYAZ, 0); y.cal('fuu', { guc: .7, hiz: 1.3 });
    },
    /* ---------- parçacık ---------- */
    toz(s, ad, x, yy, vx, vy, om, b0, b1, c, i, g, vr) { const q = s.T[s.ti = ((s.ti || 0) + 1) % s.T.length]; q.o = 1; q.ad = ad; q.x = x; q.y = yy; q.vx = vx; q.vy = vy; q.t = 0; q.om = om; q.b0 = b0; q.b1 = b1; q.c = c || BEYAZ; q.i = i || 0; q.g = g || 0; q.a = vr ? Math.random() * 6 : 0; q.vr = vr || 0; return q; },
    sac(s, ad, n, x, yy, v, om, b, c, i, g) { for (let j = 0; j < n; j++) { const a = j / n * 6.283 + (j % 3) * .4, q = v * (.55 + .45 * ((j * .618) % 1)); this.toz(s, ad, x, yy, cos(a + v * .1) * q * (1 + .35 * sin(j * 5.1)), sin(a + v * .1) * q * (1 + .35 * sin(j * 5.1)), om * (.7 + .3 * ((j * .37) % 1)), b * (.7 + .5 * ((j * .77) % 1)), b * .2, c, i, g || 0, 3); } },
    nota(y) { const s = y.s; s.nN = s.nT > 0 ? min(s.nN + 1, 14) : 0; s.nT = 1.1; if (window.SES && SES.nota) SES.nota(s.nN); else y.cal('tik', { hiz: 1 + s.nN * .06 }); },
    /* ---------- olaylar ---------- */
    tak(y, uc) { const s = y.s, i = s.as.length; s.as.push({ x: [-.95, .95, -.35, .35, -.68, .68, 0, -1.1, 1.1, -.5, .5, .15, -.85, .85, -.2, .6][i % 16], L: .55 + (i % 3) * .42 + floor(i / 6) * .5, a: 0, v: (y.rnd() - .5) * 3, uc: uc === undefined ? 1 : uc, dx: 0, dy: 0, f: y.rnd() * 6, par: 0 }); return s.as[i]; },
    yakala(y, n) {
      const s = y.s; n.sil = 1; s.hata.kubbe = 0; const a = this.tak(y, 1); a.dx = n.x; a.dy = n.y - s.kam; s.sqV += 3.2; s.don.set(n.x, n.y - s.kam, 1); s.seri++; y.say(n.deger || 1, s.don.clone());   // ilk kademe: arka arkaya yakalayan daha çok kazanır
      y.basari(); if (n.deger) { this.fisek(s, n.x, n.y, 2); y.cal('yildiz'); } if (s.seri > 2) { s.balon.u.uIsi.value = 1; if (window.SES && SES.nota) SES.nota(min(12, s.seri + 2)); this.sac(s, 'yildiz', min(8, s.seri), n.x, n.y, 7, .8, .6, RENK[s.seri % 7], 0); } s.sonOlay = s.t; this.sac(s, 'isilti', 9, n.x, n.y, 5, .6, .55, SARI, .6); this.toz(s, 'halka', n.x, n.y, 0, 0, .4, .5, 3.2, SARI, .5); this.toz(s, 'parlama', n.x, n.y, 0, 0, .35, 4.6, 2, SARI, .8);
      this.toz(s, 'parasut', n.x, n.y + .9, (n.x > s.x ? 1 : -1) * 1.6, 1.5, 1.2, 1.5, 1.1, BEYAZ, 0, 0, 1.2); const f = y.k.feza, p = y.k.piril, sag = n.x > s.x; this.hareket(y, sag ? 'piril' : 'feza', 'balon_uzan', .8, { ayak: sag ? 'L' : 'R' }); if (f) f.duygu('mutlu'); if (p) p.duygu('mutlu'); y.cal('ding', { hiz: 1 + min(.5, s.as.length * .035) });
      if (s.as.length === 6 && s.ovT <= 0) { y.soyle('ovgu2'); s.ovT = 99; }
    },
    hareket(y, kim, ad, sn, v) { const s = y.s, k = y.k[kim]; if (!k) return; k.anim(ad, Object.assign({ sonra: 'balon' }, v)); s[kim + 'T'] = sn; },
    carp(y, n) {
      const s = y.s; n.simsek = .32; n.sx = s.x; n.sy = s.y + 5.6; s.balon.u.uFlas.value = .8; s.sars = 1; s.vy += 3.4; s.vx += (s.x >= n.x ? 1 : -1) * 3; s.yatV += (s.x >= n.x ? -1 : 1) * 2.4; s.sqV -= 9; s.koru = 2.2; KAMERA.it(4); y.cal('simsek', { guc: .7 }); y.cal('boing'); y.tokezle(); s.sonOlay = s.t;
      ['feza', 'piril'].forEach(a => { this.hareket(y, a, 'carp', 1.2, {}); y.k[a] && y.k[a].duygu('saskin'); }); s.uzgun = 1.4; this.yanlis(y, 'mor'); this.neden(s, (s.x + n.x) / 2, (s.y + 4.6 + n.y) / 2); this.sac(s, 'pof', 7, s.x, s.y + 4, 4, .7, 1, BEYAZ, 0);
      this.sac2(y, 2);
    },
    /* bedel: birkaç sonda ipinden kopar; hızlı davranan sepetle geri alır */
    sac2(y, n, X, Y) { const s = y.s; s.seri = 0; for (let i = 0; i < n; i++) { const a = s.as.length && y.sayac > 0 && s.as.pop(); if (!a) return; y.say(-1); const d = i ? -1 : 1; s.N.push({ tur: 'sonda', x: X === undefined ? s.x + a.x : X, y: Y === undefined ? s.y - .6 : Y, vx: d * (s.x > 0 ? -1 : 1) * (4.6 + y.rnd() * 1.6), vy: 11, f: i * 2, r: .75, acik: 0, t: 0, dus: 1.3 }); y.cal('hop'); } },
    /* dar geçit: iki kızgın kaya arasından geçilir. Kayaya sürten balon seker, içeri kayar (hiç takılmaz) ama sonda düşürür */
    gec(y, n, dt) {
      const s = y.s; n.x = n.x0 + sin(s.t * .9 + n.f) * n.sal; if (s.son) return; for (const [oy, R] of [[5.6, 1.85], [1, 1.6]]) { if (abs(s.y + oy - n.y) > 2.2) continue; const d = s.x - n.x, ta = abs(d) - (n.ar - R); if (ta <= 0) continue; const e = d < 0 ? 1 : -1; s.vx += e * (7 + ta * 16) * dt; if (s.vx * e < 0) s.vx *= .8;
        if (ta > .22 && !(n.vur > s.t)) { n.vur = s.t + 2.4; s.sars = 1; this.yanlis(y, 'gecit'); this.neden(s, s.x - e * R, s.y + oy); s.vx += e * 2.6; s.vy = -1.2; s.sqV -= 8; s.yatV += e * 3; KAMERA.it(3); y.cal('boing', { hiz: .8 }); y.tokezle(); s.sonOlay = s.t; ['feza', 'piril'].forEach(a => { this.hareket(y, a, 'carp', 1.1, {}); y.k[a] && y.k[a].duygu('saskin'); }); s.uzgun = 1.3; this.sac(s, 'duman', 7, s.x - e * 1.8, s.y + oy, 4, .8, 1, BEYAZ, 0); this.sac2(y, 1, s.x - e * R * .6, s.y + oy); } }
      if (!n.ok && s.y > n.y) { n.ok = 1; if (!(n.vur > 0)) { s.hata.gecit = 0; s.seri++; y.say(1, s.don.set(n.x, n.y - s.kam, 1).clone()); y.basari(); y.cal('yildiz', { guc: .6 }); this.fisek(s, n.x - n.ar, n.y, 1); this.fisek(s, n.x + n.ar, n.y, 4); this.sevinKisa(y); s.sonOlay = s.t; } }
    },
    odul(y, x, yy) { const s = y.s; if (s.bosT > 4 || s.t - (s.odT || 0) < 7) return; s.odT = s.t; y.basari(); y.cal('basari', { guc: .5 }); this.fisek(s, x, yy, s.par); this.sevinKisa(y); }, // küçük başarı: yolu açmak, yıldız dizisi toplamak
    dagil(y, n) { const s = y.s; n.sil = 1; this.odul(y, n.x, n.y); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + n.f; this.toz(s, 'pof', n.x + cos(a) * n.b * .25, n.y + sin(a) * n.b * .14, n.vx * .55 + cos(a) * 2.4, n.vy * .4 + sin(a) * 1.8, .75 + (i % 3) * .15, n.b * .40, n.b * .10, BEYAZ, 0, 0, 1.5); } y.cal('kar', { guc: .6, hiz: 1.1 + (n.f % 1) * .4 }); s.sonOlay = s.t; },
    /* ---------- adım ---------- */
    guncelle(y, dt) {
      const s = y.s; [s.W, s.H] = gen(); s.HW = min(6.9, s.W / 2 - 2); s.dip = -s.H / 2 + 3.55; s.t += dt; s.fuuT -= dt; s.nT -= dt; s.koru = (s.koru || 0) - dt; s.kopT = (s.kopT || 0) - dt; s.sars = max(0, s.sars - dt * 2.5); s.balon.u.uFlas.value = max(0, s.balon.u.uFlas.value - dt * 4);
      const N = s.N, HB = s.HB; if (s.el) this.gosterAdim(y, dt);
      /* büyük an: rüzgâr ırmağı → bulutların üstü */
      if (!s.son && s.y > s.L) { s.son = 1; y.buyukAn(); y.cal('firlat'); s.hizli = 0; y.soyle('venus_4'); }
      if (s.son === 1 && s.y > HB) { s.son = 2; s.sonT = 0; y.cal('kutla'); this.sac(s, 'pof', 14, s.x, s.y + 3, 9, 1.1, 2.2, BEYAZ, 0); this.sevin(y); }
      s.hizli = MV.yak(s.hizli || 0, s.son === 1 ? 1 : 0, s.son === 1 ? 1.6 : 2.4, dt); if (s.son === 2) this.kapanis(y, dt);
      this.dersAdim(y, dt);
      if (!s.son && !s.ders && y.evre === 'oyun' && s.t - s.sonOlay > 4 && s.inenN < 1 && s.bosT < 2 && s.y < s.L - 4) { s.inenN++; s.sonOlay = s.t; this.inen(y, (s.x > 0 ? -1 : 1) * s.HW * .75, 1.7); }
      /* sıradaki altın halka: sonda ve geçit. Parmak yakınını gösterirse balon tam oraya süzülür */
      { let a = null; for (const n of N) if (n.tur === 'sonda' && n.gor && !n.sil && !n.dus && n.y > s.y - .6 && n.y < s.y + 11 && (!a || n.y < a.y)) a = n; s.hedS = a; s.hedG = null; for (const n of N) if (n.tur === 'gec' && n.gor && n.y > s.y - 1.4 && n.y < s.y + 9) s.hedG = n; }
      s.tutT = (s.tutT || 0) - dt; const tut = (s.basili || s.tutT > 0 || s.el) && s.son < 2; if (tut) { if (s.basili) s.bosT = 0; let h = kis(s.hx || 0, -s.HW, s.HW); const a = s.ders ? { x: s.ders.hx === undefined ? s.ders.n.x : s.ders.hx } : s.hedG || s.hedS; if (a && abs(a.x - h) < 2.3) h = kar(h, a.x, s.hedG ? .8 : .6); const v = kis((h - s.x) * 4.2, -9, 9); s.vx += (v - s.vx) * (1 - Math.exp(-13 * dt)); s.esT = (s.esT || 0) - dt; if (abs(s.vx) > 1.2 && s.esT <= 0) { s.esT = .07; this.esinti(s, Math.sign(s.vx)); } if (abs(v) > 5 && s.fuuT <= 0) { s.fuuT = .45; y.cal('fuu', { guc: .5, hiz: 1.1 }); } }
      /* balon */
      let yavas = 1, yel = 0; for (const n of N) { if (n.tur === 'bulut' && !n.sil && abs(n.x - s.x) < n.r + 1.1 && n.y > s.y + 2.6 && n.y < s.y + 7.4) yavas = .6; if (n.tur === 'yel' && s.y + 3 > n.y && s.y + 1 < n.ust) yel = n.yon; }
      const ta = s.son === 2 ? 1.9 * max(0, 1 - s.sonT / 3.2) : kar(s.yr * yavas * (s.canY || 1), 5, s.hizli) * s.dv * (s.bosT > 7 && s.son < 1 && s.hedS ? .12 : 1) * (!s.ders && s.borc > 0 ? 1.16 : 1); s.borc = max(0, (s.borc || 0) + (s.ders ? .93 : s.t > 5 ? -.16 : 0) * dt); if (s.ders) { s.vy *= Math.exp(-5 * dt); yel *= .4; } s.vx += yel * [2, 5, 9][y.kademe] * dt; if (!tut) s.vx *= Math.exp(-3 * dt); s.vy *= Math.exp(-1.7 * dt); s.vx = kis(s.vx, -9, 9); s.vy = kis(s.vy, -ta * .72, 4.2);
      s.bosT = (s.bosT || 0) + dt; if (s.bosT > 5 && s.son < 1 || s.ders) y.t -= dt; if (s.bosT > 4 && s.son < 2) s.vx -= kis(s.x * .75, -2.6, 2.6) * dt; // uzun süre dokunulmazsa hafif esinti ortaya getirir; süre beklerken durur
      const tas = abs(s.x) - s.HW; if (tas > 0) s.vx -= Math.sign(s.x) * (tas * 26 + max(0, Math.sign(s.x) * s.vx) * 5) * dt; if (s.son === 2) s.vx -= s.x * 1.6 * dt; if (s.son === 1) { let L = null; for (const n of N) if (n.tur === 'halka' && !n.gecti && (!L || n.y < L.y)) L = n; if (L && s.bosT < 3) s.vx += kis(L.x - s.x, -2, 2) * (.55 + y.yardim) * dt; }
      s.x += (s.vx + sin(s.t * .9) * .14) * dt; s.gercek = MV.yak(s.gercek === undefined ? ta : s.gercek, ta, 2.6, dt); s.y += (s.gercek + s.vy) * dt; const hedK = s.y - s.dip - kis(s.vy * .25, -.6, 1); s.kam += (hedK - s.kam) * (1 - Math.exp(-3.2 * dt)); s.kam = max(0, s.kam);
      s.yatV += (-s.vx * .042 - s.yat) * 34 * dt; s.yatV *= Math.exp(-3.4 * dt); s.yat = kis(s.yat + s.yatV * dt, -.42, .42); s.sqV += -s.sq * 120 * dt; s.sqV *= Math.exp(-5.5 * dt); s.sq = kis(s.sq + s.sqV * dt, -.32, .32);
      if (y.evre !== 'goster' && !y.bitmis) y.ilerle(s.y / HB);
      /* rüzgâr topakları */
      for (const p of s.P) if (p.o > 0) { p.t += dt; if (p.t > p.om) { p.o = 0; continue; } const e = Math.exp(-1.6 * dt); p.vx *= e; p.vy *= e; p.x += p.vx * dt; p.y += p.vy * dt; }
      for (const q of s.iz) q[2] -= dt * (s.basili ? 2.1 : 3.6); while (s.iz.length && s.iz[0][2] <= 0) s.iz.shift();
      /* nesneler */
      const ust = s.kam + s.H / 2 + 3.2, alt = s.kam - s.H / 2 - 3; let buYel = false;
      for (let i = N.length - 1; i >= 0; i--) {
        const n = N[i]; if (n.sil || (n.y < alt && !n.gec && n.tur !== 'kab') || (n.ust && n.ust < alt)) { if (n.tur === 'sonda' && !n.sil) { s.kacti = (s.kacti || 0) + 1; s.seri = 0; if (++s.arka2 > 2) s.arka2 = 0; } N[i] = N[N.length - 1]; N.pop(); continue; }
        n.gor = n.y < ust; if (!n.gor) continue; if (n.tur === 'yel') { if (s.y + 4 > n.y) buYel = true; if (!n.ses && s.y + 3 > n.y) { n.ses = 1; y.cal('fuu', { guc: .8, hiz: .6 }); } continue; } if (n.tur === 'halka') { this.halka(y, n); continue; } if (n.tur === 'can') { this.can(y, n, dt); continue; } if (n.tur === 'gec') { this.gec(y, n, dt); continue; }
        let g = 0, ax = 0, ay = 0; const kt = n.tur === 'fir' ? .55 : n.tur === 'sonda' ? 0 : n.tur === 'cark' || n.tur === 'uyku' ? 0 : n.tur === 'par' ? .5 : 1.25;
        for (const p of s.P) if (p.o > 0 && !p.sus) { const dx = n.x - p.x, dy = n.y - p.y, m = p.r + n.r * .8, d2 = dx * dx + dy * dy; if (d2 < m * m) { const w = (1 - Math.sqrt(d2) / m) * (1 - p.t / p.om * .5); ax += p.vx * w; ay += p.vy * w; g += hypot(p.vx, p.vy) * w; } }
        g *= dt; if (kt && !(n.uc)) { n.vx += ax * kt * dt * 1.5; n.vy += ay * kt * dt * 1.5; const so = Math.exp(-(n.tur === 'sonda' ? 1.5 : 1.1) * dt); n.vx *= so; n.vy *= so; const h = hypot(n.vx, n.vy), M = n.tur === 'sonda' ? 7 : 9; if (h > M) { n.vx *= M / h; n.vy *= M / h; } n.x += n.vx * dt; n.y += n.vy * dt; }
        n.it = (n.it || 0) + g; this[n.tur](y, n, dt, g);
      }
      s.yel = MV.yak(s.yel || 0, buYel ? yel || s.yelY || 0 : 0, 3, dt); if (yel) s.yelY = yel;
      /* asılı sondalar: sarkaç */
      const ivme = (s.vx - (s.evx || 0)) / max(dt, .001); s.evx = s.vx; for (const a of s.as) { a.v += (-a.a * 15 / (a.L + .25) - ivme * .42) * dt; a.v *= Math.exp(-1.1 * dt); a.a = kis(a.a + a.v * dt, -1.25, 1.25); if (a.uc > 0) a.uc = max(0, a.uc - dt * 2.1); a.par = max(0, a.par - dt * 1.6); }
      for (const q of s.T) if (q.o) { q.t += dt; if (q.t > q.om) { q.o = 0; continue; } q.vy -= q.g * dt; const e = Math.exp(-1.8 * dt); q.vx *= e; q.vy *= e; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.vr * dt; }
      { const e = Math.exp(-2 * dt), dk = s.kam - (s.kamE === undefined ? s.kam : s.kamE); s.kamE = s.kam; for (const m of s.M) { let ax = 0, ay = 0; for (const p of s.P) if (p.o > 0) { const dx = m.x - p.x, dy = m.y + s.kam - p.y; if (dx * dx + dy * dy < 7) { ax += p.vx; ay += p.vy; } } m.vx = (m.vx + ax * dt * 5) * e; m.vy = (m.vy + ay * dt * 5) * e; const h = hypot(m.vx, m.vy); if (h > 9) { m.vx *= 9 / h; m.vy *= 9 / h; } m.x += (m.vx + (.5 + (s.yel || 0) * 7) * m.h) * dt; m.y += (m.vy + sin(s.t + m.a) * .2) * dt - dk * m.h; const X = s.W / 2 + .6, Y = s.H / 2 + .6; if (m.x > X) m.x -= 2 * X; if (m.x < -X) m.x += 2 * X; if (m.y < -Y) m.y += 2 * Y; if (m.y > Y) m.y -= 2 * Y; } }
      this.kisiler(y, dt); this.anlat(y); this.yerles(y, dt); this.ciz(y);
    },
    bulut(y, n, dt, g) {
      const s = y.s; n.sq = MV.yak(n.sq, kis(g * 9, 0, .35), 10, dt); if (g > .02) n.sasT = .7; n.sasT = (n.sasT || 0) - dt;
      if (abs(n.x - s.x) < n.r + 1.2 && n.y > s.y + 2.6 && n.y < s.y + 7.4) { n.it += dt * 1.8; n.sq = max(n.sq, .12); n.y += s.gercek * dt * .5; n.vx += (n.x >= s.x ? 1 : -1) * 1.4 * dt; if (s.kopT <= 0) { s.kopT = .5; this.toz(s, 'pof', s.x + (y.rnd() - .5) * 2.4, s.y + 6, (y.rnd() - .5) * 3, 1, .6, .9, .3, BEYAZ, 0, 0, 1); } }
      if (n.it > 2.5 - y.yardim) this.dagil(y, n);
    },
    fir(y, n, dt, g) { // şimşekli bulut: şişer (.8 sn), çakar. Üflenince başı döner, yeterince üflenince güler ve beyazlar
      const s = y.s, E = (6.5 + 1.6 * y.kademe) * (1 - .4 * y.yardim); n.sq = MV.yak(n.sq, kis(g * 9, 0, .3), 10, dt); n.simsek = max(0, (n.simsek || 0) - dt); if (n.mut) { n.mut += dt; n.vy += .5 * dt; return; }
      if (s.ders && s.ders.n === n) { n.it += g * 2; n.sis = 0; } if (g > .02) { n.sers = .9; n.sis = max(0, n.sis - dt * 2.5); } n.sers = max(0, (n.sers || 0) - dt); n.x += sin(s.t * .8 + n.f) * .35 * dt; if (!n.sers) { const c = n.y > s.y - 1 && s.son < 1 ? kis(s.x - n.x, -2, 2) * [0, .14, .26][y.kademe] * s.dv : 0; n.vx += (c - n.vx * .25) * dt; } { const dx = n.x - s.x, dy = n.y - s.y; if (abs(dx) < 3.9 && dy < 4.3 && dy > -3.2) { n.vx += (dx < 0 ? -1 : 1) * 15 * dt; n.vy -= 2 * dt; } }
      if (n.it > E) { n.mut = .001; s.hata.mor = 0; if (n.yuk) { s.N.push({ tur: 'sonda', x: n.x, y: n.y - .8, vx: (s.x > n.x ? 1 : -1) * 2.2, vy: 5, f: 0, r: .75, acik: 0, t: 0, dus: .6, kac: s.t + 4, deger: n.yuk.deger }); n.yuk = null; } this.sac(s, 'pof', 8, n.x, n.y, 4.5, .8, 1.3, MOR, 0); this.sac(s, 'yildiz', 3, n.x, n.y, 4, .8, .6, BEYAZ, 0); y.cal('gulme', { hiz: 1.25 }); y.basari(); s.sonOlay = s.t; for (let i = 0; i < 4; i++) s.N.push({ tur: 'par', x: n.x + (i - 1.5) * .7, y: n.y, vx: 0, vy: 0, f: i, r: .35, t: 0, uc: .001 + i * .0001, bekle: .25 + i * .12 }); return; }
      const dx = s.x - n.x, dy = s.y + 3.6 - n.y, yakin = hypot(dx, dy * .8); n.bek -= dt; if (yakin < 3.35 && n.bek <= 0 && !n.sers && !s.ders && s.son < 2) { if (!n.sis) y.cal('su', { guc: .4, hiz: .5 }); n.sis += dt / (1.1 + .35 * y.yardim); if (n.sis >= 1) { n.sis = 0; n.bek = 2.6; n.vx += (n.x >= s.x ? 1 : -1) * 4.5; n.vy += 1.5; if (s.koru <= 0) this.carp(y, n); } } else n.sis = max(0, n.sis - dt);
    },
    sonda(y, n, dt) {
      const s = y.s; n.t += dt; if (n.dus) { n.dus -= dt; n.vy -= 9 * dt; if (n.dus <= 0) { n.dus = 0; n.vy = 0; } } else if (!n.sabit) n.y -= (n.gizli ? .05 : n.hz || .34) * dt * s.dv; n.acik = MV.yak(n.acik, n.dus ? 0 : 1, 4, dt); n.x += sin(s.t * 1.3 + n.f) * .35 * dt; if (abs(n.x) > s.HW + .8) n.vx -= Math.sign(n.x) * 9 * dt;
      if (n.dus) return; const dx = s.x - n.x, dy = kis(n.y, s.y - .5, s.y + 7) - n.y, m = hypot(dx, dy) || 1, R = (n.y > s.y + 3.4 ? 2.5 : 1.9) + .4 * y.yardim; if (m < R) { this.yakala(y, n); return; }   // sepet de kubbe de yakalar
      if (m < R + [1.3, .9, .6][y.kademe] && s.bosT < 1.5) { n.x += dx / m * 4 * dt; n.y += dy / m * 4 * dt; }
    },
    par(y, n, dt) {
      const s = y.s; n.t += dt; if (n.uc) { n.bekle = (n.bekle || 0) - dt; if (n.bekle > 0) { n.y += 2.4 * dt; return; } n.uc += dt * 2.6; const a = min(1, n.uc), hx = s.x, hy = s.y + 1.4; n.x += (hx - n.x) * a * a * .35; n.y += (hy - n.y) * a * a * .35 + s.gercek * dt; if (hypot(hx - n.x, hy - n.y) < .7 || n.uc > 1.4) { n.sil = 1; s.par++; if (s.par % 5 === 0) this.odul(y, n.x, n.y); this.nota(y); this.toz(s, 'isilti', n.x, n.y, 0, 0, .3, 1.1, .2, SARI, .7); s.balon.u.uIsi.value = min(1, s.balon.u.uIsi.value + .25); } return; }
      const dx = s.x - n.x, dy = kis(n.y, s.y - .2, s.y + 6.5) - n.y; if (hypot(dx, dy) < 2.05) { n.uc = .001; s.sonOlay = s.t; }
    },
    cark(y, n, dt, g) {
      const s = y.s; if (hypot(n.x - s.x, kis(n.y, s.y, s.y + 6) - n.y) < 3.1 && s.bosT < 3) n.hiz += 34 * dt; n.hiz += g * 3; n.hiz = min(n.hiz, 30); n.hiz = MV.yak(n.hiz, .7, n.verdi ? .5 : 1.1, dt); n.a -= n.hiz * dt; if (n.hiz > 6 && (n.ct = (n.ct || 0) - dt) <= 0) { n.ct = .09; this.toz(s, 'isilti', n.x + cos(n.a) * 1.5, n.y + sin(n.a) * 1.5, cos(n.a + 1.6) * 3, sin(n.a + 1.6) * 3, .4, .5, .1, SARI, .6); y.cal('tik', { guc: .3, hiz: .8 + n.hiz / 25 }); }
      if (!n.verdi && n.hiz > 9.5) { n.verdi = 1; y.basari(); y.cal('patla', { guc: .5, hiz: 1.3 }); s.sonOlay = s.t; this.sac(s, 'isilti', 12, n.x, n.y, 7, .7, .7, SARI, .5); for (let i = 0; i < 5; i++) s.N.push({ tur: 'par', x: n.x + cos(i * 1.26) * .9, y: n.y + sin(i * 1.26) * .9, vx: 0, vy: 0, f: i, r: .35, t: 0, uc: .001, bekle: .3 + i * .12 }); if (!n.bos) s.N.push({ tur: 'sonda', x: n.x, y: n.y, vx: 0, vy: 7, f: 0, r: .75, acik: 0, t: 0, dus: .7 }); }
    },
    kab(y, n, dt) { // yanardağdan gelen sıcak kabarcık: balonu alttan hoplatır
      const s = y.s; if (!n.dogdu) { if (s.y + 4 < n.y) return; n.bek -= dt; if (n.bek > 0) { n.y = s.kam - s.H / 2 - 1.5; return; } n.dogdu = 1; n.y = s.kam - s.H / 2 - 1.2; y.cal('su', { guc: .35, hiz: 1.3 }); } n.y += (s.gercek + 2.6) * dt; n.x += sin(s.t * 2 + n.f) * .5 * dt; if (n.y > s.kam + s.H / 2 + 1.5) { n.sil = 1; return; }
      const dx = n.x - s.x, dy = n.y - kis(n.y, s.y - .4, s.y + 5.5); if (hypot(dx, dy) < n.r + 1.35 && s.son < 2) { n.sil = 1; s.vy += 2.6; s.vx -= Math.sign(dx || 1) * .9; s.sqV += 7; s.balon.u.uIsi.value = 1; s.sonOlay = s.t; y.cal('boing', { hiz: 1.2 }); this.sac(s, 'nokta', 9, n.x, n.y, 5, .5, .3, TURUNCU, .4, 6); this.toz(s, 'halka', n.x, n.y, 0, 0, .35, .8, 3, TURUNCU, .4); for (let i = 0; i < 2; i++) s.N.push({ tur: 'par', x: n.x + i * .5, y: n.y, vx: 0, vy: 0, f: i, r: .35, t: 0, uc: .001, bekle: .15 + i * .12 }); }
    },
    /* dev rüzgâr çanları: bulut kirişinden sarkan yedi renkli boru. Rüzgâr da balon da çaldırır; yedisi de çalınca yıldız yağar, iki sonda iner */
    can(y, n, dt) {
      const s = y.s; n.gor = n.y - 7 < s.kam + s.H / 2; if (!n.gor) return; if (s.y + 6 > n.y - 6.4 && s.y < n.y) { if (!n.bit) n.sure += dt; s.canY = n.bit || n.sure > 7 ? 1 : .42; if (!n.ses) { n.ses = 1; y.cal('su', { guc: .4, hiz: 1.5 }); s.sonOlay = s.t; } }
      n.T.forEach((b, i) => {
        const ox = b.x + sin(b.a) * b.L * .7, oy = n.y - cos(b.a) * b.L * .7; let f = 0; for (const p of s.P) if (p.o > 0) { const dx = ox - p.x, dy = kis(p.y, n.y - b.L - .5, n.y) - p.y, m = hypot(dx, dy); if (m < 1.5) f += (p.vx || .1) * (1 - m / 1.5); }
        const bx = b.x + sin(b.a) * b.L * .8 - s.x, by = n.y - b.L; if (abs(bx) < 1.95 && s.y + 7.3 > by && s.y + 1 < n.y) f += (bx < 0 ? -1 : 1) * (1.95 - abs(bx)) * 16;
        b.v += (f * 1.5 - b.a * 20) * dt; b.v *= Math.exp(-1.1 * dt); b.a = kis(b.a + b.v * dt, -.75, .75); b.s -= dt; b.par = max(0, b.par - dt * 1.3);
        if (abs(f) > 3 && b.s <= 0) { b.s = .42; b.par = 1; s.sonOlay = s.t; if (window.SES && SES.nota) SES.nota(i + 2); y.cal('ding', { guc: .5, hiz: .8 + i * .12 }); this.toz(s, 'halka', ox, n.y - b.L, 0, 0, .5, .6, 2.6, RENK[i], .3); this.sac(s, 'isilti', 5, ox, n.y - b.L, 4, .5, .5, RENK[i], .5); if (!b.cal) { b.cal = 1; n.n++; if (n.n === 3) y.basari(); s.balon.u.uIsi.value = .7; } }
      });
      if (n.n >= 7 && !n.bit) { n.bit = 1; y.basari(); y.cal('kutla'); n.T.forEach((b, i) => { b.v += (i % 2 ? 1 : -1) * 4; b.par = 1.6; }); for (let i = 0; i < 9; i++) s.N.push({ tur: 'par', x: (i - 4) * s.HW * .24, y: n.y - 1, vx: 0, vy: 0, f: i, r: .35, t: 0, uc: .001, bekle: .3 + i * .1 }); for (let i = 0; i < 2; i++) this.inen(y, (i ? 1 : -1) * s.HW * .75, i ? 1 : 1.8); for (let i = 0; i < 3; i++) this.fisek(s, (i - 1) * 5, n.y - 2, i); this.sevinKisa(y); }
      if (s.y > n.y - 1) s.canY = 1;
    },
    /* şaka: horlayan koca bulut. Üflenince ya da yaklaşınca nefes alır, şişer ve HAPŞU: yıldızlar saçılır, bulut geri geri uçar, balon hoplar. Puan vermez */
    uyku(y, n, dt, g) {
      const s = y.s; n.t += dt; const d = s.x >= n.x ? 1 : -1; if (n.ev === 0) { if ((n.it > .5 && n.t > .4) || (s.y + 5 > n.y)) { n.ev = 1; n.t = 0; s.sonOlay = s.t; y.cal('su', { guc: .5, hiz: .6 }); } else if (n.t > (n.hr || 1)) { n.hr = n.t + 2.6; y.cal('motor', { guc: .12, hiz: .5 }); } }
      else if (n.ev === 1) { if (n.t > 1) { n.ev = 2; n.t = 0; n.vx = -d * 9; n.vy = 2.5; s.sonOlay = s.t; KAMERA.it(3); y.cal('patla', { guc: .6, hiz: .8 }); y.cal('boing', { hiz: 1.1 }); y.cal('gulme'); s.sqV += 8; s.vx += d * 1.2; s.yatV -= d * 3; s.balon.u.uIsi.value = 1;
        for (let i = 0; i < 16; i++) { const a = (i / 15 - .5) * 1.5, v = 9 + (i * .618 % 1) * 8, X = n.x + d * 1.6; this.toz(s, i % 2 ? 'pof' : 'yildiz', X, n.y - .4, d * cos(a) * v, sin(a) * v, 1 + (i * .37 % 1) * .5, i % 2 ? 1.3 : .8, .25, i % 2 ? BEYAZ : RENK[i % 7], 0, i % 2 ? 0 : 5, 4); } this.toz(s, 'halka', n.x + d * 1.6, n.y - .4, d * 4, 0, .5, .8, 5, BEYAZ, 0); this.sevinKisa(y); } }
      else { n.vx *= Math.exp(-1.6 * dt); n.vy *= Math.exp(-1.2 * dt); n.x += n.vx * dt; n.y += (n.vy + s.gercek * .4) * dt; }
    },
    inen(y, x, hz) { const s = y.s; s.N.push({ tur: 'sonda', x: kis(x, -s.HW, s.HW), y: s.kam + s.H / 2 + 1.5, vx: 0, vy: 0, f: 0, r: .75, acik: 1, t: 0, hz: hz || 1.5 }); },
    fisek(s, x, yy, i) { const c = RENK[((i % 7) + 7) % 7]; this.toz(s, 'parlama', x, yy, 0, 0, .5, 3, 8, c, .9); this.sac(s, 'isilti', 14, x, yy, 13, 1.1, 1.1, c, .55, 3); this.sac(s, 'yildiz', 6, x, yy, 8, 1.3, .9, BEYAZ, 0, 3); },
    sevinKisa(y) { this.hareket(y, 'feza', 'balon_uzan', .8, { ayak: 'R' }); this.hareket(y, 'piril', 'balon_uzan', .8, { ayak: 'L' }); },
    halka(y, n) {
      const s = y.s; if (n.gecti) { n.gecti += ZAMAN.dt; return; } if (s.y + 3.8 < n.y) return; if (s.y - 1 > n.y && !n.kac) { n.kac = 1; s.hSer = 0; } if (abs(s.x - n.x) < (y.kademe ? 2.25 : 1.9)) { n.gecti = .001; s.sonOlay = s.t; s.halkaS++; s.hSer = min(3, (s.hSer || 0) + 1); if (!y.kademe && s.hSer > 1) y.say(s.hSer - 1, s.don.set(n.x, n.y - s.kam, 1).clone());   // art arda halka: her biri daha değerli
      y.say(1, s.don.set(n.x, n.y - s.kam, 1).clone()); if (s.halkaS % 2) y.basari(); if (window.SES && SES.nota) { SES.nota(4 + s.halkaS); SES.nota(6 + s.halkaS); } y.cal('yildiz', { guc: .5, hiz: .9 + s.halkaS * .05 }); this.sac(s, 'isilti', 14, n.x, n.y, 9, .7, .8, SARI, .6); this.toz(s, 'halka', n.x, n.y, 0, 5, .45, 3, 7, SARI, .4); s.sqV += 6; s.vy += .8; s.balon.u.uIsi.value = 1; if (s.halkaS === 4) this.hareket(y, 'feza', 'balon_uzan', .8, { ayak: 'R' }); } else if (s.y > n.y) n.gecti = -999;
    },
    sevin(y) { const f = y.k.feza, p = y.k.piril; if (f) { f.anim('el_salla'); f.duygu('mutlu'); } if (p) { p.anim('sevin1'); p.duygu('mutlu'); } y.s.fezaT = y.s.pirilT = 99; },
    kapanis(y, dt) { // bulutların üstü: kurtarılan sondalar tek tek parlar, sonra tören
      const s = y.s, o = s.sonT; s.sonT += dt; s.buyu = yum(.4, 1.9, s.sonT); if (!s.uclar) s.uclar = []; const n = s.uclar.length + s.as.length, ar = min(.26, 2.6 / max(1, n)); // sondalar sırayla havalanır, tepede havai fişek gibi paraşüt açar
      if (s.as.length && s.sonT > .7 + s.uclar.length * ar) { const a = s.as.pop(), i = s.uclar.length, yn = i % 2 ? 1 : -1, sr = floor(i / 2); s.uclar.push({ x0: s.x + a.x, y0: s.y - s.kam - .8, x1: yn * (2.9 + (sr % 4) * min(1.75, s.W * .085) + (sr > 3 ? .8 : 0)) * min(1, s.W / 17), y1: s.H / 2 - 2.6 - ((i * 1.7) % 3.4) - (sr % 4) * .5, t: 0, i, f: y.rnd() * 6 }); y.cal('firlat', { guc: .3, hiz: 1.5 }); }
      for (const u of s.uclar) { const e = u.t; u.t += dt; if (e < .75 && u.t >= .75) { this.fisek(s, u.x1, u.y1 + s.kam, u.i); if (window.SES && SES.nota) SES.nota(u.i); y.cal('patla', { guc: .35, hiz: 1.2 }); } }
      s.fT -= dt; const son = 1.6 + n * ar + 1.1; if (s.sonT > son - .6 && s.fT <= 0 && s.sonT < 24) { s.fT = y.bitmis ? .95 : .32; const i = s.fi = (s.fi || 0) + 1; this.fisek(s, (i % 2 ? 1 : -1) * (3.6 + (i * 1.37 % 1) * (s.W / 2 - 5)), s.kam + 1 + (i * .73 % 1) * (s.H / 2 - 3), i); if (!y.bitmis) y.cal('patla', { guc: .3, hiz: 1.3 }); }
      if (s.sonT > son + 1 && !y.bitmis) { const h = y.hedefler; y.bitti({ yildiz: y.sayac >= h[2] ? 3 : y.sayac >= h[1] ? 2 : 1, skor: y.sayac * 10 + s.par + s.halkaS * 3, bekle: .4 }); }
    },
    anlat(y) { const s = y.s; if (y.evre === 'oyun') { if (!s.bilgi && s.y > 15) { s.bilgi = 1; y.soyle(['venus_1', 'venus_3'][y.oynayis % 2 && y.tekrar ? 1 : 0]); } if (s.bilgi === 1 && s.y > 46) { s.bilgi = 2; y.soyle('venus_2'); } if (!s.kesif && s.y > 34) { s.kesif = 1; y.kesifBalonu([(s.x > 0 ? -1 : 1) * s.HW * .6, s.H / 2 - 1, 2]); } } if (y._balon) y._balon.hiz.set(sin(s.t) * .4, -.85, 0); if (y._balon) { const g = y._balon.grup.position; for (const p of s.P) if (p.o > 0 && hypot(g.x - p.x, g.y + s.kam - p.y) < p.r + .7) { g.x += p.vx * .012; g.y += p.vy * .012; } g.x = kis(g.x, -s.HW - .5, s.HW + .5); if (hypot(g.x - s.x, kis(g.y, s.y - s.kam, s.y - s.kam + 5) - g.y) < 2.3) y.kesifAl(); else if (g.y < -s.H / 2 - 2) g.y = s.H / 2 + 1; } },
    kisiler(y, dt) {
      const s = y.s, f = y.k.feza, p = y.k.piril, don = kis(s.vx * .22, -1, 1), eg = kis(s.vy * .3, -1, 1); s.v = s.v || { don: 0, egim: 0 }; s.v.don = don; s.v.egim = eg;
      s.fezaT = (s.fezaT || 0) - dt; s.pirilT = (s.pirilT || 0) - dt; s.uzgun = (s.uzgun || 0) - dt; if (s.uzgun < 0 && s.uzgun > -1) { s.uzgun = -2; f && f.duygu('mutlu'); p && p.duygu('mutlu'); }
      if (f) { if (s.fezaT <= 0) f.anim('balon', s.v); let h = null, m = 8; for (const n of s.N) if (n.tur === 'sonda' && n.gor) { const u = hypot(n.x - s.x, n.y - s.y); if (u < m) { m = u; h = n; } } if (h) f.bakis(h.x, h.y - s.kam, 4); else f.bakis(null); f.guncelle(dt, 0, 0); }
      s.alevT -= dt; if (s.vy > 1.6 && s.alevT < 1.2) s.alevT = 0; if (s.alevT <= 0) { s.alevT = 3.1; s.alev = 1; y.cal('fuu', { guc: .3, hiz: .55 }); } s.alev = max(0, s.alev - dt * 1.15); const I = s.balon.u.uIsi; I.value = max(I.value - dt * .9, s.alev * .85);
      if (p) { if (s.pirilT <= 0) p.anim('balon', s.v); if (s.alev > .1) p.bakis(s.x, s.y - s.kam + 8, 2.5); else p.bakis(null); p.guncelle(dt, 0, 0); }
    },
    yerles(y, dt) {
      const s = y.s, b = s.bal, sl = 1; { const g = s.buyu || 0; b.scale.setScalar(1 + .42 * g); b.position.set(s.x, s.y - s.kam - 1.15 * g, 0); } b.rotation.z = s.yat * .55; s.kubbe.rotation.z = s.yat * .75; s.sepet.rotation.z = -s.yat * .55 + sin(s.t * 1.3) * .015; s.kubbe.rotation.y = .2 + sin(s.t * .35) * .22; const q = s.sq * .5 - .04 + sin(s.t * 1.7) * .012 + s.alev * .03; s.kubbe.scale.set((1 + q) * 1.06, (1 - q * .8) * 1.06, (1 + q) * 1.06); s.sepet.position.y = sin(s.t * 1.7 + 1) * .03;
      const u = s.gok.u; u.uT.value = s.t; u.uO.value = s.W / s.H; u.uP.value = s.kam * .055; const h = s.kam + s.dip; u.uH.value = h < s.L ? h / s.L * .80 : .80 + .30 * yum(s.L, s.HB + 2, h); u.uS.value = s.hizli || 0; s.akis = (s.akis || 0) + dt * (s.hizli || 0) * 9; u.uC.value = s.akis;
      const w = max(s.W * 1.12, 25), yer = (m, en, or, p, ek) => { const hh = en * or; m.scale.set(en, hh, 1); m.position.set(0, -s.H / 2 + hh / 2 + ek - s.kam * p, 0); m.visible = m.position.y + hh / 2 > -s.H / 2 - 1; return m; }; yer(s.uzak, w, 900 / 2048, .15, 1.2); yer(s.yakin, w * 1.04, 760 / 2048, .36, -.6); yer(s.kaya, w * 1.02, 620 / 2048, 1, -.2);
    },
    /* ---------- çizim ---------- */
    ciz(y) {
      const s = y.s, A = s.arka, B = s.on, K = s.kam, T = s.t, W = s.W, H = s.H, uH = s.gok.u.uH.value; A.sifir(); B.sifir();
      const isi = yum(.1, .9, uH), c1 = t3; c1[0] = 1.1; c1[1] = kar(.70, 1.0, isi); c1[2] = kar(.44, .92, isi);
      /* uzak bulut dağları */
      for (const g of s.dag) { const yy = g.y + 2 - K * g.p; if (yy < -H / 2 - 5 || yy > H / 2 + 5) continue; A.koy('uzakBulut', g.x * W + sin(T * .05 + g.y) * .8, yy, -9, g.b * g.f, g.b * .63, 0, .94, 0, c1); }
      /* yanardağ dumanı ve lav fıskiyeleri */
      const duman = (m, u, v, n, b, hz) => { if (!m.visible) return; const x = (u - .5) * m.scale.x, yy = m.position.y + (.5 - v) * m.scale.y; if (yy > H / 2 + 2) return; A.koy('parlama', x, yy, -9, b * 2.6, 0, 0, .55 + .15 * sin(T * 3 + u * 9), 1, TURUNCU); const ak = T * hz * n, ta = floor(ak); for (let i = n - 1; i >= 0; i--) { const t = (i + ak - ta) / n, no = ta - i; A.koy('duman', x + t * t * 2.6 + sin(no * 2.4) * b * (.12 + .5 * t), yy + .1 + t * (4.2 + .5 * sin(no * 1.7)), -9, b * (.55 + (1.5 + .5 * sin(no * 3.1)) * t), 0, no * 1.9 + t, min(1, (1 - t) * 2.6) * min(1, t * 9) * .92, 0, c1); } };
      const lav = (m, u, v, b) => { if (!m.visible) return; const x = (u - .5) * m.scale.x, yy = m.position.y + (.5 - v) * m.scale.y; for (let i = 0; i < 12; i++) { const t = (T * .62 + i * .083) % 1, q = sin(i * 12.9) * .9, h = 2 + (i * .37 % 1) * 1.7; A.koy('nokta', x + q * t * 1.6 * b, yy + (h * t * 4 * (1 - t) * .55 - t * t * .6) * b, -9, .26 * b * (1 - t * .5), 0, 0, min(1, (1 - t) * 3), .25, i % 3 ? TURUNCU : SARI); } };
      duman(s.uzak, 1500 / 2048, 214 / 900, 12, 1.75, .06); duman(s.uzak, 330 / 2048, 384 / 900, 10, 1.3, .07); duman(s.yakin, 420 / 2048, 204 / 760, 12, 1.7, .075); duman(s.yakin, 1740 / 2048, 274 / 760, 10, 1.5, .08); lav(s.yakin, 420 / 2048, 204 / 760, 1.1); lav(s.yakin, 1740 / 2048, 274 / 760, .9);
      if (s.buyu > 0) { const g = s.buyu, c = s.bal.position.y; B.koy('gokkusagi', 0, -H / 2 + .9 + (H * .39 - 1) * g, -6, min(W * .98, 21) * (.5 + .5 * g), H * .78 * (.4 + .6 * g), 0, g * .62); B.koy('parlama', s.x, c + 4, -5, 17 * g, 0, 0, .55 * g, 1, SARI); for (let i = 0; i < 12; i++) B.koy('nokta', s.x + sin(i * .5236 + T * .12) * 5.4, c + 4 + cos(i * .5236 + T * .12) * 5.4, -5.5, .55, 8 * g, -(i * .5236 + T * .12), .13 * g, 1, SARI); }
      /* bulut denizi (arkası) */
      const DY = s.HB - 1.9 - K, deniz = (Z, dy, o, ka, b) => { if (DY + dy > H / 2 + 4 || DY + dy < -H / 2 - 5) return; const n = Math.ceil(W / 2.7) + 2; for (let i = 0; i < n; i++) { let x = -W / 2 + (i - .5) * 2.7 + ((T * .12 + ka) % 2.7); if (Z > 0) { const d = x - s.x, yk = yum(7, 1, abs(DY + dy - (s.y - K + 2.5))); x += (d < 0 ? -1 : 1) * 3.4 * yk * Math.exp(-d * d * .05); } B.koy(ka > 2 ? (i % 2 ? 'bulutA' : 'bulutB') : 'uzakBulut', x, DY + dy + sin(i * 2.3 + ka + T * .6) * .3, Z, b * (ka > 2 ? 1 : 1.25), 0, 0, o, 0, ka > 2 ? ALT1 : dy > 1 ? ALT3 : ALT2); } };
      deniz(-5, 2.6, 1, 1.3, 5.4); deniz(-5, 1.2, 1, 0, 5.8);
      for (const u of s.uclar || []) { const t = min(1, u.t / .75), e = 1 - (1 - t) * (1 - t), ac = yum(.75, 1.05, u.t), dus = max(0, u.t - .75), x = kar(u.x0, u.x1, e) + sin(T * 1.2 + u.f) * .35 * ac, yy = kar(u.y0, u.y1, e) + sin(t * PI) * 1.2 - min(dus * .22, 2.2), a = t < 1 ? u.t * 9 : sin(T * 1.6 + u.f) * .16; if (ac > 0) { B.koy('parlama', x, yy, -2.5, 3.2, 0, 0, .5 * ac, 1, RENK[u.i % 7]); B.koy('parasut', x - sin(a) * 1.2, yy + cos(a) * 1.2, -2.5, 2.1 * ac * (1 + .25 * sin(min(1, ac) * PI)), 1.85 * ac, a, 1, 0, RENK2[u.i % 7]); } B.koy('sonda', x, yy, -2.5, 1.6, 0, a, 1); }
      /* ırmak halkalarının arkası, çarklar, sondalar, bulutlar, şimşek bulutları */
      for (const n of s.N) if (n.gor && n.tur === 'halka') { const g = n.gecti > 0 ? n.gecti : 0; if (g > .5) continue; B.koy('cemberA', n.x, n.y - K, -3, 5.4 * (1 + g * .7), 0, sin(T * 2 + n.f) * .05, 1 - g * 2); }
      for (const n of s.N) if (n.gor && n.tur === 'gec') { const u = n.y - K; [-1, 1].forEach(e => { for (let i = 0; i < 4; i++) { const x = n.x + e * (n.ar + 2.7 + i * 5), q = sin(T * 1.1 + i * 2 + e) * .1; if (abs(x) > W / 2 + 3) continue; B.koy('parlama', x, u - .2 + q, -3, 8, 5, 0, .4, 1, TURUNCU); B.koy('ada', x, u + q + (i % 2) * .4, -2, 5.9 * -e, 3.1, 0, 1); } }); }
      for (const n of s.N) if (n.gor && n.tur === 'can') { const u = n.y - K; for (let i = 0; i < 7; i++) { const b = n.T[i], x = b.x + sin(b.a) * b.L / 2, yy = u + .3 - cos(b.a) * b.L / 2; if (b.par > 0) { B.koy('parlama', x, yy, -3, 3.6, b.L * 1.5, b.a, min(1, b.par) * .8, 1, RENK[i]); } B.koy('boru', x, yy, -3, .98, b.L, b.a, 1, 0, RENK[i], min(.6, b.par * .5)); if (b.cal) B.koy('yildiz', b.x + sin(b.a) * (b.L + .3), u - cos(b.a) * (b.L + .25), -3, .8 + b.par * .3, 0, T * 2 * (i % 2 ? 1 : -1), 1); } const g = s.HW * 1.35, m = Math.ceil(g * 2 / 2.4); for (let i = 0; i <= m; i++) B.koy(i % 2 ? 'bulutA' : 'bulutB', -g + i * 2 * g / m, u + .9 + sin(i * 2 + T) * .12, -3, 4, 0, 0, 1); B.koy('mutlu', 0, u + .8, -3, 1.7, 0, 0, 1); }
      for (const n of s.N) if (n.gor && n.tur === 'cark') { const u = n.y - K, sl = sin(T * 1.1 + n.f) * .08; B.koy('pof', n.x + .1, u - 3, -3, 2.6, 1.7, 0, 1); B.koy('carkSap', n.x, u - 1.45, -3, 1.05, 2.9, sl * .3, 1); if (!n.verdi) B.koy('parlama', n.x, u, -3, 5 + sin(T * 5) * .4, 0, 0, .35, 1, SARI); B.koy('cark', n.x, u, -3, 3.1, 0, n.a, 1); }
      for (const n of s.N) if (n.gor && n.tur === 'par') { const b = .62 + .07 * sin(T * 5 + n.f); B.koy('parlama', n.x, n.y - K, 3, 1.5, 0, 0, .4, 1, SARI); B.koy('yildiz', n.x, n.y - K, 3, b, 0, sin(T * 2 + n.f) * .25, 1); }
      for (const n of s.N) if (n.gor && n.tur === 'sonda') { const u = n.y - K, a = sin(T * 1.6 + n.f) * .16 - kis(n.vx * .06, -.5, .5); B.koy('parlama', n.x, u, 3, 3.6 + .3 * sin(T * 4 + n.f), 0, 0, .45, .9, SARI); if (n.deger) { B.koy('parlama', n.x, u, 3, 5.6, 0, 0, .6, 1, SARI); for (let i = 0; i < 4; i++) B.koy('yildiz', n.x + cos(T * 2 + i * 1.57) * 1.5, u + sin(T * 2 + i * 1.57) * 1.1, 3, .5, 0, T * 3, 1); } if (n.acik > .05) B.koy('parasut', n.x - sin(a) * 1.05, u + cos(a) * 1.05, 3, 1.75 * n.acik, 1.55 * n.acik, a, 1); B.koy('sonda', n.x, u, 3, 1.55, 0, n.dus ? T * 7 : a * 1.5, 1, 0, null, max(0, sin(T * 6 + n.f)) * .12); }
      for (const n of s.N) if (n.gor && n.tur === 'kab' && n.dogdu) { const q = sin(T * 7 + n.f) * .05; B.koy('parlama', n.x, n.y - K, 3, n.r * 4.4, 0, 0, .5, 1, TURUNCU); B.koy('kabarcik', n.x, n.y - K, 3, n.r * 2 * (1 + q), n.r * 2 * (1 - q), 0, .96); }
      for (const n of s.N) if (n.gor && n.tur === 'bulut') { const q = n.sq + sin(T * 1.4 + n.f) * .025, w = n.b * (1 + q * .5), h = n.b * .66 * (1 - q * .7), a = kis(-n.vx * .035, -.3, .3), o = (1 - yum(1.4, 2.7, n.it) * .3) * (1 - .72 * yum(n.r + 1.5, n.r + .5, abs(n.x - s.x)) * yum(3, 1.9, abs(n.y - s.y - 1.5))); // yüzleri örtmesin
        B.koy(n.ad, n.x, n.y - K, 3, w * n.yon, h, a, o); if (n.yuz) B.koy(n.sasT > 0 ? 'saskin' : 'mutlu', n.x, n.y - K - .25, 3, n.b * .30, 0, a, o); }
      for (const n of s.N) if (n.gor && n.tur === 'uyku') { const u = n.y - K, d = s.x >= n.x ? 1 : -1, ne = sin(T * 2.4 + n.f), si = n.ev === 1 ? yum(0, .9, n.t) : 0, z = n.ev === 1 ? sin(T * 50) * .03 * si : 0, k = n.ev === 2 ? .78 + .22 * Math.exp(-n.t * 3) * cos(n.t * 22) : 1, w = n.b * k * (1 + .035 * ne * (n.ev ? 0 : 1) + si * .16 + z), h = n.b * .66 * k * (1 - .05 * ne * (n.ev ? 0 : 1) + si * .2 - z), a = n.ev === 2 ? -d * .35 * Math.exp(-n.t) * cos(n.t * 9) : -d * .10 * si, o = 1 - .75 * yum(4.2, 3, abs(n.x - s.x)) * yum(3.2, 2.2, abs(u - s.bal.position.y - 1.5));
        B.koy('bulutA', n.x, u, 2.5, w, h, a, o); B.koy(n.ev === 1 ? 'sisik' : n.ev ? (n.t < .5 ? 'saskin' : 'mutlu') : 'esner', n.x, u - .35, 2.5, n.b * .34 * (1 + si * .2), 0, a, o);
        if (!n.ev) { const b = .75 + .45 * ne; B.koy('kabarcik', n.x + .45 + b * .4, u - .75 - b * .3, 2.5, b, 0, 0, .9 * o, 0, [.55, 1.1, 2.2]); for (let i = 0; i < 3; i++) { const t = (T * .32 + i / 3) % 1; B.koy('pof', n.x + 1.4 + t * 1.5 + sin(t * 7) * .25, u + 1 + t * 2.4, 2.5, .3 + t * .65, 0, 0, sin(t * PI) * .95 * o); } } }
      for (const n of s.N) if (n.gor && n.tur === 'fir') { const u = n.y - K, si = yum(0, 1, n.sis), q = n.sq * .8 + sin(T * 1.6 + n.f) * .03 + (n.sis > 0 ? sin(T * 46) * .035 * si : 0), w = n.b * (1 + q * .5 + si * .20), h = n.b * .68 * (1 - q * .6 + si * .22), a = n.sers ? sin(T * 13) * .12 : kis(-n.vx * .03, -.2, .2), m = n.mut ? min(1, n.mut * 2.4) : 0; if (si > 0) B.koy('parlama', n.x, u, 3, 7.6 * si, 0, 0, .55 * si, 1, MOR); if (m < 1) B.koy('firtina', n.x, u, 3, w, h, a, 1, 0, null, si * .35 * (.5 + .5 * sin(T * 40))); if (m > 0) B.koy('bulutA', n.x, u, 3, w, h, a, m); B.koy(m > 0 ? 'mutlu' : n.sers ? 'saskin' : n.sis > .12 ? 'sisik' : (T * .22 + n.f) % 1 < .3 ? 'esner' : 'huysuz', n.x, u - .22, 3, n.b * (m > 0 ? .34 : .42) * (1 + si * .15), 0, a, 1);
        if (n.yuk) { const q = sin(T * 3 + n.f) * .25; B.koy('ip', n.x + sin(q) * .5, u - 1.5, 3, .1, 1.1, q, 1); B.koy('parlama', n.x + sin(q) * 1.1, u - 2.2, 3, 2.8, 0, 0, .5, 1, SARI); B.koy('sonda', n.x + sin(q) * 1.1, u - 2.2, 3, 1.4, 0, q, 1); }
        if (!n.yuk && !m && !n.sers && (T * .7 + n.f) % 1 < .16) B.koy('simsek', n.x + sin(floor(T * .7 + n.f) * 5) * 1.1, u - 1.75, 3, .42, 1.0, .15, 1); if (n.simsek > 0) { const X = s.x, Yy = s.y - K + 5.2, L = hypot(X - n.x, Yy - u) + .8; B.koy('simsek', (X + n.x) / 2, (Yy + u) / 2, 4, 1.6, max(2.6, L), Math.atan2(X - n.x, -(Yy - u)), min(1, n.simsek * 6)); } }
      /* balonun ipleri, asılı sondalar, alev */
      const R = s.bal.rotation.z, G = s.bal.scale.x, cx = s.x, cy = s.bal.position.y, sr = R + s.sepet.rotation.z, dn = (x, yy, a) => { s.dx = cx + (cos(a) * x - sin(a) * yy) * G; s.dy = cy + (sin(a) * x + cos(a) * yy) * G; }; const ip = (x0, y0, x1, y1, z, w) => { const l = hypot(x1 - x0, y1 - y0); B.koy('ip', (x0 + x1) / 2, (y0 + y1) / 2, z, w, l, Math.atan2(-(x1 - x0), y1 - y0), 1); };
      [-1, 1].forEach(q => { [-.72, -.8].forEach(z => { dn(q * SEP * (z > -.75 ? 1.17 : .85), .42 * SEP, sr); const a = s.dx, b = s.dy; dn(q * .58 - sin(s.kubbe.rotation.z) * .1, KY + .13, R); ip(a, b, s.dx, s.dy, z, .12); }); });
      for (const a of s.as) { dn(a.x * SEP, -.55 * SEP, sr); const x0 = s.dx, y0 = s.dy, x1 = x0 + sin(a.a) * a.L, y1 = y0 - cos(a.a) * a.L, u = a.uc * a.uc * (3 - 2 * a.uc), X = kar(x1, a.dx, u), Y = kar(y1, a.dy, u) + sin(u * PI) * 1.2; if (!a.uc) ip(x0, y0, x1, y1, .8, .09); if (a.par > 0) B.koy('parlama', X, Y - .2, 2, 3.4, 0, 0, a.par * .8, 1, SARI); B.koy('sonda', X, Y - .22, 1, kar(.98, 1.5, max(u, a.par * .5)), 0, a.a * .8 + u * 6, 1, 0, null, a.par * .5); }
      if (s.alev > .08) { dn(.2, KY - .42 + s.alev * .22, R); B.koy('parlama', s.dx, s.dy, -.4, 2.6 * s.alev, 0, 0, .7, 1, TURUNCU); B.koy('alev', s.dx, s.dy, -.4, .62 * (.8 + .2 * sin(T * 40)), 1.15 * s.alev * (.9 + .1 * sin(T * 33)), R, 1); }
      for (const n of s.N) if (n.gor && n.tur === 'halka') { const g = n.gecti > 0 ? n.gecti : 0; if (g > .5) continue; B.koy('cemberO', n.x, n.y - K, 3, 5.4 * (1 + g * .7), 0, sin(T * 2 + n.f) * .05, 1 - g * 2, 0, null, g ? .5 : 0); }
      if (abs(s.yel) > .05) for (let i = 0; i < 9; i++) { const d = s.yel > 0 ? 1 : -1, t = (T * .55 + i * .381) % 1; let u = -9; for (const n of s.N) if (n.tur === 'yel' && n.gor) u = n.y - K + ((i * .618) % 1) * (n.ust - n.y) + 2; B.koy('kivrim', d * (t - .5) * (W + 6), u, 2.5, 3.6, 1.7 * d, d > 0 ? 0 : PI, sin(t * PI) * .7 * abs(s.yel), 0, KREM); }
      if (s.hizli > .05) for (let i = 0; i < 16; i++) { const h = (i * .618) % 1, L = s.H + 8, u = L / 2 - ((T * (17 + h * 12) + i * 5.3) % L), x = ((i * .381) % 1 - .5) * W; B.koy('nokta', x, u, i % 3 ? -4 : 3, .06 + h * .07, 2.4 + h * 3, 0, s.hizli * (.35 + .35 * h), 0, KREM); }
      for (const q of s.T) if (q.o) { const t = q.t / q.om, b = kar(q.b0, q.b1, 1 - (1 - t) * (1 - t)); B.koy(q.ad, q.x, q.y - K, 3, b, 0, q.a, min(1, (1 - t) * 2.2), q.i, q.c); }
      for (const m of s.M) { const h = hypot(m.vx, m.vy); B.koy('toz', m.x, m.y, 3, m.b * (1 + h * .35), m.b * .8, h > .4 ? Math.atan2(m.vy, m.vx) : m.a + T, .75, 0, KREM); }
      this.isaretler(y);
      /* rüzgâr kıvrımları */
      for (const p of s.P) if (p.o > 0 && p.g) { const t = p.t / p.om, a = Math.atan2(p.vy, p.vx), b = p.by * (.45 + .55 * min(1, t * 4)), n = p.ky; B.koy('kivrim', p.x - sin(a) * n, p.y - K + cos(a) * n, abs(p.x - s.x) < 3.4 ? -2.4 : 5, b, b * .476 * p.yan, a, min(1, t * 8) * min(1, (1 - t) * 2.4) * .95); }
      deniz(4, -.2, 1, 1.9, 6); deniz(4, -1.7, 1, .7, 6.4); deniz(4, -3.3, 1, 2.2, 5.2);
      /* ön plan: kenarlardan geçen koyu, yumuşak bulutlar */
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const P = 34, u = ((-(K * 1.35) + i * 17 + j * 8.5) % P + P) % P - P / 2; if (abs(u) < H / 2 + 4 && s.son < 2) B.koy('yumusak', (j ? 1 : -1) * (W / 2 + 2), u, 6, 9, 6.5, 0, .5 * (1 - .5 * isi), 0, [kar(.36, .85, isi), kar(.12, .55, isi), kar(.24, .5, isi)]); }
      A.bitir(); B.bitir(); this.serit(s);
    },
    serit(s) { // parmak izi kurdelesi: üç tel
      const Q = s.kur, S = s.iz, n = S.length; Q.ag.visible = n > 1; if (n < 2) return; const ol = 1 + 2.4 / SAHNE.kamera.position.z; for (let t = 0; t < 3; t++) for (let i = 0; i < Q.N; i++) { const j = min(i, n - 1), a = S[max(0, j - 1)], b = S[min(n - 1, j + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; const k = j / max(1, n - 1), uc = sin(PI * min(1, .04 + k * .96)) ** .7, w = [.42, .17, .14][t] * uc * (.5 + .5 * k), kay = [0, .62, -.58][t] * (1 + .25 * sin(j * .35 + s.t * 9 + t)) * (.6 + .4 * uc), o = (t * Q.N + i) * 2, x = S[j][0] - dy * kay, yy = S[j][1] + dx * kay, al = max(0, S[j][2]); for (let q = 0; q < 2; q++) { const e = q ? 1 : -1, p = (o + q) * 3; Q.P[p] = (x - dy * w * e) * ol; Q.P[p + 1] = (yy + dx * w * e) * ol; Q.P[p + 2] = -2.4; // balonun arkasından geçer: yüzleri örtmez
        Q.S[(o + q) * 2] = e; Q.S[(o + q) * 2 + 1] = al; } } Q.g.attributes.position.needsUpdate = Q.g.attributes.uv.needsUpdate = true;
    },
    /* ---------- dersler: her kural ilk gelişinde dünya yavaşlar, el doğrusunu gösterir, hedef yanıp söner; bedeli yok ---------- */
    gerek(y, k) { const a = 'venus_' + k, S = window.SES_ANLATICI, K = KAYIT.oku(), g = GOR[k] || 0, c = S && S[a] ? max(g, K.soz && K.soz[a] || 0) : max(g, KAYIT.yer('venus').oyun || 0); return c < 2; },
    yanlis(y, k) { const s = y.s; s.hata[k] = (s.hata[k] || 0) + 1; if (s.hata[k] >= 2 && s.yineN < 3) { s.hata[k] = 0; s.yine[k] = 1; } },
    neden(s, x, yy) { this.toz(s, 'parlama', x, yy, 0, 0, .5, 4.4, 2, TURUNCU, 1); this.toz(s, 'halka', x, yy, 0, 0, .5, .8, 3.4, TURUNCU, .3); this.sac(s, 'isilti', 7, x, yy, 6, .5, .6, TURUNCU, .5); },
    dersAc(y, k, n, ara) {
      const s = y.s, yn = s.yine[k]; if (s.ders || y.evre !== 'oyun' || s.son || !yn && (s.gosterildi[k] || s.t - s.dersB < ara || !this.gerek(y, k))) return;
      if (yn) { s.yine[k] = 0; s.yineN++; } else GOR[k] = (GOR[k] || 0) + 1; s.gosterildi[k] = 1; s.ders = { k, n, t: 0, el: 0, bos: 9, e: n.x >= s.x ? 1 : -1 }; if (k === 'mor' && abs(n.x - s.ders.e * 5.2) > s.HW) s.ders.e *= -1; // kenardaysa öbür yanı göster
      const A = window.ANLATICI; if (A && A.dikkat) A.dikkat('venus_' + k, { yine: !!yn, ders: 4 }); y.cal('su', { guc: .35, hiz: 1.4 });
    },
    dersAdim(y, dt) {
      const s = y.s, D = s.ders; s.dv = MV.yak(s.dv, D ? .04 : 1, D ? 9 : 3, dt);
      if (!D) { if (s.son || y.evre !== 'oyun') return; for (const n of s.N) { if (!n.gor || n.sil) continue; const u = n.y - s.y, d = abs(n.x - s.x); if (n.tur === 'sonda' && !n.dus && !n.sabit) { if (s.bosT > 6 && u > 0 && u < 8 && d > 2) s.yine.sepet = 1; if (u < 5.6 && u > .2 && d > 2.2 || s.bosT > 6 && u > 0 && u < 8 && d > 2) this.dersAc(y, 'sepet', n, 0); } else if (n.tur === 'fir' && !n.mut) { if (u > 5 && u < 9 && d < 3.4) this.dersAc(y, 'mor', n, 3); } else if (n.tur === 'gec' && u > 7 && u < 10.3) this.dersAc(y, 'gecit', n, 2); if (s.ders) return; } return; }
      D.t += dt; s.dersT += dt; s.sonOlay = s.t; const n = D.n, k = D.k, d = n.x - s.x, c = s.y - s.kam - 1.1; let ok = false;
      D.bas = (D.bas || 0) + (s.basili || s.tutT > 0 ? dt : 0); const bag = D.bas > 2.2;   // parmak ekranda ama yanlış yerde: 2,2 sn sonra hedef balona gelir, ders en geç 3,8 sn'de biter
      if (bag) { const e = 1 - Math.exp(-3.5 * dt); if (k === 'sepet') n.x += (s.x - n.x) * e; else if (k === 'gecit') { n.x0 += (s.x - n.x0) * e; } else n.x += D.e * 6 * dt; }
      if (k === 'sepet') { ok = n.sil; n.y += (s.y + 2.2 - n.y) * 2.5 * dt; n.vy *= .9; D.hx = n.x; }
      if (k === 'gecit') { ok = abs(d) < n.ar - 1.95 && D.t > .7; D.hx = n.x; }
      if (k === 'mor') { ok = abs(d) > 4.4 || n.mut; D.hx = n.x - D.e * 5.2; }
      if (ok || n.sil && k !== 'sepet' || D.bas > 3.8 || k === 'mor' && D.t > 6 && s.bosT < 4) { s.ders = null; s.dersB = s.t; y.elBitir(); const A = window.ANLATICI; if (A && A.dersBitti) A.dersBitti(); if (ok) { y.cal('basari', { guc: .7 }); s.balon.u.uIsi.value = 1; this.toz(s, 'halka', s.x, s.y + 6, 0, 0, .6, 5, 11, SARI, .4); this.sac(s, 'yildiz', 9, s.x, s.y + 6.5, 9, .9, .8, SARI, .3); this.sevinKisa(y); } return; }
      D.bos = s.basili ? 0 : D.bos + dt; if (D.bos > .3 && !D.elV) { D.elV = 1; this.elYol(y, () => [[s.x, c], [D.hx, c]]); } if (s.basili) D.elV = 0;   // el balonun altından hedefe kayar; çocuk yapana dek yinelenir
    },
    elYol(y, f, tur) { const s = y.s, k = MV.en / s.W, L = []; if (window.ARAYUZ && ARAYUZ.el) ARAYUZ.el(() => { const P = f(); L.length = P.length; P.forEach((p, i) => { L[i] = L[i] || [0, 0]; L[i][0] = MV.en / 2 + p[0] * k; L[i][1] = MV.boy / 2 - p[1] * k; }); return L; }, { tur: tur || 'surukle', sure: tur ? 30 : 1.4 }); y.elSon = null; },
    esinti(s, d) { const i = s.pno = (s.pno || 0) + 1, p = s.P.find(q => q.o <= 0) || s.P[0]; p.o = 1; p.t = 0; p.sus = 1; p.om = .5; p.x = s.x - d * 2.2; p.y = s.y + 1 + (i * .618 % 1) * 6; p.vx = d * 11; p.vy = 0; p.r = 1; p.g = 1; p.no = i; p.by = 2.4 + (i * .37 % 1) * 1.4; p.yan = i % 2 ? 1 : -1; p.ky = 0; },   // balonu iten rüzgâr: arkasında kıvrımlar
    /* ortak işaretler: altın halka = git/üfle · turuncu nabız = dikkat · pembe kalp = dost */
    isaretler(y) {
      const s = y.s, B = s.on, K = s.kam, T = s.t, D = s.ders, X = s.x, Y = s.bal.position.y; if (s.son) return; const nb = .5 + .5 * sin(T * 8);
      const altin = (x, yy, z, b, g) => { B.koy('parlama', x, yy, z, b * 1.5, 0, 0, .55 * g * nb, 1, SARI); B.koy('halka', x, yy, z, b * (1 + .07 * nb), 0, 0, g * (.45 + .55 * nb), .3, SARI); if (g > .8) B.koy('halka', x, yy, z, b * (1.45 - .4 * (T * 1.4 % 1)), 0, 0, (T * 1.4 % 1) * .7, .3, SARI); }, kor = (x, yy, z, b, g) => { const tt = sin(T * 38) * .05; B.koy('parlama', x + tt, yy, z, b * 1.35, 0, 0, .7 * g * (.4 + .6 * nb), 1, TURUNCU); B.koy('halka', x + tt, yy, z, b * (1 + .05 * nb), 0, 0, g * (.4 + .6 * nb), .3, TURUNCU); };
      for (const n of s.N) { if (!n.gor || n.sil) continue; const u = n.y - s.y, d = n.x - X, bu = D && D.n === n; if (n.tur === 'sonda') { if (bu) altin(n.x, n.y - K, 2, 3.4, 1); }
        else if (n.tur === 'gec' && !n.ok && u < 11.5) { const v = n.y - K; altin(n.x, v, 2, 3.4, bu ? 1 : .6); [-1, 1].forEach(e => B.koy('parlama', n.x + e * (n.ar + .5), v, 3, 4, 5, 0, (bu ? 1 : .6) * (.35 + .65 * nb), 1, TURUNCU)); }
        else if (n.tur === 'fir' && !n.mut) { if (bu) { kor(n.x, n.y - K, 2, 6, 1); altin(D.hx, Y + 2.4, -1, 4, 1); } else if (hypot(d, u - 3.6) < 7) kor(n.x, n.y - K, 2, 5.6, .7); }
        else if (n.tur === 'cark' && !n.verdi) altin(n.x, n.y - K, 2, 4, bu ? 1 : .5);
        else if (n.tur === 'kab' && n.dogdu) B.koy('kalp', n.x, n.y - K, 3, n.r * (.95 + .12 * nb), 0, 0, 1);
      }
      { const a = s.hedS; if (a && !a.sil && !D) altin(a.x, a.y - K, 2, 3.2, .85); } // sıradaki sonda önceden belli
    },
    /* ---------- gösterme: hayalet el balonu ilk sondaya doğru süpürür ---------- */
    goster(y) { const s = y.s; y.gosterHiz = 1; s.el = { t: 0, n: s.N.filter(n => n.tur === 'sonda').sort((a, b) => a.y - b.y)[0] }; s.hx = 0; this.elYol(y, () => [[s.hx, s.y - s.kam - 1.1]], 'tut'); if (y.ilk) y.soyle('venus_yap'); },   // el basılı durur, balon elin altında bir o yana bir bu yana gider
    gosterBitti(y) { const s = y.s; s.el = null; s.hx = s.x; y.elBitir(); s.bosT = 5; },
    gosterAdim(y, dt) { const s = y.s, e = s.el; e.t += dt; const d = e.n && e.n.x < 0 ? -1 : 1, A = s.HW * .62; s.hx = d * (e.t < 1.7 ? A * yum(.4, 1.3, e.t) : A * (1 - 2 * yum(1.9, 3.1, e.t))); },
    /* ---------- oto oynayıcı ---------- */
    oto(y, dt, kip) {
      const s = y.s, O = s.O, iyi = kip === 'iyi', k = MV.en / s.W; O.rs = O.rs || MV.rasgele(floor(y.rnd() * 1e6)); const R = O.rs, h = s.son > 1 ? null : this.usta(y); if (h === null) { if (O.b) { O.b = 0; GIRDI.sanal('birak', O.x, MV.boy * .75); } return; }
      O.t -= dt; if (O.t <= 0 || O.h === undefined) { O.t = iyi ? .1 : .6; O.h = !iyi && R() < .3 ? (R() - .5) * 2 * s.HW : h; } O.x = MV.en / 2 + O.h * k; GIRDI.sanal(O.b ? 'surukle' : 'bas', O.x, MV.boy * .75); O.b = 1;
    },
    usta(y) { // usta oyuncunun gideceği yer (u)
      const s = y.s; let L = null, F = null; for (const n of s.N) { if (n.sil || !n.gor) continue; if (n.tur === 'halka' && !n.gecti && (!L || n.y < L.y)) L = n; if (n.tur === 'fir' && !n.mut && n.y > s.y - 1 && n.y < s.y + 9 && (!F || n.y < F.y)) F = n; } if (s.son === 1) return L ? L.x : s.x; if (s.ders) return s.ders.hx === undefined ? s.ders.n.x : s.ders.hx; if (s.hedG && s.hedG.y < s.y + 8) return s.hedG.x; let h = s.hedS ? s.hedS.x : s.x; if (F && abs(F.x - h) < 4 && !(s.hedS && s.hedS.y < F.y - 5)) h = F.x + (h >= F.x ? 1 : -1) * 4.2; return kis(h, -s.HW, s.HW);
    },
    bitir(y) { y.s.iz.length = 0; y.s.kur.ag.visible = false; y.s.basili = 0; },
    bosalt(y) { const s = y.s; if (!s) return; [s.t1, s.t2, s.t3].forEach(t => t && t.dispose()); if (window.VENUS2) VENUS2.birak(); },
    bilgi(y) { const s = y.s; return s ? { h: +s.y.toFixed(1), L: s.L, x: +s.x.toFixed(2), vx: +s.vx.toFixed(2), asili: s.as.length, par: s.par, halka: s.halkaS, kacti: s.kacti || 0, cizilen: s.on.n, nesne: s.N.length, evre: y.evre, tn: +y.t.toFixed(1) } : {}; }
  });
})();
