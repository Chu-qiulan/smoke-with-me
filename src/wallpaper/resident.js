
function createGuest(I){
'use strict';
// 佐藤雅尼子 · model based on the supplied turnaround. Local front = +Z. Rigid joints are kept independent for export.
function buildYani(){
const hair=0xa9c6b2,low=0x738f86,blue=0x95b3a0,ice=0xc0d8c1,fur=0xffd5ac,rose=0xc9857d;
const joints={},point=(name,x,y,z,build)=>{
 const p=group(x,y,z,0,build);p.name=name;joints[name]=p;return p
};
// Hand-plotted facial sprites, front-projected on the sculpt. One cell = one texel.
function face(state,edit={}){
 const old=textures[state];
 const {eyeW=100,eyeH=100,spacing=0,eyeY=0,browY=0,mouthY=0,mouthW=100,cheek=100,iris='#d9843d'}=edit;
 const shade=(hex,root,target)=>{
  if(root===target)return hex;
  let channels=[1,3,5].map(i=>min(255,Math.round(parseInt(hex.slice(i,i+2),16)*parseInt(target.slice(i,i+2),16)/parseInt(root.slice(i,i+2),16))));
  return 'rgb('+channels.join(',')+')'
 };
 const blink=state==='blink',happy=state==='grin',wide=state==='surprise';
 const ink='#392630',lid='#5d3334',brow='#755041',shadow='#eba989',blush='#ee9578';
 const t=paint(state,64,64,'#ffdcba',r=>{
  // Silhouette of the fringe, with a single step of warm reflected colour.
  for(const [x,y,w] of [[0,38,8],[8,32,4],[12,28,3],[15,23,6],[21,25,5],[26,27,4],[30,29,3],[33,31,3],[36,25,4],[40,22,6],[46,26,5],[51,31,4],[55,38,9]]){
   r(x,0,w,y,shadow);r(x,y,w,1,'#f7c6a4')
  }
  for(const s of [-1,1]){
   // Coordinates are for the left eye, from the outer corner to the nose.
   let drawingBrow=true,irisLayer=false;
   const px=(x,y,w,h,c)=>{
    const cheekMark=y>=42,center=20,sy=cheekMark||drawingBrow?1:eyeH/100;
    const X=a=>Math.round(center+(a-center)*(cheekMark?1:eyeW/100))-spacing;
    const Y=a=>Math.round(35+(a-35+(irisLayer?edit.gazeY||0:0))*sy)+eyeY+(drawingBrow?browY:0);
    const left=X(x),right=max(left+1,X(x+w));
    if(cheekMark){
     if(!cheek)return;
     const f=cheek/100;
     c='rgb('+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*f+parseInt('ffdcba'.slice(i-1,i+1),16)*(1-f))).join(',')+')'
    }else if(['#9d5031','#d9843d','#f2ac4c','#ffcc6d','#ab6342'].includes(c))c=shade(c,'#d9843d',iris);
    r(s<0?left:64-right,Y(y),right-left,max(1,Y(y+h)-Y(y)),c)
   };
   const by=wide?24:26;
   px(13,by+1,2,1,shadow);px(15,by,7,1,brow);
   px(22,by+1,4,1,brow);px(26,by+(wide?1:2),2,1,brow);
   drawingBrow=false;
   if(blink||happy){
    const y=happy?35:36;
    px(12,y-2,2,1,lid);px(13,y-1,3,1,ink);
    px(15,y,3,1,ink);px(17,y+1,7,1,ink);px(24,y,2,1,lid);
    px(14,y,2,1,lid);
   }else{
    const top=wide?29:31,base=wide?39:38;
    // White, iris and gleam. Keep the same light direction on both sides.
    px(14,top+1,12,2,'#e4c6b0');
    px(15,top+3,12,base-top-3,'#fff7da');
    px(16,base,9,1,'#fff7da');px(16,base+1,2,1,'#aa6551');
    const i=17-s*(edit.gazeX||0),h=base-top;
    irisLayer=true;px(i,top+1,8,h-1,ink);px(i+2,base+1,4,1,'#ab6342');
    px(i+1,base,6,1,lid);
    px(i+1,top+2,6,h-2,'#9d5031');
    px(i+1,base-2,6,2,'#d9843d');
    px(i+2,base,4,1,'#f2ac4c');
    px(i+2,top+1,4,h-3,ink);px(i+3,base-2,2,1,lid);
    px(i+(s<0?1:4),top+2,2,2,'#fffef3');
    px(i+(s<0?6:1),base-1,1,1,'#ffcc6d');
    irisLayer=false; // Tapered upper lash and stepped outer corner.
    px(11,top-1,2,1,lid);px(12,top,4,1,ink);
    px(13,top+1,4,1,ink);px(14,top+2,1,3,lid);
    px(15,top,9,2,ink);px(24,top+1,2,1,ink);px(26,top+2,1,1,lid);
    px(16,top-1,7,1,shadow);
   }
   px(13,42,8,2,'#ffc39f');
   for(let x of [13,16,19]){px(x,42,1,1,blush);px(x+1,43,1,1,blush)}
  }
  r(31,43,1,1,'#fff0cd');r(32,44,1,1,'#b86d55');
  const cell=r;
  r=(x,y,w,h,c)=>{
   const X=a=>Math.round(32+(a-32)*mouthW/100);
   cell(X(x),y+mouthY,max(1,X(x+w)-X(x)),h,c)
  };
  if(happy){
   r(26,50,2,1,lid);r(28,51,8,1,lid);r(36,50,2,1,lid);
   r(31,52,5,2,lid);r(32,52,3,2,'#f28477');r(32,54,3,1,'#be5958')
  }else if(wide){
   r(30,49,4,5,lid);r(29,50,6,3,lid);
   r(30,50,4,2,ink);r(31,52,2,1,'#e27d6b')
  }else{
   r(28,51,6,1,'#884338');r(34,50,2,1,lid);r(36,49,1,1,lid);
   r(30,53,2,1,'#f8c09a')
  }
 });
 t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
 t.magFilter=T.NearestFilter;
 if(old){if(materials.awake?.uniforms.tex.value===old)materials.awake.uniforms.tex.value=t;old.dispose()}
}

for(const k of ['awake','blink','grin','aside','surprise'])face(k);
paint('tee',96,96,'#f1f1d5',(r)=>{
 for(let x=0;x<96;x++){
 let h=4+floor(10*max(0,1-abs(x-48)/17));
 r(x,0,1,h,'#c0c4a2');r(x,h,1,2,'#b5b594');r(x,h+2,1,1,'#ffffe5');
 r(x,90+sin(x*.19),1,1,'#acaf98');r(x,92+sin(x*.19),1,2,'#dbdebf')
 }
 for(let [x,y,l,dx] of [[16,23,35,.19],[77,20,33,-.17],[31,47,41,.07],[55,34,39,-.09],[73,81,12,-.45]]){
 for(let j=0;j<l;j++){r(x+j*dx,y+j,1+(1-j/l)*3,1,'#dddfc0');r(x+j*dx-1,y+j,1,1,'#fafadd')}
 }
},8);
paint('denim',48,64,'#56697a',(r)=>{
 for(let i=0;i<64;i++){
 r(11,i,1,1,'#3e5162');r(12,i,1,1,'#738493');
 for(let x of [24,37])r(x+sin(i*.085)*2,i,2,1,'#627786');
 if(i>39)r(21+(64-i)*.48,i,1,1,'#384659')
 }
 r(0,59,48,3,'#3b4b56')
},10);
paint('locks',16,32,'#f1f5ec',r=>{
 r(0,0,16,4,'#e6ede3');
 r(0,10,16,3,'#ffffff');r(5,13,6,2,'#ffffff');
 r(0,24,16,8,'#d8e3da');r(0,22,5,2,'#d8e3da')
});
// Mesh data from LCOH, CC0. https://opengameart.org/content/low-poly-anime-girl
// Indexed from 1 like the original OBJ. Local +Z now faces the viewer.
const V=[null,[-0.157476,1.967362,1.161311],[0.014099,2.04784,0.469846],[-0.501329,1.430658,0.27771],[0.167008,2.00474,1.19487],[0.489102,1.691217,0.635394],[-0.262142,-0.068699,1.993484],[-0.241391,0.488808,2.264245],[0.341544,-0.047073,2.120527],[0.361494,0.495852,2.287728],[-0.256977,0.180081,2.649914],[0.377079,0.238614,2.673917],[-0.256977,-1.551532,3.977818],[0.377079,-1.544149,4.002523],[-0.186072,-1.794041,3.785738],[0.300456,-1.821525,3.757891],[-0.290994,-2.01238,4.755098],[0.411097,-2.004205,4.782455],[-0.221765,-2.396609,3.902732],[0.336149,-2.428126,3.8708],[0.087844,-2.682799,4.773972],[-0.157476,1.878284,-1.473561],[0.014099,1.962047,-0.782486],[-0.501329,1.345786,-0.58742],[0.167008,1.915502,-1.507297],[0.489102,1.604642,-0.946338],[-0.262142,-0.165389,-2.288954],[-0.241391,0.390825,-2.562361],[0.341544,-0.144367,-2.416099],[0.361494,0.397758,-2.585877],[-0.256977,0.080269,-2.946559],[0.377079,0.138687,-2.97084],[-0.256977,-1.657635,-4.266219],[0.377079,-1.650369,-4.290959],[-0.186072,-1.899228,-4.072989],[0.300456,-1.92658,-4.045012],[-0.290994,-2.122171,-5.041301],[0.411097,-2.114125,-5.068695],[-0.221765,-2.502345,-4.187119],[0.336149,-2.53371,-4.155037],[0.087844,-2.792672,-5.056988],[0.463213,4.2446,1.208645],[0.429942,3.585422,1.126338],[0.493026,2.859666,-0.131202],[0.429942,3.328572,0.997903],[1.205085,3.970372,-0.131203],[1.391076,3.819322,-0.131203],[1.34547,5.756391,-0.131203],[0.342145,5.743467,1.217991],[0.335356,6.696635,-0.131202],[-0.666012,4.33652,1.402316],[-0.123026,2.900125,-0.131202],[-0.27075,3.522093,0.817883],[-1.017356,3.443111,-0.131202],[-1.179054,4.542137,-0.131202],[0.463212,4.244599,-1.471049],[0.429942,3.585422,-1.388743],[0.429942,3.328572,-1.260308],[0.342145,5.743467,-1.480396],[-0.666012,4.33652,-1.66472],[-0.27075,3.522093,-1.080288],[0.81083,4.578981,1.703581],[-2.266867,5.255218,0.034459],[-1.214504,5.41525,1.821502],[-1.765431,6.604519,-0.401765],[-0.000805,7.294962,-0.062479],[-0.160105,6.55267,1.465737],[-1.772624,3.527005,0.059316],[0.180728,5.097525,-1.882439],[-1.568082,5.415251,-1.802089],[0.098015,6.721494,-1.55278],[-1.254512,3.543161,1.303364],[-1.370293,3.446223,-1.393993],[0.293824,3.432835,-1.77133],[0.264196,3.510756,1.567655],[-2.400765,1.529472,-1.287056],[-2.163796,1.47831,-1.975625],[0.358449,1.394352,-2.169503],[0.312665,1.392455,2.061948],[-1.711423,1.357932,2.061948],[1.068864,6.374321,0.740146],[1.052095,6.575196,-1.029456],[1.30015,4.989527,-1.285551],[1.411597,5.016455,0.92548],[0.81083,3.004613,1.535458],[1.114674,3.643155,0.954431],[0.81083,2.439137,1.468139],[1.670195,2.79494,0.915801],[0.663366,2.563277,-1.384406],[1.26834,3.233659,-1.049704],[1.645961,4.996259,-0.647338],[1.654039,5.002991,-0.382102],[1.510146,5.745478,-0.507188],[-2.123831,9.316628,2.679366],[-3.232194,7.282379,4.193287],[-2.205793,9.237759,-3.025254],[-3.504364,7.512078,-4.84508],[-0.299922,2.318252,-0.160456],[-0.299922,3.462765,-0.160456],[2e-06,2.318252,-0.460377],[2e-06,3.462765,-0.460377],[-2e-06,2.318252,0.139468],[-2e-06,3.462765,0.139468],[0.299922,2.318252,-0.160453],[0.299922,3.462765,-0.160453],[0.0,2.274368,1.284025],[1.11475,1.085233,1.001269],[0.0,2.775551,-0.138358],[1.193812,1.164295,-0.138358],[0.54904,-0.546149,0.67157],[0.54904,-0.546149,-0.138358],[0.865288,-2.799411,1.808084],[1.011632,-4.113171,-0.138358],[-0.816916,1.283314,1.031352],[-0.748133,1.600644,-0.138358],[-0.475072,-0.498242,0.698476],[-0.378838,-0.489473,-0.138358],[-0.920893,-2.921707,1.78283],[-1.544294,-3.789161,-0.138358],[0.0,1.43269,1.803966],[0.0,2.274368,-1.560741],[1.11475,1.085233,-1.277985],[0.54904,-0.546149,-0.948286],[0.865288,-2.799411,-2.0848],[-0.816916,1.283314,-1.308068],[-0.475072,-0.498242,-0.975192],[-0.920893,-2.921706,-2.059547],[0.0,1.43269,-2.080683],[1.992688,-7.697237,1.639347],[-2.048293,-7.252443,2.733746],[1.992688,-7.697237,-1.821959],[-2.048293,-7.252442,-2.916358],[-0.242348,-6.576962,1.571138],[0.661916,-6.609809,1.578632],[-0.661916,-3.111611,1.646912],[0.566559,-3.111611,1.646912],[0.013492,-2.067073,1.145872],[-0.242348,-6.654119,0.923925],[-0.242348,-2.89483,-0.006194],[0.661916,-6.700049,0.981624],[0.566559,-2.971655,-0.035328],[-0.34744,-7.08829,1.892408],[0.250759,-10.885876,2.060042],[-0.34744,-7.182848,0.89229],[0.250759,-10.95611,1.580331],[-0.188947,-11.156446,2.162744],[-0.188947,-11.235098,1.499709],[0.912073,-11.224615,1.826009],[-0.242348,-6.593717,-1.777054],[0.661916,-6.626636,-1.784219],[-0.661916,-3.129297,-1.887504],[0.566559,-3.129297,-1.887504],[0.013492,-2.079797,-1.396941],[-0.242348,-6.664392,-1.129102],[-0.242348,-2.895983,-0.23665],[0.661916,-6.710897,-1.186339],[0.566559,-2.972513,-0.206749],[-0.34744,-7.109346,-2.076451],[0.250759,-10.907307,-2.222813],[-0.34744,-7.191632,-1.102187],[0.250759,-10.972736,-1.742423],[-0.188947,-11.17889,-2.322802],[-0.188947,-11.250904,-1.659013],[0.912073,-11.243687,-1.985401]];
const F=[[4,2,1],[3,1,2],[3,5,6],[4,5,2],[11,10,13],[4,7,9],[5,9,8],[1,3,7],[9,5,4],[7,4,1],[7,3,6],[6,5,8],[9,10,11],[6,15,14],[9,11,8],[7,6,10],[11,13,8],[10,6,12],[14,12,6],[8,13,15],[15,6,8],[13,12,16],[14,15,18],[17,16,20],[20,18,19],[20,19,17],[20,16,18],[14,18,12],[16,12,18],[15,13,19],[13,17,19],[10,9,7],[13,10,12],[16,17,13],[18,15,19],[24,21,22],[23,22,21],[23,26,25],[24,22,25],[31,33,30],[24,29,27],[25,28,29],[21,27,23],[29,24,25],[27,21,24],[27,26,23],[26,28,25],[29,31,30],[26,34,35],[29,28,31],[27,30,26],[31,28,33],[30,32,26],[34,26,32],[28,35,33],[35,28,26],[33,36,32],[34,38,35],[37,40,36],[40,39,38],[40,37,39],[40,38,36],[34,32,38],[36,38,32],[35,39,33],[33,39,37],[30,27,29],[33,32,30],[36,33,37],[38,39,35],[42,45,41],[46,42,44],[45,42,46],[43,46,44],[41,45,47],[48,41,47],[48,47,49],[44,52,51],[50,52,42],[51,52,53],[44,42,52],[50,48,54],[51,43,44],[50,42,41],[52,50,53],[54,53,50],[48,50,41],[56,55,45],[46,57,56],[45,46,56],[43,57,46],[55,47,45],[58,47,55],[58,49,47],[57,51,60],[59,56,60],[51,53,60],[57,60,56],[59,54,58],[51,57,43],[59,55,56],[60,53,59],[54,59,53],[58,55,59],[63,64,62],[65,64,66],[64,63,66],[63,61,66],[69,62,64],[65,70,64],[64,70,69],[69,70,68],[67,71,62],[69,68,73],[63,74,61],[62,72,67],[69,72,62],[73,72,69],[63,62,71],[74,63,71],[72,75,67],[75,79,67],[72,73,76],[76,73,77],[78,74,79],[71,79,74],[67,79,71],[66,80,65],[66,61,80],[70,65,81],[80,81,65],[70,81,68],[83,91,92],[81,82,68],[73,68,82],[80,61,83],[61,84,85],[84,86,87],[85,83,61],[87,85,84],[82,89,73],[83,92,80],[81,80,92],[82,81,92],[90,82,92],[89,88,73],[93,66,94],[95,70,96],[98,99,97],[100,103,99],[104,101,103],[102,97,101],[98,100,99],[100,104,103],[104,102,101],[102,98,97],[105,106,107],[107,106,108],[109,110,106],[108,106,110],[111,112,109],[110,109,112],[105,107,113],[113,114,115],[113,107,114],[115,116,117],[117,116,118],[115,114,116],[106,113,115],[109,115,111],[105,113,119],[119,106,105],[117,118,111],[111,115,117],[115,109,106],[111,118,112],[120,107,121],[107,108,121],[122,121,110],[108,110,121],[123,122,112],[110,112,122],[120,124,107],[124,125,114],[124,114,107],[125,126,116],[126,118,116],[125,116,114],[121,125,124],[122,123,125],[120,127,124],[127,120,121],[126,123,118],[123,126,125],[125,121,122],[123,112,118],[118,131,126],[118,129,117],[126,131,123],[117,129,111],[129,128,111],[130,123,131],[132,133,134],[134,135,136],[134,133,135],[138,134,136],[138,137,134],[134,137,132],[138,140,137],[139,133,140],[135,133,140],[136,135,140],[139,140,137],[141,133,132],[137,141,132],[143,137,141],[146,139,143],[141,145,142],[141,146,143],[143,139,137],[144,147,142],[142,144,133],[139,144,133],[147,145,142],[146,144,139],[142,133,141],[144,146,147],[148,150,149],[150,152,151],[150,151,149],[154,152,150],[154,150,153],[150,148,153],[154,153,156],[155,156,149],[151,156,149],[152,156,151],[155,153,156],[157,148,149],[153,148,157],[159,157,153],[162,159,155],[157,158,161],[162,157,159],[159,153,155],[160,158,163],[158,149,160],[155,149,160],[163,158,161],[162,155,160],[158,157,149],[160,163,162],[141,145,146],[162,161,157],[106,119,113],[121,124,127]];


