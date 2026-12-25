(function(M){
 'use strict';
 const T=THREE;
 M.createFootprints=function(scene,world){
  // Planet-matched pastel dust tint (warm cream/peach/sky, never muddy gray)
  const dustColor=({
   mars:[1.0,.86,.72],
   saturn:[1.0,.94,.78],
   neptune:[.78,.96,1.0],
   jupiter:[1.0,.89,.76],
   venus:[1.0,.93,.74]
  })[M.planet]||[1.0,.90,.78];

  function soleTexture(dog) {
    const c=document.createElement('canvas');c.width=c.height=96;
    const g=c.getContext('2d');
    g.lineJoin='round';g.lineCap='round';
    if(dog){
      // Cute comic Bilbo pawprint: soft dark-purple ink outline + pastel coral-peach pad
      g.fillStyle='rgba(43,21,64,.30)';
      g.beginPath();g.ellipse(48,60,21,18,0,0,Math.PI*2);g.fill();
      for(const [x,y,rx,ry,rot] of [[22,36,10,12,-.32],[39,24,10,12,-.10],[58,25,10,12,.12],[74,39,9,11,.34]]){
        g.save();g.translate(x,y);g.rotate(rot);
        g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);g.fill();
        g.restore();
      }
      g.fillStyle='rgba(255,220,188,.55)';
      g.beginPath();g.ellipse(48,60,15,12.5,0,0,Math.PI*2);g.fill();
      for(const [x,y,rx,ry,rot] of [[22,36,6.5,8,-.32],[39,24,6.5,8,-.10],[58,25,6.5,8,.12],[74,39,6,7.5,.34]]){
        g.save();g.translate(x,y);g.rotate(rot);
        g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);g.fill();
        g.restore();
      }
    }else{
      // Cute comic Feza star-boot print: rounded boot sole with tiny sunny star emblem
      g.fillStyle='rgba(43,21,64,.28)';
      g.beginPath();g.roundRect(24,10,48,76,20);g.fill();
      g.fillStyle='rgba(255,232,196,.48)';
      g.beginPath();g.roundRect(30,16,36,64,15);g.fill();
      // Tread grooves
      g.strokeStyle='rgba(43,21,64,.24)';g.lineWidth=3.5;
      for(const y of [28,68]){g.beginPath();g.moveTo(33,y);g.lineTo(63,y);g.stroke();}
      // Cute 5-point star stamp in the center of the boot sole!
      g.fillStyle='rgba(255,216,74,.65)';
      g.strokeStyle='rgba(43,21,64,.35)';g.lineWidth=2;
      g.beginPath();
      for(let i=0;i<10;i++){
        const a=-Math.PI/2+i*Math.PI/5,r=i%2?6.5:14;
        g[i?'lineTo':'moveTo'](48+Math.cos(a)*r,48+Math.sin(a)*r);
      }
      g.closePath();g.fill();g.stroke();
    }
    const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;return a;
  }

  const wear={value:0},dummy=new T.Object3D(),limit=160;
  function prints(dog){
    const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);
    const born=new T.InstancedBufferAttribute(new Float32Array(limit),1).setUsage(T.DynamicDrawUsage);
    g.setAttribute('aBirth',born);
    const m=new T.MeshBasicMaterial({map:soleTexture(dog),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
    m.onBeforeCompile=shader=>{
      shader.uniforms.uWear=wear;
      shader.vertexShader='attribute float aBirth; uniform float uWear; varying float vInk;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vInk=1.-smoothstep(2.5,12.,uWear-aBirth);');
      shader.fragmentShader='varying float vInk;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\n diffuseColor.a *= vInk;');
    };
    const mesh=new T.InstancedMesh(g,m,limit);mesh.frustumCulled=false;mesh.renderOrder=2;
    mesh.count=0;mesh.visible=false;scene.add(mesh);
    return {mesh,born,total:0,distance:0,lastX:NaN,side:1,grounded:true,vy:0,dog};
  }
  const feet=prints(false),paws=prints(true);

  // Fluffy comic dust puffs: single draw call, fixed pre-allocated pool (zero per-frame allocs).
  const budget=44,pos=new Float32Array(budget*3),size=new Float32Array(budget),alpha=new Float32Array(budget);
  const grains=Array.from({length:budget},()=>({age:1,life:0,x:0,y:0,z:0,vx:0,vy:0,r:0}));
  const cloudGeo=new T.BufferGeometry();
  for(const [k,a,n] of [['position',pos,3],['puffSize',size,1],['puffAlpha',alpha,1]])cloudGeo.setAttribute(k,new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage));
  const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{uPixels:{value:1},uTint:{value:new T.Vector3(dustColor[0],dustColor[1],dustColor[2])}},
    vertexShader:'attribute float puffSize;attribute float puffAlpha;uniform float uPixels;varying float vAlpha;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(puffSize*uPixels/max(1.,-mv.z),1.,86.);vAlpha=puffAlpha;}',
    fragmentShader:'uniform vec3 uTint;varying float vAlpha;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p);if(d>1.)discard;float rim=smoothstep(.76,.94,d);vec3 col=mix(uTint,vec3(.24,.13,.32),rim*.38);float a=(1.-smoothstep(.82,1.,d))*vAlpha;if(a<.009)discard;gl_FragColor=vec4(col,a);\n#include <colorspace_fragment>\n}'});
  const cloud=new T.Points(cloudGeo,shader);cloud.frustumCulled=false;cloud.renderOrder=3;cloud.visible=false;scene.add(cloud);
  let cursor=0;

  function kick(a,stamp,wind){
    const strong=stamp.vy<-2.8,n=strong?(stamp.dog?5:8):(stamp.dog?2:3);
    for(let j=0;j<n;j++){
      const i=cursor++%budget,q=grains[i],w=Math.sin(cursor*2.39996),v=Math.cos(cursor*1.87347);
      q.age=0;q.life=(strong?.46:.34)+.16*(w+1)*.5;
      q.x=a.x+.16*w;q.y=a.y+.08;q.z=(a.z||0)+.09+v*.08;
      q.vx=-a.vx*.18+w*(strong?.95:.38)+wind*.65;
      q.vy=(strong?.58:.26)+.20*(v+1);
      q.r=(strong?.15:.095)*(1+.28*w);
    }
    cloud.visible=true;
  }

  function track(s,a,wind){
    if(!Number.isFinite(s.lastX))s.lastX=a.x;
    s.distance+=Math.min(.18,Math.abs(a.x-s.lastX));s.lastX=a.x;
    const surface=world.ground(a.x),landed=!s.grounded&&a.grounded;
    const isIce=typeof world.isIce==='function'?world.isIce(a.x):false;
    const groundContact=a.grounded&&!a.locked&&Math.abs(a.y-surface)<.14&&!isIce;
    if(groundContact){
      if(landed&&s.vy<-1.1){
        kick(a,s,wind);
        if(!s.dog&&s.vy<-2.4)M.puff?.(a.x,surface+.06,0);
      }
      if(Math.abs(a.vx)>.38&&s.distance>(s.dog?.42:.54)){
        s.distance=0;s.side=-s.side;
        const i=s.total++%limit;
        dummy.position.set(a.x,surface+.026,(a.z??(s.dog?.3:0))+s.side*.12);
        const slope=(world.ground(a.x+.08)-world.ground(a.x-.08))/.16;
        dummy.rotation.set(0,a.facing<0?-Math.PI/2:Math.PI/2,Math.atan(slope),'ZXY');
        dummy.scale.set(s.dog?.26:.25,1,s.dog?.26:.39);dummy.updateMatrix();
        s.mesh.setMatrixAt(i,dummy.matrix);s.mesh.instanceMatrix.needsUpdate=true;s.born.setX(i,wear.value);s.born.needsUpdate=true;
        s.mesh.count=Math.min(limit,s.total);s.mesh.visible=true;
        if(!landed)kick(a,s,wind);
      }
    }
    s.grounded=a.grounded;s.vy=a.vy;
  }

  let tireDistance=0,tireX=NaN,wasRolling=false;
  const tyre={x:0,y:0,z:-.22,vx:0},contact={dog:false,vy:0};
  function wheels(state,wind){
    const a=state.player;
    if(state.activity!=='rover'||a.mode!=='ride'){tireX=NaN;wasRolling=false;return;}
    const x=a.x-a.facing*1.98;
    if(Number.isFinite(tireX))tireDistance+=Math.min(.35,Math.abs(x-tireX));
    tireX=x;
    if(a.grounded&&Math.abs(a.vx)>.75&&(tireDistance>.35||!wasRolling)){
      tyre.x=x;tyre.y=world.ground(x)+.03;tyre.vx=a.vx;
      contact.vy=wasRolling?0:-4;kick(tyre,contact,wind);tireDistance=0;
    }
    wasRolling=a.grounded;
  }

  return {warm(visible){
    for(const s of [feet,paws]){
      s.mesh.visible=visible;s.mesh.count=visible?1:0;
      if(visible){dummy.scale.setScalar(0);dummy.updateMatrix();s.mesh.setMatrixAt(0,dummy.matrix);s.mesh.instanceMatrix.needsUpdate=true;}
    }
    cloud.visible=visible;
  },update(dt,t,state){
    if(dt<=0)return;
    const wind=world.weather?.intensity||0;wear.value+=dt*(.045+.97*wind*wind);
    track(feet,state.player,wind);track(paws,state.dog,wind);wheels(state,wind);
    if(!cloud.visible)return;
    let active=0;
    for(let i=0;i<budget;i++){
      const q=grains[i];q.age+=dt;if(q.age>=q.life){alpha[i]=0;continue;}
      active++;const u=q.age/q.life;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy-=dt*.72;
      pos[i*3]=q.x;pos[i*3+1]=q.y;pos[i*3+2]=q.z;size[i]=q.r*(1+1.1*u);
      alpha[i]=.48*(1-u)*(1-u);
    }
    cloud.visible=active>0;if(!active)return;
    shader.uniforms.uPixels.value=M.renderer.domElement.height/(2*Math.tan(M.camera.fov*Math.PI/360))*M.camera.zoom;
    for(const k of ['position','puffSize','puffAlpha'])cloudGeo.attributes[k].needsUpdate=true;
  }};
 };
})(window.MARS);
