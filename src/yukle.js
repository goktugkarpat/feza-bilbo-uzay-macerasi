/* Yüklenecek dosyalar, sırayla. Olmayan dosya oyunu durdurmaz (MV.eksik). Sahibi: motor. */
(function () {
  var L = ('goruntu hiz kayit girdi kamera iskelet hareket_uzay kar_feza kar_bilbo kar_piril kar_uzayli gezegen gok dekor efekt sozler anlatici muzik ses roket kesif yer ' +
    'yer_merkur yer_venus yer_dunya yer_ay yer_mars yer_jupiter yer_saturn yer_uranus yer_neptun yer_pluton ikon arayuz defter gecis ucus_oyuncak ucus giris').split(' '), n = 0;
  MV.parcali = true;
  function bitti() { MV.yuk(.05 + .3 * ++n / L.length); if (n === L.length) MV.kurulumBitir().then(UZAY.basla); }
  L.forEach(function (u) { var s = document.createElement('script'); s.async = false; s.src = MV.yol('src/' + u + '.js'); s.onload = bitti; s.onerror = function () { MV.eksik.push(u); bitti(); }; document.body.appendChild(s); });
})();
