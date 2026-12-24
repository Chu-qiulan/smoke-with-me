
'use strict';
// Each face uses the wearer's own UV, brow line, iris colour and offsets.
const expressions=[
 {eyes:'lowered',mouth:'tight',rose:'#df6881',strength:.66,tilt:-.095,duck:.108,flinch:1.04},
 {eyes:'wink',mouth:'cat',rose:'#f37551',strength:.59,tilt:.086,duck:.016,flinch:1.15},
 {eyes:'squeeze',mouth:'pout',rose:'#f45574',strength:.84,tilt:-.042,duck:.072,flinch:1.21},
 {eyes:'arc',mouth:'laugh',rose:'#f77f5c',strength:.55,tilt:.096,duck:-.012,flinch:.88},
 {eyes:'sleepy',mouth:'round',rose:'#e7634a',strength:.8,tilt:-.113,duck:.028,flinch:.76},
 {eyes:'closed',mouth:'smile',rose:'#f0525e',strength:.68,tilt:.012,duck:.067,flinch:.96}
];
const cameraInHead=new T.Vector3();
function shyTexture(guest,watch=false){
 const style=expressions[guest.I],{mouth,rose,strength}=style,v=guest.modelEdit.current;
 const eyes=watch?'watch':style.eyes;
 const key=watch?'afterPat':'shy';
 const open=watch||eyes==='lowered'||eyes==='wink'||eyes==='sleepy';
 if(!open&&textures.shy)return textures.shy;
 let gazeX=0,gazeY=0;
 if(open){
  // Measure the lens from between the eyes after the torso, neck and pet pose.
  const lens=guest.resident.joints.head.worldToLocal(cam.getWorldPosition(cameraInHead));
  lens.y+=(3+v.eyeY)*.005;lens.z-=.125;
  const yaw=Math.atan2(lens.x,lens.z),pitch=Math.atan2(lens.y,Math.hypot(lens.x,lens.z));
  gazeX=clamp(Math.round(8*yaw),-3,3);
  gazeY=clamp(Math.round(-6*pitch),eyes==='sleepy'?-1:-2,1);
  const cached=guest.eyes.get(key+gazeX+'_'+gazeY);
  if(cached)return textures[key]=cached
 }
 const dark='#402736',lid='#744044',skin='#ffdcba';
 if(open)guest.resident.face('glance',{...v,gazeX,gazeY});
 const tex=paint(key,64,64,skin,(r,d,label,ctx)=>{
  ctx.drawImage(textures.blink.image,0,0);
  for(const side of [-1,1]){
   const x=side<0?20-v.spacing:43+v.spacing,y=35+v.eyeY;
   // Mirror a pixel motif around the nose. Positive u is towards the nose.
   const px=(u,z,w,h,c)=>r(x+(side<0?u:-u-w+1),y+z,w,h,c);
   if(watch||eyes==='lowered'||eyes==='sleepy'||eyes==='wink'&&side===1){
    const left=side<0?0:32;
    ctx.drawImage(textures.glance.image,left,0,32,64,left,0,32,64);
    if(!watch&&eyes!=='wink'){
     const top=eyes==='sleepy'?-1:-2;
     px(-10,-5,18,5+top,skin);
     px(-8,top-1,3,1,lid);
     px(-7,top,12,2,dark);px(5,top+1,2,1,lid);
     const pupil=Math.round(-side*gazeX*v.eyeW/100);
     if(eyes==='sleepy')px(pupil-1,top+2,4,1,dark);
     px(pupil-1,top+2,2,1,'#fff0cf')
    }
   }else if(eyes!=='closed'){
    px(-10,-3,18,7,skin);
    if(eyes==='squeeze'){
     for(let k=0;k<4;k++){
      px(-6+k*2,-3+k,3,2,dark);
      px(-6+k*2,4-k,3,2,dark)
     }
     px(2,0,3,2,dark)
    }else{
     px(-8,2,2,1,lid);px(-7,0,3,2,dark);px(-5,-1,7,2,dark);px(2,0,2,2,dark);px(4,1,1,1,lid);
     if(eyes==='wink')px(-9,-1,3,1,dark)
    }
   }
   const rx=eyes==='sleepy'?11:eyes==='arc'?7:9;
   for(let dy=-3;dy<=3;dy++)for(let dx=-rx;dx<=rx;dx++){
    const dist=(dx/rx)**2+(dy/3.8)**2;
    if(dist>1)continue;
    ctx.globalAlpha=strength*(.23+.69*(1-dist)+((dx+dy)&1)*.08);
    px(dx-2,dy+8,1,1,rose)
   }
   ctx.globalAlpha=1;
   for(let k=0;k<(strength>.7?4:3);k++){
    px(-6+k*3,8,1,2,'#cb585a');px(-5+k*3,7,1,1,'#e66b66')
   }
   px(-6,6,2,1,'#ffc2a5')
  }
  const y=50+v.mouthY;
  r(22,y-2,20,8,skin);
  const dot=(x,z,w,h,c=lid)=>r(32+x,y+z,w,h,c);
  switch(mouth){
   case 'tight':
    dot(-4,1,6,1);dot(2,0,2,1);dot(-2,2,3,1,'#ed9786');break;
   case 'cat':
    dot(-6,0,1,1);dot(-5,1,4,1);dot(-1,0,2,1,dark);dot(1,1,4,1);dot(5,0,1,1);break;
   case 'pout':
    dot(-4,1,2,1);dot(-2,0,4,1,dark);dot(2,1,2,1);dot(-2,2,4,1,'#e9897a');break;
   case 'laugh':
    dot(-6,-1,12,2,dark);dot(-5,1,10,2,lid);dot(-4,3,8,1,lid);
    dot(-3,2,6,2,'#f38176');dot(-4,0,8,1,'#fff3d5');break;
   case 'round':
    dot(-2,0,4,4,dark);dot(-1,2,2,2,'#f38878');break;
   case 'smile':
    dot(-4,0,2,1);dot(-2,1,4,1,dark);dot(2,0,2,1);dot(-1,2,3,1,'#f4a48a')
  }
 });
 tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
 if(open)guest.eyes.set(key+gazeX+'_'+gazeY,tex);
 return tex
}

