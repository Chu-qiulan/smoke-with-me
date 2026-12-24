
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
  rod(.03,.003,0xc29348,.0072);rod(.108,.008,0x81716a);
  const ember=rod(.1,.011,0xff450b,.0082);
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  obj.add(glow);glow.position.z=.101;
  return {obj,tip:vec(),light(amount){
   ember.material.color.setRGB(1,.12+amount*.42,.015);
   glow.scale.setScalar(.056+.025*amount);glow.material.opacity=.31+.28*amount;
   obj.localToWorld(this.tip.set(0,0,.104))
  }}
 }
 const halo=paint('ember',32,32,'#000',(r,d)=>{
  for(let i=16;i>0;i--)d(16,16,i,'rgba(255,80,14,.09)')
 });
 const hers=cigarette();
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
 let cursor=0,acc=0; // Emission clock is independent of frame rate.
 const smoke=Array.from({length:count},()=>({p:vec(),v:vec(),age:10,life:0}));
 function emit(origin,velocity,width,opacity,life){
  const particle=smoke[cursor++%count];
  particle.p.copy(origin);particle.v.copy(velocity);
  Object.assign(particle,{age:0,life,width,opacity,seed:cursor*2.37})
 }
 function drift(dt,exhale,mouth,dir,t){
  acc+=dt;
  while(acc>=.033){
   acc-=.033;
   if(hers.obj.visible&&hers.obj.scale.x>.3&&tipGlow.visible)emit(hers.tip,vec(.036,.132,-.012),.012,.145,1.64);
   if(exhale>0){
    emit(mouth,dir.clone().multiplyScalar(.42),.038,.15*exhale,1.73);
   }
  }
  smoke.forEach((p,i)=>{
   const {age:a,life:l,seed:s}=p,k=i*3;
   if(a>=l){data[k]=0;return}
   const u=a/l;
   p.age+=dt;p.v.lerp(vec(-.22*guest.hairMotion.gust(elapsed)+.052*sin(t*3-a*6),.19,.066),min(1,dt*1.65));
   p.p.addScaledVector(p.v,dt);
   xyz[k]=p.p.x+.014*sin(8*a+3*t)*u;xyz[k+1]=p.p.y+.009*sin(s)*u;xyz[k+2]=p.p.z+.02*cos(s)*u;
   data[k]=p.opacity*(1-u)*(1-u);data[k+1]=p.width*(1+u*6)
  });
  g.attributes.position.needsUpdate=g.attributes.vapor.needsUpdate=true
 }

