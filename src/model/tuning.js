'use strict';
const tuning=(()=>{
 const {groups,initial,apply,validate}=modelEdit;
 const format=extraCast?extraCast.format:'five-v2-'+I+'',key=extraCast?'six-extra-'+format+(I===6?'-rev2':''):'smoke-with-me-model-2-'+I+'-draft'+(I===5||I===1?'-1216-forearm':''),encode=v=>JSON.stringify({format,ears:1,hands:1,yaniParts:2,values:v});
 let value={...initial},page=0,undo=[],redo=[],committed=value,comparing=false,stored=true;
 const controls=new Map(),vertexPage=groups.length;
 const msg=text=>$('status').textContent=text;
 const notice=()=>msg(stored?'已自动保存在本机浏览器':'暂时无法本地保存，请导出参数备份');
 try{const str=localStorage.getItem(key);if(str)value=committed=validate(JSON.parse(str))}
 catch{stored=false}
 function element(tag,parent,label){
  const e=document.createElement(tag);parent.append(e);
  if(label)e.textContent=label;
  return e
 }
 function sync(){
  for(const [id,{row,input,number,output}] of controls){
   const v=value[id];
   if(number&&modelEdit.free.has(id)){
    if(v>+input.max)input.max=Math.ceil(v*1.25);
    if(v<+input.min)input.min=v<0?Math.floor(v*1.25):v;
   }
   input.value=v;
   if(number){
    if(document.activeElement!==number||+number.value!==v)number.value=v;
    input.style.setProperty('--pct',(v-input.min)*100/(input.max-input.min)+'%')
   }else output.value=v.toUpperCase();
   row.classList.toggle('changed',v!==initial[id])
  }
  $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
  const hasEdits=JSON.stringify(value.topology||[])!==JSON.stringify(initial.topology||[])||
    vertexEdit.changedCount(value.mesh)>0;
  vertexEdit.sync();
  $('resetTab').textContent=page===vertexPage?'还原全部顶点':'还原本组';
  $('resetTab').disabled=page===vertexPage?!hasEdits:groups[page][1].every(([k])=>value[k]===initial[k]);
  $('resetAll').disabled=!hasEdits&&Object.keys(initial).every(k=>k==='mesh'||k==='topology'||value[k]===initial[k]);
 }
 function store(){
  try{localStorage.setItem(key,encode(value));stored=true}catch{stored=false}
  committed=value;sync();notice()
 }
 function commit(){
  if(encode(committed)===encode(value))return;
  undo.push(committed);if(undo.length>80)undo.shift();
  redo=[];store()
 }
 function replace(next){value=next;apply(value);commit();sync()}
 function change(id,v){value={...value,[id]:v};apply(value);sync()}
 function step(from,to){
  commit();if(!from.length)return;
  to.push(value);value=from.pop();apply(value);store()
 }
 function makeRow([id,name,a,b,,unit='%']){
  const row=element('div',$('options'));row.className='setting';
  const label=element('label',row,name);label.htmlFor='p-'+id;
  let number,output;
  const input=document.createElement('input');input.id='p-'+id;
  if(typeof a==='string'){
   row.classList.add('color');output=element('output',row);input.type='color'
  }else{
   number=element('input',row);element('i',row,unit);
   number.type='number';input.type='range';
   const free=modelEdit.free.has(id);
   input.min=a;input.max=b;input.step=free?'any':1;
   number.step=free?'any':1;
   if(!free){number.min=a;number.max=b}
   number.setAttribute('aria-label',name+'数值');
   number.onchange=()=>{
    const n=number.valueAsNumber;
    if(free&&(!Number.isFinite(n)||!Number.isFinite(Math.fround(n))||!modelEdit.signed.has(id)&&(!(n>0)||!Number.isFinite(Math.fround(100/n))))){
     number.value=value[id];msg('比例请输入大于 0 的有效数字');return
    }
    if(number.value!=='')change(id,free?n:max(a,min(b,Math.round(n))));
    number.value=value[id];commit()
   };
   number.onkeydown=e=>{if(e.key==='Enter')number.blur();if(e.key==='Escape'){number.value=value[id];number.blur();e.stopPropagation()}}
  }
  row.append(input);controls.set(id,{row,input,number,output});
  input.oninput=()=>change(id,number?(modelEdit.free.has(id)?Math.round(+input.value*10)/10||(+input.value>0?+input.value:0):+input.value):input.value);
  input.onchange=()=>{
   if(number&&modelEdit.free.has(id)){
    if(+input.value>=+input.max)input.max=Math.ceil(+input.max*1.5);
    if(+input.value<=+input.min&&+input.min<0)input.min=Math.floor(+input.min*1.5);
    sync()
   }
   commit()
  };
  row.ondblclick=e=>{if(e.target!==number&&input.type!=='color')replace({...value,[id]:initial[id]})};
  label.title='双击还原'+name
 }
 function select(i,frame=true){
  vertexEdit.close();commit();page=i;controls.clear();$('options').replaceChildren();$('options').scrollTop=0;
  if(i===5)element('div',$('options'),'头部随脖子移动，肩高会带动袖口和手臂。肩宽在体型页调整。').className='rangeNote';
  studio.neckView(i===5);
  if(i===0||i===3&&groups[i][1].length)element('div',$('options'),i===0?'身高为立绘估算，鞋底至头顶，不含猫耳和发饰。可直接输入厘米。':'位置可输入正负毫米，大小可输入任意正百分比。').className='rangeNote';
  if(i===vertexPage)vertexEdit.open();else groups[i][1].forEach(makeRow);
  Array.from($('tabs').children).forEach((b,k)=>{b.classList.toggle('active',k===i);b.setAttribute('aria-pressed',i===k)});
  if(frame&&i!==vertexPage)studio.focus(i===1||i===2?2.55:i===3?1.99:i===5?2.6:1);
  sync()
 }
 groups.forEach(([name],i)=>element('button',$('tabs'),name).onclick=()=>select(i));
 element('button',$('tabs'),'顶点').onclick=()=>select(vertexPage);
 function changeMesh(mesh){
  value={...value};if(Object.keys(mesh).length)value.mesh=mesh;else delete value.mesh;
  apply(value)
 }
 $('undo').onclick=()=>step(undo,redo);$('redo').onclick=()=>step(redo,undo);
 $('resetTab').onclick=()=>{
  const next={...value};
  if(page===vertexPage){if(initial.topology)next.topology=initial.topology;else delete next.topology;if(initial.mesh)next.mesh=initial.mesh;else delete next.mesh;replace(next);return}
  for(const [id] of groups[page][1])next[id]=initial[id];replace(next)
 };
 $('resetAll').onclick=()=>replace({...initial});
 function compare(start){
  if(start===comparing)return;
  comparing=start;apply(start?initial:value);
  $('compare').classList.toggle('active',start);$('compare').textContent=start?'默认造型':'按住看默认'
 }
 $('compare').onpointerdown=e=>{e.preventDefault();$('compare').setPointerCapture(e.pointerId);compare(true)};
 $('compare').onlostpointercapture=()=>compare(false);
 $('compare').oncontextmenu=e=>e.preventDefault();
 addEventListener('blur',()=>compare(false));
 addEventListener('keydown',e=>{
  if(!studio.on||!(e.ctrlKey||e.metaKey))return;
  if(['KeyZ','KeyY'].includes(e.code)){e.preventDefault();$(e.shiftKey||e.code==='KeyY'?'redo':'undo').click()}
 });
 function exportName(){return cast[I]+($('outfitSelect')?'-'+$('outfitSelect').selectedOptions[0].text:'')}
 function download(blob,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
 $('save').onclick=()=>{commit();download(new Blob([encode(value)],{type:'application/json'}),exportName()+'-造型.json');msg('已导出参数，可在其他设备导入')};
 $('glb').onclick=()=>{
  compare(false);commit();
  try{download(modelGLB(),exportName()+'-自定义.glb');msg('已导出 GLB · 当前表情、待机和挥手动作')}
  catch(e){console.error(e);msg('模型导出失败，请先导出参数备份')}
 };
 $('load').onclick=()=>$('params').click();
 $('params').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   if(file.size>8388608)throw Error();
   const obj=JSON.parse(await file.text());
   if(extraCast&&I>=8){
    const other=obj.format==='studio-'+I+'-'+Number(!extraCast.alt)||
     obj.character===I-6&&obj.values&&(I===8?!obj.values.pink:!!obj.values.short)!==extraCast.alt;
    if(other){msg('请先切换到对应服装，再导入这份参数');return}
   }
   replace(validate(obj));msg('已导入造型参数，可以撤销')
  }catch{msg('无法导入，请选择本面板导出的 JSON 文件')}
  e.target.value=''
 };
 apply(value);select(0,false);notice();
 function meshOp(op){
  const topology=[...(value.topology||[]),op];
  modelEdit.topology.compile(topology);
  replace({...value,topology})
 }
 return {meshOp,changeMesh,commit,enter(){select(page)},leave(){vertexEdit.close();compare(false);commit()}}
})();
