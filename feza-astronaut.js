/* Astronaut adapter for the ACTUAL Feza model from feza-piril-3d-arpg.
 * Geometry, signature face shader, layered hair and 12 core bone transforms are reused.
 * Comic-book storybook cel shading, crisp #2b1540 ink outlines, glowing star-thruster jetpack,
 * squash-and-stretch spring physics, living idle animations and playful tap/victory hops.
 * World position, renderer, input, audio and game clock are owned by the host.
 */
(function(M){
'use strict';
const T=THREE,PI=Math.PI,TAU=PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SIDES=['L','R'],WEIGHTS=['wave','dig','slide','ride'],EMPTY_POSE=Object.freeze({});
// Cheerful, saturated storybook comic-book space suit palette.
const C={white:0xf8fbff,edge:0xd4f1f7,teal:0x20bcc9,dark:0x343f6b,orange:0xff9238,seam:0x6ca9c9,light:0x9cfaff};
const INK_HEX=0x2b1540;
let suitMat,rubberMat,metalMat,emissiveMat,glassMat,glintMat,crescentMat,flameOutMat,flameMidMat,flameCoreMat,starSparkMat,weave,pressureGeometry;
let flameOuterGeo,flameMidGeo,flameCoreGeo,starSparkGeo,packStarGeo;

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
  mat.customProgramCacheKey=function(){return (key?key.call(this):'')+'|feza-cel-v1';};
  mat.needsUpdate=true;
 }
 if(rimStrength>0)M.addCharacterRim?.(mat,rimStrength);
 return mat;
}

function addOutline(mesh,thickness,opts){
 if(typeof M.addCharacterOutline==='function')return M.addCharacterOutline(mesh,thickness,opts);
 if(!mesh||!mesh.geometry||mesh.userData.comicOutlined||mesh.userData.isComicOutline||mesh.userData.isOutline||mesh.userData._toonOutline)return null;
 const mat0=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
 if(mat0&&mat0.transparent)return null;
 const ink=M.toon?.INK??INK_HEX;
 if(!opts?.hairUniforms&&M.toon&&typeof M.toon.addOutline==='function'){
  mesh.userData.comicOutlined=true;
  return M.toon.addOutline(mesh,thickness,ink,{force:true});
 }
 const localThick=opts?.localThickness??thickness*.46;
 const mat=new T.MeshBasicMaterial({color:ink,side:T.BackSide,fog:false});
 mat.userData.noToon=true;mat.userData.isOutline=true;
 const thickStr=localThick.toFixed(5);
 mat.onBeforeCompile=function(shader){
  if(opts?.hairUniforms){
   Object.assign(shader.uniforms,opts.hairUniforms);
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
 mat.customProgramCacheKey=()=>'feza-local-outline-'+thickStr+(opts?.hairUniforms?'h':'');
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
 outline.name=(mesh.name||'feza')+' comic ink outline';
 outline.castShadow=false;outline.receiveShadow=false;
 outline.userData.isComicOutline=true;outline.userData.isOutline=true;outline.userData.noOutline=true;outline.userData.noToon=true;
 mesh.userData.comicOutlined=true;mesh.userData.noOutline=true;
 return outline;
}

function starShape(outerR,innerR,points=5){
 const s=new T.Shape();
 for(let j=0;j<points*2;j++){
  const a=PI*.5+j*PI/points,r=j%2?innerR:outerR;
  if(j)s.lineTo(Math.cos(a)*r,Math.sin(a)*r);else s.moveTo(Math.cos(a)*r,Math.sin(a)*r);
 }
 s.closePath();return s;
}

function materials(){
 if(suitMat)return;
 const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');
 q.fillStyle='#cfcfd8';q.fillRect(0,0,64,64);
 for(let y=0;y<64;y+=4)for(let x=0;x<64;x+=4){q.fillStyle=((x+y)/4)%2?'#dce0ec':'#bcc2d2';q.fillRect(x,y,3,1);q.fillRect(x,y,1,3);}
 weave=new T.CanvasTexture(c);weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(4,4);
 suitMat=applyCel(new T.MeshStandardMaterial({color:C.white,roughness:.72,bumpMap:weave,bumpScale:.001}),.48);
 rubberMat=applyCel(new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),.38);
 metalMat=applyCel(new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.14}),.42);
 emissiveMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,emissive:0x68f0ff,emissiveIntensity:.65});
 // Crystal-clear comic glass helmet: ultra-transparent center over Feza's face, sparkling sky-cyan rim!
 glassMat=new T.MeshPhysicalMaterial({color:0xc9f3ff,transparent:true,opacity:.06,roughness:.075,metalness:.02,clearcoat:1,clearcoatRoughness:.05,depthWrite:false,side:T.FrontSide});
 glassMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
  `float visorEdge=pow(clamp(1.0-dot(normalize(normal),normalize(vViewPosition)),0.0,1.0),2.2);
   diffuseColor.a=.008+visorEdge*.64;
   outgoingLight+=vec3(.62,.92,1.0)*visorEdge*.64;
   float visorSky=smoothstep(.45,.95,normalize(normal).y)*(1.0-visorEdge);
   diffuseColor.a+=visorSky*.045;
   outgoingLight+=vec3(.94,.99,1.0)*visorSky*.16;
   float visorGloss=dot(totalSpecular,vec3(.3,.59,.11));
   outgoingLight+=totalSpecular*1.35;
   diffuseColor.a=min(.92,diffuseColor.a+visorGloss*2.6);\n#include <opaque_fragment>`);};
 glassMat.customProgramCacheKey=()=>'actual-feza-helmet-comic-v5';
 // High dome glints + crisp white cartoon specular crescent (never crossing Feza's eyes).
 glintMat=new T.MeshBasicMaterial({color:0xf4feff,transparent:true,opacity:.68,depthWrite:false,toneMapped:false});
 crescentMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.88,depthWrite:false,toneMapped:false});
 // Vibrant opaque cartoon jetpack flames & sparkles (zero transparent overdraw!).
 flameOutMat=new T.MeshBasicMaterial({color:0xff6d1c,toneMapped:false});
 flameMidMat=new T.MeshBasicMaterial({color:0xffe438,toneMapped:false});
 flameCoreMat=new T.MeshBasicMaterial({color:0x9effff,toneMapped:false});
 starSparkMat=new T.MeshBasicMaterial({color:0xfff6a8,side:T.DoubleSide,toneMapped:false});
 for(const nm of [emissiveMat,glassMat,glintMat,crescentMat,flameOutMat,flameMidMat,flameCoreMat,starSparkMat])nm.userData.noToon=true;
 // Shared jetpack flame & star geometries (allocated once, reused forever).
 flameOuterGeo=new T.ConeGeometry(.044,.22,9);flameOuterGeo.rotateX(PI);flameOuterGeo.translate(0,-.11,0);
 flameMidGeo=new T.ConeGeometry(.030,.16,8);flameMidGeo.rotateX(PI);flameMidGeo.translate(0,-.075,0);
 flameCoreGeo=new T.ConeGeometry(.017,.10,7);flameCoreGeo.rotateX(PI);flameCoreGeo.translate(0,-.045,0);
 starSparkGeo=new T.ShapeGeometry(starShape(.026,.011,4));
 packStarGeo=new T.ExtrudeGeometry(starShape(.048,.021,5),{depth:.014,bevelEnabled:false});packStarGeo.translate(0,0,-.007);
 // Reflection strength for the shared studio sky in characters.js.
 for(const [m,v] of [[suitMat,.45],[rubberMat,.35],[metalMat,1],[emissiveMat,.5],[glassMat,1.5]])if(m&&m.userData)m.userData.suitEnv=v;
}

