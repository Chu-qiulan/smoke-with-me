
const wood=0x99614a,deep=0x563e39,iron=0x343240,ivory=0xffebc4,green=0x599486,half=PI/2;
const solids=[],shadows=[];
function shade(x,z,w,d,k=.7){shadows.push([x,z,w,d,k])}
function block(x,z,w,d){solids.push([x-w/2,x+w/2,z-d/2,z+d/2]);shade(x,z,w,d)}
const timber=(x,y,z,w,h,d,c=wood,ry=0)=>box(x,y,z,w,h,d,c,'wood',0,ry);
function cord(points,r,c,e=0){for(let i=1;i<points.length;i++)line(points[i-1],points[i],r,c,e)}
function plant(x,y,z,h){
 cyl(x,y+h*.17,z,h*.127,h*.34,0xba5539,8,h*.18);cyl(x,y+h*.334,z,h*.195,h*.06,0xe28856,8);
 cyl(x,y+h*.373,z,h*.166,.01,deep,8);
 for(let i=0;i<16;i++){
 let a=i*2.4,b=.4+rand()*.93,l=h*(.49+rand()*.31),v=[x+cos(a)*l*sin(b)*.62,y+h*.34+l*cos(b),z+sin(a)*l*sin(b)*.62];
 line([x,y+h*.32,z],v,.006,0x477334);
 rock(...v,h*.079,h*.234,h*.066,pick([0x60964f,0x81af55,0x356f52]),'plain',0,-a,-b,-2.18)
 }
 if(!y)shade(x,z,h*.4,h*.4)
}

seed=2067844600;
'use strict';
const city=(x,y,z,w,h,d,c,tex='plain',rz=0)=>box(x,y,z,w,h,d,c,tex,0,0,rz,-2);
const steel=0x393447,roof=0x545269;
parent=group(0,0,0);parent.name='阳台';
city(0,-.085,-4.456,5,.162,1.891,0x8a898a,'tile');
for(let y of [.092,1.012])city(0,y,-5.287,5,.067,.072,steel);
for(let i=0;i<=16;i++)city(i*.311-2.49,.531,-5.287,.029,1.02,.044,roof);
for(let s of [-1,1]){
 city(2.49*s,.544,-4.427,.08,1.22,1.91,0xa79b9a);
 city(2.49*s,1.161,-4.427,.126,.06,1.91,steel);
 city(2.535*s,1.295,-3.65,.213,7,.273,0xa5a1a1)
}
const overhang=group(0,0,0,0,()=>{city(0,2.852,-4.287,12,.2,1.943,0x9a8980);
});
plant(-1.75,0,-4.862,.862);plant(-1.172,0,-4.952,.59);plant(1.83,0,-4.956,1.17);
parent=scene;parent=group(0,0,0);parent.name='街区与高架';
city(0,-4.9,-16,75,.22,52,0x393b50);
city(0,-4.732,-8.84,64,.056,.148,ivory);
const blocks=[],litWindows=[];function building(x,z,w,h,d){blocks.push({x,z,w,h,d});
 let c=pick([0x726683,0x9a8191,0x767389,0x807787,0x57556e]);
 city(x,h/2-2.4,z,w,h+4.8,d,c,'wall');city(x,h+.07,z,w+.15,.135,d+.16,roof);
 for(let j=0;j<2;j++)city(x+(rand()-.5)*w*.65,h+.271,z,.422,.42,.627,steel);
 for(let y=h-.672;y>-4.15;y-=1.27)for(let a=.45;a<w-.3;a+=.879){
 const X=x+a-w/2,Z=z+d/2;
 city(X,y,Z,.612,.704,.05,steel);
 const color=rand()<.44?pick([0xffc06a,0xffe494,0xf89966]):0;
 if(abs(X)<26&&y> -3.8)litWindows.push({position:new T.Vector3(X,y,Z+.05),color});
 else if(color)box(X,y,Z+.041,.49,.56,.034,color,'plain',0,0,0,1);
 city(X,y,Z+.074,.028,.64,.035,steel);city(X,y-.385,Z,.761,.069,.245,roof)
 }
}
for(let i=-9;i<=9;i++){
 building(i*4,-34+rand()*3,3.9,rand()*5.8-.5,3.1);
 building(i*3.44,-22+rand()*2,3.37,abs(i-2)<3?rand()*1.33-.83:rand()*4.9-.35,3.5)
}
building(-6.85,-12,5.2,3.41,3.2);building(8.41,-12,4.16,2.743,3.92);
// TV relay mast, tapered open lattice
function tower(x,z){
 for(let j=0;j<9;j++){
 let y=j*1.037-1,a=1.07-j*.109,b=a-.109;
 for(let s of [-1,1])for(let t of [-1,1]){
 const col=j%3===2?ivory:0xb43839;
 line([x+s*a,y,z+t*a],[x+s*b,y+1.037,z+t*b],.061,col,-2);
 line([x+s*a,y,z+t*a],[x-s*b,y+1.037,z+t*b],.024,col,-2);
 line([x+s*a,y,z+t*a],[x+s*b,y+1.037,z-t*b],.022,col,-2)
 }
 city(x,y,z,a*2.25,.087,a*2.25,steel)
 }
 city(x,8.94,z,.146,2,.146,0xff6349);city(x,6.176,z,1.28,.432,1.28,0x96453e);
 box(x,10,z,.16,.18,.16,0xff3c23,'plain',0,0,0,1)
}
tower(-2.26,-26);
// Catenary, utility poles and sagging overhead cables
for(let i=-2;i<=2;i++){
 let x=i*9.6-2.52;
 city(x,.086,-8.33,.168,10,.17,steel);
 for(let y of [2.418,3.372,4.612]){
 city(x,y,-8.33,1.44,.093,.102,steel);
 for(let s of [-1,1]){
 city(x+s*.59,y+.135,-8.33,.081,.29,.081,steel);
 let pts=[];for(let j=0;j<=12;j++){let a=j/12;pts.push([x+s*.59+9.6*a,y+.231-sin(a*PI)*(.89+.33*s),-8.33])}
 cord(pts,.017,steel,-2.14)
 }}
 city(x+.241,2.86,-8.33,.407,.618,.373,roof)
}
// Keep the skyline and dusk light of the original balcony. Trim fine detail beyond the view.
const lampBox=(x,y,z,w,h,d,c,power=1)=>box(x,y,z,w,h,d,c,'plain',0,0,0,power);
const pipe=(a,b,r,c=steel)=>line(a,b,r,c,-2);
const glass=0x3d3b54,plaster=0xc1ac9f,trim=0x625367;
paint('fanGrille',24,16,'#beb3a8',(r,d)=>{
 d(8,8,7,'#696171');d(8,8,5,'#433b4e');
 for(let y=3;y<15;y+=3)r(2,y,12,1,'#9c9091');
 r(16,2,6,11,'#98858a');r(19,3,2,1,'#464051')
});

