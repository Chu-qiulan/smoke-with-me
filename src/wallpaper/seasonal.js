
'use strict';
// The four outfits are fitted in the rest spaces of the existing skeleton.
// The time-of-day accessories are separate from the outerwear.
function referenceWinter(g,{mount,loft,slab,bead,tint,old,layers,prev,y,collar}){
 const {resident,modelEdit,I}=g,j=resident.joints;
 const olive=I===1,hoodie=I===2,navy=I===3,pink=I===4;
 const shell=[0,0x586441,0xc1c9d6,0x29354a,0xe69aae][I];
 const trim=[0,0x39422a,0x8997a8,0x151e30,0xb86580][I];
 const pants=[0,0x444451,0x34333e,0x23212b,0x85543c][I];
 const pale=0xffe1e1,red=0x983f37,white=0xf5f2ec,black=0x292834;
 const rib='winterRib'+I,quilt='winterStitch'+I;
 paint(rib,32,24,'#fefefe',r=>{
  for(let x=0;x<32;x+=4){r(x,0,1,24,'#cecad0');r(x+1,0,1,24,'#e5e2e6')}
  for(let z=0;z<24;z+=3)r(0,z,32,1,'#76648412')
 });
 if(navy||pink)paint(quilt,32,32,'#ffffff',r=>{
  r(0,0,32,1,'#b6adb5');r(0,1,32,2,'#e3dce2');r(0,31,32,1,'#e0dce6');
  for(let k=0;k<32;k+=4)r(k,0,2,1,'#978d9c');
  for(let k=0;k<6;k++)r(0,30-k,32,1,'#4138530b')
 });
 const dark=tint(shell,.76),light=tint(shell,1.08);
 const evening=[],ears=[];
 const extra=bone=>{const o=mount(bone);evening.push(o);return o};
 const shellLayer=mount(j.body);
 const hip=.697*modelEdit.current.legs/100,hem=navy?-.475*hip:olive?-.247:hoodie?-.154:-.109;
 // A panel can open at the centre and can have a shaped hem. UVs stay
 // attached to the fabric instead of moving when the character turns.
 function panel(rows,c,tex='plain',N=14,warp=()=>0,repeat=1){
  const p=[],uv=[];
  function put(i,k){
   const [Y,w,d,z=0,gap=0]=rows[k],u=i/N,a=gap+(tau-2*gap)*u;
   // Leave space for the long hair over the back of the navy coat.
   const clearance=navy&&tex===quilt&&w>.106 ? .033*max(0,-cos(a))**2*T.MathUtils.smoothstep(Y,.03,.18):0;
   p.push(w*sin(a),Y+warp(a,k),z+d*cos(a)+clearance);uv.push(u*repeat,k/(rows.length-1))
  }
  for(let k=1;k<rows.length;k++)for(let i=0;i<N;i++){
   put(i,k-1);put(i+1,k-1);put(i+1,k);
   put(i,k-1);put(i+1,k);put(i,k)
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals();
  mesh(geom,0,0,0,1,1,1,c,tex,0,0,0,-3);geom.dispose()
 }
 function padded(a,b,c=shell,N=14){
  const mid=Array.from({length:5},(_,k)=>((a[k]||0)+(b[k]||0))*.5);
  mid[1]+=.006;mid[2]+=.006;
  panel([a,mid,b],c,quilt,N,undefined,4)
 }
 function edge(rows,s,w,d,c,add=.004){
  const points=rows.map(([q,r,h,z=0,gap=0])=>new T.Vector3(s*r*sin(gap),q,z+h*cos(gap)+add));
  for(let k=1;k<points.length;k++){
   const a=points[k-1],b=points[k],diff=b.clone().sub(a);
   const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),diff.clone().normalize()));
   const m=a.clone().lerp(b,.5);
   slab(m.x,m.y,m.z,w,diff.length()+.003,d,c,rot.z,rot.y,rot.x)
  }
 }
 // Neck and the visible inner layers.
 loft([[y-.034,.061,.058],[collar+.083,.057,.054,j.head.position.z]],0xf1b487,10);
 const high=y*.67;
 if(olive||navy){
  const inner=olive?white:red;
  loft([[.002,.159,.118,.008],[high,.167,navy?.119:.14,navy?.029:.008],[y-.022,.158,navy?.104:.119,navy?.015:0],[y+.04,.081,.082]],inner,12);
  loft([[y+.012,.103,.093],[y+.041,.09,.086],[collar-.002,.084,.08],[collar+.009,.079,.076]],olive?black:red,12,navy?rib:'plain',5);
  if(olive){
   edge([[.006,0,.126,.008],[high,0,.14,.008],[y-.022,0,.119],[y+.04,0,.082],[collar,0,.081]],0,.009,.008,black);
   slab(0,collar-.013,.09,.011,.024,.008,0xc2c2bb)
  }else loft([[collar-.037,.088,.084],[collar-.013,.09,.086],[collar+.009,.083,.078]],0x863733,12,rib,6)
 }
 if(olive){
  const rows=[[hem,.227,.173,0,.52],[.006,.194,.152,.003,.48],[.16,.179,.151,.007,.44],
   [high,.19,.167,.005,.48],[y-.022,.187,.144,0,.54],[y+.04,.123,.11,0,.72]];
  panel(rows,shell);
  for(const s of [-1,1]){
   edge(rows,s,.016,.01,trim);
   for(let k=0;k<4;k++)bead(s*(.088+.012*(k===0)),.06+k*.102,.153,.005,0x33322a);
   slab(s*.15,-.115,.117,.097,.139,.018,trim,0,s*.6);
   slab(s*.15,-.117,.125,.092,.132,.018,shell,0,s*.6);
   slab(s*.15,-.054,.132,.098,.034,.013,light,0,s*.6);
   bead(s*.15,-.056,.143,.006,black);
   slab(s*.133,high,.117,.082,.08,.014,trim,0,s*.68);
   slab(s*.133,high,.123,.08,.074,.01,shell,0,s*.68);
   slab(s*.133,high+.033,.13,.083,.017,.012,light,0,s*.68)
  }
 }else if(hoodie){
  panel([[hem+.026,.182,.135],[hem+.052,.214,.15],[.007,.206,.155],[.11,.19,.144,.007],
    [high,.186,.149,.008],[y-.054,.186,.13],[y+.012,.153,.102],[y+.039,.083,.077]],
    shell,'plain',14,(a,k)=>k<3?.012*sin(3*a+.4):0);
  panel([[hem,.18,.135],[hem+.035,.19,.14]],0xb2bdcb,rib,14,a=>.012*sin(3*a+.4),7);
  // One continuous pouch with two sloping openings and a turned top seam.
  const pouch=[[-.096,.148,.04,.129],[-.065,.152,.041,.132],[-.038,.125,.036,.137],[.04,.078,.023,.144],[.056,.078,.021,.143]];
  loft(pouch,0xb8c2d0,10);
  for(const s of [-1,1]){
   slab(s*.114,-.011,.15,.012,.129,.01,trim,-s*.58,s*.25);
   slab(s*.106,-.011,.155,.014,.126,.012,0xd2dae1,-s*.58,s*.25)
  }
  slab(0,.054,.165,.156,.005,.005,0xadb8c5)
 }else{
  const rows=navy?[[hem,.231,.164,0,.26],[hem*.73,.224,.163,0,.22],[hem*.46,.214,.158,0,.21],[hem*.2,.206,.156,0,.2],
   [.023,.187,.15,.004,.21],[.129,.174,.151,.006,.22],[.224,.18,.159,.006,.26],[.32,.188,.158,0,.32],[y-.015,.18,.14,0,.43],[y+.039,.114,.109,0,.65]]:
   [[hem,.174,.137],[hem+.033,.197,.152],[.055,.194,.148,.004],[.17,.19,.152,.006],[y-.047,.192,.145,.004],[y+.018,.154,.112],[y+.045,.088,.081]];
  for(let k=1;k<rows.length;k++)padded(rows[k-1],rows[k],pink&&k>=5?pale:shell);
  if(navy){
   for(const s of [-1,1]){
    edge(rows,s,.013,.011,trim);
    slab(s*.113,.024,.12,.012,.137,.012,trim,s*-.26,s*.65,-.21);
    slab(s*.12,.029,.141,.016,.139,.013,light,s*-.26,s*.58)
   }
   panel([[y-.001,.156,.129,0,.58],[y+.034,.154,.127,0,.66],[y+.082,.125,.117,0,.76],[y+.085,.098,.096,0,.76]],0x313e54)
  }else{
   panel([[y+.012,.104,.097],[collar-.037,.119,.107],[collar-.02,.111,.101],[collar-.016,.086,.08]],pale);
   edge([...rows,[collar-.025,.108,.106]],0,.009,.012,0x8f5067,.01);
   slab(0,collar-.049,.12,.011,.031,.009,0xddd6c4);
   for(const s of [-1,1]){
    slab(s*.124,.016,.124,.014,.126,.012,trim,-s*.08,s*.57);
    slab(s*.131,.016,.131,.017,.125,.014,light,-s*.08,s*.57)
   }
  }
 }

 if(olive||hoodie){
  const lining=olive?0x806141:0x929eb1;
  loft([[y-.157,.018,.018,-.163],[y-.095,.109,.047,-.148],[y+.007,.184,.083,-.104],
    [y+.074,.159,.089,-.082],[y+.061,.105,.058,-.074]],dark,10);
  loft([[y-.141,.033,.021,-.167],[y-.043,.152,.061,-.143],[y+.041,.183,.079,-.092],[y+.068,.135,.069,-.093]],shell,10);
  panel([[y-.019,.165,.134,-.009,.48],[y+.048,.178,.126,-.003,.55],[y+.082,.144,.116,-.017,.62],
    [y+.067,.102,.107,-.013,.46]],lining,'plain',14,(a,k)=>-.048*max(0,cos(a))+.009*sin(a*3));
  if(olive){
   for(let k=0;k<=22;k++){
    const a=.56+k*(tau-1.12)/22;
    rock(.169*sin(a),y+.06-.061*cos(a)+.009*sin(7*a),.13*cos(a)-.005,
     .041+.004*cos(7*a),.045+.007*sin(5*a),.04,[0xf0dcb6,0xddc69d,0xffeaca][k%3],'plain',.24,a,.35*sin(k*4),-3)
   }
  }else{
   panel([[y-.024,.129,.139,0,.05],[y+.039,.148,.136,0,.19],[y+.066,.127,.116,0,.22],[y+.049,.091,.092,0,.14]],
    0xd1dae4,'plain',14,(a,k)=>-.055*max(0,cos(a))+.013*sin(2*a));
   for(const s of [-1,1]){
    const h=s<0?.157:.123;
    bead(s*.045,y-.013,.14,.008,trim);
    slab(s*.049,y-.019-h*.5,.16,.006,h,.006,0xf4f2e9,s*.049,0,-.13);
    slab(s*.053,y-.022-h,.171,.007,.02,.007,0x748290)
   }
  }
 }
 // Each sleeve bends at the existing elbow and stops behind the hand.
 for(const s of [-1,1]){
  mount(j['arm'+s]);
  const r=hoodie?.089:navy?.08:.084;
  const upper=[[-.247,.054,.057],[-.212,.07,.072],[-.114,r-.006,r],[-.021,r,r+.003],[.024,r*.8,r*.78],[.049,.028,.028],[.05,0,0]];
  const lower=[[-.159,.05,.051],[-.123,.061,.064],[-.056,.068,.071],[-.005,.07,.072],[.023,.057,.059]];
  if(navy||pink){
   for(let k=1;k<upper.length;k++)padded(upper[k-1],upper[k],pink&&k>4?pale:shell,9)
  }else loft(upper,shell,10);
  rock(0,-.211,0,.071,.063,.073,shell,'plain',0,0,0,-3);
  if(olive){
   slab(s*.079,-.102,0,.017,.085,.087,trim);
   slab(s*.087,-.104,0,.013,.079,.081,shell);
   slab(s*.092,-.072,0,.015,.021,.084,light)
  }
  mount(j['elbow'+s]);
  if(navy||pink){
   for(let k=1;k<lower.length;k++)padded(lower[k-1],lower[k],shell,9)
  }else loft(lower,shell,10);
  panel([[-.172,.035,.036],[-.166,.046,.047],[-.143,.049,.051],[-.14,.053,.054]],pink?pale:hoodie?0xaebacb:dark,hoodie||pink?rib:'plain',10,undefined,4)
 }
 // Replacement trousers use the original leg scale and hip offset.
 for(const f of modelEdit.surfaces){
  if(f.node.startsWith('leg')||f.node===resident.root.name&&f.tex==='denim'||navy&&f.node.startsWith('shoe'))old.push(f.obj);
  if(olive&&f.node.startsWith('ear'))ears.push(f.obj)
 }
 mount(j.body);
 loft([[-.126,.141,.089],[-.079,.166,.121],[.035,.157,.117]],pants,12);
 if(olive||navy)loft([[-.018,.163,.122],[.009,.164,.124]],tint(pants,.72),12);
 for(const s of [-1,1]){
  mount(j['leg'+s]);
  const w=hoodie||navy?.049:pink?.064:.069;
  loft([[.066,w*.87,w*.96,0,-s*.014],[.104,w,w,0,-s*.014],[.225,w+.006,w+.01,.001,-s*.016],
   [.347,w+.004,w+.011,.006,-s*.019],[.495,w+.019,w+.031,0,-s*.022],[.62,.085,.103,0,-s*.025],[.699,.082,.096,0,-s*.025]],pants,10);
  if(navy){
   mount(j['shoe'+s]);
   loft([[.009,.072,.122,.034,-s*.014],[.032,.074,.127,.034,-s*.014],[.07,.071,.116,.033,-s*.014],[.112,.062,.067,-.008,-s*.014],[.164,.066,.071,-.009,-s*.014]],0x24212b,10);
   loft([[.002,.073,.125,.034,-s*.014],[.023,.075,.128,.034,-s*.014]],0x12131a,10)
  }
 }
 if(pink){
  extra(j.body);
  panel([[collar-.113,.133,.13,.017],[collar-.089,.174,.15,.022],[collar-.055,.172,.148,.022],[collar-.032,.143,.13,.012]],
   0xf1cf83,'plain',16,a=>.02*sin(a)-.013*cos(a));
  panel([[collar-.066,.156,.142,.017],[collar-.048,.182,.156,.022],[collar-.009,.169,.149,.018],[collar+.007,.121,.12,.012]],
   0xffe6a1,'plain',16,a=>-.022*sin(a)-.006*cos(a))
 }
 if(olive){
  extra(j.head);
  loft([[.089,.192,.2,-.012],[.147,.198,.209,-.013],[.203,.168,.185,-.014],[.239,.117,.134,-.012],[.259,.009,.009]],0xddd3bf,14);
  panel([[.073,.195,.208,-.012],[.079,.206,.215,-.012],[.139,.205,.214,-.012],[.146,.192,.205,-.012]],
    0xf3ead5,rib,16,a=>.014*cos(a),8);
  loft([[.072,.198,.212,-.012],[.078,.205,.216,-.012]],0xc6bba9,16,'plain',1,a=>.014*cos(a));
  for(const s of [-1,1]){
   loft([[.147,.081,.095,-.007,s*.106],[.192,.073,.087,-.005,s*.113],[.255,.047,.05,-.008,s*.133],[.297,.012,.017,-.011,s*.156],[.3,0,0,-.011,s*.156]],0xe6dbc5,7)
  }
 }
 flush();parent=prev;
 const loose=shellLayer.children.map(o=>o.geometry.attributes.position).map(attr=>{
  const indices=[];
  for(let k=0;k<attr.count;k++)if(attr.getY(k)<-.01)indices.push([k,attr.getX(k),attr.getZ(k),easeHem(attr.getY(k))]);
  return {attr,indices}
 }).filter(s=>s.indices.length);
 function easeHem(q){return min(1,Math.abs(q/hem))**2}
 return (active,t,breeze)=>{
  for(const o of old)o.visible=!active;
  for(const o of layers)o.visible=active;
  const nightwear=active&&shared.dark.value>=.5&&!(olive&&christmas.active);
  for(const o of evening)o.visible=nightwear;
  for(const o of ears)o.visible=!nightwear;
  if(!active)return;
  for(const {attr,indices} of loose){
   for(const [k,x,z,f] of indices){
    const sway=.01*f*breeze*(.73+.27*sin(t*2.6+x*7));
    attr.setX(k,x-sway);attr.setZ(k,z+sway*(z>0?.55:-.75))
   }
   attr.needsUpdate=true
  }
 }
}

