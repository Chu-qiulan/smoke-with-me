
// Solve both arms in chest space, including the different sleeve lengths.
// Limit swing in the forearm's frame, retaining palm roll and wrist position.
// This is applied before the pinched object reads its contact point.
function easePalm(wrist,limit=.91){
 const q=wrist.quaternion;
 const dir=vec(0,-1,0).applyQuaternion(q);
 const angle=Math.acos(clamp(-dir.y,-1,1)),soft=limit*.68;
 if(angle<=soft)return;
 const axis=vec(dir.z,0,-dir.x);
 if(axis.lengthSq()<1e-9)axis.set(1,0,0);
 const bend=soft+(limit-soft)*Math.tanh((angle-soft)/(limit-soft));
 q.premultiply(new T.Quaternion().setFromAxisAngle(axis.normalize(),angle-bend)).normalize()
}
function reachFor(j,s,goal,pose,weight,bend=vec(s*.87,-1,.13)){
 const arm=j['arm'+s],elbow=j['elbow'+s],wrist=j['wrist'+s];
 const dir=goal.clone().sub(arm.position);
 const a=.224*arm.scale.y,b=.164*arm.scale.y;
 const d=clamp(dir.length(),Math.abs(a-b)+.001,a+b-.001);
 dir.normalize();
 bend.addScaledVector(dir,-bend.dot(dir)).normalize();
 // A stretched upper arm also scales the projection of its child along the bone.
 const sy=arm.scale.y;
 let axial=(d*d+a*a-b*b)/(2*a);
 for(let k=0;k<4;k++){
  const error=d*d-axial*axial+((axial-a)/sy)**2-.164**2;
  axial+=error/(2*(axial-(axial-a)/(sy*sy)))
 }
 const x=clamp(axial/d,-1,1);
 const upper=dir.clone().multiplyScalar(x).addScaledVector(bend,Math.sqrt(max(0,1-x*x)));
 const lower=dir.multiplyScalar(d).addScaledVector(upper,-a);
 const q=new T.Quaternion().setFromUnitVectors(restAxis,upper.normalize());
 const local=lower.applyQuaternion(q.clone().invert());
 local.divide(arm.scale).normalize();
 const e=new T.Quaternion().setFromUnitVectors(restAxis,local);
 if(weight<1&&s===1&&duet.wakingToPhone&&j===guest.resident.joints&&handset.progress<=.26){
  // Unwind in chest space after sleep: the local elbow rotations
  // straddle 180 degrees, even when the two forearm directions are close.
  const forearm=arm.quaternion.clone().multiply(elbow.quaternion);
  const palm=forearm.clone().multiply(wrist.quaternion);
  arm.quaternion.slerp(q,weight);
  forearm.slerp(q.multiply(e),weight);
  elbow.quaternion.copy(arm.quaternion).invert().multiply(forearm);
  wrist.quaternion.copy(forearm).invert().multiply(palm.slerp(pose,weight));
  return
 }
 arm.quaternion.slerp(q,weight);
 elbow.quaternion.slerp(e,weight);
 wrist.quaternion.slerp(q.multiply(e).invert().multiply(pose),weight)
}
// Contact shapes use the original 4 rings of six vertices plus two thumb rings.
// The small objects stay rigid in world space even when an arm has nonuniform scale.
const gripModels={
 umbrella:{width:.015,depth:.015,drop:.057,span:.028},
 phone:{width:.052,depth:.013,drop:.084,span:.035},
 pack:{width:.034,depth:.020,drop:.049,span:.027},
 lighter:{width:.017,depth:.012,drop:.039,span:.023}
};
const reverseScreen=new T.Quaternion().setFromAxisAngle(vec(0,1,0),PI);
const flatFrame=flatPhone.clone().multiply(reverseScreen);
const eulerGrip=(pitch,yaw,roll)=>new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
function handMesh(j,s){
 const o=j['wrist'+s].children[0];
 if(!o.userData.restGrip){
  o.geometry=o.geometry.clone();
  const a=o.geometry.attributes.position;
  const source=a.clone(),map=[];
  for(let k=0;k<a.count;k++){
   const x=a.getX(k)*s,y=a.getY(k),z=a.getZ(k);
   if(z>.039){
    const tip=y<-.055;
    const outside=x<(tip?-.03:-.019);
    map.push((tip?28:24)+(outside?(z>.047+(tip?.007:0)?0:1):(z>.047+(tip?.007:0)?3:2)))
   }else{
    const ring=y>0?0:y>-.075?1:y>-.11?2:3;
    const right=x>[0,0,-.006,-.013][ring];
    map.push(6*ring+(z>.01?(right?1:0):z<-.01?(right?3:4):(right?2:5)))
   }
  }
  o.userData.restGrip={source,map,normal:o.geometry.attributes.normal.clone(),changed:false}
 }
 return o
}
function relaxDigits(j,s){
 const o=handMesh(j,s),state=o.userData.restGrip;
 if(!state.changed)return;
 const {position,normal}=o.geometry.attributes;
 position.copyArray(state.source.array);normal.copyArray(state.normal.array);
 position.needsUpdate=normal.needsUpdate=true;state.changed=false;
}
function wrapDigits(j,s,kind,center,q,w){
 if(w<=0)return;
 const {width:a,depth:d,drop:h,span:b}=gripModels[kind],small=kind==='lighter';
 const o=handMesh(j,s),{source,map}=o.userData.restGrip;
 if(kind==='pencil')return nibGrip(o,source,map,center,q,w);
 const verts=[];
 function ring(x,y,z,thick,width,slope){
  for(const [t,u] of [[-.64,1],[.64,1],[1,0],[.64,-1],[-.64,-1],[-1,0]])
   verts.push(vec(s*(x+width*u*slope),y+width*u,z+t*thick))
 }
 ring(a+.024,-h-.009,d+.023,.022,.020,.7);
 ring(a+.001,-h*.54,d+.019,.017,b,.57);
 ring(a-(small?.022:.039),-h*.38,d+.014,.013,b*.92,.25);
 ring(a-(small?.032:kind==='phone'?.069:.054),-h*.34,d+.009,.008,b*.76,.15);
 // Thumb base stays outside the sidewall until it clears the far face.
 const y=-h*.38;
 for(const [x,v,z] of [[.008,.01,-d-.008],[.004,-.009,-d-.006],[.024,-.012,-d],[.026,.008,-d-.004],
   [-.017,.027,-d-.006],[-.019,.006,-d-.004],[-.011,.004,-d-.022],[-.009,.023,-d-.021]])
   verts.push(vec(s*(a+x),y+v,z));
 applyDigitShape(o,source,map,verts,center,q,w)
}
function applyDigitShape(o,source,map,verts,center,q,w){
 o.updateWorldMatrix(true,false);
 const inv=o.matrixWorld.clone().invert();
 for(const p of verts)p.applyQuaternion(q).add(center).applyMatrix4(inv);
 const pos=o.geometry.attributes.position,tmp=vec();
 for(let k=0;k<map.length;k++){
  tmp.fromBufferAttribute(source,k).lerp(verts[map[k]],w).toArray(pos.array,k*3)
 }
 pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();
 o.userData.restGrip.changed=true
}
// Point the four-finger block back towards the pencil instead of wrapping
// it all the way around as on a phone. The thumb opposes it behind the shaft.
function nibGrip(o,source,map,center,q,w){
 const pts=[];
 for(const [x,y,z,b,d] of [[.071,.004,.013,.018,.018],[.043,.001,.017,.024,.018],
   [.013,0,.016,.022,.013],[-.009,-.002,.011,.016,.007]]){
  for(const [u,v] of [[-.64,1],[.64,1],[1,0],[.64,-1],[-.64,-1],[-1,0]])
   pts.push(vec(x-.005*v,y+v*b,z+u*d))
 }
 for(const [x,y,z] of [[.03,.019,-.005],[.029,-.009,-.009],[.05,-.011,-.014],[.05,.017,-.014],
  [-.005,.016,-.006],[-.006,-.006,-.006],[.005,-.009,-.018],[.006,.015,-.018]])pts.push(vec(x,y,z));
 applyDigitShape(o,source,map,pts,center,q,w)
}
function gripPoint(kind,s,q){
 if(kind==='pencil')return vec(.071,.004,.013).applyQuaternion(q);
 const m=gripModels[kind];
 return vec(s*(m.width+.016),-m.drop,m.depth+.023).applyQuaternion(q)
}
function phonePole(u){
 const lift=smooth(.40,.98,u);
 return vec(-.41,-.8,-1.16).lerp(vec(.81,-1,.13),lift)
}
function reachWorld(j,s,target,rotation,w,pole){
 const pose=j.body.getWorldQuaternion(new T.Quaternion()).invert().multiply(rotation);
 const goal=j.body.worldToLocal(target.clone());
 const wrist=j['wrist'+s];
 reachFor(j,s,goal,pose,w,pole);
 return wrist.getWorldPosition(vec())
}
const palmFrame=s=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
 vec(0,0,s),vec(.8*s,-.6,0),vec(.6*s,.8,0)));
