'use strict';
// Stable source IDs keep legacy offsets valid. Each split appends an ID, collapses retire it.
// Replaying the small edit log also rebuilds the UV seams without changing the source mesh.
function triangleRegion(parts){
 if(parts.includes('肩膀')){
  if(parts.includes('手臂'))return '手臂';
  if(parts.includes('上衣'))return '上衣';
  return '肩膀'
 }
 return parts[0]
}
// Insert cross sections on the two sparse outfits after any existing hand edits.
// The two sides of an edge keep their own UVs but share one editable position.
function outfitLoops(source,original,tables){
 const edges=new Map();
 for(let i=0;i<source.length;i++){
  const {node,tex}=source[i];
  const cuts=node==='body'&&tex==='tee'?(I===5?[.076,.253]:[.035]):
    node.startsWith('arm')&&tex==='tee'?[-.093]:node.startsWith('elbow')?[-.072]:[];
  if(!cuts.length)continue;
  for(const face of tables[i].faces)for(let k=0;k<3;k++){
   const a=original[face[k].id],b=original[face[(k+1)%3].id];
   if(!a||!b)continue;
   const y=cuts.find(y=>a.y<y&&b.y>y||b.y<y&&a.y>y);
   if(y===undefined)continue;
   const key=Math.min(a.id,b.id)+':'+Math.max(a.id,b.id);
   const span=Math.hypot(a.x-b.x,a.z-b.z);
   edges.set(key,{span,op:[2,a.id,b.id,(y-a.y)/(b.y-a.y)]})
  }
 }
 // Split diagonals first so the two new points in each triangle are connected.
 return [...edges.values()].sort((a,b)=>b.span-a.span).map(e=>e.op)
}
function editableTopology(source,original){
 const points=[],surfaces=source.map(s=>({...s})),empty=[];
 let applied,revision=0,generated=[],live=0;
 const fail=()=>{throw Error('无法在此处合并，请换一个相邻点')};
 function compile(ops){
  if(!Array.isArray(ops))fail();
  const tables=source.map(s=>({faces:Array.from({length:s.ids.length/3},(_,f)=>
   Object.assign([0,1,2].map(j=>({id:s.ids[3*f+j],ref:3*f+j})),{origin:3*f})),extra:[]}));
  const additions=[];
  for(const op of ops){
   if(!Array.isArray(op)||!op.every(Number.isFinite))fail();
   const [mode,i,t,b,c]=op;
   if(!Number.isInteger(i)||!Number.isInteger(t))fail();
   if(mode===0&&op.length===5){
    const table=tables[i],face=table?.faces[t],w=[1-b-c,b,c];
    if(!face||Math.min(...w)<.00001||new Set(face.map(v=>v.id)).size<3)fail();
    const center={id:original.length+additions.length,ref:source[i].ids.length+table.extra.length};
    table.extra.push({indices:face.map(v=>v.ref),w});
    additions.push({id:center.id,parents:face.map(v=>v.id),w});
    table.faces.splice(t,1,...face.map((a,k)=>Object.assign([a,face[(k+1)%3],center],{origin:face.origin})))
   }else if(mode===2&&op.length===4&&b>0&&b<1&&i!==t&&original[i]&&original[t]){
    const id=original.length+additions.length;
    let found=false;
    for(const [index,si] of source.entries()){
     if(si.node!==original[i].node)continue;
     const table=tables[index];
     for(let f=table.faces.length-1;f>=0;f--){
      const tri=table.faces[f];
      const k=tri.findIndex((p,n)=>p.id===i&&tri[(n+1)%3].id===t||p.id===t&&tri[(n+1)%3].id===i);
      if(k<0)continue;
      const a=tri[k],z=tri[(k+1)%3],other=tri[(k+2)%3];
      const mid={id,ref:si.ids.length+table.extra.length};
      table.extra.push({indices:[a.ref,z.ref],w:a.id===i?[1-b,b]:[b,1-b]});
      table.faces.splice(f,1,...[[a,mid,other],[mid,z,other]].map(v=>Object.assign(v,{origin:tri.origin})));
      found=true
     }
    }
    if(!found)fail();
    const a=original[i],z=original[t];
    const x=a.x+(z.x-a.x)*b,y=a.y+(z.y-a.y)*b,d=a.z+(z.z-a.z)*b;
    // A few millimetres of fullness on sleeve and forearm panels.
    const round=a.node.startsWith('elbow')?.004:a.node.startsWith('arm')?.0025:0;
    const r=Math.hypot(x,d);
    const offset=r>.005?[round*x/r,0,round*d/r]:null;
    additions.push({id,parents:[i,t],w:[1-b,b],offset,x,y,z:d})
   }else if(mode===1&&op.length===3&&i!==t){
    let adjacent=false;
    const removed=new Set(),remaining=new Set();
    for(const table of tables){
     const next=[];
     for(const tri of table.faces){
      if(tri.some(p=>p.id===i)){
       if(tri.some(p=>p.id===t)){
        adjacent=true;for(const p of tri)removed.add(p.id);
        continue
       }
       for(const p of tri)if(p.id===i)p.id=t
      }
      next.push(tri);
      for(const p of tri)remaining.add(p.id)
     }
     if(!next.length)fail();
     table.faces=next
    }
    if(!adjacent||[...removed].some(id=>id!==i&&!remaining.has(id)))fail()
   }else fail()
  }
  return {tables,additions}
 }
 function rebuild(ops,plan){
  const {tables,additions}=plan;
  generated=additions;
  points.length=0;
  for(const p of original)points.push({...p,links:new Set(),active:false});
  for(const a of additions){
   const p=points[a.parents[0]];
   points.push({id:a.id,node:p.node,part:triangleRegion(a.parents.map(id=>points[id].part)),links:new Set(),active:false})
  }
  const loops=additions.filter(a=>a.parents.length===2);
  // Diagonal edges on opposite sides can run in opposite directions.
  // Only pair mutual nearest neighbours on the same ring.
  const nearest=new Map();
  for(const a of loops){
   const p=points[a.id],pair=p.node.replace(/-?1$/,m=>m==='1'?'-1':'1');
   Object.assign(p,{x:a.x,y:a.y,z:a.z});
   let best=.014;
   for(const b of loops)if(points[b.id].node===pair&&Math.abs(a.y-b.y)<.00001){
    const distance=Math.hypot(a.x+b.x,a.z-b.z);
    if(distance<best){best=distance;nearest.set(a.id,b.id)}
   }
  }
  for(const [a,b] of nearest)if(nearest.get(b)===a)points[a].mirror=b;
  const coords=Array.from(points,()=>new T.Vector3());
  let count=0;
  surfaces.forEach((s,si)=>{
   const src=source[si],table=tables[si],corners=table.faces.flat();
   if(s.parts)for(const geo of s.parts.values())if(geo!==s.geo)geo.dispose();
   if(s.geo!==src.geo)s.geo.dispose();
   s.parts=null;s.ids=corners.map(v=>v.id);
   count+=corners.length/3;
   for(let k=0;k<corners.length;k++){
    const pt=points[s.ids[k]];
    if(!pt.active)Object.assign(pt,{s,k,active:true});
    for(let j=k-k%3;j<k-k%3+3;j++)if(s.ids[j]!==pt.id)pt.links.add(s.ids[j])
   }
   if(!ops.length){
    s.geo=src.geo;s.update=null
   }else{
    s.geo=new T.BufferGeometry();
    const remap=[];
    for(const [name,attr] of Object.entries(src.geo.attributes)){
     const size=attr.itemSize;
     const out=new T.BufferAttribute(new attr.array.constructor(corners.length*size),size);
     s.geo.setAttribute(name,out);
     if(name==='position')continue;
     const buf=new Float32Array(attr.array.length+table.extra.length*size);
     remap.push(()=>{
      buf.set(attr.array);
      table.extra.forEach(({indices,w},k)=>{
       for(let j=0;j<size;j++)buf[attr.array.length+k*size+j]=indices.reduce((v,r,l)=>v+buf[r*size+j]*w[l],0)
      });
      for(let k=0;k<corners.length;k++){
       const r=corners[k].ref;
       for(let j=0;j<size;j++)out.array[k*size+j]=buf[r*size+j]
      }
      out.needsUpdate=true
     })
    }
    s.update=()=>{
     remap.forEach(f=>f());
     // Interpolate influences by bone ID, never by numeric joint index.
     if(src.geo.attributes.skinIndex){
      const influences=[];
      for(const p of original){
       const {skinIndex:id,skinWeight:wt}=p.s.geo.attributes;
       influences.push(Array.from({length:4},(_,j)=>[id.array[4*p.k+j],wt.array[4*p.k+j]]))
      }
      for(const a of additions){
       const sums=new Map();
       a.parents.forEach((id,k)=>{for(const [bone,weight] of influences[id])sums.set(bone,(sums.get(bone)||0)+weight*a.w[k])});
       const top=[...sums].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((x,p)=>x+p[1],0);
       influences.push(top.map(([id,w])=>[id,w/sum]))
      }
      const {skinIndex,skinWeight}=s.geo.attributes;
      for(let k=0;k<corners.length;k++){
       const entries=influences[s.ids[k]];
       for(let j=0;j<4;j++){
        skinIndex.array[4*k+j]=entries[j]?.[0]||0;
        skinWeight.array[4*k+j]=entries[j]?.[1]||0
       }
      }
     }
     for(let k=0;k<corners.length;k++)coords[s.ids[k]].toArray(s.position.array,3*k);
     s.position.needsUpdate=true;
     const n=s.geo.attributes.normal,u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
     const old=new T.Vector3(),start=new T.Vector3(),turn=new T.Quaternion();
     for(let k=0;k<corners.length;k+=3){
      const a=coords[s.ids[k]],b=coords[s.ids[k+1]],c=coords[s.ids[k+2]];
      u.subVectors(b,a).cross(v.subVectors(c,a)).normalize();
      const first=table.faces[k/3].origin;
      start.fromBufferAttribute(src.position,first);
      old.fromBufferAttribute(src.position,first+1).sub(start).cross(v.fromBufferAttribute(src.position,first+2).sub(start)).normalize();
      turn.identity();
      if(old.lengthSq()&&u.lengthSq())turn.setFromUnitVectors(old,u);
      for(let j=k;j<k+3;j++){
       w.fromBufferAttribute(n,j).normalize().applyQuaternion(turn);
       if(w.lengthSq()<.001)w.set(0,1,0);
       n.setXYZ(j,w.x,w.y,w.z)
      }
     }
     if(I===5&&s.node==='body'&&s.tex==='tee')softenTee(s);
     if((I===1||I===5)&&s.tex==='plain'&&/^(arm|elbow)-?1$/.test(s.node))armShading(s);
     s.geo.computeBoundingSphere()
    }
   }
   Object.assign(s,s.geo.attributes);s.obj.geometry=s.geo;s.obj.visible=true
  });
  for(const p of points)if(!points[p.mirror]?.active)p.mirror=undefined;
  live=points.filter(p=>p.active).length;
  $('stats').textContent=count+' TRI　/　'+live+' 顶点';
  applied=ops;revision++;
  refresh=mesh=>{
   if(!ops.length)return;
   for(const p of original)coords[p.id].fromBufferAttribute(p.s.position,p.k);
   for(const a of generated){
    const q=coords[a.id].set(0,0,0);
    a.parents.forEach((id,k)=>q.addScaledVector(coords[id],a.w[k]));
    if(a.offset)q.add(v.fromArray(a.offset));
    const d=mesh?.[a.id];if(d)q.add(v.fromArray(d).multiplyScalar(.001))
   }
   for(const s of surfaces)s.update()
  }
 }
 const v=new T.Vector3();
 let refresh;
 function apply(value,dirty){
  const ops=value.topology||empty;
  if(ops!==applied){rebuild(ops,compile(ops));dirty=true}
  if(dirty)refresh(value.mesh)
 }
 return {points,surfaces,apply,compile,get revision(){return revision},get live(){return live}}
}
// Blend a little light across the shirt front without rounding the collar or hem.
function softenTee(s){
 const n=s.geo.attributes.normal,p=s.geo.attributes.position;
 const sums=new Map(),v=new T.Vector3();
 for(let k=0;k<s.ids.length;k++){
  if(p.getZ(k)<.045||p.getY(k)<.04)continue;
  const id=s.ids[k];
  if(!sums.has(id))sums.set(id,new T.Vector3());
  sums.get(id).add(v.fromBufferAttribute(n,k))
 }
 for(let k=0;k<s.ids.length;k++){
  const avg=sums.get(s.ids[k]);
  if(!avg||avg.lengthSq()<1e-6)continue;
  v.fromBufferAttribute(n,k).lerp(avg.normalize(),.46).normalize();
  n.setXYZ(k,v.x,v.y,v.z)
 }
}
// Soften the diagonal lighting on the long triangles of the bare arms.
// Keep the flat facets on cuffs, palms, and the end cap.
function armShading(s){
 const {position:p,normal:n}=s.geo.attributes;
 const v=new T.Vector3(),radial=new T.Vector3();
 for(let k=0;k<p.count;k++){
  v.fromBufferAttribute(n,k);
  if(Math.abs(v.y)>.78)continue;
  radial.set(p.getX(k),0,p.getZ(k));
  if(radial.lengthSq()<.0001)continue;
  radial.normalize();
  if(v.dot(radial)<0)radial.negate();
  v.lerp(radial,.39).normalize();
  n.setXYZ(k,v.x,v.y,v.z)
 }
}
