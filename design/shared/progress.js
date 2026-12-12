(() => {
  const key='lia-birthday-progress-v1';
  const resetKey = 'lia-birthday-reset-v1';
  const storyKey = 'lia-birthday-story-open-v1';
  function resetTime() {
    try { return Number(localStorage.getItem(resetKey)) || 0; } catch { return 0; }
  }
  function clearProgress(time) {
    let storage;
    try { storage = window.localStorage; } catch { return; }
    for (const item of [key, storyKey, 'lia-envelope-opened-v1', 'lia-ideal-days-v1', 'lia-ideal-moments-v1', 'lia-dictionary-page-v1']) {
      storage.removeItem(item);
    }
    try { storage.setItem(resetKey, String(time)); } catch {}
  }
  // Some browsers give each local HTML file its own storage. Carry the latest
  // reset to a quest before it reads its saved album, page or reward.
  if (location.protocol === 'file:') {
    const incoming = Number(new URLSearchParams(location.search).get('reset'));
    if (Number.isSafeInteger(incoming) && incoming > resetTime()) clearProgress(incoming);
  }
  const loadedAtReset = resetTime();
  function reset() {
    clearProgress(Math.max(Date.now(), loadedAtReset + 1));
    try { sessionStorage.removeItem('lia-envelope-opened-v1'); } catch {}
    state = {};
  }
  function handleOldPage() {
    if (resetTime() <= loadedAtReset) return;
    try { sessionStorage.removeItem('lia-envelope-opened-v1'); } catch {}
    if (document.querySelector('.greeting')) {
      history.replaceState(null, '', location.pathname);
      location.reload();
    } else {
      location.replace(new URL('../../index.html', location.href));
    }
  }
  window.addEventListener('pageshow', event => { if (event.persisted) handleOldPage(); });
  window.addEventListener('storage', event => { if (event.key === resetKey) handleOldPage(); });
  let state={};
  try{state=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
  if(typeof state!=='object'||Array.isArray(state))state={};
  const rewards={song:{digit:'0',slot:0},pairs:{digit:'9',slot:1},day:{digit:'1',slot:2},words:{digit:'2',slot:3}};
  function award(name){
    try { Object.assign(state, JSON.parse(localStorage.getItem(key) || '{}')); } catch {}
    state[name]=rewards[name].digit;
    try{localStorage.setItem(key,JSON.stringify(state));}catch{}
  }
  window.birthdayProgress={reset,awardSong:()=>award('song'),awardPairs:()=>award('pairs'),awardDay:()=>award('day'),awardWords:()=>award('words'),hasEarned:name=>Object.hasOwn(rewards,name)&&state[name]===rewards[name].digit};
  const region=document.getElementById('gift-code');
  if(!region)return;
  if (location.protocol === 'file:' && loadedAtReset) {
    for (const link of document.querySelectorAll('.quest-card')) {
      const url = new URL(link.getAttribute('href'), document.baseURI);
      url.searchParams.set('reset', String(loadedAtReset));
      link.setAttribute('href', url.href);
    }
  }
  const params=new URLSearchParams(location.hash.split('?')[1]||'');
  const rewardName=params.get('reward');
  const received=location.hash.startsWith('#gift-code?')&&Object.hasOwn(rewards,rewardName);
  // The return URL also carries the award when file:// storage is scoped per file.
  if(received)award(rewardName);
  const earned=Object.keys(rewards).filter(name=>state[name]===rewards[name].digit);
  const count=document.getElementById('quest-progress');
  if(count)count.querySelector('tspan').textContent=earned.length+' / 4';
  region.setAttribute('aria-label','Код подарка. '+['Первая','Вторая','Третья','Четвёртая'].map((label,slot)=>{
    const name=earned.find(name=>rewards[name].slot===slot);
    return label+' цифра '+(name?'— '+rewards[name].digit:'пока закрыта');
  }).join('. ')+'.');
  function revealReward(name){
    const cell=document.querySelector('[data-code-slot="'+rewards[name].slot+'"]');
    cell.querySelector('.code-digit tspan').textContent=rewards[name].digit;
    cell.classList.add('is-earned');
  }
  earned.filter(name=>!received||name!==rewardName).forEach(revealReward);
  const gate = document.getElementById('locked-story');
  const story = document.getElementById('story');
  const complete = earned.length === Object.keys(rewards).length;
  let previouslyOpened = false;
  try { previouslyOpened = localStorage.getItem(storyKey) === '1'; } catch {}

  function openStory(guide = false, quiet = false) {
    gate.dataset.state = 'open';
    gate.setAttribute('aria-label', 'История. Раздел открыт');
    if (story) {
      story.hidden = false;
      story.dispatchEvent(new CustomEvent('story-open', {detail:{guide, quiet}}));
    }
    gate.closest('.greeting').classList.remove('story-framing');
    try { localStorage.setItem(storyKey, '1'); } catch {}
  }

  if (complete && gate && (!received || previouslyOpened)) openStory();
  if(!received)return;
  const releaseLock = complete && !previouslyOpened ? window.prepareCardSound('lock-release') : null;
  const cell=document.querySelector('[data-code-slot="'+rewards[rewardName].slot+'"]');
  const digit=cell.querySelector('.code-digit');
  function reveal(){revealReward(rewardName);}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const keyboard=params.get('motion')==='off';
  const quiet=reduced.matches||keyboard;
  const focusCode=()=>{if(keyboard)region.focus({preventScroll:true});};
  // Consume the entrance cue; refresh keeps the number without repeating the flash.
  try{history.replaceState(null,'',location.pathname+location.search+'#gift-code');}catch{}
  async function arrive(){
    await document.fonts?.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await new Promise(resolve=>{
      let timer,cap;
      const done=()=>{clearTimeout(timer);clearTimeout(cap);removeEventListener('scroll',settle);resolve();};
      const settle=()=>{clearTimeout(timer);timer=setTimeout(done,120);};
      addEventListener('scroll',settle,{passive:true});cap=setTimeout(done,1800);
      region.scrollIntoView({behavior:quiet?'instant':'smooth',block:'center'});settle();
    });
    const glow=cell.querySelector('.code-flash');
    const ease=getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim()||'cubic-bezier(.23,1,.32,1)';
    if(quiet||document.hidden||!glow.animate){reveal();focusCode();return;}
    const flash=glow.animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'scale(1.12)',offset:.3},{opacity:0,transform:'scale(1.4)'}],{duration:1500,easing:ease});
    reveal();
    const entry=digit.animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'scale(1)'}],{duration:720,delay:300,easing:ease,fill:'both'});
    const finish=()=>{try{flash.finish();entry.finish();}catch{}};
    const hidden=()=>{if(document.hidden)finish();};
    reduced.addEventListener('change',finish);document.addEventListener('visibilitychange',hidden);addEventListener('pagehide',finish);
    await Promise.all([flash.finished.catch(()=>{}),entry.finished.catch(()=>{})]);
    flash.cancel();entry.cancel();region.dataset.revealed='true';focusCode();
    reduced.removeEventListener('change',finish);document.removeEventListener('visibilitychange',hidden);removeEventListener('pagehide',finish);
  }
  async function finishArrival() {
    await arrive();
    if (!gate || !complete || gate.dataset.state === 'open') return;
    const guide = !keyboard && !reduced.matches && !document.hidden;
    if (guide) {
      gate.closest('.greeting').classList.add('story-framing');
      gate.scrollIntoView({block:'center', behavior:'smooth'});
      await new Promise(resolve => {
        const finish = () => {
          clearTimeout(timeout);
          document.removeEventListener('scrollend', finish);
          resolve();
        };
        const timeout = setTimeout(finish, 900);
        document.addEventListener('scrollend', finish, {once:true});
      });
      gate.dataset.state = 'opening';
      void releaseLock?.();
      const chain = gate.querySelector('.story-chain .chain-left');
      await Promise.all(chain.getAnimations().map(animation => animation.finished.catch(() => {})));
    }
    if (!guide && !document.hidden) void releaseLock?.();
    openStory(guide, keyboard || reduced.matches);
  }
  void finishArrival();
})();