// Triangles keep their local coordinates and material assignments until flush().
function face3(a,b,c,col,tex='plain',uv=[[.5,.01],[.02,.99],[.98,.99]]){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));
 g.computeVertexNormals();
 mesh(g,0,0,0,1,1,1,col,tex)
}
function part(first,last,remap,color,tex='plain',uv=()=>[0,0],filter=()=>true){
 for(const f of F){
 if(f.some(k=>k<first||k>last)||!filter(f))continue;
 const pts=f.map(k=>remap(k,...V[k]));
 face3(...pts,typeof color==='number'?color:color(f),tex,pts.map((p,i)=>uv(...p,f[i])))
 }
}
function band(a,b,color,tex='plain',v=1,w=0){
 for(let i=0;i<a.length;i++){
 let j=(i+1)%a.length,u=i/a.length,t=(i+1)/a.length;
 face3(a[i],b[i],a[j],color,tex,[[u,v],[u,w],[t,v]]);
 face3(a[j],b[i],b[j],color,tex,[[t,v],[u,w],[t,w]])
 }
}
function oval(n,y,x,z,cz=0,cx=0){
 return Array.from({length:n},(_,i)=>[cx+x*sin(i*tau/n),y,cz+z*cos(i*tau/n)])
}
// The eyes, cheeks and mouth are on a continuous contoured surface.
// Each section defines height, radius, front, side, rear and bridge offset.
function loft(rows,uv,col,tex,closed=false,blend=1){
 const p=[],n=[],coords=[],ix=[],w=rows[0].length;
 rows.forEach((row,j)=>row.forEach((v,i)=>{
  p.push(...v); coords.push(...uv(v,i,j));
  if(j===0||(!closed&&i===w-1))return;
  const a=(j-1)*w+i,b=a+w,d=(j-1)*w+(i+1)%w,c=d+w;
  if(i<w/2)ix.push(a,b,c,a,c,d);else ix.push(a,b,d,d,b,c)
 }));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));g.setIndex(ix);g.computeVertexNormals();
 let out=g;
 if(blend<1){
  out=g.toNonIndexed();
  const smooth=out.attributes.normal.array.slice();out.computeVertexNormals();
  const f=out.attributes.normal.array;
  for(let i=0;i<f.length;i++)f[i]+=blend*(smooth[i]-f[i]);
  out.normalizeNormals()
 }
 mesh(out,0,0,0,1,1,1,col,tex)
}
function sculptFace(){
 const rings=[
 [.176,.108,.099,.002,-.093,0],
 [.065,.161,.154,.001,-.14,0],
 [.028,.158,.151,0,-.143,.001],
 [-.011,.153,.141,0,-.135,.008],
 [-.038,.149,.144,.001,-.12,.015],
 [-.058,.14,.145,.005,-.104,.022],
 [-.075,.128,.144,.013,-.084,.005],
 [-.097,.105,.142,.026,-.055,.003],
 [-.12,.078,.136,.048,-.011,0],
 [-.14,.046,.129,.066,.016,0],
 [-.155,.016,.115,.092,.075,0]
 ];
 const cuts=[-1,-.88,-.665,-.412,-.145,0,.145,.412,.665,.88,1];
 const bump=(x,y,xc,yc,w,h)=>Math.exp(-(((abs(x)-xc)/w)**2+((y-yc)/h)**2));
 const front=[],rear=[];
 for(const [y,w,z,side,back,nose] of rings){
  front.push(cuts.map(u=>{
   const x=u*w;
   let Z=side+(z-side)*Math.sqrt(1-u*u)*(1+.142*u*u);
   Z+=nose*Math.exp(-((x/(y>-.042?.021:.016))**2));
   Z+=.006*bump(x,y,.06,.029,.052,.021); // brow
   Z-=.005*bump(x,y,.062,-.011,.041,.026); // orbit
   Z+=.006*bump(x,y,.078,-.05,.043,.034); // cheekbone
   return [x,y,Z]
  }));
  rear.push([front.at(-1).at(-1),[.67*w,y,side*.26+back*.74],[0,y,back],[-.67*w,y,side*.26+back*.74],front.at(-1)[0]])
 }
 loft(front,([x,y])=>[.5+x/.32,min(.996,.5+y/.32)],0xfffaf7,'awake',false,.68);
 loft(rear,()=>[0,0],0xe8ae90,'plain');
 for(let [i,mid] of [[0,[0,.191,0]],[front.length-1,[0,-.158,.103]]]){
  const ring=front[i].concat(rear[i].slice(1,-1));
  ring.forEach((a,k)=>{const b=ring[(k+1)%ring.length];face3(i?b:a,i?a:b,mid,0xe4ad8d)})
 }
}
function lock(a,b,c,tip,col,side=1){
 const m=[(a[0]+c[0])*.5,(a[1]+c[1])*.5,(a[2]+c[2])*.5];
 m[2]+=.028*side;
 if(abs(tip[0])>.229&&side===1){m[1]-=.026;m[0]*=.94}
 face3(a,b,m,col,'locks');face3(m,b,c,col,'locks');
 face3(a,m,tip,col,'locks');face3(m,c,tip,col,'locks')
}
function ear(s){
 // Three contours: outer silhouette, folded rim and inset ear lining.
 const loop=a=>a.map(([x,y,z])=>[s*x*.001,y*.001,z*.001]);
 const [back,bowl]=loop([[22,-21,-89],[41,5,23]]);
 const outer=loop([[-71,-8,25],[-16,46,13],[55,96,0],[105,121,-11],
                   [113,111,-13],[110,48,-8],[96,-27,-4],[66,-95,16],[0,-66,14]]);
 const crest=loop([[-49,-7,46],[-2,36,41],[54,80,23],[97,110,3],
                   [102,100,2],[98,45,18],[86,-22,32],[63,-78,42],[8,-52,48]]);
 const lining=loop([[-32,-7,46],[9,31,42],[54,67,25],[89,94,10],
                    [91,87,10],[87,42,24],[76,-16,37],[58,-63,43],[15,-42,48]]);
 const tri=(a,b,c,t)=>s===1?face3(a,b,c,t):face3(a,c,b,t);
 for(let i=0;i<outer.length;i++){
  const k=(i+1)%outer.length;
  tri(back,outer[i],outer[k],i<4?hair:blue);
  tri(outer[i],crest[i],outer[k],i<4?ice:hair);
  tri(outer[k],crest[i],crest[k],hair);
  tri(crest[i],lining[i],crest[k],low);
  tri(crest[k],lining[i],lining[k],low);
  tri(lining[i],bowl,lining[k],rose)
 }
 // Each tuft is a closed, creased spike with a warm light side and a darker underside.
 function tuft(vertices){
  const [a,b,c,t]=loop(vertices.map(([x,y,z],i)=>[x,y,z+(I===1&&i!==0&&i!==2?14:0)]));
  const ridge=[b[0]*.52+t[0]*.48,b[1]*.52+t[1]*.48,b[2]*.52+t[2]*.48+.006];
  tri(a,b,ridge,0xfff5e1);tri(a,ridge,t,0xfff5e1);
  tri(b,c,ridge,0xead7c8);tri(ridge,c,t,0xf4e6d8);
  tri(c,a,t,0xd6bdad);tri(a,c,b,0xd6bdad)
 }
 tuft([[14,-11,32],[32,-6,67],[54,-13,30],[31,34,59]]);
 tuft([[23,-20,30],[49,-8,66],[67,-18,30],[71,42,51]]);
 tuft([[31,-36,31],[55,-25,64],[68,-34,35],[81,6,52]]);
 tuft([[34,-47,32],[52,-43,61],[61,-52,35],[77,-25,53]]);
 if(s===-1){

 for(let i=0;i<2;i++){
 const x=-.099+i*.003,y=.034-i*.031;
 for(let j=0;j<6;j++){
 const arc=(k,r)=>[x+cos(k*PI/3)*r,y+sin(k*PI/3)*r,.025+.012*cos(k*PI/3)];
 const a=arc(j,.017),b=arc(j+1,.017),c=arc(j,.009),d=arc(j+1,.009);
 const gold=j<3?0xffe480:0xb77930;
 face3(a,b,c,gold);face3(c,b,d,gold)
 }
 }
 }
}
// Each lock has two or three broad sections and one pointed tip.
function strand(path,widths,tone,angle=0,depth=.014){
 const rows=path.slice(0,-1).map(([x,y,z],i)=>{
  const w=widths[i],a=typeof angle==='number'?angle:angle[i];
  return [-1,0,1].map(u=>[x+cos(a)*w*u+(u?0:sin(a)*depth),y,z-sin(a)*w*u+(u?0:cos(a)*depth)])
 });
 loft(rows,(_,i,j)=>[.02+i*.48,.985-.97*j/rows.length],tone,'locks',false,.1);
 const last=rows.at(-1),v=.985-.97*(rows.length-1)/rows.length;
 for(let i=0;i<2;i++)face3(last[i],path.at(-1),last[i+1],tone,'locks',[[.02+.48*i,v],[.5,.015],[.5+.48*i,v]])
}
function head(){
 sculptFace();
 // Side and nape panels are cut away at the front to reveal the face.
 const sections=[
 [.225,.079,.079,-.017,0],
 [.192,.141,.131,-.019,0],
 [.144,.18,.166,-.019,0],
 [.078,.197,.184,-.019,0],
 [-.058,.199,.182,-.024,1.07],
 [-.151,.172,.155,-.032,1.21],
 [-.145,.141,.122,-.045,1.21]
 ];
 const dome=sections.map(([y,w,d,z])=>Array.from({length:17},(_,i)=>{
  const a=(i-8)*PI/8;
  return [w*sin(a),y,z+d*cos(a)]
 }));
 loft(dome.slice(0,4),(_,i,j)=>[i/4,.97-j*.256],hair,'locks',false,.23);
 const back=dome.slice(3).map(r=>r.slice(11,16).concat(r.slice(0,6)));
 loft(back,(_,i,j)=>[i/4,.22-j*.25],blue,'locks',false,.14);
 for(let i=0;i<10;i++){
  const a=back[2][i],b=back[2][i+1];
  face3(a,b,[(a[0]+b[0])*.49+.014,-.192-.012*sin(i*3),(a[2]+b[2])*.5],low)
 }
 for(let i=0;i<16;i++)face3(dome[0][i],dome[0][i+1],[0,.239,-.014],hair);
 for(const s of [-1,1]){
  point('ear'+s,s*.125,.155,.017,()=>ear(s));
  const side=(path,w,t,a,h)=>strand(path.map(([x,y,z])=>[x*s,y,z]),w,t,Array.isArray(a)?a.map(k=>s*k):s*a,h);
  // Sideburns follow the cheek, then turn inwards at the point.
  side([[.105,.148,.103],[.153,.009,.106],[.133,-.055,.128],[.099,-.102,.145]],[.019,.036,.023],hair,[.63,.7,.55],.012);
  side([[.119,.155,.078],[.163,.089,.081],[.171,-.068,.078],[.102,-.149,.105]],[.019,.036,.038],blue,[.86,1.02,1.09],.017);
  side([[.162,.096,.048],[.196,-.062,.019],[.184,-.129,.04],[.133,-.197,.088]],[.02,.046,.036],hair,[1.3,1.38,1.09],.014);
  side([[.167,.035,.036],[.183,-.047,.066],[.193,-.092,.064],[.248,-.125,.056]],[.017,.029,.022],hair,[1.28,1.23,1.08],.013);
  side([[.175,.047,-.059],[.197,-.046,-.045],[.206,-.117,-.039],[.238,-.164,-.012]],[.019,.052,.036],blue,[1.86,1.73,1.67],.017);
  side([[.136,.066,-.13],[.172,-.087,-.114],[.224,-.194,-.075]],[.026,.06],hair,2.28,.016);
 }
 // Fringe bends towards the brow from an off-centre part.
 strand([[-.018,.222,.041],[-.12,.094,.129],[-.146,.036,.123],[-.141,-.018,.13]],[.02,.045,.021],blue,[-.13,-.7,-.87]);
 strand([[-.017,.224,.042],[-.099,.116,.151],[-.109,.054,.157],[-.116,.005,.132]],[.015,.039,.024],hair,-.56);
 strand([[.003,.224,.036],[.068,.17,.129],[.105,.102,.153],[.126,.035,.136],[.149,-.039,.107]],[.021,.059,.05,.029],hair,[.15,.36,.65,.78]);
 strand([[-.016,.228,.045],[.05,.122,.161],[.08,.07,.171],[.114,.01,.137]],[.023,.056,.034],blue,[.1,.31,.46]);
 strand([[-.024,.226,.063],[-.073,.106,.167],[-.064,.068,.171],[-.083,.028,.16]],[.013,.032,.023],hair,-.22);
 strand([[-.032,.227,.052],[-.046,.183,.137],[-.014,.067,.188],[.028,-.007,.162]],[.016,.046,.044],hair,[-.22,-.21,-.05],.014);
 for(let i=-3;i<=3;i++){
  const a=PI+i*.34,z=cos(a),x=sin(a);
  strand([[x*.128,.188,z*.123-.021],[x*.19,.103,z*.187-.018],[x*.192,-.071,z*.191-.025],[x*.215+.034,-.194-.027*cos(i*2.13),z*.186-.038]],[.018,.055,.058],i%3?hair:blue,a,.013)
 }
}
// Map the waist and top of the skirt into an oversized shirt.
function shirt(k,z,y,x){
 let p=-(x+.14),u=abs(p);
 if(k===107)return [0,.425,0];
 if(k===114)return [0,.409,-.099];
 if(k===108)return [0,.344,.129];
 if(k===105||k===120)return [p*.102,.407,0];
 if(k===119||k===127)return [p*.091,.339,0];
 if(k===112||k===118)return [0,-.018,Math.sign(z)*.139];
 if(y< -1)return [p*.103,-.023+.006*p,z*.104];
 if(y<0)return [p*.175,.184,z*.193];
 return [p*.127,.321,z*.104]
}
function arm(s){
 // Straighten the original A-pose before parenting to shoulder and elbow.
 const k0=s<0?0:20;
 const shape=(i,z,y,x)=>{
 let k=i-k0,u=abs(x+.15),a=u-1.05,b=y+(s>0?.1:0)-1.619;
 let length=.616*a-.788*b,side=.788*a+.616*b;
 if(k<=5)return [s*(side*.104-.012),-.094*length,z*.128];
 if(k<=11)return [s*(side*.079-.008),-.201+(k>9?-.029:0),(z-.051)*.121];
 return [s*(side*.053-.006),-length*.086,(z-.048)*.111]
 };
 const elbowRing=oval(5,-.241,.039,.039);
 band(oval(5,-.133,.04,.043),elbowRing,fur);
 for(let i=0;i<5;i++)face3(elbowRing[i],elbowRing[(i+1)%5],[0,-.259,0],fur);
 const a=oval(6,.036,.052,.064),b=oval(6,-.018,.078,.086),c=oval(6,-.162,.083,.09);
 band(a,b,0xf8f4dd,'tee',.79,.62);band(b,c,0xf4f4de,'tee',.62,.014);
 for(let j=0;j<6;j++){
 face3(a[j],a[(j+1)%6],[0,.055,0],0xe0dfc8);
 face3(c[(j+1)%6],c[j],[0,-.16,0],0x8e8d78)
 }
 point('elbow'+s,0,-.224,0,()=>{
 // From the base mesh the elbow lies between rings. Add one articulated loop.
 const transform=(k,z,y,x)=>{let [a,b,c]=shape(k,z,y,x);return [a,b+.224,c]};
 part(k0+6,k0+15,transform,fur,'plain',()=>[0,0],f=>f.some(i=>i-k0>=12));
 point('wrist'+s,0,-.164,0,()=>{
 // Four six-sided contours from the wrist to a single bevelled finger block.
 // The thumb replaces a palm side panel, with shared root vertices.
 const row=(y,x,t,w,tilt=0)=>[
  [x-.62*t,y+tilt,w],[x+.62*t,y+tilt,w],[x+t,y,0],
  [x+.61*t,y-tilt,-w],[x-.61*t,y-tilt,-w],[x-t,y,0]
 ];
 const wrist=row(.014,0,.024,.024),knuckles=row(-.048,0,.021,.038),
       middle=row(-.098,-.006,.016,.035,-.004),tip=row(-.119,-.013,.009,.029,-.004);
 function tri(a,b,c,tone=fur){
  const reflect=([x,y,z])=>[s*x,y,z];
  face3(reflect(a),reflect(s===1?b:c),reflect(s===1?c:b),tone)
 }
 function bridge(a,b,start=0,col=fur){
  for(let i=start;i<a.length;i++){
   const k=(i+1)%a.length;
   tri(a[i],b[i],a[k],col);tri(a[k],b[i],b[k],col)
  }
 }
 function cap(r){for(let i=1;i<r.length-1;i++)tri(r[0],r[i],r[i+1])}
 cap(wrist);bridge(wrist,knuckles,1);bridge(knuckles,middle,0,0xffd1a8);
 bridge(middle,tip,0,0xfac9a2);cap(tip.slice().reverse());
 const base=[wrist[0],knuckles[0],knuckles[1],wrist[1]];
 const joint=[[-.027,-.029,.056],[-.035,-.046,.04],[-.011,-.051,.042],[-.005,-.033,.058]];
 const end=[[-.037,-.064,.061],[-.04,-.071,.048],[-.025,-.074,.048],[-.02,-.067,.061]];
 bridge(joint,base);bridge(end,joint);cap(end);
 })
 })
}
function body(){
 part(105,127,shirt,0xffffff,'tee',(x,y,z)=>[.5+x*2.64,.036+y*2.134]);
 part(97,104,(k,z,y,x)=>[-(x+.16)*.162,.425+(y-2.32)*.108,z*.156],0xcf9279);
 const a=oval(8,.45,.052,.056),b=oval(8,.416,.097,.106);
 b[0][1]=.371;b[1][1]=b[7][1]=.394;
 band(a,b,0xf5c8a1);
 band(b,b.map(([x,y,z])=>[x*1.1,y-.013,z*1.1]),0xc7c7a5);
 point('head',0,.617,.007,head).scale.set(.975,1.015,1);
 for(let s of [-1,1])point('arm'+s,s*.161,.357,0,()=>arm(s))
}
function leg(s){
 const offset=s<0?0:16;
 part(132+offset,147+offset,(idx,z,y,x)=>{
 const k=idx-offset;
 let u=abs(x+.115),px=(u-1.12)*.1,py=.085+(y+11.22)*.071,pz=(z-.03)*.138;
 if(k===136)return [0,.742,0];
 if([134,135,138,140].includes(k)){px=u<.4?-.11:.078;py=.69}
 if([132,133,137,139,141,143].includes(k)){px=u<1.3?-.083:.084;pz=(z-.2)*.184}
 if(k>=142&&k!==143){px=u<1.8?-.075:.09;pz=(z-.237)*.16;if(k===147)px=.004}
 return [s*px,py,pz]
 },0xffffff,'denim',(x,y,z)=>[.56+x*4.2,min(.97,max(.01,(y-.075)*1.48))]);
 const fold=oval(6,.172,.112,.109,.003),bottom=oval(6,.097,.094,.104);
 fold[0][1]-=.035;fold[2][1]+=.018;
 band(fold,bottom,0xffffff,'denim',.267,0);
 point('shoe'+s,0,0,.011,()=>{
 const a=oval(7,.098,.065,.071),b=oval(7,.046,.087,.139,.048),c=oval(7,.009,.083,.137,.048);
 band(a,b,0xc7b361,'clog');band(b,c,0x897639);
 for(let j=0;j<7;j++)face3(c[j],c[(j+1)%7],[0,.009,.048],0x615333)
 })
}
paint('clog',64,16,'#fff9e2',(r,d)=>{
 for(let i of [2,6,10,54,58,62])for(let y of [6,11])d(i,y,1.5,'#463f2d');
 r(0,14,64,1,'#938871')
},8);
const root=point('佐藤雅尼子',.626,0,-1.462,()=>{
 point('body',0,.697,0,body);
 band(oval(6,.706,.178,.124),oval(6,.585,.177,.107),0xffffff,'denim',.881,.74);
 for(let s of [-1,1])point('leg'+s,s*.103,0,0,p=>{p.rotation.y=s*.039;leg(s)});
 point('tail',0,.713,-.1,()=>{
 let pts=[[0,0,0],[.084,-.169,-.119],[.222,-.302,-.163],[.304,-.355,-.144],[.332,-.355,-.102]];
 const rings=pts.map(([x,y,z],i)=>{
 let v=new T.Vector3(...pts[min(4,i+1)]).sub(new T.Vector3(...pts[max(0,i-1)])).normalize();
 let q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),v);
 return oval(5,0,.019,.019).map(a=>new T.Vector3(...a).applyQuaternion(q).add(new T.Vector3(x,y,z)).toArray())
 });
 for(let j=1;j<5;j++)band(rings[j-1],rings[j],0x49534e);
 for(let j=0;j<5;j++)face3(rings[4][j],rings[4][(j+1)%5],[.336,-.354,-.09],0x49534e)
 })
});

root.rotation.y=-.45;
flush();
 // ink.w marks character surfaces in the common room shader
root.traverse(o=>{if(o.isMesh)o.geometry.attributes.ink.array.forEach((_,i,a)=>{if(i%4===3)a[i]=o.material===materials.awake?-4:o.material===materials.locks?-3.25:-3})});

