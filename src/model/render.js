'use strict';
const $=s=>document.getElementById(s), canvas=$('view');
const gpu=new T.WebGLRenderer({canvas,antialias:false,alpha:false,preserveDrawingBuffer:true});
const scene=new T.Scene(), cam=new T.PerspectiveCamera(66,1,.035,105), frame=new T.WebGLRenderTarget(480,270,{magFilter:T.NearestFilter,minFilter:T.LinearFilter});
const shared={time:{value:0},dark:{value:0},lamp:{value:0},tv:{value:1},size:{value:new T.Vector2()},ao:{value:null},depthSun:{value:null},clouds:{value:textures.cloud}};
function resize(){
 const editing=document.body.classList.contains('editing');
 let a=canvas.clientWidth/max(1,canvas.clientHeight),w=editing?min(960,Math.round(490*a)):min(800,Math.round(320*max(a,1.25))),h=Math.round(w/a);
 cam.aspect=a;cam.fov=a<1?83:65;cam.updateProjectionMatrix();
 gpu.setSize(w,h,false);frame.setSize(w,h);shared.size.value.set(w,h)
}
onresize=resize;resize();
const vertex=`
uniform vec2 size;
attribute vec4 ink;
varying vec3 P,N;
varying vec2 U;
varying vec4 tint;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 P=p.xyz; N=normalize(mat3(modelMatrix)*normal);U=uv;tint=ink;
 vec4 q=projectionMatrix*viewMatrix*p;
 if(q.w>.15&&ink.w> -3.5) q.xy=mix(q.xy,floor(q.xy/q.w*size+0.5)/size*q.w,0.68);
 gl_Position=q;
}`;
const fragment=`
uniform sampler2D tex,ao,depthSun;
uniform float lamp,dark,time,tv;
varying vec3 P,N;
varying vec2 U;
varying vec4 tint;
float sat(float x){return clamp(x,0.,1.);}
float edge(float a,float b,float x){return smoothstep(a,b,x);}
float sq(vec3 x){return dot(x,x);}
void main(){
 vec3 n=normalize(gl_FrontFacing?N:-N);
 vec3 base=tint.rgb*texture2D(tex,U).rgb;
 float em=tint.w;
 vec3 c;
 if(em< -2.5){
  vec3 sun=normalize(vec3(-.56,.74,.41));
  float key=.683+.227*max(dot(n,sun),0.)+.056*n.y-.037*n.x;
  if(em< -3.2&&em> -3.4&&!gl_FrontFacing)key*=.64;
  if(P.y<.13)key*=.68+.32*smoothstep(0.,.13,P.y);
  if(em< -3.5){
   vec3 keyDir=normalize(vec3(-.47,.71,.67));
   float diffuse=dot(n,keyDir);
   key=.654+.18*max(diffuse,0.)+.104*smoothstep(-.05,.4,diffuse)+.046*n.y;
  }
  vec3 soft=mix(vec3(.988,.963,.945),vec3(.53,.67,.93),dark);
  float rim=pow(1.-max(0.,dot(normalize(cameraPosition-P),n)),3.);
  c=base*key*(soft+lamp*vec3(.127,.095,.058));
  c+=step(-3.5,em)*rim*mix(vec3(.44,.26,.11),vec3(.09,.25,.34),dark)*max(0.,.25-n.x);
  c+=vec3(.03,.017,.04);
  c*=1.-.174*exp(-pow(abs(P.y-1.078)*14.,2.));
  c*=1.-.095*exp(-pow(abs(P.y-.655)*24.,2.));
  c=min(c,vec3(.84,.814,.778))+max(c-vec3(.84,.814,.778),vec3(0.))*.37;
 }else if(em< -1.5){
  c=base*(.82+.18*n.y+.12*n.x+.1*n.z);
  c*=mix(vec3(1.,.78,.77),vec3(.24,.29,.52),dark);
  float mist=1.-exp(-max(0.,length(P.xz)-6.)*.036);
  c=mix(c,mix(vec3(1.,.57,.49),vec3(.16,.27,.47),dark),mist);
 }else{
 vec3 L=vec3(.12,2.31,-.28)-P;
 vec3 V=vec3(1.56,1.04,-1.94)-P;
 float room=sat((P.z+3.72)*10.);
 float wall=min(2.51-abs(P.x),min(P.z+3.59,3.74-P.z));
 float corners=.62+.38*edge(0.,.62,wall+(.12+.5*(1.-abs(n.y))));
 corners*=.67+.33*edge(0.,.47,min(P.y,2.67-P.y)+.48*abs(n.y));
 float occlusion=mix(1.,texture2D(ao,clamp((P.xz+vec2(2.55,3.7))/vec2(5.1,7.5),.001,.999)).r,1.-edge(.055,.53,P.y));
 float window=1./(1.+.24*sq(vec3(P.x*.88,(P.y-1.)*.6,P.z+3.55)));
 vec3 amb=mix(vec3(.372,.406,.531),vec3(.125,.14,.26),dark)*(.88+.23*n.y-.09*n.z);
 amb+=mix(vec3(.473,.36,.27),vec3(.17,.35,.52),dark)*window*(.92-.36*n.z);
 amb*=1.+.18*n.x;
 if(P.z< -3.06&&P.z> -3.39&&abs(P.x)>.74)amb*=.95+.43*n.x+.17*n.z+.135*sin(P.x*48.);
 float z=max(0.,P.z+3.52);
 vec2 hit=vec2(P.x+z*.32,P.y+z*.414);
 float pen=.008+z*.009;
 float lit=1.-edge(.99-pen,.99+pen,abs(hit.x));
 lit*=1.-edge(2.22-pen,2.22+pen,hit.y);
 lit*=edge(.022-pen,.026+pen,abs(hit.x))*edge(.02-pen,.03+pen,abs(hit.y-1.03));
 lit*=edge(.013-pen,.023+pen,abs(mod(hit.x+.51+.16,.32)-.16)+step(1.52,hit.y));
 lit*=edge(.014-pen,.027+pen,abs(hit.y-1.59));
 vec2 st=vec2(hit.x/2.8+.5,hit.y/2.5);
 float visibility=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  float depth=texture2D(depthSun,st+vec2(float(i),float(j))*.003).r*8.;
  visibility+=smoothstep(z-.069,z-.021,depth)/9.;
 }
 lit*=.055+.945*visibility;
 lit=mix(1.,lit,room);
 vec3 sun=normalize(vec3(.32,.414,-1.));
 float beam=lit*(.17+max(dot(n,sun),0.)*1.19);
 vec3 warm=mix(vec3(1.6,.94,.33),vec3(.17,.36,.65),dark)*beam;
 float pool=lamp*(.42+max(0.,dot(n,normalize(L))))*1.33/(1.+sq(L)*.43);
 float crt=tv*(.33+max(0.,dot(n,normalize(V))))*(.92+.08*sin(time*19.))/(1.+sq(V)*3.6);
 vec3 light=amb+warm+pool*vec3(1.,.79,.51)+crt*vec3(.18,.54,.64);
 if(P.y>.395&&P.y<.407){vec2 t=P.xz-vec2(.25,-.37);t=mat2(.99,-.14,.14,.99)*t;light*=.49+.51*edge(.05,.17,length(t-vec2(.1,-.136)));light*=.46+.54*edge(.04,.09,min(length(t-vec2(-.468,-.213)),length(t-vec2(.473,.148))));} 
 c=base*light*mix(1.,corners*occlusion,room);
 c+=vec3(.056,.028,.078)+mix(vec3(.16,.052,.012),vec3(.014,.052,.09),dark)*window;
 if(em<-.1&&em>-.5)c=mix(vec3(.41,.33,.31),vec3(1.,1.,.82),lamp);
 if(em<-.5){
  float roll=fract(U.y-time*.29);
  float scan=.88+.12*sin(U.y*300.);
  vec3 show=base*vec3(1.0,1.22,1.33)+vec3(.03,.205,.23);
  if(U.y<.14)show+=vec3(.26)*step(.79,sin(floor(U.y*92.)*31.+time*2.2+U.x*14.));
  if(tv>1.5)show=vec3(fract(sin(dot(floor(U*vec2(128.,92.)),vec2(12.34,61.7))+floor(time*14.))*417.42))*.73+.19;
  c=mix(vec3(.085,.072,.13)+base*.04,show*scan*(.9+.11*step(.065,roll)),step(.5,tv));
 }
 if(em>0.)c=mix(c,base*em,min(1.,em));
 }
 gl_FragColor=vec4(c,1.);
}`;
const sky=new T.Mesh(new T.SphereGeometry(82,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:shared,
 vertexShader:`varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float dark,time;uniform sampler2D clouds;varying vec3 D;
 void main(){
 vec3 v=normalize(D);float h=max(0.,v.y);
 vec3 s=mix(vec3(1.,.755,.48),vec3(1.,.423,.37),smoothstep(0.,.19,h));
 s=mix(s,vec3(.32,.245,.55),smoothstep(.11,.55,h));
 s=mix(s,mix(vec3(.32,.51,.67),vec3(.04,.045,.19),smoothstep(.0,.39,h)),dark);
 float d=distance(v,normalize(vec3(.232,.098,-1.)));
 float cl=texture2D(clouds,vec2(atan(v.x,-v.z)*.42+time*.0017,v.y*1.95)).r;
 s+=mix(vec3(.45,.31,.06),vec3(.21,.31,.4),dark)*exp(-d*6.);
 s=mix(s,mix(vec3(1.,.87,.53),vec3(.32,.42,.56),dark),cl*.67);
 s=mix(s,vec3(1.,.99,.84),1.-smoothstep(.043,.046,d));
 gl_FragColor=vec4(s,1.);}`}));
