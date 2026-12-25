# Feza Uzay (`feza-uzay`)

Feza roketini parmağıyla uçurur, 10 durağın her birinde o yerin gerçeğinden doğan ayrı bir oyun oynar. Ortak kurallar (üst klasör) BAĞLAYICIDIR.
Feza 5 yaşında ve OKUMA BİLMİYOR: ekranda yazı yok (yalnız oyunun adı ve rakamlar).

## Ebeveynin istekleri (özü)
- Eski oyun "çok statik, kütük gibi" geldi, Feza oynamadı: her şey hareketli ve canlı olacak. Yürü-dur-dokun görevi YOK.
- Gezegenleri keşfedecek, bilgi alacak, eğlenecek; gezegen SEÇERKEN BİLE eğlenecek (menü değil, uçuş).
- Dinozor, Meyve ve Futbol oyunlarının kalitesinde olacak: grafik, animasyon, giriş ekranı, eğlence.
- Kolay oyundan çabuk sıkılıyor: ilk tur bile biraz mücadele ister; zorluk görünmeden artar, zorlanınca yumuşar.
- Çok dönen kamerayı sevmiyor. "Hızlı geçiyor, ne yapacağını anlamıyor": her oyun ilk saniyelerde kendini GÖSTERİR.
- "Çok zor olmasın ama çok acayip kolay da olmasın" (25 Aralık 2026): ~20. sn'den sonra gerçek uğraş olsun; dokunmadan ilerlenmesin.
- **Tek parmak, tek hareket** (25 Aralık 2026: "Mars aracının kontrolleri çok zor, bazı gezegenler anlaşılmıyor, 5 yaş için biraz zor"): her durakta tek hareket; el gösterir, çocuk yapana dek oyun bekler; dokunulmazsa ilerlemez. "Ne çok zor olsun ne de bir şey yapmadan kazanılsın." İkinci hareket ya da tam zamanlama EKLEME.
- Söz dili 5 yaşa uygun: öldürmek, ölmek, düşman, silah gibi sözler yok; "yendin", "başardın", "yaramaz" olur.
- **Bir kerelik sıfırlama:** ebeveyn istedi; `kayit.js` içindeki `sifir` işaretini (`2026-12-25`) DEĞİŞTİRME, yoksa bütün ilerleme yeniden silinir.
  Hatanın komik ama gerçek bedeli var (saçılır, geri toplanır). Yalnız yıldız sınırını yükseltmek yetmez.
- "Ne yapacağını anlayabilsin; hem sesle hem görsel yardımla" (25 Aralık 2026): her yeni kural ilk gelişinde tek başına, yavaş ve bedelsiz gelir;
  söz (`ANLATICI.dikkat`) ile gösteren el AYNI anda. Tek seferde tek yenilik; hatanın nedeni görünsün.

## Değişmeyenler
- **İşaret dili her durakta aynı:** altın yanıp sönen halka = buraya git/dokun · turuncu kenar = dikkat, kaç · pembe kalp = dost, dokunma · altın parıltı = değerli.
- Her durak ayrı oyun, ayrı parmak hareketi. İki durak birbirine benzemesin.
- Kamera yönü HİÇ dönmez ya da yatmaz; yalnız kayar, hafif yaklaşır.
- Ceza, can, "kaybettin", geri sayım baskısı, silah, korkutucu ya da kızgın yüz yok. Çarpınca komik tepki; en az 1 yıldız.
- İlk saniyeler dolu: gösterme ≤4 sn (dokununca kesilir), ilk 10 sn'de bir başarı, 6 sn'den uzun boşluk yok. Oyun 60-95 sn, en güzel an sonda.
- Bilgiler NASA kaynaklı ve doğru; kesin olmayan "düşünüyor" diye söylenir. Bir söz ≤12 sözcük, tek bilgi. Uzaylılar hayalî; bilgiyle karışmaz.
- Feza'nın yüzü ve saçı onaylıdır, değiştirme. Çocuğun fotoğrafı ya da kişisel bilgi bu klasöre girmez.
- Tek görünüş dili: `MV.boya` + `MV.kontur`; fotoğraf doku, düz tek renk büyük yüzey, köşeli kütük nesne yok. Aynı anda tek büyük efekt; yüz örtülmez.
- Üst 36 px ve alt 64 px'te düğme yok (`&serit` gösterir).

