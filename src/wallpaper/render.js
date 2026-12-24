
'use strict';
const $=s=>document.getElementById(s), canvas=$('view');
const gpu=new T.WebGLRenderer({canvas,antialias:false,alpha:false,preserveDrawingBuffer:true});
const scene=new T.Scene(), cam=new T.PerspectiveCamera(66,1,.035,105), frame=new T.WebGLRenderTarget(480,270,{magFilter:T.NearestFilter,minFilter:T.LinearFilter});
const shared={powder:{value:0},puddles:{value:0},prism:{value:0},seasons:{value:new T.Vector4(0,0,0,1)},daylight:{value:0},air:{value:new T.Vector2()},cover:{value:new T.Vector3()},festivalLight:{value:new T.Vector3()},beacon:{value:new T.Vector2()},rain:{value:0},snow:{value:1},time:{value:0},dark:{value:0},lamp:{value:0},tv:{value:1},size:{value:new T.Vector2()},ao:{value:null},depthSun:{value:null},clouds:{value:textures.cloud}};
// Move the camera around a plane just behind the actor. The rail stays
// nearly fixed while the distant skyline shifts with the viewer's gaze.
const viewOffset=new T.Vector2(),viewGoal=new T.Vector2();
const stillView=matchMedia('(prefers-reduced-motion: reduce)');
function homeView(){viewGoal.set(0,0)}
window.addEventListener('pointermove',e=>{
 if(!e.isPrimary||e.pointerType==='touch'||stillView.matches)return;
 const a=canvas.getBoundingClientRect();
 viewGoal.set((e.clientX-a.left)/a.width*2-1,1-(e.clientY-a.top)/a.height*2).clampScalar(-1,1)
},{passive:true});
document.documentElement.addEventListener('pointerleave',homeView);
window.addEventListener('blur',homeView);
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')homeView()});
function moveView(dt){
 if(stillView.matches)homeView();
 viewOffset.lerp(viewGoal,1-Math.exp(-5.25*dt));
 const gain=prefs.parallax*.01;
 const x=.042*viewOffset.x*gain,y=.023*viewOffset.y*gain;
 cam.position.set(.02+x,1.418+y,-3.956);
 cam.rotation.set(-.062-y/1.36,.014-.103*(1-T.MathUtils.smoothstep(cam.aspect,1.32,1.68))+x/1.36,0,'YXZ');
 cam.updateMatrixWorld()
}
function resize(){
 const a=canvas.clientWidth/max(1,canvas.clientHeight),h=Math.round(min(900,max(412,540/a))),w=Math.round(min(1152,a*h));
 cam.aspect=a;cam.fov=2*Math.atan(max(.449,.603/a))*180/PI;
 cam.updateProjectionMatrix();moveView(0);
 gpu.setSize(w,h,false);frame.setSize(w,h);shared.size.value.set(w,h)
}
onresize=resize;resize();