scene.add(sky);
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{...shared,src:{value:frame.texture}},
 vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D src;uniform vec2 size;uniform float time;varying vec2 u;
 void main(){
 vec3 c=texture2D(src,u).rgb;
 vec3 glow=vec3(0.);
 for(int i=0;i<16;i++){
 float j=float(i),a=j*2.4;
 vec3 v=texture2D(src,u+vec2(cos(a),sin(a))*(1.+j*.68)/size).rgb;
 glow+=v*smoothstep(.62,1.,dot(v,vec3(.33,.52,.15)));
 }
 c+=glow*.032;
 c*=1.-.64*dot(u-.5,u-.5);
 c=(c-.22)*1.09+.213;
 vec2 p=floor(gl_FragCoord.xy);
 float b=dot(mod(p,2.),vec2(.5,.75))-mod(p.x,2.)*mod(p.y,2.);
 float grain=fract(sin(dot(p,vec2(12.4,44.15))+floor(time*12.))*1289.);
 c=floor(c*31.+b+.135+(grain-.5)*.65)/31.;
 gl_FragColor=vec4(c,1.);
 }`
})));
// Bake an orthographic depth pass for furniture in the path of the sunset.
function bakeSun(){
 const map=new T.WebGLRenderTarget(768,768,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
 varying float z;
 void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 z=(p.z+3.52)/8.;
 vec2 hit=p.xy+vec2(.32,.414)*z*8.;
 gl_Position=vec4(hit.x/1.4,hit.y/1.25-1.,z*2.-1.,1.);
 }`,fragmentShader:`varying float z;void main(){if(z<.017)discard;gl_FragColor=vec4(z,z,z,1.);}`});
 const old=[];scene.traverse(m=>{if(m.isMesh){old.push(m);m.frustumCulled=false}});
 sky.visible=false;rotor.visible=false;door.visible=false;
 scene.overrideMaterial=mat;gpu.setClearColor(0xffffff);gpu.setRenderTarget(map);gpu.render(scene,cam);
 gpu.setRenderTarget(null);scene.overrideMaterial=null;sky.visible=rotor.visible=door.visible=true;
 old.forEach(m=>m.frustumCulled=true);mat.dispose();shared.depthSun.value=map.texture
}
function addDust(){
 const geometry=new T.BufferGeometry(),particles=[];
 for(let i=0;i<98;i++)particles.push(rand()*1.93-.94,rand()*1.77+.14,rand()*3.8);
 geometry.setAttribute('position',new T.Float32BufferAttribute(particles,3));
 scene.add(new T.Points(geometry,new T.ShaderMaterial({
 uniforms:shared,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float time;varying float k;
 void main(){
 vec3 p=position;float a=time*.37+p.x*22.+p.y*14.;
 p.x+=.071*sin(a)-p.z*.32;
 p.y+=.092*cos(.75*a)-p.z*.32;p.z-=3.23;
 k=.12+.55*pow(.5+.5*sin(a*2.4),3.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=1.;
 }`,
 fragmentShader:`uniform float dark;varying float k;void main(){gl_FragColor=vec4(mix(vec3(1.,.81,.5),vec3(.32,.61,.8),dark),k*.71);}`
 })))
}
function render(){sky.position.copy(cam.position);gpu.setRenderTarget(frame);gpu.render(scene,cam);gpu.setRenderTarget(null);gpu.render(post,ortho)}
// Batch static triangles by texture and animated parent. UVs stay local to each object.
const batches=new Map(),materials={},cube=new T.BoxGeometry(),ico=new T.IcosahedronGeometry(1,0),quad=new T.PlaneGeometry(1,1);
let parent=scene;
function group(x,y,z,ry=0,fn){
 const p=new T.Group(),prev=parent;prev.add(p);parent=p;p.position.set(x,y,z);p.rotation.y=ry;fn?.(p);parent=prev;return p
}
function mesh(g,x,y,z,w,h,d,col,tex='plain',rx=0,ry=0,rz=0,em=0,repeat=null){
 if(!batches.has(parent))batches.set(parent,{});
 const batch=batches.get(parent),o=batch[tex]??={p:[],n:[],u:[],c:[]};
 const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d));
 const nm=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3();
 const {position,normal,uv}=g.attributes;
 for(let i=0;i<(g.index?.count||position.count);i++){
  let k=g.index?g.index.getX(i):i;
  v.fromBufferAttribute(position,k).applyMatrix4(m);o.p.push(v.x,v.y,v.z);
  v.fromBufferAttribute(normal,k).applyMatrix3(nm).normalize();o.n.push(v.x,v.y,v.z);
  let a=uv.getX(k),b=uv.getY(k);
  if(repeat){a*=repeat[0];b*=repeat[1]}
  else if(g===cube&&['wood','wall','cloth','tile'].includes(tex)){
   let X=abs(normal.getX(k)),Y=abs(normal.getY(k)),u=X?d:w,t=Y?d:h;
   if(tex==='wood'&&u<t)[a,b,u,t]=[b,a,t,u];
   let s=tex==='tile'?2:tex==='wall'?.56:1.1;a*=u*s;b*=t*s
  }
  o.u.push(a,b);o.c.push((col>>16)/255,(col>>8&255)/255,(col&255)/255,em)
 }
}
function flush(){
 for(const [p,b] of batches)for(const [name,o] of Object.entries(b)){
 const geo=new T.BufferGeometry();
 for(const [key,a,k] of [['position',o.p,3],['normal',o.n,3],['uv',o.u,2],['ink',o.c,4]])geo.setAttribute(key,new T.Float32BufferAttribute(a,k));
 const mat=materials[name]??=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{...shared,tex:{value:textures[name]}},side:T.DoubleSide});
 p.add(new T.Mesh(geo,mat))
 }
 batches.clear()
}
const box=(...a)=>mesh(cube,...a),rock=(...a)=>mesh(ico,...a);
const panel=(x,y,z,w,h,tex,ry=0,rx=0,rz=0,c=0xffffff,e=0,repeat)=>mesh(quad,x,y,z,w,h,1,c,tex,rx,ry,rz,e,repeat);
function cyl(x,y,z,r,h,c,s=10,t=r,rx=0,ry=0,rz=0,tex='plain',em=0){
 const g=new T.CylinderGeometry(t,r,h,s).toNonIndexed();g.computeVertexNormals();mesh(g,x,y,z,1,1,1,c,tex,rx,ry,rz,em)
}
function line(a,b,r,c,e=0,sides=5){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a)),len=v.length(),rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
 cyl(...a.map((x,i)=>(x+b[i])*.5),r,len,c,sides,r,rot.x,rot.y,rot.z,'plain',e)
}
function surface(rows,col,tex='plain',rep=[1,1]){
 const g=new T.BufferGeometry(),p=[],uv=[];
 for(let j=1;j<rows.length;j++)for(let i=1;i<rows[0].length;i++){
 for(let [a,b] of [[i-1,j-1],[i-1,j],[i,j],[i-1,j-1],[i,j],[i,j-1]]){p.push(...rows[b][a]);uv.push(a/(rows[0].length-1),b/(rows.length-1))}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(g,0,0,0,1,1,1,col,tex,0,0,0,0,rep)
}
