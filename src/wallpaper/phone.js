
'use strict';
const summerFestivalDays=Array.from({length:11},(_,i)=>21+i);
const handset=(()=>{
 const panel=$('handset'),wall=document.createElement('canvas'),ctx=wall.getContext('2d');
 let single=false,handoff=0,progress=0,wanted=false,queued=false,opening=false,showing=false,theme='';
 const ink='#302038',ivory='#fff1cc';
 wall.width=116;wall.height=232;
 // The transparent phone surface moves with the HTML controls, independently
 // of the balcony's PSX drawing resolution.
 const uiScene=new T.Scene(),view=new T.OrthographicCamera(-72,72,128,-128,1,1000);
 const surface=document.createElement('canvas');
 surface.id='phoneView';surface.setAttribute('aria-hidden','true');
 let phoneGPU=null,legacy=false,dirty=true;
 function prepareSurface(){
  if(!phoneGPU&&!legacy){
   try{
    phoneGPU=new T.WebGLRenderer({canvas:surface,alpha:true,antialias:true});
    phoneGPU.setClearColor(0,0);
    panel.prepend(surface);
    surface.addEventListener('webglcontextrestored',()=>{dirty=true})
   }catch(error){
    // Embedded browsers can refuse a second context. Keep the phone usable.
    legacy=true;console.warn('Phone using scene renderer',error)
   }
  }
  const r=panel.getBoundingClientRect();
  if(legacy){
   const k=240/r.height,x=(r.left+r.width/2)*k,y=(r.top+r.height/2)*k;
   view.left=-x;view.right=canvas.clientWidth*k-x;
   view.top=y;view.bottom=y-canvas.clientHeight*k;
   view.updateProjectionMatrix();sizePage(2);
   return
  }
  const h=min(2048,max(1,Math.round(r.height*256/240*(window.devicePixelRatio||1))));
  const w=Math.round(h*9/16);
  if(surface.height!==h||surface.width!==w){
   phoneGPU.setSize(w,h,false);dirty=true
  }
  if(windowPane.visible)sizePage(max(2,Math.ceil(h/512)))
 }
 const model=new T.Group(),keys=new Map();
 view.position.z=500;uiScene.add(model);
 let slide=0,tiltX=0,tiltY=0,aimX=0,aimY=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function textureOf(canvas){
  const map=new T.CanvasTexture(canvas);
  map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false;
  map.colorSpace=T.SRGBColorSpace;
  return map
 }
 function plate(parent,x,y,z,w,h,d,k,front,side,tex){
  const corners=[[-w/2+k,-h/2],[w/2-k,-h/2],[w/2,-h/2+k],[w/2,h/2-k],[w/2-k,h/2],[-w/2+k,h/2],[-w/2,h/2-k],[-w/2,-h/2+k]];
  const shape=new T.Shape(corners.map(([x,y])=>new T.Vector2(x,y)));
  const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
  const {position,uv}=geo.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/w,.5+position.getY(i)/h);
  const m=new T.Mesh(geo,[new T.MeshBasicMaterial({color:front,map:tex||null}),new T.MeshBasicMaterial({color:side})]);
  parent.add(m);m.position.set(x,y,z-d);return m
 }
 plate(model,0,0,-5,122,238,8,14,0x32263f,0x20182c);
 plate(model,0,0,-3,122,237,2,13,0xd5a5a0,0x946f85);
 plate(model,0,0,0,120,235,3,12,0x44334e,0x70546b);
 plate(model,0,0,1,117,232,1,11,0x2b2339,0x614960);
 plate(model,0,112,2,26,3,1,1,0x140f22,0x96798e);
 plate(model,21,112,2,5,5,1,1.4,0x181425,0x775770);
 plate(model,20.5,112.5,2.2,2,2,.2,.5,0x695479,0x473857);
 plate(model,61,44,-4,4,26,6,1,0xa07b8a,0xe8b99e);
 plate(model,-61,63,-4,4,14,6,1,0xa07b8a,0xe8b99e);
 plate(model,0,-2,2,113,219,1,8,0x140e23,0x171221);
 const skyTex=textureOf(wall);
 plate(model,0,-2,2.3,110,216,.3,7,0xffffff,0x161424,skyTex);
 // Raised pads have their own edge, contact shadow and spring travel.
 const home=new T.Group();model.add(home);
 const apps=[['contacts',0x307b79],['smoking',0x99414a],['clockApp',0xad5d38],['weatherApp',0x415c96],
  ['sleepApp',0x525684],['focusApp',0x986040],['cameraApp',0x6455a2],['filterApp',0x7354ae],
  ['musicApp',0x267389],['calendarApp',0x327b89],['settingsApp',0x64708a],['mailApp',0xbc527f]];
 const dots=[-6,6].map(x=>plate(home,x,-65,3,6,6,.6,2,0xffe8ad,0x483359));
 const layout=apps.map(([id,color],i)=>[id,i%2?24:-24,70-47*Math.floor(i%6/2),color,Math.floor(i/6)]);
 layout.push(['prevApps',-34,-65,0x6a517d],['nextApps',34,-65,0x6a517d],['putAway',0,-94,0x6c4864]);
 for(const [id,x,y,tint,sheet] of layout){
  const group=new T.Group(),button=$(id),exit=id==='putAway';
  home.add(group);group.position.set(x,y,3);
  const mini=y===-65,pad=exit?61:mini?22:36,h=exit?17:pad,k=exit?6:5;
  const hit=mini?32:44;
  if(!exit)Object.assign(button.style,{left:(50+(x-hit/2)/1.28)+'%',top:(50-(y+hit/2)/2.4)+'%',width:hit/1.28+'%',height:hit/2.4+'%'});
  const shadow=plate(home,x+1,y-2,2.6,pad+1,h+1,.28,k,0x1e162e,0x1a1324);
  plate(group,0,0,4,pad,h,4,k,exit?0x9d708b:0x302038,tint);
  const canvas=document.createElement('canvas'),map=textureOf(canvas);
  if(exit)plate(group,0,0,4.6,pad-2,h-2,.6,k-1,0x372449,0x241932);
  const face=new T.Mesh(new T.PlaneGeometry(exit?14:pad+1,exit?14:pad+1),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.4}));
  group.add(face);face.position.z=4.9;
  keys.set(id,{group,button,map,face,shadow,sheet,press:0})
 }
 let sheetIndex=0;
 function selectApps(index){
  dirty=true;
  sheetIndex=index;
  for(const k of keys.values()){
   k.group.visible=k.shadow.visible=k.sheet===undefined||k.sheet===index;
   k.button.hidden=!k.group.visible
  }
  dots.forEach((dot,i)=>dot.material[0].color.setHex(i===index?0xffe8ad:0x795987))
 }
 selectApps(0);
 $('nextApps').onclick=$('prevApps').onclick=()=>{selectApps(1-sheetIndex);tone(710,.018,.085)};
 // Both windows live on the model's glass. HTML buttons only provide hit areas.
