
'use strict';
// In the balcony shot the camera crops at hip level. Bend the tail out beside
// the free arm, behind the sleeve but in front of the top rail. Keep the
// editor mesh, saved parameters, and export rig independent of this pose.
function balconyTail(g){
 const {root,joints:j}=g.resident,tail=j.tail,mesh=tail.children[0];
 const {ink}=mesh.geometry.attributes;
 const sides=6,n=16,count=n*sides,geo=new T.BufferGeometry();
 const p=new T.BufferAttribute(new Float32Array(count*3),3);
 const tint=new T.BufferAttribute(new Float32Array(count*4),4);
 const radius=[.025,.026,.025,.034,.037,.026][g.I];
 const length=clamp(.61+.11*tail.scale.y,.70,.77);
 const knots=Array.from({length:n},()=>vec()),index=[];
 for(let i=0;i<n;i++)for(let k=0;k<sides;k++){
  const a=i*sides+k,b=i*sides+(k+1)%sides;
  if(i<n-1)index.push(a,b,a+sides,b,b+sides,a+sides);
  const shade=.9+.1*smooth(.04,.91,i/(n-1));
  tint.setXYZW(a,ink.getX(0)*shade,ink.getY(0)*shade,ink.getZ(0)*shade,ink.getW(0))
 }
 geo.setIndex(index);geo.setAttribute('position',p);geo.setAttribute('ink',tint);
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2));
 mesh.geometry=geo;
 const tangent=vec(),cross=vec(),depth=vec(),back=vec(0,0,1),offset=vec();
 const phaseOffset=[1.4,3.2,.65,4.6,2.1,0][g.I];
 return (phase,nap,press,touch,stroke=0,mirror=false)=>{
  const scale=root.scale.y*tail.scale.y;
  const base=tail.getWorldPosition(offset);
  const a=phase+phaseOffset;
  const strength=1-.72*nap;
  const lean=sin(a)*.21*strength;
  const twitch=sin(3.4*a)*(.12+.16*press)*strength+touch;
  // The two-person camera already pulls back on narrow screens.
  const narrow=mirror?0:(1-smooth(1.33,1.63,cam.aspect))*(.55+.45*smooth(.68,1.3,cam.aspect));
  // Keep a curved silhouette during turns without swinging through the rail.
  tail.rotation.set(0,-root.rotation.y,0);
  knots[0].set(0,0,0);
  const step=(length-.032)/(n-3);
  for(let i=1;i<n;i++){
   const u=min(1,(i-.5)*step/length),follow=sin(a-1.47*u);
   const curl=smooth(.68,1,u);
   let bend=-.125+1.69*smooth(.18,.74,u)+.87*curl+
    .226*narrow+.13*nap+(.235*follow+.17*lean)*smooth(.1,.8,u)*strength+
    curl*(.47*sin(1.6*a-1)+twitch)*strength+
    stroke*(.22*smooth(.35,.73,u)+.78*curl);
   // Leave the tip outside the visitor's hanging sleeve during a stroke.
   if(mirror&&bend>1.65)bend=1.65+.45*Math.tanh((bend-1.65)/.45);
   const z=(-5.117-base.z+.029*sin(a-1.7*u)*strength)*smooth(0,.48,u);
   const len=i===n-1?.01:i===n-2?.022:step;
   const prev=knots[i-1],d=Math.sqrt(max(0,len*len-(z-prev.z)**2));
   // Mirror the centre line before rebuilding the frame so face winding,
   // outward normals and the painted mesh's vertex order stay consistent.
   knots[i].set(prev.x+(mirror?d:-d)*cos(bend),prev.y+d*sin(bend),z)
  }
  // Sweep a polygonal section along the centre line; the final ring closes the tip.
  for(let i=0;i<n;i++){
   tangent.subVectors(knots[min(n-1,i+1)],knots[max(0,i-1)]).normalize();
   cross.crossVectors(back,tangent).normalize();depth.crossVectors(tangent,cross);
   const u=i/(n-1);
   const r=radius*(.85+.2*smooth(.19,.67,u))*(i===n-1?0:i===n-2?.74:1);
   for(let k=0;k<sides;k++){
    const theta=k*tau/sides;
    offset.copy(knots[i]).addScaledVector(cross,r*cos(theta)).addScaledVector(depth,r*sin(theta));
    p.setXYZ(i*sides+k,offset.x/scale,offset.y/scale,offset.z/scale)
   }
  }
  p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 }
}
// The uniform is a full sleeve. Exclude the covered arm triangles, which
// share a material with the white cuff, without renumbering editable points.
function fitUniform(g){
 if(g.I!==0)return;
 for(const s of [-1,1]){
  const joint=g.resident.joints['elbow'+s];
  const panel=joint.children.find(o=>o.isMesh&&o.material===g.materials.plain);
  const geo=panel.geometry,pos=geo.attributes.position,cuff=[];
  for(let i=0;i<pos.count;i+=3){
   if(max(pos.getY(i),pos.getY(i+1),pos.getY(i+2))<-.13)cuff.push(i,i+1,i+2)
  }
  geo.setIndex(cuff)
 }
}

