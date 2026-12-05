(() => {
  let active=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const transform=(x,y,scale)=>`translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) scale(${scale})`;
  async function perform(trigger,commit,keyboard,reveal){
    // Keyboard activation stays immediate; the celebration is never required to advance.
    if(keyboard||document.hidden||!Element.prototype.animate){commit();await reveal?.({instant:true});return;}
    const bounds=trigger.getBoundingClientRect(); // One layout read, before creating any layers.
    const width=innerWidth,height=innerHeight;
    const x=Math.max(0,Math.min(width,bounds.left+bounds.width/2));
    const y=Math.max(0,Math.min(height,bounds.top+bounds.height/2));
    const tokens=getComputedStyle(document.documentElement);
    const easeOut=tokens.getPropertyValue('--ease-out').trim()||'cubic-bezier(.23,1,.32,1)';
    const easeMove=tokens.getPropertyValue('--ease-in-out').trim()||'cubic-bezier(.77,0,.175,1)';
    const overlay=document.createElement('div');overlay.className='success-transition';overlay.setAttribute('aria-hidden','true');overlay.dataset.phase='spreading';
    const veil=document.createElement('div');veil.className='success-transition__veil';overlay.append(veil);
    const screen=document.getElementById('screen');
    const oldInert=screen.inert,oldBusy=screen.getAttribute('aria-busy');
    const animations=new Set();let interrupted=false;
    const preventScroll=event=>event.preventDefault();
    overlay.addEventListener('wheel',preventScroll,{passive:false});
    overlay.addEventListener('touchmove',preventScroll,{passive:false});
    function fastForward(){
      interrupted=true;
      for(const animation of animations){try{animation.finish();}catch{}}
    }
    function visibility(){if(document.hidden)fastForward();}
    function preference(){if(reduced.matches)fastForward();}
    function run(element,frames,duration,delay=0,easing=easeOut){
      // Only the final quest celebration is slower; round-to-round transitions keep their pace.
      const durationScale=reveal&&!reduced.matches?3:1;
      const animation=element.animate(frames,{duration:duration*durationScale,delay:delay*durationScale,easing,fill:'both'});
      animations.add(animation);
      if(interrupted||document.hidden)animation.finish();
      return animation.finished.catch(()=>{});
    }
    const clouds=[];
    if(!reduced.matches){
      // Three small painted gradients are scaled by the compositor. No animated blur,
      // changing dimensions, per-frame layout reads, or frame-by-frame JS writes.
      for(const [i,offset] of [-26,0,26].entries()){
        const cloud=document.createElement('div');cloud.className='success-transition__cloud';
        const cx=x+offset,cy=y+(i===1?-6:8);
        cloud.style.left=cx+'px';cloud.style.top=cy+'px';
        const distance=Math.max(Math.hypot(cx,cy),Math.hypot(width-cx,cy),Math.hypot(cx,height-cy),Math.hypot(width-cx,height-cy));
        clouds.push({node:cloud,scale:(distance+32)/(80*.72),delay:i*30,direction:i-1});
        overlay.append(cloud);
      }
    }
    (trigger.closest('dialog[open]') || document.body).append(overlay);
    screen.inert=true;screen.setAttribute('aria-busy','true');
    addEventListener('resize',fastForward);addEventListener('pagehide',fastForward);
    document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',preference);
    try{
      if(reduced.matches){
        await run(veil,[{opacity:0},{opacity:1}],160);
      }else{
        const spread=clouds.map(({node,scale,delay})=>run(node,[
          {transform:transform(0,0,.95),opacity:0},
          {opacity:1,offset:.12},
          {transform:transform(0,0,scale),opacity:1}
        ],500-delay,delay,easeMove));
        for(let i=0;i<6;i++){
          const mote=document.createElement('div');mote.className='success-transition__mote';
          mote.style.left=x+'px';mote.style.top=y+'px';overlay.append(mote);
          const angle=Math.PI+(i/5)*Math.PI;
          void run(mote,[{transform:transform(0,0,.95),opacity:0},{opacity:1,offset:.15},{transform:transform(Math.cos(angle)*width*.42,Math.sin(angle)*height*.38,1.5),opacity:0}],500,i*15);
        }
        // The veil reaches every corner; group opacity keeps the pink wash translucent.
        spread.push(run(veil,[{opacity:0},{opacity:1}],100,400));
        await Promise.all(spread);
      }
      overlay.dataset.phase='covered';
      commit(); // Change the round once the translucent pink wash has spread across the viewport.
      // The final reward takes over the covered screen; ordinary rounds still disperse.
      if(reveal){await reveal({instant:interrupted});return;}
      if(!reduced.matches)await run(veil,[{opacity:1},{opacity:1}],80);
      overlay.dataset.phase='dispersing';
      if(reduced.matches){
        await run(veil,[{opacity:1},{opacity:0}],180);
      }else{
        await Promise.all([
          run(veil,[{opacity:1},{opacity:0}],250),
          ...clouds.map(({node,scale,direction},i)=>run(node,[
            {transform:transform(0,0,scale),opacity:1},
            {transform:transform(direction*width*.07,-height*.04,scale*1.06),opacity:0}
          ],500,i*30))
        ]);
      }
    }finally{
      removeEventListener('resize',fastForward);removeEventListener('pagehide',fastForward);
      document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',preference);
      for(const animation of animations)animation.cancel();
      overlay.remove();screen.inert=oldInert;
      if(oldBusy===null)screen.removeAttribute('aria-busy');else screen.setAttribute('aria-busy',oldBusy);
    }
  }
  window.playRoundTransition=({trigger,commit,keyboard=false,reveal})=>{
    if(active)return active;
    active=perform(trigger,commit,keyboard,reveal).finally(()=>{active=null;});
    return active;
  };
})();
