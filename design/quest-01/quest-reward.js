(() => {
  const riseNote = window.prepareCardSound('digit-rise');
  const settleNote = window.prepareCardSound('digit-settle');
  let reward;
  window.showQuestReward = ({instant=false,quest="song"}={}) => {
    if(reward)return reward;
    reward=present(instant,quest);
    return reward;
  };
  async function present(instant,quest){
    const rewards = {
      song: ['0', 'Первый квест пройден. Твоя первая цифра — 0', 'awardSong'],
      pairs: ['9', 'Второй квест пройден. Твоя вторая цифра — 9', 'awardPairs'],
      day: ['1', 'Третий квест пройден. Твоя третья цифра — 1', 'awardDay'],
      words: ['2', 'Четвёртый квест пройден. Твоя четвёртая цифра — 2', 'awardWords']
    };
    const rewardKey = Object.hasOwn(rewards, quest) ? quest : 'song';
    const [digit, label, award] = rewards[rewardKey];
    // Center the visible ink of each Caveat Bold glyph at 100 SVG units per em.
    // The slanted numerals extend to the right of their typographic advance.
    const digitViewBox = {
      '0': '-16.65 -77.30 100 100',
      '9': '-13.65 -77.35 100 100',
      '1': '-14.45 -77.40 100 100',
      '2': '-17.85 -77.60 100 100'
    };
    window.birthdayProgress?.[award]();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const ease=getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim()||'cubic-bezier(.23,1,.32,1)';
    const dialog=document.createElement('dialog');
    dialog.className='quest-reward';dialog.setAttribute('aria-label',label);dialog.tabIndex=-1;
    dialog.innerHTML='<div class="quest-reward__center"><div class="quest-reward__number"><span class="quest-reward__halo" aria-hidden="true"></span><svg class="quest-reward__digit" viewBox="'+digitViewBox[digit]+'" aria-hidden="true" focusable="false"><text x="0" y="0" font-size="100" font-weight="700" fill="currentColor">'+digit+'</text></svg></div></div><a class="quest-reward__return" href="../../index.html#gift-code?reward='+rewardKey+'">Вернуться ко всем квестам</a>';
    document.body.append(dialog);document.documentElement.classList.add('reward-open');
    dialog.showModal();dialog.focus({preventScroll:true});dialog.dataset.phase='rising';
    const number=dialog.querySelector('.quest-reward__number');
    const link=dialog.querySelector('.quest-reward__return');
    const animations=new Set();let fast=instant||document.hidden;
    function finish(){fast=true;for(const a of animations){try{a.finish();}catch{}}}
    const visibility=()=>{if(document.hidden)finish();};
    const preference=()=>{if(reduced.matches)finish();};
    const cancel=event=>{event.preventDefault();finish();};
    dialog.addEventListener('cancel',cancel);
    addEventListener('resize',finish);addEventListener('pagehide',finish);
    document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',preference);
    async function run(node,frames,duration){
      if(fast||!node.animate)return;
      const a=node.animate(frames,{duration,easing:ease,fill:'both'});animations.add(a);
      await a.finished.catch(()=>{});
    }
    link.addEventListener('click',event=>{
      if(event.detail===0)link.hash='gift-code?reward='+rewardKey+'&motion=off';
    });
    try{
      // Rare celebration: a longer, one-off rise. Glow is painted once, never animated blur.
      if (!fast && number.animate) void riseNote();
      await run(number,reduced.matches?[{opacity:0},{opacity:1}]:[
        {transform:`translateY(${innerHeight/2+150}px) scale(.95)`,opacity:0},
        {opacity:1,offset:.16},
        {transform:'translateY(0) scale(1)',opacity:1}
      ],reduced.matches?180:3300);
      number.style.opacity='1';
      if (!document.hidden && dialog.isConnected) void settleNote();
      dialog.dataset.phase='button';link.style.visibility='visible';
      await run(link,[{opacity:0},{opacity:1}],reduced.matches?240:720);
      link.style.opacity='1';dialog.dataset.phase='ready';link.focus({preventScroll:true});
    }finally{
      animations.forEach(a=>a.cancel());
      removeEventListener('resize',finish);removeEventListener('pagehide',finish);
      document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',preference);
      // Escape reveals the return action; it cannot discard the earned reward.
    }
  }
})();
