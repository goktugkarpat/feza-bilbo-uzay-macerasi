/* Mars: "Tepe Uçuran Gezgin". Basılı tut = ağır + gaz (inişte hızlan), bırak = hafif (tepede uç). Görünüş yer_mars_2.js'te. Sahibi: mars. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, kis = MV.kis, kar = MV.kar, yak = MV.yak, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ZF = 2.7, ZB = -13, PARCA = 36, KOL = 110, PN = 5, SAT = 9, YAWA = .34, TAS = 130, KAYA = 34, HAFIF = 16.5, AGIR = 42, VMIN = 9.2, VMAX = 20.5;
  let S = null;                                                                                   // o anki oyunun hâli
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), v0 = V(), v1 = V(), s0 = V(1, 1, 1);

  /* ---------- yol: düğümler arası yumuşak eğriler. tur: 0 tepe/çukur · 1 fırlatma rampası · 2 kanyon · 3 yanardağ yamacı · 4 krater */
  function dugum(x, y, tur, o) { S.D.push(Object.assign({ x, y, tur: tur || 0 }, o)); }
  let ip = 0;
  function bul(x) { const D = S.D; if (ip >= D.length - 1) ip = 0; while (ip > 0 && D[ip].x > x) ip--; while (ip < D.length - 2 && D[ip + 1].x <= x) ip++; return ip; }
  function h(x) {
    const D = S.D, i = bul(x), a = D[i], b = D[i + 1]; if (x <= D[0].x) return D[0].y; if (!b || x >= b.x) return (b || a).y; const u = (x - a.x) / (b.x - a.x);
    if (b.tur === 1) return a.y + (b.y - a.y) * u * u; if (b.tur === 3) return a.y + (b.y - a.y) * (u * u * (1.9 - .9 * u));
    if (b.tur === 2 || b.tur === 4) { const w = (b.x - a.x), d = b.tur === 2 ? 15 : 24, g = b.tur === 2 ? 1.6 : 9, k = MV.yum(0, g, x - a.x) * MV.yum(0, g, b.x - x); return kar(a.y, b.y, MV.yum(.3, .7, u)) - d * k + (b.tur === 4 ? sin(x * .5) * .5 * k : 0); }
    return a.y + (b.y - a.y) * (1 - cos(PI * u)) / 2;
  }
  const eg = x => (h(x + .12) - h(x - .12)) / .24;
  function son() { return S.D[S.D.length - 1]; }
  function tas(x, y, o) { const t = S.T[S.tn++ % TAS]; t.x = x; t.y = y; t.v = 1; t.c = 0; t.f = S.tn * .37; t.buyuk = o || 0; t.gom = 0; }

  /* hatanın komik bedeli: n taş saçılır, ilerideki yamaca düşer, basılı kayan geri toplar */
  function sacil(y, n) { n = min(n, y.sayac - 1); if (n < 1 || S.t < 14 || S.saat < S.sacT) return; S.sacT = S.saat + 1.5; y.say(-n, null); for (let i = 0; i < n; i++) { const x = S.x + 15 + i * 2.2; tas(x, h(x) + .35); S.T[(S.tn - 1) % TAS].gom = 1; } const r = Math.random; for (let i = 0; i < n * 3; i++) S0.P.at(i % 3 ? 2 : 5, S.x, S.y + 3, .9, S.vx * .6 + (r() - .3) * 14, 7 + 8 * r(), .9, 1.3, .5, '#ffc93c', { g: 18, vr: 6 }); y.cal('ding', { guc: .4 }); }

  /* yolu ileri doğru üretir */
  function uret(y) {
    const r = y.rnd, zor = kis(y.zor, -2, 6), kd = y.kademe; if (S.t > 11.5 && S.b1 > 9e4 && !y.buyukBasla) { S.b1 = son().x + 6; S.bn = S.n; } if (S.t > 32.5 && S.b2 > 9e4 && S.b1 < 9e4) S.b2 = son().x + 6; const bol = S.b2 < 9e4 || y.buyukBasla ? 2 : S.b1 < 9e4 ? 1 : 0;
    while (son().x < S.x + 95 && !S.dagVar) {
      const n = S.n++, a = son(), b = min(1, n / 14), sabit = n < 3;
      if (S.dagIste) { dag(y); return; }
      /* yeni öğeler */
      if (S.t > 9 && n > 4 && (S.K1 || !S.H.length || a.x > S.H[0].x + 130) && n - S.sonKan >= [4, 3, 3][min(2, kd)]) { S.sonKan = n; S.K1 = S.K1 || a.x; const w = [10, 11.5, 13][min(2, kd)] + min(2, n * .1) + kis(zor * .3, -.6, 1); const x1 = a.x + 17; dugum(x1, a.y + 3.6, 1); const kx = x1 + w; dugum(kx, a.y + 3.0, 2, { kan: 1 }); for (let i = 0; i < 5; i++) { const u = (i + .5) / 5; tas(x1 + w * u, a.y + 5.4 + 4 * 1.6 * u * (1 - u), 0); } S.K.push({ a: x1, b: kx, y: a.y + 3, v: 1 }); dugum(kx + 16, a.y - 2.4, 0); continue; }
      if (kd >= 2 && n > 3 && n - S.sonRam >= 4) { S.sonRam = n; const x1 = a.x + 13; dugum(x1, a.y + 3.4, 1, { ramp: 1 }); for (let i = 0; i < 6; i++) { const u = i / 5; tas(x1 + 3 + 15 * u, a.y + 5.6 + 9 * u * (1 - u), 0); } dugum(x1 + 5, a.y - .6, 0); dugum(x1 + 20, a.y - 1.4, 0); continue; }
      const yb = sabit ? 14.5 : [13.5, 12.5, 15.5][bol] + r() * 3.5, H = sabit ? 4.8 : [4, 3.8, 5.6][bol] + r() * 2.2 + zor * .12;
      const tx = a.x + yb * 1.22, ty = kis(a.y + H, a.y + 3, 60); dugum(tx, ty, 0, { tepe: 1 }); const inis = H + (r() - .5) * 1.6 + (bol === 2 ? -1.6 : a.y > 3 ? .8 : a.y < -3 ? -.8 : 0), cx = tx + yb * .92; dugum(cx, ty - inis, 0, { cukur: 1 });
      /* taşlar: ya iniş boyunca (basılı tutana), ya uçuş kavisinde (bırakana) */
      const tur = sabit ? n % 2 : (n % 5 === 3 ? 2 : r() < .42 ? 0 : 1);
      if (tur === 0) for (let i = 0; i < 4; i++) { const x = tx + yb * (.42 + .15 * i); tas(x, ty - inis * (1 - cos(PI * (x - tx) / (cx - tx))) / 2 + .35, 0); S.T[(S.tn - 1) % TAS].gom = 1; }
      else if (tur === 1) for (let i = 0; i < 5; i++) { const u = i / 4; const q = .38 + u * 1.0; tas(tx - 1.5 + 16.5 * q, ty + 1.3 + 14 * q - 7.25 * q * q); }
      else tas(tx + 3, ty + 8, 1);
      if (bol === 1 && S.t < 27 && !S.K.some(k => abs(k.b + 16 - a.x) < 1) && S.KE.length < 6 && (n - S.bn) % 2 === 0) S.KE.push(cx + 1);
      if (n > 2 && (!S.K1 || cx > S.K1 + 170) && n - S.sonHor >= (S.H.length ? 99 : 4) && tur !== 0) { S.sonHor = n; S.H.push({ x: cx + 1, v: 1, t: 0 }); }
      if (S.t > 14 && n % (kd >= 2 ? 2 : 3) === 0 && (kd >= 1 || bol === 2)) S.R.push({ x: cx + 8, y: 0, vx: -4.2, vy: 0, v: 1, a: 0, r: 1.35, var: 0 });
    }
  }
  /* büyük an: dev yanardağ */
  function dag(y) {
    const a = son(); S.dagVar = 1; S.dagX = a.x; dugum(a.x + 12, a.y + .4, 0); dugum(a.x + 72, a.y + 34, 3, { dag: 1 }); S.agiz = { x: a.x + 72, y: a.y + 34 };
    dugum(a.x + 146, a.y + 32.5, 4, { dag: 1 }); S.inis = { x: a.x + 146, y: a.y + 32.5 }; dugum(a.x + 196, a.y + 22, 0, { dag: 1 }); dugum(a.x + 250, a.y + 21, 0); dugum(a.x + 420, a.y + 21, 0);
    for (let i = 0; i < 10; i++) { const x = a.x + 20 + i * 4.6; S.bek.push([x, 1.6]); } S.bitis = a.x + 214;
  }

  /* ---------- zemin parçaları ---------- */
  function zeminKur(y, U) {
    const mat = MARS.zeminTak(MARS.zeminBoya(U)); S0.mat = mat; S0.par = [];
    const idx = []; for (let i = 0; i < KOL; i++) for (let j = 0; j < SAT - 1; j++) { if (j === 2) continue; const a = i * SAT + j, b = a + SAT; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    for (let p = 0; p < PN; p++) { const g = new THREE.BufferGeometry(), n = (KOL + 1) * SAT; for (const [ad, k] of [['position', 3], ['normal', 3], ['uv', 2], ['aEk', 2]]) { const at = new THREE.BufferAttribute(new Float32Array(n * k), k); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(ad, at); } g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = -10; y.grup.add(m); S0.par.push({ m, no: -999 }); }
  }
  const YZ = [ZF, ZF, ZF, ZF, 1, -1.6, -4.5, -8.5, ZB];                                       // ilk üçü ön yüz (alt, orta, üst), sonrası üst yüz
  function parcaKur(p, no) {
    p.no = no; const g = p.m.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv.array, E = g.attributes.aEk.array; let a = 0, b = 0;
    for (let i = 0; i <= KOL; i++) { const x = no * PARCA + i / KOL * PARCA, y = h(x), e = eg(x), l = Math.hypot(1, e), kk = S.K.find(k => x > k.a && x < k.b), cu = kk ? kis((kk.y - .6 - y) / 13, 0, 1) : 0, ok = !cu && e < -.10 && x > 6 ? min(1, (-e - .10) * 6) : 0;
      for (let j = 0; j < SAT; j++) { const z = YZ[j], on = j < 3, d = j === 0 ? 34 : j === 1 ? 6 : 0; P[a] = x; P[a + 1] = on ? y - d : y + (j > 5 ? sin(x * .21 + j * 2) * .28 * (j - 5) : 0); P[a + 2] = z; N[a] = on ? 0 : -e / l; N[a + 1] = on ? 0 : 1 / l; N[a + 2] = on ? 1 : 0; U[b] = x; U[b + 1] = on ? d : z - ZF - .001; E[b] = ok; E[b + 1] = cu; a += 3; b += 2; } }
    for (const k of ['position', 'normal', 'uv', 'aEk']) g.attributes[k].needsUpdate = true;
  }
  function zeminGun(zorla) { const o = Math.floor((S.kx - 26) / PARCA); for (let i = 0; i < PN; i++) { const no = o + i, p = S0.par[((no % PN) + PN) % PN]; if (p.no !== no || zorla) if ((no + 1) * PARCA < son().x - 1 || S.dagVar) parcaKur(p, no); } }

  const S0 = {};                                                                                  // kurulan kalıcı şeyler (oynayışlar arası)
  function hal() { S = { D: [], T: [], H: [], R: [], K: [], bek: [], tn: 0, n: 0, sonKan: 1, sonRam: 2, sonHor: 1, dagVar: 0, dagIste: 0, x: 0, y: 0, vx: VMIN, vy: 0, yer: 1, hava: 0, bas: 0, basT: 0, dizi: 0, turbo: 0, yunus: 0, yunusV: 0, ezV: 0, ez: 0, pit: 0, pitV: 0, kan: 0, kx: 0, ky: 0, kz: 1, sars: 0, evre: 'yol', t: 0, saat: 0, tek: 0, coskun: 0, sevinT: 0, iyi: 0, kusur: 0, alinan: 0, donus: 0, ses: 0, izS: 0, aks: 0, bilgiN: 0, carp: 0, bekT: 0, gun: MV.sessiz ? [] : null, gecikme: 0, enH: 0, b1: 1e5, b2: 1e5, KE: [], bn: -9, dolu: 0, dokT: 99, kanat: 0, dusus: 0, tut: 0, tut2: 0, durak: 0, elK: 0, elSure: 1, K1: 0, durSoz: 0, sacT: 0, sersem: 0, yav: 1, dr: null, drS: {}, drT: -99, drH: {}, drN: 0, drTop: 0, halT: 0, uK: 0, uD: 0, atla: 0 }; for (let i = 0; i < TAS; i++) S.T.push({ x: -99, y: 0, v: 0, c: 0, f: 0, buyuk: 0 }); ip = 0; }

  /* ---------- araç hareketi ---------- */
  function sur(y, dt) {
    const B = S.bas && S.evre !== 'bitti';
    if (S.evre === 'hortum') { const H = S.hor; S.hT += dt; const u = min(1, S.hT / .95); S.x = yak(S.x, H.x + .8 * sin(S.hT * 7), 6, dt); S.y = kar(S.hY, h(H.x) + 9.5, u * u * (3 - 2 * u)); S.donus = PI * 4 * u * u * (3 - 2 * u); S.pit = yak(S.pit, .1, 5, dt); if (u >= 1) { S.evre = 'yol'; S.donus = 0; S.vx = 15; S.vy = 12; S.yer = 0; S.hava = .3; S.suzul = 1.1; for (let i = 0; i < (S.dokT < 5 ? 5 : 1); i++) { const t = .22 + i * .17, a = min(t, 1.1), b = max(0, t - 1.1); tas(S.x + 15 * t, S.y + 2 + 12 * a - 4.5 * a * a + 2.1 * b - 8.25 * b * b); } y.cal('firlat', { guc: .5 }); } return; }
    if (S.evre === 'ucus') return ucus(y, dt);
    for (const k of S.K) if (S.x > k.a && S.x < k.b + .3 && S.y < k.y - (S.x > k.b - 3 ? .5 : 2.2) && S.vy < 3) { kurtar(y, k); return; }
    const dag = S.dagVar && S.x > S.dagX + 6 && S.x < S.agiz.x + 1;
    S.dokT = B ? 0 : S.dokT + dt; if (B) S.tut2 = S.tut = S.tut + dt; else S.tut = 0;
    if (S.yer) {
      const e = eg(S.x), l = Math.hypot(1, e), si = e / l; let v = S.vx * l; S.dolu = kis(S.dolu + (B ? (si < -.06 ? 2.5 : si > .05 ? -1.5 : -.3) : -.30) * dt, 0, 1);
      /* biriken güç: tepede bırakınca kanat açıp yükselir */
      if (!B && S.evre === 'yol' && !dag && S.dolu > .16 && S.dokT < 1.6 && (S.zorla || e > .03 && eg(S.x + 3.2) < e * .62 + .02)) { S.zorla = 0; const g = max(S.atla < 2 && S.t < 14 ? .75 : 0, S.dolu) * (.75 + .25 * kis(v / 18, 0, 1)); S.atla++; S.dolu = 0; S.yer = 0; S.hava = .02; S.kanat = 1; S.vy = v * si * .8 + 5.2 + 6.4 * g; S.vx = max(v / l, 13); S.y += .06;
        /* güç doluysa uçuş bir sonraki tepenin iniş yamacına varır ; önünde yarık varsa kısa sekip hız toplamaya iner */
        const yr = S.K.some(k => k.a > S.x + 12 && k.a < S.x + 38); if (yr) { S.vx = 14; S.vy = 6; }
        if (g > .42 && !yr && !S.K.some(k => k.a > S.x - 2 && k.a < S.x + 12)) { let m = 0, mx = 0, son = -1e9; for (let q = S.x + 14; q < S.x + 46; q += .5) { const a = h(q); if (a < son && eg(q - 1.5) > 0) { mx = q; m = 1; break; } son = a; } if (m) { const X = mx + 5.5 - 6 * (1 - min(1, g * 1.15)), V = kis((X - S.x) / 1.95, 14, 19), T = (X - S.x) / V; S.vx = V; S.vy = kis((h(X) - S.y) / T + 7.25 * T, 10, 19); } } S.ezV += 6; S.yuz = 'mutlu'; S.yuzT = 1; y.cal('firlat', { guc: .35 + .3 * g }); S0.P.at(3, S.x - 1, S.y + .6, .4, 0, 0, .35, 1.5, 7, '#fff2d0', { a: .8 }); for (let i = 0; i < 10; i++) toz(S.x - 2 + y.rnd() * 2, S.y + .2, -4 - 6 * y.rnd(), 1 + 3 * y.rnd(), 1.1); return; }
      const G = B ? AGIR : HAFIF; v -= G * si * dt * (si > 0 ? (B ? .62 : .80) : 1); if (B && si < .04) v += 3 * dt; v -= v * .085 * dt; if (B && si > .05 && !dag && S.t > 9) v -= 7 * dt;
      /* parmak çalışmazsa araç yokuşta yavaşlar, tepede kalır; ara sıra Bilbo iter */
      const bos = !dag && S.evre === 'yol' && S.t > 7 && (S.dokT > 3.6 || B && si > .05 && S.tut > 1.6), yor = bos ? (S.t > 58 ? 7.5 : S.saat % 7 < 1.3 ? 6 : .6) : 0; if (bos && si > -.05) v = max(yor, v - 9 * dt);
      if (bos && v < 2) { S.durak += dt; if (S.durak > .5 && S.durSoz < S.saat) { S.durSoz = S.saat + 5; y.cal('boing', { guc: .35 }); S.yuz = 'saskin'; S.yuzT = 1.2; for (let i = 0; i < 4; i++) toz(S.x - 3, S.y + .8, -3, 1, .7); if (!y.oto) { if (B) elKaldir(y, ''); else y.el([[MV.en * .5, MV.boy * .72]], { tur: 'tut', sure: 1.2 }); } } } else S.durak = 0;
      const vm = dag ? 26 : S.evre === 'dur' ? 0 : bos ? yor : B && si > .05 && S.t > 9 ? 5.5 : VMIN + y.yardim * .8; if (v < vm) v = min(vm, v + (dag ? 15 : 13) * dt); if (S.evre === 'dur') { v = min(v + 10 * dt, max(0, S.bitis + 15.8 - S.x) * 1.6); if (v < .35) v = 0; } const vx = VMAX + min(3, S.dizi) * 1.2; if (v > vx) v = kar(v, vx, 4 * dt);
      const nx = S.x + v / l * dt, hy = h(nx), by = S.y + v * si * dt - .5 * G * dt * dt; S.vx = v / l;
      const uc = S.K.some(k => nx >= k.a - .15 && S.x < k.a + .5); if (uc || by > hy + .0005 && !B && S.evre !== 'dur' || by > hy + .22) { S.yer = 0; S.hava = 0; S.vy = v * si; if (uc) { if (!B && S.dokT < 1.7 + .7 * y.yardim && S.tut2 > .25) { S.vy = max(S.vy, 8.6); S.vx = max(S.vx, 14.5); S.kanat = 1; S.gec = 1; y.cal('firlat', { guc: .5 }); } else { S.vy = min(S.vy, 2.5); S.vx = min(S.vx, 7.5); } } S.y = by; S.kalkX = nx; S.enH = 0; y.cal('hop', { guc: .5 + .02 * v }); for (let i = 0; i < 5; i++) toz(S.x - 2.4, S.y + .3, -S.vx * .1 - 1, 1.5, 1); }
      else S.y = hy; S.x = nx;
      if (S.dagVar && S.x >= S.agiz.x - .3 && S.evre === 'yol') return firlat(y);
    } else {
      S.hava += dt; S.suzul = max(0, (S.suzul || 0) - dt); const G = B ? AGIR + 2 : S.suzul > 0 ? 9 : S.kanat ? 14.5 : HAFIF; if (B) S.kanat = 0; S.vy -= G * dt; if (S.kanat) S.vy = max(S.vy, -15); S.x += S.vx * dt; S.y += S.vy * dt; const hy = h(S.x); S.enH = max(S.enH, S.y - hy); S.enHava = max(S.enHava || 0, S.hava);
      if (S.dagVar && S.x >= S.agiz.x - 1 && S.evre === 'yol') return firlat(y);
      if (S.y <= hy) kon(y, hy);
    }
  }
  function kon(y, hy) {
    const e = eg(S.x), l = Math.hypot(1, e), v = Math.hypot(S.vx, S.vy), vt = (S.vx + S.vy * e) / l, a1 = Math.atan2(S.vy, S.vx), a2 = Math.atan(e), d = abs(a1 - a2), vn = max(0, -(S.vy - S.vx * e) / l), hv = S.hava; S.y = hy; S.yer = 1; S.kanat = 0; const esik = (S.t < 16 ? .50 : [.42, .37, .33][min(2, y.kademe)]) + .10 * y.yardim; if (S.gun) S.gun.push([+hv.toFixed(2), +(d * 57.3).toFixed(0), +v.toFixed(1), +(a2 * 57.3).toFixed(0), S.bas]);
    S.ezV -= min(9, vn * .55); S.pitV += (a2 - a1) * -1.2; if (hv < .22) { S.vx = max(VMIN, vt) / l; return; }
    if (d <= esik && hv > .32 && S.dokT < 2.8 && !(S.aceleT > y.t && S.aceleT < y.t + 2)) { const yeni = min(VMAX + 3, max(vt, v * .94) * 1.08 + .5); S.vx = yeni / l; S.dizi++; S.iyi++; S.dolu = max(S.dolu, .6); S.coskun = 1; y.say(min(5, 1 + S.dizi), v0.set(S.x, S.y + 2.5, 0)); y.basari(); kusursuz(y); }
    else { const k = d > .75 ? .78 : .9; S.vx = max(10, vt * k) / l; if (S.dizi && d > .45) { S.dizi = 0; S.turbo = 0; } const sert = kis(vn / 14, 0, 1);
      if (d > .8 && vn > 7) { S.yer = 0; S.vy = S.vx * e + vn * .26; S.hava = 0; S.kusur++; S.sersem = S.saat + .8; sacil(y, y.kademe > 0 ? 2 : 1); (S.aceleT > y.t && S.aceleT < y.t + 2 || y.tokezle()); y.cal('boing', { guc: .6 + .4 * sert }); if (S.fz.animAd !== 'carp') { S.yuz = 'saskin'; S.yuzT = .9; } if (window.KAMERA) KAMERA.it(3); } else y.cal('inis', { guc: .3 + .4 * sert });
      const n = 5 + sert * 9 | 0; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; toz(S.x + s * (1 + y.rnd()), S.y + .3, s * (3 + 5 * y.rnd()) + S.vx * .3, 1 + 3 * y.rnd(), .9 + sert * .8); } }
  }
  function kusursuz(y) {
    const P = S0.P, n = min(S.dizi, 6); y.cal('ding', { nota: n + 1 }); y.cal('inis', { guc: .4 }); if (S.dizi >= 3) { if (!S.turbo) y.cal('fuu', { guc: .8 }); S.turbo = 1; }
    P.at(3, S.x, S.y + .6, .5, 0, 0, .45, 1.5, 8.5, '#fff2b0', { a: .9, ek: .5 }); P.at(1, S.x, S.y + 1, .4, 0, 0, .35, 5, 9, '#ffd25a', { a: .7, ek: 1 }); for (let i = 0; i < 12; i++) { const a = PI * (.08 + .84 * i / 11), v = 9 + 5 * y.rnd(); P.at(i % 3 ? 2 : 5, S.x, S.y + .5, .8, cos(a) * v + S.vx * .65, sin(a) * v * .8, .55 + .3 * y.rnd(), 1.1, .3, i % 2 ? '#fff3b8' : '#ffc93c', { su: 2.5, g: 8, vr: 5 }); }
    for (let i = 0; i < 6; i++) toz(S.x - 1 - i * .6, S.y + .3, -4 - 3 * y.rnd(), 2 + 2 * y.rnd(), 1.1); if (S.dizi % 3 === 0) { S.yuz = 'mutlu'; S.yuzT = 1.4; S.sevinT = 1.1; y.cal(y.rnd() < .5 ? 'feza_sevin' : 'bilbo_hav', { guc: .8 }); }
  }
  function kurtar(y, k) { // kanyona düşünce dipteki toz rüzgârı hop diye yukarı üfler
    S.yer = 0; S.vy = 15 + min(6, (k.y - S.y) * .6); S.vx = max(6, (k.b + 7 - S.x) / 2); S.suzul = 1.7; S.hava = 0; S.dusus++; S.sersem = S.saat + 1.6; hataSay('yarik'); for (let i = 0; i < 3; i++) S0.P.at(3, k.a, k.y + .6, 1.8, 0, 0, .4 + i * .2, 1.5, 5, '#ff7a2a', { a: .9 }); if (S.dusus > 1) sacil(y, 3 + min(2, y.kademe)); S.dizi = 0; S.turbo = 0; (S.aceleT > y.t && S.aceleT < y.t + 2 || y.tokezle()); y.cal('fuu'); y.cal('boing', { guc: .7 }); S.yuz = 'saskin'; S.yuzT = 1; for (let i = 0; i < 18; i++) toz(S.x + (y.rnd() - .5) * 5, S.y - 2 - y.rnd() * 3, (y.rnd() - .5) * 5, 12 + 12 * y.rnd(), 1.5); }
  /* yanardağın ağzından büyük uçuş: 4,3 sn */
  function firlat(y) {
    const T = 4.3; S.evre = 'ucus'; S.uT = 0; S.uSure = T; S.x0 = S.x; S.y0 = S.y; S.x1 = S.inis.x + 9; S.y1 = h(S.x1); S.yer = 0; S.hava = 0; S.of = 0; S.ofV = 0; y.cal('firlat'); y.cal('patla', { guc: .5 }); S0.P.at(1, S.x, S.y + 1, .4, 0, 0, .6, 6, 16, '#ffd9a0', { ek: 1, a: .9 }); for (let i = 0; i < 22; i++) toz(S.x - y.rnd() * 3, S.y, (y.rnd() - .7) * 12, 3 + 10 * y.rnd(), 1.8); if (window.KAMERA) KAMERA.it(4); S.yuz = 'mutlu'; S.yuzT = 9; S.sevinT = 4; y.cal('feza_sevin'); y.soyle('mars_3', { oncelik: 1 });
    for (let i = 0; i < 26; i++) { const u = .10 + i / 25 * .78; tas(kar(S.x0, S.x1, u), kav(u) + 1.6 + 3.3 * sin(u * 12), i % 9 === 4 ? 1 : 0); } }
  function bulutlar() { for (let i = 0; i < 34; i++) { const u = (i + .5) / 34, r = Math.random; S0.P.at(0, S.agiz.x + 5 + u * (S.inis.x - S.agiz.x - 8), S.agiz.y - 7.5 - (i % 3) * 2.6 + r() * 1.4, -1 - (i % 4) * 2, r() - .5, 0, 13, 8, 12 + 4 * r(), ['#e6f4ff', '#c3d8ff', '#a9b8f6'][i % 3], { r: r() * .5, a: .96 }); } }
  const kav = u => kar(S.y0, S.y1, u) + 60 * u * (1 - u);
  function ucus(y, dt) {
    S.uT += dt; if (!S.agirC && S.uT > 1.5) { S.agirC = 1; ZAMAN.yavas(.5, 1.5); S.sevinT = 3; y.cal('bilbo_sevin'); } const u = min(1, S.uT / S.uSure), kap = MV.yum(0, .12, u) * MV.yum(1, .88, u); S.ofV += ((S.bas ? -3.5 : S.dokT < S.uT ? 3.5 : 6) - S.of) * 26 * dt - S.ofV * 7.5 * dt; S.of += S.ofV * dt; const ex = S.x, ey = S.y; S.x = kar(S.x0, S.x1, u); S.y = kav(u) + S.of * kap; S.vx = (S.x - ex) / dt; S.vy = (S.y - ey) / dt; S.hava += dt;
    if (u >= 1) { S.evre = 'yol2'; S.yer = 1; S.y = h(S.x); S.dizi = max(2, S.dizi); S.vx = 19; S.ezV = -7; kusursuz(y); y.say(1, v0.set(S.x, S.y + 2, 0)); S.sevinT = 2; } }

  function toz(x, y, vx, vy, b) { const r = Math.random; S0.P.at(0, x, y, .6 + r() * 1.4, vx, vy, .55 + .5 * r(), .7 * b, (1.8 + 1.3 * r()) * b, r() < .5 ? '#ffc896' : '#f3a06c', { su: 3.2, r: r() * 6, vr: (r() - .5) * 3, g: -1.2, a: .85 }); }

  /* ---------- dersler ve işaretler: altın halka = burada yap, turuncu halka = dikkat ----------
     Ders: oyun yavaşlar, el doğru hareketi gösterir, çocuk yapınca sürer (ilk 2 oyun; kaya dersi kademeyle yeni gelince de). */
  const DERS_SN = { bas: 3.5, birak: 4, yarik: 4.5, inis: 2.5, kaya: 4 };
  function hataSay(ad) { S.drH[ad] = (S.drH[ad] || 0) + 1; if (S.drH[ad] >= 2 && S.drN < 2) { S.drN++; S.drH[ad] = 0; S.drS[ad] = 0; S.drZor = ad; } }
  /* kaldırmayı gösteren el: basılı başlar, sözdeki "kaldır/bırak" anında yukarı kalkar, halka dağılır, el havada kalır */
  function elKaldir(y, soz) { const cs = window.ANLATICI && soz && ANLATICI.sure(soz) || 0, sure = kis(cs * (soz === 'mars_birak' ? .5 : .66) / .58, 1.7, 3.4); S.elK = 0; S.elSure = sure; const H = S; if (window.ARAYUZ && ARAYUZ.el) ARAYUZ.el(() => { const u = kis((H.elK / sure - .56) / .14, 0, 1); return [[MV.en * .5, MV.boy * (.72 - .13 * u * (2 - u))]]; }, { tur: 'firlat', sure, tekrar: 1 }); return sure; }
  function dersler(y, dt) { // dt: gerçek süre
    const P = S0.P, k = S.K.find(k => k.a > S.x - 1 && k.a < S.x + 34), kaya = S.R.find(r => r.v && r.var && r.x > S.x && r.x < S.x + 26);
    if ((S.halT -= dt) < 0) { S.halT = .42; const hal = (x, yy, rk, vx, b) => P.at(3, x, yy, 2.8, (vx || 0) * S.yav, 0, .6, b || 1.4, (b || 1.4) * 2.6, rk, { a: 1 });
      if (k) { hal(k.a - .4, k.y + .8, '#ff7a2a'); hal(k.b + .4, k.y + .4, '#ff7a2a'); hal(k.a - 6.5, h(k.a - 6.5) + 1.4, '#ffd23f'); } if (kaya) hal(kaya.x, kaya.y, '#ff7a2a', kaya.vx, 2.6);
      if (!S.yer && S.kanat && S.vy < 2 && S.evre === 'yol') { let x = S.x, q = S.y, v = S.vy; for (let i = 0; i < 50 && q > h(x); i++) { v = max(-15, v - 14.5 * .05); x += S.vx * .05; q += v * .05; } if (eg(x) < -.08) hal(x, h(x) + .6, '#ffd23f'); } }
    if (y.evre === 'goster' || S.evre !== 'yol' || S.dagVar && S.x > S.dagX || y.bitmis) { S.dr = null; S.yav = 1; return; }
    S.elK += dt; if (k && k.a - S.x < 15 && !S.yarSoz && !S.dr && window.ANLATICI && !((S.acemi || S.drZor === 'yarik') && !S.drS.yarik)) { S.yarSoz = 1; ANLATICI.dikkat('mars'); }
    const e = eg(S.x), tepe = S.yer && e > .03 && eg(S.x + 3.2) < e * .62 + .02, el = sn => y.el([[MV.en * .5, MV.boy * .72]], { tur: 'tut', sure: sn });
    if (!S.dr) { const ara = S.saat - S.drT; let a = null;
      if (S.acemi || S.drZor) { if (!S.drS.bas && S.t < 14 && S.yer && !S.bas && eg(S.x + 2) < -.14) a = 'bas'; else if (!S.drS.birak && S.bas && S.yer && S.t < 30 && (S.drS.bas && tepe || S.tut > 2 && e > .05)) a = 'birak';
        else if (!S.drS.yarik && k && k.a - S.x < 13 && k.a - S.x > 3 && S.yer && (S.bas || S.dokT > .9)) a = 'yarik'; else if (!S.drS.inis && ara > 8 && !k && S.atla > 1 && !S.yer && S.kanat && !S.bas && S.vy < -5 && S.y - h(S.x) < 6 && eg(S.x + 3) < -.1) a = 'inis'; }
      if (!a && kaya && !S.drS.kaya && (S.acemi || !KAYA_G[y.kademe] || S.drZor === 'kaya') && ara > 5 && S.yer && kaya.x - S.x < 13) a = 'kaya';
      if (a && S.drTop < 12) { S.dr = a; S.drS[a] = 1; S.dt = 0; S.elT = 0; S.drB = S.bas; S.drZor = 0; S.drG = 0; if (a === 'kaya') KAYA_G[y.kademe] = 1; const s = 'mars_' + a; if (a === 'yarik') S.yarSoz = 1; if (window.ANLATICI && ANLATICI.var(s)) y.soyle(s, { oncelik: 2, hemen: true, omur: 1.5 }); } }
    if (S.dr) { const a = S.dr; S.dt += dt; S.drTop += dt; S.yav = yak(S.yav, a === 'inis' ? .16 : .05, 14, dt); if ((S.elT -= dt) < 0) { if (a === 'bas' || a === 'inis') { S.elT = 1.5; el(1.3); } else S.elT = elKaldir(y, 'mars_' + a) + .25; }
      if (S.bas) S.drG = 1; const oldu = a === 'bas' || a === 'inis' ? S.bas : !S.bas && S.drG;
      if (oldu || S.dt > DERS_SN[a]) { S.dr = null; S.yav = 1; S.drT = S.saat; y.elBitir(); if (oldu) { S.drH[a] = 0; y.cal('ding', { nota: 5 }); S.coskun = 1; S.sevinT = .8; P.at(1, S.x, S.y + 2, .6, S.vx, 0, .5, 4, 10, '#ffe27a', { a: .8, ek: 1 }); P.at(3, S.x, S.y + 2, .8, S.vx, 0, .5, 2, 9, '#ffd23f', { a: .9 }); if (a === 'birak') { S.dolu = max(S.dolu, .8); S.dokT = 0; S.zorla = 1; } if (a === 'yarik') { S.tut2 = .6; S.dokT = 0; S.dolu = max(S.dolu, .7); S.vx = max(S.vx, 12); } } } } else S.yav = 1;
    /* yuvarlanan kaya yaklaşırken parmağı kaldırmak aracı üstünden sektirir */
    if (kaya && S.yer && S.basO && !S.bas && kaya.x - S.x < 13) { S.yer = 0; S.hava = .02; S.vy = 13; S.vx = max(S.vx, 12); S.kanat = 1; S.y += .06; S.ezV += 6; y.cal('firlat', { guc: .45 }); S.drH.kaya = 0; } S.basO = S.bas;
  }
  const KAYA_G = [0, 0, 0];

  /* ---------- taşlar, hortum, kayalar ---------- */
  function topla(y, dt) {
    const T = S.T, ax = S.x, ay = S.y + 2, R = (S.t < 14 ? 2.55 : S.evre === 'ucus' ? 1.5 : 2.25 + .5 * y.yardim) * (S.dokT > 4 ? .35 : 1) * (S.saat < S.sersem ? .3 : 1) * (S.aceleT > y.t && S.aceleT < y.t + 2 ? .62 : 1), M = S0.tas; let n = 0; const sag = S.kx + 60, sol = S.kx - 30;
    for (let i = 0; i < TAS; i++) { const t = T[i]; if (!t.v) continue; const dx = t.x - ax, dy = t.y - ay; let o = t.buyuk ? .92 : .56;
      if (!t.c && dx * dx + dy * dy * .9 < R * R * (t.gom || S.kanat || S.t < 14 || S.evre === 'ucus' ? 1 : .36) && (!t.gom || S.tut > (S.t < 14 ? 0 : .3))) { t.c = .001; if (t.gom) for (let j = 0; j < 3; j++) toz(t.x, t.y, -3 + j * 3, 5, .6); }
      if (t.c) { t.c += dt * 6.5; t.x += (ax - t.x) * min(1, t.c * .30); t.y += (ay - t.y) * min(1, t.c * .30); if (t.c >= 1) { t.v = 0; const k = (t.buyuk ? 3 : 1) * (S.dizi > 1 && S.evre !== 'ucus' ? 2 : 1); S.alinan += k; y.say(k, v0.set(ax, ay + 1, 0)); S0.P.at(2, ax + 1, ay + .8, 1, S.vx * .8, 2, .3, 2.4, .4, '#fff6c0', { vr: 6 }); S0.P.at(3, ax + 1, ay + .8, 1, S.vx * .9, 0, .28, .6, 2.6 * (t.buyuk ? 1.8 : 1), '#ffd23a', {}); if (t.buyuk) { S.coskun = 1; S.sevinT = .9; } continue; } o *= 1 - t.c * .45; }
      if (t.x < sol) { t.v = 0; continue; } if (t.x > sag) continue; const s = S.saat * 2.4 + t.f; e0.set(.25, s, .18); q0.setFromEuler(e0); v1.set(t.x, t.y + (t.gom ? 0 : sin(s * 1.3) * .14), t.gom && !t.c ? 1.7 : 0); s0.setScalar(o); m4.compose(v1, q0, s0); M.setMatrixAt(n++, m4); if ((i + (S.saat * 3 | 0)) % 7 === 0 && Math.random() < .03) S0.P.at(2, t.x + .3, t.y + .4, .8, 0, 0, .5, .3, 1.3, '#fffbe0', { r: .3 }); }
    M.count = n; M.visible = n > 0; M.instanceMatrix.needsUpdate = true;
    /* toz hortumu */
    const H = S.H.find(q => q.x > S.kx - 24); S0.hor.g.visible = !!H && H.x < S.kx + 50; if (H) { S0.hor.uS.value = S.saat * 1.6; S0.hor.g.position.set(H.x, h(H.x) - .2, -2.3); H.t = max(0, H.t - dt); S0.hor.g.scale.set(1.15, 1.1 + .05 * sin(S.saat * 3), 1.15); if (Math.random() < dt * 14) toz(H.x + (Math.random() - .5) * 3, h(H.x) + .4, (Math.random() - .5) * 7, 1.5, 1); if (H.v && S.evre === 'yol' && abs(S.x - H.x) < 2 && S.y < h(H.x) + 7) { H.v = 0; S.evre = 'hortum'; S.hor = H; S.hT = 0; S.hY = S.y; S.yer = 0; y.cal('fuu'); S.yuz = 'saskin'; S.yuzT = .8; S.sevinT = 0; if (S.bilgiN < 1) { S.bilgiN = 1; S.soz = 2.5; S.sozA = 'mars_1'; } } }
    /* yuvarlanan kayalar: üstüne konunca poff, yandan çarpınca boing */
    const K = S0.rul; let kn = 0; for (const r of S.R) { if (!r.v) continue; if (r.x > S.kx + 42) continue; if (r.x < S.kx - 26) { r.v = 0; continue; } if (!r.var) { r.var = 1; r.y = h(r.x) + 5; } r.vx = kar(r.vx, -4.5 - eg(r.x) * 5, dt * 1.5); r.x += r.vx * dt; r.vy -= 26 * dt; r.y += r.vy * dt; const yy = h(r.x) + r.r; if (r.y < yy) { if (r.vy < -4) { r.vy *= -.42; toz(r.x, yy - r.r, 0, 1, .9); y.cal('yuvarlan', { guc: .3 }); } else r.vy = max(0, eg(r.x) * r.vx); r.y = yy; } r.a -= r.vx * dt / r.r;
      const dx = r.x - S.x, dy = r.y - S.y - .8; if (abs(dx) < 3.5 && dy < 2 && dy > -2.8 && S.evre === 'yol') { r.v = 0; for (let i = 0; i < 12; i++) toz(r.x, r.y, (Math.random() - .3) * 14, 7 * Math.random(), 1.1); const ust = !S.yer && S.vy < 3; y.cal('patla', { guc: .6 }); if (ust) { S.vy = 10; S.vx += 1.5; for (let i = 0; i < 3; i++) tas(r.x + 3 + i * 2, r.y + 3 + i * .9); S.coskun = 1; S.sevinT = .8; y.basari(); } else { S.vx *= .5; S.vy = 5; S.yer = 0; S.dusus++; S.sersem = S.saat + 1.1; hataSay('kaya'); S0.P.at(1, (r.x + S.x) / 2 + 1, S.y + 1.5, 1.8, 0, 0, .35, 2, 7, '#fff0b0', { a: 1, ek: 1 }); S0.P.at(3, (r.x + S.x) / 2 + 1, S.y + 1.5, 1.8, 0, 0, .4, 1, 5, '#ff7a2a', { a: .9 }); if (S.dusus > 1) sacil(y, 2); S.hava = 0; S.ezV -= 6; S.dizi = 0; S.turbo = 0; (S.aceleT > y.t && S.aceleT < y.t + 2 || y.tokezle()); y.cal('boing'); S.yuz = 'saskin'; S.yuzT = 1; if (window.KAMERA) KAMERA.it(4); } continue; }
      e0.set(.3, .4, r.a); q0.setFromEuler(e0); s0.setScalar(r.r); m4.compose(v1.set(r.x, r.y, 0), q0, s0); K.setMatrixAt(kn++, m4); if (kn > 7) break; } K.count = kn; K.visible = kn > 0; K.instanceMatrix.needsUpdate = true;
  }
  /* süs kayaları: dünya x'inden türetilir, saklanmaz */
  function sus() { const K = S0.kaya, hs = n => { const v = sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }; let n = [0, 0]; const b = Math.floor((S.kx - 34) / 3.1); if (b === S.susB && !S.susY) return; S.susB = b; S.susY = 0; for (let i = b; i < b + 32; i++) { const r = hs(i), u = hs(i + 500); if (u < .22) continue; const x = i * 3.1 + r * 2.4, arka = hs(i + 90) < .80, t = r < .5 ? 0 : 1, dag = S.dagVar && x > S.agiz.x - 4 && x < S.inis.x + 4; if (dag || x < -30 || S.K.some(k => x > k.a - 2 && x < k.b + 2)) continue; const o = arka ? .45 + 1.5 * u * u : .22 + .25 * u, z = arka ? -4.2 - 7.5 * hs(i + 33) : 1.9 + .3 * r; e0.set(0, r * 6, (r - .5) * .4); q0.setFromEuler(e0); s0.set(o * (1 + .4 * hs(i + 7)), o * (t ? 1.35 : .95), o); m4.compose(v1.set(x, h(x) + o * .28, z), q0, s0); const m = K[t]; if (n[t] < KAYA) m.setMatrixAt(n[t]++, m4); } for (const k of S.K) if (k.b > S.kx - 34 && k.a < S.kx + 70) for (let i = 0; i < 10; i++) { const sg = i < 5, u = hs(i * 7 + k.a | 0), t = i % 2, o = .7 + .75 * u, x = sg ? k.a + .25 + .5 * u : k.b - .25 - .5 * u, z = [2.5, 1.1, -1.5, -5, -9][i % 5]; if (n[t] >= KAYA) continue; e0.set(u * 2, u * 6, sg ? -.5 : .5); q0.setFromEuler(e0); s0.set(o * 1.1, o, o); m4.compose(v1.set(x, k.y + (sg ? .5 : -.1) - .75 - (i % 3) * .55, z), q0, s0); K[t].setMatrixAt(n[t]++, m4); } K.forEach((m, t) => { m.count = n[t]; m.instanceMatrix.needsUpdate = true; }); }

  /* törende araçtan inip bayrağın yanında zıplarlar */
  function yolcu(y) { const A = S0.A; for (const [k, x, o] of [[y.k.feza, .12, 2.4], [y.k.bilbo, -1.66, 2]]) if (k) { A.gov.add(k.grup); k.grup.position.set(x, 1.72, 0); k.grup.rotation.set(0, PI / 2 - .42, 0); k.grup.scale.setScalar(o); } }
  function inis(y, dt) { S.in += dt; [y.k.feza, y.k.bilbo].forEach((k, i) => { if (!k) return; const u = kis((S.in - i * .22) / .75, 0, 1), a = S.inB[i], x = S.bitis + (i ? 25.2 : 22.8), g = k.grup, hz = h(x); g.position.set(kar(a.x, x, u), kar(a.y, hz, u) + 14 * u * (1 - u), kar(a.z, .4, u)); g.rotation.set(0, kar(1.15, i ? -.15 : .15, u), 0); k.duygu('mutlu'); k.anim(u < 1 ? 'mars_kollar' : i ? 'sevin1' : 'sevin4'); if (u >= 1 && !S['kn' + i]) { S['kn' + i] = 1; for (let j = 0; j < 5; j++) toz(x, hz + .2, (j - 2) * 3, 1.5, .8); y.cal('hop'); } k.guncelle(dt, 0, 0); }); }

  /* ---------- üç bölüm, kemerler, robot dost ---------- */
  function bolumler(y, dt) {
    const en = KAMERA.boyut(0).en, AR = S0.arka, k1 = S.x > S.b1 && S.x < S.b2 ? 1 : 0, k2 = S.x > S.b2 ? 1 : 0; S.uK = yak(S.uK, k1, 1.1, dt); S.uD = yak(S.uD, k2, 1.1, dt); AR.uK.value = S.uK; AR.uD.value = S.uD; const ek = x => .5 + (x - S.kx) * .42 / en; AR.duvar.bas = kis(ek(S.b1 + 6), -.4, 1.3); AR.duvar.son = S.b2 > 9e4 ? 1.4 : kis(ek(S.b2 + 6), -.4, 1.4);
    let n = 0; for (const x of S.KE) { if (x < S.kx - 32 || x > S.kx + 42 || n > 1) continue; const m = S0.kem[n++]; m.visible = true; m.position.set(x, h(x) - .5, 0); if (!S['ic' + x] && abs(S.x - x) < 1.5) { S['ic' + x] = 1; y.cal('fuu', { guc: .6 }); S.coskun = 1; S.sevinT = max(S.sevinT, .7); } } while (n < 2) S0.kem[n++].visible = false;
    /* robot dost: 34. sn'de yukarıdan gelir, el sallar, yanımızda uçup taş bırakır */
    /* ikinci sürpriz: alacakaranlıkta dost geri gelir, aracın çevresinde takla atıp yıldız halkaları bırakır (taş vermez) */
    if (S.t > 51 && S.t < 60 && S.rob >= 13 && !S.rob2 && S.evre === 'yol' && !y.bitmis) { S.rob2 = .001; S.rx = S.x - 16; S.ry = S.y + 5; S.halka = .9; y.cal('uydu'); }
    if (S.rob2 && S.rob2 < 9) { S.rob2 += dt; const t = S.rob2, g = S0.rob.g, git = t > 7.2, a = t * 2.5 - 2.4; S.rx = yak(S.rx + S.vx * dt, S.x + (git ? 6 + (t - 7.2) * 16 : 6.6 * cos(a)), 5, dt); S.ry = yak(S.ry, S.y + (git ? 6 + (t - 7.2) * 11 : 4.6 + 2.4 * sin(a * 2 + .6)), 5, dt); g.visible = true; g.position.set(S.rx, S.ry, git ? 1 : 4.2 * sin(a)); g.rotation.set(0, .5 * sin(a), -t * (git ? 1 : 5)); if (git) g.rotation.z = -.4; g.scale.setScalar(1.15); S0.rob.guncelle(S.saat);
      S0.P.at(2, S.rx, S.ry, g.position.z, S.vx * .8, -1, .6, .9, .2, t % .3 < .15 ? '#fff6c0' : '#8ff0ff', { vr: 5 }); if ((S.halka -= dt) < 0 && !git) { S.halka = 1.25; S0.P.at(3, S.x + 1, S.y + 3, 1, S.vx, 0, .6, 2, 9, '#8ff0ff', { a: .8 }); S0.P.at(5, S.rx, S.ry, 1, S.vx, 4, .8, 1.4, .4, '#ffd23f', { vr: 6 }); y.cal('ding', { guc: .4 }); } if (t > .9 && !S.rob2S) { S.rob2S = 1; S.yuz = 'saskin'; S.yuzT = .8; S.sevinT = 5.5; y.cal('bilbo_hav'); } if (t > 7.2 && !S.rob2G) { S.rob2G = 1; y.cal('fuu', { guc: .5 }); } return; }
    const R = S0.rob; if (S.t > 34 && !S.rob && S.evre === 'yol' && !S.dagVar && !y.bitmis) { S.rob = .001; S.rx = S.x + 22; S.ry = S.y + 14; S.birak = 1.6; y.cal('uydu'); y.soyle('mars_4'); } R.g.visible = !!S.rob && S.rob < 13; if (!R.g.visible) return; S.rob += dt; const t = S.rob, git = t > 10.5, hx = S.x + (git ? 9 + (t - 10.5) * 12 : 8.6 + 1.4 * sin(t * 1.1)), hy = git ? S.y + 8 + (t - 10.5) * 9 : max(S.y * .5 + h(S.x + 8) * .5, h(S.x + 8)) + 7.2 + .7 * sin(t * 2.3); S.rx = S.rx + S.vx * dt; S.rx = yak(S.rx, hx, 2.4, dt); S.ry = yak(S.ry, git ? hy : min(hy, S.ky + S.kb * .5 - 4.6), 3.4, dt); const g = R.g; g.position.set(S.rx, S.ry, .8); const tak = t > 4.4 && t < 5.4 ? (t - 4.4) * 2 * PI : 0; g.rotation.set(0, -.25 + .3 * sin(t * .9), .12 * sin(t * 2.1) - .10 - tak); g.scale.setScalar(1.25); R.guncelle(S.saat);
    if (t > 1 && !S.robS) { S.robS = 1; S.yuz = 'saskin'; S.yuzT = .9; S.sevinT = 2.2; y.cal('bilbo_hav'); y.cal('kutla', { guc: .4 }); } if (t < 10 && (S.birak -= dt) < 0) { S.birak = 1.05; tas(S.rx + 7, S.ry - .6, t > 8.6 ? 1 : 0); S0.P.at(2, S.rx, S.ry - 1, 1, S.vx, -2, .4, .5, 2.2, '#fff6c0', { vr: 5 }); y.cal('ding', { guc: .4 }); }
  }

  /* ---------- aracı çiz ---------- */
  function cizArac(y, dt) {
    const A = S0.A, e = kis(eg(S.x), -.9, .9), hv = !S.yer, hedef = hv ? kis(Math.atan2(S.vy, max(6, S.vx)) * .62 + (S.bas ? -.10 : .06), -.6, .6) : Math.atan((h(S.x + 2) - h(S.x - 2)) / 4);
    S.pitV += (hedef - S.pit) * (hv ? 40 : 190) * dt - S.pitV * (hv ? 9 : 17) * dt; S.pit += S.pitV * dt; S.ezV += (-S.ez * 210 + (S.yer && S.bas ? -62 : 0)) * dt - S.ezV * 11 * dt; S.ez = kis(S.ez + S.ezV * dt, -.62, .45);
    A.g.position.set(S.x, S.y, 0); A.g.rotation.set(0, -YAWA + S.donus, 0); const c = cos(S.pit), s = sin(S.pit), cy = cos(YAWA); A.gov.rotation.z = S.pit; A.gov.position.y = S.ez * .8 + (S.yer ? .035 * sin(S.saat * 31) * min(1, S.vx / 16) : 0) + .1; const kb = 1 + S.ez * .22; A.gov.scale.set(1 / Math.sqrt(kb), kb, 1);
    S.tek -= S.vx * dt / A.r * (S.yer ? 1 : 1.25); for (let i = 0; i < 6; i++) { const lx = A.tw[i % 3], px = lx * c, py = lx * s; const T = S.ty[i], hed = S.evre === 'hortum' ? py - .3 : max(h(S.x + px * cy) - S.y + A.r * .98, py + (hv ? .10 : .55)); T.v += ((hv ? py + .14 : min(hed, py + 1.75)) - T.y) * 420 * dt - T.v * 25 * dt; T.y += T.v * dt; if (!hv) T.y = max(T.y, hed - .05); A.teker(i, px, T.y, S.tek); const z = i < 3 ? 1.12 : -1.12, bx = (i % 3 === 1 ? -.95 : lx * .52), gy = 1.62; A.kolla(i, bx * c - gy * s, bx * s + gy * c + S.ez * .8, px, T.y, z); } A.kolla(6, -1.1 * c - 1.6 * s, -1.1 * s + 1.6 * c + S.ez * .8, 1.1 * c - 1.6 * s, 1.1 * s + 1.6 * c + S.ez * .8, 1.14); A.kolla(7, -1.1 * c - 1.6 * s, -1.1 * s + 1.6 * c + S.ez * .8, 1.1 * c - 1.6 * s, 1.1 * s + 1.6 * c + S.ez * .8, -1.14); A.bitir();
    /* kanatlar, anten, gözler */
    const ac = hv && S.hava > .12 ? 1 : 0; S.kanV += (ac - S.kan) * 130 * dt - S.kanV * 13 * dt; S.kan += S.kanV * dt; const cir = hv ? sin(S.saat * 13) * .10 : 0; A.KN[0].rotation.set(kar(1.25, -.42 + cir, S.kan) * 1, .25, 0); A.KN[1].rotation.set(-kar(1.25, -.42 + cir, S.kan) * 1, -.25, 0); for (const k of A.KN) k.scale.setScalar(kar(.55, 1.12, kis(S.kan, 0, 1.2)));
    const iv = (S.vy0 - S.vy) * .02; S.vy0 = S.vy; S.anV += (-S.anA * 120 + (S.ezV * 2.2) + S.vx * -1.1) * dt - S.anV * 5 * dt; S.anA = kis(S.anA + S.anV * dt, -.6, .6); A.an[0].rotation.z = .28 + S.anA * .5; A.an[1].rotation.z = .10 + S.anA; A.an[2].rotation.z = .10 + S.anA * 1.4; A.flama(S.saat, kis(S.vx / 18, .2, 1));
    A.kafa.rotation.set(0, kar(-.35, -.15, S.kan), kis(-S.pit * .5 + S.ezV * .03, -.3, .3)); A.kafa.position.y = 3.02 + S.ez * .3; A.yuz(dt, hv ? .10 : .16, hv ? kis(S.vy * .02, -.22, .22) : -.05, S.turbo || S.coskun > .4 ? 1 : 0); S.coskun = max(0, S.coskun - dt * .9);
    /* yolcular */
    const f = y.k.feza, b = y.k.bilbo; S.yuzT -= dt; if (S.in) { inis(y, dt); return; } f.duygu(S.yuzT > 0 ? S.yuz : hv && S.hava > .3 ? 'mutlu' : S.bas ? 'odak' : 'normal'); if (b) b.duygu(S.yuzT > 0 ? S.yuz : hv ? 'mutlu' : 'normal'); S.sevinT = max(0, S.sevinT - dt); const kal = S.sevinT > 0 || hv && S.hava > .75; S.vF.gaz = S.bas ? 1 : 0; S.vF.sars = S.yer ? min(1, S.vx / 22) : .15; S.vF.don = kis(S.pitV * .2, -.4, .4); f.anim(kal ? 'mars_kollar' : 'surus', S.vF); if (b) b.anim(kal || hv ? 'mars_kollar' : 'mars_yolcu', S.vF); const zp = -S.ez * .55; f.grup.position.y = 1.72 + max(0, zp) * .6; if (b) b.grup.position.y = 1.78 + max(0, zp); if (S.in) return; f.guncelle(dt, 0, 0); if (b) b.guncelle(dt, 0, 0);
  }
  function efektler(y, dt) {
    const P = S0.P, r = Math.random; S.ses += dt; if (window.SES && SES.surekli && !y.bitmis) { SES.surekli('motor', { guc: S.yer ? .22 + .2 * S.bas : .10, hiz: .75 + S.vx / 28 }); if (!S.yer) SES.surekli('ruzgar', { guc: min(.5, S.hava * .4), hiz: 1 }); }
    if (S.yer && r() < dt * (6 + S.vx * 1.2)) toz(S.x - 2.6 - r(), S.y + .2, -S.vx * .22 - r() * 2, .8 + 2 * r() + S.vx * .06, .45 + S.vx * .026); if (S.yer && S.bas && r() < dt * 40) P.at(6, S.x - 2.5, S.y + .3, 1.4, -S.vx * .2 - 6 * r(), 3 + 5 * r(), .5, .22, .10, '#ffb478', { g: 22 });
    if (S.bas && S.evre !== 'dur') { const c = cos(S.pit), s = sin(S.pit), ax = S.x - 3.05 * c - 2.2 * s, ay = S.y - 3.05 * s + 2.2 * c; P.at(1, ax, ay, .9, S.vx * .72 - 5 * r(), S.vy * (S.yer ? 0 : .7) - s * 4, .20, 2.5 + r(), .5, r() < .5 ? '#ff8a2a' : '#ffc84a', { ek: 1, a: .9 }); P.at(6, ax, ay, 1, S.vx * .6 - 7 * r(), (r() - .5) * 3, .22, .9, .1, '#fff0a8', { ek: .3 }); }
    if (S.vx > 17 && r() < dt * (S.vx - 14) * .8) P.at(4, S.x + 16 + r() * 6, S.y - 1 + r() * 9, -4, -14, 0, .30, 4, 7, '#fff4e0', { a: .38, en: 1.5 }); if (S.turbo && r() < dt * 55) { P.at(r() < .4 ? 5 : 2, S.x - 3.2, S.y + 1.6 + r() * 1.2, -.4, S.vx * .25 - 3 * r(), 2 * (r() - .5), .55, 1.1, .2, ['#ffd23a', '#ff8a1e', '#ff5fa8', '#fff3b8'][r() * 4 | 0], { vr: 6 }); P.at(1, S.x - 3.2, S.y + 1.8, -.5, S.vx * .4, 0, .3, 2.4, .5, '#ff9a3a', { ek: 1, a: .5 }); }
    if (!S.yer && S.hava > .25) { S.izS += dt; if (S.izS > .03) { S.izS = 0; P.at(1, S.x - 2.7, S.y + 2.8 + S.kan * .8, .8, S.vx * .15, 0, .55, .55, .05, S.aks > .5 ? '#bfe6ff' : '#fff0d0', { ek: .6, a: .7 }); } }
    P.guncelle(dt);
  }
  /* kamera: yönü sabit; hafif kayar ve geri çekilir */
  function kamera(y, dt, an) {
    const zem = h(S.x + 6), yuk = max(0, S.y - zem), hz = S.evre === 'ucus' ? 1.34 : S.dagVar && S.x > S.dagX + 20 && S.x < S.agiz.x ? 1.25 : kis(1 + yuk * .030 + max(0, S.vx - 14) * .008, 1, 1.32); S.kz = an ? hz : yak(S.kz, hz, 1.6, dt); const boy = 16.4 * S.kz, D = boy / (2 * Math.tan(14 * PI / 180)), o = MV.en / MV.boy, en = boy * max(o, 1.15);
    const hx = S.x + (S.evre === 'dur' ? 1.6 : en * (S.evre === 'yol2' ? .10 : .20)), hy = max(S.y * .68 + (zem + 1) * .32 + 1.9, S.y - boy * (S.evre === 'ucus' ? .07 : .20)); S.kx = an ? hx : S.x + yak(S.kx - S.xo, hx - S.x, 3, dt); S.xo = S.x; S.ky = an ? hy : yak(S.ky, hy, 5.2, dt); S.kb = boy;
    KA[0] = S.kx; KA[1] = S.ky + D * .115; KA[2] = D; KB[0] = S.kx; KB[1] = S.ky; KB[2] = 0; KH.sure = 0; KAMERA.hedef(KH);
  }
  const KA = [0, 0, 0], KB = [0, 0, 0], KH = { konum: KA, bak: KB, sure: 0 };

  if (window.HAREKET) {
    const el = (hh, t, g) => { const s = sin(t * 9), c = sin(t * 9 + 1.2); hh.lx = .55 + .1 * s; hh.rx = .55 + .1 * c; hh.ly = .78 + .12 * s * g; hh.ry = .78 + .12 * c * g; hh.lz = .1; hh.rz = .1; };
    const otur = hh => { hh.alz = hh.arz = .85; hh.aly = hh.ary = -.42; hh.alp = hh.arp = -.3; hh.alx = .12; hh.arx = -.12; hh.ky = -.06; };
    HAREKET.ekle('mars_kollar', { sure: 1, dongu: true, gec: .16, f(hh, p, t) { otur(hh); el(hh, t, 1); hh.gpit = -.10; hh.bpit = -.12; hh.gul = 1; hh.cene = .6; hh.kas = .5; hh.kulak = .9 + .2 * sin(t * 16); hh.kuyruk = sin(t * 14); hh.brol = .08 * sin(t * 4); } });
    HAREKET.ekle('mars_yolcu', { sure: 1.2, dongu: true, gec: .2, f(hh, p, t, v) { otur(hh); const s = v.sars || 0; hh.lx = hh.rx = .30; hh.ly = hh.ry = -.30; hh.lz = hh.rz = .75; hh.gpit = .10 + .02 * sin(t * 11) * s; hh.bpit = -.10 + .04 * sin(t * 9) * s; hh.brol = .07 * sin(t * 3); hh.kulak = .35 + .45 * s + .15 * sin(t * 17) * s; hh.kuyruk = sin(t * 9); hh.gul = .8; hh.cene = .28; } });
  }

  YER.tanim('mars', {
    renk: { perde: '#e0703a', gok: '#f7c9a0' }, muzik: 'mars', karakter: ['feza', 'bilbo'], sure: 78, hedefler: k => { const L = MARS_H[k] || MARS_H[0], b = UZAY.bayrak.zor, z = MV.kis(b != null ? b : KAYIT.yer('mars').zor, -2, 6), c = 1 + z * (z < 0 ? .06 : .015); return L.map((h, i) => i ? Math.round(h * c) : h); },
    async kur(y) {
      if (!window.MARS || !MARS.arka) await MV.betik('src/yer_mars_2.js'); hal(); await MV.nefes(3); S0.arka = await MARS.arka(y.grup); await MV.nefes(3);
      const iz = new Uint8Array(256 * 4), izT = new THREE.DataTexture(iz, 256, 1); izT.wrapS = THREE.RepeatWrapping; izT.magFilter = izT.minFilter = THREE.LinearFilter; izT.needsUpdate = true; S0.iz = iz; S0.izT = izT; const U = S0.U = { uIz: { value: izT }, uArac: { value: 0 }, uIzA: { value: 1.2 }, uIzB: { value: 4.25 }, uSaat: { value: 0 }, uOk: { value: 1 }, uGol: { value: new THREE.Vector3(0, 0, 1) }, uAks: S0.arka.uA, uTohum: { value: 0 }, uB1: { value: 1e5 }, uB2: { value: 1e5 }, uDagX: { value: 1e5 } }; zeminKur(y, U); await MV.nefes(3);
      const A = S0.A = MARS.arac(); y.grup.add(A.g); await MV.nefes(3); const f = y.k.feza, b = y.k.bilbo; for (const [k, x, o] of [[f, .12, 2.4], [b, -1.66, 2.0]]) if (k) { A.gov.add(k.grup); k.grup.position.set(x, 1.72, 0); k.grup.rotation.set(0, PI / 2 - .42, 0); k.grup.scale.setScalar(o); }
      const tg = MARS.tasG(), tm = S0.tas = new THREE.InstancedMesh(tg, MARS.tasM(), TAS); tm.count = 0; tm.frustumCulled = false; y.grup.add(tm); MV.konturEkle(tm, 5.5); S0.kaya = []; const km = MARS.kayaM(S0.arka.uA, S0.arka.uK, S0.arka.uD); for (const [t, a, bb] of [[4, 1.25, .8], [9, .85, 1.05]]) { const g = MARS.kayaG(t, a, bb), m = new THREE.InstancedMesh(g, km, KAYA); m.frustumCulled = false; m.count = 0; y.grup.add(m); MV.konturEkle(m, 3); S0.kaya.push(m); await MV.nefes(3); }
      const rm = S0.rul = new THREE.InstancedMesh(MARS.kayaG(17, 1, 1), km, 8); rm.count = 0; rm.frustumCulled = false; y.grup.add(rm); MV.konturEkle(rm, 5); S0.P = MARS.parcacik(y.grup, 260); S0.hor = MARS.hortum(); y.grup.add(S0.hor.g); S0.on = MARS.on(y.grup); { const k = MARS.kemer(S0.arka.uK, S0.arka.uD); S0.kem = [0, 1].map(() => { const m = new THREE.Mesh(k.g, k.m); m.visible = false; m.frustumCulled = false; MV.konturEkle(m, 5); y.grup.add(m); return m; }); S0.rob = MARS.dost(A.gm); S0.rob.g.visible = false; y.grup.add(S0.rob.g); } S0.dost = []; if (window.DEKOR) try { const e = (d, o) => { d.grup.scale.setScalar(o); d.grup.visible = false; y.grup.add(d.grup); S0.dost.push(d); }; e(DEKOR.bayrak({ tur: 'feza' }), 1.9); e(DEKOR.sonda({}), 1.5); } catch (err) { UZAY.hata('mars süs', err); }
      if (!S0.sis) { S0.sis = 1; UZAY.sistem('mars_arka', { sira: 61, guncelle(dt) { if (YER.simdi && YER.simdi.ad === 'mars' && S) { S0.arka.guncelle(SAHNE.kamera, dt, S.ky); S0.on.guncelle(SAHNE.kamera, S.aks); } } }); }
    },
    basla(y) {
      hal(); { let n = 9; try { n = KAYIT.yer('mars').oyun || 0; } catch (e) {} S.acemi = n < 2; } yolcu(y); S.fz = y.k.feza; S.vF = { gaz: 0, sars: 0, don: 0 }; S.ty = []; for (let i = 0; i < 6; i++) S.ty.push({ y: .86, v: 0 }); S.kanV = 0; S.anA = 0; S.anV = 0; S.vy0 = 0; S.yuzT = 0; S0.P.temizle(); S0.iz.fill(0); S0.izT.needsUpdate = true; S0.U.uTohum.value = Math.floor(y.rnd() * 50); S0.arka.uA.value = 0;
      dugum(-80, 5, 0); dugum(-6, 5.4, 0); dugum(5, 5.6, 0); dugum(18, 0, 0, { cukur: 1 }); for (let i = 0; i < 3; i++) { const x = 9.5 + i * 2.6; tas(x, h(x) + .35); S.T[S.tn - 1].gom = 1; } S.x = -3; S.y = h(-3); S.xo = S.x; S.vx = VMIN; uret(y); S.sure = 56; if (y.buyukBasla) { S.t = 52; S.uD = 1; S.b2 = -200; S.b1 = -300; } S0.arka.uD.value = S.uD; S0.arka.uK.value = 0; S0.arka.duvar.bas = S0.arka.duvar.son = 1.3;
      KAMERA.kur({ fov: 28, konum: [0, 5, 36], bak: [0, 4, 0], yay: 2, enAz: { en: 19, boy: 10 }, yakin: 1, uzak: 400 }); kamera(y, .016, true); zeminGun(true); S.susY = 1; sus(); cizArac(y, 1 / 60);
    },
    goster(y) { S.el = 0; },
    gosterBitti(y) { if (!GIRDI.p.basili) S.bas = 0; },
    guncelle(y, dt) {
      if (!S || !(dt > 0)) return; dersler(y, dt); dt *= S.yav; S.saat += dt; if (S.sonra && y.t > S.sonra) { S.bas = 0; S.sonra = 0; } const G = y.evre === 'goster';
      if (G) { const e = eg(S.x + 1); S.bas = e < -.04 && S.yer ? 1 : 0; S.el = (S.el || 0) - dt; if (S.bas && S.el <= 0) { S.el = 9; y.el([[MV.en * .5, MV.boy * .72]], { tur: 'tut', sure: 1.6 }); if (y.ilk) y.soyle('mars_yap', { oncelik: 1 }); } }
      else S.t += dt;
      if (S.t > S.sure && !S.dagIste) S.dagIste = 1; uret(y); sur(y, dt); kamera(y, dt); zeminGun(); sus(); cizArac(y, dt); if (S.evre !== 'dur') topla(y, dt); else { S0.tas.count = 0; }
      /* iz */ const c = ((Math.floor(S.x * 4) % 256) + 256) % 256; S0.iz[c * 4] = S.yer ? 255 : 0; for (let i = 1; i < 5; i++) S0.iz[((c + i) % 256) * 4] = 0; S0.izT.needsUpdate = true; const U = S0.U; U.uArac.value = S.x; U.uB1.value = S.b1; U.uB2.value = S.b2; U.uDagX.value = S.dagVar ? S.dagX : 1e5; bolumler(y, dt); { const yk = S.y - h(S.x); U.uGol.value.set(S.x, .62 / (1 + yk * .10), 3.1 + yk * .10); } U.uSaat.value = S.saat; U.uOk.value = yak(U.uOk.value, S.x < 125 ? 1 : .7, 1, dt);
      efektler(y, dt);
      /* bitişte bekleyen bayrak ve eski sonda (sevinince zıplar) */
      for (let i = 0; i < S0.dost.length; i++) { const d = S0.dost[i]; d.grup.visible = !i && !!S.dagVar && S.kx > S.bitis - 40; if (!d.grup.visible) continue; const x = S.bitis + (i ? 27 : 20), z = -2.6 - i; d.grup.position.set(x, h(x) + (i ? 1.5 : -.1) + (S.kut ? abs(sin(S.saat * 7 + i)) * (i ? .8 : 0) : 0), z); if (d.guncelle) d.guncelle(dt); }
      /* gün batımı */ const gh = S.dagVar ? kis((S.x - S.dagX - 14) / 58, 0, 1) : 0; S.aks = yak(S.aks, gh, 2.5, dt); S0.arka.uA.value = S.aks; if (MV.ortam) MV.ortam.value.setRGB(1 - .20 * S.aks, 1 - .12 * S.aks, 1 + .02 * S.aks);
      if (S.kut && S.vx < .4 && !S.in) { S.in = .001; for (const k of [y.k.feza, y.k.bilbo]) if (k) y.grup.attach(k.grup); S.inB = [y.k.feza, y.k.bilbo].map(k => k && k.grup.position.clone()); }
      if (y.bitmis) return;
      if (S.soz > 0 && (S.soz -= dt) <= 0) y.soyle(S.sozA); 
      if (S.t > 23 && !S.balon) { S.balon = 1; S.bl = y.kesifBalonu(v0.set(S.x + 38, h(S.x + 38) + 8, 0)); if (S.bl) { S.bl.hiz.set(0, 0, 0); S.bl.grup.scale.multiplyScalar(1.6); S.blX = S.x + 38; } } if (S.bl && y._balon) { const g = S.bl.grup.position; S.blX += (S.x > S.blX - 7 ? S.vx * .86 : 2) * dt; g.x = S.blX; g.y = yak(g.y, max(h(S.blX), h(S.x), S.y - 1.5) + 4.6 + 1.0 * sin(S.saat * 1.6), 2, dt); if (abs(g.x - S.x) < 3.8 && abs(g.y - S.y - 2) < 4) { y.kesifAl(); S.bl = null; S.sevinT = 1.2; } else if (S.x > S.blX + 12) { y.balonSil(); S.bl = null; } }
      if (S.dagVar && !S.buyuk && S.x > S.dagX) { S.buyuk = 1; y.buyukAn(); y.soyle('mars_2', { oncelik: 1 }); } if (S.dagVar && !S.bulut && S.x > S.dagX + 45) { S.bulut = 1; bulutlar(); } if (S.dagVar && S.x > S.dagX + 14 && S.x < S.agiz.x) { S.gaz = (S.gaz || 0) - dt; if (S.gaz <= 0) { S.gaz = .09; S0.P.at(1, S.x - 3.2, S.y + 1.6, -.4, 2, -2, .35, 3, .6, '#ffb04a', { ek: 1, a: .8 }); } }
      if (S.evre === 'yol2' && S.x > S.bitis) { S.evre = 'dur'; S.durT = 0; } if (S.evre === 'dur') { S.durT += dt; if (S.vx < 6 && !S.kut) { S.kut = 1; S.sevinT = 99; S.yuz = 'mutlu'; S.yuzT = 99; y.cal('kutla'); const T = y.hedefler, n = y.sayac; y.bitti({ yildiz: n >= T[2] ? 3 : n >= T[1] ? 2 : 1, skor: n, bekle: 2 }); } }
      y.ilerle(!S.dagVar ? min(.8, S.t / S.sure * .8) : kis(.8 + .2 * (S.x - S.dagX) / (S.bitis - S.dagX), .8, 1));
    },
    parmak(y, o) { if (o.tur === 'bas') { if (abs(y.t - S.basT) < .7) S.aceleT = y.t + 1.2; S.basT = y.t; S.sonra = 0; S.bas = 1; if (S.yer) S.ezV -= 1.6; } else if (o.tur === 'birak') { if (y.t - S.basT < .2) S.sonra = y.t + .2; else S.bas = 0; } },
    oto(y, dt, kip) {
      const iyi = kip === 'iyi', K = S.oto = S.oto || { bek: 0, ist: 0, dur: 0, yan: 0 }; let is = 0; // ne yapmalı?
      if (S.evre === 'ucus') { const t = S.T.find(t => t.v && !t.c && t.x > S.x + 2 && t.x < S.x + 10); is = t && t.y < S.y + 1.8 ? 1 : 0; } else if (S.yer) is = eg(S.x + S.vx * .06) < -.05 ? 1 : 0; else { // havada: şimdi bassam inişe mi konarım?
        let x = S.x, yy = S.y, vy = S.vy; for (let i = 0; i < 60; i++) { vy -= (AGIR + 4) * .03; x += S.vx * .03; yy += vy * .03; if (yy <= h(x)) break; } const e = eg(x); is = e < -.16 && abs(Math.atan2(vy, S.vx) - Math.atan(e)) < (iyi ? .5 : .85) ? 1 : 0; if (S.hava < .34) is = 0; }
      if (S.K.some(k => S.x > k.a - 9 && S.x < k.b)) is = 0;
      if (S.durak > .5) K.it = .5; if ((K.it = (K.it || 0) - dt) > 0) { if (K.ist !== 1) { K.ist = 1; GIRDI.sanal('bas', MV.en * .5, MV.boy * .7); } K.yan = 0; return; }
      if (!iyi) { K.dur -= dt; if (K.dur < -7 - 6 * y.rnd()) K.dur = 1.6; if (K.dur > 0) is = K.ist2 || 0; if (is !== K.son) { K.son = is; K.yan = y.rnd() < .25 ? 1 : 0; K.bek = .28 + .16 * y.rnd(); } if (K.yan) { K.yan -= dt * 1.1; if (K.yan <= 0) K.yan = 0; else is = 1 - is; } if ((K.bek -= dt) > 0) return; K.ist2 = is; }
      if (is !== K.ist) { K.ist = is; GIRDI.sanal(is ? 'bas' : 'birak', MV.en * .5, MV.boy * .7); }
    },
    bitir(y) { S0.P.temizle(); if (MV.ortam) MV.ortam.value.setRGB(1, 1, 1); if (window.SES && SES.sustur) { SES.sustur('motor'); SES.sustur('ruzgar'); } },
    bosalt(y) { S0.arka.bosalt(); S0.on.bosalt(); S0.P.bosalt(); S0.hor.bosalt(); S0.izT.dispose(); S0.mat.dispose(); },
    bilgi(y) { return S ? { x: +S.x.toFixed(1), v: +S.vx.toFixed(1), mevre: S.evre, enHava: S.enHava, gun: S.gun, iyi: S.iyi, kusur: S.kusur, tas: S.alinan, dizi: S.dizi, hava: +S.hava.toFixed(2), bas: S.bas, in: S.in, dusus: S.dusus, ders: S.dr, kaya: S.R.some(q => q.v && q.x < S.x + 14 && q.x > S.x) } : {}; }
  });
  const MARS_H = [[1, 58, 85], [1, 60, 88], [1, 49, 92]];   // zorluk turundan sonra ölçüldü
})();
