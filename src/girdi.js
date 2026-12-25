/* Girdi: tek parmak. Sahibi: motor.
   GIRDI.p = {basili, x, y, bx, by, t, vx, vy}  px; b: başlangıç; t: basalı kaç sn; v: px/sn (bırakınca son hız kalır)
   GIRDI.dinle(f) → bırakma işlevi. Tek etkin dinleyici (son kuran). f(o): {tur:'bas'|'surukle'|'birak'|'dokun'|'kaydir', x, y, dx, dy, vx, vy, yon, sure}
     dx,dy: 'surukle'de son olaydan beri, 'birak/dokun/kaydir'da baştan beri. 'birak' her zaman gelir, ardından gerekirse 'dokun' ya da 'kaydir'. o paylaşılan nesnedir, saklama.
     dokun <.25 sn ve <14 px · kaydir: >50 px ve >350 px/sn
   Olaylar oyun adımının başında (sıra 10) dağıtılır. Düğme/bağlantı üstündeki dokunuşlar buraya gelmez.
   GIRDI.sanal(tur, x, y): 'bas'|'surukle'|'birak' aynı yoldan; ayrıca 'dokun' (bas+bırak) ve sanalKaydir(yon) */
(function () {
  'use strict';
  var p = { basili: false, x: 0, y: 0, bx: 0, by: 0, t: 0, vx: 0, vy: 0 }, dinleyen = null, KUY = [], id = null, top = 0, basT = 0, sonT = 0, sonHareketT = 0, toplam = 0;
  var o = { tur: '', x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, yon: null, sure: 0, iptal: false, sanal: false };
  function gercek() { return performance.now() / 1000; }
  function an(e) { var n = performance.now(), t = e.timeStamp; return (t > n - 3000 && t <= n ? t : n) / 1000; }   // parmağın gerçek anı: ekran o sırada takılsa da kısa dokunuş 'dokun' sayılsın
  function koy(tur, x, y, t, sanal) {                                 // art arda gelen sürüklemeler tek olaya iner
    var s = KUY[KUY.length - 1]; if (tur === 'surukle' && s && s.tur === 'surukle' && KUY.length > 6) { s.x = x; s.y = y; s.t = t; return; }
    KUY.push({ tur: tur, x: x, y: y, t: t, sanal: !!sanal });
  }
  function yolla(tur, x, y, dx, dy, sure, yon) {
    if (!dinleyen) return; o.tur = tur; o.x = x; o.y = y; o.dx = dx; o.dy = dy; o.vx = p.vx; o.vy = p.vy; o.sure = sure; o.yon = yon || null;
    try { dinleyen(o); } catch (e) { UZAY.hata('GIRDI dinleyici', e); }
  }
  function yonu(dx, dy) { return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'sag' : 'sol') : (dy > 0 ? 'asagi' : 'yukari'); }
  function isle(e) {
    o.sanal = e.sanal; G.sonT = ZAMAN.t;
    if (e.tur === 'yon') { yolla('kaydir', p.x, p.y, e.x * 120, e.y * 120, .1, yonu(e.x, e.y)); return; }
    if (e.tur === 'bas') { if (p.basili) birak({ x: p.x, y: p.y, t: e.t }, true); p.basili = true; p.x = p.bx = e.x; p.y = p.by = e.y; p.t = p.vx = p.vy = 0; basT = sonT = sonHareketT = e.t; toplam = 0; yolla('bas', e.x, e.y, 0, 0, 0); return; }
    if (!p.basili) return;
    if (e.tur === 'surukle') {
      var dx = e.x - p.x, dy = e.y - p.y, dt = Math.max(e.t - sonT, .004); if (!dx && !dy) return; var k = Math.min(1, dt / .035); p.vx += (dx / dt - p.vx) * k; p.vy += (dy / dt - p.vy) * k; sonT = sonHareketT = e.t;
      p.x = e.x; p.y = e.y; toplam = Math.max(toplam, Math.hypot(p.x - p.bx, p.y - p.by)); yolla('surukle', e.x, e.y, dx, dy, e.t - basT);
    } else birak(e, e.tur === 'iptal');
  }
  function birak(e, iptal) {
    if (e.t - sonHareketT > .09) p.vx = p.vy = 0; p.basili = false; p.x = e.x; p.y = e.y; var dx = p.x - p.bx, dy = p.y - p.by, s = e.t - basT, d = Math.hypot(dx, dy); o.iptal = iptal; yolla('birak', p.x, p.y, dx, dy, s);
    if (!iptal) { if (s < .25 && Math.max(d, toplam) < 14) yolla('dokun', p.x, p.y, dx, dy, s); else if (d > 50 && Math.max(Math.hypot(p.vx, p.vy), d / Math.max(s, .01)) > 350 && (s < .5 || Math.hypot(p.vx, p.vy) > 350)) yolla('kaydir', p.x, p.y, dx, dy, s, yonu(dx, dy)); } o.iptal = false; p.t = 0;
  }
  var G = window.GIRDI = {
    p: p, sonT: 0, acik: true,
    dinle: function (f) { dinleyen = f || null; return function () { if (dinleyen === f) dinleyen = null; }; },
    sanal: function (tur, x, y) { var t = ZAMAN.t; if (tur === 'dokun') { koy('bas', x, y, t, 1); koy('birak', x, y, t + .06, 1); } else koy(tur, x === undefined ? p.x : x, y === undefined ? p.y : y, t, 1); },
    sanalKaydir: function (yon) { koy('yon', yon === 'sag' ? 1 : yon === 'sol' ? -1 : 0, yon === 'asagi' ? 1 : yon === 'yukari' ? -1 : 0, ZAMAN.t, 1); },
    sifirla: function () { KUY.length = 0; id = null; if (p.basili) { p.basili = false; o.iptal = true; yolla('birak', p.x, p.y, 0, 0, 0); o.iptal = false; } p.vx = p.vy = p.t = 0; }
  };
  function tikli(h) { return h && h.closest && h.closest('button,a,input,select,label,[data-tikla],[role=button],.az-dug'); }
  var AYAR = { capture: true, passive: false };
  addEventListener('pointerdown', function (e) {
    if (!G.acik || tikli(e.target) || (e.pointerType === 'mouse' && e.button)) return; if (id !== null && id !== e.pointerId) koy('iptal', p.x, p.y, an(e));   // yeni parmak eskisinin yerini alır (avuç ekranda kalırsa oyun kilitlenmesin)
    id = e.pointerId; koy('bas', e.clientX, e.clientY, an(e)); if (e.pointerType !== 'mouse') e.preventDefault();
  }, AYAR);
  addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; koy('surukle', e.clientX, e.clientY, an(e)); if (e.pointerType !== 'mouse') e.preventDefault(); }, AYAR);
  function kalkti(e) { if (e.pointerId !== id) return; id = null; koy(e.type === 'pointerup' ? 'birak' : 'iptal', e.clientX || p.x, e.clientY || p.y, an(e)); }
  addEventListener('pointerup', kalkti, true); addEventListener('pointercancel', kalkti, true); addEventListener('blur', function () { G.sifirla(); }); document.addEventListener('visibilitychange', function () { if (document.hidden) G.sifirla(); });
  document.addEventListener('touchmove', function (e) { if (e.cancelable && !(e.target.closest && e.target.closest('[data-kaydir]'))) e.preventDefault(); }, { passive: false });
  ['gesturestart', 'dblclick', 'contextmenu', 'selectstart', 'dragstart'].forEach(function (a) { document.addEventListener(a, function (e) { e.preventDefault(); }); });
  /* klavye yedeği: oklar/WASD kaydır, boşluk bas/bırak (ekran ortası), Esc/P mola */
  var OK = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  addEventListener('keydown', function (e) { if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; var y = OK[e.code]; if (y) koy('yon', y[0], y[1], gercek()); else if (e.code === 'Space') koy('bas', MV.en / 2, MV.boy / 2, gercek()); else if (e.code === 'Escape' || e.code === 'KeyP') { if (window.ARAYUZ && ARAYUZ.mola) ARAYUZ.mola(); else UZAY.mola(); } });
  addEventListener('keyup', function (e) { if (e.code === 'Space') koy('birak', p.x, p.y, gercek()); });
  OLAY.on('durum', function (d) { if (d === 'mola') G.sifirla(); });
  UZAY.sistem('girdi', { sira: 10, guncelle: function (dt) { if (p.basili) p.t += dt; for (var i = 0, n = KUY.length; i < n && KUY.length; i++) isle(KUY.shift()); if (p.basili && !KUY.length) { var z = Math.exp(-dt * 14); if ((o.sanal ? ZAMAN.t : gercek()) - sonHareketT > .05) { p.vx *= z; p.vy *= z; } } }, sifirla: G.sifirla });
})();