const mailTitle='smoke with me',version='v2.0',account='@bee_well_';
const pageArt=document.createElement('canvas'),pen=pageArt.getContext('2d');
const pageMap=textureOf(pageArt);
pageMap.minFilter=pageMap.magFilter=T.LinearFilter;
// Preserve the coordinates of the Y2K design and its HTML hit areas.
function sizePage(scale){
 if(pageArt.width===220*scale)return;
 pageMap.dispose();
 pageArt.width=220*scale;pageArt.height=432*scale;
 pen.setTransform(scale,0,0,scale,0,0);
 pageDirty=true
}
const windowPane=plate(model,0,-2,3,110,216,.35,7,0xffffff,0x574577,pageMap);
windowPane.visible=false;
let pageMode='home',pageDirty=true,pageAge=0,lastHighlight='';
$('mailInfo').setAttribute('aria-label',mailTitle+' '+version+', X.com '+account);
let refresh=0;
const options=[['ambience','Ambience',100],['volume','Music',100],['parallax','Parallax',150]];
for(const [i,[key,title,limit]] of options.entries()){
 for(const step of [-10,10]){
  const button=document.createElement('button');
  button.id=key+(step<0?'Down':'Up');
  button.setAttribute('aria-label',title+(step<0?' decrease':' increase'));
  button.className='adjust'+(step>0?' plus':'');button.style.setProperty('--n',i);
  $('adjustments').insertBefore(button,$('realTime'));
  button.onclick=()=>{
   prefs[key]=clamp(prefs[key]+step,0,limit);preferences.save();mixAudio();
   pageDirty=true;tone(540+prefs[key]*4,.014,.087)
  }
 }
}
for(const [id,key] of [['realTime','realTime'],['autoWeather','automatic']]){
 $(id).onclick=()=>{
  prefs[key]=!prefs[key];
  if(!prefs[key]){
   if(key==='automatic')prefs.weather=weatherChoice();
   else prefs.night=festival.sceneNight
  }
  daily.sync(0,true);preferences.save();
  pageDirty=true;tone(prefs[key]?1020:580,.018,.124)
 }
}
$('trackSwitch').onclick=()=>{unlockAudio();prefs.paused=false;player.select(!prefs.canon);pageDirty=true};
$('shareBuds').onclick=()=>{
 if(!seaside.available())return;
 unlockAudio();if(prefs.paused)player.toggle();
 seaside.request=elapsed+14;close()
};
$('playTrack').onclick=()=>{unlockAudio();player.toggle();pageDirty=true};
$('rewind').onclick=()=>{player.cue(player.position()-10);pageDirty=true};
$('forward').onclick=()=>{player.cue(player.position()+10);pageDirty=true};
function drawSettings({rect,text,box,ramp,highlight,dark,white,purple,pink}){
 for(const [i,[key,title,limit]] of options.entries()){
  const y=76+65*i,val=prefs[key];
  box(13,y,193,59,'#f8f6ff',purple);
  text(title,110,y+15,18,dark);
  for(const sign of [-1,1]){
   const id=key+(sign<0?'Down':'Up'),x=sign<0?18:167;
   box(x,y+12,35,36,highlight===id?pink:ramp(y+12,36,white,'#91e8ff','#bbabfa'));
   rect(x+9,y+28,17,4,dark);
   if(sign>0)rect(x+16,y+21,4,18,dark)
  }
  text(val+'%',110,y+34,17,purple,'bold','monospace');
  for(let n=0;n<limit/10;n++)rect(58+n*1050/limit,y+46,floor(1050/limit)-1,6,n*10<val?(n<10?'#6172d4':'#ec64a9'):'#dad1f1')
 }
 for(const [i,id,title,on] of [[0,'realTime','Real Time',prefs.realTime],[1,'autoWeather','Auto Weather',prefs.automatic]]){
  const x=13+i*98,y=273;
  $(id).setAttribute('aria-pressed',String(on));
  box(x,y,95,46,highlight===id?pink:on?'#a4f6e5':'#f6fbff',purple);
  text(title,x+47,y+14,i?13:15,dark);
  const desc=i?(winter?'Snow':raining?'Rain':'Clear'):daily.clock;
  text(on?desc:'OFF',x+47,y+32,15,purple,'bold','monospace')
 }
 box(13,323,193,47,highlight==='propMode'?pink:ramp(323,47,white,'#d5efff','#cdbdfa'),purple);
 text('Props',49,346,17,dark);
 text(['Original','Drinks','None'][prefs.propMode]+'  >',139,346,17,purple)
}
const spectrum=new Uint8Array(256);
function drawPlayer({rect,text,box,ramp,shine,highlight,dark,white,purple,pink}){
 const t=player.position(),length=player.length;
 const running=music&&enabled&&prefs.volume>0&&audio.state==='running';
 if(running)meter.getByteFrequencyData(spectrum);else spectrum.fill(0);
 $('playTrack').setAttribute('aria-label',prefs.paused?'Play':'Pause');
 box(13,77,193,222,'#2b2250');
 // A tiny city sleeve, cut from a 40 x 40 pixel grid.
 box(21,86,89,89,white);
 const p=(x,y,w,h,c)=>rect(26+2*x,91+2*y,2*w,2*h,c);
 if(prefs.canon){
  p(0,0,40,40,ramp(91,80,'#132c61','#756bc0','#ffbaac'));
  for(let n=0;n<22;n++)p(13*n%39,n*n%24,1,1,'#b8feff');
  for(let y=-7;y<=7;y++){
   const w=floor(Math.sqrt(51-y*y));p(13-w,14+y,2*w+1,1,'#fff5dc')
  }
  for(let i=0;i<10;i++){const h=4+i*i%12;p(i*4,40-h,4,h,'#252245')}
  for(let i=0;i<11;i++){
   p(29-i,8+i*2,1+2*i,2,'#201b40');p(29-i,8+i*2,1,2,'#ffc576')
  }
  p(29,3,1,10,'#201b40');p(24,25,10,14,'#201b40');p(26,27,6,7,'#ffeaa1');p(28,27,2,7,'#522860');
 }else{
 p(0,0,40,40,ramp(91,80,'#362d76','#da77a4','#ffbd85','#553885'));
 for(let i=0;i<16;i++)p(i*11%39,i*i%14,1,1,'#ffe4ae');
 for(let y=-6;y<=6;y++){
  const w=floor(Math.sqrt(37-y*y));p(28-w,13+y,2*w+1,1,'#ffedc0')
 }
 for(let i=0;i<8;i++){
  const h=8+i*7%13;
  p(5*i,40-h,5,h,i%2?'#544786':dark);
  for(let j=0;j<3;j++)p(5*i+2,42-h+3*j,1,1,'#ffad7f')
 }
 p(0,33,40,7,'#1d1c40');p(10,18,9,7,'#1d1c40');
 for(let n=0;n<4;n++){p(10,15+n,n+1,1,'#1d1c40');p(18-n,15+n,n+1,1,'#1d1c40')}
 p(11,25,7,9,'#1d1c40');p(10,29,9,4,'#1d1c40');
 p(19,31,5,2,'#1d1c40');p(23,28,2,4,'#1d1c40');
 }
 text(prefs.canon?'02 / 02':'01 / 02',154,99,16,'#91fbea','bold','monospace');
 text(prefs.canon?'D MAJOR':'F MAJOR',154,120,15,'#ffdf95','bold','monospace');
 const status=player.failed?'ERROR':!length?'LOAD':prefs.paused?'PAUSE':!enabled||!prefs.volume?'MUTE':daily.late>.5?'LATE':'LOOP';
 const canShare=seaside.available();
 $('shareBuds').disabled=!canShare;
 box(117,139,77,28,canShare?highlight==='shareBuds'?pink:'#9df6eb':'#e4c7ff');
 text(canShare?'SHARE':status,155,154,15,dark,'bold','monospace');
 text(prefs.canon?'Canon in D':'Forget Me Not',98,192,20,white,'italic bold');
 for(const x of [172,180])for(let k=0;k<7;k++)rect(x+k,185+k,1,14-2*k,'#91fbea');
 $('trackSwitch').setAttribute('aria-label',prefs.canon?'Play Forget Me Not':'Play Canon in D');
 for(let i=0;i<24;i++){
  const start=floor(1.22**i),stop=max(start+1,floor(1.22**(i+1)));
  let peak=0;
  for(let k=start;k<stop;k++)peak=max(peak,spectrum[k]);
  const count=clamp(Math.round((peak-27+i*2)*.043),0,8);
  for(let j=0;j<8;j++)rect(26+i*7,246-j*5,5,4,j>=count?'#443961':j>=6?pink:j>=4?'#fff496':'#64ffd7')
 }
 const fmt=n=>floor(n/60)+':'+String(floor(n)%60).padStart(2,'0');
 rect(25,259,168,5,'#7367a0');rect(25,259,length?168*t/length:0,5,pink);
 text(fmt(t),53,282,16,white,'bold','monospace');
 text(fmt(length),166,282,16,white,'bold','monospace');
 shine(110,281,5,'#86fbe8');
 for(const [id,x,label] of [['rewind',16,'-10'],['playTrack',82,''],['forward',149,'+10']]){
  box(x,311,55,54,highlight===id?'#ff94c3':ramp(311,54,white,id==='playTrack'?pink:'#9ee6ff','#af94e8'));
  if(label)text(label,x+27,339,19,dark,'bold','monospace');
  else if(prefs.paused)for(let i=0;i<19;i++)rect(102+i,326+floor(.61*i),1,25-2*floor(.61*i),dark);
  else for(const a of [100,113])rect(a,327,7,23,dark)
 }
}

