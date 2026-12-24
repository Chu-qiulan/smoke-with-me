"""Scene hooks for the local action inspector. Leave normal scheduling unchanged."""
def install(b, here):
 def patch(old,new):
  nonlocal b
  if b.count(old)!=1: raise ValueError((old[:90],b.count(old)))
  b=b.replace(old,new)
 def before(anchor,code):patch(anchor,code+anchor)
 before('const preferences=(()=>{',"""const lab={active:false,outfit:null,age:0,key:'',pair:'',speed:1,paused:false,step:false,focus:false};
// Local file pages may share a browser storage area. Import once and keep
// subsequent edits separate, even when no regular save existed at first.
function labStorageKey(key){
 const own='dev.'+key;
 try{
  if(localStorage.getItem(own)===null)localStorage.setItem(own,localStorage.getItem(key)??'{}')
 }catch{}
 return own
}
""")
 for section in ('preferences','camera','focus'):
  key=f"'balcony.{section}.1'"
  patch('const key='+key,'const key=labStorageKey('+key+')')
 for k in ['snapshot(values)','{...cfg,phase,round,until,remaining}','{active,saved}']:
  before('try{localStorage.setItem(key,JSON.stringify('+k+')', 'if(lab.active)return;\n  ')
 before('<div id="mailInfo"', '<button hidden id="actionEntry" style="left:26%;top:54%;width:48%;height:9%" aria-label="Action inspector · triple click"></button>\n ')
 before("$('mailInfo').hidden=next", "$('actionEntry').hidden=next!=='mail';")
 before('return {toggle,advance,display,', """function labClose(){
  single=wanted=queued=opening=shortSip=retract=false;
  hover=null;handoff=progress=hurry=0;show(false);theme=''
 }
 """)
 patch('return {toggle,advance,display,','return {toggle,advance,display,labClose,')
 # Wardrobe is shared by the main resident, visitor and New Year cast.
 patch("""function wearWinterOutfit(){
 return festival.occasion!=='summer'&&(daily.season===4||frost>=.5)
}""","""function sceneOutfit(){
 if(lab.active)return lab.outfit;
 if(festival.occasion==='summer')return 'yukata';
 return daily.season===4||frost>=.5?'winter':'regular'
}
function wearWinterOutfit(){return sceneOutfit()==='winter'}""")
 patch("const body=mount(j.body),white=0xffffff;", "const body=mount(j.body),white=0xffffff;body.name='Yukata torso';")
 patch("const on=festival.occasion==='summer';","const on=sceneOutfit()==='yukata';")
 patch("if(g.I===5&&wearWinterOutfit()&&!shelter.busy)", "if(g.I===5&&(wearWinterOutfit()||lab.active&&lab.key==='warm')&&!shelter.busy)")
 # Native motion controllers and real hand / face responses.
 before('return {get zone(){return id===null?',"""function previewStroke(part,g,t){
  if(id===null)begin({clientX:canvas.clientWidth*.5,clientY:0},[part,g===guest?1:-1,g],-946);
  if(id===-946)target({clientX:centerX+radius*.65*sin(4.5*t),clientY:anchorY+radius*.27*cos(3.8*t)})
 }
 """)
 patch('return {get zone(){return id===null?', 'return {previewStroke,labRelease(){if(id===-946)end(null,true)},get zone(){return id===null?')
 patch('function wake(){\n  quiet=0;',"""function wake(){
  if(lab.active&&lab.key!=='wake')return;
  quiet=0;""")
 patch("}else if(!busy&&!curiousGoal){","}else if(!lab.active&&!busy&&!curiousGoal){")
 patch("const watching=!sleeping&&!busy&&onFace(j);","const watching=!sleeping&&!busy&&(lab.active?lab.key==='curious':onFace(j));")
 patch("if(!sleeping&&twilight<=.65&&hornDelay<=0", "if(!lab.active&&!sleeping&&twilight<=.65&&hornDelay<=0")
 patch("return {reset,advance,pose,arms,axis,finish,", """return {preview(name){start(name);if(name==='sleep')duration=19},
  horn(){hornSide=1;hornAge=0;distantHorn(1)},reset,advance,pose,arms,axis,finish,""")
 patch("const age=t-front;", "const age=lab.active?(lab.key==='gust'?lab.age:100):t-front;")
 patch("const quiet=sleeping()&&!festival.active?", "const quiet=lab.active&&lab.key==='late'?1:sleeping()&&!festival.active?")
 patch("function rail(t){\n  if(inService", """function rail(t){
  if(lab.active&&(lab.key==='train'||lab.key==='rail')){
   train.visible=true;train.position.x=(lab.age-(lab.key==='train'?3.3:5))*3.46+7.785;return
  }
  if(inService""")
 patch('ambulance.visible=current===pass&&phase>1&&phase<12;',"""if(lab.active)phase=lab.key==='ambulance'?lab.age+.6:0;
  ambulance.visible=(lab.active||current===pass)&&phase>1&&phase<12;""")
 patch("if(!date||start!==-Infinity)return '';", "if(!date||start!==-Infinity||lab.active&&!selected)return '';")
 patch("if(!selected)christmas.calendar(d);","if(!selected)christmas.calendar(lab.active?new Date(2025,5,1):d);")
 patch("if(d.getMonth()===0&&d.getDate()===1&&d.getHours()===0", "if(!lab.active&&d.getMonth()===0&&d.getDate()===1&&d.getHours()===0")
 patch('return {calendar,replay,seat,focus,face,arms,friends,draw,stride,',"""return {labReset(){
   pending=null;checked=-1;
   if(selected||start!==-Infinity)finish();
   if(summerAt!==-Infinity)endSummer();
   nextSummer=0;age=Infinity;joined=depart=false;seatTime=0
  },calendar,replay,seat,focus,face,arms,friends,draw,stride,""")
 patch('const api={step,visitor,phones,climate,shake,',"""const api={labReset(){
   giftAt=-Infinity;acceptedAt=Infinity;seen=-1;deadline=rainbow=api.request=0;
   for(const o of cups.values()){o.visible=false;o.userData.weight=0}
   love.visible=wire.visible=false
  },step,visitor,phones,climate,shake,""")
 # A timed summer calendar replay otherwise gets cancelled by labReset on the first click.
 patch('return {labReset(){\n   pending=null;checked=-1;',"""return {suspendSummer(){
   if(!selected||occasion()!=='summer')return null;
   const date=selected,remaining=until-elapsed,prior=restore,custom=manual,wasNight=night;
   return ()=>{
    selected=date;until=elapsed+remaining;restore=prior;manual=custom;night=wasNight;
    previewAt=elapsed;nextSummer=elapsed;christmas.calendar(selected)
   }
  },labReset(){
   pending=null;checked=-1;""")
 # Pre-seat the second resident, except when the entrance itself is being inspected.
 patch("friend=prepareGuest(index);last=index;", """friend=prepareGuest(index);
   if(lab.active&&lab.key!=='visit')progress=1;
   last=index;""")
 patch("const ready=progress===1&&!leaving;", """const ready=progress===1&&!leaving;
  if(ready&&lab.pair){begin(lab.pair,true);lab.pair='';if(action==='phones')listenFor=7}
  if(lab.active&&lab.key==='visit'&&lab.age>6)leaving=true;""")
 patch("}else if(ready&&rate&&!busy&&!duet.busy", "}else if(!lab.active&&ready&&rate&&!busy&&!duet.busy")
 patch('if(together&&!pet.zone&&idle<0',"""if(lab.active&&lab.key==='lean'&&lab.age<1)untilRest=0;
  if(together&&!pet.zone&&idle<0""")
 patch('hold=random(65,140);lean=.001;', 'hold=lab.active?10:random(65,140);lean=.001;')
 patch('else if(calm&&!habits.busy&&(quiet-=dt)<=0){',"else if(calm&&!habits.busy&&(lab.active?lab.key==='visitor'&&lab.age<.7:(quiet-=dt)<=0)){")
 # The preview hourglass uses simulation time, never the real focus timer.
 patch('const clock=focusClock,states=',"""const clock={
  get round(){return lab.active?1:focusClock.round},
  get phase(){return lab.active?(lab.focus?'work':'idle'):focusClock.phase},
  get paused(){return !lab.active&&focusClock.paused},
  get alert(){return lab.active?(lab.key==='reward'?clamp(8-lab.age,0,5.5)*(lab.age>=2.5):0):focusClock.alert},
  get fraction(){return lab.active?1-lab.age/40:focusClock.fraction},
  get place(){return lab.active?-2:focusClock.place}
 },states=""")
 patch('return {hold,advance,pose,arms,face,occupied:',"""return {labReset(){
   for(const a of states)for(const k in a)a[k]=0;
   for(const o of transient)o.visible=false;
   serial=lab.active&&lab.key==='glass'?-3:clock.place;
   activeHand=placing=false;shown=placeTime=alertAge=0;sipTime=guest.I===4?13:1;
   if(lab.key==='warm')states[5].age=11
  },hold,advance,pose,arms,face,occupied:""")
 patch('festival.active||focusClock.quiet||study.busy','festival.active||(lab.active?lab.focus:focusClock.quiet)||study.busy')
 patch("return !focusClock.quiet&&(prefs.autoSleep?", "return (lab.active||!focusClock.quiet)&&(prefs.autoSleep?")
 patch('focusClock.update();\n duo.advance', 'if(!lab.active)focusClock.update();\n duo.advance')
 patch('const dt=min(.077,(ms-last)*.001);last=ms;elapsed+=dt;',"""let dt=min(.077,(ms-last)*.001);last=ms;
 if(lab.active){
  if(lab.paused&&!lab.step&&!lab.refresh)return;
  dt=lab.step?1/30:lab.paused?.0001:dt*lab.speed;
  lab.step=lab.refresh=false;
  lab.advance(dt)
 }
 elapsed+=dt;""")
 before('if(!detailPaint.studio){\n const initialLayer=',(here/'actions.js').read_text('utf8')+'\n')
 return b
