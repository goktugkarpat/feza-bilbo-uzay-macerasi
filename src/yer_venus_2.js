/* Venüs'ün boyaları: resim defteri (tuvalde boyanır), toplu çizici, gökyüzü, yanardağlar, balon ve sepet. Sahibi: venus. yer_venus.js çağırır. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, MUR = '#2b1540', KEN = 2048;
  function tuval(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function doku(c, tekrar) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; if (tekrar) t.wrapS = THREE.RepeatWrapping; return t; }
  const rnk = (s, a) => { const n = parseInt(s.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const kar = (a, b, t) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), k = s => Math.round((x >> s & 255) + ((y >> s & 255) - (x >> s & 255)) * t); return '#' + (k(16) << 16 | k(8) << 8 | k(0) | 1 << 24).toString(16).slice(-6); };
  function dog(g, x0, y0, x1, y1, L) { const d = g.createLinearGradient(x0, y0, x1, y1); L.forEach((c, i) => d.addColorStop(i / (L.length - 1), c)); return d; }
  function isik(g, x, y, r, c, a) { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, rnk(c, a)); d.addColorStop(1, rnk(c, 0)); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); }
  /* ---------- pofuduk bulut: daire yığını, üç ton, yumuşak ışık ---------- */
  function bulutCiz(g, D, R, kalem) { // R: {isik, orta, golge, cizgi}
    const yol = (ek, dy) => { g.beginPath(); D.forEach(d => { g.moveTo(d[0] + d[2] + ek, d[1] + dy); g.arc(d[0], d[1] + dy, Math.max(1, d[2] + ek), 0, 7); }); };
    if (kalem) { yol(kalem, 0); g.fillStyle = R.cizgi; g.fill(); }
    g.save(); yol(0, 0); g.clip(); g.fillStyle = R.golge; g.fillRect(-2000, -2000, 5000, 5000);
    D.forEach(([x, y, r]) => { const d = g.createRadialGradient(x - r * .34, y - r * .42, r * .1, x - r * .08, y - r * .1, r * 1.02); if (kalem) { d.addColorStop(0, R.isik); d.addColorStop(.5, kar(R.isik, R.orta, .45)); d.addColorStop(.8, R.orta); d.addColorStop(1, rnk(R.golge, .0)); } else { d.addColorStop(0, rnk(R.isik, .9)); d.addColorStop(.35, rnk(kar(R.isik, R.orta, .5), .75)); d.addColorStop(1, rnk(R.orta, 0)); } g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    if (kalem) D.forEach(([x, y, r]) => { g.lineWidth = r * .09; g.lineCap = 'round'; g.strokeStyle = rnk('#ffffff', .5); g.beginPath(); g.arc(x, y, r * .8, -2.55, -1.7); g.stroke(); });
    g.restore();
  }
  const yildizYol = (g, x, y, r, ic, a) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = -PI / 2 + i * PI / 5 + (a || 0), k = i & 1 ? r * ic : r; g[i ? 'lineTo' : 'moveTo'](x + cos(q) * k, y + sin(q) * k); } g.closePath(); };
  const kutu = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function boyali(g, kalin, dolgu) { g.lineJoin = 'round'; g.lineWidth = kalin * 2; g.strokeStyle = MUR; g.stroke(); g.fillStyle = dolgu; g.fill(); }
  /* ---------- resim defteri ---------- */
  const TARIF = {
    bulutA: [560, 360, g => bulutCiz(g, [[130, 235, 88], [430, 240, 84], [215, 160, 108], [345, 170, 100], [285, 245, 108], [70, 275, 52], [495, 278, 48], [200, 280, 62], [380, 285, 60]], { isik: '#fffdf2', orta: '#ffe2a8', golge: '#eba56a', cizgi: '#8a3f4a' }, 7)],
    bulutB: [480, 340, g => bulutCiz(g, [[110, 210, 78], [360, 215, 88], [235, 140, 112], [230, 240, 82], [60, 250, 44], [420, 255, 42], [310, 262, 60], [150, 262, 56]], { isik: '#fffdf4', orta: '#ffe8b8', golge: '#efb07a', cizgi: '#8a3f4a' }, 7)],
    firtina: [560, 380, g => bulutCiz(g, [[125, 235, 92], [435, 235, 90], [205, 150, 104], [355, 145, 108], [280, 235, 120], [64, 285, 48], [500, 285, 46], [190, 300, 58], [375, 302, 60]], { isik: '#a99bff', orta: '#6a55c9', golge: '#34246f', cizgi: '#1d0f3d' }, 8)],
    uzakBulut: [760, 480, g => bulutCiz(g, [[190, 330, 110], [560, 330, 116], [300, 220, 130], [450, 200, 122], [380, 320, 150], [92, 392, 72], [668, 392, 72], [360, 116, 84], [280, 380, 92], [470, 384, 90]], { isik: '#ffffff', orta: '#f3e2da', golge: '#dcc2c4', cizgi: '#000000' }, 0)],
    yumusak: [420, 280, g => { [[120, 170, 100], [300, 165, 105], [210, 125, 115], [205, 180, 95]].forEach(d => isik(g, d[0], d[1], d[2], '#ffffff', .95)); }],
    huysuz: [260, 150, g => { // uykulu, huysuz: yarı kapalı göz, büzük ağız, dolgun yanak
      [-1, 1].forEach(s => { isik(g, 130 + s * 98, 108, 30, '#ff8fc0', .8); g.save(); g.translate(130 + s * 54, 66); g.beginPath(); g.ellipse(0, 0, 32, 34, 0, 0, 7); boyali(g, 5, '#fff'); g.save(); g.clip(); g.fillStyle = MUR; g.beginPath(); g.arc(-s * 5, 10, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-s * 5 - 6, 7, 5.5, 0, 7); g.fill(); g.fillStyle = '#8a76e6'; g.fillRect(-40, -40, 80, 40); g.restore(); g.strokeStyle = MUR; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-33, 0); g.quadraticCurveTo(0, 5, 33, 0); g.stroke(); g.restore(); });
      g.strokeStyle = MUR; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(114, 122); g.quadraticCurveTo(122, 112, 130, 120); g.quadraticCurveTo(138, 128, 146, 118); g.stroke(); }],
    esner: [260, 150, g => { g.strokeStyle = MUR; g.lineCap = 'round'; [-1, 1].forEach(s => { g.lineWidth = 9; g.beginPath(); g.arc(130 + s * 60, 44, 23, .25, PI - .25); g.stroke(); isik(g, 130 + s * 98, 96, 28, '#ff8fc0', .75); }); g.beginPath(); g.ellipse(130, 104, 27, 36, 0, 0, 7); boyali(g, 6, '#7a2450'); g.save(); g.clip(); g.fillStyle = '#ff7d96'; g.beginPath(); g.ellipse(130, 134, 24, 18, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#8fd8ff'; g.beginPath(); g.ellipse(218, 62, 6, 10, .2, 0, 7); g.lineWidth = 4; g.stroke(); g.fill(); }],
    sisik: [260, 150, g => { [-1, 1].forEach(s => { g.beginPath(); g.arc(130 + s * 78, 98, 44, 0, 7); g.lineWidth = 6; g.strokeStyle = rnk(MUR, .55); g.stroke(); g.fillStyle = dog(g, 0, 56, 0, 142, ['#ffb0d0', '#e0709f']); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(130 + s * 78 - 14, 78, 10, 6, -.5, 0, 7); g.fill(); g.strokeStyle = MUR; g.lineWidth = 10; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(130 + s * 62, 14); g.lineTo(130 + s * 30, 30); g.lineTo(130 + s * 62, 44); g.stroke(); }); g.beginPath(); g.arc(130, 106, 9, 0, 7); boyali(g, 5, '#7a2450'); }],
    saskin: [260, 150, g => { [-1, 1].forEach(s => { g.save(); g.translate(130 + s * 58, 64); g.beginPath(); g.ellipse(0, 0, 36, 38, 0, 0, 7); boyali(g, 5, '#fff'); g.strokeStyle = MUR; g.lineWidth = 6; g.beginPath(); for (let a = 0; a < 13; a += .3) g.lineTo(cos(a * s) * a * 2, sin(a * s) * a * 2); g.stroke(); g.restore(); }); g.fillStyle = '#8c2a4a'; g.beginPath(); g.ellipse(130, 126, 14, 17, 0, 0, 7); g.lineWidth = 7; g.strokeStyle = MUR; g.stroke(); g.fill(); }],
    mutlu: [260, 150, g => { g.strokeStyle = MUR; g.lineCap = 'round';[-1, 1].forEach(s => { g.lineWidth = 11; g.beginPath(); g.arc(130 + s * 58, 74, 24, PI * 1.12, PI * 1.88); g.stroke(); isik(g, 130 + s * 96, 104, 26, '#ff7a9a', .75); }); g.beginPath(); g.arc(130, 88, 26, .1, PI - .1); g.closePath(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#c23a5a'; g.fill(); }],
    parlama: [256, 256, g => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 127); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.5)'); d.addColorStop(.6, 'rgba(255,255,255,.13)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }],
    nokta: [64, 64, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 27, 0, 7); g.fill(); }],
    pof: [200, 200, g => bulutCiz(g, [[70, 118, 48], [132, 116, 46], [100, 76, 52], [102, 134, 46]], { isik: '#fffef6', orta: '#ffecc4', golge: '#f2bf90', cizgi: '#8a3f4a' }, 5)],
    duman: [200, 200, g => bulutCiz(g, [[70, 118, 50], [132, 116, 48], [100, 74, 54], [102, 134, 48]], { isik: '#ffd9b8', orta: '#c27a7a', golge: '#7a3a58', cizgi: '#000000' }, 0)],
    yildiz: [160, 160, g => { yildizYol(g, 80, 84, 68, .55); g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = MUR; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#f59a1c'; g.fillStyle = dog(g, 40, 20, 110, 150, ['#fff6b0', '#ffd23a', '#ffab1f']); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(62, 62, 13, 8, -.7, 0, 7); g.fill(); }],
    isilti: [128, 128, g => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i & 1 ? 9 : 60; g.lineTo(64 + cos(a) * r, 64 + sin(a) * r); } g.fill(); }],
    halka: [256, 256, g => { g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); }],
    ip: [16, 128, g => { g.fillStyle = MUR; g.fillRect(2, 0, 12, 128); g.fillStyle = '#e8b878'; g.fillRect(5.5, 0, 5, 128); }],
    simsek: [220, 520, g => { const P = [[120, 6], [52, 190], [104, 186], [40, 350], [96, 342], [70, 512], [186, 288], [130, 296], [196, 132], [136, 142], [176, 6]]; g.beginPath(); P.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 24; g.strokeStyle = 'rgba(160,120,255,.55)'; g.stroke(); g.lineWidth = 12; g.strokeStyle = MUR; g.stroke(); g.fillStyle = dog(g, 0, 0, 0, 520, ['#ffffff', '#fff3a0', '#ffd23a']); g.fill(); }],
    parasut: [340, 300, g => { g.strokeStyle = MUR; g.lineWidth = 5; [24, 122, 218, 316].forEach(x => { g.beginPath(); g.moveTo(x, 138); g.lineTo(170, 292); g.stroke(); }); g.beginPath(); g.moveTo(16, 140); g.bezierCurveTo(20, -26, 320, -26, 324, 140); [292, 218, 122, 48].forEach((x, i, L) => { g.quadraticCurveTo((x + (L[i - 1] || 324)) / 2 + 2, 108, i === 3 ? 48 : x, 140); }); g.quadraticCurveTo(32, 122, 16, 140); g.closePath(); boyali(g, 7, '#fff4e0'); g.save(); g.clip(); ['#ff5a4a', '#fff4e0', '#ff5a4a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); const x = [16, 122, 218][i], w = [122, 218, 324][i]; g.moveTo(170, 0); g.bezierCurveTo(x - 6, 20, x, 90, x, 160); g.lineTo(w, 160); g.bezierCurveTo(w, 90, w + 6, 20, 170, 0); g.fill(); }); g.fillStyle = dog(g, 40, 0, 330, 60, ['rgba(255,255,255,.35)', 'rgba(255,255,255,0)', 'rgba(90,20,80,.35)']); g.fillRect(0, 0, 340, 200); g.restore(); }],
    sonda: [330, 260, g => { // tombul küçük uzay aracı: iki güneş kanadı, çanak, tek ışık
      [-1, 1].forEach(s => { g.save(); g.translate(165 + s * 108, 150); g.rotate(s * .1); g.strokeStyle = MUR; g.lineWidth = 12; g.beginPath(); g.moveTo(-s * 60, 0); g.lineTo(0, 0); g.stroke(); kutu(g, -44, -38, 88, 76, 12); boyali(g, 6, dog(g, -40, -40, 40, 40, ['#7fd6ff', '#2f7fe0', '#2a4fb0'])); g.strokeStyle = 'rgba(220,245,255,.75)'; g.lineWidth = 4; [-15, 15].forEach(x => { g.beginPath(); g.moveTo(x, -34); g.lineTo(x, 34); g.stroke(); }); g.beginPath(); g.moveTo(-40, 0); g.lineTo(40, 0); g.stroke(); g.restore(); });
      g.strokeStyle = MUR; g.lineWidth = 9; g.beginPath(); g.moveTo(165, 80); g.lineTo(165, 34); g.stroke(); g.beginPath(); g.ellipse(165, 40, 46, 18, 0, 0, PI); g.closePath(); boyali(g, 6, '#f7f3ff'); g.beginPath(); g.arc(165, 24, 11, 0, 7); boyali(g, 5, '#ff5a4a');
      g.beginPath(); g.ellipse(165, 154, 66, 70, 0, 0, 7); boyali(g, 7, dog(g, 110, 90, 220, 220, ['#fff7c8', '#ffd23a', '#f59a1c'])); g.save(); g.clip(); g.fillStyle = 'rgba(200,90,20,.35)'; g.beginPath(); g.ellipse(205, 200, 70, 60, 0, 0, 7); g.fill(); g.fillStyle = '#f7f3ff'; g.fillRect(90, 190, 160, 14); g.restore();
      g.beginPath(); g.arc(165, 146, 34, 0, 7); boyali(g, 5, dog(g, 140, 116, 190, 180, ['#c9fbff', '#4fc6ff', '#2a6fd0'])); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(152, 132, 11, 8, -.7, 0, 7); g.fill(); }],
    kabarcik: [240, 240, g => { const d = g.createRadialGradient(96, 88, 10, 120, 120, 104); d.addColorStop(0, 'rgba(255,250,190,.95)'); d.addColorStop(.45, 'rgba(255,170,50,.75)'); d.addColorStop(.85, 'rgba(240,80,30,.85)'); d.addColorStop(1, 'rgba(255,190,80,.95)'); g.beginPath(); g.arc(120, 120, 104, 0, 7); boyali(g, 6, d); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(120, 120, 82, -2.8, -1.8); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(170, 168, 8, 0, 7); g.fill(); }],
    carkSap: [150, 420, g => { kutu(g, 62, 40, 26, 300, 12); boyali(g, 6, dog(g, 62, 0, 88, 0, ['#fff6e0', '#ffffff', '#c9b6d8'])); g.save(); g.clip(); g.strokeStyle = '#ff5a8a'; g.lineWidth = 16; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(50, 60 + i * 40); g.lineTo(100, 34 + i * 40); g.stroke(); } g.restore(); }],
    cark: [360, 360, g => { const R = ['#ff5a8a', '#ffd23a', '#3ac6e8', '#8a5cf0', '#ff8a1e', '#5ccf7a']; for (let i = 0; i < 6; i++) { g.save(); g.translate(180, 180); g.rotate(i * PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(4, -160); g.quadraticCurveTo(118, -150, 92, -48); g.closePath(); boyali(g, 6, dog(g, 0, -160, 90, -30, [kar(R[i], '#ffffff', .55), R[i]])); g.beginPath(); g.moveTo(0, 0); g.lineTo(4, -160); g.quadraticCurveTo(30, -90, 92, -48); g.closePath(); g.fillStyle = rnk('#2b1540', .2); g.fill(); g.restore(); } g.beginPath(); g.arc(180, 180, 26, 0, 7); boyali(g, 6, '#fff4e0'); g.beginPath(); g.arc(174, 173, 9, 0, 7); g.fillStyle = '#fff'; g.fill(); }],
    cemberA: [620, 220, g => cember(g, PI, 2 * PI)], cemberO: [620, 220, g => cember(g, 0, PI)],
    kivrim: [420, 200, g => { // çizgi film rüzgârı: ucu kıvrılan şerit
      g.lineCap = 'round'; const P = []; for (let i = 0; i <= 60; i++) { const t = i / 60; if (t < .62) P.push([16 + t / .62 * 290, 150 - sin(t / .62 * PI * .5) * 6]); else { const a = (t - .62) / .38 * 5.2, r = 52 * (1 - (t - .62) / .38 * .62); P.push([306 + sin(a) * r, 144 - 52 + cos(a) * r]); } }
      const ciz = (w, c) => { g.strokeStyle = c; for (let i = 0; i < 60; i++) { g.lineWidth = w * (.12 + .88 * Math.pow(sin(PI * Math.min(1, .06 + i / 60 * .98)), .6)); g.beginPath(); g.moveTo(...P[i]); g.lineTo(...P[i + 1]); g.stroke(); } }; ciz(30, 'rgba(122,46,92,.75)'); ciz(18, '#ffffff'); }],
    ada: [620, 330, g => { // havada asılı kızgın kaya: çatlaklarında lav
      const P = [[24, 120], [70, 62], [170, 40], [300, 30], [430, 44], [545, 66], [600, 128], [586, 190], [500, 226], [452, 282], [380, 262], [318, 308], [246, 258], [168, 274], [112, 212], [44, 188]]; g.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % P.length], o = P[(i + P.length - 1) % P.length]; if (!i) g.moveTo((o[0] + p[0]) / 2, (o[1] + p[1]) / 2); g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); g.closePath(); boyali(g, 8, dog(g, 200, 20, 330, 310, ['#c46a5a', '#7d3350', '#3c1640'])); g.save(); g.clip(); g.fillStyle = 'rgba(255,190,130,.75)'; g.beginPath(); g.ellipse(300, 46, 290, 26, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(47,15,51,.28)'; [[150, 180, 70], [420, 190, 80], [300, 250, 60], [520, 140, 50]].forEach(a => { g.beginPath(); g.ellipse(a[0], a[1], a[2], 18, .1, 0, 7); g.fill(); });
      [[[120, 90], [170, 130], [150, 170], [210, 220]], [[330, 80], [300, 130], [360, 165], [330, 240]], [[500, 92], [470, 130], [505, 170]]].forEach(L => [[20, '#ff5a1e', .4], [11, '#ff8a2a', 1], [5, '#ffe48a', 1]].forEach(([w, c, o]) => { g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rnk(c, o); g.beginPath(); L.forEach(p => g.lineTo(...p)); g.stroke(); })); g.restore(); }],
    boru: [96, 560, g => { g.strokeStyle = MUR; g.lineWidth = 6; g.beginPath(); g.moveTo(48, 0); g.lineTo(48, 60); g.stroke(); kutu(g, 14, 40, 68, 504, 30); boyali(g, 7, dog(g, 14, 0, 82, 0, ['#d8d0ea', '#ffffff', '#ffffff', '#c9bfe2', '#9d8fc4'])); g.fillStyle = 'rgba(255,255,255,.9)'; kutu(g, 28, 70, 10, 420, 5); g.fill(); g.fillStyle = MUR; g.beginPath(); g.ellipse(48, 526, 24, 9, 0, 0, 7); g.fill(); }],
    gokkusagi: [720, 370, g => { ['#ff6a6a', '#ffa24a', '#ffe05a', '#7fdc7a', '#5ac3f5', '#a07af0'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 21; g.beginPath(); g.arc(360, 366, 345 - i * 19, PI, 2 * PI); g.stroke(); }); }],
    alev: [140, 240, g => { const y = (k, c) => { g.beginPath(); g.moveTo(70, 236); g.bezierCurveTo(70 - 74 * k, 200, 70 - 50 * k, 236 - 130 * k, 70, 236 - 226 * k); g.bezierCurveTo(70 + 50 * k, 236 - 130 * k, 70 + 74 * k, 200, 70, 236); g.fillStyle = c; g.fill(); }; y(1, '#ff6a1e'); y(.76, '#ffc02e'); y(.5, '#fffbd0'); }],
    kalp: [128, 128, g => { g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(-14, 62, 14, 6, 64, 38); g.bezierCurveTo(114, 6, 142, 62, 64, 112); g.fillStyle = '#ff6fae'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.stroke(); }],
    toz: [48, 48, g => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(24, 24, 20, 11, .5, 0, 7); g.fill(); }]
  };
  function cember(g, a, b) { const e = (w, c, dy) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(310, 110 + (dy || 0), 268, 72, 0, a, b); g.stroke(); }; g.lineCap = 'butt'; e(46, MUR); e(34, '#f59a1c'); e(24, '#ffd23a', -2); e(8, '#fffbd8', -7); }
  let defter = null;
  async function defterKur() {
    if (defter) return defter; const c = tuval(KEN, KEN), g = c.getContext('2d'), R = {}; let x = 4, y = 4, sat = 0;
    for (const ad of Object.keys(TARIF).sort((a, b) => TARIF[b][1] - TARIF[a][1])) {
      const [w, h, f] = TARIF[ad]; if (x + w + 8 > KEN) { x = 4; y += sat + 8; sat = 0; }
      g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g); g.restore(); R[ad] = [x / KEN, 1 - (y + h) / KEN, (x + w) / KEN, 1 - y / KEN, w / h]; x += w + 8; sat = Math.max(sat, h); await MV.nefes();
    }
    if (y + sat > KEN) MV.hata('defter taştı ' + (y + sat), 'venus'); return defter = { t: doku(c), R };
  }
  /* ---------- toplu çizici: bütün resimler tek çağrıda, ekleme sırasıyla. z yalnız balona göre ön/arka ---------- */
  class Toplu {
    constructor(d, n) {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      this.R = d.R; this.max = n; this.A = ['aP', 'aS', 'aU', 'aC'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); this.g = g; this.n = 0;
      this.ag = new THREE.Mesh(g, new THREE.ShaderMaterial({
        uniforms: { uT: { value: d.t } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: `attribute vec4 aP,aS,aU,aC; varying vec2 vU; varying vec4 vC; varying vec2 vS; void main(){ vU=mix(aU.xy,aU.zw,position.xy+.5); vC=aC; vS=aS.zw; float c=cos(aP.w),s=sin(aP.w); vec2 q=position.xy*aS.xy; q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+aP.xy; vec4 a=projectionMatrix*modelViewMatrix*vec4(q,0.,1.), b=projectionMatrix*modelViewMatrix*vec4(q,aP.z,1.); a.z=b.z/b.w*a.w; gl_Position=a; }`,
        fragmentShader: `uniform sampler2D uT; varying vec2 vU,vS; varying vec4 vC; void main(){ vec4 t=texture2D(uT,vU); if(t.a<.004) discard; t.rgb*=vC.rgb; t.rgb=mix(t.rgb,vec3(t.a),vC.a); t*=vS.x; t.a*=1.-vS.y; gl_FragColor=t; }`
      })); this.ag.frustumCulled = false; this.ag.renderOrder = 5;
    }
    sifir() { this.n = 0; }
    /* ad, x, y, z, en, boy(0=oran), dönme, saydamlık, ışık(0..1 toplamalı), renk[r,g,b], beyazlık */
    koy(ad, x, y, z, w, h, a, o, i, c, b) {
      if (this.n >= this.max || o <= .004) return; const r = this.R[ad], j = this.n++ * 4, A = this.A; if (!h) h = Math.abs(w) / r[4];
      let v = A[0].array; v[j] = x; v[j + 1] = y; v[j + 2] = z; v[j + 3] = a || 0; v = A[1].array; v[j] = w; v[j + 1] = h; v[j + 2] = o === undefined ? 1 : o; v[j + 3] = i || 0;
      v = A[2].array; v[j] = r[0]; v[j + 1] = r[1]; v[j + 2] = r[2]; v[j + 3] = r[3]; v = A[3].array; if (c) { v[j] = c[0]; v[j + 1] = c[1]; v[j + 2] = c[2]; } else v[j] = v[j + 1] = v[j + 2] = 1; v[j + 3] = b || 0;
    }
    bitir() { this.g.instanceCount = this.n; for (const a of this.A) { a.clearUpdateRanges && a.clearUpdateRanges(); a.addUpdateRange && a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; } }
  }
  /* ---------- gökyüzü: tam ekran; uH yükseklik (0 yüzey .. 1 bulutların üstü), uI ırmak hızı ---------- */
  function gok() {
    const u = { uH: { value: 0 }, uT: { value: 0 }, uO: { value: 1.33 }, uS: { value: 0 }, uP: { value: 0 }, uC: { value: 0 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: u, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,.9999,1.); }',
      fragmentShader: `varying vec2 v; uniform float uH,uT,uO,uS,uP,uC;
      float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return gr(p)*.55+gr(p*2.1+7.)*.28+gr(p*4.3+3.)*.17; }
      vec3 K(float h){ vec3 a=vec3(.541,.141,.200),b=vec3(.851,.282,.110),c=vec3(.929,.518,.180),d=vec3(.985,.740,.400),e=vec3(.930,.520,.560),f=vec3(.250,.170,.520);
        vec3 r=mix(a,b,smoothstep(0.,.16,h)); r=mix(r,c,smoothstep(.16,.42,h)); r=mix(r,d,smoothstep(.42,.75,h)); r=mix(r,e,smoothstep(.80,1.06,h)); return mix(r,f,smoothstep(1.06,1.34,h)); }
      void main(){ vec2 q=vec2((v.x-.5)*uO,v.y); float h=uH+(v.y-.45)*.34; vec3 c=K(h);
        float ust=smoothstep(.92,1.12,h);
        // akan bulut kuşakları (Venüs'ün bulutları gezegeni birkaç günde dolaşır): üç derinlik
        for(int i=0;i<3;i++){ float k=float(i), par=.045+.06*k; vec2 p=vec2(q.x*(1.5-.25*k)+uT*(.018+.022*k)+k*7.3, (q.y+uP*par)*(6.2-1.3*k)+k*3.1); float n=fb(p+vec2(fb(p*1.3)*.8,0.)); float b=smoothstep(.47,.60,n), kn=smoothstep(.50,.53,n)-smoothstep(.53,.60,n);
          vec3 t=mix(K(h+.16)*1.10+.05,vec3(1.,.93,.80),.10+.22*uH); c=mix(c,t,b*(.30+.10*k)*(1.-ust*.75)); c+=vec3(1.,.86,.6)*kn*.09*(1.-ust); }
        // yıldızlar yalnız en üstte
        { vec2 p=q*17.; vec2 i=floor(p); float s=hs(i); vec2 d=fract(p)-.5-(vec2(hs(i+3.),hs(i+9.))-.5)*.6; float l=length(d); float a=step(.62,s)*smoothstep(.11*s,.0,l)*(.6+.4*sin(uT*2.+s*40.)); c+=vec3(1.,.95,.85)*a*smoothstep(1.02,1.24,h); }
        // güneş: pusun ardında, yukarı çıktıkça netleşir
        vec2 g=q-vec2(.36*min(uO,1.3),.80); float r=length(g); c+=vec3(1.,.72,.34)*(exp(-r*4.2)*(.26+.38*uH)+exp(-r*15.)*(.25+.5*uH)); c=mix(c,vec3(1.,.985,.88),smoothstep(.078,.070,r)*(.30+.70*smoothstep(.5,.95,uH)));
        // ırmak: yukarıdan aşağı akan ışık telleri
        if(uS>.01){ float x=q.x*9.; float i=floor(x), s=hs(vec2(i,4.)); float t=fract(q.y*.55+uC*(.10+.05*s)+s*9.); float a=smoothstep(.5,.15,abs(fract(x)-.5))*smoothstep(0.,.25,t)*smoothstep(.62,.3,t); c=mix(c,vec3(1.,.97,.86),a*uS*.62*step(.30,s)); }
        c+=(hs(gl_FragCoord.xy)-.5)*.008; gl_FragColor=vec4(c,1.); }` }));
    m.frustumCulled = false; m.renderOrder = -20; return { ag: m, u };
  }
  /* ---------- yer resimleri ---------- */
  function rg(t) { return MV.rasgele(t); }
  const daire = (g, x, y, r, f) => { g.beginPath(); g.ellipse(x, y, r, r * .32, 0, 0, 7); g.fillStyle = f; g.fill(); };
  function dag(g, x, tepe, taban, y, en, R, r, lav) { // yanardağ: kavisli etek, sırt fırçaları, lav dereleri
    const E = [], kes = tepe, sol = [], sag = []; for (let i = 0; i <= 26; i++) { const t = i / 26, w = kes + (en - kes) * Math.pow(t, 1.75), j = (r() - .5) * 9 * (t > 0 && t < 1 ? 1 : 0); sol.push([x - w + j, y + (taban - y) * t]); sag.push([x + w + j, y + (taban - y) * t]); }
    g.beginPath(); g.moveTo(sol[0][0], sol[0][1]); g.quadraticCurveTo(x, y + 20, sag[0][0], sag[0][1]); sag.forEach(p => g.lineTo(p[0], p[1])); sol.slice().reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.save(); g.fillStyle = dog(g, x - en * .5, y, x + en * .6, taban, [R[0], R[1], R[2]]); g.fill(); g.clip();
    for (let i = 0; i < 46; i++) { const a = (r() * 2 - 1), t0 = r() * .5, t1 = t0 + .2 + r() * .4, X = t => x + a * (kes + (en - kes) * Math.pow(t, 1.75)), Y = t => y + (taban - y) * t; g.strokeStyle = a < -.1 ? rnk(R[3], .10 + r() * .16) : rnk(R[2], .16 + r() * .2); g.lineWidth = 5 + r() * 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(t0), Y(t0)); g.quadraticCurveTo(X((t0 + t1) / 2) + (r() - .5) * 20, Y((t0 + t1) / 2), X(t1), Y(t1)); g.stroke(); }
    if (lav) for (let i = 0; i < lav; i++) { const a = (i + .5) / lav * 1.5 - .75 + (r() - .5) * .2, son = .45 + r() * .5, P = []; for (let k = 0; k <= 22; k++) { const t = k / 22 * son; P.push([x + a * (kes * 1.1 + (en - kes) * Math.pow(t, 1.75)) + sin(k * .9 + i * 2) * 9 * (.4 + t), y + 8 + (taban - y) * t]); } [[26, '#ff5a1e', .35], [15, '#ff7a1e', 1], [7, '#ffd65a', 1]].forEach(([w, c, o]) => { g.strokeStyle = rnk(c, o); g.lineJoin = g.lineCap = 'round'; for (let k = 0; k < 22; k++) { g.lineWidth = w * (1.15 - k / 26); g.beginPath(); g.moveTo(...P[k]); g.lineTo(...P[k + 1]); g.stroke(); } }); }
    g.restore(); g.beginPath(); g.ellipse(x, y + 3, kes * 1.04, kes * .22, 0, 0, 7); g.fillStyle = '#ffb03a'; g.fill(); g.beginPath(); g.ellipse(x, y + 5, kes * .8, kes * .13, 0, 0, 7); g.fillStyle = '#fff0a0'; g.fill();
  }
  function uzakYer() { // uzak yanardağlar (pus içinde)
    const c = tuval(2048, 900), g = c.getContext('2d'), r = rg(11); [[330, 380, 58], [1500, 210, 92], [980, 520, 40], [1930, 480, 46], [60, 560, 36]].forEach(([x, y]) => isik(g, x, y, 260, '#ffb05a', .55));
    dag(g, 980, 40, 900, 520, 420, ['#b8553c', '#a2453c', '#8a3440', '#e08a55'], r, 2); dag(g, 1930, 46, 900, 480, 430, ['#b8553c', '#a2453c', '#86303e', '#e08a55'], r, 2); dag(g, 60, 36, 900, 560, 380, ['#b8553c', '#a2453c', '#86303e', '#e08a55'], r, 1);
    dag(g, 330, 58, 900, 380, 560, ['#a8483a', '#8f3a3c', '#74283c', '#e08050'], r, 3); dag(g, 1500, 92, 900, 210, 720, ['#a04338', '#86343a', '#6a243a', '#e07a4a'], r, 5);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = dog(g, 0, 380, 0, 900, ['rgba(230,110,50,0)', 'rgba(236,120,56,.75)']); g.fillRect(0, 0, 2048, 900); return doku(c);
  }
  function yakinYer() { // yakın tepeler, lav ırmağı ve göller
    const c = tuval(2048, 760), g = c.getContext('2d'), r = rg(23); isik(g, 420, 190, 280, '#ff9a3a', .6); isik(g, 1740, 260, 240, '#ff9a3a', .55);
    dag(g, 420, 64, 760, 200, 520, ['#7a2a40', '#5e1f3e', '#421538', '#c8543e'], r, 4); dag(g, 1740, 52, 760, 270, 470, ['#7a2a40', '#5e1f3e', '#421538', '#c8543e'], r, 3);
    g.beginPath(); g.moveTo(0, 760); for (let x = 0; x <= 2048; x += 32) g.lineTo(x, 520 - 46 * sin(x * .0061 + 1) - 26 * sin(x * .017) - r() * 8); g.lineTo(2048, 760); g.closePath(); g.save(); g.fillStyle = dog(g, 0, 440, 0, 760, ['#8a2f42', '#5a1c3c', '#3a1236']); g.fill(); g.clip();
    for (let i = 0; i < 60; i++) { const x = r() * 2048, y = 500 + r() * 240; g.fillStyle = rnk(i & 1 ? '#c8543e' : '#2f0f33', .16); g.beginPath(); g.ellipse(x, y, 40 + r() * 90, 7 + r() * 10, 0, 0, 7); g.fill(); }
    [[240, 640, 150], [980, 590, 190], [1560, 660, 170]].forEach(([x, y, w]) => { isik(g, x, y, w * 1.5, '#ff7a2a', .5); daire(g, x, y, w + 14, '#2f0f33'); daire(g, x, y, w, '#ff6a1e'); daire(g, x - 8, y - 4, w * .76, '#ffa52e'); daire(g, x - 18, y - 6, w * .42, '#ffe07a'); });
    g.strokeStyle = '#ff7a1e'; g.lineWidth = 24; g.beginPath(); g.moveTo(420, 500); g.bezierCurveTo(500, 620, 760, 560, 860, 592); g.stroke(); g.strokeStyle = '#ffd65a'; g.lineWidth = 9; g.stroke(); g.restore(); return doku(c);
  }
  function kayalik() { // kalkış kayalığı: yassı bazalt kubbeler, kızgın çatlaklar, eski kâşif aracı izi
    const c = tuval(2048, 620), g = c.getContext('2d'), r = rg(5); const K = (x, y, w, h, t) => { g.beginPath(); g.moveTo(x - w, 640); g.bezierCurveTo(x - w * 1.02, y + h * .1, x - w * .72, y, x - w * .3, y - 8); g.bezierCurveTo(x, y - 14, x + w * .5, y - 6, x + w * .78, y + h * .12); g.bezierCurveTo(x + w * 1.03, y + h * .3, x + w, 560, x + w * 1.02, 640); g.closePath(); g.lineWidth = 11; g.strokeStyle = MUR; g.stroke(); g.save(); g.fillStyle = dog(g, x - w * .3, y, x + w * .4, y + 330, ['#c2604a', '#7e3048', '#43173c']); g.fill(); g.clip(); g.fillStyle = 'rgba(255,190,110,.55)'; g.beginPath(); g.ellipse(x - w * .18, y - 4, w * .7, 20, 0, 0, 7); g.fill();
      for (let i = 0; i < 16; i++) { g.fillStyle = rnk(i % 3 ? '#2f0f33' : '#e88a5a', .2); g.beginPath(); g.ellipse(x + (r() * 2 - 1) * w, y + 40 + r() * 300, 30 + r() * 70, 9 + r() * 16, (r() - .5) * .3, 0, 7); g.fill(); }
      for (let i = 0; i < 4; i++) { let a = x + (r() * 2 - 1) * w * .8, b = y + 60 + r() * 120; const P = [[a, b]]; for (let k = 0; k < 6; k++) { a += (r() - .5) * 90; b += 20 + r() * 34; P.push([a, b]); } [[17, '#ff5a1e', .4], [9, '#ff8a2a', 1], [4, '#ffe48a', 1]].forEach(([q, cc, o]) => { g.lineWidth = q; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rnk(cc, o); g.beginPath(); P.forEach(p => g.lineTo(...p)); g.stroke(); }); } g.restore(); };
    K(160, 250, 330, 300); K(1880, 210, 360, 300); K(560, 380, 250, 200); K(1430, 370, 270, 200); K(1010, 330, 400, 260); return doku(c);
  }
  function resim(t) { // ekran biriminde, hep en arkada duran resim
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uT: { value: t }, uR: { value: new THREE.Vector4(1, 1, 1, 0) }, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=.9998*gl_Position.w; }', fragmentShader: 'uniform sampler2D uT; uniform vec4 uR; uniform float uA; varying vec2 v; void main(){ vec4 t=texture2D(uT,v); t.rgb=mix(t.rgb,uR.rgb*t.a,uR.a); gl_FragColor=t*uA; }' })); m.frustumCulled = false; return m;
  }
  /* ---------- rüzgâr şeridi: parmağın arkasında üç telli, ucu incelen parlak kurdele ---------- */
  function kurdele(N) {
    const T = 3, P = new Float32Array(N * 2 * T * 3), S = new Float32Array(N * 2 * T * 2), I = []; for (let t = 0; t < T; t++) for (let i = 0; i < N - 1; i++) { const a = (t * N + i) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(S, 2)); g.setIndex(I); g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.attributes.uv.setUsage(THREE.DynamicDrawUsage);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d=abs(v.x), w=fwidth(d)+.001; float a=1.-smoothstep(1.-w,1.,d), ic=1.-smoothstep(.72-w,.72,d); vec3 c=mix(vec3(.62,.30,.52),mix(vec3(.80,.97,1.),vec3(1.),v.y),ic); gl_FragColor=vec4(c,a*v.y*(.45+.5*ic)); }' }));
    m.frustumCulled = false; m.renderOrder = 9; return { ag: m, P, S, N, T, g };
  }
  /* ---------- balon kubbesi ve sepet (hacimli, boyalı) ---------- */
  function balon() {
    const kok = new THREE.Group(), pr = [], n = 34, R = 1.8, H = 3.5; for (let i = 0; i <= n; i++) { const t = i / n, a = t * PI; let r = t < .62 ? .40 + (R - .40) * Math.pow(sin(t / .62 * PI / 2), .92) : R * Math.sqrt(Math.max(0, 1 - Math.pow((t - .62) / .38, 2.05))); pr.push(new THREE.Vector2(Math.max(.001, r), t * H)); }
    const g = new THREE.LatheGeometry(pr, 96), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(x, z), k = 1 + .055 * (Math.abs(cos(a * 6)) - .55) * MV.yum(0, .5, y) * MV.yum(H, H - .3, y); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals();
    const u = { uIsi: { value: 0 }, uFlas: { value: 0 } };
    const kubbe = MV.parca(g, MV.boya({ isl: .55, yum: .10, r: 2, u, bas: 'float ys(vec2 p){ p.x=abs(p.x); vec2 a=vec2(.809,-.588),b=vec2(-.809,-.588); p-=2.*max(dot(p,a),0.)*a; p-=2.*max(dot(p,b),0.)*b; p.x=abs(p.x); p.y-=1.; vec2 n=vec2(.588*.52,.809*.52)-vec2(0.,1.); float h=clamp(dot(p,n)/dot(n,n),0.,1.); return length(p-n*h)*sign(p.y*n.x-p.x*n.y); }',
      desen: `float a=atan(p.x,p.z)/6.2831853*12.+.5, i=floor(a), f=fract(a), h=p.y/3.5, m=mod(i+12.,4.);
        c=m<.5?R(34.,184.,206.):m<1.5?R(255.,241.,207.):m<2.5?R(240.,66.,70.):R(255.,206.,58.);
        float ku=ks(.44,h)*(1.-ks(.64,h)); c=mix(c,mix(R(94.,60.,190.),R(126.,84.,224.),smoothstep(.44,.64,h)),ku);
        c=mix(c,R(255.,241.,207.),(ks(.425,h)-ks(.44,h))+(ks(.64,h)-ks(.655,h)));
        float s=ys(vec2((f-.5)*.94/.31,(h-.54)*3.5/.31)); c=mix(c,R(255.,214.,64.),(1.-ks(0.,s))*ku); c=mix(c,R(43.,21.,64.),(1.-ks(.045,abs(s-.03)))*ku*.8);
        { float e=min(f,1.-f), w=length(vec2(dFdx(p.x),dFdy(p.x)))/max(.25,length(p.xz))*2.+.004; c=mix(c,R(122.,52.,92.),(1.-smoothstep(.014,.014+w,e))*(1.-ku)*.85); c*=1.-.13*(1.-smoothstep(.0,.12,e)); } c*=.95+.09*gr(vec2(a*3.,p.y*2.2)); float k=1.-ks(.05,h); c=mix(c,R(120.,40.,60.),k);
        c+=vec3(1.,.62,.18)*uIsi*(1.-smoothstep(.0,.62,h))*.42; c=mix(c,vec3(1.),uFlas);` }), 5); kok.add(kubbe);
    kubbe.position.y = 2.42; return { kok, kubbe, u, R, H };
  }
  function sepet() {
    const s = new THREE.Group(), pr = [[.001, -.62], [.98, -.62], [1.10, -.52], [1.20, -.1], [1.30, .34], [1.18, .36], [1.08, -.1], [.96, -.44], [.001, -.46]].map(a => new THREE.Vector2(a[0], a[1])), g = new THREE.LatheGeometry(pr, 56);
    const o = MV.parca(g, MV.boya({ isl: .15, yum: .12, desen: `float a=atan(p.x,p.z)/6.2831853*30., s=floor((p.y+.62)*7.); float f=fract(a+mod(s,2.)*.5), y=fract((p.y+.62)*7.); c=mix(R(214.,134.,62.),R(246.,184.,96.),smoothstep(0.,.5,f)*smoothstep(1.,.5,f)); c=mix(c,R(140.,70.,48.),max(1.-smoothstep(.0,.16,min(y,1.-y)),1.-smoothstep(0.,.10,min(f,1.-f)))*.6); c*=.92+.12*gr(vec2(a,s*3.)); float b=ks(-.20,p.y)*(1.-ks(.06,p.y)); c=mix(c,R(94.,60.,190.),b); c=mix(c,R(255.,214.,64.),(1.-ks(.018,abs(abs(p.y+.07)-.13)))); ` }), 5); o.scale.z = .74; s.add(o);
    const k = MV.parca(new THREE.TorusGeometry(1.27, .105, 12, 56), MV.boya({ isl: .4, yum: .1, desen: 'float a=atan(p.x,p.y)*9.; c=mix(R(255.,150.,60.),R(224.,92.,40.),smoothstep(-.2,.2,sin(a+p.z*18.)));' }), 5); k.rotation.x = PI / 2; k.scale.y = .74; k.position.y = .36; s.add(k);
    const torba = new THREE.SphereGeometry(.2, 18, 12); torba.scale(1, 1.25, 1); [-1.22, 1.22].forEach((x, i) => { const t = MV.parca(torba, MV.boya({ isl: .1, yum: .12, renk: i ? '#ffcf6a' : '#ff8fb0', desen: 'c*=.9+.14*gr(p.xy*22.); c=mix(c,R(140.,70.,60.),(1.-ks(.02,abs(p.y-.15)))*.8);' }), 4); t.position.set(x, -.12, .35); s.add(t); }); return s;
  }
  window.VENUS2 = { defterKur, Toplu, gok, uzakYer, yakinYer, kayalik, resim, kurdele, balon, sepet, birak() { if (defter) { defter.t.dispose(); defter = null; } } };
})();