// Calendar hit targets use the same coordinates as the glass texture.
const journal=(()=>{
 const months='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
 let month,today,dayStamp=-1;
 function place(el,x,y,w,h){
  Object.assign(el.style,{left:(x+18)/2.56+'%',top:(y+28)/4.8+'%',width:w/2.56+'%',height:h/4.8+'%'})
 }
 function key(id,label,onPress){
  const el=document.createElement('button');
  el.id=id;el.setAttribute('aria-label',label);
  el.onclick=()=>{onPress();pageDirty=true};
  $('calendarPanel').append(el);
  return el
 }
 function cell(day){
  const n=month.getDay()+day-1;
  const rows=Math.ceil((month.getDay()+new Date(month.getFullYear(),month.getMonth()+1,0).getDate())/7);
  const h=143/rows;
  return {x:29+27*(n%7),y:Math.round(151+(floor(n/7)+.5)*h),h}
 }
 function goToday(){showMonth(new Date(today.getFullYear(),today.getMonth(),1))}
 for(const dir of [-1,1]){
  const side=dir<0?'prev':'next',label=dir<0?'Previous':'Next';
  const el=key(side+'Month',label+' month',()=>showMonth(new Date(month.getFullYear(),month.getMonth()+dir,1)));
  place(el,dir<0?11:160,74,49,46)
 }
 place(key('goToday','Today',goToday),61,74,98,46);
 const labels=['Auto','Spring','Summer','Autumn','Winter'];
 const choices=labels.map((name,i)=>{
  const el=key('season'+name,i?name:'Follow local date',()=>{
   prefs.season=i;preferences.save();daily.sync(0,true);markSeason()
  });
  place(el,12+i*39,321,39,50);return el
 });
 function markSeason(){
  choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(prefs.season===i)))
 }
 const holidays=[[1,14,'Valentine'],...summerFestivalDays.map(d=>[7,d,'Summer Festival']),[9,31,'Halloween'],[11,24,'Christmas Eve'],[11,25,'Christmas Day'],[0,1,'New Year fireworks']].map(([m,d,name])=>{
  const el=key('holiday'+(m+1)+'_'+d,'Play '+name,()=>{
   if(!wanted||month.getMonth()!==m)return;
   close();
   festival.replay(new Date(month.getFullYear(),m,d))
  });
  return {m,d,el}
 });
 function showMonth(date){
  month=date;
  for(const {m,d,el} of holidays){
   el.hidden=m!==month.getMonth();
   if(el.hidden)continue;
   const {x,y,h}=cell(d);
   place(el,x-13.5,y-h/2,27,h)
  }
 }
 function checkDate(){
  const stamp=floor(Date.now()/1000);
  if(stamp===dayStamp)return;
  dayStamp=stamp;
  const current=new Date(Date.now());
  if(today?.toDateString()===current.toDateString())return;
  const live=today&&month&&month.getFullYear()===today.getFullYear()&&month.getMonth()===today.getMonth();
  today=current;if(live)goToday();pageDirty=true
 }
 function open(mode){
  $('calendarPanel').hidden=mode!=='calendar';
  if(mode==='calendar'){checkDate();goToday();markSeason()}
 }
 function paint({rect,text,box,highlight,dark,white,purple,pink}){
  const mint='#91ffe0',berry='#a52a6a';
  function button(id,s,x,w,fill,size){
   box(x,78,w,37,highlight===id?mint:fill,purple);
   text(s,x+w/2,97,size,dark)
  }
  const m=month.getMonth(),year=month.getFullYear(),offset=month.getDay();
  const days=new Date(year,m+1,0).getDate(),current=m===today.getMonth()&&year===today.getFullYear();
  button('prevMonth','<',14,42,'#b6ebff',24);
  button('nextMonth','>',164,42,'#b6ebff',24);
  button('goToday',months[m]+' '+year,59,102,'#ffd2e9',18);
  box(13,122,194,175,white,purple);
  for(let i=0;i<7;i++)text('SMTWTFS'[i],29+27*i,136,15,i%6?purple:berry);
  rect(18,148,184,2,'#d7caf3');
  for(let i=1;i<=days;i++){
   const {x,y,h}=cell(i),col=(offset+i-1)%7;
   if(!col&&i>1)rect(18,Math.round(y-h/2),184,1,'#e5def7');
   const event=holidays.find(e=>e.m===m&&e.d===i);
   const now=current&&i===today.getDate();
   if(event)box(x-13,y-11,26,22,highlight===event.el.id?mint:pink,berry);
   else if(now)box(x-13,y-11,26,22,dark,purple);
   text(i,x,y+1,16,now&&!event?white:dark);
   if(now&&event)rect(x-6,y+8,12,2,dark)
  }
  const title=(prefs.season?'':'AUTO  /  ')+labels[daily.season].toUpperCase();
  text(title,110,312,16,dark,'bold','monospace');
  const colors=['#a4e6f9','#ffb5cf','#ffdf89','#ffb178','#b4dfff'];
  const sprites=[
   ['00011111000','00111111100','00110001100','11011000111','01110000010','00100000100','00000011100','11100011011','00110001100','00111111100','00011111000'],
   ['00001110000','00001110000','01101110110','11111111111','11111211111','01112221110','00011211000','00111111100','01111011110','01110001110','00110001100'],
   ['00000100000','01000100010','00100000100','00011111000','00012221000','11012221011','00012221000','00011111000','00100000100','01000100010','00000100000'],
   ['00000100000','00001110000','01001110010','01111111110','00111111100','11111211111','01111211110','00111211100','01100200110','00000200000','00000200000'],
   ['00000100000','00010101000','01001110010','00100100100','00010101000','11111111111','00010101000','00100100100','01001110010','00010101000','00000100000']
  ];
  choices.forEach((el,i)=>{
   const x=14+i*39,active=i===prefs.season;
   box(x,327,35,39,highlight===el.id?mint:colors[i],active?dark:purple);
   sprites[i].forEach((row,j)=>{for(let k=0;k<row.length;k++)if(row[k]!=='0'){
    rect(x+7+k*2,334+j*2,2,2,row[k]==='2'?white:dark)
   }});
   if(active)rect(x+5,359,25,4,dark)
  })
 }
 return {open,paint,checkDate}
})();

