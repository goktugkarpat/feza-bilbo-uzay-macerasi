/* Shared host for Feza and Bilbo's original-model astronaut adapters.
 * Provides storybook cel-shading, skinned-safe comic ink outlines (#2b1540),
 * joyful planet rim lighting, and playful tap/celebration reactions for BOTH Feza and Bilbo. */
(function(M){
 'use strict';
 const T=THREE;
 const openModes=new Set(['idle','walk']);
 // Warm, luminous planet-matched rim tints so both explorers pop joyfully on every world.
 const rimTint={mars:0xffd4ad,saturn:0xe6dcff,neptune:0xb8ecff,jupiter:0xffdeb5,venus:0xffe8b5};
 const INK_HEX=0x2b1540;
 let rimUniform=null,suitSky=null;
 const outlineMatCache=new Map();

 // Painted bright studio sky for crisp glossy helmet glass & metal reflections.
 function suitEnvironment(){
  if(suitSky||typeof document==='undefined')return suitSky;
  const c=document.createElement('canvas');c.width=256;c.height=128;const q=c.getContext('2d'),tint='#'+new T.Color(rimTint[M.planet]||0xdcf2ff).getHexString();
  const g=q.createLinearGradient(0,0,0,128);
  g.addColorStop(0,'#f2f9ff');g.addColorStop(.36,'#b3d0ea');g.addColorStop(.49,tint);g.addColorStop(.55,'#7f6f8a');g.addColorStop(1,'#31254a');
  q.fillStyle=g;q.fillRect(0,0,256,128);
  q.shadowColor='#ffffff';q.shadowBlur=10;q.fillStyle='#ffffff';
  q.fillRect(192,12,48,24);q.fillRect(146,28,28,12);q.fillStyle='#e2f8ff';q.fillRect(36,32,34,11);
  suitSky=new T.CanvasTexture(c);suitSky.mapping=T.EquirectangularReflectionMapping;suitSky.colorSpace=T.SRGBColorSpace;
  return suitSky;
 }

 function dressSuits(root){
  const env=suitEnvironment();if(!env)return;
  root.traverse(o=>{
   if(o.userData?.isComicOutline)return;
   const list=Array.isArray(o.material)?o.material:[o.material];
   for(const m of list){
    if(m&&Number.isFinite(m.userData?.suitEnv)&&'envMap' in m&&m.envMap!==env){
     m.envMap=env;m.envMapIntensity=m.userData.suitEnv;m.needsUpdate=true;
    }
   }
  });
 }

 // Storybook 3-step cel shading with warm-purple shadow lift (delegates to M.toon when loaded).
 M.applyCharacterCel=function(material,opts){
  if(!material)return material;
  if(M.toon&&typeof M.toon.upgradeMaterial==='function'){
   const upgraded=M.toon.upgradeMaterial(material,opts);
   if(upgraded&&upgraded.isMaterial)return upgraded;
   return material;
  }
  if(material.userData.storybookCel)return material;
  material.userData.storybookCel=true;
  const base=material.onBeforeCompile,key=material.customProgramCacheKey;
  material.onBeforeCompile=function(shader,renderer){
   base.call(this,shader,renderer);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    `{
      vec3 cN=normalize(normal);
      float cLum=dot(outgoingLight,vec3(0.2126,0.7152,0.0722));
      float cBand=mix(0.68,1.0,smoothstep(0.10,0.22,cLum))*mix(0.92,1.08,smoothstep(0.42,0.58,cLum));
      vec3 cShadow=diffuseColor.rgb*vec3(0.56,0.42,0.68)+vec3(0.035,0.018,0.068);
      outgoingLight=mix(cShadow,outgoingLight*cBand,smoothstep(0.04,0.26,cLum));
      float cTop=smoothstep(0.35,0.92,cN.y)*0.09;
      outgoingLight+=diffuseColor.rgb*vec3(1.06,1.02,0.94)*cTop;
    }
    #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=function(){return (key?key.call(this):'')+'|storybook-cel-v1';};
  material.needsUpdate=true;
  return material;
 };

 M.addCharacterRim=function(material,strength=.46){
  if(!material||material.userData.characterRim)return material;
  if(!rimUniform)rimUniform={value:new T.Color(rimTint[M.planet]||0xdcf2ff)};
  material.userData.characterRim=true;
  const base=material.onBeforeCompile,key=material.customProgramCacheKey,amount=strength.toFixed(3);
  material.onBeforeCompile=function(shader,renderer){
   base.call(this,shader,renderer);
   shader.uniforms.uCharacterRim=rimUniform;
   shader.fragmentShader='uniform vec3 uCharacterRim;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
    '{float cRim=1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);outgoingLight+=uCharacterRim*(cRim*cRim*cRim)*'+amount+';}\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey=function(){return (key?key.call(this):'')+'|character-rim-'+amount;};
  material.needsUpdate=true;
  return material;
 };

 // Cached BackSide ink-outline material that extrudes along rest normal BEFORE skinning,
 // so SkinnedMesh bones deform the #2b1540 comic ink contour in exact lockstep!
 function getOutlineMaterial(thickness,hairUniforms){
  const inkHex=M.toon?.INK??INK_HEX;
  const key=thickness.toFixed(4)+'|'+inkHex+(hairUniforms?'|hair':'');
  if(!hairUniforms&&outlineMatCache.has(key))return outlineMatCache.get(key);
  const mat=new T.MeshBasicMaterial({color:inkHex,side:T.BackSide,fog:false});
  mat.userData.noToon=true;mat.userData.isOutline=true;
  const thickStr=thickness.toFixed(5);
  mat.onBeforeCompile=function(shader){
   if(hairUniforms){
    Object.assign(shader.uniforms,hairUniforms);
    shader.vertexShader=shader.vertexShader
     .replace('#include <common>','#include <common>\nattribute float aFlex; uniform vec3 fzHOff; uniform float fzHExp; uniform vec4 fzHat; uniform mat4 fzHatM, fzHatI;')
     .replace('#include <begin_vertex>',`#include <begin_vertex>
      float fzFl=aFlex<0.0?-aFlex-0.01:aFlex;
      transformed+=(fzHOff+normalize(transformed-vec3(0.0,0.24,0.012))*fzHExp)*fzFl;
      if(aFlex<0.0&&fzHat.w<0.5)transformed=vec3(0.0,0.24,0.012);
      transformed+=normalize(normal)*${thickStr};`);
   }else{
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed+=normalize(normal)*${thickStr};`);
   }
  };
  mat.customProgramCacheKey=()=>'char-ink-outline-'+key;
  if(!hairUniforms)outlineMatCache.set(key,mat);
  return mat;
 }

 // Skinned-safe comic ink outline helper (never outlines transparent glass or already-outlined meshes).
 // Uses M.toon.addOutline (with smooth averaged normals & concavity damping) when loaded, and marks
 // fallback outlines so M.toon.stylizeScene never double-outlines characters.
 M.addCharacterOutline=function(mesh,thickness=.022,opts){
  if(!mesh||!mesh.geometry||mesh.userData.comicOutlined||mesh.userData.isComicOutline||mesh.userData.isOutline||mesh.userData._toonOutline)return null;
  const mat0=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
  if(mat0&&mat0.transparent)return null;
  const inkHex=M.toon?.INK??INK_HEX;
  if(!opts?.hairUniforms&&M.toon&&typeof M.toon.addOutline==='function'){
   mesh.userData.comicOutlined=true;
   return M.toon.addOutline(mesh,thickness,inkHex,{force:true});
  }
  const localThick=opts?.localThickness??thickness*.46;
  const outlineMat=getOutlineMaterial(localThick,opts?.hairUniforms||null);
  let outline;
  if(mesh.isSkinnedMesh){
   outline=new T.SkinnedMesh(mesh.geometry,outlineMat);
   outline.bind(mesh.skeleton,mesh.bindMatrix);
   outline.frustumCulled=false;
  }else{
   outline=new T.Mesh(mesh.geometry,outlineMat);
   outline.frustumCulled=mesh.frustumCulled;
  }
  outline.name=(mesh.name||'character')+' comic ink outline';
  outline.castShadow=false;
  outline.receiveShadow=false;
  outline.userData.isComicOutline=true;
  outline.userData.isOutline=true;
  outline.userData.noOutline=true;
  outline.userData.noToon=true;
  if(mesh.isSkinnedMesh&&mesh.parent){
   mesh.parent.add(outline);
  }else{
   mesh.add(outline);
  }
  mesh.userData.comicOutlined=true;
  mesh.userData.noOutline=true;
  return outline;
 };

 M.createCharacters=function(scene){
  const feza=M.createFezaAstronaut(),bilbo=M.createBilboAstronaut();
  scene.add(feza.root,bilbo.root);dressSuits(feza.root);dressSuits(bilbo.root);
  let current=null,greetingTime=0,cooldown=0,fezaTapTime=0,fezaCooldown=0,turboTime=0,successTime=-1,successDuration=1,successComplete=false;
  const gesture={
   wag:0,paw:0,wave:0,toDog:1,
   success:0,successPhase:0,successComplete:false,
   bilboTap:0,bilboTapPhase:0,
   fezaTap:0,fezaTapPhase:0,
   turbo:0
  };
  const smooth=(a,b,x)=>{const u=M.clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};

  // Shared joyful reactions to discoveries, stars, and completions — never blocks controls.
  function onSuccess(e){
   const complete=!!e.detail?.complete;
   turboTime=Math.max(turboTime,complete?2.2:1.35);
   if(!complete&&successComplete&&successTime>=0&&successTime<.85)return;
   successTime=0;successComplete=complete;successDuration=complete?1.95:1.05;
  }
  function onStar(){
   turboTime=Math.max(turboTime,1.45);
   if(successTime<0){successTime=0;successComplete=false;successDuration=.9;}
   if(current?.dog){
    M.burst?.(current.dog.x,current.dog.y+.88,BILBO_STAR_BURST);
   }
  }
  function onTapFezaEvent(){tapFeza();}
  function onTapBilboEvent(){tapBilbo();}
  M.events.addEventListener('activity-success',onSuccess);
  M.events.addEventListener('star-collected',onStar);
  M.events.addEventListener('tap-feza',onTapFezaEvent);
  M.events.addEventListener('tap-bilbo',onTapBilboEvent);

  function availableFor(who){
   if(!current||current.activity||current.completed||current.rover)return false;
   const {player,dog}=current;
   if(who==='bilbo'){
    return !!dog&&dog.grounded&&!dog.locked&&openModes.has(dog.mode)&&
     !dog.emote&&!dog.activityMode&&!Number.isFinite(dog.activityTargetX)&&
     !dog.sailing&&!Number.isFinite(dog.skating);
   }
   if(who==='feza'){
    return !!player&&player.grounded&&!player.locked&&openModes.has(player.mode)&&
     !player.emote&&!player.sailing&&!Number.isFinite(player.skating);
   }
   return !!player&&!!dog&&player.grounded&&dog.grounded&&!player.locked&&!dog.locked&&
    openModes.has(player.mode)&&openModes.has(dog.mode)&&!player.emote&&!dog.emote&&
    !dog.activityMode&&!Number.isFinite(dog.activityTargetX)&&!player.sailing&&!dog.sailing&&
    !Number.isFinite(player.skating)&&!Number.isFinite(dog.skating);
  }

  const BILBO_BURST=Object.freeze({count:20,spread:1.10,palette:'pinkGold',vy:1.85,size:1.12});
  const BILBO_STAR_BURST=Object.freeze({count:14,spread:.95,palette:'pinkGold',vy:1.65,size:1.0});
  const FEZA_BURST=Object.freeze({count:18,spread:1.0,palette:'gold',vy:1.85,size:1.08});

  function tapBilbo(){
   if(!availableFor('bilbo'))return false;
   const {dog}=current;
   if(cooldown<=0){
    greetingTime=.001;cooldown=1.65;turboTime=Math.max(turboTime,1.9);
    M.sfx('buddy-hello');
    M.burst?.(dog.x,dog.y+.95,BILBO_BURST);
    M.puff?.(dog.x,dog.y,0);
   }
   return true;
  }

  function tapFeza(){
   if(!availableFor('feza'))return false;
   const {player}=current;
   if(fezaCooldown<=0){
    fezaTapTime=.001;fezaCooldown=1.55;turboTime=Math.max(turboTime,1.5);
    M.sfx('bloom');
    M.burst?.(player.x,player.y+1.38,FEZA_BURST);
    M.puff?.(player.x,player.y,0);
   }
   return true;
  }

  function greet(p){
   if(!p||!current||current.activity||current.completed||current.rover)return false;
   const {player,dog}=current;
   const hitBilbo=!!dog&&availableFor('bilbo')&&Math.abs(p.x-dog.x)<=1.05&&p.y>=dog.y-.16&&p.y<=dog.y+1.48;
   const hitFeza=!!player&&availableFor('feza')&&Math.abs(p.x-player.x)<=.95&&p.y>=player.y-.16&&p.y<=player.y+1.98;
   if(!hitBilbo&&!hitFeza)return false;
   if(hitBilbo&&hitFeza){
    return Math.abs(p.x-dog.x)<=Math.abs(p.x-player.x)?tapBilbo():tapFeza();
   }
   return hitBilbo?tapBilbo():tapFeza();
  }

  function resetGreeting(){greetingTime=cooldown=fezaTapTime=fezaCooldown=turboTime=0;}

  function update(dt,t,state){
   current=state;
   const s=state||{},celebrate=s.celebrate||0;
   const reply=gesture;
   gesture.wag=gesture.paw=gesture.wave=0;
   gesture.bilboTap=gesture.bilboTapPhase=0;
   gesture.fezaTap=gesture.fezaTapPhase=0;
   gesture.toDog=Math.sign((s.dog?.x||0)-(s.player?.x||0))||s.player?.facing||1;

   let success=0;
   if(successTime>=0){
    successTime+=dt;const u=Math.min(1,successTime/successDuration);
    gesture.successPhase=u;gesture.successComplete=successComplete;
    success=(successComplete?1:.55)*smooth(0,.12,u)*(1-smooth(.60,1,u));
    if(u>=1)successTime=-1;
   }
   gesture.success=M.damp(gesture.success,success,18,dt);

   cooldown=Math.max(0,cooldown-dt);
   fezaCooldown=Math.max(0,fezaCooldown-dt);
   turboTime=Math.max(0,turboTime-dt);
   if(celebrate>.08)turboTime=Math.max(turboTime,.45);
   gesture.turbo=M.damp(gesture.turbo,turboTime>0?1:0,10,dt);

   // Tapping Bilbo: adorable happy spin-hop + turbo wag + Feza waves affectionately!
   if(greetingTime>0){
    greetingTime+=dt;
    const dur=1.45;
    if(greetingTime>=dur||!availableFor('bilbo'))greetingTime=0;
    else{
     const u=greetingTime/dur;
     gesture.bilboTapPhase=u;
     gesture.bilboTap=Math.min(1,u*8,(1-u)*4.2);
     gesture.wag=Math.min(1,u*10,(1-u)*4.5);
     gesture.paw=gesture.wag*Math.max(0,1-Math.abs(s.dog?.vx||0)/1.1);
     if(availableFor('feza'))gesture.wave=Math.max(0,Math.min(1,(u-.06)*5,(1-u)*4));
     gesture.toDog=Math.sign((s.dog?.x||0)-(s.player?.x||0))||s.player?.facing||1;
    }
   }

   // Tapping Feza: happy giggle-hop + enthusiastic double-arm wave + Bilbo excited wag!
   if(fezaTapTime>0){
    fezaTapTime+=dt;
    const dur=1.25;
    if(fezaTapTime>=dur||!availableFor('feza'))fezaTapTime=0;
    else{
     const u=fezaTapTime/dur;
     gesture.fezaTapPhase=u;
     gesture.fezaTap=Math.min(1,u*8,(1-u)*4.2);
     gesture.wag=Math.max(gesture.wag,gesture.fezaTap*.95);
    }
   }

   gesture.wag=Math.max(gesture.wag,gesture.success*.95,gesture.turbo*.85);
   feza.update(dt,t,s.player||{},celebrate,reply);
   bilbo.update(dt,t,s.dog||{},celebrate,reply);
  }

  function dispose(){
   M.events.removeEventListener('activity-success',onSuccess);
   M.events.removeEventListener('star-collected',onStar);
   M.events.removeEventListener('tap-feza',onTapFezaEvent);
   M.events.removeEventListener('tap-bilbo',onTapBilboEvent);
  }
  return {feza,bilbo,greet,tapFeza,tapBilbo,resetGreeting,update,dispose};
 };
})(window.MARS);
