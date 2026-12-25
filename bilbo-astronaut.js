/* Bilbo's Mars suit. The dog underneath is the user's original sculpted Labrador,
 * retained in model-data/bilbo-original.js, including its face and skin weights.
 * Upgraded with vibrant storybook cel shading, crisp #2b1540 comic ink outlines,
 * brightened chocolate Labrador fur, mini paw-boosters, spring squash-and-stretch,
 * continuous happy tail-wag, turbo celebration hops and a playful tap spin-hop!
 * lookX/lookY are normalized coaching offsets; lookWorldX/lookWorldY accept a
 * world-space target. Seat paw anchors are sole heights relative to the actor root. */
(function(M){
 'use strict';
 const T=THREE,PI=Math.PI,TAU=PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 const INK_HEX=0x2b1540;

 // Local fallback cel shading & skinned-safe #2b1540 ink outlines (used when hub-scene loads without characters.js).
 function applyCel(mat,rimStrength){
  if(typeof M.applyCharacterCel==='function'){
   mat=M.applyCharacterCel(mat);
  }else if(M.toon&&typeof M.toon.upgradeMaterial==='function'){
   const res=M.toon.upgradeMaterial(mat);
   if(res&&res.isMaterial)mat=res;
  }else if(!mat.userData.storybookCel){
   mat.userData.storybookCel=true;
   const base=mat.onBeforeCompile,key=mat.customProgramCacheKey;
   mat.onBeforeCompile=function(shader,renderer){
    base.call(this,shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
     `{
       vec3 cN=normalize(normal);
       float cLum=dot(outgoingLight,vec3(0.2126,0.7152,0.0722));
       float cBand=mix(0.68,1.0,smoothstep(0.10,0.22,cLum))*mix(0.92,1.08,smoothstep(0.42,0.58,cLum));
       vec3 cShadow=diffuseColor.rgb*vec3(0.56,0.42,0.68)+vec3(0.035,0.018,0.068);
       outgoingLight=mix(cShadow,outgoingLight*cBand,smoothstep(0.04,0.26,cLum));
       outgoingLight+=diffuseColor.rgb*vec3(1.06,1.02,0.94)*smoothstep(0.35,0.92,cN.y)*0.09;
     }
     #include <opaque_fragment>`);
   };
   mat.customProgramCacheKey=function(){return (key?key.call(this):'')+'|bilbo-cel-v1';};
   mat.needsUpdate=true;
  }
  if(rimStrength>0)M.addCharacterRim?.(mat,rimStrength);
  return mat;
 }

 function addOutline(mesh,thickness,ownedMats,opts){
  if(typeof M.addCharacterOutline==='function')return M.addCharacterOutline(mesh,thickness,opts);
  if(!mesh||!mesh.geometry||mesh.userData.comicOutlined||mesh.userData.isComicOutline||mesh.userData.isOutline||mesh.userData._toonOutline)return null;
  const mat0=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
  if(mat0&&mat0.transparent)return null;
  const ink=M.toon?.INK??INK_HEX;
  if(M.toon&&typeof M.toon.addOutline==='function'){
   mesh.userData.comicOutlined=true;
   return M.toon.addOutline(mesh,thickness,ink,{force:true});
  }
  const localThick=opts?.localThickness??thickness*.72;
  const mat=new T.MeshBasicMaterial({color:ink,side:T.BackSide,fog:false});
  mat.userData.noToon=true;mat.userData.isOutline=true;
  const thickStr=localThick.toFixed(5);
  mat.onBeforeCompile=function(shader){
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed+=normalize(normal)*${thickStr};`);
  };
  mat.customProgramCacheKey=()=>'bilbo-local-outline-'+thickStr;
  ownedMats?.push(mat);
  let outline;
  if(mesh.isSkinnedMesh){
   outline=new T.SkinnedMesh(mesh.geometry,mat);
   outline.bind(mesh.skeleton,mesh.bindMatrix);
   outline.frustumCulled=false;
   mesh.parent?.add(outline);
  }else{
   outline=new T.Mesh(mesh.geometry,mat);
   outline.frustumCulled=mesh.frustumCulled;
   mesh.add(outline);
  }
  outline.name=(mesh.name||'bilbo')+' comic ink outline';
  outline.castShadow=false;outline.receiveShadow=false;
  outline.userData.isComicOutline=true;outline.userData.isOutline=true;outline.userData.noOutline=true;outline.userData.noToon=true;
  mesh.userData.comicOutlined=true;mesh.userData.noOutline=true;
  return outline;
 }

 M.createBilboAstronaut=function(){
  if(!M.BilboOriginal)throw new Error('Load model-data/bilbo-original.js before bilbo-astronaut.js');
  const model=M.BilboOriginal.create(),root=new T.Group();root.name='Bilbo · original chocolate Labrador astronaut';root.add(model.root);
  const scale=.62;model.root.scale.setScalar(scale);model.root.position.y=.012;

  // Brighten Bilbo's adorable chocolate Labrador fur & sparkling puppy eyes so he pops warmly on every world!
  const extraMats=[],extraGeos=[];
  model.meshes.forEach((mesh,idx)=>{
   const srcMat=mesh.material;
   if(!srcMat)return;
   const m=srcMat.clone();
   extraMats.push(m);
   const srcKey=typeof srcMat.customProgramCacheKey==='function'?srcMat.customProgramCacheKey():'';
   if(srcKey==='bilboFur'||idx===0){
    // Warm milk-chocolate & caramel lift on Bilbo's vertex colors so his coat never looks dark or muddy.
    const colAttr=mesh.geometry.attributes.color;
    if(colAttr){
     for(let i=0;i<colAttr.count;i++){
      const r=clamp(colAttr.getX(i)*1.28+.030,0,1);
      const g=clamp(colAttr.getY(i)*1.20+.018,0,1);
      const b=clamp(colAttr.getZ(i)*1.12+.010,0,1);
      colAttr.setXYZ(i,r,g,b);
     }
     colAttr.needsUpdate=true;
    }
    m.roughness=.66;m.userData.noToon=true;
    m.onBeforeCompile=sh=>{
     sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',
      `{
        float bRim=1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);
        float bLum=dot(outgoingLight,vec3(0.2126,0.7152,0.0722));
        vec3 bShadow=diffuseColor.rgb*vec3(0.68,0.48,0.62)+vec3(0.048,0.024,0.052);
        outgoingLight=mix(bShadow,outgoingLight*1.12,smoothstep(0.04,0.28,bLum));
        outgoingLight+=diffuseColor.rgb*vec3(1.38,1.16,0.96)*(pow(max(bRim,0.0),2.4)*0.82);
        outgoingLight+=diffuseColor.rgb*vec3(1.12,1.02,0.88)*smoothstep(0.32,0.90,normalize(normal).y)*0.12;
      }
      #include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>'bilboFur-storybook-v2';
    M.addCharacterRim?.(m,.36);
    mesh.material=m;
    addOutline(mesh,.024,extraMats,{localThickness:.0175});
   }else if(srcMat.isMeshBasicMaterial){
    // Sparkling pure-white eye shine dots.
    m.toneMapped=false;m.userData.noToon=true;
    mesh.userData.noOutline=true;
    mesh.material=m;
   }else if(srcMat.roughness<=.2){
    // Glossy puppy eyes with joyful bright pop.
    m.roughness=.06;m.metalness=.10;m.userData.noToon=true;
    mesh.userData.noOutline=true;
    mesh.material=m;
   }else{
    // Wet nose, mouth & happy pink tongue with warm storybook softness.
    m.roughness=.32;m.emissive=new T.Color(0x200d10);m.emissiveIntensity=.14;m.userData.noToon=true;
    mesh.userData.noOutline=true;
    mesh.material=m;
   }
  });

  const sphere=new T.SphereGeometry(1,14,8),detailSphere=new T.SphereGeometry(1,8,6),cylinder=new T.CylinderGeometry(1,1,1,14),cube=new T.BoxGeometry(1,1,1);
  let fabric=null;
  const whiteBase=new T.MeshStandardMaterial({color:0xf7faff,roughness:.64,metalness:.08});
  if(typeof document!=='undefined'){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d'),image=ctx.createImageData(128,128);
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,weave=((x+y)%4===0?5:0)+((x-y+128)%4===0?3:0),value=247-weave+((x*17+y*29)%5-2);image.data[i]=image.data[i+1]=image.data[i+2]=value;image.data[i+3]=255;}
   ctx.putImageData(image,0,0);fabric=new T.CanvasTexture(canvas);fabric.colorSpace=T.SRGBColorSpace;fabric.wrapS=fabric.wrapT=T.RepeatWrapping;fabric.repeat.set(8,8);fabric.anisotropy=2;whiteBase.map=whiteBase.bumpMap=fabric;whiteBase.bumpScale=.0025;
  }
  // Cheerful storybook comic palette matching Feza's space suit!
  const white=applyCel(whiteBase,.48);
  const teal=applyCel(new T.MeshStandardMaterial({color:0x20bcc9,roughness:.44,metalness:.20}),.36);
  const orange=applyCel(new T.MeshStandardMaterial({color:0xff9238,roughness:.44,metalness:.10}),.34);
  const dark=applyCel(new T.MeshStandardMaterial({color:0x343f6b,roughness:.66,metalness:.14}),.32);
  const silver=applyCel(new T.MeshStandardMaterial({color:0xd6e8f2,roughness:.30,metalness:.46}),.42);

  // Crystal-clear comic bubble helmet (NEVER outlined!): ultra-clear over Bilbo's face, sparkling sky-cyan rim!
  const glass=new T.MeshPhysicalMaterial({color:0xc8f4ff,transparent:true,opacity:.07,roughness:.075,metalness:0,clearcoat:1,clearcoatRoughness:.05,depthWrite:false,side:T.FrontSide});
  glass.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   `{
     float bGlassRim=pow(1.0-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.0,1.0),2.05);
     diffuseColor.a=.016+.80*bGlassRim;
     outgoingLight+=vec3(.68,.94,1.0)*bGlassRim*.86;
     float bGlassSky=smoothstep(.42,.94,normalize(normal).y)*(1.0-bGlassRim);
     diffuseColor.a+=bGlassSky*.045;
     outgoingLight+=vec3(.94,.99,1.0)*bGlassSky*.16;
     float bGloss=dot(totalSpecular,vec3(.3,.59,.11));
     outgoingLight+=totalSpecular*1.35;
     diffuseColor.a=min(.92,diffuseColor.a+bGloss*2.5);
   }\n#include <opaque_fragment>`);};
  glass.customProgramCacheKey=()=>'bilbo-clear-helmet-comic-v7';
  glass.userData.noToon=true;
  const glint=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.88,depthWrite:false,toneMapped:false});
  glint.userData.noToon=true;
  for(const [m,v] of [[white,.45],[teal,.85],[orange,.6],[dark,.5],[silver,1.1],[glass,1.5]])if(m&&m.userData)m.userData.suitEnv=v;

  const pieces=[],owned=[];
  function piece(bone,g,mat,pos=[0,0,0],sz=[1,1,1],rot=[0,0,0]){pieces.push({bone,g,mat,local:new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...sz))});}
  function ell(b,m,p,s){piece(b,Math.max(...s)<.08?detailSphere:sphere,m,p,s);}
  function box(b,m,p,s,r){piece(b,cube,m,p,s,r);}
  function cyl(b,m,p,s,r){piece(b,cylinder,m,p,s,r);}
  function line(b,m,points,r){const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(6,(points.length-1)*2),r,r<=.018?4:6,false);owned.push(g);piece(b,g,m);}
  function ring(b,m,p,r,t,rot=[0,0,0],sz=[1,1,1]){const g=new T.TorusGeometry(r,t,r>.2?6:5,r>.2?28:16);owned.push(g);piece(b,g,m,p,sz,rot);}

  // Fitted dorsal vest leaving Bilbo's muscular chocolate chest, paws, muzzle, floppy ears and tail visible!
  const sections=[],trunk=model.shapes.trunk.attributes.position;
  for(let row=0;row<=26;row++){const i=row*19,z=trunk.getZ(i),cy=trunk.getY(i);if(z>=-.72&&z<=.37)sections.push([z,trunk.getX(i),(trunk.getY(i+4)-cy)/Math.sin(4*Math.PI*2/18),cy]);}
  const pv=[],uv=[],ix=[],arcSegments=20;
  const edgeAt=i=>-.10+.18*Math.pow(Math.abs(i/(sections.length-1)*2-1),2);
  sections.forEach((s,i)=>{const edge=edgeAt(i);for(let j=0;j<=arcSegments;j++){const a=edge+j/arcSegments*(Math.PI-edge*2);pv.push(Math.cos(a)*(s[1]+.025),s[3]+Math.sin(a)*(s[2]+.025),s[0]);uv.push(j/arcSegments,i/(sections.length-1));if(i<sections.length-1&&j<arcSegments){const n=i*(arcSegments+1)+j;ix.push(n,n+1,n+arcSegments+1,n+1,n+arcSegments+2,n+arcSegments+1);}}});
  const vest=new T.BufferGeometry();vest.setAttribute('position',new T.Float32BufferAttribute(pv,3));vest.setAttribute('uv',new T.Float32BufferAttribute(uv,2));vest.setIndex(ix);vest.computeVertexNormals();owned.push(vest);piece(model.body,vest,white);
  [-1,1].forEach(side=>line(model.body,teal,sections.map((s,i)=>{const a=side<0?edgeAt(i):Math.PI-edgeAt(i);return [Math.cos(a)*(s[1]+.031),s[3]+Math.sin(a)*(s[2]+.031),s[0]];}),.018));
  [-.53,.22].forEach(z=>{const s=sections.reduce((a,b)=>Math.abs(b[0]-z)<Math.abs(a[0]-z)?b:a);const pts=[];for(let j=0;j<=14;j++){const a=.05+j/14*(Math.PI-.1);pts.push([Math.cos(a)*(s[1]+.037),s[3]+Math.sin(a)*(s[2]+.036),z]);}line(model.body,silver,pts,.008);});
  ell(model.body,white,[0,1.145,-.22],[.245,.125,.33]);
  box(model.body,teal,[0,1.251,-.22],[.30,.032,.35]);
  box(model.body,orange,[0,1.276,-.22],[.22,.015,.075]);
  [-1,1].forEach(side=>{
   cyl(model.body,silver,[side*.19,1.11,-.28],[.058,.43,.058],[Math.PI/2,0,0]);
   cyl(model.body,teal,[side*.19,1.11,-.48],[.061,.035,.061],[Math.PI/2,0,0]);
   // Cute flared mini thruster ring on the back of each dorsal tank.
   ring(model.body,orange,[side*.19,1.11,-.505],.056,.014,[0,0,0]);
   line(model.body,teal,[[side*.20,1.08,.30],[side*.31,.95,.38],[side*.30,.66,.41]],.026);
   cyl(model.body,teal,[side*.367,.88,-.09],[.105,.018,.105],[0,0,Math.PI/2]);
   ell(model.body,orange,[side*.381,.866,-.09],[.012,.042,.048]);
   [[-.05,.925],[-.017,.957],[.023,.952],[.055,.923]].forEach(a=>ell(model.body,orange,[side*.383,a[1],-.09+a[0]],[.012,.019,.017]));
  });
  box(model.body,orange,[0,.72,.559],[.16,.09,.035]);

  if(M.planet==='mars'){
   cyl(model.body,white,[.235,1.07,-.27],[.072,.35,.072],[Math.PI/2,0,0]);
   for(const z of [-.445,-.095])cyl(model.body,orange,[.235,1.07,z],[.077,.035,.077],[Math.PI/2,0,0]);
  }else if(M.planet==='saturn'){
   for(const s of [-1,1]){
    cyl(model.body,dark,[s*.29,1.065,-.30],[.09,.035,.09],[0,0,Math.PI/2]);
    ring(model.body,orange,[s*.313,1.065,-.30],.079,.016,[0,Math.PI/2,0],[1,.89,1]);
   }
  }else if(M.planet==='neptune'){
   for(const s of [-1,1]){
    box(model.body,teal,[s*.19,1.11,-.26],[.086,.06,.115]);
    ring(model.body,orange,[s*.19,1.15,-.26],.054,.014,[0,Math.PI/2,0]);
    line(model.body,teal,[[s*.19,1.12,-.26],[s*.28,1.04,-.20],[s*.337,.91,-.12]],.017);
   }
  }else if(M.planet==='jupiter'){
   cyl(model.body,white,[-.245,1.055,-.26],[.073,.29,.073]);
   cyl(model.body,orange,[-.245,1.205,-.26],[.078,.032,.078]);
   cyl(model.body,teal,[-.245,.905,-.26],[.077,.025,.077]);
   line(model.body,silver,[[-.245,1.20,-.26],[-.275,1.19,-.21],[-.275,.94,-.21],[-.245,.91,-.26]],.009);
  }else if(M.planet==='venus'){
   box(model.body,silver,[0,1.274,-.31],[.27,.029,.17]);
   for(let j=0;j<5;j++)box(model.body,orange,[-.104+j*.052,1.296,-.31],[.017,.018,.146]);
   box(model.body,white,[-.27,.99,-.08],[.042,.15,.095]);
   box(model.body,teal,[-.295,1.013,-.08],[.009,.048,.061]);
  }

  // Boots with cute mini paw-booster collars!
  model.legs.forEach(L=>{
   ell(L.foot,dark,[0,-.100,.075],[.141,.028,.207]);
   cyl(L.foot,white,[0,.047,.025],[.102,.095,.103]);
   ring(L.foot,teal,[0,.09,.025],.104,.012,[Math.PI/2,0,0]);
   box(L.foot,orange,[0,.024,.132],[.066,.035,.023]);
   // Cute miniature paw-booster thruster nozzle rim under each boot sole.
   ring(L.foot,silver,[0,-.112,.045],.068,.015,[Math.PI/2,0,0]);
  });

  // Crystal-clear bubble helmet + cute comic specular shine crescent & sparkle dot (high above Bilbo's eyes!).
  const helmetGeo=new T.SphereGeometry(1,28,20);owned.push(helmetGeo);
  piece(model.head,helmetGeo,glass,[0,.015,.18],[.485,.48,.71]);
  ring(model.head,teal,[0,-.27,-.13],.30,.032,[Math.PI/2,0,0],[1.23,1.1,1]);
  ring(model.head,silver,[0,-.288,-.13],.30,.013,[Math.PI/2,0,0],[1.23,1.1,1]);
  [-1,1].forEach(s=>{cyl(model.head,silver,[s*.407,-.14,-.08],[.06,.035,.06],[0,0,Math.PI/2]);ell(model.head,orange,[s*.43,-.14,-.08],[.018,.027,.027]);});
  line(model.head,glint,[[-.27,.30,.54],[-.33,.21,.59],[-.35,.10,.59]],.019);
  line(model.head,glint,[[.18,.38,.52],[.25,.32,.56],[.29,.26,.57]],.012);
  ell(model.head,glint,[-.20,.37,.50],[.026,.024,.018]);

  // Merge all suit pieces by material into the SAME original Labrador skeleton.
  const suitMeshes=[],v=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3();
  new Set(pieces.map(p=>p.mat)).forEach(mat=>{
   const positions=[],normals=[],uvs=[],skinIndex=[],skinWeight=[],indices=[];let base=0;
   pieces.filter(p=>p.mat===mat).forEach(p=>{const bi=model.bones.indexOf(p.bone),rest=model.skeleton.boneInverses[bi].clone().invert(),transform=rest.multiply(p.local),a=p.g.attributes;normalMatrix.getNormalMatrix(transform);
    for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(transform);positions.push(v.x,v.y,v.z);n.fromBufferAttribute(a.normal,i).applyMatrix3(normalMatrix).normalize();normals.push(n.x,n.y,n.z);uvs.push(a.uv?a.uv.getX(i):0,a.uv?a.uv.getY(i):0);skinIndex.push(bi,0,0,0);skinWeight.push(1,0,0,0);}
    const ai=p.g.index;for(let i=0;i<(ai?ai.count:a.position.count);i++)indices.push(base+(ai?ai.getX(i):i));base+=a.position.count;
   });
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinIndex,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(skinWeight,4));g.setIndex(indices);g.computeBoundingSphere();
   const mesh=new T.SkinnedMesh(g,mat);mesh.name='Bilbo articulated space suit';mesh.castShadow=mat!==glass&&mat!==glint;mesh.receiveShadow=false;mesh.frustumCulled=false;model.root.add(mesh);mesh.bind(model.skeleton,model.meshes[0].bindMatrix.clone());
   if(mat===glass||mat===glint){mesh.renderOrder=mat===glint?3:2;mesh.userData.noOutline=true;}
   else{addOutline(mesh,.020,extraMats,{localThickness:.0145});}
   suitMeshes.push(mesh);
  });
  owned.forEach(g=>g.dispose());owned.length=0;pieces.length=0;sphere.dispose();detailSphere.dispose();cylinder.dispose();cube.dispose();

  // Pre-allocated Mini Paw-Booster Flames (4 boots) + Twin Dorsal Pack Booster Flames (zero per-frame allocations!).
  const boosterOutMat=new T.MeshBasicMaterial({color:0xff711f,toneMapped:false});boosterOutMat.userData.noToon=true;
  const boosterMidMat=new T.MeshBasicMaterial({color:0xffe43b,toneMapped:false});boosterMidMat.userData.noToon=true;
  const boosterCoreMat=new T.MeshBasicMaterial({color:0x9cffff,toneMapped:false});boosterCoreMat.userData.noToon=true;
  extraMats.push(boosterOutMat,boosterMidMat,boosterCoreMat);
  const pawOutGeo=new T.ConeGeometry(.072,.26,8);pawOutGeo.rotateX(PI);pawOutGeo.translate(0,-.13,0);
  const pawMidGeo=new T.ConeGeometry(.046,.17,7);pawMidGeo.rotateX(PI);pawMidGeo.translate(0,-.08,0);
  const pawCoreGeo=new T.ConeGeometry(.026,.10,6);pawCoreGeo.rotateX(PI);pawCoreGeo.translate(0,-.045,0);
  extraGeos.push(pawOutGeo,pawMidGeo,pawCoreGeo);

  const pawFlames=[],packFlames=[];
  model.legs.forEach((L,i)=>{
   const g=new T.Group();g.name='Bilbo paw booster '+i;g.position.set(0,-.116,.045);g.visible=false;
   const o=new T.Mesh(pawOutGeo,boosterOutMat),m=new T.Mesh(pawMidGeo,boosterMidMat),c=new T.Mesh(pawCoreGeo,boosterCoreMat);
   o.userData.noOutline=m.userData.noOutline=c.userData.noOutline=true;
   g.add(o,m,c);L.foot.add(g);
   pawFlames.push({group:g,out:o,mid:m,core:c,phase:i*1.5});
  });
  for(const s of [-1,1]){
   const g=new T.Group();g.name='Bilbo pack booster '+s;g.position.set(s*.19,1.10,-.515);g.rotation.x=-PI*.44;g.visible=false;
   const o=new T.Mesh(pawOutGeo,boosterOutMat),m=new T.Mesh(pawMidGeo,boosterMidMat),c=new T.Mesh(pawCoreGeo,boosterCoreMat);
   o.userData.noOutline=m.userData.noOutline=c.userData.noOutline=true;
   g.add(o,m,c);model.body.add(g);
   packFlames.push({group:g,out:o,mid:m,core:c,phase:s*1.9});
  }

  let yaw=1.28,walk=0,locomotion=0,air=0,land=0,wind=0,sail=0,deck=0,bank=0,celebrateInput=0,celebratePose=0;
  let wasGrounded=true,lastVy=0,localTime=0,distance=0,prevCycle=0,lastX=null,turnVelocity=0,lastMode='idle';
  let sqY=1,sqV=0,boost=0,turboWagPh=0,puffCd=0,earTwitchAt=3.4,earTwitchT=-1,earTwitchSide=1;
  const weights={idle:1,walk:0,jump:0,land:0,dig:0,wave:0,ride:0,slide:0,sniff:0,look:0};
  const weightKeys=Object.keys(weights),telemetry={mode:'idle',walk:0,air:0,land:0,wind:0};
  const poseState={speed:0,stridePhase:0,happy:.28,pounce:0,bark:0,dig:false,sniff:false,ride:false,merak:false,selam:false,sit:false};
  const anchors={groundPaw:0,rideHip:.362,slideHip:.385,ridePaw:.004,slidePaw:.025,nose:.674,head:.76};
  const noseAnchor=new T.Object3D();noseAnchor.name='Bilbo original nose tip';noseAnchor.position.set(0,-.022,.705);model.head.add(noseAnchor);
  const bodyInverse=new T.Matrix4(),ikTarget=new T.Vector3(),hindLegs=model.legs.filter(L=>!L.front),cheerPaw=model.legs.find(L=>L.front&&L.side>0);
  model.legs.forEach(L=>{const a=L.shin.position,b=L.foot.position;L.ik={l1:Math.hypot(a.y,a.z),l2:Math.hypot(b.y,b.z),bias1:Math.atan2(-a.z,-a.y),bias2:Math.atan2(-b.z,-b.y),z:L.b.position.z,x:L.b.position.x};});
  let lookYaw=0,lookPitch=0;

  function plantLeg(L,forward,lift,blend){
   if(blend<.001)return;const ik=L.ik;
   ikTarget.set(ik.x,-.012/scale+.128+lift/scale,ik.z+(L.front?.035:0)+forward/scale).applyMatrix4(bodyInverse).sub(L.b.position);
   const d=clamp(Math.hypot(ikTarget.y,ikTarget.z),.08,ik.l1+ik.l2-.001),k=(L.front?1:-1)*Math.acos(clamp((d*d-ik.l1*ik.l1-ik.l2*ik.l2)/(2*ik.l1*ik.l2),-1,1));
   const a=Math.atan2(-ikTarget.z,-ikTarget.y)-Math.atan2(ik.l2*Math.sin(k),ik.l1+ik.l2*Math.cos(k))-ik.bias1,b=k+ik.bias1-ik.bias2;
   L.b.rotation.x+=(clamp(a,-1.65,1.65)-L.b.rotation.x)*blend;L.shin.rotation.x+=(clamp(b,-1.9,1.9)-L.shin.rotation.x)*blend;
   L.foot.rotation.x+=(-model.body.rotation.x-L.b.rotation.x-L.shin.rotation.x-L.foot.rotation.x)*blend;
  }

  function update(dt,t,pose={},celebrate=0,buddy=null){
   dt=clamp(dt||0,0,.06);if(!dt)return;localTime+=dt;
   puffCd=Math.max(0,puffCd-dt);
   const mode=pose.mode||'idle',speed=Math.abs(pose.vx||0),vy=pose.vy||0,grounded=pose.grounded!==false;
   const emote=typeof pose.emote==='string'?pose.emote:pose.emote&&pose.emote.type||'';
   const success=buddy?.success||0,successPhase=buddy?.successPhase||0;
   const bilboTap=buddy?.bilboTap||0,bilboTapPhase=buddy?.bilboTapPhase||0;
   const turbo=buddy?.turbo||0;

   sail=ease(sail,pose.sailing?1:0,10,dt);
   deck=ease(deck,Number.isFinite(pose.skating)?1:0,10,dt);
   bank=ease(bank,clamp(pose.skating||0,-1,1),5.4,dt);
   wind=ease(wind,clamp(Number.isFinite(pose.wind)?pose.wind:0,0,1),3.6,dt);

   const freePhys=mode!=='ride'&&mode!=='slide'&&!pose.sailing&&!Number.isFinite(pose.skating);
   const hasWorldLook=Number.isFinite(pose.lookWorldX)||(Number.isFinite(pose.lookX)&&Math.abs(pose.lookX)>1.001),worldLookX=Number.isFinite(pose.lookWorldX)?pose.lookWorldX:pose.lookX,worldLookY=Number.isFinite(pose.lookWorldY)?pose.lookWorldY:pose.lookY;
   const hasLook=hasWorldLook||Math.abs(pose.lookX||0)+Math.abs(pose.lookY||0)>.001,dx=hasWorldLook?worldLookX-(Number.isFinite(pose.x)?pose.x:root.position.x):0;
   const facing=hasWorldLook&&(mode==='look'||mode==='sniff')&&Math.abs(dx)>.3?Math.sign(dx):(pose.facing<0?-1:1);

   // Juicy cartoon takeoff stretch, landing squash & footstep puffs!
   if(grounded&&!wasGrounded){
    land=clamp(Math.abs(lastVy)/7.2,.25,.9);
    if(freePhys){
     sqY=Math.min(sqY,1-.20*land);
     sqV=-1.8*land;
     if(typeof M.puff==='function'&&Number.isFinite(pose.x)&&Number.isFinite(pose.y)){
      M.puff(pose.x,pose.y,0);
     }
    }
   }else if(!grounded&&wasGrounded&&vy>1.4&&freePhys){
    sqY=Math.max(sqY,1.19);
    sqV=2.2;
    if(typeof M.puff==='function'&&Number.isFinite(pose.x)&&Number.isFinite(pose.y)){
     M.puff(pose.x,pose.y,0);
    }
   }
   land=Math.max(0,land-dt*4);lastVy=vy;wasGrounded=grounded;

   weightKeys.forEach(k=>weights[k]=ease(weights[k],k===mode?1:0,10,dt));
   walk=ease(walk,grounded&&mode==='walk'?clamp(speed/5.2,0,1):0,11,dt);
   air=ease(air,grounded?0:1,10,dt);
   locomotion=ease(locomotion,grounded&&mode==='walk'&&speed>.07?1:0,10,dt);

   const cheerTarget=grounded&&(mode==='idle'||mode==='look')&&!pose.locked&&!pose.sailing&&!Number.isFinite(pose.skating)?clamp(celebrate||0,0,1):0,cheerDecay=Math.exp(-22*dt);
   celebratePose=cheerTarget+(celebratePose-cheerTarget+22*dt*(celebrateInput-cheerTarget))*cheerDecay;
   celebrateInput=cheerTarget+(celebrateInput-cheerTarget)*cheerDecay;
   const freeMask=(1-locomotion)*(1-air)*(1-sail)*(1-deck)*(1-weights.dig)*(1-weights.sniff)*(1-weights.ride)*(1-weights.slide);
   celebrate=celebratePose*freeMask;
   const tapSpin=bilboTap*freeMask;
   const joyFree=grounded&&(mode==='idle'||mode==='look')&&!pose.locked&&pose.activityMode!=='dig'&&pose.activityMode!=='sniff'?freeMask:0;
   const happyTurbo=clamp(Math.max(celebrate,success*joyFree,turbo*joyFree*.85,tapSpin),0,1);

   // Distance-driven tall springy trot + footstep dust puffs on brisk steps.
   const run=clamp(speed/4.4,0,1),stance=.56-.34*run,lead=.085+.07*run,strideLength=2*lead/stance;
   const travel=Number.isFinite(pose.x)&&lastX!==null?Math.abs(pose.x-lastX):speed*dt;
   if(grounded&&mode==='walk'&&travel<.4)distance+=travel/strideLength*TAU;
   lastX=Number.isFinite(pose.x)?pose.x:null;poseState.stridePhase=distance;
   const cycle=((distance/TAU)%1+1)%1;
   if(grounded&&mode==='walk'&&speed>1.75&&puffCd<=0&&typeof M.puff==='function'&&Number.isFinite(pose.x)&&Number.isFinite(pose.y)){
    const crossedA=cycle<prevCycle,crossedB=prevCycle<.5&&cycle>=.5;
    if(crossedA||crossedB){M.puff(pose.x-facing*.22,pose.y,-facing);puffCd=.24;}
   }
   prevCycle=cycle;

   // Playful spin-hop when Bilbo is tapped!
   const tapArc=tapSpin>.01?Math.sin(PI*clamp(bilboTapPhase,0,1)):0;
   const spinYaw=tapSpin>.01?clamp(bilboTapPhase,0,1)*TAU*(facing>=0?1:-1)*tapSpin:0;

   const salute=mode==='wave'||emote==='wave'||celebrate>.48;
   let targetYaw=facing*(mode==='walk'?1.43:salute?.44:mode==='slide'?.56:mode==='ride'?1.02:1.24);
   if(buddy&&tapSpin<.1)targetYaw+=(-buddy.toDog*.74-targetYaw)*(buddy.paw||0);
   const dy=Math.atan2(Math.sin(targetYaw-yaw),Math.cos(targetYaw-yaw));
   turnVelocity=ease(turnVelocity,dy,10,dt);
   yaw+=dy*(1-Math.exp(-9*dt));
   model.root.rotation.y=yaw+spinYaw;

   // Keep Bilbo's tail continuously happy & accelerate into turbo wag on celebration/stars/tap!
   poseState.speed=mode==='walk'&&grounded?speed:0;
   poseState.happy=clamp(.34+wind*.08+celebrate*.75+happyTurbo*.75+(emote==='happy'?.35:0)+(buddy?.wag||0)*.82,0,1);
   poseState.pounce=clamp(air*(vy>0?1:clamp(.65+vy*.08,.2,.65))+tapArc*.85,0,1);
   poseState.bark=tapSpin>.05&&bilboTapPhase<.55?clamp(1.25-bilboTapPhase*2.1,0,1.2):0;
   poseState.dig=mode==='dig'||emote==='dig';
   poseState.sniff=mode==='sniff'||emote==='sniff';
   poseState.ride=mode==='ride';
   poseState.merak=emote==='curious'||mode==='look'||(mode==='idle'&&Math.sin(localTime*.55)>.50);
   poseState.selam=mode==='wave'||emote==='wave'||(celebrate>.48&&tapSpin<.1)||((buddy?.paw||0)>.24&&tapSpin<.1);
   poseState.sit=mode==='ride';
   model.update(dt,poseState);

   // Playful turbo celebration front-paw bounce hops + tap spin-hop height!
   const bounceWeight=clamp(Math.max(celebrate,success*(buddy?.successComplete?.95:.55)*joyFree,turbo*joyFree*.65)*(1-tapSpin),0,1);
   const bounceWave=Math.abs(Math.sin(localTime*8.6));
   const joyHopY=(bounceWeight*bounceWave*.20+tapSpin*tapArc*.54);

   // Volume-preserving comic Squash & Stretch spring on model.root.scale!
   const idleK=freeMask*(1-happyTurbo)*(1-tapSpin);
   const breathSq=idleK*.018*Math.sin(localTime*3.1);
   const trotSq=locomotion*.045*Math.cos(cycle*TAU*2);
   const airSq=air*clamp(vy*.020,-.06,.13);
   const joySq=bounceWeight*(bounceWave>.35?.09:-.08)+tapSpin*(tapArc>.2?.14:-.10);
   const sqTarget=clamp(1+breathSq+trotSq+airSq+joySq,.82,1.22);
   sqV+=((sqTarget-sqY)*120-sqV*14)*dt;
   sqY=clamp(sqY+sqV*dt,.76,1.24);
   const sqXZ=1/Math.sqrt(Math.max(.55,sqY));
   model.root.scale.set(scale*sqXZ,scale*sqY,scale*sqXZ);

   // Soft low-gravity landing compression, bounding trot, happy breathing bob & joy hops!
   const pairPhase=(cycle*2)%1,contactFraction=Math.min(.99,stance*2),floatU=pairPhase>contactFraction?(pairPhase-contactFraction)/(1-contactFraction):-1,bound=floatU>=0?Math.sin(floatU*PI)*.055*run:0;
   const impact=Math.max(land,weights.land*.4);
   const pantBob=idleK*.010*Math.sin(localTime*4.2);
   model.body.position.y-=impact*.075+weights.slide*.08+weights.dig*.035+Math.max(weights.sniff,poseState.sniff?.65:0)*.035+locomotion*(.042+.024*run)-bound/scale*locomotion-pantBob-joyHopY;
   model.body.rotation.z+=clamp(turnVelocity*.09,-.10,.10)*locomotion;

   // Proud trotting carriage & turbo wag rear wiggle!
   model.neck.rotation.x-=locomotion*(.07+.05*run);model.head.rotation.x+=locomotion*.04;model.tail.rotation.x+=locomotion*(.1+.08*run);
   const earFloat=floatU>=0?Math.sin(floatU*PI)*run*locomotion:0;
   model.body.rotation.x-=weights.slide*.11+weights.dig*.13+bounceWeight*bounceWave*.18;
   model.neck.rotation.x+=weights.dig*.13;model.head.rotation.y-=turnVelocity*.1;

   // Turbo happy tail-wag + floppy ear wiggle!
   const turboLevel=clamp(Math.max(happyTurbo,buddy?.wag||0,celebrate),0,1);
   turboWagPh+=dt*(7.5+16*turboLevel);
   if(turboLevel>.05){
    const wagWave=Math.sin(turboWagPh);
    model.tail.rotation.y+=turboLevel*.52*wagWave;
    model.tail.rotation.x+=turboLevel*.18;
    model.body.rotation.y+=turboLevel*.065*freeMask*wagWave;
    model.neck.rotation.y-=turboLevel*.065*freeMask*wagWave;
   }

   // Occasional cute idle ear twitch so Bilbo always feels warm and alive!
   earTwitchAt-=dt;
   if(earTwitchAt<=0){earTwitchT=0;earTwitchSide=Math.random()<.5?-1:1;earTwitchAt=2.6+Math.random()*3.2;}
   let earTwitch=0;
   if(earTwitchT>=0){earTwitchT+=dt;if(earTwitchT>.36)earTwitchT=-1;else earTwitch=Math.sin(earTwitchT/.36*PI*2)*Math.sin(earTwitchT/.36*PI);}

   const brace=wind*(grounded?1:.2);model.body.position.y-=brace*.025;model.body.rotation.x+=brace*.025;
   model.head.rotation.z+=wind*.035*Math.sin(localTime*1.3+.7);model.head.rotation.x-=wind*.012;
   const ly=hasWorldLook?clamp(Math.atan2(dx*Math.cos(yaw),Math.max(.25,dx*Math.sin(yaw))),-.55,.55):hasLook?clamp(pose.lookX||0,-1,1)*.55:0;
   const lp=hasWorldLook&&Number.isFinite(worldLookY)?clamp(-Math.atan2(worldLookY-(Number.isFinite(pose.y)?pose.y:root.position.y)-.76,Math.max(.4,Math.abs(dx))),-.48,.55):hasLook?-clamp(pose.lookY||0,-1,1)*.55:0;
   lookYaw=ease(lookYaw,ly,8,dt);lookPitch=ease(lookPitch,lp,8,dt);model.head.rotation.y+=lookYaw;model.head.rotation.x+=lookPitch*(mode==='sniff'?.22:.68);model.neck.rotation.x+=lookPitch*(mode==='sniff'?.05:.18);
   model.head.rotation.z+=Math.sin(localTime*1.8)*.032*(1-walk)+bounceWeight*.12*Math.sin(localTime*8.6);

   // Expressive floppy ears: lift on jump/trot, wiggle joyfully on turbo/tap/celebration!
   model.ears.forEach(e=>{
    const wiggle=turboLevel*(.11+.12*Math.sin(localTime*15.5+e.side*1.2));
    const twitch=e.side===earTwitchSide?earTwitch*.16:0;
    e.b.rotation.x-=air*.20+weights.slide*.12+earFloat*.24+wiggle*.85+tapArc*.25;
    e.b.rotation.z=clamp(e.b.rotation.z+e.side*(impact*.14+wiggle*.7+twitch),-.34,.34);
   });

   model.legs.forEach(L=>{L.b.rotation.x+=impact*.12;if(mode==='slide'){L.b.rotation.x-=.38*weights.slide;L.shin.rotation.x+=(L.front?.25:-.24)*weights.slide;}});

   if(sail>.002||deck>.002){
    model.body.rotation.x+=sail*.10;model.body.position.y-=deck*.055;
    model.body.rotation.z+=deck*bank*.075;
    model.head.rotation.z-=deck*bank*.045;
    model.ears.forEach(e=>{e.b.rotation.x-=sail*.09;e.b.rotation.z+=e.side*(.025+.027*Math.sin(localTime*3.1))*sail;});
    if(sail>.002)model.legs.forEach(L=>{
     const swing=.057*Math.sin(localTime*2.7+L.side*.37+(L.front?1.25:0));
     L.b.rotation.x+=((L.front?-.12:.06)+swing-L.b.rotation.x)*sail;
     L.shin.rotation.x+=((L.front?.24:-.37)-L.shin.rotation.x)*sail;
    });
   }

   if(mode==='ride'||mode==='slide'){
    model.body.updateMatrix();bodyInverse.copy(model.body.matrix).invert();
    const contact=mode==='ride'?anchors.ridePaw:anchors.slidePaw,blend=mode==='ride'?weights.ride:weights.slide;
    model.legs.forEach(L=>plantLeg(L,0,contact,blend));
   }else if(grounded&&tapArc<.08&&bounceWeight*bounceWave<.06){
    model.body.updateMatrix();bodyInverse.copy(model.body.matrix).invert();
    const settle=air>.025||impact>.01?1:0,sniffContact=Math.max(weights.sniff,poseState.sniff?.65:0);
    model.legs.forEach(L=>{
     const offset=(L.front?(L.side>0?.5:0):(L.side>0?0:.5)),phase=(cycle+offset)%1;
     let forward=0,lift=0;
     if(phase<stance)forward=lead*(1-2*phase/stance);else{const s=(phase-stance)/(1-stance),u=s*s*(3-2*s);forward=-lead+2*lead*u;lift=(.075+.085*run)*Math.pow(Math.sin(s*PI),.85);}
     let digForward=0,digLift=0;if(L.front){const p=(localTime*2.3+(L.side>0?.5:0))%1;if(p<.62)digForward=.18-.28*p/.62;else{const s=(p-.62)/.38,u=s*s*(3-2*s);digForward=-.10+.28*u;digLift=.125*Math.sin(s*PI);}if(p<.62)digLift=-.006;}
     const windContact=(poseState.selam&&L.front&&L.side>0)?0:clamp(wind*4,0,1)*(1-Math.max(locomotion,weights.dig,sniffContact,settle));
     const total=locomotion+weights.dig+sniffContact+settle+windContact+deck,blend=clamp(total,0,1);
     plantLeg(L,(forward*locomotion+digForward*weights.dig)/Math.max(1,total),(lift*locomotion+digLift*weights.dig)/Math.max(1,total),blend);
    });
   }

   // Playful front-paw bounce during happy celebration / star turbo!
   if(bounceWeight>.04){
    const pawLift=bounceWeight*bounceWave;
    model.legs.forEach(L=>{
     if(L.front){
      const alt=.7+.3*Math.sin(localTime*17+L.side*PI*.5);
      L.b.rotation.x-=pawLift*.58*alt;
      L.shin.rotation.x+=pawLift*.52*alt;
     }
    });
   }

   model.tail.rotation.x-=air*.17;model.jaw.rotation.x+=weights.slide*.055+idleK*.022*(.5+.5*Math.sin(localTime*4.2));

   // Discovery delight!
   const joy=success*joyFree,paw=joy*(buddy?.successComplete?1:0)*(1-tapSpin);
   if(joy>.001){
    const nod=Math.sin(successPhase*TAU),spring=Math.sin(successPhase*PI*3);
    model.head.rotation.z+=joy*.115;model.head.rotation.x+=joy*.06*nod;
    model.neck.rotation.x-=joy*.03;model.tail.rotation.x+=joy*.08;
    model.ears.forEach(e=>{e.b.rotation.x-=joy*(.065+.04*spring);e.b.rotation.z+=e.side*joy*.038*spring;});
    if(paw>.001){cheerPaw.b.rotation.x+=(-.92-cheerPaw.b.rotation.x)*paw;cheerPaw.shin.rotation.x+=(.96-cheerPaw.shin.rotation.x)*paw;cheerPaw.foot.rotation.x+=(-.07-cheerPaw.foot.rotation.x)*paw;}
   }

   if(mode==='ride'||model.tongue.scale.x>.8){model.jaw.rotation.x*=.86;model.tongue.rotation.x*=.78;}
   if(mode==='idle'&&lastMode==='dig')model.head.rotation.z+=.06*Math.sin(localTime*16)*Math.exp(-weights.dig*6);
   model.tail.rotation.x+=wind*.025+sail*.07;

   // Cute Mini Paw-Boosters + Twin Pack Booster Flames (zero per-frame allocations!).
   const boostTarget=clamp(air*(vy>0?1.15:.55)+sail*.75+tapArc*1.1+bounceWeight*bounceWave*.65,0,1.2);
   boost=ease(boost,boostTarget,boostTarget>boost?22:12,dt);
   if(boost>.04){
    const flick=1+.22*Math.sin(localTime*44)+.12*Math.cos(localTime*63);
    for(let i=0;i<pawFlames.length;i++){
     const pf=pawFlames[i];pf.group.visible=true;
     const alt=1+.18*Math.sin(localTime*50+pf.phase);
     pf.out.scale.set(boost*.92,boost*flick*alt,boost*.92);
     pf.mid.scale.set(boost*.9,boost*flick*(.95+.16*Math.cos(localTime*56+pf.phase)),boost*.9);
     pf.core.scale.set(boost*.88,boost*flick*.9,boost*.88);
    }
    for(let i=0;i<packFlames.length;i++){
     const bf=packFlames[i];bf.group.visible=true;
     const alt=1+.16*Math.sin(localTime*48+bf.phase);
     bf.out.scale.set(boost*.85,boost*flick*alt*1.1,boost*.85);
     bf.mid.scale.set(boost*.82,boost*flick*1.05,boost*.82);
     bf.core.scale.set(boost*.80,boost*flick*.95,boost*.80);
    }
   }else if(pawFlames[0].group.visible){
    for(let i=0;i<pawFlames.length;i++){pawFlames[i].group.visible=false;pawFlames[i].out.scale.setScalar(.001);}
    for(let i=0;i<packFlames.length;i++){packFlames[i].group.visible=false;packFlames[i].out.scale.setScalar(.001);}
   }

   lastMode=mode;telemetry.mode=mode;telemetry.walk=walk;telemetry.air=air;telemetry.land=land;telemetry.wind=wind;root.userData.pose=telemetry;
  }

  function dispose(){
   suitMeshes.forEach(m=>m.geometry.dispose());
   extraGeos.forEach(g=>g.dispose());
   [white,teal,orange,dark,silver,glass,glint,...extraMats].forEach(m=>m?.dispose?.());
   if(fabric)fabric.dispose();
   model.dispose();
  }

  const anchorScratch=new T.Vector3();
  function getAnchor(name,out=new T.Vector3()){
   root.updateMatrixWorld(true);
   if(name==='nose'||name==='head')return (name==='nose'?noseAnchor:model.head).getWorldPosition(out);
   if(/paw/i.test(name)){out.set(0,0,0);model.legs.forEach(L=>{anchorScratch.set(0,-.128,.075);L.foot.localToWorld(anchorScratch);out.add(anchorScratch);});return out.multiplyScalar(.25);}
   out.set(0,0,0);hindLegs.forEach(L=>out.add(L.b.getWorldPosition(anchorScratch)));return out.multiplyScalar(.5);
  }

  root.userData.identity={name:'Bilbo',breed:'Chocolate Labrador',source:M.BilboOriginal.source,sourceSha256:M.BilboOriginal.sourceSha256,originalSkeleton:true};
  return {root,update,dispose,model,anchors,getAnchor,source:M.BilboOriginal.source,rig:{body:model.body,head:model.head,neck:model.neck,legs:model.legs,tail:model.tail,ears:model.ears},suitMeshes};
 };
})(window.MARS);
