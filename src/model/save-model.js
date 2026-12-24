'use strict';
// Export the adjusted weighted skin with the visible face. Keep the live pose untouched.
function modelGLB(){
 if(extraCast)return extraCast.exportModel();
 const restore=resident.saveMotion(),display=materials.awake.uniforms.tex.value;
 const nodes=Object.values(resident.joints).map(n=>[n,n.position.clone(),n.quaternion.clone()]);
 try{
 resident.greet(-10,-1);resident.animate(0,1,false);
 const bin=[],doc={asset:{version:'2.0',generator:'Yunagi 203',copyright:'Base mesh: LCOH, CC0, opengameart.org/content/low-poly-anime-girl. Adaptation based on user supplied character sheet.'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],images:[],textures:[],materials:[],accessors:[],bufferViews:[],samplers:[{magFilter:9728,minFilter:9986}],buffers:[{}]};
 let offset=0;
 function view(bytes,target){
 const n=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,...(target?{target}:{})})-1;
 bin.push(bytes);offset+=bytes.length;
 if(offset%4){let pad=4-offset%4;bin.push(new Uint8Array(pad));offset+=pad}return n
 }
 function attr(array,size,target=34962){
 let a=new Float32Array(array),bounds={};
 if(size===3){
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n);
 for(let i=0;i<a.length;i++){let j=i%3;lo[j]=min(lo[j],a[i]);hi[j]=max(hi[j],a[i])}
 bounds={min:lo,max:hi}
 }
 return doc.accessors.push({bufferView:view(new Uint8Array(a.buffer),target),componentType:5126,count:a.length/size,type:size===16?'MAT4':size===1?'SCALAR':'VEC'+size,...bounds})-1
 }
 const used=new Set();resident.root.traverse(m=>{if(m.isMesh)used.add(m.material)});
 const names=Object.keys(materials).filter(n=>used.has(materials[n]));
 for(let name of names){
 let bytes=Uint8Array.from(atob((name==='awake'?display:textures[name]).image.toDataURL().split(',')[1]),c=>c.charCodeAt(0)),i=doc.images.length;
 doc.images.push({name,bufferView:view(bytes),mimeType:'image/png'});doc.textures.push({sampler:0,source:i});
 let mat={name,doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:i},metallicFactor:0,roughnessFactor:.93}};
 doc.materials.push(mat)
 }
 const rig=bindResident(resident,modelEdit.current,I);
 const parts=rig.ordered,ids=new Map(parts.map((p,i)=>[p,i]));
 for(const bone of parts){
  const node={name:bone.name,translation:bone.position.toArray(),rotation:bone.quaternion.toArray(),scale:bone.scale.toArray()};
  if(bone.children.length)node.children=bone.children.map(b=>ids.get(b));
  doc.nodes.push(node)
 }
 const inverse=rig.skeleton.boneInverses.flatMap(m=>m.toArray());
 doc.skins=[{name:cast[I],joints:parts.map(b=>ids.get(b)),skeleton:0,inverseBindMatrices:attr(inverse,16,null)}];
 const primitives=[];
 for(const surface of modelEdit.surfaces){
  const {position,uv,normal,ink}=surface.geo.attributes;
  const name=surface.node;
  const m=rig.bind[rig.ids[name]??0],nm=new T.Matrix3().getNormalMatrix(m);
  const p=[],n=[],u=[],c=[],weights=[],joints=[],v=new T.Vector3();
  for(let k=0;k<position.count;k++){
   v.fromBufferAttribute(position,k);
   const [a,w,b=0,f=0]=rig.weights(name,v.x,v.y,v.z);
   weights.push(w,f,0,0);joints.push(a,b,0,0);
   v.applyMatrix4(m);p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,k).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);
   u.push(uv.getX(k),1-uv.getY(k));
   for(let x of [ink.getX(k),ink.getY(k),ink.getZ(k)])c.push(pow(min(x,1),2.2))
  }
  const ji=doc.accessors.push({bufferView:view(new Uint8Array(joints),34962),componentType:5121,count:position.count,type:'VEC4'})-1;
  primitives.push({attributes:{POSITION:attr(p,3),NORMAL:attr(n,3),TEXCOORD_0:attr(u,2),COLOR_0:attr(c,3),JOINTS_0:ji,WEIGHTS_0:attr(weights,4)},material:names.findIndex(k=>materials[k]===surface.obj.material)})
 }
 doc.meshes.push({name:cast[I],primitives});
 const mesh=doc.nodes.push({name:cast[I]+' Skin',mesh:0,skin:0})-1;
 doc.nodes[0].scale=resident.root.scale.toArray();
 doc.scenes[0].nodes.push(0,mesh);
 doc.animations=[];
 for(let [name,dur] of [['Idle',6],['Hello',3]]){
 const anim={name,channels:[],samplers:[]},tracks=[],times=[];
 for(let part of parts.filter(p=>p!==parts[0]))for(let path of ['translation','rotation'])tracks.push({part,path,v:[]});
 if(name==='Hello')resident.greet(0,0);
 for(let i=0;i<=dur*24;i++){
 let t=i/24;times.push(t);rig.reset();resident.animate(t,1/24,false);
 rig.pose(t,1/24);rig.solve();
 for(let tr of tracks)tr.v.push(...(tr.path==='translation'?tr.part.position:tr.part.quaternion).toArray())
 }
 let input=attr(times,1,null);Object.assign(doc.accessors[input],{min:[0],max:[dur]});
 for(let tr of tracks){
 let n=tr.path==='translation'?3:4;
 if(!tr.v.some((v,i)=>abs(v-tr.v[i%n])>1e-5))continue;
 for(let k=1;k<=7;k++){
 let i=tr.v.length-k*n,alpha=k/8;
 if(n===4){const q=new T.Quaternion().fromArray(tr.v).slerp(new T.Quaternion().fromArray(tr.v,i),alpha);q.toArray(tr.v,i)}
 else for(let a=0;a<n;a++)tr.v[i+a]=tr.v[a]+(tr.v[i+a]-tr.v[a])*alpha
 }
 let output=attr(tr.v,n,null);anim.channels.push({sampler:anim.samplers.push({input,output,interpolation:'LINEAR'})-1,target:{node:ids.get(tr.part),path:tr.path}})
 }
 doc.animations.push(anim)
 }
  doc.buffers[0].byteLength=offset;
 let bytes=new Uint8Array(offset),i=0;for(let a of bin){bytes.set(a,i);i+=a.length}

 const json=new TextEncoder().encode(JSON.stringify(doc)),pad=(4-json.length%4)%4;
 const header=new Uint32Array([0x46546c67,2,28+json.length+pad+offset,json.length+pad,0x4e4f534a]);
 return new Blob([header,json,new Uint8Array(pad).fill(32),new Uint32Array([offset,0x004e4942]),bytes],{type:'model/gltf-binary'})
 }finally{
  restore();materials.awake.uniforms.tex.value=display;
  for(const [node,p,q] of nodes){node.position.copy(p);node.quaternion.copy(q)}
 }
}
