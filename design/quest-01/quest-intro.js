(() => {
  const root=document.documentElement;
  const config=window.questIntroConfig||{};
  const boy=document.querySelector('.boy-idle');
  if(!boy)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const keyboard=new URLSearchParams(location.search).get('intro')==='quiet';
  let quick=keyboard||document.hidden,closing=false;
  const animations=new Set();
  const ease=getComputedStyle(root).getPropertyValue('--ease-out').trim()||'cubic-bezier(.23,1,.32,1)';
  const move=getComputedStyle(root).getPropertyValue('--ease-in-out').trim()||'cubic-bezier(.77,0,.175,1)';
  root.dataset.questIntro='open';root.classList.add('quest-intro-open');
  window.scrollTo({top:0,behavior:'instant'});
  window.birthdaySong?.pause();document.querySelectorAll('video').forEach(v=>v.pause());
  const bounds=boy.getBoundingClientRect();
  const anchor=document.createComment('intro-boy-position');boy.before(anchor);
  const originalStyle=boy.getAttribute('style');
  const dialog=document.createElement('dialog');dialog.className='quest-intro';dialog.tabIndex=-1;
  dialog.setAttribute('aria-label',(config.title||'Угадай песню')+'. Мальчик расскажет, как играть.');
  dialog.innerHTML='<div class="quest-intro__wash" aria-hidden="true"><div class="quest-intro__bloom"></div></div><div class="quest-intro__ring" aria-hidden="true"></div><button class="quest-intro__tell" type="button" aria-expanded="false" aria-controls="quest-intro-rules">Рассказать</button><section class="quest-intro__rules" id="quest-intro-rules" hidden aria-label="Рассказ о квесте"><p class="quest-intro__speech"></p><p class="quest-intro__voice-status" role="status"></p><button class="quest-intro__start" type="button">Начать квест</button></section><audio id="quest-narration" preload="metadata"></audio>';
  const voice = dialog.querySelector('#quest-narration');
  voice.preload = navigator.connection?.saveData ? 'metadata' : 'auto';
  voice.src = window.questNarrationData.src;
  document.body.append(dialog);dialog.append(boy);dialog.showModal();dialog.focus({preventScroll:true});
  const wash=dialog.querySelector('.quest-intro__wash'),bloom=dialog.querySelector('.quest-intro__bloom');
  const ring=dialog.querySelector('.quest-intro__ring'),tell=dialog.querySelector('.quest-intro__tell');
  const rules=dialog.querySelector('.quest-intro__rules'),start=dialog.querySelector('.quest-intro__start');
  const narration=window.createQuestNarration({audio:dialog.querySelector('#quest-narration'),boy,text:dialog.querySelector('.quest-intro__speech'),tell,status:dialog.querySelector('.quest-intro__voice-status'),reduced});
  let geometry, dismissal;
  function position(){
    const phone=document.getElementById('screen').getBoundingClientRect();
    const diameter=Math.max(136,Math.min(innerHeight<=580?176:236,innerWidth-24,innerHeight-160));
    const r=diameter/2;
    const cx=config.align==='center'?phone.left+phone.width/2:Math.min(innerWidth-r-12,Math.max(r+12,config.align==='right'?phone.right-(innerWidth<=350?14:20)-bounds.width/2:phone.left+(innerWidth<=350?14:20)+bounds.width/2));
    const cy=innerHeight<=580?r+24:Math.max(r+20,Math.min(bounds.y+bounds.height/2,innerHeight-r-90));
    const scale=Math.min(1,(diameter-20)/bounds.height);
    const boyWidth=bounds.width*scale,boyHeight=bounds.height*scale;
    // Keep the original boy in the upper-left area. Only compact viewports need resizing.
    const boyLeft=cx-boyWidth/2;
    Object.assign(boy.style,{position:'absolute',left:boyLeft+'px',top:(cy-boyHeight/2)+'px',bottom:'auto',width:boyWidth+'px',height:boyHeight+'px'});
    const mask=`radial-gradient(circle at ${cx}px ${cy}px,transparent ${r-6}px,#000 ${r+9}px)`;
    wash.style.maskImage=mask;wash.style.webkitMaskImage=mask;
    Object.assign(ring.style,{left:(cx-r)+'px',top:(cy-r)+'px',width:diameter+'px',height:diameter+'px'});
    Object.assign(bloom.style,{left:cx+'px',top:cy+'px'});
    Object.assign(tell.style,{left:Math.max(12,Math.min(innerWidth-180,cx-84))+'px',top:(cy+r+20)+'px'});
    const rulesTop=cy+r+86;
    rules.style.top=rulesTop+'px';rules.style.maxHeight=Math.max(120,innerHeight-rulesTop-20)+'px';
    const distance=Math.max(Math.hypot(cx,cy),Math.hypot(innerWidth-cx,cy),Math.hypot(cx,innerHeight-cy),Math.hypot(innerWidth-cx,innerHeight-cy));
    geometry={scale:(distance+32)/(80*.72)};
  }
  function finish(){quick=true;for(const a of animations){try{a.finish();}catch{}}}
  function resize(){finish();position();}
  const visibility=()=>{if(document.hidden)finish();};
  const preference=()=>{if(reduced.matches)finish();};
  async function run(node,frames,duration,easing=ease){
    if(quick||!node.animate)return;
    const a=node.animate(frames,{duration,easing,fill:'both'});animations.add(a);
    await a.finished.catch(()=>{});animations.delete(a);a.cancel();
  }
  position();
  const leaving=()=>{clearTimeout(dismissal);finish();narration.dispose();};
  addEventListener('resize',resize);addEventListener('pagehide',leaving);
  document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',preference);
  async function close(event){
    if(closing)return;closing=true;clearTimeout(dismissal);finish();narration.dispose();
    // The return to the game stays brief; the entrance is the deliberate introduction.
    if(event?.detail!==0&&!reduced.matches&&!document.hidden&&dialog.animate){
      const fade=dialog.animate([{opacity:1},{opacity:0}],{duration:240,easing:ease});await fade.finished.catch(()=>{});
    }
    if (config.introOnly) anchor.remove();
    else {
      anchor.replaceWith(boy);
      if(originalStyle===null)boy.removeAttribute('style');else boy.setAttribute('style',originalStyle);
    }
    dialog.close();dialog.remove();root.classList.remove('quest-intro-open');delete root.dataset.questIntro;
    removeEventListener('resize',resize);removeEventListener('pagehide',leaving);
    document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',preference);
    document.dispatchEvent(new Event('quest-intro-closed'));
    if(config.introOnly||event?.detail===0)document.querySelector(config.startSelector||'#play')?.focus({preventScroll:true});
  }
  if (config.introOnly) {
    const audio = dialog.querySelector('#quest-narration');
    audio.addEventListener('ended', () => { dismissal = setTimeout(close, 720); });
    audio.addEventListener('play', () => clearTimeout(dismissal));
    void run(boy, reduced.matches ? [{opacity:0},{opacity:1}] : [
      {opacity:0,transform:'translateY(12px)'}, {opacity:1,transform:'translateY(0)'}
    ], reduced.matches ? 180 : 720);
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();void close({detail:0});});
  start.addEventListener('click',close);
  tell.addEventListener('click',()=>{
    tell.setAttribute('aria-expanded','true');rules.hidden=false;
    void narration.toggle();
  });

  void (async()=>{
    dialog.dataset.phase='spreading';
    if(reduced.matches){
      wash.style.background='#ffe4ee';await run(wash,[{opacity:0},{opacity:.88}],180);
    }else{
      await Promise.all([run(bloom,[{transform:'translate(-50%,-50%) scale(.95)',opacity:0},{opacity:1,offset:.12},{transform:`translate(-50%,-50%) scale(${geometry.scale})`,opacity:1}],1500,move),run(ring,[{opacity:0},{opacity:1}],720).then(()=>{ring.style.opacity='1';})]);
      wash.style.background='#ffe4ee';
    }
    if(closing)return;
    bloom.remove();ring.style.opacity='1';
    dialog.dataset.phase='button';tell.style.visibility='visible';
    await run(tell,[{opacity:0},{opacity:1}],reduced.matches?180:720);
    if(closing)return;
    tell.style.opacity='1';dialog.dataset.phase='ready';if(keyboard)tell.focus({preventScroll:true});
  })();
})();