for(const {x,z,w,h,d} of blocks){
 const front=z+d/2;
 if(abs(x)>15||z< -28)continue;
 const side=x>0?-1:1,edge=x-side*(w/2-.12);
 city(edge,h/2-1.8,front+.12,.076,h+3.6,.091,trim);
 city(x,h-.08,front+.04,w,.082,.115,trim);
 if(x===3.44){
  const z=front-.41;
  for(const s of [-1,1])city(x+.84*s,h+.72,z,.038,1.19,.038,steel);
  hangLaundry(x,h+1.26,z)
 }
 if(x>4&&x<12||x< -2&&x> -10){
  const X=x+w*.24;
  // Frame and rooftop water tank, with a narrow access ladder.
  for(let k of [-1,1])city(X+.31*k,h+.41,z+.2,.057,.61,.085,steel);
  city(X,h+.66,z+.2,.89,.084,.82,steel);
  city(X,h+1,z+.2,.747,.637,.721,plaster);
  for(let a of [.775,1.23,1.344])city(X,h+a,z+.2,.78,.041,.75,trim);
  for(let k of [0,.24])city(X-.47+k,h+.92,z+.62,.026,1.41,.054,steel);
  for(let j=0;j<7;j++)city(X-.35,h+.35+j*.189,z+.62,.24,.027,.047,steel)
 }
 if(x<1||x>7){
  const X=x-w*.249;
  city(X,h+.8,z,.033,1.53,.055,steel);
  for(let j=0;j<3;j++)city(X+j*.052,h+1.17+j*.18,z,.764-j*.14,.031,.041,steel)
 }
 for(let y=h-.672,level=0;y>-2.8;y-=1.27,level++){
  const balcony=(Math.round(x/3.44)+level)%2===0||z> -14;
  if(balcony){
   if(level===0&&x<-5&&x>-8)hangLaundry(x,y+.4,front+.59);
   city(x,y-.44,front+.275,w-.28,.1,.59,plaster);
   city(x,y-.051,front+.532,w-.28,.044,.042,steel);
   city(x,y-.31,front+.53,w-.28,.14,.048,trim);
   for(let a=.17;a<w-.12;a+=.375)city(x-w/2+a,y-.225,front+.53,.034,.395,.039,steel)
  }
  for(let a=.45;a<w-.3;a+=.879){
   const X=x+a-w/2;
   if(rand()>.44)city(X-.18,y,front+.069,.11,.56,.022,0x98747b);
   if(rand()>.58)city(X,y+.153,front+.098,.563,.042,.023,trim);
   if(rand()>.63){
    const Z=front+(balcony?.277:.15);
    city(X,y-.236,Z,.416,.264,.222,plaster);
    panel(X,y-.236,Z+.114,.406,.25,'fanGrille',0,0,0,0xffffff,-2)
   }
  }
 }
}
// Utility pole windings, junction boxes and bundled service drops.
for(const x of [-2.52,7.08]){
 for(let k=0;k<4;k++)city(x,1.57+k*.16,-8.33,.219,.05,.221,0x302838);
 for(let k of [-1,1]){
  const X=x+k*.246;
  cyl(X,2.78,-8.33,.14,.393,0x565567,8,.14,0,0,0,'plain',-2);
  city(X,2.992,-8.33,.327,.045,.32,steel);
  for(let m=0;m<3;m++)city(X,3.025+m*.045,-8.33,.095,.028,.094,steel)
 }
 for(let dz of [0,.06])cord([[x,2.76,-8.33],[x+.43,2.15,-8.45+dz],[x+.91,2.06,-9.04+dz],[x+2.38,2.47,-11+dz]],.011,steel,-2)
}
// Elevated railway, sound barriers, spans and overhead contact line.
city(0,-1.52,-15,62,.55,2.574,roof);
city(0,-1.22,-15,62,.124,2.69,steel);
for(let y of [-1.27,-1.64])city(0,y,-13.651,62,.056,.082,0x99818a);
for(let x=-26;x<30;x+=5.5){
 city(x,-3.2,-15,.61,4,1.571,roof);city(x,-1.86,-15,1.48,.26,1.96,trim);
 city(x,.26,-15.73,.07,3.4,.094,steel);
 city(x,1.775,-15,.073,.065,1.75,steel);
 pipe([x,1.32,-15.73],[x,1.775,-14.62],.028);
 for(let j=0;j<6;j++)city(x+j*.92,-1.45,-13.65,.081,.36,.073,trim,'plain',-.4)
}
city(0,1.29,-15,62,.019,.024,steel);
city(0,1.826,-15.73,62,.025,.028,steel);
for(let x=-15;x<16;x+=1.39)city(x,1.56,-15,.013,.541,.023,steel);
paint('express',64,14,'#211f32',(r,d,l)=>{l('普通',2,11,10,'#ffad57');l('海岸通',28,11,11,'#ffe5a1')});
paint('coachGlass',52,48,'#ffdda4',(r,d)=>{
 r(0,0,52,6,'#e7a462');r(6,4,40,3,'#fff5bd');
 for(let n of [8,25,41]){r(n,6,1,7,'#a07958');r(n-2,12,5,3,'#b59172')}
 r(0,39,52,9,'#bf7755');r(0,29,52,2,'#eaac77')
});
parent=scene;
const train=group(0,.086,-15,0,()=>{
 for(let i=0;i<4;i++){
  const x=-i*5.19;
  city(x,-.444,0,5.066,1.38,1.44,0xfbe6bd);
  city(x,-.884,0,5.088,.32,1.474,0xb5362d);
  city(x,-.643,0,5.082,.062,1.485,0xc64532);
  city(x,.282,0,5,.137,1.361,0x757081);
  city(x,.183,0,5.076,.048,1.485,trim);
  city(x,-1.11,0,5.07,.089,1.491,steel);
  for(const side of [-1,1]){
   const a=x+side*1.42;
   city(a,-.444,.746,.77,1.235,.036,0x584654);
   city(a,-.46,.77,.715,1.184,.026,0xc9b4a7);
   city(a,-.887,.787,.72,.32,.016,0xa83231);
   for(let k of [-1,1]){
    city(a+k*.166,-.227,.79,.28,.618,.022,0x44384a);
    lampBox(a+k*.166,-.223,.805,.207,.512,.013,0xffc980,.93)
   }
   city(a,-.452,.802,.028,1.183,.024,steel);
   city(a,-1.069,.755,.78,.04,.18,0x493747);
   city(a,.435,0,.924,.19,.763,0x92898c);
   for(let k=0;k<6;k++)city(a-.358+k*.14,.438,.392,.063,.116,.035,trim);
   city(a,-1.214,0,1.14,.18,1.24,steel);
   for(let k of [-1,1])cyl(a+k*.34,-1.21,.605,.145,.17,0x282536,10,.145,PI/2,0,0,'plain',-2)
  }
  for(const dx of [-2.145,-.645,0,.645,2.145]){
   const a=x+dx;
   city(a,-.227,.735,.604,.68,.041,glass);
   panel(a,-.225,.763,.51,.579,'coachGlass',0,0,0,0xffffff,.948);
   if(rand()>.21){
    const X=a+rand()*.21-.09,Y=rand()*.114-.313;
    rock(X,Y,.788,.126,.16,.052,0x68454a,'plain',0,0,0,-2);
    city(X,Y-.146,.783,.19,.199,.026,0x594052)
   }
   city(a,.011,.807,.538,.027,.018,trim);
   city(a,-.522,.777,.58,.036,.084,0x9b8583)
  }
  panel(x,.136,.767,.55,.116,'express',0,0,0,0xffffff,1);
  if(i<3)city(x-2.595,-.463,0,.18,1.18,1.26,0x433340);
  if(i===0||i===3){
   const s=i===0?1:-1;
   city(x+s*2.491,-.24,0,.145,.8,1.453,0x383443);
   city(x+s*2.537,-.848,0,.127,.434,1.453,0xb43831);
   for(const z of [-.555,.555])lampBox(x+s*2.6,-.784,z,.105,.114,.169,s>0?0xffe992:0xff3020,1.24)
  }
  if(i===1||i===3){
   city(x,.393,0,1.011,.092,.628,steel);
   for(let s of [-1,1])cord([[x,.419,0],[x+s*.428,.8,0],[x,1.177,0]],.026,steel,-2);
   city(x,1.181,0,.569,.033,.66,steel)
  }
 }
});
train.name='海岸通 · 普通';
// The road passes between the balcony and the viaduct.
const asphalt=-1.73;
const street=group(0,0,0,0,()=>{
 city(0,asphalt-.066,-10.94,44,.126,4.17,0x484451);
 for(let x=-18;x<=18;x+=2.31)city(x,asphalt+.006,-10.98,1.29,.014,.061,0xfbe5b9);
 for(let z of [-9.18,-12.63]){
  city(0,asphalt+.03,z,44,.08,.48,0xa99790);
  for(let x=-14;x<14;x+=1.47)city(x,asphalt+.13,z,.63,.019,.032,0xe6cca9)
 }
 for(let i=0;i<10;i++)city(2.8,asphalt+.019,-9.666-i*.3,1.18,.026,.164,0xffebc3);
 for(let x of [-4.5,3.9,9.2]){
  city(x,-.487,-12.38,.069,2.45,.064,steel);
  city(x-.484,.735,-12.38,1.04,.059,.078,steel);
  city(x-.841,.641,-12.38,.604,.123,.191,steel);
  lampBox(x-.858,.57,-12.278,.53,.041,.137,0xffc086,1.3)
 }
 // Three hooded lamps and a small crossing signal on the near curb.
 city(3.153,.403,-12.22,1.545,.038,.052,steel);
 city(2.405,.306,-12.22,.497,.209,.18,glass);
 for(let i=0;i<3;i++){
  const x=2.245+i*.16;
  city(x,.394,-12.124,.147,.045,.178,steel);
  cyl(x,.292,-12.103,.059,.069,0x302a3a,8,.061,PI/2,0,0,'plain',-2)
 }
 for(let x of [-6.73,5.25,6.9,8.38]){
  const z=-12.85;
  city(x,-1.05,z,1.31,1.53,.863,0x725059);
  lampBox(x,-1.053,z+.457,1.15,.776,.052,0xffb364,.884);
  for(let k of [-1,0,1])city(x+.443*k,-1.04,z+.497,.033,.817,.037,steel);
  for(let k=0;k<9;k++)city(x-.613+k*.152,-.478,z+.542,.15,.186,.425,k%2?0xf2cf9e:0xae463f);
  city(x,-.283,z+.465,1.441,.114,.12,trim)
 }
});
const trafficLights=[0x64f0c5,0xffbe62,0xff5238].map((color,i)=>{
 const mesh=new T.Mesh(new T.CircleGeometry(.052,8),new T.MeshBasicMaterial({color}));
 mesh.position.set(2.245+i*.16,.292,-12.059);scene.add(mesh);return mesh
});
paint('coffee',30,92,'#782b35',(r,d,l)=>{
 r(2,2,26,88,'#ac3738');r(4,4,22,84,'#f8d494');
 for(let [n,i] of [...'喫茶店'].entries())l(i,5,26+n*24,20,'#773540')
});
paint('shop',74,22,'#383344',(r,d,l)=>{l('青葉青果',6,17,15,'#ffe09a')});
group(0,0,0,0,()=>{
 city(5.94,.099,-12.38,.423,1.202,.224,steel);
 panel(5.94,.099,-12.263,.377,1.147,'coffee',0,0,0,0xffffff,1);
 panel(6.9,-.165,-12.371,1.283,.376,'shop',0,0,0,0xffffff,1);
 for(const x of [4.72,5.72,6.21,7.57]){
  cyl(x,-.751,-12.077,.086,.248,0xff7045,7,.102,0,0,0,'plain',1);
  for(let s of [-1,1])city(x,-.751+s*.114,-12.077,.14,.04,.171,steel)
 }
 for(let x=-6;x<7;x+=.699){
  city(x,-1.492,-9.276,.049,.357,.046,trim);
  city(x,-1.384,-9.276,.053,.049,.055,0xf8c176)
 }
});
const streetTreeSites=[1.43,-1.47,6.37,-5.12];
const streetTrees=group(0,0,0,0,()=>{
 for(const x of streetTreeSites){
  const z=-11.99;
  city(x,-1.074,z,.09,1.22,.095,0x53404a);
  for(const s of [-1,1]){
   line([x,-.91,z],[x+s*.49,.12,z+.14],.029,0x483643,-2);
   for(let i=0;i<4;i++){
    const a=i*2+x*.87;
    rock(x+s*(.465+i*.107),.19+.20*cos(a)+.12*sin(x+2*s+i),z+.22*sin(a),.438,.355,.43,
      [0x546847,0x889750,0x6f7d51,0x9b8a4d][i],'plain',0,a,0,-2.12)
   }
  }
  for(let i=0;i<10;i++){
   const a=rand()*tau;
   rock(x+.303*cos(a),-.359+rand()*.55,z+.26*sin(a),.46,.515,.532,pick([0x42514a,0x657357,0x9b8a4d,0x504549]),'plain',0,a,0,-2.12)
  }
 }
});
// One draw call for the windows. The existing mullions, curtains and balconies
// remain in front of the glass, so the silhouette never spills over the frame.
const apartments=(()=>{
 const geo=new T.BufferGeometry(),pos=[],uv=[],ink=[],ids=[],index=[];
 const power=new T.BufferAttribute(new Float32Array(litWindows.length*4),1).setUsage(T.DynamicDrawUsage);
 const walker=new T.Vector3(-1,0,0);
 const between=(a,b)=>a+Math.random()*(b-a);
 const point=new T.Vector3();
 let changeAt=between(4,8),walkAt=between(9,16),moving=null,previous=null,last=-1;
 for(const [id,room] of litWindows.entries()){
  const {x,y,z}=room.position;
  const hue=room.color||[0xffca83,0xf4b583,0xffdb96,0xbad1e4][id%4];
  const i=4*id;
  room.on=!!room.color;
  room.extra=!room.on&&Math.random()<.34;
  room.level=+room.on;room.ready=0;
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   pos.push(x+(u-.5)*.49,y+(v-.5)*.56,z);
   ink.push((hue>>16)/255,((hue>>8)&255)/255,(hue&255)/255);
   uv.push(u,v);ids.push(id);power.setX(i+v*2+u,room.level)
  }
  index.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(const [name,values,n] of [['position',pos,3],['uv',uv,2],['warmth',ink,3],['room',ids,1]])
  geo.setAttribute(name,new T.Float32BufferAttribute(values,n));
 geo.setAttribute('power',power);geo.setIndex(index);
 const panel=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{dark:shared.dark,rain:shared.rain,snow:shared.snow,walker:{value:walker}},
  vertexShader:`attribute vec3 warmth; attribute float power,room;
   varying vec3 light; varying vec2 pane; varying float id;
   void main(){
    pane=uv;id=room;light=warmth*power;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec3 light;varying vec2 pane;varying float id;
   uniform float dark,rain,snow;
   uniform vec3 walker;
   void main(){
    vec2 q=(floor(pane*vec2(22.,24.))+.5)/vec2(22.,24.);
    float blind=step(.84,q.y)*step(.5,fract(id*.371));
    float drape=step(q.x,.13)*step(.55,fract(id*.787));
    vec3 glass=mix(vec3(.284,.19,.242),vec3(.064,.084,.168),dark);
    float shade=.84+.14*q.y+.06*step(.78,q.y)-.26*blind-.21*drape;
    vec3 col=glass+(light-.64*glass*light.r)*shade;
    if(abs(id-walker.x)<.25){
     float stride=sin(walker.z);
     vec2 p=q-vec2(walker.y,.632+.019*stride);
     float head=length((p-vec2(.014*stride,0.))*vec2(7.45,6.39));
     float width=.217+.055*stride*p.y;
     float bust=max(abs(p.x)-width,-p.y-.66);
     bust=max(bust,p.y+.173+.105*pow(abs(p.x/width),3.));
     float neck=max(abs(p.x)-.065,abs(p.y+.14)-.099);
     float shadow=1.-smoothstep(-.015,.025,min((head-1.)*.13,min(neck,bust)));
     col=mix(col,glass*.68+vec3(.118,.055,.076),shadow*.94);
    }
    col=mix(col,mix(vec3(.62,.56,.65),vec3(.16,.225,.355),dark),.15*snow+.18*rain);
    gl_FragColor=vec4(col,1.);
   }`
 }));
 panel.name='对面公寓 · 夜灯';scene.add(panel);
 function choose(t,walk){
  // Favour top floors in the exposed gap above the tracks, away from the actor.
  let best=null,score=-1;
  for(const r of litWindows){
   if(r===moving||r===previous||r.ready>t||walk&&r.level<.94)continue;
   point.copy(r.position).project(cam);
   // Exclude the narrow building seam and windows behind the large mast.
   if(r.position.x>9.4&&r.position.x<10.9||Math.abs(r.position.x-3.38)<.24)continue;
   if(point.x<.016||point.x>.9||point.y<-.06||point.y>.72||r.position.y<.63)continue;
   const value=Math.random();
   if(value>score){score=value;best=r}
  }
  return best
 }
 function update(t){
  const dt=last<0?0:Math.max(0,Math.min(t-last,.08));last=t;
  const ambient=Math.max(shared.dark.value,shared.rain.value*.79);
  if(t>=changeAt){
   const r=choose(t,false);
   if(r){
    r.on=r.level<.5;r.extra=false;r.ready=t+32;previous=r
   }
   changeAt=t+between(5.5,11)
  }
  if(t>=walkAt&&!moving){
   moving=choose(t,true);
   if(moving){
    moving.start=t;moving.duration=between(2.15,3.22);moving.right=Math.random()<.5;
    walker.x=litWindows.indexOf(moving)
   }else walkAt=t+3
  }
  if(moving){
   const u=(t-moving.start)/moving.duration;
   walker.y=-.27+1.54*(moving.right?u:1-u);
   walker.z=8*Math.PI*u;
   if(u>=1){
    walker.x=-1;moving.ready=t+18;previous=moving;moving=null;
    walkAt=t+between(14,32)
   }
  }
  let dirty=false;
  for(let i=0;i<litWindows.length;i++){
   const r=litWindows[i],threshold=.29+.061*(i%7);
   const level=r===moving||r.on?1:r.extra?T.MathUtils.smoothstep(ambient,threshold,threshold+.26):0;
   // Leave irregular pockets of warm light instead of dimming the whole facade.
   const sleeper=(i*53%101)/101;
   const target=level*(1-T.MathUtils.smoothstep(daily.late,.08+.78*sleeper,.21+.78*sleeper)*(sleeper<.16?.25:1));
   if(target===r.level)continue;
   r.level+=T.MathUtils.clamp(target-r.level,-dt*2.9,dt*3.8);
   for(let j=0;j<4;j++)power.setX(i*4+j,r.level);
   dirty=true
  }
  if(dirty)power.needsUpdate=true
 }
 return {update,get occupant(){return moving}}
})();

