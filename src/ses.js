/* Bütün efektler ve ses yolu. Sahibi: ses. Müzik: muzik.js. Anlatıcı kaydı: anlatici.js (ses yolunu buradan alır).
   SES.cal(ad,{guc:1, hiz:1, nota:i, gecik:sn, pan:-1..1, x:ekran px, ara:sn, sabit:true})   bilinmeyen ad sessiz geçer
     nota:i → o anki müziğin dizisinden i. basamakta çalar (topla yildiz ding tik buz halka hop tak için); sabit: her seferinde aynı perde
   SES.nota(i,{guc}) → i. basamağın yumuşak çanı (i arttıkça tizleşir)
   SES.surekli(ad,{guc,hiz}) → HER KAREDE çağırılan sürekli ses: 'motor' 'roket' 'ruzgar' 'kay' 'yuvarlan' 'kisilti'. Çağırmayı bırakınca .2 sn'de kendisi susar.
   Ortak: tik hop topla yildiz carp boing patla fuu ding firlat inis kalkis tak kutla gulme su buz simsek motor
   Ek: dugme ac kapat popo takla halka tel kar kartopu sil balon sihir parca kademe basari kuyruklu yukselen say sonsay sicak uydu alkis kacti balina · feza_sevin feza_guc piril_sevin bilbo_hav bilbo_sevin pitir
   Kendiliğinden çalanlar (olaylardan; ayrıca çağırmayın): topla (art arda toplandıkça tizleşir) tokezle buyukAn kesif parca kademe plutonAcildi kuyruklu oyunBitti inis durum:kalkis
   Anlatıcı için: SES.baglam() → AudioContext|null · SES.sozCal(AudioBuffer) → Promise (söz bitince; true/false) · SES.sozSus() · SES.coz(base64, hz) → AudioBuffer · SES.betik(yol) ; söz çalarken müzik ve efekt kendiliğinden kısılır ('soz' olayı da kısar).
   ?sessiz: ses bağlamı hiç açılmaz, ses dosyası yüklenmez.  ?sessiz&seskayit: hoparlöre BAĞLANMADAN çalışır; SES.kaydet(true)…SES.kaydet() çıkan sesi, SES.olaylar çalınanları verir. */
