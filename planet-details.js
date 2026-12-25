/* Storybook expedition landmarks, animated comic crystals, smiling planetary buddies,
 * waving star flags, and floating stardust fireflies. Zero input/collision changes,
 * zero per-frame allocations, and crisp cel-shading + #2b1540 ink outlines via M.toon. */
(function(M){
 'use strict';
 M.createPlanetDetails=function({scene,world,player}){
  const T=THREE,planet=M.planet||'mars',root=new T.Group();
  root.name='Distant expedition landmarks';scene.add(root);
  const owned=[],meshes=[],moving=[],buddies=[],flags=[],crystals=[];
  const TAU=Math.PI*2,INK_HEX='#2b1540';
  let disposed=false;

  const ink=new T.Color(),v=new T.Vector3(),n=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(0,1,0),normal=new T.Matrix3(),pose=new T.Object3D();
  const shape={
   box:new T.BoxGeometry(),
   sphere:new T.SphereGeometry(1,16,10),
   cylinder:new T.CylinderGeometry(1,1,1,12),
   rod:new T.CylinderGeometry(1,1,1,6),
   disc:new T.CircleGeometry(1,24),
   ring:new T.TorusGeometry(1,.075,6,32)
  };
  const ground=x=>{const h=world.ground(x);return Number.isFinite(h)?h:0;};
  const routeLen=Math.max(120,world.length||480);

  // Vibrant storybook comic atlas: bright enamel panels, turquoise solar cells,
  // colorful geological strata, candy-striped airship cloth & golden paw badge.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const c=canvas.getContext('2d');
  for(let tile=0;tile<8;tile++){
   const ox=tile%4*128,oy=Math.floor(tile/4)*128;c.save();c.translate(ox,oy);
   const g=c.createLinearGradient(0,0,128,128);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#f5f0ff');g.addColorStop(.75,'#fffdf5');g.addColorStop(1,'#e8e0f5');c.fillStyle=g;c.fillRect(0,0,128,128);
   if(tile===0){
    c.strokeStyle='rgba(43,21,64,.24)';c.lineWidth=2;c.strokeRect(7.5,7.5,113,113);
    c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.5;c.strokeRect(10,10,108,108);
    for(const x of [15,113])for(const y of [15,113]){c.fillStyle='#d8cef0';c.beginPath();c.arc(x,y,2.8,0,TAU);c.fill();c.fillStyle='#ffffff';c.fillRect(x-.8,y-1.2,1.6,1.6);}
   }else if(tile===1){
    c.fillStyle='#5eb8e8';c.fillRect(0,0,128,128);
    for(let y=6;y<128;y+=20)for(let x=5;x<128;x+=30){
     const gg=c.createLinearGradient(x,y,x+24,y+16);gg.addColorStop(0,'#c4fbff');gg.addColorStop(.45,'#64c8f2');gg.addColorStop(1,'#3b84d4');
     c.fillStyle=gg;c.fillRect(x,y,25,16);c.strokeStyle='rgba(43,21,64,.28)';c.lineWidth=1;c.strokeRect(x,y,25,16);
     c.fillStyle='rgba(255,255,255,.72)';c.fillRect(x+3,y+1,2,14);
    }
   }else if(tile===2||tile===5){
    for(let y=3;y<128;y+=10){
     c.strokeStyle=tile===5?'rgba(94,205,235,.32)':'rgba(120,62,102,.24)';
     c.lineWidth=y%3+1.5;c.beginPath();c.moveTo(0,y);
     for(let x=0;x<=128;x+=8)c.lineTo(x,y+Math.sin(x*.045+y*.2)*2.4);c.stroke();
    }
    for(let j=0;j<12;j++){const x=9+(j*41)%111,y=7+(j*29)%113;c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+7,y+11);c.lineTo(x+4,y+20);c.stroke();}
   }else if(tile===3){
    for(let x=0;x<128;x+=16){
     c.fillStyle=x%32?'#ffe8f2':'#fffcf0';c.fillRect(x,0,16,128);
     c.strokeStyle='rgba(43,21,64,.30)';c.lineWidth=1.2;c.setLineDash([3,3]);c.beginPath();c.moveTo(x+1,0);c.lineTo(x+1,128);c.stroke();
    }
    c.setLineDash([]);
   }else if(tile===4){
    c.fillStyle='#fff3c4';c.fillRect(0,0,128,128);
    c.strokeStyle=INK_HEX;c.lineWidth=4;c.setLineDash([4,4]);c.beginPath();c.arc(64,64,51,0,TAU);c.stroke();c.setLineDash([]);
    c.fillStyle='#ff7c5c';c.beginPath();c.ellipse(64,78,26,20,0,0,TAU);c.fill();
    for(const [x,y,rx,ry,angle]of [[34,49,9.5,12.5,-.35],[53,36,10.5,13.5,-.13],[76,36,10.5,13.5,.13],[95,49,9.5,12.5,.35]]){
     c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fill();
    }
   }else if(tile===6){
    c.fillStyle='#f0fcff';c.fillRect(0,0,128,128);
    for(let k=0;k<6;k++){
     c.strokeStyle=k%2?'rgba(255,255,255,.92)':'rgba(98,188,238,.36)';
     c.lineWidth=k%2?1.5:3.5;c.beginPath();c.moveTo(k*23-10,0);c.bezierCurveTo(k*23+5,40,k*23-11,74,k*23+13,128);c.stroke();
    }
   }else{
    for(let y=0;y<128;y+=8){c.fillStyle=y%16?'#ffe8c4':'#fff8e6';c.fillRect(0,y,128,4);}
    for(let x=0;x<128;x+=12){c.fillStyle='rgba(43,21,64,.14)';c.fillRect(x,0,2,128);}
   }
   c.restore();
  }
  const atlas=new T.CanvasTexture(canvas);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=2;owned.push(atlas);

  const mat=new T.MeshStandardMaterial({map:atlas,color:0xffffff,vertexColors:true,roughness:.58,metalness:.04});
  if(M.toon&&M.toon.upgradeMaterial)M.toon.upgradeMaterial(mat,{saturation:1.25,spec:0.55,rim:0.36,soft:0.065});
  owned.push(mat);

  function Builder(){this.p=[];this.n=[];this.uv=[];this.c=[];this.i=[];}
  Builder.prototype.add=function(geometry,matrix,color,tile=0){
   const a=geometry.attributes,offset=this.p.length/3,tx=tile%4,ty=Math.floor(tile/4);normal.getNormalMatrix(matrix);ink.setHex(color);
   for(let k=0;k<a.position.count;k++){
    v.fromBufferAttribute(a.position,k).applyMatrix4(matrix);n.fromBufferAttribute(a.normal,k).applyNormalMatrix(normal);
    this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);
    const grain=.975+.025*Math.sin(v.x*7.1+v.y*9.4+v.z*4.7),col=a.color;
    this.c.push(ink.r*grain*(col?col.getX(k):1),ink.g*grain*(col?col.getY(k):1),ink.b*grain*(col?col.getZ(k):1));
    const u=a.uv?a.uv.getX(k):0,w=a.uv?a.uv.getY(k):0;this.uv.push((tx+.03+u*.94)/4,1-(ty+.03+(1-w)*.94)/2);
   }
   if(geometry.index)for(let k=0;k<geometry.index.count;k++)this.i.push(offset+geometry.index.getX(k));
   else for(let k=0;k<a.position.count;k++)this.i.push(offset+k);
  };
  Builder.prototype.finish=function(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
   g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
   g.setIndex(this.i);g.computeBoundingBox();g.computeBoundingSphere();owned.push(g);return g;
  };
  const fixed=new Builder();

  function part(b,g,color,x,y,z,sx=1,sy=1,sz=1,tile=0,rx=0,ry=0,rz=0){
   pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz);pose.scale.set(sx,sy,sz);pose.updateMatrix();b.add(g,pose.matrix,color,tile);
  }
  function rod(b,color,a,d,r=.045,tile=0){
   dir.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);pose.position.set((a[0]+d[0])*.5,(a[1]+d[1])*.5,(a[2]+d[2])*.5);
   pose.quaternion.setFromUnitVectors(up,dir.clone().normalize());pose.scale.set(r,dir.length(),r);pose.updateMatrix();b.add(shape.rod,pose.matrix,color,tile);
  }
  function tube(b,color,points,r,tile=0){for(let k=1;k<points.length;k++)rod(b,color,points[k-1],points[k],r,tile);}
  function disc(b,color,x,y,z,r,tile=0){part(b,shape.disc,color,x,y,z,r,r,1,tile);}

  function geology(x,y,z,width,height,depth,color,seed=0,ice=false){
   const p=[],uv=[],indices=[],N=13,R=12,profile=[1,.98,1.02,.88,.86,.89,.73,.69,.72,.55,.51,.40,.34];
   for(let j=0;j<=R;j++)for(let k=0;k<=N;k++){
    const a=k/N*TAU,u=j/R,bulge=1+.15*Math.sin(a*3+seed)+.08*Math.cos(a*5-seed),rr=profile[j]*bulge,lean=Math.sin(u*2+seed)*u*width*.16;
    const top=.88+.09*Math.sin(a*2+seed)+.035*Math.sin(a*5-seed),shelf=Math.sin(a*3+seed+u*4)*height*.022*Math.sin(u*Math.PI);
    p.push(Math.cos(a)*width*rr+lean,y+height*u*top+shelf,Math.sin(a)*depth*rr);uv.push(k/N,j/R);
    if(j<R&&k<N){const i=j*(N+1)+k;indices.push(i,i+N+1,i+1,i+1,i+N+1,i+N+2);}
   }
   const cap=p.length/3;p.push(Math.sin(2+seed)*width*.16,y+height*.89,0);uv.push(.5,1);
   for(let k=0;k<N;k++)indices.push(cap,R*(N+1)+k+1,R*(N+1)+k);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
   part(fixed,g,color,x,0,z,1,1,1,ice?6:2);g.dispose();
  }

  function habitat(x,z,scale=1,tone=0xfff0d4){
   const y=ground(x)-.18,S=scale;
   part(fixed,shape.sphere,tone,x,y+.95*S,z,2.55*S,1.52*S,1.18*S,0);
   part(fixed,shape.box,0x4ea8c4,x,y+.07*S,z,5.05*S,.24*S,2.30*S,0);
   for(const dx of [-1.45,-.5,.5,1.45]){
    part(fixed,shape.sphere,0x7cf0ff,x+dx*S,y+1.04*S,z+1.02*S,.33*S,.47*S,.11*S,0);
    const points=[];for(let j=0;j<=12;j++){const a=j/12*Math.PI;points.push([x+dx*S,y+.35*S+Math.sin(a)*1.52*S,z+Math.cos(a)*1.18*S]);}
    tube(fixed,0xff9966,points,.030*S,0);
   }
   for(const side of [-1,1])for(const dx of [-1.9,1.9])rod(fixed,0x8598d0,[x+dx*S,y-.55*S,z+side*.8*S],[x+dx*S,y+.22*S,z+side*.8*S],.075*S);
   const panelX=x+3.4*S,panelY=y+1.68*S;
   part(fixed,shape.box,0xffda78,panelX,panelY-.10*S,z+.10*S,2.75*S,.13*S,1.85*S,0,0,0,-.15);
   part(fixed,shape.box,0x4cb8eb,panelX,panelY,z+.10*S,2.54*S,.035*S,1.64*S,1,0,0,-.15);
   for(const dx of [-1,1])rod(fixed,0xd6c8f0,[panelX+dx*S,y-.55*S,z+.15*S],[panelX+dx*S,panelY-.10*S,z+.15*S],.06*S);
   rod(fixed,0xffd066,[x-1.8*S,y+1.8*S,z],[x-1.8*S,y+2.84*S,z],.038*S);
   part(fixed,shape.sphere,0xff75a0,x-1.8*S,y+2.90*S,z,.22*S,.18*S,.22*S,0);
   rod(fixed,0xffd066,[x-2.14*S,y+2.75*S,z],[x-1.46*S,y+2.75*S,z],.028*S);
  }

  function outpost(x,z,y,colour=0xedf4ff){
   const base=ground(x)+y;
   part(fixed,shape.sphere,colour,x,base+1.28,z,1.8,1.76,1.18,0);
   part(fixed,shape.cylinder,0x5ec7d4,x,base+.08,z,1.75,.28,1.18,0);
   part(fixed,shape.sphere,0x7ceeff,x,base+1.45,z+1.04,1.30,1.05,.12,0);
   for(const side of [-1,1]){
    rod(fixed,0xc0d2f0,[x+side*1.45,base-.4,z],[x+side*1.45,base+.7,z],.10);
    const px=x+side*3.6;
    rod(fixed,0xffd97a,[x+side*1.3,base+1.6,z],[px,base+1.6,z],.08);
    part(fixed,shape.box,0xffe08a,px,base+1.6,z,3.3,2.05,.12,0,0,side*.08,side*.10);
    part(fixed,shape.box,0x52c0f5,px,base+1.6,z+.075,3.08,1.83,.035,1,0,side*.08,side*.10);
   }
   for(const y1 of [.9,1.6,2.3])rod(fixed,0xffe494,[x-1.33,base+y1,z+1.13],[x+1.33,base+y1,z+1.13],.028);
   rod(fixed,0xc8d8f8,[x,base+2.7,z],[x,base+3.7,z],.045);
   part(fixed,shape.sphere,0xffdc52,x,base+3.75,z,.18,.20,.18,0);
  }

  function airship(balloon=false){
   const b=new Builder(),cream=balloon?0xffe89c:0xfff6d8,accent=balloon?0xff7a9e:0x5ce8da;
   const envelope=shape.sphere.clone(),colours=[];
   for(let i=0;i<envelope.attributes.position.count;i++){
    const u=envelope.attributes.uv.getX(i),band=Math.floor(u*12)%3;
    const tone=band===0?(balloon?0xff84a8:0x7eeeff):band===1?(balloon?0xffd66b:0xfff7dc):0xffffff;
    ink.setHex(tone);colours.push(ink.r,ink.g,ink.b);
   }
   envelope.setAttribute('color',new T.Float32BufferAttribute(colours,3));
   if(balloon){
    part(b,envelope,cream,0,2.16,0,1.42,1.85,1.05,3);
    for(let j=0;j<8;j++){const a=j/8*TAU,points=[];for(let k=0;k<=14;k++){const u=k/14*Math.PI;points.push([Math.sin(u)*Math.cos(a)*1.43,.30+3.7*(.5-.5*Math.cos(u)),Math.sin(u)*Math.sin(a)*1.06]);}tube(b,accent,points,.022,3);}
    for(const s of [-1,1])rod(b,0xffcf78,[s*.70,.78,.38],[s*.45,-.65,.36],.022,3);
    part(b,shape.box,0xf0aa64,0,-.76,0,1.17,.62,.78,7);
    part(b,shape.box,0xff759a,0,-.44,0,1.25,.09,.86,0);
   }else{
    part(b,envelope,cream,0,.90,0,3.35,1.05,.87,3);
    disc(b,0xfff3c8,.08,.92,.887,.35,4);part(b,shape.ring,0xffcf54,.08,.92,.894,.355,.355,.45,0);
    for(const x of [-2.25,-.8,.8,2.25]){
     const r=Math.sqrt(Math.max(.01,1-x*x/(3.35*3.35))),points=[];
     for(let k=0;k<=20;k++){const a=k/20*TAU;points.push([x,.90+Math.sin(a)*1.06*r,Math.cos(a)*.88*r]);}tube(b,accent,points,.030,3);
    }
    for(const z of [-.58,.58])for(const x of [-1.35,1.35])rod(b,0xd4e2ff,[x,.33,z],[x*.65,-.73,z*.5],.020,3);
    part(b,shape.sphere,0xffc778,0,-.78,0,1.28,.42,.49,7);
    for(const x of [-.52,0,.52])part(b,shape.sphere,0x7cf2ff,x,-.68,.46,.17,.14,.03,0);
    part(b,shape.box,accent,-2.85,1.12,0,.92,1.06,.08,3,0,0,-.35);
    part(b,shape.box,accent,-2.85,.87,0,.92,.08,1.06,3,0,-.35,0);
    rod(b,0xffe49c,[1.38,-.71,0],[1.92,-.71,0],.05);
    for(const s of [-1,1])part(b,shape.sphere,0xff82a8,1.94,-.71+s*.23,0,.05,.28,.12,0,0,0,s*.1);
   }
   envelope.dispose();return b.finish();
  }

  function addMovingCraft(balloon,placements){
   const g=airship(balloon),mesh=new T.InstancedMesh(g,mat,placements.length);
   mesh.name=balloon?'Distant weather balloons':'Distant stitched cloud airships';
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   for(let k=0;k<placements.length;k++){
    const q=placements[k];moving.push({index:k,x:q[0],y:q[1],z:q[2],scale:q[3],phase:k*1.73,mesh});
    pose.position.set(q[0],q[1],q[2]);pose.rotation.set(0,0,0);pose.scale.setScalar(q[3]);pose.updateMatrix();
    mesh.setMatrixAt(k,pose.matrix);
   }
   mesh.computeBoundingSphere();mesh.raycast=()=>{};mesh.castShadow=mesh.receiveShadow=false;
   if(M.toon&&M.toon.addOutline)M.toon.addOutline(mesh,0.045,M.toon.INK,{force:true});
   root.add(mesh);meshes.push(mesh);
  }

  // ---- Distant Landmarks per Planet (vibrant storybook palette!) ----------------
  if(planet==='mars'){
   for(const [x,z,s]of [[27,-11.5,.86],[145,-15,.95],[219,-14,.72],[397,-12,.82]])habitat(x,z,s);
   for(const [x,z,w,h,d]of [[90,-13,2.7,4.8,1.4],[93.4,-14,2.2,3.9,1.7],[357,-15,3.7,6.1,2.0],[362.5,-16,2.6,4.1,1.8]])geology(x,ground(x)-1.4,z,w,h,d,0xf0926e,x*.1);
  }else if(planet==='saturn'){
   for(const [x,z]of [[22,-15],[82,-17],[130,-18],[207,-16],[273,-19]]){
    for(let k=0;k<3;k++)geology(x+(k-1)*2.6,ground(x)-1.7,z-k*.8,2.4+k*.3,3.2+(k%2)*1.2,1.55,[0x7ce6f5,0xb89eff,0xffa6dc][k],k+x,true);
    part(fixed,shape.sphere,0xc2f5ff,x,ground(x)-1.0,z+1.0,6.1,.75,2.4,5);
   }
  }else if(planet==='neptune'){
   addMovingCraft(false,[[33.5,4.6,-22,.82],[169,5.2,-25,.86],[294,5.2,-24,.78]]);
  }else if(planet==='jupiter'){
   outpost(27,-15,-.15,0xf2f4ff);outpost(302,-17,.1,0xe2f8ff);
   for(const [x,h,w]of [[145,3.5,3.3],[150.1,4.5,3.0],[155,3.2,3.5]])geology(x,ground(x)-.8,-24,w,h,1.9,0xf0a672,x*.1);
   for(const [x,h,w]of [[273,3.4,3.7],[278.2,4.2,3.2],[335,3.8,3.9]])geology(x,ground(x)-1.1,-23,w,h,2.0,0x8ae6ff,x*.1,true);
  }else if(planet==='venus'){
   for(const [x,z,h,w]of [[65,-16,6.4,3.2],[73,-20,8.5,3.4],[239,-18,7,3.7],[245,-21,9.5,4.2],[383,-21,7.8,4.1]])geology(x,ground(x)-1.6,z,w,h,2.7,0xe08ea8,x*.1);
   addMovingCraft(true,[[31,2.5,-23,.78],[148,2.9,-25,.88],[329,3.8,-26,.78],[426,4.0,-26,.80]]);
  }
  if(fixed.p.length){
   const mesh=new T.Mesh(fixed.finish(),mat);
   mesh.name='Painted distant '+planet+' expedition scenery';
   mesh.userData.noOutline=true;
   mesh.raycast=()=>{};mesh.castShadow=mesh.receiveShadow=false;
   root.add(mesh);meshes.push(mesh);
  }
  for(const g of Object.values(shape))g.dispose();

  // ---- Colorful Animated Comic Crystals (1 InstancedMesh + 1 Outline) -----------
  const crystalPalettes={
   mars:[0xff7aa8,0x4de8dc,0xffcc4d,0xb97dff],
   saturn:[0x70f2ff,0xc88cff,0xff9ad6,0xffe46b],
   neptune:[0x52ffde,0x7aaeff,0xffa6e2,0xffe670],
   jupiter:[0xffad52,0x68f0ff,0xc788ff,0xffdf5c],
   venus:[0xff7eb6,0xffd452,0x82f2e8,0xd48cff]
  };
  const cPal=crystalPalettes[planet]||crystalPalettes.mars;
  const crystalGeo=new T.CylinderGeometry(0.05,0.42,1.65,6,1);
  crystalGeo.translate(0,0.82,0);
  owned.push(crystalGeo);
  const crystalMat=M.toon&&M.toon.makeMat
   ? M.toon.makeMat(0xffffff,{roughness:.24,metalness:.06,flatShading:true,emissive:0x301848,emissiveIntensity:.14,spec:1.15,rim:.62})
   : new T.MeshStandardMaterial({color:0xffffff,roughness:.3,flatShading:true});
  owned.push(crystalMat);

  const crystalSpots=[];
  const clusterCount=Math.min(18,Math.max(8,Math.floor(routeLen/26)));
  for(let k=0;k<clusterCount;k++){
   const bx=16+(k+0.35)*(routeLen-32)/clusterCount;
   const bz=-4.2-(k%3)*1.15;
   const by=ground(bx)-0.25;
   for(let j=0;j<3;j++){
    const ox=(j-1)*0.48,oz=(j===1?0.18:-0.12);
    const sx=0.55+(j===1?0.36:0.12)+(k%2)*0.1;
    const sy=0.72+(j===1?0.48:0.14)+((k+j)%3)*0.12;
    const tilt=(j-1)*0.24+(k%2?0.05:-0.05);
    crystalSpots.push({x:bx+ox,y:by,z:bz+oz,sx,sy,rz:tilt,ry:k*1.1+j*2.1,col:cPal[(k+j)%cPal.length],phase:k*1.3+j*0.9});
   }
  }
  const crystalInst=new T.InstancedMesh(crystalGeo,crystalMat,crystalSpots.length);
  crystalInst.name='Storybook animated comic crystals';
  crystalInst.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<crystalSpots.length;i++){
   const q=crystalSpots[i];
   pose.position.set(q.x,q.y,q.z);pose.rotation.set(0,q.ry,q.rz);pose.scale.set(q.sx,q.sy,q.sx);pose.updateMatrix();
   crystalInst.setMatrixAt(i,pose.matrix);
   ink.setHex(q.col);crystalInst.setColorAt(i,ink);
   crystals.push(q);
  }
  crystalInst.instanceMatrix.needsUpdate=true;
  if(crystalInst.instanceColor)crystalInst.instanceColor.needsUpdate=true;
  crystalInst.computeBoundingSphere();crystalInst.raycast=()=>{};crystalInst.castShadow=false;crystalInst.receiveShadow=false;
  if(M.toon&&M.toon.addOutline)M.toon.addOutline(crystalInst,0.030,M.toon.INK,{force:true});
  root.add(crystalInst);meshes.push(crystalInst);

  // ---- Adorable Smiling Planetary Buddies (hop & squint happily near Feza!) -----
  const buddyThemes={
   mars:{body:0xff8f70,belly:0xffe4b8,hat:0x5ce8dc,kind:'crater'},
   saturn:{body:0xa892ff,belly:0xf5e8ff,hat:0xffdf5c,kind:'ring'},
   neptune:{body:0x88eeff,belly:0xffffff,hat:0xff94cc,kind:'cloud'},
   jupiter:{body:0xffbe6b,belly:0xfff4cc,hat:0x76e8ff,kind:'star'},
   venus:{body:0xff94bd,belly:0xfff0c8,hat:0xffe054,kind:'blossom'}
  };
  const bTheme=buddyThemes[planet]||buddyThemes.mars;
  const makeM=(hex,o)=>M.toon&&M.toon.makeMat?M.toon.makeMat(hex,o):new T.MeshStandardMaterial({color:hex,roughness:.45});
  const bBodyMat=makeM(bTheme.body,{roughness:.38,spec:.85,rim:.48});
  const bHatMat=makeM(bTheme.hat,{roughness:.32,spec:.95,rim:.52});
  owned.push(bBodyMat,bHatMat);
  const bSphereGeo=new T.SphereGeometry(0.62,18,14);owned.push(bSphereGeo);
  const bRingGeo=new T.TorusGeometry(0.86,0.09,8,24);owned.push(bRingGeo);
  const bPuffGeo=new T.SphereGeometry(0.32,12,10);owned.push(bPuffGeo);

  const buddyCount=5;
  for(let k=0;k<buddyCount;k++){
   const bx=22+k*(routeLen-48)/Math.max(1,buddyCount-1);
   const bz=-3.7-(k%2)*0.9;
   const by=ground(bx)+0.46;
   const grp=new T.Group();grp.name='Smiling planetary buddy';
   grp.position.set(bx,by,bz);

   const body=new T.Mesh(bSphereGeo,bBodyMat);
   body.scale.set(1.08,0.92,0.92);
   grp.add(body);
   if(M.toon&&M.toon.addOutline)M.toon.addOutline(body,0.032,M.toon.INK,{force:true});

   if(bTheme.kind==='ring'){
    const halo=new T.Mesh(bRingGeo,bHatMat);halo.rotation.set(1.22,0.2,0.22);grp.add(halo);
    if(M.toon&&M.toon.addOutline)M.toon.addOutline(halo,0.022,M.toon.INK,{force:true});
   }else if(bTheme.kind==='cloud'){
    for(const [px,py,pz,sc] of [[-0.45,0.24,-0.08,0.88],[0.45,0.22,-0.08,0.85],[0,0.46,-0.06,0.95]]){
     const puff=new T.Mesh(bPuffGeo,bBodyMat);puff.position.set(px,py,pz);puff.scale.setScalar(sc);grp.add(puff);
     if(M.toon&&M.toon.addOutline)M.toon.addOutline(puff,0.024,M.toon.INK,{force:true});
    }
   }else if(bTheme.kind==='blossom'){
    for(let p=0;p<6;p++){
     const a=p/6*TAU,petal=new T.Mesh(bPuffGeo,bHatMat);
     petal.position.set(Math.cos(a)*0.54,Math.sin(a)*0.54,-0.12);petal.scale.set(0.75,0.75,0.45);grp.add(petal);
    }
   }else{
    // Cute bouncy antenna sprout / mini crown puff!
    const topPuff=new T.Mesh(bPuffGeo,bHatMat);topPuff.position.set(0,0.76,0);topPuff.scale.setScalar(0.58);grp.add(topPuff);
    if(M.toon&&M.toon.addOutline)M.toon.addOutline(topPuff,0.024,M.toon.INK,{force:true});
   }

   let eyes=null;
   if(M.toon&&M.toon.makeCuteEyes){
    eyes=M.toon.makeCuteEyes(0.78,{spacing:0.32,mouth:true,blush:true,phase:k*1.7});
    eyes.position.set(0,0.04,0.54);
    grp.add(eyes);
   }
   root.add(grp);
   buddies.push({grp,x:bx,y:by,z:bz,eyes,phase:k*1.9,joy:0});
  }

  // ---- Cheerful Waving Expedition Star Flags ------------------------------------
  if(M.WorkshopArt&&typeof M.WorkshopArt.flag==='function'){
   const flagColors=[0xff6b94,0x4de8dc,0xffb84d,0xa97dff];
   for(let k=0;k<4;k++){
    const fx=38+k*(routeLen-76)/3;
    const fz=-4.5-(k%2)*1.2;
    const fy=ground(fx)-0.08;
    const fl=M.WorkshopArt.flag(root,fx,fy,fz,flagColors[k%flagColors.length]);
    flags.push({fl,phase:k*1.6});
   }
  }

  // ---- Sparkling Floating Stardust / Cosmic Fireflies (1 Points draw call) ------
  const SPARK_N=64;
  const sparkPos=new Float32Array(SPARK_N*3);
  const sparkCol=new Float32Array(SPARK_N*3);
  const sparkMeta=new Float32Array(SPARK_N*4);
  const sparkSizes=new Float32Array(SPARK_N);
  const sparkPalette=[0xfff08a,0x78fff0,0xffa6d8,0x9ed8ff];
  for(let i=0;i<SPARK_N;i++){
   const ox=(i/SPARK_N-0.5)*34;
   const oy=0.7+(i*0.618%1)*4.6;
   const oz=-0.8-(i*0.371%1)*6.5;
   sparkMeta[i*4]=ox;sparkMeta[i*4+1]=oy;sparkMeta[i*4+2]=oz;sparkMeta[i*4+3]=i*0.73;
   sparkPos[i*3]=ox;sparkPos[i*3+1]=oy;sparkPos[i*3+2]=oz;
   sparkSizes[i]=1.25+(i%4)*0.48;
   ink.setHex(sparkPalette[i%sparkPalette.length]);
   sparkCol[i*3]=ink.r;sparkCol[i*3+1]=ink.g;sparkCol[i*3+2]=ink.b;
  }
  const sparkGeo=new T.BufferGeometry();
  const sparkPosAttr=new T.BufferAttribute(sparkPos,3);
  sparkPosAttr.setUsage(T.DynamicDrawUsage);
  sparkGeo.setAttribute('position',sparkPosAttr);
  sparkGeo.setAttribute('color',new T.BufferAttribute(sparkCol,3));
  sparkGeo.setAttribute('aSize',new T.BufferAttribute(sparkSizes,1));
  owned.push(sparkGeo);

  const sparkTime={value:0};
  const sparkMat=new T.ShaderMaterial({
   uniforms:{uTime:sparkTime},
   vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,
   vertexShader:`attribute float aSize;varying vec3 vCol;varying float vTw;uniform float uTime;
    void main(){
     vCol=color;
     vTw=.55+.45*sin(uTime*3.2+position.x*1.7+position.y*2.3);
     vec4 mv=modelViewMatrix*vec4(position,1.);
     gl_PointSize=clamp(aSize*(145./max(2.,-mv.z))*(.78+.38*vTw),4.,24.);
     gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`varying vec3 vCol;varying float vTw;
    void main(){
     vec2 q=abs(gl_PointCoord*2.-1.);
     float star=max(0.,1.-(q.x+q.y)*1.25)+max(0.,1.-q.x*5.5)*max(0.,1.-q.y)+max(0.,1.-q.y*5.5)*max(0.,1.-q.x);
     float glow=exp(-dot(q,q)*4.5)*.6;
     float a=clamp(star*.72+glow,0.,1.)*vTw*.82;
     if(a<.02)discard;
     gl_FragColor=vec4(mix(vCol,vec3(1.),star*.35)*a,a);
     #include <colorspace_fragment>
    }`
  });
  sparkMat.userData.noToon=true;
  owned.push(sparkMat);
  const sparks=new T.Points(sparkGeo,sparkMat);
  sparks.name='Floating cosmic stardust fireflies';
  sparks.frustumCulled=false;sparks.userData.noOutline=true;
  root.add(sparks);meshes.push(sparks);

  // ---- Zero-Allocation Frame Update --------------------------------------------
  function update(dt,t){
   if(disposed)return;
   const px=player&&Number.isFinite(player.x)?player.x:10;
   const py=player&&Number.isFinite(player.y)?player.y:ground(px);

   // 1. Gently bobbing striped airships / weather balloons.
   for(let i=0;i<moving.length;i++){
    const q=moving[i];
    pose.position.set(q.x+Math.sin(t*.12+q.phase)*.75,q.y+Math.sin(t*.42+q.phase)*.28,q.z);
    pose.rotation.set(0,0,Math.sin(t*.26+q.phase)*.042);
    pose.scale.setScalar(q.scale);
    pose.updateMatrix();
    q.mesh.setMatrixAt(q.index,pose.matrix);
   }
   if(moving.length)moving[0].mesh.instanceMatrix.needsUpdate=true;

   // 2. Gently breathing animated comic crystals.
   for(let i=0;i<crystals.length;i++){
    const q=crystals[i];
    const pulse=1+0.055*Math.sin(t*2.2+q.phase);
    pose.position.set(q.x,q.y,q.z);
    pose.rotation.set(0,q.ry,q.rz);
    pose.scale.set(q.sx*(1+(1-pulse)*0.4),q.sy*pulse,q.sx*(1+(1-pulse)*0.4));
    pose.updateMatrix();
    crystalInst.setMatrixAt(i,pose.matrix);
   }
   crystalInst.instanceMatrix.needsUpdate=true;

   // 3. Adorable smiling buddies hop & squint happily when Feza walks nearby!
   for(let i=0;i<buddies.length;i++){
    const b=buddies[i];
    const near=Math.abs(px-b.x)<7.5;
    b.joy=Math.max(0,Math.min(1,b.joy+(near?1:-1)*dt*3.2));
    const hop=Math.abs(Math.sin(t*(2.2+b.joy*3.4)+b.phase))*(0.07+b.joy*0.36);
    const squash=1+Math.sin(t*(4.4+b.joy*6.8)+b.phase)*(0.03+b.joy*0.10);
    b.grp.position.y=b.y+hop;
    b.grp.scale.set(1/Math.sqrt(squash),squash,1/Math.sqrt(squash));
    b.grp.rotation.z=Math.sin(t*2.4+b.phase)*(0.05+b.joy*0.09);
    if(b.eyes&&b.eyes.userData.updateEyes){
     b.eyes.userData.updateEyes(t,b.joy>0.35?'happy':'idle');
    }
   }

   // 4. Fluttering expedition star flags.
   for(let i=0;i<flags.length;i++){
    if(flags[i].fl.userData.updateFlag)flags[i].fl.userData.updateFlag(t,flags[i].phase);
   }

   // 5. Floating cosmic stardust fireflies drifting around Feza's visible corridor.
   sparkTime.value=t;
   for(let i=0;i<SPARK_N;i++){
    const m4=i*4,ph=sparkMeta[m4+3];
    const wrapX=(((sparkMeta[m4]+t*(0.35+(i%3)*0.18)-px+17)%34)+34)%34-17;
    sparkPos[i*3]=px+wrapX;
    sparkPos[i*3+1]=py+sparkMeta[m4+1]+Math.sin(t*1.35+ph)*0.42;
    sparkPos[i*3+2]=sparkMeta[m4+2]+Math.cos(t*0.95+ph)*0.35;
   }
   sparkPosAttr.needsUpdate=true;
  }

  function dispose(){
   if(disposed)return;disposed=true;
   for(let i=0;i<flags.length;i++){
    flags[i].fl.traverse(o=>{
     if(o.geometry&&!(o.geometry.userData&&o.geometry.userData.shared))o.geometry.dispose();
     const mats=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
     for(let j=0;j<mats.length;j++)if(mats[j]&&!(mats[j].userData&&mats[j].userData.shared))mats[j].dispose();
    });
   }
   root.removeFromParent();
   for(let i=0;i<owned.length;i++)if(owned[i]&&owned[i].dispose)owned[i].dispose();
  }

  return{
   update,
   dispose,
   stats:{
    planet,
    draws:meshes.length+buddies.length+flags.length,
    triangles:meshes.reduce((sum,q)=>q.geometry?sum+(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3*(q.isInstancedMesh?q.count:1):sum,0),
    movingInstances:moving.length+crystals.length
   }
  };
 };
})(window.MARS);
