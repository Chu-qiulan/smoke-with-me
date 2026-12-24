
'use strict';
// Garments are modelled in the wearer's joint coordinates. All dimensions in metres.
const winterLooks={
 // cut, shell, reinforcement, scarf, check, highlight
 0:['47',0x42546b,0x2e3c53,'#b72945','#481f46','#fad1a0'],
 5:['51',0x687254,0x434e40,'#ad2936','#512134','#ffdda9']
};
function winterWear(g){
 const {resident,modelEdit,I}=g,j=resident.joints;
 const old=modelEdit.surfaces.filter(s=>/^(body|arm-?1|elbow-?1)$/.test(s.node)).map(s=>s.obj);
 const layers=[],prev=parent;
 const y=j.arm1.position.y,width=max(.162,j.arm1.position.x+.034),collar=j.head.position.y-.163*j.head.scale.y;
 const ink=0x2e3032,stud=0xc4b58e,knit='plaid'+I;
 const tint=(rgb,k)=>[16,8,0].reduce((v,n)=>v+(min(255,Math.round(((rgb>>n)&255)*k))<<n),0);
 const mount=bone=>{
  const layer=new T.Group();bone.add(layer);layers.push(layer);parent=layer;return layer
 };
 const slab=(x,Y,z,w,h,d,c,rz=0,ry=0,rx=0,tex='plain')=>box(x,Y,z,w,h,d,c,tex,rx,ry,rz,-3);
 const bead=(x,Y,z,r,c)=>cyl(x,Y,z,r,.006,c,7,r,PI/2,0,0,'plain',-3);
 // Consecutive rings carry a continuous woven UV and a faceted normal per triangle.
 function loft(rows,c,N=10,tex='plain',repeat=1,warp=()=>0){
  const p=[],uv=[],rings=rows.map(([Y,w,d,z=0,x=0],k)=>Array.from({length:N},(_,i)=>{
   const a=tau*i/N;
   return [x+w*sin(a),Y+warp(a,k),z+d*cos(a)]
  }));
  function vertexAt(i,k){p.push(...rings[k][i%N]);uv.push(i/N*repeat,(rows[k][0]-rows[0][0])/(tex===knit?.094:.26))}
  for(let k=0;k<rows.length-1;k++)for(let i=0;i<N;i++){
   vertexAt(i,k);vertexAt(i+1,k);vertexAt(i+1,k+1);
   vertexAt(i,k);vertexAt(i+1,k+1);vertexAt(i,k+1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  mesh(geo,0,0,0,1,1,1,c,tex,0,0,0,-3);geo.dispose()
 }
 if(I>=1&&I<=4)return referenceWinter(g,{mount,loft,slab,bead,tint,old,layers,prev,y,collar});
 const [cut,shell,shadow,wool,stripe,thread]=winterLooks[I];
 const fur=cut==='47';
 paint(knit,32,32,wool,(r)=>{
  for(let s of [1,19]){r(s,0,6,32,stripe+'ba');r(0,s,32,6,stripe+'9b')}
  for(let s of [3,11,13,22]){r(s,0,1,32,thread+'b0');r(0,s,32,1,thread+'99')}
  for(let i=0;i<32;i+=2)r(0,i,32,1,'#261d3019')
 });
 const fabric='plain';
 const body=mount(j.body);
 const hem=fur?-.323:-.265;
 const row=(q,w,d,z)=>[q,w,d,z];

 loft([[y-.05,.075,.069],[collar+.075,.067,.061,j.head.position.z]],0xe6aa87,8);
 loft([row(hem,.225,.166,0),row(-.068,.209,.155,.006),row(.049,.172,.135,.006),
  row(.135,.174,.133,.008),row(y*.68,width+.017,.144,.008),row(y-.036,width+.012,.125,.005),
  row(y+.025,width-.014,.101,0),row(y+.052,.083,.078,0)],shell,12,fabric,4,
   (a,k)=>k===0?-.105*max(0,-cos(a))*abs(sin(2*a))+.043*max(0,cos(a))**8:0);
 // Wind flap, fasteners and seams follow the chest instead of floating above it.
 const lineY=[hem+.042,-.067,.05,.135,y*.68,y-.036,y+.027],lineZ=[.169,.166,.145,.145,.157,.135,.105];
 for(let i=1;i<lineY.length;i++){
  const a=lineY[i-1],b=lineY[i],d=lineZ[i]-lineZ[i-1],z=(lineZ[i]+lineZ[i-1])/2;
  slab(.002,(a+b)/2,z,.044,Math.hypot(b-a,d)+.003,.009,tint(shell,1.12),0,0,Math.atan2(d,b-a));
  slab(-.022,(a+b)/2,z-.003,.005,Math.hypot(b-a,d)+.003,.007,shadow,0,0,Math.atan2(d,b-a));
  if(b-a>.045)bead(.009,(a+b)/2,z+.006,.0075,stud)
 }
 for(const s of [-1,1]){
  parent=body;
  const Y=y*.67;
  // Slant hand pockets and reinforced sleeve pockets.
  slab(s*.119,.067,.112,.042,.153,.016,shadow,-s*.49,s*.42);
  slab(s*.117,.069,.124,.031,.151,.014,tint(shell,1.07),-s*.49,s*.42);
  if(fur){
   slab(s*.088,Y,.139,.096,.091,.016,shadow,s*.087,s*.39);
   slab(s*.088,Y-.005,.145,.087,.081,.016,shell,s*.087,s*.39);
   slab(s*.088,Y+.029,.154,.1,.028,.017,tint(shell,1.14),s*.087,s*.39);
   bead(s*.086,Y+.022,.165,.006,stud)
  }else{
   slab(s*.103,Y,.144,.099,.013,.009,ink,-s*.43,s*.38);
   slab(s*.103,Y+.011,.148,.103,.021,.01,tint(shell,1.21),-s*.43,s*.38);
   slab(s*.061,Y+.017,.164,.008,.031,.007,stud)
  }
  slab(s*.132,y+.026,.017,.058,.013,.119,shadow,0,-s*.19,-.08);
  {
   slab(s*.101,-.117,.144,.127,.123,.016,shadow,0,s*.35);
   slab(s*.101,-.102,.155,.13,.041,.016,shell,0,s*.35);
   bead(s*.101,-.107,.168,.007,stud)
  }
 }
 loft([[.032,.18,.141,.008],[.055,.179,.14,.008]],shadow,12);
 if(fur)slab(.002,.045,.161,.071,.042,.012,stud);
 // Folded hood, its turned edge and optional fleece lining.
 loft([[y-.092,.128,.116,-.084],[y-.021,.202,.131,-.063],[y+.059,.195,.11,-.051],[y+.092,.154,.107,-.041]],shadow,12);
 for(const s of [-1,1]){
  parent=body;
  for(let n=0;n<6;n++){
   const f=n/5;
   rock(s*(.179-.071*f),y+.046-.042*f,-.055+.16*f,.049,.054,.055,
    fur?(n%2?0xefcea5:0xe4bd95):tint(shell,1.09),'plain',0,s*.46,s*.31,-3)
  }
  const cordX=s*.105;
  slab(cordX,y-.023,.144,.005,.143,.006,ink,s*.1);
  slab(cordX+s*.006,y-.089,.145,.011,.023,.011,stud,s*.1)
  // Sleeve sections overlap at the elbow and are fitted to the existing wrist pivot.
  mount(j['arm'+s]);
  loft([[-.246,.056,.061],[-.22,.072,.076],[-.197,.069,.074],[-.148,.076,.081],[-.092,.084,.087],[-.022,.087,.087],[.026,.064,.069],[.047,.018,.02]],shell,9,fabric,2);
  rock(0,-.209,0,.075,.067,.077,shell,'plain',0,0,0,-3);
  slab(s*.078,-.101,0,.016,.093,.106,shadow,-s*.08);
  slab(s*.087,-.075,0,.012,.027,.11,tint(shell,1.08));
  slab(s*.088,-.113,0,.009,.031,.066,ink);
  mount(j['elbow'+s]);
  loft([[-.165,.041,.039],[-.139,.054,.056],[-.128,.057,.057],[-.117,.051,.056],[-.083,.061,.065],[-.015,.068,.07],[.014,.063,.064]],shell,9,fabric,2);
  loft([[-.175,.032,.032],[-.164,.047,.047],[-.14,.055,.056]],shadow,9);
  slab(0,-.147,.053,.062,.024,.011,shadow);bead(.015,-.146,.059,.006,ink)
 }
 parent=body;
 const white=0xffffff;
 loft([[collar-.106,.124,.122,.014],[collar-.086,.164,.145,.018],[collar-.055,.161,.141,.014],[collar-.024,.128,.109,.01]],
 white,14,knit,8,(a,k)=>.018*sin(a)-.013*cos(a));
 loft([[collar-.064,.135,.137,.014],[collar-.049,.157,.149,.015],[collar-.011,.148,.137,.015],[collar+.004,.116,.116,.01]],
 white,14,knit,8,(a,k)=>-.018*sin(a)-.008*cos(a));
 const ends=[];
 for(let n=0;n<2;n++){
  const scarf=mount(j.body),len=n?.218:.31;
  scarf.position.set(-.077,collar-.073,.157+n*.017);ends.push(scarf);
  slab(0,-len/2,0,.084,len,.018,white,0,0,0,knit);
  for(let i=0;i<8;i++)slab((i-3.5)*.01,-len-.011,0,.006,.027+(i%3)*.005,.008,parseInt((i%3?thread:wool).slice(1),16),.14*sin(i))
 }
 flush();parent=prev;
 const pos=body.children.find(o=>o.material===materials[fabric]).geometry.attributes.position;
 const skirt=[];
 for(let i=0;i<pos.count;i++)if(pos.getY(i)<.02){
  skirt.push([i,pos.getX(i),pos.getZ(i),Math.min(1,(.02-pos.getY(i))/(.02-hem))**2])
 }
 return (active,t,breeze)=>{
  for(const o of old)o.visible=!active;
  for(const o of layers)o.visible=active;
  if(!active)return;
  for(const [i,x,z,weight] of skirt){
   const swell=.012*breeze*weight*(.58+.42*sin(t*2.8+x*7));
   pos.setX(i,x-swell);
   pos.setZ(i,z+swell*(z<0?-1:.5))
  }
  pos.needsUpdate=true;
  ends.forEach((o,k)=>{
   const gust=breeze*(.56+.44*sin(t*2.32-k*.57));
   o.rotation.set(-.055-.15*gust,k?.16:-.09,(k?.145:-.046)-gust*(k?.13:.225),'ZXY')
  })
 }
}

