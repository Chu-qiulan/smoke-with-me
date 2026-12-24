
let winter=true,frost=1,raining=false,wet=0;
function weatherChoice(){return winter?3:raining?2:1}
function cycleWeather(){
 prefs.automatic=false;
 // Snow → clear → rain → snow
 const wasRaining=raining;
 raining=!winter&&!raining;winter=wasRaining;
 prefs.weather=weatherChoice();preferences.save();
 tone(1320,.028,.65);tone(1760,.02,.69,.075);tone(2200,.012,.84,.142)
}
// Falling flakes occupy separate world-space depth planes. The nearer ones travel
// faster across the frame and fade just in front of the balcony.
const fallingSnow=(()=>{
 const N=5300,p=new Float32Array(N*3),attr=new Float32Array(N*3);
 for(let i=0;i<N;i++){
  const z=i<135?.52+rand()*1.04:1.56+15*rand()**1.5;
  p.set([rand(),rand(),z],3*i);
  attr.set([rand()*6.28,.27+rand()*.53,rand()],3*i)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 geo.setAttribute('flake',new T.BufferAttribute(attr,3));
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:shared,
  vertexShader:`attribute vec3 flake;
   uniform float time,snow;uniform vec2 air;uniform vec2 size;
   varying float alpha;
   void main(){
    float z=position.z;
    float width=z*2.55+1.1;
    float height=max(3.45,z*2.22);
    float a=flake.x,t=time;
    float breeze=.29*air.y;
    float x=mod(position.x*width-breeze*(.6+flake.y)+.139*sin(1.4*t+a)+.07*cos(2.2*t+a*3.),width)-width*.5;
    float y=mod(position.y*height-t*flake.y+.045*sin(a+2.*t),height)-height*.5+1.35;
    vec4 eye=viewMatrix*vec4(x,y,-3.956-z,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp((.005+.012*flake.z)*size.y*projectionMatrix[1][1]*.5/z,1.,5.);
    float front=smoothstep(.47,1.18,z);
    alpha=snow*(.36+.6*flake.z)*(.69+.31*sin(t*3.+a))*(.28+.72*front);
    alpha*=smoothstep(-1.78,-1.34,y)*(1.-smoothstep(.39,.5,abs(y-1.35)/height));
    if(z<1.4)alpha*=smoothstep(.975,1.107,y);
   }`,
  fragmentShader:`varying float alpha;uniform float dark;
   void main(){
    vec2 p=gl_PointCoord-.5;
    if(abs(p.x)+abs(p.y)>.67)discard;
    gl_FragColor=vec4(mix(vec3(1.,.976,.947),vec3(.835,.91,1.),dark),alpha);
   }`
 });
 const skyfall=new T.Points(geo,material);skyfall.frustumCulled=false;skyfall.renderOrder=3;
 scene.add(skyfall);return skyfall
})();
// Low mounds break up the otherwise flat top of the sill and the roadside.
const snowbanks=group(0,0,0,0,()=>{
 const mound=(x,y,z,w,h,d)=>rock(x,y,z,w,h,d,0xe6eeff,'plain',0,0,0,-2.25);
 for(let i=-28;i<28;i++){
  const x=i*.062;
  const nearObject=x>-.61&&x<.36;
  mound(x,railY-.005,railZ-.076,.067+rand()*.04,.012+rand()*(nearObject?.013:.038),nearObject?.052:.105);
  if(!nearObject||i%3===0)mound(x,railY-.007,railZ+.083,.105+rand()*.054,.014+rand()*.011,.027+rand()*.016)
 }
 for(let i=-45;i<=45;i++){
  mound(i*.265,asphalt+.022,-9.23,.33,.08+rand()*.069,.145);
  mound(i*.265,asphalt+.017,-12.54,.34,.09+rand()*.092,.245)
 }
 for(const {x,z,w,h,d} of blocks){
  if(abs(x)>16)continue;
  box(x,h+.159,z,w+.18,.074,d+.2,0xe7eaff,'plain',0,0,0,-2.25);
  mound(x,h+.165,z+d/2,w*.56,.103,.41)
 }
});
flush();
// Keep coats on all winter, and during snow in other seasons.
function wearWinterOutfit(){
 return festival.occasion!=='summer'&&(daily.season===4||frost>=.5)
}
function weather(dt,t){
 
 const festive=festival.occasion==='summer';
 const speed=festive?1/2:prefs.automatic?1/38:1/5;
 frost=clamp(frost+(!festive&&winter?dt:-dt)*speed,0,1);
 const snow=shared.snow.value=smooth(0,1,frost);
 wet=clamp(wet+(raining?dt:-dt)*speed,0,1);
 shared.rain.value=smooth(0,1,wet);
 seaside.climate(dt,t);rainScene(t,shared.rain.value);
 fallingSnow.visible=snow>.001;
 snowbanks.visible=shared.powder.value>.025;
 if(!guest.parka)guest.parka=winterWear(guest);
 guest.parka(wearWinterOutfit(),t,guest.hairMotion.gust(t));
}

