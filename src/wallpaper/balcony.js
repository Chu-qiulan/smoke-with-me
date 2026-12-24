
function festivalWardrobe(g,regular){
 const {resident,modelEdit,I}=g,j=resident.joints;
 const old=modelEdit.surfaces.filter(s=>/^(body|arm-?1|elbow-?1)$/.test(s.node)).map(s=>s.obj);
 const layers=[],prev=parent;
 const y=j.arm1.position.y,width=max(.162,j.arm1.position.x+.034),collar=j.head.position.y-.163*j.head.scale.y;
 const ink=0x2e3032,stud=0xc4b58e,knit='plaid'+I;
 const tint=(rgb,k)=>[16,8,0].reduce((v,n)=>v+(min(255,Math.round(((rgb>>n)&255)*k))<<n),0);
 const mount=bone=>{
  const layer=new T.Group();bone.add(layer);layer.userData.festivalCloth=true;layers.push(layer);parent=layer;return layer
 };
 const slab=(x,Y,z,w,h,d,c,rz=0,ry=0,rx=0,tex='plain')=>box(x,Y,z,w,h,d,c,tex,rx,ry,rz,-3);
 const bead=(x,Y,z,r,c)=>cyl(x,Y,z,r,.006,c,7,r,PI/2,0,0,'plain',-3);
 // Consecutive rings carry a continuous woven UV and a faceted normal per triangle.
 function loft(rows,c,N=10,tex='plain',repeat=1,warp=()=>0){
  const p=[],uv=[],rings=rows.map(([Y,w,d,z=0,x=0],k)=>Array.from({length:N},(_,i)=>{
   const a=tau*i/N;
   return [x+w*sin(a),Y+warp(a,k),z+d*cos(a)]
  }));
  function vertexAt(i,k){p.push(...rings[k][i%N]);uv.push(i/N*repeat,(rows[k][0]-rows[0][0])/(tex===knit?.094:.26))}
  for(let k=0;k<rows.length-1;k++)for(let i=0;i<N;i++){
   vertexAt(i,k);vertexAt(i+1,k);vertexAt(i+1,k+1);
   vertexAt(i,k);vertexAt(i+1,k+1);vertexAt(i,k+1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  mesh(geo,0,0,0,1,1,1,c,tex,0,0,0,-3);geo.dispose()
 }
 // Cotton prints, narrow contrasting undercollar, obi and sleeves on the actual arm bones.
 const [base,petal,leaf,belt]=[
  ['#524578','#f3dcff','#b598eb',0xec908f],['#42547d','#ffe1b5','#ea837d',0xf1b35d],
  ['#994f66','#ffe0d8','#ed92ae',0x678f93],['#35798a','#fceeb4','#8ed4cd',0xce5456],
  ['#69406a','#fff1cc','#ea9d83',0xd0a660],['#293e63','#f9f3e6','#80c4b3',0xcc5367]
 ][I];
 const cloth='hanabi'+I,cream=0xffeed4;
 paint(cloth,64,64,base,(r,d)=>{
  for(let x=0;x<64;x+=4)r(x,0,1,64,'#ffffff09');
  for(const [x,y,R] of [[13,14,8],[47,39,9],[12,49,4],[46,10,4]]){
   for(let m=0;m<5;m++){
    const a=m*tau/5+I;
    d(x+cos(a)*R*.61,y+sin(a)*R*.61,R*.37,petal);
    r(x+cos(a)*R*.29,y+sin(a)*R*.29,2,2,leaf)
   }
   d(x,y,R*.23,'#ffbd60');
   for(let k=0;k<7;k++)r(x+6+k,y+8-k,7-k,2,leaf)
  }
  for(let i=0;i<20;i++)r((i*37)%64,(i*23)%64,1,2,petal)
 });
 const body=mount(j.body),white=0xffffff;
 // Match the edited regular neck, including fore/aft offsets. Sample the
 // body in its bind pose before the outfit is attached to the skeleton.
 const levels=I===5?[450,548]:[388,510,564];
 const neckRings=levels.map(level=>{
  const bounds=new T.Box3();
  for(const p of modelEdit.points){
   if(p.part!=='脖子'||Math.round(p.y*1000)!==level)continue;
   bounds.expandByPoint(vec().fromBufferAttribute(p.s.position,p.k))
  }
  const c=bounds.getCenter(vec()),size=bounds.getSize(vec());
  return [c.y,size.x*.5,size.z*.5,c.z,c.x]
 });
 // Start just inside the collar and taper up to the jaw. The exported
 // Yani mesh uses two loops; the other five have a separate middle ring.
 const edge=y+.05;
 const [,nw,nd,nz,nx]=neckRings[0];
 const baseNeck=[edge-.012,nw*1.13,nd*1.07,nz,nx];
 loft([baseNeck,...neckRings.filter(row=>row[0]>edge-.008)],0xe8b394,12);
 const waist=clamp(width*.86,.143,.159);
 loft([[-.72,.202,.152],[-.32,.2,.15],[-.09,.197,.149],[-.032,waist+.029,.141,.002],
  [.02,waist+.006,.127,.005],[.086,waist-.005,.121,.006],[.153,waist+.004,.13,.007],[y*.7,width+.012,.14,.01],[y-.02,width,.117,.005],
  [y+.028,width-.019,.092],[edge,nw+.013,nd+.01,nz,nx],[edge-.002,nw*.88,nd*.87,nz,nx]],white,12,cloth,4);
 // Two crossing folds follow the front slope of the chest.
 for(const s of [-1,1]){
  const path=[[s*.081,y+.05,.056],[s*.062,y-.005,.125],[s*.024,y*.7,.151],[-s*.054,.151,.136]];
  for(let i=1;i<path.length;i++){
   if(s===-1&&i===3)path[i]=[.012,y*.63,.155];
   const A=vec(...path[i-1]),B=vec(...path[i]),mid=A.clone().lerp(B,.5),v=A.sub(B);
   for(const [off,c,w] of [[0,cream,.041],[s*.005,tint(belt,.79),.029]]){
    slab(mid.x+off,mid.y,mid.z+.004+(off?.005:0)+s*.002,w,v.length()+.01,.009,c,-Math.atan2(v.x,v.y),0,Math.atan2(v.z,v.y))
   }
  }
 }
 const band=(h,pad=0)=>{
  const edge=Math.abs(h-.086)/.075;
  return [h,waist+.004+.012*edge+pad,.128+.01*edge+pad,.007]
 };
 loft([.015,.032,.086,.14,.161].map(h=>band(h)),belt,12);
 for(const h of [.032,.085,.141])loft([band(h,.002),band(h+.008,.002)],h===.085?cream:tint(belt,.73),12);
 slab(0,.09,.142,.037,.022,.012,cream,.12);
 for(const s of [-1,1]){
  parent=body;slab(.063*s,.128,-.151,.128,.118,.074,belt,s*.24);
  mount(j['arm'+s]);
  loft([[-.27,.093,.096],[-.21,.087,.09],[-.08,.081,.085],[.01,.073,.075],[.048,.027,.028]],white,10,cloth,2);
  mount(j['elbow'+s]);
  loft([[-.175,.075,.104,-.03],[-.136,.08,.116,-.038],[-.028,.087,.101,-.012],[.026,.071,.08]],white,10,cloth,2);
  loft([[-.178,.077,.106,-.03],[-.166,.079,.109,-.031]],tint(belt,.83),10);
  loft([[-.18,.038,.037,0],[-.177,.077,.106,-.03]],0x373348,10)
 }
 flush();parent=prev;
 for(const layer of layers)layer.visible=false;
 return (active,t,wind)=>{
  const on=festival.occasion==='summer';
  regular(active&&!on,t,wind);
  for(const layer of layers)layer.visible=on;
  if(on)for(const o of old)o.visible=false;
 }
}

// Small props are built once. All positions below are in metres.
const seaside=(()=>{
 const group=(name,p=scene)=>{
  const o=new T.Group();o.name=name;p.add(o);return o
 };
 function piece(p,geo,c,x,y,z){
  const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));o.position.set(x,y,z);p.add(o);return o
 }
 const box=(p,c,x,y,z,w,h,d)=>piece(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 const cyl=(p,c,x,y,z,r,h,R=r,n=10)=>piece(p,new T.CylinderGeometry(r,R,h,n),c,x,y,z);
 function bead(p,c,x,y,z,r,h=r,d=r){
  const o=piece(p,new T.SphereGeometry(1,8,5),c,x,y,z);o.scale.set(r,h,d);return o
 }
 const white=0xffefd9,gold=0xf2b857,red=0xc02e50;
 // Paper lanterns across the opposite shopfront. Separate pivots let them sway on the cord.
 const fete=group('Natsu matsuri');
 const lanterns=[];
 for(let i=-10;i<=10;i++){
  const x=i*.52,h=1.33+.21*(i/10)**2;
  const pivot=group('Paper lantern',fete);pivot.position.set(x,h,-10.8);lanterns.push(pivot);
  box(fete,0x291e32,x,h,-10.8,.54,.014,.012).rotation.z=.0081*i;
  cyl(pivot,0x392035,0,-.044,0,.008,.09);
  for(let k=-1;k<=1;k++){
   cyl(pivot,k===0?(i%2?0xffad62:0xffefb6):(i%2?0xf35538:0xffad73),0,-.24+.095*k,0,k===1?.087:.119,.095,k===-1?.087:.119);
  }
  for(let s of [-1,1])cyl(pivot,0x582337,0,-.24+s*.149,0,.082,.023)
 }
 fete.visible=false;
 const autumn=group('October · lantern and birthday slice');
 const jack=group('Lantern',autumn);
 for(let i=0;i<8;i++){
  const a=i*tau/8;
  bead(jack,i%2?0xd36124:0xec8031,.037*sin(a),.061,.037*cos(a),.036,.059,.036)
 }
 cyl(jack,0x574125,0,.123,0,.009,.03,.014,6).rotation.z=-.26;
 for(let s of [-1,1]){
  cyl(jack,0xffec9a,s*.027,.074,.065,.014,.006,.014,3).rotation.set(PI/2,0,.12*s);
  box(jack,0xffd565,s*.023,.042,.069,.021,.009,.006).rotation.z=.41*s
 }
 box(jack,0xffd565,0,.038,.073,.03,.009,.006);
 const cake=group('10.31',autumn);
 cyl(cake,0x957989,0,.004,0,.058,.008,.051,12);
 cyl(cake,white,0,.009,0,.054,.004);
 for(let i=0;i<5;i++)cyl(cake,[0xeabe87,0xf8dfc1,0xd47d78,0xeabe87,white][i],0,.016+i*.008,0,.048,.008,.048,3).rotation.y=-.72;
 for(let x of [-.014,0,.014])bead(cake,white,x,.054,-.009,.01,.009);
 bead(cake,red,.002,.063,.003,.011,.014);
 bead(cake,0x5e8855,.002,.077,.003,.008,.003);
 const candle=group('A single wish',cake);
 candle.position.set(.019,.051,-.012);
 cyl(candle,0xff93a3,0,.021,0,.0058,.042);
 for(const h of [.009,.022,.035])cyl(candle,white,0,h,0,.006,.005).rotation.z=-.29;
 cyl(candle,0x483241,0,.045,0,.0018,.01);
 const flame=group('Flame',candle);
 flame.position.y=.048;
 bead(flame,0xff923c,0,.009,0,.009,.011);
 cyl(flame,0xffaf44,0,.02,0,.001,.017,.007,6);
 bead(flame,0xfff5ae,-.002,.009,.004,.006,.009);
 const halo=bead(flame,0xffb054,0,.011,0,.025,.029);
 Object.assign(halo.material,{transparent:true,opacity:.11,depthWrite:false,blending:T.AdditiveBlending});
 const horns=new WeakMap();
 function costume(g){
  let o=horns.get(g);
  if(festival.occasion!=='eve'){if(o)o.visible=false;return}
  if(!o){
   o=group('Little devil',g.resident.joints.head);horns.set(g,o);
   for(let s of [-1,1]){
    cyl(o,0x561935,s*.087,.156,.107,.026,.035,.033,7).rotation.z=-s*.4;
    cyl(o,0x9f203e,s*.096,.19,.106,.014,.044,.026,7).rotation.z=-s*.11;
    cyl(o,0xe34a4c,s*.091,.222,.106,.001,.031,.015,7).rotation.z=s*.43
   }
  }
  o.visible=true
 }
 const love=group('February · bonbons');
 box(love,0x642537,0,0,0,.139,.051,.1);
 box(love,red,0,.019,0,.145,.019,.106);
 box(love,0xffce90,0,.008,0,.016,.057,.107);
 box(love,0xffce90,0,.028,0,.146,.005,.014);
 for(let s of [-1,1]){
  const bow=piece(love,new T.TorusGeometry(.014,.004,4,8),gold,s*.014,.043,0);
  bow.rotation.z=s*.51;bow.scale.set(1.27,.63,1);
  bead(love,0xffd0b5,s*.006,.01,.054,.008,.007,.002)
 }
 cyl(love,0xffd0b5,0,.004,.054,.012,.003,.012,3).rotation.set(PI/2,0,PI);
 bead(love,gold,0,.04,0,.008);
 let giftAt=-Infinity,acceptedAt=Infinity,seen=-1,deadline=0;
 const drops=group('Runoff');
 for(let i=0;i<35;i++)bead(drops,0xb9ddfa,0,0,0,.002,.005,.002);
 let first=true,rainbow=0,showArc=false;
 function climate(dt,t){
  const {powder,puddles,prism}=shared;
  if(first){powder.value=frost;puddles.value=wet;first=false}
  if(raining&&wet>.55){rainbow=30;showArc=true}
  if(!raining)rainbow=max(0,rainbow-dt);
  prism.value=showArc?smooth(0,11,rainbow)*(1-smooth(.04,.68,wet))*(1-frost):0;
  const summer=festival.occasion==='summer';
  const scale=summer?.1:prefs.automatic?3:1;
  powder.value=clamp(powder.value+dt*(!summer&&winter?frost/14:-(raining?1/8:1/26))/scale,0,1);
  puddles.value=clamp(puddles.value+dt*(raining?wet/3.3:(powder.value>.05&&!winter?.06:-1/22))/scale,0,1);
  drops.visible=puddles.value>.02&&!winter;
  if(drops.visible)drops.children.forEach((o,i)=>{
   const f=(t*.67+i*.378)%1;
   o.visible=i<35*puddles.value;
   o.position.set(-1.12+2.24*((i*17)%35)/35,railY+.003-.32*Math.pow(max(0,f-.61)*2.57,2),railZ+.069);
   o.scale.y=.003+.009*f
  })
 }
 function shake(o,t,amount){
  const w=sin(PI*clamp((.34-wet)/.16,0,1))*smooth(.1,.6,amount);
  o.rotateZ(.038*w*sin(t*21));o.rotateX(.017*w*cos(t*21))
 }
 // A continuous three-branch cable, with one little stem at each end.
 // Both sockets are in the animated outer ear's lining, not in camera space.
 const wire=group('Shared earphones'),buds=[];
 for(const s of [-1,1]){
  const o=group('Outer earbud',wire);buds.push(o);
  bead(o,0x736c76,0,.001,-.009,.012,.011,.008);
  bead(o,0xe7e1da,0,0,0,.014,.015,.012);
  bead(o,0x584f60,-s*.001,.002,.011,.005,.005,.002);
  cyl(o,0xd2cfd1,0,-.016,0,.0047,.024,.0038,7);
  cyl(o,0x928c99,0,-.028,0,.0037,.005,.0033,6)
 }
 const splitter=cyl(wire,0xd2cdd0,0,0,0,.0055,.021,.0045,7);
 const axis=vec(0,1,0);
 // Each lead is one dynamic low-poly tube. Integrate free points in world
 // space, pin both plugs and relax length constraints in alternating order.
 function cable(n){
  const sides=5,geo=new T.BufferGeometry(),indices=[];
  const list=()=>Array.from({length:n+1},()=>vec());
  const pos=list(),old=list(),guide=list(),edge=new Float32Array(n+1);
  const coords=new T.BufferAttribute(new Float32Array((n+1)*sides*3),3).setUsage(T.DynamicDrawUsage);
  const normals=coords.clone();
  for(let i=0;i<n;i++)for(let k=0;k<sides;k++){
   const a=i*sides+k,b=i*sides+(k+1)%sides;
   indices.push(a,b,a+sides,b,b+sides,a+sides)
  }
  geo.setIndex(indices);geo.setAttribute('position',coords);geo.setAttribute('normal',normals);
  const mesh=piece(wire,geo,0xe6e1db,0,0,0);mesh.frustumCulled=false;
  const dif=vec(),vel=vec(),basis=vec(),across=vec(),dir=vec(),normal=vec();
  let previousDt=0;
  return (start,c1,c2,end,t,dt,w,reset)=>{
   const sub=Math.max(1,Math.ceil(dt*100)),h=dt/sub;
   const damp=Math.exp(-11*h),inertia=damp*Math.min(1.25,h/(previousDt||h));previousDt=h;
   for(let k=0;k<=n;k++){
    const f=k/n,v=1-f;
    guide[k].copy(start).multiplyScalar(v*v*v).addScaledVector(c1,3*f*v*v)
     .addScaledVector(c2,3*v*f*f).addScaledVector(end,f*f*f);
    if(k)edge[k]=guide[k].distanceTo(guide[k-1])*.999;
    if(reset){pos[k].copy(guide[k]);old[k].copy(guide[k])}
   }
   for(let step=0;step<sub;step++){
    pos[0].copy(start);pos[n].copy(end);
    for(let k=1;k<n;k++){
     const p=pos[k],f=k/n;
     vel.subVectors(p,old[k]).multiplyScalar(step?damp:inertia).clampLength(0,.021);
     old[k].copy(p);
     const force=dif.subVectors(guide[k],p).multiplyScalar(212+110*(1-f));
     force.x-=shared.air.value.x*(1.52+.44*sin(3*t-f*5));
     force.y-=5.4*sin(PI*f);
     p.add(vel).addScaledVector(force,h*h)
    }
    for(let it=0;it<6;it++)for(let m=1;m<=n;m++){
     const k=it%2?n+1-m:m,a=pos[k-1],b=pos[k];
     dif.subVectors(b,a);
     const d=Math.max(.000001,dif.length());
     dif.multiplyScalar((1-edge[k]/d)*(k===1||k===n?.94:.47));
     if(k>1)a.add(dif);
     if(k<n)b.sub(dif)
    }
    // Keep the strand on the front of the hair and clothing during a turn.
    for(let k=1;k<n;k++){
     const p=pos[k],g=guide[k];
     p.z=max(p.z,g.z-.012);
     dif.subVectors(p,g).clampLength(0,.041);p.copy(g).add(dif)
    }
   }
   basis.set(0,0,1);
   for(let k=0;k<=n;k++){
    dir.subVectors(pos[min(n,k+1)],pos[max(0,k-1)]).normalize();
    if(abs(dir.dot(basis))>.97)basis.set(1,0,0);
    across.crossVectors(dir,basis).normalize();basis.crossVectors(across,dir).normalize();
    for(let i=0;i<sides;i++){
     const angle=tau*i/sides,p=pos[k],j=k*sides+i,r=.00235*w;
     normal.copy(basis).multiplyScalar(cos(angle)).addScaledVector(across,sin(angle));
     normals.setXYZ(j,normal.x,normal.y,normal.z);
     coords.setXYZ(j,p.x+r*normal.x,p.y+r*normal.y,p.z+r*normal.z)
    }
   }
   coords.needsUpdate=normals.needsUpdate=true
  }
 }
 const leads=[cable(22),cable(22),cable(13)];
 balconySurface(wire);
 let lastCord=-1;
 const junction=vec(),speed=vec();
 function phones(left,right,t,u){
  const w=smooth(.19,1.16,u)-smooth(5.22,6.38,u);
  const clear=smooth(.04,1.13,u)-smooth(5.36,6.51,u);
  duet.lower(left,1,clear,true);duet.lower(right,-1,clear,true);
  const dt=clamp(t-lastCord,.0001,.08),reset=!wire.visible||t-lastCord>.12;
  lastCord=t;wire.visible=w>.04;if(!wire.visible)return;
  const l=left.arm1.getWorldPosition(vec()),r=right['arm-1'].getWorldPosition(vec());
  const mid=l.clone().lerp(r,.5).add(vec(0,-.032,.235));
  const dock=left.body.localToWorld(vec(.08,-.102,.2));
  const lift=smooth(1.42,2.47,u)-smooth(4.04,5.22,u);
  const rest=mid.clone().add(vec(-.026-.009*shared.air.value.x,-.218+.083*lift,.037));
  if(reset){junction.copy(rest);speed.set(0,0,0)}
  const sub=Math.ceil(dt*100),h=dt/sub;
  for(let i=0;i<sub;i++){
   speed.addScaledVector(rest.clone().sub(junction),98*h).multiplyScalar(Math.exp(-12*h));
   junction.addScaledVector(speed,h)
  }
  splitter.position.copy(junction);splitter.scale.setScalar(w);
  splitter.quaternion.setFromUnitVectors(axis,junction.clone().sub(dock).normalize());
  for(let i=0;i<2;i++){
   const s=i?1:-1,j=i?right:left,bud=buds[i],ear=j['ear'+s];
   const earQ=ear.getWorldQuaternion(new T.Quaternion());
   const socket=ear.localToWorld(vec(.055*s,.032,.056));
   const wear=smooth(1.33+i*.11,2.15+i*.11,u)-smooth(4.47-i*.1,5.31-i*.09,u);
   const grip=w*(1-smooth(2.18+i*.09,3.24+i*.05,u)+smooth(3.36,4.43-i*.09,u));
   const tip=mid.clone().add(vec(s*.169,.042+i*.017,.018)).lerp(socket,wear);
   const arc=sin(PI*wear);
   tip.x+=s*.145*arc;tip.z+=.084*arc;
   const q=eulerGrip(-2.17-.57*wear,-s*.38,-s*.32);
   const pinch=passingPinch(s);
   const palm=tip.clone().sub(pinch.clone().applyQuaternion(q)).add(vec(0,-.016,.008));
   duet.brush(j,s,palm,q,grip);passFingers(j,s,.52*grip);
   const seat=smooth(.78,1,wear);
   bud.position.copy(j['wrist'+s].localToWorld(pinch)).add(vec(0,.016,-.008)).lerp(socket,seat);
   bud.quaternion.copy(eulerGrip(-.12,-.32*s,-.14*s)).slerp(earQ,seat);
   bud.scale.setScalar(w);
   const plug=bud.localToWorld(vec(0,-.029,0));
   const near=plug.clone().add(vec(s*.035,-.112,.04));
   const shoulder=j['arm'+s].getWorldPosition(vec());
   const outside=shoulder.clone().add(vec(s*.038,-.045,wearWinterOutfit()?.304:.276));
   const far=junction.clone().add(vec(s*.093,.035,.023)).lerp(outside,wear);
   near.lerp(plug.clone().add(vec(s*.07,-.147,.188)),wear);
   leads[i](plug,near,far,junction,t,dt,w,reset)
  }
  leads[2](junction,junction.clone().add(vec(-.023,-.111,.036)),dock.clone().add(vec(.087,.044,.039)),dock,t,dt,w,reset)
 }

 const cups=new Map();
 function cup(g){
  if(cups.has(g))return cups.get(g);
  const i=g.I,C=[0xa05441,0x91ba77,0xf995aa,0x49b6cf,0xecc068,0x75444b][i];
  const o=group(['Cocoa','Matcha','Strawberry','Ramune','Lager','Coffee'][i]);
  if(i===3){
   cyl(o,C,0,-.012,0,.031,.108,.034);
   cyl(o,0x9cdbe0,0,.049,0,.019,.018,.031);
   cyl(o,0x60b8cc,0,.061,0,.023,.012,.018);
   bead(o,0xe2fffb,0,.038,.029,.009);
   cyl(o,white,0,-.009,0,.033,.045,.034)
  }else{
   cyl(o,C,0,0,0,.036,.121,.033);
   for(const s of [-1,1])cyl(o,s===1&&i<3?white:0xbab3ab,0,s*.061,0,s===1?.038:.034,.008);
   cyl(o,i<2?0x663f31:0xc4bcc0,0,.066,0,.031,.002);
   cyl(o,i===4?0x2c4663:white,0,0,0,.036,.045,.035);
   if(!i)piece(o,new T.TorusGeometry(.023,.006,4,8),C,-.038,0,0);
  }
  for(const s of [-1,1]){
   bead(o,i===3?0x3a92ce:i===4?gold:C,s*.006,0,.035,.009,.014,.002).rotation.z=-s*.43;
   box(o,white,.003,.037,.035,.031,.003,.002)
  }
  const dew=group('Condensation',o),steam=group('Steam',o);
  for(let k=0;k<6;k++){
   bead(dew,0xd9faff,.024*sin(4*k),-.053+.017*k,.034-.009*sin(4*k)**2,.002,.004,.002);
   const p=bead(steam,white,0,0,0,.004);p.material.transparent=true;p.material.depthWrite=false
  }
  balconySurface(o,{skip:[steam]});o.userData={dew,steam,weight:0};cups.set(g,o);return o
 }
 function drinks(g,dt,t,right){
  const j=g.resident.joints,i=g.I;
  if(!cups.has(g)&&prefs.propMode!==1)return;
  const o=cup(g),a=o.userData;
  
  const drinking=!right&&beer.can.visible&&prefs.propMode===1;
  const free=prefs.propMode===1&&(!motionGate.manual||right&&!handset.busy)&&!daily.sleeping&&!festival.active&&!duo.returning&&!study.busy&&!habits.busy&&!pet.zone&&!api.busy&&!shelter.moving&&(!right||duo.space>.95&&!duo.leaving);
  a.weight=clamp(a.weight+(free?dt*1.03:-dt*2.7),0,1);
  const w=smooth(0,1,a.weight);
  o.visible=drinking||w>.02&&prefs.propMode===1;
  if(!o.visible)return;
  if(drinking){
   o.position.copy(beer.can.position);o.quaternion.copy(beer.can.quaternion);beer.can.visible=false;
   o.scale.setScalar(1)
  }else{
   const s=right?-1:1;
   o.position.copy(j.body.localToWorld(vec(s*.111,j.arm1.position.y-.109+.007*sin(t*1.7+i),.245)));
   o.quaternion.copy(eulerGrip(-.035,1.05*s,.021*sin(t)));
   const {got,goal}=study.hold(j,s,'beaker',o.position,o.quaternion,w);
   o.position.add(got.sub(goal));
   const gripPos=j['wrist'+s].localToWorld(vec(-s*.013,-.06,.025));
   o.position.lerp(gripPos,1-smooth(.16,.96,w));o.scale.setScalar(smooth(.18,.54,w));
   wrapDigits(j,s,'beaker',o.position,o.quaternion,smooth(.25,.91,w))
  }
  a.steam.visible=wearWinterOutfit()&&[0,1,5].includes(i)&&!drinking;
  a.dew.visible=!wearWinterOutfit();
  if(a.steam.visible)a.steam.children.forEach((p,k)=>{
   const f=(t*.71+k/6)%1;
   p.position.set(.012*sin(t*3+4*f)-.034*f,.072+.098*f,.003);
   p.material.opacity=.36*(1-f);p.scale.setScalar(.004+.007*f)
  })
 }
 function visitor(g,dt,t){costume(g);drinks(g,dt,t,true)}
 function step(dt,t){
  const j=guest.resident.joints;
  costume(guest);
  for(const [g,o] of cups)if(g!==guest&&(!duo.visible||guests[duo.visitor]!==g)){o.visible=false;o.userData.weight=0}
  if(duo.action!=='phones')wire.visible=false;
  fete.visible=festival.occasion==='summer';
  if(fete.visible)lanterns.forEach((l,i)=>l.rotation.z=.09*shared.air.value.x+.048*sin(2.4*t+i*.41));
  autumn.visible=festival.occasion==='eve';
  if(autumn.visible){
   const boundary=side=>{
    const p=vec(side*.864,0,.5).unproject(cam).sub(cam.position);
    return cam.position.x+(railZ-cam.position.z)*p.x/p.z
   };
   const edge=boundary(1);
   jack.rotation.y=.51;
   flame.rotation.z=.13*shared.air.value.x+.062*sin(7.8*t)+.041*cos(12.6*t);
   flame.scale.y=1+.076*sin(9.7*t)+.044*sin(17*t);
   halo.material.opacity=.093*flame.scale.y;
   cake.position.set(edge,railY+.002,railZ);jack.position.set(boundary(-1),railY+.002,railZ)
  }
  const val=festival.occasion==='love';
  const id=val?(festival.preview?festival.previewAt:0):-1;
  if(id!==seen){seen=id;deadline=val?t+45:0}
  const available=(!daily.sleeping||festival.preview)&&!motionGate.manual&&!duo.returning&&!study.busy&&!habits.busy&&!pet.zone&&!shelter.moving;
  if(available&&deadline>t){giftAt=t;acceptedAt=Infinity;deadline=0}
  if(!val||motionGate.manual){
   if(val&&giftAt!==-Infinity&&acceptedAt===Infinity)deadline=t+45;
   giftAt=-Infinity
  }
  const age=min(acceptedAt,t)-giftAt,after=t-acceptedAt;
  if(api.busy||duo.action==='phones')hers.obj.visible=false;
  love.visible=api.busy&&age>.68&&acceptedAt===Infinity;
  if(api.busy){
   // Lift from beside the coat. Only the carrying hand locates the box.
   const lift=smooth(.62,1.99,age),out=smooth(1.8,3.1,age);
   const release=smooth(.14,1.67,after);
   const center=j.body.localToWorld(vec(.298-.238*lift-.036*out,
    j.arm1.position.y-.32+.185*lift+.099*out,.11+.133*lift+.094*out));
   center.y+=.005*sin(t*2);
   const oneHand=shelter.busy;
   love.rotation.set(.08+.21*out,.06,-.04+.022*sin(t*2));
   for(const s of oneHand?[1]:[1,-1]){
    const arm=(s===1?smooth(.02,.69,age):smooth(.95,2.01,age))*(1-release);
    const offset=vec((oneHand?.032:.066)*s,-.067,-.029);
    const goal=center.clone().add(offset);
    goal.x+=s*.032*smooth(0,.45,after);
    goal.y-=.045*smooth(.07,.7,after);
    const got=duet.brush(j,s,goal,eulerGrip(-2.1,-.28*s,-.65*s),arm);
    if(s===1)love.position.copy(got).sub(offset);
    passFingers(j,s,arm*(.38-.21*smooth(0,.4,after)))
   }
   j.head.rotation.z+=.066*out*(1-release);
   j.head.rotation.x+=(.069*lift-.119*out)*(1-release)+.092*sin(PI*smooth(.07,.95,after))
  }
  drinks(guest,dt,t,false)
 }
 balconySurface(love);balconySurface(cake,{skip:[flame]});
 for(const o of [autumn,wire,love,drops])o.visible=false;
 const api={step,visitor,phones,climate,shake,request:0,next:0,
  present:love,
  accept(){
   if(!love.visible)return;
   acceptedAt=elapsed;love.visible=false;

  },
  get busy(){return giftAt!==-Infinity&&elapsed-acceptedAt<1.69},
  available(){return duo.space>.99&&!duo.leaving&&!daily.sleeping&&!raining&&!shelter.busy&&!festival.active}
 };
 return api
})();

const baseTextures={...textures},baseMaterials={...materials},guests=[];
const fanOn=false,clamp=T.MathUtils.clamp;
let elapsed=0,guest,started=-50,transition=-1,hover=null;
function carriesAtRest(i){return !prefs.propMode&&i!==0&&i!==4}
// A request reserves the hands immediately. Its reach waits for the
// current owner to release them, including the last frames of a fade.
const motionGate={
 get manual(){return transition>=0||elapsed-started<12||handset.busy},
 get reserved(){return seaside.busy||this.manual||festival.active||focusClock.quiet||study.busy},
 get pairBlocked(){return this.reserved||shelter.moving||pet.zone||afterPat.phase},
 get canReachPhone(){return !habits.busy&&!festival.gathered&&!duo.returning&&!study.returning&&transition<0},
 get canStudy(){return !seaside.busy&&!festival.active&&transition<0&&elapsed-started>=12&&!duo.returning&&!habits.busy}
};
function prepareGuest(i){
 if(guests[i])return guests[i];
 const oldTextures=textures,oldMaterials=materials,oldParent=parent;
 try{
  parent=scene;textures={...baseTextures};materials={...baseMaterials};
  const g=createGuest(i);
  g.parka=festivalWardrobe(g,winterWear(g));g.rig=bindResident(g.resident,g.modelEdit.current,i);
  g.rig.mount();fitUniform(g);g.tailPose=balconyTail(g);detailPaint.attach(g);
  g.resident.root.visible=false;
  return guests[i]=g
 }finally{textures=oldTextures;materials=oldMaterials;parent=oldParent}
}
function change(i){
 duo.reset();
 pet.reset();habits.reset();shelter.reset();
 if(guest)guest.resident.root.visible=false;
 guest=prepareGuest(i);textures=guest.textures;materials=guest.materials;
 guest.resident.root.visible=true;guest.resident.joints.tail.visible=true;
 hamePod.equip(i===2);
 started=-50;beer.can.visible=false;hers.obj.visible=false;props.visible=true;
 for(const p of smoke)p.age=10;
 winterBreath.reset();
 data.fill(0);acc=0
}
change(prefs.character);
const cursorPos=new T.Vector2();
let tracked=false,lastMotion=-10;
function createAttention(){
 const targetGaze=new T.Vector2(),gaze=new T.Vector2(),follow=new T.Vector2();
 let next=0,until=0,dx=0,dy=0,who=-1;
 function aim(dt,x,y,g,allowed){
  const t=elapsed,still=t-lastMotion;
  const busy=!allowed||handset.progress||handset.handoff||pet.zone||pet.forGuest(g)?.response.phase||festival.active;
  const idle=!busy&&!stillView.matches&&(g!==guest||!habits.busy)&&!shelter.moving&&t-started>12&&transition<0;
  if(!idle||who!==g.I||still<.12){
   next=t+1.5+Math.random()*2;until=0;who=g.I
  }else if(t>=next){
   // A fixation lasts longer than the eye movement. Occasionally look past the camera.
   const far=Math.random()<.34,side=Math.random()<.5?-1:1;
   dx=side*(far?.55:.32);dy=far&&Math.random()<.45?-.58:0;
   until=t+(far?.96:.27)+Math.random()*.53;
   next=until+1.9+Math.random()*3.4
  }
  const focus=busy?0:
   (1-.91*smooth(1.25,4.4,still))*(daily.sleeping?.34:1);
  const glance=t<until;
  const ax=x*focus,ay=y*focus;
  targetGaze.set(clamp(ax+(glance?dx:0),-1,1),clamp(ay+(glance?dy:0),-1,1));
  const tail=pet.tailLook(g);
  targetGaze.x=mix(targetGaze.x,g===guest?-1:1,tail);
  targetGaze.y=mix(targetGaze.y,-.85,tail);
  gaze.lerp(targetGaze,1-Math.exp(-dt*(glance?21:15)));
  // The neck follows sustained attention, not every one-pixel eye flick.
  targetGaze.set(mix(ax,gaze.x,.16),mix(ay,gaze.y,.16));
  follow.lerp(targetGaze,1-Math.exp(-4.4*dt))
 }
 return {aim,gaze,follow}
}
const attention=createAttention(),visitorAttention=createAttention(),{gaze,follow}=attention;
function pointAt(e){
 hover=hit(e.clientX,e.clientY);
 canvas.style.cursor=hover?'pointer':'default';
 if(!tracked||cursorPos.distanceToSquared(mouse)>.000001)lastMotion=elapsed;
 cursorPos.copy(mouse);tracked=true
}
if(!detailPaint.studio)pet.bind();
// Touch releases are handled directly, even after a drag suppresses synthetic clicks.
canvas.onclick=e=>{
 if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents||pet.consume())return;
 useProp(e)
};
function useProp(e){
 pointAt(e);
 if(transition>=0)return;
 if(hover===seaside.present){seaside.accept();hover=null;canvas.style.cursor='default';return}
 if(hover===phone)handset.toggle()
}
function lookAtCursor(dt,g=guest,allowed=true){
 const head=g.resident.joints.head;
 const face=head.getWorldPosition(vec()).project(cam);
 const x=tracked?clamp((cursorPos.x-face.x)*1.44,-1,1):0;
 const y=tracked?clamp((cursorPos.y-face.y)*1.39,-1,1):0;
 const view=g===guest?attention:visitorAttention;
 view.aim(dt,x,y,g,allowed);
 return view
}
function faceTexture(turn,blink){
 if(blink)return textures.blink;
 const x=Math.round(gaze.x*2*(1-turn)),y=-Math.round(gaze.y*(1-turn));
 return gazeTexture(x,y)
}
function gazeTexture(x,y,owner=guest){
 const key='look'+x+'_'+y;
 if(!owner.eyes.has(key)){
  owner.resident.face(key,{...owner.modelEdit.current,gazeX:x,gazeY:y});
  owner.eyes.set(key,textures[key])
 }
 return owner.eyes.get(key)
}
// Solve the resting arm against the fixed rail in torso space, across the six heights.
const restAxis=vec(0,-1,0);
function brace(j,release){
 const arm=j.arm1,elbow=j.elbow1,wrist=j.wrist1;
 const gripWeight=carriesAtRest(guest.I)?1:release;
 // Keep the hand beside the phone as the shoulder moves outwards.
 const railX=mix(.059,.023,gripWeight)-mix(.254,.219,gripWeight)*duo.space-duo.offset*.13-.121*study.railSpace;
 const goal=j.body.worldToLocal(vec(railX,railY+.037+.075*release,-5.225+.32*release)).sub(arm.position);
 const a=.224*arm.scale.y,b=.164*arm.scale.y;
 const d=clamp(goal.length(),abs(a-b)+.0001,a+b-.0001),dir=goal.normalize();
 const x=(d*d+a*a-b*b)/(2*d),radius=Math.sqrt(max(0,a*a-x*x));
 // Intersect the elbow circle with the plane just above the handrail.
 const center=dir.clone().multiplyScalar(x);
 const up=vec(0,1,0).transformDirection(j.body.matrixWorld.clone().invert());
 const across=vec().crossVectors(dir,up).normalize();
 const rise=vec().crossVectors(across,dir).normalize();
 const h=j.body.localToWorld(center.clone().add(arm.position)).y;
 const target=railY+.066*release+([.05,.044,.055,.055,.065,.045][guest.I]);
 const dy=clamp((target-h)/max(.001,rise.dot(up)*guest.resident.root.scale.y),-radius,radius);
 const upper=center.addScaledVector(rise,dy).addScaledVector(across,-Math.sqrt(max(0,radius*radius-dy*dy)));
 const lower=dir.clone().multiplyScalar(d).sub(upper);
 arm.quaternion.setFromUnitVectors(restAxis,upper.normalize());
 elbow.quaternion.copy(forearmOrientation(guest.I,restAxis,arm.quaternion,lower.normalize())).premultiply(arm.quaternion.clone().invert());
 const q=arm.quaternion.clone().multiply(elbow.quaternion);
 wrist.quaternion.setFromUnitVectors(restAxis,vec(.96,-.22,.34).normalize()).premultiply(q.invert())
 wrist.rotateY(.79*gripWeight);
 if(duo.action==='train')easePalm(wrist,.78)
}
// The contact point between the thumb and finger block belongs to the braced hand.
const pinch=vec(-.019,-.066,.041);
function raise(j,grip,axis,amount){
 const arm=j.arm1,elbow=j.elbow1,wrist=j.wrist1;
 const xAxis=axis.clone(),yAxis=vec(.56,-.79,.23);
 const zAxis=vec().crossVectors(xAxis,yAxis).normalize();
 yAxis.crossVectors(zAxis,xAxis).normalize();
 const pose=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xAxis,yAxis,zAxis));
 const end=grip.clone().sub(pinch.clone().applyQuaternion(pose)).sub(arm.position);
 const dir=end.clone().normalize(),bend=vec(.74,-1,.82);
 bend.addScaledVector(dir,-dir.dot(bend)).normalize();
 const a=.224*arm.scale.y,b=.164*arm.scale.y,d=clamp(end.length(),abs(a-b)+.001,a+b-.001);
 const x=(d*d+a*a-b*b)/(2*d);
 const upper=dir.clone().multiplyScalar(x).addScaledVector(bend,Math.sqrt(max(0,a*a-x*x)));
 const lower=dir.multiplyScalar(d).sub(upper);
 const upperQ=new T.Quaternion().setFromUnitVectors(restAxis,upper.normalize());
 const lowerQ=forearmOrientation(guest.I,restAxis,upperQ,lower.normalize());
 arm.quaternion.slerp(upperQ,amount);
 elbow.quaternion.slerp(upperQ.clone().invert().multiply(lowerQ),amount);
 wrist.quaternion.slerp(lowerQ.invert().multiply(pose),amount);
 easePalm(wrist,.96)
}
// Emit smoke and breath only after the hands, props and shoulder contact settle.
const airCue={lips:vec(),direction:vec(),root:vec(),exhale:0};
function finishAir(dt){
 const j=guest.resident.joints;
 const {lips,direction,root,exhale}=airCue;
 lips.add(guest.resident.root.position).sub(root);
 drift(dt,exhale,lips,direction,elapsed);
 winterBreath.update(dt,elapsed,lips,j.head.matrixWorld,elapsed-started,exhale)
}
function animate(dt){
 const {resident,modelEdit,I}=guest,j=resident.joints,actor=resident.root;
 const t=elapsed,p=t-started;
 const drink=(prefs.propMode===1||I===4)&&p>=-2.25&&p<12?beer.motion(p,handset.shortSip):null;
 const turn=drink?drink.turn:smooth(.66,1.34,p)-smooth(10.65,11.33,p);
 const vaping=I===2;
 const size=prefs.propMode?0:(handset.single?1-smooth(.015,.195,handset.progress):1)*(vaping?1:carriesAtRest(I)?1-smooth(-2.25,-1.98,p)+smooth(-.99,-.82,p):smooth(-.99,-.82,p)-smooth(11.27,11.58,p));
 const release=smooth(-2,-1.3,p)-smooth(11.58,12,p);
 const lower=smooth(-1.42,-.94,p)-smooth(11.34,11.65,p);
 const inhale=p<5.5?p-1.21:p-6.19;
 const idle=habits.advance(j,dt,t,p);
 const lift=drink?drink.lift:idle.ring+smooth(0,.86,inhale)-smooth(1.6,2.52,inhale);
 const exhale=drink?0:smooth(1.86,2.22,inhale)-smooth(2.53,3.15,inhale);
 const glow=drink?0:smooth(.8,1.13,inhale)-smooth(1.49,1.98,inhale);
 const wide=smooth(.52,1.48,cam.aspect);
 const x=mix(mix(-.212,-.34,wide),-.244,festival.wide);
 const reading=smooth(.24,.94,handset.progress),reach=sin(PI*smooth(.01,.7,handset.progress));
 actor.position.set(x-duo.offset+.059*reach,0,mix(-4.979,-4.903,turn)+.054*shelter.near);
 const toward=Math.atan2(.02-x,-3.956-actor.position.z);
 actor.rotation.y=toward+mix(-.109,PI/4,turn);
 guest.rig.reset();
 resident.animate(t,dt,false);
 const breathe=sin(t*1.85);
 j.body.rotation.set(-.131*(1-turn)+.008*breathe,0,(-.071+.014*sin(t*1.16))*(1-turn)+.01,'YXZ');
 lookAtCursor(dt,guest,!study.occupied(guest)&&duo.watching<.1);
 const resting=-.068+.017*sin(t*1.64);
 j.head.rotation.set(mix(.174-follow.y*.143+.012*breathe,.04+lift*.075-.09*exhale,turn),
  mix(.109+follow.x*.268+.01*sin(t*.8),.025*sin(t*.64)-(I===2||I===4?.105:.045),turn),
  mix(resting,.037,turn),'YXZ');
 j['arm-1'].rotation.z=-.12+.022*breathe;
 const pulling=vaping?0:smooth(-2.25,-1.53,p)*(1-smooth(-.37,.88,p));
 j.head.rotation.x+=.18*reading+.19*reach+.23*pulling;
 j.head.rotation.y+=.28*reading+.43*reach-.17*pulling;
 j.body.rotation.x+=.067*pulling+.032*reading;
 j.body.rotation.y+=.11*reach-.071*pulling;
 j.body.rotation.z-=.1*reach-.051*pulling;
 j.arm1.position.y+=.019*reach+.011*reading;
 j["arm-1"].position.y+=.016*pulling;
 if(drink){
  const {shoulder,pause,settle,tilt,swallows}=drink;
  j.head.rotation.x+=.085*pause+.102*settle-.075*lift-tilt;
  j.head.rotation.y-=.068*pause+.048*settle;
  j.head.rotation.z-=.071*shoulder+.046*pause;
  j.body.rotation.x+=.034*settle-.084*shoulder;
  j.body.rotation.z-=.037*shoulder;
  j[beer.oneHand?'arm1':'arm-1'].position.y+=.022*shoulder-.007*settle+.002*swallows
 }
 if(!handset.single&&carriesAtRest(I)&&handset.handoff){
  const u=handset.handoff;
  const glance=smooth(0,.34,u)-smooth(.55,.92,u);
  const shift=smooth(.035,.43,u)-smooth(.60,1,u);
  j.head.rotation.x+=.23*glance;
  j.head.rotation.y+=.085*glance;
  j.head.rotation.z-=.046*glance;
  j.body.rotation.x+=.065*shift;
  j.body.rotation.y-=.075*shift;
  j.body.rotation.z+=.046*shift;
  j.arm1.position.y+=.017*shift;
  j['arm-1'].position.y+=.013*(smooth(.1,.46,u)-smooth(.55,.98,u))
 }
 festival.focus(j,t);
 pet.pose(dt,t,lift);
 habits.pose(j,idle,t,dt);
 pet.tailReaction(j,turn,lift);
 duo.focus(j);if(duo.action==='hug')guest.tailPose(habits.tailTime,0,pet.motion.press,j.tail.rotation.y-.37*sin(t*1.1),pet.motion.tail);
 shelter.pose(j,t);
 study.pose(guest,t);
 guest.rig.pose(t,dt,follow.x*(1-turn),turn,lift,pet.motion.press);
 christmas.dress(guest,t,dt);
 afterPat.updateHeart(t,j.head);
 const blink=drink?.closed||glow>.84||t%6.8>6.64||t%6.8>2.88&&t%6.8<3.01;
 materials.awake.uniforms.tex.value=pet.face()||festival.face(blink)||duo.face(blink)||study.face(guest,blink)||habits.face(idle,blink)||faceTexture(turn,blink);
 if(drink)brace(j,0);else if(lower<1)brace(j,release);
 relaxDigits(j,1);relaxDigits(j,-1);
 beer.can.visible=false;
 habits.arms(j,idle);
 festival.arms(j);
 shelter.grip(j,t);
 useHandset(j,t);
 if(drink){
  hers.obj.visible=pack.visible=lighter.visible=fire.visible=false;
  const lips=j.head.localToWorld(vec(-.008,-.108-.005*modelEdit.current.mouthY,.144));
  beer.pose(j,t,p,drink,lips);
  airCue.lips.copy(lips);airCue.root.copy(actor.position);airCue.exhale=0;
  return
 }
 const trade=passSmoke(j,t);
 if(handset.progress>0&&handset.progress<.54)clearScreen(j,handset.progress);
 hers.obj.visible=size>0;
 hers.obj.scale.setScalar(size);
 j.head.updateMatrix();
 const mouth=vec(.003,-.096-.005*modelEdit.current.mouthY,.15).applyMatrix4(j.head.matrix);
 if(hers.obj.visible||lower>0){
  const dir=vec(.21,-.18,1).normalize().applyQuaternion(j.head.quaternion);
  const easeDown=sin(PI*lift);
  const grip=vec(.201+.02*sin(t*1.47)+.043*easeDown,j.arm1.position.y-.088+.015*sin(t*2)+.021*easeDown,.278+.017*cos(t*1.24)+.046*easeDown).lerp(mouth.clone().addScaledVector(dir,.033),lift);
  const axis=vec(.31+.09*sin(t*1.18),.34+.073*sin(t*1.5),.89).normalize().lerp(dir,lift).normalize();
  if(idle.ring)habits.vape(j,mouth,axis,idle.ring);
  if(lower>0)raise(j,grip,axis,lower);
  if(lift>0&&!idle.ring){
   // Correct for scaled upper-arm bones without separating the filter from the hand.
   const target=grip.clone();
   for(let k=0;k<3;k++){
    const local=j.body.worldToLocal(j.wrist1.localToWorld(pinch.clone()));
    target.add(grip).sub(local);
    raise(j,target,axis,1)
   }
  }
  const contact=j.wrist1.localToWorld(carriesAtRest(I)?passingPinch(1):pinch.clone());
  if(trade)contact.lerp(j["wrist-1"].localToWorld(passingPinch(-1)),trade);
  const worldAxis=transferAxis(t).lerp(axis.transformDirection(j.body.matrixWorld),max(lower,idle.ring)).normalize();
  habits.axis(idle,worldAxis);
  if(!handset.single&&carriesAtRest(I)&&handset.handoff){
   const u=handset.handoff;
   contact.addScaledVector(worldAxis,.019*(2*trade-1)*(smooth(.30,.45,u)-smooth(.56,.79,u)))
  }
  hers.obj.quaternion.setFromUnitVectors(forward,worldAxis);
  hers.obj.position.copy(contact).addScaledVector(worldAxis,-.033*size).lerp(j.body.localToWorld(mouth.clone()),smooth(.93,1,lift));
  if(vaping)hamePod.update(max(glow,idle.ring));
  else hers.light(.14+.035*sin(t*8)+.021*cos(t*17)+.83*glow)
 }
 if(vaping)pack.visible=lighter.visible=fire.visible=false;
 else if(!prefs.propMode)pocketAction(j,p);else pack.visible=lighter.visible=fire.visible=false;
 const lips=j.body.localToWorld(mouth);
 habits.finish(idle,j,lips);
 study.arms(guest,t);
 airCue.lips.copy(lips);airCue.root.copy(actor.position);airCue.exhale=exhale;
 airCue.direction.set(-.21,.07,1).transformDirection(j.head.matrixWorld);
}
if(!detailPaint.studio)setupAudio();
window.onkeydown=e=>{if(e.code==='KeyM'&&!e.repeat&&audio){enabled=!enabled;prefs.muted=!enabled;preferences.save();master.gain.setTargetAtTime(enabled?.62:0,audio.currentTime,.05);unlockAudio()}};
let last=0;
function tick(ms){
 requestAnimationFrame(tick);if(ms-last<23)return;
 const dt=min(.077,(ms-last)*.001);last=ms;elapsed+=dt;
 if(transition>=0){
  const prev=transition;transition+=dt;
  if(prev<.21&&transition>=.21)change(prefs.character);
  canvas.style.opacity=String(1-smooth(0,.21,transition)+smooth(.21,.53,transition));
  if(transition>=.53)transition=-1
 }
 daily.sync(dt);windField.advance(dt,elapsed);
 festival.calendar(elapsed);
 shelter.advance(dt,elapsed);moveView(dt);
 if(shelter.busy)shelter.frame();
 focusClock.update();
 duo.advance(dt,elapsed);
 festival.seat(dt,elapsed);
 framing.apply(dt);
 shared.time.value=elapsed;updateTime(dt,elapsed);christmas.fly(dt,elapsed);updateStreet(elapsed);outdoorAudio(elapsed);
 handset.advance(dt);study.advance(dt,elapsed);animate(dt);weather(dt,elapsed);seasons.update(dt,elapsed);duo.friends(dt,elapsed);seaside.step(dt,elapsed);finishAir(dt);guest.rig.solve();guest.rig.skin();photoLooks.update(dt,elapsed);festival.friends(dt,elapsed);festival.draw(dt,elapsed);handset.display(dt)
}

if(!detailPaint.studio){
 const initialLayer=detailPaint.sheets.get(guest.I)?.ready;
 if(initialLayer)initialLayer.catch(console.error).then(()=>requestAnimationFrame(tick));
 else requestAnimationFrame(tick)
}

