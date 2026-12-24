
'use strict';
// Shared timing, separate expressions and hands. Positive s is the resident on the left.
const duet=(()=>{
 const span=(a,b,c,d,x)=>smooth(a,b,x)-smooth(c,d,x);
 const random=(a,b)=>mix(a,b,Math.random());
 const matches={'05':'sister','15':'shareLight','45':'offer','12':'compare','34':'banter','01':'tidy'};
 const signature=(i,j)=>matches[''+min(i,j)+max(i,j)];
 const height=[1.43,1.40,1.41,1.49,1.30,1.41];
 const shoulder=[1.20,1.16,1.20,1.28,1.08,1.18];
 let sleeper=null,support=null,lean=0,hold=0,untilRest=0,drawer=0,quiet=0,idle=-1;
 // Differences in head size, fringe and collars affect the visible contact.
 const temple=[.127,.123,.115,.13,.127,.122];
 const leanAngle=[.171,.18,.163,.178,.175,.182];
 const tiltAngle=[.417,.434,.385,.417,.428,.435];
 const beforeNap=new WeakMap();
 let napAge=0,releaseAge=0,releaseFrom=0,phoneUntil=-1;
 const glanceAtPartner=()=>span(.95,2.32,3.16,4.72,napAge)*smooth(.03,.33,lean);
 const pod=new T.Group(),roll=new T.Group();
 for(const o of [pod,roll]){scene.add(o);o.visible=false}
 part(pod,0,0,0,.025,.085,.019,0x45516d);
 part(pod,0,.05,0,.019,.02,.014,0x1e2131);
 part(pod,0,-.025,.01,.013,.007,.003,0x70faff);
 part(roll,0,0,0,.009,.078,.009,0xffedda);
 part(roll,0,-.03,0,.01,.024,.01,0xb57844);
 part(roll,0,.041,0,.01,.007,.01,0xff541d);
 balconySurface(pod,{skip:[pod.children[2]],metal:true});
 balconySurface(roll,{skip:[roll.children[2]]});
 function reset(){
  phoneUntil=-1;
  hold=lean=drawer=0;sleeper=support=null;idle=-1;
  untilRest=random(15,28);quiet=random(20,44);
  pod.visible=roll.visible=false
 }
 reset();
 function advance(dt,g,free,rate){
  pod.visible=roll.visible=false;
  // Night ambience is independent of the phone's Off / On / Auto sleep setting.
  const sleepy=daily.sleeping;
  const together=free&&rate>0&&sleepy&&!raining&&!shelter.busy&&!pet.patting;
  if(sleeper){
   hold=together?max(0,hold-dt):0;
   napAge+=dt;
   if(hold)lean=min(1,lean+dt/6.5);
   else{
    // Even a phone request in the first few frames must leave enough
    // time to unwind the solo nod carried into the pair animation.
    if(!releaseAge)releaseFrom=lean;
    releaseAge+=dt;
    // An interrupted reach keeps its incoming velocity briefly. Brake
    // before reversing so the wrist doesn't snap back on the click frame.
    const coast=releaseFrom<1?(1-smooth(0,.24,releaseAge))/6.5:0;
    const speed=min(1/(free?4.4:3.35),(releaseFrom+.016)/1.24);
    lean=clamp(lean+dt*(coast-speed*smooth(.06,.39,releaseAge)),0,1)
   }
   if(!lean){
    if(handset.active&&!carriesAtRest(guest.I))phoneUntil=elapsed+.85;
    sleeper=support=null;untilRest=random(40,87)
   }
   return
  }
  if(together&&!pet.zone&&idle<0&&!afterPat.phase&&!pet.forGuest(g)?.response.phase){
   untilRest-=dt;
   if(untilRest<=0){
    const diff=height[g.I]-height[guest.I];
    sleeper=(abs(diff)<.044?Math.random()<.5:diff>0)?guest:g;
    support=sleeper===guest?g:guest;
    napAge=releaseAge=0;
    hold=random(65,140);lean=.001;return
   }
  }else if(!sleepy)untilRest=max(15,untilRest);
  const calm=free&&!sleepy&&!pet.zone&&!afterPat.phase&&!pet.forGuest(g)?.response.phase&&!pet.reacting(g)&&!pet.reactingToTail;
  if(idle>=0){
   idle+=dt;
   drawer=clamp(drawer+(calm&&idle<4?dt/1.06:-dt/.85),0,1);
   if(drawer<=0){idle=-1;quiet=random(32,71)}
   }else if(calm&&!habits.busy&&(quiet-=dt)<=0){
   if(prefs.propMode&&[2,4].includes(g.I))quiet=random(48,99);
   else idle=0
  }
 }
 function drowsy(g){
  if(!sleeper)return 0;
  const sleepy=g===guest?beforeNap.get(g)?.sleep||0:1;
  const eyes=g===sleeper?smooth(.08,.42,lean):
   mix(.54,1,smooth(.5,.89,lean))*smooth(.09,.32,lean);
  const early=sleepy*(1-smooth(.4,2.6,napAge));
  const wake=hold?1:smooth(0,min(releaseFrom,g===sleeper?.36:.54),lean);
  return max(early,eyes)*wake*(g===support?1-.46*glanceAtPartner():1)

 }
 function expressions(action,u,l,r,a,b){
  for(const [g,s,m] of [[l,1,a],[r,-1,b]]){
   if(sleeper){
    const w=smooth(.15,.95,lean),nap=drowsy(g);
    const glance=g===support?glanceAtPartner():0;
    m.look=max(nap,glance,w);m.eye=Math.round(s*1.6*glance);
    m.smile=Math.round(1.5*glance+w);m.lids=Math.round(4*nap);
   }else if(action){
    const beat=span(1.23,2.21,4.01,5.46,u);
    if(action==='shareLight'){
     const horizon=span(3.47,4.82,5.47,6.52,u);
     m.yaw=mix(m.yaw,s*1.08,horizon);m.pitch-=.21*horizon;
     m.body+=.32*s*horizon;m.look=max(m.look,horizon);m.eye=Math.round(2*s*m.look)
    }else if(action==='offer'){
     if(g.I===5){m.yaw+=.16*beat*sin(6.7*u);m.pitch-=.16*beat;m.smile=Math.round(2*beat)}
     else {m.roll+=s*.11*beat;m.lip=Math.round(1.6*beat)}
    }else if(action==='compare'){
     m.pitch+=.17*beat;m.lip=g.I===1?Math.round(2*beat):0;
     m.smile=g.I===2?Math.round(3*beat):0;m.roll+=s*.12*beat
    }else if(action==='banter'){
     if(g.I===3){
      m.lip=Math.round((1.32+.97*sin(14*u)+.54*cos(7*u))*beat);
      m.pitch+=beat*(.062*sin(7*u)-.09);m.body+=s*.07*beat*sin(4.2*u)
     }else{
      const nod=span(1.9,2.5,4.2,5.1,u);
      m.pitch+=.105*nod*sin(u*5.4);m.roll+=.14*s*nod;
      m.lids=Math.round(2*nod);m.rose=Math.round(3*nod);m.smile=Math.round(3*nod)
     }
    }else if(action==='sister'||action==='tidy'){
     const little=g.I===0;
     m.yaw*=little?.34:.64;
     m.pitch+=little?.09*beat:.025*beat;
     if(little){
      const bow=span(.62,1.94,4.08,5.81,u);
      m.drop=(action==='sister'?.142:.042)*bow;
      m.roll-=s*.185*beat;m.lids=Math.round(4*beat);m.smile=Math.round(3*beat);m.rose=Math.round(2*beat);
      m.body-=s*.17*beat
     }
    }
   }else if(g===r&&idle>=0){
    const w=smooth(0,1,drawer),t=idle;
    m.look=max(m.look,w);
    // A furtive glance, fringe adjustment, pod check, beat, tipsy sway and yawn.
    switch(g.I){
     case 0:m.yaw-=.29*w;m.eye=-Math.round(w*1.7);m.roll-=.115*w;m.smile=Math.round(w);break;
     case 1:m.pitch+=.14*w;m.roll-=.11*w;m.lids=Math.round(3*w*span(1.12,1.5,1.67,2,t));break;
     case 2:m.pitch+=.33*w;m.yaw+=.29*w;m.eye=Math.round(w);break;
     case 3:m.roll+=.118*w*sin(t*3.7);m.pitch+=.067*w*sin(t*7.4);m.smile=Math.round(2*w);break;
     case 4:m.roll+=.115*w;m.lids=Math.round(2*w);m.rose=Math.round(3*w);m.smile=Math.round(2*w);break;
     case 5:m.pitch-=.19*w;m.lids=Math.round(4*w);m.lip=Math.round(w*(2.6+.73*sin(t*2)));break
    }
   }
  }
 }
 // Resolve the contact after both rigs have breathed and turned.
 function align(){
  if(!sleeper)return;
  const ease=smooth(.32,.93,lean);
  if(ease<=0)return;
  const s=sleeper===guest?1:-1;
  const head=sleeper.resident.joints.head.getWorldPosition(vec());
  const arm=support.resident.joints['arm'+(-s)].getWorldPosition(vec());
  const other=support.resident.joints.head.getWorldPosition(vec());
  const thick=wearWinterOutfit()?.014:0;
  // Seat the temple against the rounded sleeve. Correct relative drift
  // in both directions, leaving a little independent breathing motion.
  const side=temple[sleeper.I]+thick*.55;
  const cushion=arm.clone().add(vec(-s*side,.092+thick,.046));
  // Narrow shoulders need a little extra fore/aft separation so the
  // cheek can settle without forcing the head outside the sleeve.
  const narrow=support.I===2?.028:support.I===1?.017:support.I===3?0:.009;
  cushion.z+=narrow;
  cushion.x=s*min(s*cushion.x,s*other.x-.266-thick*.52+narrow);
  const delta=cushion.sub(head).multiplyScalar(.95*ease);
  delta.clamp(vec(-.14,-.135,-.085),vec(.14,.12,.105));
  sleeper.resident.root.position.addScaledVector(delta,.66);
  support.resident.root.position.addScaledVector(delta,-.34);
 }
 function posture(g,s){
  const j=g.resident.joints;
  if(!sleeper){
   let p=beforeNap.get(g);
   if(!p){p={head:new T.Quaternion(),body:new T.Quaternion()};beforeNap.set(g,p)}
   p.head.copy(j.head.quaternion);p.body.copy(j.body.quaternion);p.y=j.body.position.y;
   p.sleep=g===guest&&habits.napping?clamp((j.head.rotation.x-.18)*4.5,.45,1):0
   return
  }
  const nod=smooth(.26,.94,lean),accept=smooth(.47,.92,lean);
  const rest=g===sleeper,glance=rest?0:glanceAtPartner();
  const trunk=rest?smooth(.15,.78,lean):smooth(.31,.82,lean);
  const tilt=rest?smooth(.29,.93,lean):smooth(.54,.99,lean);
  const soften=smooth(.01,.36,lean),h=j.head.rotation,b=j.body.rotation;
  // Keep the supporting torso upright; only the tallest cat has to
  // yield far enough for the shortest one to reach her shoulder.
  const brace=mix(.096,.184,smooth(.04,.19,height[support.I]-height[sleeper.I]));
  b.z=mix(b.z,s*(rest?-leanAngle[g.I]:brace),trunk);
  b.x=mix(b.x,rest?-.086:-.11,trunk);
  h.z=mix(h.z,s*(rest?-tiltAngle[g.I]:-brace-.117),tilt);
  h.y=mix(h.y,s*(rest?.047:.072),soften)+s*.285*glance;
  h.x=mix(h.x,(rest?.294:.259)+.012*sin(elapsed*1.37+g.I),soften)+.139*glance;
  // Share the height correction between the spine and the final
  // shoulder anchor. Taller sleepers bend, shorter sleepers stay upright.
  const gap=height[sleeper.I]-shoulder[support.I]-.107;
  if(rest){
   j.body.position.y-=clamp(gap*1.18,0,.175)*trunk;
   g.resident.root.position.z+=.046*trunk
  }else{
   j.body.position.y-=clamp(-gap,0,.11)*trunk;
   j['arm'+s].position.y+=clamp(gap*.16,-.012,.016)*accept
  }
  // Preserve the incoming nod while the solo sleep controller releases.
  const p=beforeNap.get(g),carry=(1-smooth(.02,2.45,napAge))*(1-smooth(0,1.12,releaseAge));
  if(p&&carry){
   j.head.quaternion.slerp(p.head,carry);j.body.quaternion.slerp(p.body,carry);
   j.body.position.y=mix(j.body.position.y,p.y,carry)
  }
  const pat=pet.forGuest(g);
  if(pat&&pat.part!=='tail'){
   const age=elapsed-pat.pressedAt;
   const twitch=sin(26*age)*Math.exp(-5.5*age)*nod;
   j['ear'+(-s)].rotation.z+=s*.32*twitch;
   j['ear'+s].rotation.x+=.16*twitch
  }
 }
 // Both display copies are live here. Deflect the ends in head space
 // after wind, leaving the roots, rest geometry and saved edits alone.
 function drawNap(){
  const w=sleeper?smooth(.06,.78,lean):0;
  if(w)for(const g of [sleeper,support]){
   if(g.I!==3&&g.I!==4)continue;
   const side=g===guest?1:-1,rest=g===sleeper;
   const head=g.resident.joints.head;
   const down=vec(0,-1,0).applyQuaternion(head.getWorldQuaternion(new T.Quaternion()).invert());
   const arc=new T.Quaternion().setFromUnitVectors(vec(0,-1,0),down);
   const other=rest?support:sleeper;
   const sleeve=other.resident.joints['arm'+(-side)].getWorldPosition(vec());
   const inv=head.matrixWorld.clone().invert(),radius=wearWinterOutfit()?.117:.092;
   const point=vec(),normal=vec(),q=new T.Quaternion();
   for(const surface of g.modelEdit.surfaces){
    if(surface.node!=='head'||surface.obj.geometry===surface.geo)continue;
    const {position:p,normal:n}=surface.obj.geometry.attributes;
    for(let k=0;k<p.count;k++){
     const y=surface.position.getY(k);
     if(y>=-.055||g.modelEdit.points[surface.ids[k]].part!=='发型')continue;
     const x=surface.position.getX(k),z=surface.position.getZ(k);
     const length=smooth(.055,.39,-y),inner=smooth(-.04,.14,side*x);
     const front=smooth(-.1,.105,z);
     // Part the inside locks around the shoulder, with the long back
     // layer behind the coat and the face-framing ends in front of it.
     const drape=w*length*inner;
     q.identity().slerp(arc,w*smooth(.055,.46,-y)*(rest?.94:.79));
     point.fromBufferAttribute(p,k);
     const pivot=.072,rootX=x*.67;
     point.x-=rootX;point.y+=pivot;point.applyQuaternion(q);
     point.x+=rootX-side*drape*(rest?.078:.041);
     point.y-=pivot;
     point.z+=drape*mix(-.082,.11,front);
     if(drape>0){
      // A rounded shoulder proxy avoids switching contact triangles as
      // the two chests breathe independently.
      point.applyMatrix4(head.matrixWorld);
      const overlap=side*(point.x-sleeve.x);
      const envelope=smooth(-radius-.055,.015,overlap)*(1-smooth(.005,.102,point.y-sleeve.y));
      const dz=point.z-sleeve.z;
      const clear=mix(min(dz,-radius),max(dz,radius),front);
      point.z+=drape*envelope*(clear-dz);
      point.x-=side*drape*envelope*max(0,overlap+.055)*.74;
      point.applyMatrix4(inv)
     }
     p.setXYZ(k,point.x,point.y,point.z);
     normal.fromBufferAttribute(n,k).applyQuaternion(q);
     n.setXYZ(k,normal.x,normal.y,normal.z)
    }
   }
  }
  render()
 }
 // Select a consistent turn through the 180-degree boundary, including
 // mirrored grips. An independent shortest path per frame can flip the palm.
 const rotations=new WeakMap();
 function blendRotation(wrist,from,goal,w){
  if(w>=1)return goal;
  const delta=from.clone().invert().multiply(goal).normalize(),last=rotations.get(wrist);
  const dot=last&&elapsed-last.time<.18?last.q.dot(delta):delta.w;
  if(dot<0)delta.set(-delta.x,-delta.y,-delta.z,-delta.w);
  rotations.set(wrist,{q:delta.clone(),time:elapsed});
  const angle=Math.acos(clamp(delta.w,-1,1)),k=sin(angle);
  if(abs(k)<.0001)return from;
  const f=sin(w*angle)/k;
  return from.multiply(delta.set(delta.x*f,delta.y*f,delta.z*f,cos(w*angle)))
 }
 function palmBlend(wrist,goal,w){
  return blendRotation(wrist,wrist.getWorldQuaternion(new T.Quaternion()),goal,w)
 }
 function brush(j,s,p,palm,w){
  if(w<=0)return j['wrist'+s].getWorldPosition(vec());
  const wrist=j['wrist'+s],arm=j['arm'+s],elbow=j['elbow'+s];
  // Lead with a low, forward arc so the wrist cannot pass through the
  // shoulder on its way back to the rail.
  const origin=arm.getWorldPosition(vec()),start=wrist.getWorldPosition(vec());
  const listener=duo.action==='phones'&&(s===1?j!==guest.resident.joints:j===guest.resident.joints);
  const control=origin.add(listener?vec(s*.29,-.092,.246):vec(s*.257,-.192,.272));
  const path=start.lerp(control,w).lerp(control.clone().lerp(p,w),w);
  const local=j.body.worldToLocal(elbow.getWorldPosition(vec())).sub(arm.position).normalize();
  const pole=local.lerp(vec(s*.71,-1,.09),smooth(.05,.78,w));
  const orientation=palmBlend(wrist,palm,w);
  const q=j.body.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation);
  reachFor(j,s,j.body.worldToLocal(path),q,1,pole);
  easePalm(wrist,duo.action==='hug'?1.06:.91);
  return wrist.getWorldPosition(vec())
 }
 function lower(j,s,w,back=false){
  const p=j['arm'+s].getWorldPosition(vec()).add(vec(-.047*s,-.35,back?-.12:.142));
  brush(j,s,p,eulerGrip(back?.17:-.36,s*.17,0),w)
 }
 function pin(j,s,obj,w,tilt){
  obj.visible=w>.025;obj.scale.setScalar(smooth(.025,.47,w));
  obj.position.copy(j['wrist'+s].localToWorld(passingPinch(s))).add(vec(0,.019,0));
  obj.rotation.set(.26,.12*s,tilt)
 }
 function arms(g,t,can){
  const j=g.resident.joints;
  if(sleeper){
   // Fold the inside arms down in their own joint frames. A wrist
   // target can push the elbow across the IK pole halfway off the rail.
   for(const [actor,s] of [[guest,1],[g,-1]]){
    const a=actor.resident.joints,back=actor===support;
    const w=back?smooth(.055,.445,lean):smooth(.008,.371,lean);
    const q=new T.Quaternion(),e=new T.Euler();
    const relax=(key,x,y,z,weight)=>{
     const joint=a[key+s];
     joint.quaternion.copy(blendRotation(joint,joint.quaternion.clone(),q.setFromEuler(e.set(x,y,z)),weight))
    };
    relax('arm',back?.271:-.194,0,s*(back?.106:.038),w);
    relax('elbow',back?-.18:-.265,0,-s*.045,smooth(.02,.42,lean));
    relax('wrist',-.075,-s*.13,0,smooth(.027,.46,lean))
   }
   const hide=smooth(.04,.32,lean);
   hers.obj.scale.multiplyScalar(1-hide);if(hide>.99)hers.obj.visible=false;
   return
  }
  if(idle<0)return;
  const w=smooth(0,1,drawer),a=idle;
  if(g.I===1||g.I===5){
   const p=g.I===1?vec(.136-.048*smooth(1,2.68,a),.009+.037*sin(1.6*a),.146):vec(.064,-.162,.191);
   brush(j,1,j.head.localToWorld(p),eulerGrip(-2.72,-.43,-.32),w);
   passFingers(j,1,.44*w)
  }else if(g.I===2){
   const p=j.body.localToWorld(vec(.17,j.arm1.position.y-.106+.022*sin(t*3),.265));
   brush(j,1,p,eulerGrip(-1.46,-.29,0),w);pin(j,1,pod,w,.18*sin(a*3))
  }else if(g.I===4){
   const p=j.arm1.getWorldPosition(vec()).add(vec(-.058,-.039+.023*sin(a*6),.258));
   beer.toast(j,1,can,p,eulerGrip(.1,1.62,.14*sin(a*6)),w,brush);
   can.visible=w>.03;can.scale.setScalar(smooth(.03,.48,w))
  }
 }
 function gesture(name,u,left,right,cans,w){
  if(name==='banter')return true;
  const mid=(guest.resident.root.position.x+guests[duo.visitor].resident.root.position.x)*.5;
  const y=(left.arm1.getWorldPosition(vec()).y+right['arm-1'].getWorldPosition(vec()).y)*.5;
  if(name==='sister'||name==='tidy'){
   const s=guest.I===0?-1:1,a=s>0?left:right,b=s>0?right:left;
   const groom=name==='tidy',phase=smooth(2.36,3.83,u);
   const down=span(.06,1.32,4.66,6.29,u);
   lower(b,-s,down);
   const p=b.head.getWorldPosition(vec());
   if(groom){
    p.add(vec(-s*(.224-.067*phase),.055-.298*phase+.01*sin(8*u),.104+.071*phase))
   }else{
    p.add(vec(-s*(.109+.027*sin(5*u)),.181+.01*cos(8*u),.078))
   }
   const dir=groom?vec(s*(.34+.19*phase),.81,-.16):vec(s*.91,.48,-.18);
   const palm=new T.Quaternion().setFromUnitVectors(restAxis,dir.normalize());
   brush(a,s,p,palm,w);passFingers(a,s,.2*w);
   hers.obj.scale.multiplyScalar(1-down);if(down>.99)hers.obj.visible=false;
   return true
  }
  if(name!=='compare'&&name!=='offer')return false;
  if(!w)return true;
  hers.obj.scale.multiplyScalar(1-smooth(0,.45,w));if(w>.45)hers.obj.visible=false;
  for(const [i,j] of [left,right].entries()){
   const s=i?-1:1,actor=i?duo.visitor:guest.I;
   const show=span(1.82,2.75,3.36,4.25,u);
   if(name==='offer'){
    if(actor===4){
     const p=vec(mid-s*(.178-.149*show),y-.144+.055*show,-4.744);
     beer.toast(j,s,cans[i],p,eulerGrip(-.19,.96*s,-s*.075*show),w,brush);
     cans[i].visible=true;cans[i].scale.setScalar(smooth(.02,.36,w))
    }else{
     const wave=span(2.26,2.84,3.74,4.35,u)*sin(u*10.5);
     const p=vec(mid-s*(.207+.031*wave),y-.062,-4.763);
     brush(j,s,p,eulerGrip(-2.94,.35*s,.24*wave),w)
    }
   }else{
    const tilt=sin(4*u+i*1.83);
    const p=vec(mid-s*(.158-.041*show),y-.126+.041*tilt,-4.783);
    brush(j,s,p,eulerGrip(-1.49,.66*s,.1*tilt),w);
    passFingers(j,s,.56*w);
    pin(j,s,actor===2?pod:roll,w,-s*(.32+.23*tilt))
   }
  }
  return true
 }
 return {blendRotation,brush,lower,signature,advance,align,reset,expressions,posture,arms,gesture,drowsy,drawNap,
  get wakingToPhone(){return elapsed<phoneUntil&&handset.active},
  get resting(){return !!sleeper},get proximity(){return smooth(.045,.71,lean)},
  get spacing(){return sleeper?.I===2?.371:.413},
  get busy(){return !!sleeper||idle>=0}}
})();