## Dosyalar (`src/`, klasik betik; sıra `yukle.js`'te; her dosyanın başında kullanımı yazar)
- **Motor:** `cekirdek.js` (MV, UZAY, OLAY, döngü), `goruntu.js`, `hiz.js` (iPad hafifletmesi), `girdi.js`, `kamera.js`, `yer.js` (durak akışı), `kayit.js`.
- **Duraklar:** `yer_<ad>.js`, büyükse `yer_<ad>_2.js` (`YER.tanim`): merkur venus dunya ay mars jupiter saturn uranus neptun pluton.
- **Uçuş ve giriş:** `ucus.js`, `ucus_oyuncak.js`, `gecis.js` (iniş/kalkış), `roket.js`, `giris.js`+`giris.css`.
- **Karakter:** `iskelet.js`, `hareket_uzay.js`, `kar_*.js`; modeller `model/*.js`. **Sahne:** `gezegen.js`, `gok.js`, `dekor.js`, `efekt.js`.
- **Arayüz:** `arayuz.js`+`style.css`, `ikon.js`, `defter.js`+`defter.css`, `kesif.js` (çıkartmalar; `resim/kesif_kureler.js`).
- **Ses:** `ses.js`, `muzik.js`, `muzik/*.js` (üretimi `muzik/uretim/`). **Anlatıcı:** metnin tek yeri `sozler.js`; değişince `python gen_voice.py` → `sesler/anlatici.js`.
  Ses, öteki yeni oyunlardaki gibi bilgisayarda çalışan VoxCPM2 kadın sesidir (Emel değil).
- `deneme/` (tek parça deneme sayfaları), `uretim/` ve ses örneği (`sesler/.anlatici_ornek.flac`) GitHub'a gitmez, Dropbox'ta durur.
- Eksik ya da bozuk dosya oyunu durdurmaz: `UZAY.bilgi().hatalar` ve `.eksik` boş olmalı.
- **Ay:** 8 basamak yukarı tırmanma, her katta yeni yer; Feza kendiliğinden zıplar, çocuk yalnız yönlendirir.
- **Mars:** kum tepeleri → kanyon → yanardağ yamacı, sonunda büyük uçuş; robot dost eşlik eder (manzara hep değişsin). Kumanda (ebeveyn eskisini çok zor buldu, 25 Aralık 2026): araç kendi gider, bas = uç, bırak = in; ikinci hareket ekleme.

## Kayıt
- `localStorage.fezaUzay2`; yalnız `KAYIT` yazar. ANAHTARI DEĞİŞTİRME, yoksa Feza'nın yıldızları gider. `?sessiz` iken diske yazılmaz.
- Durak başına 3 kademe × 3 yıldız (toplam 90), 11 roket parçası, 40 çıkartma. Plüton 5 durakta yıldız alınınca açılır.

## Yayın ve internetsiz çalışma
- `yayinla.command` önce `python3 tools/sw_uret.py` çalıştırır: `sw.js` listesini ve `index.html`'deki `MV_SURUM` damgasını yazar. `sw.js` elle değiştirilmez.
- Önbellek öneki `feza-uzay-`. Sonradan betik yükleyen kod `MV.betik` / `MV.yol` kullanır (eski ve yeni dosya karışmasın).

## Deneme
- Her zaman `?sessiz`. Bayraklar: `atla yer=mars kademe=0..2 zor=N oto oto=cocuk oto=iyi hiz=N tohum=N buyuk` (büyük andan 5 sn önce)
  `ucus defter toren=1..3 yildiz=N acikhepsi tur` (bütün duraklar) `pc ipad serit sw0`.
- Elle sürme: `UZAY.adim(sn)`, `UZAY.ciz()`, `UZAY.bilgi()`. Tek durak: `deneme/ornek_yer.html?yer=mars`. Ekran kartıyla, görünmez, tek tarayıcı.
- Boylar: 1366×1024 (esas), 1194×834, 844×390, 834×1194.
- Sınırlar (hedef): `&ipad` ≤330 bin üçgen / 110 çizim, `&pc` ≤650 bin / 170; doku ≤90 MB; toplam indirme ≤30 MB. Kısıntı yalnız iPad ayarında. Gerçek iPad'de ölçülmedi.
- Kare başına yeni nesne üretme; `guncelle(dt)`'de yalnız verilen dt'yi kullan. Paylaşılan geometriyi (`DEKOR`) silme.
