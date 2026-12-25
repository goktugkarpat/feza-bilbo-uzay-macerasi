/* Müzik: 12 parça (giris ucus merkur venus dunya ay mars jupiter saturn uranus neptun pluton), hepsi aynı uzay ezgisinin çeşitlemesi. Sahibi: ses.
   MUZIK.calis(ad)      parçaya yumuşak geçiş (aynı ad yeniden çağrılırsa hiçbir şey olmaz; dosya geç gelirse gelince başlar)
   MUZIK.yogun(0..1)    heyecan: coşkulu üçüncü katman açılır. Hiç çağrılmazsa oyun sürdükçe kendiliğinden biraz büyür. 'buyukAn' olayında tam açılır + yarım ses yükselir.
   MUZIK.hazirla(ad)    önceden indir (iniş perdesinde; 'inis' ve 'yaklas' olayında kendiliğinden)      MUZIK.sus(sn)  müziği bitir
   Kendiliğinden: durum 'giris' → giriş, 'ucus'/'kalkis' → uçuş, 'inis'/'oyunBasla' → durağın müziği. Yani çoğu dosyanın hiçbir şey çağırması gerekmez.
   Dosyalar: muzik/m_<ad>.js (muzik/uretim/muzik.py yazar): aynı anda dönen üç katman, a eşlik · b ezgi · c coşku. Ses yolu ses.js'tedir. */
