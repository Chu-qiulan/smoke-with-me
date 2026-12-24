
// One continuous blend per scene. A new selection can interrupt a crossfade.
const photoLooks=(()=>{
 const mixWeights=new T.Vector2(),from=new T.Vector2(),target=new T.Vector2();
 const extra=new T.Vector3(),baseExtra=new T.Vector3(),nextExtra=new T.Vector3();
 const buttonIDs=['originalLook','warmLook','coolLook','goldLook','superiaLook','acrosLook'];
 post.children[0].material.uniforms.styles={value:extra};
 post.children[0].material.uniforms.looks={value:mixWeights};
 let current=0,fade=1;
 // The glints follow actual light sources, so the balcony and the actor can occlude them.
 const spark=paint('crossLight',64,64,'#000',(r)=>{
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const a=abs(x-31.5),b=abs(y-31.5);
   const ray=Math.exp(-.89*min(a,b))*max(0,1-max(a,b)/30)**1.6;
   const center=Math.exp(-(a*a+b*b)*.044);
   const v=floor(255*min(1,ray*1.53+center));
   if(v)r(x,y,1,1,'rgb('+v+','+v+','+v+')')
  }
 });
 const flares=[];
 function glint(parent,point,span,level,room=null){
  const star=new T.Sprite(new T.SpriteMaterial({map:spark,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  star.visible=false;star.position.copy(point);star.position.z+=.012;
  parent.add(star);flares.push({star,span,level,room})
 }
 glints.forEach(({s},i)=>{
  if(i<5||(i-5)%2===0)glint(s.parent,s.position,i<5?.98:.53,i<5?1:.73)
 });
 for(const [i,o] of litWindows.entries()){
  if(i%17===1&&abs(o.position.x)<12&&o.position.y>-.5)glint(scene,o.position,.78,.66,o)
 }
 function select(i,restore=false){
  if(i===current||!buttonIDs[i])return;
  baseExtra.copy(extra);nextExtra.set(+(i===3),+(i===4),+(i===5));
  current=i;from.copy(mixWeights);target.set(i===1?1:0,i===2?1:0);fade=0;
  if(restore){mixWeights.copy(target);extra.copy(nextExtra);fade=1;return}
  prefs.look=i;preferences.save();
  tone([620,880,740,990,830,554][i],.024,.12,0,'triangle')
 }
 const peach=new T.Color(0xffdfb5),ice=new T.Color(0x93deff);
 function update(dt,t){
  if(fade<1){
   fade=stillView.matches?1:min(1,fade+dt/.42);
   mixWeights.lerpVectors(from,target,smooth(0,1,fade));
   extra.lerpVectors(baseExtra,nextExtra,smooth(0,1,fade));
   if(fade===1){mixWeights.copy(target);extra.copy(nextExtra)}
  }else if(!current||current>2)return;
  const strength=mixWeights.x+mixWeights.y,blue=mixWeights.y/(strength||1);
  for(const [i,{star,span,level,room}] of flares.entries()){
   star.visible=strength>0&&(!room||room.level>.02);
   const pulse=stillView.matches?.65:.55+.45*(.5+.5*sin(t*1.88+i*5.17))**5;
   const length=span*(.84+.36*pulse);
   star.scale.set(length*(1+blue*1.77),length*(1-blue*.79),1);
   star.material.color.copy(peach).lerp(ice,blue);
   star.material.opacity=strength*level*pulse*(1-.31*blue)*(room?room.level:1)
  }
 }
 select(prefs.look,true);
 return {get current(){return current},buttonIDs,select,update}
})();

