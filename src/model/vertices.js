'use strict';
const vertexEdit=(()=>{
 const {points,surfaces}=modelEdit;
 const overlay=new T.Scene(),caster=new T.Raycaster();
 caster.layers.set(1);
 const lineMaterial=new T.ShaderMaterial({
  wireframe:true,side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{plain:{value:false}},
  vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.00055;}',
  fragmentShader:'uniform bool plain;void main(){gl_FragColor=plain?vec4(.98,.72,.46,.76):vec4(.21,.135,.24,.63);}'
 });
 let revision=-1,adding=false;
 function rebuild(){
  if(revision===modelEdit.topology.revision)return;
  revision=modelEdit.topology.revision;selected=hover=action=null;
  for(const s of surfaces){
  const wire=s.wire||new T.Mesh(s.geo,lineMaterial);
  wire.geometry=s.geo;
  wire.layers.set(1);wire.matrixAutoUpdate=false;overlay.add(wire);s.wire=wire;
  // Some materials batch the scalp and rear face together. Filter triangles,
  // sharing the live attributes so isolated parts update as the user drags.
  s.parts=new Map();
  for(let i=0;i<s.ids.length;i+=3){
   const part=triangleRegion(s.ids.slice(i,i+3).map(id=>points[id].part));
   if(!s.parts.has(part))s.parts.set(part,[]);
   s.parts.get(part).push(i,i+1,i+2)
  }
  for(const [name,indices] of s.parts){
   if(s.parts.size===1){s.parts.set(name,s.geo);continue}
   const geo=new T.BufferGeometry();
   for(const [key,attr] of Object.entries(s.geo.attributes))geo.setAttribute(key,attr);
   geo.setIndex(indices);s.parts.set(name,geo)
  }
 }
 dots.dispose();
 coords=new T.BufferAttribute(new Float32Array(points.length*3),3);
 flags=new T.BufferAttribute(new Float32Array(points.length),1);
 dots.setAttribute('position',coords);dots.setAttribute('kind',flags);
 if(on){mode(false);sync()}
 }
 const dots=new T.BufferGeometry();
 let coords,flags;
 const marker=new T.Points(dots,new T.ShaderMaterial({
  uniforms:{unit:{value:1}},depthWrite:false,transparent:true,
  vertexShader:`uniform float unit;attribute float kind;varying float status;
  void main(){status=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   if(kind<0.)gl_Position.x=5.;
   gl_Position.z-=.0008;gl_PointSize=unit*(kind>=3.?13.:kind>=2.?9.:kind>=1.?7.:5.);}`,
  fragmentShader:`varying float status;void main(){
   float d=length(gl_PointCoord-.5);if(d>.5)discard;
   vec3 c=status>=3.?vec3(1.,.49,.2):status>=2.?vec3(1.,.95,.63):status>=1.?vec3(.46,1.,.74):vec3(.85,.91,.96);
   gl_FragColor=vec4(d>.325?vec3(.16,.11,.19):c,1.);}`
 }));
 marker.frustumCulled=false;marker.layers.set(1);marker.renderOrder=2;overlay.add(marker);
 const tmp=new T.Vector3(),rayPoint=new T.Vector3();
 let on=false,part='全部',camera=null,selected=null,hover=null,action=null,isolated=false,mirror=false,rings=0;
 const view={panX:0,panY:0};
 // Files store absolute displacements against the original topology.
 // Display differences against the new default, including its hand-edited points.
 const zero=[0,0,0],baseline=id=>modelEdit.initial.mesh?.[id]||zero;
 const offset=(id,map=modelEdit.current.mesh)=>(map?.[id]||zero).map((v,i)=>Math.round((v-baseline(id)[i])*10)/10);
 const changed=(id,map)=>id!==undefined&&(map?.[id]||zero).some((v,i)=>v!==baseline(id)[i]);
 function changedCount(map){return points.reduce((n,p)=>n+Number(p.active&&changed(p.id,map)),0)}
 const isPart=p=>p.active&&(part==='全部'||p.part===part);
 function pos(pt,out){return out.fromBufferAttribute(pt.s.position,pt.k).applyMatrix4(pt.s.obj.matrixWorld)}
 function showParts(){
  rebuild();
  for(const s of surfaces){
   const filter=s.parts.get(part);
   s.obj.visible=!isolated||part==='全部'||!!filter;
   if(filter&&filter!==s.geo)filter.boundingSphere=s.geo.boundingSphere;
   s.obj.geometry=isolated&&filter?filter:s.geo;
   s.wire.geometry=filter||s.geo
  }
 }
 function draw(eye,edges){
  lineMaterial.uniforms.plain.value=edges;
  camera=eye;
  for(const s of surfaces){
   s.wire.visible=s.obj.visible&&(part==='全部'||s.parts.has(part));
   s.wire.matrix.copy(s.obj.matrixWorld);s.wire.matrixWorldNeedsUpdate=true
  }
  const changes=modelEdit.current.mesh;
  for(const p of points){
   if(!isPart(p)){flags.setX(p.id,-1);continue}
   const v=pos(p,tmp);coords.setXYZ(p.id,v.x,v.y,v.z);
   flags.setX(p.id,p===selected?3:p===hover||mirror&&p.id===selected?.mirror?2:changed(p.id,changes)?1:0)
  }
  marker.material.uniforms.unit.value=max(.69,frame.height/canvas.clientHeight);
  coords.needsUpdate=flags.needsUpdate=true;
  gpu.autoClear=false;gpu.render(overlay,eye);gpu.autoClear=true
 }
 function pick(e){
  if(!camera)return null;
  const r=canvas.getBoundingClientRect(),u=e.clientX-r.left,v=e.clientY-r.top;
  const radius=e.pointerType==='touch'?17:10,candidates=[];
  for(const p of points){
   if(!isPart(p)||!p.s.obj.visible)continue;
   const q=pos(p,tmp).project(camera),dx=(q.x+1)*.5*r.width-u,dy=(1-q.y)*.5*r.height-v;
   const d=dx*dx+dy*dy;
   if(d<=radius*radius)candidates.push({p,d,x:q.x,y:q.y,z:q.z})
  }
  candidates.sort((a,b)=>a.d-b.d||a.z-b.z);
  const visible=surfaces.filter(s=>s.obj.visible).map(s=>s.obj);
  for(const c of candidates){
   caster.setFromCamera(c,camera);
   const hit=caster.intersectObjects(visible,false)[0];
   if(!hit||hit.distance+.005>=pos(c.p,rayPoint).distanceTo(caster.ray.origin))return c.p
  }
  return null
 }
 const bounded=x=>Math.round(max(-200,min(200,x))*10)/10;
 function influences(){
  const weights=new Map([[selected.id,1]]);
  let front=[selected.id];
  for(let step=1;step<=rings;step++){
   const next=[];
   for(const id of front)for(const k of points[id].links){
    if(weights.has(k)||points[k].part!==selected.part)continue;
    weights.set(k,step===1?(rings===1?.38:.57):.22);next.push(k)
   }
   front=next
  }
  return weights
 }
 function edit(values,source,reset=false){
  const mesh={...source},start=offset(selected.id,source);
  const delta=values.map((n,i)=>bounded(n)-start[i]);
  const weights=reset?new Map([[selected.id,1]]):influences(),touched=new Set();
  function applyTo(id,w,sign){
   if(id===undefined||touched.has(id))return;
   touched.add(id);
   const xyz=offset(id,source).map((n,i)=>{
    const base=baseline(id)[i];
    if(reset)return base;
    if(i===0&&mirror&&points[id].mirror===id)return bounded(base+n);
    return bounded(base+n+delta[i]*w*(i===0?sign:1))
   });
   if(xyz.some(Boolean))mesh[id]=xyz;else delete mesh[id]
  }
  for(const [id,w] of weights){
   applyTo(id,w,1);
   if(mirror)applyTo(points[id].mirror,w,-1)
  }
  tuning.changeMesh(mesh);sync()
 }
 function hint(text){$('topoHint').textContent=text}
 function mode(active){
  adding=active;
  $('insert').classList.toggle('active',active);
  $('insert').setAttribute('aria-pressed',active);
  $('insert').textContent=active?'取消加点':'＋ 加顶点';
  hint(active?'点击三角面内部加点，避开边线。':'选中点后可减点，会并入最近的相邻点。')
 }
 function insert(e){
  const r=canvas.getBoundingClientRect();
  caster.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
  const hit=caster.intersectObjects(surfaces.filter(s=>s.obj.visible).map(s=>s.obj),false)[0];
  if(!hit){hint('请点在模型的三角面内');return}
  const si=surfaces.findIndex(s=>s.obj===hit.object),s=surfaces[si];
  const {a,b,c}=hit.face;
  if(part!=='全部'&&part!==triangleRegion([a,b,c].map(k=>points[s.ids[k]].part))){hint('请选择当前部位的面，或开启单独显示');return}
  const p=k=>new T.Vector3().fromBufferAttribute(s.position,k);
  const q=hit.object.worldToLocal(hit.point.clone());
  const w=T.Triangle.getBarycoord(q,p(a),p(b),p(c),new T.Vector3());
  if(!w||Math.min(w.x,w.y,w.z)<.007){hint('太靠近边线，请往三角面内侧点');return}
  try{
   tuning.meshOp([0,si,a/3,w.y,w.z]);rebuild();
   selected=points.at(-1);mode(false);sync();
   hint('已新增顶点 #'+(selected.id+1)+'，可直接拖动')
  }catch(err){hint(err.message)}
 }
 function collapse(){
  if(!selected||!selected.active||action)return;
  const q=pos(selected,new T.Vector3());
  const near=[...selected.links].map(id=>[id,pos(points[id],tmp).distanceToSquared(q)]).sort((a,b)=>a[1]-b[1]);
  const id=selected.id;
  for(const [target] of near){
   try{
    tuning.meshOp([1,id,target]);rebuild();selected=points[target];mode(false);sync();
    hint('已将 #'+(id+1)+' 合并到 #'+(target+1));return
   }catch(err){if(!selected)break}
  }
  hint('此点无法安全合并，请换一个点')
 }
 function down(e){
  if(!on)return false;
  if(!camera)return true;
  if(action)return true;
  const base={id:e.pointerId,x:e.clientX,y:e.clientY,unit:2*camera.top/canvas.clientHeight};
  if(e.button===2||e.button===1||e.shiftKey){
   action={...base,pan:true,px:view.panX,py:view.panY};return true
  }
  if(adding){insert(e);return true}
  const point=pick(e);
  if(!point){hover=null;return false}
  selected=hover=point;
  // Transform the view-plane drag to this rigid part's unscaled local axes.
  const inverse=point.s.obj.matrixWorld.clone().invert().multiply(camera.matrixWorld);
  action={...base,axis:new T.Matrix3().setFromMatrix4(inverse),source:modelEdit.current.mesh||{},start:offset(point.id)};
  sync();return true
 }
 function move(e){
  if(!on)return false;
  if(!action){
   if(!e.buttons){hover=pick(e);canvas.style.cursor=adding||hover?'crosshair':''}
   return false
  }
  if(action.id!==e.pointerId)return true;
  const a=action,dx=e.clientX-a.x,dy=e.clientY-a.y;
  if(a.pan){view.panX=a.px-dx*a.unit;view.panY=a.py+dy*a.unit;return true}
  if(!a.moved&&dx*dx+dy*dy<4)return true;
  a.moved=true;
  const delta=tmp.set(dx,-dy,0).multiplyScalar(a.unit*1000*(e.altKey?.15:1)).applyMatrix3(a.axis).toArray();
  edit(delta.map((v,i)=>a.start[i]+v),a.source);return true
 }
 function end(){
  if(!action)return;
  action=null;tuning.commit();sync()
 }
 function sync(){
  if(!on)return;
  rebuild();
  const p=selected,mesh=modelEdit.current.mesh||{};
  $('vertexInfo').textContent=p?p.part+'  /  #'+(p.id+1):'在模型上点选一个顶点';
  $('modified').textContent=modelEdit.topology.live+' 点 · '+changedCount(mesh)+' 已移动';
  $('removeVertex').disabled=!p;
  $('unpin').disabled=!p||!changed(p.id,mesh)&&!(mirror&&changed(p.mirror,mesh));
  $('match').textContent=!mirror?'':!p?'仅联动有镜像配对的点':p.mirror===undefined?'此点没有镜像配对':p.mirror===p.id?'中心点已锁定左右位置':'联动点 #'+(p.mirror+1);
  for(let i=0;i<3;i++){
   const box=$('coord'+i);if(document.activeElement!==box)box.value=p?offset(p.id)[i].toFixed(1):'';
   for(const el of box.parentElement.querySelectorAll('button,input'))el.disabled=!p
  }
 }
 function center(){view.panX=view.panY=0}
 function framePart(){
  center();studio.focus(({眼镜:4.2,刘海:3.8,长裙:2.1,拼布帽:2.8,短斗篷:2.8,面部:3.8,发型:2.8,猫耳:2.8,脖子:5.3,肩膀:3.1,上衣:2.45,手臂:2.18,手部:3.15,长裤:2.25,鞋子:3.65,尾巴:2.6})[part]||1);
  if(part==='尾巴')$('back').click()
 }
 function targetY(headY,base){
  if(extraCast&&part!=='全部'){
   let lo=Infinity,hi=-Infinity;
   for(const p of points)if(isPart(p)){const y=p.s.position.getY(p.k);lo=Math.min(lo,y);hi=Math.max(hi,y)}
   return lo<=hi?(lo+hi)*.5:base
  }
  const hip=.697*modelEdit.current.legs/100;
  return ({面部:headY,发型:headY+.03,猫耳:headY+.12,
    脖子:(headY+hip+.30+.406*(modelEdit.current.trunk/100-1))*.5,
    肩膀:hip+.356+.406*(modelEdit.current.trunk/100-1)+modelEdit.current.shoulderY*.001,上衣:hip+.17,手臂:hip+.15,手部:hip+.30+.406*(modelEdit.current.trunk/100-1)+modelEdit.current.shoulderY*.001-.38*modelEdit.current.arms/100,
    长裤:hip*.48,鞋子:.11,尾巴:hip-.18})[part]??base
 }
 function open(){
  on=true;selected=hover=null;
  $('options').innerHTML=`<section id="vertexTools">
   <div class="vrow"><strong>编辑顶点</strong><span id="modified"></span></div>
   <div class="topobar"><button id="insert">＋ 加顶点</button><button id="removeVertex">− 减顶点</button></div>
   <div id="topoHint" role="status"></div>
   <div class="vrow"><select aria-label="编辑部位"  id="region"></select><label><input type="checkbox" id="isolate">单独显示</label></div>
   <div class="vrow"><label><input type="checkbox" id="mirror">对称移动</label><select id="rings" aria-label="影响范围"><option value="0">只移动单点</option><option value="1">带动一圈</option><option value="2">带动两圈</option></select></div>
   <div id="match"></div>
   <div class="vrow detail"><strong id="vertexInfo"></strong><button id="unpin">还原选点</button></div>
   <div id="coordinates"></div>
   <div class="vrow viewbtn"><button id="farther">缩小</button><button id="recenter">居中</button><button id="closer">放大</button></div>
   <p>加减点只操作一侧。拖动白点改形，拖空白旋转。右键拖动平移，滚轮缩放。按住 Alt 慢移。<br>数值为相对默认造型的局部偏移，单位毫米。绿色为已改，橙色为选中。</p>
  </section>`;
  for(const name of extraCast?['全部',...new Set(points.map(p=>p.part))]:['全部','面部','发型','猫耳','脖子','肩膀','上衣','手臂','手部','长裤','鞋子','尾巴'])$('region').add(new Option(name==='全部'?'全身':name,name));
  mode(false);
  $('insert').onclick=()=>mode(!adding);
  $('removeVertex').onclick=collapse;
  $('region').value=part;$('region').onchange=e=>{part=e.target.value;selected=hover=null;framePart();sync()};
  $('mirror').checked=mirror;$('mirror').onchange=e=>{mirror=e.target.checked;sync()};
  $('isolate').checked=isolated;$('isolate').onchange=e=>{isolated=e.target.checked};
  $('rings').value=rings;$('rings').onchange=e=>rings=+e.target.value;
  $('unpin').onclick=()=>{edit([0,0,0],modelEdit.current.mesh||{},true);tuning.commit()};
  $('closer').onclick=()=>studio.magnify(1.3);$('farther').onclick=()=>studio.magnify(1/1.3);$('recenter').onclick=framePart;
  ['X　左右','Y　上下','Z　前后'].forEach((label,i)=>{
   const row=document.createElement('div');row.className='vrow coordinate';
   row.innerHTML='<label for="coord'+i+'">'+label+'</label><button aria-label="减小'+label+'">−</button><input id="coord'+i+'" type="number" min="-200" max="200" step="0.1"><button aria-label="增加'+label+'">+</button>';
   $('coordinates').append(row);
   const box=$('coord'+i);
   function set(n){
    if(!selected||!Number.isFinite(n))return;
    const v=offset(selected.id).slice();v[i]=n;
    edit(v,modelEdit.current.mesh||{});tuning.commit();box.value=offset(selected.id)[i].toFixed(1)
   }
   box.onchange=()=>set(box.value===''?offset(selected.id)[i]:Number(box.value));
   box.onkeydown=e=>{if(e.key==='Enter')box.blur()};
   row.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>set(offset(selected.id)[i]+(k?1:-1)))
  });
  
  $('wave').disabled=$('spin').disabled=true;
  $('stageTip').textContent='拖点改形　·　拖空白旋转　·　右键平移　·　滚轮缩放';
  framePart();sync()
 }
 function close(){
  if(!on)return;
  end();on=false;adding=false;camera=null;canvas.style.cursor='';center();
  for(const s of surfaces){s.obj.visible=true;s.obj.geometry=s.geo}
  $('spin').disabled=$('wave').disabled=false;
  $('stageTip').textContent='拖动旋转　·　滚轮缩放　·　双击滑杆还原单项'
 }
 canvas.addEventListener('contextmenu',e=>{if(on)e.preventDefault()});
 canvas.addEventListener('lostpointercapture',end);
 canvas.addEventListener('pointercancel',end);
 addEventListener('blur',end);
 return {changedCount,get camera(){return camera},get on(){return on},get busy(){return !!action},open,close,sync,showParts,draw,down,move,view,center,targetY}
})();
