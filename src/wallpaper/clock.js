
let night=prefs.night,twilight=+night;
function toggleTime(){
 prefs.realTime=false;
 festival.manualTime();night=!night;
 prefs.night=night;preferences.save();
 for(const [hz,vol,dt] of [[1130,.032,0],[1700,.009,0],[945,.02,.11]])tone(hz,vol,.62,dt)
}
const glints=[];
const lightHalo=paint('whiteHalo',32,32,'#000',(r,d)=>{
 for(let i=16;i>0;i--)d(16,16,i,'rgba(255,255,255,.064)')
});
function lightPool(parent,x,y,z,size,rgb,opacity){
 const s=new T.Sprite(new T.SpriteMaterial({map:lightHalo,color:rgb,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
 s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);glints.push({s,opacity})
}
for(const x of [-4.5,3.9,9.2])lightPool(scene,x-.858,.53,-12.153,1.42,0xffda92,.55);
lightPool(scene,5.94,.1,-12.14,1.74,0xff7743,.44);
lightPool(train,2.72,-.796,.69,1.89,0xffe09c,.67);
for(const car of cars){
 lightPool(car,car.userData.nose,.276,.337,.86,0xffcc86,.56);
 lightPool(car,-car.userData.nose,.283,.328,.46,0xff4e36,.33)
}
const surfacesByLight=[];
for(const item of propsOnRail)item.traverse(o=>{
 if(o.material&&o!==screen)surfacesByLight.push([o.material,o.material.color.clone()])
});
function updateTime(dt,t){
 twilight=clamp(twilight+(night?1:-1)*dt/1.72,0,1);
 const k=shared.dark.value=smooth(0,1,twilight);
 for(const {s,opacity} of glints)s.material.opacity=opacity*(.12+.88*max(k,shared.rain.value*.72));
 for(const [material,base] of surfacesByLight)
  material.color.setRGB(base.r*(1-.51*k),base.g*(1-.396*k),base.b*(1-.196*k));
}


// Reserve the long gap in the far lane. Start and finish off camera, even
// on wide monitors. No timers run while Wallpaper Engine has paused the scene.
const rescue=(()=>{
 const lights=[];
 for(const x of [-.64,-.315,.937]){
  const lamp=part(ambulance,x,.81,.323,.184,.077,.032,0xff2639);
  const glow=new T.Sprite(new T.SpriteMaterial({map:lightHalo,color:0xff2535,
   depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
  glow.position.set(x,.822,.362);ambulance.add(glow);lights.push({lamp,glow})
 }
 lightPool(ambulance,-1.03,.265,.345,1.16,0xffefc3,.69);
 let cycle=1+floor(Math.random()*2),pass=-1;
 function update(current,phase){
  if(current>cycle)cycle=current+4+floor(Math.random()*5);
  if(current===cycle&&phase<=1&&!daily.sleeping)pass=current;
  ambulance.visible=current===pass&&phase>1&&phase<12;
  const light=shared.beacon.value;
  if(!ambulance.visible){light.set(0,0);return}
  const u=phase/12;
  const gap=ambulance.userData.start-36*(u-sin(tau*u)/tau);
  const x=ambulance.position.x=clamp((6.42-phase)*3.56,gap-3.35,gap+3.35);
  const pulse=stillView.matches?.57:.5+.5*cos((phase-6.42)*tau*1.36);
  const strength=.25+.75*pulse*pulse;
  for(const [i,{lamp,glow}] of lights.entries()){
   const k=i===2?.22+.78*(1-pulse)**2:strength;
   lamp.material.color.setRGB(1,.035+.53*k*k,.065+.18*k);
   glow.material.opacity=k*.89;glow.scale.setScalar(.63+.84*k)
  }
  light.set(x,strength*(1-smooth(6,11,abs(x))))
 }
 return {update}
})();

