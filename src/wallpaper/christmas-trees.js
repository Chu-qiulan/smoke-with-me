
'use strict';
// Build once, on the first Christmas frame. No changes to the street's RNG.
function holidayLights(){
 const saved=parent,root=new T.Group();
 root.name='圣诞街景';scene.add(root);parent=root;
 const palette=[0xff4934,0xffcc68,0x56efb7,0xffb74b,0x66c7ff,0xff6386,0xffdb85];
 const positions=[],colors=[];
 function halo(x,y,z,color,width){
  positions.push(x,y,z);
  colors.push((color>>16)/255,(color>>8&255)/255,(color&255)/255,width)
 }
 // Fasten each span to the front lip, leaving the hand and phone on top.
 const rail=group(0,0,0);rail.name='栏杆彩灯';parent=rail;
 const posts=[-2.49,-1.76,-1.01,-.66,.126,.744,1.16,1.82,2.49];
 const Z=railZ+.121;
 let bulb=0;
 for(let i=1;i<posts.length;i++){
  const a=posts[i-1],w=posts[i]-a,count=Math.round(w/.104);
  function cable(u){return [a+w*u,1.03-.156*w*4*u*(1-u),Z+.009*sin(u*PI)]}
  for(let k=0;k<count;k++){
   const p=cable(k/count),q=cable((k+.5)/count),r=cable((k+1)/count);
   line(p,q,.0035,0x243134,-3);line(q,r,.0035,0x243134,-3);
   const [x,y,z]=q,c=palette[bulb++%palette.length],tilt=(r[1]-p[1])*.033;
   line(q,[x+tilt,y-.019,z],.0074,0x334039,-3,6);
   cyl(x+tilt,y-.016,z,.0076,.005,0xb98a4f,6,.0076,0,0,0,'plain',-3);
   rock(x+tilt,y-.031,z,.0127,.018,.0127,c,'plain',0,.17,tilt*42,.92);
   halo(x+tilt,y-.031,z+.014,c,.119);
   // Soft reflected colour on the underside of the handrail.
   if(y>.97)halo(x,1.006,Z+.002,c,-.124)
  }
 }
 for(const x of posts)line([x,1.041,Z-.017],[x,1.029,Z+.004],.006,0xb69361,-3);
 parent=root;
 // The low-poly branches and the snow caught on them share a scalloped edge.
 // Use the street snow shader's dithered visibility for the snow layer.
 function facets(p,c,em){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.length*2/3),2));
  g.computeVertexNormals();mesh(g,0,0,0,1,1,1,c,'plain',0,0,0,em);g.dispose()
 }
 function star(x,y,z,s){
  const rim=[],gold=[],amber=[];
  for(let k=0;k<10;k++){
   const a=k*PI/5,r=(k%2?.088:.19)*s;
   rim.push([x+r*sin(a),y+r*cos(a),z])
  }
  for(let k=0;k<10;k++)(k%2?amber:gold).push(x,y,z+.075*s,...rim[k],...rim[(k+1)%10]);
  facets(gold,0xffef9a,1.2);facets(amber,0xffa22b,1.05);
  halo(x,y,z+.081*s,0xffb638,.87*s)
 }
 // Leave the crossing and shop signs clear and keep the western fir
 // outside the projecting apartment block. Flatten the curb-facing side.
 const sites=[[.99,1.1],[-1.92,.92],[4.86,.94],[-3.55,.83]];
 for(const [idx,[x,s]] of sites.entries()){
  const z=-12.31,base=asphalt+.06;
  const pine=group(0,0,0);pine.name='圣诞树 '+(idx+1);parent=pine;
  cyl(x,base+.42,z,.108,.9,0x5a3840,7,.072,0,0,0,'plain',-2);
  for(let j=0;j<4;j++){
   const r=(.86-.155*j)*s,h=(1.19-.093*j)*s,y=base+(.51+.526*j)*s;
   const green=[],snow=[],shade=[];
   const n=18,offset=j*.54+idx*.76;
   const point=(i,f,extra=0)=>{
    const a=i*tau/n+offset;
    const branch=(i%2?.844:1)+.037*sin(5*a);
    const rad=r*branch*(1-f)+extra;
    return [x+rad*sin(a),y+h*f+(1-f)*s*(i%2?.083:-.05),z+.38*rad*cos(a)]
   };
   const band=(list,i,low,high,gap)=>{
    const A=point(i,low,gap),B=point(i+1,low,gap),C=point(i,high,gap),D=point(i+1,high,gap);
    list.push(...A,...B,...C,...C,...B,...D)
   };
   for(let i=0;i<n;i++){
    band(green,i,0,1,0);
    shade.push(...point(i+1,0),...point(i,0),x,y+.092,z);
    band(snow,i,.14,j===3?.97:.39,.024)
   }
   facets(green,[0x155641,0x1c6b50,0x227259,0x2b8260][j],-3);
   facets(shade,0x103d36,-3);
   facets(snow,0xe5eeff,-2.25);
   // A shallow loop of gold tinsel follows each tier, with hanging baubles.
   let prev;
   const count=12-2*j;
   for(let k=0;k<=count;k++){
    const a=(k/count-.5)*2.83,f=.206+.085*sin(3*a+.67*j+idx);
    const X=x+sin(a)*r*(1-f),Y=y+h*f,B=z+.38*cos(a)*r*(1-f)+.072;
    const p=[X,Y,B];
    if(prev)line(prev,p,.010*s,0xe69a40,.81,4);
    prev=p;
    const c=palette[(k+j*3+idx*2)%palette.length];
    if(k%3===1){
     const ball=k%2?0xe42e38:0xf9b735;
     rock(X,Y-.079*s,B,.064*s,.069*s,.064*s,ball,'plain',0,.17,0,.89);
     rock(X-.018*s,Y-.055*s,B+.05*s,.018,.018,.018,0xffe3ac,'plain',0,0,0,1.17)
    }
    rock(X,Y,B,.031*s,.031*s,.031*s,c,'plain',0,0,0,1.04);
    halo(X,Y,B+.036,c,.249*s)
   }
  }
  star(x,base+3.078*s,z+.024,s);
  parent=root
 }
 flush();parent=saved;
 // A single additive pass animates all the bulbs. Depth-testing keeps the
 // light behind sleeves, passing cars, and the phone; gentle pulses only.
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('glow',new T.Float32BufferAttribute(colors,4));
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{...shared,amount:{value:stillView.matches?0:1}},
  vertexShader:`uniform vec2 size;uniform float time,dark,amount;
   attribute vec4 glow;varying vec3 hue;varying float energy,spill;
   void main(){
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=max(2.,abs(glow.a)*size.y*.5*projectionMatrix[1][1]/gl_Position.w);
    float phase=dot(position,vec3(14.1,6.3,3.4));
    float pulse=.8+amount*(.16*sin(phase+time*1.82)+.04*sin(time*3.2-phase));
    energy=pulse*(.2+.8*dark);
    spill=step(glow.a,0.);
    hue=glow.rgb*glow.rgb;
   }`,
  fragmentShader:`varying vec3 hue;varying float energy,spill;
   void main(){
    vec2 p=2.*gl_PointCoord-1.;
    float r2=dot(p,p);
    float aura=.38*exp(-4.8*r2)+.38*exp(-30.*r2);
    vec3 light=hue*aura+vec3(.85,.77,.62)*exp(-84.*r2);
    gl_FragColor=vec4(mix(light,.19*hue*exp(-3.*r2-8.*p.y*p.y),spill),energy);
   }`
 });
 const glow=new T.Points(geo,material);glow.name='圣诞灯晕';root.add(glow);
 return root
}

