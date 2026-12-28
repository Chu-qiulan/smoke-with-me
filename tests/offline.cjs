// npm install --no-save --no-package-lock playwright
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {readFile}=require('node:fs/promises');
const assert=require('node:assert/strict');

async function test(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({acceptDownloads:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,160))});
  const open=name=>page.goto(pathToFileURL(resolve(__dirname,'../dist',name)).href);
  const download=async id=>{
   const wait=page.waitForEvent('download',{timeout:8000});
   await page.evaluate(id=>document.getElementById(id).click(),id);
   return readFile(await (await wait).path())
  };
  await open('model-editor.html');
  for(let i=0;i<6;i++){
   if(i)await page.selectOption('#castSelect',String(i));
   await page.waitForFunction(i=>window.document.getElementById('castSelect')?.value===String(i),i,{timeout:5000});
   const params=JSON.parse(await download('save'));
   assert.equal(params.format,'five-v2-'+i);
   if(i===4)assert.equal(params.values.mouthW,94);
   if(i===5)assert.equal((await download('glb')).toString('ascii',0,4),'glTF');
  }
  console.log('Model editor: six exports + GLB OK');
  await open('paint-editor.html');
  await page.waitForFunction(()=>document.getElementById('saveWall')?.onclick!=null,null,{timeout:5500});
  for(const i of [0,1,2,3,4,5]){
   await page.selectOption('#paintGuest',String(i));
   await page.waitForFunction(i=>guest.I===i&&!document.getElementById('paintGuest').disabled,i,{timeout:5500})
  }
  assert.equal(JSON.parse(await download('saveLayer')).character,5);
  const wall=(await download('saveWall')).toString();
  assert(!wall.includes('id="paintStudio"'));
  assert(wall.includes('function festivalWardrobe'));
  await page.goto('about:blank');await page.setContent(wall);
  assert.equal(await page.evaluate('cast.length'),6);
  console.log('Paint editor: six models, JSON and wallpaper OK');
  for(const file of ['index.html','development.html']){
   await open(file);
   await page.waitForFunction(()=>typeof guest!=='undefined'&&!!guest,null,{timeout:4500});
   assert.equal(await page.evaluate('!!document.getElementById("motionInspector")'),file==='development.html');
   await page.evaluate('detailPaint.sheets.get(5).ready.then(()=>true)');
   assert.equal(await page.evaluate('prepareGuest(4).modelEdit.current.mouthW'),94);
   if(file==='development.html'){
    // At full reach the palm (-s on local X) must face inward on both sides.
    const reversed=await page.evaluate(()=>{
     const cases=[[0,'chin'],[1,'fringe'],[1,'ear'],[5,'rub'],[5,'yawn'],
      ...cast.map((_,i)=>[i,'gust'])];
     const failed=[];
     for(const [id,action] of cases){
      change(id);
      habits.preview(action);
      for(let i=0;i<48;i++){elapsed+=1/30;animate(1/30)}
      const j=guest.resident.joints;
      for(const s of action==='chin'?[-1,1]:[-1]){
       const wrist=j['wrist'+s];
       wrist.updateWorldMatrix(true,false);
       const palm=vec(-s,0,0).transformDirection(wrist.matrixWorld);
       const inward=vec(-s,0,0).transformDirection(j.body.matrixWorld);
       if(habits.action!==action||!(palm.dot(inward)>.5))failed.push([id,action,s]);
      }
     }
     return failed
    });
    assert.deepEqual(reversed,[],'Palm facing away from the face');
    console.log('Inward palms: six gestures across all applicable characters OK');
   }
   console.log(file,'OK');
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
