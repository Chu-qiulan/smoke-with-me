
'use strict';
// アルねこ uses the same phone cue and timeline as the others.
const beer=(()=>{
 const can=new T.Group(),tab=new T.Group(),metals=[];
 can.name='アルねこ · 啤酒';can.visible=false;scene.add(can);
 const label=paint('lager',128,64,'#e6ab3a',(r,d,letter)=>{
  for(const y of [0,54]){
   r(0,y,128,10,'#e1a338');r(0,y+3,128,4,'#943239');
   r(0,y+2,128,1,'#ffec9d')
  }
  r(0,10,128,44,'#fff1ca');
  for(const x of [32,96]){
   d(x,23,11,'#e3a943');d(x,23,9,'#ae3436');
   for(const [i,w] of [1,1,3,3,13,11,9,7,9,9,9].entries())r(x-(w-1)/2,17+i,w,1,'#ffedac');
   r(x-1,26,3,2,'#ae3436');r(x-2,27,5,1,'#ae3436');
   letter('BEER',x-19,45,14,'#25203b','serif');
   r(x-13,48,26,1,'#c27a26')
  }
  for(let x=0;x<128;x++){
   const l=cos((x+6)*tau/64);
   if(l<0)r(x,0,1,64,'rgba(64,26,53,'+(-l*.26)+')');
   if(l>.83)r(x,0,1,64,'rgba(255,255,234,'+((l-.83)*2.2)+')')
  }
 });
 function band(y,a,b,h,color,map=null){
  const material=new T.MeshBasicMaterial({color,map});
  const obj=new T.Mesh(new T.CylinderGeometry(a,b,h,12),material);
  can.add(obj);obj.position.y=y;metals.push([material,material.color.clone()]);return obj
 }
 label.offset.x=.285;
 const barrel=band(0,.035,.035,.107,0xffffff,label);
 for(const s of [-1,1]){
  band(.057*s,s>0?.030:.035,s>0?.035:.030,.008,0xb9b1ae);
  band(.062*s,.031,.031,.004,0xffecd3);
  band(.064*s,.028,.028,.001,0x968c91)
 }
 const hole=band(.065,.009,.009,.001,0x372132);
 hole.position.z=-.016;hole.scale.z=1.25;
 can.add(tab);tab.position.y=.066;
 for(const x of [-.006,.006])part(tab,x,0,.009,.004,.002,.018,0xfff2da);
 part(tab,0,0,.018,.012,.002,.004,0xfff2da);
 part(tab,0,0,.002,.012,.002,.005,0xd2cbd0);
 const shade=new T.Color();
 // Coordinates in the can frame, in metres. The inner arcs clear the can
 // even along the straight chords between the four low-poly hand sections.
 const wrap=[],hook=[];
 function roll(a,inner,outer,y,h){
  for(const [r,v] of [[inner,1],[outer-.004,1],[outer,0],[outer-.004,-1],[inner,-1],[inner,0]])
   wrap.push(vec(sin(a)*r,y+v*h,cos(a)*r))
 }
 roll(-2.42,.066,.108,-.022,.022);
 roll(-1.86,.040,.064,-.013,.031);
 roll(-1.02,.040,.058,-.009,.029);
 roll(-.39,.037,.051,-.007,.024);
 // Thumb comes across the far side from the upper edge of the palm.
 wrap.push(vec(-.021,.032,-.057),vec(-.019,.011,-.037),vec(-.028,.006,-.04),vec(-.034,.024,-.062),
  vec(.014,.027,-.048),vec(.015,.009,-.036),vec(.008,.006,-.036),vec(.006,.023,-.054));
 const holdPivot=vec(-.058,-.022,-.065);
 const holdRot=eulerGrip(-PI/2,-.85,0);
 // Under the canopy, use the free hand and an already open can.
 const mirrored=v=>vec(-v.x,v.y,v.z);
 const rightWrap=wrap.map(mirrored),rightPivot=mirrored(holdPivot);
 const rightRot=eulerGrip(-PI/2,.85,0);
 const hookPivot=vec(.112,.086,.011),hookRot=eulerGrip(0,0,-PI/2);
 // Roll the free hand flat over the lid. Bend the tip down to the ring.
 for(const [x,y,h,w] of [[.123,.086,.02,.023],[.064,.101,.018,.030],[.023,.093,.013,.025],[.003,.0765,.009,.019]]){
  for(const [a,b] of [[-.65,1],[.65,1],[1,0],[.65,-1],[-.65,-1],[-1,0]])
   hook.push(vec(x,y-a*h,.011+b*w))
 }
 hook.push(vec(.082,.091,.060),vec(.062,.083,.047),vec(.062,.069,.046),vec(.081,.073,.057),
  vec(.049,.082,.059),vec(.043,.078,.042),vec(.046,.066,.042),vec(.052,.068,.057));
 function fit(j,s,shape,pivot,q,weight,pull=0){
  if(weight<=0)return;
  const o=handMesh(j,s),{source,map}=o.userData.restGrip;
  o.updateWorldMatrix(true,false);
  const inv=o.matrixWorld.clone().invert();
  const wrist=j['wrist'+s].getWorldPosition(vec());
  const pts=shape.map((point,i)=>{
   const v=point.clone().sub(pivot);
   if(pull&&i>=12&&i<24){
    const bend=pull*(i>=18?1:.54);
    v.y+=.0166*bend;v.z-=.008*bend
   }
   return v.applyQuaternion(q).add(wrist).applyMatrix4(inv)
  });
  const pos=o.geometry.attributes.position,tmp=vec();
  for(let k=0;k<map.length;k++)tmp.fromBufferAttribute(source,k).lerp(pts[map[k]],weight).toArray(pos.array,k*3);
  pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();
  o.userData.restGrip.changed=true
 }
 function motion(p,short=false){
  const sip=(a,b,c,d)=>smooth(a,b,p)-smooth(c,d,p);
  const first=sip(.82,1.96,3.78,4.83),last=sip(5.22,6.1,9.32,10.52);
  const lift=first+last;
  // Wrist follows the lift, chin follows the rim. The last swallow lingers.
  const roll=sip(1.13,2.02,3.78,4.55)+sip(5.46,6.14,9.32,10.16);
  const swallows=[2.44,3.34,6.64,7.82,8.96].reduce((n,c)=>n+sin(PI*smooth(c-.18,c+.26,p)),0);
  const tilt=sip(1.42,2.24,3.9,4.65)*(.17+.172*smooth(2.34,3.63,p))
   +sip(5.77,6.55,9.48,10.36)*(.23+.445*smooth(6.35,9.15,p))+.031*swallows;
  const turn=sip(.15,1.64,10.05,11.73);
  const shoulder=sip(.62,1.88,3.95,4.93)+sip(5.06,6.02,9.41,10.79);
  const pause=sip(3.76,4.93,5.12,6.14),settle=sip(9.5,10.32,10.44,11.65);
  if(short)return {turn,lift:0,roll:0,tilt:0,swallows:0,shoulder:0,pause:1-smooth(10.05,10.72,p),settle,closed:false};
  return {turn,lift,roll,tilt,swallows,shoulder,pause,settle,closed:(p>2.06&&p<3.81)||(p>6.23&&p<9.67)}
 }
 function pose(j,t,p,m,lips){
  const {lift,roll,swallows,pause}=m;
  const single=beer.oneHand,side=single?1:-1;
  const opening=single?0:smooth(-1.78,-1.07,p)-smooth(-.03,.81,p);
  const pull=smooth(-.75,-.49,p)-smooth(-.43,-.17,p);
  const bring=smooth(-1.94,-.99,p)-smooth(10.4,11.48,p);
  const grip=smooth(-2.25,-1.93,p)-smooth(11.48,11.96,p);
  const at=(x,y,z)=>j.body.localToWorld(vec(-side*x,j['arm'+side].position.y+y,z));
  const body=j.body.getWorldQuaternion(new T.Quaternion());
  const sway=.008*sin(2*t);
  const high=at(-.101+sway,.009+sway-.023*pause,.249+.016*pause);
  const center=at(-.148,-.285,.237).lerp(high,bring).lerp(at(-.051,-.024-.004*pull,.235),opening);
  const q=body.clone().multiply(eulerGrip(-.076-.12*pause+.82*(1-bring),.07+.09*pause,.12-.12*opening-.05*pause-.45*(1-bring)));
  const tip=j.head.getWorldQuaternion(new T.Quaternion()).multiply(eulerGrip(-1.155-.045*swallows-.11*smooth(7.7,9.25,p),0,.035));
  q.slerp(tip,roll);
  const rim=vec(0,.064,-.029).applyQuaternion(q);
  center.lerp(lips.clone().sub(rim),lift);
  center.addScaledVector(vec(-.026,.011,.045).applyQuaternion(body),sin(PI*lift));
  const pivot=single?rightPivot:holdPivot;
  const offset=pivot.clone().applyQuaternion(q);
  const wrist=reachWorld(j,side,center.clone().add(offset),q.clone().multiply(single?rightRot:holdRot),grip);
  center.copy(wrist).sub(offset);
  fit(j,side,single?rightWrap:wrap,pivot,q,grip);
  can.visible=p>=-1.93&&p<11.48;
  can.position.copy(center);can.quaternion.copy(q);
  
  tab.rotation.x=single?-.15:-.96*pull;hole.visible=single||p>-.63;
  shade.setRGB(1-.56*twilight,1-.46*twilight,1-.30*twilight);
  for(const [mat,col] of metals)mat.color.copy(col).multiply(shade);
  const touch=smooth(-2.13,-.82,p)-smooth(-.112,1.08,p);
  if(!single&&touch>0){
   const start=j.wrist1.getWorldPosition(vec());
   const goal=hookPivot.clone().applyQuaternion(q).add(center);
   // Turn the palm across the rail before the fingers fold toward the lid.
   const arc=q.clone().multiply(eulerGrip(.22,1.44,0)).multiply(hookRot);
   const hand=j.wrist1.getWorldQuaternion(new T.Quaternion())
    .slerp(arc,smooth(.03,.56,touch)).slerp(q.clone().multiply(hookRot),smooth(.37,.89,touch));
   const wrist=start.lerp(goal,touch);
   wrist.addScaledVector(vec(.097,.017,.165).applyQuaternion(q),sin(PI*touch));
   reachWorld(j,1,wrist,hand,smooth(0,.5,touch));
   fit(j,1,hook,hookPivot,q,smooth(.58,.91,touch),pull)
  }
 }
 // Keep the lid and rolled edges rigid. Only the thin aluminium wall buckles.
 const straight=barrel.geometry,creased=new T.CylinderGeometry(.035,.035,.107,12,6);
 const source=creased.attributes.position.clone();
 const crushed=wrap.map(p=>{
  const v=p.clone();
  if(v.x>-.039){v.z*=.76;v.x*=.88}
  return v
 });
 function resetCan(){
  barrel.geometry=straight;can.scale.y=1;can.visible=false
 }
 function idle(j,k,u,w){
  const squeeze=k==='crush'?smooth(1.25,1.43,u)*.63+smooth(1.76,1.99,u)*.37:0;
  const wave=k==='shake'?sin(u*14.3)*(smooth(.71,1.2,u)-smooth(2.51,3.08,u)):0;
  const center=j.body.localToWorld(vec(-.083+.027*wave,j['arm-1'].position.y+.084+.024*wave,.26));
  const q=j.body.getWorldQuaternion(new T.Quaternion()).multiply(eulerGrip(-.14+.094*wave,.19,.17+.34*wave+.11*squeeze));
  const offset=holdPivot.clone().applyQuaternion(q);
  const wrist=reachWorld(j,-1,center.add(offset),q.clone().multiply(holdRot),w);
  can.position.copy(wrist).sub(offset);can.quaternion.copy(q);
  can.visible=w>.035;can.scale.y=1-.19*squeeze;
  tab.rotation.x=-.15;hole.visible=true;
  shade.setRGB(1-.56*twilight,1-.46*twilight,1-.30*twilight);
  for(const [mat,col] of metals)mat.color.copy(col).multiply(shade);
  if(squeeze){
   barrel.geometry=creased;
   const pos=creased.attributes.position;
   for(let i=0;i<pos.count;i++){
    const x=source.getX(i),y=source.getY(i),z=source.getZ(i);
    const a=Math.atan2(z,x),fold=squeeze*(1-smooth(.011,.052,abs(y)));
    pos.setXYZ(i,x*(1-fold*(.25+.19*sin(3*a+72*y))),y+.009*fold*cos(2*a),z*(1-.57*fold))
   }
   pos.needsUpdate=true
  }
  const fingers=squeeze?wrap.map((v,i)=>v.clone().lerp(crushed[i],squeeze)):wrap;
  fit(j,-1,fingers,holdPivot,q,w)
 }
 function toast(j,s,prop,center,q,w,reach=reachWorld){
  const pivot=s===1?rightPivot:holdPivot;
  const offset=pivot.clone().applyQuaternion(q);
  const wrist=reach(j,s,center.clone().add(offset),q.clone().multiply(s===1?rightRot:holdRot),w);
  prop.position.copy(wrist).sub(offset);prop.quaternion.copy(q);
  fit(j,s,s===1?rightWrap:wrap,pivot,q,w)
 }
 return {can,motion,pose,idle,resetCan,toast,oneHand:false}
})();

