// Hidden, mouse-accessible motion inspector. No persistent scene changes.
if(!detailPaint.studio)(()=>{
 const names=['妹子','雅库','哈梅','关西','酒猫','雅尼'];
 const groups=['日常','专属','触摸','双人','专注','环境','节日'];
 const clips=[];
 const add=(group,key,title,duration,opt={})=>clips.push({group,key,title,duration,...opt});
 for(const [k,title,s] of [
  ['idle','倚栏待机',12],['curious','歪头疑惑',6],['phone','拿起手机',8],['break','抽烟 / 喝酒',15],
  ['drink','专属饮品',16],['empty','空手待机',9],['doze','困倦点头',13],['sleep','趴着小睡',20],
  ['gust','迎风压发',5],['horn','耳朵听鸣笛',3],['late','深夜陪伴',16]
 ])add(0,k,title,s);
 const deck=[
  [['chin','托腮',7],['peek','偷偷看你',5]],
  [['fringe','理刘海',5],['stretch','伸懒腰',6],['ear','拨耳朵',5]],
  [['pod','玩电子烟',4.5],['message','看消息',5],['rings','吐烟圈',6]],
  [['music','随音乐摇头',8],['closer','凑近镜头',5]],
  [['shake','晃啤酒',5],['crush','捏空罐',5],['blush','微醺脸红',6]],
  [['daydream','发呆',8],['yawn','打哈欠',5],['rub','揉眼睛',4.5],['ash','弹烟灰',4]]
 ];
 deck.forEach((row,i)=>row.forEach(([k,label,s])=>add(1,k,names[i]+' · '+label,s,{actor:i})));
 for(const [key,title,part,len,delay] of [
  ['head','摸头与爱心','head',2.6,0],['avoid','长按摸头','head',7.3,0],
  ['shoulder','摸肩膀','shoulder',2,0],['arm','摸手臂','arm',2,0],['body','摸身体','body',2,0],['tail','摸尾巴','tail',1.5,0],
  ['wake','摸头唤醒','head',2,3],['sleepBody','睡梦脸红','body',2,3],['sleepTail','睡梦摆尾','tail',2,3],
  ['rightHead','右侧摸头','head',2.6,1],['rightBody','右侧身体','body',2,1],['rightTail','右侧尾巴','tail',1.6,1],
  ['watch','左侧摸头 · 对视','head',2.6,1]
 ])add(2,key,title,delay+len+4,{part,len,delay,two:delay===1,right:key.startsWith('right')});
 for(const [key,title,pair,s] of [
  ['visit','进门与离开',null,10],['visitor','右侧小动作',null,6],['chat','交谈点头'],['train','一起看电车'],
  ['phones','共享耳机',null,14],['lean','靠肩睡觉',null,16],['scarf','整理围巾'],['hug','身后拥抱',[5,0]],
  ['light','借火',[1,3]],['pass','递烟',[3,5]],['toast','碰杯',[4,3]],
  ['sister','姐姐揉头',[5,0]],['shareLight','借火看远方',[5,1]],['offer','递酒与婉拒',[4,5]],
  ['compare','比较烟具',[2,1]],['banter','微醺闲聊',[3,4]],['tidy','整理衣领',[1,0]]
 ])add(3,key,title,s||7.2,{two:true,pair});
 add(4,'glass','放下沙漏',6);
 ['写笔记','读书翻页','戴耳机','喝饮料','喝咖啡','安静陪伴'].forEach((v,i)=>add(4,'work'+i,names[i]+' · '+v,13,{actor:i}));
 add(4,'warm','雅尼 · 暖手',13,{actor:5});add(4,'reward','专注结束反应',9);
 for(const [k,l,s,two] of [
  ['rain','撑伞避雨',8],['umbrella','双人共伞',8,true],['clear','收伞与彩虹',13],
  ['winter','雪天白雾',10],['thaw','积雪消融',30],
  ['rail','电车经过',11],['ambulance','救护车',12],['night','日夜切换',9]
 ])add(5,k,l,s,{two});
 for(const [m,d,title,duration] of [[2,14,'递巧克力',12],[8,summerFestivalDays[0],'夏日祭烟花',38],[10,31,'南瓜与蛋糕',26],[12,24,'圣诞雪橇',21],[12,25,'圣诞夜',21],[1,1,'六人跨年',59]]){
  add(6,'date'+m+'_'+d,(m===8?'8/'+d+'–'+summerFestivalDays[summerFestivalDays.length-1]:m+'/'+d)+' · '+title,duration,{date:[m,d]})
 }
 const host=document.createElement('div');
 host.id='motionInspector';host.hidden=true;document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{position:fixed;right:16px;top:16px;z-index:2147483600;display:block;color:#fff5ee;pointer-events:auto;
  font:13px/1.35 "Microsoft YaHei UI","Microsoft YaHei",sans-serif;user-select:none;--peach:#ffcaaf;--mint:#90ead7}
 :host([hidden]),[hidden]{display:none!important}
 *{box-sizing:border-box}
 section{width:min(308px,96vw);max-height:95vh;display:flex;flex-direction:column;border:1px solid #b4a7d6;
  border-radius:11px;background:linear-gradient(150deg,#2d2947fa,#161b31fa 76%);box-shadow:0 9px 30px #130c2452;overflow:hidden}
 header,footer,.row,nav{display:flex;gap:5px;align-items:center}
 header{padding:7px 9px;background:#464061;cursor:move;touch-action:none}
 header strong{font-size:14px;letter-spacing:1px} header span{color:var(--peach);font:11px monospace;flex:1}
 button,select{color:inherit;cursor:pointer;background:#3c3a56;border:1px solid #686181;border-radius:5px;padding:5px 6px;font:inherit;text-align:center;min-width:0}
 select{background:#292b43}button:hover,select:hover{background:#514d72;border-color:#d7caec}
 button:focus-visible{outline:2px solid #fff}button[aria-pressed=true]{background:var(--mint);color:#172635;border-color:var(--mint);font-weight:bold}
 #outfit{font-size:12px;padding:2px 3px;color:var(--mint)}.mini #outfit{display:none}header button{padding:2px 6px;background:#36314f}
 .row{padding:9px 10px 5px;color:#dcd5f1}.row select{flex:1;color:white}
 nav{padding:4px 10px 9px;display:grid;grid-template-columns:repeat(4,1fr)}
 nav button{background:none;color:#d5cbea;padding:4px 0}
 nav button[aria-pressed=true]{background:#54415c;color:var(--peach);border-color:#d98b8e}
 main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding:0 10px 8px;overflow:auto;max-height:min(33vh,246px);min-height:42px;scrollbar-width:thin;scrollbar-color:#8d88ad #262338}
 main button{font-size:12px;min-height:30px;white-space:nowrap}
 aside{padding:8px 10px 3px;border-top:1px solid #51496a;color:var(--mint)}
 #readout{float:right;font:12px/18px Consolas,monospace;color:var(--peach)}
 #line{height:3px;background:#4a445c;margin:5px 0 2px}#bar{background:var(--peach);height:100%;width:0}
 footer{padding:6px 10px 10px}footer>*{flex:1;padding:5px 2px;font-size:12px}
 #speed{flex:1.4}#stop{color:var(--peach)}.mini{width:209px}.mini nav,.mini main,.mini .row,.mini footer{display:none}
 @media(max-height:370px){.row,nav,footer{padding:3px 7px}main{max-height:23vh}header{padding:4px 7px}button,select{padding:2px}aside{padding:4px 8px}}
 </style>
 <section><header><strong>动作预览</strong><span>F2</span><select id="outfit" aria-label="预览服装" title="只在调试时换装"><option value="regular">常服</option><option value="winter">冬装</option><option value="yukata">浴衣</option></select><button id="playlist" title="从当前动作开始，依次播放全部动作">连播</button><button id="fold" title="收起 / 展开">−</button><button id="exit" title="退出并恢复场景">×</button></header>
 <div class="row">左<select id="left" aria-label="左侧人物"></select>右<select id="right" aria-label="右侧人物"></select></div>
 <nav></nav><main></main>
 <aside><span id="readout"></span><b id="label">选择动作</b><div id="line"><div id="bar"></div></div></aside>
 <footer><button id="restart" title="重播">重播</button><button id="pause">暂停</button><button id="frame" title="前进 1/30 秒">单帧</button>
 <select id="speed" aria-label="播放倍速"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option></select>
 <button id="loop">循环</button><button id="stop">停止</button></footer></section>`;
 const el=id=>root.getElementById(id),section=root.querySelector('section'),grid=root.querySelector('main'),nav=root.querySelector('nav');
 const left=el('left'),right=el('right'),outfit=el('outfit');
 for(const [i,name] of names.entries())for(const sel of [left,right])sel.add(new Option(name,i));
 let choice=0,clip=null,loop=false,playlist=false,backup=null,done=false,stamp=0,taps=0,drag=null;
 function button(p,title,onClick){
  const o=document.createElement('button');o.textContent=title;o.onclick=onClick;p.append(o);return o
 }
 function mark(){
  for(const btn of grid.children)btn.setAttribute('aria-pressed',String(btn.dataset.clip===clip?.key));
  el('loop').setAttribute('aria-pressed',String(loop));
  el('playlist').setAttribute('aria-pressed',String(playlist));
  el('pause').textContent=done?'再看':lab.paused?'继续':'暂停';
 }
 function tab(i){
  choice=i;grid.replaceChildren();
  [...nav.children].forEach((o,n)=>o.setAttribute('aria-pressed',String(i===n)));
  const list=clips.filter(c=>c.group===i);
  for(const c of list)button(grid,c.title,()=>play(c)).dataset.clip=c.key;
  grid.scrollTop=0;mark();fit()
 }
 groups.forEach((g,i)=>button(nav,g,()=>tab(i)));
 button(nav,'下一项',()=>{const list=clips.filter(c=>c.group===choice);play(list[(list.indexOf(clip)+1)%list.length])});
 function selectActors(c){
  let l=Number(left.value),r=Number(right.value);
  if(c.actor!=null)l=c.actor;
  if(c.pair){
   const [a,b]=c.pair;
   [l,r]=l===b?[b,a]:[a,b]
  }
  if(r===l)r=l===1?5:1;
  left.value=l;right.value=r;
  return [l,r]
 }
 function cleanup(){
  handset.labClose();festival.labReset();seaside.labReset();lab.pair='';
  raining=winter=false;transition=-1;canvas.style.opacity='';tracked=false;hover=null;
  lab.focus=false;seaside.request=0;
  pack.visible=lighter.visible=fire.visible=false;
 }
 function resetTime(){
  Object.assign(lab,{age:0,step:false,paused:false,refresh:true});
  done=false;stamp=0
 }
 function play(c){
  if(!backup)backup={resumeSummer:festival.suspendSummer(),prefs:{...prefs},night:festival.sceneNight,winter,raining,frost,wet,twilight,
   banks:shared.powder.value,water:shared.puddles.value,next:seaside.next};
  lab.outfit=outfit.value;lab.active=true;cleanup();resetTime();clip=c;
  const [l,r]=selectActors(c),k=lab.key=c.key;
  const snow=['winter','thaw'].includes(k),cold=snow||['warm','scarf'].includes(k)||c.date?.[0]===12;
  const rain=['rain','umbrella','clear'].includes(k);
  const sleep=['sleep','doze','late','lean','wake','sleepTail','sleepBody'].includes(k);
  Object.assign(prefs,{character:l,partner:c.two?r:-1,visitRate:k==='lean'?1:0,arrivals:0,
   automatic:false,realTime:false,sleep,autoSleep:false,season:cold?4:c.date?.[0]===10?3:c.date?.[0]===8?2:backup.prefs.season,
   propMode:k==='drink'?1:k==='empty'?2:0,paused:k==='phones'?false:backup.prefs.paused});
  daily.sync(0,true);
  winter=snow;raining=rain;
  wet=+(k==='clear');frost=+snow;
  shared.powder.value=frost;shared.puddles.value=wet;
  night=['ambulance','late','sleep','lean'].includes(k)||backup.night&&k!=='night'&&k!=='clear';
  twilight=+night;
  change(l);study.labReset();lab.focus=c.group===4;
  if(c.group===1||['gust','doze','sleep'].includes(k))habits.preview(k);
  if(['wake','sleepTail','sleepBody','late'].includes(k))habits.preview('sleep');
  if(k==='break'||k==='drink'){beer.oneHand=false;started=elapsed+2.25}
  if(k==='phone')handset.toggle();
  if(c.group===3&&!['visit','visitor','lean'].includes(k))lab.pair=k;
  if(c.date)festival.replay(new Date(2026,c.date[0]-1,c.date[1]));
  el('label').textContent=c.title;mark();meter()
 }
 function stop(){
  playlist=false;
  if(backup){
   cleanup();Object.assign(prefs,backup.prefs);lab.key='';
   daily.sync(0,true);Object.assign(prefs,backup.prefs);lab.active=false;
   ({night,winter,raining,wet,frost,twilight}=backup);
   shared.powder.value=backup.banks;shared.puddles.value=backup.water;seaside.next=backup.next;
   lab.outfit=null;backup.resumeSummer?.();outfit.value=sceneOutfit();
   change(prefs.character);study.labReset();backup=null
  }
  clip=null;resetTime();mark();meter()
 }
 function meter(){
  const time=Math.min(lab.age,clip?.duration||0);
  el('bar').style.width=clip?time/clip.duration*100+'%':'0%';
  el('readout').textContent=clip?time.toFixed(1)+' / '+clip.duration+' s':'';
  if(!clip)el('label').textContent='选择动作'
 }
 lab.advance=dt=>{
  if(done&&loop){play(clip);return}
  if(done&&playlist){
   const next=clips[clips.indexOf(clip)+1];
   if(!next){playlist=false;lab.paused=true;mark();return}
   if(next.group!==choice)tab(next.group);
   play(next);grid.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});return
  }
  if(clip.key==='date2_14'&&seaside.present.visible&&lab.age>=6&&!loop&&!playlist){
   el('readout').textContent='点击巧克力收下';return
  }
  const prev=lab.age,t=lab.age=prev+dt,c=clip,k=c.key;
  const at=x=>prev<x&&t>=x;
  if(k==='phone'&&at(4.9))handset.toggle();
  if(k==='visit'&&at(6))prefs.partner=-1;
  if(k==='horn'&&at(.48))habits.horn();
  if(k==='clear'&&at(3))raining=false;
  if(k==='thaw'&&at(1))winter=false;
  if(k==='night'&&(at(.5)||at(5)))night=!night;
  if(c.part){
   const target=c.right?guests[duo.visitor]:guest;
   if(target&&t>=c.delay&&t<c.delay+c.len)pet.previewStroke(c.part,target,t);
   else if(at(c.delay+c.len))pet.labRelease()
  }
  if(t>=c.duration){done=true;lab.paused=!(loop||playlist);mark()}
  if(t>=stamp||lab.paused||done){meter();stamp=t+.08}
 };
 function moveTo(x,y){
  host.style.right='auto';host.style.left=clamp(x,0,max(0,innerWidth-host.offsetWidth))+'px';
  host.style.top=clamp(y,0,max(0,innerHeight-host.offsetHeight))+'px'
 }
 function fit(){if(!host.hidden)moveTo(host.offsetLeft,host.offsetTop)}
 function toggle(){
  if(!host.hidden){stop();host.hidden=true;return}
  if(handset.busy)handset.labClose();
  outfit.value=sceneOutfit();left.value=guest.I;
  right.value=duo.visitor??(left.value==='1'?5:1);
  host.hidden=false;section.classList.remove('mini');el('fold').textContent='−';tab(choice)
 }
 outfit.onchange=()=>{
  if(!clip){play(clips[0]);return}
  lab.outfit=outfit.value;lab.refresh=true
 };
 for(const sel of [left,right])sel.onchange=()=>{
  if(left.value===right.value)(sel===left?right:left).value=sel.value==='1'?5:1;
  if(clip)play(clip);else play(clips.find(c=>c.key===(sel===right?'chat':'idle')))
 };
 el('pause').onclick=()=>{if(!clip)return;if(done)play(clip);else lab.paused=!lab.paused;mark()};
 el('restart').onclick=()=>{if(clip)play(clip)};
 el('frame').onclick=()=>{if(clip&&!done){lab.paused=lab.step=true;mark()}};
 el('playlist').onclick=()=>{
  playlist=!playlist;loop=false;
  if(playlist){
   if(!clip||clip.group!==choice)play(clips.find(c=>c.group===choice));
   else if(done&&clip===clips.at(-1)){tab(0);play(clips[0])}
   else lab.paused=false
  }else if(done)lab.paused=true;
  mark()
 };
 el('loop').onclick=()=>{playlist=false;loop=!loop;if(loop&&done)play(clip);mark()};
 el('speed').onchange=()=>lab.speed=+el('speed').value;
 el('stop').onclick=stop;el('exit').onclick=toggle;
 el('fold').onclick=()=>{el('fold').textContent=section.classList.toggle('mini')?'+':'−';fit()};
 const header=root.querySelector('header');
 header.onpointerdown=e=>{
  if(e.target.closest('button,select')||e.button!==0)return;
  drag=[e.clientX-host.offsetLeft,e.clientY-host.offsetTop];header.setPointerCapture(e.pointerId)
 };
 header.onpointermove=e=>{if(drag)moveTo(e.clientX-drag[0],e.clientY-drag[1])};
 header.onlostpointercapture=()=>drag=null;
 window.addEventListener('resize',()=>{fit();lab.refresh=true});
 // Isolate simulated touches from desktop input and phone settings.
 for(const type of ['pointerdown','pointerup','click','mousedown','mouseup','touchstart','touchend']){
  window.addEventListener(type,e=>{
   if(lab.active&&lab.key==='date2_14'&&type==='click'&&e.target===canvas&&hit(e.clientX,e.clientY)===seaside.present)seaside.accept();
   if(lab.active&&e.target!==host&&(e.target===canvas||document.getElementById('handset').contains(e.target))){
    e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()
   }
  },true)
 }
 for(const type of ['pointerdown','pointermove','pointerup','click','wheel','mousemove','mousedown','mouseup'])host.addEventListener(type,e=>e.stopPropagation());
 window.addEventListener('keydown',e=>{
  if(lab.active&&e.code==='KeyM'){e.stopImmediatePropagation();return}
  if(e.code==='F2'||!host.hidden&&e.key==='Escape'){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)toggle()
  }
 },true);
 let lastTap=0;
 document.getElementById('actionEntry').onclick=()=>{
  const now=performance.now();taps=now-lastTap<900?taps+1:1;lastTap=now;
  if(taps>=3){taps=0;toggle()}
 };
 if(new URLSearchParams(location.search).get('debug')==='1')toggle()
})();