let hip=.697,earTilt=0;
let start=-10,turn=0,tilt=0,response=-1;
function animate(t,dt,look=true){
 const phase=t-start,hello=phase>=0&&phase<2.65?min(1,phase*3.9,(2.65-phase)*2.7):0;
 const dir=Math.atan2(cam.position.x-root.position.x,cam.position.z-root.position.z)-root.rotation.y;
 const watching=look&&abs(dir)<1.47&&(hello>0||t%11<3.8);
 turn+=((watching?max(-.68,min(.68,dir)):-.111+.066*sin(t*1.1))-turn)*min(1,dt*3.86);
 tilt+=((watching?max(-.19,min(.18,-Math.atan2(cam.position.y-hip-joints.head.position.y,cam.position.distanceTo(root.position)))):.087)-tilt)*min(1,dt*3);
 const breathe=sin(t*2.3),wave=response===0?hello:0;
 joints.body.position.y=hip+.005*breathe+.007*hello;
 joints.body.rotation.z=.017+.016*sin(t*1.1);
 joints.head.rotation.set(tilt+.018*sin(t*2.2)-.067*hello,turn+.022*sin(t*1.1),.045*cos(t*1.1)-.12*hello,'YXZ');
 for(let s of [-1,1]){
 const f=s===-1?wave:0;
 joints['arm'+s].rotation.set(-.062+.028*breathe-.56*f,0,s*(.163+.018*sin(t*2.2)+f*1.17),'ZXY');
 joints['elbow'+s].rotation.set(-.056-.27*f,0,s*f*(1.24+.325*sin(phase*10)),'ZXY');
 joints['wrist'+s].rotation.set(-.056,-f*.79,s*f*(.16+.21*sin(phase*10)));
 joints['ear'+s].rotation.z=s*(earTilt+.025*breathe+.136*pow(max(0,cos(t*1.98+s*.42)),25)+.09*hello)
 }
 joints.tail.rotation.set(.09*sin(t*1.6),.37*sin(t*1.1),.14*sin(t*2.2)+hello*.26);
 let blink=t%7.3>7.168||(t%7.3>3.1&&t%7.3<3.24);
 let face=hello>.43?['grin','surprise','aside'][response]:blink?'blink':watching?'awake':'aside';
 materials.awake.uniforms.tex.value=textures[face]
}
function greet(t,which=(response+1)%3){start=t;response=which}
animate(0,0,false);
return {root,joints,animate,greet,face,setHip(y,tilt){earTilt=tilt;hip=y;joints.body.position.y=y},
 saveMotion(){const snapshot=[start,turn,tilt,response];return ()=>{[start,turn,tilt,response]=snapshot}}}
}

'use strict';
// 佐藤雅尼子 · model based on the supplied turnaround. Local front = +Z. Rigid joints are kept independent for export.
const resident=I===5?buildYani():(()=>{
const hair=0xa9c6b2,low=0x738f86,blue=0x95b3a0,ice=0xc0d8c1,fur=0xffd5ac,rose=0xc9857d;
const joints={},point=(name,x,y,z,build)=>{
 const p=group(x,y,z,0,build);p.name=name;joints[name]=p;return p
};
// Hand-plotted facial sprites, front-projected on the sculpt. One cell = one texel.
function face(state,edit={}){
 const old=textures[state];
 const {eyeW=100,eyeH=100,spacing=0,eyeY=0,browY=0,mouthY=0,mouthW=100,cheek=100,iris='#d9843d'}=edit;
 const shade=(hex,root,target)=>{
  if(root===target)return hex;
  let channels=[1,3,5].map(i=>min(255,Math.round(parseInt(hex.slice(i,i+2),16)*parseInt(target.slice(i,i+2),16)/parseInt(root.slice(i,i+2),16))));
  return 'rgb('+channels.join(',')+')'
 };
 const blink=state==='blink',happy=state==='grin',wide=state==='surprise';
 const ink='#392630',lid='#5d3334',brow='#755041',shadow='#eba989',blush='#ee9578';
 const t=paint(state,64,64,'#ffdcba',r=>{
  // Silhouette of the fringe, with a single step of warm reflected colour.
  for(const [x,y,w] of [[0,38,8],[8,32,4],[12,28,3],[15,23,6],[21,25,5],[26,27,4],[30,29,3],[33,31,3],[36,25,4],[40,22,6],[46,26,5],[51,31,4],[55,38,9]]){
   r(x,0,w,y,shadow);r(x,y,w,1,'#f7c6a4')
  }
  for(const s of [-1,1]){
   // Coordinates are for the left eye, from the outer corner to the nose.
   let drawingBrow=true,irisLayer=false;
   const px=(x,y,w,h,c)=>{
    const cheekMark=y>=42,center=20,sy=cheekMark||drawingBrow?1:eyeH/100;
    const X=a=>Math.round(center+(a-center)*(cheekMark?1:eyeW/100))-spacing;
    const Y=a=>Math.round(35+(a-35+(irisLayer?edit.gazeY||0:0))*sy)+eyeY+(drawingBrow?browY:0);
    const left=X(x),right=max(left+1,X(x+w));
    if(cheekMark){
     if(!cheek)return;
     const f=cheek/100;
     c='rgb('+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*f+parseInt('ffdcba'.slice(i-1,i+1),16)*(1-f))).join(',')+')'
    }else if(['#9d5031','#d9843d','#f2ac4c','#ffcc6d','#ab6342'].includes(c))c=shade(c,'#d9843d',iris);
    r(s<0?left:64-right,Y(y),right-left,max(1,Y(y+h)-Y(y)),c)
   };
   const by=wide?24:26;
   px(13,by+1,2,1,shadow);px(15,by,7,1,brow);
   px(22,by+1,4,1,brow);px(26,by+(wide?1:2),2,1,brow);
   drawingBrow=false;
   if(blink||happy){
    const y=happy?35:36;
    px(12,y-2,2,1,lid);px(13,y-1,3,1,ink);
    px(15,y,3,1,ink);px(17,y+1,7,1,ink);px(24,y,2,1,lid);
    px(14,y,2,1,lid);
   }else{
    const top=wide?29:31,base=wide?39:38;
    // White, iris and gleam. Keep the same light direction on both sides.
    px(14,top+1,12,2,'#e4c6b0');
    px(15,top+3,12,base-top-3,'#fff7da');
    px(16,base,9,1,'#fff7da');px(16,base+1,2,1,'#aa6551');
    const i=17-s*(edit.gazeX||0),h=base-top;
    irisLayer=true;px(i,top+1,8,h-1,ink);px(i+2,base+1,4,1,'#ab6342');
    px(i+1,base,6,1,lid);
    px(i+1,top+2,6,h-2,'#9d5031');
    px(i+1,base-2,6,2,'#d9843d');
    px(i+2,base,4,1,'#f2ac4c');
    px(i+2,top+1,4,h-3,ink);px(i+3,base-2,2,1,lid);
    px(i+(s<0?1:4),top+2,2,2,'#fffef3');
    px(i+(s<0?6:1),base-1,1,1,'#ffcc6d');
    irisLayer=false; // Tapered upper lash and stepped outer corner.
    px(11,top-1,2,1,lid);px(12,top,4,1,ink);
    px(13,top+1,4,1,ink);px(14,top+2,1,3,lid);
    px(15,top,9,2,ink);px(24,top+1,2,1,ink);px(26,top+2,1,1,lid);
    px(16,top-1,7,1,shadow);
   }
   px(13,42,8,2,'#ffc39f');
   for(let x of [13,16,19]){px(x,42,1,1,blush);px(x+1,43,1,1,blush)}
  }
  r(31,43,1,1,'#fff0cd');r(32,44,1,1,'#b86d55');
  const cell=r;
  r=(x,y,w,h,c)=>{
   const X=a=>Math.round(32+(a-32)*mouthW/100);
   cell(X(x),y+mouthY,max(1,X(x+w)-X(x)),h,c)
  };
  if(happy){
   r(26,50,2,1,lid);r(28,51,8,1,lid);r(36,50,2,1,lid);
   r(31,52,5,2,lid);r(32,52,3,2,'#f28477');r(32,54,3,1,'#be5958')
  }else if(wide){
   r(30,49,4,5,lid);r(29,50,6,3,lid);
   r(30,50,4,2,ink);r(31,52,2,1,'#e27d6b')
  }else{
   if(I===0||I===2){r(29,50,6,1,lid);r(28,51,1,1,lid);r(35,51,1,1,lid)}
   else if(I===1||I===4){for(let x of [26,32]){r(x,50,1,1,lid);r(x+1,51,5,1,lid);r(x+6,50,1,1,lid)}}
   else r(28,51,6,1,'#884338');if(I===3){r(34,50,2,1,lid);r(36,49,1,1,lid)}
   r(30,53,2,1,'#f8c09a')
  }
 });
 t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
 t.magFilter=T.NearestFilter;
 if(old){if(materials.awake?.uniforms.tex.value===old)materials.awake.uniforms.tex.value=t;old.dispose()}
}

for(const k of ['awake','blink','grin','aside','surprise'])face(k);
paint('tee',32,32,'#f1f1d5',r=>{for(let x=0;x<32;x+=8)r(x,0,1,32,'#e9e8cd')},5);
paint('denim',32,32,'#56697a',r=>{r(0,29,32,2,'#46596a')},7);
paint('locks',16,32,'#f1f5ec',r=>{
 r(0,0,16,4,'#e6ede3');
 r(0,10,16,3,'#ffffff');r(5,13,6,2,'#ffffff');
 r(0,24,16,8,'#d8e3da');r(0,22,5,2,'#d8e3da')
});
// Mesh data from LCOH, CC0. https://opengameart.org/content/low-poly-anime-girl
// Indexed from 1 like the original OBJ. Local +Z now faces the viewer.
const V=[null,[-0.157476,1.967362,1.161311],[0.014099,2.04784,0.469846],[-0.501329,1.430658,0.27771],[0.167008,2.00474,1.19487],[0.489102,1.691217,0.635394],[-0.262142,-0.068699,1.993484],[-0.241391,0.488808,2.264245],[0.341544,-0.047073,2.120527],[0.361494,0.495852,2.287728],[-0.256977,0.180081,2.649914],[0.377079,0.238614,2.673917],[-0.256977,-1.551532,3.977818],[0.377079,-1.544149,4.002523],[-0.186072,-1.794041,3.785738],[0.300456,-1.821525,3.757891],[-0.290994,-2.01238,4.755098],[0.411097,-2.004205,4.782455],[-0.221765,-2.396609,3.902732],[0.336149,-2.428126,3.8708],[0.087844,-2.682799,4.773972],[-0.157476,1.878284,-1.473561],[0.014099,1.962047,-0.782486],[-0.501329,1.345786,-0.58742],[0.167008,1.915502,-1.507297],[0.489102,1.604642,-0.946338],[-0.262142,-0.165389,-2.288954],[-0.241391,0.390825,-2.562361],[0.341544,-0.144367,-2.416099],[0.361494,0.397758,-2.585877],[-0.256977,0.080269,-2.946559],[0.377079,0.138687,-2.97084],[-0.256977,-1.657635,-4.266219],[0.377079,-1.650369,-4.290959],[-0.186072,-1.899228,-4.072989],[0.300456,-1.92658,-4.045012],[-0.290994,-2.122171,-5.041301],[0.411097,-2.114125,-5.068695],[-0.221765,-2.502345,-4.187119],[0.336149,-2.53371,-4.155037],[0.087844,-2.792672,-5.056988],[0.463213,4.2446,1.208645],[0.429942,3.585422,1.126338],[0.493026,2.859666,-0.131202],[0.429942,3.328572,0.997903],[1.205085,3.970372,-0.131203],[1.391076,3.819322,-0.131203],[1.34547,5.756391,-0.131203],[0.342145,5.743467,1.217991],[0.335356,6.696635,-0.131202],[-0.666012,4.33652,1.402316],[-0.123026,2.900125,-0.131202],[-0.27075,3.522093,0.817883],[-1.017356,3.443111,-0.131202],[-1.179054,4.542137,-0.131202],[0.463212,4.244599,-1.471049],[0.429942,3.585422,-1.388743],[0.429942,3.328572,-1.260308],[0.342145,5.743467,-1.480396],[-0.666012,4.33652,-1.66472],[-0.27075,3.522093,-1.080288],[0.81083,4.578981,1.703581],[-2.266867,5.255218,0.034459],[-1.214504,5.41525,1.821502],[-1.765431,6.604519,-0.401765],[-0.000805,7.294962,-0.062479],[-0.160105,6.55267,1.465737],[-1.772624,3.527005,0.059316],[0.180728,5.097525,-1.882439],[-1.568082,5.415251,-1.802089],[0.098015,6.721494,-1.55278],[-1.254512,3.543161,1.303364],[-1.370293,3.446223,-1.393993],[0.293824,3.432835,-1.77133],[0.264196,3.510756,1.567655],[-2.400765,1.529472,-1.287056],[-2.163796,1.47831,-1.975625],[0.358449,1.394352,-2.169503],[0.312665,1.392455,2.061948],[-1.711423,1.357932,2.061948],[1.068864,6.374321,0.740146],[1.052095,6.575196,-1.029456],[1.30015,4.989527,-1.285551],[1.411597,5.016455,0.92548],[0.81083,3.004613,1.535458],[1.114674,3.643155,0.954431],[0.81083,2.439137,1.468139],[1.670195,2.79494,0.915801],[0.663366,2.563277,-1.384406],[1.26834,3.233659,-1.049704],[1.645961,4.996259,-0.647338],[1.654039,5.002991,-0.382102],[1.510146,5.745478,-0.507188],[-2.123831,9.316628,2.679366],[-3.232194,7.282379,4.193287],[-2.205793,9.237759,-3.025254],[-3.504364,7.512078,-4.84508],[-0.299922,2.318252,-0.160456],[-0.299922,3.462765,-0.160456],[2e-06,2.318252,-0.460377],[2e-06,3.462765,-0.460377],[-2e-06,2.318252,0.139468],[-2e-06,3.462765,0.139468],[0.299922,2.318252,-0.160453],[0.299922,3.462765,-0.160453],[0.0,2.274368,1.284025],[1.11475,1.085233,1.001269],[0.0,2.775551,-0.138358],[1.193812,1.164295,-0.138358],[0.54904,-0.546149,0.67157],[0.54904,-0.546149,-0.138358],[0.865288,-2.799411,1.808084],[1.011632,-4.113171,-0.138358],[-0.816916,1.283314,1.031352],[-0.748133,1.600644,-0.138358],[-0.475072,-0.498242,0.698476],[-0.378838,-0.489473,-0.138358],[-0.920893,-2.921707,1.78283],[-1.544294,-3.789161,-0.138358],[0.0,1.43269,1.803966],[0.0,2.274368,-1.560741],[1.11475,1.085233,-1.277985],[0.54904,-0.546149,-0.948286],[0.865288,-2.799411,-2.0848],[-0.816916,1.283314,-1.308068],[-0.475072,-0.498242,-0.975192],[-0.920893,-2.921706,-2.059547],[0.0,1.43269,-2.080683],[1.992688,-7.697237,1.639347],[-2.048293,-7.252443,2.733746],[1.992688,-7.697237,-1.821959],[-2.048293,-7.252442,-2.916358],[-0.242348,-6.576962,1.571138],[0.661916,-6.609809,1.578632],[-0.661916,-3.111611,1.646912],[0.566559,-3.111611,1.646912],[0.013492,-2.067073,1.145872],[-0.242348,-6.654119,0.923925],[-0.242348,-2.89483,-0.006194],[0.661916,-6.700049,0.981624],[0.566559,-2.971655,-0.035328],[-0.34744,-7.08829,1.892408],[0.250759,-10.885876,2.060042],[-0.34744,-7.182848,0.89229],[0.250759,-10.95611,1.580331],[-0.188947,-11.156446,2.162744],[-0.188947,-11.235098,1.499709],[0.912073,-11.224615,1.826009],[-0.242348,-6.593717,-1.777054],[0.661916,-6.626636,-1.784219],[-0.661916,-3.129297,-1.887504],[0.566559,-3.129297,-1.887504],[0.013492,-2.079797,-1.396941],[-0.242348,-6.664392,-1.129102],[-0.242348,-2.895983,-0.23665],[0.661916,-6.710897,-1.186339],[0.566559,-2.972513,-0.206749],[-0.34744,-7.109346,-2.076451],[0.250759,-10.907307,-2.222813],[-0.34744,-7.191632,-1.102187],[0.250759,-10.972736,-1.742423],[-0.188947,-11.17889,-2.322802],[-0.188947,-11.250904,-1.659013],[0.912073,-11.243687,-1.985401]];
const F=[[4,2,1],[3,1,2],[3,5,6],[4,5,2],[11,10,13],[4,7,9],[5,9,8],[1,3,7],[9,5,4],[7,4,1],[7,3,6],[6,5,8],[9,10,11],[6,15,14],[9,11,8],[7,6,10],[11,13,8],[10,6,12],[14,12,6],[8,13,15],[15,6,8],[13,12,16],[14,15,18],[17,16,20],[20,18,19],[20,19,17],[20,16,18],[14,18,12],[16,12,18],[15,13,19],[13,17,19],[10,9,7],[13,10,12],[16,17,13],[18,15,19],[24,21,22],[23,22,21],[23,26,25],[24,22,25],[31,33,30],[24,29,27],[25,28,29],[21,27,23],[29,24,25],[27,21,24],[27,26,23],[26,28,25],[29,31,30],[26,34,35],[29,28,31],[27,30,26],[31,28,33],[30,32,26],[34,26,32],[28,35,33],[35,28,26],[33,36,32],[34,38,35],[37,40,36],[40,39,38],[40,37,39],[40,38,36],[34,32,38],[36,38,32],[35,39,33],[33,39,37],[30,27,29],[33,32,30],[36,33,37],[38,39,35],[42,45,41],[46,42,44],[45,42,46],[43,46,44],[41,45,47],[48,41,47],[48,47,49],[44,52,51],[50,52,42],[51,52,53],[44,42,52],[50,48,54],[51,43,44],[50,42,41],[52,50,53],[54,53,50],[48,50,41],[56,55,45],[46,57,56],[45,46,56],[43,57,46],[55,47,45],[58,47,55],[58,49,47],[57,51,60],[59,56,60],[51,53,60],[57,60,56],[59,54,58],[51,57,43],[59,55,56],[60,53,59],[54,59,53],[58,55,59],[63,64,62],[65,64,66],[64,63,66],[63,61,66],[69,62,64],[65,70,64],[64,70,69],[69,70,68],[67,71,62],[69,68,73],[63,74,61],[62,72,67],[69,72,62],[73,72,69],[63,62,71],[74,63,71],[72,75,67],[75,79,67],[72,73,76],[76,73,77],[78,74,79],[71,79,74],[67,79,71],[66,80,65],[66,61,80],[70,65,81],[80,81,65],[70,81,68],[83,91,92],[81,82,68],[73,68,82],[80,61,83],[61,84,85],[84,86,87],[85,83,61],[87,85,84],[82,89,73],[83,92,80],[81,80,92],[82,81,92],[90,82,92],[89,88,73],[93,66,94],[95,70,96],[98,99,97],[100,103,99],[104,101,103],[102,97,101],[98,100,99],[100,104,103],[104,102,101],[102,98,97],[105,106,107],[107,106,108],[109,110,106],[108,106,110],[111,112,109],[110,109,112],[105,107,113],[113,114,115],[113,107,114],[115,116,117],[117,116,118],[115,114,116],[106,113,115],[109,115,111],[105,113,119],[119,106,105],[117,118,111],[111,115,117],[115,109,106],[111,118,112],[120,107,121],[107,108,121],[122,121,110],[108,110,121],[123,122,112],[110,112,122],[120,124,107],[124,125,114],[124,114,107],[125,126,116],[126,118,116],[125,116,114],[121,125,124],[122,123,125],[120,127,124],[127,120,121],[126,123,118],[123,126,125],[125,121,122],[123,112,118],[118,131,126],[118,129,117],[126,131,123],[117,129,111],[129,128,111],[130,123,131],[132,133,134],[134,135,136],[134,133,135],[138,134,136],[138,137,134],[134,137,132],[138,140,137],[139,133,140],[135,133,140],[136,135,140],[139,140,137],[141,133,132],[137,141,132],[143,137,141],[146,139,143],[141,145,142],[141,146,143],[143,139,137],[144,147,142],[142,144,133],[139,144,133],[147,145,142],[146,144,139],[142,133,141],[144,146,147],[148,150,149],[150,152,151],[150,151,149],[154,152,150],[154,150,153],[150,148,153],[154,153,156],[155,156,149],[151,156,149],[152,156,151],[155,153,156],[157,148,149],[153,148,157],[159,157,153],[162,159,155],[157,158,161],[162,157,159],[159,153,155],[160,158,163],[158,149,160],[155,149,160],[163,158,161],[162,155,160],[158,157,149],[160,163,162],[141,145,146],[162,161,157],[106,119,113],[121,124,127]];