function curve(points,r=.005,n=points.length===2?1:Math.min(14,(points.length-1)*4),sides=5){return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,sides,false);}
function mergeGeometry(geos){const p=[],n=[],u=[],ix=[];let offset=0;for(const g of geos){p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);u.push(...g.attributes.uv.array);for(const i of g.index.array)ix.push(i+offset);offset+=g.attributes.position.count;g.dispose();}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g;}
function angles(l1,l2,dy,z,out){const d=clamp(Math.hypot(dy,z),.001,l1+l2-.00005),knee=Math.acos(clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-1,1));out.knee=knee;out.upper=Math.atan2(-z,-dy)-Math.atan2(l2*Math.sin(knee),l1+l2*Math.cos(knee));return out;}
function angleDamp(a,b,k,dt){let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return a+d*(1-Math.exp(-k*dt));}

function patch(parent,text,w,h){
 const c=document.createElement('canvas');c.width=384;c.height=128;const q=c.getContext('2d');
 q.fillStyle='#fff9e8';q.fillRect(0,0,384,128);
 q.strokeStyle='#2b1540';q.lineWidth=14;q.strokeRect(7,7,370,114);
 q.strokeStyle='#20bcc9';q.lineWidth=5;q.strokeRect(16,16,352,96);
 q.fillStyle='#2b1540';q.textAlign='center';q.textBaseline='middle';q.font='900 72px sans-serif';
 q.fillText(text,192,70);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tx,roughness:.65}));
 m.material.userData.noToon=true;m.userData.noOutline=true;
 parent.add(m);return m;
}

