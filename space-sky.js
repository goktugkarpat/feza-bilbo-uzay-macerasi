(function(M){
 'use strict';
 // Storybook animated-film cosmic sky (ATMOS).
 //   const sky = M.createSpaceSky({scene, preset: 'mars'});
 //   sky.update(dt, camera);
 //   sky.dispose();
 // Preserves every public hook & mesh name while transforming all 5 planets into vibrant
 // storybook skies with 4-point sparkle stars, pastel wishing shooting stars, a shimmering
 // cosmic rainbow arc, and an adorable blinking smiling crescent moon.
 const T=THREE;
 const R=900;
 const FAR='gl_Position.z=gl_Position.w*.99999;';
 const SKY_ORDER=-1000;

 const PRESETS={
  night:{
   dome:{top:'#1b2260',mid:'#3c3c94',low:'#8764b8',midY:.48,lowY:-.2,nebula:['#9c78ff','#4cd4ff','#ff85c8'],nebulaAmount:.62},
   stars:{count:1350,brightness:1.15,colors:['#ffffff','#cfefff','#ffe99e','#ffcbe8']},
   aurora:{colors:['#5ef2e0','#a288ff'],amount:.18,y:.58,height:.28},
   rainbow:{y:.10,rise:.46,width:.175,tilt:-.04,opacity:.54},
   smilingMoon:{screen:[.82,.21],size:.082}
  },
  mars:{
   dome:{top:'#3b4aa6',mid:'#8e5ca8',low:'#ffa174',midY:.48,lowY:-.22,nebula:['#ff8e6b','#a96ef0','#ffd97d'],nebulaAmount:.52},
   stars:{count:1200,brightness:1.1,colors:['#ffffff','#fff0b8','#ffd6e8','#c9f0ff']},
   aurora:{colors:['#62f0dc','#b08cff'],amount:.18,y:.60,height:.26},
   rainbow:{y:.13,rise:.43,width:.175,tilt:.04,opacity:.50},
   smilingMoon:{screen:[.16,.215],size:.080}
  },
  saturn:{
   dome:{top:'#2d2b82',mid:'#754fa8',low:'#f7a0c8',midY:.48,lowY:-.2,nebula:['#ffbd78','#7f80ff','#ff88d0'],nebulaAmount:.56},
   stars:{count:1350,brightness:1.15,colors:['#ffffff','#ffebb0','#d4e6ff','#ffcef0']},
   aurora:{colors:['#72f2e8','#d494ff'],amount:.16,y:.62,height:.24},
   rainbow:{y:.12,rise:.44,width:.175,tilt:-.04,opacity:.48},
   smilingMoon:{screen:[.82,.205],size:.078}
  },
  neptune:{
   dome:{top:'#1a56b5',mid:'#359ce0',low:'#8df5ee',midY:.48,lowY:-.2,nebula:['#4ef0df','#808eff','#96ffcf'],nebulaAmount:.54},
   stars:{count:1250,brightness:1.12,colors:['#ffffff','#c4f6ff','#e4dcff','#c4ffea']},
   aurora:{colors:['#59f7e0','#8c9eff'],amount:.24,y:.58,height:.28},
   rainbow:{y:.14,rise:.42,width:.17,tilt:.04,opacity:.50},
   smilingMoon:{screen:[.81,.21],size:.078}
  },
  jupiter:{
   dome:{top:'#292f80',mid:'#724c9e',low:'#ffae73',midY:.46,lowY:-.22,nebula:['#ffb26b','#7a8cff','#f084d0'],nebulaAmount:.58},
   stars:{count:1400,brightness:1.18,colors:['#ffffff','#ffebb3','#d2e8ff','#ffd6e8']},
   aurora:{colors:['#64f0e4','#b48eff'],amount:.18,y:.60,height:.26},
   rainbow:{y:.10,rise:.45,width:.175,tilt:-.05,opacity:.52},
   smilingMoon:{screen:[.17,.205],size:.080}
  },
  venus:{
   dome:{top:'#73388c',mid:'#e87a70',low:'#ffdb7a',midY:.46,lowY:-.22,nebula:['#ffe37d','#ff92b0','#ffbc6b'],nebulaAmount:.42},
   stars:{count:750,brightness:.65,colors:['#fffbe6','#ffe8b8','#ffd6ea']},
   aurora:{colors:['#ffe088','#ffa8cc'],amount:.14,y:.54,height:.34,wave:.05,rays:.28},
   rainbow:{y:.12,rise:.43,width:.175,tilt:.04,opacity:.52},
   smilingMoon:{screen:[.17,.215],size:.076}
  }
 };

 const BODIES={
  moon:{kind:'rocky',colors:['#f0e8ff','#c7badc','#9b8bb8'],halo:'#e2d8ff',haloAmount:.42,craters:1},
  phobos:{kind:'rocky',colors:['#eabca6','#c78d78','#9a6664'],halo:'#ffd9c2',haloAmount:.32,craters:1.1,size:.07,stretch:[1.28,.92],lumpy:.30},
  deimos:{kind:'rocky',colors:['#f5d2be','#d1a594','#a67c78'],halo:'#ffe6d4',haloAmount:.30,craters:.6,size:.042,stretch:[1.14,.95],lumpy:.22},
  titan:{kind:'gas',colors:['#ffbe6b','#e6924a','#ffe09c'],bands:3,halo:'#ffd990',haloAmount:.95,size:.10},
  enceladus:{kind:'ice',colors:['#f8fcff','#c2e6ff','#96c6ec'],halo:'#e2f7ff',haloAmount:.60,size:.05},
  triton:{kind:'ice',colors:['#ffe2e0','#deb4c2','#a6d8eb'],halo:'#d8f0ff',haloAmount:.58,size:.08},
  io:{kind:'rocky',colors:['#ffe86e','#f2a944','#cf703c'],halo:'#fff0a8',haloAmount:.45,craters:.4,size:.07},
  europa:{kind:'ice',colors:['#fff7ea','#dfd0be','#b89e8c'],halo:'#eef8ff',haloAmount:.48,size:.07},
  earth:{kind:'earth',colors:['#3b94f0','#68cc78','#ffffff'],halo:'#9ee0ff',haloAmount:.95,size:.12},
  neptune:{kind:'gas',colors:['#4898ff','#3070db','#94d0ff'],bands:5,halo:'#8ce4ff',haloAmount:.85,size:.18},
  jupiter:{kind:'gas',colors:['#f5dfb8','#d4925e','#fff2dc'],bands:9,spot:'#e6684a',spin:.004,halo:'#ffebc4',haloAmount:.50,size:.30},
  saturn:{kind:'gas',colors:['#f7e2a8','#dba866','#fff2cc'],bands:6,halo:'#ffefc0',haloAmount:.50,size:.16,ring:{inner:1.3,outer:2.25,tilt:.3,angle:-.25,color:'#f7e4b6',opacity:.88}},
  sun:{kind:'glow',colors:['#fffbe0','#ffde78','#ffaa52'],halo:'#ffdc80',haloAmount:1.5,size:.055},
  star:{kind:'glow',colors:['#ffffff','#d8f2ff','#aee0ff'],halo:'#c8ebff',haloAmount:1.3,size:.028},
  smilingMoon:{kind:'smilingMoon',colors:['#fff4b8','#ffd66b','#ff92b4'],halo:'#ffe99e',haloAmount:1.05,size:.074,alpha:.95}
 };
 M.SPACE_SKY_PRESETS=PRESETS;
 M.SPACE_SKY_BODIES=BODIES;

 function seeded(seed){let s=(seed>>>0)||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
 function merge(base,extra){
  if(extra===false)return false;
  if(extra===undefined||extra===null)return base?Object.assign({},base):base;
  if(extra===true)return base?Object.assign({},base):{};
  return Object.assign({},base||{},extra);
 }
 const col=c=>new T.Color(c);

 const NOISE=`
 float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 p){return (.5*n3(p)+.25*n3(p*2.03)+.125*n3(p*4.01))/.875;}`;

 // Dreamy storybook nebula panorama baked once into a lightweight floating-point texture.
 function nebulaTexture(colors,seed){
  const w=1024,h=256,buf=new Float32Array(w*h*3),rnd=seeded(seed);
  const pal=colors.map(c=>{const k=new T.Color(c);return [k.r,k.g,k.b];});
  function blob(x,y,rx,ry,c,alpha,mode){
   const x0=Math.floor(x-rx*2.2),x1=Math.ceil(x+rx*2.2),y0=Math.max(0,Math.floor(y-ry*2.2)),y1=Math.min(h-1,Math.ceil(y+ry*2.2));
   const ix=1/(rx*rx*.5),iy=1/(ry*ry*.5);
   for(let yy=y0;yy<=y1;yy++){const dy=(yy-y)*(yy-y)*iy;if(dy>5)continue;
    for(let xx=x0;xx<=x1;xx++){const f=Math.exp(-(xx-x)*(xx-x)*ix-dy)*alpha;if(f<.002)continue;const i=(((xx%w)+w)%w+yy*w)*3;
     if(mode){const m=1-f;buf[i]*=m;buf[i+1]*=m;buf[i+2]*=m;}else{buf[i]+=c[0]*f;buf[i+1]+=c[1]*f;buf[i+2]+=c[2]*f;}}}
  }
  const ribbons=[];
  for(let k=0;k<3;k++){
   const c=pal[k%pal.length],base=h*(.42+rnd()*.18),phase=rnd()*6.28,amp=h*(.05+rnd()*.08);ribbons.push([base,phase,amp]);
   for(let i=0;i<32;i++){const x=i/32*w+rnd()*28,y=base+Math.sin(x/w*Math.PI*4+phase)*amp+(rnd()-.5)*h*.07;
    blob(x,y,22+rnd()*46,9+rnd()*17,c,.20+rnd()*.16,0);}
  }
  for(let i=0;i<14;i++)blob(rnd()*w,h*(.32+rnd()*.38),32+rnd()*56,18+rnd()*30,pal[i%pal.length],.13+rnd()*.09,0);
  for(let i=0;i<24;i++){const r=ribbons[i%3],x=rnd()*w,y=r[0]+Math.sin(x/w*Math.PI*4+r[1])*r[2]+(rnd()-.5)*h*.05;blob(x,y,16+rnd()*32,3+rnd()*6,null,.20+rnd()*.18,1);}
  for(let i=0;i<12;i++){const r=ribbons[i%3],x=rnd()*w,y=r[0]+Math.sin(x/w*Math.PI*4+r[1])*r[2];blob(x,y,6+rnd()*10,5+rnd()*8,[1,1,1],.16+rnd()*.12,0);blob(x,y,15+rnd()*13,11+rnd()*10,pal[i%pal.length],.20,0);}
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),img=g.createImageData(w,h),d=img.data;
  for(let i=0,j=0;i<w*h;i++,j+=3){for(let k=0;k<3;k++){const v=1-Math.exp(-buf[j+k]*2.5);d[i*4+k]=Math.round(Math.pow(v,1/1.45)*255);}d[i*4+3]=255;}
  g.putImageData(img,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;
  t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;return t;
 }

 M.createSpaceSky=function(opts){
  opts=opts||{};
  const preset=PRESETS[opts.preset]||PRESETS.night;
  const domeCfg=merge(preset.dome,opts.dome);
  const starCfg=merge(preset.stars,opts.stars);
  const auroraCfg=merge(preset.aurora,opts.aurora);
  const rainbowCfg=opts.rainbow===false?false:merge(preset.rainbow,opts.rainbow);
  const moonCfg=opts.smilingMoon===false?false:merge(preset.smilingMoon,opts.smilingMoon);

  if(domeCfg&&domeCfg.overlay&&auroraCfg&&!(opts.aurora&&opts.aurora.amount!==undefined))auroraCfg.amount=(auroraCfg.amount??.18)*.48;
  const shootCfg=opts.shooting===false?false:Object.assign({every:[12,24],duration:2.5,color:'#fff4d2',amount:1.15},opts.shooting||{});
  if(shootCfg&&shootCfg.every&&shootCfg.every[0]>18){shootCfg.every=[13,25];}
  const seed=opts.seed||{mars:11,saturn:23,neptune:5,jupiter:17,venus:29}[opts.preset]||7;

  const group=new T.Group();group.name='space-sky';
  const time={value:0},rot={value:0},strength={value:opts.strength??1},intro={value:opts.intro===false?1:0};
  const rainbowBoost={value:0};
  const introSeconds=opts.intro===false?0:(opts.intro??2.2);
  const introReady=opts.introWhen||(()=>!!M.debug||!document.getElementById('loading'));
  const disposables=[];let lastCamera=null,aspect=1,zoom=1,pixelRatio=1;
  const camPos=new T.Vector3();
  const keep=(...items)=>{disposables.push(...items);return items[0];};

  function capture(renderer,scene,camera){
   lastCamera=camera;aspect=camera.aspect||1;zoom=camera.zoom||1;pixelRatio=renderer.getPixelRatio();
   if(starMat)starMat.uniforms.uScale.value=pixelRatio;
   for(let i=0;i<bodies.length;i++)bodies[i].material.uniforms.uAspect.value=aspect;
   if(meteorMat)meteorMat.uniforms.uAspect.value=aspect;
   if(domeMat)domeMat.uniforms.uAspect.value=aspect;
   if(arcMat)arcMat.uniforms.uAspect.value=aspect;
   if(rainbowMat)rainbowMat.uniforms.uAspect.value=aspect;
  }
  function prepare(obj,order){
   obj.frustumCulled=false;obj.onBeforeRender=capture;obj.renderOrder=SKY_ORDER+order;obj.matrixAutoUpdate=false;
   obj.userData.noOutline=true;obj.userData.noToon=true;
   group.add(obj);return obj;
  }

  // --- Dome: vibrant storybook gradient + animated pastel nebula panorama --------
  let dome=null,domeMat=null;
  if(domeCfg){
   const neb=keep(nebulaTexture(domeCfg.nebula||PRESETS.night.dome.nebula,domeCfg.seed||seed));
   const overlay=!!domeCfg.overlay;
   domeMat=keep(new T.ShaderMaterial({
    uniforms:{uIntro:intro,uTop:{value:col(domeCfg.top)},uMid:{value:col(domeCfg.mid)},uLow:{value:col(domeCfg.low)},uMidY:{value:domeCfg.midY??.25},uLowY:{value:domeCfg.lowY??-.7},
     uNeb:{value:neb},uNebAmt:{value:domeCfg.nebulaAmount??.52},uRot:rot,uStrength:strength,uOverlay:{value:overlay?1:0},uTime:time,uAspect:{value:1},
     uGlowPos:{value:new T.Vector2()},uGlowCol:{value:new T.Color()},uGlowSize:{value:.3},uGlowAmt:{value:0},uBeams:{value:7},uBeamAmt:{value:0}},
    vertexShader:`varying vec3 vDir;varying vec3 vClip;
     void main(){vDir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);${FAR}vClip=gl_Position.xyw;}`,
    fragmentShader:`uniform vec3 uTop,uMid,uLow,uGlowCol;uniform float uIntro,uMidY,uLowY,uNebAmt,uRot,uStrength,uOverlay,uTime,uAspect,uGlowSize,uGlowAmt,uBeams,uBeamAmt;uniform vec2 uGlowPos;uniform sampler2D uNeb;varying vec3 vDir;varying vec3 vClip;
     void main(){float y=vClip.y/vClip.z;
      vec3 c=mix(uLow,uMid,smoothstep(uLowY,uMidY,y));c=mix(c,uTop,smoothstep(uMidY,1.,y));
      vec3 d=normalize(vDir);float az=atan(d.x,-d.z)-uRot;float el=asin(clamp(d.y,-1.,1.));
      float wave=sin(az*3.+uTime*.08)*.022;
      vec2 uv=vec2(fract(az*.1591549+.5),clamp((el+wave)/1.3962634+.5,0.,1.));
      vec3 n=texture2D(uNeb,uv).rgb*uNebAmt*uStrength*(.45+.55*uIntro);
      if(uGlowAmt>0.){vec2 dv=vec2((vClip.x/vClip.z-uGlowPos.x)*uAspect,y-uGlowPos.y);float dist=length(dv);
       float g=uGlowAmt*(.68*exp(-dist/uGlowSize)+.52*exp(-dist*dist/(uGlowSize*uGlowSize*.08)));
       if(uBeamAmt>0.){float ang=atan(dv.y,dv.x);float b=.5+.5*sin(ang*uBeams+sin(ang*3.+uTime*.09)*1.5+uTime*.06);
        g+=uBeamAmt*b*b*b*b*smoothstep(.02,.25,dist)*exp(-dist*1.05);}
       n+=uGlowCol*g*uStrength;}
      float dither=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
      gl_FragColor=uOverlay>.5?vec4(n+dither,1.):vec4(c+n+dither,1.);
      #include <colorspace_fragment>
     }`,
    depthWrite:false,depthTest:true,fog:false,toneMapped:false,side:T.BackSide,
    transparent:overlay,blending:overlay?T.AdditiveBlending:T.NormalBlending
   }));
   dome=prepare(new T.Mesh(keep(new T.SphereGeometry(R,32,16)),domeMat),0);dome.name='space-sky-dome';if(!overlay)dome.renderOrder=900;
   setGlow(domeCfg.glow||null);
  }

  function setGlow(gl){
   if(!domeMat)return;const u=domeMat.uniforms;
   if(!gl){u.uGlowAmt.value=0;u.uBeamAmt.value=0;return;}
   const sc=gl.screen||[.75,.2];u.uGlowPos.value.set(sc[0]*2-1,1-sc[1]*2);u.uGlowCol.value.set(gl.color||'#ffe28a');
   u.uGlowSize.value=gl.size??.32;u.uGlowAmt.value=gl.amount??.55;u.uBeams.value=gl.beams??0;u.uBeamAmt.value=gl.beams?(gl.beamAmount??.18):0;
  }

  // --- Stars: crisp cartoon 4-point sparkle stars in one Points draw call --------
  let stars=null,starMat=null;
  if(starCfg){
   const rnd=seeded(seed*31+5),n=Math.max(0,Math.round((starCfg.count??1250)*(opts.quality??1)));
   const pos=new Float32Array(n*3),data=new Float32Array(n*4),colours=new Float32Array(n*3);
   const palette=(starCfg.colors||['#ffffff','#ffe9a8','#ffd4ec','#c4f2ff']).map(c=>col(c));
   for(let i=0;i<n;i++){
    const az=(rnd()*2-1)*Math.PI;
    const el=rnd()<.82?(-34+rnd()*68)*Math.PI/180:Math.asin(rnd()*2-1);
    pos[i*3]=Math.sin(az)*Math.cos(el)*R;pos[i*3+1]=Math.sin(el)*R;pos[i*3+2]=-Math.cos(az)*Math.cos(el)*R;
    const big=rnd();
    const size=big>.965?4.5+rnd()*2.1:big>.84?2.7+rnd()*1.1:1.25+rnd()*1.15;
    data[i*4]=size*(starCfg.size??1);data[i*4+1]=rnd()*6.283;data[i*4+2]=(.55+rnd()*1.35)*(starCfg.twinkle??1);data[i*4+3]=rnd()*rnd();
    const c=palette[Math.floor(rnd()*palette.length)],b=.68+rnd()*.32;colours[i*3]=c.r*b;colours[i*3+1]=c.g*b;colours[i*3+2]=c.b*b;
   }
   const g=keep(new T.BufferGeometry());
   g.setAttribute('position',new T.BufferAttribute(pos,3));
   g.setAttribute('aData',new T.BufferAttribute(data,4));
   g.setAttribute('aCol',new T.BufferAttribute(colours,3));
   starMat=keep(new T.ShaderMaterial({
    uniforms:{uTime:time,uRot:rot,uScale:{value:1},uBright:{value:starCfg.brightness??1.1},uPar:{value:starCfg.parallax??.35},uStrength:strength,uIntro:intro},
    vertexShader:`attribute vec4 aData;attribute vec3 aCol;uniform float uTime,uRot,uScale,uBright,uPar,uStrength,uIntro;varying vec3 vCol;varying float vGlint;varying float vSpin;
     void main(){float c=cos(uRot),s=sin(uRot);vec3 p=vec3(position.x*c-position.z*s,position.y,position.z*c+position.x*s);
      vec3 w=p+cameraPosition*(1.-aData.w*uPar);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);${FAR}
      float tw=.5+.5*sin(uTime*aData.z+aData.y);tw=tw*tw*(3.-2.*tw);
      gl_PointSize=aData.x*uScale*(.82+.42*tw)*2.45;
      float th=aData.y*.1591549*.72;
      vCol=aCol*uBright*uStrength*(.45+.55*tw)*smoothstep(th,th+.22,uIntro);
      vGlint=smoothstep(2.4,3.6,aData.x)*(.5+.5*tw);
      vSpin=aData.y*.25;
     }`,
    fragmentShader:`varying vec3 vCol;varying float vGlint;varying float vSpin;
     void main(){vec2 q=gl_PointCoord*2.-1.;float r2=dot(q,q);
      // Cute crisp 4-point cartoon sparkle diamond + soft glowing center.
      float core=exp(-r2*8.5)+.30*exp(-r2*2.8);
      vec2 a=abs(q);
      float spikeX=max(0.,1.-a.y*5.6)*max(0.,1.-a.x*1.05);
      float spikeY=max(0.,1.-a.x*5.6)*max(0.,1.-a.y*1.05);
      float diamond=max(0.,1.-(a.x+a.y)*1.55);
      float sparkle=(max(spikeX,spikeY)*.95+diamond*.55)*vGlint;
      float alpha=core+sparkle+vGlint*.28*exp(-r2*2.0);
      if(alpha<.012)discard;
      vec3 colOut=mix(vCol,vec3(1.),clamp(sparkle*.45,0.,.45));
      gl_FragColor=vec4(colOut*alpha,1.);
      #include <colorspace_fragment>
     }`,
    transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,fog:false,toneMapped:false
   }));
   stars=prepare(new T.Points(g,starMat),1);stars.name='space-sky-stars';
  }

  // --- Cosmic Rainbow Arc (Feza's beloved shimmering rainbow!) -------------------
  let rainbow=null,rainbowMat=null;
  if(rainbowCfg){
   const rg=keep(new T.PlaneGeometry(1,1,64,2));
   const rCols=(M.toon&&M.toon.RAINBOW?M.toon.RAINBOW:['#ff5272','#ff9f43','#ffe24d','#5ee077','#42e0dc','#5294ff','#b56eff']).map(c=>col(c));
   rainbowMat=keep(new T.ShaderMaterial({
    uniforms:{
     uPal:{value:rCols},
     uY:{value:rainbowCfg.y??.12},
     uRise:{value:rainbowCfg.rise??.44},
     uW:{value:rainbowCfg.width??.175},
     uTilt:{value:rainbowCfg.tilt??.04},
     uOp:{value:rainbowCfg.opacity??.50},
     uBoost:rainbowBoost,
     uIntro:intro,
     uStrength:strength,
     uTime:time,
     uCam:{value:0},
     uAspect:{value:1}
    },
    vertexShader:`uniform float uY,uRise,uW,uTilt,uCam;varying vec2 vUV;
     void main(){
      float u=position.x+.5,v=position.y+.5;vUV=vec2(u,v);
      float x=mix(-1.26,1.26,u)-uCam;
      float arch=1.-x*x/1.72;
      float y=uY+uRise*arch+uTilt*x+(v-.5)*uW*(.78+.22*max(0.,arch));
      gl_Position=vec4(x,y,.999985,1.);
     }`,
    fragmentShader:`uniform vec3 uPal[7];uniform float uOp,uBoost,uIntro,uStrength,uTime;varying vec2 vUV;
     float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
     void main(){
      float u=vUV.x,v=vUV.y;
      float b=(1.-v)*7.;
      float s=clamp(b-.5,0.,5.999);int k=int(s);float f=fract(s);
      vec3 c0=uPal[0],c1=uPal[1];
      if(k==1){c0=uPal[1];c1=uPal[2];}
      else if(k==2){c0=uPal[2];c1=uPal[3];}
      else if(k==3){c0=uPal[3];c1=uPal[4];}
      else if(k==4){c0=uPal[4];c1=uPal[5];}
      else if(k>=5){c0=uPal[5];c1=uPal[6];}
      vec3 c=mix(c0,c1,smoothstep(.26,.74,f));
      // Shimmer wave gliding along the arc + tiny embedded comic sparkles.
      float shimmer=exp(-pow((fract(u-uTime*.06)-.5)*8.,2.));
      vec2 g=vec2(u*64.,b*1.2),gi=floor(g),gf=abs(fract(g)-.5);
      float spk=max(0.,sin(uTime*2.4+hs(gi)*40.))*step(.92,hs(gi+4.1))*max(0.,1.-(gf.x+gf.y)*3.0);
      c=mix(c,vec3(1.15),clamp(shimmer*.24+spk*.85+uBoost*.32,0.,.78));
      float edgeV=smoothstep(0.,.18,v)*smoothstep(1.,.82,v);
      float edgeU=smoothstep(.04,.24,u)*smoothstep(.96,.76,u);
      float a=edgeV*edgeU*(uOp+uBoost*.26)*uStrength*smoothstep(.25,.95,uIntro);
      if(a<.004)discard;
      gl_FragColor=vec4(c,a);
      #include <colorspace_fragment>
     }`,
    transparent:true,depthWrite:false,depthTest:true,fog:false,toneMapped:false
   }));
   rainbow=prepare(new T.Mesh(rg,rainbowMat),1.2);rainbow.name='space-sky-rainbow';
  }

  // --- Sky bodies: lit storybook worlds + blinking smiling cartoon crescent moon --
  const bodies=[];const quad=keep(new T.PlaneGeometry(2,2));
  const KIND={rocky:0,gas:1,ice:2,earth:3,glow:4,smilingMoon:5};
  const bodyVS=`uniform vec2 uPos;uniform float uSize,uExt,uAspect,uZoom,uKind,uTime;varying vec2 vUv;
   void main(){vUv=position.xy*uExt;
    float bob=uKind>4.5?sin(uTime*1.35)*.008:0.;
    vec2 p=uPos+vec2(0.,bob)+position.xy*uExt*uSize*uZoom*min(1.,uAspect)*vec2(1./uAspect,1.);
    gl_Position=vec4(p,.999982,1.);}`;
  const bodyFS=`uniform vec3 uA,uB,uC,uHalo,uRingCol;uniform vec2 uLight;uniform float uIntro,uKind,uTime,uSpin,uHaloAmt,uAmb,uBands,uCraters,uSeed,uAlpha,uStrength;
   uniform vec4 uRing;uniform vec3 uSpot;uniform float uRingAngle,uLumpy,uSpotAmt;uniform vec2 uStretch;varying vec2 vUv;${NOISE}
   vec3 surface(vec3 q){
    if(uKind<.5){float f=fbm(q*2.2+uSeed);vec3 c=mix(uB,uA,smoothstep(.3,.75,f));c=mix(c,uC,smoothstep(.55,.8,fbm(q*1.3-uSeed))*.55);
     float k=n3(q*7.+uSeed*1.7);float crater=smoothstep(.7,.76,k)*uCraters;float rim=smoothstep(.6,.7,k)*(1.-smoothstep(.7,.76,k))*uCraters;
     return c*(1.-.26*crater)+.12*rim;}
    if(uKind<1.5){float w=fbm(q*vec3(1.5,5.,1.5)+uSeed);float t=q.y*uBands+(fbm(q*vec3(2.,7.,2.)+w*1.5+uSeed)-.5)*1.8;float b=.5+.5*sin(t*3.14159);
     vec3 c=mix(uA,uB,b*b*(3.-2.*b));c=mix(c,uC,smoothstep(.62,.9,fbm(q*vec3(3.,10.,3.)-uSeed))*.5);
     if(uSpotAmt>0.){vec3 e=q-vec3(-.2,-.36,.91);float sd=length(e*vec3(.75,1.5,.75));float swirl=fbm(q*9.+uSeed);
      c=mix(c,uSpot,smoothstep(.26,.13,sd+swirl*.06)*uSpotAmt);c=mix(c,uA,smoothstep(.31,.26,sd)*smoothstep(.2,.26,sd)*.5);}
     return c;}
    if(uKind<2.5){float f=fbm(q*2.+uSeed);vec3 c=mix(uA,uB,smoothstep(.45,.8,f)*.6);
     float cr=1.-smoothstep(0.,.035,abs(n3(q*4.5+uSeed)-.5));float cr2=1.-smoothstep(0.,.03,abs(n3(q*9.-uSeed)-.5));return mix(c,uC,max(cr,cr2*.6)*.7);}
    if(uKind<3.5){float f=fbm(q*2.4+uSeed);vec3 c=mix(uA,uB,smoothstep(.52,.58,f));
     float cl=smoothstep(.55,.8,fbm(q*vec3(3.,6.,3.)+vec3(uTime*.02,0.,0.)-uSeed));return mix(c,uC,cl*.85);}
    return uA;}

   void main(){
    // Adorable blinking storybook smiling crescent moon!
    if(uKind>4.5){
     vec2 p=vUv;
     float tilt=.18+sin(uTime*.85)*.05;float ct=cos(tilt),st=sin(tilt);
     p=vec2(p.x*ct-p.y*st,p.x*st+p.y*ct);
     float rOut=length(p);
     float rCut=length(p-vec2(.44,.16));
     float dMoon=max(rOut-1.0,.82-rCut);
     float aa=max(fwidth(dMoon)*1.3,.015);
     // Soft warm golden glow behind crescent.
     float halo=exp(-max(dMoon,0.)*2.6)*.52*uHaloAmt;
     vec4 outc=vec4(uHalo*halo,halo);
     // Crisp dark-purple storybook ink outline around crescent.
     vec3 ink=vec3(.169,.082,.251);
     float outMask=1.-smoothstep(.055-aa,.055+aa,dMoon);
     float fillMask=1.-smoothstep(-aa,aa,dMoon);
     vec3 bodyCol=mix(uB,uA,smoothstep(-.65,.55,p.y-p.x*.35));
     // Crisp sunny highlight edge on the upper-left crescent curve.
     bodyCol=mix(bodyCol,vec3(1.,1.,.94),smoothstep(.45,.92,-p.x*.75+p.y*.55)*.45);
     // Cute rosy cheek blush on the crescent belly.
     float cheek=1.-smoothstep(.08,.18,length((p-vec2(-.36,-.18))*vec2(1.,1.35)));
     bodyCol=mix(bodyCol,uC,cheek*.65);
     // Blinking cute dark-purple cartoon eye + shiny catchlight!
     float cyc=mod(uTime+1.2,3.8);
     float blink=cyc>3.58?abs(cos((cyc-3.58)/.22*3.14159)):1.;
     vec2 ep=p-vec2(-.42,.10);
     float eyeD=length(vec2(ep.x,ep.y/max(.18,blink)));
     float eyeM=1.-smoothstep(.085,.105,eyeD);
     float glint=1.-smoothstep(.022,.038,length(ep-vec2(-.026,.032)))*step(.4,blink);
     bodyCol=mix(bodyCol,ink,eyeM);
     bodyCol=mix(bodyCol,vec3(1.),glint);
     // Sweet curved little smile!
     vec2 sp=p-vec2(-.24,-.06);
     float sr=length(sp);
     float smile=1.-smoothstep(.022,.042,abs(sr-.14))*step(-.12,-sp.y);
     smile*=smoothstep(-.18,-.06,sp.x)*smoothstep(.16,.04,sp.x)*step(sp.y,-.01);
     bodyCol=mix(bodyCol,ink,smile);
     // Little twinkling companion star tucked in the crescent curve!
     vec2 stp=p-vec2(.32,.26);float stTw=.75+.25*sin(uTime*3.4);
     vec2 sa=abs(stp);float starD=max(0.,1.-(sa.x+sa.y)*4.6)+max(0.,1.-sa.x*16.)*max(0.,1.-sa.y*3.6)+max(0.,1.-sa.y*16.)*max(0.,1.-sa.x*3.6);
     float starA=clamp(starD*stTw,0.,1.);
     vec3 moonRgb=mix(ink,bodyCol,fillMask);
     outc=vec4(mix(outc.rgb,moonRgb,outMask),max(outc.a,outMask));
     outc.rgb+=vec3(1.,.96,.72)*starA*.95;outc.a=max(outc.a,starA*.9);
     outc.a*=uAlpha*uStrength*smoothstep(.15,.85,uIntro);
     if(outc.a<.004)discard;
     gl_FragColor=outc;
     #include <colorspace_fragment>
     return;
    }

    vec2 p=vUv/uStretch;if(uLumpy>0.){float an=atan(p.y,p.x);p/=1.+uLumpy*(n3(vec3(cos(an)*1.7,sin(an)*1.7,uSeed))-.5);}
    float r=length(p);float aa=fwidth(r)*1.2;
    vec2 ld=normalize(uLight);
    vec4 outc=vec4(0.);
    float glow=uKind>3.5?1.:.48+.52*smoothstep(-.6,.8,dot(normalize(p+1e-5),ld));
    float halo=uHaloAmt*glow*(r>1.?exp(-(r-1.)*(uKind>3.5?2.8:6.5)):0.);
    outc=vec4(uHalo*halo,halo);
    float ringA=0.;vec3 ringC=uRingCol;
    if(uRing.w>0.){float ca=cos(uRingAngle),sa=sin(uRingAngle);vec2 rp=vec2(p.x*ca+p.y*sa,-p.x*sa+p.y*ca);vec2 e=vec2(rp.x,rp.y/uRing.z);float rr=length(e);
     float band=smoothstep(uRing.x,uRing.x+.04,rr)*(1.-smoothstep(uRing.y-.05,uRing.y,rr));
     band*=.65+.35*sin(rr*38.)*sin(rr*11.+1.);ringA=band*uRing.w;
     ringC*=.62+.38*smoothstep(-.3,.6,dot(normalize(e+1e-5),ld));
     if(rp.y>0.&&r<1.)ringA=0.;}
    if(ringA>0.&&r>=1.)outc=vec4(mix(outc.rgb,ringC,ringA),max(outc.a,ringA));
    if(r<1.+aa){vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
     float a=uTime*uSpin;vec3 q=vec3(n.x*cos(a)-n.z*sin(a),n.y,n.x*sin(a)+n.z*cos(a));
     vec3 s=surface(q);vec3 c;
     if(uKind>3.5){c=s*(1.+.28*(1.-r));}
     else{vec3 L=normalize(vec3(ld,.35));float lam=dot(n,L);
      // Warm storybook cel-soft shading on planets/moons with purple twilight shadow!
      float lit1=smoothstep(-.18,.12,lam);float lit2=smoothstep(.32,.58,lam);
      vec3 shCol=s*vec3(.62,.48,.76)+vec3(.04,.02,.08);
      c=mix(mix(shCol,s*(max(uAmb,.28)+.62),lit1),s*1.12,lit2)*mix(.76,1.,sqrt(n.z));
      c+=uHalo*pow(1.-n.z,2.3)*uHaloAmt*.72*(.3+.7*lit1);}
     float edge=1.-smoothstep(1.-aa,1.+aa*.5,r);
     outc=vec4(mix(outc.rgb,c,edge),max(outc.a,edge));
     if(ringA>0.)outc.rgb=mix(outc.rgb,ringC,ringA);}
    outc.a*=uAlpha*uStrength*smoothstep(.15,.85,uIntro);if(outc.a<.004)discard;
    gl_FragColor=outc;
    #include <colorspace_fragment>
   }`;

  function bodyOptions(name,extra){
   let base={};if(typeof name==='string')base=BODIES[name]||{};else extra=name;
   return Object.assign({kind:'rocky',colors:['#e0d8f0','#b6aacf','#8c7eb0'],screen:[.8,.2],size:.08,light:[-1,.35],ambient:.26,halo:'#ffffff',haloAmount:.4,
    spin:.01,bands:5,craters:1,seed:1+bodies.length*3.7,alpha:1,parallax:0,ring:null},base,extra||{});
  }
  function applyBody(b,o){
   const u=b.material.uniforms,c=o.colors||[];
   u.uA.value.set(c[0]||'#e0d8f0');u.uB.value.set(c[1]||c[0]||'#b6aacf');u.uC.value.set(c[2]||c[1]||c[0]||'#8c7eb0');u.uHalo.value.set(o.halo);
   u.uLight.value.set(o.light[0],o.light[1]);u.uKind.value=KIND[o.kind]??0;u.uSpin.value=o.spin;u.uHaloAmt.value=o.haloAmount;u.uAmb.value=o.ambient;
   u.uBands.value=o.bands;u.uLumpy.value=o.lumpy||0;u.uSpotAmt.value=o.spot?1:0;u.uSpot.value.set(o.spot||'#e6684a');const st=o.stretch||[1,1];u.uStretch.value.set(st[0],st[1]);u.uCraters.value=o.craters;u.uSeed.value=o.seed;u.uAlpha.value=o.alpha;u.uSize.value=o.size*.5;
   const ring=o.ring;u.uRing.value.set(ring?ring.inner??1.3:0,ring?ring.outer??2.2:0,ring?ring.tilt??.3:.3,ring?ring.opacity??.8:0);
   u.uRingCol.value.set(ring&&ring.color||'#f7e4b6');u.uRingAngle.value=ring?ring.angle??0:0;
   u.uExt.value=(ring?Math.max(1.6,(ring.outer??2.2)+.1):(o.kind==='glow'||o.kind==='smilingMoon'?2.4:1.6))*Math.max(st[0],st[1],1)*(1+(o.lumpy||0)*.5);
   b.options=o;
  }
  function addBody(name,extra){
   const o=bodyOptions(name,extra);
   const mat=keep(new T.ShaderMaterial({uniforms:{uPos:{value:new T.Vector2()},uSize:{value:.05},uExt:{value:1.6},uAspect:{value:aspect},uZoom:{value:1},
    uA:{value:new T.Color()},uB:{value:new T.Color()},uC:{value:new T.Color()},uHalo:{value:new T.Color()},uRingCol:{value:new T.Color()},uLight:{value:new T.Vector2()},
    uKind:{value:0},uTime:time,uIntro:intro,uSpin:{value:0},uHaloAmt:{value:0},uAmb:{value:0},uBands:{value:5},uCraters:{value:1},uSeed:{value:1},uAlpha:{value:1},uStrength:strength,
    uRing:{value:new T.Vector4()},uRingAngle:{value:0},uLumpy:{value:0},uStretch:{value:new T.Vector2(1,1)},uSpot:{value:new T.Color()},uSpotAmt:{value:0}},
    vertexShader:bodyVS,fragmentShader:bodyFS,transparent:true,depthWrite:false,depthTest:true,fog:false,toneMapped:false}));
   const mesh=prepare(new T.Mesh(quad,mat),2+bodies.length);mesh.name=o.kind==='smilingMoon'?'space-sky-buddy':'space-sky-body';
   const b={mesh,material:mat,options:o,
    set(more){applyBody(b,Object.assign({},b.options,more||{}));place(b);return b;},
    setVisible(v){mesh.visible=!!v;return b;},
    remove(){group.remove(mesh);const i=bodies.indexOf(b);if(i>=0)bodies.splice(i,1);mat.dispose();}};
   applyBody(b,o);bodies.push(b);place(b);return b;
  }
  function place(b){
   const o=b.options,u=b.material.uniforms;
   u.uPos.value.set(o.screen[0]*2-1-camPos.x*o.parallax,1-o.screen[1]*2-camPos.y*o.parallax*.5);u.uZoom.value=zoom;u.uAspect.value=aspect;
  }
  for(const b of(opts.bodies||[]))typeof b==='string'?addBody(b):addBody(b.preset||b.name,b);
  if(moonCfg){
   addBody('smilingMoon',{screen:moonCfg.screen||[.14,.13],size:moonCfg.size??.074,alpha:moonCfg.alpha??.94});
  }

  // --- Wishing shooting star with sparkling head & pastel rainbow trail ----------
  let meteor=null,meteorMat=null;
  const shot={next:0,t:-1,dur:2.4,x:0,y:0,vx:0,vy:0,len:.22};
  const rndShot=seeded(seed*7+3);
  function nextShot(){const e=shootCfg.every;shot.next=e[0]+rndShot()*(e[1]-e[0]);}
  if(shootCfg){
   const mg=keep(new T.BufferGeometry());
   mg.setAttribute('position',new T.BufferAttribute(new Float32Array([0,-1,0, 1,-1,0, 1,1,0, 0,1,0]),3));mg.setIndex([0,1,2,0,2,3]);
   meteorMat=keep(new T.ShaderMaterial({
    uniforms:{uHead:{value:new T.Vector2()},uTail:{value:new T.Vector2()},uWidth:{value:.014},uAlpha:{value:0},uAspect:{value:1},uCol:{value:col(shootCfg.color)},uTime:time},
    vertexShader:`uniform vec2 uHead,uTail;uniform float uWidth,uAspect;varying vec2 vQ;
     void main(){vQ=position.xy;vec2 a=uTail*vec2(uAspect,1.),b=uHead*vec2(uAspect,1.);vec2 d=normalize(b-a+1e-6);vec2 n=vec2(-d.y,d.x);
      vec2 p=mix(a,b,position.x)+n*position.y*uWidth*min(1.,uAspect)*(.28+.85*position.x);p.x/=uAspect;gl_Position=vec4(p,.99998,1.);}`,
    fragmentShader:`uniform float uAlpha,uTime;uniform vec3 uCol;varying vec2 vQ;
     void main(){
      // Pastel rainbow shimmer tail + bright golden cartoon star head!
      float along=vQ.x,across=abs(vQ.y);
      float tail=pow(along,1.9)*pow(max(0.,1.-across*across),1.4);
      vec3 pastel=mix(vec3(1.,.58,.86),vec3(.52,.94,1.),smoothstep(.1,.7,along));
      pastel=mix(pastel,vec3(1.,.96,.72),smoothstep(.62,.96,along));
      // Star head glow near along == 0.96
      vec2 hd=vec2((along-.94)*7.5,vQ.y*1.6);
      float head=exp(-dot(hd,hd)*2.8)*.95+max(0.,1.-(abs(hd.x)+abs(hd.y))*1.35)*.85;
      float tw=.82+.18*sin(uTime*18.+along*14.);
      float a=(tail*.9+head)*uAlpha*tw;
      if(a<.01)discard;
      vec3 rgb=mix(pastel*uCol,vec3(1.,1.,.92),clamp(head,0.,1.));
      gl_FragColor=vec4(rgb*a,1.);
      #include <colorspace_fragment>
     }`,
    transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,fog:false,toneMapped:false
   }));
   meteor=prepare(new T.Mesh(mg,meteorMat),50);meteor.name='space-sky-meteor';meteor.visible=false;
   shot.next=shootCfg.first??(4.5+rndShot()*5.5);
  }
  function startShot(){
   const dir=rndShot()<.5?-1:1;shot.t=0;shot.dur=shootCfg.duration*(.88+rndShot()*.24);
   shot.x=dir>0?-.78+rndShot()*.45:.28+rndShot()*.45;shot.y=.52+rndShot()*.34;
   const ang=(.18+rndShot()*.20);shot.vx=dir*Math.cos(ang)*.54;shot.vy=-Math.sin(ang)*.54;shot.len=.20+rndShot()*.10;
   meteor.visible=true;
  }
  function stepShot(dt){
   if(!meteor)return;
   if(shot.t<0){shot.next-=dt;if(shot.next<=0&&strength.value>.2)startShot();return;}
   shot.t+=dt;const u=shot.t/shot.dur;
   if(u>=1){shot.t=-1;meteor.visible=false;nextShot();return;}
   const travel=shot.t,hx=shot.x+shot.vx*travel,hy=shot.y+shot.vy*travel,len=shot.len*Math.min(1,u*3.6);
   const m=meteorMat.uniforms;m.uHead.value.set(hx,hy);m.uTail.value.set(hx-shot.vx/.54*len,hy-shot.vy/.54*len);
   m.uAlpha.value=Math.sin(Math.PI*Math.min(1,u))*.92*shootCfg.amount*strength.value;
  }

  // --- Smooth animated cosmic aurora / pastel nebula ribbon ----------------------
  let aurora=null,auroraMat=null;
  if(auroraCfg){
   const ag=keep(new T.PlaneGeometry(1,1,64,1));
   const c=auroraCfg.colors||['#5ef2e0','#9a8cff'];
   auroraMat=keep(new T.ShaderMaterial({uniforms:{uTime:time,uA:{value:col(c[0])},uB:{value:col(c[1]||c[0])},uY:{value:auroraCfg.y??.6},uH:{value:auroraCfg.height??.28},
     uWave:{value:auroraCfg.wave??.07},uIntro:intro,uAmt:{value:auroraCfg.amount??.20},uRays:{value:auroraCfg.rays??1},uCam:{value:0},uStrength:strength},
    vertexShader:`uniform float uTime,uY,uH,uWave,uCam;varying vec2 vUV;
     void main(){float u=position.x+.5,v=position.y+.5;vUV=vec2(u,v);
      float y=uY+sin(u*5.+uTime*.15+uCam)*uWave+sin(u*11.-uTime*.11)*uWave*.42;
      gl_Position=vec4(mix(-1.15,1.15,u),y+v*uH,.99999,1.);}`,
    fragmentShader:`uniform float uIntro,uTime,uAmt,uStrength,uCam,uRays;uniform vec3 uA,uB;varying vec2 vUV;
     void main(){float u=vUV.x,v=vUV.y;
      float rays=.62+.24*sin(u*130.+sin(u*9.+uTime*.24+uCam)*4.+uTime*.35)+.14*sin(u*53.-uTime*.22);rays=mix(.78,rays,uRays);
      float a=smoothstep(0.,.18,v)*pow(1.-v,1.75)*rays*smoothstep(0.,.2,u)*smoothstep(1.,.8,u)*uAmt*uStrength*smoothstep(.3,1.,uIntro);
      gl_FragColor=vec4(mix(uA,uB,v)*a,1.);
      #include <colorspace_fragment>
     }`,
    transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,fog:false,toneMapped:false}));
   aurora=prepare(new T.Mesh(ag,auroraMat),40);aurora.name='space-sky-aurora';
  }

  // --- Optional ring arch across the sky (Saturn) --------------------------------
  let arc=null,arcMat=null;
  const arcCfg=opts.arc?Object.assign({y:.25,rise:.35,width:.07,tilt:0,colors:['#ffeab8','#d9a8d0'],opacity:.55},opts.arc):null;
  if(arcCfg){
   const ag=keep(new T.PlaneGeometry(1,1,64,1));
   arcMat=keep(new T.ShaderMaterial({uniforms:{uA:{value:col(arcCfg.colors[0])},uB:{value:col(arcCfg.colors[1]||arcCfg.colors[0])},uY:{value:arcCfg.y},uRise:{value:arcCfg.rise},uW:{value:arcCfg.width},
     uTilt:{value:arcCfg.tilt},uIntro:intro,uOp:{value:arcCfg.opacity},uAspect:{value:1},uStrength:strength,uTime:time},
    vertexShader:`uniform float uY,uRise,uW,uTilt;varying vec2 vUV;
     void main(){float u=position.x+.5,v=position.y+.5;vUV=vec2(u,v);float x=mix(-1.3,1.3,u);
      float y=uY+uRise*(1.-x*x/1.69)+uTilt*x+(v-.5)*uW*(1.-.35*abs(x));gl_Position=vec4(x,y,.99999,1.);}`,
    fragmentShader:`uniform vec3 uA,uB;uniform float uIntro,uOp,uStrength,uTime;varying vec2 vUV;
     void main(){float v=vUV.y;float stripes=.7+.2*sin(v*19.)+.1*sin(v*41.+1.3);
      float gap=1.-.75*(smoothstep(.56,.6,v)-smoothstep(.64,.68,v));
      float a=smoothstep(0.,.12,v)*smoothstep(1.,.88,v)*stripes*gap*uOp*uStrength*smoothstep(.2,.9,uIntro);
      vec3 c=mix(uB,uA,v)*(.85+.15*sin(vUV.x*40.+uTime*.05));
      gl_FragColor=vec4(c,a);
      #include <colorspace_fragment>
     }`,
    transparent:true,depthWrite:false,depthTest:true,fog:false,toneMapped:false}));
   arc=prepare(new T.Mesh(ag,arcMat),1.5);arc.name='space-sky-arc';
  }

  const scene=opts.scene;if(scene)scene.add(group);
  group.updateMatrixWorld(true);
  const drift=opts.drift??.0045;

  const api={group,bodies,
   update(dt,camera){
    dt=Math.min(Math.max(dt||0,0),.1);time.value+=dt;
    if(intro.value<1&&dt>0&&introReady())intro.value=Math.min(1,intro.value+dt/introSeconds);
    if(rainbowBoost.value>0)rainbowBoost.value=Math.max(0,rainbowBoost.value-dt*.35);
    rot.value=(rot.value+dt*drift)%(Math.PI*2);
    if(camera){lastCamera=camera;aspect=camera.aspect||aspect;zoom=camera.zoom||1;}
    if(lastCamera)camPos.copy(lastCamera.position);
    for(let i=0;i<bodies.length;i++)place(bodies[i]);
    if(auroraMat)auroraMat.uniforms.uCam.value=camPos.x*.004;
    if(rainbowMat)rainbowMat.uniforms.uCam.value=Math.sin(camPos.x*.0025)*.06;
    stepShot(dt);
   },
   addBody,
   setStrength(v){strength.value=Math.max(0,v);group.visible=strength.value>.001;return api;},
   setGlow(g){setGlow(g);return api;},
   setPalette(p){if(!domeMat||!p)return api;const u=domeMat.uniforms;if(p.top)u.uTop.value.set(p.top);if(p.mid)u.uMid.value.set(p.mid);if(p.low)u.uLow.value.set(p.low);
    if(p.midY!==undefined)u.uMidY.value=p.midY;if(p.lowY!==undefined)u.uLowY.value=p.lowY;if(p.nebulaAmount!==undefined)u.uNebAmt.value=p.nebulaAmount;return api;},
   setVisible(v){group.visible=!!v;return api;},
   setRainbow(v){if(rainbowMat)rainbowMat.uniforms.uOp.value=Math.max(0,v);return api;},
   celebrateRainbow(){rainbowBoost.value=1;return api;},
   shootNow(){if(meteor&&shot.t<0)startShot();return api;},
   get drawCalls(){let n=0;group.traverse(o=>{if(o.visible&&(o.isMesh||o.isPoints))n++;});return n;},
   dispose(){if(group.parent)group.parent.remove(group);for(const d of disposables)d.dispose&&d.dispose();bodies.length=0;}
  };
  return api;
 };
})(window.MARS);
