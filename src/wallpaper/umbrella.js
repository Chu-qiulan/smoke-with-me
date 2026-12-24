
'use strict';
// A ribbed vinyl canopy built around the runner and shaft. Motion is solved
// in the same world frame as the hand, so the hand and handle stay together.
const shelter=(()=>{
 const rig=new T.Group(),canopy=new T.Group();
 rig.name='共伞 · 透明长伞';scene.add(rig);rig.add(canopy);rig.visible=false;
 const N=8,steps=7,spans=4,radius=.885;
 const silver=new T.MeshBasicMaterial({color:0xc1cdd2});
 const steel=new T.MeshBasicMaterial({color:0x495165});
 const teal=new T.MeshBasicMaterial({color:0x39778b});
 const trim=new T.MeshBasicMaterial({color:0x9ed9d5});
 const cylinder=new T.CylinderGeometry(1,1,1,7);
 function rod(parent,r,mat){
  const m=new T.Mesh(cylinder,mat);m.scale.set(r,1,r);parent.add(m);return m
 }
 const axis=vec(0,1,0),v=vec(),a=vec(),b=vec(),c=vec();
 function line(m,p,q){
  m.position.copy(p).lerp(q,.5);v.subVectors(q,p);
  m.scale.y=v.length();m.quaternion.setFromUnitVectors(axis,v.normalize())
 }
 function vertical(parent,material,r,low,high){
  const m=rod(parent,r,material);m.scale.y=high-low;m.position.y=(high+low)/2;return m
 }
 const shaft=rod(rig,.0067,silver),runner=vertical(canopy,teal,.013,-.036,.008);
 vertical(rig,teal,.016,-.121,.054);
 for(const y of [-.078,.046])vertical(rig,trim,.017,y,y+.007);
 for(let k=0;k<9;k++){
  const at=(p,angle)=>p.set(.048*(1-cos(angle)),-.117-.048*sin(angle),0);
  line(rod(rig,.014,teal),at(a,k*PI/9),at(b,(k+1)*PI/9))
 }
 line(rod(rig,.014,trim),a.set(.096,-.118,0),b.set(.096,-.09,0));
 vertical(canopy,teal,.014,-.009,.053);
 vertical(canopy,trim,.029,-.009,.003);
 const verts=(N*spans+1)*(steps+1),pos=new T.BufferAttribute(new Float32Array(verts*3),3);
 const uv=[],indices=[];
 for(let i=0;i<=N*spans;i++)for(let j=0;j<=steps;j++){
  uv.push(i/spans,j/steps);
  if(i===N*spans||j===steps)continue;
  const k=i*(steps+1)+j,l=k+steps+1;
  indices.push(k,l,l+1,k,l+1,k+1)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 const film=new T.Mesh(geo,new T.ShaderMaterial({
  side:T.DoubleSide,depthWrite:false,transparent:true,uniforms:shared,
  vertexShader:`varying vec2 pane;
   void main(){pane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 pane;uniform float dark;
   void main(){
    float x=fract(pane.x),y=pane.y;
    float fold=abs(x-.5)*2.;
    float shine=smoothstep(.87,.98,sin(x*7.+y*1.6+.4*floor(pane.x)))*.10;
    float hem=smoothstep(.972,.978,y);
    vec3 tint=mix(vec3(.71,.864,.89),vec3(.32,.49,.69),dark);
    vec3 col=mix(tint,vec3(.76,.98,1.),shine*4.);
    col=mix(col,mix(vec3(.23,.58,.62),vec3(.14,.37,.49),dark),hem);
    gl_FragColor=vec4(col,.131+.085*fold+shine+.036*mod(floor(pane.x),2.)+.57*hem);
   }`
 }));
 film.renderOrder=5;film.frustumCulled=false;canopy.add(film);
 const bones=[],stays=[],caps=[];
 for(let i=0;i<N;i++){
  for(let j=0;j<steps;j++)bones.push(rod(canopy,.0034,steel));
  stays.push(rod(canopy,.0026,silver));
  caps.push(rod(canopy,.0075,trim))
 }
 // Water beads move along the actual curved vinyl, then fall from its edge.
 const beads=Array.from({length:238},(_,i)=>({
  angle:(i*.618034%1)*N,phase:(i*.75241)%1,speed:.19+.26*(i*.26857%1)
 }));
 const water=new T.BufferGeometry(),drops=new T.BufferAttribute(new Float32Array(beads.length*6),3);
 water.setAttribute('position',drops);
 const waterMat=new T.LineBasicMaterial({transparent:true,opacity:.82,color:0xd1f3ff,depthWrite:false});
 const runoff=new T.LineSegments(water,waterMat);
 runoff.frustumCulled=false;runoff.renderOrder=6;canopy.add(runoff);
 let open=0,extension=0,amount=0,life=0,sharing=0,smile=0;
 const disk=shared.cover.value;
 function frame(){
  const z=smooth(.09,.67,amount);
  cam.position.x-=.096*z;cam.position.z+=.123*z;
  cam.rotation.x+=.075*z;cam.updateMatrixWorld()
 }
 const at=(p,u,r)=>{
  const a=(u+.24)*tau/N;
  const width=radius*(.032+.968*open)*r;
  const valley=sin(PI*(u%1))**2;
  const scallop=1-.037*valley*open;
  const sag=.332*r*r+.021*valley*sin(PI*r)-.017*valley*r*r;
  return p.set(cos(a)*width*scallop,-mix(.536*extension*r,sag,open),sin(a)*width*scallop)
 };
 function geometry(t){
  let k=0;
  for(let i=0;i<=N*spans;i++)for(let j=0;j<=steps;j++){
   at(a,i/spans,j/steps);pos.setXYZ(k++,a.x,a.y,a.z)
  }
  pos.needsUpdate=true;
  runner.position.y=-mix(.53*extension,.26,open);
  for(let i=0;i<N;i++){
   for(let j=0;j<steps;j++){
    line(bones[i*steps+j],at(a,i,j/steps),at(b,i,(j+1)/steps))
   }
   line(stays[i],runner.position,at(b,i,3/steps));
   line(caps[i],at(a,i,.992),at(b,i,1.022))
  }
  runoff.visible=open>.92;
  if(!runoff.visible)return;
  waterMat.opacity=(.78-.21*twilight)*wet;
  v.set(0,-1,0).applyQuaternion(rig.quaternion.clone().invert());
  for(let i=0;i<beads.length;i++){
   const q=beads[i],u=(q.phase+t*q.speed)%1,r=.28+.93*u*u;
   const trail=.009+.013*(i%4)/3;
   at(a,q.angle,min(1,r));at(b,q.angle,min(1,r+trail));
   if(r+trail>1){
    const fall=max(0,r-1)*6;
    a.addScaledVector(v,fall*fall);b.addScaledVector(v,fall*fall+.034+.047*fall)
   }
   drops.setXYZ(2*i,a.x,a.y,a.z);drops.setXYZ(2*i+1,b.x,b.y,b.z)
  }
  drops.needsUpdate=true
 }
 function reset(){
  if(raining&&amount>0)return;
  rig.visible=false;open=extension=amount=sharing=life=smile=0;disk.set(0,0,0)
 }
 function advance(dt,t){
  const occupied=t-started<12&&!((guest.I===4||prefs.propMode===1)&&beer.oneHand);
  const ready=(raining||wet>.24)&&!festival.gathering&&!occupied&&!handset.stowing&&
   !habits.needsBoth&&!handset.transferring&&(amount>0||!study.handsFull&&!duo.needsBoth);
  if(ready)life+=dt;
  amount=clamp(amount+dt*(ready?.57:handset.stowing?-1.52:-.85),0,1);
  if(!amount)life=0;
  rig.visible=amount>.025;
  extension=smooth(.035,.53,amount);
  open=smooth(.414,.764,amount);
  sharing=smooth(.63,1,amount);
  smile=sharing*(smooth(1.9,2.52,life)-smooth(3.31,4.12,life));
  if(!rig.visible)disk.set(0,0,0)
 }
 function pose(j,t){
  if(!amount)return;
  const lift=smooth(.05,.59,amount);
  const h=j.head,near=sharing*(1-.55*pet.motion.press);
  j.body.rotation.x+=near*.098;
  j.body.rotation.y+=near*.058;
  j['arm-1'].position.y+=.019*lift;
  h.rotation.x+=.157*sin(PI*lift)-.061*near;
  h.rotation.y-=.237*sin(PI*lift);
  h.rotation.z+=near*(.104+.013*sin(t*1.68))
 }
 function grip(j,t){
  if(!rig.visible)return;
  const lift=smooth(.025,.606,amount),near=sharing;
  const s=j['arm-1'].getWorldPosition(a),lean=.009*sin(t*1.49);
  // Swing the canopy toward the visitor instead of tilting its front lip
  // into the lens. Keep the shaft outside the holder's face on narrow screens.
  const pair=duo.space,side=pair*lift*mix(.076,.024,smooth(1.12,1.64,cam.aspect));
  const center=vec(s.x-.024-.056*sin(PI*lift)+.037*near-side,s.y-.306+.351*lift+lean,
   s.z+.109+.119*lift+.051*near);
  const q=eulerGrip(-.065+(.18-.28*pair)*near+.01*sin(1.48*t),-.74,-.081-(.201-.058*pair)*near);
  const grip=smooth(.025,.247,amount);
  holdObject(j,-1,'umbrella',center,q.clone().multiply(eulerGrip(0,-.42*(1-lift),-.94*(1-lift))),grip);
  rig.position.copy(center);rig.quaternion.copy(q);
  if(!raining&&wet>0&&wet<.47)seaside.shake(rig,t,amount);
  rig.scale.setScalar(smooth(.025,.154,amount));
  const high=1.982+.356*pair+.012*sin(t*1.49)+.149*sin(PI*open);
  canopy.position.y=mix(.19,(high-center.y)/axis.clone().applyQuaternion(q).y,extension);
  line(shaft,b.set(0,.036,0),canopy.position);
  geometry(t);
  const top=canopy.getWorldPosition(c);
  disk.set(top.x,top.z,radius*open)
 }
 return {reset,advance,frame,pose,grip,get busy(){return amount>0},get moving(){return amount>0&&amount<1},get smile(){return smile},get near(){return sharing},get open(){return open}}
})();

