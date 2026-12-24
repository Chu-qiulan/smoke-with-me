
// A non-overlapping detail atlas. Keep the source UVs, tint and animated
// texture uniforms intact. Split character faces already have separate corners.
const detailPaint=(()=>{
 const size=2048,studio=!!document.getElementById('paintStudio');
 const data=JSON.parse(document.getElementById('paintData')?.textContent||'{}');
 const sheets=new Map();
 function attach(g){
  if(!studio&&!data[g.I])return;
  const bytes=new Uint8Array(size*size*4),words=new Uint32Array(bytes.buffer);
  const map=new T.DataTexture(bytes,size,size,T.RGBAFormat);
  map.magFilter=map.minFilter=T.NearestFilter;map.needsUpdate=true;
  const faces=[],meshes=[],variants=new Map();
  g.resident.root.traverse(o=>{
   if(!o.isMesh||!o.material.uniforms?.tex)return;
   for(let node=o.parent;node;node=node.parent)if(node.userData.festivalCloth)return;
   let group=o.parent;while(group&&!group.name)group=group.parent;
   const part=group?.name||'body';
   if(part==='tail'&&o.geometry.index){
    const src=o.geometry,order=src.index.array,out=o.geometry=src.toNonIndexed();
    const pose=g.tailPose;
    g.tailPose=(...args)=>{
     pose(...args);
     for(const name of ['position','normal']){
      const a=src.attributes[name],b=out.attributes[name];
      if(!b){out.computeVertexNormals();continue}
      for(let i=0;i<order.length;i++)b.copyAt(i,a,order[i]);
      b.needsUpdate=true
     }
     out.computeBoundingSphere()
    }
   }
   const geo=o.geometry,p=geo.attributes.position;
   const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
   geo.setAttribute('detailUV',uv);
   const ids=studio?new T.BufferAttribute(new Float32Array(p.count),1):null;
   if(ids)geo.setAttribute('paintId',ids);
   meshes.push(o);
   const a=vec(),b=vec(),c=vec();
   for(let k=0;k<p.count;k+=3){
    a.fromBufferAttribute(p,k);b.fromBufferAttribute(p,k+1);c.fromBufferAttribute(p,k+2);
    const edge=max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c));
    const side=part==='tail'?24:edge>.145?64:edge>.063?40:edge>.025?24:12;
    const id=faces.length+1;
    faces.push({id,o,k,part,uv,side});
    if(ids)ids.setX(k,id).setX(k+1,id).setX(k+2,id)
   }
   const src=o.material;
   if(!variants.has(src)){
    const vertexShader='attribute vec2 detailUV; varying vec2 coatUV;\n'+src.vertexShader
     .replace('void main(){','void main(){coatUV=detailUV;')
     .replace('if(q.w>.15',studio?'if(false && q.w>.15':'if(q.w>.15');
    let fragmentShader='uniform sampler2D painted; varying vec2 coatUV;\n'+src.fragmentShader
     .replace('float em=tint.w;', 'vec4 layer=texture2D(painted,coatUV);base=mix(base,layer.rgb,layer.a);float em=tint.w;');
    if(studio)fragmentShader=fragmentShader.replace('gl_FragColor=vec4(c,1.);','gl_FragColor=vec4(mix(base,c,.59),1.);');
    const mat=new T.ShaderMaterial({uniforms:{...src.uniforms,painted:{value:map}},vertexShader,fragmentShader,side:src.side});
    variants.set(src,mat)
   }
   o.material=variants.get(src)
  });
  let x=0,y=0,row=0;
  const sorted=faces.slice().sort((a,b)=>b.side-a.side);
  // Fit the full wardrobe even when a character has more panels.
  let factor=1;
  for(;;){
   let col=0,h=0,line=0;
   for(const f of sorted){
    const w=floor(f.side*factor);
    if(col+w>size){col=0;h+=line;line=0}
    line=max(line,w);col+=w
   }
   if(h+line<=size)break;
   factor*=.95
  }
  for(const f of sorted){
   f.side=floor(f.side*factor);
   if(x+f.side>size){x=0;y+=row;row=0}
   if(y+f.side>size)throw Error('Paint atlas overflow');
   f.x=x;f.y=y;
   const left=(x+.5)/size,top=(y+.5)/size,d=(f.side-1)/size;
   f.uv.setXY(f.k,left,top).setXY(f.k+1,left+d,top).setXY(f.k+2,left,top+d);
   row=max(row,f.side);x+=f.side
  }
  const sheet={map,words,bytes,faces,meshes};
  sheets.set(g.I,sheet);
  if(!studio&&data[g.I])sheet.ready=decode(data[g.I]).then(pixels=>{bytes.set(pixels);map.needsUpdate=true})
 }
 async function decode(url){
  const img=new Image();img.src=url;await img.decode();
  if(img.width!==size||img.height!==size)throw Error('贴图尺寸不符');
  const c=document.createElement('canvas');c.width=c.height=size;
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
  return ctx.getImageData(0,0,size,size).data
 }
 return {size,studio,attach,sheets,decode,data}
})();

