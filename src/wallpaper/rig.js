
'use strict';
// One actor-space bind pose for GLB and the PSX renderer. IK still works in
// chest space. The detached bones keep editor source vertices independent.
function bindResident(resident,values,index){
 const j=resident.joints,V=T.Vector3,Q=T.Quaternion,M=T.Matrix4;
 const bones={},rest={},ordered=[],ids={},sides=[-1,1],hip=.697*values.legs/100;
 const shoulder=j.arm1.position.y;
 const ease=T.MathUtils.smoothstep;
 function add(name,parent,p,src){
  const b=new T.Bone();b.name=name;b.position.copy(p);
  if(src)b.scale.copy(src.scale);
  if(parent)bones[parent].add(b);
  bones[name]=b;ids[name]=ordered.length;ordered.push(b);
  rest[name]=p.clone();return b
 }
 const base=add('Root',null,new V());
 const hips=add('body','Root',new V(0,hip,0));
 const waist=shoulder*.26,ribs=shoulder*.65;
 const spine=add('Spine','body',new V(0,waist,0));
 const chest=add('Chest','Spine',new V(0,ribs-waist,0));
 const neckHeight=shoulder+.055;
 const neck=add('Neck','Chest',new V(0,neckHeight-ribs,0));
 const head=add('head','Neck',j.head.position.clone().sub(new V(0,neckHeight,0)),j.head);
 const headBase=j.head.position.clone(),arms={};
 for(const s of sides){
  const arm=j['arm'+s];arms[s]=arm.position.clone();
  add('Clavicle'+s,'Chest',new V(0,shoulder-ribs,0));
  add('arm'+s,'Clavicle'+s,new V(arm.position.x,0,0),arm);
  for(const [key,parent] of [['elbow','arm'+s],['wrist','elbow'+s],['ear','head'],['leg','Root'],['shoe','leg'+s]]){
   const part=j[key+s];add(key+s,parent,part.position,part)
  }
 }
 add('tail','Root',j.tail.position,j.tail);
 base.updateMatrixWorld(true);
 const bind=ordered.map(b=>b.matrixWorld.clone()),skeleton=new T.Skeleton(ordered);
 const unit=new Q(),v=new V(),axis=new V(0,ribs,0);
 const phase=[1.1,2.76,.15,4.5,3.3,0][index],tempo=[1.52,1.72,1.44,1.6,1.26,1.41][index];
 const breathPhase=t=>t*tempo+phase;
 let recoil=0,twist=0,idleYaw=0;
 function reset(){
  j.body.position.copy(rest.body);
  j.head.position.copy(headBase);
  for(const s of sides)j['arm'+s].position.copy(arms[s])
 }
 // Distribute the requested torso rotation along the back. Keep the lower
 // body settled, lead with the eyes, and let the weight shift arrive later.
 function pose(t,dt,look=0,turn=0,lift=0,press=0){
  const breath=Math.sin(breathPhase(t)),sway=Math.sin(t*.89+phase)+.45*Math.sin(t*1.49+phase);
  const shrug=Math.sin(t*tempo+phase-.52);
  const body=j.body,free=j['arm-1'];
  const reach=Math.max(0,Math.min(1,-free.rotation.z-.27));
  const damping=1-Math.exp(-dt*5.3);
  twist+=(look*.096+body.rotation.y-twist)*damping;
  recoil+=(press-recoil)*(1-Math.exp(-dt*7));
  body.rotation.x+=-.022*breath+.037*lift+.041*recoil-.025*reach;
  idleYaw=.026*sway+.065*look+.038*reach;
  body.rotation.y+=idleYaw;
  body.rotation.z+=.024*sway-.018*shrug-.046*reach+.025*recoil;
  hips.position.set(.012*sway,hip+(body.position.y-hip)*.38,.003*breath);
  hips.quaternion.copy(unit).slerp(body.quaternion,.17);
  hips.rotateY(-.105*turn);
  spine.quaternion.copy(unit).slerp(body.quaternion,.42);
  spine.rotateY(.045*turn+.15*(twist-body.rotation.y));
  chest.quaternion.copy(hips.quaternion).multiply(spine.quaternion).invert().multiply(body.quaternion);
  chest.position.y=rest.Chest.y+.0045*breath+.003*reach;
  chest.updateWorldMatrix(true,false);
  // Map the chest back into the original controller coordinates before solving the arms.
  body.position.setFromMatrixPosition(chest.matrixWorld).sub(v.copy(axis).applyQuaternion(body.quaternion));
  j.head.rotation.z-=.014*sway;
  j.head.rotation.y-=.038*look;
  j.head.rotation.x+=.013*Math.sin(t*tempo+phase-.9);
  neck.quaternion.copy(unit).slerp(j.head.quaternion,.29);
  head.position.copy(j.head.position);head.position.y-=neckHeight;
  j.head.position.copy(head.position).applyQuaternion(neck.quaternion);
  j.head.position.y+=neckHeight;
  head.quaternion.copy(neck.quaternion).invert().multiply(j.head.quaternion);
  for(const s of sides){
   const arm=j['arm'+s],cl=bones['Clavicle'+s];
   const up=arm.position.y-shoulder+.0035*shrug+(s===1?.011*lift:.016*reach+.004*sway);
   const forward=s===1?.015*lift:.011*reach-.006*breath;
   cl.rotation.set(0,-s*forward/Math.max(.08,Math.abs(arm.position.x)),s*up/Math.max(.08,Math.abs(arm.position.x)));
   arm.position.copy(rest['arm'+s]).applyQuaternion(cl.quaternion);arm.position.y+=shoulder;
  }
  // A soft bend and delayed pendulum motion keep the loose arm off the coat.
  free.rotation.z-=.082+.036*Math.sin(t*.91+phase-.65)+.082*turn;
  free.rotation.x+=.067*Math.sin(t*.92+phase-.62)-.14*turn;
  j['elbow-1'].rotation.x-=.22+.069*Math.sin(t*1.48+phase-.8)+.15*turn+.12*recoil;
  j['wrist-1'].rotation.z+=.073*Math.sin(t*1.35+phase-1.24);
  j['wrist-1'].rotation.x+=.092*Math.cos(t*.94+phase);
 }
 function solve(){
  for(const s of sides){
   bones['arm'+s].quaternion.copy(bones['Clavicle'+s].quaternion).invert().multiply(j['arm'+s].quaternion);
   for(const k of ['elbow','wrist','ear','leg','shoe'])bones[k+s].quaternion.copy(j[k+s].quaternion)
  }
  bones.tail.quaternion.copy(j.tail.quaternion);
  base.updateMatrixWorld(true);skeleton.update()
 }
 // Vertex weights use bind-space landmarks. Duplicate UV corners receive
 // identical weights. Sleeves rotate with the arm; the seam follows the clavicle.
 function weights(name,x,y,z){
  const pair=(a,b,w)=>w<=0?[ids[a],1]:w>=1?[ids[b],1]:[ids[a],1-w,ids[b],w];
  if(name==='body'){
   if(y<waist)return pair('body','Spine',ease(y,.008,waist+.034));
   if(y<ribs)return pair('Spine','Chest',ease(y,waist,ribs));
   const side=x<0?-1:1;
   const w=ease(Math.abs(x),.072,.16)*ease(y,ribs,shoulder)*.78;
   if(w>0)return pair('Chest','Clavicle'+side,w);
   return pair('Chest','Neck',ease(y,neckHeight-.018,headBase.y-.053)*.88)
  }
  const s=name.endsWith('-1')?-1:1;
  const fitted=index===1||index===5;
  if(name==='arm'+s){
   if(fitted&&Math.abs(y+.224)<.0002)return pair(name,'elbow'+s,.5);
   if(y>-.072)return pair(name,'Clavicle'+s,.52*ease(y,-.072,.042));
   return pair(name,'elbow'+s,.44*ease(-y,.175,.26))
  }
  if(name==='elbow'+s){
   if(fitted&&Math.abs(y)<.0002)return pair('arm'+s,name,.5);
   if(y>-.06)return pair(name,'arm'+s,.42*ease(y,-.06,.026));
   return pair(name,'wrist'+s,(fitted?.07:.23)*ease(-y,.121,.174))
  }
  return [ids[name]??0,1]
 }
 // CPU skinning leaves the low-resolution projection shader and picking unchanged.
 // Convert actor-space bone displacements back into each mesh's local frame.
 const batches=[],mat=new M(),local=new M(),p=new V(),n=new V(),a=new V(),b=new V();
 function mount(){
  for(const name of ['body','arm-1','arm1','elbow-1','elbow1']){
   const joint=j[name];
   joint.traverse(o=>{
    if(!o.isMesh||o.parent!==joint&&o.parent.parent!==joint)return;
    if(o.parent!==joint&&o.parent.position.lengthSq()>.000001)return; // swinging scarf
    const src=o.geometry,geo=src.clone(),pos=src.attributes.position;
    const groups=new Map(),rows=[];
    function group(id){
     if(!groups.has(id))groups.set(id,{matrix:new M(),normal:new T.Matrix3()});
     return groups.get(id)
    }
    for(let k=0;k<pos.count;k++){
     const [i,,h,f]=weights(name,pos.getX(k),pos.getY(k),pos.getZ(k));
     rows.push([group(i),h===undefined?null:group(h),f])
    }
    o.geometry=geo;
    batches.push({name,o,src,geo,groups,rows})
   })
  }
 }
 function dispose(){for(const {geo} of batches)geo.dispose()}
 function swap(active){for(const {o,geo,src} of batches)o.geometry=active?geo:src}
 function skin(){
  for(const {name,o,src,geo,groups,rows} of batches){
   if(!o.visible||!o.parent.visible)continue;
   const id=ids[name];
   if(name==='body'){
    j.body.updateMatrix();local.copy(j.body.matrix).invert()
   }else local.copy(ordered[id].matrixWorld).invert();
   for(const [i,g] of groups){
    mat.fromArray(skeleton.boneMatrices,16*i);
    g.matrix.multiplyMatrices(local,mat).multiply(bind[id]);
    g.normal.getNormalMatrix(g.matrix)
   }
   const {position,normal}=geo.attributes;
   for(let k=0;k<rows.length;k++){
    const [u,w,f]=rows[k];
    p.fromBufferAttribute(src.attributes.position,k);
    n.fromBufferAttribute(src.attributes.normal,k);
    a.copy(p).applyMatrix4(u.matrix);b.copy(n).applyMatrix3(u.normal);
    if(w){a.lerp(p.applyMatrix4(w.matrix),f);b.lerp(n.applyMatrix3(w.normal),f)}
    a.toArray(position.array,k*3);b.normalize().toArray(normal.array,k*3)
   }
   position.needsUpdate=normal.needsUpdate=true;
   geo.computeBoundingSphere()
  }
 }
 return {get idleYaw(){return idleYaw},breathPhase,skeleton,bones,ordered,bind,ids,weights,reset,pose,solve,mount,skin,swap,dispose}
}
// Solve the bend relative to the upper arm. A world-space "down to up"
// rotation otherwise adds an arbitrary half turn as the hand approaches the face.
function forearmOrientation(index,restAxis,upperQ,direction){
 if(index!==5&&index!==1)return new T.Quaternion().setFromUnitVectors(restAxis,direction);
 const local=direction.clone().applyQuaternion(upperQ.clone().invert());
 return upperQ.clone().multiply(new T.Quaternion().setFromUnitVectors(restAxis,local))
}