'use strict';
// Cold condensation has a shorter lifetime and a broader silhouette than smoke.
// The cloud is released into world space, so a nod cannot drag it along.
function createBreath(seed){
 const capacity=52,step=1/32;
 const pool=Array.from({length:capacity},()=>({point:vec(),velocity:vec(),life:0,age:0}));
 const geometry=new T.BufferGeometry();
 const position=new T.BufferAttribute(new Float32Array(capacity*3),3);
 const shape=new T.BufferAttribute(new Float32Array(capacity*4),4);
 geometry.setAttribute('position',position);
 geometry.setAttribute('mist',shape);
 // One tile of smooth value noise, shared across drifting and rotating wisps.
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const field=new Uint8Array(64*64);
 for(let i=0;i<field.length;i++)field[i]=floor(256*random());
 const noise=new T.DataTexture(field,64,64,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;
 noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true;
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{size:shared.size,dark:shared.dark,billow:{value:noise}},
  vertexShader:`attribute vec4 mist;
   varying vec3 plume;
   uniform vec2 size;
   void main(){
    vec4 eye=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(mist.x*size.y*projectionMatrix[1][1]*.5/max(.1,-eye.z),1.,180.);
    plume=mist.yzw;
   }`,
  fragmentShader:`uniform sampler2D billow;
   uniform float dark;
   varying vec3 plume;
   void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float a=plume.y,c=cos(a),s=sin(a);
    vec2 p=mat2(c,s,-s,c)*q;
    p.y*=1.16;
    vec2 uv=p*.043+vec2(plume.z,.024*a);
    float curl=texture2D(billow,uv).r*.68+texture2D(billow,uv*2.21).r*.32;
    float mass=1.-smoothstep(.015,.92,dot(p,p)+(.5-curl)*.29);
    vec3 tint=mix(vec3(.79,.823,.875),vec3(.625,.715,.838),dark);
    gl_FragColor=vec4(tint,plume.x*mass*(.31+1.15*curl));
   }`
 });
 const cloud=new T.Points(geometry,material);
 cloud.frustumCulled=false;cloud.renderOrder=2;cloud.visible=false;
 scene.add(cloud);
 let timer=0,head=0,primed=false;
 const previous=vec(),aim=vec();
 function reset(){
  for(const q of pool)q.age=q.life;
  head=0;timer=0;primed=false;cloud.visible=false;
  geometry.setDrawRange(0,0)
 }
 function update(dt,t,lips,headMatrix,p,exhale,owner=guest){
  // Estimate the chill from the local scene. Clear winter nights are colder.
  const cold=festival.occasion==='summer'?0:max(smooth(.08,.95,shared.snow.value),daily.season===4?.56+.23*twilight+.09*wet:0);
  if(!cold){if(primed)reset();return}
  if(!primed){previous.copy(lips);primed=true}
  // Rib height peaks at pi/2. The first half of the falling phase carries
  // most of the air. The gust and puff size vary independently.
  const cycle=owner.rig.breathPhase(t),angle=(cycle-PI/2+tau)%tau;
  const depth=.86+.1*sin(.72*cycle+owner.I)+.07*cos(.33*cycle);
  const flow=smooth(.025,.59,angle)*(1-smooth(.74,2.52,angle))*depth;
  const smoking=smooth(-.35,.62,p)*(1-smooth(10.05,11.45,p));
  const emission=mix(flow,.25*exhale,smoking);
  const gust=owner.hairMotion.gust(t);
  aim.set(.025*sin(t*1.42),mix(-.50,-.16,smoking),1).transformDirection(headMatrix);
  timer+=dt;
  while(timer>=step){
   timer-=step;
   if(emission<.015||(!winter&&daily.season!==4))continue;
   const q=pool[head++%capacity];
   q.age=-timer;q.life=1.12+.33*random();
   q.phase=random()*tau;q.spin=(random()-.5)*1.42;
   q.width=.81+.35*random();
   q.strength=emission*(.112+.052*random());
   q.point.lerpVectors(previous,lips,1-timer/dt).addScaledVector(aim,.01);
   q.velocity.copy(aim).multiplyScalar(.22+.125*emission+random()*.067);
   q.velocity.x+=.12*(random()-.5)-.028;
   q.velocity.y+=.071*(random()-.5)
  }
  previous.copy(lips);
  let n=0;
  for(const q of pool){
   if(q.age>=q.life)continue;
   const h=q.age<0?dt+q.age:dt;
   q.age+=dt;
   const a=q.age,u=a/q.life;
   if(u>=1)continue;
   const drag=1-Math.exp(-h*3.25),v=q.velocity;
   v.x+=(-.256*gust-.058+.059*sin(4.6*t-6*a+q.phase)-v.x)*drag;
   v.y+=(.034+.054*cos(3*t+q.phase)-v.y)*drag;
   v.z+=(.033-v.z)*drag;
   q.point.addScaledVector(v,h);
   const opacity=cold*q.strength*smooth(.018,.175,a)*(1-smooth(.2,1,u))*(1-.33*u);
   if(opacity<.0015)continue;
   const width=q.width*(.021+.128*(1-Math.exp(-1.42*a))+.071*a);
   position.setXYZ(n,q.point.x,q.point.y,q.point.z);
   shape.setXYZW(n,width,opacity,q.phase*.52+q.spin*a,q.phase*.008);
   n++
  }
  cloud.visible=n>0;geometry.setDrawRange(0,n);
  if(n)position.needsUpdate=shape.needsUpdate=true
 }
 return {reset,update}
}
const winterBreath=createBreath(461),visitorBreath=createBreath(837);

