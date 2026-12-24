
'use strict';
const T=THREE, PI=Math.PI, tau=PI*2, {sin,cos,abs,min,max,floor,pow}=Math;
let seed=817;
function rand(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
const pick=a=>a[floor(rand()*a.length)];let textures={};
function paint(name,w,h,base,fn,grain=0){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true});
 const rect=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(floor(x),floor(y),Math.ceil(a),Math.ceil(b))};
 const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
 const label=(s,x,y,size,col,face='serif')=>{g.fillStyle=col;g.font='bold '+size+'px '+face;g.fillText(s,x,y)};
 rect(0,0,w,h,base);fn?.(rect,disc,label,g);
 if(grain){const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){let v=(rand()+rand()-1)*grain;for(let j=0;j<3;j++)d[i+j]+=v}g.putImageData(im,0,0)}
 const t=textures[name]=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter;t.minFilter=T.NearestMipmapLinearFilter;t.needsUpdate=true;
 return t
}
paint('plain',2,2,'#fff');
paint('wood',128,64,'#e5c59e',(r,d,l,g)=>{
 for(let i=0;i<150;i++){
  let x=rand()*128,y=rand()*64,a=rand()*65,c=pick(['#73403444','#ffe4b344','#5c312437','#fefadc43']);
  for(let j=0;j<a;j++)r((x+j)%128,y+sin((x+j)*.1+y)*.75,1,1,c)
 }
 for(let i=0;i<12;i++){let x=rand()*127,y=rand()*63;r(x,y,rand()*22,1,'#60332e80');r(x,y+1,rand()*17,1,'#fff2bd88')}
},23);
paint('mat',128,128,'#f0e2b1',(r)=>{
 for(let i=0;i<128;i++){
 r(0,i,128,1,i%2?'#5d482e42':'#fffddc55');
 for(let j=0;j<16;j++){let x=j*8+(i%2)*4;r(x,i,1,1,'#61483269');r(x+1,i,2,1,'#ffffed88')}
 }
 for(let i=0;i<150;i++)r(rand()*128,rand()*128,rand()*13,1,'#7364454d')
},23);
paint('trim',32,16,'#777963',(r,d)=>{for(let i=0;i<4;i++){d(i*8+4,8,4,'#a89f77');d(i*8+4,8,3,'#70694b');d(i*8+4,8,1,'#aeac80')}r(0,1,32,1,'#413f32');r(0,14,32,1,'#413f32')},21)
paint('wall',128,128,'#eddbba',(r,d)=>{
 for(let i=0;i<380;i++){let x=rand()*128,y=rand()*128;for(let j=0;j<9;j++)d(x+rand()*7,y+rand()*9,rand()*4,'#94684508')}
 for(let i=0;i<170;i++)r(rand()*128,rand()*128,rand()*3,rand()*6,'#62432c19')
},27)
paint('cloth',64,64,'#eee7db',(r)=>{for(let i=0;i<64;i+=2){r(i,0,1,64,'#4439451d');r(0,i,64,1,'#493a4717')}},26)
paint('quilt',64,64,'#efd8bc',(r,d)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){let x=i*16+4+(j%2)*8,y=j*16+7;for(let a=0;a<6;a++)d(x+cos(a*PI/3)*3,y+sin(a*PI/3)*3,2,'#9a564f88');d(x,y,2,'#fff0c1')}r(0,1,64,1,'#aa625477')},24)
paint('tile',64,64,'#638382',(r)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){r(i*16,j*16,15,15,pick(['#c2e0d5','#c2dbce','#aecfc8']));r(i*16,j*16,14,1,'#fffadd')}},19)
function coast(r,d,l,g){
 for(let i=0;i<100;i++)r(0,i,128,1,'hsl('+(198-i*.26)+' 50% '+(37+i*.45)+'%)');
 d(91,59,19,'#fff1b0');r(0,86,128,75,'#245476');
 for(let i=0;i<160;i++)r(rand()*128,87+rand()*72,rand()*18,1,'#85d1c5');
 for(let i=0;i<70;i++)r(86+(rand()-.5)*30,86+rand()*47,rand()*12,1,'#ffe6af');
 for(let i=0;i<75;i++)r(i,86,1,-(75-i)*(.38+.07*sin(i/4)),'#243c50');
 r(28,38,10,34,'#fff2cd');r(28,51,10,7,'#dd4930');r(26,37,14,4,'#253246');r(28,30,10,7,'#ffcc6b');r(26,28,14,3,'#29344a')
}
paint('poster',128,176,'#fef4d0',(r,d,l,g)=>{coast(r,d,l,g);l('海 岸 線',9,25,23,'#fff5cd');r(0,121,128,55,'#ffedd0');l('夏 の 終 り',9,146,20,'#be422f');l('YUNAGI   •   1998',11,165,12,'#294055','monospace')},19)
paint('calendar',128,160,'#fff1d2',(r,d,l,g)=>{
 r(0,0,128,28,'#bd432c');l('1998',9,20,15,'#fff7d6');l('葉月',82,20,16,'#fff7d6');l('8',48,70,52,'#393746');
 for(let i=1;i<=31;i++)l(i,6+((i+5)%7)*17,85+floor((i+5)/7)*13,11,(i+5)%7?'#373346':'#c43b30');
 g.strokeStyle='#d73425';g.lineWidth=2;g.beginPath();g.arc(28,120,9,0,tau);g.stroke()
},14)
paint('paper',96,128,'#fff0cb',(r,d,l)=>{l('夕凪新聞',6,20,19,'#272639');r(6,25,84,2,'#342d34');r(6,31,45,32,'#726b64');for(let j=0;j<30;j++)for(let i=0;i<10;i++)if(j>9||i>5)r(7+i*8,31+j*3,6,2,pick(['#493f42','#7f7970','#928473','#ccc1a2']))},16)
paint('can',64,64,'#bd3822',(r,d,l)=>{r(0,5,64,2,'#ffcb70');r(0,56,64,3,'#efdba0');for(let x of [16,48]){d(x,27,14,'#ffdb72');l('橙',x-10,34,20,'#c84319');l('SODA',x-12,49,9,'#ffefc9')}},15)
paint('screen',128,100,'#000',coast,20);
paint('cloud',512,128,'#000',(r,d)=>{for(let i=0;i<62;i++){let x=rand()*512,y=rand()*100+9,w=rand()*52+4;for(let j=0;j<26;j++){let a=rand();r((x+a*w)%512,y-sin(a*PI)*rand()*w*.13,w*rand()*.42+2,rand()*3,'#ffffff55')}}})

