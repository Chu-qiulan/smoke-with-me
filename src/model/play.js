'use strict';
function eyeHeight(){
 const v=modelEdit.current;
 return 1.314+modelEdit.headOffset-.005*(3+v.eyeY)*v.head/100*resident.root.scale.y
}
const home=[-.612,eyeHeight(),.83,.451,-.086],keys=new Set(),pos=cam.position;
let yaw,pitch,drag=null,elapsed=0,gait=0,opened=false,fanOn=true,night=false,lightOn=false,channel=1,auto=false,tourTime=0,crouch=false,focus=null,hidden=false;
function pose(a){pos.set(...a);yaw=a[3];pitch=a[4]}
pose(home);
bakeSun();addDust();
let audio,master,hum,rumble,staticNoise,wind,music,musicGain,enabled=true;
function noise(freq,q,gain){
 let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=rand()*2-1;
 let src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
 src.buffer=b;src.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=gain;
 src.connect(f).connect(g).connect(master);src.start();return g.gain
}
function tone(hz,vol,duration,delay=0,kind='sine'){
 if(!enabled||audio.state!=='running')return;
 const start=audio.currentTime+delay,s=audio.createOscillator(),g=audio.createGain();
 s.type=kind;s.frequency.value=hz;s.connect(g).connect(master);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+duration);s.start(start);s.stop(start+duration+.02)
}
// Start as soon as autoplay is allowed. A blocked context waits for a real gesture.
function unlockAudio(){
 if(enabled&&audio&&audio.state!=='running')audio.resume().catch(()=>{})
}
function syncSound(){
 const blocked=enabled&&audio?.state!=='running';
 $('sound').textContent=blocked?'开启声音':enabled?'静音':'开启声音';
 $('sound').title=blocked?'点击或按键开始播放':'M　切换配乐和环境音';
}
function setupAudio(){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context){enabled=false;$('sound').disabled=true;$('sound').textContent='声音不可用';return}
 audio=new Context();
 master=audio.createGain();master.gain.value=.62;master.connect(audio.destination);
 hum=noise(115,2,.18);rumble=noise(226,.58,0);staticNoise=noise(3200,.56,0);wind=noise(748,.31,.05);
 musicGain=audio.createGain();musicGain.gain.value=0;musicGain.connect(master);
 audio.addEventListener('statechange',syncSound);
 for(const event of ['pointerdown','pointerup','keydown','touchend','click']){
  window.addEventListener(event,e=>{if(e.target!==$('sound')&&e.code!=='KeyM')unlockAudio()},{capture:true,passive:true})
 }
 syncSound();unlockAudio();
 const bytes=Uint8Array.from(atob(pianoOgg),c=>c.charCodeAt(0));
 audio.decodeAudioData(bytes.buffer).then(buffer=>{
  music=audio.createBufferSource();music.buffer=buffer;music.loop=true;music.connect(musicGain);
  musicGain.gain.setTargetAtTime(.72,audio.currentTime,.55);music.start()
 }).catch(()=>{console.warn('钢琴配乐无法解码，保留环境声音')})
}
function sound(){
 if(!audio)return;
 if(enabled&&audio.state!=='running'){unlockAudio();return}
 enabled=!enabled;
 if(enabled)unlockAudio();
 master.gain.setTargetAtTime(enabled?(studio.on?.28:.62):0,audio.currentTime,.04);
 syncSound()
}
function chime(){tone(1591,.048,2.7);tone(2229,.022,1.4);tone(3180,.008,1.03)}
function audioFrame(t,dt){
 if(!enabled||audio.state!=='running')return;
 hum.value=fanOn?.24:.06;staticNoise.value=channel===2?.096:0;wind.value=(pos.z<-3.47?.15:opened?.073:.036)*(1+.22*sin(t));
 let trainLevel=max(0,1-abs(train.position.x-7)/19);
 rumble.value=trainLevel*(opened?.51:.29);
 if(floor(t/9)>floor((t-dt)/9))chime();
 if(floor((t+4)/21)>floor((t+4-dt)/21)){tone(447,.047,2);tone(669,.021,2)}
 if(!music&&channel===1&&floor(t*1.52)>floor((t-dt)*1.52)){
 let n=floor(t*1.52)%16,k=[0,7,12,14,16,0,7,0,-3,4,9,12,11,7,4,0][n];
 if(k||n===0)tone(220*pow(2,k/12),.032/(1+pos.distanceTo(tvPos)*.41),1.36,0,'triangle')
 }
}
function toggleNight(){night=!night;$('night').textContent=night?'黄昏':'入夜';$('stamp').innerHTML='AUG. 17 &nbsp; '+(night?'20:13':'18:42')}
function toggleLight(){lightOn=!lightOn;$('light').textContent=lightOn?'关灯':'开灯';tone(553,.047,.075,0,'square')}
function toggleDoor(){opened=!opened;tone(184,.079,.38,0,'triangle');tone(117,.061,.23,.44)}
const tvPos=new T.Vector3(1.6,1.1,-2.03);
const targets=[
 [new T.Vector3(.626,1.163,-1.462),.441,3.45,()=> '和'+cast[I]+'打招呼',()=>{resident.greet(elapsed);tone(659,.04,.46);tone(988,.031,.56,.131)}],
 [tvPos,.57,2.4,()=>['打开电视','切换频道','关闭电视'][channel],()=>{channel=(channel+1)%3;tone(267,.058,.11)}],
 [new T.Vector3(-.932,.588,-2.66),.391,2.07,()=>fanOn?'关电扇':'开电扇',()=>{fanOn=!fanOn;tone(344,.061,.078)}],
 [new T.Vector3(-.42,1.14,-3.42),.874,2.29,()=>opened?'关上阳台门':'拉开阳台门',()=>{if(abs(pos.z+3.424)>.218||!opened)toggleDoor()}],
 [new T.Vector3(.38,1.92,-.25),.31,2.38,()=>lightOn?'关灯':'开灯',toggleLight],
 [new T.Vector3(.42,.44,-.062),.281,1.88,()=>'使用遥控器',()=>{channel=(channel+1)%3;tone(464,.06,.093)}]
];
function interact(){if(auto){endTour();return}if(focus)focus[4]();else toggleLight()}
function promptAction(){
 targets[0][0].y=1.163+modelEdit.headOffset;
 const dir=cam.getWorldDirection(new T.Vector3());
 let score=100;focus=null;
 for(let item of targets){
 let v=item[0].clone().sub(pos),d=v.length(),k=dir.dot(v);
 if(k>0&&d<item[2]&&d*d-k*k<item[1]*item[1]&&d-k<score){score=d-k;focus=item}
 }
 $('hint').textContent=focus&&!auto?'E　'+(focus===targets[3]&&opened&&abs(pos.z+3.424)<=.218?'退开一步再关门':focus[3]()):''
}
function allowed(x,z){
 if(x< -2.19||x>2.19||z>3.37||z< -5.043)return false;
 if(abs(z+3.437)<.197&&(door.position.x<.534||x< -1.014||x>-.177))return false;
 if(z< -3.57)return !(z< -4.369&&(x<-.774||x>1.363));
 return !solids.some(([a,b,c,d])=>x>a-.162&&x<b+.162&&z>c-.162&&z<d+.162)
}
const held=(...ks)=>ks.some(k=>keys.has(k))?1:0;
function move(dt){
 let f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),g=held('KeyD')-held('KeyA','KeyQ');
 yaw+=(held('ArrowRight')-held('ArrowLeft'))*dt*1.6;
 pitch=max(-1.42,min(1.35,pitch+(held('PageUp')-held('PageDown'))*dt));
 if(f||g){
 let v=(crouch?.844:1.67)*dt/Math.hypot(f,g),x=pos.x+v*(sin(yaw)*f+cos(yaw)*g),z=pos.z+v*(-cos(yaw)*f+sin(yaw)*g);
 let a=pos.x,b=pos.z;
 if(allowed(x,b))pos.x=x;if(allowed(pos.x,z))pos.z=z;
 let last=gait;gait+=Math.hypot(pos.x-a,pos.z-b)*10;
 if(floor(gait/tau)>floor(last/tau))tone(102,.041,.154,0,'triangle')
 }
 pos.y+=((crouch?.794:home[1])+.021*sin(gait)*(f||g?1:0)-pos.y)*min(dt*10,1)
}
// Slow dolly shots, cut on the view direction. Interrupt anywhere to take control.
const shots=[
 [7,home,[-.145,home[1],.275,.425,-.096]],
 [5,[-.49,home[1]-.04,-.972,1.157,-.11],[-.263,home[1],-1.055,1.138,-.06]],
 [5,[-1.082,.911,-.052,1.388,-.328],[-.493,.797,.296,1.031,-.287]],
 [6,[.293,1.205,-1.991,1.47,-.07],[.723,1.121,-2.02,1.564,-.006]],
 [5,[.016,1.31,-1.647,-1.036,-.357],[-.358,1.158,-1.758,-.919,-.247]],
 [7,[-.358,1.31,-2.071,.031,-.046],[-.437,1.398,-4.539,.312,.024]],
 [5,[-.437,1.398,-4.539,.312,.024],[-.663,1.456,-4.689,-.134,.084]],
 [7,[-.621,1.51,-3.945,3.08,-.132],[-.542,1.281,-2.11,3.015,-.147]]
];
function endTour(){if(!auto)return;auto=false;$('tour').textContent='▶ 漫游';$('hud').classList.toggle('hidden',hidden);crouch=pos.y<1}
function tour(){
 if(auto){endTour();return}
 if(!opened)toggleDoor();
 auto=true;tourTime=0;keys.clear();$('hud').classList.add('hidden');$('title').classList.add('hidden')
}
function animateTour(dt){
 if(tourTime<5&&tourTime+dt>=5)resident.greet(elapsed);tourTime+=dt;let t=tourTime;
 for(let [len,a,b] of shots){
 if(t<len){let u=.5-.5*cos(PI*t/len);pose(a.map((v,i)=>v+(b[i]-v)*u));return}
 t-=len
 }
 endTour();pose(home)
}
function reset(){endTour();keys.clear();pose(home);crouch=false}
function active(){endTour();$('title').classList.add('hidden')}
function portrait(){active();keys.clear();pose([-.29,home[1],-1.026,1.127,-.146]);crouch=false;resident.greet(elapsed)}
$('portrait').onclick=portrait;$('tour').onclick=tour;$('night').onclick=toggleNight;$('light').onclick=toggleLight;$('action').onclick=interact;$('sound').onclick=sound;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>$('full').textContent=document.fullscreenElement?'退出全屏':'全屏';
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(studio.on&&e.target.tagName==='INPUT'&&!['Escape','KeyV'].includes(k))return;
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();
 if(e.repeat)return;
 if(evening.on){
  if(k==='Escape'||k==='KeyR')evening.leave();
  if(k==='KeyE'||k==='KeyB')evening.puff();
  if(k==='KeyH')evening.hide();
  if(k==='KeyM')sound();if(k==='KeyN')toggleNight();
  return
 }
 if(k==='KeyV'||(studio.on&&k==='Escape'))return studio.toggle();
 if(studio.on){if(k==='KeyE')studio.greet();if(k==='Space')$('spin').click();return}
 if(k==='KeyB')return evening.start();
 if(k==='Space')return tour();
 if(k==='Escape'){hidden=false;endTour();$('hud').classList.remove('hidden');return}
 active();keys.add(k);
 if(k==='KeyF')portrait();if(k==='KeyH')$('hud').classList.toggle('hidden',hidden=!hidden);
 if(k==='KeyE')interact();if(k==='KeyC')crouch=!crouch;if(k==='KeyR')reset();
 if(k==='KeyN')toggleNight();if(k==='KeyL')toggleLight();if(k==='KeyM')sound()
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();drag=null});
canvas.onpointerdown=e=>{if(evening.on)return;active();canvas.setPointerCapture(e.pointerId);if(vertexEdit.down(e)){drag=null;return}drag=[e.clientX,e.clientY,e.pointerId]};
canvas.onpointermove=e=>{if(vertexEdit.move(e))return;if(!drag||e.pointerId!==drag[2])return;
 if(studio.on){studio.drag(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY,e.pointerId];return}
 yaw+=(e.clientX-drag[0])*.0047;pitch=min(1.35,max(-1.42,pitch-(e.clientY-drag[1])*.0047));drag=[e.clientX,e.clientY,e.pointerId]};