// Each vehicle is batched into a single mesh, with +X in its direction of travel.
function streetCar(type,color,dir,start){
 const medic=type==='ambulance',van=type==='van'||medic,truck=type==='truck',long=van||truck;
 const length=medic?2.06:truck?1.86:van?1.69:1.53,half=length*.5;
 const car=group(0,asphalt,dir===1?-10.22:medic?-11.36:-11.65,0,()=>{
  const body=(x,y,z,w,h,d,c,a=0)=>{
   // Mark the white bodywork and reflective striping for the street light pass.
   const reflective=medic&&(c===color||c===0xd02536||c===0xabbec6||c===0xfff2d4);
   box(dir*x,y,z,w,h,d,c,'plain',0,0,dir*a,reflective?-2.1:-2)
  };
  const rubber=0x272739,chrome=0xc9c5b9,seal=0x343346;
  const wheel=(x,z,r,depth,col)=>cyl(dir*x,.13,z,r,depth,col,10,r,PI/2,0,0,'plain',-2);
  body(0,.154,0,length-.08,.119,.565,rubber);
  body(0,.225,0,length,.161,.609,color);
  body(0,.143,.302,length-.035,.039,.024,seal);
  body(0,.22,.31,length-.048,.016,.012,truck?0x2a5869:trim);
  for(const sign of [-1,1]){
   const x=sign*(half-.272);
   wheel(x,.297,.134,.068,rubber);wheel(x,.337,.079,.023,chrome);
   wheel(x,.351,.049,.011,0x575465);wheel(x,.359,.021,.009,0xc6b7a5);
   body(sign*half,.149,0,.044,.07,.636,trim);
   body(sign*(half+.023),.184,0,.009,.069,.191,0xffd99f);
   body(sign*(half-.05),.275,.304,.125,.098,.019,seal);
   lampBox(sign*dir*(half-.042),.277,.318,.1,.063,.012,sign>0?0xffedac:0xef4333,1.32);
   lampBox(sign*dir*(half+.005),.277,.21,.023,.066,.143,sign>0?0xffeece:0xff442d,1.13)
  }
  const front=long?half-.073:.498,back=truck?.133:van?-half+.035:-.587;
  const top=truck?.684:van?.701:.543;
  const slope=long?.068:.162,tail=long?.009:.113;
  const width=front-back,mid=(front+back)*.5,roofWidth=width-slope-tail,roofMid=mid+(tail-slope)*.5;
  body(mid,.327,0,width,.088,.607,color);
  // Taper both ends of the glass volume so there are no gaps behind the pillars.
  const cabin=cube.clone(),corners=cabin.attributes.position;
  for(let i=0;i<corners.count;i++){
   const upper=corners.getY(i)>0;
   const right=dir*corners.getX(i)>0;
   corners.setX(i,dir*(right?front-(upper?slope:0):back+(upper?tail:0)));
  }
  cabin.computeVertexNormals();
  mesh(cabin,0,(top+.356)/2,0,1,top-.356,.562,0x354055,'plain',0,0,0,-2);
  cabin.dispose();
  body(roofMid,top+.02,0,roofWidth+.043,.052,.609,color);
  body(roofMid,top-.009,.288,roofWidth+.056,.022,.031,chrome);
  for(const sign of [-1,1]){
   const run=sign>0?slope:tail,cx=sign>0?front-run/2:back+run/2;
   const a=sign*Math.atan2(run,top-.356),len=Math.hypot(run,top-.356);
   body(cx,(top+.356)/2,0,.045,len,.557,glass,a);
   body(cx,(top+.356)/2,.289,.042,len,.027,color,a);
   body(sign>0?front-slope:back+tail,(top+.356)/2,.28,.025,top-.35,.04,seal)
  }
  const count=truck?1:van?3:2;
  for(let k=0;k<count;k++){
   const span=roofWidth/count,x=roofMid+roofWidth/2-(k+.5)*span;
   body(x,(top+.356)/2,.286,span-.034,top-.399,.013,k===0?0x58627a:0x414761);
   body(x-.02,top-.07,.298,.028,.109,.009,0x8291a4,-.54);
   body(x-span*.5,(top+.356)/2,.294,.036,top-.342,.036,k?color:seal);
   body(x-span*.5,.251,.311,.009,.213,.009,trim);
   body(x-span*.27,.319,.315,.076,.022,.016,chrome)
  }
  body(front-.066,.403,.327,.076,.055,.105,trim);
  body(front-.056,.413,.379,.064,.029,.01,chrome);
  if(medic){
   // High-roof patient compartment, privacy glass and a wraparound belt stripe.
   body(-.33,.528,0,1.364,.385,.621,color);
   body(-.33,.546,.314,1.276,.236,.013,0x66738c);
   body(-.33,.522,.324,1.274,.158,.012,0xabbec6);
   for(const x of [-.719,-.186,.293])body(x,.507,.333,.027,.34,.013,color);
   body(-.319,.771,0,1.559,.153,.612,color);
   body(.547,.75,0,.254,.108,.602,color,.29);
   body(-.318,.837,0,1.472,.048,.591,0xfff2d4);
   body(0,.319,0,2.056,.075,.654,0xd02536);
   body(0,.264,.332,2.04,.014,.009,0xb52d43);
   body(-.872,.529,.336,.236,.284,.011,color);
   for(const a of [0,PI/3,-PI/3])body(-.87,.522,.349,.045,.183,.012,0x385ca3,a);
   body(-.87,.522,.357,.014,.112,.01,0xe7faff);
   for(const x of [-.938,.313,.649])body(x,.801,0,.238,.097,.627,0x9d1e34);
   body(.557,.818,0,.292,.072,.624,0xcf2532);
   body(-.42,.872,0,.46,.042,.402,0xc3cfcc)
  }else if(van){
   body(0,.281,.314,1.49,.037,.013,0x33858a);
   body(-.213,.368,.31,.68,.018,.015,seal);
   for(const x of [-.52,.46])body(x,top+.08,0,.044,.066,.569,trim);
   body(-.03,top+.116,.232,1.25,.028,.029,seal);
   body(-.03,top+.116,-.232,1.25,.028,.029,seal)
  }else if(truck){
   // Low drop-side bed with stacked crates, braces, latches and reflectors.
   body(-.409,.285,0,1.066,.064,.626,steel);
   for(const x of [-.711,-.407,-.103]){
    const h=x<-.5?.194:.287;
    body(x,.319+h*.5,0,.285,h,.506,x<-.5?0x537b79:0xcb9864);
    body(x,.321+h,0,.29,.022,.524,0xe3b885);
    body(x,.319+h*.5,.256,.036,h,.026,0x94613f)
   }
   body(-.404,.381,.295,1.058,.184,.041,0xc9c1ac);
   for(let k=0;k<3;k++)body(-.403,.31+k*.063,.326,1.061,.015,.017,0x827e81);
   for(const x of [-.903,-.413,.091])body(x,.385,.337,.029,.188,.024,steel);
   body(.111,.505,0,.032,.39,.591,trim);
   body(-.91,.405,0,.046,.185,.612,chrome)
  }else{
   body(.601,.319,0,.321,.06,.586,color,-.08);
   body(-.64,.323,0,.24,.057,.596,color,.041);
   body(.768,.243,0,.019,.072,.243,rubber)
  }
 });
 car.name=medic?'救护车':van?'面包车':truck?'小货车':'轿车';
 Object.assign(car.userData,{nose:dir*half,dir,start});
 return car
}
const cars=[
 streetCar('sedan',0x94acbc,1,1.25),streetCar('van',0xefe2ba,1,-1.28),
 streetCar('truck',0x6694a1,1,-6.57),streetCar('sedan',0xaf5147,1,-14.82),
 streetCar('truck',0xe6d3a1,-1,4.45),streetCar('sedan',0xb95648,-1,7.29),
 streetCar('van',0x98bac2,-1,13.92),streetCar('sedan',0xdab976,-1,-9.21)
];


