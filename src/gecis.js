/* Geçiş: gezegenin renginde boyalı bulutların içinden uçuş. Sahibi: ucus.
   GECIS.perde(renk, k, {mx, my, ters})  k: 0 açık … 1 bütünüyle kapalı · ters: ortadan dışa AÇILIR (yoksa ortadan dışa KAPANIR) · mx,my: merkez (-1..1)
   GECIS.inis(ad)   → Promise (oyun sahnesi göründü)   uçuş süzülür, bulut kapanır, YER.ac(ad), bulut açılır (2.2 sn; dokununca hızlanır)
   GECIS.kalkis(ad) → Promise (uçuş göründü)           bulut kapanır, YER.kapat(), UCUS.ac(ad), bulut açılır (1.4 sn)
   GECIS.acik       geçiş sürüyor mu */
(function () {
  'use strict';
  var RENK = { gunes: '#ffb13a', merkur: '#a79fc4', venus: '#f2a13a', dunya: '#6fc4f7', ay: '#cfcbe2', mars: '#e0703a', jupiter: '#e8a468', saturn: '#f0cf8c', uranus: '#9fe8e4', neptun: '#4f8cf0', pluton: '#e6cbd6', uzay: '#6a4fd0' };
  var ag = null, u = null, is = null, hizli = false;
  function kur() {
    if (ag) return ag;
    u = { uK: { value: 0 }, uT: { value: 0 }, uO: { value: 1.33 }, uM: { value: new THREE.Vector2() }, uTers: { value: 0 }, uR: { value: new THREE.Color('#e0703a') } };
    var m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `precision highp float; varying vec2 vQ; uniform float uK,uT,uO,uTers; uniform vec2 uM; uniform vec3 uR;
      float h(float n){ return fract(sin(n*127.1+3.3)*43758.5453); }
      /* tombul boyalı bulut öbekleri: kapanırken üst üste şişer, açılırken yanımızdan geçip dağılır */
      void main(){
        vec2 p=(vQ-uM)*vec2(uO,1.); float enb=length(vec2(uO,1.)*(1.+abs(uM))), pk=.004;
        vec3 ak=mix(uR,vec3(1.,.99,.97),.80), or=mix(uR,vec3(1.),.42), ko=uR*vec3(.86,.72,.92), mur=mix(vec3(.024,.007,.05),uR*.25,.35);
        float dolu=uTers<.5?smoothstep(.80,.97,uK):smoothstep(.93,1.,uK); vec3 r=mix(or,ko,smoothstep(.2,1.4,length(p))); float A=dolu;
        for(int i=0;i<17;i++){ float fi=float(i), u=(fi+.5)/17.; float aci=fi*2.39996+.7, ro=sqrt(1.-u)*enb*1.02, g, by=enb*(.27+.13*h(fi));
          if(uTers<.5){ float ge=.42*h(fi+20.)+.18*(1.-u); g=clamp((uK-ge*.8)/.42,0.,1.); g=1.-(1.-g)*(1.-g); ro*=.78+.22*g; }
          else { float c=1.-uK; g=1.+c*.7; ro+=pow(c,1.15)*(enb*1.75)*(.8+.4*h(fi+7.)); }
          if(g<=.001) continue; vec2 m=vec2(cos(aci),sin(aci))*ro; float s=by*g; vec2 q=p-m; if(dot(q,q)>s*s*2.9) continue;
          float en=1e3, wt=0.; vec2 nn=vec2(0.); for(int j=0;j<6;j++){ float fj=float(j), b=fj*1.2566+h(fi*3.1)*6.28+uT*.25*(h(fi)-.5); vec2 o=j==5?vec2(0.):vec2(cos(b)*1.12,sin(b)*.78)*.62*s; float rr=j==5?s*.78:s*(.40+.24*h(fi*7.+fj)); vec2 w=q-o; float d=length(w)-rr; en=min(en,d); float we=exp(-d/s*9.); nn+=w/rr*we; wt+=we; } nn/=wt;
          float a=smoothstep(pk,-pk,en); if(a<=0.) continue; float is=dot(nn,vec2(-.46,.80))+dot(q/s,vec2(-.22,.40))+.07*sin(q.x/s*7.+fi)+.05*sin(q.y/s*9.-q.x/s*4.);
          vec3 c=mix(ko,or,smoothstep(-.95,-.25,is)); c=mix(c,ak,smoothstep(.0,.42,is)); c=mix(c,vec3(1.),smoothstep(.75,1.15,is)*.6); c=mix(mur,c,smoothstep(.003,.011,-en)); r=mix(r,c,a); A=max(A,a); }
        gl_FragColor=vec4(r,A); if(A<.004) discard;
        #include <colorspace_fragment>
      }` });
    ag = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); ag.frustumCulled = false; ag.renderOrder = 9999; ag.visible = false; ag.name = 'perde'; SAHNE.kamera.add(ag); if (!SAHNE.kamera.parent) SAHNE.sahne.add(SAHNE.kamera);
    if (!MV.pc && MV.hiz && MV.hiz.perde) try { MV.hiz.perde(ag); } catch (e) { UZAY.hata('geçiş hız', e); }   // iPad: yarı ölçüde çizilir
    return ag;
  }
  function perde(renk, k, o) {
    kur(); if (renk) u.uR.value.set(renk); u.uK.value = k; u.uTers.value = o && o.ters ? 1 : 0; u.uM.value.set(o && o.mx || 0, o && o.my || 0); u.uO.value = (MV.en || 4) / (MV.boy || 3); ag.visible = k > .001;
  }
  function renkBul(ad) { var t = window.YER && (YER.tanimlar && YER.tanimlar[ad] || YER.liste && YER.liste[ad]); return t && t.renk && t.renk.perde || RENK[ad] || RENK.uzay; }
  /* evreler: [{sure, f(k), bas(), bekle}] sırayla */
  function yurut(E) { return new Promise(function (t) { is = { E: E, i: 0, t: 0, son: t, bekliyor: false, basladi: false }; hizli = false; GECIS.acik = true; }); }
  function ilerle(dt) {
    if (u) u.uT.value += dt; if (!is) return; if (is.bekliyor) return;
    var e = is.E[is.i], z = is; if (!is.basladi) { is.basladi = true; if (e.bas) try { var s = e.bas(); if (s && s.then) { is.bekliyor = true; var d = function () { z.bekliyor = false; }; s.then(d, function (h) { UZAY.hata('geçiş', h); d(); }); return; } } catch (h) { UZAY.hata('geçiş', h); } }
    is.t += dt * (hizli && !e.sabit ? 2.4 : 1); var k = e.sure ? Math.min(1, is.t / e.sure) : 1; if (e.f) try { e.f(k); } catch (h) { UZAY.hata('geçiş', h); }
    if (k >= 1) { is.i++; is.t = 0; is.basladi = false; if (is.i >= is.E.length) { is = null; GECIS.acik = false; perde(null, 0); z.son(); } }
  }
  var M = { mx: 0, my: 0, ters: false }, atlaMi = function () { return UZAY.bayrak && UZAY.bayrak.atla; };
  var GECIS = window.GECIS = {
    acik: false, renk: renkBul, perde: perde,
    /* oyun sahnesinden önce: uçuş kendi süzülüşünü UCUS.suzul(ad,k) ile çizer */
    inis: function (ad) {
      if (is) return Promise.resolve(); var r = renkBul(ad), U = window.UCUS;
      OLAY.emit('durum', 'inis'); OLAY.emit('inis', { yer: ad }); if (window.SES && SES.cal) SES.cal('inis', {});
      return yurut([
        { sure: U && U.acik ? 1.3 : .01, bas: function () { if (U && U.acik) U.suzulBas(ad); }, f: function (k) { if (U && U.acik) U.suzul(k); var p = MV.kis((k - .55) / .45, 0, 1) * .72; M.ters = false; M.mx = M.my = 0; perde(r, p, M); } },
        { sure: .16, f: function (k) { perde(r, .72 + .28 * k, M); } },
        { sure: .02, bas: function () { if (U && U.acik) U.kapat(); if (window.YER && YER.ac) return YER.ac(ad, { bekle: true }); } },
        { sure: .04, sabit: true, bas: function () { M.ters = true; perde(r, 1, M); } },
        { sure: .8, f: function (k) { M.ters = true; perde(r, 1 - Math.pow(k, .95), M); if (k >= 1 && window.YER && YER.baslat) YER.baslat(); } }
      ]);
    },
    kalkis: function (ad) {
      if (is) return Promise.resolve(); var r = renkBul(ad); OLAY.emit('durum', 'kalkis'); if (window.SES && SES.cal) SES.cal('kalkis', {});
      return yurut([
        { sure: .45, f: function (k) { M.ters = false; M.mx = 0; M.my = -.5; perde(r, MV.yum(0, 1, k), M); } },
        { sure: .02, bas: function () { if (window.YER && YER.kapat) return YER.kapat(); } },
        { sure: .02, bas: function () { if (window.UCUS) return UCUS.ac(ad, { kalkis: true }); } },
        { sure: .04, sabit: true, bas: function () { M.ters = true; M.my = 0; perde(r, 1, M); } },
        { sure: .8, f: function (k) { M.ters = true; perde(r, 1 - Math.pow(k, .95), M); } }
      ]);
    }
  };
  UZAY.sistem('gecis', { sira: 58, kur: function () { kur(); }, guncelle: ilerle });
  addEventListener('pointerdown', function () { if (is) hizli = true; }, true);
})();