const vertex=`
uniform vec2 size,air;uniform float time;
attribute vec4 ink;
varying vec3 P,N;
varying vec2 U;
varying vec4 tint;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 P=p.xyz; N=normalize(mat3(modelMatrix)*normal);U=uv;tint=ink;
// Three tags on outdoor meshes only. Keep the support points still.
 if(ink.w< -2.11 && ink.w> -2.19){
  float a=time*2.6+P.x*2.3+P.z*.58;
  float flow=air.x*(.88+.12*sin(a));
  if(ink.w> -2.13){
   float root=smoothstep(-.81,.51,P.y);
   P.x-=root*.105*flow;P.y+=.024*root*flow*sin(a*1.77);
  }else if(ink.w> -2.15){
   float u=fract((P.x+2.52)/9.6);
   float slack=sin(3.141593*u);
   P.z+=slack*flow*(.16+.05*sin(a*.24));P.y+=slack*.077*flow;
  }else if(ink.w> -2.17){
   float w=uv.y*uv.y;
   P.x-=flow*w*.147;P.z+=flow*w*(.107+.091*sin(a+4.*uv.y));
   P.y+=flow*w*(.05+.028*sin(1.52*a+uv.y*4.));
  }else{
   P.x-=smoothstep(.22,1.15,P.y)*.081*flow;
   P.y+=.018*flow*sin(a+4.*P.x);
  }
  p.xyz=P;
 }

 vec4 q=projectionMatrix*viewMatrix*p;
 if(q.w>.15&&ink.w> -3.5) q.xy=mix(q.xy,floor(q.xy/q.w*size+0.5)/size*q.w,0.68);
 gl_Position=q;
}`;
const fragment=`
uniform float powder,puddles;
uniform sampler2D tex,ao,depthSun;
uniform vec4 seasons;uniform vec3 festivalLight;uniform vec2 beacon;uniform float rain,snow,lamp,dark,time,tv;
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
// Palette by crown and small clusters of leaves on the existing wind mesh.
 if(em< -2.11 && em> -2.13){
  vec3 p=floor(P*18.);
  float speck=fract(sin(dot(p,vec3(12.9898,78.233,39.35)))*43758.54);
  float lightness=clamp(2.25*tint.r-.45+.23*n.y+.32*(speck-.5),0.,1.);
  vec3 blossom=mix(vec3(.64,.27,.45),vec3(1.08,.91,.97),lightness);
  vec3 leaves=mix(vec3(.08,.26,.23),vec3(.43,.82,.34),lightness);
  vec3 maple=mix(vec3(.53,.085,.095),vec3(1.02,.58,.095),lightness);
  vec3 evergreen=mix(vec3(.16,.22,.29),vec3(.51,.59,.62),lightness);
  base=seasons.x*blossom+seasons.y*leaves+seasons.z*maple+seasons.w*evergreen;
  base+=step(.91,speck)*vec3(.24,.19,.14)*(1.-seasons.w);
 }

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
  c+=vec3(.03,.017,.04)+dark*base*vec3(.14,.065,.04)*max(0.,n.z);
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
 if(em>0.)c=mix(c,base*em*(1.-.11*dark),min(1.,em));
 }
 if(em< -2.2&&em> -2.5 && powder<.99){
   vec2 u=floor(gl_FragCoord.xy/2.);
   if(fract(sin(dot(u,vec2(12.971,75.171)))*43112.1)>powder)discard;
 }
 // Snow clings to upward-facing surfaces, leaving the road wheel tracks clear.
 if(powder>0. && em< -1.5 && em>=-2.5){
   vec2 cell=floor(P.xz*58.);
   float speck=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.54);
   float cover=smoothstep(.39,.91,n.y+.23*(speck-.5));
   if(P.y< -1.69 && P.z< -9. && P.z> -12.6){
    float path=abs(abs(P.z+10.93)-.69);
    cover*=.19+.34*smoothstep(.18,.38,path);
   }
   if(P.z> -5.45 && P.y>1. && P.y<1.09)cover*=.18;
   if(em< -2.2)cover=.98;
   vec3 frostColor=mix(vec3(.79,.79,.865),vec3(.29,.364,.546),dark)*(.75+.21*n.y+.07*speck);
   c=mix(c,frostColor,powder*cover);
 }
 float haze=smoothstep(1.4,24.,length(cameraPosition-P));
 c=mix(c,mix(vec3(.64,.62,.72),vec3(.16,.225,.355),dark),snow*haze*.43);
 if(puddles>.001||rain>.001){
  vec3 mist=mix(vec3(.503,.546,.658),vec3(.12,.183,.304),dark);
  if(em< -1.5&&em>=-2.5){
   vec3 storm=base*mix(vec3(.59,.64,.76),vec3(.182,.24,.43),dark)*(.83+.17*n.y+.09*n.z);
   c=mix(c,storm,max(rain,puddles*.51)*.81);
   if(n.y>.6){
    vec2 wetCell=floor(P.xz*vec2(29.,108.));
    float spark=fract(sin(dot(wetCell,vec2(17.13,61.73)))*31739.);
    float mirror=pow(max(0.,1.-abs(P.x-.23*(cameraPosition.z-P.z))*.58),3.);
    if(P.y< -1.68&&P.z> -12.65&&P.z< -9.){
     c+=puddles*(.034+.052*spark+mirror*.16)*mix(vec3(.78,.68,.67),vec3(.29,.55,.94),dark);
    }else if(P.z> -5.45&&P.y>1.04&&P.y<1.08){
     c+=puddles*(.09+.07*spark+mirror*.23)*mix(vec3(1.,.84,.73),vec3(.39,.64,1.),dark);
    }else c+=puddles*.075*vec3(.7,.83,1.);
   }
  }else if(em< -2.5)c*=mix(vec3(1.),vec3(.89,.94,1.),rain);
  c=mix(c,mist,rain*haze*(em>0.?.2:.68));
 }

if(P.z> -5.55&&em< -1.5){
  float edgeGlow=1.-abs(dot(n,normalize(cameraPosition-P)));
  c+=festivalLight*(.078+.18*edgeGlow+.094*max(0.,n.y));
 }
 // Red light reflected from the moving emergency vehicle, in world coordinates.
// Keep the sky, apartment windows, emissive panels and phone UI unaffected.
 if(beacon.y>0.001 && em< -1.5){
  float dx=beacon.x-P.x;
  vec3 red=vec3(1.,.077,.069);
  if(P.z> -5.55){
   vec3 incident=normalize(vec3(dx,-.92-P.y,-11.65-P.z));
   float face=max(0.,dot(n,incident));
   float edgeLight=1.-abs(dot(n,normalize(cameraPosition-P)));
   float wash=1.-smoothstep(.55,6.8,abs(dx));
   float sweep=1.-smoothstep(.0,1.14,abs(.26*beacon.x-P.x+.29*(P.y-1.1)));
   float response=.075+.33*face+.19*edgeLight*edgeLight;
   if(em>=-2.5)response=.19+.28*face+.11*rain;
   c+=red*response*beacon.y*wash*(.24+.76*sweep)*(.67+.44*dark);
  }else if(P.z> -13.9&&P.z< -8.6){
   if(abs(em+2.1)<.01)c+=base*(.11+.18*dark+.06*rain);
   float spread=1.-smoothstep(.12,2.65,abs(dx));
   float road=1.-smoothstep(.1,2.85,abs(P.z+11.65));
   float reflection=P.y< -1.67?(.28+.22*rain)*max(0.,n.y):.105;
   c+=red*reflection*beacon.y*spread*road;
  }
 }

gl_FragColor=vec4(c,1.);
}`;
const sky=new T.Mesh(new T.SphereGeometry(82,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:shared,
 vertexShader:`varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec4 seasons;uniform float dark,time,snow,rain,daylight;uniform float prism;uniform sampler2D clouds;varying vec3 D;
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
// Moon and sparse pixel stars behind the same moving cloud bank.
 vec3 nightSky=mix(vec3(.185,.228,.435),vec3(.035,.049,.158),smoothstep(.0,.42,h));
 vec2 uv=vec2(atan(v.x,-v.z),asin(v.y));
 vec2 star=uv*58.;
 vec2 cell=floor(star);float key=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.54);
 float twinkle=.65+.25*sin(time*1.7+key*403.);
 float sparkle=1.-smoothstep(.027,.099,length(fract(star)-.5));
 nightSky+=vec3(.82,.9,1.)*step(.903,key)*twinkle*sparkle*smoothstep(.04,.14,h);
 float md=distance(v,normalize(vec3(.248,.212,-1.)));
 nightSky+=vec3(.239,.354,.525)*exp(-md*10.);
 nightSky=mix(nightSky,vec3(.91,.962,1.),1.-smoothstep(.038,.041,md));
 nightSky=mix(nightSky,vec3(.214,.265,.435),cl*.54);
 vec3 blueSky=mix(vec3(.99,.83,.7),vec3(.27,.56,.88),smoothstep(.015,.39,h));
 blueSky=mix(blueSky,vec3(.96,.94,.94),cl*.68);
 blueSky+=vec3(.44,.39,.28)*exp(-length(v-normalize(vec3(.24,.41,-1.)))*14.);
 s=mix(s,blueSky,daylight);
 // Change the horizon and upper sky separately. Preserve the sun and moon.
 float altitude=smoothstep(.015,.39,h);
 vec3 hue=seasons.x*mix(vec3(.034,.025,.085),vec3(.07,.034,.14),altitude)
         +seasons.y*mix(vec3(-.01,.075,.025),vec3(-.12,.09,.145),altitude)
         +seasons.z*mix(vec3(.058,.02,-.096),vec3(.07,-.043,-.074),altitude)
         +seasons.w*mix(vec3(-.065,.06,.12),vec3(-.15,.105,.18),altitude);
 s+=hue*(.93-.48*daylight)*smoothstep(.04,.09,d);
 nightSky+=smoothstep(.041,.085,md)*(1.-.63*altitude)*
   (seasons.x*vec3(.092,.003,.052)+seasons.y*vec3(-.07,.062,.038)+seasons.z*vec3(.078,.016,-.066)+seasons.w*vec3(.038,.064,.095));
 s=mix(s,nightSky,dark);
 vec3 overcast=mix(mix(vec3(.94,.72,.65),vec3(.35,.415,.625),smoothstep(.0,.38,h)),vec3(.135,.191,.32),dark);
 overcast+=vec3(.098,.114,.124)*cl;
 s=mix(s,overcast,snow*(.63-.28*dark));
 s+=.25*snow*exp(-d*13.)*(1.-dark);
 float storm=texture2D(clouds,vec2(atan(v.x,-v.z)*.64+time*.006,h*3.5+.27)).r;
 vec3 drizzle=mix(vec3(.74,.66,.72),vec3(.21,.265,.40),smoothstep(.0,.32,h));
 drizzle=mix(drizzle,vec3(.092,.133,.231),dark);
 drizzle+=(cl*.075-storm*.14)*(1.-dark*.6);
 drizzle+=mix(vec3(.28,.135,.061),vec3(.09,.17,.24),dark)*exp(-d*8.);
 s=mix(s,drizzle,rain*.96);
 float arc=(length(vec2(v.x-.28,h+.087))-.351)*32.;
 vec3 bands=.54+.45*cos(vec3(-2.,0.,2.)+arc*2.95);
 s=mix(s,bands,.23*prism*(1.-dark)*(1.-smoothstep(.5,1.,abs(arc))));

 gl_FragColor=vec4(s,1.);}`}));
