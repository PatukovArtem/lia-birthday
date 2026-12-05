(() => {
  const boy=document.querySelector('.boy-idle');
  const eyes=boy.querySelector('.boy-lids').cloneNode(true);
  eyes.setAttribute('class','boy-joy-eyes');eyes.style.opacity='0';
  boy.querySelector('.boy-lids').after(eyes);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let animations=[],generation=0;
  function clear(){
    generation++;
    animations.forEach(a=>a.cancel());animations=[];
    boy.classList.remove('is-joyful');
  }
  window.celebratePair=async({keyboard=false}={})=>{
    clear();
    if(document.hidden)return;
    const current=generation;
    boy.classList.add('is-joyful');
    const quiet=reduced.matches||keyboard;
    const duration=quiet?720:1800;
    const ease=getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim();
    function run(selector,frames,easing='linear'){
      const animation=boy.querySelector(selector).animate(frames,{duration,easing,fill:'both'});
      animations.push(animation);
    }
    // Static face artwork crossfades; only the additive head group rotates.
    const expression=[{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.72},{opacity:0}];
    run('.boy-joy-mouth',expression);
    run('.boy-joy-eyes',expression);
    if(!quiet)run('.boy-joy-turn',[
      {transform:'rotate(0deg)'},
      {transform:'rotate(-3deg) translateY(2px)',offset:.26},
      {transform:'rotate(2.5deg) translateY(1px)',offset:.55},
      {transform:'rotate(-1deg)',offset:.78},
      {transform:'rotate(0deg)'}
    ],ease);
    await Promise.all(animations.map(a=>a.finished.catch(()=>{})));
    if(current===generation)clear();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  reduced.addEventListener('change',clear);
  addEventListener('pagehide',clear);
})();
