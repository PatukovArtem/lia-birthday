(() => {
 const heart='<path d="M46 20C36 8 22 20 32 31L46 43L60 31C70 18 55 9 46 20Z" fill="#f580ab"/>';
 const drawings={
 coffee:'<ellipse cx="49" cy="75" rx="39" ry="7" fill="#eab0b9" stroke="none"/><path d="M13 35H43L40 65Q28 76 16 65Z" fill="#fff4e5"/><path d="M43 40Q60 36 53 52L42 55" fill="none"/><path d="M60 43H84L81 67Q70 76 61 66Z" fill="#ffafc9"/><path d="M84 47Q98 44 93 58L83 60" fill="none"/><path d="M25 27Q17 20 27 12M35 29Q43 23 37 17M69 34Q62 26 70 20" fill="none" stroke="#c88696"/><path d="M23 49Q28 40 33 49Q38 44 35 52L28 59L21 52Z" fill="#ee83a7" stroke="none"/>',
 bed:'<path d="M8 40L85 36L92 70L13 76Z" fill="#fff3df"/><path d="M10 52Q48 35 89 48L92 70L13 76Z" fill="#f29fbd"/><path d="M13 76V84M87 72V81" fill="none"/><path d="M17 33L39 30L43 44L20 47ZM49 29L71 28L75 43L53 45Z" fill="#fff9ee"/><path d="M15 60Q42 50 87 57" fill="none" stroke="#d17496"/><g transform="translate(27 -3) scale(.55)">'+heart+'</g><path d="m18 21 3-5m59 4 4-4" stroke="#d27c99"/>',
 walk:'<path d="M9 77Q39 67 88 77" fill="none" stroke="#9aa779"/><path d="M58 81Q35 62 59 56Q75 49 63 40" fill="none" stroke="#d8a88d" stroke-width="8"/><path d="M23 67V29M77 61V21" fill="none"/><path d="M11 41Q-2 20 21 15Q38 7 39 29Q42 45 24 49Z" fill="#c8d4a6"/><path d="M63 31Q53 13 73 10Q94 4 96 26Q98 42 78 42Z" fill="#e3c991"/><g transform="translate(30 23) scale(.55)">'+heart+'</g>',
 picnic:'<path d="M8 52L66 41L94 74L25 85Z" fill="#f6b4c9"/><path d="M16 60L79 57M22 72L87 68M27 49L44 81M47 45L66 78" stroke="#fff4e8" fill="none"/><path d="M31 31H65L62 54Q49 61 34 55Z" fill="#d8ac76"/><path d="M38 32Q35 10 49 12Q65 11 60 31" fill="none"/><path d="M32 40H64M42 32V56M53 32V56" stroke="#b1815c"/><circle cx="75" cy="66" r="7" fill="#fff3de"/>',
 camera:'<path d="M12 32L32 29L38 20L62 20L68 30L89 34L85 73L14 71Z" fill="#b8c8be"/><circle cx="50" cy="50" r="19" fill="#fff2e2"/><circle cx="50" cy="50" r="12" fill="#a0b3b9"/><path d="M44 44Q52 39 56 45" fill="none" stroke="#fff"/><path d="M19 38H28M75 38H80" stroke-width="4"/><g transform="translate(6 -9) scale(.45)">'+heart+'</g>',
 books:'<path d="M9 29Q29 20 49 31Q69 20 89 29L86 72Q67 63 49 76Q27 63 12 73Z" fill="#fff5df"/><path d="M49 31V76M18 38L38 39M19 47L38 49M60 40L80 37M60 49L79 47" fill="none" stroke="#c2938f"/><g transform="translate(20 22) scale(.6)">'+heart+'</g>',
 film:'<path d="M10 28L87 25L90 74L12 77Z" fill="#56615d"/><path d="M16 35L81 32L83 67L17 70Z" fill="#ffdcdb"/><path d="M46 40L63 49L46 59Z" fill="#dc83a0"/><path d="M30 79L69 79M49 75V79" fill="none"/><path d="M9 7L85 8L87 23L10 25Z" fill="#fff4df"/><path d="M23 8L16 24M44 8L36 23M65 8L57 23M83 9L76 23" stroke="#a27f8a" stroke-width="7"/>',
 stars:'<path d="M64 8Q40 43 79 53Q53 73 34 49Q17 23 45 10Z" fill="#f3cd82"/><path d="m16 48 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1ZM84 13l2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1Z" fill="#efabbd"/><path d="M26 80Q49 71 81 78" fill="none" stroke="#c98fa4"/>',
 hug:'<g transform="translate(3 12) scale(1.05)">'+heart+'</g><path d="M7 67Q23 41 45 55Q62 40 88 66" fill="none" stroke="#bd8d76" stroke-width="9"/><path d="M9 77Q25 58 43 69Q64 55 88 78" fill="none" stroke="#e49bb8" stroke-width="11"/>'
 };
 const art=key=>`<svg class="art" viewBox="0 0 100 94" aria-hidden="true"><g stroke="#86586b" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${drawings[key]}</g></svg>`;
 Object.assign(drawings, {
 pancakes:'<ellipse cx="49" cy="70" rx="42" ry="11" fill="#fff6ed"/><path d="M18 62Q48 47 79 62V68Q48 82 18 68Z" fill="#eeb46d"/><path d="M18 53Q48 38 79 53V60Q48 73 18 60Z" fill="#f8cc83"/><ellipse cx="49" cy="52" rx="31" ry="10" fill="#ffdb99"/><path d="m39 45 16-3 8 7-17 4Z" fill="#fff1b7"/><g transform="translate(26 -1) scale(.55)">'+heart+'</g>',
 alarm:'<circle cx="49" cy="51" r="29" fill="#f7afc9"/><circle cx="49" cy="51" r="23" fill="#fff3e3"/><path d="M49 34V52L63 57M23 75l-7 8M75 75l7 8M17 27Q20 6 38 18ZM63 18Q81 5 86 27Z" fill="none"/><path d="m8 15-5-5m87 5 5-5" stroke="#d5789c"/>',
 tea:'<path d="M16 34H68L63 65Q43 81 21 65Z" fill="#fff1db"/><path d="M69 40Q96 32 87 55Q82 63 66 60" fill="none"/><ellipse cx="42" cy="34" rx="26" ry="5" fill="#d8aa77"/><path d="M55 34V50L64 55V68H51V55L55 50M25 24Q18 16 29 9M43 23Q51 16 44 8" fill="none"/><path d="M13 80Q44 87 79 78" fill="none" stroke="#bb8e9a"/>',
 snow:'<path d="M4 79Q22 63 47 75Q77 57 96 76" fill="#fff9f4"/><circle cx="29" cy="58" r="16" fill="#f9ffff"/><circle cx="67" cy="67" r="20" fill="#fff9fa"/><path d="M49 14V34M39 24H59M42 17l14 14M42 31l14-14M80 8v15M73 15h14M13 30v11M8 35h10" fill="none" stroke="#83aead"/>',
 bench:'<path d="M12 36H88V47H12ZM12 52H88V63H12Z" fill="#d8a981"/><path d="M16 68H85V76H16Z" fill="#e7bb91"/><path d="M23 30V86M78 30V86M10 63v14M91 62v15" fill="none" stroke-width="3"/><g transform="translate(31 -7) scale(.45)">'+heart+'</g>',
 talk:'<path d="M9 19Q49 3 65 22V46Q43 58 26 47L12 57L17 43Q3 37 9 19Z" fill="#fff2da"/><path d="M47 44Q78 27 94 46V65L86 72L92 83L75 77Q49 83 44 63Z" fill="#ffb6ce"/><path d="M21 25H49M21 33H43M56 53H81M56 61H76" fill="none" stroke="#b47890"/>',
 shoulder:'<path d="M12 20Q48 7 88 20L85 75H16Z" fill="#c0d4c9"/><path d="M21 26H79V52H21Z" fill="#fff3e4"/><path d="M16 62H85M28 76v8M73 76v8" fill="none"/><g transform="translate(27 25) scale(.55)">'+heart+'</g><path d="m60 15 7-1-6 7 7-1m9-15 8-1-7 8 8-1" fill="none"/>'
 });
 const stages=[
 {name:'утро',question:'С чего начнётся<br>наше утро?',hint:'Выбери утро, которое хочется разделить со мной.',button:'Это наше утро ♡',options:[
  ['bed','Ещё пять минуточек','Обниматься, пока пять минут не превратятся в час.'],
  ['pancakes','Кушать блинчики вместе','И целоваться.'],
  ['alarm','Просыпайся, мы всё проспали!','Хорошо, что во Владимире такого не произошло.'],
  ['hug','Сначала поцелуй','Без него день не день.']]},
 {name:'день',question:'Куда нас приведёт<br>этот день?',hint:'Впереди столько времени, чтобы побыть вместе.',button:'Вот наш план ♡',options:[
  ['walk','Просто пойдём куда глаза глядят','Гулять за ручку.'],
  ['tea','Зайдём только в один магазин','За чайком, например.'],
  ['snow','Кидаться снежками и валяться в снегу','После этого мокрющие придём.'],
  ['hug','Никуда тебя не отпущу','Согревать друг друга в сильные морозы']]},
 {name:'вечер',question:'Как закончим<br>наш лучший день?',hint:'Самое уютное оставим напоследок.',button:'Собрать наш день ♡',options:[
  ['bench','Ещё одна маленькая прогулка','Любимое место и та самая лавочка.'],
  ['film','Посмотрим фильм','Час выбирать и уснуть на первых десяти минутах.'],
  ['talk','Поговорим обо всём','Говорить ни о чём.'],
  ['shoulder','Заснуть у тебя на плече','Прямо как в автобусе)']]}
 ];
 const storageKey='lia-ideal-days-v1';
 const combinations=Array.from({length:64},(_,n)=>[Math.floor(n/16),Math.floor(n/4)%4,n%4]);
 const keyFor=indices=>indices.join('-');
 let discovered=new Set();
 try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))discovered=new Set(saved.filter(key=>typeof key==='string'&&/^[0-3]-[0-3]-[0-3]$/.test(key)));}catch{}
 const seenKey = 'lia-ideal-moments-v1';
 const totalMoments = stages.reduce((total, part) => total + part.options.length, 0);
 const momentKey = (part, option) => part + ':' + option;
 function loadSeenMoments() {
  try {
   const saved = JSON.parse(localStorage.getItem(seenKey));
   if (Array.isArray(saved)) return new Set(saved.filter(key => typeof key === 'string' && /^[0-2]:[0-3]$/.test(key)));
  } catch {}
  // Days saved by the earlier version already represent opened result screens.
  const legacy = new Set();
  for (const day of discovered) {
   day.split('-').forEach((option, part) => legacy.add(momentKey(part, option)));
  }
  try { localStorage.setItem(seenKey, JSON.stringify([...legacy])); } catch {}
  return legacy;
 }
 const seenMoments = loadSeenMoments();
 function recordMoment(key) {
  if (!result.open || document.hidden || seenMoments.has(key)) return;
  seenMoments.add(key);
  try { localStorage.setItem(seenKey, JSON.stringify([...seenMoments])); } catch {}
  updateCounter();
  scheduleFinale();
 }
 let stage=0,selected=null,busy=false;const chosen=[];
 const choices=document.querySelector('.choices'),confirm=document.querySelector('.confirm'),portfolioButton=document.querySelector('.portfolio-open');
 const status=document.getElementById('status');
 const album=document.createElement('dialog');album.className='day-album';album.setAttribute('aria-labelledby','album-title');
 album.innerHTML='<div class="album-shell"><header class="album-header"><div><h2 id="album-title">Наши дни</h2><p class="album-progress"></p></div><button type="button" class="dialog-close" aria-label="Закрыть портфолио">×</button></header><p class="album-hint">У каждого нашего дня — своя история.<br>Собирай новые сочетания, чтобы открыть их ♡</p><div class="album-grid"></div></div>';
 document.body.append(album);
 const albumObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>target.classList.toggle('album-visible',isIntersecting));
 },{root:album,threshold:.08}):null;
 const albumHeart='<svg class="album-heartbeat" viewBox="0 0 80 76"><path d="M40 18C17-5-4 25 14 44L40 66L66 44C84 23 63-5 40 18Z" fill="#ffbdd8" stroke="#b15c80" stroke-width="1.6"/><path d="M15 29Q13 18 25 15M44 58Q58 47 65 36" fill="none" stroke="#e88eb4" stroke-width="1.1" stroke-linecap="round"/></svg>';
 const pencilFrame='<svg class="album-pencil" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M8 4Q33 2 51 5T94 4Q99 5 97 16L96 69Q99 94 96 124Q99 137 87 136L49 135Q26 138 7 135Q1 134 3 122L4 77Q1 47 4 17Q1 6 8 4Z"/><path class="pencil-echo" d="M6 8Q30 5 54 7L94 6Q96 27 94 49L95 91L94 132Q66 136 48 132L7 134Q4 110 6 86L5 53Q7 26 6 8Z"/></svg>';
 const result=document.createElement('dialog');result.className='day-result';result.setAttribute('aria-labelledby','result-title');
 result.innerHTML='<div class="result-shell"><h2 id="result-title" class="sr-only">Наш день в трёх моментах</h2><div class="triptych"></div><button type="button" class="dialog-close result-close" aria-label="Открыть портфолио">×</button></div>';
 document.body.append(result);
 const resultClose = result.querySelector('.result-close');
 let filmCleanups = [];
 let finaleTimer = null;
 let remainingViewTime = 10000;
 let viewStartedAt = 0;
 let celebrating = false;
 function pauseFinale() {
  if (finaleTimer === null) return;
  clearTimeout(finaleTimer);
  finaleTimer = null;
  remainingViewTime = Math.max(0, remainingViewTime - (performance.now() - viewStartedAt));
 }
 function scheduleFinale() {
  if (!result.open || document.hidden || finaleTimer !== null || celebrating ||
      seenMoments.size !== totalMoments || window.birthdayProgress.hasEarned('day')) return;
  resultClose.disabled = true;
  viewStartedAt = performance.now();
  finaleTimer = setTimeout(() => {
   finaleTimer = null;
   if (!result.open || document.hidden) return;
   celebrating = true;
   busy = true;
   const middlePanel = result.querySelectorAll('.day-panel')[1];
   void window.playRoundTransition({
    trigger: middlePanel,
    commit: () => { result.close(); stopFilms(); },
    reveal: ({instant}) => window.showQuestReward({quest: 'day', instant})
   });
  }, remainingViewTime);
 }
 document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseFinale();
  else scheduleFinale();
 });
 function stopFilms() {
  pauseFinale();
  remainingViewTime = 10000;
  for (const dispose of filmCleanups) dispose();
  filmCleanups = [];
 }
 function syncModal(){document.documentElement.classList.toggle('day-modal-open',album.open||result.open);}
 function updateCounter() {
  document.querySelector('.portfolio-count').textContent = discovered.size + ' / 64';
  const complete = seenMoments.size === totalMoments;
  const message = complete ? 'Квест пройден ♡ Все 12 моментов просмотрены!' :
   'Посмотри все 12 моментов ♡ Уже увидено ' + seenMoments.size + ' из ' + totalMoments;
  document.querySelector('.moment-progress').textContent = message;
  album.querySelector('.album-hint').textContent = message;
  choices.querySelectorAll('.choice').forEach((button, index) => {
   button.querySelector('.seen-moment').hidden = !seenMoments.has(momentKey(stage, index));
  });
 }
 function render(){const data=stages[stage];selected=null;confirm.disabled=true;confirm.textContent=data.button;
 document.getElementById('part-name').textContent=data.name;document.getElementById('stage-number').textContent=String(stage+1).padStart(2,'0');document.getElementById('question').innerHTML=data.question;document.getElementById('hint').textContent=data.hint;
 document.querySelectorAll('.journey li').forEach((el,i)=>{el.removeAttribute('aria-current');if(i===stage)el.setAttribute('aria-current','step');el.classList.toggle('done',i<stage)});
 choices.replaceChildren();data.options.forEach(([icon,title,description],i)=>{const button=document.createElement('button');button.className='choice';button.type='button';button.setAttribute('aria-pressed','false');button.innerHTML=art(icon)+`<span><strong>${title}</strong><small>${description}</small><small class="seen-moment" hidden>♡ Уже видели</small></span><span class="tick" aria-hidden="true">✓</span>`;button.addEventListener('click',()=>{if(busy)return;selected=i;choices.querySelectorAll('button').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)));confirm.disabled=false});choices.append(button)});
 updateCounter();
 }
 function openAlbum(){
  if (busy || (result.open && resultClose.disabled)) return;
  stopFilms();
  if(result.open)result.close();
  album.querySelector('.album-progress').textContent=`Открыто ${discovered.size} из 64`;
  const grid=album.querySelector('.album-grid');albumObserver?.disconnect();grid.replaceChildren();
  combinations.forEach((indices,n)=>{
   const unlocked=discovered.has(keyFor(indices));const card=document.createElement('button');card.type='button';card.className='album-card'+(unlocked?' unlocked':'');card.dataset.combination=keyFor(indices);
   card.style.setProperty('--album-tilt',[-2.1,1.4,-.8,1.8,-1.3,.9][n%6]+'deg');
   card.style.setProperty('--heart-delay',(-n*.37)+'s');
   card.setAttribute('aria-label',`День ${n+1}. ${unlocked?'Открыт. Посмотреть':'Пока не открыт'}`);card.setAttribute('aria-disabled',String(!unlocked));
   card.innerHTML=unlocked?'<span class="album-mini">'+indices.map((index,i)=>'<span>'+art(stages[i].options[index][0])+'</span>').join('')+'</span><span class="album-heart" aria-hidden="true">'+albumHeart+'</span>':'<span class="album-locked" aria-hidden="true">'+albumHeart+'<b>?</b></span>';
   card.innerHTML+=pencilFrame;
   card.innerHTML+=`<span class="album-label">День ${String(n+1).padStart(2,'0')}</span>`;
   card.addEventListener('click',()=>{if(unlocked){album.close();showResult(indices);}});grid.append(card);if(albumObserver)albumObserver.observe(card);else card.classList.add('album-visible');
  });
  album.showModal();album.scrollTop=0;syncModal();
 }
 const filmsByStage = [{
  bed: ['media/five-more-minutes-loop.mp4', 'media/poster.webp'],
  pancakes: ['media/pancakes-loop.mp4', 'media/pancakes-poster.webp'],
  alarm: ['media/alarm-loop.mp4', 'media/alarm-poster.webp'],
  hug: ['media/first-kiss-loop.mp4', 'media/first-kiss-poster.webp']
 }, {
  walk: ['media/park-walk-loop.mp4', 'media/park-walk-poster.webp'],
  tea: ['media/shop-loop.mp4', 'media/shop-poster.webp'],
  snow: ['media/snowball-loop.mp4', 'media/snowball-poster.webp'],
  hug: ['media/lantern-hug-loop.mp4', 'media/lantern-hug-poster.webp']
 }, {
  bench: ['media/evening-bench-loop.mp4', 'media/evening-bench-poster.webp'],
  film: ['media/movie-night-loop.mp4', 'media/movie-night-poster.webp'],
  talk: ['media/kitchen-talk-loop.mp4', 'media/kitchen-talk-poster.webp'],
  shoulder: ['media/shoulder-loop.mp4', 'media/shoulder-poster.webp']
 }];
 function showResult(indices){
  stopFilms();
  resultClose.disabled = false;
  result.querySelector('.triptych').innerHTML=indices.map((index,i)=>{
   const [icon,title,description]=stages[i].options[index];
   const film = filmsByStage[i]?.[icon];
   if (film) {
    const [movie, poster] = film;
    return `<section class="day-panel ${icon === 'bed' ? 'cuddle-panel' : icon + '-panel'}" data-moment="${momentKey(i,index)}" data-movie="${movie}" role="img" aria-label="${title}. ${description}"><img class="cuddle-still" src="${poster}" alt=""></section>`;
   }
   return `<section class="day-panel"><span class="panel-time">${['Утро','День','Вечер'][i]}</span><div class="mini-scene">${art(icon)}<span class="scene-heart" aria-hidden="true">♡</span></div><div class="panel-caption"><h3>${title}</h3><p>${description}</p></div></section>`;
  }).join('');
  result.showModal();result.scrollTop=0;syncModal();
  filmCleanups = Array.from(result.querySelectorAll('[data-movie]'), host =>
   window.mountSceneVideo(host, () => recordMoment(host.dataset.moment)));
  scheduleFinale();
 }
 portfolioButton.addEventListener('click',openAlbum);
 album.querySelector('.dialog-close').addEventListener('click',()=>album.close());
 resultClose.addEventListener('click',openAlbum);
 result.addEventListener('cancel',event=>{event.preventDefault();openAlbum();});
 result.addEventListener('close', () => { if (!result.open) stopFilms(); });
 for(const dialog of [album,result])dialog.addEventListener('close',()=>{syncModal();if(!album.open&&!result.open)portfolioButton.focus({preventScroll:true});});
 const restart=document.createElement('button');restart.type='button';restart.className='album-restart';restart.textContent='Собрать другой день';album.querySelector('.album-hint').after(restart);
 restart.addEventListener('click',()=>{album.close();stage=0;chosen.length=0;render();window.scrollTo({top:0,behavior:'instant'});choices.querySelector('button').focus({preventScroll:true});});
 confirm.addEventListener('click',async event=>{
  if(selected===null||busy)return;
  chosen[stage]=selected;
  const icon = stages[stage].options[selected][0];
  window.prepareSceneVideo(...filmsByStage[stage][icon]);
  if(stage<2){stage++;render();status.textContent=`Теперь выбираем ${stages[stage].name}.`;window.scrollTo({top:0,behavior:'instant'});choices.querySelector('button').focus({preventScroll:true});return;}
  busy=true;confirm.disabled=true;
  try{
   const indices=chosen.slice();
   await window.playRoundTransition({trigger:confirm,keyboard:event.detail===0,commit:()=>{
    discovered.add(keyFor(indices));try{localStorage.setItem(storageKey,JSON.stringify([...discovered]));}catch{}
    updateCounter();status.textContent='Этот день теперь в вашем портфолио.';
   },reveal:()=>showResult(indices)});
  }finally{busy=false;confirm.disabled=false;}
 });
 document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('day-page-paused',document.hidden));
 updateCounter();render();
})();