// Triangles keep their local coordinates and material assignments until flush().
function face3(a,b,c,col,tex='plain',uv=[[.5,.01],[.02,.99],[.98,.99]]){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));
 g.computeVertexNormals();
 mesh(g,0,0,0,1,1,1,col,tex)
}
function part(first,last,remap,color,tex='plain',uv=()=>[0,0],filter=()=>true){
 for(const f of F){
 if(f.some(k=>k<first||k>last)||!filter(f))continue;
 const pts=f.map(k=>remap(k,...V[k]));
 face3(...pts,typeof color==='number'?color:color(f),tex,pts.map((p,i)=>uv(...p,f[i])))
 }
}
function band(a,b,color,tex='plain',v=1,w=0){
 for(let i=0;i<a.length;i++){
 let j=(i+1)%a.length,u=i/a.length,t=(i+1)/a.length;
 face3(a[i],b[i],a[j],color,tex,[[u,v],[u,w],[t,v]]);
 face3(a[j],b[i],b[j],color,tex,[[t,v],[u,w],[t,w]])
 }
}
function oval(n,y,x,z,cz=0,cx=0){
 return Array.from({length:n},(_,i)=>[cx+x*sin(i*tau/n),y,cz+z*cos(i*tau/n)])
}
// The eyes, cheeks and mouth are on a continuous contoured surface.
// Each section defines height, radius, front, side, rear and bridge offset.
function loft(rows,uv,col,tex,closed=false,blend=1){
 const p=[],n=[],coords=[],ix=[],w=rows[0].length;
 rows.forEach((row,j)=>row.forEach((v,i)=>{
  p.push(...v); coords.push(...uv(v,i,j));
  if(j===0||(!closed&&i===w-1))return;
  const a=(j-1)*w+i,b=a+w,d=(j-1)*w+(i+1)%w,c=d+w;
  if(i<w/2)ix.push(a,b,c,a,c,d);else ix.push(a,b,d,d,b,c)
 }));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));g.setIndex(ix);g.computeVertexNormals();
 let out=g;
 if(blend<1){
  out=g.toNonIndexed();
  const smooth=out.attributes.normal.array.slice();out.computeVertexNormals();
  const f=out.attributes.normal.array;
  for(let i=0;i<f.length;i++)f[i]+=blend*(smooth[i]-f[i]);
  out.normalizeNormals()
 }
 mesh(out,0,0,0,1,1,1,col,tex)
}
function sculptFace(){
 const rings=[
 [.176,.108,.099,.002,-.093,0],
 [.065,.161,.154,.001,-.14,0],
 [.028,.158,.151,0,-.143,.001],
 [-.011,.153,.141,0,-.135,.008],
 [-.038,.149,.144,.001,-.12,.015],
 [-.058,.14,.145,.005,-.104,.022],
 [-.075,.128,.144,.013,-.084,.005],
 [-.097,.105,.142,.026,-.055,.003],
 [-.12,.078,.136,.048,-.011,0],
 [-.14,.046,.129,.066,.016,0],
 [-.155,.016,.115,.092,.075,0]
 ];
 const cuts=[-1,-.88,-.665,-.412,-.145,0,.145,.412,.665,.88,1];
 const bump=(x,y,xc,yc,w,h)=>Math.exp(-(((abs(x)-xc)/w)**2+((y-yc)/h)**2));
 const front=[],rear=[];
 for(const [y,w,z,side,back,nose] of rings){
  front.push(cuts.map(u=>{
   const x=u*w;
   let Z=side+(z-side)*Math.sqrt(1-u*u)*(1+.142*u*u);
   Z+=nose*Math.exp(-((x/(y>-.042?.021:.016))**2));
   Z+=.006*bump(x,y,.06,.029,.052,.021); // brow
   Z-=.005*bump(x,y,.062,-.011,.041,.026); // orbit
   Z+=.006*bump(x,y,.078,-.05,.043,.034); // cheekbone
   return [x,y,Z]
  }));
  rear.push([front.at(-1).at(-1),[.67*w,y,side*.26+back*.74],[0,y,back],[-.67*w,y,side*.26+back*.74],front.at(-1)[0]])
 }
 loft(front,([x,y])=>[.5+x/.32,min(.996,.5+y/.32)],0xfffaf7,'awake',false,.68);
 loft(rear,()=>[0,0],0xe8ae90,'plain');
 for(let [i,mid] of [[0,[0,.191,0]],[front.length-1,[0,-.158,.103]]]){
  const ring=front[i].concat(rear[i].slice(1,-1));
  ring.forEach((a,k)=>{const b=ring[(k+1)%ring.length];face3(i?b:a,i?a:b,mid,0xe4ad8d)})
 }
}
function lock(a,b,c,tip,col,side=1){
 const m=[(a[0]+c[0])*.5,(a[1]+c[1])*.5,(a[2]+c[2])*.5];
 m[2]+=.028*side;
 if(abs(tip[0])>.229&&side===1){m[1]-=.026;m[0]*=.94}
 face3(a,b,m,col,'locks');face3(m,b,c,col,'locks');
 face3(a,m,tip,col,'locks');face3(m,c,tip,col,'locks')
}
function ear(s){
 // Three contours: outer silhouette, folded rim and inset ear lining.
 const loop=a=>a.map(([x,y,z])=>[s*x*.001,y*.001,z*.001]);
 const [back,bowl]=loop([[22,-21,-89],[41,5,23]]);
 const outer=loop([[-71,-8,25],[-16,46,13],[55,96,0],[105,121,-11],
                   [113,111,-13],[110,48,-8],[96,-27,-4],[66,-95,16],[0,-66,14]]);
 const crest=loop([[-49,-7,46],[-2,36,41],[54,80,23],[97,110,3],
                   [102,100,2],[98,45,18],[86,-22,32],[63,-78,42],[8,-52,48]]);
 const lining=loop([[-32,-7,46],[9,31,42],[54,67,25],[89,94,10],
                    [91,87,10],[87,42,24],[76,-16,37],[58,-63,43],[15,-42,48]]);
 const tri=(a,b,c,t)=>s===1?face3(a,b,c,t):face3(a,c,b,t);
 for(let i=0;i<outer.length;i++){
  const k=(i+1)%outer.length;
  tri(back,outer[i],outer[k],i<4?hair:blue);
  tri(outer[i],crest[i],outer[k],i<4?ice:hair);
  tri(outer[k],crest[i],crest[k],hair);
  tri(crest[i],lining[i],crest[k],low);
  tri(crest[k],lining[i],lining[k],low);
  tri(lining[i],bowl,lining[k],rose)
 }
 // Each tuft is a closed, creased spike with a warm light side and a darker underside.
 function tuft(vertices){
  const [a,b,c,t]=loop(vertices.map(([x,y,z],i)=>[x,y,z+(I===1&&i!==0&&i!==2?14:0)]));
  const ridge=[b[0]*.52+t[0]*.48,b[1]*.52+t[1]*.48,b[2]*.52+t[2]*.48+.006];
  tri(a,b,ridge,0xfff5e1);tri(a,ridge,t,0xfff5e1);
  tri(b,c,ridge,0xead7c8);tri(ridge,c,t,0xf4e6d8);
  tri(c,a,t,0xd6bdad);tri(a,c,b,0xd6bdad)
 }
 tuft([[14,-11,32],[32,-6,67],[54,-13,30],[31,34,59]]);
 tuft([[23,-20,30],[49,-8,66],[67,-18,30],[71,42,51]]);
 tuft([[31,-36,31],[55,-25,64],[68,-34,35],[81,6,52]]);
 tuft([[34,-47,32],[52,-43,61],[61,-52,35],[77,-25,53]]);
}

// Each lock has two or three broad sections and one pointed tip.
function strand(path,widths,tone,angle=0,depth=.014){
 const rows=path.slice(0,-1).map(([x,y,z],i)=>{
  const w=widths[i],a=typeof angle==='number'?angle:angle[i];
  return [-1,0,1].map(u=>[x+cos(a)*w*u+(u?0:sin(a)*depth),y,z-sin(a)*w*u+(u?0:cos(a)*depth)])
 });
 loft(rows,(_,i,j)=>[.02+i*.48,.985-.97*j/rows.length],tone,'locks',false,.1);
 const last=rows.at(-1),v=.985-.97*(rows.length-1)/rows.length;
 for(let i=0;i<2;i++)face3(last[i],path.at(-1),last[i+1],tone,'locks',[[.02+.48*i,v],[.5,.015],[.5+.48*i,v]])
}
function head(){
 sculptFace();
 // Side and nape panels are cut away at the front to reveal the face.
 const sections=[
 [.225,.079,.079,-.017,0],
 [.192,.141,.131,-.019,0],
 [.144,.18,.166,-.019,0],
 [.078,.197,.184,-.019,0],
 [-.058,.199,.182,-.024,1.07],
 [-.151,.172,.155,-.032,1.21],
 [-.145,.141,.122,-.045,1.21]
 ];
 const dome=sections.map(([y,w,d,z])=>Array.from({length:17},(_,i)=>{
  const a=(i-8)*PI/8;
  return [w*sin(a),y,z+d*cos(a)]
 }));
 if(I===1){
   for(let k=6;k<=10;k++){
    dome[3][k][1]+=[0,.043,.097,.043,0][k-6];
    dome[2][k][1]+=[0,.018,.039,.018,0][k-6]
   }
  }
  loft(dome.slice(0,4),(_,i,j)=>[i/4,.97-j*.256],hair,'locks',false,.23);
 const back=dome.slice(3).map(r=>r.slice(11,16).concat(r.slice(0,6)));
 loft(back,(_,i,j)=>[i/4,.22-j*.25],blue,'locks',false,.14);
 for(let i=0;i<10;i++){
  const a=back[2][i],b=back[2][i+1];
  face3(a,b,[(a[0]+b[0])*.49+.014,-.192-.012*sin(i*3),(a[2]+b[2])*.5],low)
 }
 for(let i=0;i<16;i++)face3(dome[0][i],dome[0][i+1],[0,.239,-.014],hair);
 if(I===1){
   const charcoal=0x322e2a;
   const rim=(i,y,w,d)=>[w*sin(i*PI/8),y,d*cos(i*PI/8)-.017];
   for(let i=0;i<16;i++){
    const a=rim(i,.196,.144,.14),b=rim(i+1,.196,.144,.14);
    
    const u=rim(i,.231,.083,.086),v=rim(i+1,.231,.083,.086);
    face3([0,.25,-.017],u,v,charcoal);patch(u,v,b,a,charcoal);
    const near=cos((i+.5)*PI/8)>.7;
    const besideEar=i===2||i===13;
     face3(a,b,rim(i+.54,besideEar?.15:near?.139:.109+.022*sin(4*i),besideEar?.161:.218,besideEar?.172:near?.196:.213),charcoal);
   }
  }
  for(const s of [-1,1]){
  point('ear'+s,s*.125,.155,.017,()=>ear(s));
  const side=(path,w,t,a,h)=>strand(path.map(([x,y,z])=>[x*s,y,z]),w,t,Array.isArray(a)?a.map(k=>s*k):s*a,h);
  const L=[.245,.264,.171,.68,.68][I];
  for(let k=0;k<4;k++){
   let z=.098-k*.067,x=.154+.034*sin(k);
   if(I===4)side([[x*.74,.17,z*.63],[x,.02,z],[x+.065,-.19,z],[x+.102,-.36,z+.03],[x+.062,-.50,z+.082],[x-.018,-.53,z+.1]],[.033,.055,.072,.083,.052],k%2?hair:blue,1.08,.033);
   else side([[x*.75,.169,z*.65],[x,.036,z],[x+.015,-L*.53,z],[x+.018,-L+.034,z+.007],[x+.003,-L-.019*(k%2),z+.014]],[.032,.048,.047,.035],k%2?blue:hair,1.28,.02)
  }
  if(I===3)side([[.112,.156,.096],[.15,-.012,.113],[.126,-.23,.152],[.103,-.364,.164]],[.027,.027,.022],hair,.57);
  if(I===1){
   side([[.007,.19,.127],[.065,.146,.171],[.119,.094,.156],[.143,.002,.126]],[.01,.021,.023],hair,.39);
   side([[.121,.126,.1],[.17,.018,.103],[.19,-.168,.11],[.205,-.265,.099]],[.022,.042,.046],hair,.55)
  }
  if(I===4)side([[0,.222,.077],[.07,.155,.149],[.126,.079,.147],[.15,-.012,.107]],[.021,.039,.019],hair,.36)
 }
 if(I===2){
  for(let k=0;k<4;k++)strand([[.04,.206,.083],[.012-k*.023,.128,.16],[.011-k*.036,.021,.19-k*.007],[-.046-k*.032,-.119+.023*k,.163-k*.011]],[.038,.049,.032],k===2?0xfffdea:hair,.04);
  strand([[.021,.215,0],[.064,.285,.013],[.025,.311,.014],[-.07,.323,.018]],[.015,.01,.008],low)
 }
 if(I===0||I===3){
  for(let k=0;k<3;k++)strand([[-.081,.192,.08],[-.058+k*.027,.144,.16],[.02+k*.033,.071,.174],[.123+k*.013,.022+k*.018,.126]],[.027,.044,.03],k===1?blue:hair,.13);
  if(!I)for(let s of [-1,1])strand([[.127*s,.09,.159],[.108*s,.074,.178],[.083*s,.055,.18]],[.008,.009],s<0?0xc97850:0x40978b,.4*s)
 }
 if(I===4){
  band(oval(7,.205,.058,.051,.074),oval(7,.28,.05,.046,.06),hair);
  band(oval(7,.28,.05,.046,.06),oval(7,.352,.014,.016,.05),blue);
  band(oval(7,.254,.055,.052,.06),oval(7,.267,.055,.052,.06),0x54372b)
 }
 for(let i=-4;i<=4;i++){
  let a=PI+i*.314,z=cos(a),x=sin(a),l=[.247,.267,.19,.684,.67][I],v=I===4?.29:.202;
  strand([[x*.127,.186,z*.122],[x*.19,.079,z*.188-.016],[x*v,-l*.56,z*v-.037],[x*v,-l+.043,z*v-.055],[x*v,-l-.017*cos(i*3),z*v-.05]],[.027,.058,.069,.052],i%3?hair:blue,a,.023)
 }
}

function tube(rows,c,t='plain',n=10){
 let prev;for(let row of rows){let r=oval(n,...row);if(prev)band(prev,r,c,t);prev=r}
}
function patch(a,b,c,d,col){face3(a,b,c,col);face3(a,c,d,col)}
function dot(x,y,z,r,col){for(let i=0;i<8;i++){let p=k=>[x+r*cos(k*PI/4),y+r*sin(k*PI/4),z];face3([x,y,z],p(i),p(i+1),col)}}
const accent=[0x383448,0x558d86,0x363448,0xc4aa82,0x576549][I];
function outfit(){
 tube([[.51,.052,.055],[.388,.066,.068]],fur);
 const bottom=[.004,-.07,-.029,.068,-.14][I],w=[.196,.231,.194,.146,.21][I];
 tube([[.433,.063,.063],[.378,.162,.089],[.267,.166,.118,.014],[.135,I===3?.117:I===4?.202:I===1?.205:.17,I===4?.147:.108],[bottom,w,.145]],0xffffff,'tee',12);
 tube([[bottom+.024,w+.002,.148],[bottom-.006,w+.002,.148]],accent,'plain',12);
 if(!I){
  face3([-.073,.427,.08],[.073,.427,.08],[0,.25,.147],0xfff8ef);
  for(let s of [-1,1]){
   face3([.053*s,.416,.088],[.101*s,.341,.116],[0,.207,.139],accent);
   patch([0,.379,.132],[s*.072,.41,.127],[s*.06,.338,.15],[0,.363,.144],0x933932);
   face3([0,.379,.15],[s*.048,.315,.151],[s*.012,.33,.153],0xaf4639);
   for(let y of [.106,.185])dot(s*.049,y,.117,.011,0xe4b664)
  }dot(0,.376,.155,.024,0x672325)
 }
 if(I===2){
  const edge=[[.422,.068,.078],[.366,.053,.11],[.267,.054,.148],[.14,.062,.12],[.073,.067,.126]];
  for(let s of [-1,1]){
   let p=(i,k)=>[s*(edge[i][1]+k),edge[i][0],edge[i][2]+(k?.004:0)];
   for(let i=0;i<4;i++){
    patch(p(i,0),p(i+1,0),[0,edge[i+1][0],edge[i+1][2]],[0,edge[i][0],edge[i][2]],i===0?fur:0xedbad1);
    patch(p(i,0),p(i,.008),p(i+1,.008),p(i+1,0),0xd3be9d)
   }
   patch(p(4,0),[0,.073,.154],[0,-.035,.155],[s*.067,-.035,.155],0x527589)
  }
 }
 if(I===3){
  tube([[.466,.077,.077],[.395,.113,.094]],0xffffff,'tee');
  patch([-.072,.328,.12],[0,.345,.121],[.072,.328,.12],[0,.31,.126],fur)
 }
 if(I===4||I===2){
  tube([[.421,.132,.13,-.084],[.337,.192,.161,-.078],[.176,.117,.089,-.119]],0xffffff,'tee');
  if(I===4)for(let s of [-1,1])tube([[.374,.005,.005,.111,s*.046],[.282,.005,.005,.16,s*.046],[.198,.006,.006,.166,s*.05]],0xfff0d5,'plain',5)
 }
}
function lower(s){
 if(I===1)return;
 const black=0x34323a;
 tube([[I===0?.536:.651,I===0?.071:.088,I===0?.071:.092],[.503,.077,.079],[.34,.049,.05,.012],[.25,.055,.057],[.06,.036,.04]],I===3?0xffffff:fur,I===3?'denim':'plain',8);
 if(!I)tube([[.30,.062,.064],[.197,.063,.065],[.066,.048,.052]],0x484452);
 if(I===2||I===4){
  let y=I===2?.544:.467;
  tube([[.672,.087,.095],[y,.097,.098]],0xffffff,'denim',8);
  tube([[y+.018,.099,.101],[y-.009,.102,.102]],I===2?0xb8ced7:0x354c42,'plain',8)
 }
 if(I===3)tube([[.132,.048,.048],[.065,.037,.04]],fur)
}
function waist(){
 if(!I){
  let ring=(y,w,d)=>oval(28,y,w,d).map(([x,y,z],k)=>[x*(k%2?.92:1),y,z*(k%2?.91:1)]);
  band(ring(.711,.197,.137),ring(.48,.216,.156),0xffffff,'denim');return
 }
 tube([[I===3?.78:.69,I===3?.133:.145,.112],[.663,.175,.103],[.59,.178,.103]],0xffffff,'denim')
}