const ambulance=streetCar('ambulance',0xfff9e8,-1,20.35);
ambulance.visible=false;

flush();
// One clock drives the lights, both queues and the ambulance's reserved slot.
// Use scene time, so a paused desktop resumes at the same traffic phase.
const trafficFlow=(()=>{
 const range=(lo,hi)=>lo+(hi-lo)*Math.random();
 let cycle=0,start=0,go=12,stop=8,phase=0;
 // Per-slot bounds leave room for both bumpers, the crossing and the
 // emergency lane even if two neighbours draw opposite extremes.
 const offsets=[[-.38,.1],[-1.45,-.08],[-2.1,1.14],[-.86,2],
  [-.06,.42],[.05,2],[-.68,.5],[-.45,1.3]];
 const slots=cars.map((car,i)=>({car,i,lap:-1,shift:0}));
 let density=.86;
 function roads(t){
  while(t>=start+go+stop){
   start+=go+stop;cycle++;
   go=range(10.6,14.6);stop=range(5.6,9.8);
   density=range(.64,1)
  }
  const age=t-start,u=Math.min(1,age/go);
  phase=age<go?12*u:12+8*(age-go)/stop;
  const distance=36*(u-Math.sin(tau*u)/tau);
  trafficLights.forEach((o,i)=>o.visible=i===(age<go-2?0:age<go?1:2));
  rescue.update(cycle,phase);
  for(const slot of slots){
   const {car,i}=slot,{dir,start:origin}=car.userData;
   const travel=dir*origin+distance;
   const lap=cycle+Math.floor((travel+18)/36);
   if(lap!==slot.lap){
    // Only change the car's slot at the far edge of its route.
    slot.lap=lap;slot.shift=range(...offsets[i]);
    const chance=density*(1-.25*twilight)*(1-.12*shared.rain.value);
    car.visible=daily.late>.72?i===0||i===5:i===0||i===4||Math.random()<chance
   }
   car.position.x=dir*(travel-36*(lap-cycle))+slot.shift
  }
 }
 let depart=0,origin=-9.35,speed=3.46,arrival=0,inService=null;
 function rail(t){
  if(inService===null)inService=daily.late<.74;
  if(!inService){
   if(t<arrival||daily.late>=.74){train.visible=false;return}
   depart=t;origin=-Math.max(24,12*cam.aspect);
   speed=range(3.16,3.83);inService=true
  }
  train.position.x=origin+(t-depart)*speed;
  // Clear the last carriage before retiring a train or changing speed.
  if(train.position.x>Math.max(42,19+12*cam.aspect)){
   inService=false;
   arrival=t+range(2.2,12.6)+twilight*range(2,8)
  }
  train.visible=inService
 }
 return {roads,rail,get moving(){return phase>1.5&&phase<8.6}}
})();
function updateStreet(t){
 apartments.update(t);
 trafficFlow.roads(t);
 trafficFlow.rail(t)
}

