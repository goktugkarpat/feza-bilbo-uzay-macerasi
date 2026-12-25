/* Living storybook station backdrop: vibrant indigo-violet-turquoise cosmic sky,
 * colorful drifting nebula clouds, twinkling comic 4-point stars, rainbow shooting
 * stars, slowly turning Earth, and Feza with Bilbo waving from the round window. */
(function (M) {
  'use strict';
  const IMG_W = 1672, IMG_H = 941;
  // The painted Earth limb and the window hole, in painting pixels.
  const EARTH = {x: 2429.2, y: 3053.2, r: 2986};
  const PORT = {x: 886, y: 401, r: 54};
  const SCRIPTS = ['vendor/three.js', 'assets/orbit/earth-art.js', 'model-data/feza-original.js', 'feza-astronaut.js', 'model-data/bilbo-original.js', 'bilbo-astronaut.js'];
  const loaded = new Map();
  function loadScript(src) {
    if (loaded.has(src)) return loaded.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.async = false;
      s.onload = resolve; s.onerror = () => reject(new Error(src));
      document.head.appendChild(s);
    });
    loaded.set(src, p);
    return p;
  }
  function needed(src) {
    if (src === 'vendor/three.js') return !window.THREE;
    if (src.endsWith('earth-art.js')) return !M.HubEarthArt;
    if (src.endsWith('feza-original.js')) return !M.FezaOriginal;
    if (src === 'feza-astronaut.js') return !M.createFezaAstronaut;
    if (src.endsWith('bilbo-original.js')) return !M.BilboOriginal;
    if (src === 'bilbo-astronaut.js') return !M.createBilboAstronaut;
    return true;
  }
  function image(src) {
    return new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => resolve(i));
      i.onerror = reject; i.src = src;
    });
  }

  const backdropVertex = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
  const backdropFragment = `
precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform vec2 uOff; uniform float uScale; uniform vec3 uEarth;
uniform float uTime; uniform float uSpin; uniform float uCloudSpin;
uniform vec3 uA; uniform vec3 uE1; uniform vec3 uE2; uniform vec3 uSun;
uniform sampler2D uSurface; uniform sampler2D uClouds; uniform vec4 uShoot; uniform vec2 uShootA;
uniform vec3 uMoon; uniform vec3 uNight;

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}

// Soft star dust layer with warm pastel tints.
vec3 starLayer(vec2 css,float cell,float density,float seed,float twinkle){
  vec2 g=css/cell, id=floor(g), f=fract(g);
  float e=h21(id+seed);
  if(e>density)return vec3(0.);
  vec2 pos=.18+.64*vec2(h21(id+seed+3.1),h21(id+seed+7.7));
  vec2 dv=(f-pos)*cell;
  float b=h21(id+seed+11.3); b=b*b;
  float size=.75+1.35*b;
  float ph=h21(id+seed+19.9)*6.2832, sp=.9+2.4*h21(id+seed+23.1);
  float tw=mix(1.,.45+.55*sin(uTime*sp+ph),twinkle);
  float core=exp(-dot(dv,dv)/(size*size*.95));
  float spike=0.;
  if(b>.35){
    float s=smoothstep(.45,1.,tw);
    spike=(exp(-abs(dv.x)*.95)*exp(-dv.y*dv.y*1.2)+exp(-abs(dv.y)*.95)*exp(-dv.x*dv.x*1.2))*.68*s*b;
  }
  float k=(core*(.42+1.15*b)+spike)*tw;
  float hue=h21(id+seed+5.);
  vec3 tint=hue>.72?vec3(1.,.90,.55):hue>.42?vec3(1.,.78,.96):vec3(.68,.94,1.);
  return tint*k;
}

// Storybook comic 4-point diamond sparkle stars that gently breathe and wink.
vec3 comicSparkles(vec2 css){
  float cell=116.; vec2 g=css/cell, id=floor(g), f=fract(g);
  if(h21(id+71.)>.46)return vec3(0.);
  vec2 dv=(f-(.22+.56*vec2(h21(id+73.1),h21(id+77.7))))*cell;
  float tw=.5+.5*sin(uTime*(1.1+1.5*h21(id+83.1))+h21(id+79.9)*6.2832);
  float pulse=.30+.70*tw*tw;
  float sz=5.0+5.5*h21(id+89.3);
  vec2 q=abs(dv)/(sz*(.72+.38*pulse));
  // Crisp curved 4-point star shape (superellipse p=0.45) + soft halo.
  float starDist=pow(pow(q.x+.001,.48)+pow(q.y+.001,.48),2.08);
  float starBody=smoothstep(1.06,.64,starDist);
  float halo=exp(-length(dv)*.22)*.42*pulse;
  float h=h21(id+85.);
  vec3 col=h>.66?vec3(1.,.92,.48):h>.34?vec3(.62,.97,1.):vec3(1.,.74,.92);
  vec3 core=mix(col,vec3(1.,.99,.95),smoothstep(.48,.12,starDist));
  return core*starBody*(.55+.55*pulse)+col*halo;
}

float vnoise(vec2 q){
  vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);
}

// Smooth B-spline reading of the 512 px cloud level.
vec4 bsW(float v){vec4 n=vec4(1.,2.,3.,4.)-v;vec4 s=n*n*n;float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x;return vec4(x,y,z,6.-x-y-z)*(1./6.);}
float cloudField(vec2 uv){
  const vec2 size=vec2(512.,256.);
  uv=uv*size-.5; vec2 f=fract(uv); uv-=f;
  vec4 xc=bsW(f.x), yc=bsW(f.y);
  vec4 c=uv.xxyy+vec2(-.5,1.5).xyxy;
  vec4 s=vec4(xc.xz+xc.yw,yc.xz+yc.yw);
  vec4 o=(c+vec4(xc.yw,yc.yw)/s)/size.xxyy;
  float a=textureLod(uClouds,o.xz,2.).r, b=textureLod(uClouds,o.yz,2.).r, e=textureLod(uClouds,o.xw,2.).r, g=textureLod(uClouds,o.yw,2.).r;
  float sx=s.x/(s.x+s.y), sy=s.z/(s.z+s.w);
  return mix(mix(g,e,sx),mix(b,a,sx),sy);
}

// Rainbow color ramp for shooting stars.
vec3 rainbow(float t){
  vec3 c1=vec3(1.,.90,.32);
  vec3 c2=vec3(1.,.42,.64);
  vec3 c3=vec3(.68,.42,1.);
  vec3 c4=vec3(.24,.90,.96);
  vec3 a=mix(c1,c2,smoothstep(0.,.33,t));
  vec3 b=mix(a,c3,smoothstep(.30,.66,t));
  return mix(b,c4,smoothstep(.64,1.,t));
}

void main(){
  vec2 css=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  vec2 p=(css-uOff)/uScale;
  vec2 d=(p-uEarth.xy)/uEarth.z;
  float rr=length(d);
  float above=(rr-1.)*uEarth.z;

  // Vibrant storybook indigo-violet-turquoise cosmic sky (joyful, never muddy black).
  float gx=clamp(p.x/1672.,0.,1.);
  float gy=clamp(p.y/941.,0.,1.);
  vec3 topLeft=vec3(.19,.13,.44);
  vec3 topRight=vec3(.13,.22,.50);
  vec3 lowMid=vec3(.09,.28,.54);
  vec3 col=mix(mix(topLeft,topRight,gx),lowMid,smoothstep(.15,.95,gy));

  // Warm dreamy sunrise glow just off the left edge.
  float sunD=length(p-vec2(-90.,425.));
  col+=vec3(.44,.22,.28)*exp(-sunD/260.)+vec3(.20,.11,.22)*exp(-sunD/660.);
  col+=vec3(1.,.76,.48)*exp(-sunD/155.)*.46+vec3(.54,.32,.26)*exp(-sunD/540.)*.32;
  col+=vec3(1.,.76,.48)*exp(-abs(p.y-425.)/11.)*exp(-max(p.x+90.,0.)/560.)*.24;

  float starMask=smoothstep(10.,88.,above);
  if(starMask>.001){
    // Multi-layered colorful storybook nebula clouds drifting gently across the sky.
    vec2 nq1=p/230.+vec2(uTime*.009,-uTime*.003);
    float neb1=vnoise(nq1)*.60+vnoise(nq1*2.2+6.3)*.28+vnoise(nq1*4.6+2.7)*.12;
    float band1=exp(-pow((p.y-145.+p.x*.12)/240.,2.));
    vec3 nebCol1=mix(vec3(.68,.24,.82),vec3(.16,.72,.88),vnoise(p/390.+vec2(11.,uTime*.004)));
    col+=nebCol1*smoothstep(.28,.82,neb1)*band1*starMask*.56;

    // Second warm magenta-peach cosmic cloud wisp.
    vec2 nq2=p/280.+vec2(-uTime*.006,uTime*.004)+vec2(19.4,8.2);
    float neb2=vnoise(nq2)*.64+vnoise(nq2*2.4+3.9)*.36;
    float band2=exp(-pow((p.y-320.-p.x*.07)/260.,2.));
    vec3 nebCol2=mix(vec3(.92,.38,.66),vec3(.44,.34,.92),vnoise(p/340.+5.1));
    col+=nebCol2*smoothstep(.34,.84,neb2)*band2*starMask*.36;

    col+=starLayer(css,46.,.68,0.,1.)*starMask*1.28;
    col+=starLayer(css+vec2(17.,9.),22.,.52,40.,.5)*starMask*.68;
    col+=comicSparkles(css+vec2(31.,57.))*starMask*1.08;
  }

  // Soft warm magical moonlight halo behind the smiling SVG crescent moon.
  vec2 md=(css-uMoon.xy)/max(uMoon.z,1.);
  float mr=length(md);
  if(mr<4.5){
    col+=vec3(1.,.90,.55)*(exp(-mr*1.05)*.26+exp(-mr*2.6)*.22)*starMask;
  }

  // Occasional rainbow shooting star with a gently twinkling comic star head & sparkling tail!
  if(uShootA.x>0.){
    vec2 q=css-uShoot.xy;
    float along=dot(q,uShoot.zw);
    float side=abs(q.x*uShoot.w-q.y*uShoot.z);
    float tail=clamp(-along/uShootA.y,0.,1.);
    float tailTwinkle=.84+.26*pow(.5+.5*sin(along*.26+uTime*10.),2.);
    float k=step(along,4.)*step(-uShootA.y,along)*exp(-side*side/(2.6+4.2*(1.-tail)))*pow(1.-tail,1.35)*tailTwinkle;
    vec3 rCol=mix(vec3(1.,.99,.92),rainbow(tail),smoothstep(.02,.22,tail));
    // Cute twinkling 4-point star flare + subtle diagonal twinkle rays at the head.
    vec2 hq=abs(q);
    vec2 dq=abs(vec2(q.x+q.y,q.x-q.y)*.7071);
    float headTwinkle=.78+.32*sin(uTime*16.);
    float diagTwinkle=.55+.45*sin(uTime*12.+1.4);
    float headStar=(exp(-(hq.x*.40+hq.y*1.35))+exp(-(hq.y*.40+hq.x*1.35)))*headTwinkle
      +(exp(-(dq.x*.56+dq.y*1.65))+exp(-(dq.y*.56+dq.x*1.65)))*.48*diagTwinkle
      +exp(-length(q)*.30)*1.68;
    // Tiny sparkling stardust glints trailing gently along the rainbow wake.
    float glintWave=pow(.5+.5*sin(along*.42+uTime*13.),6.)*step(along,-8.)*step(-uShootA.y*.82,along);
    float glint=glintWave*exp(-side*side/9.)*(1.-tail)*.65;
    col+=(rCol*k*2.15+vec3(1.,.97,.76)*(headStar*.92+glint))*uShootA.x*starMask;
  }

  // Bright turquoise-sky storybook halo above Earth's horizon.
  float ab=max(above,0.);
  float limbSun=dot(normalize(vec3(d.x,-d.y,.0001)),uNight);
  float limbDay=smoothstep(-.07,.05,limbSun), limbTwi=exp(-pow((limbSun+.012)/.05,2.));
  col+=(vec3(.52,.94,1.)*exp(-ab/7.)*.95+vec3(.24,.66,1.)*exp(-ab/26.)*.68)*mix(.34,1.,limbDay)+vec3(.12,.34,.72)*exp(-ab/120.)*mix(.48,.68,limbDay);
  col+=vec3(1.,.52,.34)*(exp(-ab/8.)*.78+exp(-ab/32.)*.32)*limbTwi;
  col+=vec3(.20,.56,1.)*exp(-ab/54.)*.30*limbDay;
  float dawn=exp(-sunD/920.);
  col+=vec3(1.,.64,.36)*(exp(-ab/9.)*.58+exp(-ab/42.)*.24)*dawn;

  if(rr<1.){
    vec3 n=vec3(d.x,-d.y,sqrt(max(0.,1.-rr*rr)));
    float lon=atan(dot(n,uE2),dot(n,uE1));
    float lat=asin(clamp(dot(n,uA),-1.,1.));
    vec2 uv=vec2((lon+uSpin)/.87266,lat/.43633+.5);
    vec2 uvc=vec2((lon+uCloudSpin)/.69813,lat/.34907+.37);
    vec3 ground=texture2D(uSurface,uv).rgb;
    float cs=cloudField(uvc);
    float cLit=textureLod(uClouds,uvc+vec2(.0045,-.0068),2.5).r;
    float cShade=textureLod(uClouds,uvc+vec2(-.0030,.0048),3.).r;
    float mass=smoothstep(.34,.60,cs);
    float c=max(mass,cs*.32);
    ground*=1.-.12*cShade;
    float water=smoothstep(.06,.24,ground.b-ground.r);
    // Slightly boost turquoise-blue ocean & sunny land vibrancy for storybook harmony.
    ground=mix(ground,ground*vec3(.96,1.08,1.12),water*.45);
    float lit=clamp(.70+(cs-cLit)*2.8,0.,1.);
    vec3 cloud=mix(vec3(.72,.80,.95),vec3(1.,.99,.96),lit);
    float cover=c;
    vec3 surf=mix(ground,cloud,cover);
    float dif=clamp(dot(n,uSun)*.74+.46,.28,1.22);
    surf*=dif;
    vec3 h=normalize(uSun+vec3(0.,0.,1.));
    surf+=vec3(1.,.96,.86)*pow(max(dot(n,h),0.),54.)*.48*water*(1.-cover);
    float lum=dot(surf,vec3(.3,.55,.15));
    surf=max(mix(vec3(lum),surf,1.26),0.);
    // Day & cozy indigo night with warm golden city clusters.
    float sunUp=dot(n,uNight);
    float day=smoothstep(-.05,.045,sunUp), twi=exp(-pow((sunUp+.004)/.042,2.));
    vec3 nightSurf=surf*vec3(.13,.15,.34)+vec3(.025,.028,.085)+vec3(.09,.10,.22)*cover;
    surf=mix(nightSurf,surf,day);
    surf=mix(surf,surf*vec3(1.24,.82,.62)+vec3(.32,.16,.05)*cover,twi*.8);
    surf+=vec3(.66,.30,.12)*twi*(.3+.7*cover)*.75;
    if(day<.97){
      float land=(1.-water)*(1.-smoothstep(.45,.75,dot(ground,vec3(.33))));
      float pop=smoothstep(.40,.74,vnoise(uv*vec2(26.,13.)))*land;
      vec2 cg=uv*vec2(420.,210.), ci=floor(cg), cf=fract(cg)-(.22+.56*vec2(h21(ci+1.3),h21(ci+8.1)));
      float spark=step(h21(ci+3.7),pop*pop*1.15)*exp(-dot(cf,cf)*28.)*(.55+.45*h21(ci+5.5));
      float haze=pop*pop*(.35+.65*vnoise(uv*vec2(150.,75.)));
      surf+=vec3(1.,.80,.42)*(spark*2.5+haze*.44)*(1.-day)*(1.-cover*.75);
    }
    float fres=pow(1.-n.z,3.0);
    surf=mix(surf,mix(vec3(.18,.24,.56),vec3(.50,.88,1.),day),clamp(fres*.75,0.,.85));
    float inside=(1.-rr)*uEarth.z;
    surf+=mix(vec3(.16,.28,.62),vec3(.44,.86,1.),day)*(exp(-inside/4.)*.58+exp(-inside/16.)*.30);
    surf+=vec3(1.,.54,.30)*exp(-inside/6.)*.52*twi;
    float edge=clamp((1.-rr)*uEarth.z*uScale*uDpr*.9,0.,1.);
    col=mix(col,surf,edge);
  }
  gl_FragColor=vec4(col,1.);
}`;

  M.createHubScene = function (container) {
    const station = document.createElement('div');
    station.className = 'orb-station-live'; station.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    canvas.className = 'orb-live'; canvas.setAttribute('aria-hidden', 'true');
    const anchor = container.querySelector('.orb-shade');
    // Navigation beacons blink and the round windows breathe on the painted station.
    const lights = document.createElement('div');
    lights.className = 'orb-lights'; lights.setAttribute('aria-hidden', 'true');
    [[863, 132, 'red'], [244, 395, 'red'], [1450, 383, 'green'], [801, 189, 'white'],
     [335, 400, 'teal'], [535, 400, 'teal'], [806, 384, 'teal'], [959, 385, 'teal'], [1368, 395, 'teal']].forEach(([x, y, kind], i) => {
      const dot = document.createElement('i');
      dot.className = 'orb-light orb-light-' + kind;
      dot.style.left = (x / IMG_W * 100).toFixed(3) + '%'; dot.style.top = (y / IMG_H * 100).toFixed(3) + '%';
      dot.style.animationDelay = (-i * .83).toFixed(2) + 's';
      dot.dataset.x = x; dot.dataset.y = y;
      lights.appendChild(dot);
    });
    // The round window gets a soft inner shadow and a crisp glass glint.
    const glass = document.createElement('i');
    glass.className = 'orb-port-glass';
    glass.style.left = (PORT.x / IMG_W * 100).toFixed(3) + '%'; glass.style.top = (PORT.y / IMG_H * 100).toFixed(3) + '%';
    glass.style.width = ((PORT.r + 7) * 2 / IMG_W * 100).toFixed(3) + '%';
    lights.appendChild(glass);
    container.insertBefore(canvas, anchor); container.insertBefore(station, anchor); container.insertBefore(lights, anchor);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let T, renderer, backdrop, cabin, cabinCamera, feza, bilbo, fezaPose, bilboPose, gesture;
    let state = 'idle', running = false, raf = 0, last = 0, clock = 0, spin = 0, cloudSpin = .31;
    let layout = null, broken = false, hiddenSize = false, wanted = false, cpuMs = 0;
    const options = new URLSearchParams(location.search);

    function readLayout() {
      const w = container.clientWidth, h = container.clientHeight;
      if (!w || !h) return null;
      const pos = getComputedStyle(station).backgroundPosition.split(/\s+/).map(v => parseFloat(v) / 100);
      const px = Number.isFinite(pos[0]) ? pos[0] : .5, py = Number.isFinite(pos[1]) ? pos[1] : .44;
      const scale = Math.max(w / IMG_W, h / IMG_H);
      return {w, h, scale, ox: (w - IMG_W * scale) * px, oy: (h - IMG_H * scale) * py};
    }
    function dprFor(w, h) {
      const dpr = window.devicePixelRatio || 1;
      const budget = M.device && M.device.tablet ? 2600000 : 3400000;
      return Math.min(dpr, 2, Math.sqrt(budget / Math.max(1, w * h)));
    }
    function resize() {
      if (!renderer) return;
      const L = readLayout();
      if (!L) return;
      layout = L;
      const dpr = dprFor(L.w, L.h);
      renderer.setPixelRatio(dpr);
      renderer.setSize(L.w, L.h, false);
      hiddenSize = false;
      const u = backdrop.material.uniforms;
      u.uRes.value.set(canvas.width, canvas.height);
      u.uDpr.value = canvas.width / L.w;
      u.uOff.value.set(L.ox, L.oy);
      u.uScale.value = L.scale;
      // Align warm moonlight aura with the smiling SVG crescent moon if present.
      const moonEl = container.querySelector('.orb-moon');
      if (moonEl) {
        const mr = moonEl.getBoundingClientRect(), cr = container.getBoundingClientRect();
        if (mr.width > 4) {
          u.uMoon.value.set(mr.left - cr.left + mr.width * .5, mr.top - cr.top + mr.height * .46, mr.width * .42);
        } else {
          u.uMoon.value.set(-999, -999, 1);
        }
      } else {
        const wide = L.w >= L.h;
        u.uMoon.value.set(L.w * (wide ? .83 : .82), L.h * (wide ? .14 : .11), Math.max(24, Math.min(L.w, L.h) * .045));
      }
      // Blinking station lights follow the painted station exactly.
      lights.style.left = L.ox + 'px'; lights.style.top = L.oy + 'px';
      lights.style.width = IMG_W * L.scale + 'px'; lights.style.height = IMG_H * L.scale + 'px';
      // A blinking beacon never flashes right behind the comic logo.
      const title = container.querySelector('.orb-title'), box = container.getBoundingClientRect();
      const t = title ? title.getBoundingClientRect() : null;
      for (const dot of lights.children) {
        if (!dot.dataset.x) continue;
        const x = box.left + L.ox + dot.dataset.x * L.scale, y = box.top + L.oy + dot.dataset.y * L.scale;
        const near = t && t.width && x > t.left - 24 && x < t.right + 24 && y > t.top - 24 && y < t.bottom + 24;
        dot.style.visibility = near ? 'hidden' : '';
      }
    }

    async function build() {
      state = 'loading';
      for (const src of SCRIPTS) if (needed(src)) await loadScript(src);
      T = window.THREE;
      const art = M.HubEarthArt;
      const [surfaceImg, cloudImg] = await Promise.all([image(art.surface), image(art.clouds)]);
      renderer = new T.WebGLRenderer({canvas, antialias: true, alpha: false, powerPreference: 'high-performance'});
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
      renderer.autoClear = false; renderer.info.autoReset = false;
      canvas.addEventListener('webglcontextlost', e => {e.preventDefault(); fail();});
      function tex(img) {
        const t = new T.Texture(img);
        t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
        t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
        return t;
      }
      const V = (x, y, z) => new T.Vector3(x, y, z);
      const c = V((1300 - EARTH.x) / EARTH.r, -(760 - EARTH.y) / EARTH.r, 0);
      c.z = Math.sqrt(Math.max(0, 1 - c.x * c.x - c.y * c.y));
      const tangent = V(-c.y, c.x, 0).normalize();
      const axis = V().crossVectors(c, tangent).normalize();
      const e2 = V().crossVectors(axis, c).normalize();
      const nAt = (x, y) => {const dx = (x - EARTH.x) / EARTH.r, dy = (y - EARTH.y) / EARTH.r; return V(dx, -dy, Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)));};
      const night = V().crossVectors(nAt(1450, 240), nAt(1220, 941)).normalize();
      if (night.dot(nAt(500, 941)) < 0) night.negate();
      backdrop = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
        vertexShader: backdropVertex, fragmentShader: backdropFragment, depthTest: false, depthWrite: false,
        uniforms: {
          uRes: {value: new T.Vector2(1, 1)}, uDpr: {value: 1}, uOff: {value: new T.Vector2()}, uScale: {value: 1},
          uEarth: {value: new T.Vector3(EARTH.x, EARTH.y, EARTH.r)}, uTime: {value: 0}, uSpin: {value: 0}, uCloudSpin: {value: 0},
          uA: {value: axis}, uE1: {value: c}, uE2: {value: e2}, uSun: {value: V(-.55, .45, .70).normalize()},
          uSurface: {value: tex(surfaceImg)}, uClouds: {value: tex(cloudImg)},
          uShoot: {value: new T.Vector4()}, uShootA: {value: new T.Vector2()}, uMoon: {value: new T.Vector3(-999, -999, 1)}, uNight: {value: night}
        }
      }));
      backdrop.frustumCulled = false;
      backdrop.userData.scene = new T.Scene(); backdrop.userData.scene.add(backdrop);
      backdrop.userData.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      // The cheerful sunlit cabin behind the round window where Feza & Bilbo wave.
      cabin = new T.Scene();
      const wall = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShaderMaterial({
        depthWrite: false,
        vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec2 vUv;void main(){vec2 q=vUv-vec2(.47,.56);float r=length(q*vec2(1.,1.15));vec3 c=mix(vec3(1.,.96,.82),vec3(.48,.62,.86),smoothstep(.04,.46,r));float lamp=exp(-pow(length(vUv-vec2(.62,.83))*9.,2.));c+=vec3(.62,.52,.32)*lamp;float strip=smoothstep(.008,0.,abs(vUv.y-.34))*.36;c=mix(c,vec3(.60,.97,1.),strip);gl_FragColor=vec4(c,1.);}'
      }));
      wall.position.set(0, .2, -2.4); cabin.add(wall);
      cabin.add(new T.HemisphereLight(0xfff9ea, 0x8a97db, 2.45));
      const key = new T.DirectionalLight(0xfff6e4, 3.05); key.position.set(-1.1, 2.1, 3.6); cabin.add(key);
      const fill = new T.DirectionalLight(0xffebd4, 1.15); fill.position.set(1.3, 0.7, 3.4); cabin.add(fill);
      const rim = new T.DirectionalLight(0x9cf0ff, 1.6); rim.position.set(2.2, 1.2, -2.5); cabin.add(rim);
      feza = M.createFezaAstronaut(); bilbo = M.createBilboAstronaut();
      cabin.add(feza.root, bilbo.root);
      fezaPose = {mode: 'idle', grounded: true, vx: 0, vy: 0, facing: -1};
      bilboPose = {mode: 'idle', grounded: true, vx: 0, vy: 0, facing: 1, emote: 'happy'};
      gesture = {wag: 0, paw: 0, wave: 0, toDog: 1};
      cabinCamera = new T.PerspectiveCamera(25, 1, .1, 30);
      cabinCamera.position.set(-.02, 1.34, 4.1); cabinCamera.lookAt(-.02, 1.16, 0);
      M.camera = cabinCamera; // Feza's eyes follow the window camera: she looks at the child.
      cabin.updateMatrixWorld(true);
      if (options.has('fps') || options.has('perf')) M.hubScene = api;
      resize();
      renderer.compile(backdrop.userData.scene, backdrop.userData.camera);
      renderer.compile(cabin, cabinCamera);
      state = 'ready';
    }
    function fail() {
      broken = true; running = false; cancelAnimationFrame(raf);
      container.classList.remove('orb-live-on');
    }

    function pose(dt) {
      // A lively 8 second loop: Feza waves happily at the child; Bilbo's tail never stops!
      const cycle = clock % 8, t = clock;
      fezaPose.mode = cycle > .4 && cycle < 3.9 ? 'wave' : 'idle';
      const look = Math.min(1, Math.max(0, Math.sin((cycle - 3.9) / 4 * Math.PI) * 1.6));
      bilboPose.lookX = -.75 * look; bilboPose.lookY = .12 * look;
      gesture.wave = 0; gesture.paw = 0; gesture.toDog = -1;
      gesture.wag = .65 + .35 * Math.max(0, Math.sin(t * 1.5));
      feza.root.position.set(.30, -.06 + Math.sin(t * 1.05) * .04, .15);
      feza.root.rotation.set(Math.sin(t * .6) * .025, .84, Math.sin(t * .75) * .035);
      bilbo.root.position.set(-.50, .58 + Math.sin(t * 1.05 + 1.7) * .045, 0);
      bilbo.root.rotation.set(0, -.78, Math.sin(t * .7 + 1) * .045);
      feza.update(dt, t, fezaPose, 0, null);
      bilbo.update(dt, t, bilboPose, 0, gesture);
    }
    function shootingStar(u) {
      // Rainbow shooting stars glide across the open sky every ~6.5 seconds.
      const period = 6.5, k = Math.floor((clock + 4.2) / period), local = (clock + 4.2) - k * period, life = 2.0;
      if (local > life || !layout) {u.uShootA.value.x = 0; return;}
      const rnd = n => {const x = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x);};
      const a = .14 + .24 * rnd(1), dx = Math.cos(a), dy = Math.sin(a);
      const sx = layout.w * (.24 + .34 * rnd(2)), sy = layout.h * (.03 + .11 * rnd(3));
      const travel = Math.min(layout.w, layout.h) * .48, p = local / life;
      u.uShoot.value.set(sx + dx * travel * p, sy + dy * travel * p, dx, dy);
      u.uShootA.value.set(Math.sin(Math.PI * p), 110 + 85 * p);
    }
    function portholeRect() {
      const L = layout, dpr = renderer.getPixelRatio();
      const r = (PORT.r + 2) * L.scale, cx = L.ox + PORT.x * L.scale, cy = L.oy + PORT.y * L.scale;
      const size = Math.ceil(r * 2 * dpr), x = Math.floor((cx - r) * dpr), y = Math.floor((L.h - cy - r) * dpr);
      return {x, y, size, cx, cy, r};
    }
    function draw(dt) {
      renderer.info.reset();
      const u = backdrop.material.uniforms;
      const surfaceSpeed = reduce.matches ? .0042 : .0092, span = .87266, cloudSpan = .69813;
      spin = (spin + dt * surfaceSpeed) % span;
      cloudSpin = (cloudSpin + dt * surfaceSpeed * 1.35) % cloudSpan;
      u.uTime.value = clock; u.uSpin.value = spin; u.uCloudSpin.value = cloudSpin;
      shootingStar(u);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, layout.w, layout.h);
      renderer.render(backdrop.userData.scene, backdrop.userData.camera);
      const P = portholeRect();
      if (P.size > 4 && P.cx + P.r > 0 && P.cx - P.r < layout.w && P.cy + P.r > 0 && P.cy - P.r < layout.h) {
        pose(reduce.matches ? 0 : dt);
        const dpr = renderer.getPixelRatio();
        renderer.setViewport(P.x / dpr, P.y / dpr, P.size / dpr, P.size / dpr);
        renderer.setScissor(P.x / dpr, P.y / dpr, P.size / dpr, P.size / dpr);
        renderer.setScissorTest(true);
        renderer.clearDepth();
        renderer.render(cabin, cabinCamera);
        renderer.setScissorTest(false);
      }
    }
    function frame(now) {
      raf = 0;
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const cap = M.device && M.device.frameRate;
      if (cap && last && now - last < 1000 / cap - 2) return;
      const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
      last = now;
      clock += dt;
      const began = performance.now();
      try { draw(dt); } catch (err) { console.warn('Üs sahnesi durdu', err); fail(); }
      cpuMs = cpuMs * .95 + (performance.now() - began) * .05;
    }
    function start() {
      if (broken) return;
      if (state === 'idle') {
        const begin = () => build().then(() => {if (wanted) start();}).catch(err => {console.warn('Üs sahnesi yüklenemedi', err); fail();});
        state = 'queued';
        if (document.readyState === 'complete') setTimeout(begin, 120); else addEventListener('load', () => setTimeout(begin, 120), {once: true});
      }
      wanted = true;
      if (state !== 'ready' || running) return;
      resize();
      if (!layout) return;
      try { draw(1 / 60); } catch (err) { console.warn('Üs sahnesi durdu', err); fail(); return; }
      running = true; last = 0;
      raf = requestAnimationFrame(frame);
      if (!container.classList.contains('orb-live-on')) requestAnimationFrame(() => container.classList.add('orb-live-on'));
    }
    function pause() {
      running = false; wanted = false;
      if (raf) cancelAnimationFrame(raf); raf = 0;
    }
    function stop() {
      pause();
      if (renderer && !hiddenSize) {renderer.setPixelRatio(1); renderer.setSize(1, 1, false); hiddenSize = true;}
    }
    addEventListener('resize', () => {if (running) resize();});
    document.addEventListener('visibilitychange', () => {last = 0;});
    const api = {start, pause, stop, get running() {return running;}, get ready() {return state === 'ready';},
      info() {return renderer ? {calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, size: [canvas.width, canvas.height], cpuMs: +cpuMs.toFixed(2), running, clock: +clock.toFixed(2), pixelRatio: +renderer.getPixelRatio().toFixed(2), tablet: !!(M.device && M.device.tablet), frameCap: (M.device && M.device.frameRate) || 0, memory: {...renderer.info.memory}, programs: renderer.info.programs ? renderer.info.programs.length : 0} : null;},
      step(dt) {if (state !== 'ready' || running) return false; if (hiddenSize || !layout) resize(); clock += dt; draw(dt); return true;}};
    return api;
  };
})(window.MARS);