// Map the waist and top of the skirt into an oversized shirt.
function shirt(k,z,y,x){
 let p=-(x+.14),u=abs(p);
 if(k===107)return [0,.425,0];
 if(k===114)return [0,.409,-.099];
 if(k===108)return [0,.344,.129];
 if(k===105||k===120)return [p*.102,.407,0];
 if(k===119||k===127)return [p*.091,.339,0];
 if(k===112||k===118)return [0,-.018,Math.sign(z)*.139];
 if(y< -1)return [p*.103,-.023+.006*p,z*.104];
 if(y<0)return [p*.175,.184,z*.193];
 return [p*.127,.321,z*.104]
}
function arm(s){
 // Straighten the original A-pose before parenting to shoulder and elbow.
 const k0=s<0?0:20;
 const shape=(i,z,y,x)=>{
 let k=i-k0,u=abs(x+.15),a=u-1.05,b=y+(s>0?.1:0)-1.619;
 let length=.616*a-.788*b,side=.788*a+.616*b;
 if(k<=5)return [s*(side*.104-.012),-.094*length,z*.128];
 if(k<=11)return [s*(side*.079-.008),-.201+(k>9?-.029:0),(z-.051)*.121];
 return [s*(side*.053-.006),-length*.086,(z-.048)*.111]
 };
if(I===1){
 const a=oval(6,.036,.052,.064),b=oval(6,-.018,.078,.086),c=oval(6,-.162,.083,.09);
 band(a,b,0xffffff,'tee');band(b,c,0xffffff,'tee');
 tube([[-.11,.045,.047],[-.254,.039,.04]],fur)
 }else tube([[.045,.051,.052],[.002,.073,.079],[-.245,I===0?.046:.074,.067]],0xffffff,'tee');
 point('elbow'+s,0,-.224,0,()=>{
if(I!==1){
 let w=[.046,0,.087,.084,.085][I];
 tube([[.026,w*.77,.063],[-.139,w,w],[-.159,.053,.055]],0xffffff,'tee');
 tube([[-.144,.055,.059],[-.179,.051,.054]],I?accent:0xfff7e8)
 }
 // From the base mesh the elbow lies between rings. Add one articulated loop.
 const transform=(k,z,y,x)=>{let [a,b,c]=shape(k,z,y,x);return [a,b+.224,c]};
 part(k0+6,k0+15,transform,fur,'plain',()=>[0,0],f=>f.some(i=>i-k0>=12));
 point('wrist'+s,0,-.164,0,()=>{
 // Four six-sided contours from the wrist to a single bevelled finger block.
 // The thumb replaces a palm side panel, with shared root vertices.
 const row=(y,x,t,w,tilt=0)=>[
  [x-.62*t,y+tilt,w],[x+.62*t,y+tilt,w],[x+t,y,0],
  [x+.61*t,y-tilt,-w],[x-.61*t,y-tilt,-w],[x-t,y,0]
 ];
 const wrist=row(.014,0,.024,.024),knuckles=row(-.048,0,.021,.038),
       middle=row(-.098,-.006,.016,.035,-.004),tip=row(-.119,-.013,.009,.029,-.004);
 function tri(a,b,c,tone=fur){
  const reflect=([x,y,z])=>[s*x,y,z];
  face3(reflect(a),reflect(s===1?b:c),reflect(s===1?c:b),tone)
 }
 function bridge(a,b,start=0,col=fur){
  for(let i=start;i<a.length;i++){
   const k=(i+1)%a.length;
   tri(a[i],b[i],a[k],col);tri(a[k],b[i],b[k],col)
  }
 }
 function cap(r){for(let i=1;i<r.length-1;i++)tri(r[0],r[i],r[i+1])}
 cap(wrist);bridge(wrist,knuckles,1);bridge(knuckles,middle,0,0xffd1a8);
 bridge(middle,tip,0,0xfac9a2);cap(tip.slice().reverse());
 const base=[wrist[0],knuckles[0],knuckles[1],wrist[1]];
 const joint=[[-.027,-.029,.056],[-.035,-.046,.04],[-.011,-.051,.042],[-.005,-.033,.058]];
 const end=[[-.037,-.064,.061],[-.04,-.071,.048],[-.025,-.074,.048],[-.02,-.067,.061]];
 bridge(joint,base);bridge(end,joint);cap(end);

 })
 })
}
function body(){
 outfit();
 point('head',0,.617,.007,head).scale.set(.975,1.015,1);
 for(let s of [-1,1])point('arm'+s,s*.161,.357,0,()=>arm(s))
}
function leg(s){
 if(I!==1)lower(s);else{
 const offset=s<0?0:16;
 part(132+offset,147+offset,(idx,z,y,x)=>{
 const k=idx-offset;
 let u=abs(x+.115),px=(u-1.12)*.1,py=.085+(y+11.22)*.071,pz=(z-.03)*.138;
 if(k===136)return [0,.742,0];
 if([134,135,138,140].includes(k)){px=u<.4?-.11:.078;py=.69}
 if([132,133,137,139,141,143].includes(k)){px=u<1.3?-.083:.084;pz=(z-.2)*.184}
 if(k>=142&&k!==143){px=u<1.8?-.075:.09;pz=(z-.237)*.16;if(k===147)px=.004}
 return [s*px,py,pz]
 },0xffffff,'denim',(x,y,z)=>[.56+x*4.2,min(.97,max(.01,(y-.075)*1.48))]);
 const fold=oval(6,.172,.112,.109,.003),bottom=oval(6,.097,.094,.104);
 fold[0][1]-=.035;fold[2][1]+=.018;
 band(fold,bottom,0xffffff,'denim',.267,0);
}
 point('shoe'+s,0,0,.011,()=>{
 const a=oval(7,.098,.065,.071),b=oval(7,.046,.087,.139,.048),c=oval(7,.009,.083,.137,.048);
 band(a,b,0xc7b361,'clog');
  if(I===2||I===4)for(let y of [.058,.069,.08])patch([-.036,y,.35-y*3],[.036,y,.35-y*3],[.036,y+.005,.335-y*3],[-.036,y+.005,.335-y*3],0x544c4a);
  if(I===3||I===1)tube([[.115,.051,.058],[.091,.059,.063]],0x322a27);band(b,c,0x302931);
 for(let j=0;j<7;j++)face3(c[j],c[(j+1)%7],[0,.009,.048],0x332931)
 })
}
paint('clog',64,16,'#fff9e2',(r,d)=>{
 for(let i of [])for(let y of [6,11])d(i,y,1.5,'#463f2d');
 r(0,14,64,1,'#938871')
},8);
const root=point(cast[I],.626,0,-1.462,()=>{
 point('body',0,.697,0,body);
 waist();
 for(let s of [-1,1])point('leg'+s,s*.103,0,0,p=>{p.rotation.y=s*.039;leg(s)});
 point('tail',0,.713,-.1,()=>{
 let pts=[[0,0,0],[.084,-.169,-.119],[.222,-.302,-.163],[.304,-.355,-.144],[.332,-.355,-.102]];
 const rings=pts.map(([x,y,z],i)=>{
 let v=new T.Vector3(...pts[min(4,i+1)]).sub(new T.Vector3(...pts[max(0,i-1)])).normalize();
 let q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),v);
 return oval(5,0,I>=3&&i===3?.053:.019,I>=3&&i===3?.053:.019).map(a=>new T.Vector3(...a).applyQuaternion(q).add(new T.Vector3(x,y,z)).toArray())
 });
 for(let j=1;j<5;j++)band(rings[j-1],rings[j],0x49534e);
 for(let j=0;j<5;j++)face3(rings[4][j],rings[4][(j+1)%5],[.336,-.354,-.09],0x49534e)
 })
});

root.rotation.y=-.45;
flush();
 // ink.w marks character surfaces in the common room shader
root.traverse(o=>{if(o.isMesh)o.geometry.attributes.ink.array.forEach((_,i,a)=>{if(i%4===3)a[i]=o.material===materials.awake?-4:o.material===materials.locks?-3.25:-3})});

let hip=.697,earTilt=0;
let start=-10,turn=0,tilt=0,response=-1;
function animate(t,dt,look=true){
 const phase=t-start,hello=phase>=0&&phase<2.65?min(1,phase*3.9,(2.65-phase)*2.7):0;
 const dir=Math.atan2(cam.position.x-root.position.x,cam.position.z-root.position.z)-root.rotation.y;
 const watching=look&&abs(dir)<1.47&&(hello>0||t%11<3.8);
 turn+=((watching?max(-.68,min(.68,dir)):-.111+.066*sin(t*1.1))-turn)*min(1,dt*3.86);
 tilt+=((watching?max(-.19,min(.18,-Math.atan2(cam.position.y-hip-joints.head.position.y,cam.position.distanceTo(root.position)))):.087)-tilt)*min(1,dt*3);
 const breathe=sin(t*2.3),wave=response===0?hello:0;
 joints.body.position.y=hip+.005*breathe+.007*hello;
 joints.body.rotation.z=.017+.016*sin(t*1.1);
 joints.head.rotation.set(tilt+.018*sin(t*2.2)-.067*hello,turn+.022*sin(t*1.1),.045*cos(t*1.1)-.12*hello,'YXZ');
 for(let s of [-1,1]){
 const f=s===-1?wave:0;
 joints['arm'+s].rotation.set(-.062+.028*breathe-.56*f,0,s*(.163+.018*sin(t*2.2)+f*1.17),'ZXY');
 joints['elbow'+s].rotation.set(-.056-.27*f,0,s*f*(1.24+.325*sin(phase*10)),'ZXY');
 joints['wrist'+s].rotation.set(-.056,-f*.79,s*f*(.16+.21*sin(phase*10)));
 joints['ear'+s].rotation.z=s*(earTilt+.025*breathe+.136*pow(max(0,cos(t*1.98+s*.42)),25)+.09*hello)
 }
 joints.tail.rotation.set(.09*sin(t*1.6),.37*sin(t*1.1),.14*sin(t*2.2)+hello*.26);
 let blink=t%7.3>7.168||(t%7.3>3.1&&t%7.3<3.24);
 let face=hello>.43?['grin','surprise','aside'][response]:blink?'blink':watching?'awake':'aside';
 materials.awake.uniforms.tex.value=textures[face]
}
function greet(t,which=(response+1)%3){start=t;response=which}
animate(0,0,false);
return {root,joints,animate,greet,face,setHip(y,tilt){earTilt=tilt;hip=y;joints.body.position.y=y},
 saveMotion(){const snapshot=[start,turn,tilt,response];return ()=>{[start,turn,tilt,response]=snapshot}}}
})();

'use strict';
// Stable source IDs keep legacy offsets valid. Each split appends an ID, collapses retire it.
// Replaying the small edit log also rebuilds the UV seams without changing the source mesh.
function triangleRegion(parts){
 if(parts.includes('肩膀')){
  if(parts.includes('手臂'))return '手臂';
  if(parts.includes('上衣'))return '上衣';
  return '肩膀'
 }
 return parts[0]
}
// Insert cross sections on the two sparse outfits after any existing hand edits.
// The two sides of an edge keep their own UVs but share one editable position.
function outfitLoops(source,original,tables){
 const edges=new Map();
 for(let i=0;i<source.length;i++){
  const {node,tex}=source[i];
  const cuts=node==='body'&&tex==='tee'?(I===5?[.076,.253]:[.035]):
    node.startsWith('arm')&&tex==='tee'?[-.093]:node.startsWith('elbow')?[-.072]:[];
  if(!cuts.length)continue;
  for(const face of tables[i].faces)for(let k=0;k<3;k++){
   const a=original[face[k].id],b=original[face[(k+1)%3].id];
   if(!a||!b)continue;
   const y=cuts.find(y=>a.y<y&&b.y>y||b.y<y&&a.y>y);
   if(y===undefined)continue;
   const key=Math.min(a.id,b.id)+':'+Math.max(a.id,b.id);
   const span=Math.hypot(a.x-b.x,a.z-b.z);
   edges.set(key,{span,op:[2,a.id,b.id,(y-a.y)/(b.y-a.y)]})
  }
 }
 // Split diagonals first so the two new points in each triangle are connected.
 return [...edges.values()].sort((a,b)=>b.span-a.span).map(e=>e.op)
}
function editableTopology(source,original){
 const points=[],surfaces=source.map(s=>({...s})),empty=[];
 let applied,revision=0,generated=[],live=0;
 const fail=()=>{throw Error('无法在此处合并，请换一个相邻点')};
 function compile(ops){
  if(!Array.isArray(ops))fail();
  const tables=source.map(s=>({faces:Array.from({length:s.ids.length/3},(_,f)=>
   Object.assign([0,1,2].map(j=>({id:s.ids[3*f+j],ref:3*f+j})),{origin:3*f})),extra:[]}));
  const additions=[];
  for(const op of ops){
   if(!Array.isArray(op)||!op.every(Number.isFinite))fail();
   const [mode,i,t,b,c]=op;
   if(!Number.isInteger(i)||!Number.isInteger(t))fail();
   if(mode===0&&op.length===5){
    const table=tables[i],face=table?.faces[t],w=[1-b-c,b,c];
    if(!face||Math.min(...w)<.00001||new Set(face.map(v=>v.id)).size<3)fail();
    const center={id:original.length+additions.length,ref:source[i].ids.length+table.extra.length};
    table.extra.push({indices:face.map(v=>v.ref),w});
    additions.push({id:center.id,parents:face.map(v=>v.id),w});
    table.faces.splice(t,1,...face.map((a,k)=>Object.assign([a,face[(k+1)%3],center],{origin:face.origin})))
   }else if(mode===2&&op.length===4&&b>0&&b<1&&i!==t&&original[i]&&original[t]){
    const id=original.length+additions.length;
    let found=false;
    for(const [index,si] of source.entries()){
     if(si.node!==original[i].node)continue;
     const table=tables[index];
     for(let f=table.faces.length-1;f>=0;f--){
      const tri=table.faces[f];
      const k=tri.findIndex((p,n)=>p.id===i&&tri[(n+1)%3].id===t||p.id===t&&tri[(n+1)%3].id===i);
      if(k<0)continue;
      const a=tri[k],z=tri[(k+1)%3],other=tri[(k+2)%3];
      const mid={id,ref:si.ids.length+table.extra.length};
      table.extra.push({indices:[a.ref,z.ref],w:a.id===i?[1-b,b]:[b,1-b]});
      table.faces.splice(f,1,...[[a,mid,other],[mid,z,other]].map(v=>Object.assign(v,{origin:tri.origin})));
      found=true
     }
    }
    if(!found)fail();
    const a=original[i],z=original[t];
    const x=a.x+(z.x-a.x)*b,y=a.y+(z.y-a.y)*b,d=a.z+(z.z-a.z)*b;
    // A few millimetres of fullness on sleeve and forearm panels.
    const round=a.node.startsWith('elbow')?.004:a.node.startsWith('arm')?.0025:0;
    const r=Math.hypot(x,d);
    const offset=r>.005?[round*x/r,0,round*d/r]:null;
    additions.push({id,parents:[i,t],w:[1-b,b],offset,x,y,z:d})
   }else if(mode===1&&op.length===3&&i!==t){
    let adjacent=false;
    const removed=new Set(),remaining=new Set();
    for(const table of tables){
     const next=[];
     for(const tri of table.faces){
      if(tri.some(p=>p.id===i)){
       if(tri.some(p=>p.id===t)){
        adjacent=true;for(const p of tri)removed.add(p.id);
        continue
       }
       for(const p of tri)if(p.id===i)p.id=t
      }
      next.push(tri);
      for(const p of tri)remaining.add(p.id)
     }
     if(!next.length)fail();
     table.faces=next
    }
    if(!adjacent||[...removed].some(id=>id!==i&&!remaining.has(id)))fail()
   }else fail()
  }
  return {tables,additions}
 }
 function rebuild(ops,plan){
  const {tables,additions}=plan;
  generated=additions;
  points.length=0;
  for(const p of original)points.push({...p,links:new Set(),active:false});
  for(const a of additions){
   const p=points[a.parents[0]];
   points.push({id:a.id,node:p.node,part:triangleRegion(a.parents.map(id=>points[id].part)),links:new Set(),active:false})
  }
  const loops=additions.filter(a=>a.parents.length===2);
  // Diagonal edges on opposite sides can run in opposite directions.
  // Only pair mutual nearest neighbours on the same ring.
  const nearest=new Map();
  for(const a of loops){
   const p=points[a.id],pair=p.node.replace(/-?1$/,m=>m==='1'?'-1':'1');
   Object.assign(p,{x:a.x,y:a.y,z:a.z});
   let best=.014;
   for(const b of loops)if(points[b.id].node===pair&&Math.abs(a.y-b.y)<.00001){
    const distance=Math.hypot(a.x+b.x,a.z-b.z);
    if(distance<best){best=distance;nearest.set(a.id,b.id)}
   }
  }
  for(const [a,b] of nearest)if(nearest.get(b)===a)points[a].mirror=b;
  const coords=Array.from(points,()=>new T.Vector3());
  let count=0;
  surfaces.forEach((s,si)=>{
   const src=source[si],table=tables[si],corners=table.faces.flat();
   if(s.parts)for(const geo of s.parts.values())if(geo!==s.geo)geo.dispose();
   if(s.geo!==src.geo)s.geo.dispose();
   s.parts=null;s.ids=corners.map(v=>v.id);
   count+=corners.length/3;
   for(let k=0;k<corners.length;k++){
    const pt=points[s.ids[k]];
    if(!pt.active)Object.assign(pt,{s,k,active:true});
    for(let j=k-k%3;j<k-k%3+3;j++)if(s.ids[j]!==pt.id)pt.links.add(s.ids[j])
   }
   if(!ops.length){
    s.geo=src.geo;s.update=null
   }else{
    s.geo=new T.BufferGeometry();
    const remap=[];
    for(const [name,attr] of Object.entries(src.geo.attributes)){
     const size=attr.itemSize;
     const out=new T.BufferAttribute(new Float32Array(corners.length*size),size);
     s.geo.setAttribute(name,out);
     if(name==='position')continue;
     const buf=new Float32Array(attr.array.length+table.extra.length*size);
     remap.push(()=>{
      buf.set(attr.array);
      table.extra.forEach(({indices,w},k)=>{
       for(let j=0;j<size;j++)buf[attr.array.length+k*size+j]=indices.reduce((v,r,l)=>v+buf[r*size+j]*w[l],0)
      });
      for(let k=0;k<corners.length;k++){
       const r=corners[k].ref;
       for(let j=0;j<size;j++)out.array[k*size+j]=buf[r*size+j]
      }
      out.needsUpdate=true
     })
    }
    s.update=()=>{
     remap.forEach(f=>f());
     for(let k=0;k<corners.length;k++)coords[s.ids[k]].toArray(s.position.array,3*k);
     s.position.needsUpdate=true;
     const n=s.geo.attributes.normal,u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
     const old=new T.Vector3(),start=new T.Vector3(),turn=new T.Quaternion();
     for(let k=0;k<corners.length;k+=3){
      const a=coords[s.ids[k]],b=coords[s.ids[k+1]],c=coords[s.ids[k+2]];
      u.subVectors(b,a).cross(v.subVectors(c,a)).normalize();
      const first=table.faces[k/3].origin;
      start.fromBufferAttribute(src.position,first);
      old.fromBufferAttribute(src.position,first+1).sub(start).cross(v.fromBufferAttribute(src.position,first+2).sub(start)).normalize();
      turn.identity();
      if(old.lengthSq()&&u.lengthSq())turn.setFromUnitVectors(old,u);
      for(let j=k;j<k+3;j++){
       w.fromBufferAttribute(n,j).normalize().applyQuaternion(turn);
       if(w.lengthSq()<.001)w.set(0,1,0);
       n.setXYZ(j,w.x,w.y,w.z)
      }
     }
     if(I===5&&s.node==='body'&&s.tex==='tee')softenTee(s);
     if((I===1||I===5)&&s.tex==='plain'&&/^(arm|elbow)-?1$/.test(s.node))armShading(s);
     s.geo.computeBoundingSphere()
    }
   }
   Object.assign(s,s.geo.attributes);s.obj.geometry=s.geo;s.obj.visible=true
  });
  for(const p of points)if(!points[p.mirror]?.active)p.mirror=undefined;
  live=points.filter(p=>p.active).length;

  applied=ops;revision++;
  refresh=mesh=>{
   if(!ops.length)return;
   for(const p of original)coords[p.id].fromBufferAttribute(p.s.position,p.k);
   for(const a of generated){
    const q=coords[a.id].set(0,0,0);
    a.parents.forEach((id,k)=>q.addScaledVector(coords[id],a.w[k]));
    if(a.offset)q.add(v.fromArray(a.offset));
    const d=mesh?.[a.id];if(d)q.add(v.fromArray(d).multiplyScalar(.001))
   }
   for(const s of surfaces)s.update()
  }
 }
 const v=new T.Vector3();
 let refresh;
 function apply(value,dirty){
  const ops=value.topology||empty;
  if(ops!==applied){rebuild(ops,compile(ops));dirty=true}
  if(dirty)refresh(value.mesh)
 }
 return {points,surfaces,apply,compile,get revision(){return revision},get live(){return live}}
}
// Blend a little light across the shirt front without rounding the collar or hem.
function softenTee(s){
 const n=s.geo.attributes.normal,p=s.geo.attributes.position;
 const sums=new Map(),v=new T.Vector3();
 for(let k=0;k<s.ids.length;k++){
  if(p.getZ(k)<.045||p.getY(k)<.04)continue;
  const id=s.ids[k];
  if(!sums.has(id))sums.set(id,new T.Vector3());
  sums.get(id).add(v.fromBufferAttribute(n,k))
 }
 for(let k=0;k<s.ids.length;k++){
  const avg=sums.get(s.ids[k]);
  if(!avg||avg.lengthSq()<1e-6)continue;
  v.fromBufferAttribute(n,k).lerp(avg.normalize(),.46).normalize();
  n.setXYZ(k,v.x,v.y,v.z)
 }
}
// Soften the diagonal lighting on the long triangles of the bare arms.
// Keep the flat facets on cuffs, palms, and the end cap.
function armShading(s){
 const {position:p,normal:n}=s.geo.attributes;
 const v=new T.Vector3(),radial=new T.Vector3();
 for(let k=0;k<p.count;k++){
  v.fromBufferAttribute(n,k);
  if(Math.abs(v.y)>.78)continue;
  radial.set(p.getX(k),0,p.getZ(k));
  if(radial.lengthSq()<.0001)continue;
  radial.normalize();
  if(v.dot(radial)<0)radial.negate();
  v.lerp(radial,.39).normalize();
  n.setXYZ(k,v.x,v.y,v.z)
 }
}

