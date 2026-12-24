'use strict';
// Metres, Y up. The balcony is on the -Z side, as in the supplied apartment.
const wood=0x99614a,deep=0x563e39,iron=0x343240,ivory=0xffebc4,green=0x599486,half=PI/2;
const solids=[],shadows=[];
function shade(x,z,w,d,k=.7){shadows.push([x,z,w,d,k])}
function block(x,z,w,d){solids.push([x-w/2,x+w/2,z-d/2,z+d/2]);shade(x,z,w,d)}
const timber=(x,y,z,w,h,d,c=wood,ry=0)=>box(x,y,z,w,h,d,c,'wood',0,ry);
function cord(points,r,c,e=0){for(let i=1;i<points.length;i++)line(points[i-1],points[i],r,c,e)}
function apartment(){
 // Edged mats laid in alternating pairs
 for(let row=0;row<3;row++)for(let j=0;j<2;j++){
 const x=j*2.5-1.25,z=-2.58+row*1.93;
 for(let i of [-1,1]){
 const turn=(row+j)%2===0,w=turn?1.25:2.5,d=turn?1.93:.965,px=x+(turn?i*.625:0),pz=z+(turn?0:i*.4825);
 panel(px,.001,pz,turn?d:w,turn?w:d,'mat',0,-half,turn?half:0,pick([0xd1be82,0xcebe8e,0xdbc895,0xc7b881]),0,[1.4,1]);
 for(let sign of [-1,1])panel(px+(turn?sign*(w/2-.018):0),.004,pz+(turn?0:sign*(d/2-.018)),turn?d:w,.038,'trim',0,-half,turn?half:0,0x6c8476,0,[12,1])
 }
 }
 box(0,-.075,0,5.1,.14,7.5,deep);
 box(0,-.022,3.01,5,.04,1.42,0x867578,'tile');timber(0,.023,2.315,5,.055,.105);
 box(0,2.69,.05,5.12,.09,7.44,0xbaa081,'wood');
 for(let i=0;i<18;i++)timber(0,2.636,-3.52+i*.42,5,.018,.016,deep);
 for(let s of [-1,1]){
 box(s*2.55,1.32,.08,.1,2.68,7.42,0xe9cf9b,'wall');
 for(let y of [.07,2.21,2.575])timber(s*2.454,y,.07,.094,.124,7.4);
 for(let z of [-3.48,-.22,2.29,3.63])timber(s*2.45,1.34,z,.12,2.65,.13);
 box(s*1.974,1.33,-3.59,1.12,2.66,.11,0xe7c594,'wall');
 timber(s*1.46,1.29,-3.50,.11,2.58,.14);
 }
 box(0,2.465,-3.59,3,.43,.11,0xe9c996,'wall');
 for(let y of [.062,2.23,2.58])timber(0,y,-3.49,5,.117,.14);
 for(let z of [-3.44,-3.51])box(0,.117,z,2.86,.02,.025,iron);
 // Fusuma
 for(let i=0;i<3;i++){
 let z=-2.92+i*1.045;
 box(-2.435,1.13,z,.066,2.07,1.023,0xffe3b8,'wall');
 for(let s of [-1,1])timber(-2.39,1.13,z+s*.506,.05,2.1,.038,deep);
 for(let y of [.135,2.141])timber(-2.39,y,z,.052,.05,1.01,deep);
 cyl(-2.39,1.02,z+(i===1?-.382:.382),.061,.033,iron,12,.061,0,0,half)
 }
 // Back entrance
 box(0,1.32,3.77,5.1,2.7,.1,0xdfc694,'wall');
 for(let x of [-2.1,-.87,.5,2.36])timber(x,1.32,3.65,.12,2.65,.13);
 for(let y of [.089,2.2,2.58])timber(0,y,3.65,5,.134,.13);
 box(-1.48,1.055,3.634,1.14,2.11,.095,0x76958b,'wall');
 box(-1.05,1,3.54,.1,.25,.05,iron);cyl(-1.05,1,3.46,.057,.12,0xd6bd84,10,.052,half);
 box(-1.46,.62,3.54,.5,.14,.08,0x536363);box(-1.46,.64,3.49,.42,.033,.02,iron);
 cyl(-1.47,1.56,3.57,.024,.045,iron,8,.024,half);
 timber(1.48,.48,3.41,1.76,.92,.56);timber(1.48,.96,3.4,1.83,.055,.61,0xd39764);block(1.48,3.41,1.83,.61);
 for(let i=0;i<3;i++){timber(.91+i*.57,.48,3.11,.548,.8,.04,0xbf885d);box(1.1+i*.57,.6,3.065,.05,.06,.04,iron)}
 for(let i=0;i<2;i++){rock(-1.81+.23*i,.054,2.76+.11*i,.11,.081,.21,0x514654,'cloth',0,.2*i);shade(-1.81+.23*i,2.76+.11*i,.18,.34)}
 // Paper lampshade
 cyl(.12,2.58,-.28,.018,.22,iron);cyl(.12,2.45,-.28,.38,.19,ivory,16,.16,0,0,0,'cloth');
 cyl(.12,2.345,-.28,.389,.038,deep,16);cyl(.12,2.32,-.28,.334,.02,ivory,16,.33,0,0,0,'plain',-.25);
 line([.38,2.36,-.25],[.38,1.85,-.25],.005,deep);rock(.38,1.835,-.25,.024,.044,.026,wood);
 // Curtains
 line([-1.71,2.31,-3.27],[1.71,2.31,-3.27],.024,deep);
 for(let s of [-1,1]){
 let rows=[];
 for(let j=0;j<9;j++){
 const pts=[],a=j/8;
 for(let i=0;i<=20;i++){
 let u=i/20,v=sin(a*PI),x=1.6-u*(.75-.28*v+.07*sin(a*6));
 pts.push([s*x,2.3-a*2.14+.039*a*cos(i*1.6),-3.235+.077*cos(i*1.57+a*.45)+.058*a*a-.06*v])
 }rows.push(pts)
 }
 surface(rows,0x579675,'cloth',[2,3]);
 for(let i=0;i<6;i++)box(s*(1.59-i*.145),2.32,-3.25,.035,.094,.06,0xddb378);
 box(1.37*s,1.105,-3.08,.52,.079,.056,0xaf8a55,'cloth',0,0,.08*s)
 }
}
group(0,0,0,0,apartment).name='和室与玄关';
function sash(x,z){
 return group(x,0,z,0,()=>{
 for(let a of [-.695,.695])box(a,1.15,0,.046,2.12,.061,0x655246);
 for(let y of [.17,1.03,2.154])box(0,y,0,1.4,.051,.065,0x786454);
 box(.59,1.07,.048,.041,.21,.07,0xd2ab75)
 })
}
const door=sash(-.7,-3.405);sash(.7,-3.487).name='右窗';door.name='阳台推拉门';
function bed(){
 block(-1.689,-2.218,1.28,2.06);
 box(-1.69,.083,-2.22,1.29,.151,2.08,ivory,'cloth');
 box(-1.69,.154,-2.23,1.31,.066,2.04,0xe8b897,'cloth');
 const rows=[];
 for(let j=0;j<=11;j++){
 let pts=[];
 for(let i=0;i<=12;i++){
 let u=i/12,v=j/11;
 pts.push([-2.37+1.45*u+.039*sin(j*4),.08+min(1,i,12-i,11-j)*(.21+.06*sin(19*u+v*6)+.061*rand()+.12*(j===1)), -2.649+1.58*v+.115*sin(i*.6)*(1-v)+.06*rand()])
 }rows.push(pts)
 }
 surface(rows,0xd9836d,'quilt',[2,2]);
 const pillow=new T.IcosahedronGeometry(1,1);
 mesh(pillow,-1.76,.263,-2.968,.5,.134,.268,0xffebcc,'cloth',0,.1);
 // wadded cushion
 mesh(pillow,.46,.09,.55,.48,.12,.418,0x567d7e,'cloth',0,.35);
 shade(.46,.55,.69,.58)
}
group(0,0,0,0,bed).name='寝具';
function book(x,y,z,w,d,h,c,ry=0,cover=''){
 group(x,y,z,ry,()=>{
 box(0,0,0,w,h,d,c,'cloth');box(.006,0,.005,w-.01,h*.75,d-.004,ivory);
 if(cover)panel(0,h*.5+.002,0,w,d,cover,0,-half);
 box(-w*.48,0,0,.018,h+.003,d,c)
 })
}
function soda(x,y,z,tilt=false,a=0){
 group(x,y+(tilt?.045:.083),z,a,p=>{
 p.rotation.order='YXZ';p.rotation.x=tilt?half:0;
 cyl(0,0,0,.043,.145,0xffffff,9,.043,0,0,0,'can');
 for(let s of [-1,1])cyl(0,.077*s,0,.041,.012,0xe3dbba,9);
 cyl(0,.085,.017,.013,.004,iron,6);
 });if(y===0)shade(x,z,.105,tilt?.16:.1)
}
function table(){
 block(.25,-.37,1.43,.86);
 group(.25,0,-.37,-.14,()=>{
 timber(0,.354,0,1.46,.085,.9,0xc58759);
 timber(0,.299,0,1.36,.049,.81,deep);
 for(let x of [-.596,.596])for(let z of [-.323,.323]){timber(x,.16,z,.098,.32,.1);shade(x+.25,z-.37,.122,.13)}
 book(-.327,.424,.118,.386,.45,.036,deep,.16,'paper');
 book(-.28,.454,.146,.21,.31,.024,0x944036,-.22,'poster');
 soda(.473,.398,.148);
 // Noodle bowl, chopsticks and tea
 cyl(.1,.466,-.136,.077,.133,0x73aba1,12,.15);
 cyl(.1,.53,-.136,.151,.016,ivory,12);
 cyl(.1,.54,-.136,.133,.006,0xb2662f,12);
 for(let i=0;i<13;i++)rock(.1+rand()*.145-.07,.543,-.14+rand()*.135-.07,.029,.012,.02,pick([ivory,green,0xf4ca5c]));
 for(let x of [.07,.092])line([x-.173,.55,-.18],[x+.179,.551,-.074],.006,wood);
 cyl(-.468,.47,-.213,.054,.14,ivory,9,.066);cyl(-.468,.542,-.213,.057,.004,0x63382d);
 // remote
 group(.221,.418,.271,.29,()=>{
 box(0,0,0,.088,.037,.235,iron);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(-.026+j*.025,.021,-.087+.038*i,.016,.009,.022,i+j?0xb7b4a5:0xf54538)
 })
 })
}
group(0,0,0,0,table).name='矮桌与晚餐';
function television(){
 block(1.87,-2.296,1.05,.87);
 group(1.87,0,-2.296,-.59,()=>{
 timber(0,.335,0,1.05,.655,.68,0x885847);
 for(let i=0;i<2;i++){
 timber(0,.176+i*.29,.348,.986,.254,.032,0xc79060);
 box(0,.185+i*.29,.391,.205,.042,.06,deep)
 }
 timber(0,.672,0,1.112,.064,.757,0xca9066);
 box(0,.765,0,.78,.127,.48,iron);
 box(0,1.111,0,.92,.654,.568,0x423741);
 box(0,1.122,.28,.899,.606,.063,0x877567);
 box(-.074,1.122,.316,.699,.544,.05,0x2c2833);
 panel(-.074,1.122,.344,.631,.48,'screen',0,0,0,0xffffff,-1);
 for(let y of [1.211,1.334]){cyl(.361,y,.329,.054,.055,iron,10,.054,half);box(.361,y,.361,.01,.066,.007,ivory)}
 for(let j=0;j<10;j++)box(.362,.882+j*.024,.317,.111,.012,.012,iron);
 box(.35,.84,.326,.04,.013,.01,0xff492d,'plain',0,0,0,1.2);
 cyl(.082,1.474,-.052,.09,.09,iron);
 for(let a of [-1,1])line([.08,1.5,-.05],[.08+a*.33,1.85+.07*a,-.115],.009,iron)
 })
}
group(0,0,0,0,television).name='电视柜';