'use strict';
// The left resident keeps the phone. Guests use their own skeleton, face atlas
// and hair simulation, including the same head-pat response as on New Year's Eve.
const duo=(()=>{
 const pick=(a,b)=>a+(b-a)*Math.random(),span=(a,b,c,d,x)=>smooth(a,b,x)-smooth(c,d,x);
 let friend=null,progress=0,leaving=false,last=-1,wait=0,stay=0,delay=0,rate=-1,mode=-2;
 const pairHistory=recentMoves();
 const pairId=()=>6*min(guest.I,friend.I)+max(guest.I,friend.I);
 let action='',pending='',u=0,watchL=0,watchR=0,near=0,doze=0,tailPhase=0,poseL=null,poseR=null;
 let unwind=0,releaseTime=0,trainWait=0,arrivals=-1;
 // Leave room beside the phone for two sleeves, including on narrow screens.
 const spread=()=>smooth(0,1,progress)*mix(.082,.113,smooth(1.18,1.66,cam.aspect));
 const cans=[beer.can.clone(),beer.can.clone()],light=lighter.clone(),gift=new T.Group();
 for(const o of [...cans,light,gift]){scene.add(o);o.visible=false}
 const flame=light.children[lighter.children.indexOf(fire)];
 part(gift,0,0,0,.085,.009,.009,0xfff1d2);
 part(gift,-.035,0,0,.021,.01,.01,0xc38546);
 const door=new T.Group();scene.add(door);door.visible=false;
 part(door,.104,0,0,.21,2.5,.026,0x593741);
 part(door,.111,0,.017,.18,2.5,.011,0xa97965);
 part(door,.012,0,.025,.011,2.5,.008,0xf3b38a);
 part(door,.051,-.115,.031,.024,.186,.01,0x332836);
 part(door,.051,-.115,.04,.013,.153,.01,0xc29982);
 for(const can of cans)balconySurface(can,{metal:true,isolate:true});
 balconySurface(light,{metal:true,isolate:true,skip:[flame]});
 balconySurface(door);balconySurface(gift);
 function clearProps(){for(const o of [...cans,light,gift])o.visible=false}
 function reset(){
  duet.reset();visitorBreath.reset();unwind=0;
  if(friend){
   pet.leave(friend);festival.stride(friend,0,0,0);
   friend.resident.root.visible=false;friend.resident.joints.tail.visible=true;
   for(const s of [-1,1])relaxDigits(friend.resident.joints,s)
  }
  friend=null;progress=watchL=watchR=near=u=doze=tailPhase=0;poseL=poseR=null;action=pending='';leaving=false;
  clearProps();door.visible=false;restingPhone.x=.255;phoneShade.position.x=.247;
  wait=pick(150,270)
 }
 function schedule(first=false){
  pending='';trainWait=0;
  const minTime=[0,100,52,24][prefs.visitRate];
  delay=minTime*pick(1,1.55)*(first?.55:1)
 }
 function choose(allowTrain=true){
  const pair=[guest.I,friend.I];
  const options=['chat'];
  if(allowTrain&&train.visible&&train.position.x>-22&&train.position.x<.3)options.push('train');
  const special=duet.signature(...pair);
  if(special&&(!raining||special==='banter'))options.push(special);
  if(!raining){
   if(wearWinterOutfit())options.push('scarf');
   if(pair.includes(4))options.push('toast');
   if(pair.includes(5)&&pair.includes(0))options.push('hug');
   if(pair.every(i=>[1,3,5].includes(i))){
    if(special!=='shareLight')options.push('light');
    options.push('pass')
   }
  }
  if(seaside.available()&&!prefs.paused&&prefs.volume&&enabled&&elapsed>seaside.next)options.push('phones');
  const pool=options.filter(a=>!prefs.propMode||!['light','pass','offer','toast','shareLight','compare'].includes(a));
  return pairHistory.choose(pairId(),pool,[0,215,119,64][rate])
 }
 let listenFor=0,byHand=false;
 function begin(name,manual=false){
  byHand=manual;
  if(name==='phones'){listenFor=pick(180,300);seaside.next=elapsed+listenFor+300;seaside.request=0}
  pairHistory.remember(pairId(),name);
  action=name;u=unwind=releaseTime=0}
 function needsUmbrellaHand(){
  return duet.resting||!!action&&!['chat','train','banter'].includes(action)
 }
 function advance(dt,t){
  const opt=prefs.partner,random=opt===6,phoneBusy=handset.busy;
  const blocked=motionGate.manual||festival.active||pet.zone||afterPat.phase||shelter.moving;
  if(mode!==opt){
   mode=opt;wait=pick(8,16);schedule(true);
   if(friend)leaving=opt!==friend.I&&(!random||!prefs.arrivals)
  }
  const busy=motionGate.pairBlocked;
  if(festival.gathering&&friend)leaving=true;
  if(rate!==prefs.visitRate){rate=prefs.visitRate;schedule(true)}
  if(arrivals!==prefs.arrivals){
   if(arrivals>0)wait*=[1,1,.59,.31][prefs.arrivals]/[1,1,.59,.31][arrivals];
   arrivals=prefs.arrivals
  }
  if(!friend){
   if(opt<0||(!random&&opt===guest.I)||blocked||random&&(daily.sleeping||focusClock.quiet))return;
   if(random){
    if(!arrivals)return;
    wait-=dt;if(wait>0)return
   }
   const ids=cast.map((_,i)=>i).filter(i=>i!==guest.I&&i!==last);
   const index=random?ids[Math.floor(Math.random()*ids.length)]:opt;
   friend=prepareGuest(index);last=index;stay=pick(105,155);schedule(true);
   friend.resident.root.visible=true
  }
  if(random&&!busy&&!action&&!duet.resting)stay-=dt;
  if(random&&(!arrivals||stay<=0||daily.sleeping)&&!pet.zone)leaving=true;
  if(leaving&&!progress){reset();wait=pick(240,420)*[1,1,.59,.31][arrivals];return}
  if(!leaving||(!action&&!duet.busy&&!study.occupied(friend))){
   const exitSpeed=(phoneBusy||festival.gathering)?.62:.36;
   progress=clamp(progress+dt*(leaving?-exitSpeed:.34),0,1)
  }
  const amount=smooth(0,1,progress);
  const narrow=1-smooth(1.12,1.64,cam.aspect);
  // Recenter the two silhouettes and leave room for the tails at 4:3 and 16:10.
  const middle=smooth(.96,1.32,cam.aspect)*(1-smooth(1.54,1.76,cam.aspect));
  cam.position.z+=amount*(.15+.59*narrow+.117*middle);
  cam.rotation.y+=amount*.064*(1-smooth(1.32,1.68,cam.aspect));
  cam.rotation.x-=amount*.028;cam.updateMatrixWorld();
  restingPhone.x=.255-.244*amount;phoneShade.position.x=restingPhone.x-.008;
  // Keep the doorway open until the trailing shoulder clears it.
  const slide=span(.035,.26,.8,.998,progress);
  door.visible=slide>.001;
  door.position.set(.02+(.449*max(cam.aspect,1.343))*(cam.position.z+4.61)+.055-.17*slide,1.35,-4.61);
  const ready=progress===1&&!leaving;
  duet.advance(dt,friend,ready&&!motionGate.reserved&&!action&&!shelter.moving,rate);
  if(action){
   // Retrace an unfinished reach, or finish a handoff before releasing it.
   // Keep the original IK targets and props alive through the full return.
   if(!unwind&&(busy||!ready||(!rate&&!byHand)||(action==='phones'&&prefs.paused)||daily.sleeping||(raining&&needsUmbrellaHand())))
    unwind=u<(action==='phones'?2.36:2.66)?-1:1;
   if(unwind)releaseTime+=dt;
   const speed=unwind*(action==='phones'?1.08:
    action==='hug'?1.13+.86*span(2.1,2.62,3.72,4.25,u):
    1.48+1.31*span(1.92,2.45,3.59,4.18,u));
   if(action==='phones'&&!unwind&&u>=3.3&&listenFor>0)listenFor-=dt;
   else u+=dt*mix(1,speed,smooth(0,.23,releaseTime));
   if(u<=0||u>=6.6){
    action='';u=unwind=0;schedule()
   }
  }else if(ready&&!busy&&!duet.busy&&!habits.busy&&seaside.request>t&&seaside.available()){
   begin('phones',true)
  }else if(ready&&rate&&!busy&&!duet.busy&&!daily.sleeping&&!habits.busy&&!pet.reactingToTail&&!pet.reacting(friend)){
   delay-=dt;
   if(delay<=0){
    if(prefs.propMode&&['light','pass','offer','toast','shareLight','compare'].includes(pending))pending='';
    pending||=choose();
    if(pending==='train'){
     trainWait+=dt;
     if(!train.visible||train.position.x>.3||trainWait>6)pending=choose(false)
    }
    if(!pending)schedule(true);
    else if(pending!=='train'||abs(train.position.x+2)<2.3)begin(pending)
   }
  }
  const contact=ready&&!daily.sleeping&&!phoneBusy&&!action&&!duet.resting&&t-started>12;
  const sleepy=ready&&daily.sleeping&&!duet.resting&&!phoneBusy&&pet.patting!==friend&&!pet.forGuest(friend)?.response.phase;
  doze+=((sleepy?1:0)-doze)*(1-Math.exp(-dt*(sleepy?.66:7)));
  watchL+=((contact&&pet.patting===friend?1:0)-watchL)*(1-Math.exp(-dt*4.7));
  watchR+=((contact&&pet.patting===guest?1:0)-watchR)*(1-Math.exp(-dt*4.4));
  // End the glance completely. A nonzero residual used to mask the left iris texture forever.
  if(watchL<.001)watchL=0;
  if(watchR<.001)watchR=0;
  const distance=.372+mix(.212,.34,smooth(.52,1.48,cam.aspect))+2*spread();
  const close=action==='phones'?max(0,distance-(wearWinterOutfit()?.439:.406)):action==='hug'?distance-.323:action==='scarf'?distance-.535:
   action==='sister'?distance-.435:action==='tidy'?distance-.504:
   ['light','shareLight','pass','toast','offer','compare'].includes(action)?max(0,distance-.847):0;
  const target=duet.resting?(distance-duet.spacing)*duet.proximity:close*span(.05,1.86,4.4,6.53,u);
  near+=(target-near)*(1-Math.exp(-dt*7));
  poseL=motion(1,watchL);poseR=motion(-1,watchR)
  duet.expressions(action,u,guest,friend,poseL,poseR)
 }
 function motion(s,watch){
  if(action==='phones'){
   const near=span(.2,1.4,4.95,6.25,u),nod=sin(elapsed*3.6+s*.4);
   const look=span(.18,1.12,2.48,3.29,u)+near*.45*smooth(.86,1,cos(elapsed*.31+s*.31));
   return {yaw:s*(.11*near+.43*look),pitch:.11*look+near*(.015+.026*nod),roll:-s*near*(.062+.014*nod),
    body:.067*s*near,eye:s*Math.round(1.6*look),smile:Math.round(near+look),lip:0,look}
  }
  const v=u-(s<0?.38:0);
  let look=span(.05,.98,4.6,5.98,v),smile=0,nod=0,lip=0,lookY=0;
  if(!action)look=0;
  if(action==='chat'){
   const speak=s>0?span(.78,1.1,2.3,2.58,u):span(2.9,3.12,3.94,4.32,u);
   lip=Math.round(speak*(1.06+.77*sin(u*15)+.3*cos(u*23)));
   nod=span(2.11,2.39,2.53,2.89,v)+.53*span(2.84,3.08,3.16,3.54,v);
   smile=span(2.25,2.91,4.63,5.5,v)
  }else if(action==='train'){
   look=span(.14,1.52,4.35,6.13,v);lookY=-.16*look
  }else if(action){
   smile=span(1.87,2.8,4.23,5.62,v);
   nod=.66*span(3.17,3.63,3.71,4.1,v);
   lookY=(action==='hug'?-.03:.164)*span(1,1.83,3.87,4.46,v)
  }
  // The gaze leads. Let the trunk and feet share the turn instead of
  // asking the neck alone to track a train behind the viewer.
  if(action==='train'){
   const follow=clamp((train.position.x-7.78)*.038,-.25,.25);
   const rotate=span(.34,1.95,4.06,6.06,v);
   return {yaw:(s*.94-follow)*look,pitch:-.088*look,roll:-.032*s*look,
    body:s*.47*rotate,pivot:s*.57*rotate,eye:Math.round(look*(s*1.65-follow)),
    smile:Math.round(look),lip:0,look}
  }
  const facing=.72;
  if(action==='hug'){
   const little=(s>0?guest:friend).I===0;
   const lean=span(.35,1.82,4.39,6.29,u);
   return {yaw:s*(little?.04:.28)*look,pitch:.045*look,roll:s*(little?.17:.1)*lean,
    body:s*(little?.06:-.48)*lean,eye:s*Math.round(look),smile:Math.round(smile*3),lip:0,look}
  }
  return {yaw:s*(facing*look+.57*watch),pitch:lookY+.16*nod,roll:s*(-.082*look+.075*watch),
   body:s*(action==='train'?.74:.17)*look,eye:s*Math.round(2*max(look,watch)),smile:Math.round(2.4*smile+watch),lip,look:max(look,watch)}
 }
 function turn(j,m){
  j.body.position.y-=m.drop||0;
  j.body.rotation.y+=m.body;j.head.rotation.y+=m.yaw;
  j.head.rotation.x+=m.pitch;j.head.rotation.z+=m.roll;
  j.body.rotation.z+=.24*m.roll
 }
 function focus(j){
  if(!friend)return;
  turn(j,poseL);
  const root=guest.resident.root;
  root.position.x+=near*.5;root.rotation.y+=poseL.pivot||0;
  duet.posture(guest,1);
  if(action==='hug')root.position.z+=near*(guest.I===0?-.25:.25)
 }
 function face(blink){
  if(friend&&poseL.lids)return habits.expression(poseL.eye,0,poseL.lids,poseL.smile,poseL.lip,max(poseL.rose||0,Math.round(3*pet.blush(guest))));
  if(!friend||poseL.look<.04||blink)return null;
  const track=1-poseL.look;
  return habits.expression(clamp(Math.round(poseL.eye+2*gaze.x*track),-2,2),-Math.round(gaze.y*track),0,poseL.smile,poseL.lip,poseL.rose||0)
 }
 // Rest the visitor's inner elbow on the rail. The forearm runs toward
 // the middle, then the fingers hang over the near edge beside the phone.
 function restOnRail(j,weight){
  const arm=j['arm-1'],elbow=j['elbow-1'],wrist=j['wrist-1'];
  const shoulder=arm.getWorldPosition(vec());
  const length=-elbow.position.y*arm.getWorldScale(vec()).y;
  const down=clamp(railY+.056-shoulder.y,-.8*length,.35*length);
  const out=clamp(.276+spread()-shoulder.x,-.41*length,.35*length);
  const back=Math.sqrt(length*length-down*down-out*out);
  // Solve in each joint's parent frame, including nonuniform sleeve scales.
  // Distribute the palm roll between the forearm and wrist.
  function aim(joint,dir,roll=0){
   const inv=joint.parent.matrixWorld.clone().invert();
   const q=new T.Quaternion().setFromUnitVectors(restAxis,dir.transformDirection(inv));
   if(roll)q.multiply(new T.Quaternion().setFromAxisAngle(vec(0,1,0),roll));
   joint.quaternion.slerp(q,weight);
   joint.updateWorldMatrix(false,false)
  }
  aim(arm,vec(out,down,-back));
  const along=clamp((railZ+.158-(shoulder.z-back))/-wrist.position.y,.54,.89);
  aim(elbow,vec(-.96,-.109,along),-.40);
  aim(wrist,vec(-.246,-.58,.82),-.48)
 }
 function friends(dt,t){
  clearProps();
  if(!friend)return;
  const g=friend,j=g.resident.joints,root=g.resident.root;
  const at=smooth(.09,.98,progress),walk=sin(PI*at),step=at*PI*5.4;
  const sway=sin(.86*t+g.I),swing=sin(step)*walk;
  const base=.372+spread()-.5*near;
  root.position.set(base+(1-at)*(.81+.37*cam.aspect)+.012*sway,-.018*walk*cos(2*step),
   -4.973-.008*at+.245*walk+.012*sin(t*.66)+(action==='hug'?near*(g.I===0?-.25:.25):0));
  root.rotation.y=mix(leaving?1.39:-1.36,-.29+.046*sway,smooth(.34,1,at));
  const saveT=textures,saveM=materials;
  try{
   textures=g.textures;materials=g.materials;
   g.rig.reset();g.resident.animate(t+1.83,dt,false);
   festival.stride(g,walk,step,0);
   j.tail.visible=true;
   j.body.rotation.set(-.078+.012*sin(1.45*t)+.082*walk,-.12*swing,.052+.019*sway+.053*swing,'YXZ');
   j.head.rotation.set(.153+.025*sin(t*1.5),-.061+.078*cos(t*.68),.041*sway+.037*swing,'YXZ');
   const view=lookAtCursor(dt,g,!study.occupied(g)&&at>.96&&!leaving&&!action&&!duet.busy&&doze<.1);
   const tracking=smooth(.65,1,at)*(1-doze)*(1-poseR.look);
   const turnX=view.follow.x*tracking;
   j.head.rotation.y+=turnX*.268;
   j.head.rotation.x-=view.follow.y*.143*tracking;
   for(const s of [-1,1]){
    j['ear'+s].rotation.x=j['ear'+s].rotation.y=0;
    const arm=j['arm'+s];
    arm.rotation.z=s*(.127+.014*sway);arm.rotation.x=-.072+s*.42*swing;
    j['elbow'+s].rotation.x=-.234-.04*cos(1.41*t+s)-.19*walk;
    relaxDigits(j,s)
   }
   turn(j,poseR);root.rotation.y+=poseR.pivot||0;
   j.body.position.y-=.054*doze;
   j.body.rotation.z+=.132*doze;
   j.head.rotation.x+=doze*(.23+.035*sin(1.46*t));
   j.head.rotation.z+=.235*doze;
   const pat=pet.forGuest(g),baseTail=j.tail.rotation.y;
   if(pat)pet.pose(dt,t,0,g);
   pet.tailReaction(j,0,0,g);
   duet.posture(g,-1);
   study.pose(g,t);
   const press=pat?.motion.press||0;
   const nap=max(doze,duet.drowsy(g));
   tailPhase+=dt*mix(1.04+.08*g.I+1.17*press,.32,nap);
   g.tailPose(tailPhase,nap,press,baseTail-j.tail.rotation.y,pat?.motion.tail||0,true);
   g.rig.pose(t+1.83,dt,turnX,0,0,press);
   duet.align();
   christmas.dress(g,t,dt);
   const lips=j.head.localToWorld(vec(.003,-.096-.005*g.modelEdit.current.mouthY,.15));
   visitorBreath.update(dt,t+1.83,lips,j.head.matrixWorld,50,0,g);
   if(pat)pat.response.updateHeart(t,j.head);
   const blink=(t+1.33)%(4.32+.25*g.I)<.138;
   const eyes=Math.round(poseR.eye+2*view.gaze.x*tracking),vertical=-Math.round(view.gaze.y*tracking);
   materials.awake.uniforms.tex.value=pet.face(g)||study.face(g,blink)||habits.expression(clamp(eyes,-2,2),vertical,blink?4:max(poseR.lids||0,Math.round(doze*4)),poseR.smile,poseR.lip,max(poseR.rose||0,Math.round(3*pet.blush(g))),g);
   const lean=smooth(.66,1,at)*(duet.resting?1:1-smooth(.04,.28,near))*(1-smooth(.22,.63,abs(poseR.body)));
   if(lean)restOnRail(j,lean);
   g.parka(wearWinterOutfit(),t,g.hairMotion.gust(t));
   if(action)gesture(guest.resident.joints,j,t);
   else duet.arms(g,t,cans[1]);
   study.arms(g,t);seaside.visitor(g,dt,t);
   g.rig.solve();g.rig.skin()
  }finally{textures=saveT;materials=saveM}
 }
 function draw(dt,t){
  if(!friend){render();return}
  friend.hairMotion.draw(dt,t,.93,pet.forGuest(friend)?.motion,duet.drawNap)
 }
 function gesture(left,right,t){
  if(action==='phones')return seaside.phones(left,right,t,u);
  const w=span(.56,2.1,4.03,5.72,u);
  const down=action==='hug'||action==='scarf'?span(.06,1.25,4.68,6.24,u):0;
  if(duet.gesture(action,u,left,right,cans,w)||(!w&&!down)||action==='chat'||action==='train')return;
  const height=j=>j['arm1'].getWorldPosition(vec()).y;
  const y=(height(left)+height(right))/2;
  const meet=span(1.77,2.82,3.15,4.18,u);
  const touch=(j,s,p,w)=>{
   const toward=action==='hug'?(guest.I===0?1:-1):s;
   const q=eulerGrip(-1.31,.81*toward,.22*toward);
   duet.brush(j,s,p,q,w);passFingers(j,s,.43*w)
  };
  if(action==='hug'||action==='scarf'){
   const fromLeft=action==='hug'?guest.I===0:guest.I%2===1;
   const a=fromLeft?left:right,b=fromLeft?right:left,s=fromLeft?1:-1;
   // Let the other person's inside arm drop before the reaching arm comes across.
   const shoulder=b['arm'+(-s)].getWorldPosition(vec());
   const low=shoulder.add(vec(-.028*s,-.365,.105));
   duet.brush(b,-s,low,eulerGrip(-.34,-s*.23,0),down);
   if(action==='hug'){
    const neck=b.head.getWorldPosition(vec());
    for(const sign of [-1,1]){
     const wrist=neck.clone().add(vec(sign===s?.109*s:-.186*s,sign===s?-.205:-.195+.009*sin(t*3),sign===s?-.122:(wearWinterOutfit()?.205:.171)));
     touch(a,sign,wrist,w)
    }
   }else{
    // Approach the cloth from below with the wrist following the forearm.
    const scarf=b.head.getWorldPosition(vec()).add(vec(-s*.151,-.232+.014*sin(5*u),.121));
    const palm=new T.Quaternion().setFromUnitVectors(restAxis,vec(.61*s,.76,-.21).normalize());
    duet.brush(a,s,scarf,palm,w);
    passFingers(a,s,.37*w)
   }
   hers.obj.visible=false;
   return
  }
  const mid=(guest.resident.root.position.x+friend.resident.root.position.x)*.5;
  if(action==='toast'){
   hers.obj.visible=false;
   for(const [i,j] of [left,right].entries()){
    const s=i?-1:1,can=cans[i];
    const x=mid-s*(.039+.102*(1-meet));
    // The palm and wrist stay on the outside of each can as the rims meet.
    const q=eulerGrip(-.12,.92*s,-s*(.064*(1-meet)+.014*sin(t*7)));
    beer.toast(j,s,can,vec(x,y-.244+.165*w+.056*meet,-4.718),q,w,duet.brush);
    can.visible=true;can.scale.setScalar(smooth(.02,.36,w))
   }
   return
  }
  const z=-4.759,h=y-.13+.056*meet;
  const lighting=action==='light'||action==='shareLight';
  const p=vec(mid-(lighting?.112:.099)-.071*(1-meet),h,z);
  touch(left,1,p,w);
  const start=left.wrist1.localToWorld(passingPinch(1));
  if(lighting){
   const center=vec(mid+.036+.102*(1-meet),h-.053,z+.037);
   const q=eulerGrip(-.06,-2.35,-.61+.27*meet);
   holdObject(right,-1,'lighter',center,q,w);
   light.position.copy(center);light.quaternion.copy(q);light.visible=true;
   light.scale.setScalar(smooth(.03,.33,w));
   flame.visible=meet>.3;flame.scale.setScalar(smooth(.35,.92,meet)*(.99+.09*sin(54*t)));
   const diff=center.clone().add(vec(0,.069,0).applyQuaternion(q)).sub(start);
   const axis=diff.clone().normalize();
   hers.obj.quaternion.setFromUnitVectors(forward,axis);
   hers.obj.position.copy(start).addScaledVector(axis,-.033);
   hers.light(.2+.73*meet)
  }else{
   touch(right,-1,vec(mid+.099+.071*(1-meet),h+.018,z),w);
   const end=right['wrist-1'].localToWorld(passingPinch(-1));
   const axis=end.clone().sub(start).normalize();
   gift.position.copy(end).addScaledVector(axis,-.039).lerp(start.clone().addScaledVector(axis,.039),smooth(2.76,3.13,u));
   gift.position.z+=.023;
   gift.quaternion.setFromUnitVectors(vec(1,0,0),axis);
   gift.visible=true;gift.scale.setScalar(smooth(.06,.34,w));
   hers.obj.visible=false
  }
 }
 return {advance,reset,focus,face,friends,draw,
  get offset(){return spread()},get watching(){return poseL?.look||0},
  get visible(){return !!friend},get visitor(){return friend?.I},get leaving(){return leaving},get action(){return action},get space(){return smooth(0,1,progress)},
  get returning(){return !!action||duet.busy},get needsBoth(){return needsUmbrellaHand()},
  get napping(){return doze>.3||!!friend&&duet.drowsy(friend)>.45},
  get engaged(){return !!action||watchL>.04||duet.busy}}
})();