'use strict';
// Append new surfaces after all original buffers so saved point and triangle IDs stay stable.
function addNeckAndShoulders(j,surfaces){
 const ring=(n,y,w,d,z=0,x=0)=>Array.from({length:n},(_,i)=>{
  const a=2*Math.PI*i/n;return [x+w*Math.sin(a),y,z+d*Math.cos(a)]
 });
 function build(node,tex,color,draw){
  const pos=[],uv=[],ink=[];
  function tri(...points){
   for(const p of points){
    pos.push(...p);uv.push(.5+p[0]*3,.5+p[1]*2%1);
    ink.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255,-3)
   }
  }
  // Walk both contours by angle. The neck has ten sides and the collar twelve.
  function join(a,b){
   let i=0,k=0;
   while(i<a.length||k<b.length){
    const p=a[i%a.length],q=b[k%b.length];
    if((i+1)*b.length<=(k+1)*a.length)tri(p,q,a[++i%a.length]);
    else tri(p,q,b[++k%b.length])
   }
  }
  function cap(a,center){a.forEach((p,i)=>tri(center,p,a[(i+1)%a.length]))}
  draw(join,cap);
  const geo=new T.BufferGeometry();
  for(const [name,arr,size] of [['position',pos,3],['ink',ink,4],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
  geo.computeVertexNormals();
  const obj=new T.Mesh(geo,materials[tex]);j[node].add(obj);
  const {position,normal,ink:tint}=geo.attributes;
  surfaces.push({obj,geo,tex,node,position,normal,ink:tint,p:position.array.slice(),n:normal.array.slice(),c:tint.array.slice(),extra:true})
 }
 const inner=ring(12,.441,.059,.059),collar=ring(12,.433,.063,.063);
 build('body','plain',0xffd5ac,(join,cap)=>{
  const crown=ring(10,.564,.049,.052,-.003);
  cap(crown,[0,.57,-.003]);join(crown,ring(10,.51,.052,.055));
  join(ring(10,.388,.066,.068),inner)
 });
 build('body','tee',0xf3f2e9,join=>{
  join(inner,collar);
  if(I===3)join(inner,ring(10,.466,.077,.077))
 });
 for(const sign of [-1,1])build('arm'+sign,'tee',0xffffff,(join,cap)=>{
  const edge=I===1?ring(6,.036,.052,.064):ring(10,.045,.051,.052);
  const mid=ring(edge.length,.052,.032,.038,0,-sign*.012);
  join(mid,edge);cap(mid,[-sign*.022,.057,0])
 })
}


'use strict';
const modelEdit=(()=>{
 // Percentages use the original model as 100. Feature offsets use texture pixels.
 const groups=[
 ['体型',[
  ['stature','身高',110,210,savedLooks[I].values.stature,'cm'],
  ['chest','胸围',25,200],['waist','腰围',25,200],['hips','臀围',25,200],
  ['headGirth','头围',25,200],['head','头部大小',25,200],['shoulder','肩宽',82,119],['trunk','上身长度',84,115],
  ['legs','腿长',80,122],['pants','裤腿宽度',85,119],['arms','手臂长度',88,114],['feet','鞋子大小',82,119]]],
 ['脸型',[
  ['width','脸宽',86,113],['height','脸长',89,112],['jaw','下颌宽度',73,129],
  ['chin','下巴长度',68,135],['nose','鼻尖高度',24,172],['cheeks','脸颊饱满度',50,150]]],
 ['五官',[
  ['eyeW','眼睛宽度',80,118],['eyeH','眼睛高度',76,123],['spacing','眼距',-2,2,0,'px'],
  ['eyeY','眼睛上下',-2,2,0,'px'],['browY','眉毛上下',-2,2,0,'px'],
  ['mouthW','嘴巴宽度',65,149],['mouthY','嘴巴上下',-3,3,0,'px'],['cheek','腮红浓度',0,140]]],
 ['毛发',[
  ['hairScale','头发大小',25,200],['hairX','头发左右',-150,150,0,'mm'],['hairY','头发上下',-150,150,0,'mm'],['hairZ','头发前后',-150,150,0,'mm'],
  ['hairWidth','头发宽度',25,200],['hairHeight','头发高度',25,200],['hairDepth','头发厚度',25,200],
  ['bangs','刘海长度',78,116],['nape','后发长度',72,130],['volume','头发蓬松度',96,113],
  ['ears','猫耳大小',72,133],['spread','猫耳间距',80,120],['lean','猫耳外倾',-16,22,0,'°'],
  ['tail','尾巴长度',67,146]]],
 ['配色',[
  ['hair','头发','#a9c6b2'],['inner','耳朵内侧','#c9857d'],['iris','虹膜','#d9843d'],['shirt','上衣','#f1f1d5'],
  ['jeans','长裤','#56697a'],['shoes','鞋子','#c7b361'],['fur','尾巴','#49534e']]]
 ];
 groups.push(['颈肩',[
  ['neckLen','脖子长度',10,220],['neckWidth','脖子宽度',30,190],['neckDepth','脖子厚度',30,190],
  ['neckZ','颈部前后',-55,55,0,'mm'],['shoulderY','肩膀高低',-50,50,0,'mm'],['deltoid','肩头大小',35,175]]]);
 const free=new Set([...groups[0][1],...groups[3][1],...groups[5][1]].map(row=>row[0]));
 const signed=new Set(['hairX','hairY','hairZ','lean','neckZ','shoulderY']);
 for(const row of groups[0][1])if(row[0]!=='stature'){row[2]=1;row[3]=200}
 for(const row of groups[3][1])if(!signed.has(row[0])){row[2]=1;row[3]=200}
 const fields=groups.flatMap(g=>g[1]);
 const base=Object.fromEntries(fields.map(([id,,a,,v])=>[id,v??(typeof a==='string'?a:100)]));
 const j=resident.joints;
 const surfaces=[];
 resident.root.traverse(o=>{
  if(!o.isMesh)return;
  const geo=o.geometry,{position,ink,normal}=geo.attributes;
  const tex=Object.keys(materials).find(k=>materials[k]===o.material);
  surfaces.push({obj:o,geo,position,ink,normal,tex,node:o.parent.name,p:position.array.slice(),c:ink.array.slice(),n:normal.array.slice()})
 });
 if(I!==5)addNeckAndShoulders(j,surfaces);
 // The render mesh is split at triangle boundaries. Rejoin coincident corners
 // within one rigid part for editing, retaining each corner's normals and UVs.
 const points=[],ids=new Map();
 const keyFor=(node,x,y,z)=>node+':'+[x,y,z].map(a=>Math.round(a*1e6)).join(',');
 let legacyCount;
 for(const s of surfaces){
  if(s.extra&&legacyCount===undefined)legacyCount=points.length;
  const {node,p,tex,c}=s;
  s.ids=[];
  for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2],key=keyFor(node,x,y,z);
   let pt=ids.get(key);
   if(!pt){
    const level=Math.round(y*1000);
    const neck=node==='body'&&(I===5?y>.37&&Math.abs(x)<.107:[388,510,564,570,441,433,466].includes(level));
    const shoulder=node==='body'&&(I===5?y>.28&&Math.abs(x)>.105:level===378)||node.startsWith('arm')&&y>-.025;
    const part=neck?'脖子':shoulder?'肩膀':node==='head'?(tex==='locks'||tex==='plain'&&c[i/3*4]<.8?'发型':'面部'):
      node.startsWith('ear')?'猫耳':node==='body'?'上衣':node==='tail'?'尾巴':
      node.startsWith('wrist')?'手部':node.startsWith('shoe')?'鞋子':tex==='denim'?'长裤':'手臂';
    pt={id:points.length,node,x,y,z,part,s,k:i/3,links:new Set()};
    points.push(pt);ids.set(key,pt)
   }
   s.ids.push(pt.id);
   if(i%9===6){
    const tri=s.ids.slice(-3);
    for(const a of tri)for(const b of tri)if(a!==b)points[a].links.add(b)
   }
  }
 }
 for(const pt of points){
  const pair=pt.node.replace(/-?1$/,m=>m==='1'?'-1':'1');
  pt.mirror=ids.get(keyFor(pair,-pt.x,pt.y,pt.z))?.id;
 }
 const topology=editableTopology(surfaces,points);
 const weight=T.MathUtils.smoothstep;
 const channels=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 const colorKeys=groups[4][1].map(([k])=>k);
 // Tint fabric texels so light colours survive glTF's normalized vertex colours.
 const cloth=['tee','denim'].map((name,i)=>{
  const tex=textures[name],ctx=tex.image.getContext('2d'),{width,height}=tex.image;
  const pixels=ctx.getImageData(0,0,width,height);
  return {key:i?'jeans':'shirt',tex,ctx,pixels,original:pixels.data.slice()}
 });
 function recolor(v){
  const ratios={};
  for(const k of colorKeys){
   const start=channels(base[k]);ratios[k]=channels(v[k]).map((x,i)=>x/start[i])
  }
  for(const {key,tex,ctx,pixels,original} of cloth){
   if(current[key]===v[key])continue;
   const scale=ratios[key];
   for(let i=0;i<original.length;i+=4)for(let q=0;q<3;q++)pixels.data[i+q]=original[i+q]*scale[q];
   ctx.putImageData(pixels,0,0);tex.needsUpdate=true
  }
  for(const {ink,c,tex,node} of surfaces){
   const base={locks:'hair',clog:'shoes'}[tex]||(node==='tail'?'fur':null);
   if(!base&&!node.startsWith('ear')&&node!=='head')continue;
   for(let i=0;i<c.length;i+=4){
    let k=base;
    if(!k){
     const hex=Math.round(c[i]*255)*65536+Math.round(c[i+1]*255)*256+Math.round(c[i+2]*255);
     if([0xa9c6b2,0x738f86,0x95b3a0,0xc0d8c1].includes(hex))k='hair';
     if(hex===0xc9857d)k='inner'
    }
    if(k)for(let q=0;q<3;q++)ink.array[i+q]=min(1,c[i+q]*ratios[k][q])
   }
   ink.needsUpdate=true
  }
 }
 // Rotate the original split normals by the change of each polygon's plane.
 const va=new T.Vector3(),vb=va.clone(),vc=va.clone(),before=va.clone(),after=va.clone(),rot=new T.Quaternion();
 function plane(arr,i,out){
  va.fromArray(arr,i);vb.fromArray(arr,i+3);vc.fromArray(arr,i+6);
  return out.crossVectors(vb.sub(va),vc.sub(va)).normalize()
 }
 const lift=v=>.083*(v.neckLen/100-1)+.129*(v.head-88)/100;
 function shape(v){
  const girth=v.headGirth/100,leg=v.legs/100,torso=v.trunk/100,shoulder=v.shoulder/100;
  const dh=.406*(torso-1),hip=.697*leg;
  resident.setHip(hip,-v.lean*PI/180);
  j.tail.position.y=hip+.016;j.tail.scale.setScalar(v.tail/100);
  const shift=v.neckZ*.001,rise=v.shoulderY*.001,extra=lift(v);
  const neckW=v.neckWidth*.01,neckD=v.neckDepth*.01;
  j.head.position.set(0,.617+dh+extra,.007+shift);j.head.scale.set(.975,1.015,1).multiplyScalar(v.head/100);
  for(const s of [-1,1]){
   j['leg'+s].scale.y=leg;
   j['shoe'+s].scale.set(v.feet/100,1/leg,v.feet/100);
   j['arm'+s].position.set(s*.161*shoulder,.357+dh+rise,0);
   j['arm'+s].scale.set(1,v.arms/100,1);
   const ear=j['ear'+s];ear.scale.setScalar(v.ears/100);
   ear.position.x=s*.125*v.spread/100*girth;
   ear.rotation.y=s*(v.spread-100)*.002
  }
  for(const {geo,position,normal,n,tex,node,p,c,ids} of surfaces){
   for(let k=0;k<position.count;k++){
    const i=3*k,x=p[i],y=p[i+1],z=p[i+2];let X=x,Y=y,Z=z;
    if(node==='head'){
     const lock=tex==='locks'||tex==='plain'&&c[4*k]<.8;
     if(lock){
      const b=weight(z,.085,.155)*(1-weight(abs(x),.096,.151));
      const low=weight(-y,-.03,.138);
      Y+=min(0,y-.108)*b*(v.bangs/100-1)+min(0,y+.006)*low*(1-b)*(v.nape/100-1);
      X*=v.volume/100;Z*=1+(v.volume-100)*.006;
      Y+=max(0,y-.06)*(v.volume-100)*.006
     }else{
      const front=weight(z,-.03,.12);
      X*=v.width/100*(1+weight(-y,.042,.149)*(v.jaw/100-1));
      Y*=v.height/100;
      Y+=min(0,y+.105)*(v.chin/100-1);
      Z+=front*((v.nose-100)*.00022*Math.exp(-((x/.017)**2+((y+.058)/.023)**2))+
        (v.cheeks-100)*.00023*Math.exp(-(((abs(x)-.075)/.052)**2+((y+.058)/.053)**2)))
     }
    }else if(node==='body'){
     Y+=dh*weight(y,0,.326);X*=1+(shoulder-1)*weight(y,.07,.32)*weight(abs(x),.045,.148)
    }else if(node===resident.root.name)Y*=leg;
    else if(tex==='denim'){const f=1+(v.pants/100-1)*(1-weight(y,.48,.689));X*=f;Z*=f}
    const delta=v.mesh?.[ids[k]];
    if(delta){X+=delta[0]*.001;Y+=delta[1]*.001;Z+=delta[2]*.001}
    // Local measurements scale horizontal sections, after applying the hand-tuned offsets.
    if(node==='head'){
     X*=girth;Z*=girth;
     if(points[ids[k]].part==='发型'){
      const size=v.hairScale/100;
      X=X*size*v.hairWidth/100+v.hairX*.001;
      Y=(Y-.075)*size*v.hairHeight/100+.075+v.hairY*.001;
      Z=Z*size*v.hairDepth/100+v.hairZ*.001
     }
    }else if(node==='body'||node===resident.root.name||node.startsWith('leg')){
     const h=node==='body'?y:y-.697;
     const chest=weight(h,.13,.265)*(1-weight(h,.29,.402));
     const waist=weight(h,-.038,.087)*(1-weight(h,.137,.258));
     const hips=weight(h,-.322,-.105)*(1-weight(h,-.045,.086));
     const f=1+((v.chest-100)*chest+(v.waist-100)*waist+(v.hips-100)*hips)/100;
     const pivot=node.startsWith('leg')?-j[node].position.x:0;
     if(I!==5||f!==1){X=pivot+(X-pivot)*f;Z*=f}
    }
    const pt=points[ids[k]];
    if(I===5){
     // Preserve the original mesh and use relative neck adjustments on its own rings.
     if(pt.part==='脖子'){
      const f=weight(y,.37,.49);
      X*=1+(neckW-1)*f;Z=Z*(1+(neckD-1)*f)+shift*f;Y+=extra*f
     }else if(pt.part==='肩膀'){
      if(node==='body')Y+=rise*weight(abs(x),.06,.14);
      else {X*=v.deltoid/100;Z*=v.deltoid/100}
     }
    }else if(pt.part==='脖子'||pt.part==='肩膀'){
     const baseOffset=factory.mesh?.[pt.id]||[0,0,0];
     const dx=((delta?.[0]||0)-baseOffset[0])*.001,dy=((delta?.[1]||0)-baseOffset[1])*.001,dz=((delta?.[2]||0)-baseOffset[2])*.001;
     if(pt.part==='脖子'){
      // Refit the two original neck loops between the jaw socket and a shared collar seam.
      const level=Math.round(y*1000),front=max(0,z/.063);
      const [h,w,d,travel]=({
       570:[.57,1,1,1],564:[.56,1,1,1],510:[.492,.84,.84,.72],
       388:[.451,.715,.72,.19],441:[.43-.014*front,.96,1,0],
       433:[.424-.015*front,1.09,1.13,0],466:[.465,1,1,.15]
      })[level];
      const neckTrack=level>=510?extra:travel*.083*(v.neckLen/100-1);
      const mid=level===510;
      X=x*w*neckW+dx;
      Z=z*d*neckD+shift*travel+dz-(mid?.005:0);
      Y=dh+h+(mid?.42*extra:neckTrack)+dy;
     }else if(node==='body'){
      Y+=(rise+.019)*weight(abs(x),.04,.14);
     }else{
      const out=node==='arm1'?1:-1;
      const blend=weight(y,-.024,.036);
      const depth=v.deltoid/100;
      X=x*depth+dx;
      Z=z*depth+dz;
      Y=((y*(1-blend)+(.033+(y-(I===1?.036:.045))*(I===1?.39:.58)-out*x*.29)*blend)*depth+dy)*100/v.arms;
     }
    }
    if(I===0&&node==='body'&&tex==='plain'&&pt.part==='上衣'&&z>.072&&y>.2){
     // Keep the shirt, tie and lapels against the angled chest instead of floating in front of it.
     const f=weight(y,.204,.421);
     if(z>.12&&y>.305)Z-=f*max(0,z-.075)*.48+.014;else Z-=.002;
    }
    if(I===4&&node==='body'&&tex==='plain'&&pt.part==='上衣'&&z>.1&&y>.18){
     Z-=.012+.013*weight(y,.265,.38)
    }
    position.setXYZ(k,X,Y,Z)
   }
   position.needsUpdate=true;
   for(let i=0;i<p.length;i+=9){
    rot.setFromUnitVectors(plane(p,i,before),plane(position.array,i,after));
    for(let q=i;q<i+9;q+=3)va.fromArray(n,q).applyQuaternion(rot).toArray(normal.array,q)
   }
   normal.needsUpdate=true;geo.computeBoundingSphere()
  }
 }
 let current={...base};
 function apply(next){
  const changed=k=>next[k]!==current[k];
  if(groups[2][1].some(([id])=>changed(id))||changed('iris')){
   for(const state of ['awake','aside','blink','grin','surprise'])resident.face(state,next)
  }
  const colored=colorKeys.some(changed);if(colored)recolor(next);
  const shaped=changed('mesh')||[0,1,3,5].some(i=>groups[i][1].some(([id])=>changed(id)));
  if(shaped)shape(next);
  // Neutral crown, excluding ears, accessory hair and the gap below the soles.
  // Reference offsets stay fixed while grooming, so moving the hair won't resize the body.
  if(shaped||changed('stature')){
   const crown=[.232448593,.218655109,.234703988,.246168211,.247751907,.234703988][I];
   const h=.697*next.legs/100+j.head.position.y+crown*j.head.scale.y-.009;
   resident.root.scale.setScalar(next.stature/(100*h));
  }
  topology.apply(next,shaped||colored);
  current={...next}
 }
 function validate(obj){
  if(!obj?.values)throw Error();
  if(I===5&&obj.format==='yunagi-203-v1')obj={format:'five-v2-5',hands:1,ears:1,values:{...base,...obj.values}};
  if(obj.format!=='five-v2-'+I)throw Error();
  const result={};
  for(const [id,,a,b] of fields){
   const value=Object.hasOwn(obj.values,id)?obj.values[id]:base[id];
   if(typeof a==='string'?!(typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)):
      free.has(id)?!(Number.isFinite(value)&&Number.isFinite(Math.fround(value))&&(signed.has(id)||value>0&&Number.isFinite(Math.fround(100/value)))):
      !(Number.isInteger(value)&&value>=a&&value<=b))throw Error();
   result[id]=value
  }
  // Older saves number their inserted vertices immediately after the old base points.
  const oldYani=I===5&&obj.yaniParts!==2;
  const oldHands=oldYani||obj.hands!==1;
  const upgrade=obj.values.neckLen===undefined;
  // The earlier ears contained ten points each. Other parts keep their edits,
  // including added IDs and collapses from either version of the neck geometry.
  const oldEars=oldYani||obj.ears!==1;
  const oldIds=[],earCounts={};
  for(const p of points){
   if(upgrade&&p.id>=legacyCount)break;
   if(oldEars&&p.part==='猫耳'){
    earCounts[p.node]=(earCounts[p.node]||0)+1;
    if(earCounts[p.node]>(oldYani&&p.node==="ear-1"?37:10))continue
   }
   oldIds.push(p.id)
  }
  const skipped=new Set(),from=oldIds.length;
  const moved=new Map();
  const remap=id=>moved.get(id)??(id>=from?id+points.length-from:oldIds[id]);
  const replaced=id=>skipped.has(id)||id<from&&(
    oldHands&&points[oldIds[id]]?.part==='手部'||oldEars&&points[oldIds[id]]?.part==='猫耳');
  let count=points.length;
  const refine=I===1||I===5;
  if(obj.values.topology!==undefined||refine){
   const ops=[];
   let next=from,kept=points.length;
   for(const op of obj.values.topology??[]){
    if(!Array.isArray(op))throw Error();
    if(op[0]===0){
     const id=next++;
     if(oldHands&&surfaces[op[1]]?.node.startsWith('wrist')||oldEars&&surfaces[op[1]]?.node.startsWith('ear')){skipped.add(id);continue}
     moved.set(id,kept++);ops.push(op)
    }else if(op[0]===2&&op.length===4&&refine){
     moved.set(next++,kept++);ops.push([2,remap(op[1]),remap(op[2]),op[3]])
    }else if(op[0]===1&&op.length===3){
     if(!replaced(op[1])&&!replaced(op[2]))ops.push([1,remap(op[1]),remap(op[2])])
    }else throw Error()
   }
   if(refine&&!ops.some(op=>op[0]===2)){
    ops.push(...outfitLoops(surfaces,points,topology.compile(ops).tables))
   }
   count+=topology.compile(ops).additions.length;
   if(ops.length)result.topology=ops
  }
  const offsets=obj.values.mesh;
  if(offsets!==undefined){
   if(!offsets||Array.isArray(offsets)||typeof offsets!=='object')throw Error();
   const edits={};
   for(const [id,v] of Object.entries(offsets)){
    if(replaced(+id))continue;
    if(!/^([1-9][0-9]*|0)$/.test(id)||remap(+id)>=count||!Array.isArray(v)||v.length!==3||
      !v.every(x=>Number.isFinite(x)&&abs(x)<=200))throw Error();

    if(v.some(Boolean))edits[remap(+id)]=v.slice()
   }
   if(Object.keys(edits).length)result.mesh=edits
  }
  return result
 }
 // Geometry is authored at base proportions. Reset and comparison use the chosen preset.
 const factory={"head": 88, "shoulder": 85, "trunk": 107, "legs": 117, "pants": 118, "arms": 114, "feet": 93, "width": 91, "height": 103, "jaw": 113, "chin": 101, "nose": 145, "cheeks": 50, "eyeW": 118, "eyeH": 112, "spacing": 2, "eyeY": -1, "browY": -1, "mouthW": 127, "mouthY": 1, "cheek": 118, "bangs": 109, "nape": 117, "volume": 96, "ears": 114, "spread": 80, "lean": -7, "tail": 143, "hair": "#a9c6b2", "inner": "#c9857d", "iris": "#d9843d", "shirt": "#f1f1d5", "jeans": "#56697a", "shoes": "#c7b361", "fur": "#84c2a3", "mesh": {"80": [10.5, 5.1, 3.2], "85": [0, 0, 4], "90": [-10.5, 5.1, 3.2], "91": [12.3, 6.6, 2.3], "96": [0, 0, 1], "101": [-12.3, 6.6, 2.3], "102": [11.3, 8.3, 3.4], "107": [0, -3, 0], "112": [-11.3, 8.3, 3.4], "113": [11.9, 7.5, 2.9], "118": [0, 2, -2], "123": [-11.9, 7.5, 2.9], "124": [13, 8.5, 5.2], "134": [-13, 8.5, 5.2], "135": [8.6, 6.9, 4.4], "145": [-8.6, 6.9, 4.4], "146": [5.1, 4.9, 3.2], "156": [-5.1, 4.9, 3.2], "177": [-6.1, 0.7, 2], "179": [6.1, 0.7, 2], "180": [-7.5, 1.2, 2.7], "182": [7.5, 1.2, 2.7], "183": [-8.5, 0.9, 2.6], "185": [8.5, 0.9, 2.6], "186": [-7, 1.9, 3.1], "188": [7, 1.9, 3.1], "189": [-6.2, 4.3, 2.2], "191": [6.2, 4.3, 2.2], "192": [-6, 4, 0], "194": [6, 4, 0], "195": [0, 8, 0], "197": [0, 8, 0], "198": [0, 5, 0], "199": [0, 3, 0], "200": [0, 5, 0], "318": [0.8, 0, 0], "319": [-4.9, -2.9, 0.1], "320": [1.6, -15.2, 0.3], "330": [5.4, -9, 0.4], "353": [8.5, -2.6, 1.8], "374": [4.9, -2.9, 0.1], "375": [-0.8, 0, 0], "377": [-1.6, -15.2, 0.3], "387": [-5.4, -9, 0.4], "410": [-8.5, -2.6, 1.8], "496": [0.3, 3.1, 9.9], "505": [0.3, 3.5, 11.8], "506": [0.8, 6.1, 11.4], "514": [0.4, 3.5, 7.5], "515": [1, 8.1, 16.2], "516": [0.7, 5.4, 10.2], "524": [0.5, 4.2, 10.2], "525": [0, 10.1, 13], "526": [-0.5, 4.2, 10.2], "534": [-0.7, 5.4, 10.2], "535": [-1, 8.1, 16.2], "536": [-0.4, 3.5, 7.5], "544": [-0.8, 6.1, 11.4], "545": [-0.3, 3.5, 11.8], "554": [-0.3, 3.1, 9.9], "558": [-2.2, -13.8, -3.4], "560": [-18.4, -5.5, -3.7], "562": [-4.2, -1.2, 10.8], "563": [-5.5, -1.1, 4], "565": [-3.7, 8.3, 2.5], "566": [-0.2, -8.9, -3.4], "567": [-0.2, 0.4, -1], "568": [1.6, 0.6, -4.5], "569": [-1.7, 10, -0.1], "570": [-1.9, 8, -2.9], "571": [-3.1, 12.8, -0.9], "572": [-7.9, 18.2, -1.2], "573": [-10.4, 25.8, -1.7], "574": [2.2, 3.3, 4.8], "575": [-5, -2.3, 2], "576": [3, -12.3, -6.7], "578": [-0.7, 5.8, 3.9], "579": [-3.3, -0.7, 2.4], "580": [6.3, -15.3, -5.8], "582": [-1.3, 4.5, 2.2], "584": [12.6, -19.8, -3], "585": [-1.7, -3.3, -5.8], "586": [-6.7, -8.9, -3.6], "587": [-1.4, -7.3, 8.1], "588": [14.7, 4.5, 4.3], "589": [-10.1, 11, 19.2], "590": [33.7, -12, -9.1], "591": [2.3, -4.6, 15.7], "592": [-1.7, -3.4, -3.2], "593": [-5.2, -37.9, -0.6], "596": [20.5, -41.4, -18.1], "597": [3.9, 4.6, 8], "601": [-1.1, 1.3, 0.1], "605": [9.1, -7.2, 7.2], "607": [13.1, -7.9, -0.7], "609": [1.5, -11.6, -3.4], "611": [0.5, -9.1, 0.9], "617": [2.7, -8.8, 7.7], "619": [-5.9, -16, 6.5], "621": [-5.3, -14.9, -1.9], "623": [-3.6, -4.1, -11.3], "626": [0.8, -0.5, 8.5], "627": [9, -0.4, 1.7], "628": [8.8, -1.7, 1.6], "629": [2.2, -13.8, -3.4], "631": [0.2, -8.9, -3.4], "632": [0.2, 0.4, -1], "634": [3.7, 8.3, 2.5], "635": [4.2, -1.2, 10.8], "636": [5.5, -1.1, 4], "637": [18.4, -5.5, -3.7], "639": [-1.6, 0.6, -4.5], "640": [7.9, 18.2, -1.2], "641": [3.1, 12.8, -0.9], "642": [1.9, 8, -2.9], "643": [1.7, 10, -0.1], "644": [10.4, 25.8, -1.7], "647": [-3, -12.3, -6.7], "651": [-6.3, -15.3, -5.8], "655": [-12.6, -19.8, -3], "657": [6.7, -8.9, -3.6], "658": [1.4, -7.3, 8.1], "659": [-14.7, 4.5, 4.3], "660": [10.1, 11, 19.2], "661": [-34.6, -14.3, 1.7], "662": [7, 0.3, -25.9], "663": [-5.9, -19.5, 44.6], "664": [1.9, -36, 2.2], "667": [-16.1, -40.3, -23.4], "668": [-2.8, 7.5, 8.1], "672": [-13.1, -7.9, -0.7], "674": [-9.1, -7.2, 7.2], "678": [1.1, 1.3, 0.1], "680": [-1.5, -11.6, -3.4], "681": [5.3, -14.9, -1.9], "682": [-0.5, -9.1, 0.9], "686": [5.9, -16, 6.5], "688": [-2.7, -8.8, 7.7], "694": [3.6, -4.1, -11.3], "695": [-8.8, -1.7, 1.6], "696": [-9, -0.4, 1.7], "697": [-0.8, -0.5, 8.5], "700": [-6.4, -0.1, 0.4], "701": [-7.7, -21.2, -17.8], "702": [0, 42.5, -21.7], "703": [0, -33.1, 22.4], "704": [6.1, -9.9, -23.2], "705": [-4.4, -0.9, -11], "706": [20.1, 19.8, 3.9], "708": [-10, -1.7, 4.5], "710": [11.6, 3.4, -4.6], "712": [9.2, 17.4, -13.7], "713": [0, 33, -13.2], "715": [18.7, -6.2, -3.4], "716": [0.9, -19.5, -3.1], "717": [-19.2, -10.1, -18.6], "718": [-21.5, -5.4, -1.1], "719": [8.8, -1.7, -5.4], "720": [-22.1, -3.4, 10.1], "721": [-14.6, -3.7, -3.8], "731": [0, -25.4, -11.1], "732": [0, 14.7, -13.6], "733": [-9.5, -19.9, -18.2], "734": [-21.6, 1.2, -13.7], "735": [-9.8, -17.4, 1.8], "736": [-21, 15.7, -6.5], "737": [-11.2, -13, 14.5], "738": [-17.2, 14, 20.9], "739": [0, 0.4, 12.8], "740": [0, 16.5, 20.5], "741": [11.2, -13, 14.5], "742": [17.2, 14, 20.9], "743": [9.8, -17.4, 1.8], "744": [21, 15.7, -6.5], "745": [9.5, -19.9, -18.2], "746": [21.6, 1.2, -13.7], "747": [0, -7.5, -9.7], "748": [0.7, -17.9, -23.3], "750": [0.5, -24.3, 22.6], "751": [0, 1.7, 17.2], "752": [-0.5, -24.3, 22.6], "754": [-0.7, -17.9, -23.3], "777": [22.9, 1, 22.1], "778": [51.8, -4.3, -12.5], "779": [0.6, 0.6, -22.6], "783": [-37.3, 2.2, 2.5], "785": [3.6, 1.4, -9.8], "786": [21.8, 4, 47], "787": [-34, 3.9, 16.7], "827": [-41.9, -1.9, 25.2], "828": [-0.6, 0.6, -22.6], "829": [-42.2, -3.3, 5.1], "833": [20.6, 0, 0.9], "835": [15, 0.6, 4.8], "836": [-40.3, 1.2, 46], "837": [14.4, 6.5, 14.4], "882": [0, 38.4, -19.5], "888": [0, 15.6, 41.4]}};
 const sourcePoints=[["head", -0.15299999713897705, -0.010999999940395355, 4.7066951083252206e-05, [10.5, 5.1, 3.2]], ["head", 0, -0.010999999940395355, 0.14859405159950256, [0, 0, 4]], ["head", 0.15299999713897705, -0.010999999940395355, 4.7066951083252206e-05, [-10.5, 5.1, 3.2]], ["head", -0.14900000393390656, -0.03799999877810478, 0.0013279212871566415, [12.3, 6.6, 2.3]], ["head", 0, -0.03799999877810478, 0.15902453660964966, [0, 0, 1]], ["head", 0.14900000393390656, -0.03799999877810478, 0.0013279212871566415, [-12.3, 6.6, 2.3]], ["head", -0.14000000059604645, -0.057999998331069946, 0.005704842042177916, [11.3, 8.3, 3.4]], ["head", 0, -0.057999998331069946, 0.16719204187393188, [0, -3, 0]], ["head", 0.14000000059604645, -0.057999998331069946, 0.005704842042177916, [-11.3, 8.3, 3.4]], ["head", -0.12800000607967377, -0.07500000298023224, 0.013903075829148293, [11.9, 7.5, 2.9]], ["head", 0, -0.07500000298023224, 0.14912892878055573, [0, 2, -2]], ["head", 0.12800000607967377, -0.07500000298023224, 0.013903075829148293, [-11.9, 7.5, 2.9]], ["head", -0.10499999672174454, -0.09700000286102295, 0.026598423719406128, [13, 8.5, 5.2]], ["head", 0.10499999672174454, -0.09700000286102295, 0.026598423719406128, [-13, 8.5, 5.2]], ["head", -0.07800000160932541, -0.11999999731779099, 0.04808655381202698, [8.6, 6.9, 4.4]], ["head", 0.07800000160932541, -0.11999999731779099, 0.04808655381202698, [-8.6, 6.9, 4.4]], ["head", -0.04600000008940697, -0.14000000059604645, 0.06600312143564224, [5.1, 4.9, 3.2]], ["head", 0.04600000008940697, -0.14000000059604645, 0.06600312143564224, [-5.1, 4.9, 3.2]], ["head", 0.1025099977850914, -0.010999999940395355, -0.09989999979734421, [-6.1, 0.7, 2]], ["head", -0.1025099977850914, -0.010999999940395355, -0.09989999979734421, [6.1, 0.7, 2]], ["head", 0.09983000159263611, -0.03799999877810478, -0.08854000270366669, [-7.5, 1.2, 2.7]], ["head", -0.09983000159263611, -0.03799999877810478, -0.08854000270366669, [7.5, 1.2, 2.7]], ["head", 0.09380000084638596, -0.057999998331069946, -0.07565999776124954, [-8.5, 0.9, 2.6]], ["head", -0.09380000084638596, -0.057999998331069946, -0.07565999776124954, [8.5, 0.9, 2.6]], ["head", 0.08575999736785889, -0.07500000298023224, -0.0587799996137619, [-7, 1.9, 3.1]], ["head", -0.08575999736785889, -0.07500000298023224, -0.0587799996137619, [7, 1.9, 3.1]], ["head", 0.07034999877214432, -0.09700000286102295, -0.03393999859690666, [-6.2, 4.3, 2.2]], ["head", -0.07034999877214432, -0.09700000286102295, -0.03393999859690666, [6.2, 4.3, 2.2]], ["head", 0.05226000025868416, -0.11999999731779099, 0.004339999984949827, [-6, 4, 0]], ["head", -0.05226000025868416, -0.11999999731779099, 0.004339999984949827, [6, 4, 0]], ["head", 0.030820000916719437, -0.14000000059604645, 0.028999999165534973, [0, 8, 0]], ["head", -0.030820000916719437, -0.14000000059604645, 0.028999999165534973, [0, 8, 0]], ["head", 0.01071999967098236, -0.1550000011920929, 0.07942000031471252, [0, 5, 0]], ["head", 0, -0.1550000011920929, 0.07500000298023224, [0, 3, 0]], ["head", -0.01071999967098236, -0.1550000011920929, 0.07942000031471252, [0, 5, 0]], ["head", -0.13927224278450012, -0.054999999701976776, 0.13823029398918152, [0.8, 0, 0]], ["head", -0.1133919358253479, -0.054999999701976776, 0.14002180099487305, [-4.9, -2.9, 0.1]], ["head", -0.0989999994635582, -0.10199999809265137, 0.14499999582767487, [1.6, -15.2, 0.3]], ["head", -0.10199999809265137, -0.14900000393390656, 0.10499999672174454, [5.4, -9, 0.4]], ["head", -0.21378502249717712, -0.04600000008940697, -0.04769504442811012, [8.5, -2.6, 1.8]], ["head", 0.1133919358253479, -0.054999999701976776, 0.14002180099487305, [4.9, -2.9, 0.1]], ["head", 0.13927224278450012, -0.054999999701976776, 0.13823029398918152, [-0.8, 0, 0]], ["head", 0.0989999994635582, -0.10199999809265137, 0.14499999582767487, [-1.6, -15.2, 0.3]], ["head", 0.10199999809265137, -0.14900000393390656, 0.10499999672174454, [-5.4, -9, 0.4]], ["head", 0.21378502249717712, -0.04600000008940697, -0.04769504442811012, [-8.5, -2.6, 1.8]], ["head", 0.13324952125549316, -0.07100000232458115, -0.1743851602077484, [0.3, 3.1, 9.9]], ["head", 0.12890256941318512, -0.07100000232458115, -0.18362483382225037, [0.3, 3.5, 11.8]], ["head", 0.07562904059886932, -0.07100000232458115, -0.2099863886833191, [0.8, 6.1, 11.4]], ["head", 0.11870929598808289, -0.07100000232458115, -0.18572388589382172, [0.4, 3.5, 7.5]], ["head", 0.06836485117673874, -0.07100000232458115, -0.2173219472169876, [1, 8.1, 16.2]], ["head", 0.00934975128620863, -0.07100000232458115, -0.22440838813781738, [0.7, 5.4, 10.2]], ["head", 0.057999998331069946, -0.07100000232458115, -0.2160000056028366, [0.5, 4.2, 10.2]], ["head", 2.510525915450696e-17, -0.07100000232458115, -0.2290000021457672, [0, 10.1, 13]], ["head", -0.057999998331069946, -0.07100000232458115, -0.2160000056028366, [-0.5, 4.2, 10.2]], ["head", -0.00934975128620863, -0.07100000232458115, -0.22440838813781738, [-0.7, 5.4, 10.2]], ["head", -0.06836485117673874, -0.07100000232458115, -0.2173219472169876, [-1, 8.1, 16.2]], ["head", -0.11870929598808289, -0.07100000232458115, -0.18572388589382172, [-0.4, 3.5, 7.5]], ["head", -0.07562904059886932, -0.07100000232458115, -0.2099863886833191, [-0.8, 6.1, 11.4]], ["head", -0.12890256941318512, -0.07100000232458115, -0.18362483382225037, [-0.3, 3.5, 11.8]], ["head", -0.13324952125549316, -0.07100000232458115, -0.1743851602077484, [-0.3, 3.1, 9.9]], ["wrist-1", 0, 0.017999999225139618, 0.03099999949336052, [-2.2, -13.8, -3.4]], ["wrist-1", 0.02377641201019287, 0.017999999225139618, 0.00957952719181776, [-18.4, -5.5, -3.7]], ["wrist-1", 0.014694631099700928, 0.017999999225139618, -0.025079526007175446, [-4.2, -1.2, 10.8]], ["wrist-1", 0.015282416716217995, -0.03799999877810478, -0.03397871553897858, [-5.5, -1.1, 4]], ["wrist-1", -0.015282416716217995, -0.03799999877810478, -0.03397871553897858, [-3.7, 8.3, 2.5]], ["wrist-1", -0.02377641201019287, 0.017999999225139618, 0.00957952719181776, [-0.2, -8.9, -3.4]], ["wrist-1", -0.02472746931016445, -0.03799999877810478, 0.01297871395945549, [-0.2, 0.4, -1]], ["wrist-1", 0, -0.07800000160932541, 0.03400000184774399, [1.6, 0.6, -4.5]], ["wrist-1", 0.017119016498327255, -0.07800000160932541, 0.010506577789783478, [-1.7, 10, -0.1]], ["wrist-1", 0.010580134578049183, -0.07800000160932541, -0.027506578713655472, [-1.9, 8, -2.9]], ["wrist-1", -0.010580134578049183, -0.07800000160932541, -0.027506578713655472, [-3.1, 12.8, -0.9]], ["wrist-1", -0.017119016498327255, -0.07800000160932541, 0.010506577789783478, [-7.9, 18.2, -1.2]], ["wrist-1", 0, -0.10199999809265137, 0.008999999612569809, [-10.4, 25.8, -1.7]], ["wrist-1", -0.017000000923871994, -0.0689999982714653, -0.03099999949336052, [2.2, 3.3, 4.8]], ["wrist-1", 0.01600000075995922, -0.06800000369548798, -0.03099999949336052, [-5, -2.3, 2]], ["wrist-1", 0, -0.11599999666213989, -0.020999999716877937, [3, -12.3, -6.7]], ["wrist-1", -0.017000000923871994, -0.0689999982714653, -0.009999999776482582, [-0.7, 5.8, 3.9]], ["wrist-1", 0.01600000075995922, -0.06800000369548798, -0.009999999776482582, [-3.3, -0.7, 2.4]], ["wrist-1", 0, -0.11299999803304672, 0, [6.3, -15.3, -5.8]], ["wrist-1", -0.017000000923871994, -0.0689999982714653, 0.010999999940395355, [-1.3, 4.5, 2.2]], ["wrist-1", 0, -0.10999999940395355, 0.020999999716877937, [12.6, -19.8, -3]], ["wrist-1", 0.007000000216066837, -0.0729999989271164, 0.035999998450279236, [-1.7, -3.3, -5.8]], ["wrist-1", 0.024000000208616257, -0.014000000432133675, 0.01899999938905239, [-6.7, -8.9, -3.6]], ["wrist-1", 0.0430000014603138, -0.06300000101327896, 0.03099999949336052, [-1.4, -7.3, 8.1]], ["wrist-1", -0.017000000923871994, -0.0430000014603138, 0.03799999877810478, [14.7, 4.5, 4.3]], ["wrist-1", 0.026000000536441803, -0.041999999433755875, -0.014999999664723873, [-10.1, 11, 19.2]], ["elbow-1", -0.03525477647781372, -0.006000000052154064, 0.039455559104681015, [33.7, -12, -9.1]], ["elbow-1", -0.030912091955542564, -0.006000000052154064, -0.037265218794345856, [2.3, -4.6, 15.7]], ["elbow-1", -0.020303282886743546, -0.1547195464372635, 0.03652776777744293, [-1.7, -3.4, -3.2]], ["elbow-1", 0.02205861732363701, 0.023000000044703484, -0.03789018094539642, [-5.2, -37.9, -0.6]], ["elbow-1", 0.013097529299557209, 0.023000000044703484, 0.035155825316905975, [20.5, -41.4, -18.1]], ["elbow-1", -0.019030462950468063, -0.15391109883785248, -0.03385244682431221, [3.9, 4.6, 8]], ["arm-1", 0.0370912030339241, -0.2409999966621399, 0.012051662430167198, [-1.1, 1.3, 0.1]], ["arm-1", -0.022923624143004417, -0.2409999966621399, -0.03155166283249855, [9.1, -7.2, 7.2]], ["arm-1", -0.0370912030339241, -0.2409999966621399, 0.012051662430167198, [13.1, -7.9, -0.7]], ["arm-1", 0, 0.035999998450279236, 0.06400000303983688, [1.5, -11.6, -3.4]], ["arm-1", 0, 0.054999999701976776, 0, [0.5, -9.1, 0.9]], ["arm-1", 6.368163269483403e-18, 0.035999998450279236, -0.06400000303983688, [2.7, -8.8, 7.7]], ["arm-1", -0.04503332078456879, 0.035999998450279236, -0.03200000151991844, [-5.9, -16, 6.5]], ["arm-1", -0.04503332078456879, 0.035999998450279236, 0.03200000151991844, [-5.3, -14.9, -1.9]], ["arm-1", 0, -0.017999999225139618, 0.0860000029206276, [-3.6, -4.1, -11.3]], ["arm-1", 9.552245317815411e-18, -0.017999999225139618, -0.0860000029206276, [0.8, -0.5, 8.5]], ["arm-1", -0.06754998117685318, -0.017999999225139618, -0.0430000014603138, [9, -0.4, 1.7]], ["arm-1", -0.06754998117685318, -0.017999999225139618, 0.0430000014603138, [8.8, -1.7, 1.6]], ["wrist1", 0, 0.017999999225139618, 0.03099999949336052, [2.2, -13.8, -3.4]], ["wrist1", 0.02377641201019287, 0.017999999225139618, 0.00957952719181776, [0.2, -8.9, -3.4]], ["wrist1", 0.02472746931016445, -0.03799999877810478, 0.01297871395945549, [0.2, 0.4, -1]], ["wrist1", 0.015282416716217995, -0.03799999877810478, -0.03397871553897858, [3.7, 8.3, 2.5]], ["wrist1", -0.014694631099700928, 0.017999999225139618, -0.025079526007175446, [4.2, -1.2, 10.8]], ["wrist1", -0.015282416716217995, -0.03799999877810478, -0.03397871553897858, [5.5, -1.1, 4]], ["wrist1", -0.02377641201019287, 0.017999999225139618, 0.00957952719181776, [18.4, -5.5, -3.7]], ["wrist1", 0, -0.07800000160932541, 0.03400000184774399, [-1.6, 0.6, -4.5]], ["wrist1", 0.017119016498327255, -0.07800000160932541, 0.010506577789783478, [7.9, 18.2, -1.2]], ["wrist1", 0.010580134578049183, -0.07800000160932541, -0.027506578713655472, [3.1, 12.8, -0.9]], ["wrist1", -0.010580134578049183, -0.07800000160932541, -0.027506578713655472, [1.9, 8, -2.9]], ["wrist1", -0.017119016498327255, -0.07800000160932541, 0.010506577789783478, [1.7, 10, -0.1]], ["wrist1", 0, -0.10199999809265137, 0.008999999612569809, [10.4, 25.8, -1.7]], ["wrist1", 0, -0.11599999666213989, -0.020999999716877937, [-3, -12.3, -6.7]], ["wrist1", 0, -0.11299999803304672, 0, [-6.3, -15.3, -5.8]], ["wrist1", 0, -0.10999999940395355, 0.020999999716877937, [-12.6, -19.8, -3]], ["wrist1", -0.024000000208616257, -0.014000000432133675, 0.01899999938905239, [6.7, -8.9, -3.6]], ["wrist1", -0.0430000014603138, -0.06300000101327896, 0.03099999949336052, [1.4, -7.3, 8.1]], ["wrist1", 0.017000000923871994, -0.0430000014603138, 0.03799999877810478, [-14.7, 4.5, 4.3]], ["wrist1", -0.026000000536441803, -0.041999999433755875, -0.014999999664723873, [10.1, 11, 19.2]], ["elbow1", 0.03506677970290184, -0.006000000052154064, 0.039455559104681015, [-34.6, -14.3, 1.7]], ["elbow1", 0.019617252051830292, -0.1545284390449524, 0.03652776777744293, [7, 0.3, -25.9]], ["elbow1", 0.03071238473057747, -0.006000000052154064, -0.037265218794345856, [-5.9, -19.5, 44.6]], ["elbow1", -0.02217954210937023, 0.023000000044703484, -0.03789018094539642, [1.9, -36, 2.2]], ["elbow1", -0.013241496868431568, 0.023000000044703484, 0.035155825316905975, [-16.1, -40.3, -23.4]], ["elbow1", 0.018346790224313736, -0.15371021628379822, -0.03385244682431221, [-2.8, 7.5, 8.1]], ["arm1", 0.0370912030339241, -0.2409999966621399, 0.012051662430167198, [-13.1, -7.9, -0.7]], ["arm1", 0.022923624143004417, -0.2409999966621399, -0.03155166283249855, [-9.1, -7.2, 7.2]], ["arm1", -0.0370912030339241, -0.2409999966621399, 0.012051662430167198, [1.1, 1.3, 0.1]], ["arm1", 0, 0.035999998450279236, 0.06400000303983688, [-1.5, -11.6, -3.4]], ["arm1", 0.04503332078456879, 0.035999998450279236, 0.03200000151991844, [5.3, -14.9, -1.9]], ["arm1", 0, 0.054999999701976776, 0, [-0.5, -9.1, 0.9]], ["arm1", 0.04503332078456879, 0.035999998450279236, -0.03200000151991844, [5.9, -16, 6.5]], ["arm1", 6.368163269483403e-18, 0.035999998450279236, -0.06400000303983688, [-2.7, -8.8, 7.7]], ["arm1", 0, -0.017999999225139618, 0.0860000029206276, [3.6, -4.1, -11.3]], ["arm1", 0.06754998117685318, -0.017999999225139618, 0.0430000014603138, [-8.8, -1.7, 1.6]], ["arm1", 0.06754998117685318, -0.017999999225139618, -0.0430000014603138, [-9, -0.4, 1.7]], ["arm1", 9.552245317815411e-18, -0.017999999225139618, -0.0860000029206276, [-0.8, -0.5, 8.5]], ["body", -0.14525054395198822, 0.40700000524520874, 0, [-6.4, -0.1, 0.4]], ["body", -0.14494116604328156, 0.32100000977516174, 0.11593399941921234, [-7.7, -21.2, -17.8]], ["body", 0, 0.42500001192092896, 0, [0, 42.5, -21.7]], ["body", 0, 0.3440000116825104, 0.1289999932050705, [0, -33.1, 22.4]], ["body", -0.14202475547790527, 0.18400000035762787, 0.10596472024917603, [6.1, -9.9, -23.2]], ["body", -0.00028735000523738563, 0.18400000035762787, 0.10596472024917603, [-4.4, -0.9, -11]], ["body", -0.20065265893936157, -0.03468850255012512, 0.08998995274305344, [20.1, 19.8, 3.9]], ["body", -0.14876170456409454, 0.32100000977516174, -0.08495926111936569, [-10, -1.7, 4.5]], ["body", -0.14673329889774323, 0.18400000035762787, -0.09168889373540878, [11.6, 3.4, -4.6]], ["body", -0.19805149734020233, -0.03453698009252548, -0.0957728698849678, [9.2, 17.4, -13.7]], ["body", 0, -0.017999999225139618, -0.13899999856948853, [0, 33, -13.2]], ["body", 0.14491558074951172, 0.40700000524520874, 0, [18.7, -6.2, -3.4]], ["body", 0.14452409744262695, 0.32100000977516174, 0.11593399941921234, [0.9, -19.5, -3.1]], ["body", 0.14145004749298096, 0.18400000035762787, 0.10596472024917603, [-19.2, -10.1, -18.6]], ["body", 0.20031440258026123, -0.011331199668347836, 0.08998995274305344, [-21.5, -5.4, -1.1]], ["body", 0.14834463596343994, 0.32100000977516174, -0.08495926111936569, [8.8, -1.7, -5.4]], ["body", 0.1461586058139801, 0.18400000035762787, -0.09168889373540878, [-22.1, -3.4, 10.1]], ["body", 0.19771334528923035, -0.011482718400657177, -0.0957728698849678, [-14.6, -3.7, -3.8]], ["body", 0, 0.44999998807907104, 0.0560000017285347, [0, -25.4, -11.1]], ["body", 0, 0.3709999918937683, 0.10599999874830246, [0, 14.7, -13.6]], ["body", 0.036769554018974304, 0.44999998807907104, 0.03959798067808151, [-9.5, -19.9, -18.2]], ["body", 0.06858935952186584, 0.39399999380111694, 0.07495331764221191, [-21.6, 1.2, -13.7]], ["body", 0.052000001072883606, 0.44999998807907104, 3.429011054889572e-18, [-9.8, -17.4, 1.8]], ["body", 0.09700000286102295, 0.41600000858306885, 6.490628186352492e-18, [-21, 15.7, -6.5]], ["body", 0.036769554018974304, 0.44999998807907104, -0.03959798067808151, [-11.2, -13, 14.5]], ["body", 0.06858935952186584, 0.41600000858306885, -0.07495331764221191, [-17.2, 14, 20.9]], ["body", 6.368163269483403e-18, 0.44999998807907104, -0.0560000017285347, [0, 0.4, 12.8]], ["body", 1.1879073775244414e-17, 0.41600000858306885, -0.10599999874830246, [0, 16.5, 20.5]], ["body", -0.036769554018974304, 0.44999998807907104, -0.03959798067808151, [11.2, -13, 14.5]], ["body", -0.06858935952186584, 0.41600000858306885, -0.07495331764221191, [17.2, 14, 20.9]], ["body", -0.052000001072883606, 0.44999998807907104, -1.0287033164668716e-17, [9.8, -17.4, 1.8]], ["body", -0.09700000286102295, 0.41600000858306885, -1.9471884559057475e-17, [21, 15.7, -6.5]], ["body", -0.036769554018974304, 0.44999998807907104, 0.03959798067808151, [9.5, -19.9, -18.2]], ["body", -0.06858935952186584, 0.39399999380111694, 0.07495331764221191, [21.6, 1.2, -13.7]], ["body", 0, 0.3580000102519989, 0.11659999936819077, [0, -7.5, -9.7]], ["body", 0.07544829696416855, 0.38100001215934753, 0.08244865387678146, [0.7, -17.9, -23.3]], ["body", 0.07544829696416855, 0.40299999713897705, -0.08244865387678146, [0.5, -24.3, 22.6]], ["body", 1.3066981235486916e-17, 0.40299999713897705, -0.11659999936819077, [0, 1.7, 17.2]], ["body", -0.07544829696416855, 0.40299999713897705, -0.08244865387678146, [-0.5, -24.3, 22.6]], ["body", -0.07544829696416855, 0.38100001215934753, 0.08244865387678146, [-0.7, -17.9, -23.3]], ["leg-1", -0.08399999886751175, 0.4146556854248047, -0.08139203488826752, [22.9, 1, 22.1]], ["leg-1", -0.08399999886751175, 0.41232356429100037, 0.08499254286289215, [51.8, -4.3, -12.5]], ["leg-1", -0.07800000160932541, 0.6899999976158142, -0.0954844057559967, [0.6, 0.6, -22.6]], ["leg-1", 0.08299999684095383, 0.4091775417327881, -0.08139203488826752, [-37.3, 2.2, 2.5]], ["leg-1", 0.08299999684095383, 0.4059165120124817, 0.08499254286289215, [3.6, 1.4, -9.8]], ["leg-1", -0.08399999886751175, 0.3783514201641083, -0.10072895884513855, [21.8, 4, 47]], ["leg-1", 0.08299999684095383, 0.3716377913951874, -0.10072895884513855, [-34, 3.9, 16.7]], ["leg1", 0.08399999886751175, 0.41346609592437744, -0.08139203488826752, [-41.9, -1.9, 25.2]], ["leg1", 0.07800000160932541, 0.6899999976158142, -0.0954844057559967, [-0.6, 0.6, -22.6]], ["leg1", 0.08399999886751175, 0.41112884879112244, 0.08499254286289215, [-42.2, -3.3, 5.1]], ["leg1", -0.08299999684095383, 0.40844815969467163, -0.08139203488826752, [20.6, 0, 0.9]], ["leg1", -0.08299999684095383, 0.4051463007926941, 0.08499254286289215, [15, 0.6, 4.8]], ["leg1", 0.08399999886751175, 0.3768564462661743, -0.10072895884513855, [-40.3, 1.2, 46]], ["leg1", -0.08299999684095383, 0.3710141181945801, -0.10072895884513855, [14.4, 6.5, 14.4]], ["\u4f50\u85e4\u96c5\u5c3c\u5b50", 0, 0.5849999785423279, 0.10700000077486038, [0, 38.4, -19.5]], ["\u4f50\u85e4\u96c5\u5c3c\u5b50", 2.167624809961739e-17, 0.5849999785423279, -0.10700000077486038, [0, 15.6, 41.4]]];const old=new Map(sourcePoints.map(([n,x,y,z,v])=>[keyFor(n,x,y,z),v]));
 factory.mesh={};for(const p of points){if(p.id>=legacyCount||p.node.startsWith('wrist'))continue;let d=old.get(keyFor(p.node,p.x,p.y,p.z));if(d)factory.mesh[p.id]=d;
 else if(p.node==='body'||p.node.startsWith('arm')){
 const near=sourcePoints.filter(a=>a[0]===p.node).map(a=>[Math.hypot(p.x-a[1],p.y-a[2],p.z-a[3]),a[4]]).filter(a=>a[0]<.14).sort((a,b)=>a[0]-b[0]).slice(0,4);
 if(near.length){const w=near.map(([r])=>(1-r/.14)**2);factory.mesh[p.id]=[0,1,2].map(k=>Math.round(10*near.reduce((v,a,j)=>v+w[j]*a[1][k],0)/Math.max(1,w.reduce((a,b)=>a+b)))/10)}
 }}
 const initial=validate(savedLooks[I]);
 topology.apply(initial,false);
 return {groups,initial,apply,validate,free,signed,topology,points:topology.points,surfaces:topology.surfaces,
  get headOffset(){return (.697*current.legs/100+j.head.position.y)*resident.root.scale.y-1.314},
  get current(){return current}}
})();

