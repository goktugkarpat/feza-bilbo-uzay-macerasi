/* ANLATICI: kadın anlatıcı. Metinler src/sozler.js, kayıtlar sesler/anlatici.js (açılıştan sonra kendiliğinden iner). Sahibi: anlatici.
   ANLATICI.soyle(anahtar | [anahtarlar] | küme, {oncelik, gecik, omur, kesin, hemen, ara}) → true: sıraya girdi / çalıyor
     anahtar 'mars_1' · dizi: art arda söylenir · küme 'giris' 'ovgu' 'kesif' 'bir_daha' 'mars' (= sıradaki bilgi): torbadan seçer, aynısı üst üste gelmez
     oncelik 3 mutlaka · 2 yön/ad (varsayılan) · 1 bilgi · 0 sohbet (yalnız sessizlikte)   gecik sn · omur: sıra bu sürede gelmezse söylenmez (varsayılan 4)
     hemen: çalan daha önemsiz sözü keser · kesin: tam bu bilgi (defter açıkken kendiliğinden kesin sayılır)
   Bilgi (<yer>_1..7): 12 sn'de en çok bir. Durağa yeniden gelince oyun yine 'mars_1' istese de az duyulmuş bir bilgi (5..7 de) söylenir.
   KENDİLİĞİNDEN söylenenler (çağırmak gerekmez, çağrılırsa da iki kez söylenmez): yaklaşınca durağın adı, ilk oynayışta ve 8 sn dokunulmayınca <yer>_yap,
     oyunda yakalanan keşif balonu (kesif1 + bilgisi), Plüton'un uyanışı. Törenin sözünü ARAYUZ, girişinkini GIRIS söyler.
   ANLATICI.dikkat('merkur' | tam anahtar 'venus_kapan', {yine, ders:sn}) → ders sözü; true: söyleniyor/sırada. Her karşılaşmada çağrılabilir: anahtar başına ilk 3 oyunda, oyunda bir kez.
     yine:true → aynı hata üst üste olunca bir daha (oyun başına toplam 2, en az 6 sn arayla) · söz bitene (ya da `ders` sn) kadar başka söz girmez; çocuk erken yaparsa ANLATICI.dersBitti()
   Diğerleri: ANLATICI.sus() · .calan (anahtar ya da null) · .var(anahtar) · .sure(anahtar) sn · .acik(b) · .gunluk [[t, anahtar]]
   Olay: 'soz' {anahtar, evre:'basla'|'bitti', sure}; müzik bununla kısılır. ?sessiz: ses çıkmaz, zamanlama ve olaylar aynen işler. */
