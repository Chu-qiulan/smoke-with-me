
'use strict';
// Balcony idle director. All clocks advance in scene time, including when the
// wallpaper resumes after a pause. A shuffled deck prevents repeat gestures.
// Session-only memory per resident or unordered pair. Previewing a clip does
// not displace actual history. Cooldowns are in active simulation seconds.
function recentMoves(){
 const book=new Map();
 function remember(id,name){
  const list=book.get(id)||[];
  list.unshift({name,at:elapsed});list.length=Math.min(3,list.length);
  book.set(id,list)
 }
 function choose(id,pool,quiet){
  if(!pool.length)return '';
  const history=book.get(id)||[],last=history[0];
  if(pool.length===1){
   return last?.name===pool[0]&&elapsed-last.at<quiet?'':pool[0]
  }
  const picks=pool.filter(k=>k!==last?.name);
  // Prefer something outside the recent three. For small pools, favour
  // older actions without locking the two residents into a fixed cycle.
  const fresh=picks.filter(k=>!history.some(h=>h.name===k));
  const draw=xs=>xs[Math.floor(Math.random()*xs.length)];
  if(fresh.length)return draw(fresh);
  if(picks.length===1)return picks[0];
  const older=picks.filter(k=>k!==history[1]?.name);
  return draw(older.length&&Math.random()<.85?older:picks)
 }
 return {remember,choose}
}
const habits=(()=>{
 const decks=[
  {chin:6.8,peek:4.7},
  {fringe:4.19,stretch:5.55,ear:4.52},
  {pod:3.8,message:4.5,rings:5.6},
  {music:7.1,closer:4.3},
  {shake:4.1,crush:4.6,blush:5.4},
  {daydream:7.5,yawn:4.3,rub:3.9,ash:3.4}
 ];
 const random=(a,b)=>mix(a,b,Math.random());
 const personalHistory=recentMoves();
 let bag=[],previous='',kind='',age=0,duration=0,fade=1,stopping=false;
 let wait=0,quiet=0,lastX,lastY,over=0,curious=0,stroke=0,shyAway=0,caught=0;
 let tailPhase=0,speed=1,listen=0,earSide=0,hornDelay=32,hornAge=10,hornSide=0;
 let beat=0,lastGust=-100;
 function peekUp(u){
  return smooth(3.13,3.76,u)-smooth(5.54,6.63,u)+smooth(8.79,9.72,u)-smooth(10.66,11.81,u)
 }
 const notice=paint('messageLight',48,86,'#493979',(r,d,label,ctx)=>{
  ctx.drawImage(wallpaper.image,0,0);
  r(2,7,44,21,'#ffedce');r(7,28,6,4,'#ffedce');
  d(11,17,6,'#de709c');
  for(const x of [21,29,37])r(x,16,4,4,'#62477c')
 });
 const effects=[];
 function mote(radius,color){
  const mesh=new T.Mesh(new T.OctahedronGeometry(radius),new T.MeshBasicMaterial({color}));
  scene.add(mesh);mesh.visible=false;effects.push(mesh);return mesh
 }
 const flakes=[mote(.005,0x94807d),mote(.0035,0xd6bca0),mote(.003,0xff853e)];
 function clear(){
  screen.material.map=wallpaper;
  for(const o of effects)o.visible=false;
  beer.resetCan()
 }
 function reset(){
  kind='';previous='';bag=[];quiet=over=curious=stroke=shyAway=caught=0;
  wait=random(7,13);tailPhase=0;speed=1;beat=0;
  clear()
 }
 function napping(){return kind==='sleep'||kind==='doze'}
 function wake(){
  quiet=0;
  if(napping())stopping=true
 }
 function move(e){
  if(!daily.sleeping&&(lastX!==e.clientX||lastY!==e.clientY))wake();
  lastX=e.clientX;lastY=e.clientY
 }
 window.addEventListener('pointermove',move,{passive:true});
 window.addEventListener('mousemove',move,{passive:true});
 // The wallpaper recognises a stroke on click, after pointerdown. Let the
 // canvas resolve the actual body part before deciding whether to wake up.
 window.addEventListener('pointerdown',e=>{if(e.target!==canvas)wake()},{passive:true});
 for(const type of ['keydown','wheel'])window.addEventListener(type,wake,{passive:true});
 function start(name){
  kind=name;age=0;stopping=false;fade=1;caught=0;
  duration=name==='gust'?4.08:name==='doze'?12.4:name==='sleep'?random(20,36):decks[guest.I][name];
  if(name!=='sleep')previous=name
 }
 // Only actions that leave the umbrella arm free can run under the canopy.
 const usesUmbrellaHand=new Set(['gust','chin','rub','fringe','stretch','shake','crush']);
 let rainDeck=false,heldProp=-1;
 function next(){
  const id=guest.I;
  if(!bag.length||rainDeck!==raining||heldProp!==prefs.propMode){
   heldProp=prefs.propMode;rainDeck=raining;
   bag=Object.keys(decks[id]).filter(k=>(!rainDeck||!usesUmbrellaHand.has(k))&&
    (!heldProp||!['ash','rings','pod','shake','crush'].includes(k)))
  }
  const k=personalHistory.choose(id,bag,55);
  if(!k){wait=random(12,21);return}
  bag.splice(bag.indexOf(k),1);personalHistory.remember(id,k);
  start(k)
 }
 function onFace(j){
  if(!tracked||hover)return false;
  const p=j.head.localToWorld(vec(0,-.032,.122)).applyMatrix4(cam.matrixWorldInverse);
  const r=.131*j.head.getWorldScale(vec()).x*cam.projectionMatrix.elements[5]/-p.z;
  p.applyMatrix4(cam.projectionMatrix);
  return Math.hypot((cursorPos.x-p.x)*cam.aspect,cursorPos.y-p.y)<r
 }
 function advance(j,dt,t,p){
  const zone=pet.zoneFor(guest);
  const petting=pet.reactingToTail||(zone!==null&&zone!=='tail'&&(!napping()||pet.patting===guest));
  const busy=motionGate.reserved||duo.engaged||shelter.moving||(raining&&usesUmbrellaHand.has(kind))||petting||pet.motion.press>.06||afterPat.phase;
  if(busy)wake();else quiet+=dt;
  const sleeping=daily.sleeping;
  const watching=!sleeping&&!busy&&onFace(j);
  over=watching?over+dt:0;
  const curiousGoal=smooth(1.65,2.46,over)-smooth(4.25,5.35,over);
  curious+=(curiousGoal-curious)*(1-Math.exp(-6*dt));
  stroke=!festival.gathered&&zone==='head'?stroke+dt:0;
  shyAway+=(smooth(5.3,6.45,stroke)-shyAway)*(1-Math.exp(-5*dt));
  if(kind){
   age+=dt;
   if(sleeping!==napping()||busy||curiousGoal>.1&&kind!=='peek')stopping=true;
   // Let a sleeping character finish the stroke before starting to stir.
   if(!stopping&&kind==='sleep'&&zone&&duration-age>=1.8)duration=max(duration,age+2.15);
   if(kind==='peek'&&age>.65&&age<3.3&&watching&&!caught)caught=age;
   if(stopping)fade=max(0,fade-dt/(kind==='sleep'?.69:.41));
   if(fade<=0||age>=duration){
    if(kind==='sleep')quiet=0;
    clear();kind='';wait=random(11,22)
   }
  }else if(!busy&&!curiousGoal){
   wait-=dt*(duo.visible?[0,.2,.42,.66][prefs.visitRate]:1);
   if(sleeping){
    if(quiet>2.6){
     start(previous==='doze'?'sleep':'doze');
     previous=kind;
     quiet=0
    }
   }else if(!duo.visible&&!raining&&windField.strong>.12&&t-lastGust>10){
    lastGust=t;start('gust')
   }else if(wait<=0)next()
  }
  const w=kind?smooth(0,1,fade)*(smooth(0,kind==='sleep'?2.45:.74,age)-smooth(duration-(kind==='sleep'?1.8:.85),duration,age)):0;
  const nap=kind==='sleep'?w:0;
  const lively=kind==='music'||kind==='shake'||kind==='stretch'||kind==='closer';
  const target=1.04+.08*guest.I+(lively?.85:-.32)*w+1.17*pet.motion.press+1.55*shyAway+.57*curious;
  speed+=(mix(target,.32,nap)-speed)*(1-Math.exp(-3*dt));tailPhase+=dt*speed;
  const trainX=train.position.x-7.785;
  hornDelay-=dt;hornAge+=dt;
  if(!sleeping&&twilight<=.65&&hornDelay<=0&&trafficFlow.moving&&abs(trainX)>11){
   const car=cars.find(c=>c.visible&&abs(c.position.x)>.8&&abs(c.position.x)<4.8);
   if(car){
    hornDelay=random(56,105);hornSide=Math.sign(car.position.x);hornAge=0;
    distantHorn(hornSide)
   }
  }
  const trainNear=train.visible?1-smooth(2,12,abs(trainX)):0;
  const honk=smooth(.055,.18,hornAge)-smooth(.42,1.24,hornAge);
  listen+=(max(trainNear,honk)-listen)*(1-Math.exp(-10*dt));
  earSide+=(mix(clamp(trainX/6,-1,1),hornSide,honk)-earSide)*(1-Math.exp(-6*dt));
  const ring=kind==='rings'?w*(smooth(.36,1.3,age)-smooth(1.97,2.85,age)):0;
  const away=kind==='peek'?smooth((caught||2.67)+.13,(caught||2.67)+.65,age):0;
  return {kind,w,u:age,nap,ring,away}
 }
 function earStroke(u){
  return sin(PI*smooth(1.26,1.96,u))-.6*sin(PI*smooth(1.96,2.26,u))
    +.88*sin(PI*smooth(2.26,2.86,u))-.33*sin(PI*smooth(2.86,3.16,u))
 }
 function hair(motion){
  if(kind==='gust'&&!motion.press&&!stopping){
   const hold=smooth(.18,1.15,age)-smooth(2.79,3.85,age);
   return {press:.94*hold,side:-.63,sweep:-.36*hold}
  }
  if(kind!=='fringe'||motion.press||stopping)return motion;
  const sweep=smooth(1.19,2.56,age);
  const contact=smooth(1.11,1.51,age)-smooth(2.44,3.15,age);
  return {press:contact*.87,side:-.19-.81*sweep,sweep:-.79*sin(PI*sweep)}
 }
 function pose(j,f,t,dt){
  const {kind:k,w,u,nap,away}=f,h=j.head,b=j.body;
  const wave=sin(u*2.4),sway=sin(u*1.56);
  const interest=curious*(1-nap),side=guest.I%2?1:-1;
  h.rotation.z+=side*(.218*interest-.19*shyAway);
  h.rotation.x+=-.065*interest+.126*shyAway;
  h.rotation.y-=side*.32*shyAway;
  b.rotation.z+=side*(.042*interest-.074*shyAway);
  b.rotation.x-=.054*shyAway;
  for(const s of [-1,1]){
   const ear=j['ear'+s],direct=listen*(1-nap)*(1-.72*pet.motion.press)*(.68+.31*s*earSide);
   ear.rotation.y=(.33*earSide-.155*s)*direct;
   ear.rotation.x=-.21*direct+.12*nap;
   ear.rotation.z+=s*(.19*direct+.10*interest-.22*nap-.24*shyAway)
  }
  if(duo.action!=='hug')guest.tailPose(tailPhase,max(nap,duet.drowsy(guest)),pet.motion.press,j.tail.rotation.y-.37*sin(t*1.1),pet.motion.tail);
  if(!k)return;
  // The head leads. Keep the shoulder solver free to seat the supporting arm.
  function look(pitch,yaw,roll,lean=0,twist=0){
   h.rotation.x=mix(h.rotation.x,pitch,w);
   h.rotation.y=mix(h.rotation.y,yaw,w);
   h.rotation.z=mix(h.rotation.z,roll,w);
   b.rotation.x+=lean*w;b.rotation.y+=twist*w
  }
  switch(k){
   case 'gust':{
    const hold=smooth(.08,1.15,u)-smooth(2.59,3.94,u);
    look(.17+.125*hold,.09+.18*hold,.04+.137*hold,.056*hold,-.064*hold);
    b.rotation.z+=.06*hold*w;
    j['arm-1'].position.y+=.032*w*hold;
    for(const s of [-1,1])j['ear'+s].rotation.z-=s*.15*hold*w;
    break
   }
   case 'doze':{
    const peek=peekUp(u);
    const drop=smooth(.29,2.33,u)-smooth(3.39,4.14,u)+smooth(6.03,8.19,u)-smooth(9.07,9.76,u);
    look(.233+.255*drop-.147*peek+.018*sway,.19-.11*peek,-.17-.088*drop+.096*peek,-.048*drop);
    b.position.y-=w*(.014+.031*drop);b.rotation.z-=.076*drop*w;break
   }
   case 'sleep':
    look(.45+.026*sway,.27,-.36+.019*wave,-.144,-.045);
    b.rotation.z-=.224*w;b.position.y-=(.075+.009*sway)*w;
    j.arm1.position.y+=.036*w;break;
   case 'daydream':
    look(.172+.024*sway,.72+.055*wave,-.16,-.103,.21);
    b.rotation.z-=.152*w;b.position.y-=.052*w;break;
   case 'yawn':
    look(.124-.27*sin(PI*smooth(.18,3.27,u))+.054*smooth(2.67,3.6,u),-.095,.098,-.105);
    j['arm-1'].position.y+=.032*w;break;
   case 'rub':
    look(.285+.016*sin(9*u),-.096,.182,.086);break;
   case 'ash':
   case 'pod':
    look(.44+.025*wave,.59,-.103,.036,.155);break;
   case 'fringe':{
    const sweep=smooth(1.19,2.56,u),dip=sin(PI*smooth(.14,2.53,u));
    look(.143+.103*dip,.049+.258*sweep,.042+.128*dip,.048*dip,-.068*dip);
    j['arm-1'].position.y+=.023*w*(.32+.68*dip);
    b.rotation.z+=.052*dip*w;break
   }
   case 'ear':{
    const tilt=smooth(.65,1.65,u)-smooth(2.96,3.91,u);
    const rub=earStroke(u);
    look(.112+.091*tilt-.025*rub,.15+.15*tilt,.014+.226*tilt+.024*rub,.034*tilt);
    const ear=j['ear-1'];
    ear.rotation.z+=w*(.18*tilt+.103*earStroke(u-.077)-.147*sin(PI*smooth(3.12,3.48,u)));
    ear.rotation.x-=w*.125*tilt;
    b.rotation.z+=.062*tilt*w;
    j['arm-1'].position.y+=w*(.026*tilt+.004*rub);break
   }
   case 'stretch':{
    const rise=smooth(.42,2.02,u)-smooth(3.35,5.07,u);
    const inhale=sin(PI*smooth(.17,4.94,u));
    const settle=sin(PI*smooth(4.02,5.47,u));
    look(.19-.333*rise+.053*settle,.11-.29*inhale,-.032-.156*rise+.053*settle,-.105*inhale,.085*rise);
    b.rotation.z-=w*(.152*rise-.035*settle);
    b.position.y+=w*(.042*inhale-.027*settle);
    j['arm-1'].position.y+=w*(.048*rise+.008*inhale);break
   }
   case 'message':
    look(.528+.022*wave,.88,-.095,.023,.355);
    b.rotation.z-=.083*w;break;
   case 'rings':
    look(.112-.107*smooth(2,3,u),.16,-.026,-.01,.075);break;
   case 'music':{
    const pulse=musicPulse();
    beat+=(pulse-beat)*(1-Math.exp(-dt*(pulse>beat?13:4)));
    const rhythm=sin(u*3.84+.16*sin(1.53*u));
    look(.155+.056*sin(u*7.68)+beat*.115,.125+.147*rhythm,.122*rhythm-.047);
    b.rotation.z+=.056*w*sin(u*3.84-.45);
    j['arm-1'].position.y+=w*(.013*rhythm+.012*beat);break
   }
   case 'closer':{
    const lean=smooth(.18,1.24,u)-smooth(2.7,4.15,u);
    look(.079,.076,.157+.03*wave,.34*lean);
    b.rotation.z-=.052*w;b.position.y-=.032*w*lean;break
   }
   case 'shake':
   case 'crush':
    look(.338+.034*wave,-.36,.064,.056,-.079);break;
   case 'blush':
    look(.141+.061*wave,.11+.13*sway,-.129+.088*sway,-.04);
    b.rotation.z+=.076*w*sin(1.58*u-.38);break;
   case 'chin':
    look(.142+.095*smooth(.69,1.41,u)+.019*sway,.108,-.062+.076*sway,.128);
    b.position.y-=.029*w;break;
   case 'peek':
    look(.125+.113*away,-.14-.49*away,.091-.151*away,.052,-.11*away);break
  }
 }
 // Discrete eyelid heights and lip shapes use the same texel grid as the
 // original face. Reuse the actor's own irises, brow spacing and mouth line.
 function expression(x,y,lids,smile,round,rose,owner=guest){
  const key=['idle',x,y,lids,smile,round,rose].join('_');
  if(textures[key])return textures[key];
  const source=lids===4?textures.blink:gazeTexture(x,y,owner);
  const v=owner.modelEdit.current,skin='#ffdcba',ink='#572e38';
  const tex=paint(key,64,64,skin,(r,d,label,ctx)=>{
   ctx.drawImage(source.image,0,0);
   for(const s of [-1,1]){
    const mid=s<0?20-v.spacing:43+v.spacing,cy=35+v.eyeY;
    if(lids&&lids<4){
     // Lower the upper lash before bringing the two lids together.
     const w=Math.round(8*v.eyeW/100);
     const top=cy-Math.round(5*v.eyeH/100);
     const line=top+Math.round(lids*2*v.eyeH/100);
     r(mid-w-2,top,2*w+4,line-top+1,skin);
     r(mid-w+1,line,2*w-2,1,ink);
     r(mid-w+3,line+1,2*w-5,1,ink);
     r(mid+(s<0?-w-1:w-2),line-1,3,1,ink)
    }
    if(rose){
     ctx.globalAlpha=rose*.127;
     d(mid+s,cy+8,4,'#ff777e');r(mid-6,cy+7,13,3,'#ed727a');
     ctx.globalAlpha=1
    }
   }
   const m=50+v.mouthY;
   if(smile||round)r(23,m-2,18,9,skin);
   if(smile){
    const span=smile+2;
    r(32-span,m+1,2*span,1,ink);
    r(31-span,m,2,1,ink);r(31+span,m,2,1,ink);
    if(smile===3)r(30,m+2,4,1,'#ee8e7c')
   }
   if(round){
    const a=min(round,3);
    r(32-a,m+1-round,a*2,1+round*2,ink);
    if(round>1){
     r(31-a,m+2-round,2+2*a,round*2-1,ink);
     r(31,m+round-1,3,2,'#f49084')
    }
   }
  });
  tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
  return tex
 }
 function face(f,blink){
  const {kind:k,u,w}=f;
  if(shelter.smile>.18&&!blink)return expression(0,0,0,Math.round(2*shelter.smile),0,Math.round(2*shelter.smile));
  if(!k||w<.035)return null;
  const span=(a,b,c,d)=>smooth(a,b,u)-smooth(c,d,u);
  let x=0,y=0,lids=0,smile=0,round=0,rose=0;
  switch(k){
   case 'gust':lids=.81*span(.36,1.02,1.57,2.46);x=1;break;
   case 'doze':{
    const peek=peekUp(u);
    rose=.75*pet.sleepBlush;
    lids=(.47+.53*(span(.5,1.53,3.1,3.7)+span(6,7.2,8.7,9.69)))*(1-peek);
    smile=.39*peek;x=-peek;y=-peek;break
   }
   case 'sleep':
    rose=.75*pet.sleepBlush;
    lids=smooth(.11,.83,w)+.35*span(.48,.83,1.01,1.32);
    break;
   case 'yawn':
    lids=span(.24,.79,3.08,3.85);
    round=span(.71,1.59,2.44,3.31);break;
   case 'rub':lids=span(.41,.8,3.06,3.51);break;
   case 'fringe':
    x=-span(.25,.61,1.67,2.37);
    lids=.8*span(1.01,1.27,1.43,1.78);smile=.42*span(2.1,2.76,3.21,3.89);break;
   case 'ear':
    lids=span(1.29,1.69,2.58,3.22);
    smile=.73*span(1.41,2.13,3.06,3.85);break;
   case 'stretch':
    lids=span(.75,1.51,3.77,4.61);smile=span(1.63,2.43,3.55,4.54);break;
   case 'music':
    lids=span(1.13,1.75,4.67,5.18);smile=span(.87,1.71,5.71,6.53);break;
   case 'closer':
    round=.29*span(.45,.72,1.6,1.96);
    lids=span(2.18,2.54,3.08,3.5);smile=span(1.95,2.69,3.24,3.99);break;
   case 'blush':
    rose=span(.15,1.52,4.06,5.15);lids=.57*rose;
    smile=.72*span(.95,1.76,3.84,4.72);break;
   case 'rings':
    round=.31*(span(2.46,2.63,2.84,3.02)+span(3.17,3.35,3.61,3.81));
    lids=.43*span(1.15,1.53,2.05,2.38);break;
   case 'chin':
    lids=.37*span(1.14,1.55,2.72,3.25)+span(3.42,3.95,4.31,4.77);
    smile=.67*span(2.9,3.67,4.93,5.66);break;
   case 'peek':{
    const moment=caught||2.67;
    x=2-4*smooth(moment,moment+.14,u);
    lids=span(moment+.11,moment+.21,moment+.26,moment+.36);
    rose=.49*smooth(moment+.13,moment+.77,u);break
   }
   case 'daydream':x=2;lids=.42*span(1.74,2.55,5.52,6.53);break;
   case 'message':case 'ash':case 'pod':x=2;y=1;break;
   case 'shake':case 'crush':x=-2;y=1;break
  }
  const eyeLead=smooth(.02,.37,w);
  x=Math.round(mix(2*gaze.x,x,eyeLead));
  y=Math.round(mix(-gaze.y,y,eyeLead));
  const close=blink?4:Math.round(4*min(1,lids)*smooth(0,.48,w));
  const soft=Math.round(3*smile*w),mouth=Math.round(4*round*w),warm=Math.round(4*rose*w);
  if(!soft&&!mouth&&!warm&&(close===0||close===4))return close?textures.blink:gazeTexture(x,y);
  return expression(x,y,close,soft,mouth,warm)
 }
 // Follow a landmark on the moving head. Bow the path out past the sleeve
 // and rotate the palm independently of the bend in the forearm.
 function touch(j,s,x,y,z,w,curl=.44){
  if(!w)return;
  const wrist=j['wrist'+s],arm=j['arm'+s];
  const point=j.body.worldToLocal(j.head.localToWorld(vec(x,y,z)));
  const axis=vec(-s*.29,.945,-.154).normalize();
  const right=vec().crossVectors(axis,vec(0,0,-1)).normalize();
  const palm=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,axis.clone().negate(),vec().crossVectors(right,axis).negate()));
  const end=point.addScaledVector(axis,-.105);
  const start=j.body.worldToLocal(wrist.getWorldPosition(vec()));
  const comb=guest.I===1;
  const goal=start.lerp(end,w),arc=sin(w*PI);
  goal.x+=s*(comb?.034:.052)*arc;goal.z+=(comb?.181:.093)*arc;
  const initial=arm.quaternion.clone().multiply(j['elbow'+s].quaternion).multiply(wrist.quaternion);
  const via=comb?eulerGrip(-1.48,.52,.08):eulerGrip(-1.48,0,s*.36);
  const pose=initial.slerp(via,smooth(0,.63,w)).slerp(palm,smooth(.37,1,w));
  if(comb){
   const bend=vec(-.34,-1,-.365).lerp(vec(-.81,-.92,.67),smooth(.32,.97,w));
   reachFor(j,s,goal,pose,smooth(0,.29,w),bend)
  }else reachFor(j,s,goal,pose,smooth(0,.54,w),vec(s*.72,-1,.65));
  const forearm=arm.quaternion.clone().multiply(j['elbow'+s].quaternion);
  wrist.quaternion.copy(forearm.invert().multiply(pose));
  easePalm(wrist,.94);
  passFingers(j,s,curl*w)
 }
 function arms(j,f){
  const {kind:k,w,u}=f;
  if(!k||!w)return;
  // Keep the head tilt, ear twitch and yawn without reaching through the shaft.
  if(shelter.busy&&(k==='ear'||k==='yawn'))return;
  const hand=(delay,length)=>smooth(0,1,fade)*(smooth(delay,delay+length,u)-smooth(duration-length-delay,duration-delay,u));
  const rub=sin(9*u+.26*sin(3*u));
  switch(k){
   case 'gust':{
    const a=hand(.06,.98),press=smooth(.69,1.41,u);
    touch(j,-1,-.102-.038*press,.076+.032*press+.006*sin(u*4),.171-.039*press,a,.28);
    break
   }
   case 'chin':
    for(const s of [-1,1])touch(j,s,s*.069,-.106,.12,hand(s===1?.22:.035,1.06),.65);
    break;
   case 'yawn':touch(j,-1,-.009,-.119,.181,hand(.16,1.09),.62);break;
   case 'rub':touch(j,-1,-.039+.013*rub,-.042+.009*cos(9*u),.151,hand(.11,.96),.94);break;
   case 'fringe':{
    const sweep=smooth(1.19,2.56,u);
    const tuck=smooth(2.33,2.91,u)-smooth(2.96,3.54,u);
    const weight=hand(.085,1.13);
    touch(j,-1,-.033-.114*sweep-.01*tuck,.056+.037*sin(PI*sweep)-.021*tuck,
     .174-.077*sweep-.018*tuck,weight,.16+.22*tuck);break
   }
   case 'ear':{
    const rub=earStroke(u),lift=hand(.12,1.22);
    touch(j,-1,-.157+.012*rub,.128+.021*rub,.061-.018*rub,lift,.26+.17*rub);break
   }
   case 'stretch':{
    const a=j['arm-1'],e=j['elbow-1'],wrist=j['wrist-1'];
    // Fold the elbow on the way up. The wrist trails through the stretch
    // and releases before the shoulder drops back down.
    const arc=(a,b,c,d)=>(smooth(a,b,u)-smooth(c,d,u))*smooth(0,1,fade);
    const reach=arc(.26,1.99,3.48,5.33),extend=arc(.84,2.37,3.28,4.91);
    const fold=arc(.08,.96,1.01,2.12)+.68*arc(3.34,4.21,4.33,5.32);
    const unroll=arc(1.23,2.55,3.15,4.61);
    a.rotation.z-=reach*(2.31+.062*sin(2.34*u));
    a.rotation.x-=.36*reach+.095*fold;
    a.rotation.y+=.14*extend;
    e.rotation.z-=.36*extend+.81*fold;
    e.rotation.x+=.32*extend-.64*fold;
    wrist.rotation.z+=.38*fold-.44*unroll;
    wrist.rotation.x+=.22*unroll;
    wrist.rotation.y-=.52*unroll;
    passFingers(j,-1,.53*fold);break
   }
   case 'ash':
   case 'pod':{
    const tap=k==='ash'?sin(PI*smooth(1.14,1.46,u))+.78*sin(PI*smooth(1.66,1.94,u)):0;
    const wrist=j.wrist1;
    const goal=j.body.worldToLocal(wrist.getWorldPosition(vec()));
    goal.y+=w*(k==='ash'?.077-.027*tap:.156+.019*sin(4*u));
    goal.z+=w*(k==='ash'?.015:.147);
    goal.x-=.044*w;
    const q=j.arm1.quaternion.clone().multiply(j.elbow1.quaternion).multiply(wrist.quaternion);
    q.multiply(eulerGrip(-.28*tap,.13*w,w*(k==='ash'?-.38*tap:.34*sin(4*u))));
    reachFor(j,1,goal,q,w,vec(.76,-.86,-.52));break
   }
   case 'shake':case 'crush':beer.idle(j,k,u,w);break
  }
 }
 function vape(j,lips,axis,w){
  const wrist=j.wrist1;
  const from=j.body.worldToLocal(wrist.getWorldPosition(vec()));
  const start=j.arm1.quaternion.clone().multiply(j.elbow1.quaternion).multiply(wrist.quaternion);
  const pose=start.slerp(eulerGrip(-1.48,0,0),smooth(0,.57,w))
   .slerp(eulerGrip(-2.12,-1.52,-.11),smooth(.32,1,w));
  const grip=lips.clone().addScaledVector(axis,.033);
  const target=grip.clone().sub(pinch.clone().applyQuaternion(pose));
  const arc=sin(w*PI);
  from.lerp(target,w).add(vec(.044*arc,.064*arc,.074*arc));
  const pole=vec(.66,-1,-.51).lerp(vec(.74,-.82,.86),w);
  reachFor(j,1,from,pose,smooth(0,.32,w),pole);
  wrist.quaternion.copy(j.arm1.quaternion.clone().multiply(j.elbow1.quaternion).invert().multiply(pose))
 }
 function axis(f,dir){
  const {kind:k,w,u}=f;
  if(k==='pod')dir.lerp(vec(.42+.31*sin(4*u),.89,.36),w).normalize();
  if(k==='ash'){
   const flick=sin(PI*smooth(1.14,1.46,u))+.78*sin(PI*smooth(1.66,1.94,u));
   dir.lerp(vec(.93,-.17-.51*flick,-.25),w).normalize()
  }
 }
 let lastAge=0;
 function finish(f,j,lips){
  const {kind:k,w,u}=f;
  if(k==='message'){
   screen.material.map=w>.17?notice:wallpaper;
   screen.material.color.setScalar(1+w*(1.25+.25*sin(8*u)))
  }
  if(k==='ash'){
   for(let i=0;i<flakes.length;i++){
    const piece=flakes[i],a=u-[1.31,1.79,1.815][i];
    if(a>=0&&a<.61&&w>.35){
     if(!piece.visible)piece.userData.origin=hers.tip.clone();
     piece.visible=true;piece.position.copy(piece.userData.origin);
     piece.position.x+=a*(.107+.036*i);piece.position.y-=a*(.066+1.74*a);
     piece.position.z-=a*.15;piece.rotation.x=a*11;
     piece.scale.setScalar(1-smooth(.18,.59,a))
    }else piece.visible=false
   }
  }
  if(k==='rings'&&!stopping){
   for(const time of [2.68,3.36]){
    if(lastAge>=time||u<time)continue;
    const forward=vec(.58,.04,1).transformDirection(j.head.matrixWorld);
    const side=vec().crossVectors(vec(0,1,0),forward).normalize();
    for(let n=0;n<32;n++){
     const a=n*tau/32;
     const out=side.clone().multiplyScalar(cos(a)).addScaledVector(vec(0,1,0),sin(a));
     const start=lips.clone().addScaledVector(forward,.023).addScaledVector(out,.016);
     emit(start,forward.clone().multiplyScalar(.49+.012*sin(3*a)).addScaledVector(out,.155),.014,.54,1.75)
    }
   }
  }
  lastAge=u
 }
 return {reset,advance,pose,arms,axis,finish,face,vape,hair,expression,wake,get tailTime(){return tailPhase},get napping(){return napping()},get needsBoth(){return usesUmbrellaHand.has(kind)},get busy(){return !!kind},get action(){return kind},get tilt(){return curious},get avoid(){return shyAway}}
})();