'use strict';
// Deform only display copies. The editor, saved vertex offsets and GLB keep the rest pose.
const hairMotion=(()=>{
 const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
 const sections=Array.from({length:3},()=>({bend:0,speed:0,sway:0,drift:0}));
 let copies=[],lastYaw=0,lastPitch=0;
 function reset(){
  for(const {geo} of copies)geo.dispose();
  copies=[];
  for(const s of sections)s.bend=s.speed=s.sway=s.drift=0
 }
 function prepare(head){
  lastYaw=head.y;lastPitch=head.x;const limit=makeHairGuard(modelEdit);
  for(const s of modelEdit.surfaces){
   if(s.node!=='head')continue;
   const indices=[];
   for(let k=0;k<s.ids.length;k++){
    if(modelEdit.points[s.ids[k]].part!=='发型')continue;
    const x=s.position.getX(k),y=s.position.getY(k),z=s.position.getZ(k);
    // Weights depend only on the rest point, even at split UV seams.
    const fringe=smooth(.045,.16,z)*(1-smooth(.08,.145,abs(x)));
    const length=max(0,.105-y),tips=smooth(.012,.27,length);
    const lever=min(.395,length)*(.18+.82*tips)*(1-.85*fringe);
    const tuft=smooth(.21,.31,y)*.058;
    // The cap sits almost flush against the scalp. Comb the outer locks,
    // tapering to zero at their roots so the scalp stays covered.
    const crown=smooth(.015,.095,y)*(1-smooth(.104,.18,y))*smooth(.124,.171,Math.hypot(x,z));
    if(lever+tuft+crown>0)indices.push({k,x,y,z,guard:limit(s.ids[k],x,y,z),crown,reach:lever+tuft,
     lag:smooth(.28,.74,length),side:smooth(-.15,.15,x),lift:smooth(-.03,.2,-z)})
   }
   if(!indices.length)continue;
   const geo=s.geo.clone();
   geo.attributes.position.setUsage(T.DynamicDrawUsage);
   geo.attributes.normal.setUsage(T.DynamicDrawUsage);
   copies.push({s,geo,indices})
  }
 }
 function gust(time){
  return windField.speed
 }
 function draw(dt,time,outside,pet,drawScene=render){
  const head=resident.joints.head.rotation;
  if(!copies.length)prepare(head);
  const wind=outside*gust(time),room=(fanOn?.1:.038)*(1-outside);
  const turn=T.MathUtils.clamp((head.y-lastYaw)/max(.005,dt),-1.5,1.5);
  const nod=T.MathUtils.clamp((head.x-lastPitch)/max(.005,dt),-1,1);
  lastYaw=head.y;lastPitch=head.x;
  // Two side springs pull the slower ends of long hair. Substep at low frame rates.
  const steps=max(1,Math.ceil(dt*120)),h=dt/steps;
  for(let step=0;step<steps;step++){
   for(let i=0;i<3;i++){
    const s=sections[i],end=i===2,f=end?7:12+i*2;
    const target=end?(sections[0].bend+sections[1].bend)*.56:
     wind*(.225+.052*sin(5*time+i*2))+room*sin(time*2.8+i)*.47+.061*nod;
    const lateral=end?(sections[0].sway+sections[1].sway)*.57:
     (outside*.088+room*.45)*cos(time*3.3+i)+turn*.075+(pet?.sweep||0)*.17;
    s.speed+=h*(f*f*(target-s.bend)-1.34*f*s.speed);
    s.drift+=h*(f*f*(lateral-s.sway)-1.34*f*s.drift);
    s.bend+=s.speed*h;s.sway+=s.drift*h
   }
  }
  const [a,b,c]=sections;
  for(const {geo,s,indices} of copies){
   const {position,normal}=geo.attributes;
   for(const {k,x,y,z,crown,reach,lag,side,lift,guard} of indices){
    const bend=(a.bend*(1-side)+b.bend*side)*(1-lag)+lag*c.bend;
    const sway=(a.sway*(1-side)+b.sway*side)*(1-lag)+lag*c.sway;
    const up=bend*(.12+lift*.42)+.5*(bend*bend+sway*sway);
    const touch=pet?.press?crown*pet.press*(1-.78*Math.abs(side-(pet.side+1)*.5)):0;
    const scale=placeLock(position,k,x,y,z,reach*(sway-.37*wind)+touch*.014*(pet?.sweep||0),
      reach*up-touch*.005,-reach*bend+touch*.003,guard);
    const ny=s.normal.getY(k),nz=s.normal.getZ(k),angle=scale*reach*bend*2.5;
    normal.setXYZ(k,s.normal.getX(k),ny-nz*angle,nz+ny*angle)
   }
   position.needsUpdate=normal.needsUpdate=true;
   s.obj.geometry=geo
  }
  try{drawScene()}finally{for(const {s} of copies)s.obj.geometry=s.geo}
 }
 return {draw,reset,gust}
})();

modelEdit.apply(modelEdit.initial);return {resident,modelEdit,hairMotion,textures,materials,I,eyes:new Map()}}
