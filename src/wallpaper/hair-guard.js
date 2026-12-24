
// Build per-lock travel limits in the same local space as the edited face.
// Each corner sharing a rest vertex receives the same guard across UV seams.
function makeHairGuard(modelEdit){
 const face=[],limits=new Map();
 let chin=Infinity;
 for(const s of modelEdit.surfaces){
  if(s.node!=='head'||s.tex!=='awake')continue;
  for(const id of new Set(s.ids)){
   const p=modelEdit.points[id],v=vec().fromBufferAttribute(p.s.position,p.k);
   face.push(v);chin=min(chin,v.y)
  }
 }
 function limit(id,x,y,z){
  if(limits.has(id))return limits.get(id);
  const r=Math.hypot(x,z);
  if(!r||!face.length)return null;
  // Measure available space along the outward cheek normal. Nearby levels
  // count too: a lifted tip passes the wider part of the jaw on its way up.
  const nx=x/r,nz=z/r;
  let support=0;
  for(const v of face){
   support=max(support,v.x*nx+v.z*nz-max(0,abs(v.y-y)-.052)*.68)
  }
  const clear=max(0,r-support-.024);
  const below=max(0,chin-y);
  const side=smooth(-.178,-.071,z)*smooth(-.057,.037,x);
  const front=smooth(.048,.127,z);
  // Long, sparse triangles can run from the temple to the shoulder.
  // Release the tips gradually, even when there is no vertex at the chin.
  const slack=below*below/(below+.23);
  const root=.00008+.00125*(1-smooth(-.06,.035,y));
  const cap=root+min(.022+.24*below,.43*clear,.017+.25*max(0,r-.18))+.27*slack;
  const guard={side,front,cap,tip:1-smooth(.39,.62,below)};
  limits.set(id,guard);
  return guard
 }
 return limit
}
function placeLock(position,k,x,y,z,dx,dy,dz,guard){
 let scale=1;
 if(guard){
  const {side,front,cap,tip}=guard;
  const inward=max(side*max(0,-dx),front*max(0,-dz),front*.65*abs(dx),side*.45*abs(dz));
  // A continuous soft stop leaves outward motion and the back locks free.
  if(inward>0){
   const q=inward/cap;
   scale-=tip*max(side,front)*(1-1/Math.sqrt(1+q*q))
  }
 }
 position.setXYZ(k,x+dx*scale,(christmas.active?min(y,.226):y)+dy*scale,z+dz*scale);
 return scale
}

