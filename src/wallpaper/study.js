
// Shared study props. Each character can occupy only one side at a time.
const study=(()=>{
 const clock=focusClock,states=cast.map(()=>({weight:0,age:0,reward:0,pat:0,glance:0,yawn:0}));
 const transient=[];
 function group(parent){
  const o=new T.Group();(parent||scene).add(o);
  if(!parent){o.visible=false;transient.push(o)}
  return o
 }
 function drum(parent,y,top,bottom,h,tint,sides=12){
  const mesh=new T.Mesh(new T.CylinderGeometry(top,bottom,h,sides),new T.MeshBasicMaterial({color:tint}));
  mesh.position.y=y;parent.add(mesh);return mesh
 }
 const brass=0xf0b966,bronze=0x955131,wood=0x482531;
 const glass=group(),sand=[],trickle=[],shadow=drum(scene,railY+.001,.065,.065,.001,0x522939);
 shadow.visible=false;
 shadow.material.transparent=true;shadow.material.depthWrite=false;
 for(const s of [-1,1]){
  drum(glass,s*.094,.061,.061,.012,wood);
  drum(glass,s*.086,.056,.056,.006,brass);
  drum(glass,s*.081,.045,.045,.005,bronze);
  const bulb=drum(glass,s*.04,.043,.005,.08,0xa6e8f6);
  bulb.rotation.x=s<0?PI:0;
  Object.assign(bulb.material,{transparent:true,opacity:.24,depthWrite:false});
  const fill=drum(glass,0,.039,.001,.077,0xffbf49);
  fill.rotation.x=s<0?PI:0;
  fill.userData.profile=fill.geometry.attributes.position.clone();sand.push(fill);
  for(const x of [-1,1]){
   const glint=part(glass,x*.024,s*.049,.022,.003,.034,.003,0xfff5cc);
   glint.rotation.z=-x*s*.39
  }
  for(const x of [-.05,.05]){
   const bead=drum(glass,.073*s,.007,.007,.014,brass,6);bead.position.x=x
  }
 }
 for(const x of [-.05,.05]){
  part(glass,x,0,0,.008,.157,.008,bronze);part(glass,x+.001,0,.005,.003,.141,.002,brass)
 }
 for(let i=0;i<11;i++)trickle.push(part(glass,0,0,0,.004,.005,.004,0xffeaa0));
 // Keep the fluorescent time marker legible against the brass scale at night.
 const pointer=part(glass,.05,0,.009,.022,.009,.009,0x66ff24);
 for(let i=-2;i<=2;i++)part(glass,.05,.031*i,.005,.015,.003,.005,0xffcd71);
 const book=group(),notebook=group(),pencil=group();
 for(const s of [-1,1]){
  const side=group(book);side.rotation.y=s*.21;
  const panel=(x,y,z,w,h,d,c)=>part(side,s*x,y,z,w,h,d,c);
  // A worn travel paperback. The illustrations are drawn on the outside
  // only, leaving the paper, hinges and contact edges of each half intact.
  const cover=paint(s<0?'railFront':'railBack',64,96,'#ffedc3',(r,d,label)=>{
   const ink='#2b3557',cream='#fff0ce',red='#e4483d';
   if(s>0){
    r(0,0,64,31,'#fc9156');r(0,31,64,4,red);
    for(let i=0;i<6;i++)r(11,42+4*i,38-(i%3)*5,2,'#744957');
    r(0,70,64,26,'#55879a');r(14,76,40,14,cream);
    for(let i=0;i<16;i++)r(17+2*i,78,i%3===1?2:1,8,ink);
    for(let i=0;i<5;i++){
     const x=6+11*i,y=[21,21,14,14,7][i];
     if(i<4)r(x,y-1,12,3,cream);
     if(i%2)r(x+10,y-8,3,8,cream);
     d(x,y,3,ink);d(x,y,1.5,cream)
    }
    return
   }
   r(0,0,64,48,'#69b8ce');
   r(0,30,64,15,'#ffd197');
   d(46,24,10,'#ffefaa');
   for(const [x,y,b] of [[3,21,12],[9,19,10],[29,25,9],[45,31,22]])r(x,y,b,2,cream);
   for(let x=0;x<64;x+=2){
    const peak=26+floor(abs(x-20)*.55);
    r(x,peak,2,32,'#516387');
    if(peak<32)r(x,peak,2,3+(x%6),cream);
    r(x,39+floor(sin(x*.15)*4),2,19,'#226975')
   }
   r(0,50,64,46,ink);r(0,72,64,24,red);
   // Red commuter train with a cream stripe, glass, lamps and rails.
   r(6,45,58,22,'#9a373b');r(25,43,33,26,red);r(27,41,28,3,'#583f50');
   r(28,46,27,11,ink);r(40,46,2,11,red);
   for(let x=7;x<25;x+=6)r(x,48,4,8,'#a6deea');
   r(6,58,52,4,cream);r(29,63,5,3,'#fff4aa');r(49,63,5,3,'#fff4aa');
   for(let y=0;y<8;y++){
    r(31-y,68+y,3,1,ink);r(47+y,68+y,3,1,ink)
   }
   r(0,0,64,16,cream);label('LOCAL',4,13,14,ink,'monospace');
   r(51,0,13,16,red);label('7',53,12,10,cream,'monospace');
   r(8,82,32,3,cream);r(8,87,24,2,cream)
  });
  cover.colorSpace=T.SRGBColorSpace;
  panel(.057,0,0,.114,.168,.019,0xbb4c39);
  panel(.059,.001,-.005,.107,.158,.017,0xffedcd);
  part(side,s*.057,0,.010,.113,.167,.002,0xffffff,cover);
  for(let i=0;i<7;i++)panel(.055,.051-.014*i,-.014,.064+.015*cos(i),.003,.001,0xaf9583)
 }
 part(book,0,0,.006,.013,.17,.017,0xce4235);
 part(book,0,.053,.016,.009,.036,.002,0xffefc7);
 part(book,-.006,-.088,-.008,.012,.027,.003,0xd24c3c);
 const leaf=group(book);leaf.position.z=-.017;
 part(leaf,.043,.003,0,.086,.147,.002,0xfff2d1);
 for(let i=0;i<6;i++)part(leaf,.05,.051-i*.014,-.001,.06,.002,.001,0xb8a18d);
 part(notebook,0,0,.001,.202,.156,.015,0x7d3845);
 part(notebook,0,0,.01,.195,.149,.005,0xbf6060);
 part(notebook,0,-.001,-.006,.195,.146,.014,0xffefd6);
 for(let i=0;i<10;i++)part(notebook,-.086+i*.019,.074,0,.006,.021,.038,0x493345);
 part(notebook,0,.02,.014,.088,.042,.002,0xffdfaa);
 for(let i=0;i<2;i++)part(notebook,0,.027-i*.012,.016,.062-i*.016,.004,.002,0xb87366);
 for(let i=0;i<8;i++)part(notebook,0,.049-i*.014,-.014,.174,.002,.001,0xb4b0b9);
 drum(pencil,.006,.004,0,.012,0x452834,6);
 drum(pencil,.077,.005,.005,.13,0xffad34,6);
 drum(pencil,.146,.0055,.0055,.009,0xf8df9e,6);
 drum(pencil,.157,.005,.005,.015,0xdb524b,6);
 const drinks=[false,true].map(coffee=>{
  const cup=group(),c=coffee?0x93413b:0x237694;
  drum(cup,0,.043,.033,.119,c);
  drum(cup,.059,.046,.046,.009,0xffe8c3);
  drum(cup,.064,.042,.042,.003,coffee?0x552c25:0x9dcdcd);
  drum(cup,-.055,.034,.034,.006,0xffdc9e);
  const mark=drum(cup,0,.021,.021,.004,coffee?0xffca75:0xffd84c);
  mark.rotation.x=PI/2;mark.position.z=.039;
  part(cup,0,.006,.042,.022,.004,.002,c);
  part(cup,0,-.005,.042,.012,.004,.002,c);
  if(!coffee)part(cup,-.018,.098,0,.008,.078,.008,0xffb08c).rotation.z=.18;
  return cup
 });
 // Earpieces follow the actual ear joints. A single bent ribbon per lead
 // keeps the thin white wire continuous in the low-resolution render.
 const earphones=group(),porcelain=0xe4e3e3;
 function lead(n){
  const geometry=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array((n+1)*6),3),index=[];
  for(let i=0;i<2*n;i+=2)index.push(i,i+1,i+2,i+2,i+1,i+3);
  geometry.setAttribute('position',points);geometry.setIndex(index);
  const normals=new T.BufferAttribute(new Float32Array(points.count*3),3);
  for(let i=0;i<points.count;i++)normals.setXYZ(i,0,0,1);
  geometry.setAttribute('normal',normals);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xdedfe3,side:T.DoubleSide}));
  mesh.frustumCulled=false;earphones.add(mesh);
  const curve=new T.CatmullRomCurve3(),p=vec(),q=vec(),v=vec();
  return (path,width)=>{
   curve.points=path;
   for(let i=0;i<=n;i++){
    curve.getPoint(i/n,p);
    curve.getPoint((i===n?n-1:i+1)/n,q);
    v.set(q.y-p.y,p.x-q.x,0).normalize().multiplyScalar(i===n?-width:width);
    points.setXYZ(i*2,p.x+v.x,p.y+v.y,p.z);
    points.setXYZ(i*2+1,p.x-v.x,p.y-v.y,p.z)
   }
   points.needsUpdate=true
  }
 }
 const buds=[-1,1].map(s=>{
  const bud=group(earphones);
  const tip=drum(bud,0,.011,.008,.024,0xd5d5dc,8);
  tip.rotation.x=PI/2;tip.position.z=-.014;
  const shell=new T.Mesh(new T.SphereGeometry(.017,8,6),new T.MeshBasicMaterial({color:porcelain}));
  shell.scale.set(.96,1.09,.88);bud.add(shell);
  part(bud,0,.003,.014,.013,.005,.002,0x787889);
  part(bud,0,-.006,.014,.005,.003,.002,0xa2a3b0);
  part(bud,0,-.024,.005,.012,.031,.012,porcelain);
  part(bud,0,-.039,.005,.011,.006,.011,0xc5c4cf);
  return {s,bud,wire:lead(20)}
 });
 const leadOut=lead(10),splitter=part(earphones,0,0,0,.011,.024,.009,porcelain);
 for(const item of [book,notebook,pencil,earphones,...drinks])balconySurface(item);
 balconySurface(glass,{metal:true,skip:[...trickle,pointer]});
 // The book halves, notebook and pen each have a rigid grip frame. Solve
 // wrists in world space, then shape the finger rings in that same frame.
 Object.assign(gripModels,{
  book:{width:.114,depth:.017,drop:.046,span:.03},
  pad:{width:.102,depth:.017,drop:.042,span:.031},
  pencil:{width:.017,depth:.007,drop:.013,span:.019},
  beaker:{width:.039,depth:.043,drop:.036,span:.032},
  timer:{width:.058,depth:.045,drop:.032,span:.03}
 });
 function hold(j,s,kind,center,q,w){
  const goal=gripPoint(kind,s,q).add(center);
  const palm=q.clone().multiply(eulerGrip(-.43,.2*s,-s*1.24));
  const got=duet.brush(j,s,goal,palm,w);
  return {goal,got}
 }
 function page(g,a,t,w){
  const j=g.resident.joints,write=g.I===0,o=write?notebook:book;
  const b=sin(t*1.4),turn=smooth(0,1.75,(a.age+12)%19);
  // Lift the covers from below the camera. The page pivot lies inside the
  // thumb clearance zone, the pencil lives entirely on the paper side.
  const reach=smooth(0,.55,a.weight),lift=smooth(.55,1,a.weight),fold=1-lift;
  o.position.copy(j.body.localToWorld(vec(write?-.028:0,j.arm1.position.y-(write?.054:.024)-.167*fold+.005*b,.246-.039*fold)));
  o.quaternion.copy(j.body.getWorldQuaternion(new T.Quaternion())).multiply(
   eulerGrip((write?1.22:.54)+.018*b+.12*fold,write?.08:.038*sin(t*.54),.048*cos(t*.76)+.24*fold));
  leaf.rotation.y=.23+(PI-.46)*turn;
  const grip=write?'pad':'book';
  o.visible=w>.46;
  o.scale.setScalar(smooth(.46,.57,w));
  for(const s of [-1,1]){
   if(write&&s===1)continue;
   const q=o.quaternion.clone().multiply(eulerGrip(0,write?0:s*.21,0));
   const {got,goal}=hold(j,s,grip,o.position,q,reach);
   const offset=got.sub(goal);
   if(s===-1&&write)o.position.add(offset);
   const anchor=write?o.position:o.position.clone().addScaledVector(offset,1-smooth(.5,.96,w));
   wrapDigits(j,s,grip,anchor,q,smooth(.21,.51,w))
  }
  if(!write)return;
  const u=a.age%4.4,line=floor(a.age/4.4)%5,stroke=smooth(.22,3.41,u),reset=smooth(3.48,4.33,u);
  const tap=sin(PI*reset),x=-.026+.071*(stroke-reset)+.002*sin(19*t);
  const y=.024-line*.012-(.012-(line===4?.06:0))*reset+.003*sin(24*t);
  pencil.visible=w>.48;
  pencil.scale.setScalar(smooth(.48,.56,w));
  pencil.position.copy(o.localToWorld(vec(x,y,-.016-.026*tap-.024*fold)));
  pencil.quaternion.copy(o.quaternion).multiply(eulerGrip(-1.49+.05*sin(11*t),0,-.47+.066*cos(8*t)));
  const q=pencil.quaternion.clone().multiply(eulerGrip(0,.41,.28));
  const center=vec(0,.061,0).applyQuaternion(pencil.quaternion).add(pencil.position);
  // Keep the fingers on the writer's side of the nib, never behind the paper.
  const {got,goal}=hold(j,1,'pencil',center,q,reach);
  const delta=got.sub(goal).multiplyScalar(1-smooth(.65,.99,w));
  pencil.position.add(delta);
  wrapDigits(j,1,'pencil',center.add(delta),q,smooth(.24,.51,w))
 }
 function cupPose(g,a,t,w){
  const j=g.resident.joints,coffee=g.I===4,o=drinks[+coffee];
  // Use a shared clock, even if opening the phone resets just one arm.
  const u=(sipTime+(coffee?6:18))%36;
  const sip=smooth(1.46,2.84,a.age)*(coffee?smooth(22,24.2,u)-smooth(26.4,28.6,u):smooth(22,23.5,u)-smooth(25.1,26.65,u));
  const cheer=a.reward*(coffee?.144:0);
  const mouth=j.head.localToWorld(vec(.002,-.102,.154));
  o.position.copy(j.body.localToWorld(vec(.075,j.arm1.position.y-.131+.006*sin(1.66*t)+cheer,.242)));
  o.position.lerp(mouth.add(vec(coffee?.009:.019,coffee?-.056:-.132,.044)),sip);
  o.quaternion.copy(eulerGrip(-.03-(coffee?.49:.04)*sip,.19,.02*sin(t)));
  o.quaternion.multiply(eulerGrip(0,.91*(1-sip),0));
  const {got,goal}=hold(j,1,'beaker',o.position,o.quaternion,w);
  o.position.add(got.sub(goal));o.visible=w>.22;o.scale.setScalar(smooth(.22,.56,w));
  wrapDigits(j,1,'beaker',o.position,o.quaternion,smooth(.39,.94,w))
 }
 function listen(g,a,t,w){
  const j=g.resident.joints,head=j.head,side=g===guest?1:-1;
  const scale=smooth(.13,.69,w),drop=wearWinterOutfit()?.216:.166;
  earphones.visible=scale>0;
  if(!scale)return;
  const at=(x,y,z)=>j.body.localToWorld(vec(x,j.arm1.position.y+y,z));
  const join=at(-.022+.008*sin(1.87*t),-.097,drop);
  splitter.position.copy(join);splitter.scale.setScalar(scale);
  for(const {s,bud,wire} of buds){
   const ear=j['ear'+s];
   bud.scale.setScalar(.86*scale);
   bud.position.copy(ear.localToWorld(vec(s*.058,.024,.061)));
   bud.quaternion.copy(ear.getWorldQuaternion(new T.Quaternion())).multiply(eulerGrip(-.16,s*.24,s*.24));
   // Release the near earpiece as the fingers draw down from the ear.
   if(s===side&&!shelter.busy&&a.reward){
    const pull=smooth(2.4,3.45,alertAge);
    const finger=j['wrist'+s].localToWorld(vec(-s*.016,-.089,.036));
    bud.position.lerp(finger,smooth(.64,.99,a.reward)*(1-pull)+pull);
    bud.rotateZ(s*.46*pull)
   }
   const start=bud.localToWorld(vec(0,-.04,.005)),swing=.007*sin(1.68*t+s);
   const cheek=(x,y,z)=>head.localToWorld(vec(s*x+swing,y,z));
   const path=[start,cheek(.154,.088,.136),cheek(.153,-.039,.15),cheek(.125,-.151,.152),
    at(s*.094+swing,.015,drop+.007),join];
   while(path.length>2&&path[1].y>=start.y-.009)path.splice(1,1);
   wire(path,.00205*scale)
  }
  leadOut([join,at(-.03+.009*cos(1.59*t),-.225,drop+.018),
    at(-.061+.012*sin(1.7*t),-.388,drop+.01),at(-.092,-.55,drop-.02),at(-.093,-.62,.033)],.0023*scale)
 }
 let sipTime=0,serial=0,placing=false,placeTime=0,shown=0,activeHand=false,alertAge=0;
 const rail=vec(),glassQ=new T.Quaternion();
 function sandLevel(t){
  const f=clock.fraction,rest=clock.phase==='break',flow=!clock.paused&&f>0;
  // Similar cones: fill height varies with the cube root of volume.
  pointer.position.y=.124*(f-.5);
  const h=Math.cbrt(f);
  for(let i=0;i<2;i++){
   const mesh=sand[i],height=i?h:1-h;
   mesh.visible=height>.0001;
   mesh.scale.set(1,height,1);
   mesh.position.y=i?.0385*h:-.0385*(1+h);
   const pos=mesh.geometry.attributes.position,base=mesh.userData.profile;
   if(mesh.userData.h!==h){
    mesh.userData.h=h;
    for(let k=0;k<pos.count;k++){
     const y=base.getY(k),rad=y>0?(i?h:1):i?1:1+38*h;
     pos.setXYZ(k,base.getX(k)*rad,y,base.getZ(k)*rad)
    }
    pos.needsUpdate=true
   }
   mesh.material.color.setHex(rest?0x68e2e1:0xffb433)
  }
  trickle.forEach((o,i)=>{
   o.visible=flow;
   const v=(t*2.35+i/11)%1;
   o.position.set(.001*sin(i+t*21),-.077*h*v,0)
  })
 }
 function advance(dt,t){
  for(const o of transient)o.visible=false;
  if(serial!==clock.place){serial=clock.place;placing=true;placeTime=sipTime=0}
  const clear=motionGate.canStudy;
  const free=clear&&!handset.busy;
  const finishing=placing&&placeTime>0&&clear;
  const exists=clock.phase==='work'||clock.phase==='break';
  if(!exists||festival.active||handset.active&&!finishing)placing=false;
  if(placing&&(free||finishing)){placeTime+=dt;if(placeTime>=2.79)placing=false}
  rail.set(restingPhone.x-.171,railY+.101,railZ+.031);
  activeHand=placing&&(free||finishing);
  shown=clamp(shown+dt*(exists&&!placing?2.6:-2.6),0,1);
  if(activeHand)shown=smooth(.49,.73,placeTime);
  glass.visible=shown>.001;
  glass.position.copy(rail);glass.quaternion.identity();glass.scale.setScalar(shown);
  const contact=placing?smooth(1.48,1.86,placeTime):1;
  shadow.visible=glass.visible&&contact>0;
  shadow.material.opacity=contact*shown*(.64-.25*shared.dark.value);
  shadow.scale.set(shown*(1.29-.19*shared.dark.value),1,shown*.89);
  shadow.position.x=rail.x+.014;shadow.position.z=rail.z-.007;
  if(glass.visible)sandLevel(t);
  if(clock.phase==='work'&&!placing&&!clock.paused)sipTime=(sipTime+dt)%36;
  const end=clock.alert;
  alertAge=end?5.5-end:0;
  for(let i=0;i<states.length;i++){
   const a=states[i],left=i===(guest.I),ready=left||duo.visitor===i&&duo.space>.985;
   const dry=!raining&&!shelter.busy;
   const available=ready&&(left?free:clear&&!duo.leaving)&&!placing;
   const keepProp=i===2||i===4;
   const gain=available&&(dry||i===2)&&((clock.phase==='work'&&!clock.paused)||end>(keepProp?1.14:4.94));
   a.weight=ready?clamp(a.weight+dt*(gain?.65:-.82),0,1):0;
   a.reward=available&&dry&&end?smooth(1.29,2.44,alertAge)-smooth(3.62,5.35,alertAge):ready?max(0,a.reward-dt*2):0;
   if(a.weight){
    a.age+=dt;
    const stroked=pet.patting?.I===i;
    a.pat=clamp(a.pat+(stroked?dt:-dt*.28),0,8);
    if(a.pat>3&&!stroked){a.glance=2.8;a.pat=0}
    a.glance=max(0,a.glance-dt);
    const u=(a.age+i*11)%86;
    a.yawn=daily.late*(smooth(58,59.4,u)-smooth(60.6,62.1,u))
   }else a.age=a.glance=a.pat=a.yawn=0
  }
 }
 function setDown(j){
  const u=placeTime,pick=smooth(.02,.72,u),move=smooth(.67,1.86,u);
  const w=pick*(1-smooth(1.9,2.78,u));
  const anchor=j.body.localToWorld(vec(.293,j.arm1.position.y-.159,.259));
  const arc=sin(PI*move);
  anchor.lerp(rail,move);anchor.y+=.112*arc;anchor.x+=.088*arc;
  glassQ.copy(eulerGrip(.13*(1-move),-.32*(1-move),.14*arc));
  // The near hand grips the left post and releases only once the base lands.
  const q=glassQ.clone().multiply(eulerGrip(0,2.22+1.53*move,0));
  const {got,goal}=hold(j,1,'timer',anchor,q,w);
  glass.position.copy(anchor).add(got.sub(goal).multiplyScalar(1-smooth(1.49,1.86,u)));
  glass.quaternion.copy(glassQ);
  wrapDigits(j,1,'timer',glass.position,q,smooth(.43,.7,u)-smooth(1.88,2.3,u))
 }
 function pose(g,t){
  const i=g.I,j=g.resident.joints,a=states[i],w=smooth(0,1,a.weight),r=a.reward;
  const put=activeHand&&g===guest?smooth(0,.6,placeTime)-smooth(1.84,2.74,placeTime):0;
  if(!(w||put||r))return;
  const side=g===guest?1:-1,quiet=1-(pet.forGuest(g)?.motion.press||0);
  const look=smooth(0,.9,a.age%24)-smooth(20,23,a.age%24);
  const busy=i<2&&!shelter.busy?1:0;
  const peek=w*(smooth(0,.83,a.glance)-smooth(2,2.8,a.glance));
  j.head.rotation.y+=side*quiet*.58*peek;
  j.head.rotation.x+=quiet*(.09*peek-.16*a.yawn+.072*put*sin(5.1*placeTime));
  if(i===5)j.body.rotation.x+=w*.056*(1+sin(.31*t));
  const sway=sin(t*(i===2?2.7:1.52)+i);
  j.head.rotation.x+=quiet*(put*.32+w*(busy*.33*look+(i===4?.102:i===2?.05:0)+.022*sway)+r*.053*sin(alertAge*4));
  j.head.rotation.y+=quiet*(put*.7+side*(w*(i===5?.26*cos(.24*t):busy*.058*sin(.93*t))+.18*r));
  j.head.rotation.z+=quiet*(w*(i===2?.065:.018)*sway-.074*side*r);
  j.body.rotation.x+=.046*w+.038*put;
  j.body.rotation.y+=.24*put;
  j.body.rotation.z+=.014*w*sway;
  for(const s of [-1,1])j['ear'+s].rotation.x+=.18*r*sin(6*alertAge+s)
 }
 function face(g,blink){
  const a=states[g.I],i=g.I;
  if(a.reward>.18)return habits.expression(0,0,blink||a.reward>.84?4:1,2,0,clock.round>=4?2:1,g);
  if(a.weight<.58)return null;
  if(a.yawn>.31)return habits.expression(0,0,a.yawn>.67?4:2,0,1,0,g);
  if(a.glance>.44)return habits.expression(g===guest?2:-2,1,blink?4:0,1,0,1,g);
  const read=i<2&&!shelter.busy&&a.age%24<21;
  const sleepy=i===4||daily.late>.63;
  return habits.expression(read?Math.round(sin(1.5*a.age)):0,read?1:0,blink?4:sleepy?2:0,i===2||i===3?1:0,0,0,g)
 }
 function approval(j,s,w){
  // Fold the joined fingers below the knuckle, with a separate upright thumb.
  const o=handMesh(j,s),{source,map}=o.userData.restGrip,pts=[];
  for(const [y,b,d] of [[0,.021,.018],[.038,.035,.027],[.062,.033,.021],[.051,.026,.014]])
   for(const [u,v] of [[-.64,1],[.64,1],[1,0],[.64,-1],[-.64,-1],[-1,0]])
    pts.push(vec(s*v*b,y,u*d+(y===.051?.022:0)));
  for(const [x,y,z] of [[-.026,.056,.012],[-.026,.056,-.009],[-.003,.056,-.007],[-.003,.056,.016],
    [-.033,.099,.013],[-.031,.099,-.004],[-.016,.102,-.002],[-.016,.102,.015]])
   pts.push(vec(s*x,y,z));
  applyDigitShape(o,source,map,pts,j['wrist'+s].getWorldPosition(vec()),eulerGrip(0,-s*.27,-s*.12),w)
 }
 function arms(g,t){
  const a=states[g.I],j=g.resident.joints,w=smooth(0,1,a.weight);
  if(activeHand&&g===guest){hers.obj.visible=false;setDown(j);return}
  if(g===guest&&(w>.01||a.reward>.01||clock.phase==='work'&&t-started>12&&!placing))hers.obj.visible=false;
  if(w){
   if(g.I===5&&wearWinterOutfit()&&!shelter.busy){
    const cycle=a.age%59;
    const warm=w*(smooth(13,15,cycle)-smooth(21,23,cycle));
    if(warm>0)for(const s of [-1,1]){
     const p=j.body.localToWorld(vec(s*.046,j.arm1.position.y+.033+.004*sin(4*t+s),.225+s*.019));
     duet.brush(j,s,p,eulerGrip(-2.53,-s*.32,-s*.26),warm)
    }
   }
   if(g.I<2&&!shelter.busy)page(g,a,t,w);
   if((g.I===3||g.I===4)&&!shelter.busy)cupPose(g,a,t,w)
  }
  const r=a.reward;
  if(r&&g.I!==4&&!shelter.busy){
   const s=g===guest?1:-1;
   const target=g.I===0?j.head.localToWorld(vec(s*.264,-.087+.018*sin(6*t),.196)):
    g.I===1?j.head.localToWorld(vec(s*.101,-.105+.009*sin(10*t),.217)):
    g.I===2?j['ear'+s].localToWorld(vec(s*(.092+.062*smooth(2.4,3.45,alertAge)),-.069-.092*smooth(2.4,3.45,alertAge),.103)):
    j.body.localToWorld(vec(s*.154,j.arm1.position.y+.024,.281));
   const palm=g.I===1?eulerGrip(-2.35,-s*.36,-s*.48):
    g.I===2?eulerGrip(3.04,s*.19,-s*.33):eulerGrip(-2.96,0,s*(.04+.35*sin(6*t)));
   if(g.I===5){
    for(const k of [-1,1]){
     const stretch=j.body.localToWorld(vec(k*.283,j.arm1.position.y+.177+.021*k,.126));
     duet.brush(j,k,stretch,eulerGrip(-2.81,.18*k,.27*k),r)
    }
   }else{
    duet.brush(j,s,target,palm,r);
    if(g.I===3)approval(j,s,r)
   }
  }
  if(w&&g.I===2)listen(g,a,t,w)
 }
 return {hold,advance,pose,arms,face,occupied:g=>states[g.I].weight>.2||activeHand&&g===guest,
  get returning(){return activeHand||states[guest.I].weight>0||states[guest.I].reward>0},
  get busy(){return activeHand||states.some(a=>a.weight>0||a.reward>0)},
  get handsFull(){return activeHand||states.some((a,i)=>a.reward>0||i!==2&&a.weight>0)},
  get railSpace(){return shown}}
})();

