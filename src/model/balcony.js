'use strict';
// All props here live only in the interactive scene, outside the exported model.
const evening=extraCast?{on:false,start(){}}:(()=>{
 const actor=resident.root,j=resident.joints,ui=$('evening'),line=$('line'),draw=$('draw');
 const vec=(...a)=>new T.Vector3(...a),down=vec(0,-1,0),forward=vec(0,0,1);
 const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b),mix=T.MathUtils.lerp;
 const props=new T.Object3D();scene.add(props);props.visible=false;
 function piece(parent,geometry,rgb,x,y,z){
  const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color:rgb}));
  m.position.set(x,y,z);parent.add(m);return m
 }
 function cigarette(){
  const obj=new T.Object3D();props.add(obj);
  const rod=(z,len,rgb,r=.007)=>{
   const m=piece(obj,new T.CylinderGeometry(r,r,len,7),rgb,0,0,z);
   m.rotation.x=PI/2;return m
  };
  rod(.014,.028,0xb65d26);rod(.063,.071,0xeac599);
  rod(.03,.003,0xc29348,.0072);rod(.107,.009,0x43353c);
  const ember=rod(.1,.009,0xff450b,.0076);
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  obj.add(glow);glow.position.z=.101;
  return {obj,tip:vec(),light(amount){
   ember.material.color.setRGB(1,.12+amount*.42,.015);
   glow.scale.setScalar(.04+.02*amount);glow.material.opacity=.31+.28*amount;
   obj.localToWorld(this.tip.set(0,0,.104))
  }}
 }
 const halo=paint('ember',32,32,'#000',(r,d)=>{
  for(let i=16;i>0;i--)d(16,16,i,'rgba(255,80,14,.09)')
 });
 const hers=cigarette(),mine=cigarette(),hand=new T.Object3D();props.add(hand);
 function finger(x,y,z,w,h,l,ry,rz,col){
  const m=piece(hand,new T.CylinderGeometry(w,h,l,6),col,x,y,z);
  m.rotation.set(0,ry,rz,'YXZ');return m
 }
 // One solid paddle opposite the thumb. The sleeve continues into the palm.
 finger(.087,-.079,.062,.054,.047,.151,-.55,1.02,0xb16a50);
 const palm=finger(.048,-.028,.03,.041,.045,.086,-.45,1.03,0xd28360);
 palm.scale.z=.64;
 const block=finger(.001,-.011,.004,.034,.043,.078,-.51,1.32,0xf5b287);
 block.scale.z=.49;
 finger(.009,.001,.056,.014,.021,.071,-.34,.93,0xe29969);
 const skin=hand.children.map(m=>m.material.color.clone().convertLinearToSRGB());
 const blueLight=new T.Color().setRGB(.39,.56,.88);
 // A ring buffer keeps old smoke in world space when the hands move.
 const count=360,g=new T.BufferGeometry(),xyz=new Float32Array(count*3),data=new Float32Array(count*3);
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('vapor',new T.BufferAttribute(data,3));
 const motes=new T.Points(g,new T.ShaderMaterial({
  uniforms:{size:shared.size,dark:shared.dark},transparent:true,depthWrite:false,
  vertexShader:`uniform vec2 size;attribute vec3 vapor;varying float alpha;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(vapor.y*size.y*projectionMatrix[1][1]*.5/max(.05,-p.z),1.,94.);
    alpha=vapor.x;
   }`,
  fragmentShader:`uniform float dark;varying float alpha;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float density=1.-smoothstep(.12,1.,dot(p,p));
    gl_FragColor=vec4(mix(vec3(.93,.86,.84),vec3(.63,.73,.91),dark),alpha*density);
   }`
 }));
 motes.frustumCulled=false;props.add(motes);
 let cursor=0,acc=0,reply=''; // Emission clock is independent of frame rate.
 const smoke=Array.from({length:count},()=>({p:vec(),v:vec(),age:10,life:0}));
 function emit(origin,velocity,width,opacity,life){
  const particle=smoke[cursor++%count];
  particle.p.copy(origin);particle.v.copy(velocity);
  Object.assign(particle,{age:0,life,width,opacity,seed:cursor*2.37})
 }
 function drift(dt,exhale,mouth,dir){
  acc+=dt;
  while(acc>=.033){
   acc-=.033;
   for(let end of [hers,mine])emit(end.tip,vec(.036,.132,-.012),.012,.17,1.5);
   if(exhale>0){
    emit(mouth,dir.clone().multiplyScalar(.42),.038,.15*exhale,1.73);
    emit(vec(.02,-.062,-.16).applyQuaternion(cam.quaternion).add(pos),
     vec(-.026,.055,-.41).applyQuaternion(cam.quaternion),.035,.062*exhale,1.31)
   }
  }
  smoke.forEach((p,i)=>{
   const {age:a,life:l,seed:s}=p,k=i*3;
   if(a>=l){data[k]=0;return}
   const u=a/l;
   p.age+=dt;p.v.lerp(vec(-.22*hairMotion.gust(elapsed)+.052*sin(t*3-a*6),.19,.066),min(1,dt*1.65));
   p.p.addScaledVector(p.v,dt);
   xyz[k]=p.p.x+.014*sin(8*a+3*t)*u;xyz[k+1]=p.p.y+.009*sin(s)*u;xyz[k+2]=p.p.z+.02*cos(s)*u;
   data[k]=p.opacity*(1-u)*(1-u);data[k+1]=p.width*(1+u*6)
  });
  g.attributes.position.needsUpdate=g.attributes.vapor.needsUpdate=true
 }
 // Solve the two rigid arm segments in torso space. The hand terminates at the filter.
 function hold(grip,axis){
  const arm=j['arm-1'],elbow=j['elbow-1'],wrist=j['wrist-1'];
  const fingerDir=vec(.56,.79,-.23).normalize();
  const xAxis=axis.clone().negate(),yAxis=fingerDir.clone().negate();
  const zAxis=vec().crossVectors(xAxis,yAxis).normalize();
  yAxis.crossVectors(zAxis,xAxis).normalize();
  const pose=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xAxis,yAxis,zAxis));
  const pinch=vec(.019,-.066,.041).applyQuaternion(pose);
  const toWrist=grip.clone().sub(pinch).sub(arm.position);
  const d=toWrist.length(),dir=toWrist.normalize(),bend=vec(-.59,-1,.89);
  bend.addScaledVector(dir,-dir.dot(bend)).normalize();
  const a=.224*arm.scale.y,b=.164*arm.scale.y,x=(d*d+a*a-b*b)/(2*d);
  const upper=dir.clone().multiplyScalar(x).addScaledVector(bend,Math.sqrt(max(0,a*a-x*x)));
  const lower=dir.clone().multiplyScalar(d).sub(upper);
  arm.quaternion.setFromUnitVectors(down,upper.normalize());
  elbow.quaternion.copy(forearmOrientation(I,down,arm.quaternion,lower.normalize())).premultiply(arm.quaternion.clone().invert());
  wrist.quaternion.copy(pose).premultiply(arm.quaternion.clone().multiply(elbow.quaternion).invert());
  const contact=wrist.localToWorld(vec(.019,-.066,.041));
  hers.obj.position.copy(contact).addScaledVector(axis.clone().transformDirection(j.body.matrixWorld),-.033);
  hers.obj.quaternion.setFromUnitVectors(forward,axis.clone().transformDirection(j.body.matrixWorld))
 }
 const replies=['明天要是也不下雨，就去海边吧。','你头发上沾了片叶子。……骗你的。','屋里那台风扇，又开始响了。','再待一会儿吧。'];
 let on=false,t=0,puffAt=-10,round=0,saved,returning=-1,quiet=false;
 const cut=1.65,arrive=5.2;
 function say(words){if(line.textContent!==words)line.textContent=words}
 function hide(){
  quiet=!quiet;sel.hidden=quiet;line.hidden=quiet;ui.querySelector('nav').hidden=quiet
 }
 function start(){
  if(on||studio.on)return;
  active();keys.clear();drag=null;focus=null;
  saved={view:pos.z< -3.25?home:[...pos.toArray(),yaw,pitch],opened,doorX:door.position.x,place:actor.position.clone(),angle:actor.rotation.y};
  on=true;round=0;t=0;returning=-1;puffAt=-10;acc=0;
  for(const p of smoke)p.age=10;
  data.fill(0);
  if(quiet)hide();
  ui.hidden=false;draw.hidden=true;$('hud').hidden=true;
  $('fade').style.opacity=0;
  resident.greet(elapsed,2);say('去阳台抽一根？走啊。');
  if(!opened)toggleDoor()
 }
 function leave(){
  if(returning<0){returning=t;say('走吧，回屋。');draw.hidden=true}
 }
 function resetLegs(){
  for(const s of [-1,1]){
   const leg=j['leg'+s];leg.position.set(s*.103,0,0);leg.rotation.set(0,s*.039,0)
  }
 }
 function finish(){
  hairMotion.reset();
  on=false;sel.hidden=false;props.visible=false;actor.position.copy(saved.place);actor.rotation.y=saved.angle;
  resetLegs();pose(saved.view);opened=saved.opened;door.position.x=saved.doorX;
  resident.greet(-10,-1);resident.animate(elapsed,1);
  ui.hidden=true;$('hud').hidden=false;$('hud').classList.toggle('hidden',hidden);keys.clear()
 }
 function puff(){
  if(t<arrive+.45||returning>=0||t-puffAt<3.9)return;
  puffAt=t;round++;draw.disabled=true;
  reply=round===1?(night?'今晚能看见海那边的灯。':'今天的夕阳，像橘子汽水。'):
   abs(train.position.x+12-7)<9?'听，电车来了。':replies[(round-1)%replies.length];
  tone(round===1?1270:273,.031,.065,0,'triangle');
  if(round===1)tone(840,.024,.09,.068,'square')
 }
 function update(dt){
  t+=dt;
  if(returning>=0&&t-returning>=.55){finish();return}
  $('fade').style.opacity=returning>=0?smooth(.1,.55,t-returning):1-smooth(.02,.34,abs(t-cut));
  if(t<cut){
   const a=smooth(0,1.5,t);pose([-.35+.07*a,1.276+modelEdit.headOffset,-.864-.06*a,1.015,-.071])
  }else{
   const w=smooth(cut,arrive,t),cross=smooth(3.62,arrive,t);
   const aspect=cam.aspect;
   const endX=mix(-.22,.08,smooth(.5,1.36,aspect));
   const endYaw=aspect<1?-.09:-.066;
   pose([mix(-.45,endX,cross),1.34+modelEdit.headOffset+.013*sin(w*33)*(1-cross),mix(-.82,-4.06,w),mix(.54,0,smooth(cut,3.2,t))+endYaw*cross,-.17+.12*cross]);
   if(returning<0){
    if(t<arrive)say('');
    else{
     if(!round)puff();
     const p=t-puffAt;
     draw.hidden=!round;draw.disabled=p<3.9;draw.textContent=p<3.9?'一起抽烟…':'E　抽一口';
     say(round&&p>3.35&&p<6.95?reply:'')
    }
   }
  }
 }
 function profile(){return Math.atan2(cam.position.x+.41,cam.position.z+4.85)+PI*.5}
 function walk(){
  const u=smooth(cut,arrive,t),step=u*PI*7,weight=min(1,u*12,(1-u)*12);
  actor.position.set(.17-.58*smooth(0,.45,u),.019*abs(sin(step))*weight,-1.88-2.97*u);
  actor.rotation.y=PI+.59*(1-smooth(.12,.52,u))+(profile()-PI)*smooth(.81,1,u);
  j.head.rotation.set(.059,-.08,.02);
  for(const s of [-1,1]){
   const leg=j['leg'+s],a=s*.29*sin(step)*weight;
   leg.rotation.x=a;
   leg.position.y=.68*leg.scale.y*(1-cos(a))+max(0,s*cos(step))*.042*weight;
   leg.position.z=-.68*leg.scale.y*sin(a);
   j['arm'+s].rotation.x=-a*.89-.068
  }
 }
 function animate(dt){
  resident.animate(elapsed,dt,t<cut);
  if(t<cut)return studio.preview(elapsed,dt);
  if(t<arrive){walk();return studio.preview(elapsed,dt)}
  resetLegs();actor.position.set(-.41,0,-4.85);actor.rotation.y=profile();
  const p=t-puffAt;
  const lift=smooth(0,.85,p)-smooth(1.64,2.51,p);
  const exhale=smooth(1.86,2.22,p)-smooth(2.53,3.08,p);
  const look=smooth(2.75,3.62,p)-smooth(6.2,7.52,p);
  const light=smooth(.81,1.09,p)-smooth(1.49,1.98,p);
  j.head.rotation.set(.04+lift*.075-.1*exhale,-(I===4 ? .435 : I===1||I===2 ? .34 : .165)-.085*look+.026*sin(t*.68),.038+.064*look,'YXZ');
  materials.awake.uniforms.tex.value=textures[light>.8||t%6.31<.14?'blink':look>.52?'awake':'aside'];
  studio.preview(elapsed,dt,lift);
  props.visible=round>0;
  if(!props.visible)return;
  j.head.updateMatrix();
  const mouth=vec(.003,-.096-.005*modelEdit.current.mouthY,.15).applyMatrix4(j.head.matrix);
  const dir=vec(-.46,-.18,1).normalize().applyQuaternion(j.head.quaternion);
  const grip=vec(-.267,.315+.01*sin(t*2),.221).lerp(mouth.clone().addScaledVector(dir,.033),lift);
  hold(grip,vec(-.24,.37,.93).normalize().lerp(dir,lift).normalize());
  const q=cam.quaternion,adapt=min(1,cam.aspect/1.46);
  hand.position.copy(vec(.188*adapt+.045*(1-adapt),-.135-.04*(1-adapt)+.006*sin(t*1.62),-.352).lerp(vec(.067*adapt,-.098,-.091),lift).applyQuaternion(q).add(pos));
  hand.children.forEach((m,i)=>{
   const c=m.material.color.copy(skin[i]).multiplyScalar(.81+.07*light);
   c.lerp(c.clone().multiply(blueLight),shared.dark.value)
  });
  hand.quaternion.copy(q);
  hand.rotateY(-.16*lift);hand.rotateZ(.09*sin(t*1.83)-.24*lift);
  mine.obj.position.copy(hand.localToWorld(vec(-.009,.019,.031)));
  mine.obj.quaternion.setFromUnitVectors(forward,vec(-.61+.13*lift,.32-.26*lift,-1).normalize().applyQuaternion(q));
  for(let c of [hers,mine])c.light(light+.04*sin(t*14));
  const worldMouth=j.body.localToWorld(mouth),breath=vec(-.21,.07,1).transformDirection(j.head.matrixWorld);
  hers.obj.position.lerp(worldMouth,lift);
  drift(dt,exhale,worldMouth,breath)
 }
 $('invite').onclick=start;$('return').onclick=leave;draw.onclick=puff;
 return {get on(){return on},get wind(){return on?smooth(3.6,5.4,t):0},start,leave,hide,puff,update,animate}
})();
