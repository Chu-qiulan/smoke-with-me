
'use strict';
// Local calendar cue, independent of the wallpaper's day/night button.
const festival=(()=>{
 let year=-1,checked=-1,start=-Infinity,age=Infinity,wide=0,seatTime=0;
 let exitFrom=0,joined=false,depart=false,restore=false,manual=false,loaded=0;
 const company=[],spots=[-1.24,-.756,.278,.78,1.257];
 const feet=Array.from({length:6},()=>{
  const mat=new T.MeshBasicMaterial({alphaMap:lightHalo,color:0x101023,transparent:true,depthWrite:false});
  const m=new T.Mesh(new T.PlaneGeometry(.65,.39),mat);
  m.rotation.x=-PI/2;m.visible=false;scene.add(m);return m
 });
 function ground(actor,i){
  const s=feet[i];s.visible=actor.visible&&wide>.01;
  s.position.set(actor.position.x,.002,actor.position.z);
  s.material.opacity=wide*.62
 }
 const light=shared.festivalLight.value;
 // One additive point batch, with each star and its fading path integrated
 // from the same launch velocity. Wires and roofs occlude the pyrotechnics.
 const capacity=10500,geo=new T.BufferGeometry();
 const pos=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
 const ink=new T.BufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('spark',ink);
 const sparks=new T.Points(geo,new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:shared,
  vertexShader:`attribute vec4 spark;varying vec3 col;uniform vec2 size;
   void main(){
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=max(1.,spark.w*size.y/440.);
    col=spark.rgb;
   }`,
  fragmentShader:`varying vec3 col;
   void main(){
    vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);
    gl_FragColor=vec4(col,1.-smoothstep(.04,1.,r));
   }`
 }));
 sparks.name='跨年 · 花火';sparks.frustumCulled=false;sparks.visible=false;
 scene.add(sparks);
 const colors=[[1,.53,.16],[1,.17,.32],[.21,.82,1],[.8,.34,1],[1,.75,.31],[.35,1,.64]];
 let bursts=[],count=0;
 function show(){
  bursts=[];
  let seed=5381;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function bloom(at,x,y,span,k){
   const stars=[],n=64+floor(32*rnd());
   for(let i=0;i<n;i++){
    const inner=i>n*.77,angle=tau*i*.618034;
    const z=2*rnd()-1,ring=k%4===2&&!inner;
    const v=span*(inner?.43:1)*(.83+.34*rnd());
    const r=v*(ring?1:Math.sqrt(1-z*z));
    stars.push({x:cos(angle)*r,y:sin(angle)*r,z:ring?0:z*v,
     life:1.3+.86*rnd(),phase:tau*rnd(),color:inner?colors[4]:colors[k%colors.length]})
   }
   bursts.push({at,x,y,span,kind:k%4,heard:false,stars,color:colors[k%colors.length]})
  }
  bloom(.88,.313,.257,4.19,0);
  for(let k=0;k<29;k++){
   const at=2.74+1.68*k;
   const x=(k%2?-1:1)*(.084+.335*rnd()),y=.236+.116*rnd();
   bloom(at,x,y,3.45+2.54*rnd(),k+1);
   if(k%3!==1)bloom(at+.44,-x*.84,.278+.066*rnd(),3.69,k+4)
  }
  for(let i=0;i<7;i++)bloom(51.32+i*.49,(i%2?1:-1)*(.449-.071*i),.257+.053*(i%3),4.45,i+2)
 }
 function put(x,y,z,color,k,size){
  if(count>=capacity)return;
  pos.setXYZ(count,x,y,z);
  ink.setXYZW(count,color[0]*k,color[1]*k,color[2]*k,size);count++
 }
 function sky(){
  light.setScalar(0);count=0;
  for(const s of bursts){
   const u=age-s.at;
   if(u<-.83||u>2.4)continue;
   const tall=1-smooth(.59,1.32,cam.aspect);
   const X=s.x*34,Y=1.41+34*(s.y+tall*wide*(s.y-.19)*1.39),Z=-37;
   if(u<0){
    for(let i=0;i<14;i++){
     const f=u-.012*i;
     put(X+f*.72,Y+f*9-5*f*f,Z,colors[4],1-i/14,i?1.7:3.9)
    }
    continue
   }
   fireworksAudio(s,u);
   const flash=Math.exp(-u*3.9)*(stillView.matches?.45:1);
   for(let i=0;i<3;i++)light.setComponent(i,light.getComponent(i)+flash*s.color[i]);
   put(X,Y,Z,s.color,.254*Math.exp(-u*2.3),112);
   put(X,Y,Z,colors[4],flash,16);
   for(const p of s.stars){
    if(u>p.life+.2)continue;
    const strength=1-smooth(.39,p.life,u);
    const flicker=1-.54*smooth(.49,.99,u)*(.5+.5*sin(23*u+p.phase));
    for(let i=0;i<17;i++){
     const a=u-i*.019;if(a<0)break;
     const d=1.13*(1-Math.exp(-1.83*a));
     const x=X+p.x*d-.36*a*a,y=Y+p.y*d-1.04*a*a,z=Z+p.z*d;
     const intensity=strength*flicker*(i===0?1.31:.61*(1-i/17));
     put(x,y,z,p.color,intensity,i===0?3.31:1.56);
     if(i===0)put(x,y,z,p.color,intensity*.19,7.82)
    }
   }
  }
  pos.needsUpdate=ink.needsUpdate=true;geo.setDrawRange(0,count);sparks.visible=count>0
 }
 function begin(t){
  start=t;age=0;seatTime=0;wide=0;joined=depart=manual=false;
  restore=night;night=true;loaded=0;show()
 }
 // Calendar replays have their own scene timer. Never advance the real New Year latch.
 let pending=null,selected=null,localDate=null,until=0;
 let summerAt=-Infinity,nextSummer=0,previewAt=0;
 function replay(date){pending=date}
 function occasion(){
  const date=selected||localDate;
  if(!date||start!==-Infinity)return '';
  if(date.getMonth()===7&&summerFestivalDays.includes(date.getDate()))return 'summer';
  return ({214:'love',1031:'eve'})[(date.getMonth()+1)*100+date.getDate()]||''
 }
 function endSummer(){summerAt=-Infinity;light.setScalar(0);sparks.visible=false;bursts=[];age=Infinity}
 function summer(t){
  if(occasion()!=='summer'||!night||raining&&!selected){
   if(summerAt!==-Infinity)endSummer();
   return
  }
  if(summerAt===-Infinity&&t>=nextSummer){
   summerAt=t;show();
   bursts=bursts.filter((b,i)=>i<17&&i%3!==2);
   for(const b of bursts){
    b.at=1.39+b.at*1.52;b.x=b.x*.82-.057;if(b.x>.115&&b.x<.31)b.x-=.218;b.y=.21+(b.y-.22)*.84;
    for(const p of b.stars){p.x*=.68;p.y*=.68;p.z*=.68}
   }
  }
  if(summerAt!==-Infinity){
   age=t-summerAt;sky();
   if(age>36){endSummer();nextSummer=t+270}
  }
 }
 function finish(){
  if(summerAt!==-Infinity)endSummer();
  if(!manual)night=restore;
  if(start!==-Infinity){
   start=-Infinity;light.setScalar(0);sparks.visible=false;bursts=[];wide=0;hide()
  }
  selected=null;
  christmas.calendar(localDate)
 }
 function calendar(t){
  const now=Date.now(),second=Math.floor(now/1000);
  if(checked!==second){
   checked=second;
   const d=localDate=new Date(now);
   if(!selected)christmas.calendar(d);
   if(d.getMonth()===0&&d.getDate()===1&&d.getHours()===0&&d.getMinutes()<5&&year!==d.getFullYear()){
    year=d.getFullYear();pending=null;
    if(selected||start!==-Infinity)finish();
    begin(t)
   }
  }
  // Let the character free both hands before the opening shot.
  if(pending&&!handset.active&&!handset.progress&&!handset.handoff&&!joined){
   if(selected||start!==-Infinity)finish();
   selected=pending;pending=null;previewAt=t;nextSummer=t;
   christmas.calendar(selected);
   if(selected.getMonth()===0){summerAt=-Infinity;begin(t)}
   else if(occasion()){
    restore=night;manual=false;
    if(occasion()!=='love')night=true;
    until=t+({summer:38,eve:26,love:12})[occasion()]
   }
   else{
    restore=night;manual=false;night=true;
    christmas.restart();until=t+21
   }
  }
  if(start===-Infinity){
   if(selected&&t>=until&&!(occasion()==='love'&&seaside.busy))finish();summer(t);
   return
  }
  age=t-start;
  if(age>=58){finish();return}
  sky()
 }
 function hide(){
  for(const g of company){
   pet.leave(g);stride(g,0,0,0);
   g.resident.root.visible=g===guest;
   g.resident.joints.tail.visible=true
  }
  for(const s of feet)s.visible=false;
  overhang.position.y=0;company.length=0;joined=false
 }
 function seat(dt,t){
  if(start===-Infinity)return;
  const free=!handset.active&&!handset.handoff&&!handset.progress&&transition<0&&
   t-started>=12&&!shelter.busy;
  if(!joined&&age>2&&age<39&&free&&!depart){
   if(loaded<6){
    // Warm up one character per frame, leaving the active materials intact.
    const i=loaded++;
    if(!guests[i])prepareGuest(i);
    return
   }
   if(habits.busy||duo.visible||study.busy)return;
   for(const g of guests.slice(0,6))if(g!==guest&&g.I!==guest.I)company.push(g);
   joined=true
  }
  if(!joined)return;
  if(!depart&&(!free||age>49.3)){depart=true;exitFrom=seatTime}
  seatTime=clamp(seatTime+(depart?-dt*(free?.84:4.2):dt),0,3.94);
  wide=smooth(.49,3.86,seatTime);
  if(depart&&!seatTime){hide();return}
  overhang.position.y=wide*2.86;
  cam.position.z+=wide*(1.19+.49*(1-smooth(1.27,1.67,cam.aspect)));
  cam.position.y+=.036*wide;
  cam.rotation.x+=.154*wide;
  cam.rotation.y*=1-wide;cam.updateMatrixWorld()
 }
 // The legs are drawn around the ankle. Rotate around the hip, then
 // shorten the swinging leg slightly to clear the floor on each step.
 const strides=new WeakMap();
 function stride(g,weight,phase,pivot){
  const j=g.resident.joints;
  if(!strides.has(g))strides.set(g,[-1,1].map(s=>{
   const leg=j['leg'+s];
   return {leg,scale:leg.scale.y,base:leg.position.clone(),rotation:leg.rotation.clone(),shoe:j['shoe'+s],s}
  }));
  for(const {leg,scale,base,rotation,shoe,s} of strides.get(g)){
   const swing=s*weight*sin(phase);
   const up=max(0,-s*cos(phase))*weight;
   const lift=.051*up+.029*max(0,s*pivot);
   const height=.697*scale;
   leg.rotation.copy(rotation);leg.position.copy(base);leg.scale.y=scale;
   shoe.rotation.x=0;
   if(!weight&&!pivot)continue;
   const dz=.174*swing+.042*s*pivot;
   const pitch=-Math.atan2(dz,height-lift);
   leg.rotation.x=pitch;
   leg.rotation.y+=.094*pivot;
   leg.scale.y=Math.hypot(height-lift,dz)/.697;
   leg.position.y+=lift;leg.position.z+=dz;
   shoe.rotation.x=-pitch+.09*up
  }
 }
 const span=(a,b,c,d,u)=>smooth(a,b,u)-smooth(c,d,u);
 // Each guest finds a place, turns toward the skyline and returns at
 // different moments. Opposite neighbours share a look between bursts.
 const turns=[
  [17.2,19,26.4,28.3],[11.5,13.6,22.2,24.5],[21.7,23.6,34.1,36.6],
  [14.6,16.9,30.2,32.1],[28.2,30.5,37.2,39.3]
 ];
 const greetings=[
  [8.3,9.25,10.71,11.78],[6.84,7.76,8.46,9.6],[5.91,6.94,8.83,9.74],
  [9.37,10.18,11.21,12.16],[11.57,12.46,13.7,14.84]
 ];
 const goodbyes=[
  [44.96,45.77,47.26,48.02],[40.15,41.03,42.85,43.93],[46.15,47.12,48.31,49.23],
  [43.52,44.34,45.83,46.98],[42.2,42.93,44.33,45.32]
 ];
 const warming=[
  [29.9,31.39,37.21,38.65],[26.11,27.43,29.65,31.11],[13.46,14.58,18.32,19.5],
  [34.27,35.42,38.32,39.54],[17.93,19.3,24.42,25.85]
 ];
 function skyLook(t,x){
  let yaw=0,pitch=0,weight=0,spark=0;
  for(const s of bursts){
   const d=t-s.at;
   if(d<-.78||d>2.36)continue;
   const k=span(-.78,.31,.89,2.36,d);
   yaw+=k*Math.atan(s.x-x/34);pitch+=k*s.y;weight+=k;
   spark=max(spark,span(.04,.22,.26,.73,d))
  }
  return {yaw:yaw/max(.29,weight),pitch:(pitch+.078)/(weight+.27),spark}
 }
 function reaction(j,g,slot,at,stance){
  const side=slot<2?1:-1;
  const h=j.head,b=j.body;
  const phase=at+.79*g.I,delay=.045+.037*((g.I+2)%5);
  const sky=skyLook(at-delay,spots[slot]),look=span(...turns[slot],at+.31);
  const wave=span(...greetings[slot],at)+span(...goodbyes[slot],at);
  const warm=span(...warming[slot],at);
  const glance=span(10.3,11.08,12.3,13.34,at+slot*.38)+span(37.16,38.23,39.69,40.6,at-slot*.2);
  const lean=span(6.1,7.6,9.7,11.46,at+g.I*.36)+span(40.46,42.11,45.36,47.96,at-g.I*.29);
  const laugh=span(9.03,9.57,10.03,10.56,at-.29*g.I)+span(37.76,38.61,39.15,39.9,at-.23*g.I);
  const nod=.085*laugh*sin(8*phase)+.043*wave*sin(4.1*phase);
  const lead=look-span(...turns[slot],at);
  const ripple=sin(phase*1.16);
  const turnToSky=look*(.398*side-.79*sky.yaw);
  const toward=(slot===0||slot===2?1:-1)*glance*(1-look);
  h.rotation.x+=stance*(nod+.182*warm-look*(sky.pitch+.068+.066*sky.spark)-.078*wave-.05*lean);
  h.rotation.y+=stance*(turnToSky+.94*side*lead+.64*toward+.04*ripple);
  h.rotation.z+=stance*(-.09*side*wave+.09*toward+.082*warm-.038*sky.spark);
  b.rotation.x+=stance*(.087*lean+.048*warm-.076*look+.022*nod);
  b.rotation.y+=stance*(.46*side*lead+.124*toward-.085*sky.yaw*look);
  b.rotation.z+=stance*(.039*side*wave+.039*toward+.026*warm*ripple);
  for(const s of [-1,1]){
   const ear=j['ear'+s];
   ear.rotation.z+=s*stance*(.117*sky.spark-.078*warm+.035*wave);
   ear.rotation.y=stance*(-.18*sky.yaw*look+.147*toward);
   j['arm'+s].position.y+=stance*(.016*warm+.005*sky.spark+.006*laugh)
  }
  const blink=phase%(4.17+.27*g.I),blinkLevel=span(.02,.088,.136,.228,blink);
  const close=clamp(laugh*1.24+blinkLevel,0,1);
  const smile=(.93*wave+.59*lean+1.12*laugh+.31*glance+.29*warm)*stance;
  const eyes=look?clamp(-sky.yaw*4,-2,2):toward*2;
  g.materials.awake.uniforms.tex.value=habits.expression(Math.round(eyes),Math.round(warm-look),
   Math.round(4*close),Math.round(3*min(1,smile)),0,Math.round(1.6*smile),g)
 }
 // Approach the face with a bent elbow. Keep the palm in chest space
 // so the little delays between elbow and wrist don't twist the sleeve.
 function liftPalm(j,s,w,target,roll,curl){
  if(w<=0)return;
  const arm=j['arm'+s],elbow=j['elbow'+s],wrist=j['wrist'+s];
  const p=j.body.worldToLocal(wrist.getWorldPosition(vec())).lerp(target,w);
  p.z+=.103*sin(PI*w);p.x+=s*.017*sin(PI*w);
  const pose=arm.quaternion.clone().multiply(elbow.quaternion).multiply(wrist.quaternion);
  pose.slerp(eulerGrip(-1.37,.15*s,0),smooth(0,.64,w))
      .slerp(eulerGrip(-2.82,.24*s,roll),smooth(.32,1,w));
  const bend=vec(.29*s,-1,-.31).lerp(vec(.49*s,-1,.31),smooth(.16,.91,w));
  reachFor(j,s,p,pose,smooth(0,.36,w),bend);
  wrist.quaternion.copy(arm.quaternion.clone().multiply(elbow.quaternion).invert().multiply(pose));
  passFingers(j,s,curl*w)
 }
 function gesture(j,i,slot,u,strength){
  const wave=(slot===0||slot===2?span(...greetings[slot],u):slot===1||slot===4?span(...goodbyes[slot],u):0);
  const s=slot===0||slot===2?1:-1;
  if(wave>0){
   const start=(u>25?goodbyes:greetings)[slot][0];
   const beat=(u-start)*(6.01+.35*i)+.24*sin(u*3.6);
   const flutter=smooth(.52,.96,wave);
   const x=.172+.048*flutter*sin(beat);
   liftPalm(j,s,wave*strength,vec(s*x,j['arm'+s].position.y+.064+.017*cos(beat*.58),.257),
    s*(-.076-.41*flutter*sin(beat-.81)),.16)
  }
  for(const side of [-1,1]){
   const warm=span(...warming[slot],u+side*.097)*strength;
   if(!warm)continue;
   const high=.029*sin(1.51*u+i),rub=.011*sin(5.56*u);
   const y=j['arm'+side].position.y;
   if(slot===1){
    if(side<0)liftPalm(j,side,warm,vec(-.15+.012*sin(u*3),y+.119+.016*sin(4*u),.155),.14,.27)
   }else if(slot===3){
    if(side>0)liftPalm(j,side,warm,vec(.085+.015*sin(u*2),y-.015+high*.45,.167),.38,.55)
   }else{
    const spread=slot===4?.069:.041;
    const level=slot===2?-.125:slot===4?-.075:-.047;
    liftPalm(j,side,warm,vec(side*spread,y+level+high+side*rub,.227+.016*side),side*(slot===4?.54:.19),.73)
   }
  }
 }
 function focus(j,t){
  if(!wide)return;
  const u=age,sky=skyLook(u-.14,-.244);
  const watch=span(14.56,16.71,23.5,25.41,u)+span(32.1,34.7,40.93,42.94,u);
  const left=span(4,4.88,6.08,7.2,u)+span(28.72,29.61,31.71,32.99,u);
  const right=span(7.76,8.71,10.37,11.96,u)+span(26.59,27.3,28.55,29.64,u);
  const nod=span(10.13,10.54,10.67,11.24,u)+span(45.25,45.65,45.77,46.25,u);
  const yaw=.54*(right-left)+watch*(.87-.29*sky.yaw);
  j.head.rotation.y+=wide*(yaw+.059*sin(.9*t));
  j.head.rotation.x+=wide*(.141*nod-.29*watch-.047*sky.spark+.035*sin(1.3*t));
  j.head.rotation.z+=wide*(.068*cos(.87*t)-.076*right+.056*left);
  j.body.rotation.y+=wide*(watch*.386+.085*(right-left));
  j.body.rotation.x-=wide*(.024+.036*watch-.038*nod);
  j.body.rotation.z+=wide*.054*sin(t*.82);
  activeLook=clamp(Math.round(3*yaw),-2,2);
  activeSmile=span(5.97,6.92,8.21,9.1,u)+span(10.01,10.73,11.96,12.81,u)+span(42.92,44.02,47.13,48.61,u)
 }
 let activeLook=0,activeSmile=0;
 function face(blink){
  if(!wide||blink)return null;
  const smile=activeSmile*wide;
  return habits.expression(Math.round(wide*activeLook),0,0,Math.round(smile*2),0,Math.round(smile*1.5))
 }
 function arms(j){
  if(!wide)return;
  const wave=wide*span(43.2,44.26,46.48,47.42,age);
  const beat=(age-44)*6.34;
  liftPalm(j,-1,wave,vec(-.182-.039*sin(beat),j['arm-1'].position.y+.044,.24),.16+.366*sin(beat-.67),.16)
 }
 function friends(dt,t){
  if(!joined)return;
  ground(guest.resident.root,guest.I);
  const savedTextures=textures,savedMaterials=materials;
  try{
   for(const [slot,g] of company.entries()){
    const actor=g.resident.root,j=g.resident.joints,dir=slot<2?-1:1;
    const lag=[.95,.08,0,.53,1.16][slot],outLag=[.21,.92,1.27,.68,.09][slot];
    const enter=smooth(lag,lag+2.65,depart?exitFrom:seatTime);
    const leave=depart?smooth(outLag,outLag+2.53,exitFrom-seatTime):0;
    const inPlace=enter*(1-leave);
    actor.visible=inPlace>.001&&g!==guest;
    if(!actor.visible){pet.leave(g);feet[g.I].visible=false;continue}
    textures=g.textures;materials=g.materials;
    const at=age,phase=t+slot*1.71;
    const turn=span(...turns[slot],at),pivot=span(...turns[slot],at+.225)-span(...turns[slot],at-.225);
    const walk=sin(PI*inPlace),settle=sin(PI*smooth(.79,1,inPlace));
    const steps=PI*(enter+leave)*(5.5+.35*(slot%3))+slot*1.2;
    const swing=walk*sin(steps),sway=sin(phase*(.91+.055*g.I));
    const strideOut=smooth(48.02+outLag,49.71+outLag,age);
    const departing=depart?max(strideOut,smooth(0,.38,leave)):strideOut;
    const stance=smooth(.68,1,inPlace)*(1-.62*departing);
    const incoming=1-smooth(.57,.99,enter);
    const weight=.023*sway*stance+.018*swing+.012*settle;
    actor.position.set(spots[slot]+dir*(1-inPlace)*1.94+weight,
     -.014*walk*cos(2*steps)-.012*walk-.009*settle-.013*abs(pivot),
     -4.946+.094*(slot%2)+.265*walk+.045*turn+.016*stance*sin(.76*phase));
    ground(actor,g.I);
    const facing=-dir*(.13+.113*abs(spots[slot])+2.39*turn*stance);
    actor.rotation.y=mix(mix(facing,-dir*1.31,incoming),dir*1.38,departing)+.074*swing+.068*stance*sin(phase*.83);
    g.rig.reset();g.resident.animate(phase,dt,false);
    stride(g,walk,steps,-dir*pivot);
    j.body.rotation.set(-.078+.024*sin(phase*1.8)+.084*walk+.038*settle,
     .043*sway-.136*swing-.17*dir*pivot+.28*dir*departing*(1-departing),
     -.042*dir+.048*sway+.046*swing,'YXZ');
    j.head.rotation.set(.136+.036*sin(1.49*phase)-.05*walk,
     .055*dir+.097*sin(phase*.59)+.23*dir*incoming+.28*dir*(1-leave)*departing,
     .079*cos(phase*1.27)-.049*dir+.042*swing,'YXZ');
    j.tail.visible=false;
    for(const s of [-1,1]){
     j['ear'+s].rotation.x=j['ear'+s].rotation.y=0;
     const arm=j['arm'+s],elbow=j['elbow'+s],wrist=j['wrist'+s];
     arm.rotation.z=s*(.132+.026*sway);
     arm.rotation.x=-.074+s*.42*swing+.048*sin(phase*.87+s);
     elbow.rotation.x=-.247-.052*cos(1.53*phase+s)-.19*walk;
     wrist.rotation.x+=.094*sin(.97*phase+s);
     relaxDigits(j,s)
    }
    reaction(j,g,slot,at,stance);
    // Layer touch onto the animated pose without owning the event clock.
    const touch=pet.forGuest(g);
    if(touch)pet.pose(dt,t,0,g);
    g.rig.pose(phase,dt,0,0,0,touch?.motion.press||0);
    if(touch){
     touch.response.updateHeart(t,j.head);
     const face=pet.face(g);
     if(face)g.materials.awake.uniforms.tex.value=face
    }
    gesture(j,g.I,slot,at,stance);
    g.parka(wearWinterOutfit(),t,g.hairMotion.gust(t));g.rig.solve();g.rig.skin()
   }
  }finally{textures=savedTextures;materials=savedMaterials}
 }
 // Render all six sets of spring-driven hair in one shared scene pass.
 function draw(dt,t){
  function drawNext(i){
   if(i===company.length){duo.draw(dt,t);return}
   const g=company[i];
   if(g===guest||!g.resident.root.visible)drawNext(i+1);
   else g.hairMotion.draw(dt,t,.92,pet.forGuest(g)?.motion,()=>drawNext(i+1))
  }
  guest.hairMotion.draw(dt,t,.92,habits.hair(pet.motion),()=>drawNext(0))
 }
 return {calendar,replay,seat,focus,face,arms,friends,draw,stride,manualTime(){manual=true},
  get sceneNight(){return (selected||start!==-Infinity)&&!manual?restore:night},
  get occasion(){return occasion()},get preview(){return !!selected},get previewAt(){return previewAt},
  get active(){return start!==-Infinity||!!selected},get gathering(){return start!==-Infinity&&(joined||(!depart&&age<39))},get gathered(){return joined},get wide(){return wide}}
})();

