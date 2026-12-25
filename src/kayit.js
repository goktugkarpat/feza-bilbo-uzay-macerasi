/* Kayıt: yıldızlar, kademeler, keşifler, roket. Yalnız burası yazar. &sessiz iken bellekte kalır. Sahibi: motor.
   KAYIT.oku() bütün kayıt · KAYIT.yer(ad) → {kademe, yildiz:[a,b,c], oyun, rekor, zor} · KAYIT.toplam() toplam yıldız · KAYIT.yerYildiz(ad)
   KAYIT.bitir(ad, {yildiz, skor, kademe?}) → {yeniYildiz, kademeAtladi, parca, parcalar, kesif, rekor, plutonAcildi}
   KAYIT.kesifEkle(id) → yeni mi · KAYIT.kesifVar(id) · KAYIT.kesifSonraki(ad) → 'mars_2' | null · KAYIT.acik(ad) · KAYIT.roket() / KAYIT.roket({boya, parca}) · KAYIT.son(ad?) · KAYIT.sil() */
(function () {
  'use strict';
  var AD = 'fezaUzay2', SIFIR = '2026-12-25', B = UZAY.bayrak, SIRA = ['merkur', 'venus', 'dunya', 'ay', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun', 'pluton'];
  var ESIK = [3, 7, 12, 18, 25, 33, 42, 52, 63, 75, 90], bellek = null;
  function sayi(x, a, b, y) { x = +x; return isFinite(x) ? MV.kis(Math.round(x), a, b) : y; }
  function yerDuzelt(o) { o = o && typeof o === 'object' ? o : {}; var y = Array.isArray(o.yildiz) ? o.yildiz : []; o.kademe = sayi(o.kademe, 0, 2, 0); o.yildiz = [sayi(y[0], 0, 3, 0), sayi(y[1], 0, 3, 0), sayi(y[2], 0, 3, 0)]; o.oyun = sayi(o.oyun, 0, 1e6, 0); o.rekor = isFinite(+o.rekor) ? +o.rekor || 0 : 0; o.zor = sayi(o.zor, -2, 6, 0); return o; }
  function duzelt(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) o = {}; ['yer', 'kesif', 'roket'].forEach(function (k) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; });
    SIRA.forEach(function (a) { o.yer[a] = yerDuzelt(o.yer[a]); }); if (o.roket.boya == null) o.roket.boya = 0; if (!o.roket.parca || typeof o.roket.parca !== 'object') o.roket.parca = {}; return o;
  }
  function oku() {
    if (bellek) return bellek; var o = null; if (!MV.sessiz) try { o = JSON.parse(localStorage.getItem(AD)); } catch (e) { }
    /* bir kerelik sıfırlama (ebeveyn istedi, 25 Aralık 2026): kayıtta bu işaret yoksa eski ilerleme bir kez silinir. İşareti DEĞİŞTİRME, yoksa her şey yeniden silinir */
    var sifirla = !o || typeof o !== 'object' || o.sifir !== SIFIR; if (sifirla) o = { sifir: SIFIR };
    bellek = duzelt(o); if (sifirla) yaz(); var n = B.yildiz; if (n > 0) for (var k = 0; k < 3; k++) for (var i = 0; i < 10 && n > 0; i++) { var v = Math.min(3, n), y = bellek.yer[SIRA[i]]; y.yildiz[k] = v; n -= v; if (v === 3 && k < 2) y.kademe = k + 1; if (!y.oyun) y.oyun = 1; }
    if (B.yildiz > 0) parcaEsle(); return bellek;
  }
  function yaz() { if (MV.sessiz) return; try { localStorage.setItem(AD, JSON.stringify(bellek)); } catch (e) { } }
  function parcaAdi(i) { var L = window.ROKET && (ROKET.parcalar || ROKET.PARCALAR), p = L && L[i]; return p ? p.ad || p : 'p' + (i + 1); }
  function parcaEsle() { var t = K.toplam(), Y = []; for (var i = 0; i < ESIK.length; i++) if (t >= ESIK[i]) { var a = parcaAdi(i); if (!bellek.roket.parca[a]) { bellek.roket.parca[a] = 1; Y.push(a); } } return Y; }
  function plutonHak() { var n = 0; SIRA.forEach(function (a) { if (a !== 'pluton' && K.yerYildiz(a) > 0) n++; }); return n >= 5; }
  var K = window.KAYIT = {
    sira: SIRA, esik: ESIK, oku: oku, yaz: function () { oku(); yaz(); },
    yer: function (ad) { var o = oku(); return o.yer[ad] || (o.yer[ad] = yerDuzelt()); },
    yerYildiz: function (ad) { var y = K.yer(ad).yildiz; return y[0] + y[1] + y[2]; },
    toplam: function () { var t = 0; oku(); SIRA.forEach(function (a) { t += K.yerYildiz(a); }); return t; },
    acik: function (ad) { return ad !== 'pluton' || !!B.acikhepsi || !!oku().pluton || plutonHak(); },
    kesifVar: function (id) { return !!oku().kesif[id]; },
    kesifSonraki: function (ad) { for (var i = 1; i <= 4; i++) if (!K.kesifVar(ad + '_' + i)) return ad + '_' + i; return null; },
    kesifEkle: function (id) { if (!id || K.kesifVar(id)) return false; oku().kesif[id] = 1; yaz(); OLAY.emit('kesif', { id: id }); return true; },
    roket: function (o) { var r = oku().roket; if (o) { if (o.boya != null) r.boya = o.boya; if (o.parca) Object.assign(r.parca, o.parca); yaz(); } return r; },
    son: function (ad) { var o = oku(); if (ad) { o.son = ad; yaz(); } return o.son || null; },
    bitir: function (ad, s) {
      var y = K.yer(ad), k = s.kademe == null ? y.kademe : s.kademe, n = sayi(s.yildiz, 1, 3, 1), eski = y.yildiz[k], pOnce = K.acik('pluton'), c = { yeniYildiz: Math.max(0, n - eski), kademeAtladi: false, parca: null, parcalar: [], kesif: null, rekor: false, plutonAcildi: false };
      y.yildiz[k] = Math.max(eski, n); y.oyun++; y.zor = MV.kis(y.zor + (n === 3 ? 1 : n === 1 ? -1 : 0), -2, 6); if ((s.skor || 0) > y.rekor) { c.rekor = y.oyun > 1; y.rekor = s.skor; }
      if (n === 3 && k === y.kademe && k < 2) { y.kademe++; y.zor = Math.min(y.zor, 0); c.kademeAtladi = true; }
      c.parcalar = parcaEsle(); c.parca = c.parcalar[0] || null; oku().son = ad; if (!pOnce && plutonHak()) { oku().pluton = 1; c.plutonAcildi = true; }
      var id = K.kesifSonraki(ad); if (id) { K.kesifEkle(id); c.kesif = id; } yaz();
      if (c.kademeAtladi) OLAY.emit('kademe', { yer: ad, k: y.kademe }); c.parcalar.forEach(function (p) { OLAY.emit('parca', { ad: p }); }); if (c.plutonAcildi) OLAY.emit('plutonAcildi'); return c;
    },
    sil: function () { bellek = duzelt({ sifir: SIFIR }); yaz(); }
  };
})();