const pairs=(()=>{
 const names=['Imoko','Yaku','Hame','Kansai','Al','Yani'];
 const swatches=['#ebe3f6','#ffdc72','#514b71','#d97e59','#af783f','#93c4b1'];
 const cells=[];
 function add(id,label,x,y,w,h,selected,choose){
  const el=document.createElement('button');
  el.id=id;el.setAttribute('aria-label',label);
  Object.assign(el.style,{left:(x+18)/2.56+'%',top:(y+28)/4.8+'%',width:w/2.56+'%',height:h/4.8+'%'});
  el.onclick=()=>{
   if(!wanted||transition>=0||selected())return;
   const old=prefs.character;
   choose();
   if(old!==prefs.character){pet.reset();transition=0}
   preferences.save();pageDirty=true;tone(760,.023,.14)
  };
  $('pairPanel').append(el);
  cells.push({el,x,y,w,h,label,selected})
 }
 for(const [i,name] of names.entries()){
  add('left'+i,'Left '+name,12,93+i*25,95,25,()=>prefs.character===i,()=>{
   if(prefs.partner===i)prefs.partner=prefs.character;
   prefs.character=i
  });
  add('right'+i,'Right '+name,113,93+i*25,95,25,()=>prefs.partner===i,()=>{
   if(i===prefs.character){
    prefs.character=prefs.partner>=0&&prefs.partner<names.length?prefs.partner:(i+1)%names.length
   }
   prefs.partner=i
  })
 }
 add('solo','Solo',12,245,95,26,()=>prefs.partner===-1,()=>prefs.partner=-1);
 add('randomVisit','Random',113,245,95,26,()=>prefs.partner===6,()=>prefs.partner=6);
 ['Off','Low','Med','High'].forEach((label,i)=>{
  add('arrival'+i,label,12+49*i,292,48,28,()=>prefs.arrivals===i,()=>prefs.arrivals=i);
  add('rate'+i,label,12+49*i,342,48,28,()=>prefs.visitRate===i,()=>prefs.visitRate=i)
 });
 return function paintPairs({rect,text,box,ramp,highlight,dark,white,purple}){
  text('LEFT',59,82,16,dark);text('RIGHT',160,82,16,dark);
  text('RANDOM VISITS',110,282,14,purple);
  text('INTERACTIONS',110,332,14,purple);
  for(const {el,x,y,w,h,label,selected} of cells){
   const on=selected(),name=label.split(' ')[1],i=names.indexOf(name);
   el.setAttribute('aria-pressed',String(on));
   const tint=x===113?'#ffadd9':'#8debe2';
   box(x,y,w,h,on?ramp(y,h,white,tint,tint):highlight===el.id?'#faffbe':'#fffaff',on?dark:'#897dc4');
   if(name){
    const yy=y-1;rect(x+7,yy+9,16,13,dark);
    for(const a of [7,18]){rect(x+a,yy+6,5,5,dark);rect(x+a+1,yy+7,3,5,swatches[i])}
    rect(x+8,yy+10,14,11,swatches[i]);rect(x+10,yy+14,2,3,dark);rect(x+18,yy+14,2,3,dark)
   }
   text(name||label,x+w/2+(name?11:0),y+h/2+1,name?15:16,dark)
  }
 }
})();
const focusPage=(()=>{
 const clock=focusClock,c=clock.cfg,buttons=[];
 function add(id,x,y,w,h,label,fn,active=()=>false,visible=()=>true){
  const el=document.createElement('button');el.id='focus'+id;
  Object.assign(el.style,{left:(x+18)/2.56+'%',top:(y+28)/4.8+'%',width:w/2.56+'%',height:h/4.8+'%'});
  el.onclick=()=>{
   if(!wanted||pageMode!=='focus'||!visible())return;
   fn();clock.save();pageDirty=true;tone(790,.015,.08)
  };
  $('focusPanel').appendChild(el);buttons.push({el,x,y,w,h,label,active,visible})
 }
 const idle=()=>clock.phase==='idle',running=()=>['work','break'].includes(clock.phase);
 const rows=[['minutes','Focus',120],['rest','Break',30],['rounds','Sessions',8]];
 for(const [i,[k,name,limit]] of rows.entries()){
  for(const s of [-1,1])add(k+(s>0?'Up':'Down'),s>0?170:88,[80,168,211][i],36,37,
    ()=>s>0?'+':'−',()=>c[k]=clamp(c[k]+s,1,limit),()=>false,idle);
 }
 [15,25,45,60].forEach((n,i)=>add('Preset'+n,13+i*49,122,46,38,()=>n+'m',()=>c.minutes=n,()=>c.minutes===n,idle));
 add('Auto',13,256,97,42,()=>c.auto?'Auto ON':'Auto OFF',()=>c.auto=!c.auto,()=>c.auto);
 add('Chime',114,256,92,42,()=>c.chime?'Bell ON':'Bell OFF',()=>c.chime=!c.chime,()=>c.chime);
 add('Start',13,309,193,54,()=>'START',()=>{clock.start();close()},()=>true,idle);
 add('Next',13,309,113,54,()=>'NEXT',()=>{clock.start();close()},()=>true,()=>clock.phase==='ready');
 add('Pause',13,309,113,54,()=>clock.paused?'RESUME':'PAUSE',()=>{clock.pause();if(!clock.paused)close()},()=>true,running);
 add('End',130,309,76,54,()=>'END',()=>clock.stop(),()=>false,()=>!idle());
 return ({rect,text,box,ramp,highlight,dark,white,purple,pink})=>{
  if(idle()){
   rows.forEach(([k,name],i)=>{
    const y=[98,186,229][i];
    text(name,49,y,16,dark);text(String(c[k]),147,y,19,purple,'bold','monospace')
   })
  }else{
   box(14,85,192,151,'#352953');
   const status=clock.paused?'PAUSED':clock.phase==='work'?'FOCUS':clock.phase==='break'?'BREAK':'READY';
   text(status,110,126,30,'#9df9dc','bold','monospace');
   text('SESSION  '+clock.round+' / '+c.rounds,110,168,17,white);
   for(let i=0;i<c.rounds;i++)rect(104+(i-(c.rounds-1)/2)*20,198,12,8,i<clock.round?'#ffc581':'#776499')
  }
  for(const {el,x,y,w,h,label,active,visible} of buttons){
   el.hidden=!visible();if(el.hidden)continue;
   const on=active(),s=label(),fill=on?'#7beada':y===309?pink:'#cbbdff';
   box(x,y,w,h,highlight===el.id?'#fffbbd':ramp(y,h,white,fill,fill));
   text(s,x+w/2,y+h/2+1,s.length===1?23:y===309?19:16,dark);
   const row=rows.find(([k])=>el.id.startsWith('focus'+k));
   el.setAttribute('aria-label',row?row[1]+' '+s:s);
   if(y===256)el.setAttribute('aria-pressed',String(on))
  }
 }
})();
let previewTime=0;
const cameraPage=(()=>{
 const panel=$('cameraPanel');
 let note='',flash;
 function add(id,label,x,y,w,h,fn){
  const el=document.createElement('button');
  el.id=id;el.setAttribute('aria-label',label);
  Object.assign(el.style,{left:(x+18)/2.56+'%',top:(y+28)/4.8+'%',width:w/2.56+'%',height:h/4.8+'%'});
  el.onclick=()=>{
   if(!wanted||pageMode!=='camera'||previewTime)return;
   note='';fn();pageDirty=true;tone(730,.022,.1)
  };
  panel.append(el);
  return {el,x,y,w,h}
 }
 const modes=framing.presets.map(p=>add('view'+p.id,p.label,12+99*(p.id%2),76+40*floor(p.id/2),95,37,()=>framing.select(p)));
 const rows=[['zoom','Zoom'],['x','Shift X'],['y','Shift Y']].map(([k,label],i)=>{
  const y=201+i*35;
  const steps=[-1,1].map(s=>add(k+(s<0?'Minus':'Plus'),label+(s<0?' less':' more'),s<0?12:166,y,42,32,()=>framing.adjust(k,s)));
  const slider=document.createElement('input');
  slider.id=k+'Slider';slider.type='range';slider.setAttribute('aria-label',label);
  [slider.min,slider.max]=framing.limits[k];slider.step=1;
  Object.assign(slider.style,{position:'absolute',left:'29%',width:'42%',height:'6.6%',top:(y+28)/4.8+'%',opacity:0,cursor:'ew-resize',touchAction:'none'});
  slider.oninput=()=>{
   if(!wanted||pageMode!=='camera'||previewTime)return;
   note='';framing.select({...framing.active,[k]:slider.valueAsNumber});pageDirty=true
  };
  panel.append(slider);
  return {k,label,y,steps,slider}
 });
 const save=add('saveView','Save current view',12,310,95,32,()=>{
  note=framing.store()?'Saved!':'Session';
  clearTimeout(flash);flash=setTimeout(()=>{note='';pageDirty=true},1300)
 });
 const load=add('loadView','Recall saved view',111,310,95,32,()=>framing.select(framing.saved));
 const preview=add('previewView','Hide phone screen for three seconds',12,346,194,27,()=>{
  previewTime=3;$('handset').style.pointerEvents='none'
 });
 return function draw({rect,text,box,ramp,highlight,dark,white,purple,pink}){
  const active=framing.active;
  function pad(c,selected=false,disabled=false,accent='#b2bcff'){
   const {el,x,y,w,h}=c;
   el.disabled=disabled;
   const tint=selected?'#71ebda':highlight===el.id?'#ffabd5':accent;
   box(x,y,w,h,disabled?'#dfdbeb':ramp(y,h,white,selected?'#befff7':'#f2eaff',tint),disabled?'#978ea9':dark);
   return disabled?'#948ba6':dark
  }
  modes.forEach((c,i)=>{
   const {el,x,y}=c,mode=framing.presets[i],on=active.id===i;
   el.setAttribute('aria-pressed',String(on));pad(c,on);
   const a=x+6,b=y+11;
   rect(a,b,18,14,dark);rect(a+2,b+2,14,10,on?'#ffe4a0':'#acf0ff');
   if(i===3){rect(a,b+2,18,2,dark);rect(a,b+10,18,2,dark)}
   const center=a+(i===4?5:i===5?12:9),r=i===1?4:i===2?1:2;
   rect(center-r,b+7-r,2*r+1,r*2+1,purple);
   rect(center-r-1,b+8+r,2*r+3,2,dark);
   text(mode.label,x+58,y+18,i===1?14:15,dark)
  });
  for(const {k,label,y,steps,slider} of rows){
   const value=active[k],[lo,hi]=framing.limits[k];
   if(slider.valueAsNumber!==value)slider.valueAsNumber=value;
   steps.forEach((c,i)=>{
    const col=pad(c,false,value===(i?hi:lo));
    rect(c.x+13,y+14,16,4,col);if(i)rect(c.x+19,y+8,4,16,col)
   });
   text(label+' '+(k!=='zoom'&&value>0?'+':'')+value+(k==='zoom'?'%':''),110,y+12,15,dark);
   rect(65,y+23,90,3,slider.matches(':focus-visible')?purple:'#a19ac9');
   const pos=65+Math.round((value-lo)*90/(hi-lo));
   rect(pos-3,y+21,7,7,dark);rect(pos-2,y+22,5,5,pink)
  }
  text(note||'Save View',59,326,15,pad(save,false,false,pink));
  text('Recall',158,326,16,pad(load,false,!framing.saved));
  text('Preview  3s',109,359,15,pad(preview,false,false,'#a2eee9'))
 }
})();
function setPage(next){
 dirty=true;
 previewTime=0;panel.style.pointerEvents='';
 const previous=pageMode;
 journal.open(next);
 pageMode=next;pageDirty=true;pageAge=0;
 home.visible=next==='home';windowPane.visible=!home.visible;
 $('phoneHome').hidden=!home.visible;$('phonePage').hidden=home.visible;
 $('lookList').hidden=next!=='looks';$('mailInfo').hidden=next!=='mail';
 $('pairPanel').hidden=next!=='contacts';
 $('focusPanel').hidden=next!=='focus';
 $('cameraPanel').hidden=next!=='camera';
 $('adjustments').hidden=next!=='settings';$('transport').hidden=next!=='music';
 if(showing&&previous!==next&&wanted){
  tone(next==='home'?560:930,.018,.095);
  const dest=next==='home'?({focus:'focusApp',camera:'cameraApp',contacts:'contacts',calendar:'calendarApp',looks:'filterApp',mail:'mailApp',music:'musicApp',settings:'settingsApp'})[previous]
   :next==='looks'?photoLooks.buttonIDs[photoLooks.current]:next==='music'?'playTrack':next==='settings'?'ambienceDown':'pageClose';
  $(dest).focus({preventScroll:true})
 }
}
function displayPage(dt){
 if(!windowPane.visible)return;
 if(previewTime>0){
  previewTime=max(0,previewTime-dt);
  if(!previewTime)panel.style.pointerEvents=''
 }
 pageAge=reduced.matches?1:min(1,pageAge+dt*7);
 windowPane.scale.setScalar(.92+.08*(1-(1-pageAge)**3));
 const button=panel.querySelector('#phonePage button:is(:hover,:focus-visible)');
 const highlight=button?.id||'';
 if(pageMode==='calendar')journal.checkDate();
 if(pageMode==='music'||pageMode==='settings'||pageMode==='focus'){
  refresh-=dt;
  if(refresh<=0){pageDirty=true;refresh=pageMode==='music'?.075:.75}
 }
 if(!pageDirty&&highlight===lastHighlight)return;
 pageDirty=false;lastHighlight=highlight;
 drawPage(highlight);pageMap.needsUpdate=true
}
const previews=[
 ['Original','#554079','#fa936a','#33233e','#fff3bb'],
 ['Warm','#b45176','#ffc885','#66304d','#fff9d1'],
 ['Moody','#313972','#70c6e0','#20234d','#ffdeaf'],
 ['Gold 200','#906641','#ffce66','#44332d','#fff3c2'],
 ['Superia','#227887','#ffc5b0','#143a40','#e6ffdf'],
 ['Acros','#414051','#d9d3c4','#211f29','#fffff3']
];
function drawPage(highlight){
 const g=pen,dark='#373064',purple='#6a59a5',white='#fffaff',pink='#ff83bf';
 const filters=pageMode==='looks';
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 function ramp(y,h,...colors){
  const fill=g.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));return fill
 }
 function box(x,y,w,h,fill,edge=dark){
  rect(x+2,y,w-4,h,edge);rect(x,y+2,w,h-4,edge);
  rect(x+2,y+2,w-4,h-4,fill);rect(x+3,y+2,w-6,2,'#ffffffbd');
  rect(x+2,y+4,2,h-8,'#ffffff88');rect(x+3,y+h-5,w-6,3,'#43307640')
 }
 function text(s,x,y,size,col,style='bold',family='Arial, sans-serif'){
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';
  g.font=style+' '+size+'px '+family;g.fillText(s,x,y)
 }
 function shine(x,y,r,c){
  for(let n=1;n<=r;n++){const w=Math.ceil(r/(n+1));
   rect(x-w+1,y-n+1,w*2-1,2*n-1,c)}
  rect(x-r+1,y-1,r*2-1,2,c)
 }
 function heart(x,y,k,col){
  const rows=[[-3,2],[1,2],[-4,8],[-4,8],[-3,6],[-2,4],[-1,2]];
  rows.forEach(([a,w],i)=>rect(x+a*k,y+(i>0?i-1:i)*k,w*k,k,col))
 }
 // Iridescent desktop, checker corners and orbital trails.
 rect(0,0,220,432,ramp(0,432,'#816add','#83dffc','#d3ccff','#ffa4d6','#8067cd'));
 for(let i=0;i<22;i++)for(let j=i%2;j<44;j+=2)rect(i*10,j*10,10,10,'#ffffff21');
 for(let i=0;i<3;i++){
  g.beginPath();g.ellipse(102,211,106+i*23,205,.54,0,tau);
  g.strokeStyle='#fff3ff91';g.lineWidth=2;g.stroke()
 }
 for(let i=0;i<4;i++)rect(15+i*6,17-3*i,4,3+3*i,white);
 for(let i=0;i<3;i++)shine(91+19*i,13,i===1?8:4,white);
 rect(184,8,20,11,white);rect(186,10,16,7,purple);rect(187,11,12,5,'#9fffd9');rect(204,11,3,5,white);
 const top=pageMode==='mail'?47:27,base=pageMode==='mail'?359:378;
 box(8,top+4,209,base-top,'#5e50aa',purple);
 box(5,top,209,base-top,ramp(top,base-top,'#fff5ff','#c9d2ff','#f7dcff'));
 const chrome=ramp(top,39,'#fcffff','#b0e7ff','#837fe9','#5044a2','#c097ef');
 rect(9,top+4,201,36,chrome);rect(9,top+40,201,2,dark);
 const title=filters?'FILTERS':pageMode==='music'?'MP3':pageMode.toUpperCase();
 const wideTitle=pageMode==='calendar'||pageMode==='contacts',titleSize=wideTitle?21:26;
 text(title,89,top+25,titleSize,dark,'italic 900');
 text(title,88,top+22,titleSize,white,'italic 900');
 if(!wideTitle)shine(21,top+21,7,white);
 shine(wideTitle?165:160,top+14,5,'#fff3ba');
 box(174,top+6,31,30,highlight==='pageClose'?white:pink);
 for(let i=0;i<14;i++){rect(181+i,top+13+i,4,4,dark);rect(194-i,top+13+i,4,4,dark)}
 if(pageMode==='focus'){
  focusPage({rect,text,box,ramp,highlight,dark,white,purple,pink})
 }else if(pageMode==='camera'){
  cameraPage({rect,text,box,ramp,highlight,dark,white,purple,pink})
 }else if(pageMode==='contacts'){
  pairs({rect,text,box,ramp,highlight,dark,white,purple})
 }else if(pageMode==='calendar'){
  journal.paint({rect,text,box,ramp,shine,heart,highlight,dark,white,purple,pink})
 }else if(pageMode==='settings'||pageMode==='music'){
  const paint=pageMode==='settings'?drawSettings:drawPlayer;
  paint({rect,text,box,ramp,shine,heart,highlight,dark,white,purple,pink})
 }else if(filters){
  previews.forEach(([name,sky,tint,city,light],i)=>{
   const x=13+i%2*100,y=78+Math.floor(i/2)*99;
   const selected=photoLooks.current===i,over=highlight===photoLooks.buttonIDs[i];
   box(x,y,93,93,selected?'#ff9cc7':over?'#a6fbff':'#f4f1ff',selected?'#a7296b':purple);
   rect(x+5,y+6,83,57,dark);
   rect(x+7,y+8,79,53,ramp(y+8,49,sky,tint));
   for(let n=0;n<14;n++)rect(x+10+n*17%73,y+10+n*n%19,2,1,'#ffffffbc');
   g.fillStyle=light;g.beginPath();g.arc(x+61,y+29,10,0,tau);g.fill();
   for(let n=0;n<10;n++){
    const h=11+n*7%15,left=x+7+8*n;
    rect(left,y+61-h,n===9?7:8,h,city);
    for(let a=0;a<3;a++)if((n+a)%3)rect(left+2,y+64-h+a*4,3,2,light)
   }
   rect(x+24,y+21,3,37,city);rect(x+17,y+25,17,2,city);
   for(let n=0;n<79;n++)rect(x+7+n,y+25+Math.round(5*sin((n-19)*.047)),1,1,city);
   text(name,x+46,y+76,18,dark);
   if(selected){
    box(x+60,y+4,29,25,'#9dffed');
    for(let n=0;n<6;n++)rect(x+65+n,y+14+n,4,4,dark);
    for(let n=0;n<11;n++)rect(x+71+n,y+19-n,4,4,dark)
   }
  })
 }else{
  // A sealed note. The account is painted as plain text, with no navigation.
  const y=105;
  for(let i=0;i<8;i++)shine(29+i*21,y+18+i*17%58,i%3?5:10,i%2?white:'#a488df');
  box(67,y+12,86,53,'#ffb4d8');
  for(let i=0;i<39;i++){
   const v=Math.round(i*.65);
   for(const x of [71+i,148-i]){
    rect(x,y+60-v,2,2,'#ad5289');rect(x,y+16+v,2,2,dark)
   }
  }
  heart(110,y+31,4,dark);heart(110,y+33,3,'#ff4685');
  shine(151,y+13,10,white);shine(61,y+52,6,'#ffffff');
  box(14,189,191,155,'#fff9ff',purple);
  for(let i=0;i<16;i++)rect(22+i*11,198,8,4,i%2?'#ff8dbb':'#8589e0');
  text(mailTitle,110,225,23,dark);
  text(version,110,252,23,purple,'bold','monospace');
  rect(28,276,39,2,'#bbb1e8');rect(153,276,39,2,'#bbb1e8');
  text('X.com',110,277,22,dark,'900');
  text(account,110,311,26,dark,'bold','monospace');
  // Preserve both underscores after the low-resolution pass.
  const cw=g.measureText(account).width/account.length;
  for(let i=0;i<account.length;i++)if(account[i]==='_')
   rect(Math.round(110+(i-account.length/2)*cw),323,Math.floor(cw),3,dark);
 }
 const back=highlight==='pageBack';
 box(58,386,104,36,back?'#ffbedf':ramp(386,36,white,'#aafaff','#a998f5'));
 rect(96,401,33,5,dark);rect(125,394,5,11,dark);
 for(let i=0;i<10;i++){rect(92+i,402-i,5,4,dark);rect(92+i,402+i,5,4,dark)}
 shine(36,403,8,white);shine(184,398,6,white)
}

 panel.onpointermove=e=>{
  const r=panel.getBoundingClientRect();
  aimX=(e.clientX-r.left)/r.width-.5;aimY=(e.clientY-r.top)/r.height-.5
 };
 panel.onpointerleave=()=>{aimX=aimY=0};
 function display(dt){
  if(!showing&&slide===0)return;
  slide=reduced.matches?Number(showing):clamp(slide+dt*(showing?1.85:-2.28),0,1);
  const lift=1-(1-slide)**3;
  panel.style.transform='translateY('+(115*(1-lift))+'%)';
  if(slide===0){surface.style.visibility='hidden';dirty=true;return}
  prepareSurface();
  const ease=1-Math.exp(-11*dt);
  const lastX=model.rotation.x,lastY=model.rotation.y;
  tiltX+=(aimX-tiltX)*ease;tiltY+=(aimY-tiltY)*ease;
  model.rotation.set(.084+.49*(1-lift)+tiltY*.13,-.19-.29*(1-lift)+tiltX*.17,-.014-.085*(1-lift),'YXZ');
  if(abs(lastX-model.rotation.x)+abs(lastY-model.rotation.y)>.00001)dirty=true;
  for(const key of keys.values()){
   const {button,group,face}=key;
   const active=button.matches(':active'),over=button.matches(':hover,:focus-visible');
   const change=((active?-1:over?1:0)-key.press)*ease;
   if(abs(change)>.0001)dirty=true;
   key.press+=change;
   group.position.z=3+key.press*(key.press>0?5:1.5);
   group.rotation.y=key.press*.075;
   face.material.color.setScalar(1+key.press*.25)
  }
  const version=pageMap.version,scale=windowPane.scale.x;
  displayPage(dt);
  if(previewTime>0){surface.style.visibility='hidden';dirty=true;return}
  if(phoneGPU){
   if(dirty||version!==pageMap.version||scale!==windowPane.scale.x){
    phoneGPU.render(uiScene,view);dirty=false
   }
   surface.style.visibility='visible';
   return
  }
  gpu.autoClear=false;
  try{gpu.clearDepth();gpu.render(uiScene,view)}finally{gpu.autoClear=true}
 }
 function drawIcon(id,color,hi,fn){
  const {map}=keys.get(id),c=map.image;c.width=c.height=32;
  const g=c.getContext('2d');
  function r(x,y,w,h,col=ink){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
  function circle(x,y,n,col){
   for(let a=-n;a<=n;a++){const w=Math.round(Math.sqrt(n*n-a*a));r(x-w,y+a,2*w+1,1,col)}
  }
  if(color){
   for(const [b,d] of [[0,ink],[1,hi],[2,color]]){
    r(5,b,22,32-2*b,d);r(b,5,32-2*b,22,d);r(2+b,2+b,28-2*b,28-2*b,d)
   }
   r(5,29,22,2,ink+'66');r(4,3,14,1,'#ffffff70')
  }
  fn(r,circle);map.needsUpdate=true
 }
 function icons(){
  for(const [id,s] of [['nextApps',1],['prevApps',-1]])drawIcon(id,'#7662af','#e1cfff',r=>{
   for(let i=0;i<9;i++){r(14+s*(i-4),6+i,5,3,ivory);r(14+s*(i-4),22-i,5,3,ivory)}
  });
  drawIcon('focusApp','#eb9662','#ffe2a8',r=>{
   for(let i=0;i<9;i++){
    const w=8-Math.floor(i*.77);
    for(const y of [7+i,24-i]){
     r(16-w,y,w*2,1);r(18-w,y,w*2-4,1,'#e1ffff');
     if(y>=10&&y<=15||y>=21)r(18-w,y,w*2-4,1,'#ee9e38')
    }
   }
   for(const y of [5,24]){r(6,y,20,4);r(8,y+1,16,2,'#a55c48')}
   r(15,15,2,7,'#ffc851')
  });
  drawIcon('contacts','#55b8ae','#baffdc',(r,d)=>{
   r(7,5,18,22);r(8,6,15,20,'#e9ffdf');r(23,7,3,6,'#ffba77');r(23,14,3,5,'#f17882');
   for(let y of [9,15,21])r(5,y,5,2);
   d(16,15,5,'#594879');r(11,9,3,4,'#594879');r(18,9,3,4,'#594879');
   r(13,14,2,2,ivory);r(18,14,2,2,ivory);r(12,20,9,3,'#594879');r(11,22,11,2,'#594879')
  });
  $('smoking').setAttribute('aria-label',['Take a break','Drink','Put phone away'][prefs.propMode]);
  if(prefs.propMode)drawIcon('smoking','#8686d8','#ffc3d8',(r,d)=>{
   if(prefs.propMode===2){d(16,16,10,ivory);d(16,16,8,'#535897');for(let i=0;i<13;i++)r(9+i,9+i,3,3,ivory);return}
   r(8,9,16,17);r(10,11,12,13,'#f99e89');r(7,7,18,4,ivory);
   r(12,13,3,8,ivory);r(18,3,2,6);r(19,3,5,2)
  });
  else drawIcon('smoking','#e67565','#ffc382',(r,d)=>{
   for(let x of [10,14,18]){r(x,4,4,10);r(x+1,5,2,6,ivory);r(x+1,5,2,2,'#e39847')}
   r(7,9,18,18);r(8,10,16,16,ivory);r(8,10,16,5,'#c32b40');
   for(let h=0;h<4;h++)r(8+2*h,15+h,16-4*h,1,'#c32b40');
   d(15,17,3,'#843146');d(15,17,2,'#ffd477');r(11,22,10,1);r(9,24,14,1,'#cc493a')
  });
  drawIcon('clockApp','#ffb458','#ffebad',(r,d)=>{
   for(let x of [9,22]){d(x,8,5,ink);d(x,8,4,'#cf5861');r(x-1,24,3,4)}
   d(15,16,11,ink);d(15,16,10,'#609a9b');d(15,16,8,ivory);
   if(prefs.realTime)d(26,25,3,'#71ffaf');
   r(15,10,1,7);r(15,16,6,1);d(15,16,1,'#d14b34')
  });
  drawIcon('weatherApp','#669ad5','#bde9ff',(r,d)=>{
   d(21,10,6,'#ef8c51');d(21,10,5,'#ffdf7e');
   for(const [x,y,n] of [[9,17,4],[14,14,6],[21,17,4]])d(x,y,n,ink);
   for(const [x,y,n] of [[9,17,3],[14,14,5],[21,17,3]])d(x,y,n,'#fff7ee');
   r(9,16,13,5,'#fff7ee');r(9,20,13,1,'#b4dafa');
   if(raining)for(let x of [9,15,21]){r(x,23,2,2,ivory);r(x-1,25,2,2,ivory)}
   if(prefs.automatic)d(26,25,3,'#71ffaf');
   if(winter)for(let x of [9,15,21]){r(x,23,1,4,ivory);r(x-1,24,3,1,ivory)}
  });
  drawIcon('filterApp','#a489ee','#fbdcff',(r,d)=>{
   r(4,9,24,16);r(7,7,6,3);r(8,7,4,2,ivory);
   r(5,10,22,14,'#ebedff');r(5,21,22,3,'#a3b2e9');
   r(5,11,4,11,'#796ede');r(21,11,4,2,'#e75399');
   d(16,17,7,ink);d(16,17,6,'#99def9');d(16,17,5,'#5045a0');
   d(17,18,3,'#ee79bb');r(13,14,3,3,'#ffffff');
   r(23,3,2,8,'#fff8cc');r(20,6,8,2,'#fff8cc')
  });
  drawIcon('mailApp','#ee87ae','#ffddd3',(r,d)=>{
   r(4,9,24,16);r(5,10,22,14,'#fff3d8');
   for(let i=0;i<10;i++){
    r(5+i,10+floor(i*.72),2,2,'#995381');r(25-i,10+floor(i*.72),2,2,'#995381');
    r(5+i,23-floor(i*.69),1,1,'#d7939d');r(26-i,23-floor(i*.69),1,1,'#d7939d')
   }
   d(14,16,2,'#e94468');d(18,16,2,'#e94468');
   for(let n=0;n<5;n++)r(12+n,17+n,9-2*n,1,'#e94468');
   r(24,3,2,7,ivory);r(21,6,8,2,ivory)
  });
  drawIcon('musicApp','#55c8db','#ccffff',(r,d)=>{
   d(15,16,11,ink);d(15,16,9,'#534a98');d(15,16,6,'#2a2359');
   r(13,10,2,10,ivory);r(22,8,2,10,ivory);
   for(let i=0;i<10;i++)r(13+i,10-floor(i*.25),1,4,ivory);
   d(11,21,3,'#ff92ca');d(20,19,3,'#ff92ca');r(6,7,2,5,ivory);r(5,9,4,1,ivory)
  });
  drawIcon('settingsApp','#8494cb','#e4efff',(r,d)=>{
   for(const [size,c] of [[4,ink],[3,'#e7edff']]){
    for(let i=0;i<8;i++)d(Math.round(15+9*cos(i*PI/4)),Math.round(16+9*sin(i*PI/4)),size,c);
    d(15,16,size+6,c)
   }
   d(15,16,6,ink);d(15,16,4,'#79caec');r(13,13,4,2,ivory)
  });
  const moon=prefs.autoSleep?'#307989':prefs.sleep?'#464589':'#8982c5';
  drawIcon('sleepApp',moon,daily.sleeping?'#83ffdc':'#e8deff',(r,d)=>{
   d(14,17,10,ink);d(14,17,9,'#ffe797');d(18,13,8,moon);
   for(const y of [6,14])r(18,y,8,2,ivory);
   for(let i=0;i<7;i++)r(24-i,7+i,2,2,ivory);
   if(prefs.autoSleep){
    d(23,23,7,ink);d(23,23,6,daily.sleeping?'#73ffce':ivory);
    r(22,18,2,6);r(23,22,5,2)
   }else if(prefs.sleep){d(25,24,5,ink);d(25,24,4,'#73ffce');r(23,22,3,2,ivory)}
  });
  drawIcon('cameraApp','#9e82ef','#f3ddff',(r,d)=>{
   r(9,6,12,5);r(11,7,8,3,'#fff0be');r(4,10,24,16);r(6,11,20,13,'#f9e8f6');
   r(6,16,20,7,'#fb88ae');r(22,12,3,2,'#342449');
   d(15,17,7,ink);d(15,17,5,'#90efff');d(15,17,4,'#434184');d(13,15,2,ivory);r(17,19,2,2,'#9aeaff')
  });
  drawIcon('calendarApp','#74c9cb','#dafffe',r=>{
   r(5,7,22,20);r(6,8,20,17,ivory);r(6,8,20,5,'#f47889');
   for(const x of [9,20]){r(x,5,3,6);r(x,5,1,4,ivory)}
   for(const y of [15,20])for(const x of [9,14,19])r(x,y,3,3,x===14&&y===20?'#ef5077':ink)
  });
  drawIcon('putAway',null,null,r=>{
   r(4,3,16,26,ivory);r(7,6,13,20,'#bd6882');r(14,14,16,4,ivory);
   for(let i=0;i<7;i++){r(19+i,8+i,4,2,ivory);r(19+i,22-i,4,2,ivory)}
  })
 }
 function redraw(){
  const key=[prefs.propMode,night,winter,raining,guest.I,photoLooks.current,prefs.realTime,prefs.automatic,prefs.sleep,prefs.autoSleep,daily.sleeping].join('.');
  if(key===theme)return;
  theme=key;dirty=true;icons();
  const sleepLabel=prefs.autoSleep?'Auto (00:00 - 06:00)':prefs.sleep?'On':'Off';
  $('sleepApp').setAttribute('aria-label','Sleep, '+sleepLabel);
  photoLooks.buttonIDs.forEach((id,i)=>$(id).setAttribute('aria-pressed',String(i===photoLooks.current)));
  pageDirty=true;
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)};
  const colors=night?['#161838','#393568','#735488','#393057','#1a1935']:['#422b60','#995881','#ff9976','#8d5377','#211937'];
  const sky=ctx.createLinearGradient(0,0,0,153);
  for(const [i,y] of [0,.31,.51,.58,1].entries())sky.addColorStop(y,colors[i]);
  r(0,0,116,232,sky);
  for(let i=0;i<65;i++)r(i*47%116,8+i*i*7%73,i%6?1:2,1,ivory+'ae');
  for(let i=-10;i<=10;i++){
   const w=Math.round(Math.sqrt(100-i*i));
   r(89-w,69+i,2*w,1,'#fff2c7')
  }
  for(let i=0;i<10;i++)r(i*79%120-12,60+i*7%19,8+i*5%21,1+i%2,'#ffccbd70');
  for(let i=0;i<16;i++){
   const x=i*8,h=79+((i*43)%27);
   r(x,h,8,63,colors[0]);r(x+2,h-3,2,5,colors[0]);
   for(let a=0;a<8;a++)r(x+2+a%2*3,h+a*4,2,2,a%3?'#e9a576':'#614569')
  }
  r(0,120,116,112,'#20172eac');
  for(let i=0;i<10;i++)r(i*12,176+i*13%19,14,62,'#17132c');
  for(let i=0;i<60;i++)r((i*17)%116,193+i*13%39,2,2,'#f49f76a3');
  r(0,180,116,3,'#90607d');
  for(let x of [9,92])ctx.drawImage(wallpaper.image,13,50,29,34,x,164,16,18);
  // The network and battery are pictograms only.
  for(let i=0;i<4;i++)r(7+4*i,11-i,3,2+i,ivory);
  r(96,8,12,6,ivory);r(97,9,10,4,'#403458');r(97,9,8,4,'#bdf3d8');r(108,10,1,2,ivory);
  r(22,38,2,44,'#432d4c');r(16,41,14,2,'#352842');r(16,45,14,1,'#352842');
  for(let x=0;x<116;x++)for(let y of [41,45])r(x,y+6*sin((x-23)*.042),1,1,'#332642');
  if(night)for(let i=-8;i<=8;i++){
   const w=Math.round(Math.sqrt(64-i*i));r(86-w,66+i,2*w,1,'#675081')
  }
  if(raining){
   r(0,0,116,232,'#12386588');
   for(let i=0;i<67;i++){
    const x=(i*31)%118,y=18+(i*i*7)%153;
    r(x,y,1,3,'#aeebffaa');r(x-1,y+3,1,2,'#aeebff80')
   }
  }
  skyTex.needsUpdate=true;
  if(winter)for(let i=0;i<32;i++)r((i*71)%116,49+i*43%134,2,2,'#fff8efbb')
 }
 function show(on){
  if(showing===on)return;
  showing=on;panel.inert=!on;panel.classList.toggle('open',on);
  if(on){if(focusClock.phase!=='idle')selectApps(0);setPage('home');redraw()}
 }
 function close(smoke=false){
  wanted=false;queued=smoke;opening=false;show(false);hover=null;tracked=false;
  tone(455,.024,.14)
 }
 let hurry=0,shortSip=false,retract=false;
 function toggle(){
  if(wanted||opening){close();return}
  if(transition>=0)return;
  pet.reset();hover=null;tracked=false;queued=false;
  if(elapsed-started<12){
   opening=true;
   retract=elapsed-started<-.99
  }
  else wanted=true;
  tone(760,.029,.14);tone(1040,.019,.17,.065)
 }
 photoLooks.buttonIDs.forEach((id,i)=>{
  $(id).onclick=()=>{photoLooks.select(i);redraw()}
 });
 $('sleepApp').onclick=()=>{preferences.cycleSleep();redraw()};
 $('focusApp').onclick=()=>setPage('focus');
 $('cameraApp').onclick=()=>setPage('camera');
 $('calendarApp').onclick=()=>setPage('calendar');
 $('settingsApp').onclick=()=>setPage('settings');
 $('musicApp').onclick=()=>setPage('music');
 $('filterApp').onclick=()=>setPage('looks');
 $('mailApp').onclick=()=>setPage('mail');
 $('pageClose').onclick=$('pageBack').onclick=()=>setPage('home');
 $('putAway').onclick=()=>close();
 $('contacts').onclick=()=>setPage('contacts');
 $('clockApp').onclick=()=>{toggleTime();redraw()};
 $('weatherApp').onclick=()=>{cycleWeather();redraw()};
 for(const [id,x,y,w] of [['realTime',13,273,95],['autoWeather',111,273,95],['propMode',13,323,193]]){
  Object.assign($(id).style,{left:(18+x)/2.56+'%',top:(28+y)/4.8+'%',width:w/2.56+'%',height:46/4.8+'%'})
 }
 $('propMode').onclick=()=>{
  prefs.propMode=(prefs.propMode+1)%3;preferences.save();pageDirty=true;redraw();
  habits.reset()
 };
 $('smoking').onclick=()=>{if(wanted)close(prefs.propMode!==2)};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wanted)pageMode==='home'?close():setPage('home')});
 function advance(dt){
  // Finish the current lift and put the prop away. At the neutral
  // pause between sips, the second lift can be omitted without a cut.
  const p=elapsed-started;
  hurry=clamp(hurry+dt*(opening?3:-4),0,1);
  if(p<12&&retract&&opening){
   // Before the object has left the pocket, retrace the reach.
   started+=dt*2.1;
   if(elapsed-started<=-2.25)started=-50
  }else if(p<12&&hurry){
   const boost=(p<0||p>10) ? .36 : (guest.I===4&&p<.85 ? .16 : .82);
   started-=dt*hurry*boost;
   if(opening&&p<5.2&&elapsed-started>=4.97){
    shortSip=guest.I===4||prefs.propMode===1;
    started=elapsed-(shortSip?10.05:10.54)
   }
  }
  if(elapsed-started>=12){
   hurry=0;shortSip=retract=false;
   if(opening){opening=false;wanted=true}
  }
  // Overlap the last reach with the phone approach. Both directions use
  // the same phase so reversing a click can't snap either wrist.
  // Keep the same free hand for the whole phone cycle, even if the rain stops.
  if(!progress&&!handoff)single=focusClock.phase==='work';
  if((raining||shelter.busy)&&!(handoff>0&&handoff<1))single=true;
  const passing=carriesAtRest(guest.I)&&!single;
  if(wanted){
   if(!motionGate.canReachPhone)return;
   if(passing&&handoff<1){
    handoff=min(1,handoff+dt/1.2);
    progress=.26*clamp((handoff-.79)/.21,0,1)
   }else{
    handoff=1;
    const speed=duet.wakingToPhone?mix(.51,1.04,smooth(.17,.34,progress)):single&&progress<.46?.72:1.04;
    progress=min(1,progress+dt*speed)
   }
  }else if(passing&&handoff>0&&progress<=.26){
   handoff=max(0,handoff-dt/1.2);
   progress=.26*clamp((handoff-.79)/.21,0,1)
  }else if(progress>0)progress=max(passing&&handoff>0?.26:0,progress-dt*(single&&progress<.46?.74:1.1));
  else handoff=0;
  if(wanted&&progress>.28){show(true);redraw()}
  if(queued&&handoff===0&&progress===0&&transition<0&&(guest.I===4||prefs.propMode===1||!shelter.busy)){
   if(guest.I===4||prefs.propMode===1)beer.oneHand=raining||shelter.busy;
   queued=false;started=elapsed+2.25;tone(153,.048,.11,0,'triangle')
  }
 }
 return {toggle,advance,display,
  get shortSip(){return shortSip},
  get busy(){return wanted||opening||queued||progress>0||handoff>0},
  get stowing(){return queued&&guest.I!==4},
  get transferring(){return !single&&handoff>0&&handoff<1},
  get single(){return single},
  get handoff(){return handoff},get progress(){return progress},get active(){return wanted},get visible(){return showing}}
})();

