/* Durak (gezegen oyunu) yöneticisi + oyunun ana akışı. Sahibi: motor. Sözleşme: PLAN §5.4; kısa kullanım: K/HAZIR_motor.md
   YER.tanim(ad, {renk:{perde,gok}, muzik, karakter:[…], sure, hedefler:[a,b,c]|(kademe)=>[…], kur, basla, goster, guncelle, parmak, oto, bitir, bosalt, bilgi})
   YER.ac(ad, {atla, bekle}) → söz: durak kurulu, ısınmış ve başlamış. bekle: kurar ama YER.baslat() denene dek donuk durur (iniş perdesi açılırken) · YER.kapat() · YER.yeniden() · YER.simdi (y | null)
   YER.in(ad) uçuştan iniş (GECIS varsa onunla) · YER.cik() uzaya dön (GECIS varsa onunla) · YER.hazirla(ad) yaklaşırken önden kur
   y.evre: 'bekle' | 'goster' | 'oyun' | 'buyuk' | 'bitti'   (bitti: tören; guncelle sürer, parmak gelmez) */
(function () {
  'use strict';
  var T = {}, BEL = [], simdi = null, B = UZAY.bayrak, SAHNEZ = SAHNE.sahne, ENCOK = 2, acilisNo = 0, G = null, ortamYedek = null, sonuc = null;
  function dene(y, ad, a, b) { var f = y.tanim[ad]; if (!f) return; try { return f.call(y.tanim, y, a, b); } catch (e) { y.bozuk = (y.bozuk || 0) + 1; UZAY.hata(y.ad + '.' + ad, e); } }
  function var_(nesne, ad) { var n = window[nesne]; return n && typeof n[ad] === 'function' ? n : null; }
  function cag(nesne, ad) { var n = var_(nesne, ad); if (!n) return; try { return n[ad].apply(n, Array.prototype.slice.call(arguments, 2)); } catch (e) { UZAY.hata(nesne + '.' + ad, e); } }
  var ELYAZ = { sure: 0 };

  /* ---------- y nesnesi ---------- */
  function Y(ad, t) {
    this.ad = ad; this.tanim = t; this.grup = new THREE.Group(); this.grup.name = 'yer_' + ad; this.grup.visible = false; this.k = {}; this.kurulu = false; this.oto = B.oto === true ? 'iyi' : B.oto || null; this.evre = 'bekle'; this.oynayis = 0; this.sifirla(false);
  }
  Y.prototype = {
    sifirla: function (tekrar) {
      var K = KAYIT.yer(this.ad); this.kademe = B.kademe != null ? MV.kis(B.kademe, 0, 2) : K.kademe; this.zor = B.zor != null ? B.zor : K.zor; this.yardim = K.zor < 0 ? .25 : 0; this.t = 0; this.bozuk = 0; this.sayac = 0; this.yol = 0; this.ilk = !K.oyun; this.tekrar = !!tekrar;
      this.rnd = MV.rasgele(B.tohum != null || MV.sessiz ? (+B.tohum || 7) * 131 + this.oynayis * 17 + this.ad.length : (Math.random() * 1e9) | 0); this.oynayis++; this.evre = 'bekle'; this.bitmis = false; this.buyukte = false; this.buyukBasla = !!B.buyuk; this.tokez = 0; this.tokezT = 0; this.dizi = 0; this.diziT = -9; this.elSon = null; this.elT = -99; this._kesif = null; this._balon = null; this.gosterT = 0; this.gosterHiz = .45; this.skor = 0;
      var h = this.tanim.hedefler; this.hedefler = typeof h === 'function' ? h(this.kademe) : h || null;
    },
    /* toplanan: sayaç + yükselen ses (sesi 'topla' olayından ses.js çalar, dizi: art arda kaçıncı). konum verilirse arayüz oradan uçurur */
    say: function (n, konum) { n = n === undefined ? 1 : n; this.sayac += n; if (n > 0) { this.dizi = this.t - this.diziT < 1.6 ? this.dizi + 1 : 0; this.diziT = this.t; } cag('ARAYUZ', 'sayac', this.sayac, this.hedefler); OLAY.emit('topla', { n: n, konum: konum || null, sayac: this.sayac, dizi: this.dizi }); return this.sayac; },
    ilerle: function (k) { this.yol = MV.kis(k, 0, 1); cag('ARAYUZ', 'ilerleme', this.yol); },
    /* üst üste 3 tökezlemede yardım artar; hiç gösterilmez */
    tokezle: function () { if (this.bitmis) return; this.tokez++; if (this.tokez >= 3) { this.tokez = 0; this.yardim = Math.min(1, this.yardim + .25); } this.tokezT++; OLAY.emit('tokezle', { yer: this.ad }); },
    basari: function () { this.tokez = 0; this.yardim = Math.max(0, this.yardim - .04); },
    buyukAn: function () { if (this.buyukte || this.bitmis) return; this.buyukte = true; if (this.evre === 'goster') gosterBitir(this); this.evre = 'buyuk'; cag('MUZIK', 'yogun', 1); cag('ARAYUZ', 'hud', false); OLAY.emit('buyukAn', { yer: this.ad }); },
    soyle: function (a, o) { cag('ANLATICI', 'soyle', a, o); }, cal: function (s, o) { cag('SES', 'cal', s, o); },
    /* hayalet el. yol: [[x,y],…] px ya da Vector3 dizisi */
    el: function (yol, o) { yol = [].concat(yol || []).map(nokta); if (yol.length === 2 && typeof yol[0] === 'number') yol = [yol]; this.elSon = [yol, o || ELYAZ]; this.elT = this.t; if (var_('ARAYUZ', 'el')) cag('ARAYUZ', 'el', yol, o || ELYAZ); else elYedek(yol, o || ELYAZ); },
    elBitir: function () { cag('ARAYUZ', 'elBitir'); elYedekBitir(); },
    /* oyunda bir kez geçen parlak balon. Dokununca (72 px) kendiliğinden yakalanır; oyunun kendi yakalama biçimi varsa y.kesifAl(). Dönen: {grup, hiz:Vector3} — grup.position'u sen de sürebilirsin (hiz.set(0,0,0)) */
    kesifBalonu: function (konum) {
      if (this._balon || this._kesif || this.bitmis || (this._kesif = KAYIT.kesifSonraki(this.ad)) === null) { return null; } var id = this._kesif, d = null; this._kesif = null;
      if (var_('DEKOR', 'balonKesif')) d = cag('DEKOR', 'balonKesif'); if (!d || !d.grup) { d = { grup: new THREE.Group() }; var m = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 18), new THREE.MeshBasicMaterial({ color: '#ffd23a' })); d.grup.add(m); }
      if (konum) d.grup.position.set(konum.x !== undefined ? konum.x : konum[0], konum.y !== undefined ? konum.y : konum[1], (konum.z !== undefined ? konum.z : konum[2]) || 0); this.grup.add(d.grup); return this._balon = { id: id, grup: d.grup, nesne: d, hiz: new THREE.Vector3(0, .35, 0), t: 0 };
    },
    kesifAl: function () { var b = this._balon; if (!b) return null; this._kesif = b.id; ekran.copy(b.grup.getWorldPosition(ekran)); this.balonSil(); KAYIT.kesifEkle(b.id); this.cal('yildiz'); cag('EFEKT', 'halka', ekran, { renk: '#ffd23a' }); this.soyle(b.id, { oncelik: 1 }); return b.id; },
    balonSil: function () { var b = this._balon; if (!b) return; this._balon = null; this.grup.remove(b.grup); },
    /* oyun bitti: en az 1 yıldız; kayıt + tören */
    bitti: function (s) {
      if (this.bitmis) return; if (this.evre === 'goster') gosterBitir(this); this.bitmis = true; this.evre = 'bitti'; s = s || {}; var n = MV.kis(Math.round(s.yildiz || 1), 1, 3), k = this.kademe; this.elBitir(); this.balonSil(); cag('ARAYUZ', 'hud', false);
      if (B.toren) n = MV.kis(B.toren, 1, 3); var c = KAYIT.bitir(this.ad, { yildiz: n, skor: s.skor === undefined ? this.sayac : s.skor, kademe: k });
      sonuc = { yer: this.ad, kademe: k, yildiz: n, skor: s.skor === undefined ? this.sayac : s.skor, sure: +this.t.toFixed(1), tokez: this.tokezT, yardim: +this.yardim.toFixed(2) }; YER.sonuc = sonuc; YER.sonuclar.push(sonuc); if (YER.sonuclar.length > 200) YER.sonuclar.shift();
      this.torenBilgi = { yer: this.ad, yildiz: n, kesif: [c.kesif, this._kesif].filter(Boolean), yeniKesif: c.kesif, parca: c.parca, kademe: k, kademeAtladi: c.kademeAtladi, yeniYildiz: c.yeniYildiz, rekor: c.rekor, plutonAcildi: c.plutonAcildi, skor: sonuc.skor };
      this.torenBekle = s.bekle === undefined ? .8 : s.bekle; this.torenT = 0; this.torenOldu = false; OLAY.emit('oyunBitti', sonuc); UZAY.git('toren');
    }
  };
  var ekran = new THREE.Vector3();
  function nokta(p) { if (p && p.isVector3) { var e = KAMERA.ekran(p); return [e.x, e.y]; } return p; }

  /* ---------- yedekler: arayüz dosyası yoksa ---------- */
  var elK = null, elA = null;
  function elYedek(yol, o) { elYedekBitir(); if (!yol.length) return; elK = elK || Object.assign(document.createElement('div'), { id: 'el-yedek' }); elK.style.cssText = 'position:fixed;left:-36px;top:-36px;width:72px;height:72px;border-radius:50%;background:#fff9;border:5px solid #2b1540;z-index:30;pointer-events:none;box-sizing:border-box'; document.body.appendChild(elK); elA = elK.animate(yol.concat(yol.length < 2 ? yol : []).map(function (p, i) { return { transform: 'translate(' + p[0] + 'px,' + p[1] + 'px) scale(' + (yol.length < 2 && i ? .7 : 1) + ')' }; }), { duration: (o.sure || 1.2) * 1000, iterations: 3 }); elA.onfinish = elYedekBitir; }
  function elYedekBitir() { if (elA) { elA.onfinish = null; elA.cancel(); elA = null; } if (elK) elK.remove(); }
  var trn = null;
  function torenYedek(b) {
    torenYedekSil(); trn = document.createElement('div'); trn.style.cssText = 'position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;gap:5vw;background:#1b114788';
    trn.innerHTML = '<button data-i="b" style="font-size:80px;width:150px;height:150px;border-radius:50%;border:6px solid #2b1540;background:#7be0b4">&#8635;</button><div style="font-size:120px;color:#ffd23a;-webkit-text-stroke:4px #2b1540">' + '&#9733;'.repeat(b.yildiz) + '</div><button data-i="r" style="font-size:80px;width:150px;height:150px;border-radius:50%;border:6px solid #2b1540;background:#ff8a1e">&#9650;</button>';
    trn.addEventListener('click', function (e) { var d = e.target.getAttribute('data-i'); if (d) { torenYedekSil(); if (d === 'b') YER.yeniden(); else YER.cik(); } }); document.body.appendChild(trn);
  }
  function torenYedekSil() { if (trn) trn.remove(); trn = null; }
  var per = null;
  function perdeYedek(renk, k) { if (!per) { per = document.createElement('div'); per.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;transition:opacity .35s;opacity:0'; document.body.appendChild(per); per.offsetWidth; } per.style.background = renk; per.style.opacity = k; return new Promise(function (t) { setTimeout(t, B.atla ? 0 : 370); }); }

  /* ---------- kurma / bellek ---------- */
  async function kurYer(ad) {
    var t = T[ad]; if (!t) return null; var y = BEL.find(function (x) { return x.ad === ad; }); if (y) { BEL.splice(BEL.indexOf(y), 1); BEL.push(y); await y.soz; return y; }
    y = new Y(ad, t); BEL.push(y); ayikla(y);
    y.soz = (async function () {
      var L = t.karakter || ['feza']; if (window.KARAKTER) { try { await KARAKTER.yukle(L); } catch (e) { UZAY.hata(ad + ' karakter', e); }
        for (var j = 0; j < L.length; j++) try { var k = KARAKTER.olustur(L[j], 'uzay', {}); y.k[L[j]] = k; isaretle(k); y.grup.add(k.grup); await MV.nefes(); } catch (e) { UZAY.hata(ad + ' ' + L[j], e); } }
      SAHNEZ.add(y.grup); if (t.kur) try { await Promise.race([t.kur(y), new Promise(function (r) { setTimeout(r, 20000); })]); } catch (e) { UZAY.hata(ad + '.kur', e); }
      if (!MV.pc && MV.hiz.karakter) for (var a in y.k) try { await MV.hiz.karakter(y.k[a], a); } catch (e) { UZAY.hata('hiz', e); } if (!MV.pc && MV.hiz.gok) try { await MV.hiz.gok(y.grup); } catch (e) { UZAY.hata('hiz gök', e); } y.kurulu = true;
    })(); await y.soz; ayikla(y); return y;
  }
  /* bellekte en çok ENCOK durak; kurulmakta olan silinemez, o yüzden kurulum bitince bir daha bakılır */
  function ayikla(y) { while (BEL.length > ENCOK) { var i = BEL.findIndex(function (x) { return x !== simdi && x !== y && x.kurulu; }); if (i < 0) break; sil(BEL.splice(i, 1)[0]); } }
  function isaretle(k) { var g = k.guncelle; k.guncelle = function (dt, x, z) { k._yerKare = ZAMAN.kare; return g.call(k, dt, x, z); }; }
  function sil(y) {
    dene(y, 'bosalt'); for (var a in y.k) { if (MV.hiz.birak) MV.hiz.birak(y.k[a]); try { if (y.k[a].sil) y.k[a].sil(); } catch (e) { UZAY.hata('karakter sil', e); } } SAHNEZ.remove(y.grup);
    y.grup.traverse(function (o) { if (!o.geometry) return; if (!o.geometry.userData.ortak) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); y.grup.clear(); y.silindi = true;     // geometri ortak kullanılıyorsa three gerekince yeniden yükler; dokuyu bosalt bırakır
  }

  /* ---------- akış ---------- */
  function temizSahne(y) { SAHNEZ.background = G = G || new THREE.Color(); G.set(y.tanim.renk && y.tanim.renk.gok || '#1b1147'); SAHNEZ.fog = null; gokAyar(y); }
  /* uzay arka planı: tanımda uzay:true ise durağın temasıyla görünür; değilse kapalıdır (kendi göğünü çizer). basla içinde GOK.goster/tema ile değiştirilebilir */
  function gokAyar(y) { if (!window.GOK || !GOK.goster) return; try { if (y && y.tanim.uzay && GOK.tema && (!GOK.temalar || GOK.temalar.indexOf(y.ad) >= 0)) GOK.tema(y.ad, 0); GOK.kay = 1; GOK.goster(!y || !!y.tanim.uzay); } catch (e) { UZAY.hata('gök', e); } }
  function baslat(y, tekrar) {
    y.sifirla(tekrar); y.grup.visible = true; ZAMAN.olcek = 1; torenYedekSil(); dinle(y); dene(y, 'basla'); UZAY.git('oyun');
    cag('ARAYUZ', 'hud', true); cag('ARAYUZ', 'sayac', 0, y.hedefler); cag('ARAYUZ', 'ilerleme', 0); if (var_('MUZIK', 'calis')) { cag('MUZIK', 'calis', y.tanim.muzik || y.ad); cag('MUZIK', 'yogun', 0); }
  }
  function oynat(y) {
    if (y.evre !== 'bekle') return; OLAY.emit('oyunBasla', { yer: y.ad, kademe: y.kademe, tekrar: y.tekrar });
    if (y.tanim.goster && !B.atla && !y.buyukBasla) { y.evre = 'goster'; y.gosterT = 0; dene(y, 'goster'); } else { y.evre = 'oyun'; if (B.toren) y.bitti({ yildiz: B.toren, bekle: 0 }); }
  }
  function gosterBitir(y) { y.evre = 'oyun'; y.t = 0; y.elT = -99; y.elBitir(); dene(y, 'gosterBitti'); }
  function dinle(y) {
    GIRDI.dinle(function (o) {
      if (simdi !== y || y.bitmis || y.evre === 'bekle') return; y.hareketsiz = 0; if (y.evre === 'goster') { if (o.tur !== 'bas') return; gosterBitir(y); } if (o.tur === 'bas') y.elBitir();
      if ((o.tur === 'bas' || o.tur === 'dokun') && y._balon) { var e = KAMERA.ekran(y._balon.grup.getWorldPosition(ekran)); if (Math.hypot(e.x - o.x, e.y - o.y) < 72) y.kesifAl(); }
      dene(y, 'parmak', o);
    });
  }
  function kapat() {
    acilisNo++; MV.kapali = false; var y = simdi; if (!y) return; simdi = null; YER.simdi = null; GIRDI.dinle(null); y.elBitir(); torenYedekSil(); y.balonSil(); dene(y, 'bitir'); y.grup.visible = false; cag('ARAYUZ', 'hud', false); cag('ANLATICI', 'sus');
    if (ortamYedek && MV.ortam) MV.ortam.value.copy(ortamYedek); SAHNEZ.fog = null; gokAyar(null); ZAMAN.yavas(1, 0);
  }
  function gecisVar() { return !!(window.GECIS && GECIS.acik); }
  var YER = window.YER = {
    tanimlar: T, sira: KAYIT.sira, simdi: null, sonuc: null, sonuclar: [], tanim: function (ad, t) { T[ad] = t; }, hazirla: function (ad) { return simdi || BEL.some(function (x) { return !x.kurulu && x.ad !== ad; }) ? Promise.resolve(null) : kurYer(ad).catch(function (e) { UZAY.hata('hazirla ' + ad, e); }); },
    ac: async function (ad, o) {
      o = o || {}; if (!T[ad]) { UZAY.hata('YER.ac', 'durak yok: ' + ad); return null; } kapat(); var no = ++acilisNo; cag('UCUS', 'kapat'); cag('GIRIS', 'kapat'); MV.kapali = MV.hazir && gecisVar();   // bulut perdesi kapalı: hazırlık daha büyük parçalarla, çabuk
      var y = await kurYer(ad); if (no !== acilisNo || !y) return null; if (y.isinma) await y.isinma; if (no !== acilisNo) return null; simdi = YER.simdi = y; KAYIT.son(ad); if (MV.ortam) { ortamYedek = ortamYedek || new THREE.Color(); ortamYedek.copy(MV.ortam.value); } temizSahne(y); y.evre = 'bekle'; baslat(y, false);
      /* basla'nın eklediği nesneler de ilk karede takılmasın: ısınana dek durak çizilmez (perde altında) */
      if (MV.hazir && MV.isitParca) { y.grup.visible = false; try { await MV.isitParca(y.grup, null, true); } catch (e) { UZAY.hata('ısıtma ' + ad, e); } y.isindi = true; if (no === acilisNo) y.grup.visible = true; } if (no !== acilisNo) return null; MV.kapali = false;
      y.kendiBasla = !o.bekle; if (y.kendiBasla && !gecisVar()) oynat(y); return y;
    },
    baslat: function () { if (simdi) oynat(simdi); }, kapat: kapat,
    yeniden: function () { var y = simdi; if (!y) return; dene(y, 'bitir'); y.balonSil(); temizSahne(y); if (ortamYedek && MV.ortam) MV.ortam.value.copy(ortamYedek); baslat(y, true); oynat(y); },
    in: async function (ad) {
      if (var_('GECIS', 'inis')) return cag('GECIS', 'inis', ad); if (!T[ad]) return; var r = T[ad].renk && T[ad].renk.perde || '#7a3fc0';
      UZAY.git('inis'); OLAY.emit('inis', { yer: ad }); await perdeYedek(r, 1); await YER.ac(ad, { bekle: true }); await perdeYedek(r, 0); YER.baslat();
    },
    cik: async function () {
      var y = simdi, ad = y ? y.ad : KAYIT.son() || 'dunya'; if (var_('GECIS', 'kalkis') && var_('UCUS', 'ac')) return cag('GECIS', 'kalkis', ad); var r = y && y.tanim.renk && y.tanim.renk.perde || '#7a3fc0'; UZAY.git('kalkis'); await perdeYedek(r, 1); kapat();
      if (var_('UCUS', 'ac')) await cag('UCUS', 'ac', ad); else await YER.ac(sonraki(ad)); await perdeYedek(r, 0);
    },
    sonraki: function (ad) { return sonraki(ad); },
    bilgi: function () { var y = simdi, o = { yer: y ? y.ad : null, bellek: BEL.map(function (x) { return x.ad; }), sonuc: sonuc }; if (y) { o.evre = y.evre; o.kademe = y.kademe; o.zor = y.zor; o.yardim = +y.yardim.toFixed(2); o.sayac = y.sayac; o.yol = +y.yol.toFixed(3); o.sure = +y.t.toFixed(2); o = Object.assign({}, dene(y, 'bilgi') || {}, o); } return o; }
  };
  function sonraki(ad) { var L = KAYIT.sira.filter(function (a) { return T[a] && (KAYIT.acik(a) || B.tur); }); if (!L.length) L = Object.keys(T); return L[(L.indexOf(ad) + 1) % L.length]; }

  UZAY.sistem('yer', { sira: 20, guncelle: function (dt) {
    var y = simdi; if (!y || !dt) return; var d = dt, a, k;
    if (y.evre === 'bekle') { if (y.kendiBasla && !gecisVar()) { oynat(y); return; } for (a in y.k) if (y.k[a].grup.visible) y.k[a].guncelle(dt, 0, 0); return; }                                // iniş perdesi açılırken: oyun başlamadı, karakterler canlı
    if (y.evre === 'goster') { y.gosterT += dt; d = dt * y.gosterHiz; if (y.gosterT >= 4) gosterBitir(y); }
    if (y.evre === 'oyun' || y.evre === 'buyuk') {
      y.hareketsiz = (y.hareketsiz || 0) + dt; if (y.oto && !y.bitmis) { if (y.tanim.oto) dene(y, 'oto', dt, y.oto); else otoYedek(y, dt); }
      if (y.hareketsiz > 7 && !GIRDI.p.basili && y.elSon && !y.oto && y.evre === 'oyun') { y.hareketsiz = 0; y.yardim = Math.min(1, y.yardim + .1); y.el(y.elSon[0], y.elSon[1]); }   // 7 sn dokunulmadı: el yeniden gösterir
    }
    y.t += d; y.dt = d; dene(y, 'guncelle', d); if (simdi !== y) return;
    for (a in y.k) { k = y.k[a]; if (k.grup.visible && k._yerKare !== ZAMAN.kare) k.guncelle(d, 0, 0); }                                                                            // oyunun kendisi güncellemediği karakterler donmasın
    var b = y._balon; if (b) { b.t += d; b.grup.position.addScaledVector(b.hiz, d); if (b.nesne.guncelle) b.nesne.guncelle(d, b.t); if (b.t > 14) y.balonSil(); }
    if (!y.bitmis && (y.bozuk > 180 || y.t > Math.max(240, (y.tanim.sure || 80) * 3))) { UZAY.hata('durak bitmedi, motor bitirdi', y.ad); y.bitti({ yildiz: 1 }); }   // çocuk bozuk ya da bitmeyen oyunda kilitlenmesin
    if (y.torenOldu && y.oto && B.oto && !B.yer && !B.tur && simdi === y && var_('ARAYUZ', 'bas') && ARAYUZ.bilgi().hazir && (y.otoT = (y.otoT || 0) + dt) > 4) { y.otoT = 0; ARAYUZ.bas('uzay'); return; }   // bütün oyunu oynayan deneme oyuncusu tören düğmesine de basar (yoksa tören parmak bekler)
    if (y.bitmis) { y.torenT += dt; if (!y.torenOldu && y.torenT >= y.torenBekle) { y.torenOldu = true; if (B.tur) { setTimeout(function () { if (simdi === y) YER.in(sonraki(y.ad)); }, 0); } else if (var_('ARAYUZ', 'toren')) { var s = cag('ARAYUZ', 'toren', y.torenBilgi); if (!s || !s.then) torenYedek(y.torenBilgi); else s.then(function (c) { if (simdi !== y || y.evre !== 'bitti') return; if (c === 'yeniden') YER.yeniden(); else if (c === 'uzay') YER.cik(); }).catch(function (e) { UZAY.hata('toren', e); }); } else torenYedek(y.torenBilgi); } }
  } });
  function otoYedek(y, dt) { y._ot = (y._ot || 0) - dt; if (y._ot > 0) return; y._ot = .4 + y.rnd(); GIRDI.sanal('dokun', MV.en * (.2 + .6 * y.rnd()), MV.boy * (.25 + .5 * y.rnd())); }

  /* ---------- gök: gok.js kendi sistemini kurmadıysa burası sürer ---------- */
  UZAY.sistem('gok', { sira: 40, kur: function (c) { if (window.GOK && GOK.kur && !GOK.kurulu) { GOK.kur({ renderer: c.cizici, sahne: c.sahne, kamera: c.kamera, kalite: MV.pc ? 1 : .7 }); GOK.kurulu = true; } }, guncelle: function (dt) { if (window.GOK && GOK.guncelle && GOK.kurulu && !GOK.kendi) GOK.guncelle(dt, ZAMAN.t); } });

  /* ---------- açılış: perde altında ilk sahne hazırlanır (window.hazir olduğunda ekran hazırdır) ---------- */
  MV.hazirlik.push(async function () {
    if (YER.elle) return; var ad = B.yer; if (B.tur && !ad) ad = sonraki('pluton');
    if (ad && T[ad]) { await YER.ac(ad, { bekle: true }); OLAY.once('acildi', function () { YER.baslat(); }); return; }
    if (ad) UZAY.hata('durak yok', ad);
    if (var_('UCUS', 'ac') && (B.ucus || B.atla || !var_('GIRIS', 'ac'))) return cag('UCUS', 'ac', typeof B.ucus === 'string' ? B.ucus : KAYIT.son() || 'dunya');
    if (var_('GIRIS', 'ac')) { OLAY.emit('durum', 'giris'); return cag('GIRIS', 'ac'); }
    var i = Object.keys(T).length ? sonraki('pluton') : null; if (i) { await YER.ac(i, { bekle: true }); OLAY.once('acildi', function () { YER.baslat(); }); }
  });
  if (B.defter) OLAY.once('acildi', function () { cag('DEFTER', 'ac'); });
})();
