
const canonOgg='{{canon.ogg}}';
'use strict';
let audio,master,wind,rainBus,rumble,trainPan,music,enabled=!prefs.muted,lastJoint=-1;
function unlockAudio(){
 if(enabled&&audio?.state==='suspended')audio.resume().catch(()=>{})
}
function tone(hz,vol,duration,delay=0,kind='sine',bus=master){
 if(!enabled||audio?.state!=='running')return;
 const start=audio.currentTime+delay,s=audio.createOscillator(),g=audio.createGain();
 s.type=kind;s.frequency.value=hz;s.connect(g).connect(bus);
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol,start+.012);
 g.gain.exponentialRampToValueAtTime(.0001,start+duration);s.start(start);s.stop(start+duration+.02)
}
// Short damped impacts on the rail and distant roof tiles, no constant hiss.
function rainOnMetal(){
 const sr=audio.sampleRate,b=audio.createBuffer(2,11*sr,sr);
 const left=b.getChannelData(0),right=b.getChannelData(1);
 for(let n=0;n<1600;n++){
  const at=floor(Math.random()*b.length),near=n%24===0;
  const freq=(near?950:390)+Math.random()*(near?1250:800);
  const life=near?.012:.006,vol=(.25+Math.random()*.75)*(near?.058:.023);
  const pan=Math.random(),a=Math.sqrt(pan),c=Math.sqrt(1-pan);
  for(let k=0;k<sr*life*5;k++){
   const t=k/sr,phase=tau*freq*t,j=(at+k)%b.length;
   const wave=.62*sin(phase)+.26*sin(phase*1.77)+.12*sin(phase*2.22);
   const v=wave*vol*Math.exp(-t/life)*min(1,t*1900);
   left[j]+=v*a;right[j]+=v*c
  }
 }
 const src=audio.createBufferSource(),g=audio.createGain();
 src.buffer=b;src.loop=true;g.gain.value=0;src.connect(g).connect(ambientBus);src.start();
 return g.gain
}
function airLayer(freq,cutoff,bus){
 const b=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate),d=b.getChannelData(0);
 let pink=0;
 for(let i=0;i<d.length;i++){
  pink=pink*.955+.24*(rand()*2-1);
  d[i]=pink*min(1,i/800,(d.length-1-i)/800)
 }
 const src=audio.createBufferSource(),band=audio.createBiquadFilter(),low=audio.createBiquadFilter(),gain=audio.createGain();
 src.buffer=b;src.loop=true;band.type='bandpass';band.frequency.value=freq;band.Q.value=.86;
 low.type='lowpass';low.frequency.value=cutoff;low.Q.value=-3;
 gain.gain.value=0;src.connect(band).connect(low).connect(gain).connect(bus);src.start();
 return gain.gain
}
let meter,ambientBus,musicBus;
const player=(()=>{
 const tracks=[],errors=[];
 let track=null,offset=0,origin=0,envelope=null;
 function stop(){
  if(!music)return;
  const src=music,amp=envelope,now=audio.currentTime;
  amp.gain.cancelScheduledValues(now);
  amp.gain.setValueAtTime(amp.gain.value,now);
  amp.gain.linearRampToValueAtTime(0,now+.033);
  src.onended=()=>{src.disconnect();amp.disconnect()};
  src.stop(now+.039);music=null
 }
 function select(canon){
  prefs.canon=canon;preferences.save();
  stop();
  track=tracks[+canon];offset=0;cue(0)
 }
 function position(){
  return music?(offset+audio.currentTime-origin)%track.duration:offset
 }
 function cue(seconds){
  if(!track)return;
  offset=Math.max(0,seconds)%track.duration;
  stop();
  if(prefs.paused)return;
  music=audio.createBufferSource();music.buffer=track;music.loop=true;
  origin=audio.currentTime;
  envelope=audio.createGain();
  envelope.gain.setValueAtTime(0,origin);
  envelope.gain.linearRampToValueAtTime(1,origin+.043);
  music.connect(envelope).connect(meter);music.start(origin,offset)
 }
 function toggle(){
  if(!track)return;
  prefs.paused=!prefs.paused;preferences.save();cue(position())
 }
 return {position,toggle,cue,select,
  load(buffer,i){tracks[i]=buffer;if(+prefs.canon===i){track=buffer;cue(0)}},
  fail(i){errors[i]=true},
  get length(){return track?.duration||0},get failed(){return !!errors[+prefs.canon]||!audio}}
})();
let lastAmbient=-1,lastMusic=-1;
function mixAudio(){
 if(!ambientBus)return;
 const now=audio.currentTime;
 const volume=.0072*prefs.volume*(1-.56*daily.late)*(focusClock.phase==='work'?.66:1);
 const ambience=prefs.ambience*(daily.sleeping?.48:1);
 if(lastAmbient!==ambience){
  lastAmbient=ambience;ambientBus.gain.setTargetAtTime(.01*lastAmbient,now,daily.sleeping?.6:.18)
 }
 if(abs(lastMusic-volume)>.0001||(!volume&&lastMusic)){
  lastMusic=volume;musicBus.gain.setTargetAtTime(volume,now,.14)
 }
}
const levels=new Uint8Array(64);
function musicPulse(){
 if(!music||!prefs.volume||!meter||!enabled||audio.state!=='running')return 0;
 meter.getByteFrequencyData(levels);
 return smooth(38,171,(levels[1]+levels[2]+levels[3])/3)
}
function distantHorn(side){
 if(!enabled||audio?.state!=='running'||twilight>.65)return;
 const pan=audio.createStereoPanner();pan.pan.value=side*.63;pan.connect(ambientBus);
 tone(389,.014,.34,0,'sine',pan);tone(488,.009,.32,.014,'sine',pan);
 setTimeout(()=>pan.disconnect(),1000)
}
function setupAudio(){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context){enabled=false;return}
 audio=new Context();master=audio.createGain();master.gain.value=enabled?.62:0;master.connect(audio.destination);
 ambientBus=audio.createGain();ambientBus.connect(master);
 musicBus=audio.createGain();musicBus.gain.value=0;musicBus.connect(master);
 meter=audio.createAnalyser();meter.fftSize=512;meter.smoothingTimeConstant=.64;
 meter.connect(musicBus);mixAudio();
 trainPan=audio.createStereoPanner();trainPan.connect(ambientBus);
 rainBus=rainOnMetal();wind=airLayer(278,495,ambientBus);rumble=airLayer(130,310,trainPan);
 for(const event of ['pointerdown','pointerup','keydown','touchend','click'])
  window.addEventListener(event,unlockAudio,{capture:true,passive:true});
 unlockAudio();
 for(const [i,data] of [pianoOgg,canonOgg].entries()){
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  audio.decodeAudioData(bytes.buffer).then(buffer=>player.load(buffer,i)).catch(()=>{player.fail(i);console.warn('背景音乐无法解码',i)})
 }
}

