(() => {
  'use strict';
  if (window !== top || !location.href.startsWith('file:')) return;
  const host = window.chrome.webview;
  const send = s => host.postMessage(String(s));
  const frame = window.requestAnimationFrame.bind(window);
  let paused = false, rate = 60, next = 0, queued = null, sent = false, mode = 'window';
  let lastTarget = null, ready = false, token = 0;
  function schedule() {
    if (!paused && !token && queued) token=frame(show);
    return token;
  }
  const stats = { count: 0, paused: false, rate, mode };
  window.desktopStats = stats;
  // Keep exactly one pending scene callback when suspended. No catch-up burst.
  function show(ms) {
    token=0;
    if (paused || !queued) return;
    // A zero cap follows WebView2's display cadence. Accumulate fractional
    // intervals to avoid halving the rate after a slightly late refresh.
    if (rate > 0) {
      const period = 1000 / rate;
      if (ms + 0.75 < next) { schedule(); return; }
      if (!next || ms - next >= period) next = ms;
      next += period;
    }
    const fn = queued; queued = null;
    fn(ms);
    stats.count++;
    if (!sent) { sent = ready = true; send('ready'); }
  }
  window.requestAnimationFrame = fn => {
    if (fn.name !== 'tick') return frame(fn);
    queued = fn;
    return schedule();
  };
  function leave() {
    if (!ready) return;
    if (lastTarget) lastTarget.dispatchEvent(new MouseEvent('mouseleave'));
    document.documentElement.dispatchEvent(new PointerEvent('pointerleave'));
    window.wallpaperPropertyListener?.setPaused(true);
    lastTarget = null;
  }
  function input(kind,x,y) {
    if (paused || !ready || mode !== 'desktop') return;
    const clientX=x*innerWidth,clientY=y*innerHeight;
    const el=document.elementFromPoint(clientX,clientY);
    if (!el) return leave();
    const data={clientX,clientY,bubbles:true,button:0,buttons:0,pointerType:'mouse',pointerId:1,isPrimary:true,cancelable:true};
    if(lastTarget && el!==lastTarget) {
      lastTarget.dispatchEvent(new MouseEvent('mouseleave'));
      if (!document.getElementById('handset').contains(el)) document.getElementById('handset').dispatchEvent(new PointerEvent('pointerleave'));
    }
    lastTarget=el;
    el.dispatchEvent(new PointerEvent('pointermove',data));
    el.dispatchEvent(new MouseEvent('mousemove',data));
    if (kind !== 'click') return;
    if(el.type==='range'){
      const box=el.getBoundingClientRect();
      const fraction=Math.max(0,Math.min(1,(clientX-box.left)/box.width));
      el.value=Math.round(+el.min+fraction*(el.max-el.min));
      el.dispatchEvent(new Event('input',{bubbles:true}));
      return;
    }
    el.dispatchEvent(new MouseEvent('mousedown',{...data,buttons:1}));
    el.dispatchEvent(new MouseEvent('mouseup',data));
    el.dispatchEvent(new MouseEvent('click',data));
  }
  host.addEventListener('message', e => {
    const [cmd,a,b] = String(e.data).split(' ');
    if(cmd==='mode'){leave();stats.mode=mode=a;window.dispatchEvent(new Event('resize'))}
    if(cmd==='fps' && [0,15,30,60,90,120].includes(+a)){stats.rate=rate=+a;next=0}
    if(cmd==='pause' && paused!==(a==='1')){
      stats.paused=paused=a==='1';
      if(paused){
        leave();
        if(token)window.cancelAnimationFrame(token);
        token=0;
        if(ready && audio?.state==='running')audio.suspend().catch(()=>{});
      }else{
        next=0;schedule();
        if(ready)unlockAudio();
      }
    }
    if(cmd==='leave')leave();
    if(cmd==='move'||cmd==='click')input(cmd,+a,+b);
    if(cmd==='mute' && ready && enabled===(a==='1')) window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));
  });
  window.addEventListener('keydown', e=>{
    if(e.repeat)return;
    if(e.code==='F8')send('window');
    if(e.code==='F9')send('mini');
    if(e.code==='Space' && !/INPUT|BUTTON/.test(e.target.tagName)){e.preventDefault();send('pause')}
    if(e.code==='KeyM')setTimeout(()=>send(enabled?'audio-on':'audio-off'),0);
  });
  window.addEventListener('error', e=>{if(!ready)send('error:'+String(e.message).slice(0,150))});
})();
