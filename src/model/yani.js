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
   let drawingBrow=true;
   const px=(x,y,w,h,c)=>{
    const cheekMark=y>=42,center=20,sy=cheekMark||drawingBrow?1:eyeH/100;
    const X=a=>Math.round(center+(a-center)*(cheekMark?1:eyeW/100))-spacing;
    const Y=a=>Math.round(35+(a-35)*sy)+eyeY+(drawingBrow?browY:0);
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
    const i=17+(state==='aside'?-2*s:0),h=base-top;
    px(i,top+1,8,h-1,ink);px(i+2,base+1,4,1,'#ab6342');
    px(i+1,base,6,1,lid);
    px(i+1,top+2,6,h-2,'#9d5031');
    px(i+1,base-2,6,2,'#d9843d');
    px(i+2,base,4,1,'#f2ac4c');
    px(i+2,top+1,4,h-3,ink);px(i+3,base-2,2,1,lid);
    px(i+(s<0?1:4),top+2,2,2,'#fffef3');
    px(i+(s<0?6:1),base-1,1,1,'#ffcc6d');
    // Tapered upper lash and stepped outer corner.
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
