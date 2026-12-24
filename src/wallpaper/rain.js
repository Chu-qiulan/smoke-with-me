
// Two endpoints per drop share a world-space phase, so streaks are occluded
// by the train, buildings, rail and characters without a full-screen overlay.
const rainScene=(()=>{
 const count=4050,xyz=new Float32Array(count*6),drop=new Float32Array(count*6);
 let state=9981;
 function random(){state=state*16807%2147483647;return state/2147483647}
 for(let i=0;i<count;i++){
  const z=i<72?.83+random()*.74:1.51+random()**1.45*14;
  const x=random(),y=random(),speed=3.7+random()*2.5,shine=random();
  for(let j=0;j<2;j++){
   const k=i*6+3*j;
   xyz.set([x,y,z],k);drop.set([speed,shine,j],k)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(xyz,3));
 geo.setAttribute('drop',new T.BufferAttribute(drop,3));
 const lines=new T.LineSegments(geo,new T.ShaderMaterial({
  uniforms:shared,transparent:true,depthWrite:false,
  vertexShader:`attribute vec3 drop;
   varying float alpha;
   uniform float rain,time;uniform vec2 air;uniform vec3 cover;
   void main(){
    float z=position.z;
    float width=z*2.5+1.3,height=max(3.5,z*2.1);
    float dy=drop.z*drop.x*(.014+z*.0019);
    float x=mod(position.x*width-air.y*.193*drop.x+.12*sin(2.1*time+.44*z),width)-width*.5;
    float y=mod(position.y*height-time*drop.x,height)-height*.5+1.32;
    float front=smoothstep(.82,1.74,z);
    alpha=rain*(.13+.34*drop.y)*(.49+.51*front)*(1.-.81*drop.z);
    alpha*=smoothstep(-1.74,-1.4,y)*(1.-smoothstep(.41,.49,abs(y-1.32)/height));
    if(cover.z>0. && y<1.97){
     float radius=distance(vec2(x,-3.956-z),cover.xy);
     alpha*=smoothstep(cover.z*.85,cover.z,radius);
    }
    if(z<1.5)alpha*=smoothstep(1.07,1.21,y);
    gl_Position=projectionMatrix*viewMatrix*vec4(x+.193*air.x*dy,y+dy,-3.956-z,1.);
   }`,
  fragmentShader:`varying float alpha;uniform float dark;
   void main(){gl_FragColor=vec4(mix(vec3(.86,.94,1.),vec3(.6,.76,1.),dark),alpha);}`
 }));
 lines.frustumCulled=false;lines.renderOrder=3;scene.add(lines);
 // Short, staggered splash crowns on the wet handrail.
 const tips=new T.BufferGeometry(),seeds=[];
 for(let i=0;i<64;i++){
  const x=random()*2.7-1.35,z=railZ+(random()-.5)*.192;
  if(abs(x-restingPhone.x)<.105)continue;
  const start=random();
  for(const sign of [-1,1])seeds.push(x,z,start+sign*2)
 }
 tips.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
 const spray=new T.Points(tips,new T.ShaderMaterial({
  uniforms:shared,transparent:true,depthWrite:false,
  vertexShader:`uniform vec3 cover;uniform float time,rain;varying float alpha;
  void main(){
   float a=fract(time*(1.8+fract(position.x)) + fract(position.z*33.)+fract(position.z+position.x));
   float h=clamp(a*3.,0.,1.);
   alpha=rain*(1.-h)*.84;
   if(cover.z>0.)alpha*=smoothstep(cover.z*.85,cover.z,distance(position.xy,cover.xy));
   gl_Position=projectionMatrix*viewMatrix*vec4(position.x+.021*sign(position.z)*h,1.067+.064*h*(1.-h),position.y,1.);
   gl_PointSize=1.75-h;
  }`,
  fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.86,.92,1.,alpha);}`
 }));
 spray.frustumCulled=false;spray.renderOrder=4;scene.add(spray);
 // Small additive pools are attached to lights, including moving headlamps.
 const pools=[];
 const reflection=paint('roadGlint',48,64,'#000',(r)=>{
  for(let y=0;y<64;y++){
   const offset=(random()-.5)*4,gloss=.49+random()*.51;
   for(let x=0;x<48;x++){
    const a=(x-24+offset)/23,b=(y-32)/32;
    const v=floor(239*gloss*max(0,1-a*a-b*b)**2);
    if(v>0)r(x,y,1,1,'rgb('+v+','+v+','+v+')')
   }
  }
 });
 function pool(parent,x,y,z,w,d,color,strength){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
   color,map:reflection,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }));
  mesh.rotation.x=-PI/2;mesh.position.set(x,y,z);
  parent.add(mesh);pools.push({mesh,strength})
 }
 for(const x of [-5.36,3.04,8.34])pool(scene,x,asphalt+.038,-11.4,.95,3.4,0xffb167,.72);
 for(const car of cars){
  const {nose,dir}=car.userData;
  pool(car,nose+.21*dir,.042,.18,.98,1.34,0xffdfa8,.69);
  pool(car,-nose,.044,.24,.48,1.04,0xff462e,.61)
 }
 return (t,amount)=>{
  spray.visible=lines.visible=amount>.001;
  for(const {mesh,strength} of pools){
   mesh.visible=shared.puddles.value>.001;
   mesh.material.opacity=strength*shared.puddles.value*(.78+.22*shared.dark.value)
  }
 }
})();