function holdObject(j,s,kind,center,q,weight,curl=weight){
 const offset=gripPoint(kind,s,q);
 const hand=q.clone().multiply(palmFrame(s));
 const actual=reachWorld(j,s,center.clone().add(offset),hand,weight,kind==='phone'?phonePole(handset.progress):
  kind==='umbrella'?vec(-.87,-1,-.94+1.07*smooth(-.21,.015,center.y-j['arm-1'].getWorldPosition(vec()).y)):undefined);
 if(kind==='phone'&&weight<1){
  // Blend the palm in world space so the elbow bend cannot flip the wrist.
  const palm=phoneApproach(.26).rotation.slerp(hand,weight);
  const forearm=j.body.getWorldQuaternion(new T.Quaternion()).multiply(j.arm1.quaternion).multiply(j.elbow1.quaternion);
  j.wrist1.quaternion.copy(forearm.invert().multiply(palm))
 }
 center.lerp(actual.sub(offset),kind==='umbrella'?1:curl);
 wrapDigits(j,s,kind,center,q,curl)
}
// While lifting off a flat surface, fingertips sweep around the edge first.
// Constrain them in the device frame so no vertex takes a shortcut through the glass.
function clearScreen(j,u){
 const o=handMesh(j,1),state=o.userData.restGrip;
 o.updateWorldMatrix(true,false);phone.updateWorldMatrix(true,false);
 const toPhone=phone.matrixWorld.clone().invert().multiply(o.matrixWorld);
 const toHand=toPhone.clone().invert(),v=vec();
 const pos=o.geometry.attributes.position;
 let changed=false;
 for(let k=0;k<pos.count;k++){
  v.fromBufferAttribute(pos,k).applyMatrix4(toPhone);
  const a=Math.abs(v.x),b=Math.abs(v.y);
  if(a>.08||b>.121||Math.abs(v.z)>.075)continue;
  if(u<=.27){
   const above=.015-.058*smooth(.052,.08,a)-.058*smooth(.093,.121,b);
   if(v.z>above)continue;
   v.z=above
  }else{
   const side=state.map[k]<24;
   if(!side&&v.z>0){
    v.z=max(v.z,.015-.05*smooth(.053,.079,a)-.05*smooth(.093,.121,b))
   }else{
    const around=(1-smooth(.012,.055,abs(v.z)))*(1-smooth(.092,.12,b));
    const edge=.056*around;
    if(a>=edge)continue;
    v.x=-edge
   }
  }
  v.applyMatrix4(toHand).toArray(pos.array,k*3);changed=true
 }
 if(changed){
  pos.needsUpdate=true;state.changed=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere()
 }
}
function phoneApproach(u){
 const rotation=new T.Quaternion().setFromUnitVectors(restAxis,vec(.93,-.09,-.34).normalize());
 rotation.slerp(flatFrame.clone().multiply(palmFrame(1)),.52);
 return {
  position:restingPhone.clone().add(vec(-.092,.053+.028*sin(PI*smooth(0,.3,u)),-.025)),
  rotation
 }
}
function useHandset(j,t){
 const u=handset.progress,hold=smooth(.24,1,u),attach=smooth(.29,.53,u);
 phoneShade.visible=u<.48;phoneShade.material.opacity=.66*(1-smooth(.25,.46,u));
 phone.position.copy(restingPhone);phone.quaternion.copy(flatPhone);
 if(u>0){
  const sway=.012*sin(t*1.63+guest.I*.51);
  const end=j.body.localToWorld(vec(.166+sway*.62,j.arm1.position.y+.008+sway*.65,.294+sway));
  const goal=restingPhone.clone().lerp(end,hold);
  goal.y+=.092*sin(PI*hold)+.048*smooth(.225,.385,u)*(1-hold);
  goal.x+=.038*sin(2*PI*hold);
  goal.z+=.079*duo.space*smooth(.16,.59,hold)*(1-smooth(.65,1,hold));
  // The palm frame faces along +Z on the case back. The glass faces -Z.
  // Aim from the eye line to the held centre, keeping the top edge upright.
  const eyes=j.head.localToWorld(vec(0,-.005*(3+guest.modelEdit.current.eyeY),.15));
  const away=end.clone().sub(eyes);
  const yaw=Math.atan2(away.x,away.z);
  const pitch=-Math.atan2(away.y,Math.hypot(away.x,away.z));
  const look=eulerGrip(pitch,yaw,-.075+.035*sin(t*1.36));
  const q=flatFrame.clone().slerp(look,smooth(.23,1,u));
  
  if(u<.43&&handset.handoff===1){
   const approach=phoneApproach(u);
   const pickup=smooth(0,.26,u);
   const palm=duet.blendRotation(j.wrist1,j.wrist1.getWorldQuaternion(new T.Quaternion()),approach.rotation,pickup);
   reachWorld(j,1,approach.position,approach.rotation,pickup,phonePole(u));
   const chain=j.body.getWorldQuaternion(new T.Quaternion()).multiply(j.arm1.quaternion).multiply(j.elbow1.quaternion);
   j.wrist1.quaternion.copy(chain.invert().multiply(palm));
   easePalm(j.wrist1,1.04)
  }
  if(u>.26)holdObject(j,1,'phone',goal,q,smooth(.26,.43,u),attach);
  phone.position.copy(goal);phone.quaternion.copy(q).multiply(reverseScreen);
 }
 screen.material.color.setScalar(hover===phone?1.42:1.04+.09*sin(t*2.7));
 phone.updateMatrixWorld(true)
}
const tipColor=hers.obj.children[4],tipGlow=hers.obj.children[5];
// Hame's pod shares the same pinch, handoff and mouth anchor as the cigarette.
const hamePod=(()=>{
 const paper=hers.obj.children.slice(),pod=new T.Group();
 pod.name='ハメねこ · 电子烟';hers.obj.add(pod);
 const finish=[];
 function section(z,len,w,h,col,taper=1){
  const body=part(pod,0,0,z,w*2,h*2,len,col);
  const pos=body.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)if(pos.getZ(i)>0){
   pos.setX(i,pos.getX(i)*taper);pos.setY(i,pos.getY(i)*taper)
  }
  const mat=body.material;
  finish.push([mat,mat.color.clone()])
 }
 section(.009,.018,.007,.005,0x322b47,1.55);
 section(.023,.010,.011,.008,0x51486e);
 section(.029,.003,.012,.009,0xe2d8fb);
 section(.062,.064,.012,.009,0xb09add);
 section(.095,.003,.012,.009,0xe1d7fa);
 section(.104,.015,.012,.009,0x38344e);
 section(.113,.004,.011,.008,0x635c89,.85);
 const led=part(pod,0,0,.104,.025,.019,.003,0x53849c);
 function equip(on){
  pod.visible=on;
  for(const piece of paper)piece.visible=!on
 }
 function update(draw){
  for(const [m,base] of finish)m.color.copy(base).multiplyScalar(1-.52*twilight);
  led.material.color.setRGB(.035+.19*draw,.12+.86*draw,.21+.79*draw);
 }
 return {equip,update}
})();
let lastPocket=-10;
function pocketAction(j,p){
 const draw=smooth(-2.25,-1.84,p),up=smooth(-1.86,-1.14,p);
 const opening=smooth(-1.55,-1.12,p),stow=smooth(-.51,.23,p);
 const strike=smooth(1.19,2.11,p)-smooth(2.64,3.29,p);
 const spark=smooth(2.05,2.15,p)-smooth(2.49,2.65,p);
 const shoulder=j.arm1.position.y;
 const at=(x,y,z)=>j.body.localToWorld(vec(x,shoulder+y,z));
 const facing=j.body.getWorldQuaternion(new T.Quaternion());
 const pocket=at(-.177,-.326,.151);
 pack.visible=p> -1.87&&p<.23;lighter.visible=p>.24&&p<3.32;
 fire.visible=spark>0;
 if(p>lastPocket&&p-lastPocket<.17){
  if(lastPocket< -1.25&&p>=-1.25)tone(285,.035,.08,0,'triangle');
  if(lastPocket<2.06&&p>=2.06){tone(1630,.033,.055,0,'square');tone(760,.024,.08,.036,'triangle')}
 }
 lastPocket=p;
 tipColor.visible=tipGlow.visible=p>2.15||p< -1.98;
 if(p<=-2.25||p>=3.83)return;
 if(p<=.23){
  const center=pocket.clone().lerp(at(-.041,-.121,.258),up).lerp(pocket,stow);
  center.x-=.032*sin(PI*(up+stow));
  center.z+=.045*sin(PI*(up+stow));
  const q=facing.clone().multiply(eulerGrip(.14*opening*(1-stow),-.37+.12*up,-.24+.14*up+.23*stow));
  const down=1-up+stow;
  q.multiply(eulerGrip(0,-.91*down,-1.28*down));
  holdObject(j,-1,'pack',center,q,draw,draw);
  const scale=.85*smooth(-1.87,-1.68,p)*(1-smooth(.04,.23,p));
  pack.position.copy(center).add(vec(0,-.05*scale,0).applyQuaternion(q));
  pack.quaternion.copy(q);pack.scale.setScalar(scale);
  lid.rotation.x=-1.83*opening*(1-smooth(-.54,-.23,p));
  // Approach above the lid, pinch the exposed filter, pull vertically, then turn.
  const take=smooth(-1.74,-.96,p)*(1-smooth(-.41,.20,p));
  if(take>0){
   const pull=smooth(-.94,-.42,p),settle=smooth(-1.22,-.96,p);
   const qPick=q.clone().multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
    vec(0,0,-1),vec(1,0,0),vec(0,-1,0))));
   const point=vec(.005+.041*(1-settle)+.03*pull**4,.075+.048*(1-settle)+.103*pull,.008+.012*pull).applyQuaternion(q).add(center);
   const target=point.clone().sub(pinch.clone().applyQuaternion(qPick));
   reachWorld(j,1,target,qPick,take);
   easePalm(j.wrist1,1.07);
   if(hers.obj.visible){
    const contact=j.wrist1.localToWorld(pinch.clone());
    const down=vec(0,-1,0).applyQuaternion(q);
    const extraction=smooth(-.99,-.85,p);
    hers.obj.quaternion.slerp(new T.Quaternion().setFromUnitVectors(forward,down),take);
    const direction=forward.clone().applyQuaternion(hers.obj.quaternion);
    hers.obj.position.copy(point).lerp(contact,extraction).addScaledVector(direction,-mix(.033,.012,take));
    hers.obj.localToWorld(hers.tip.set(0,0,.104))
   }
  }
 }else{
  // Only after the box has gone back into the pocket can this hand light up.
  const carry=smooth(.22,1.06,p),put=smooth(2.77,3.34,p);
  const q=facing.clone().multiply(eulerGrip(-.06,-.27+.22*strike,.12-.18*strike));
  q.multiply(eulerGrip(0,-.97*(1-strike),-1.24*(1-carry+put)-.32*carry*(1-put)*(1-strike)));
  const center=pocket.clone().lerp(at(-.095,-.182,.244),carry);
  center.z+=.044*sin(carry*PI);
  center.lerp(hers.tip.clone().sub(vec(0,.070,0).applyQuaternion(q)),strike);
  center.lerp(pocket,put);
  const w=1-smooth(3.32,3.83,p);
  holdObject(j,-1,'lighter',center,q,w,w);
  lighter.position.copy(center);lighter.quaternion.copy(q);
  lighter.scale.setScalar(smooth(.24,.44,p)*(1-smooth(3.09,3.32,p)));
  fire.scale.setScalar(spark*(1+.12*sin(71*p)))
 }
}
function passFingers(j,s,amount){
 const hand=handMesh(j,s),state=hand.userData.restGrip;
 const a=hand.geometry.attributes.position;
 for(let i=0;i<a.count;i++){
  const v=state.map[i];
  if(v<12)continue;
  // Fold the finger block and let the thumb close over its upper edge.
  const thumb=v>=24,tip=v>=28;
  const dx=thumb?(tip?.006:.003):v>=18?-.012:-.004;
  const dy=thumb?(tip?-.017:-.007):v>=18?.016:.009;
  const dz=thumb?(tip?-.006:0):v>=18?.003:0;
  a.setXYZ(i,a.getX(i)+s*dx*amount,a.getY(i)+dy*amount,a.getZ(i)+dz*amount)
 }
 a.needsUpdate=true;hand.geometry.computeVertexNormals();state.changed=true
}
const passingPinch=s=>vec(-s*.019,-.066-.02*(smooth(.14,.44,handset.handoff)-smooth(.56,.91,handset.handoff)),.041);
// One continuous gesture: bring the filter forward, pause for the other
// fingers to close, then sweep the freed hand straight out to the phone.
function passSmoke(j,t){
 const u=handset.handoff;
 if(handset.single||!carriesAtRest(guest.I)||!u)return 0;
 const y=j.arm1.position.y,wide=smooth(.52,1.48,cam.aspect);
 const take=smooth(.465,.55,u);
 const meet=vec(.084,y-.097,.264);
 const pickup=smooth(0,.47,u),catchUp=smooth(.035,.455,u);
 const leave=smooth(.546,1,u),lower=smooth(.51,.965,u);
 const posture=j.body.getWorldQuaternion(new T.Quaternion()).invert();
 const axis=transferAxis(t).transformDirection(j.body.matrixWorld.clone().invert());
 for(const s of [1,-1]){
  const wrist=j['wrist'+s],free=s<0;
  if(!free&&u>=1)continue;
  const arrive=free?catchUp:pickup;
  if(!arrive)continue;
  const palm=vec(s*.90,free?-.32:-.18,-.43).normalize();
  const side=vec().crossVectors(palm,vec(0,1,.12)).normalize();
  const turn=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side,palm,vec().crossVectors(side,palm)));
  const point=vec(-s*.019,-.086,.041);
  const target=meet.clone().addScaledVector(axis,free?-.019:.019).sub(point.applyQuaternion(turn));
  const start=j.body.worldToLocal(wrist.getWorldPosition(vec()));
  const pose=j['arm'+s].quaternion.clone().multiply(j['elbow'+s].quaternion).multiply(wrist.quaternion);
  const goal=start.clone().lerp(target,arrive);
  const arc=sin(PI*arrive);
  goal.x+=(free?-.052:.111)*arc;
  goal.y+=(free?.024:.066)*arc;
  goal.z+=(free?.051:.036)*arc;
  const arcPose=eulerGrip(-1.36,0,0);
  if(free)pose.slerp(turn,smooth(.075,.453,u));
  else pose.slerp(arcPose,smooth(.052,.323,u)).slerp(turn,smooth(.216,.465,u));
  if(free){
   goal.lerp(vec(mix(-.086,-.197,wide),y-.185+.012*sin(t*1.5),.236),lower);
   goal.y+=.018*sin(PI*lower);
   goal.z+=.052*sin(PI*lower);
   pose.slerp(new T.Quaternion().setFromUnitVectors(restAxis,vec(-.22,.88,.34).normalize()),smooth(.555,.988,u))
  }else if(leave){
   const end=phoneApproach(.26);
   goal.lerp(j.body.worldToLocal(end.position),leave);
   goal.x+=.05*sin(PI*leave);
   goal.y+=.054*sin(PI*leave);
   goal.z+=.033*sin(PI*leave);
   pose.slerp(arcPose,smooth(.568,.796,u)).slerp(posture.clone().multiply(end.rotation),smooth(.692,.993,u))
  }
  
  const bend=free?vec(-.8,-.8,-.08):vec(.43,-1,-.32);
  if(!free&&arrive<.72){
   // Start with the actual braced elbow direction, which varies with framing.
   const dir=start.sub(j.arm1.position).normalize();
   const arm=restAxis.clone().applyQuaternion(j.arm1.quaternion);
   const pole=arm.addScaledVector(dir,-arm.dot(dir)).normalize();
   bend.lerp(pole,1-smooth(0,.72,arrive))
  }
  if(!free&&leave)bend.lerp(phonePole(.26),leave);
  reachFor(j,s,goal,pose,smooth(0,free?.18:.19,arrive),bend);
  // Compensate for the elbow rotation while blending the shoulder from rest.
  const forearm=j['arm'+s].quaternion.clone().multiply(j['elbow'+s].quaternion);
  wrist.quaternion.copy(forearm.invert().multiply(pose));
  easePalm(wrist,1.04);
  const curl=free?smooth(.34,.51,u)-smooth(.63,.94,u):smooth(.14,.42,u)-smooth(.505,.673,u);
  if(curl>0)passFingers(j,s,curl)
 }
 return take
}
function transferAxis(t){
 const u=handset.handoff;
 const dir=vec(.81,.54+.041*sin(t*1.2),.31).normalize();
 if(handset.single||!u||!carriesAtRest(guest.I))return dir;
 const wide=smooth(.52,1.48,cam.aspect);
 return dir.lerp(vec(.17,.78,.60).normalize(),smooth(.11,.45,u))
  .lerp(vec(mix(-.27,-.7,wide),.66,.58).normalize(),smooth(.56,.97,u)).normalize()
}