// Distant shells. Store just a few mono impulses, then pan each burst at
// playback. Use a private noise stream so the street and sky stay unchanged.
const fireworksAudio=(()=>{
 const clips=[];
 function makeClip(kind){
  const rate=24000;
  const clip=audio.createBuffer(1,rate*2,rate);
  const samples=clip.getChannelData(0);
  let seed=5197+673*kind;
  const noise=()=>2*((seed=seed*16807%2147483647)/2147483647)-1;
  // Low, broad pressure wave and a shorter, brighter crack. Reflections
  // arrive from the other buildings over the next half second.
  let bass=0,mid=0,air=0,dc=0,peak=0;
  for(let i=0;i<samples.length;i++){
   const t=i/rate,n=noise();
   air+=.43*(n-air);mid+=.107*(air-mid);bass+=.029*(mid-bass);dc+=.012*(bass-dc);
   const attack=min(1,t*420),fade=min(1,(2-t)*7);
   const crack=(air-mid)*.49*Math.exp(-t*33);
   const thump=(mid-bass)*1.37*Math.exp(-t*10.4);
   const roll=(bass-dc)*3.68*Math.exp(-t*2.66);
   samples[i]=attack*fade*(crack+thump+roll)
  }
  for(const delay of [.118,.24,.352,.515]){
   const offset=Math.round(rate*(delay+.025*noise()));
   let echo=0;
   for(let i=offset;i<samples.length;i++){
    echo+=.17*(samples[i-offset]-echo);
    samples[i]+=echo*.32*Math.exp(-delay*2.6)*min(1,(samples.length-i)/1500)
   }
  }
  // Scattered secondary pops, with fewer on the soft gold shells.
  for(let k=0;k<9+kind*9;k++){
   const offset=floor(rate*(.13+1.01*abs(noise()))),volume=.085+noise()*.051;
   let v=0;
   for(let j=0;j<1200;j++){
    v+=.57*(noise()-v);
    samples[offset+j]+=v*volume*min(1,j/9)*Math.exp(-j/184)
   }
  }
  for(const v of samples)peak=max(peak,abs(v));
  for(let i=0;i<samples.length;i++)samples[i]/=peak;
  return clip
 }
 function sound(shell,u){
  if(shell.heard||u<.18+.36*abs(shell.x))return;
  shell.heard=true;
  if(!enabled||audio?.state!=='running')return;
  const src=audio.createBufferSource(),pan=audio.createStereoPanner(),amp=audio.createGain();
  const strength=clamp((shell.span-3.4)/2.6,0,1);
  src.buffer=clips[shell.kind]??=makeClip(shell.kind);
  src.playbackRate.value=1.13-.24*strength+.06*sin(shell.at*7);
  pan.pan.value=clamp(shell.x*1.51,-.68,.68);
  amp.gain.value=(.24+.118*strength)*(shell.at>51?.85:1);
  src.connect(amp).connect(pan).connect(ambientBus?.context===audio?ambientBus:master);
  src.onended=()=>{src.disconnect();amp.disconnect();pan.disconnect()};
  src.start()
 }
 return sound
})();
function outdoorAudio(t){
 if(!enabled||audio?.state!=='running')return;
 mixAudio();
 const now=audio.currentTime,x=train.position.x-7.785;
 const nearby=train.visible?1-smooth(3,19,abs(x)):0,joint=Math.floor((train.position.x+5)/2.595);
 rainBus.setTargetAtTime(shared.rain.value*.86,now,.17);
 wind.setTargetAtTime(.034+shared.rain.value*.016+.035*guest.hairMotion.gust(t),now,.17);
 trainPan.pan.setTargetAtTime(clamp(x/18,-.85,.85),now,.15);
 rumble.setTargetAtTime(.19*nearby,now,.19);
 if(joint!==lastJoint&&nearby>.1){
  for(const delay of [0,.106]){
   tone(135,.037*nearby,.133,delay,'triangle',trainPan);
   tone(389,.009*nearby,.065,delay+.004,'sine',trainPan)
  }
 }
 lastJoint=joint
}

