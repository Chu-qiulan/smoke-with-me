
'use strict';
// Dec 24–25 in the viewer's local time. Share the festival clock's second tick.
const christmas=(()=>{
 let active=false,decor=null,flight=null,nightAge=0,next=3;
 function calendar(d){
  const today=d.getMonth()===11&&(d.getDate()===24||d.getDate()===25);
  if(active===today)return;
  active=today;
  if(active)decor??=holidayLights();
  streetTrees.visible=!active;
  if(decor)decor.visible=active;
  for(const g of guests)if(g?.cap)g.cap.root.visible=false
 }
 function sew(g){
  const head=g.resident.joints.head,i=g.I;
  const saved=parent,root=new T.Group();
  head.add(root);parent=root;root.name='圣诞帽';
  const side=[-1,1,-1,1,1,1][i];
  const red=[0xd82d40,0xe23b36,0xb72741,0xc22435,0xe4484b,0xdc2c34][i];
  const cream=0xfff3d9;
  const fit=[1,1,1.035,1.025,1.22,1][i];
  root.scale.set(fit,i===4?1.14:1,i===4?1.1:1);
  root.rotation.z=[.055,-.03,.024,-.067,-.029,-.044][i];
  // Rings sweep around the folded tip. Incline the last sections to turn
  // the fabric down toward the ear, keeping a continuous outside contour.
  function sewRings(rows,color,n){
   const rings=rows.map(([x,y,z,w,d,bend=0],k)=>Array.from({length:n},(_,u)=>{
    const a=tau*u/n,crease=1+.032*cos(5*a+k*.48)+.013*sin(a*3);
    const q=w*sin(a)*crease;
    return [side*(x+q*cos(bend)),y-q*sin(bend)+.009*cos(a)*w/.2,z+d*cos(a)*crease]
   }));
   const p=[];
   for(let k=1;k<rings.length;k++)for(let u=0;u<n;u++){
    const a=rings[k-1],b=rings[k],v=(u+1)%n;
    p.push(...a[u],...a[v],...b[u],...b[u],...a[v],...b[v])
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
   geo.computeVertexNormals();mesh(geo,0,0,0,1,1,1,color,'plain',0,0,0,-3);geo.dispose()
  }
  sewRings([[0,.112,-.014,.192,.207],[0,.165,-.013,.182,.187],
   [.009,.216,-.012,.149,.157,.08],[.033,.263,-.009,.118,.116,.22],
   [.079,.297,.006,.086,.082,.67],[.142,.308,.026,.061,.062,1.32],
   [.201,.287,.046,.042,.045,2.08],[.233,.242,.066,.027,.029,2.64],
   [.237,.189,.081,.009,.012,3.02]],red,14);
  sewRings([[0,.085,-.012,.162,.18],[0,.077,-.012,.197,.211],
   [0,.09,-.012,.207,.219],[0,.134,-.012,.205,.217],
   [0,.151,-.012,.19,.207],[0,.144,-.012,.165,.178]],cream,20);
  const knot=group(side*.233,.228,.076);
  parent=knot;
  rock(.004*side,-.037,.005,.053,.056,.055,cream,'plain',.1,.4,.1,-3);
  for(let n=0;n<7;n++){
   const a=tau*n/7;
   rock(.038*cos(a),-.037+.038*sin(a),.019,.019,.02,.022,0xfff9eb,'plain',0,0,a,-3)
  }
  parent=root;
  const pin=group(-side*.109,.119,.17,-side*.56);
  parent=pin;
  for(const s of [-1,1])rock(.023*s,.009,.008,.037,.014,.008,s<0?0x176249:0x26855b,'plain',0,0,.55*s,-3);
  for(const x of [-1,0,1])rock(.014*x,x?-.008:.005,.02,.012,.012,.012,x?0xc41d35:0xf04538,'plain',0,0,0,-3);
  flush();parent=saved;
  return {root,knot,last:0,angle:0,velocity:0}
 }
 function dress(g,t,dt){
  if(!active)return;
  const cap=g.cap??=sew(g);
  cap.root.visible=true;
  const turn=g.resident.joints.head.rotation.z;
  if(t-cap.last>.12)cap.angle=cap.velocity=0;
  cap.last=t;
  const goal=stillView.matches?0:-turn*.51+.077*sin(t*2.35+g.I)-.124*g.hairMotion.gust(t);
  cap.velocity+=(58*(goal-cap.angle)-10*cap.velocity)*dt;
  cap.angle+=cap.velocity*dt;
  cap.knot.rotation.z=clamp(cap.angle,-.39,.39)
 }
 // One distant miniature, drawn through the same depth buffer as the skyline.
 function buildFlight(){
  const saved=parent;parent=scene;
  const root=group(0,0,-36);parent=root;root.name='圣诞雪橇';
  const ink=0x100d21,russet=0x522736,red=0xd12736,gold=0xffb54f,ivory=0xffedd7;
  const oval=(x,y,z,w,h,d,col,rz=0)=>rock(x,y,z,w,h,d,col,'plain',0,0,rz,1.13);
  const bar=(a,b,r,c)=>line(a,b,r,c,1.14,5);
  const sleigh=group(-2.34,0,0);parent=sleigh;
  // Swept runners, brass trim, presents, driver and trailing hat.
  for(const z of [-.33,.33]){
   bar([-1.47,-.51,z],[1.11,-.51,z],.054,gold);
   bar([1.11,-.51,z],[1.38,-.31,z],.05,gold);
   bar([1.38,-.31,z],[1.35,-.18,z],.047,gold);
   for(const s of [-1,1])bar([s*.76,-.5,z],[s*.65,-.19,z],.064,ink);
   bar([-1.14,.32,z],[.99,.17,z],.062,gold);
   bar([.94,.17,z],[1.18,.37,z],.062,gold)
  }
  box(-.07,.018,0,2.1,.545,.68,0x9b142d,'plain',0,0,-.06,1.12);
  oval(-1.09,.19,0,.29,.55,.43,red,.39);
  oval(.96,.062,0,.27,.46,.38,red,-.52);
  oval(-.78,.58,0,.48,.52,.38,russet,.2);
  oval(-.96,1.05,0,.22,.14,.22,russet);
  box(-.29,.51,0,.44,.57,.51,0x176153,'plain',0,0,.3,1.1);
  box(-.29,.51,.26,.084,.58,.027,gold,'plain',0,0,.3,1.2);
  oval(.27,.55,0,.404,.494,.35,red,.13);
  oval(.37,1.06,0,.25,.265,.24,ivory);
  oval(.543,.893,.15,.17,.266,.21,ivory,.36);
  oval(.272,1.28,0,.324,.21,.28,red,-.26);
  bar([.04,1.35,0],[-.16,1.2,0],.107,red);
  oval(-.18,1.15,0,.1,.102,.1,ivory);
  bar([.37,.72,.24],[.79,.59,.24],.127,red);
  bar([.79,.59,.24],[1.02,.83,.24],.083,ivory);
  const deer=[];
  for(let k=0;k<2;k++){
   parent=root;
   const x=.37+2.39*k,y=.27+.17*k;
   const body=group(x,y,0);parent=body;
   oval(0,0,0,.72,.312,.24,ink,.07);
   oval(-.66,.19,0,.19,.1,.118,ivory,-.68);
   bar([.38,.05,0],[.636,.615,0],.168,ink);
   oval(.716,.64,0,.26,.218,.193,ink);
   oval(.953,.594,0,.206,.116,.128,ink);
   oval(.476,.77,0,.174,.074,.12,ink,-.52);
   bar([.529,.842,0],[.23,1.164,0],.052,russet);
   bar([.23,1.164,0],[.25,1.388,0],.041,russet);
   bar([.36,1.046,0],[.036,1.207,0],.045,russet);
   bar([.563,.819,0],[.572,1.208,0],.044,russet);
   bar([.51,.26,0],[.68,.368,0],.068,gold);
   oval(.714,.212,0,.087,.096,.084,gold);
   if(k){
    oval(1.128,.616,0,.105,.095,.09,0xff2305);
    const nose=new T.Sprite(new T.SpriteMaterial({map:lightHalo,color:0xff2811,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    nose.scale.setScalar(.72);nose.position.set(1.13,.616,.08);body.add(nose)
   }
   const legs=[];
   for(const s of [-1,1])for(const z of [-1,1]){
    parent=body;
    const leg=group(.404*s,-.094,z*.104);parent=leg;
    bar([0,0,0],[s*.175,-.37,0],.091,ink);
    bar([s*.175,-.37,0],[s*.175-.21,-.68,0],.068,ink);
    legs.push({leg,s,z})
   }
   deer.push({body,y,legs});
   parent=root;
   const a=k?[.96,.56,.18]:[-1.32,.83,.24],mid=[x-.76,y+.017,.22];
   bar(a,mid,.028,gold);bar(mid,[x+.54,y+.29,.22],.029,gold)
  }
  flush();parent=saved;
  const geo=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(48*3),3);
  geo.setAttribute('position',p);
  const trail=new T.Points(geo,new T.PointsMaterial({color:0xffc579,size:.094,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  root.add(trail);trail.frustumCulled=false;
  return {root,update(u,t){
   const reach=max(.449*cam.aspect,.603)+.33;
   const x=reach*(2*u-1);
   root.position.set(32*x,1.41+32*(.213+.037*sin(5*(x-.25))),-36);
   root.rotation.z=.124*cos(5*(x-.25));
   sleigh.rotation.z=.039*sin(2.18*t);
   for(const [i,{body,y,legs}] of deer.entries()){
    const a=5.16*t-i*1.95;
    body.position.y=y+.082*sin(a);
    body.rotation.z=.077*cos(a);
    for(const {leg,s,z} of legs)leg.rotation.z=s*(.49+.62*sin(a+z*.76))+.11*z
   }
   for(let i=0;i<p.count;i++){
    const f=(i*.618+t*.78)%1;
    p.setXYZ(i,-3.36-4.43*f,-.356+.22*sin(23*i+2*t)*f-.43*f*f,.01)
   }
   p.needsUpdate=true
  }}
 }
 function restart(){
  if(flight)flight.root.visible=false;
  nightAge=0;next=3
 }
 function fly(dt,t){
  if(!active||!night||twilight<.94){restart();return}
  nightAge+=dt;
  if(nightAge<next)return;
  flight??=buildFlight();
  const u=(nightAge-next)/14;
  if(u>=1){flight.root.visible=false;next=nightAge+78+Math.random()*54;return}
  flight.root.visible=true;flight.update(u,t)
 }
 return {calendar,dress,fly,restart,get active(){return active}}
})();

