
// Small rigid objects share the balcony's twilight, storm, fireworks and street
// light uniforms. No extra render targets or shadow maps. Keep screens, LEDs,
// sparks and flames on their original unlit materials.
function balconySurface(root,{skip=[],isolate=false,metal=false}={}){
 function visit(node){
  if(skip.includes(node))return;
  if(node.isMesh&&node.material.isMeshBasicMaterial){
   if(isolate)node.material=node.material.clone();
   const m=node.material;
   m.customProgramCacheKey=()=>metal?'balconyMetal':'balconyMatte';
   m.onBeforeCompile=shader=>{
    for(const key of ['dark','rain','snow','daylight','festivalLight','beacon'])shader.uniforms[key]=shared[key];
    shader.vertexShader='varying vec3 itemNormal, itemPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     itemNormal=inverseTransformDirection(normalMatrix*normal,viewMatrix);
     itemPoint=(modelMatrix*vec4(position,1.)).xyz;
    `);
    shader.fragmentShader=`
     uniform float dark,rain,snow,daylight;
     uniform vec3 festivalLight;
     uniform vec2 beacon;
     varying vec3 itemNormal,itemPoint;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 N=length(itemNormal)>.001?normalize(itemNormal)*(gl_FrontFacing?1.:-1.):vec3(0.,0.,1.);
     vec3 V=normalize(cameraPosition-itemPoint);
     vec3 L=normalize(vec3(-.56,.74,.41));
     float diffuse=max(dot(N,L),0.);
     float overcast=max(snow*.65,rain);
     float key=.754+(.239-.125*overcast)*diffuse+.066*N.y-.024*N.x;
     vec3 dusk=mix(vec3(1.,.929,.892),vec3(.97,1.,1.015),daylight);
     vec3 light=mix(dusk,vec3(.49,.59,.83),dark);
     light=mix(light,light*vec3(.74,.85,.98),rain*.69);
     light+=vec3(.034,.042,.06)*snow;
     float edge=1.-abs(dot(N,V));
     float bounce=.024+.048*max(0.,N.z);
     outgoingLight=outgoingLight*light*key+diffuseColor.rgb*vec3(.93,.51,.33)*bounce;
     outgoingLight+=vec3(.016,.012,.026)+festivalLight*(.07+.16*edge);
     float wash=(1.-smoothstep(.55,6.8,abs(beacon.x-itemPoint.x)))*beacon.y;
     float scan=1.-smoothstep(0.,1.14,abs(.26*beacon.x-itemPoint.x+.29*(itemPoint.y-1.1)));
     outgoingLight+=vec3(.22,.018,.016)*wash*(.21+.79*scan)*(.46+edge*.54);
     ${metal?'outgoingLight+=light*(.085*pow(edge,3.)+.11*pow(max(0.,dot(N,normalize(L+V))),16.));':''}
     #include <opaque_fragment>
    `)
   }
  }
  for(const child of node.children)visit(child)
 }
 visit(root)
}

