/* Feza Uzay — internetsiz çalışma (service worker). tools/sw_uret.py yazar; elle değiştirme.
   index.html önce ağdan (güncel kalsın), diğer dosyalar önce önbellekten.
   Eski önbellekleri silerken YALNIZ 'feza-uzay-' ile başlayanları siler (aynı sitedeki diğer oyunlara dokunmaz). */
'use strict';
const PREFIX = 'feza-uzay-';
const SURUM = '675b19f4b6';
const CACHE = PREFIX + 'v' + SURUM;
const DOSYALAR = [
  './',
  'defter.css',
  'giris.css',
  'index.html',
  'manifest.webmanifest',
  'style.css',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'lib/three.js',
  'model/bilbo.js',
  'model/feza.js',
  'model/piril.js',
  'muzik/efekt.js',
  'muzik/m_ay.js',
  'muzik/m_dunya.js',
  'muzik/m_giris.js',
  'muzik/m_jupiter.js',
  'muzik/m_mars.js',
  'muzik/m_merkur.js',
  'muzik/m_neptun.js',
  'muzik/m_pluton.js',
  'muzik/m_saturn.js',
  'muzik/m_ucus.js',
  'muzik/m_uranus.js',
  'muzik/m_venus.js',
  'resim/kesif_kureler.js',
  'sesler/anlatici.js',
  'src/anlatici.js',
  'src/arayuz.js',
  'src/cekirdek.js',
  'src/defter.js',
  'src/dekor.js',
  'src/efekt.js',
  'src/gecis.js',
  'src/gezegen.js',
  'src/girdi.js',
  'src/giris.js',
  'src/gok.js',
  'src/goruntu.js',
  'src/hareket_uzay.js',
  'src/hiz.js',
  'src/ikon.js',
  'src/iskelet.js',
  'src/kamera.js',
  'src/kar_bilbo.js',
  'src/kar_feza.js',
  'src/kar_piril.js',
  'src/kar_uzayli.js',
  'src/kayit.js',
  'src/kesif.js',
  'src/muzik.js',
  'src/roket.js',
  'src/ses.js',
  'src/sozler.js',
  'src/ucus.js',
  'src/ucus_oyuncak.js',
  'src/yer.js',
  'src/yer_ay.js',
  'src/yer_ay_2.js',
  'src/yer_ay_zor1.js',
  'src/yer_dunya.js',
  'src/yer_dunya_2.js',
  'src/yer_jupiter.js',
  'src/yer_mars.js',
  'src/yer_mars_2.js',
  'src/yer_merkur.js',
  'src/yer_neptun.js',
  'src/yer_pluton.js',
  'src/yer_pluton_2.js',
  'src/yer_saturn.js',
  'src/yer_uranus.js',
  'src/yer_uranus_2.js',
  'src/yer_venus.js',
  'src/yer_venus_2.js',
  'src/yukle.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    var eksik = 0;
    // altışar altışar indir (oyunun kendi dosyaları beklemesin), inmeyeni iki kez daha dene
    var sira = DOSYALAR.slice(), al = function (u, n) { return c.add(new Request(u, { cache: 'reload' })).catch(function () { if (n < 2) return new Promise(function (t) { setTimeout(t, 800 * (n + 1)); }).then(function () { return al(u, n + 1); }); eksik++; }); };
    var kol = function () { return sira.length ? al(sira.shift(), 0).then(kol) : null; };
    return Promise.all([kol(), kol(), kol(), kol(), kol(), kol()]).then(function () {
      // Eski Feza Uzay'dan (feza-uzay-v46 ve öncesi) geçiş: o sürümün sayfası 'gec' demeyi bilmez ve her şeyi kendi önbelleğinden verir; dosyalar tamamsa beklemeden geç (eski sayfa kendini yeniler).
      if (!eksik) return caches.keys().then(function (ks) { if (ks.some(function (k) { return /^feza-uzay-v\d{1,3}$/.test(k); })) return self.skipWaiting(); });
      // Yarım inen güncelleme eskiyle karışmasın: çalışan eski sürüm varsa o kalsın, sonraki açılışta yeniden denensin. İlk kurulumda eksikler oynarken tamamlanır.
      if (self.registration.active) return caches.delete(CACHE).then(function () { throw new Error(eksik + ' dosya inmedi'); });
    });
  }));
});
// Yeni sürüm, sayfa bütün dosyalarını yükleyip haber verince etkinleşir (yükleme ortasında sürüm değişmesin).
self.addEventListener('message', function (e) { if (e.data === 'gec') self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.startsWith(PREFIX) && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function sayfaMi(req) {
  if (req.mode === 'navigate') return true;
  var p = new URL(req.url).pathname;
  return /\/$/.test(p) || /\/index\.html$/.test(p);
}

/* Safari ses dosyalarını parça parça (Range) ister; önbellekteki tam dosyadan o parçayı ver */
function parca(req, r) {
  var a = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!a || r.status !== 200) return r;
  return r.arrayBuffer().then(function (b) {
    var n = b.byteLength, i = +a[1], j = a[2] ? Math.min(+a[2], n - 1) : n - 1;
    if (i >= n) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
    return new Response(b.slice(i, j + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || '', 'Content-Range': 'bytes ' + i + '-' + j + '/' + n, 'Content-Length': String(j - i + 1), 'Accept-Ranges': 'bytes' } });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (sayfaMi(req)) {
    // index.html: önce ağ; ağ yoksa, hata verirse ya da 3 saniyede yanıt gelmezse (zayıf internet) önbellek
    var eldeki = function () { return caches.open(CACHE).then(function (c) { return c.match('index.html').then(function (r) { return r || c.match('./'); }); }); };
    var ag = fetch(req);
    e.respondWith(Promise.race([ag, new Promise(function (_, yok) { setTimeout(yok, 3000); })]).then(function (r) { return r.ok ? r : eldeki().then(function (k) { return k || r; }); })
      .catch(function () { return eldeki().then(function (k) { return k || ag; }); }));
    return;
  }
  // Sayfa bu sürümden yeni (ya da eski) ise dosyası buradan verilmez: önce ağ, internet yoksa eldeki. Eski ve yeni dosyalar böyle karışmaz.
  var s = new URL(req.url).searchParams.get('s');
  if (s && s !== SURUM) { e.respondWith(fetch(req).catch(function () { return caches.open(CACHE).then(function (c) { return c.match(req, { ignoreSearch: true }); }); }).then(function (r) { return r || Response.error(); })); return; }
  // diğerleri: önce önbellek, yoksa ağ (ve önbelleğe koy)
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return parca(req, hit);
      return fetch(req).then(function (r) {
        if (r && r.status === 200 && r.type === 'basic') c.put(req.url.split('?')[0], r.clone());
        return r;
      });
    });
  }));
});
