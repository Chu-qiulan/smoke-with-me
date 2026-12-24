
'use strict';
// One pointer, independent spring and release animations for each visible guest.
const pet=(()=>{
 const desktop=document.documentElement.hasAttribute('data-wallpaper');
 const freeHand=Symbol('unpressed mouse');
 let lastMotion=0,offTarget=0;
 let id=null,skipClick=false,anchorY=0,centerX=0,radius=1;
 const spring=()=>({x:0,v:0,target:0});
 function state(response){
  return {response,lean:spring(),nod:spring(),weight:spring(),brush:spring(),
   motion:{sweep:0,press:0,side:0,tail:0},pressedAt:0,part:'head',side:1,dreaming:false,
   tailAt:0,tailEnd:0,tailRate:1}
 }
 const main=state(afterPat),others=new Map();
 let current=main,recipient=null,tap=null;
 // Play one glance per stroke, including taps shorter than one frame.
 function asleep(g){return g===guest?habits.napping||duet.drowsy(g)>.45:duo.napping}
 function reacting(g=guest){
  const pat=forGuest(g);
  return !!pat&&elapsed<pat.tailEnd&&!asleep(g)&&!festival.active
 }
 function tailLook(g=guest){
  if(!reacting(g)||(g===guest&&elapsed-started<12))return 0;
  const {tailAt,tailEnd,tailRate}=forGuest(g);
  const u=(elapsed-tailAt)*tailRate;
  return (smooth(.07,.21,u)-smooth(.83,1.09,u))*smooth(0,.2,tailEnd-elapsed)*(1-.65*handset.progress)
 }
 function tailReaction(j,turn,lift,g=guest){
  if(!reacting(g))return;
  const {tailAt,tailEnd,tailRate}=forGuest(g),sign=g===guest?1:-1;
  const u=(elapsed-tailAt)*tailRate,fade=smooth(0,.2,tailEnd-elapsed);
  const strength=expressions[g.I].flinch*fade;
  // The ear nearest this character's tail folds first, then rebounds.
  for(const s of [-1,1]){
   const v=u-(s*sign>0?.065:0),ear=j['ear'+s];
   const twitch=(smooth(0,.11,v)-smooth(.11,.24,v))-.36*(smooth(.15,.26,v)-smooth(.26,.43,v));
   const flick=twitch*strength*(s*sign<0?1:.48);
   ear.rotation.z+=s*.38*flick;
   ear.rotation.x-=.16*flick;
   ear.rotation.y-=sign*.21*flick
  }
  const free=(1-.68*handset.progress)*(1-turn)*(1-lift)*(g===guest&&elapsed-started<12?.2:1);
  const glance=(smooth(.14,.58,u)-smooth(.92,1.53,u))*free;
  const shoulder=(smooth(.26,.71,u)-smooth(.99,1.62,u))*free;
  const h=j.head.rotation;
  h.y=mix(h.y,sign*(-.85+.045*sin(u*6)),glance*fade);
  h.x+=.21*glance*strength;
  h.z+=sign*.102*glance*strength;
  j.body.rotation.y-=sign*.135*shoulder*strength;
  j.body.rotation.z+=sign*.041*shoulder*strength
 }
 function forGuest(g){
  return g===guest?main:others.get(g)
 }
 const pick=new T.Raycaster(),point=new T.Vector2();
 // The visible meshes carry the current rig transforms, including ears,
 // hair and hats. Pick the closest head, excluding long hair below the jaw.
 function groupHit(){
  let best=Infinity,who=null;
  for(const g of guests){
   if(!g?.resident.root.visible)continue;
   const h=g.resident.joints.head,targets=[];
   h.updateWorldMatrix(true,true);
   h.traverseVisible(o=>{if(o.isMesh)targets.push(o)});
   for(const hit of pick.intersectObjects(targets,false)){
    if(hit.distance>=best)break;
    if(h.worldToLocal(hit.point).y<=-.16)continue;
    best=hit.distance;who=g;break
   }
  }
  return who?['head',1,who]:null
 }
 function bodyHit(e){
  if(transition>=0||framing.inMatte(e.clientY))return null;
  point.set(2*e.clientX/canvas.clientWidth-1,1-2*e.clientY/canvas.clientHeight);
  pick.setFromCamera(point,cam);
  if(festival.gathered)return groupHit();
  // Sort both sets of visible meshes together, even when the two lean in.
  const other=duo.visible?guests[duo.visitor]:null;
  const targets=[];
  function gather({resident:{root}}){
   root.updateWorldMatrix(true,true);
   root.traverseVisible(o=>{if(o.isMesh)targets.push(o)})
  }
  gather(guest);
  if(other)gather(other);
  for(const hit of pick.intersectObjects(targets,false)){
   let owner=hit.object;
   while(owner!==guest.resident.root&&owner!==other?.resident.root)owner=owner.parent;
   const g=owner===guest.resident.root?guest:other;
   const {root,joints:j}=g.resident;
   const q=j.body.worldToLocal(hit.point.clone());
   let bone=hit.object.parent;
   while(bone!==root&&j[bone.name]!==bone)bone=bone.parent;
   const name=bone.name;
   if(bone===j.head||name.startsWith('ear')){
    if(j.head.worldToLocal(hit.point.clone()).y>-.16)return ['head',1,g];
    continue
   }
   if(/^(arm|elbow|wrist)/.test(name)){
    const s=name.endsWith('-1')?-1:1;
    return [name.startsWith('arm')&&bone.worldToLocal(hit.point.clone()).y>-.06?'shoulder':'arm',s,g]
   }
   const s=q.x<0?-1:1;
   if(bone===j.body){
    // A thick parka can overlap the upper arm. Keep its outer edge responsive.
    const arm=j['arm'+s].position,edge=Math.abs(q.x)-Math.abs(arm.x);
    const height=q.y-arm.y;
    if(edge>-.045&&height>-.067)return ['shoulder',s,g];
    if(edge>.012&&height>-.29)return ['arm',s,g];
    return ['body',s,g]
   }
   if(bone===j.tail)return ['tail',s,g];
   if(bone===root||name.startsWith('leg'))return ['body',s,g]
  }
  return null
 }
 function target(e){
  const {lean,nod,brush}=current;
  const x=(e.clientX-centerX)/radius,y=(e.clientY-anchorY)/radius;
  lean.target=Math.tanh(x*1.27);
  nod.target=Math.tanh(y*1.65);
  brush.target=Math.tanh(x*1.6)
 }
 function down(e){
  if(!e.isPrimary||e.button!==0||id!==null)return;
  skipClick=false;
  const prop=hit(e.clientX,e.clientY);
  tap=null;
  if(prop){
   if(e.pointerType==='touch')tap={id:e.pointerId,prop,x:e.clientX,y:e.clientY};
   return
  }
  const hitPart=bodyHit(e);
  if(!hitPart){habits.wake();return}
  begin(e,hitPart,e.pointerId);
  canvas.setPointerCapture(id)
 }
 function begin(e,hitPart,owner){
  recipient=hitPart[2]||guest;
  if(recipient!==guest&&!others.has(recipient))others.set(recipient,state(createPatResponse()));
  current=forGuest(recipient);
  current.response.cancel();
  [current.part,current.side]=hitPart;
  current.dreaming=current.part!=='head'&&asleep(recipient);
  if(current.part==='tail'&&!current.dreaming&&!festival.active){
   if(!reacting(recipient)){
    current.tailAt=elapsed;
    current.tailRate=.78+.22*expressions[recipient.I].flinch;
    current.tailEnd=elapsed+1.62/current.tailRate
   }
  }else current.tailEnd=min(current.tailEnd,elapsed+.2);
  if(recipient===guest&&current.part==='head')habits.wake();
  const h=recipient.resident.joints.head;
  const center=h.getWorldPosition(vec()),depth=-center.clone().applyMatrix4(cam.matrixWorldInverse).z;
  centerX=current.part!=='head'?e.clientX:(1+center.project(cam).x)*canvas.clientWidth/2;
  radius=max(18,.175*h.getWorldScale(vec()).x*cam.projectionMatrix.elements[0]*canvas.clientWidth/(2*depth));
  anchorY=e.clientY;id=owner;current.pressedAt=elapsed;skipClick=owner!==freeHand;
  lastMotion=performance.now();offTarget=0;
  hover=null;tracked=false;current.weight.target=1;
  target(e);canvas.style.cursor='grabbing';
 }
 function release(finished,tapped){
  const {part,response,weight,lean,nod,brush}=current;
  if(finished&&part==='head')response.start(elapsed);
  if(tapped&&weight.x<.45)weight.v=max(weight.v,18);
  weight.target=lean.target=nod.target=brush.target=0
 }
 function stroke(e,zone){
  // Move directly to a neighbour without surrendering pointer capture.
  if(zone?.[2]&&zone[2]!==recipient&&region(zone[0])===region(current.part)){
   release(true,false);begin(e,zone,id)
  }else target(e)
 }
 function move(e){
  if(id!==null){
   if(e.pointerId===id){
    if(e.pointerType==='mouse'&&!(e.buttons&1))end(e);else stroke(e,festival.gathered||duo.visible?bodyHit(e):null)
   }
   return
  }
  if(!e.isPrimary)return;
  pointAt(e);
  if(!hover&&bodyHit(e))canvas.style.cursor='grab'
 }
 function end(e,finished=e?.type==='pointerup'){
  if(tap&&(!e||e.pointerId===tap.id)){
   const start=tap;tap=null;
   if(e?.type==='pointerup'&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<18&&hit(e.clientX,e.clientY)===start.prop)useProp(e)
  }
  if(id===null||e?.pointerId!=null&&e.pointerId!==id)return;
  const prev=id;id=null;
  release(finished,e?.type==='pointerup');
  recipient=null;current=main;
  if(prev!==freeHand&&canvas.hasPointerCapture(prev))canvas.releasePointerCapture(prev);
  canvas.style.cursor='default';hover=null;tracked=false;
  if(e?.type==='pointerup'&&e.pointerType==='mouse')move(e)
 }
 function clear(pat){
  const {response,lean,nod,weight,brush,motion}=pat;
  pat.tailEnd=0;pat.dreaming=false;
  response.cancel();
  for(const s of [lean,nod,weight,brush])s.x=s.v=s.target=0;
  motion.sweep=motion.press=motion.side=motion.tail=0
 }
 function leave(g){
  if(!others.has(g))return;
  if(recipient===g)end();
  clear(others.get(g))
 }
 function reset(){
  end();clear(main);
  for(const s of others.values())clear(s)
 }
 // Explorer also sees button drags. Only a completed click can arm the
 // wallpaper gesture. In particular, hover or a stray mouseup never starts it.
 function bindDesktop(){
  let press=null;
  function cancel(){
   press=null;reset();hover=null;tracked=false
  }
  function moved(e){
   return Math.hypot(e.clientX-press.x,e.clientY-press.y)>6
  }
  canvas.addEventListener('mousedown',e=>{
   if(e.button===0)press={x:e.clientX,y:e.clientY,drag:false}
  });
  canvas.addEventListener('mousemove',e=>{
   const now=performance.now();
   if(press&&!press.released&&moved(e))press.drag=true;
   if(e.buttons){
    if(press?.drag)end();
    return
   }
   if(id===freeHand){
    if(now-lastMotion>1500)end(null,true);
    else{
     const zone=hit(e.clientX,e.clientY)?null:bodyHit(e);
     const inside=zone&&region(current.part)===region(zone[0]);
     if(inside){
      lastMotion=now;offTarget=0;stroke(e,zone);return
     }
     if(!offTarget)offTarget=now;
     if(now-offTarget<145)return;
     end(null,true)
    }
   }
   pointAt(e);
   if(!hover&&bodyHit(e))canvas.style.cursor='pointer'
  });
  canvas.addEventListener('mouseup',e=>{
   if(e.button===0&&press){press.drag||=moved(e);press.released=true}
  });
  canvas.addEventListener('click',e=>{
   const drag=press&&(press.drag||moved(e));press=null;
   const previous=id===freeHand?recipient:null;
   end(null,!drag&&e.button===0);
   // Leave the normal phone click handler intact, even during a stroke.
   if(!drag&&e.button===0&&hit(e.clientX,e.clientY))return;
   e.stopImmediatePropagation();
   if(drag||e.button!==0||transition>=0)return;
   const zone=bodyHit(e);
   if(!zone){if(!previous)habits.wake();return}
   // The subject moves while held. A second click still releases the
   // original stroke even if another part has moved under the pointer.
   if(previous===(zone[2]||guest))return;
   begin(e,zone,freeHand)
  },true);
  canvas.addEventListener('mouseleave',cancel);
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
  window.wallpaperPropertyListener={
   setPaused(paused){if(paused)cancel()}
  }
 }
 function region(part){return part==='head'||part==='tail'?part:'body'}
 function bind(){
  if(desktop){bindDesktop();return}
  canvas.onpointerdown=down;canvas.onpointermove=move;
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end;
  canvas.onpointerleave=()=>{if(id===null){hover=null;tracked=false}};
  window.addEventListener('blur',()=>end());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end()})
 }
 function advance(s,k,damp,step){
  s.v+=(k*k*(s.target-s.x)-damp*k*s.v)*step;
  s.x+=s.v*step
 }
 function pose(dt,t,lift,g=guest){
  const pat=forGuest(g);
  if(!pat)return;
  const {weight,lean,nod,brush,part,side,pressedAt,motion,response}=pat;
  if(g===guest&&id===freeHand){
   const now=performance.now();
   if(now-lastMotion>1500||(offTarget&&now-offTarget>145))end(null,true)
  }
  const count=max(1,Math.ceil(dt*120)),step=dt/count;
  for(let i=0;i<count;i++){
   advance(weight,weight.target?22:13,1.91,step);
   advance(lean,14,1.44,step);advance(nod,13,1.62,step);advance(brush,22,1.52,step)
  }
  const amount=clamp(weight.x,0,1),x=lean.x,y=nod.x;
  const j=g.resident.joints,h=j.head;
  if(g===guest){
   guest.restHead??=h.position.clone();
   h.position.copy(guest.restHead);
   guest.shoulders??=[j['arm-1'].position.y,j.arm1.position.y];
   j['arm-1'].position.y=guest.shoulders[0];j.arm1.position.y=guest.shoulders[1]
  }
  motion.press=part==='head'?amount:0;motion.sweep=motion.press*Math.tanh(brush.v*.21);motion.side=brush.x;
  motion.tail=0;
  response.pose(t,j,lift,g);
  if(amount<.0001)return;
  const a=amount*(1-.52*lift),time=t-pressedAt;
  const style=expressions[g.I],pulse=Math.exp(-4.4*time)*sin(time*11);
  const shift=Math.sin(time*3.35+g.I);
  if(part==='tail'){
   const flick=.39+.16*sin(5.6*time)+.43*pulse-.15*y+(g===guest?1:-1)*(.27*x+.18*Math.tanh(brush.v*.2));
   motion.tail=a*flick*(pat.dreaming?.46:1);
   return
  }
  if(pat.dreaming)return;
  if(part==='head'){
   h.position.x+=a*.018*x;
   h.position.y-=a*(.008+.004*y+.002*sin(time*4.5));
   h.rotation.y+=a*(.269*x+.016*sin(time*2.5));
   h.rotation.x+=a*(style.duck+.134*y+.021*sin(time*4.55));
   h.rotation.z+=a*(style.tilt-.168*x-.027*sin(time*3.3))
  }else{
   // Turn about the hips before solving the supporting arm against the rail.
   const b=a*style.flinch,shoulder=part==='shoulder',arm=part==='arm';
   const shrug=shoulder?.028:arm?.012:.007;
   const twist=shoulder?.079:arm?.09:.145;
   const away=side*(shoulder?.066:arm?.045:.057);
   j.body.rotation.y+=b*(side*twist+.108*x);
   j.body.rotation.x+=b*(.045+.056*pulse+.029*y);
   j.body.rotation.z+=b*(away-.085*x+.009*shift);
   j.body.position.y+=b*(.005+.012*pulse-.007*y);
   j['arm'+side].position.y+=b*shrug*(1+.38*pulse-.32*y);
   const free=g===guest?-1:1,upper=j['arm'+free],fore=j['elbow'+free];
   if(side===free&&arm){
    upper.rotation.z+=free*b*(.27+free*.14*x+.054*shift);
    upper.rotation.x-=b*(.196-.097*y);
    fore.rotation.x-=b*(.41-.23*y+.06*shift);
    fore.rotation.z-=free*b*.15
   }else{
    upper.rotation.z+=free*b*(.09+.057*pulse);
    fore.rotation.x-=b*(.19+.09*pulse)
   }
   h.rotation.y+=a*(side*(arm?.201:.123)+.12*x);
   h.rotation.x+=a*(style.duck+.052+.049*y);
   h.rotation.z+=a*(style.tilt+side*(shoulder?-.182:.066)-.076*x);
   j.tail.rotation.y+=b*side*(.25+.086*shift)
  }
  for(const s of [-1,1]){
   const touch=part==='head'?.5+.5*s*x:s===side?.73:.22;
   j['ear'+s].rotation.z-=s*amount*(.079+.174*touch+.037*sin(time*6+s)+.12*Math.exp(-4*time))
  }
 }
 function face(g=guest){
  const pat=forGuest(g);
  if(!pat)return null;
  const {response,weight}=pat;
  if(response.looking)return shyTexture(g,true);
  if(response.phase==='settle')return shyTexture(g);
  if(response.phase==='blink')return textures.blink;
  if(recipient!==g&&weight.x<.23)return null;
  if(pat.part==='tail'||pat.dreaming)return null;
  return shyTexture(g)
 }
 function blush(g){
  const pat=forGuest(g);
  return pat?.dreaming&&pat.part!=='tail'?clamp(pat.weight.x,0,1):0
 }
 return {get zone(){return id===null?null:current.part},zoneFor(g){return recipient===g?current.part:null},bind,pose,face,reset,leave,
  motion:main.motion,forGuest,tailReaction,tailLook,reacting,blush,get reactingToTail(){return reacting()},
  get patting(){return id!==null&&current.part==='head'?recipient:null},
  get sleepBlush(){return blush(guest)},
  consume(){const skip=skipClick||id!==null;skipClick=false;return skip}}
})();

