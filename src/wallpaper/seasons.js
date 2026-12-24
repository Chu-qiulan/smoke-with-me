
'use strict';
const seasons=(()=>{
 const weights=shared.seasons.value,goal=new T.Vector4();
 let first=true,season=0,seed=54313;
 // Independent seeds keep weather and traffic unchanged.
 const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const geo=new T.BufferGeometry(),p=[],details=[];
 for(let i=0;i<217;i++){
  p.push(sample(),sample(),1.36+sample()**1.55*7.1);
  details.push(sample()*tau,sample(),sample())
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('phase',new T.Float32BufferAttribute(details,3));
 const drift=new T.Points(geo,new T.ShaderMaterial({
  uniforms:shared,transparent:true,depthWrite:false,
  vertexShader:`
  uniform float time,dark,rain,snow;
  uniform vec4 seasons;
  uniform vec2 size,air;
  attribute vec3 phase;
  varying vec4 ink;
  varying vec3 turn;
  void main(){
   float z=position.z;
   float a=phase.x,t=time;
   float width=2.84*z+1.,height=z*1.48+1.;
   float spin=sin(t*1.42+a)+.37*cos(t*2.8+a);
   float x=mod(position.x*width-air.y*(.52+.37*phase.y)+.19*spin,width)-width*.5;
   float y=1.38+mod(position.y*height-t*(.22+.27*phase.y)+.065*cos(t*2.1+a),height)-height*.5;
   float warm=seasons.z/(seasons.z+seasons.x+.0001);
   float summer=step(.5,seasons.y);
   float glow=pow(.5+.5*sin(t*1.66+31.*a),2.);
   float alpha=(seasons.x+seasons.z)*(.61+.38*phase.z)*(1.-smoothstep(.01,.5,seasons.y));
   float span=mix(.022,.043,warm)*(.62+.78*phase.z);
   vec3 col=mix(mix(vec3(1.,.53,.71),vec3(1.,.94,.92),phase.z),mix(vec3(.84,.15,.039),vec3(1.,.71,.092),phase.z),warm);
   col*=mix(vec3(1.),vec3(.69,.67,.82),dark);
   if(summer>.5){
    x=(position.x-.5)*width+.25*sin(a+t*.53)-.13*air.x;
    y=.22+position.y*1.37+.16*spin;
    span=.044+.036*glow;
    alpha=smoothstep(.5,.98,seasons.y)*dark*glow*step(.52,phase.y);
    col=vec3(.89,1.,.39);
   }
   float rot=a+t*(.98+phase.y)+spin*1.4;
   turn=vec3(cos(rot),sin(rot),summer>.5?2.:warm);
   ink=vec4(col,alpha*(1.-snow)*(1.-rain*.9)*smoothstep(-1.2,.1,y));
   gl_Position=projectionMatrix*viewMatrix*vec4(x,y,-3.956-z,1.);
   gl_PointSize=clamp(span*size.y*projectionMatrix[1][1]*.5/z,2.,16.);
  }`,
  fragmentShader:`
  varying vec4 ink;
  varying vec3 turn;
  void main(){
   vec2 q=gl_PointCoord*2.-1.;
   vec2 v=mat2(turn.x,turn.y,-turn.y,turn.x)*q;
   vec4 c=ink;
   if(turn.z>1.5){
    c.a*=1.-smoothstep(.12,.97,length(q));
    if(length(q)>.43)c.a*=.39;
   }else if(turn.z>.5){
    float edge=.68+.22*cos(5.*atan(v.x,v.y));
    if(length(v)>edge && !(abs(v.x)<.093&&v.y<0.))discard;
    c.rgb*=v.x<0.?.74:1.;
   }else{
    if(length(v*vec2(1.53,1.))>1.||v.y>.56+abs(v.x)*1.5)discard;
   }
   gl_FragColor=c;
  }`
 }));
 drift.frustumCulled=false;drift.name='花瓣 · 萤火 · 红叶';drift.renderOrder=2;scene.add(drift);
 // A faceted glass furin. The paper catches more wind than the suspended bowl.
 const cord=new T.Group(),bell=new T.Group(),tongue=new T.Group(),slip=new T.Group();
 scene.add(cord);cord.add(bell);bell.add(tongue);tongue.add(slip);
 cord.name='夏日风铃';bell.position.y=-.43;tongue.position.y=-.016;slip.position.y=-.142;
 const paint=[];
 function piece(root,g,c,y,opacity=1){
  const material=new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
  const o=new T.Mesh(g,material);o.position.y=y;root.add(o);
  paint.push([material,material.color.clone(),opacity]);return o
 }
 function string(root,y,h,r,c){
  return piece(root,new T.CylinderGeometry(r,r,h,6),c,y)
 }
 string(cord,-.214,.43,.0018,0x593344);
 string(bell,0,.021,.008,0x573444);
 string(bell,-.006,.007,.011,0xfcd380);
 const shell=piece(bell,new T.LatheGeometry([[.005,0],[.04,-.012],[.059,-.036],[.063,-.067],[.05,-.092]].map(v=>new T.Vector2(...v)),12),0x92e5fc,0,.42);
 shell.renderOrder=5;shell.material.side=T.FrontSide;
 for(const [y,r,c] of [[-.091,.05,0xfaffff],[-.085,.054,0x4fa4d2],[-.012,.04,0xd9faff]]){
  piece(bell,new T.TorusGeometry(r,.002,4,12),c,y,.86).rotation.x=PI/2
 }
 const glint=piece(bell,new T.BoxGeometry(.006,.023,.003),0xffffff,-.035);
 glint.position.set(-.033,-.035,.048);glint.rotation.z=-.32;glint.renderOrder=6;
 // Painted goldfish and a short indigo paper strip.
 for(const [x,y,w,h,c] of [[.012,-.052,.029,.015,0xf55536],[-.006,-.053,.011,.009,0xfe9d47],[-.013,-.058,.009,.008,0xfc6038],[-.013,-.048,.009,.008,0xfc6038],[.022,-.05,.004,.004,0x402545],[.034,-.04,.005,.005,0xfffee1]]){
  const o=piece(bell,new T.BoxGeometry(w,h,.003),c,y);o.position.z=.063;o.position.x=x;o.renderOrder=6
 }
 string(tongue,-.07,.144,.0019,0xab5846);
 piece(tongue,new T.IcosahedronGeometry(.015,0),0xffc682,-.076);
 piece(slip,new T.BoxGeometry(.049,.157,.002),0x296598,-.0785);
 for(let i=0;i<4;i++){
  const flower=piece(slip,new T.CircleGeometry(.013,5),i%2?0x87daf0:0xffead6,-.027-.033*i);
  flower.position.set(i%2?.007:-.008,flower.position.y,.0014);flower.renderOrder=4;
  const center=piece(slip,new T.CircleGeometry(.004,5),0xf49863,flower.position.y);
  center.position.x=flower.position.x;center.position.z=.0017;center.renderOrder=5
 }
 let angle=0,velocity=0,lastRing=-20;
 function chime(t){
  if(!ambientBus||!enabled||daily.sleeping||t-lastRing<16||windField.strong<.35||angle>-.5)return;
  lastRing=t;
  const hz=1318.51*(1+.002*sample());
  tone(hz,.013,1.86,0,'sine',ambientBus);
  tone(hz*2.62,.0026,.49,0,'sine',ambientBus);
  tone(hz*1.005,.004,1.13,.29,'sine',ambientBus)
 }
 function update(dt,t){
  const visualSeason=festival.occasion==='summer'?2:daily.season;
  if(season!==visualSeason){
   season=visualSeason;goal.set(0,0,0,0).setComponent(season-1,1)
  }
  weights.lerp(goal,first||stillView.matches?1:1-Math.exp(-3.6*dt));first=false;
  drift.visible=!stillView.matches&&!festival.active&&weights.w<.998&&shared.snow.value<.99&&
   (weights.x+weights.z>.005||shared.dark.value>.01);
  const strength=weights.y*(1-shared.snow.value)*(1-festival.wide);
  cord.visible=strength>.006&&!christmas.active;
  if(!cord.visible)return;
  const breeze=stillView.matches?.3:windField.speed,flutter=stillView.matches?0:sin(t*4.07)+.36*sin(t*6.91);
  const force=clamp(-breeze*(.46+.12*flutter),-1.05,.04);
  velocity+=(force-angle)*dt*34;velocity*=Math.exp(-dt*4.1);angle+=velocity*dt;
  if(strength>.85&&!festival.active)chime(t);
  // Keep the top string attached above the frame on portrait displays, too.
  const lens=cam.projectionMatrix.elements;
  cord.position.set(.02+1.25*(.81/lens[0]+.014-.103*(1-T.MathUtils.smoothstep(cam.aspect,1.32,1.68))),
   1.78+.896/lens[5],-5.21);
  cord.rotation.z=angle*.13;
  tongue.rotation.z=angle*.45;
  slip.rotation.z=angle*.78;slip.rotation.y=-.31+flutter*.36;
  for(const [mat,base,opacity] of paint){
   mat.opacity=opacity*strength;
   mat.color.copy(base).multiplyScalar(1-.43*shared.dark.value)
  }
 }
 return {update}
})();