canvas.onlostpointercapture=()=>drag=null;
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{active();b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.k)
}
setupAudio();
let last=0;
function tick(ms){
 requestAnimationFrame(tick);
 if(ms-last<23)return;
 const dt=min(.085,(ms-last)*.001);last=ms;elapsed+=dt;
 if(elapsed>7)$('title').classList.add('hidden');
 if(studio.on)return studio.frame(elapsed,dt);
 home[1]=shots[0][2][1]=shots[1][2][1]=eyeHeight();
 shots[1][1][1]=home[1]-.04;
 if(evening.on)evening.update(dt);else if(auto)animateTour(dt);else move(dt);
 cam.rotation.set(pitch,-yaw,0,'YXZ');
 shared.time.value=elapsed;shared.dark.value+=(+night-shared.dark.value)*min(1,dt*2.5);shared.lamp.value=+lightOn;shared.tv.value=channel;
 door.position.x+=((opened?.66:-.7)-door.position.x)*min(1,dt*7);
 if(fanOn)rotor.rotation.z+=dt*15;
 bell.rotation.z=(.15+.19*opened)*sin(elapsed*2.41)*cos(elapsed*.48);
 train.position.x=((elapsed+2.5)%21)*3.46-18;
 if(evening.on)evening.animate(dt);else{resident.animate(elapsed,dt);studio.preview(elapsed,dt);promptAction()}
 try{studio.deform();audioFrame(elapsed,dt);hairMotion.draw(dt,elapsed,evening.wind)}finally{studio.restorePreview()}
}
requestAnimationFrame(tick);

if(!studio.on)studio.toggle();
if(location.hash==='#mesh'){
 $('tabs').lastElementChild.click();
 $('region').value='上衣';$('region').dispatchEvent(new Event('change'))
}
const sel=document.createElement('select');
sel.id='castSelect';sel.setAttribute('aria-label','选择人物');
cast.forEach((n,i)=>sel.add(new Option(n,i,false,i===I)));sel.onchange=()=>{tuning.commit();location.search='?c='+sel.value};document.body.append(sel);
$('line').dataset.speaker=cast[I];$('invite').title='B　和'+cast[I]+'去阳台';
if(I!==5)document.querySelectorAll('body *').forEach(e=>{if(!e.children.length&&e.tagName!=='SCRIPT'&&e.textContent.includes('雅尼子'))e.textContent=e.textContent.replaceAll('佐藤雅尼子',cast[I]).replaceAll('雅尼子',cast[I])});

$('title').lastChild.textContent='203 号室 · '+cast[I];
