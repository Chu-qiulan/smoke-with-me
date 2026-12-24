'use strict';
// Append new surfaces after all original buffers so saved point and triangle IDs stay stable.
function addNeckAndShoulders(j,surfaces){
 const ring=(n,y,w,d,z=0,x=0)=>Array.from({length:n},(_,i)=>{
  const a=2*Math.PI*i/n;return [x+w*Math.sin(a),y,z+d*Math.cos(a)]
 });
 function build(node,tex,color,draw){
  const pos=[],uv=[],ink=[];
  function tri(...points){
   for(const p of points){
    pos.push(...p);uv.push(.5+p[0]*3,.5+p[1]*2%1);
    ink.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255,-3)
   }
  }
  // Walk both contours by angle. The neck has ten sides and the collar twelve.
  function join(a,b){
   let i=0,k=0;
   while(i<a.length||k<b.length){
    const p=a[i%a.length],q=b[k%b.length];
    if((i+1)*b.length<=(k+1)*a.length)tri(p,q,a[++i%a.length]);
    else tri(p,q,b[++k%b.length])
   }
  }
  function cap(a,center){a.forEach((p,i)=>tri(center,p,a[(i+1)%a.length]))}
  draw(join,cap);
  const geo=new T.BufferGeometry();
  for(const [name,arr,size] of [['position',pos,3],['ink',ink,4],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
  geo.computeVertexNormals();
  const obj=new T.Mesh(geo,materials[tex]);j[node].add(obj);
  const {position,normal,ink:tint}=geo.attributes;
  surfaces.push({obj,geo,tex,node,position,normal,ink:tint,p:position.array.slice(),n:normal.array.slice(),c:tint.array.slice(),extra:true})
 }
 const inner=ring(12,.441,.059,.059),collar=ring(12,.433,.063,.063);
 build('body','plain',0xffd5ac,(join,cap)=>{
  const crown=ring(10,.564,.049,.052,-.003);
  cap(crown,[0,.57,-.003]);join(crown,ring(10,.51,.052,.055));
  join(ring(10,.388,.066,.068),inner)
 });
 build('body','tee',0xf3f2e9,join=>{
  join(inner,collar);
  if(I===3)join(inner,ring(10,.466,.077,.077))
 });
 for(const sign of [-1,1])build('arm'+sign,'tee',0xffffff,(join,cap)=>{
  const edge=I===1?ring(6,.036,.052,.064):ring(10,.045,.051,.052);
  const mid=ring(edge.length,.052,.032,.038,0,-sign*.012);
  join(mid,edge);cap(mid,[-sign*.022,.057,0])
 })
}