(function () {
  'use strict';
  var S = window.SOZLER || {}, YERLER = 'merkur venus dunya ay mars jupiter saturn uranus neptun pluton'.split(' '), BILGI = /^([a-z]+)_([1-9])$/, BILGI_ARA = 12, BELLEK = 10,
    ANA_BAGLI = /^(merkur_3|jupiter_1|uranus_[23]|mars_[23]|dunya_1)$/; // oyunun o anıyla birlikte anlamlı: başka bilgiyle ancak çok duyulunca değişir
  var yarim = null, kilit = 0, yineN = 0, buOyun = {}, KUME = {}, TORBA = {}, duyulan = {}, taban = {}, sonT = {}, kumeT = {}, tampon = {}, tamponSira = [], inen = {};
  var acik = true, calan = null, bek = null, dizi = null, sonBit = -99, bilgiT = -99, yerAd = '', sonGirdi = 0, yapN = 0, eskiX = 0, eskiY = 0;
  Object.keys(S).forEach(function (k) { var g = k.replace(/_?\d+$/, ''); if (g !== k) (KUME[g] = KUME[g] || []).push(k); });
  function simdi() { return performance.now() / 1000; }
  function paket(k) { return window.SES_ANLATICI && SES_ANLATICI[k]; }
  function sessiz() { return window.SES ? !!SES.kapali : true; } // ses yolu yoksa ya da ?sessiz: yalnız zamanlama işler
  function durum() { return window.UZAY && UZAY.durumu || ''; }
  function oyunSay(yer) { if (YERLER.indexOf(yer) < 0) return 0; try { var y = window.KAYIT && KAYIT.yer(yer); return y && y.oyun || 0; } catch (e) { return 0; } }

  /* ---------- hangi söz ---------- */
  function kez(k) { // bu bilgi kaç kez duyuldu: eski oturumlar için oyun sayısından tahmin (bir geliş 1..4, bir geliş 5..7)
    var m = BILGI.exec(k), y = m[1]; if (!(y in taban)) taban[y] = oyunSay(y); return (duyulan[k] || 0) + (m[2] < 5 ? Math.ceil(taban[y] / 2) : Math.floor(taban[y] / 2));
  }
  function azDuyulan(k, yer) { // istenen k; başkası ondan az duyulduysa o. Bu oyunda söylenmiş olan seçilmez; hepsi söylendiyse null
    var L = KUME[yer] || [], en = null, n = 1e9; if (k && !buOyun[k]) { en = k; n = kez(k) - (ANA_BAGLI.test(k) ? 2 : 0); }
    for (var i = 0; i < L.length; i++) if (L[i] !== k && !buOyun[L[i]] && !ANA_BAGLI.test(L[i]) && paket(L[i]) && kez(L[i]) < n) { n = kez(L[i]); en = L[i]; } return en;
  }
  function sec(k, o) {
    var m = BILGI.exec(k); if (S[k]) return m && !o.kesin && durum() !== 'defter' ? azDuyulan(k, m[1]) : k;
    if (YERLER.indexOf(k) >= 0) return azDuyulan(null, k); var L = KUME[k]; if (!L) return null;
    var t = TORBA[k]; if (!t || !t.length) { t = TORBA[k] = L.slice().sort(function () { return Math.random() - .5; }); if (t.length > 1 && t[t.length - 1] === sonT['_' + k]) t.unshift(t.pop()); } return t[t.length - 1];
  }
  function kume(k) { return k.replace(/_?\d+$/, ''); }

  /* ---------- istek, sıra ---------- */
  function soyle(k, o) {
    o = o || {}; if (typeof o === 'number') o = { oncelik: o };
    if (Array.isArray(k)) { if (!k.length) return false; var r = soyle(k[0], o); if (r) dizi = k.length > 1 ? { L: k.slice(1), o: o } : null; return r; }
    k = sec(String(k), o); if (!k || !paket(k) || !acik) return false;
    var t = simdi(); if (t < kilit && !o._ders && !(o.oncelik >= 3)) return false; var bilgi = BILGI.test(k), kesin = o.kesin || durum() === 'defter', on = o.oncelik === undefined ? (bilgi && !kesin ? 1 : 2) : +o.oncelik, g = kume(k);
    if (calan && calan.k === k || bek && bek.k === k) return true;
    if (!kesin) { if (/_(ad|yap|sil|uyku)$/.test(k) && t - (sonT[k] || -99) < 20 || !bilgi && !/^(say|giris)/.test(k) && t - (kumeT[g] || -99) < 5 || bilgi && t + (o.gecik || 0) - bilgiT < BILGI_ARA) return false; }
    if (on < 1 && (calan || bek || t - sonBit < 2)) return false; if (bek && bek.on > on && bek.bit > t) return false;
    if (calan && (o.hemen || kesin && bilgi) && calan.on <= on || calan && /^(say|giris3)/.test(k) && !/^say/.test(calan.k)) yaridaKes(); if (!o._zincir) dizi = null; // geri sayım tam zamanında olmalı: başka sözü keser
    if (k === 'ucus_ilk') kilit = t + (o.gecik || 0) + paket(k).s + 1.5; // ilk uçuşun tek yönergesi: gezegen adı üstüne gelmesin
    bek = { k: k, on: on, bas: t + (o.gecik || 0), bit: t + (o.gecik || 0) + (o.omur || (/^say/.test(k) ? .7 : 4)) }; coz(k); return true;
  }
  /* ders sözü: her anahtar ömründe en çok 3 ayrı oyunda, oyun başına bir kez; {yine:true} hatadan sonra yeniden (oyun başına toplam 2). Söylenemediyse sonraki çağrı yeniden dener */
  function dersSay(k) { try { var o = KAYIT.oku(); return (o.soz || (o.soz = {}))[k] || 0; } catch (e) { return 0; } }
  function dikkat(k, o) {
    o = o || {}; if (!S[k]) k = S[k + '_dikkat'] ? k + '_dikkat' : k + '_dost'; if (!paket(k)) return false; var t = simdi(), yine = false;
    if (calan && calan.k === k || bek && bek.k === k) return true;
    if (buOyun[k]) { if (!o.yine || yineN >= 2 || t - sonT[k] < 6) return false; yine = true; } else if (dersSay(k) >= 3 && !o.yine) return false; else if (dersSay(k) >= 3) { if (yineN >= 2) return false; yine = true; }
    if (!soyle(k, { oncelik: 2.5, hemen: !(calan && (calan.ders || calan.son - t < 1)), omur: 4, _ders: true })) return false; bek.ders = true; bek.yine = yine; kilit = t + Math.max(o.ders || 0, paket(k).s + 1.5); return true;
  }
  function dersBitti() { kilit = 0; }
  function yuru() {
    var t = simdi(); if (calan) { if (t > calan.bit) bitti(calan); return; }
    if (yarim && !bek && !dizi && t > kilit && t > sonBit + .6) { var h = yarim; yarim = null; if (t < h.son && durum() === 'oyun') soyle(h.k, { kesin: true, omur: 3 }); }
    if (!bek) { if (dizi && t > sonBit + .3) { var d = dizi, k = d.L.shift(); if (!d.L.length) dizi = null; d.o._zincir = true; d.o.gecik = 0; soyle(k, d.o); } return; }
    if (t > bek.bit) { bek = null; return; } if (t < bek.bas || t < sonBit + (/^(say|kalkis|giris3)/.test(bek.k) ? .03 : .25)) return;
    if (!sessiz()) { if (!SES.baglam()) return; if (!tampon[bek.k]) return coz(bek.k); }
    var b = bek; bek = null; cal(b);
  }
  function cal(b) {
    var k = b.k, sure = paket(k).s, t = simdi(), g = kume(k), T = TORBA[g], z = calan = { k: k, on: b.on, bit: t + sure + .05, son: t + sure }, i = T ? T.indexOf(k) : -1; if (i >= 0) T.splice(i, 1);
    if (b.ders) { z.ders = true; kilit = Math.max(kilit, t + sure + .8); if (b.yine) yineN++; else if (!buOyun[k]) try { dersSay(k); KAYIT.oku().soz[k]++ || (KAYIT.oku().soz[k] = 1); KAYIT.yaz(); } catch (e) { } buOyun[k] = 1; } sonT[k] = kumeT[g] = t; sonT['_' + g] = k; if (BILGI.test(k)) { kez(k); bilgiT = t; buOyun[k] = 1; duyulan[k] = (duyulan[k] || 0) + 1; }
    if (!sessiz()) { z.ses = true; z.bit += 1.5; SES.sozCal(tampon[k]).then(function () { bitti(z); }); }
    A.gunluk.push([+t.toFixed(1), k]); if (A.gunluk.length > 300) A.gunluk.shift(); OLAY.emit('soz', { anahtar: k, evre: 'basla', sure: sure });
  }
  function bitti(z) { if (calan !== z) return; calan = null; sonBit = simdi(); OLAY.emit('soz', { anahtar: z.k, evre: 'bitti' }); }
  function yaridaKes() { // yarıda kalan bilgi duyulmuş sayılmaz; ders bitince baştan söylenir
    var z = calan, t = simdi(); if (z && BILGI.test(z.k) && z.son - t > .3) { duyulan[z.k]--; buOyun[z.k] = 0; bilgiT = -99; yarim = { k: z.k, son: t + 15 }; } kes();
  }
  function kes() { var z = calan; if (!z) return; bitti(z); if (z.ses) SES.sozSus(); }
  function sus() { kilit = 0; yarim = null; bek = dizi = null; kes(); }

  document.addEventListener('visibilitychange', function () { if (document.hidden) sus(); });
  addEventListener('pointerdown', function () { sonGirdi = simdi(); }, { capture: true, passive: true });
  function coz(k) { // kayıt çalınmadan hemen önce çözülür; en çok BELLEK kadarı bellekte durur
    if (sessiz() || tampon[k] || inen[k] || !paket(k)) return; inen[k] = 1;
    SES.coz(paket(k).b, 24000).then(function (x) { if (!x) { MV.hata('çözülemedi', 'anlatici ' + k); if (bek && bek.k === k) bek = null; return; } inen[k] = 0; tampon[k] = x; tamponSira.push(k); while (tamponSira.length > BELLEK) delete tampon[tamponSira.shift()]; });
  }

  /* ---------- kendiliğinden söylenenler ---------- */
  var on = function (ad, f) { OLAY.on(ad, function (v) { f(v || {}); }); };
  on('yaklas', function (v) { var y = v.yer; if (y === 'pluton' && window.KAYIT && KAYIT.acik && !KAYIT.acik('pluton')) return soyle('pluton_uyku', { omur: 2 }); if (S[y + '_ad']) soyle(y + '_ad', { omur: 1.5, hemen: true }); });
  on('uzaklas', function (v) { if (bek && bek.k === v.yer + '_ad') bek = null; });
  on('inis', function (v) { yerAd = v.yer; });
  on('oyunBasla', function (v) { yerAd = v.yer; yapN = 0; buOyun = {}; yineN = kilit = 0; yarim = null; sonGirdi = simdi(); if (!oyunSay(v.yer)) soyle(v.yer + '_yap', { gecik: .4, omur: 5, hemen: true }); });
  on('kesif', function (v) { if (durum() === 'oyun' && S[v.id]) soyle(buOyun[v.id] ? 'kesif1' : ['kesif1', v.id], { gecik: .3, omur: 3, kesin: true }); });
  on('oyunBitti', function () { kilit = 0; yarim = null; dizi = null; if (bek && bek.on < 3) bek = null; }); // törenin sözünü ARAYUZ seçer
  on('plutonAcildi', function () { soyle('pluton_acildi', { oncelik: 3, gecik: .5, omur: 12 }); });
  on('durum', function (d) { if (typeof d === 'object') d = d.durum; if (d === 'inis' || d === 'kalkis') { if (bek && bek.on < 3) bek = null; } });
  function kendi() {
    var d = durum(), t = simdi(), p = window.GIRDI && GIRDI.p; if (p && (p.basili || p.x !== eskiX || p.y !== eskiY)) { sonGirdi = t; eskiX = p.x; eskiY = p.y; }
    if (d === 'oyun' && yerAd && (!window.YER || !YER.simdi || YER.simdi.evre === 'oyun') && t - sonGirdi > 8 && yapN < 2) { yapN++; sonGirdi = t + 6; soyle(yerAd + '_yap', { omur: 3 }); }
  }

  /* ---------- açılış ---------- */
  var istendi = false; // gelmeyen dosya gelene dek yeniden istenir
  async function yukle() { if (istendi) return; istendi = true; for (var d = 1; !window.SES_ANLATICI; d++) { if (!await (window.SES && SES.betik || MV.betik)('sesler/anlatici.js')) await new Promise(function (t) { setTimeout(t, Math.min(8000, 700 * d)); }); } }
  OLAY.on('acildi', function () { setTimeout(yukle, 300); }); OLAY.on('hazir', function () { setTimeout(yukle, 2500); }); setTimeout(yukle, 9000);
  var A = window.ANLATICI = {
    soyle: soyle, dikkat: dikkat, dersBitti: dersBitti, sus: sus, yukle: yukle, gunluk: [], var: function (k) { return !!paket(k); }, sure: function (k) { return paket(k) ? paket(k).s : 0; },
    acik: function (b) { if (b !== undefined) { acik = !!b; if (!acik) sus(); } return acik; }, get calan() { return calan && calan.k; }, adim: function () { yuru(); }
  };
  UZAY.sistem('anlatici', { sira: 69, herKare: function () { if (window.SES_ANLATICI || !calan) { kendi(); yuru(); } } });
})();
