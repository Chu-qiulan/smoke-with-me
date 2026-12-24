'use strict';
const city=(x,y,z,w,h,d,c,tex='plain',rz=0)=>box(x,y,z,w,h,d,c,tex,0,0,rz,-2);
const steel=0x393447,roof=0x545269;
parent=group(0,0,0);parent.name='阳台';
city(0,-.085,-4.456,5,.162,1.891,0x8a898a,'tile');
for(let y of [.092,1.025])city(0,y,-5.287,5,.067,.072,steel);
for(let i=0;i<=16;i++)city(i*.311-2.49,.531,-5.287,.029,1.02,.044,roof);
for(let s of [-1,1]){
 city(2.49*s,.544,-4.427,.08,1.22,1.91,0xa79b9a);
 city(2.49*s,1.161,-4.427,.126,.06,1.91,steel);
 city(2.535*s,1.295,-3.65,.213,7,.273,0xa5a1a1)
}
city(0,2.852,-4.287,12,.2,1.943,0x9a8980);
plant(-1.75,0,-4.862,.862);plant(-1.172,0,-4.952,.59);plant(1.83,0,-4.956,1.17);
parent=scene;parent=group(0,0,0);parent.name='街区与高架';
city(0,-4.9,-16,75,.22,52,0x393b50);
city(0,-4.732,-8.84,64,.056,.148,ivory);
function building(x,z,w,h,d){
 let c=pick([0x726683,0x9a8191,0x767389,0x807787,0x57556e]);
 city(x,h/2-2.4,z,w,h+4.8,d,c,'wall');city(x,h+.07,z,w+.15,.135,d+.16,roof);
 for(let j=0;j<2;j++)city(x+(rand()-.5)*w*.65,h+.271,z,.422,.42,.627,steel);
 for(let y=h-.672;y>-4.15;y-=1.27)for(let a=.45;a<w-.3;a+=.879){
 const X=x+a-w/2,Z=z+d/2;
 city(X,y,Z,.612,.704,.05,steel);
 if(rand()<.44)box(X,y,Z+.041,.49,.56,.034,pick([0xffc06a,0xffe494,0xf89966]),'plain',0,0,0,1);
 city(X,y,Z+.074,.028,.64,.035,steel);city(X,y-.385,Z,.761,.069,.245,roof)
 }
}
for(let i=-9;i<=9;i++){
 building(i*4,-34+rand()*3,3.9,rand()*5.8-.5,3.1);
 building(i*3.44,-22+rand()*2,3.37,abs(i-2)<3?rand()*1.33-.83:rand()*4.9-.35,3.5)
}
building(-6.85,-12,5.2,3.41,3.2);building(8.41,-12,4.16,2.743,3.92);
// TV relay mast, tapered open lattice
function tower(x,z){
 for(let j=0;j<9;j++){
 let y=j*1.037-1,a=1.07-j*.109,b=a-.109;
 for(let s of [-1,1])for(let t of [-1,1]){
 const col=j%3===2?ivory:0xb43839;
 line([x+s*a,y,z+t*a],[x+s*b,y+1.037,z+t*b],.061,col,-2);
 line([x+s*a,y,z+t*a],[x-s*b,y+1.037,z+t*b],.024,col,-2);
 line([x+s*a,y,z+t*a],[x+s*b,y+1.037,z-t*b],.022,col,-2)
 }
 city(x,y,z,a*2.25,.087,a*2.25,steel)
 }
 city(x,8.94,z,.146,2,.146,0xff6349);city(x,6.176,z,1.28,.432,1.28,0x96453e);
 box(x,10,z,.16,.18,.16,0xff3c23,'plain',0,0,0,1)
}
tower(-2.26,-26);
// Catenary, utility poles and sagging overhead cables
for(let i=-2;i<=2;i++){
 let x=i*9.6-2.52;
 city(x,.086,-8.33,.168,10,.17,steel);
 for(let y of [2.418,3.372,4.612]){
 city(x,y,-8.33,1.44,.093,.102,steel);
 for(let s of [-1,1]){
 city(x+s*.59,y+.135,-8.33,.081,.29,.081,steel);
 let pts=[];for(let j=0;j<=12;j++){let a=j/12;pts.push([x+s*.59+9.6*a,y+.231-sin(a*PI)*(.89+.33*s),-8.33])}
 cord(pts,.017,steel,-2)
 }}
 city(x+.241,2.86,-8.33,.407,.618,.373,roof)
}
city(0,-1.589,-15,62,.61,2.574,roof);city(0,-1.24,-15,62,.122,2.679,steel);
for(let x=-26;x<30;x+=5.5){city(x,-3.2,-15,.57,4,1.571,roof);city(x,.321,-15.73,.072,3.34,.093,steel)}
city(0,1.808,-15.724,62,.028,.028,steel);
parent=scene;
const train=group(0,0,-15,0,()=>{
 for(let i=0;i<4;i++){
 let x=-i*5.19;
 city(x,-.424,0,5.083,1.393,1.44,0xffeac8);
 city(x,-.842,0,5.105,.367,1.48,0xad2e26);city(x,.306,0,4.992,.132,1.32,steel);
 for(let j=-3;j<=3;j++){
 city(x+j*.693,-.225,.737,.609,.656,.052,steel);
 box(x+j*.693,-.225,.772,.523,.561,.017,j%3===0?0xffce82:0xffe3a5,'plain',0,0,0,1.09)
 }
 for(let j of [-1,1])city(x+j*1.65,-1.116,0,.69,.235,1.233,steel)
 }
});
train.name='海岸线电车';flush();
