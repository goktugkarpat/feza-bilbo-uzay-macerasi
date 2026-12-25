(function(M){
 'use strict';
 let ctx=null,master=null,music=null,next=0,step=0,noise=null,voice=null,pending='',desired='',lastVoice=-20,voiceGeneration=0,paused=false;
 const spoken=new Set(),decoded=new Map();let wind=null;
 const voices=new Set();let arrangement=null,arrangementPlanet='',musicPart='';
 // Star combo pitch memory (pentatonic climb when Feza collects stars in a streak!)
 const STAR_SCALE=[523.25,587.33,659.25,783.99,880.00,1046.50,1174.66,1318.51];
 let starStreak=0,lastStarAt=-10;

 function tone(freq,t,duration,volume,type='sine',end,channel=master,attack=.018){
  if(!ctx||M.muted)return;
  const o=ctx.createOscillator(),a=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(Math.max(20,freq),t);
  if(end)o.frequency.exponentialRampToValueAtTime(Math.max(15,end),t+duration);
  a.gain.setValueAtTime(.0001,t);
  a.gain.linearRampToValueAtTime(volume,t+Math.min(attack,duration*.45));
  a.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(a);a.connect(channel);o.start(t);o.stop(t+duration+.04);
  voices.add(o);
  o.onended=()=>{voices.delete(o);o.disconnect();a.disconnect();};
 }

 // Warm storybook marimba / wooden kalimba pluck (fundamental + crisp woody 4th overtone)
 function marimba(freq,t,duration,volume,channel=master){
  tone(freq,t,duration,volume,'sine',undefined,channel,.008);
  tone(freq*2,t,duration*.42,volume*.28,'triangle',undefined,channel,.006);
  tone(freq*3.98,t,Math.min(.09,duration*.25),volume*.14,'sine',undefined,channel,.004);
 }

 // Crystalline celesta / fairy-bell chime for sparkles & celebrations
 function chime(freq,t,duration,volume,channel=master){
  tone(freq,t,duration,volume,'sine',undefined,channel,.010);
  tone(freq*2.004,t+.008,duration*.65,volume*.26,'sine',undefined,channel,.010);
  tone(freq*3,t+.014,duration*.35,volume*.09,'triangle',undefined,channel,.008);
 }

 function resumeIfNeeded(){
  if(!armed||!ctx||M.muted||paused||document.hidden)return;
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
 }
 let armed=false;
 function build(){
  if(!ctx){
   ctx=new(window.AudioContext||window.webkitAudioContext)();
   master=ctx.createGain();master.gain.value=.36;master.connect(ctx.destination);
   music=ctx.createGain();music.gain.value=.88;music.connect(master);
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
   const a=noise.getChannelData(0);let n=0;
   for(let i=0;i<a.length;i++){n=.96*n+(Math.random()-.5)*.04;a[i]=n;}
   for(let i=0;i<128;i++){a[i]*=i/128;a[a.length-1-i]*=i/128;}
  }
 }
 function prepare(){if(M.muted||paused||document.hidden||ctx)return;try{build();if(ctx.state==='running')ctx.suspend().catch(()=>{});}catch(e){}}
 function init(){if(M.muted||paused||document.hidden)return;armed=true;try{build();resumeIfNeeded();}catch(e){}}

 function narration(){
  const key=desired;if(!ctx||M.muted||paused||voice||pending||!key||spoken.has(key)||ctx.currentTime-lastVoice<1||!M.voiceBank?.[key])return;
  pending=key;const generation=voiceGeneration;
  let promise=decoded.get(key);
  if(!promise){const raw=atob(M.voiceBank[key].split(',')[1]),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);promise=ctx.decodeAudioData(bytes.buffer);decoded.set(key,promise);}
  promise.then(buffer=>{
   if(generation!==voiceGeneration)return;
   pending='';
   if(M.muted||paused||desired!==key||voice)return;
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffer;gain.gain.value=1.25;source.connect(gain);gain.connect(master);
   source.onended=()=>{
    if(voice?.source===source){
     voice=null;lastVoice=ctx.currentTime;
     if(ctx.state!=='closed')music.gain.setTargetAtTime(.88,ctx.currentTime,.42);
    }
    source.disconnect();gain.disconnect();
   };
   source.start();voice={key,source};spoken.add(key);
   music.gain.setTargetAtTime(.40,ctx.currentTime,.13);
  }).catch(()=>{
   if(generation===voiceGeneration)pending='';
   if(decoded.get(key)===promise)decoded.delete(key);
  });
 }

 function setMuted(value){
  M.muted=value;
  if(master)master.gain.setTargetAtTime(value?0:.36,ctx.currentTime,.12);
  if(!value){init();return;}
  voiceGeneration++;pending='';
  if(!voice)return;
  // A parent may restore sound while the child is still at the same activity.
  const stopped=voice;voice=null;spoken.delete(stopped.key);
  music.gain.setTargetAtTime(.88,ctx.currentTime,.42);
  try{stopped.source.stop();}catch(_){}
 }

 // Reuse the same noise buffer for short fabric, air, jetpack and grit sounds.
 function air(t,duration,volume,from,to){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  source.buffer=noise;source.loop=true;filter.type='bandpass';filter.Q.value=.75;
  filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+duration);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+Math.min(.10,duration*.22));gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  source.connect(filter);filter.connect(gain);gain.connect(master);source.start(t);source.stop(t+duration+.02);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
 }

 function weatherSound(intensity){
  if(!armed||!ctx||M.muted)return;const value=M.clamp(Number(intensity)||0,0,1);
  if(!wind&&value>.01){const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=noise;source.loop=true;filter.type='lowpass';filter.frequency.value=300;filter.Q.value=.6;gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(master);source.start();wind={source,filter,gain,last:0};}
  if(wind&&(Math.abs(wind.last-value)>.02||(value===0&&wind.last!==0))){wind.last=value;wind.gain.gain.setTargetAtTime(value*(.45+.14*value),ctx.currentTime,.42);wind.filter.frequency.setTargetAtTime(220+value*value*760,ctx.currentTime,.49);}
 }

 // Cheerful, spacious storybook melodies per planet (leaving gentle room for Turkish voice narration)
 const scores={
  mars:{notes:[293.66,0,369.99,440,0,369.99,329.63,0,293.66,0,440,587.33,0,493.88,440,0],bass:[146.83,110,123.47,146.83],beat:.58},
  saturn:{notes:[261.63,0,392,493.88,0,440,392,0,329.63,392,0,587.33,523.25,0,392,0,293.66,0,440,523.25,493.88,392,329.63,0],bass:[130.81,98,110,130.81,98,130.81],beat:.60},
  neptune:{notes:[246.94,0,329.63,369.99,0,329.63,293.66,0,246.94,0,369.99,493.88,440,369.99,0,0,293.66,0,369.99,440,369.99,0,246.94,0],bass:[123.47,110,98,110,123.47,110],beat:.66},
  jupiter:{part:'jupiter-orbit',style:'celesta',notes:[293.66,0,0,440,0,369.99,0,0,329.63,0,0,493.88,0,440,0,0,369.99,0,0,587.33,0,493.88,0,0,440,0,329.63,0,293.66,0,0,0],bass:[146.83,110,123.47,146.83],beat:.84},
  io:{part:'jupiter-io',style:'wood',notes:[220,0,293.66,0,0,246.94,0,0,196,0,0,329.63,0,293.66,0,0,220,0,0,369.99,0,0,293.66,0],bass:[110,98,123.47,146.83],beat:.82},
  europa:{part:'jupiter-europa',style:'ice',notes:[440,0,0,659.25,0,587.33,0,0,493.88,0,0,739.99,0,659.25,0,0,587.33,0,0,880,0,739.99,0,0,659.25,0,493.88,0,440,0,0,0],bass:[146.83,110,123.47,146.83],beat:.88},
  jovianMuseum:{part:'jupiter-museum',style:'celesta',notes:[293.66,0,369.99,0,440,0,0,587.33,0,493.88,0,440,0,369.99,0,0],bass:[146.83,110,146.83,146.83],beat:.88},
  venus:{part:'venus-amber',style:'wood',notes:[261.63,0,0,329.63,0,392.00,0,0,293.66,0,0,440.00,0,392.00,0,0,329.63,0,0,523.25,0,440.00,0,0,392.00,0,329.63,0,261.63,0,0,0],bass:[130.81,146.83,164.81,130.81],beat:.82},
  venusCrawler:{part:'venus-crawler',style:'crawler',notes:[261.63,0,0,0,329.63,0,392.00,0,293.66,0,0,0,392.00,0,329.63,0,261.63,0,0,440.00,0,392.00,0,0],bass:[130.81,146.83,164.81,130.81],beat:.82},
  venusClouds:{part:'venus-clouds',style:'cloud',notes:[329.63,0,0,415.30,0,493.88,0,0,369.99,0,0,554.37,0,493.88,0,0,415.30,0,0,659.25,0,554.37,0,0,493.88,0,415.30,0,329.63,0,0,0],bass:[110,138.59,123.47,164.81],beat:.90},
  venusPanorama:{part:'venus-panorama',style:'cloud',notes:[329.63,0,415.30,0,493.88,0,0,659.25,0,554.37,0,493.88,0,415.30,0,0],bass:[164.81,138.59,123.47,110],beat:.92}
 };

 function selectScore(planet){
  const actor=M.state?.player||M.player,x=Number.isFinite(actor?.x)?actor.x:0,active=M.state?.activity||'';
  if(planet==='jupiter')return M.state?.completed||active==='museum'||x>=360?scores.jovianMuseum:x>=260?scores.europa:x>=112&&x<192?scores.io:scores.jupiter;
  if(planet==='venus')return M.state?.completed||active==='venusObservatory'||x>=393?scores.venusPanorama:x>=319?scores.venusClouds:active==='venusCrawler'?scores.venusCrawler:scores.venus;
  return scores[planet]||scores.mars;
 }

 function playScore(t){
  const planet=M.planet,newWorld=planet==='jupiter'||planet==='venus',wanted=selectScore(planet);
  if(newWorld&&(!arrangement||arrangementPlanet!==planet||step%8===0)){arrangement=wanted;arrangementPlanet=planet;}
  const score=newWorld?arrangement:wanted;musicPart=score.part||planet||'mars';
  const f=score.notes[step%score.notes.length],bar=Math.floor(step/4);
  if(f){
   if(newWorld){
    if(score.style==='wood'||score.style==='crawler'){
     marimba(f,t,.82,.024,music);
    }else if(score.style==='cloud'){
     tone(f*.998,t,1.65,.025,'sine',f,music,.14);
     tone(f*1.5,t+.05,1.0,.005,'sine',undefined,music,.18);
    }else{
     chime(f,t,1.35,score.style==='ice'?.022:.026,music);
    }
   }else if(planet==='saturn'){
    chime(f,t,1.05,.030,music);
   }else if(planet==='neptune'){
    tone(f*.994,t,1.05,.032,'sine',f,music,.11);
    if(step%4===0)chime(f*2,t+.04,.75,.009,music);
   }else{
    // Cheerful playful Mars marimba melody
    marimba(f,t,.78,.029,music);
   }
  }
  if(newWorld&&step%8===0){
   const bass=score.bass[Math.floor(step/8)%score.bass.length];
   tone(bass,t,3.8,.014,'sine',undefined,music,.28);
   tone(bass*1.5,t+.03,3.4,.006,'sine',undefined,music,.34);
  }else if(!newWorld&&step%4===0){
   const bass=score.bass[bar%score.bass.length];
   tone(bass,t,2.35,.024,'sine',undefined,music,.16);
   if(planet==='mars'||bar%2===0)tone(bass*1.5,t+.045,2.1,.010,'sine',undefined,music,.20);
  }
  step++;next+=score.beat;
 }

 M.audio={
  prepare,
  start:init,
  close(){paused=true;voiceGeneration++;pending='';if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});},
  setWeather:weatherSound,
  get windSources(){return wind?1:0;},
  hasSpoken(key){return spoken.has(key);},
  setCue(key){desired=key||'';},
  setPaused(value){const wasPaused=paused;paused=value;if(!ctx){if(wasPaused&&!value)init();return;}if(value)ctx.suspend().catch(()=>{});else if(armed&&!M.muted&&!document.hidden)ctx.resume().catch(()=>{});},
  setMuted,
  update(){if(!armed||!ctx||M.muted||paused||document.hidden||ctx.state!=='running')return;const now=ctx.currentTime;if(next<now-.2)next=now+.1;while(next<now+.15)playScore(next);narration();},
  get voices(){return voices.size;},
  get contexts(){return ctx?1:0;},
  get musicPart(){return musicPart;},
  get narrationState(){return{pending,speaking:!!voice,spoken:Array.from(spoken),cue:desired};}
 };

 M.sfx=function(name){
  if(M.muted)return;init();if(!ctx)return;
  const t=ctx.currentTime;

  // Star collectible xylophone/kalimba arpeggio with playful combo climb!
  if(name==='star-pop'||name==='star'){
   if(t-lastStarAt<4.2)starStreak=Math.min(starStreak+1,STAR_SCALE.length-1);
   else starStreak=0;
   lastStarAt=t;
   const root=STAR_SCALE[starStreak];
   marimba(root,t,.30,.12);
   chime(root*1.25,t+.055,.38,.085);
   chime(root*1.5,t+.11,.46,.075);
   return;
  }

  // Jetpack flutter / double-hop boost
  if(name==='jetpack'||name==='double-jump'){
   air(t,.28,.26,520,1650);
   tone(340,t,.20,.08,'sine',760,master,.012);
   chime(659.25,t+.04,.28,.045);
   return;
  }

  // Soft playful UI / touch pop
  if(name==='tap'||name==='pop'||name==='ui'){
   marimba(523.25,t,.14,.085);
   tone(698.46,t+.025,.10,.035,'sine',880,master,.006);
   return;
  }

  // Activity sub-step chime
  if(name==='activity-step'||name==='progress'){
   marimba(523.25,t,.24,.095);
   chime(659.25,t+.075,.36,.08);
   return;
  }

  // Grand planet win fanfare
  if(name==='fanfare'||name==='planet-win'){
   [523.25,659.25,783.99,1046.50,1318.51].forEach((f,i)=>{
    marimba(f,t+i*.085,.45,.085);
    chime(f,t+i*.085+.01,.75,.055);
   });
   return;
  }

  // Soft footstep tick
  if(name==='step'){
   tone(175+Math.random()*30,t,.045,.022,'triangle',110,master,.004);
   return;
  }

  // Planet-specific Jupiter / Venus overrides preserved cleanly
  if((M.planet==='jupiter'||M.planet==='venus')&&name==='rover'){
   air(t,.85,.23,230,670);tone(M.planet==='jupiter'?110:138.59,t,.70,.032,'sine',M.planet==='jupiter'?164.81:185);
  }
  else if((M.planet==='jupiter'||M.planet==='venus')&&name==='scan'){
   chime(M.planet==='jupiter'?440:415.30,t,.30,.048);tone(M.planet==='jupiter'?880:830.60,t+.06,.38,.018);
  }
  else if((M.planet==='jupiter'||M.planet==='venus')&&name==='snap'){
   marimba(M.planet==='jupiter'?392:369.99,t,.16,.065);chime(M.planet==='jupiter'?587.33:554.37,t+.045,.28,.025);
  }
  else if((M.planet==='jupiter'||M.planet==='venus')&&name==='reveal'){
   chime(M.planet==='jupiter'?440:415.30,t,.78,.05);chime(M.planet==='jupiter'?659.25:622.25,t+.10,.88,.032);
  }
  else if(name==='jump'){
   // Bouncy cheerful storybook boing + light marimba pop
   tone(235,t,.22,.10,'sine',590,master,.010);
   tone(470,t+.025,.18,.042,'triangle',860,master,.008);
   marimba(392,t,.13,.045);
  }
  else if(name==='land'){
   // Cushioned bouncy landing thump
   tone(135,t,.11,.085,'triangle',56,master,.005);
   tone(210,t,.06,.028,'sine',120,master,.004);
  }
  else if(/^saturn-chime-[012]$/.test(name)){
   const f=[523.25,659.25,783.99][Number(name.slice(-1))];
   chime(f,t,1.15,.11);
  }
  else if(name==='aerostat-clasp'||name==='saturn-latch'){
   marimba(392,t,.11,.065);chime(587.33,t+.05,.24,.035);
  }
  else if(name==='aerostat-away'||name==='windsock'){
   air(t,1.25,.42,365,1180);chime(392,t+.10,.55,.05);chime(659.25,t+.36,.72,.042);
  }
  else if(name==='saturn-magnet'){
   tone(196,t,.34,.05,'sine',392);chime(587.33,t+.12,.42,.035);
  }
  else if(name==='saturn-cradle'){
   chime(392,t,.54,.082);chime(587.33,t+.12,.80,.06);
  }
  else if(name==='wind-lift'||name==='wind-tug'){
   const launch=name==='wind-lift';
   air(t,launch?1.1:.42,launch?.48:.34,launch?260:610,launch?1050:1200);
   chime(launch?329.63:440,t+.05,launch?.65:.34,.045);
  }
  else if(/^wind-harp-[123]$/.test(name)){
   const f=[369.99,466.16,554.37][Number(name.slice(-1))-1];
   chime(f,t,1.12,.075);air(t,.26,.12,1200,620);
  }
  else if(name==='rotor'){for(let i=0;i<10;i++)tone(125+i*7,t+i*.08,.07,.02,'triangle',85);}
  else if(name==='water'||name==='bloom'){
   [440,587.33,783.99].forEach((f,i)=>marimba(f,t+i*.085,.20,.065));
   if(name==='bloom')chime(880,t+.28,.85,.055);
  }
  else if(name==='constellation'){
   [392,493.88,587.33,783.99,987.77].forEach((f,i)=>chime(f,t+i*.15,1.1,.058));
  }
  else if(/success|complete|win|beacon|celebrate/.test(name)){
   [392,493.88,587.33,783.99,987.77].forEach((f,i)=>{
    marimba(f,t+i*.085,.42,.075);
    chime(f,t+i*.085+.012,.72,.048);
   });
  }
  else if(/dig|sand|dust/.test(name)){
   air(t,.22,.20,480,920);
   marimba(220,t,.09,.035);
  }
  else if(name==='buddy-hello'){
   air(t,.14,.18,880,410);
   tone(210,t,.18,.088,'triangle',122,master,.012);
   tone(610,t+.012,.12,.024,'sine',360,master,.014);
   tone(300,t+.022,.15,.034,'triangle',182,master,.012);
  }
  else if(/dog|bark|woof/.test(name)){
   tone(215,t,.15,.085,'triangle',125);tone(305,t+.025,.11,.032,'sine',175);
  }
  else if(/ice|ring|slide/.test(name)){
   chime(659.25,t,.32,.06);chime(987.77,t+.04,.30,.032);
  }
  else if(/robot|wake/.test(name)){
   [392,523.25,659.25].forEach((f,i)=>marimba(f,t+i*.08,.26,.065));
  }
  else {
   marimba(440,t,.18,.065);
  }
 };

 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(armed&&!M.muted&&!paused)ctx.resume().catch(()=>{});});
 // A touch release can unlock tablet audio after its initial press was declined.
 document.addEventListener('pointerup',event=>{if(event.pointerType==='touch')resumeIfNeeded();},{capture:true,passive:true});
})(window.MARS);
