
'use strict';
// The same lens drives the scene and all raycasts. Phone UI uses a separate camera.
const framing=(()=>{
 const presets=[
  ['Classic',100,0,0],['Close Up',145,20,0],['Wide',75,0,0],
  ['Cinema',85,10,0],['Left',85,-75,0],['Right',80,85,0]
 ].map(([label,zoom,x,y],id)=>({label,id,zoom,x,y}));
 const limits={zoom:[65,165],x:[-100,100],y:[-100,100]};
 const key='balcony.camera.1',isolated=!!$('paintStudio')||document.documentElement.hasAttribute('data-holiday-preview');
 function decode(v){
  if(!v||!Number.isInteger(v.id)||!presets[v.id])return null;
  const copy={...presets[v.id]};
  for(const k of Object.keys(limits)){
   const [lo,hi]=limits[k];
   if(!Number.isInteger(v[k])||v[k]<lo||v[k]>hi)return null;
   copy[k]=v[k]
  }
  return copy
 }
 let active=presets[0],saved=null;
 if(!isolated)try{
  const data=JSON.parse(localStorage.getItem(key));
  active=decode(data?.active)||active;saved=decode(data?.saved)
 }catch{}
 function persist(){
  if(isolated)return false;
  try{localStorage.setItem(key,JSON.stringify({active,saved}));return true}catch{return false}
 }
 function select(v){
  if(!v)return;
  active={...v};persist()
 }
 function adjust(k,direction){
  const [lo,hi]=limits[k];
  select({...active,[k]:T.MathUtils.clamp(active[k]+direction*(k==='zoom'?5:10),lo,hi)})
 }
 const matte=post.children[0].material.uniforms.matte={value:0};
 const current={zoom:active.zoom,x:active.x,y:active.y,cinema:+(active.id===3)};
 const anchor=new T.Vector3();
 const earHeight=[1.651,1.644,1.603,1.731,1.54,1.645];
 const channels=['zoom','x','y','cinema'];
 let shifted=false;
 function apply(dt){
  const ease=stillView.matches?1:1-Math.exp(-8.8*dt);
  for(const k of channels){
   const goal=k==='cinema'?+(active.id===3):active[k];
   current[k]+=ease*(goal-current[k]);
   if(abs(goal-current[k])<.001)current[k]=goal
  }
  // Leave New Year's six-person camera intact, returning to the saved view afterwards.
  const strength=1-festival.wide;
  if(shifted)overhang.position.y=festival.wide*2.86;
  if(!strength||(current.zoom===100&&!current.x&&!current.y&&!current.cinema)){
   if(shifted){cam.zoom=1;cam.clearViewOffset();matte.value=0;shifted=false}
   return
  }
  shifted=true;
  const a=cam.aspect,pair=duo.space;
  const bars=matte.value=current.cinema*strength*clamp((1-a/2.39)*.5,.035,.122);
  const focal=1/Math.tan(cam.fov*PI/360);
  const project=(x,y,z)=>{
   anchor.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
   return anchor.multiplyScalar(focal/-anchor.z)
  };
  const cx=mix(-.212,-.34,smooth(.52,1.48,a))-duo.offset;
  const right=mix(cx,.372+duo.offset,pair);
  const leftEdge=project(cx-.212,1.42,-4.93).x/a;
  const rightEdge=max(project(right+.214,1.42,-4.93).x/a,project(restingPhone.x+.111,restingPhone.y,restingPhone.z).x/a);
  const leftTop=earHeight[guest.I],otherTop=earHeight[duo.visitor]||leftTop;
  const top=project(cx,max(leftTop,mix(leftTop,otherTop,pair))+.018, -4.95).y;
  const bottom=project(restingPhone.x,restingPhone.y-.053,restingPhone.z+.054).y;
  const z=current.zoom/100;
  const room=1-2*bars;
  // Keep ears and the phone reachable at both extremes of the crop.
  const zoom=mix(1,min(z,1.92/max(.01,rightEdge-leftEdge),(2*room-.055)/max(.01,top-bottom)),strength);
  const xMin=min(0,-.96-zoom*leftEdge),xMax=max(0,.96-zoom*rightEdge);
  const centerX=clamp((1-pair)*.4*max(0,zoom-1),xMin,xMax);
  let dx=mix(centerX,current.x<0?xMin:xMax,abs(current.x)*.01);
  const yMin=-room+.028-zoom*bottom,yMax=room-.027-zoom*top;
  const centerY=clamp(-.19*max(0,zoom-1),yMin,yMax);
  const dy=mix(centerY,current.y<0?yMin:yMax,abs(current.y)*.01);
  dx=clamp(dx,-.96-zoom*leftEdge,.96-zoom*rightEdge);
  cam.zoom=zoom;
  cam.setViewOffset(a,1,-dx*a*.5*strength,dy*.5*strength,a,1);
  // Lift the awning out of tall off-axis views, as in the festival panorama.
  const ceiling=mix(0,1,clamp(abs(100-current.zoom)/12+(abs(current.x)+abs(current.y))/30+current.cinema,0,1));
  overhang.position.y+=ceiling*strength*max(0,(1-dy)/(focal*zoom)*2.6-1.28)
 }
 return {presets,limits,apply,adjust,select,store(){saved={...active};return persist()},
  inMatte(y){return matte.value>0&&min(y,canvas.clientHeight-y)<matte.value*canvas.clientHeight},
  get active(){return active},get saved(){return saved}}
})();