M.createFezaAstronaut=function(){
 if(!M.FezaOriginal)throw new Error('Load model-data/feza-original.js before feza-astronaut.js');
 materials();
 const original=M.FezaOriginal.create({articulated:true}),root=original.root,B=original.bones,list=original.boneList,H=M.FezaOriginal.helpers,parts={rubber:[],metal:[],glow:[]};
 root.name='Feza · original identity · astronaut';root.scale.setScalar(1.15);
 // The original pressure-suit body surfaces keep Feza's recognizable child proportions.
 original.meshes.cloth.material=suitMat;original.meshes.pants.material=suitMat;
 if(!pressureGeometry)pressureGeometry=H.concat([original.meshes.cloth.geometry,original.meshes.pants.geometry]);
 const pressureSuit=new T.SkinnedMesh(pressureGeometry,suitMat);pressureSuit.name='Original Feza body · merged pressure suit';pressureSuit.bind(original.skeleton,original.meshes.skin.bindMatrix);pressureSuit.frustumCulled=false;pressureSuit.castShadow=true;root.remove(original.meshes.cloth,original.meshes.pants);root.add(pressureSuit);original.meshes.pressureSuit=pressureSuit;
 original.meshes.skin.material.stencilWrite=false;original.meshes.hair.material.stencilWrite=false;

 // Brighten Feza's adorable original face & rosy cheeks with extra warm sunlit clarity inside her helmet!
 {
  const m=original.meshes.skin.material,base=m.onBeforeCompile;
  m.roughness=.50;m.envMapIntensity=.52;m.userData.noToon=true;
  m.onBeforeCompile=(shader,renderer)=>{
   base(shader,renderer);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    `{
      float fzDiffLum=dot(diffuseColor.rgb,vec3(0.30,0.59,0.11));
      float fzSkinMask=smoothstep(0.03,0.16,fzDiffLum);
      float fzBrightLum=dot(outgoingLight,vec3(0.2126,0.7152,0.0722));
      vec3 fzWarmShadow=diffuseColor.rgb*vec3(0.82,0.66,0.72)+vec3(0.068,0.042,0.054)*fzSkinMask;
      vec3 fzSunlit=outgoingLight*1.15+vec3(0.034,0.025,0.018)*fzSkinMask;
      outgoingLight=mix(fzWarmShadow,fzSunlit,smoothstep(0.05,0.34,fzBrightLum));
      float fzBlush=clamp((diffuseColor.r-diffuseColor.g)*1.75,0.0,1.0)*fzSkinMask;
      outgoingLight+=vec3(0.055,-0.008,0.014)*fzBlush;
      float fzPopRim=pow(1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0),2.4);
      outgoingLight+=vec3(1.0,0.88,0.76)*fzPopRim*0.18*fzSkinMask;
    }
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'actual-feza-space-skin-comic-v2';
  m.needsUpdate=true;
 }

 // Keep original layered hair locks & chestnut palette; add vibrant storybook glossy hair band + warm shadows!
 {
  const m=original.meshes.hair.material,base=m.onBeforeCompile;
  m.roughness=.62;m.normalScale.set(.18,.18);m.envMapIntensity=.42;m.userData.noToon=true;
  m.onBeforeCompile=(shader,renderer)=>{
   base(shader,renderer);
   shader.fragmentShader=shader.fragmentShader
    .replace('pow(fzF, 2.4) * 0.3 + 0.2 * smoothstep','pow(fzF, 2.4) * 0.22 + 0.14 * smoothstep')
    .replace('pow(fzF, 3.0) * 0.12','pow(fzF, 3.0) * 0.13')
    .replace('#include <opaque_fragment>',
     `{
       float hLum=dot(outgoingLight,vec3(0.2126,0.7152,0.0722));
       vec3 hShadow=diffuseColor.rgb*vec3(0.68,0.48,0.66)+vec3(0.04,0.02,0.055);
       outgoingLight=mix(hShadow,outgoingLight*1.16,smoothstep(0.04,0.28,hLum));
       vec3 hN=normalize(normal);
       float hHalo=smoothstep(0.42,0.72,hN.y)*smoothstep(0.18,0.65,abs(hN.z)+0.35);
       outgoingLight+=vec3(0.22,0.14,0.07)*hHalo;
     }
     #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'actual-feza-space-hair-comic-v2';
  m.needsUpdate=true;
 }

 const shoeGeo=original.meshes.shoe.geometry,sp=shoeGeo.attributes.position,sc=shoeGeo.attributes.color,color=new T.Color();
 for(let i=0;i<sp.count;i++){const y=sp.getY(i),z=sp.getZ(i);color.setHex(y<.035?C.dark:y>.15?C.teal:z>.11&&y<.074?C.edge:C.white);sc.setXYZ(i,color.r,color.g,color.b);}sc.needsUpdate=true;
 original.meshes.shoe.material=applyCel(new T.MeshStandardMaterial({vertexColors:true,roughness:.64}),.38);

 function add(group,bone,geo,color,weights){parts[group].push({geo,bone:list.indexOf(B[bone]),color, ...(weights?{w:weights}:{})});}
 function kit(group,bone,fn){add(group,bone,H.kitGeo(fn),0xffffff);}
 function line(group,bone,points,r,col,weights){add(group,bone,curve(points,r),col,weights);}
 const legWeight=s=>(x,y)=>[list.indexOf(B['thigh'+s]),list.indexOf(B['shin'+s]),1-smooth(.21,.28,y)];

 // Flexible waist, continuous side seams, knee pads, wrist locks and articulated pressure gloves.
 kit('rubber','hips',k=>{k.add(H.G.torus(TAU,.07,28),C.dark,[0,.456,0],[PI/2,0,0],[.199,.16,.199]);k.add(H.G.rbox(1),C.orange,[0,.459,.17],0,[.064,.047,.019]);});
 for(const side of SIDES){const s=side==='L'?1:-1,ax=s*.175;
  kit('metal','arm'+side,k=>{k.add(H.G.sphere(14,9),C.teal,[ax,.748,-.005],[0,0,-s*.12],[.075,.058,.078]);k.add(H.G.rbox(1),C.edge,[ax+s*.057,.751,.015],[0,s*PI/2,0],[.075,.045,.012]);});
  for(let j=0;j<3;j++)kit('rubber','fore'+side,k=>k.add(H.G.torus(TAU,.065,16),j===1?C.dark:C.seam,[ax,.609-j*.012,-.005],[PI/2,0,0],[.061,.059,.06]));
  kit('metal','fore'+side,k=>{k.add(H.G.torus(TAU,.13,16),C.teal,[ax,.476,-.005],[PI/2,0,0],[.058,.056,.057]);k.add(H.G.torus(TAU,.06,16),C.orange,[ax,.466,-.005],[PI/2,0,0],[.059,.056,.059]);});
  kit('rubber','hand'+side,k=>{k.add(H.G.sphere(14,9),C.white,[ax,.418,.004],0,[.052,.057,.052]);k.add(H.G.sphere(12,8),C.teal,[ax,.422,.052],0,[.035,.038,.008]);k.add(H.G.sphere(10,7),C.white,[ax-s*.038,.433,.027],[0,0,s*.5],[.022,.03,.023]);for(let j=0;j<4;j++)k.add(H.G.sphere(8,6),C.white,[ax+(j-1.5)*.0165*s*-1+.004*s,.39-((j===1||j===2)?.004:0),.034-Math.abs(j-1.5)*.004],0,[.014,.024,.016]);});
  for(let j=0;j<3;j++)line('rubber','hand'+side,[[ax+(j-1)*.017,.409,.052],[ax+(j-1)*.017,.389,.047]],.0023,C.seam);
  kit('rubber','shin'+side,k=>{k.add(H.G.sphere(14,9),C.teal,[s*.09,.252,.065],0,[.07,.055,.025]);k.add(H.G.rbox(1),C.edge,[s*.09,.255,.091],0,[.07,.046,.012]);});
  for(let j=0;j<2;j++)kit('rubber','shin'+side,k=>k.add(H.G.torus(TAU,.06,16),C.seam,[s*.09,.216-j*.014,0],[PI/2,0,0],[.069,.066,.068]));
  line('rubber','thigh'+side,[[s*.176,.415,.012],[s*.17,.35,.015],[s*.16,.28,.01],[s*.149,.215,.008],[s*.141,.18,.005]],.0038,C.seam,legWeight(side));
  kit('metal','foot'+side,k=>{k.add(H.G.torus(TAU,.08,16),C.teal,[s*.088,.145,.001],[PI/2,0,0],[.059,.057,.058]);k.add(H.G.torus(TAU,.04,16),C.orange,[s*.088,.134,.001],[PI/2,0,0],[.058,.057,.058]);k.add(H.G.rbox(1),C.orange,[s*.088,.055,.125],[-.2,0,0],[.063,.023,.013]);k.add(H.G.rbox(1),C.dark,[s*.088,.021,-.07],0,[.077,.025,.012]);});
  line('rubber','arm'+side,[[ax+s*.061,.726,.012],[ax+s*.062,.679,.017],[ax+s*.057,.636,.016]],.0035,C.seam,(x,y)=>[list.indexOf(B['arm'+side]),list.indexOf(B['fore'+side]),1-smooth(.57,.64,y)]);
 }

 // Compact life support & comic star-jetpack with twin flared thruster bells.
 kit('rubber','chest',k=>{k.add(H.G.rbox(2),C.dark,[0,.637,-.18],0,[.265,.3,.125]);k.add(H.G.rbox(2),C.white,[0,.642,-.25],0,[.219,.243,.048]);k.add(H.G.rbox(1),C.orange,[0,.718,-.279],0,[.105,.037,.012]);for(const s of [-1,1]){k.add(H.G.sphere(12,8),C.teal,[s*.126,.636,-.217],0,[.038,.111,.045]);k.add(H.G.torus(TAU,.12,16),C.orange,[s*.126,.725,-.217],[PI/2,0,0],[.037,.032,.037]);}});
 kit('metal','chest',k=>{for(const s of [-1,1]){k.add(H.G.cyl(.65,1,12),C.dark,[s*.126,.514,-.217],0,[.040,.042,.040]);k.add(H.G.torus(TAU,.14,14),C.orange,[s*.126,.496,-.217],[PI/2,0,0],[.039,.039,.039]);}});
 for(const s of [-1,1])line('rubber','chest',[[s*.11,.74,-.172],[s*.195,.732,-.11],[s*.205,.666,.002],[s*.15,.621,.11]],.011,C.dark);

 // Planet-specific mission tools sewn into the existing suit batches.
 if(M.planet==='mars'){
  kit('rubber','hips',k=>{
   k.add(H.G.rbox(1),0xd17545,[.153,.444,.095],[0,.60,-.09],[.096,.106,.050]);
   k.add(H.G.rbox(1),0xffcf80,[.157,.476,.108],[0,.60,-.09],[.103,.035,.052]);
  });
  kit('metal','hips',k=>k.add(H.G.cyl(1,1,12),0x3ba8ad,[.173,.442,.127],[PI/2,.52,0],[.014,.011,.014]));
 }else if(M.planet==='saturn'){
  for(const side of SIDES){
   const sign=side==='L'?1:-1;
   kit('metal','foot'+side,k=>{
    k.add(H.G.rbox(1),0xe6b662,[sign*.132,.047,.063],[0,0,sign*.055],[.034,.033,.134]);
    for(let j=0;j<2;j++)k.add(H.G.rbox(1),0x7ef2fa,[sign*.149,.048,.018+.084*j],0,[.012,.018,.024]);
   });
  }
 }else if(M.planet==='neptune'){
  for(const sign of [-1,1]){
   line('rubber','chest',[[sign*.158,.752,-.082],[sign*.159,.732,.062],[sign*.139,.654,.129],[sign*.112,.548,.12]],.013,0x35c2cb);
   kit('metal','chest',k=>k.add(H.G.torus(TAU,.19,14),0xffc773,[sign*.147,.687,.116],[-.25,sign*.34,0],[.025,.032,.025]));
  }
 }else if(M.planet==='jupiter'){
  kit('rubber','hips',k=>k.add(H.G.rbox(2),C.white,[.155,.444,.093],[0,.58,-.08],[.103,.122,.060]));
  kit('metal','hips',k=>{
   k.add(H.G.rbox(1),0xf0bc74,[.157,.494,.100],[0,.58,-.08],[.112,.027,.064]);
   k.add(H.G.rbox(1),C.dark,[.173,.450,.124],[0,.58,-.08],[.075,.075,.014]);
   k.add(H.G.sphere(10,7),0xffb26b,[.168,.461,.139],0,[.017,.021,.011]);
   k.add(H.G.sphere(10,7),0xaaf2ff,[.184,.435,.130],0,[.016,.019,.011]);
  });
  line('rubber','hips',[[.109,.478,.106],[.119,.434,.132],[.166,.398,.122]],.004,C.seam);
 }else if(M.planet==='venus'){
  kit('metal','chest',k=>{
   k.add(H.G.rbox(1),0xf5ce84,[0,.638,-.278],0,[.207,.191,.015]);
   for(let j=0;j<6;j++)k.add(H.G.rbox(1),0x5a7091,[0,.574+j*.026,-.290],0,[.169,.010,.008]);
   k.add(H.G.rbox(1),C.white,[.164,.622,.102],[0,.35,-.06],[.065,.093,.036]);
   k.add(H.G.rbox(1),0xffc266,[.172,.642,.124],[0,.35,-.06],[.043,.023,.009]);
   k.add(H.G.rbox(1),C.teal,[.172,.611,.125],[0,.35,-.06],[.039,.012,.009]);
  });
 }

 // Crystal-clear torso-mounted dome helmet (NEVER outlined!) + cute comic specular shine crescent!
 const helmet=new T.Group();helmet.name='Pressure helmet';helmet.position.set(0,.53,-.09);B.chest.add(helmet);
 const rx=.431,ry=.446,rz=.528,cut=Math.acos(-.34/.446),dome=new T.Mesh(new T.SphereGeometry(1,48,28,0,TAU,0,cut),glassMat);dome.scale.set(rx,ry,rz);dome.renderOrder=6;dome.userData.noOutline=true;helmet.add(dome);
 const glints=[];for(const s of [-1,1])for(let n=0;n<2;n++){const p=[];for(let j=0;j<=20;j++){const u=j/20,b=mix(n?.98:.44,n?1.13:.94,u),a=s*((n?.65:.82)-Math.sin(u*PI*.55)*(n?.08:.2));p.push([Math.sin(a)*Math.cos(b)*rx*1.008,Math.sin(b)*ry*1.008,Math.cos(a)*Math.cos(b)*rz*1.008]);}glints.push(curve(p,n?.0048:.0115,14));}
 const glare=new T.Mesh(mergeGeometry(glints),glintMat);glare.renderOrder=7;glare.userData.noOutline=true;helmet.add(glare);
 // Crisp comic specular crescent & sparkle dot high on the dome brow (above hair, never near eyes!).
 {
  const cPts=[];
  for(let j=0;j<=14;j++){
   const u=j/14,b=mix(.74,1.09,u),a=-mix(.52,.14,u);
   cPts.push([Math.sin(a)*Math.cos(b)*rx*1.012,Math.sin(b)*ry*1.012,Math.cos(a)*Math.cos(b)*rz*1.012]);
  }
  const cTube=curve(cPts,.016,14,6);
  const dotGeo=new T.SphereGeometry(.019,8,6);
  const da=-.64,db=.63;
  dotGeo.translate(Math.sin(da)*Math.cos(db)*rx*1.012,Math.sin(db)*ry*1.012,Math.cos(da)*Math.cos(db)*rz*1.012);
  const comicShine=new T.Mesh(mergeGeometry([cTube,dotGeo]),crescentMat);
  comicShine.name='Feza helmet comic shine';comicShine.renderOrder=7;comicShine.userData.noOutline=true;helmet.add(comicShine);
 }

 // Soft padded yoke + collar rings.
 kit('rubber','chest',k=>{k.add(H.G.sphere(28,14),C.white,[0,.756,-.088],0,[.288,.084,.336]);k.add(H.G.torus(TAU,.42,20),C.white,[0,.836,0],[PI/2,0,0],[.074,.07,.07]);});
 kit('metal','chest',k=>{k.add(H.G.torus(TAU,.085,36),C.white,[0,.792,-.09],[PI/2,0,0],[.279,.342,.279]);k.add(H.G.torus(TAU,.04,36),C.teal,[0,.752,-.088],[PI/2,0,0],[.29,.338,.29]);k.add(H.G.torus(TAU,.025,36),C.orange,[0,.804,-.09],[PI/2,0,0],[.273,.334,.273]);for(const s of [-1,1]){k.add(H.G.rbox(1),C.edge,[s*.279,.786,-.09],0,[.027,.038,.055]);k.add(H.G.rbox(1),C.white,[s*.215,.768,-.065],[0,0,s*.1],[.145,.051,.13]);}});

 // Chest panel, embroidered mission medallion & sewn five-point mission star.
 kit('metal','chest',k=>{k.add(H.G.rbox(1),C.teal,[.064,.666,.143],[-.06,0,0],[.105,.092,.019]);k.add(H.G.cyl(1,1,16),C.orange,[-.067,.71,.129],[PI/2,0,0],[.042,.009,.042]);k.add(H.G.cyl(1,1,16),C.dark,[-.067,.71,.136],[PI/2,0,0],[.031,.009,.031]);});
 kit('glow','chest',k=>{k.add(H.G.rbox(1),C.light,[.064,.686,.156],0,[.072,.024,.006]);for(let j=0;j<3;j++)k.add(H.G.sphere(8,6),j===0?C.orange:C.light,[.037+j*.027,.649,.156],0,[.007,.007,.004]);});
 const badgeGeo=new T.ShapeGeometry(starShape(.022,.0098,5));badgeGeo.translate(-.067,.712,.148);add('glow','chest',badgeGeo,0xfff0a6);
 const label=patch(B.chest,'FEZA',.121,.035);label.position.set(-.015,.003,.15);

 for(const side of SIDES){const s=side==='L'?1:-1,g=new T.CapsuleGeometry(.012,.066,4,10);g.translate(s*.175-s*.0207,.369,.029);add('rubber','index'+side,g,C.white);}
 const suitPartMeshes={};
 for(const [name,mat]of [['rubber',rubberMat],['metal',metalMat],['glow',emissiveMat]]){
  const g=H.mergeSkinned(parts[name]),mesh=new T.SkinnedMesh(g,mat);
  mesh.name='Feza astronaut '+name;root.add(mesh);
  mesh.bind(original.skeleton,original.meshes.skin.bindMatrix);
  mesh.castShadow=name!=='glow';mesh.frustumCulled=false;
  suitPartMeshes[name]=mesh;
 }

 // Crisp #2b1540 comic ink outlines on all opaque Feza meshes (NEVER on the transparent helmet dome!).
 suitPartMeshes.glow.userData.noOutline=true;
 addOutline(pressureSuit,.022,{localThickness:.0105});
 addOutline(suitPartMeshes.rubber,.020,{localThickness:.0095});
 addOutline(suitPartMeshes.metal,.019,{localThickness:.0085});
 addOutline(original.meshes.shoe,.021,{localThickness:.0095});
 addOutline(original.meshes.skin,.015,{localThickness:.0062});
 addOutline(original.meshes.hair,.020,{localThickness:.0095,hairUniforms:original.hairUniforms});

 // Glowing Comic Star Thruster Emblem + Twin Jetpack Flames on B.chest (zero per-frame allocations!).
 const packStarMat=new T.MeshBasicMaterial({color:0xffe66d,toneMapped:false});packStarMat.userData.noToon=true;
 const packStar=new T.Mesh(packStarGeo,packStarMat);
 packStar.name='Feza backpack star thruster';
 packStar.position.set(0,.038,-.282);
 packStar.rotation.y=PI;
 packStar.userData.noOutline=true;
 B.chest.add(packStar);

 const jetGroup=new T.Group();jetGroup.name='Feza comic jetpack flames';jetGroup.visible=false;B.chest.add(jetGroup);
 const jetNozzles=[],jetSparks=[];
 for(const s of [-1,1]){
  const noz=new T.Group();noz.position.set(s*.126,-.105,-.217);jetGroup.add(noz);
  const fOut=new T.Mesh(flameOuterGeo,flameOutMat),fMid=new T.Mesh(flameMidGeo,flameMidMat),fCore=new T.Mesh(flameCoreGeo,flameCoreMat);
  fOut.userData.noOutline=fMid.userData.noOutline=fCore.userData.noOutline=true;
  noz.add(fOut,fMid,fCore);
  jetNozzles.push({group:noz,out:fOut,mid:fMid,core:fCore,side:s});
 }
 for(let i=0;i<4;i++){
  const spMesh=new T.Mesh(starSparkGeo,starSparkMat);
  spMesh.userData.noOutline=true;
  jetGroup.add(spMesh);
  jetSparks.push(spMesh);
 }

 const fingers={};for(const side of SIDES){fingers[side]=B['index'+side];fingers[side].scale.y=.001;}
 const gaze=V(),targetEye=V(),targetMouth=new T.Vector4(),targetBrow=V(),starColorA=new T.Color(0xffe66d),starColorB=new T.Color(0x88faff);
 const a={
  phase:0,time:0,move:0,air:0,land:0,yaw:0,lookX:0,lookY:0,gestureY:.1,
  curious:0,happy:0,point:0,pointL:0,pointR:0,curiousL:0,curiousR:0,
  wind:0,sailing:0,sailTug:0,deck:0,deckLean:0,celebrateInput:0,celebratePose:0,
  wasGrounded:true,weights:{wave:0,dig:0,slide:0,ride:0},ik:{upper:0,knee:0},
  cyc:0,prevCyc:0,stepW:0,runK:0,gait:{s:.55,A:0,H:.05,bob:0},
  blinkAt:1.8,blinkT:-1,glanceAt:3.0,glance:0,glanceV:0,glanceDog:0,
  idleAct:0,idleActT:0,idleActDur:1.2,idleActAt:5.2,
  sqY:1,sqV:0,jet:0,puffCd:0,lastVy:0
 };

 function update(dt,t,p=EMPTY_POSE,celebrate=0,buddy=null){
  dt=clamp(dt||0,0,.06);if(dt<=0)return;a.time+=dt;t=a.time;
  const speed=Math.abs(p.vx||0),vy=p.vy||0,grounded=p.grounded!==false,mode=p.mode||(!grounded?'jump':speed>.1?'walk':'idle');
  const facing=p.facing<0?-1:1;
  a.puffCd=Math.max(0,a.puffCd-dt);

  // Smooth two-stage celebrate envelope.
  const cheerTarget=grounded&&(mode==='idle'||mode==='look')&&!p.locked&&!p.sailing&&!Number.isFinite(p.skating)?clamp(celebrate||0,0,1):0,cheerDecay=Math.exp(-22*dt);
  a.celebratePose=cheerTarget+(a.celebratePose-cheerTarget+22*dt*(a.celebrateInput-cheerTarget))*cheerDecay;
  a.celebrateInput=cheerTarget+(a.celebrateInput-cheerTarget)*cheerDecay;

  // Takeoff & landing impulses for juicy cartoon squash-and-stretch + soft puffs!
  const freePhys=mode!=='ride'&&mode!=='slide'&&!p.sailing&&!Number.isFinite(p.skating);
  if(grounded&&!a.wasGrounded&&freePhys){
   a.land=1;
   const impactK=clamp(Math.abs(a.lastVy)/6.2,.55,1);
   a.sqY=Math.min(a.sqY,1-.20*impactK);
   a.sqV=-1.75*impactK;
   if(typeof M.puff==='function'&&Number.isFinite(p.x)&&Number.isFinite(p.y)){
    M.puff(p.x,p.y,0);
   }
  }else if(!grounded&&a.wasGrounded&&vy>1.4&&freePhys){
   a.sqY=Math.max(a.sqY,1.18);
   a.sqV=2.3;
   if(typeof M.puff==='function'&&Number.isFinite(p.x)&&Number.isFinite(p.y)){
    M.puff(p.x,p.y,0);
   }
  }
  a.wasGrounded=grounded;a.lastVy=vy;
  a.land=damp(a.land,0,11,dt);
  a.air=damp(a.air,grounded||mode==='ride'||mode==='slide'?0:1,grounded?22:10,dt);
  a.move=damp(a.move,grounded&&mode==='walk'?clamp(speed/3.5,0,1):0,10,dt);

  // Distance-driven stride: planted soles never skate; brisk footsteps kick up playful puffs!
  const stepV=grounded&&mode==='walk'&&!p.sailing&&!Number.isFinite(p.skating)?speed:0,G=a.gait;
  a.stepW=damp(a.stepW,stepV>.18?1:0,12,dt);
  a.runK=damp(a.runK,smooth(.8,2.6,stepV),8,dt);
  G.s=mix(.55,.25,a.runK);G.A=mix(.14,.165,a.runK)*smooth(.1,.9,stepV);G.H=mix(.05,.085,a.runK);G.bob=mix(.012,-.006,a.runK);
  a.prevCyc=a.cyc;
  if(stepV>0){
   a.cyc=(a.cyc+stepV*dt*G.s/(2*Math.max(.03,G.A)*1.15*Math.max(.6,Math.abs(Math.sin(a.yaw)))))%1;
   if(stepV>1.45&&a.puffCd<=0&&typeof M.puff==='function'&&Number.isFinite(p.x)&&Number.isFinite(p.y)){
    const crossedA=a.cyc<a.prevCyc,crossedB=a.prevCyc<.5&&a.cyc>=.5;
    if(crossedA||crossedB){
     M.puff(p.x-facing*.16,p.y,-facing);
     a.puffCd=.22;
    }
   }
  }

  a.curious=damp(a.curious,p.emote==='curious'?1:0,9,dt);
  a.happy=damp(a.happy,p.emote==='happy'?1:0,9,dt);
  a.point=damp(a.point,p.emote==='point'?1:0,9,dt);
  a.wind=damp(a.wind,clamp(p.wind||0,0,1),3.5,dt);
  for(const key of WEIGHTS)a.weights[key]=damp(a.weights[key],mode===key?1:0,10,dt);
  a.sailing=damp(a.sailing,p.sailing?1:0,10,dt);
  a.sailTug=damp(a.sailTug,p.sailing?clamp(p.sailTug||0,0,1):0,11,dt);
  a.deck=damp(a.deck,Number.isFinite(p.skating)?1:0,10,dt);
  a.deckLean=damp(a.deckLean,clamp(p.skating||0,-1,1),5.4,dt);

  const uL=a.cyc,ph=(uL<G.s?PI*uL/G.s:PI+PI*(uL-G.s)/(1-G.s))-PI/2,run=a.runK*a.stepW;
  const w=a.weights,wind=a.wind,walk=a.move,jump=a.air,land=a.land,sn=Math.sin(ph),cs=Math.cos(ph);
  const tuck=smooth(-3.2,.4,vy)*(1-.7*smooth(4,5.8,vy)),stretch=smooth(4.2,5.9,vy);
  const wave=buddy?.wave||0,success=buddy?.success||0,successPhase=buddy?.successPhase||0,toward=buddy?.toDog||facing;
  const fezaTap=buddy?.fezaTap||0,fezaTapPhase=buddy?.fezaTapPhase||0;

  const freeBase=(1-walk)*(1-jump)*(1-w.ride)*(1-w.slide)*(1-w.dig)*(1-w.wave)*(1-a.sailing)*(1-a.deck);
  celebrate=a.celebratePose*freeBase;
  const tapJoy=fezaTap*freeBase*(1-wave);
  const turn=Math.max(wave,tapJoy*.35)*(1-walk);

  // Joyful victory hops (celebrate / success completion) & playful tap giggle-hop!
  const victoryHopWeight=clamp(Math.max(celebrate,success*(buddy?.successComplete?.92:.38)*freeBase*(1-wave)),0,1);
  const victoryWave=Math.abs(Math.sin(t*7.2));
  const victoryHopY=victoryHopWeight*victoryWave*.115;
  const tapHopArc=tapJoy>0?Math.sin(PI*clamp(fezaTapPhase,0,1)):0;
  const tapHopY=tapJoy*tapHopArc*.19;
  const totalJoyHopY=Math.max(victoryHopY,tapHopY);

  // Living Idle micro-behaviors: curious glance around OR affectionate glance down at Bilbo + occasional cute helmet-nod / mini-wave!
  const idle=freeBase*(1-wave)*(1-a.point)*(1-a.curious)*(1-tapJoy)*(1-celebrate)*(1-success*.8);
  a.glanceAt-=dt;
  if(a.glanceAt<=0){
   if(a.glance||a.glanceDog){a.glance=0;a.glanceDog=0;a.glanceAt=2.8+Math.random()*2.8;}
   else if(buddy&&Math.random()<.42){a.glanceDog=1;a.glance=toward*.22;a.glanceAt=1.5+Math.random()*1.0;}
   else{a.glanceDog=0;a.glance=(Math.random()<.5?-1:1)*(.16+Math.random()*.15);a.glanceAt=1.3+Math.random()*1.0;}
  }
  a.glanceV=damp(a.glanceV,a.glance*idle,4.2,dt);
  const dogGlance=a.glanceDog*idle;

  // Occasional spontaneous friendly helmet-nod (1) or cute little wave (2) during calm idle.
  let idleNod=0,idleMiniWave=0;
  if(idle>.75){
   if(a.idleAct>0){
    a.idleActT+=dt;
    const u=a.idleActT/a.idleActDur;
    if(u>=1){a.idleAct=0;a.idleActAt=5.8+Math.random()*4.2;}
    else if(a.idleAct===1){idleNod=Math.sin(u*PI*2)*Math.sin(u*PI);}
    else{idleMiniWave=Math.sin(u*PI)*.55;}
   }else{
    a.idleActAt-=dt;
    if(a.idleActAt<=0){a.idleAct=Math.random()<.55?1:2;a.idleActT=0;a.idleActDur=a.idleAct===1?1.05:1.45;}
   }
  }else{
   a.idleAct=0;a.idleActAt=Math.max(a.idleActAt,2.8);
  }

  // Volume-preserving comic Squash & Stretch spring (applied to B.root.scale so feet stay grounded!).
  const breathSq=idle*.014*Math.sin(t*2.4);
  const runBounceSq=run*.044*Math.cos(uL*TAU*2);
  const airSq=jump*clamp(vy*.022,-.06,.13);
  const joySq=victoryHopWeight*(victoryWave>.35?.08:-.08)+tapJoy*(tapHopArc>.25?.11:-.09);
  const sqTarget=clamp(1+breathSq+runBounceSq+airSq+joySq,.82,1.20);
  const springK=115,springD=13.5;
  a.sqV+=((sqTarget-a.sqY)*springK-a.sqV*springD)*dt;
  a.sqY=clamp(a.sqY+a.sqV*dt,.76,1.24);
  const sqXZ=1/Math.sqrt(Math.max(.55,a.sqY));
  B.root.scale.set(sqXZ,a.sqY,sqXZ);

  // Root orientation & energetic running bounce + playful lean into movement!
  const targetYaw=mix(facing*.99,toward*.81,turn);
  a.yaw=angleDamp(a.yaw,targetYaw,9,dt);
  const runLeanFwd=walk*(.085+run*.065);
  const runSwayZ=-sn*(.030+.022*run)*walk;
  B.root.rotation.set(runLeanFwd-jump*.10+w.slide*-.17+tapJoy*-.06,a.yaw+tapJoy*Math.sin(fezaTapPhase*TAU)*.22,runSwayZ);
  const reach=(.39-Math.sqrt(.1521-G.A*G.A))+Math.max(0,G.bob*Math.cos(TAU*G.s))+.006;
  const bob=G.bob*Math.cos(2*TAU*(uL-G.s/2))+run*.016*Math.abs(Math.sin(uL*TAU));
  B.root.position.set(0,a.stepW*(bob-reach)+Math.sin(t*2.4)*.004*(1-a.stepW)-land*.06-w.ride*.11-w.slide*.17+totalJoyHopY,0);

  // Expressive hips, chest & head breathing, weight-shift, curious look and cheerful helmet-nod!
  const weightShift=idle*Math.sin(t*.92);
  B.hips.rotation.set(0,walk*.14*sn+weightShift*.04,walk*.028*cs+weightShift*.028);
  B.chest.rotation.set(
   .02+Math.sin(t*2.4)*.022-land*-.11+w.dig*.2+wind*.035+run*walk*.10-tapJoy*.06-victoryHopWeight*.04,
   -walk*.18*sn+weightShift*.03,
   -walk*.022*cs+wind*.01*Math.sin(t*.7)+weightShift*.032+tapJoy*.07*Math.sin(t*11)
  );
  B.head.rotation.set(
   -.22+Math.sin(t*2.4-.4)*.022+w.dig*.17-jump*tuck*.06-wind*.008-run*walk*.065+dogGlance*.11+idleNod*.13-tapJoy*.06,
   -a.yaw*.18+Math.sin(t*.68)*.04+wind*.012*Math.sin(t*.45)+a.glanceV,
   .045+Math.sin(t*1.15)*.024+a.curious*.045+wind*.008-weightShift*.022+tapJoy*.12*Math.sin(t*10)+victoryHopWeight*.07*Math.sin(t*7.2)
  );

  // Articulated legs (staying planted during walk/idle, curling cheerfully during hops!).
  const joyAirK=clamp(totalJoyHopY*6.5,0,1);
  for(const side of SIDES){
   const s=side==='L'?1:-1,u=s>0?uL:(uL+.5)%1;
   let stepZ,lift;
   if(u<G.s){stepZ=G.A*(1-2*u/G.s);lift=0;}
   else{const v=(u-G.s)/(1-G.s),e=v*v*(3-2*v);stepZ=G.A*(2*e-1);lift=G.H*Math.pow(Math.sin(PI*v),.9);}
   const ik=angles(.195,.195,.05-(.44+B.root.position.y-totalJoyHopY)+(lift+stepZ*Math.cos(a.yaw)*Math.sin(B.root.rotation.x))*a.stepW,stepZ*a.stepW,a.ik);
   let up=mix(ik.upper,-mix(.17,.88,tuck)+s*.16*tuck,jump),knee=mix(ik.knee,mix(.28,1.48,tuck),jump),foot=mix(-(ik.upper+ik.knee),-.20*tuck,jump);
   if(joyAirK>.01){up=mix(up,-.28+s*.08,joyAirK*.65);knee=mix(knee,.58,joyAirK*.65);foot=mix(foot,-.15,joyAirK*.65);}
   up=mix(up,-1.15,w.ride);knee=mix(knee,1.3,w.ride);foot=mix(foot,-.1,w.ride);
   up=mix(up,-1.62,w.slide);knee=mix(knee,.08,w.slide);foot=mix(foot,.08,w.slide);
   B['thigh'+side].rotation.set(up,0,s*(.035+jump*.04+joyAirK*.04));
   B['shin'+side].rotation.set(knee,0,0);
   B['foot'+side].rotation.set(foot,0,s*.008);

   // Enthusiastic bouncy arms: double-arm wave on tap or celebrate, cute spontaneous mini-wave in idle!
   const helloWave=(s===-toward?.96:.09)*wave;
   const armWave=clamp((s>0?w.wave:.18*w.wave)+celebrate*.92+a.happy*.36+helloWave+tapJoy*.98+(s>0?idleMiniWave:0),0,1.15);
   const as=Math.sin(ph+(s>0?PI:0));
   B['arm'+side].rotation.set(
    .04+as*(.48+.20*run)*walk-jump*(.26+.28*tuck+1.08*stretch)-w.ride*.67-w.dig*.65+idle*.03*Math.sin(t*2.4+s),
    0,
    s*(.13+jump*.50+armWave*.32+w.slide*.45+idle*.025*Math.sin(t*1.2))
   );
   B['fore'+side].rotation.set(-.22-run*walk*.46-Math.max(0,-as)*.32*walk-jump*.24-w.ride*.55-w.dig*(.65+.18*Math.sin(t*7)),0,0);
   if(armWave>.01){
    const wFreq=tapJoy>.1?12.5:8.5;
    B['arm'+side].rotation.x-=armWave*2.48;
    B['arm'+side].rotation.z+=s*armWave*(.36+.14*Math.sin(t*wFreq+s));
    B['fore'+side].rotation.x-=armWave*(.25+.34*Math.sin(t*wFreq));
   }
   B['hand'+side].rotation.set(armWave*.15*Math.sin(t*9),armWave*.20*Math.sin(t*8),s*armWave*.14);
   const arm=B['arm'+side],fore=B['fore'+side],hand=B['hand'+side];
   arm.rotation.x=mix(arm.rotation.x,s>0?-.70:-.55,w.ride);arm.rotation.z=mix(arm.rotation.z,s*.12,w.ride);fore.rotation.x=mix(fore.rotation.x,(s>0?-.72:-.92)+Math.sin(t*2.6+s)*.025,w.ride);hand.rotation.x=mix(hand.rotation.x,-.16+Math.sin(t*2.6)*.018,w.ride);hand.rotation.y=mix(hand.rotation.y,s*.12,w.ride);hand.rotation.z=mix(hand.rotation.z,s*.08,w.ride);
   arm.rotation.x=mix(arm.rotation.x,s>0?-.40:-.28,w.slide);arm.rotation.z=mix(arm.rotation.z,s*.25,w.slide);fore.rotation.x=mix(fore.rotation.x,(s>0?-.45:-.65)+Math.sin(t*3+s)*.025,w.slide);hand.rotation.x=mix(hand.rotation.x,-.15,w.slide);hand.rotation.y=mix(hand.rotation.y,s*.12,w.slide);hand.rotation.z=mix(hand.rotation.z,s*.08,w.slide);
   arm.rotation.x-=wind*.025;arm.rotation.z+=s*wind*.012;fore.rotation.x-=wind*.015;hand.rotation.x-=wind*.012;
  }

  if(wave>0){
   const waveSide=toward<0?'L':'R';
   B['arm'+waveSide].rotation.z-=toward*.40*wave;
   B['hand'+waveSide].rotation.z-=toward*.32*Math.sin(t*11)*wave;
   B.chest.rotation.y+=toward*.10*wave;B.head.rotation.y+=toward*.19*wave;
   B.head.rotation.x+=.13*wave;B.head.rotation.z-=toward*.08*wave;
  }

  // Expressive face channels: gaze, curved brows, happy crinkled eyes, big joyful grin!
  let lx=-a.yaw*.7,ly=.1;
  if(M.camera){
   gaze.copy(M.camera.position);B.head.worldToLocal(gaze);
   if(gaze.z>.05){lx=clamp(Math.atan2(gaze.x,gaze.z)/.55,-1,1)*.85;ly=Math.min(.12,clamp(Math.atan2(gaze.y,Math.hypot(gaze.x,gaze.z))/.7,-1,1)*.85);}
  }
  lx=mix(lx,0,walk);ly=mix(ly,.1,walk);
  if(dogGlance>.01){lx=mix(lx,toward*.48,dogGlance);ly=mix(ly,-.40,dogGlance);}
  if(wave>0){lx=mix(lx,toward*.45,wave);ly=mix(ly,-.46,wave);}
  if(Number.isFinite(p.lookX))lx=clamp(p.lookX,-1,1);
  if(Number.isFinite(p.lookY))ly=clamp(p.lookY,-1,1);
  a.gestureY=damp(a.gestureY,ly,12,dt);const gestureY=a.gestureY;ly=Math.min(.12,ly);
  a.lookX=damp(a.lookX,lx,18,dt);a.lookY=damp(a.lookY,ly,18,dt);

  const pointingSide=a.yaw>=0?'R':'L';
  a.pointL=damp(a.pointL,pointingSide==='L'?a.point:0,8,dt);a.pointR=damp(a.pointR,pointingSide==='R'?a.point:0,8,dt);
  a.curiousL=damp(a.curiousL,pointingSide==='L'?a.curious:0,8,dt);a.curiousR=damp(a.curiousR,pointingSide==='R'?a.curious:0,8,dt);
  for(const side of SIDES){
   const weight=side==='L'?a.curiousL:a.curiousR;
   if(weight>.001){const arm=B['arm'+side],fore=B['fore'+side],k=weight*(1-walk)*.85;arm.rotation.x=mix(arm.rotation.x,-1.1,k);fore.rotation.x=mix(fore.rotation.x,-.95,k);arm.rotation.y=mix(arm.rotation.y,side==='R'?.28:-.28,k);}
  }
  for(const side of SIDES){
   const s=side==='L'?1:-1,point=side==='L'?a.pointL:a.pointR;
   fingers[side].scale.y=Math.max(.001,point);
   if(point>.001){const arm=B['arm'+side],fore=B['fore'+side];arm.rotation.x=mix(arm.rotation.x,-1.22-clamp(gestureY,-1,1)*.42,point);arm.rotation.y=mix(arm.rotation.y,-s*.06,point);arm.rotation.z=mix(arm.rotation.z,s*.25,point);fore.rotation.x=mix(fore.rotation.x,-.22,point);B['hand'+side].rotation.x=mix(B['hand'+side].rotation.x,.1,point);}
  }

  // Proud discovery flourish!
  const joyFree=freeBase*(1-wave),cheer=success*(buddy?.successComplete?1:0)*joyFree;
  B.head.rotation.x+=success*.075*Math.sin(TAU*successPhase)*joyFree;
  if(cheer>.001){
   const pump=Math.sin(PI*smooth(.03,.82,successPhase)),lead=a.yaw>=0?'R':'L';
   B.chest.rotation.x-=cheer*.05;B.head.rotation.z-=cheer*.04;
   for(const side of SIDES){const s=side==='L'?1:-1,front=side===lead?1:.62,arm=B['arm'+side],fore=B['fore'+side],hand=B['hand'+side],k=cheer*front;
    fingers[side].scale.y*=1-cheer;
    arm.rotation.x=mix(arm.rotation.x,-.90-.28*pump,k);arm.rotation.z=mix(arm.rotation.z,s*(.34+.08*pump),k);
    fore.rotation.x=mix(fore.rotation.x,-.86-.24*pump,k);hand.rotation.x=mix(hand.rotation.x,-.12,k);hand.rotation.z=mix(hand.rotation.z,s*.18,k);
   }
  }

  // Sailing & skating poses preserved 100%.
  const sail=a.sailing,tug=a.sailTug,deck=a.deck,lean=a.deckLean;
  if(sail>.002||deck>.002){
   B.chest.rotation.x+=sail*(-.07+.13*tug)+deck*.08;
   B.head.rotation.x-=sail*(.055+.05*tug);
   B.hips.rotation.z+=deck*(.025*Math.sin(t*2)-.06*lean);
   B.chest.rotation.z+=deck*.095*lean;
   B.root.position.y-=deck*(.032+.018*Math.abs(lean));
   for(const side of SIDES){
    const sign=side==='L'?1:-1,arm=B['arm'+side],fore=B['fore'+side],hand=B['hand'+side];
    const thigh=B['thigh'+side],shin=B['shin'+side],foot=B['foot'+side];
    arm.rotation.x=mix(arm.rotation.x,-2.22+.65*tug+.035*Math.sin(t*2.8+sign),sail);
    arm.rotation.z=mix(arm.rotation.z,sign*(.42+.11*tug),sail);
    fore.rotation.x=mix(fore.rotation.x,-.65-.56*tug,sail);hand.rotation.z+=sail*sign*.13;
    thigh.rotation.x=mix(thigh.rotation.x,-.21-.13*(sign>0?1:0)-.14*tug,sail);
    shin.rotation.x=mix(shin.rotation.x,.53+.19*sign+.16*tug,sail);
    foot.rotation.x=mix(foot.rotation.x,.10,sail);
    arm.rotation.z=mix(arm.rotation.z,sign*(.66+.21*Math.abs(lean))+.13*lean,deck);
    arm.rotation.x=mix(arm.rotation.x,-.29+.055*Math.sin(t*1.75+sign),deck);
    fore.rotation.x=mix(fore.rotation.x,-.50+.07*lean*sign,deck);
    thigh.rotation.x-=deck*.17;shin.rotation.x+=deck*.36;foot.rotation.x-=deck*.19;
   }
  }

  // Cute glowing Comic Jetpack Flames + Star Thruster animation (zero allocations!).
  const jetTarget=clamp(
   jump*(vy>0?1.15:.55)+sail*.75+celebrate*.65+tapJoy*.78+cheer*.55,
   0,1.2
  );
  a.jet=damp(a.jet,jetTarget,jetTarget>a.jet?22:11,dt);
  const starPulse=1+.12*Math.sin(t*(a.jet>.1?18:3.4))+a.jet*.22;
  packStar.scale.setScalar(starPulse);
  packStar.rotation.z=a.jet>.08?Math.sin(t*12)*.22:Math.sin(t*1.6)*.05;
  packStarMat.color.copy(starColorA).lerp(starColorB,clamp(a.jet*.75,0,1));
  if(a.jet>.04){
   jetGroup.visible=true;
   const flick=1+.22*Math.sin(t*42)+.12*Math.cos(t*61);
   const lenK=a.jet*flick;
   for(let i=0;i<jetNozzles.length;i++){
    const n=jetNozzles[i],alt=1+.16*Math.sin(t*48+n.side*2.1);
    n.out.scale.set(a.jet*.95,lenK*alt,a.jet*.95);
    n.mid.scale.set(a.jet*.92,lenK*(.95+.18*Math.cos(t*53+n.side)),a.jet*.92);
    n.core.scale.set(a.jet*.9,lenK*(.85+.20*Math.sin(t*64)),a.jet*.9);
   }
   for(let i=0;i<jetSparks.length;i++){
    const spMesh=jetSparks[i],phaseSp=(t*4.5+i*.25)%1;
    const sgn=i%2?1:-1,ang=t*9+i*1.7;
    spMesh.position.set(sgn*.126+Math.cos(ang)*.045*phaseSp,-.14-phaseSp*.24*a.jet,-.217+Math.sin(ang)*.045*phaseSp);
    const scSp=(1-phaseSp)*a.jet*1.25;
    spMesh.scale.setScalar(Math.max(.001,scSp));
    spMesh.rotation.z=t*11+i;
   }
  }else if(jetGroup.visible){
   jetGroup.visible=false;
   for(let i=0;i<jetNozzles.length;i++){jetNozzles[i].out.scale.setScalar(.001);jetNozzles[i].mid.scale.setScalar(.001);jetNozzles[i].core.scale.setScalar(.001);}
  }

  // Quick, natural blinks + joyful comic face expressions!
  a.blinkAt-=dt;if(a.blinkAt<=0){a.blinkT=0;a.blinkAt=Math.random()<.22?.32:2.4+Math.random()*2.5;}
  if(a.blinkT>=0&&(a.blinkT+=dt)>.145)a.blinkT=-1;
  const U=original.face,blink=a.blinkT>=0?Math.sin(PI*Math.min(1,a.blinkT/.145)):0;
  const joy=clamp(Math.max(a.happy*.88,celebrate+w.wave*.38+w.slide*.24,wave*.78,success*.95,tapJoy,dogGlance*.35,idleMiniWave*.45)+a.point*.12,0,1);
  const eyeHappy=Math.max(joy*.12,a.happy,smooth(.38,.68,celebrate),success*.42,tapJoy*.85);
  const grin=clamp(.18+joy*.72+jump*.14+wind*.06,0,1);
  const o=clamp((a.curious*.32+jump*tuck*.10)*(1-grin),0,1),blend=1-Math.exp(-22*dt);
  U.fzEye.value.set(blink*(1-eyeHappy),a.lookX,a.lookY,w.dig*.13);
  U.fzEyeW.value.lerp(targetEye.set(1-eyeHappy,eyeHappy,0),blend);
  U.fzMouth.value.lerp(targetMouth.set(1-grin-o,grin,o,0),blend);
  U.fzBrow.value.lerp(targetBrow.set(.42+jump*tuck*.35+joy*.22+a.curious*.3+wind*.13,w.dig*.2,.42+joy*.40),blend);
  original.hairUniforms.fzHOff.value.set(-sn*.004*walk,Math.sin(t*3.2)*.002+jump*.004+totalJoyHopY*.018,0);
  original.hairUniforms.fzHExp.value=joy*.0028+tapJoy*.002;
 }

 return{root,update,source:original,rig:B,helmet,visor:dome,height:1.813,anchors:{rideHip:.3795,slideHip:.3105},rideSeatHeight:.3795,slideSeatHeight:.3105,modelIdentity:'actual feza-piril-3d-arpg Feza'};
};
})(window.MARS);
