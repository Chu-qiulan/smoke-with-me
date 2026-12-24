
'use strict';
// Gust envelope at the balcony. Integrate speed for precipitation, so an
// increase in wind never teleports the rain or the snow.
const windField=(()=>{
 let next=18+Math.random()*13,front=-100,peak=0,speed=.67,travel=0;
 function advance(dt,t){
  if(t>=next){
   front=t;next=t+39+Math.random()*45
  }
  const age=t-front;
  peak=smooth(0,1.35,age)-smooth(2.56,4.6,age);
  const flutter=.16*sin(t*2.31)+.09*sin(t*4.07+.9)+.065*cos(t*6.7);
  speed=.56+.17*sin(t*.56)+flutter+.16*shared.rain.value+peak*(1.04+.12*sin(t*5));
  travel+=speed*dt;
  shared.air.value.set(speed,travel)
 }
 return {advance,get strong(){return peak},get speed(){return speed}}
})();
// A shirt and two towels on neighbouring balconies. The top seam stays
// fixed while the free hem rolls in the same wind as the power lines.
function hangLaundry(x,y,z){
 const linen=[0xffe2ad,0xdf9593,0x87bbbf];
 line([x-.84,y,z],[x+.84,y,z],.012,steel,-2);
 if(z>-14)for(const s of [-1,1])line([x+.84*s,y,z],[x+.84*s,y,z-.53],.019,steel,-2);
 for(let n=0;n<3;n++){
  const X=x+(n-1)*.52;
  const p=[],uv=[],h=[.54,.69,.47][n];
  for(let row=0;row<5;row++)for(let col=0;col<4;col++){
   for(const [u,v] of [[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]]){
    const a=(u+col)/4,b=(v+row)/5;
    const width=n===1&&b<.4?.53:n===1?.38:.35;
    p.push(X+(a-.5)*width,y-h*b,z+.04*sin(a*9+n));uv.push(a,b)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();mesh(g,0,0,0,1,1,1,linen[n],'plain',0,0,0,-2.16);g.dispose();
  for(const dx of [-.105,.105])city(X+dx,y,z+.035,.044,.086,.043,0x876050)
 }
}