scene.add(sky);
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{...shared,src:{value:frame.texture}},
 vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D src;uniform vec2 size;uniform vec2 looks;uniform vec3 styles;uniform float matte;uniform float time;varying vec2 u;
 void main(){
 if(min(u.y,1.-u.y)<matte){gl_FragColor=vec4(.032,.022,.05,1.);return;}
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
 // Applied before the scene's existing 5-bit dither. Keep the phone and
// the original colour path independent of the camera looks.
vec3 negative=c;
if (looks.x+looks.y>0.) {
 vec2 edge=u-.5;
 float radius=dot(edge,edge);
 vec2 fringe=(vec2(1.,0.)+edge*.68)/size;
 vec3 red=texture2D(src,u+fringe).rgb;
 vec3 blue=texture2D(src,u-fringe).rgb;
 vec3 raw=texture2D(src,u).rgb;
 vec3 split=vec3(red.r-raw.r,0.,blue.b-raw.b);
 vec3 blur=(red+blue-2.*raw);
 float y=clamp(dot(c,vec3(.29,.58,.13)),0.,1.);
 float mid=4.*y*(1.-y);
 vec3 bloom=glow/16.;
 float lum=dot(bloom,vec3(.3,.59,.11));
 // Peach highlights, pink halation, lifted plum shadows and a film-edge leak.
 vec3 warm=c+.12*blur+split*(.075+.32*radius);
 warm=warm*vec3(1.036,.946,.865)+vec3(.074,.022,.058);
 warm+=mid*vec3(.067,.026,.014);
 warm+=vec3(.026,.001,.039)*(1.-y);
 warm+=lum*vec3(.19,.115,.095);
 warm=mix(warm,vec3(1.,.96,.855),smoothstep(.77,1.23,y)*.58);
 float leak=exp(-u.x*8.-(u.y-.19)*(u.y-.19)*6.);
 warm+=leak*vec3(.225,.065,.023);
 warm+=vec3(.104,.033,.08)*smoothstep(.11,.53,radius);
 // Cyan mid-tones, indigo blacks and the faint line structure of a pocket DV camera.
 vec3 cool=c+.077*blur+split*(.16+.49*radius);
 cool=mix(cool,vec3(y),.34)*vec3(.74,1.018,1.125);
 cool+=vec3(.023,.032,.093)+mid*vec3(-.022,.048,.061);
 cool+=bloom*vec3(.036,.133,.191)+lum*vec3(.08,.098,.15);
 cool+=smoothstep(.62,1.,y)*vec3(.132,.032,.013);
 cool*=1.-vec3(.54,.40,.19)*radius;
 cool+=vec3(.036,.021,.078)*smoothstep(.1,.46,radius);
 // Leave amber windows and the red channel of skin in the cool exposure.
 float amber=smoothstep(.045,.36,raw.r-raw.b);
 cool=mix(cool,c,amber*.58+.13*smoothstep(.26,.63,y));
 cool.r+=.052*mid+.029*amber;
 cool.b-=.028*mid;
 cool*=1.+.035*(mod(p.y,2.)-.5);
 // Gentle highlight shoulder retains detail around lights.
 warm-=max(warm-.84,vec3(0.))*.53;
 cool-=max(cool-.82,vec3(0.))*.55;
 c+=looks.x*(warm-c)+looks.y*(cool-c);
 c+=(grain-.5)*(.012*looks.x+.023*looks.y);
}


// Each contribution uses the same original exposure during interrupted fades.
if(dot(styles,vec3(1.))>0.){
 float l=clamp(dot(negative,vec3(.299,.587,.114)),0.,1.);
 vec3 halo=glow/16.;
 float g=grain-.5;
 float fall=dot(u-.5,u-.5);
 // Film-inspired print curves, with the most grain in middle exposures.
 float midtone=4.*l*(1.-l);
 float noise=g*(.025+.037*midtone);
 vec3 dye=clamp(negative,0.,1.1);
 if(styles.x>0.){
  // Gold 200: dense reds, honey midtones, soft yellow highlights.
  vec3 gold=mix(dye,smoothstep(vec3(.025),vec3(.98),dye),.27);
  gold=mix(vec3(l),gold,1.075);
  gold=gold*vec3(1.06,1.007,.843)+vec3(.038,.026,.026);
  gold+=midtone*vec3(.066,.049,-.032);
  gold+=halo*vec3(.142,.081,.03);
  gold=mix(gold,vec3(1.,.969,.854),.52*smoothstep(.79,1.12,l));
  gold-=max(gold-.85,vec3(0.))*.48;
  gold*=1.-.32*fall;
  c+=styles.x*(gold+noise-negative);
 }
 if(styles.y>0.){
  // Superia: cooler greens in the shadows, rich blues and pink highlights.
  float skin=smoothstep(.03,.37,dye.r-dye.b)*smoothstep(.26,.72,l);
  vec3 fuji=mix(dye,smoothstep(vec3(.018),vec3(.985),dye),.32);
  fuji=mix(vec3(l),fuji,1.12);
  fuji=fuji*vec3(.88,1.044,1.043)+vec3(.018,.061,.061);
  fuji+=vec3(-.046,.061,.029)*midtone+vec3(.053,-.044,-.058)*l*l;
  fuji+=halo*vec3(.061,.078,.091);
  fuji=mix(fuji,dye*vec3(1.04,.942,1.033)+vec3(.022,.02,.037),skin*.56);
  fuji-=max(fuji-.85,vec3(0.))*.5;
  c+=styles.y*(fuji*(1.-.29*fall)+noise*1.14-negative);
 }
 if(styles.z>0.){
  // Acros: fine-grained monochrome with separation in the lower midtones.
  float grey=dot(dye,vec3(.32,.59,.09));
  float acros=mix(grey,smoothstep(.038,.958,grey),.46)+dot(halo,vec3(.021,.052,.009));
  acros=.023+.975*acros+noise*.67;
  acros-=max(acros-.9,0.)*.37;
  c+=styles.z*(vec3(acros*(1.-.46*fall))-negative);
 }
}

c=floor(c*31.+b+.135+(grain-.5)*.65)/31.;
 gl_FragColor=vec4(c,1.);
 }`
})));
// Bake an orthographic depth pass for furniture in the path of the sunset.
function render(){sky.position.copy(cam.position);gpu.setRenderTarget(frame);gpu.render(scene,cam);gpu.setRenderTarget(null);gpu.render(post,ortho)}
// Batch static triangles by texture and animated parent. UVs stay local to each object.
const batches=new Map();let materials={};const cube=new T.BoxGeometry(),ico=new T.IcosahedronGeometry(1,0),quad=new T.PlaneGeometry(1,1);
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