function fan(){
 block(-.932,-2.66,.42,.368);
 let blades;
 group(-.932,0,-2.66,.41,()=>{
 cyl(0,.045,0,.22,.081,0x9ec3b1,12,.19);
 cyl(0,.375,0,.039,.65,0x8ca19c);
 cyl(0,.68,-.082,.094,.23,green,10,.108,half);
 for(let z of [-.038,.093]){
 let pts=[];for(let i=0;i<=24;i++)pts.push([.313*cos(i*tau/24),.68+.313*sin(i*tau/24),z]);
 cord(pts,.01,0xc1d4bd)
 }
 blades=group(0,.68,.021,0,()=>{
 for(let i=0;i<4;i++)group(0,0,0,0,p=>{p.rotation.z=i*half;rock(.046,.158,0,.115,.152,.036,0x51b9ab,'plain',0,.2,-.34)})
 });
 for(let i=0;i<16;i++){let a=i*tau/16;line([.31*cos(a),.68+.31*sin(a),.093],[0,.68,.137],.004,0xbed8c0)}
 cyl(0,.68,.14,.073,.041,ivory,10,.062,half)
 });
 cord([[-.932,.08,-2.69],[-.522,.016,-2.772],[-.628,.016,-3.171],[-1.11,.014,-3.284],[-1.91,.024,-3.385],[-2,.271,-3.49]],.008,iron);
 return blades
}
let rotor;group(0,0,0,0,()=>{rotor=fan()}).name='风扇';rotor.name='叶片';
function plant(x,y,z,h){
 cyl(x,y+h*.17,z,h*.127,h*.34,0xba5539,8,h*.18);cyl(x,y+h*.334,z,h*.195,h*.06,0xe28856,8);
 cyl(x,y+h*.373,z,h*.166,.01,deep,8);
 for(let i=0;i<16;i++){
 let a=i*2.4,b=.4+rand()*.93,l=h*(.49+rand()*.31),v=[x+cos(a)*l*sin(b)*.62,y+h*.34+l*cos(b),z+sin(a)*l*sin(b)*.62];
 line([x,y+h*.32,z],v,.006,0x477334);
 rock(...v,h*.079,h*.234,h*.066,pick([0x60964f,0x81af55,0x356f52]),'plain',0,-a,-b)
 }
 if(!y)shade(x,z,h*.4,h*.4)
}
function kitchen(){
 group(-2.1,0,1.13,half,()=>{
 box(.026,1.37,-.389,2.24,.92,.02,0xd9e1cf,'tile');
 box(.424,.437,0,1.31,.87,.703,0xd8bf87,'wall');
 box(.424,.88,0,1.35,.073,.764,0xaab4b1);
 for(let i=0;i<3;i++){
 box(i*.43,.458,.358,.405,.739,.035,0xb48963,'wood');box(i*.43,.727,.393,.18,.03,.052,iron);
 timber(.42*i,1.935,-.209,.409,.52,.368,0xc69c70);box(.42*i,1.766,0,.19,.045,.045,deep)
 }
 box(.715,.923,0,.58,.02,.472,0x413e44);box(.715,.938,0,.524,.012,.425,0x718182);
 cord([[.78,.93,-.275],[.78,1.196,-.275],[.78,1.243,-.2],[.78,1.243,0],[.78,1.143,0]],.022,0xc6c6ac);
 for(let i=0;i<5;i++)cyl(.07,.94+i*.02,.086,.102,.024,ivory,10,.128);
 cyl(.035,1.036,-.184,.06,.237,green,8);cyl(.035,1.196,-.184,.021,.09,ivory,8);
 box(-.629,.696,0,.762,1.39,.737,0xb6c9ad,'wall');
 for(let i=0;i<2;i++){
 box(-.629,i?1.14:.46,.389,.752,i?.49:.841,.09,0xf9ebc7,'wall');
 box(-.923,i?1.06:.755,.478,.044,.207,.068,0x596463)
 }
 panel(-.551,1.117,.438,.205,.242,'paper',0,0,-.17);
 cyl(-.539,1.214,.452,.021,.02,0xff5335,8,.021,half);
 box(-.64,1.581,0,.591,.361,.48,0x8b7e70);
 box(-.691,1.58,.248,.408,.243,.02,iron);
 for(let i of [-1,1])cyl(-.412,1.58+i*.079,.26,.043,.042,ivory,9,.04,half)
 });
 block(-2.09,.69,.78,1.32);block(-2.09,1.759,.886,.796);
}
group(0,0,0,0,kitchen).name='厨房';
function decor(){
 panel(2.391,1.516,-1.039,.792,1.089,'poster',-half,0,-.033);
 panel(-1.918,1.545,-3.524,.591,.74,'calendar');
 for(let s of [-1,1])box(2.383,2.034,-1.056+s*.333,.012,.135,.068,0xdfbd90,'cloth',s*.47);
 panel(2.434,1.4,1.49,.375,.5,'paper',-half,0,.1);
 panel(1.565,1.71,3.702,.652,.921,'poster',PI);
 // AC and cable
 box(2.297,2.295,-2.589,.297,.428,1.294,ivory,'wall');
 box(2.141,2.199,-2.589,.035,.138,1.135,iron);
 for(let i=0;i<3;i++)box(2.111,2.155+i*.045,-2.589,.079,.016,1.132,0xa19a8c);
 // Low shelf, tapes, books, loudspeaker
 block(2.17,.744,.536,1.683);
 group(2.171,0,.744,-half,()=>{
 for(let y of [.064,.457,.864])timber(0,y,0,1.72,.065,.504,0xbf8250);
 for(let x of [-.824,0,.824])timber(x,.46,0,.06,.783,.49);
 for(let i=0;i<11;i++){
 let h=.204+rand()*.13;
 for(let x of [-.75,.085]){
 let y=i%2&&x>0?.1:.492;if(x>0)y=.1;
 box(x+.063*i,y+h/2,0,.058,h,.374,pick([ivory,wood,green,iron,0x984247,0x47618b]),'cloth');
 box(x+.063*i,y+.143,.19,.042,.091,.007,ivory)
 }}
 for(let i=0;i<4;i++)book(-.35,.138+i*.069,.02,.542,.372,.067,pick([iron,green,ivory]),.1*i);
 box(.416,.657,0,.64,.32,.42,0xb68153,'wood');box(.416,.692,.214,.17,.057,.012,deep);
 box(-.43,1.105,0,.475,.42,.3,0x705347,'wood');
 for(let i of [-1,1])cyl(-.43+.106*i,1.106,.162,.095,.043,iron,12,.097,half);
 plant(.493,.902,0,.577);
 });
 plant(1.12,.99,3.39,.551);plant(1.42,0,-3.028,.72);
 for(let [x,z] of [[1.764,-1.079],[2.07,1.956],[-2,.02]]){
 rock(x,.223,z,.308,.31,.291,0x353649,'cloth',0,rand());rock(x,.476,z,.094,.081,.083,0x4d464d);
 block(x,z,.459,.415)
 }
 for(let [x,z] of [[-.838,-.592],[.994,.28],[1.456,-.965],[1.74,-1.481],[-1.284,-.88],[-.556,.184],[-1.334,1.67]]){
 soda(x,0,z,rand()>.38,rand()*5);
 rock(x+.122,.039,z-.064,.079,.056,.071,ivory,'wall',.37,rand())
 }
 for(let i=0;i<4;i++)book(1.477,.03+i*.057,-.213,.348,.46,.055,[deep,green,ivory,iron][i],rand()*.7,'poster');
 shade(1.477,-.213,.35,.44);
 for(let [x,z] of [[1.34,.504],[-1.501,-.562],[.793,-1.288],[-1.869,-.443],[1.58,1.889]]){
 panel(x,.012,z,.284,.391,'paper',0,-half,rand()*6);shade(x,z,.241,.314,.28)
 }
 // Wind bell and paper strip
 line([.694,2.21,-3.145],[.694,1.991,-3.145],.004,iron);
 cyl(.694,1.924,-3.145,.088,.133,0x7fdad0,9,.045);
}
group(0,0,0,0,decor).name='书架与杂物';
const bell=group(.694,1.87,-3.145,0,()=>{
 line([0,0,0],[0,-.118,0],.003,iron);box(0,-.21,0,.061,.216,.007,0xeb6141,'cloth')
});
bell.name='风铃';
block(.626,-1.462,.683,.492);
shade(.52,-1.43,.18,.27);shade(.73,-1.38,.18,.27);
// Soft contact shading in floor space.
shared.ao.value=paint('ao',512,750,'white',(r,d,l,g)=>{
 for(let [x,z,w,h,k] of shadows){
 for(let i=0;i<18;i++){let b=i*(w<.25?.206:1.04);
 r((x-w/2+2.55)*100-b,(3.8-z-h/2)*100-b,w*100+2*b,h*100+2*b,'rgba(15,9,21,'+(k*(1-i/18)*.169)+')')}
 }
});

