
'use strict';
// A small, single-use response after a completed head stroke.
const createPatResponse=(()=>{
 // One uneven ink stroke, with a wash of colour inside the line.
 const texture=paint('patHeart',32,32,'rgba(0,0,0,0)',(r,d,label,ctx)=>{
  ctx.beginPath();
  ctx.moveTo(15,27);
  ctx.bezierCurveTo(12,23,1,15,4,8);
  ctx.bezierCurveTo(7,2,14,6,15,13);
  ctx.bezierCurveTo(20,1,30,3,28,12);
  ctx.bezierCurveTo(27,17,21,21,16,26);
  ctx.fillStyle='rgba(255,155,144,.19)';ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.lineCap='round';ctx.stroke()
 });
 const duskInk=new T.Color(0xffcab0),nightInk=new T.Color(0xe7b6cc),mistInk=new T.Color(0xffdfce);
 texture.minFilter=texture.magFilter=T.LinearFilter;
 texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;
 texture.generateMipmaps=false;
 return function create(){
  const heart=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));
  heart.name='摸头 · 爱心';heart.visible=false;heart.renderOrder=12;scene.add(heart);
  const lens=vec(),center=vec(),v=vec();
  let startTime=-Infinity,phase=null,crown=null;
  function cancel(){
   startTime=-Infinity;phase=null;heart.visible=false;crown=null
  }
  function start(t){
   cancel();startTime=t
  }
  function pose(t,j,lift,g){
   const u=t-startTime;
   if(u>=2.08){if(startTime!==-Infinity)cancel();return}
   // Open the eyes before the chin follows. Allow the last stroke to settle.
   const style=expressions[g.I];
   const delay=[.16,.12,.24,.18,.2,.19][g.I];
   phase=u<delay?'settle':u<1.82?'look':u<1.94?'blink':null;
   const k=smooth(.015,.39,u)*(1-smooth(1.59,2.08,u));
   const head=j.head;
   const toCamera=j.body.worldToLocal(lens.copy(cam.position)).sub(head.position);
   const yaw=Math.atan2(toCamera.x,toCamera.z);
   const pitch=-Math.atan2(toCamera.y,Math.hypot(toCamera.x,toCamera.z));
   const nod=.09*(1-smooth(.15,.57,u))+.043*smooth(1.2,1.69,u);
   const tilt=style.tilt*.6+(g.I%2?-.11:.095);
   // Keep the sky turn intact. When facing away, acknowledge with a nod
   // instead of twisting the neck back toward the camera.
   const wide=festival.wide;
   const glance=k*mix(1,.74*(1-smooth(.59,1.45,abs(yaw))),wide);
   head.rotation.x=mix(head.rotation.x,pitch+.066+nod,glance)+(k-glance)*nod;
   head.rotation.y=mix(head.rotation.y,clamp(yaw,-.66,.66),glance*(1-.58*lift));
   head.rotation.z=mix(head.rotation.z,tilt+.022*sin(4*u),k*(1-.48*wide));
   const perk=sin(PI*smooth(.13,.7,u));
   for(const s of [-1,1])j['ear'+s].rotation.z+=s*perk*.08;
  }
  function updateHeart(t,head){
   const age=t-startTime-.28;
   if(age<=0||age>=1.43){heart.visible=false;return}
   head.updateWorldMatrix(true,true);
   const depth=-center.setFromMatrixPosition(head.matrixWorld).applyMatrix4(cam.matrixWorldInverse).z;
   center.applyMatrix4(cam.projectionMatrix);
   const zoom=cam.projectionMatrix.elements[5]/depth;
   // Sample the crown once. Ear twitches and moving bangs shouldn't shake the heart.
   if(crown===null){
    let top=center.y;
    head.traverseVisible(o=>{
     if(!o.isMesh)return;
     const pos=o.geometry.attributes.position;
     for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).project(cam);
      const x=(v.x-center.x)*cam.aspect/zoom;
      if(x>.05&&x<.18)top=max(top,v.y)
     }
    });
    crown=clamp((top-center.y)/zoom,.145,.31)
   }
   const u=age/1.43;
   const size=clamp(.041*zoom,.061,.11);
   const rise=stillView.matches?.023:.043*u;
   const drift=stillView.matches?0:.021*u;
   center.x+=(.112+drift)*zoom/cam.aspect;
   center.y=min(.98-size*.6,center.y+(crown+.029+rise)*zoom);
   heart.position.copy(center.unproject(cam));
   heart.scale.setScalar(size/zoom);
   const ink=heart.material;
   ink.rotation=-.24-(stillView.matches?0:.09*sin(PI*u));
   ink.color.copy(duskInk).lerp(mistInk,.42*frost+.25*wet).lerp(nightInk,shared.dark.value);
   ink.opacity=(.83-.15*shared.dark.value)*smooth(0,.27,age)*(1-smooth(.76,1.43,age));
   heart.visible=true
  }
  return {start,cancel,pose,updateHeart,get phase(){return phase},get looking(){return phase==='look'}}
 }
})();
const afterPat=createPatResponse();