(function () {
  'use strict';
  var MV = window.MV || {}, PAY = .15, DURAK = 'merkur venus dunya ay mars jupiter saturn uranus neptun pluton'.split(' '), ADLAR = ['giris', 'ucus'].concat(DURAK);
  var EZGI = [1, .8, .45, 1, .65, .9], T = {}, istek = null, sonIstek = {}, calan = null, inen = {}, y = { elle: -1, oto: 0, buyuk: false, t: 0 }, ses = null, kis = null, sakin = false, sustu = false;
  function sin(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function kapali() { return !window.SES || SES.kapali; }
  /* dosya + çözme; ikisi de olmazsa artan aralıkla yeniden dener (bir kez deneyip vazgeçmek oyunu sessiz bırakır) */
  function getir(ad) {
    if (kapali() || T[ad] || ADLAR.indexOf(ad) < 0) return Promise.resolve(!!T[ad]); if (inen[ad]) return inen[ad];
    return inen[ad] = (async function () {
      for (var d = 0; ; d++) {
        if (!(window.MUZIK_VERI && MUZIK_VERI[ad])) await SES.betik('muzik/m_' + ad + '.js');
        var M = window.MUZIK_VERI && MUZIK_VERI[ad]; if (M) {
          var L = await Promise.all(['a', 'b', 'c'].map(function (k) { return SES.coz(M[k], 32000); })); delete MUZIK_VERI[ad];
          if (L[0]) { T[ad] = { s: M.s, dizi: M.dizi, kok: M.kok, a: L[0], b: L[1], c: L[2] }; inen[ad] = null; sonIstek[ad] = performance.now(); temizle(); return true; }
        }
        if (ad !== istek && d > 2) { inen[ad] = null; return false; } await new Promise(function (r) { setTimeout(r, Math.min(8000, 700 * (d + 1))); });
      }
    })();
  }
  /* bellekte en çok 3 parça: çalan, istenen ve en son istenen */
  function temizle() { var L = Object.keys(T).filter(function (a) { return a !== istek && !(calan && calan.ad === a); }).sort(function (a, b) { return sonIstek[b] - sonIstek[a]; }); L.slice(1).forEach(function (a) { delete T[a]; }); }
  function calis(ad) { if (ADLAR.indexOf(ad) < 0) return; sonIstek[ad] = performance.now(); sustu = false; if (istek === ad) return; istek = ad; y.elle = -1; y.oto = 0; y.buyuk = false; y.t = 0; sakin = false; getir(ad).catch(function (e) { MV.hata && MV.hata(e, 'müzik'); }); }
  function kapa(e, sn) { var c = SES.baglam(), t = c.currentTime; for (var a in e.L) { var q = e.L[a]; q.k.gain.cancelScheduledValues(t); q.k.gain.setTargetAtTime(0, t, sn); q.s.stop(t + sn * 6); } }
  function basla(ad) {
    var c = SES.baglam(), t = c.currentTime, D = T[ad], e = calan, z = { ad: ad, t0: t + (e ? .35 : .08), L: {}, ton: 0 }; if (e) kapa(e, .28);
    ['a', 'b', 'c'].forEach(function (q) { if (!D[q]) return; var s = c.createBufferSource(), k = c.createGain(); k.gain.value = 0; k.connect(SES.muzikYolu()); s.buffer = D[q]; s.loop = true; s.loopStart = PAY; s.loopEnd = PAY + D.s; s.connect(k); s.start(z.t0, PAY); s.onended = function () { k.disconnect(); }; z.L[q] = { s: s, k: k, v: 0 }; }); calan = z;
  }
  function pay(a, v, sn) { var q = calan && calan.L[a]; if (q && Math.abs(q.v - v) > .015) { q.v = v; q.k.gain.setTargetAtTime(v, SES.baglam().currentTime, sn); } }
  /* ses.js her karede çağırır (bağlam çalışırken) */
  function yuru(dt) {
    if (!istek && !sustu) { var u = window.UZAY && UZAY.durumu; if (u === 'giris' || u === 'ucus') calis(u); }      // durum olayı kaçtıysa
    if (!istek) { if (calan) { kapa(calan, .4); calan = null; } return; }
    if (!calan || calan.ad !== istek) { if (T[istek]) basla(istek); else { if (calan) { kapa(calan, .6); calan = null; } getir(istek); return; } }
    var durak = DURAK.indexOf(istek) >= 0, d = window.UZAY && UZAY.durumu; if (d === 'oyun') y.t += dt; y.oto = durak ? sin((y.t - 8) / 70) * .55 : istek === 'ucus' ? .35 : .5;
    var k = sakin ? 0 : y.buyuk ? 1 : y.elle >= 0 ? y.elle : y.oto, n = Math.max(0, Math.floor((SES.baglam().currentTime - calan.t0) / (T[istek] ? T[istek].s / 4 : 8)));
    pay('a', sakin ? .7 : 1, .4); pay('b', k > .7 || !durak ? 1 : EZGI[n % EZGI.length], .6); pay('c', Math.pow(sin(k), .8), k > .9 ? .2 : .7);
    var ton = y.buyuk && durak ? 1 : 0; if (ton !== calan.ton) { calan.ton = ton; for (var a in calan.L) calan.L[a].s.playbackRate.setTargetAtTime(Math.pow(2, ton / 12), SES.baglam().currentTime, .05); }
  }
  var MUZIK = window.MUZIK = {
    adlar: ADLAR, calis: calis, hazirla: getir, yogun: function (k) { if (k === undefined) return y.elle; y.elle = k < 0 ? -1 : sin(+k || 0); }, sus: function () { istek = null; sustu = true; },
    sakin: function (b) { sakin = b !== false; }, buyuk: function (b) { y.buyuk = b !== false; }, _yuru: yuru, _koptu: function () { calan = null; },
    /* i. basamağın yarım ses olarak yeri (Do=0): o anki müziğin beş sesli dizisinden, i arttıkça tizleşir */
    basamak: function (i) { var D = T[istek] || calan && T[calan.ad], L = D && D.dizi || [0, 2, 4, 7, 9], k = D ? D.kok : 0, n = L.length, i0 = Math.floor(i); if (k > 6) k -= 12; return k + (calan ? calan.ton : 0) + L[((i0 % n) + n) % n] + 12 * Math.floor(i0 / n); },
    get durumu() { return { istek: istek, calan: calan && calan.ad, bellek: Object.keys(T), katman: calan && Object.keys(calan.L).map(function (a) { return a + ':' + calan.L[a].v.toFixed(2); }).join(' '), ton: calan && calan.ton }; }
  };
  if (!window.OLAY) return;
  function yer(v) { return typeof v === 'string' ? v : v && (v.yer || v.ad); }
  OLAY.on('durum', function (d) { if (d && typeof d === 'object') d = d.d || d.durum; if (d === 'giris') calis('giris'); else if (d === 'ucus' || d === 'kalkis') calis('ucus'); else if (d === 'toren') { y.buyuk = false; sakin = true; } });
  OLAY.on('yaklas', function (v) { var a = yer(v); if (DURAK.indexOf(a) >= 0) { sonIstek[a] = performance.now(); getir(a); } });
  OLAY.on('inis', function (v) { calis(yer(v)); });
  OLAY.on('oyunBasla', function (v) { var a = yer(v); calis(a); if (DURAK.indexOf(a) >= 0) { y.elle = -1; y.t = 0; y.buyuk = false; sakin = false; } });
  OLAY.on('buyukAn', function () { y.buyuk = true; }); OLAY.on('oyunBitti', function () { y.buyuk = false; sakin = true; });
})();
