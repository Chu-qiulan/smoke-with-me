
// A weathered cap on the steel rail supports the phone.
const railY=1.064,railZ=-5.287;
city(0,1.037,railZ,5,.054,.204,0x814f41,'wood');
city(0,1.059,railZ+.1,5,.008,.008,0xffc17f);
city(0,1.009,railZ+.099,5,.01,.009,0x4d3539);
for(const x of [-1.01,-.66,.126,.744,1.16]) {
 city(x,1.037,railZ+.104,.022,.054,.005,0x503945);
 city(x,1.04,railZ+.108,.009,.009,.005,0xd6a581)
}
flush();
const propsOnRail=[];
function part(group,x,y,z,w,h,d,color,map){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color,map:map||null}));
 group.add(m);m.position.set(x,y,z);return m
}
const phone=new T.Group(),shell=new T.Group();
phone.name='手机';scene.add(phone);phone.add(shell);propsOnRail.push(phone);
shell.position.y=-.091;
const restingPhone=vec(.255,railY+.013,railZ+.004);
const flatPhone=new T.Quaternion().setFromEuler(new T.Euler(-PI/2,0,-1.30));
phone.position.copy(restingPhone);phone.quaternion.copy(flatPhone);
const phoneShade=part(scene,restingPhone.x-.008,railY+.001,restingPhone.z,.194,.002,.112,0x382234);
phoneShade.rotation.y=-.27;phoneShade.material.transparent=true;phoneShade.material.opacity=.7;
part(shell,0,.091,0,.095,.181,.016,0x241e31);
part(shell,0,.091,0,.102,.17,.015,0x57435a);
part(shell,0,.091,.005,.1,.176,.009,0x282338);
part(shell,0,.091,.01,.094,.174,.003,0x130f24);
part(shell,-.052,.115,0,.003,.031,.006,0xebaa8d);
part(shell,.051,.122,0,.002,.021,.006,0xab7778);
part(shell,0,.003,.01,.09,.002,.003,0xbb7c68);
const wallpaper=paint('dusk',48,86,'#53468b',(r,d)=>{
 for(let y=0;y<86;y++)r(0,y,48,1,'hsl('+(239+y*.95)+' 57% '+(37+y*.44)+'%)');
 d(30,23,10,'#fff1be');d(26,19,9,'#7953ae');
 for(let [x,y] of [[7,13],[12,31],[41,7],[21,8],[38,43],[15,20]]){r(x-1,y,3,1,'#fff6eb');r(x,y-1,1,3,'#fff6eb')}
 for(let [x,y,w] of [[0,40,20],[30,50,20],[7,54,28],[32,35,16]])r(x,y,w,2,'#f595b8');
 for(let i=0;i<8;i++)r(i*6,60+(i*17)%11,6,30,'#684878');
 const c='#241c40';r(0,79,48,7,c);d(22,71,8,c);d(22,60,8,c);
 for(let i=0;i<7;i++){r(15,51+i,i+1,1,c);r(29-i,51+i,i+1,1,c)}
 for(let i=0;i<12;i++)r(27+i,74+sin(i*.4)*3,3,3,c);
 r(18,59,2,2,'#f4bc8d');r(25,59,2,2,'#f4bc8d')
});
const screen=part(shell,0,.091,.012,.085,.156,.001,0xffffff,wallpaper);
part(shell,0,.175,.012,.021,.002,.002,0x493847);
// Back of the handset faces the viewer when the character is using it.
part(shell,0,.091,-.009,.098,.176,.004,0x967f9f);
part(shell,0,.092,-.011,.094,.171,.002,0xb5a1bf);
part(shell,.027,.148,-.014,.029,.046,.006,0x40394e);
for(const y of [.138,.158]){
 const lens=new T.Mesh(new T.CylinderGeometry(.009,.009,.004,8),new T.MeshBasicMaterial({color:0x1c1931}));
 shell.add(lens);lens.position.set(.027,y,-.019);lens.rotation.x=PI/2;
 part(shell,.029,y+.003,-.022,.004,.003,.001,0x92aedd)
}
part(shell,.003,.159,-.014,.008,.008,.002,0xffe9b3);
const decal=paint('caseCat',24,24,'#b5a1bf',(r,d)=>{
 d(12,13,9,'#45334b');
 for(let k=0;k<8;k++){r(3,3+k,k+1,1,'#45334b');r(20-k,3+k,k+1,1,'#45334b')}
 r(7,12,3,3,'#ffe295');r(15,12,3,3,'#ffe295');r(11,16,2,1,'#ffaca3')
});
part(shell,-.009,.114,-.013,.034,.034,.001,0xffffff,decal);
const pack=new T.Group();scene.add(pack);pack.visible=false;
const red=0xb12031,cream=0xffedce;
const label=paint('label',56,76,'#ffedce',(r,d,l)=>{
 for(let i=0;i<56;i++)r(i,0,1,27+abs(i-28)*.69,'#c12b32');
 r(0,1,56,2,'#f45942');r(0,71,56,2,'#c12b32');
 d(28,29,8,'#df9b41');d(28,29,6,'#782731');d(28,29,4,'#ffd171');
 l('YŪ',10,57,22,'#482638');r(12,61,32,1,'#bb764c');r(18,64,20,1,'#bb764c')
},10);
part(pack,0,.05,0,.077,.1,.043,0xdca783);
part(pack,0,.078,0,.078,.044,.044,red);
part(pack,0,.05,.022,.077,.1,.001,0xffffff,label);
part(pack,0,.101,0,.076,.004,.042,0x6d4438);
part(pack,0,.102,-.02,.078,.015,.003,0xedd2a4);
const lid=new T.Group();pack.add(lid);lid.position.set(0,.1,-.021);lid.rotation.x=-1.18;
part(lid,0,.014,0,.078,.03,.005,red);part(lid,0,.03,.019,.078,.003,.044,0xc72230);
part(lid,0,.027,.019,.074,.002,.04,0xf6b489);
for(const s of [-1,1])part(lid,s*.037,.021,.018,.003,.016,.039,0xb12229);
for(let i=0;i<6;i++)for(let row=0;row<2;row++){
 if(row&&i===1||!row&&i===3)continue;
 const h=.01+((i*7+row*3)%4)*.002;
 const x=(i-2.5)*.0116,z=row?-.006:.008;
 part(pack,x,.101+h*.5,z,.01,h,.01,0xed9953);
 part(pack,x,.101+h,z,.01,.002,.01,cream)
}
const lighter=new T.Group();scene.add(lighter);lighter.visible=false;
part(lighter,0,0,0,.033,.069,.022,0x1b717d);
part(lighter,0,-.029,0,.034,.006,.023,0xa3baba);
part(lighter,0,.037,0,.033,.018,.023,0xc5b9a3);
part(lighter,-.006,.047,0,.016,.008,.021,0x4a3a44);
part(lighter,.011,.044,0,.009,.008,.021,0xd23a28);
const fire=new T.Group();lighter.add(fire);fire.position.y=.049;
for(const [r,h,z,col] of [[.011,.039,0,0xff851d],[.007,.027,.006,0xfff6af],[.004,.012,.01,0x9ae7ff]]){
 const f=new T.Mesh(new T.OctahedronGeometry(r),new T.MeshBasicMaterial({color:col}));
 f.position.set(0,h*.42,z);f.scale.y=h/(2*r);fire.add(f)
}
const flare=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
fire.add(flare);flare.position.y=.018;flare.scale.setScalar(.13);
balconySurface(lighter,{metal:true,skip:[fire]});balconySurface(pack);
const ray=new T.Raycaster(),mouse=new T.Vector2();
function hit(x,y){
 mouse.set(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2);
 if(framing.inMatte(y))return null;
 ray.setFromCamera(mouse,cam);
 if(seaside.present.visible&&ray.intersectObject(seaside.present,true).length)return seaside.present;
 if(ray.intersectObject(phone,true).length)return phone;
 // Extra touch tolerance for the foreshortened screen on the narrow rail.
 const q=phone.position.clone().project(cam);
 const dx=(mouse.x-q.x)*canvas.clientWidth/2,dy=(mouse.y-q.y)*canvas.clientHeight/2;
 const scale=cam.projectionMatrix.elements[0]*canvas.clientWidth/(2*phone.position.distanceTo(cam.position));
 if(Math.abs(dx)<max(22,scale*(handset.progress>.58?.063:.107))&&Math.abs(dy)<max(20,scale*(handset.progress>.58?.102:.039)))return phone;
 return null
}

