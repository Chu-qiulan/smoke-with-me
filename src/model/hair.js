'use strict';
// Deform only display copies. The editor, saved vertex offsets and GLB keep the rest pose.
const hairMotion=typeof extraCast!=='undefined'&&extraCast?{reset(){},draw(){render()}}:(()=>{
 const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
 const sections=Array.from({length:3},()=>({bend:0,speed:0,sway:0,drift:0}));
 let copies=[],lastYaw=0,lastPitch=0;
 function reset(){
  for(const {geo} of copies)geo.dispose();
  copies=[];
  for(const s of sections)s.bend=s.speed=s.sway=s.drift=0
 }
 function prepare(head){
  lastYaw=head.y;lastPitch=head.x;
  for(const s of modelEdit.surfaces){
   if(s.node!=='head')continue;
   const indices=[];
   for(let k=0;k<s.ids.length;k++){
    if(modelEdit.points[s.ids[k]].part!=='发型')continue;
    const x=s.position.getX(k),y=s.position.getY(k),z=s.position.getZ(k);
    // Weights depend only on the rest point, even at split UV seams.
    const fringe=smooth(.045,.16,z)*(1-smooth(.08,.145,abs(x)));
    const length=max(0,.105-y),tips=smooth(.012,.27,length);
    const lever=min(.395,length)*(.18+.82*tips)*(1-.85*fringe);
    const tuft=smooth(.21,.31,y)*.058;
    // The cap sits almost flush against the scalp. Comb the outer locks,
    // tapering to zero at their roots so the scalp stays covered.
    const crown=smooth(.015,.095,y)*(1-smooth(.104,.18,y))*smooth(.124,.171,Math.hypot(x,z));
    if(lever+tuft+crown>0)indices.push({k,x,y,z,crown,reach:lever+tuft,
     lag:smooth(.28,.74,length),side:smooth(-.15,.15,x),lift:smooth(-.03,.2,-z)})
   }
   if(!indices.length)continue;
   const geo=s.geo.clone();
   geo.attributes.position.setUsage(T.DynamicDrawUsage);
   geo.attributes.normal.setUsage(T.DynamicDrawUsage);
   copies.push({s,geo,indices})
  }
 }
 function gust(time){
  return .67+.29*sin(time*2.31)+.2*sin(time*4.07+.9)+.13*cos(time*6.7)
 }
 function draw(dt,time,outside,pet){
  const head=resident.joints.head.rotation;
  if(!copies.length)prepare(head);
  const wind=outside*gust(time),room=(fanOn?.1:.038)*(1-outside);
  const turn=T.MathUtils.clamp((head.y-lastYaw)/max(.005,dt),-1.5,1.5);
  const nod=T.MathUtils.clamp((head.x-lastPitch)/max(.005,dt),-1,1);
  lastYaw=head.y;lastPitch=head.x;
  // Two side springs pull the slower ends of long hair. Substep at low frame rates.
  const steps=max(1,Math.ceil(dt*120)),h=dt/steps;
  for(let step=0;step<steps;step++){
   for(let i=0;i<3;i++){
    const s=sections[i],end=i===2,f=end?7:12+i*2;
    const target=end?(sections[0].bend+sections[1].bend)*.56:
     wind*(.225+.052*sin(5*time+i*2))+room*sin(time*2.8+i)*.47+.061*nod;
    const lateral=end?(sections[0].sway+sections[1].sway)*.57:
     (outside*.088+room*.45)*cos(time*3.3+i)+turn*.075+(pet?.sweep||0)*.17;
    s.speed+=h*(f*f*(target-s.bend)-1.34*f*s.speed);
    s.drift+=h*(f*f*(lateral-s.sway)-1.34*f*s.drift);
    s.bend+=s.speed*h;s.sway+=s.drift*h
   }
  }
  const [a,b,c]=sections;
  for(const {geo,s,indices} of copies){
   const {position,normal}=geo.attributes;
   for(const {k,x,y,z,crown,reach,lag,side,lift} of indices){
    const bend=(a.bend*(1-side)+b.bend*side)*(1-lag)+lag*c.bend;
    const sway=(a.sway*(1-side)+b.sway*side)*(1-lag)+lag*c.sway;
    const up=bend*(.12+lift*.42)+.5*(bend*bend+sway*sway);
    const touch=pet?.press?crown*pet.press*(1-.78*Math.abs(side-(pet.side+1)*.5)):0;
    position.setXYZ(k,x+reach*sway+touch*.014*(pet?.sweep||0),y+reach*up-touch*.005,z-reach*bend+touch*.003);
    const ny=s.normal.getY(k),nz=s.normal.getZ(k),angle=reach*bend*2.5;
    normal.setXYZ(k,s.normal.getX(k),ny-nz*angle,nz+ny*angle)
   }
   position.needsUpdate=normal.needsUpdate=true;
   s.obj.geometry=geo
  }
  try{render()}finally{for(const {s} of copies)s.obj.geometry=s.geo}
 }
 return {draw,reset,gust}
})();