(function () {
  'use strict';
  var MV = window.MV || {}, Q = MV.q || new URLSearchParams(location.search), sessiz = Q.has('sessiz'), KAYIT = Q.has('seskayit'), AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, KAPALI = sessiz && !KAYIT || !AC || !OAC;
  var c = null, N = {}, T = {}, bas = {}, canli = [], sonCal = {}, sonSec = {}, az = {}, gizli = document.hidden, acikMi = true, takili = 0, sur = {}, kisSon = 0, soz = null, dizi = { n: 0, t: -9 };
  /* notalı seslerin kendi perdesi (Do'ya göre yarım ses): kayıt Do ise 0 */
  var PERDE = { topla: 0, yildiz: 0, ding: 0, tik: 0, buz: 0, halka: 0, hop: 0, tak: 0, nota: 0 }, SUREKLI = { motor: 'd_motor', roket: 'd_roket', ruzgar: 'd_ruzgar', kay: 'd_kay', yuvarlan: 'd_yuvarlan', kisilti: 'd_kisilti' };
  var BASKA = { gidik: 'gulme', ruzgar: 'fuu', kay: 'fuu', roket: 'firlat', kahkaha: 'gulme', havla: 'bilbo_hav', kristal: 'buz', elmas: 'buz' };                 // başka adla istenenler
  function kis(x, a, b) { return x < a ? a : x > b ? b : x; } function simdi() { return performance.now() / 1000; } function bekle(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function hata(yer, e) { if (MV.hata) MV.hata(e, 'ses.' + yer); else console.error(yer, e); }

  /* ---------- dosyalar: gelmeyen dosya gelene dek yeniden istenir ---------- */
  function betik(u) { return new Promise(function (r) { var s = document.createElement('script'), z = setTimeout(function () { son(false); }, 20000); function son(b) { clearTimeout(z); s.onload = s.onerror = null; if (!b && s.parentNode) s.parentNode.removeChild(s); r(b); } s.async = true; s.src = MV.yol ? MV.yol(u) : u; s.onload = function () { son(true); }; s.onerror = function () { son(false); }; document.head.appendChild(s); }); }
  function nefes() { return MV.nefes ? MV.nefes(0) : bekle(0); }
  async function bayt(b) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b).buffer; if (MV.b64) return (await MV.b64(b)).buffer; var i = atob(b), u = new Uint8Array(i.length); for (var k = 0; k < u.length; k++) u[k] = i.charCodeAt(k); return u.buffer; }
  async function coz(b64, hz) { if (!b64 || !OAC) return null; hz = hz || 44100; try { await nefes(); var o = az[hz] || (az[hz] = new OAC(1, 1, hz)), y = await bayt(b64); return await new Promise(function (r) { var p = o.decodeAudioData(y, r, function () { r(null); }); if (p && p.catch) p.catch(function () { r(null); }); }); } catch (e) { return null; } }
  function baslangic(b) { var x = b.getChannelData(0), n = Math.min(x.length, b.sampleRate * .12 | 0); for (var i = 0; i < n; i++) if (x[i] > .004 || x[i] < -.004) return Math.max(0, i / b.sampleRate - .001); return 0; } // mp3 başındaki boşluğu atla
  var ONCE = /^(dugme|tik|topla|nota|hop|fuu|ding|firlat|d_)/, basladi = false;
  async function yukle() {
    if (KAPALI || basladi) return; basladi = true;
    for (var d = 0; !window.SES_EFEKT; d++) { await betik('muzik/efekt.js'); if (!window.SES_EFEKT) await bekle(Math.min(8000, 700 * (d + 1))); }
    var E = window.SES_EFEKT, L = Object.keys(E).sort(function (a, b) { return ONCE.test(b) - ONCE.test(a); });
    for (var i = 0; i < L.length; i += 4) await Promise.all(L.slice(i, i + 4).map(async function (k) { var h = k.slice(0, 2) === 'd_' ? 32000 : 44100, b = await coz(E[k], h) || await coz(E[k], h); E[k] = null; if (b) { bas[k] = baslangic(b); T[k] = b; } else hata('coz', k); }));
    SES.hazir = true;
  }

  /* ---------- ses yolu: efekt → sıkıştırıcı ┐  müzik (kısma) ┼→ tepe sınırlayıcı → çıkış  söz (netlik) ┘ ---------- */
  function K(g, h) { var n = c.createGain(); n.gain.value = g; if (h) n.connect(h); return n; }
  function KS(esik, oran, on, bir, diz) { var k = c.createDynamicsCompressor(); k.threshold.value = esik; k.ratio.value = oran; k.attack.value = on; k.release.value = bir; k.knee.value = diz; return k; }
  function suz(tur, f, q, g) { var b = c.createBiquadFilter(); b.type = tur; b.frequency.value = f; if (q) b.Q.value = q; if (g) b.gain.value = g; return b; }
  function yak(p, v, sn) { p.setTargetAtTime(v, c.currentTime, sn); }
  function oturum() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } } // iPad sessiz anahtarı açıkken de çalsın
  function kurBaglam() {
    oturum(); c = new AC({ latencyHint: 'interactive' }); N = {}; canli = []; sur = {}; sonCal = {};
    N.cikis = K(1); if (KAYIT) kayitKur(); else N.cikis.connect(c.destination);
    var lim = KS(-4, 20, .002, .1, 0); lim.connect(K(.86, N.cikis)); N.son = K(.8, lim);
    var sk = KS(-15, 3.2, .006, .14, 9); sk.connect(K(.72, N.son)); N.efKis = K(1, sk); N.efekt = K(1, N.efKis);
    N.mSuz = suz('lowpass', 18000, .5); N.mSuz.connect(N.son); N.mVur = K(1, N.mSuz); N.mKis = K(1, N.mVur); N.muzik = K(.78, N.mKis);
    var s1 = suz('highpass', 130, .7), s2 = suz('peaking', 2700, .8, 3), s3 = KS(-22, 2.2, .005, .15, 10); s1.connect(s2); s2.connect(s3); s3.connect(K(.95, N.son)); N.soz = K(1, s1);
  }

  /* ---------- tek seferlik sesler ---------- */
  function cesit(ad) { if (T[ad]) return ad; var n = 0; while (T[ad + (n + 1)]) n++; if (!n) return null; var i = 1 + (Math.random() * n | 0); if (n > 1 && i === sonSec[ad]) i = i % n + 1; sonSec[ad] = i; return ad + i; }
  function calisir() { return c && c.state === 'running' && !gizli && acikMi; }
  /* ses dosyası henüz gelmediyse duyulur küçük bir yedek: oyun hiçbir zaman büsbütün sessiz kalmaz */
  function yedek(ad, o, t) { if (SES.hazir || !/^(tik|hop|topla|yildiz|ding|nota|dugme|boing|tak|halka|fuu|firlat)$/.test(ad)) return null; var s = c.createOscillator(), k = c.createGain(), f = 523 * Math.pow(2, (o.nota === undefined ? 0 : basamak(o.nota)) / 12); s.type = 'sine'; s.frequency.setValueAtTime(f, t); if (/hop|boing|fuu|firlat/.test(ad)) s.frequency.exponentialRampToValueAtTime(f * 1.8, t + .18); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.12, t + .006); k.gain.exponentialRampToValueAtTime(.001, t + .28); s.connect(k); k.connect(N.efekt); s.start(t); s.stop(t + .3); s.onended = function () { k.disconnect(); }; return { s: s, k: k, ad: ad }; }
  function basamak(i) { return window.MUZIK && MUZIK.basamak ? MUZIK.basamak(i) : [0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5); }
  function cal(ad, o) {
    if (KAPALI || !calisir()) return null; o = o || {}; var t = c.currentTime + Math.max(0, o.gecik || 0), ara = o.ara === undefined ? .028 : o.ara; if (Math.abs(t - (sonCal[ad] === undefined ? -9 : sonCal[ad])) < ara) return null;
    var a = cesit(ad) || BASKA[ad] && cesit(BASKA[ad]), nt = typeof o.nota === 'number'; if (!a) return yedek(ad, o, t); sonCal[ad] = t; var ayni = 0, e = null, i; for (i = 0; i < canli.length; i++) if (canli[i].ad === ad) { ayni++; e = e || canli[i]; }
    if (ayni < 6) e = canli.length > 26 ? canli[0] : null; if (e) { canli.splice(canli.indexOf(e), 1); try { e.k.gain.setTargetAtTime(0, c.currentTime, .012); e.s.stop(c.currentTime + .06); } catch (x) { } }
    var s = c.createBufferSource(), k = c.createGain(), son = k, h = +o.hiz || 1, g = o.guc === undefined ? 1 : kis(+o.guc || 0, 0, 1.6); s.buffer = T[a];
    if (nt) h *= Math.pow(2, (basamak(kis(o.nota, -5, 14)) - (PERDE[ad] || 0)) / 12); else if (!o.sabit) h *= .96 + .08 * Math.random(); s.playbackRate.value = kis(h, .25, 4); k.gain.value = g; s.connect(k);
    var p = o.pan !== undefined ? +o.pan : o.x !== undefined && MV.en ? (o.x / MV.en * 2 - 1) * .5 : 0; if (p && isFinite(p) && c.createStereoPanner) { var q = c.createStereoPanner(); q.pan.value = kis(p, -1, 1); k.connect(q); son = q; }
    son.connect(N.efekt); s.start(t, bas[a] || 0); var z = { s: s, k: k, ad: ad }; canli.push(z); s.onended = function () { var i = canli.indexOf(z); if (i >= 0) canli.splice(i, 1); son.disconnect(); };
    if (SES.olaylar) SES.olaylar.push([+t.toFixed(2), a, +g.toFixed(2), +s.playbackRate.value.toFixed(2)]); return z;
  }
  function yerAc(v, sn) { if (!calisir()) return; var t = c.currentTime, g = N.mVur.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .03); g.setTargetAtTime(1, t + sn, .3); } // büyük sese müzikte yer açar

  /* ---------- sürekli sesler: her karede istenir, istenmeyince söner ---------- */
  function surekli(ad, o) {
    if (KAPALI || !calisir()) return; var d = SUREKLI[ad]; if (!d || !T[d]) return; o = o || {}; var z = sur[ad], g = kis(o.guc === undefined ? 1 : +o.guc || 0, 0, 1.4), h = kis(+o.hiz || 1, .4, 2.5);
    if (!z) { if (g < .01) return; z = sur[ad] = { s: c.createBufferSource(), k: K(0, N.efekt), g: 0, h: h }; z.s.buffer = T[d]; z.s.loop = true; z.s.loopStart = .08; z.s.loopEnd = T[d].duration - .08; z.s.playbackRate.value = h; z.s.connect(z.k); z.s.start(0, .08); }
    z.son = simdi(); if (Math.abs(g - z.g) > .02) { z.g = g; yak(z.k.gain, g, .07); } if (Math.abs(h - z.h) > .012) { z.h = h; yak(z.s.playbackRate, h, .08); }
  }
  function surYuru() { var t = simdi(); for (var a in sur) { var z = sur[a]; if (t - z.son > .2) { delete sur[a]; yak(z.k.gain, 0, .08); try { z.s.stop(c.currentTime + .6); } catch (e) { } (function (k) { z.s.onended = function () { k.disconnect(); }; })(z.k); } } }

  /* ---------- söz: anlatıcı kaydı buradan çıkar ---------- */
  function sozSus() { var z = soz; if (!z) return; soz = null; try { z.k.gain.setTargetAtTime(0, c.currentTime, .04); z.s.stop(c.currentTime + .25); } catch (e) { } z.bit(false); }
  function sozCal(b) {
    if (KAPALI || !calisir() || !b) return Promise.resolve(false); sozSus();
    return new Promise(function (r) { var s = c.createBufferSource(), k = K(1, N.soz), z = { s: s, k: k, bit: r }; s.buffer = b; s.connect(k); s.onended = function () { k.disconnect(); if (soz === z) { soz = null; r(true); } }; soz = z; s.start(c.currentTime + .03); });
  }
  var ms = {};
  function kisYuru() {
    var s = !!soz || simdi() < kisSon, d = window.UZAY && UZAY.durumu === 'mola', m = s ? .5 : d ? .6 : 1, e = s ? .65 : 1, f = d ? 700 : 18000;
    if (m !== ms.m) { ms.m = m; yak(N.mKis.gain, m, m < 1 ? .07 : .35); } if (e !== ms.e) { ms.e = e; yak(N.efKis.gain, e, .08); } if (f !== ms.f) { ms.f = f; yak(N.mSuz.frequency, f, .12); }
  }

  /* ---------- açma, kesinti, arka plan ---------- */
  function ac() {
    if (KAPALI || !acikMi || gizli) return; if (!c) kurBaglam(); oturum();
    if (c.state !== 'running') {
      var b = c; c.resume().catch(function () { }); try { var s = c.createBufferSource(); s.buffer = c.createBuffer(1, 64, 22050); s.connect(N.cikis); s.start(0); } catch (e) { }
      setTimeout(function () { if (c === b && !gizli && acikMi && c.state !== 'running') { if (++takili >= 2) { takili = 0; yenidenKur(); } } else takili = 0; }, 900); // iPad'de telefon/Siri sonrası takılırsa: sonraki dokunuşta yeni bağlam
    }
  }
  function yenidenKur() { sozSus(); try { c.close(); } catch (e) { } c = null; ms = {}; sur = {}; if (window.MUZIK) MUZIK._koptu(); }
  function gizle(g) { if (g === gizli) return; gizli = g; if (!c) return; if (g) { sozSus(); try { c.suspend(); } catch (e) { } } else setTimeout(function () { if (!gizli) ac(); }, 60); }
  function acik(v) { if (v === undefined) return acikMi; acikMi = v !== false && v !== 0; if (c) { if (!acikMi) { sozSus(); try { c.suspend(); } catch (e) { } } else ac(); } return acikMi; }

  /* ---------- deneme: hoparlöre gitmeden çıkan sesi topla ---------- */
  var kay = null;
  function kayitKur() { var p = c.createScriptProcessor(4096, 2, 2), bos = c.createMediaStreamDestination(); N.cikis.connect(p); p.connect(bos); N._p = p; p.onaudioprocess = function (e) { if (!kay) return; for (var i = 0; i < 2; i++) kay[i].push(new Float32Array(e.inputBuffer.getChannelData(i))); }; }
  function kaydet(basla) { if (!KAYIT) return null; if (basla) { kay = [[], []]; return c && c.sampleRate; } var k = kay; kay = null; if (!k || !k[0].length) return null; var n = k[0].length * 4096, o = new Int16Array(n * 2); for (var j = 0; j < 2; j++) k[j].forEach(function (b, i) { for (var q = 0; q < 4096; q++) o[(i * 4096 + q) * 2 + j] = kis(b[q], -1, 1) * 32767; }); var u = new Uint8Array(o.buffer), s = ''; for (var i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }

  var SES = window.SES = {
    kapali: KAPALI, hazir: KAPALI ? undefined : false, sessiz: sessiz, ac: ac, acik: acik, ayarla: acik, cal: cal, surekli: surekli, nota: function (i, o) { o = o || {}; return cal('nota', { nota: i, guc: o.guc === undefined ? .8 : o.guc, gecik: o.gecik, pan: o.pan, x: o.x }); }, yerAc: yerAc,
    sustur: function (ad) { if (sur[ad]) sur[ad].son = -9; if (c) canli.forEach(function (z) { if (z.ad === ad) try { yak(z.k.gain, 0, .05); z.s.stop(c.currentTime + .35); } catch (e) { } }); },
    baglam: function () { return calisir() ? c : null; }, muzikYolu: function () { return N.muzik; }, sozYolu: function () { return N.soz; }, sozCal: sozCal, sozSus: sozSus, coz: coz, betik: betik, kaydet: kaydet, olaylar: KAYIT ? [] : null, var: function (ad) { return !!(T[ad] || T[ad + 1]); },
    get durumu() { return { baglam: c && c.state, hz: c && c.sampleRate, ses: canli.length, surekli: Object.keys(sur), tampon: Object.keys(T).length, soz: !!soz, kisik: ms.m, gizli: gizli, acik: acikMi, muzik: window.MUZIK && MUZIK.durumu }; }
  };
  if (KAPALI) return;
  document.addEventListener('visibilitychange', function () { gizle(document.hidden); }); addEventListener('pagehide', function () { gizle(true); }); addEventListener('pageshow', function () { gizle(document.hidden); });
  ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (a) { addEventListener(a, function () { if (!c || c.state !== 'running') { if (gizli && !document.hidden) gizli = false; ac(); } }, { capture: true, passive: true }); });
  function git() { yukle().catch(function (e) { hata('yukle', e); }); }
  if (window.OLAY) OLAY.on('hazir', function () { if (!c && acikMi) try { kurBaglam(); } catch (e) { hata('bağlam', e); } });   // ses yolu perde altında kurulur (ilk dokunuşta ~100 ms takılmasın); çalmaya yine ilk dokunuşta başlar

  /* ---------- olaylar ---------- */
  function dinle(ad, f) { if (window.OLAY) OLAY.on(ad, function (v) { if (calisir()) f(v === undefined || v === null ? {} : v); }); }
  if (window.OLAY) { OLAY.on('acildi', function () { setTimeout(git, 200); }); OLAY.on('hazir', function () { setTimeout(git, 3000); }); }
  dinle('topla', function (v) { var t = simdi(); dizi.n = t - dizi.t < 1.6 ? dizi.n + 1 : 0; dizi.t = t; var i = dizi.n; if (i > 11) i = 7 + (i - 7) % 5; cal('topla', { nota: i, guc: .8, ara: .045 }); if (v.n > 2) cal('yildiz', { nota: i, guc: .5, gecik: .06 }); });
  dinle('tokezle', function () { dizi.n = 0; dizi.t = -9; cal('carp', { guc: .7, ara: .3 }); cal('popo', { guc: .7, gecik: .1, ara: .5 }); if (Math.random() < .4) cal('gulme', { guc: .5, gecik: .6, ara: 4 }); });
  dinle('buyukAn', function () { cal('yukselen', { guc: .9, sabit: true, ara: 2 }); yerAc(.6, .9); });
  dinle('kesif', function () { cal('sihir', { guc: .85, sabit: true, ara: .8 }); yerAc(.5, 1.2); });
  dinle('parca', function () { cal('parca', { guc: .9, sabit: true, ara: 1 }); yerAc(.4, 1.4); });
  dinle('kademe', function () { cal('kademe', { guc: .9, sabit: true, ara: 1 }); yerAc(.35, 1.8); });
  dinle('plutonAcildi', function () { cal('sihir', { guc: .9, sabit: true, hiz: .84 }); cal('kademe', { guc: .7, sabit: true, gecik: .9 }); yerAc(.4, 2.6); });
  dinle('kuyruklu', function (v) { if (/bitt|son|cik/.test(v.evre || '')) return; if (/takil|bin|yakala|tut/.test(v.evre || '')) { cal('firlat', { guc: .7, hiz: 1.25 }); cal('kuyruklu', { guc: .9 }); yerAc(.6, 1); } else cal('kuyruklu', { guc: .35, ara: 6 }); });
  dinle('oyunBitti', function () { cal('kutla', { guc: 1, sabit: true, ara: 2 }); cal('alkis', { guc: .4, gecik: .5, ara: 2 }); cal('feza_sevin', { guc: .6, gecik: 1.3, ara: 2 }); cal('bilbo_hav', { guc: .4, gecik: 2, ara: 2 }); cal('piril_sevin', { guc: .4, gecik: 2.5, ara: 2 }); yerAc(.12, 3); });
  dinle('inis', function () { cal('inis', { guc: .9, sabit: true, ara: 2 }); });
  dinle('durum', function (d) { if (typeof d === 'object') d = d.d || d.durum; if (d === 'kalkis') cal('kalkis', { guc: .9, sabit: true, ara: 2 }); });
  if (window.OLAY) OLAY.on('soz', function (v) { kisSon = v && /bit|son|sus|kes/.test(v.evre || '') ? 0 : simdi() + 9; });

  var gecen = 0;
  if (window.UZAY && UZAY.sistem) UZAY.sistem('ses', { sira: 70, herKare: function (dt) { if (!basladi && (gecen += dt) > 2.5) git(); if (!calisir()) return; kisYuru(); surYuru(); if (window.MUZIK) MUZIK._yuru(dt); } });
})();
