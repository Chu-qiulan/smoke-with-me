
'use strict';
const preferences=(()=>{
 const key='balcony.preferences.1';
 const isolated=!!document.getElementById('paintStudio')||document.documentElement.hasAttribute('data-holiday-preview');
 const values={character:5,night:false,weather:0,look:0,season:0,ambience:100,volume:100,parallax:100,automatic:false,realTime:false,sleep:false,autoSleep:false,paused:false,canon:false,muted:false};
 // Keep the original key for the interaction buttons on existing installations.
 Object.assign(values,{propMode:0,partner:-1,visitRate:1,arrivals:1});
 const limits={propMode:2,partner:6,visitRate:3,arrivals:3,character:5,look:5,season:4,weather:3,parallax:150,ambience:100,volume:100};
 // Live scenes recompute the environment, keeping audio, camera and sleep preferences.
 function snapshot(v){
  const {character,automatic,realTime,canon,paused,volume,muted,ambience,parallax,sleep,autoSleep}=v;
  if(automatic!==true&&realTime!==true)return v;
  const live={propMode:v.propMode??0,character,automatic,realTime,canon,paused,volume,muted,ambience,parallax,sleep,autoSleep};
  if(v.partner>=0||v.visitRate!==1){live.partner=v.partner;live.visitRate=v.visitRate}
  if(v.partner===6||v.arrivals!==1)live.arrivals=v.arrivals;
  return live
 }
 try{
  const cached=isolated?{}:snapshot(JSON.parse(localStorage.getItem(key)||'{}'));
  if(cached.partner===7)cached.partner=-1;
  if(cached.character===6)cached.character=cached.partner===5?0:5;
  if(cached.arrivals==null&&cached.partner===6)cached.arrivals=cached.visitRate;
  for(const k of Object.keys(values)){
   const v=cached[k];
   if(typeof v!==typeof values[k])continue;
   if(typeof v==='boolean'||Number.isInteger(v)&&v>=0&&v<=limits[k])values[k]=v
  }
 }catch{}
 if(values.autoSleep)values.sleep=false;
 function save(){
  if(isolated)return;
  try{localStorage.setItem(key,JSON.stringify(snapshot(values)))}catch{}
 }
 function cycleSleep(){
  if(values.autoSleep)values.autoSleep=false;
  else if(values.sleep){values.sleep=false;values.autoSleep=true}
  else values.sleep=true;
  save()
 }
 return {values,save,cycleSleep}
})();
const prefs=preferences.values;
const daily=(()=>{
 let minute=-1,weatherSlot=-1,first=true,season=0,late=0,hour=0,label='',light=0;
 // Use the local clock even when the sky is set manually.
 function sleeping(){return !focusClock.quiet&&(prefs.autoSleep?hour<6:prefs.sleep)}
 // Seasonal rotation is local and deterministic across wallpaper restarts.
 function sync(dt,force=false){
  const stamp=floor(Date.now()/60000),slot=floor(stamp/30);
  if(force||stamp!==minute){
   minute=stamp;
   const date=new Date(stamp*60000),month=date.getMonth()+1;
   hour=date.getHours()+date.getMinutes()/60;
   label=[date.getHours(),date.getMinutes()].map(v=>String(v).padStart(2,'0')).join(':');
   // Northern hemisphere, meteorological seasons. 0 follows the local date.
   const next=prefs.season||1+floor(((month+9)%12)/3);
   if(prefs.automatic&&(force||weatherSlot!==slot||season!==next)){
    const r=(Math.imul(slot^0x5a43,1640531527)>>>0)/4294967296;
    winter=next===4&&r<.36;
    raining=!winter&&r>[0,.66,.72,.74,.8][next]
   }else if(first&&!prefs.automatic&&prefs.weather){
    winter=prefs.weather===3;raining=prefs.weather===2
   }else if(!prefs.automatic&&season!==next){
    winter=next===4;raining=false
    if(!first&&prefs.weather){prefs.weather=0;preferences.save()}
   }
   season=next;
   if(first){frost=+winter;wet=+raining}
   weatherSlot=slot
  }
  if(prefs.realTime&&!festival.active){
   night=hour<6||hour>=18;
   if(first)twilight=+night
  }
  const day=prefs.realTime&&!night?smooth(6,8,hour)*(1-smooth(16,18,hour)):0;
  const quiet=sleeping()&&!festival.active?1:night&&!festival.active?smooth(1.72,2,hour)*(1-smooth(3.92,4.32,hour)):0;
  light+=(day-light)*(first?1:1-Math.exp(-dt*1.8));
  late+=(quiet-late)*(first?1:1-Math.exp(-dt*.95));
  shared.daylight.value=light;
  first=false
 }
 return {sync,get sleeping(){return sleeping()},get season(){return season},get late(){return late},get clock(){return label}}
})();

