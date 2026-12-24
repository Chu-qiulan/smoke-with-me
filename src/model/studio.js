'use strict';

const studio=(()=>{

 const eye=new T.OrthographicCamera(-1,1,1,-1,.01,12),actor=resident.root;

 eye.layers.set(1);

 const fill=new T.MeshBasicMaterial({color:0x746880,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});

 const wire=new T.MeshBasicMaterial({wireframe:true,color:0xe4b890});

 let count=0;

 actor.traverse(o=>{if(o.isMesh){o.layers.enable(1);count+=o.geometry.attributes.position.count/3}});

 $('stats').textContent=count+' TRI　/　'+modelEdit.topology.live+' 顶点';

 const labels=['自动','常态','侧目','闭眼','吐舌','惊讶'],maps=[null,'awake','aside','blink','grin','surprise'];

 let neck=false;

 let on=false,spin=false,edges=false,mode=0,angle=-.28,elevation=.04,scale=1,actUntil=-1;

 const base=actor.rotation.y;

 // Project the plane through the actor's vertical axis into the orthographic view.
 // Both the ruler and the shader use centimetres relative to the floor.
 const guide=document.querySelector('.guide'),origin=new T.Vector3();
 const span=new T.Vector2(),centerCm=new T.Vector2();
 let lastScale,lastCenter,lastHeight;
 function updateGrid(){
  eye.updateMatrixWorld();
  origin.copy(actor.position).applyMatrix4(eye.matrixWorldInverse);
  const tilt=cos(elevation);
  span.set(200*eye.right,200*eye.top/tilt);
  centerCm.set(-100*origin.x,-100*origin.y/tilt);
  const height=canvas.clientHeight,px=height/span.y,center=centerCm.y;
  if(!Number.isFinite(px)||px<=0||!Number.isFinite(center))return;
  if(px===lastScale&&center===lastCenter&&height===lastHeight)return;
  lastScale=px;lastCenter=center;lastHeight=height;
  const labelStep=[1,2,5,10,20,50,100,200,500,1000].find(n=>n*px>=31)||Math.ceil(31/px/1000)*1000;
  const tickStep=labelStep>=50?labelStep/5:labelStep===20?5:labelStep===10?2:1;
  const bottom=center-span.y/2,top=center+span.y/2;
  if(!Number.isFinite(tickStep)||bottom+tickStep===bottom)return;
  let k=0;
  for(let cm=Math.ceil(bottom/tickStep)*tickStep;cm<=top;cm+=tickStep){
   const screenY=(top-cm)*px;
   if(screenY<28||screenY>height-5)continue;
   let mark=guide.children[k++];
   if(!mark){mark=document.createElement('span');guide.append(mark)}
   const major=cm%labelStep===0&&screenY<height-52;
   mark.className=major?(cm===0?'zero':'major'):'';
   mark.style.top=screenY+'px';
   mark.textContent=major?String(cm):''
  }
  while(guide.children.length>k)guide.lastElementChild.remove()
 }
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{size:shared.size,span:{value:span},centerCm:{value:centerCm}},depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999,1.);}',
  fragmentShader:`varying vec2 v;uniform vec2 size,span,centerCm;
  float grid(vec2 q,vec2 pixel,float stepCm){
   vec2 d=abs(fract(q/stepCm+.5)-.5)*stepCm/pixel;
   return 1.-smoothstep(.05,1.02,min(d.x,d.y));
  }
  void main(){
   vec2 p=(v-.5)*vec2(size.x/size.y,1.);
   vec3 c=mix(vec3(.18,.15,.23),vec3(.34,.30,.39),max(0.,1.-1.12*length(p)));
   vec2 q=(v-.5)*span+centerCm,pixel=span/size;
   float density=1./max(pixel.x,pixel.y);
   float fine=grid(q,pixel,1.)*smoothstep(3.5,8.,density);
   float mid=grid(q,pixel,5.)*smoothstep(.85,2.75,density);
   float dec=grid(q,pixel,10.)*smoothstep(.32,.95,density);
   float halfM=grid(q,pixel,50.)*smoothstep(.065,.2,density);
   float lines=max(max(.029*fine,.040*mid),max(.064*dec,.081*halfM));
   c+=vec3(.85,.85,1.)*lines;
   vec2 axis=1.-smoothstep(vec2(.14),vec2(1.18),abs(q)/pixel);
   c+=vec3(.05,.068,.055)*axis.x+vec3(.135,.107,.072)*axis.y;
   gl_FragColor=vec4(c,1.);
  }`
 }));
 const gridScene=new T.Scene();
 backdrop.layers.set(1);backdrop.frustumCulled=false;gridScene.add(backdrop);
 function focus(v){

  if(spin){spin=false;$('spin').textContent='自动旋转'}

  angle=0;elevation=0;zoom(v);

 }

 for(const [name,dir] of [['front',0],['side',PI*.5],['back',PI]]){

  $(name).onclick=()=>{focus(scale);angle=dir}

 }

 function toggle(){

  on=!on;active();keys.clear();drag=null;

  $('studio').hidden=!on;$('hud').classList.toggle('hidden',on||hidden);

  document.body.classList.toggle('editing',on);resize();

  if(on){hairMotion.reset();tuning.enter();if(enabled)master.gain.setTargetAtTime(.28,audio.currentTime,.08)}

  else{tuning.leave();actor.rotation.y=base;gpu.setClearColor(0xffffff);if(enabled)master.gain.setTargetAtTime(.62,audio.currentTime,.08)}

 }

 function greet(){if(vertexEdit.on)return;resident.greet(elapsed,0);actUntil=elapsed+2.7}

 function zoom(v){scale=min(vertexEdit.on?10:2.9,max(.12,v));$('zoom').textContent=scale>1?'看全身':'看近景'}

 $('inspect').onclick=$('leave').onclick=toggle;

 $('cycle').onclick=()=>{mode=(mode+1)%labels.length;$('cycle').textContent='表情 · '+labels[mode];actUntil=-1};

 $('zoom').onclick=()=>{vertexEdit.center();zoom(scale===1?2.56:1)};

 $('wave').onclick=greet;

 $('spin').onclick=()=>{$('spin').textContent=(spin=!spin)?'停止旋转':'自动旋转'};

 $('wires').onclick=()=>{$('wires').textContent=(edges=!edges)?'显示贴图':'显示线框'};

 canvas.addEventListener('wheel',e=>{if(on){e.preventDefault();if(vertexEdit.busy)return;

   const old=scale;zoom(scale*Math.exp(-e.deltaY*.0014));

   if(vertexEdit.on){

    const v=vertexEdit.view;

    v.panX+=(2*e.offsetX/canvas.clientWidth-1)*eye.right*(1-old/scale);

    v.panY+=(1-2*e.offsetY/canvas.clientHeight)*eye.top*(1-old/scale)

   }

  }},{passive:false});

 // Deform a preview copy only. Restore source transforms before input,

 // vertex picking, parameter edits and export.

 let rig,lastValue,controls;

 function preview(t,dt,lift=0){if(extraCast)return;

  if(lastValue!==modelEdit.current){

   rig?.dispose();lastValue=modelEdit.current;

   rig=bindResident(resident,lastValue,I);rig.mount();

   controls=Object.values(resident.joints).map(o=>[o,new T.Vector3(),new T.Quaternion()])

  }

  for(const [o,p,q] of controls){p.copy(o.position);q.copy(o.quaternion)}

  rig.swap(true);rig.pose(t,dt,0,0,lift)

 }

 function deform(){if(extraCast)return;

  rig.solve();rig.skin()

 }

 function restorePreview(){if(extraCast)return;

  rig.swap(false);

  for(const [o,p,q] of controls){o.position.copy(p);o.quaternion.copy(q)}

 }

 function drawModel(t,dt){

  const aspect=cam.aspect,headY=extraCast?modelEdit.headY:resident.joints.head.position.y+.697*modelEdit.current.legs/100;

  const fit=canvas.clientHeight<450?1.22:1.088;

  const h=max(fit*max(1,(headY+.275*modelEdit.current.head/100)/1.6)*actor.scale.y,.53/aspect)/scale;

  eye.left=-aspect*h;eye.right=aspect*h;eye.top=h;eye.bottom=-h;eye.updateProjectionMatrix();

  const center=(headY+.265*modelEdit.current.head/100)*.5;

  const edit=vertexEdit.on;

  const collar=extraCast?headY-.21:.697*modelEdit.current.legs/100+.425+.406*(modelEdit.current.trunk/100-1);

  const localY=neck&&scale>1?center+(collar+(headY-collar)*.2-center)*min(1,(scale-1)/.9)-h*.04:edit?vertexEdit.targetY(headY,center)-h*.042:center+(headY+.038-center)*max(0,min(1,(scale-1)/1.38))-h*.042,p=actor.position;

  const y=(localY+h*.042)*actor.scale.y-h*.042;eye.position.set(p.x,y+4*sin(elevation),p.z+4*cos(elevation));eye.lookAt(p.x,y,p.z);

  if(edit){eye.translateX(vertexEdit.view.panX);eye.translateY(vertexEdit.view.panY);vertexEdit.showParts()}

  updateGrid();
  if(spin)angle+=dt*.63;

  actor.rotation.y=angle;

  if(extraCast)extraCast.animate(t,dt,edit,mode);

  else {

  if(edit){

   resident.animate(-20,1,false);

   materials.awake.uniforms.tex.value=textures[maps[mode]||'awake']

  }else resident.animate(t,dt,false);

  if(edit||t>=actUntil){resident.joints.head.rotation.set(0,0,0);resident.joints.body.rotation.z=0}

  if(t>=actUntil&&mode)materials.awake.uniforms.tex.value=textures[maps[mode]];

  if(!edit){preview(t,dt);deform()}

  }

  const d=shared.dark.value,l=shared.lamp.value;

  shared.dark.value=0;shared.lamp.value=.22;

  gpu.setClearColor(0x393648);

  gpu.setRenderTarget(frame);gpu.render(gridScene,eye);gpu.autoClear=false;

  if(edges){



   scene.overrideMaterial=fill;gpu.render(scene,eye);

   if(!edit){scene.overrideMaterial=wire;gpu.autoClear=false}

  }

  if(!edges||!edit)gpu.render(scene,eye);

  if(edit)vertexEdit.draw(eye,edges);

  if(!edit)restorePreview();

  gpu.autoClear=true;gpu.setRenderTarget(null);

  scene.overrideMaterial=null;gpu.render(post,ortho);shared.dark.value=d;shared.lamp.value=l

 }

 return {preview,deform,restorePreview,neckView(active){neck=active},get on(){return on},toggle,greet,focus,magnify(factor){zoom(scale*factor)},frame:drawModel,drag(dx,dy){angle+=dx*.011;elevation=max(-.63,min(.63,elevation+dy*.008))}}

})();

