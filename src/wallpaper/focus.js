
// Persist absolute deadlines so throttling, suspension and reloads cannot stretch a session.
const focusClock=(()=>{
 const key='balcony.focus.1',cfg={minutes:25,rest:5,rounds:4,auto:false,chime:true};
 const isolated=!!document.getElementById('paintStudio')||document.documentElement.hasAttribute('data-holiday-preview');
 let phase='idle',round=1,until=0,remaining=0,signal=0,place=0;
 const bounded=(x,a,b,f)=>Number.isInteger(x)&&x>=a&&x<=b?x:f;
 try{
  const x=!isolated&&JSON.parse(localStorage.getItem(key));
  if(x){
   cfg.minutes=bounded(x.minutes,1,120,25);cfg.rest=bounded(x.rest,1,30,5);
   cfg.rounds=bounded(x.rounds,1,8,4);cfg.auto=x.auto===true;cfg.chime=x.chime!==false;
   if(['work','break','ready'].includes(x.phase)){
    round=bounded(x.round,1,cfg.rounds,1);
    until=bounded(x.until,0,Number.MAX_SAFE_INTEGER,0);
    remaining=bounded(x.remaining,0,7200000,0);
    if(until||remaining||x.phase==='ready')phase=x.phase
   }
  }
 }catch{}
 function save(){
  if(isolated)return;
  try{localStorage.setItem(key,JSON.stringify({...cfg,phase,round,until,remaining}))}catch{}
 }
 function begin(at,next){
  phase=next;remaining=0;until=at+60000*(next==='work'?cfg.minutes:cfg.rest)
 }
 function start(){
  if(phase==='idle')round=1;
  else if(phase==='ready')round++;
  else return;
  begin(Date.now(),'work');place++;signal=0;save()
 }
 function stop(){phase='idle';until=remaining=signal=0;save()}
 function update(){
  const now=Date.now();
  if(!until||now<until)return;
  // Catch up only the elapsed phases. Never stack notifications after a long sleep.
  let finished;
  while(until&&now>=until){
   finished=phase;
   if(phase==='work'){
    if(round<cfg.rounds)begin(until,'break');
    else {until=0;phase='idle'}
   }else if(cfg.auto){round++;begin(until,'work')}
   else{phase='ready';until=0}
  }
  signal=(finished==='work'?1:-1)*(now+5500);
  if(cfg.chime){tone(660,.031,.55,0);tone(880,.022,.72,.26)}
  save()
 }
 function pause(){
  update();
  if(phase==='idle'||phase==='ready')return;
  if(until){remaining=Math.max(1,until-Date.now());until=0}
  else{until=Date.now()+remaining;remaining=0}
  save()
 }
 return {cfg,save,start,pause,stop,update,get phase(){return phase},get round(){return round},
  get paused(){return !!remaining},get place(){return place},
  get alert(){return Math.max(0,(signal-Date.now())/1000)},
  get quiet(){return phase==='work'||signal>Date.now()},
  get fraction(){
   const ms=until?until-Date.now():remaining;
   return Math.min(1,Math.max(0,ms/(60000*(phase==='work'?cfg.minutes:cfg.rest))))
  }}
})();

