'use strict';
(async()=>{
 const {size,decode,sheets}=detailPaint;
 canvas.onclick=null;window.onkeydown=null;
 const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,18);
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 v;void main(){
    float a=1.-smoothstep(.11,.75,length((v-.54)*vec2(1.,.94)));
    vec3 sky=mix(vec3(.155,.14,.233),vec3(.37,.326,.47),a);
    vec2 p=abs(fract(gl_FragCoord.xy/32.)-.5);
    sky+=.065*(1.-step(.034,max(p.x,p.y)));
    gl_FragColor=vec4(sky,1.);
  }`
 }));
 backdrop.frustumCulled=false;backdrop.renderOrder=-1000;stage.add(backdrop);
 const pickMat=new T.ShaderMaterial({side:T.DoubleSide,
  vertexShader:'attribute float paintId;varying float id;void main(){id=paintId;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float id;void main(){float n=floor(id+.5);gl_FragColor=vec4(mod(n,256.)/255.,floor(n/256.)/255.,0.,1.);}'});
 const target=new T.WebGLRenderTarget(1,1);
 let W,H,P,Q,pixels,dirty=true,scheduled=false,unit=1,span=.64,yaw=0,pitch=0;
 const focus=vec(),mat=new T.Matrix4(),scratch=vec(),head=vec();
 let mode='pen',drag=null,space=false,wardrobe=0,sheet,actor,ready=false,preview=false;
 const layers={...detailPaint.data},histories={},pending=new Set(),names={ear1:'猫耳 1','ear-1':'猫耳 2',head:'头部',body:'躯干',tail:'尾巴',arm:'上臂',elbow:'小臂',wrist:'手部',leg:'腿部',shoe:'鞋子'};
 const info=msg=>$('statusLine').textContent=msg;
 const png=document.createElement('canvas');png.width=png.height=size;
 const ctx=png.getContext('2d');
 let db,timer;
 const request=r=>new Promise((ok,fail)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
 try{
  const start=indexedDB.open('smoke-with-me-paint-2',1);
  start.onupgradeneeded=()=>start.result.createObjectStore('layers');
  db=await request(start);
  const store=db.transaction('layers').objectStore('layers');
  await Promise.all(cast.map(async(_,i)=>{const layer=await request(store.get(i));if(layer===null)delete layers[i];else if(layer)layers[i]=layer}))
 }catch{info('无法自动保存，请导出图层')}
 function pack(i){
  const a=sheets.get(i);
  if(!a.words.some(n=>n))return null;
  ctx.putImageData(new ImageData(new Uint8ClampedArray(a.bytes.buffer),size,size),0,0);
  return png.toDataURL('image/png')
 }
 function flushDrafts(){
  clearTimeout(timer);
  for(const i of pending){
   const src=pack(i);
   if(src)layers[i]=src;else delete layers[i];
   if(db)try{
    const tx=db.transaction('layers','readwrite');
    tx.objectStore('layers').put(src,i);
    tx.oncomplete=()=>{if(!pending.size)info('✓ 已存到本机')};
    tx.onabort=()=>info('存储已满，请导出图层')
   }catch{info('自动保存失败，请导出图层')}
  }
  pending.clear()
 }
 function saveSoon(){
  pending.add(guest.I);info(db?'保存中…':'请导出图层保存');
  clearTimeout(timer);timer=setTimeout(flushDrafts,350)
 }
 window.addEventListener('pagehide',()=>{finish();flushDrafts()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flushDrafts()});
 function draw(){
  scheduled=false;
  if(!actor)return;
  const aspect=W/H;
  camera.left=-span*aspect*.5;camera.right=-camera.left;
  camera.top=span*.5;camera.bottom=-camera.top;camera.updateProjectionMatrix();
  camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(5).add(focus);
  camera.lookAt(focus);camera.updateMatrixWorld();
  gpu.setRenderTarget(null);gpu.render(stage,camera);
  $('zoomLabel').textContent=Math.round(185/span)+'%';
 }
 function redraw(view=false){
  if(view)dirty=true;
  if(!scheduled){scheduled=true;requestAnimationFrame(draw)}
 }
 function layout(){
  W=canvas.clientWidth;H=canvas.clientHeight;
  unit=min(2,max(1.25,devicePixelRatio),2300/max(W,H));
  P=Math.round(W*unit);Q=Math.round(H*unit);
  target.setSize(P,Q);gpu.setSize(P,Q,false);shared.size.value.set(P,Q);
  pixels=new Uint8Array(P*Q*4);redraw(true)
 }
 window.onresize=layout;
 function selection(){
  if(!dirty)return;
  draw();stage.overrideMaterial=pickMat;backdrop.visible=false;gpu.setClearColor(0,1);
  gpu.setRenderTarget(target);gpu.render(stage,camera);
  gpu.readRenderTargetPixels(target,0,0,P,Q,pixels);
  gpu.setRenderTarget(null);backdrop.visible=true;stage.overrideMaterial=null;
  dirty=false;
  for(const f of sheet.faces)f.screen=null
 }
 function idAt(x,y){
  const i=4*((Q-1-floor(y*Q/H))*P+floor(x*P/W));
  return x<0||y<0||x>=W||y>=H?0:pixels[i]+256*pixels[i+1]
 }
 function project(f){
  if(f.screen)return f.screen;
  const a=f.o.geometry.attributes.position;
  mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(f.o.matrixWorld);
  return f.screen=[0,1,2].map(j=>{
   scratch.fromBufferAttribute(a,f.k+j).applyMatrix4(mat);
   return [(1+scratch.x)*W*.5,(1-scratch.y)*H*.5]
  })
 }
 function frame(which){
  head.copy(guest.resident.joints.head.getWorldPosition(scratch));
  const box=new T.Box3();
  actor.traverseVisible(o=>{if(o.isMesh)box.expandByObject(o,true)});
  const height=box.max.y-box.min.y;
  if(which==='whole'||which==='back'){
   box.getCenter(focus);span=max(height*1.14,(box.max.x-box.min.x)*1.15*H/W)
  }else{
   focus.copy(head);focus.y+=which==='ears'?.178:.018;
   span=max(which==='ears'?.38:.66,(which==='ears'?.55:.61)*H/W)
  }
  pitch=0;yaw=which==='back'?PI:0;redraw(true)
 }
 function dress(n){
  wardrobe=n;
  shared.dark.value=n===2?.52:0;
  guest.parka(n!==0,0,0);
  ['casual','coat','evening'].forEach((id,i)=>$(id).classList.toggle('chosen',n===i));
  redraw(true)
 }
 async function switchGuest(i){
  ready=false;flushDrafts();
  if(actor)stage.remove(actor);
  const fresh=!histories[i];
  change(i);sheet=sheets.get(i);actor=guest.resident.root;
  if(fresh&&layers[i]){
   try{sheet.bytes.set(await decode(layers[i]));sheet.map.needsUpdate=true}catch{info('草稿无法读取')}
  }
  actor.position.set(0,0,-4.979);actor.rotation.set(0,0,0);
  stage.add(actor);guest.rig.reset();guest.resident.animate(0,0,false);
  const j=guest.resident.joints;
  j.body.rotation.set(0,0,0);j.head.rotation.set(0,0,0);
  for(const s of [-1,1])j['arm'+s].rotation.z=.25*s;
  guest.materials.awake.uniforms.tex.value=guest.textures.awake;
  guest.tailPose(0,0,0,0);dress(wardrobe);
  guest.rig.solve();guest.rig.skin();actor.updateMatrixWorld(true);
  histories[i]??={undo:[],redo:[]};
  $('paintMask').value='';
  $('paintMask').options[1].textContent=i===5?'仅画无耳环侧 · 耳 1':'仅画猫耳 1';
  $('region').textContent=$('paintGuest').selectedOptions[0].text;
  ready=true;syncTools();frame('portrait')
 }
 function history(){return histories[guest.I]}
 function syncTools(){
  $('undo').disabled=!history().undo.length;$('redo').disabled=!history().redo.length;
  $('brushNum').textContent=$('brushSize').value+' px';$('alphaNum').textContent=$('paintAlpha').value+'%';
  $('ring').style.width=$('ring').style.height=$('brushSize').value+'px';
  canvas.style.cursor=mode==='orbit'?'grab':mode==='pick'?'copy':'crosshair'
 }
 function record(delta){
  if(!delta.size)return;
  const h=history();h.redo.length=0;
  const ids=Uint32Array.from(delta.keys()),old=Uint32Array.from(delta.values());
  h.undo.push({ids,old});
  while(h.undo.length>60||h.undo.reduce((s,o)=>s+o.ids.length,0)>6000000&&h.undo.length>1)h.undo.shift();
  syncTools();saveSoon()
 }
 function reverse(undo){
  if(drag||!ready)return;
  const h=history(),a=undo?h.undo:h.redo,b=undo?h.redo:h.undo;
  if(!a.length)return;
  const op=a.pop();
  op.ids.forEach((key,i)=>{const v=sheet.words[key];sheet.words[key]=op.old[i];op.old[i]=v});
  b.push(op);sheet.map.needsUpdate=true;syncTools();saveSoon();redraw()
 }
 function replace(bytes){
  const old=new Map(),next=bytes?new Uint32Array(bytes.buffer):null;
  sheet.words.forEach((v,i)=>{const n=next?next[i]:0;if(v!==n){old.set(i,v);sheet.words[i]=n}});
  record(old);sheet.map.needsUpdate=true;redraw()
 }

 // Visibility is sampled once per camera/wardrobe change. Rasterize in atlas
 // space, so a broad stroke still fills all texels when zoomed out.
 function stamp(x,y){
  const r=+$('brushSize').value/2,seen=new Set(),mask=$('paintMask').value;
  const left=max(0,floor((x-r)*P/W)),right=min(P-1,Math.ceil((x+r)*P/W));
  for(let row=max(0,floor((y-r)*Q/H));row<min(Q,(y+r)*Q/H);row++){
   for(let i=4*((Q-row-1)*P+left),end=i+4*(right-left);i<=end;i+=4){
    const id=pixels[i]+pixels[i+1]*256;if(id)seen.add(id)
   }
  }
  for(const id of seen){
   const f=sheet.faces[id-1];if(!f||mask&&mask!==f.part)continue;
   const [[ax,ay],[bx,by],[cx,cy]]=project(f);
   const n=f.side-1;
   const ux=(bx-ax)/n,uy=(by-ay)/n,vx=(cx-ax)/n,vy=(cy-ay)/n;
   // At high magnification a single texel can exceed the brush diameter.
   // The frontmost texel under the cursor must still receive the stroke.
   let hitU=-1,hitV=-1;
   const det=ux*vy-uy*vx;
   if(id===idAt(x,y)&&abs(det)>1e-10){
    hitU=clamp(Math.round(((x-ax)*vy-(y-ay)*vx)/det),0,n);
    hitV=clamp(Math.round(((y-ay)*ux-(x-ax)*uy)/det),0,n-hitU)
   }
   for(let j=0;j<=n;j++)for(let i=0;i<=n-j;i++){
    let X=ax+ux*i+vx*j,Y=ay+uy*i+vy*j;
    const center=i===hitU&&j===hitV;
    if(!center&&(X-x)**2+(Y-y)**2>r*r)continue;
    if(!center&&idAt(X,Y)!==id){
     const d=.87/unit;
     if(idAt(X+d,Y)!==id&&idAt(X-d,Y)!==id&&idAt(X,Y+d)!==id&&idAt(X,Y-d)!==id)continue
    }
    const k=(f.y+j)*size+f.x+i;
    if(drag.delta.has(k))continue;
    const old=sheet.words[k],o=k*4,A=sheet.bytes[o+3]/255;
    if(mode==='rub'&&!A)continue;
    drag.delta.set(k,old);
    const alpha=+$('paintAlpha').value/100;
    if(mode==='rub'){
     sheet.bytes[o+3]=Math.round(255*A*(1-alpha));
     if(!sheet.bytes[o+3])sheet.words[k]=0
    }else{
     const blended=A*(1-alpha)+alpha;
     for(let c=0;c<3;c++)sheet.bytes[o+c]=Math.round((drag.rgb[c]*alpha+sheet.bytes[o+c]*A*(1-alpha))/blended);
     sheet.bytes[o+3]=Math.round(255*blended)
    }
   }
  }
  sheet.map.needsUpdate=true;redraw()
 }
 function tool(next){
  mode=next;
  for(const k of ['pen','rub','orbit','pick'])$(k+'Tool').classList.toggle('chosen',k===mode);
  syncTools()
 }
 function color(c){
  if(!/^#[0-9a-f]{6}$/i.test(c))return;
  $('inkColor').value=$('hexCode').value=c.toLowerCase();
  for(const el of $('swatches').children)el.classList.toggle('selected',el.title===c.toLowerCase())
 }
 function xy(e){const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 function pan(dx,dy){
  focus.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0),-dx*span/H);
  focus.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1),dy*span/H)
 }
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onwheel=e=>{
  e.preventDefault();if(drag)return;
  const [x,y]=xy(e),old=span;
  span=clamp(span*Math.exp(clamp(e.deltaY,-240,240)*.0016),.045,4.6);
  pan((x-W/2)*(1-old/span),(y-H/2)*(1-old/span));redraw(true)
 };
 function ring(e){
  $('ring').hidden=space||mode==='orbit'||mode==='pick'||!!(drag&&!drag.delta);
  $('ring').style.left=e.clientX+'px';$('ring').style.top=e.clientY+'px'
 }
 canvas.onpointerleave=()=>{$('ring').hidden=true};
 canvas.onpointerdown=e=>{
  if(!ready||drag||preview)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  const [x,y]=xy(e),action=space||e.button===1||e.shiftKey?'pan':e.button===2?'orbit':e.altKey?'pick':mode;
  if(action==='orbit'||action==='pan'){drag={x,y,action};ring(e);return}
  selection();
  if(action==='pick'){
   if(!idAt(x,y))return;
   draw();
   const gl=gpu.getContext(),p=new Uint8Array(4);
   gl.readPixels(floor(x*P/W),Q-1-floor(y*Q/H),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);
   color('#'+[p[0],p[1],p[2]].map(v=>v.toString(16).padStart(2,'0')).join(''));tool('pen');return
  }
  const c=$('inkColor').value;
  drag={x,y,action,delta:new Map(),rgb:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))};
  stamp(x,y)
 };
 canvas.onpointermove=e=>{
  if(!ready)return;
  ring(e);const [x,y]=xy(e);
  if(!drag){
   if(!dirty){
    const part=sheet.faces[idAt(x,y)-1]?.part;
    $('region').textContent=names[part]||names[part?.replace(/-?1$/,'')]||$('paintGuest').selectedOptions[0].text
   }
   return
  }
  const dx=x-drag.x,dy=y-drag.y;
  if(drag.action==='orbit'){
   yaw-=dx*.009;pitch=clamp(pitch+dy*.009,-1.54,1.54);redraw(true)
  }else if(drag.action==='pan'){pan(dx,dy);redraw(true)}
  else{
   const steps=Math.ceil(Math.hypot(dx,dy)/max(.75,+$('brushSize').value*.23));
   for(let i=1;i<=steps;i++)stamp(drag.x+dx*i/steps,drag.y+dy*i/steps)
  }
  drag.x=x;drag.y=y
 };
 function finish(){
  if(drag?.delta)record(drag.delta);
  drag=null
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=finish;
 window.onblur=()=>{finish();space=false};
 for(const id of ['whole','portrait','ears'])$(id).onclick=()=>frame(id);
 $('backView').onclick=()=>{yaw+=PI;redraw(true)};
 $('rotateLeft').onclick=()=>{yaw-=PI/4;redraw(true)};
 $('rotateRight').onclick=()=>{yaw+=PI/4;redraw(true)};
 for(const k of ['pen','rub','orbit','pick'])$(k+'Tool').onclick=()=>tool(k);
 for(const c of ['#211e29','#42384f','#726078','#a492a3','#fff5e1','#ffffff','#c0d8c1','#738f86',
  '#c9857d','#ebaaa3','#ffda88','#cc7445','#b72c48','#86d5cc','#7289b9','#40375f']){
  const el=document.createElement('button');el.title=c;el.style.background=c;
  el.onclick=()=>{color(c);tool('pen')};$('swatches').append(el)
 }
 $('paintGuest').onchange=async()=>{
  $('paintGuest').disabled=true;
  try{await switchGuest(+$('paintGuest').value)}finally{$('paintGuest').disabled=false}
 };
 ['casual','coat','evening'].forEach((id,i)=>$(id).onclick=()=>dress(i));
 $('inkColor').oninput=e=>{color(e.target.value);tool('pen')};
 $('hexCode').onchange=e=>{color('#'+e.target.value.replace('#',''));e.target.value=$('inkColor').value;tool('pen')};
 $('brushSize').oninput=$('paintAlpha').oninput=syncTools;
 $('undo').onclick=()=>reverse(true);$('redo').onclick=()=>reverse(false);
 $('clearLayer').onclick=()=>{if(confirm('清空当前角色的全部绘画？可以撤销。'))replace(null)};
 const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;
 $('sampleBase').onpointerdown=e=>{
  e.currentTarget.setPointerCapture(e.pointerId);preview=true;
  for(const o of sheet.meshes)o.material.uniforms.painted.value=blank;
  redraw()
 };
 $('sampleBase').onlostpointercapture=()=>{
  preview=false;
  for(const o of sheet.meshes)o.material.uniforms.painted.value=sheet.map;
  redraw()
 };
 window.onkeydown=e=>{
  if(e.target===$('hexCode')||drag)return;
  const k=e.key.toLowerCase(),short={b:'pen',e:'rub',i:'pick',r:'orbit'};
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(k)){e.preventDefault();reverse(k==='z'&&!e.shiftKey)}
  else if(e.code==='Space'){e.preventDefault();space=true}
  else if(short[k])tool(short[k]);
  else if(k==='['||k===']'){$('brushSize').value=+$('brushSize').value+(k===']'?3:-3);syncTools()}
 };
 window.onkeyup=e=>{if(e.code==='Space')space=false};

 function download(name,blob){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('saveLayer').onclick=()=>{
  flushDrafts();
  const src=layers[guest.I];
  if(!src){info('当前图层为空');return}
  download(cast[guest.I]+'-手绘图层.json',new Blob([JSON.stringify({format:'yunagi-paint-1',character:guest.I,src})],{type:'application/json'}))
 };
 $('savePng').onclick=()=>{
  const name=cast[guest.I];pack(guest.I);
  if(!sheet.words.some(v=>v)){info('当前图层为空');return}
  png.toBlob(b=>download(name+'-手绘图层.png',b))
 };
 $('loadLayer').onclick=()=>$('paintFile').click();
 $('paintFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const which=guest.I;
  try{
   let url;
   if(file.name.toLowerCase().endsWith('.json')){
    const obj=JSON.parse(await file.text());
    if(obj.format!=='yunagi-paint-1'||obj.character!==which||!obj.src?.startsWith('data:image/png;base64,'))throw Error('请选择当前角色的手绘图层');
    url=obj.src
   }else url=URL.createObjectURL(file);
   const bytes=await decode(url);
   if(url.startsWith('blob:'))URL.revokeObjectURL(url);
   if(which===guest.I)replace(bytes)
  }catch(error){info(error.message||'无法读取图层')}
  finally{e.target.value=''}
 };
 $('saveWall').onclick=()=>{
  flushDrafts();
  const json=JSON.stringify(layers).replaceAll('<','\\u003c');
  const scripts=Array.from(document.scripts).filter(s=>s.id!=='studioCode'&&s.id!=='paintData').map(s=>s.outerHTML);
  download('陪一根-手绘版.html',new Blob([cleanHeader,'<script type="application/json" id="paintData">',json,'</'+'script>',...scripts,'</body></html>'],{type:'text/html;charset=utf-8'}))
 };
 layout();color($('inkColor').value);await switchGuest(5);
})().catch(e=>{console.error(e);$('statusLine').textContent='加载失败 · '+e.message});
